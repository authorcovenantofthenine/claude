// Pure helpers for the group chat: who a message is for, what each model is
// asked, and how each CLI's answer is read back. No `$` here, so it tests alone.
import type { ChatMessage, Member, Speaker } from '../types'

export const MEMBERS: readonly Member[] = ['claude', 'codex', 'gemini']

export const NAMES: Record<Speaker, string> = {
  you: 'You',
  claude: 'Claude Code',
  codex: 'Codex',
  gemini: 'Gemini',
  system: 'Group chat',
}

const ALIASES: Record<string, Member> = {
  claude: 'claude',
  cc: 'claude',
  codex: 'codex',
  chatgpt: 'codex',
  gpt: 'codex',
  gemini: 'gemini',
  antigravity: 'gemini',
}

/**
 * The members a message is addressed to, in speaking order. `@codex` or
 * `@gemini` picks them; `@all` or no mention asks everyone.
 */
export const addressees = (text: string): Member[] => {
  const named = new Set<Member>()
  let isAll = false
  for (const [, word] of text.matchAll(/@([a-z]+)/gi)) {
    const key = (word ?? '').toLowerCase()
    if (key === 'all' || key === 'everyone') isAll = true
    const member = ALIASES[key]
    if (member !== undefined) named.add(member)
  }
  if (isAll || named.size === 0) return [...MEMBERS]

  return MEMBERS.filter(m => named.has(m))
}

/** The chat so far as plain text, newest last, kept to a size a CLI takes. */
export const transcript = (messages: readonly ChatMessage[], maxChars = 24_000): string => {
  const lines: string[] = []
  let size = 0
  for (const m of [...messages].reverse()) {
    if (m.from === 'system') continue
    const line = `[${NAMES[m.from]}]: ${m.text}`
    if (size + line.length > maxChars && lines.length > 0) break
    lines.unshift(line)
    size += line.length + 1
  }

  return lines.join('\n\n')
}

/** What a member is asked: who it is, the ground rules, and the chat. */
export const promptFor = (member: Member, messages: readonly ChatMessage[], cwd: string): string =>
  [
    `You are ${NAMES[member]}, one member of a group chat about a coding project.`,
    'The members are the developer ("You"), Claude Code (Anthropic), Codex (OpenAI) and Gemini (Google).',
    `The project is in ${cwd}. You may read its files to answer, but do not change any file or run anything that changes state.`,
    'Reply with your own next message only: short (under 200 words), direct, and in plain text.',
    'Build on, question or disagree with the other members by name where it helps. Do not start with your own name.',
    '',
    'The chat so far:',
    transcript(messages),
  ].join('\n')

/** Reads `gemini --output-format json`: its `response`, else the raw text. */
export const readGemini = (stdout: string): string => {
  const start = stdout.indexOf('{')
  if (start >= 0) {
    try {
      const parsed: unknown = JSON.parse(stdout.slice(start))
      if (typeof parsed === 'object' && parsed !== null) {
        const { response, error } = parsed as { response?: unknown; error?: { message?: unknown } }
        if (typeof response === 'string' && response.trim() !== '') return response.trim()
        if (typeof error?.message === 'string') throw new Error(error.message)
      }
    } catch (err) {
      if (!(err instanceof SyntaxError)) throw err
    }
  }

  return stdout.trim()
}

/** The last useful line of a CLI's error output, for the chat. */
export const lastLine = (text: string): string =>
  text
    .split('\n')
    .map(l => l.trim())
    .filter(l => l !== '')
    .slice(-1)[0] ?? 'no output'
