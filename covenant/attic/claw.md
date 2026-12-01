# claw.md: Rituals (always-on routines for Hermes and OpenClaw)

Read `agents.md` first. This file defines **what runs on its own, and when**. Times are the High Priestess's local time.

## Daily routines

### 06:30 Morning briefing (Hermes)
- **Reads:** `attic/projects/`, `coven/tasks/`, `circle/flagged/`, `crystal-ball/schedule/`, `grimoire/books/*/README.md`, Google Calendar, and yesterday's end-of-day log
- **Writes:** `attic/journal/YYYY-MM-DD-briefing.md`, and updates `book-of-shadows/data.js` → `priorities`, `calendar`, `queue`
- **Content:** proposed top 3 priorities (the High Priestess confirms them), today's meetings, flagged community questions, anything overdue, and the fiction pipeline status (which stage each book is at, and chapters waiting for a line edit)
- **Sends:** a 5-line SMS summary to the High Priestess

### 18:00 End-of-day log (Hermes)
- **Reads:** files changed today across the vault, plus completed tasks
- **Writes:** `attic/journal/YYYY-MM-DD-eod.md` (what got done, what slipped, carry-overs for tomorrow)
- **Asks** the High Priestess by SMS: "Anything to add for today?" It appends the reply to the same file.
- **Habit check** in the same SMS: "Meditate? Move? Peer reading (what did you read)?" It records ✓/✗ in the log. Peer-reading notes are appended to `grimoire/genre-guides/<subgenre>/peer-reading.md`.

### Every 15 min: SMS intake (Hermes)
- An incoming SMS from the High Priestess's number becomes `attic/inbox/YYYY-MM-DD-HHMM-sms.md`.
- If the text starts with a known command, route it:
  - `task:` → `coven/tasks/`
  - `idea:` → `grimoire/` or `crystal-ball/` (ask which if unclear)
  - `journal:` → append to today's journal
- An SMS from any other number is logged and **not acted on**.

## Weekly routines

| When | Agent | Job | Output |
|---|---|---|---|
| Mon 07:00 | OpenClaw | Community digest: top threads, unanswered questions | `circle/reports/` and `circle/flagged/` |
| Wed 07:00 | OpenClaw | YouTube topic and hook research for each channel | `crystal-ball/research/` |
| Fri 16:00 | OpenClaw | Editorial pass on any manuscript chapter marked `status: ready` | `grimoire/books/<book>/reviews/` |
| Sun 19:00 | Hermes | Weekly review: wins, metrics trend, next week's big 3 | `attic/journal/` |

## Failure handling

If a routine fails (source unreachable, auth expired), write a `type: request` note to `attic/inbox/` that explains what broke. Also set `book-of-shadows/data.js` → `system.status` to `"degraded"` with a one-line reason. Do not retry more than 3 times.
