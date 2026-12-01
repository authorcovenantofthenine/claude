# The Covenant

*One rulebook. A coven of nine. Every story.*

The Covenant is a locally hosted, multi-agent operating system for a creative business, run by its High Priestess (the "Story Director"). Copy this folder to the Ugreen NAS, which serves as the Manor. Then point every agent and Obsidian at it.

```
covenant/
├── CLAUDE.md / AGENTS.md     ← entry points: each agent reads one and is sent to attic/agents.md
├── attic/                    ← The Attic: the High Priestess's chamber. The coven's law (agents.md), rituals (claw.md), glamour (design.md), journal, projects
├── coven/                    ← The Coven: team tasks, shared files
├── grimoire/                 ← story craft: genre guides → dossier → bible → outline → prose → edit → launch
│   ├── spells/               ← prompt library
│   └── wards/                ← quality rules, AI-tell hexes, banned words
├── circle/                   ← The Circle: community metrics, flagged member questions
├── crystal-ball/             ← video channels: research, hooks, thumbnails, schedule
├── book-of-shadows/          ← the dashboard (open book-of-shadows/index.html)
├── potions/                  ← recipes for every automation: ingredients → brew → bottle
└── CONSECRATION-CHECKLIST.md ← complete before any live data flows
```

Folder names are lowercase with hyphens. Spaces in paths break scripts and some agents.

## The coven of nine

The Covenant is the coven's law, written in `attic/agents.md`. Every member of the coven is bound by it.

| # | Member | Role |
|---|---|---|
| 1 | **The High Priestess** (you) | Story Director. Makes every creative and financial decision. |
| 2 | **Chloe** | The Familiar. Always at your side, and the voice the coven answers in. |
| 3 | Claude Code | The Alchemist. Builds tools, dashboards and scripts. |
| 4 | Hermes | The Messenger. Always awake: briefings, logs and SMS. |
| 5 | OpenClaw | The Seeker. Runs background research and review passes. |
| 6 | ChatGPT Desktop | The Oracle. Voice, browser tasks and images. |
| 7 | n8n | The Cauldron. Brews the multi-step fiction potions. |
| 8 | Obsidian | The Scrying Stone. Where the High Priestess reads and edits everything. |
| 9 | The NAS | The Manor. Holds the coven's memory, always standing. |

### Old → new names
If an older note or message uses a starship name, here's what it means now.

| Was | Now |
|---|---|
| `personal-os/` (Captain's Quarters) | `attic/` |
| `team-os/` (The Crew) | `coven/` |
| `fiction-os/`, `prompts/`, `standards/` | `grimoire/`, `grimoire/spells/`, `grimoire/wards/` |
| `school-os/` | `circle/` |
| `youtube-os/` | `crystal-ball/` |
| `bridge/` (The Bridge) | `book-of-shadows/` |
| `pipelines/` | `potions/` |
| `DEPLOYMENT-CHECKLIST.md` | `CONSECRATION-CHECKLIST.md` |
| Captain / operator | High Priestess |

## Stage 1: Point every tool at this one folder

| Tool | How to point it here |
|---|---|
| Claude Code | `cd /path/to/nas/covenant && claude`. It reads `CLAUDE.md` automatically. |
| Hermes (on the NAS) | Set its workspace or working directory to this folder and its system prompt file to `AGENTS.md`. |
| OpenClaw | Set the workspace to this folder. Its `claw.md` lives in `attic/`. |
| ChatGPT Desktop | Add this folder as a project or working folder. Paste the contents of `AGENTS.md` into the project instructions. |
| Obsidian | "Open folder as vault" → choose this folder. |

Mount the NAS share at the **same path** on every machine, such as `/Volumes/covenant` or `Z:\covenant`, so file links stay valid.

## Stage 2 and 3: The coven's law, rituals and glamour

Edit these before building anything:

- `attic/agents.md`: who the agents are, which folder each one owns, and the rules for writing files
- `attic/claw.md`: the rituals, meaning the daily routines that run on their own (Hermes and OpenClaw)
- `attic/design.md`: the glamour, meaning the visual and UX rules for every tool that gets built

## Stage 4: Potions

See `potions/`. Each potion (an automation recipe) states its input, how the input is processed, where the output goes, and the failure path.

## Stage 5: Testing

The Book of Shadows ships with placeholder data (`book-of-shadows/data.js`, marked `placeholder: true`). Connect live feeds only after you finish `CONSECRATION-CHECKLIST.md`.
