# design.md: Interface standards

Every tool built for this system follows these rules. Read them **before** writing interface code (Stage 3: Design Framing).

## Principles

1. **One screen, no scrolling** for dashboards on a desktop monitor. If a module doesn't fit, it isn't important enough for the Bridge.
2. **Scannable in 3 seconds.** The most important number in each module is the largest text in it.
3. **High contrast and calm.** Use a dark background with color only where it means something.
4. **Local-first.** It runs by opening a file or from a local server, with no build step, no account and no CDN dependency for core features.
5. **Data separate from layout.** Interfaces read from one data file (for example, `bridge/data.js`). Agents update the data and never the HTML.

## Visual language (inspired by starship bridge consoles)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#07080c` | page background |
| `--panel` | `#12141c` | module background |
| `--ink` | `#e9e6df` | primary text |
| `--muted` | `#8a8fa3` | labels, secondary text |
| `--amber` | `#f2a541` | primary accent, priorities |
| `--lilac` | `#b59ce6` | calendar and time |
| `--sky` | `#6fb3e8` | metrics |
| `--rose` | `#e07a7a` | alerts, flagged items only |
| `--sage` | `#8fcf9a` | success, "nominal" status |

- **Shape:** panels have large rounded "elbow" corners and a thick colored rail on the left. Labels are uppercase with letter-spacing.
- **Type:** use a condensed sans for labels (Antonio, or the system fallback) and a system sans for body text. Show numbers with tabular figures.
- **Status colors** are reserved for meaning: rose means it needs attention, and sage means all is well. Never use them for decoration.

## Layout grid

- 12-column grid with a 16px gap. Modules span 3, 4, 6 or 12 columns.
- Below 900px wide, modules stack in one column, in priority order.

## Behavior

- Every module shows when its data was last updated. If the data is older than 24 hours, the module dims and says so.
- Placeholder data shows a visible **PLACEHOLDER DATA** banner. Remove it only by setting `placeholder: false`.
- No sounds, no autoplay, no pop-ups.
