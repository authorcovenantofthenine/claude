# Enterprise OS

The root folder for a locally hosted, multi-agent operating system for a creative business that runs on the "Story Director" model. Copy this folder to the Ugreen NAS. Then point every agent harness and Obsidian at it.

```
enterprise-os/
├── CLAUDE.md / AGENTS.md   ← entry points: each harness reads one and is sent to personal-os/agents.md
├── personal-os/            ← Captain's Quarters: claw.md, agents.md, design.md, journal, projects
├── team-os/                ← The Crew: tasks, shared files, contributor coordination
├── fiction-os/             ← 8-stage fiction pipeline: genre guides → dossier → bible → outline → prose → edit → launch
├── school-os/              ← community metrics, flagged member questions
├── youtube-os/             ← topic research, hooks, thumbnails, publishing schedule
├── bridge/                 ← master dashboard (open bridge/index.html)
├── pipelines/              ← input → processing → output specs for each automation
└── DEPLOYMENT-CHECKLIST.md
```

Folder names use kebab-case (`personal-os`, not `personal OS`). Spaces in paths break shell scripts and some agent harnesses.

## Stage 1: Point every tool at this one folder

| Tool | How to point it here |
|---|---|
| Claude Code | `cd /path/to/nas/enterprise-os && claude`. It reads `CLAUDE.md` automatically. |
| Hermes (on the NAS) | Set its workspace or working directory to this folder and its system prompt file to `AGENTS.md`. |
| OpenClaw | Set the workspace to this folder. Its `claw.md` lives in `personal-os/`. |
| ChatGPT Desktop | Add this folder as a project or working folder. Paste the contents of `AGENTS.md` into the project instructions. |
| Obsidian | "Open folder as vault" → choose this folder. |

Mount the NAS share at the **same path** on every machine, such as `/Volumes/enterprise-os` or `Z:\enterprise-os`, so file links stay valid.

## Stage 2 and 3: Instruction files

Edit these before building anything:

- `personal-os/agents.md`: who the agents are, which folder each one owns, and the rules for writing files
- `personal-os/claw.md`: the daily routines that run on their own (Hermes and OpenClaw)
- `personal-os/design.md`: visual and UX rules for every tool that gets built

## Stage 4: Pipelines

See `pipelines/`. Each pipeline spec states its input, how the input is processed, where the output goes, and the failure path.

## Stage 5: Testing

The Bridge ships with placeholder data (`bridge/data.js`, marked `placeholder: true`). Connect live feeds only after you finish `DEPLOYMENT-CHECKLIST.md`.
