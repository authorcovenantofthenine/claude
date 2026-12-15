export type Speaker = 'you' | 'claude' | 'codex' | 'gemini' | 'system'
export type ChatMessage = { id: string; from: Speaker; text: string; at: number }

declare module 'claude-code' {
  interface PluginState {
    'group-chat': {
      messages: Shaped<ChatMessage[]>
      pending: Shaped<Speaker[]>
    }
  }
}
