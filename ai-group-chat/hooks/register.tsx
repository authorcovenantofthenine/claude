import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { ChatMessage, Member, Speaker } from '../types'
import { MEMBERS, NAMES, addressees, lastLine, promptFor, readGemini } from './chat'

const PANE = 'ai-group-chat'
const TOOL = 'group_chat'

// Change a tag when its value's fields change: it declines what an earlier
// version stored, which outlives a reload.
const messages = atom({ plugin: 'ai-group-chat', key: 'messages' } as const, [], {
  shape: 'messages-1',
})
const thinking = atom({ plugin: 'ai-group-chat', key: 'thinking' } as const, [])

const COLORS: Record<Speaker, string> = {
  you: 'cyan',
  claude: '#D97757',
  codex: 'green',
  gemini: 'blue',
  system: 'gray',
}

type Config = { codex: string; gemini: string; timeoutMs: number }

let counter = 0
// One round at a time, so every member reads what the others just said.
let queue: Promise<unknown> = Promise.resolve()

async function post($: EngineInterface, from: Speaker, text: string) {
  const message: ChatMessage = { id: `${Date.now()}-${counter++}`, from, text }
  await update($, messages, list => [...list, message].slice(-300))
}

/** Runs one CLI with the prompt on stdin and gives back its reply text. */
async function runCli($: EngineInterface, config: Config, member: 'codex' | 'gemini', prompt: string) {
  const cwd = await $.session.cwd()
  const argv =
    member === 'codex'
      ? [config.codex, 'exec', '--skip-git-repo-check', '--ephemeral', '--sandbox', 'read-only', '--color', 'never', '-']
      : [config.gemini, '--output-format', 'json', '-p', 'Write your next group-chat message for the conversation given on standard input.']
  const run = await $.process.run(argv, { cwd, stdin: prompt, timeoutMs: config.timeoutMs })
  if (run.exitCode !== 0) {
    throw new Error(`${argv[0]} exited ${run.exitCode}: ${lastLine(run.stderr || run.stdout)}`)
  }

  return member === 'codex' ? run.stdout.trim() : readGemini(run.stdout)
}

/** Claude answers from inside this session, so it knows what you are working on. */
async function askClaude($: EngineInterface, config: Config, prompt: string) {
  const forked = await $.model.fork({ prompt })
  if (forked.isAnswered) return forked.text.trim()
  const fresh = await $.model.complete({ model: 'sonnet', prompt, timeoutMs: config.timeoutMs })
  if (fresh.isAnswered) return fresh.text.trim()

  throw new Error(`no reply (${fresh.reason})`)
}

/** Asks one member for its next message and posts it in the chat. */
async function ask($: EngineInterface, config: Config, member: Member): Promise<string> {
  await update($, thinking, list => [...list.filter(m => m !== member), member])
  try {
    const prompt = promptFor(member, await read($, messages), await $.session.cwd())
    const text = member === 'claude' ? await askClaude($, config, prompt) : await runCli($, config, member, prompt)
    const reply = text === '' ? '(no reply)' : text
    await post($, member, reply)

    return reply
  } catch (err) {
    const why = err instanceof Error ? err.message : String(err)
    await post($, 'system', `${NAMES[member]} could not answer: ${why}`)

    return `(could not answer: ${why})`
  } finally {
    await update($, thinking, list => list.filter(m => m !== member))
  }
}

function round($: EngineInterface, config: Config, members: readonly Member[]) {
  const next = queue.then(async () => {
    const replies: { member: Member; text: string }[] = []
    for (const member of members) replies.push({ member, text: await ask($, config, member) })

    return replies
  })
  queue = next.catch(() => undefined)

  return next
}

async function send($: EngineInterface, config: Config, text: string) {
  const trimmed = text.trim()
  if (trimmed === '') return
  if (trimmed === '/clear') {
    await update($, messages, () => [])
    return
  }
  await post($, 'you', trimmed)
  await round($, config, addressees(trimmed))
}

export const register: Register = (on, options) => {
  const config: Config = {
    codex: String(options.codexCommand ?? 'codex'),
    gemini: String(options.geminiCommand ?? 'gemini'),
    timeoutMs: Math.min(600, Math.max(10, Number(options.timeoutSeconds ?? 180))) * 1000,
  }

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'groupchat',
      description: 'Open the AI group chat with Claude Code, Codex and Gemini (add a message to send it)',
    })
    await $.tool.register({
      name: TOOL,
      description:
        'Post a message to the group chat and get replies from Codex (OpenAI) and Gemini (Google), ' +
        'who answer through their own CLIs with read-only access to this project. Use it to get a ' +
        'second opinion on a plan, a bug or a review. The person sees the whole exchange in the group-chat pane.',
      inputSchema: {
        type: 'object',
        properties: {
          message: { type: 'string', description: 'What you say to the group, as Claude Code.' },
          ask: {
            type: 'array',
            items: { type: 'string', enum: ['codex', 'gemini'] },
            description: 'Who should answer; both when left out.',
          },
        },
        required: ['message'],
      },
      isConcurrencySafe: true,
      searchHint: 'group chat codex gemini second opinion',
      title: 'Group chat',
    })

    return next(e)
  })

  on('command.run', { command: 'groupchat' }, async ($, e) => {
    await $.ui.open({ id: PANE, title: 'AI group chat' })
    if (e.args.trim() !== '') {
      void $.clock.after(0, () => void send($, config, e.args))
      return { text: 'Sent to the group chat.' }
    }

    return { text: 'Group chat open. Mention @claude, @codex or @gemini to ask one of them; no mention asks everyone.' }
  })

  on('tool.run', { tool: 'mcp__ai-group-chat__group_chat' }, async ($, e) => {
    const input = e.input as { message?: unknown; ask?: unknown }
    const message = typeof input.message === 'string' ? input.message.trim() : ''
    if (message === '') return { deny: 'message is required' }
    const asked = Array.isArray(input.ask)
      ? MEMBERS.filter(m => m !== 'claude' && (input.ask as unknown[]).includes(m))
      : (['codex', 'gemini'] as const)
    const who = asked.length === 0 ? (['codex', 'gemini'] as const) : asked

    void $.ui.open({ id: PANE, title: 'AI group chat' })
    await post($, 'claude', message)
    const replies = await round($, config, who)
    const text = replies.map(r => `${NAMES[r.member]}: ${r.text}`).join('\n\n')

    return { result: { replies }, content: [{ type: 'text', text }] }
  }).catch(($, e, next) => (next.called ? next(e) : { deny: 'The group chat could not reach Codex or Gemini.' }))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Input, Button } = $.ui.resolve(e)
    const list = await read($, messages)
    const busy = await read($, thinking)
    const room = Math.max(3, (e.viewport?.rows ?? 30) - 8)

    return (
      <Box flexDirection="column">
        {list.length === 0 && (
          <Text dimColor>
            Say something to Claude Code, Codex and Gemini. @codex, @gemini or @claude asks just one.
          </Text>
        )}
        {list.slice(-room).map(m => (
          <Box key={m.id} flexDirection="column" marginBottom={1}>
            <Text bold color={COLORS[m.from]}>
              {NAMES[m.from]}
            </Text>
            <Text dimColor={m.from === 'system'}>{m.text}</Text>
          </Box>
        ))}
        {busy.length > 0 && (
          <Text dimColor>{busy.map(m => NAMES[m]).join(', ')} typing…</Text>
        )}
        <Input
          key="say"
          placeholder="Message the group (/clear empties the chat)"
          submitLabel="Send"
          onSubmit={text => void $.clock.after(0, () => void send($, config, text))}
        />
        <Button
          key="round"
          onPress={() => void $.clock.after(0, () => void round($, config, MEMBERS))}
        >
          Another round
        </Button>
      </Box>
    )
  })
}
