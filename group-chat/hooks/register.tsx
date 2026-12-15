import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { ChatMessage, Speaker } from '../types'

// Group chat: you, Claude Code, Codex and Gemini in one thread.
//
// Codex and Gemini run through their own command-line tools, signed in with
// your own subscriptions (ChatGPT for `codex`, Google for `gemini`), so no API
// keys pass through this mod. Each peer is handed the recent chat and runs in
// the session's folder, read-only, so it can look at your code.

const PANE = 'group-chat'
const TITLE = 'Group chat'
const PEER_TIMEOUT_MS = 5 * 60_000
const HISTORY = 20
const MAX_CHARS = 4000

type Peer = 'codex' | 'gemini'
const PEERS: readonly Peer[] = ['codex', 'gemini']

const NAMES: Record<Speaker, string> = {
  you: 'You',
  claude: 'Claude',
  codex: 'Codex',
  gemini: 'Gemini',
  system: 'Group chat',
}

const COLORS: Record<Speaker, string> = {
  you: 'white',
  claude: '#D97757',
  codex: '#10A37F',
  gemini: '#4285F4',
  system: 'gray',
}

const INSTALL: Record<Peer, string> = {
  codex:
    'Codex CLI not found. Install it with `npm i -g @openai/codex`, then run `codex login` and sign in with your ChatGPT account.',
  gemini:
    'Gemini CLI not found. Install it with `npm i -g @google/gemini-cli`, then run `gemini` once and choose "Login with Google".',
}

// Change a tag when the stored shape changes: an older value is then declined.
const messages = atom({ plugin: 'group-chat', key: 'messages' } as const, [], {
  shape: 'messages-1',
})
const pending = atom({ plugin: 'group-chat', key: 'pending' } as const, [], {
  shape: 'pending-1',
})

// Module variables start over on a reload; that only drops an in-flight round.
let cwd = '.'
let isClaudeTurnInChat = false

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function clip(text: string): string {
  return text.length > MAX_CHARS ? `${text.slice(0, MAX_CHARS)}\n[...cut]` : text
}

async function post($: EngineInterface, from: Speaker, text: string) {
  const message: ChatMessage = { id: newId(), from, text: text.trim(), at: Date.now() }
  await update($, messages, list => [...list, message].slice(-200))
}

async function setPending($: EngineInterface, who: Speaker, isOn: boolean) {
  await update($, pending, list =>
    isOn ? [...list.filter(one => one !== who), who] : list.filter(one => one !== who),
  )
}

function peerPrompt(peer: Peer, history: readonly ChatMessage[]): string {
  const transcript = history
    .slice(-HISTORY)
    .filter(one => one.from !== 'system')
    .map(one => `[${NAMES[one.from]}]: ${clip(one.text)}`)
    .join('\n\n')

  return [
    `You are ${NAMES[peer]}, one member of a coding group chat.`,
    'The members are: the user (a developer), Claude (Claude Code, by Anthropic),',
    'Codex (by OpenAI) and Gemini (by Google). Everyone is working on the project',
    `in the current folder (${cwd}). You may read files to ground your answer,`,
    'but do not edit, create or delete anything: this is a discussion.',
    'Reply to the latest message in a few short paragraphs at most. Say plainly',
    'when you agree or disagree with another member, and why. Do not repeat',
    'what others already said. Write only your reply, no name prefix.',
    '',
    'Chat so far:',
    transcript,
  ].join('\n')
}

function peerArgv(peer: Peer, prompt: string): { argv: string[]; stdin?: string } {
  if (peer === 'codex') {
    // `-` reads the prompt from standard input; the final answer goes to stdout.
    return {
      argv: ['codex', 'exec', '--skip-git-repo-check', '--sandbox', 'read-only', '-'],
      stdin: prompt,
    }
  }
  return { argv: ['gemini', '-p', prompt] }
}

async function askPeer($: EngineInterface, peer: Peer): Promise<string> {
  await setPending($, peer, true)
  let reply: string
  try {
    const history = await read($, messages)
    const { argv, stdin } = peerArgv(peer, peerPrompt(peer, history))
    const ran = await $.process.run(argv, { cwd, stdin, timeoutMs: PEER_TIMEOUT_MS })
    const out = ran.stdout.trim()
    if (ran.exitCode === 0 && out) {
      reply = out
      await post($, peer, reply)
    } else {
      const why = clip((ran.stderr || ran.stdout).trim()) || `exit code ${ran.exitCode}`
      reply = `(${NAMES[peer]} did not answer: ${why})`
      await post($, 'system', reply)
    }
  } catch (error) {
    const text = String(error)
    const isMissing = /ENOENT|not found|cannot start|spawn/i.test(text)
    reply = isMissing ? INSTALL[peer] : `(${NAMES[peer]} failed: ${clip(text)})`
    await post($, 'system', reply)
  } finally {
    await setPending($, peer, false)
  }
  return reply
}

async function askPeers($: EngineInterface, who: readonly Peer[]) {
  return Promise.all(who.map(async peer => ({ peer, reply: await askPeer($, peer) })))
}

function parsePeers(value: unknown): Peer[] {
  if (!Array.isArray(value)) return [...PEERS]
  const chosen = PEERS.filter(peer => value.includes(peer))
  return chosen.length > 0 ? chosen : [...PEERS]
}

function asBlock(rows: { peer: Peer; reply: string }[]): string {
  return rows.map(({ peer, reply }) => `**${NAMES[peer]}:**\n${reply}`).join('\n\n')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    cwd = e.cwd
    await $.command.register({
      name: 'group',
      description: 'Send a message to the group chat: Codex and Gemini reply, then Claude',
      argumentHint: '<message>',
    })
    await $.command.register({
      name: 'codex',
      description: 'Ask Codex (your ChatGPT subscription) in the group chat',
      argumentHint: '<message>',
    })
    await $.command.register({
      name: 'gemini',
      description: 'Ask Gemini (your Google subscription) in the group chat',
      argumentHint: '<message>',
    })
    await $.command.register({
      name: 'group-chat',
      description: 'Open the group chat pane (add "clear" to start over)',
      argumentHint: '[clear]',
    })
    await $.tool.register({
      name: 'ask_peers',
      description:
        'Ask the other coding assistants in the group chat, Codex (OpenAI) and Gemini (Google), ' +
        'for their view, and get their replies. They see the recent group chat and can read the ' +
        'project files but not change them. Use it for a second opinion on a design, a bug or a ' +
        'review, or when the user asks what Codex or Gemini think.',
      inputSchema: {
        type: 'object',
        properties: {
          message: { type: 'string', description: 'What to ask or tell them.' },
          peers: {
            type: 'array',
            items: { type: 'string', enum: ['codex', 'gemini'] },
            description: 'Who to ask; both when left out.',
          },
        },
        required: ['message'],
        additionalProperties: false,
      },
      isDeferred: false,
      isReadOnly: true,
    })

    return next(e)
  })

  on('command.run', { command: 'group-chat' }, async ($, e) => {
    if (e.args.trim() === 'clear') {
      await update($, messages, () => [])
      await update($, pending, () => [])
    }
    await $.ui.open({ id: PANE, title: TITLE })

    return { text: e.args.trim() === 'clear' ? 'Group chat cleared.' : 'Group chat opened.' }
  })

  on('command.run', { command: 'group' }, async ($, e) => {
    const text = e.args.trim()
    if (!text) return { text: 'Usage: /group <message>' }

    void $.ui.open({ id: PANE, title: TITLE })
    await post($, 'you', text)
    const rows = await askPeers($, PEERS)

    // Claude answers last, with both replies in view.
    // A prompt submitted inside this hook would wait on the command it holds,
    // so the turn starts from a timer once the command has returned.
    $.clock.after(0, () => {
      isClaudeTurnInChat = true
      $.prompt
        .submit({
          text:
            `[Group chat] ${text}\n\n${asBlock(rows)}\n\n` +
            'Reply as Claude in the group chat: answer the message, and say where you agree ' +
            'or disagree with Codex and Gemini. If code needs to change, say who should do it.',
        })
        .catch(() => {
          isClaudeTurnInChat = false
        })
    })

    return { text: asBlock(rows), isForPerson: true }
  })

  for (const peer of PEERS) {
    on('command.run', { command: peer }, async ($, e) => {
      const text = e.args.trim()
      if (!text) return { text: `Usage: /${peer} <message>` }

      void $.ui.open({ id: PANE, title: TITLE })
      await post($, 'you', `@${NAMES[peer]} ${text}`)
      const reply = await askPeer($, peer)

      return {
        text: asBlock([{ peer, reply }]),
        context: [`${NAMES[peer]} said in the group chat:\n${reply}`],
      }
    })
  }

  on('tool.run', { tool: 'mcp__group-chat__ask_peers' }, async ($, e) => {
    const input = e as unknown as { message?: unknown; peers?: unknown }
    const message = typeof input.message === 'string' ? input.message.trim() : ''
    if (!message) return { deny: 'message is required' }

    void $.ui.open({ id: PANE, title: TITLE })
    await post($, 'claude', message)
    const rows = await askPeers($, parsePeers(input.peers))

    return {
      result: { replies: rows },
      content: [{ type: 'text', text: asBlock(rows) }],
    }
  })

  // Claude's answer to a /group round joins the chat.
  on('turn.complete', async ($, e, next) => {
    const done = await next(e)
    if (isClaudeTurnInChat && !e.agentId && e.reason === 'answer' && e.answer.trim()) {
      isClaudeTurnInChat = false
      await post($, 'claude', e.answer)
    } else if (!e.agentId && e.reason !== 'answer') {
      isClaudeTurnInChat = false
    }

    return done
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const list = await read($, messages)
    const waiting = await read($, pending)

    return (
      <Box flexDirection="column">
        {list.length === 0 && (
          <Text dimColor>
            Nobody has spoken yet. Type /group followed by a message to ask Codex, Gemini and
            Claude together, or /codex or /gemini to ask one.
          </Text>
        )}
        {list.slice(-60).map(one => (
          <Box flexDirection="column" marginBottom={1}>
            <Text bold color={COLORS[one.from]}>
              {NAMES[one.from]}
            </Text>
            <Text dimColor={one.from === 'system'}>{one.text}</Text>
          </Box>
        ))}
        {waiting.length > 0 && (
          <Text dimColor>{waiting.map(one => NAMES[one]).join(' and ')} typing...</Text>
        )}
      </Box>
    )
  })
}
