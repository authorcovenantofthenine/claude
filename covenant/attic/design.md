# design.md: Glamour (interface standards)

Every tool built for the Covenant follows these rules. Read them **before** writing interface code (Stage 3: Design Framing).

## Principles

1. **One screen, no scrolling** for dashboards on a desktop monitor. If a module doesn't fit, it isn't important enough for the Book of Shadows.
2. **Scannable in 3 seconds.** The most important number in each module is the largest text in it.
3. **High contrast and calm.** Use a dark background with color only where it means something.
4. **Local-first.** It runs by opening a file or from a local server, with no build step, no account and no CDN dependency for core features.
5. **Data separate from layout.** Interfaces read from one data file (for example, `book-of-shadows/data.js`). Agents update the data and never the HTML.

## Visual language (a witch's Book of Shadows by candlelight)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0d0a14` | midnight-plum page background |
| `--panel` | `#17121f` | module background |
| `--ink` | `#efe6d8` | candlelit parchment text |
| `--muted` | `#9a8fae` | labels, secondary text |
| `--gold` | `#e8b04b` | candle-gold: primary accent, the Three Intentions, borders |
| `--amethyst` | `#a98be0` | calendar and time |
| `--moon` | `#8fb3e0` | moonlight: metrics |
| `--rose` | `#d9687a` | blood-rose: alerts and flagged items only |
| `--emerald` | `#5fc49a` | success, "wards holding" |

- **Shape:** panels have gothic-arch tops (large top radius, small bottom radius), a thin double gold border and a faint candle glow. The background is a deep radial glow with a sparse starfield.
- **Emblem:** an original triple-moon sigil (waxing, full, waning). Never use logos or symbols from any TV show or brand.
- **Type:** Cinzel (engraved capitals) for headings and labels, and Cormorant Garamond for body text, both from Google Fonts with a Georgia/serif fallback so pages still work offline. Show numbers with tabular figures.
- **Voice:** labels can be themed (Three Intentions, The Hours, The Circle), but the number or fact inside must stay plain and unmistakable.
- **Status colors** are reserved for meaning: rose means it needs attention, and emerald means all is well. Never use them for decoration.

## Layout grid

- 12-column grid with a 16px gap. Modules span 3, 4, 6 or 12 columns.
- Below 900px wide, modules stack in one column, in priority order.

## Behavior

- Every module shows when its data was last updated. If the data is older than 24 hours, the module dims and says so.
- Placeholder data shows a visible **glamour** banner ("A glamour is cast: placeholder data"). Remove it only by setting `placeholder: false`.
- No sounds, no autoplay, no pop-ups.
