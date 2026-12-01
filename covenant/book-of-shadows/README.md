# The Book of Shadows (the Covenant's dashboard)

A one-screen command dashboard. Open `index.html` directly in a browser. It needs no server, no install and no internet.

- **Layout:** `index.html` (Claude Code edits this, following `attic/design.md`)
- **Data:** `data.js` (Hermes rewrites this every morning, and the layout is never touched)

## Modules
| Module | Data key | Live source (later) |
|---|---|---|
| Header: greeting, clock, date, system status | `operator`, `system` | Hermes health check |
| Today's priorities (top 3) | `priorities` | Morning briefing and High Priestess confirmation |
| Timeline and "Next up" queue | `calendar`, `queue` | Google Calendar, `coven/tasks/` |
| Amazon KDP | `kdp` | KDP reports (manual CSV export → Hermes parses it) |
| YouTube | `youtube` | YouTube Analytics API |
| Community | `community` | `circle/reports/` and the count of open files in `circle/flagged/` |
| Footer quote (rotates daily) | `quotes` | Edit the list by hand |

## Going live
Replace the placeholder values one module at a time. When every module is real, set `placeholder: false`. After that, any data older than 24 hours dims the modules and the footer shows **STALE**.

Tip: in Obsidian, the Book of Shadows doesn't render inside the app. Open `index.html` in a browser, or set it as the browser home page on the workstation.
