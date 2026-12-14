# AI group chat

A Claude Code mod that opens a group-chat pane beside your session where you,
Claude Code, Codex (ChatGPT) and Gemini talk back and forth while you code.

- **Claude Code** answers from inside your current session, so it already knows
  what you are working on.
- **Codex** answers through the official Codex CLI (`codex exec`), signed in
  with your ChatGPT plan.
- **Gemini** answers through the official Gemini CLI (`gemini -p`), signed in
  with your Google account. Antigravity has no chat command line of its own;
  the Gemini CLI uses the same Google sign-in and models.

Each member reads the whole chat, including what the others just said, so they
can agree, disagree and build on each other. Codex and Gemini get read-only
access to the project folder: they can read your code but not change it.

No API keys are stored or needed. The mod only runs the CLIs you have already
signed in to on your own machine.

## Setup

1. Install and sign in to each CLI once, in a terminal:

   ```sh
   npm install -g @openai/codex @google/gemini-cli
   codex login      # pick "Sign in with ChatGPT"
   gemini           # pick "Login with Google", then /quit
   ```

2. Install the mod. At the prompt of a Claude Code terminal session:

   ```
   /plugin install ai-group-chat --marketplace authorcovenantofthenine/claude
   ```

   Answer `y` to add the marketplace, then pick the user scope. From a shell
   instead: `claude plugin install ai-group-chat --marketplace authorcovenantofthenine/claude`.

   To try it from a clone without installing: `claude --plugin-dir ./ai-group-chat`.

## Use

- `/groupchat` opens the pane. `/groupchat should we use SQLite or Postgres?`
  opens it and sends the question.
- Type in the pane's box and press Enter. With no mention everyone answers, in
  the order Claude Code, Codex, Gemini. `@codex`, `@gemini` (or `@antigravity`)
  and `@claude` ask only those members; `@all` asks everyone.
- **Another round** lets all three respond to each other again without a new
  message from you.
- `/clear` typed in the pane's box empties the chat.

Claude Code can also call the chat itself: it has a `group_chat` tool for
asking Codex and Gemini for a second opinion, and the exchange shows in the
pane.

## Settings

In the plugin's config (`/plugin`, then the mod's options):

| Option | Default | What it does |
| --- | --- | --- |
| Codex command | `codex` | The Codex CLI to run, or its full path |
| Gemini command | `gemini` | The Gemini CLI to run, or its full path |
| Reply timeout (seconds) | `180` | How long each member may take, at most 600 |

## Costs and limits

Codex and Gemini replies count against your ChatGPT and Google plan limits.
Claude Code's replies count against your Claude usage, like any other turn.
The mod runs the CLIs on your computer, so it needs a local Claude Code session
(terminal or desktop app), not a cloud one.
