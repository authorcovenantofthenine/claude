# Deployment checklist

Complete every item before any routine gets live data or permission to write in the background.

## Hardware and folder setup
- [ ] **Always on:** the Ugreen NAS has a fixed local IP, power-loss auto-restart is on, sleep is off for the share, and a backup job (RAID and/or offsite) covers `enterprise-os/`.
- [ ] **Same path everywhere:** the share is mounted at the same path on every machine.
- [ ] **Directory pointing:** Claude Code, Hermes, OpenClaw and ChatGPT Desktop each open this exact root folder. Test this by asking each one to read `personal-os/agents.md` and quote rule 3.4.

## Instruction files
- [ ] `personal-os/agents.md` has been reviewed, and the roles table matches the tools you actually use.
- [ ] `personal-os/claw.md` has been reviewed, with routine times set to your schedule.
- [ ] `personal-os/design.md` has been reviewed.

## Prototyping with placeholder data
- [ ] `bridge/index.html` opens and shows the **PLACEHOLDER DATA** banner.
- [ ] Each new widget, script or routine has run on placeholder data for at least 3 days.

## Input pipelines
- [ ] Analog journal: every test case in `pipelines/analog-journal.md` passes.
- [ ] SMS intake: a text from your number lands in `personal-os/inbox/`, and a text from another number is ignored.

## Fiction pipeline (fiction-os)
- [ ] n8n runs (NAS Docker or VPS) with `enterprise-os/` mounted. Google and OpenRouter credentials are set up per `pipelines/n8n-setup.md`, and the OpenRouter key has a **spending limit**.
- [ ] Model tiers are filled in at `fiction-os/README.md`.
- [ ] `aisms.py` self-test reports all 11 check types.
- [ ] Story-hack and dossier pipelines pass their test cases on a short public-domain story **before** any real book.
- [ ] Prose pipeline refuses to run when the previous chapter isn't in `manuscript/`.

## Human review
- [ ] Open the vault in Obsidian. Agent-written notes render cleanly, with front matter hidden in reading view, working checkboxes and working links.
- [ ] Only now: set `placeholder: false` in `bridge/data.js` and turn on background write access.

## Commercial boundary
- [ ] Nothing in this folder is sold or shown to clients without a code and security audit by a developer.
