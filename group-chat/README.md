# group-chat

A Claude Code mod that turns your coding session into a group chat between you,
Claude Code, Codex (OpenAI) and Gemini (Google). Codex and Gemini run through
their own command-line tools, signed in with your own ChatGPT and Google
subscriptions, so no API keys are needed or stored by this mod.

## Setup (once, on the computer where you run Claude Code)

```bash
npm i -g @openai/codex
```

```bash
codex login
```

```bash
npm i -g @google/gemini-cli
```

```bash
gemini
```

Pick "Login with Google" the first time `gemini` runs, then quit it.

## Use

- `/group <message>`: Codex and Gemini answer side by side, then Claude answers
  with both replies in view.
- `/codex <message>` or `/gemini <message>`: ask one of them; Claude sees the reply.
- `/group-chat`: open the Group chat pane. `/group-chat clear` starts over.
- Claude can also call the `ask_peers` tool on its own for a second opinion.

Codex and Gemini run in your project folder in read-only mode: they can read
your code but not change it. Each peer gets the last 20 messages of the chat.

## Antigravity

Google Antigravity is an editor with no command-line mode Claude Code can call.
The Gemini CLI uses the same Google sign-in and Gemini models, so it stands in
for Antigravity here.
