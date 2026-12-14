/** Who can speak in the group chat. */
export type Speaker = 'you' | 'claude' | 'codex' | 'gemini' | 'system'

/** One of the three AI members. */
export type Member = 'claude' | 'codex' | 'gemini'

/** One line of the group chat. */
export type ChatMessage = { id: string; from: Speaker; text: string }

declare module 'claude-code' {
  interface PluginState {
    'ai-group-chat': {
      messages: Shaped<ChatMessage[]>
      thinking: Member[]
    }
  }
}
