# Potion: Outline (Stage 4)

| | |
|---|---|
| **Owner** | n8n |
| **Trigger** | Manual, with a range of chapters (e.g. 1–40 for outliners, or the next 1–3 for discovery writers) |
| **Status** | Spec |

## Flow
1. **Context:** the approved dossier, the character profiles and relationship map, the world entries, the 40-scene template, and the slider ranges from the genre style guide.
2. **Compile:** Workhorse-tier calls (`production.md`, outline compile) write one `books/<book>/outline/chNN.md` per chapter.
3. **Gates, one per chapter:** emotion check and plot-logic check. The results go into the chapter's Gates checklist.
4. **Slider guard:** a Code node checks every slider against the genre's allowed range. Out-of-range values are flagged, not silently clamped.
5. **Confirm:** the High Priestess edits beats, cuts derivative ones, adds their own ideas, and uses the targeted re-prompt on vague chapters. Then the High Priestess sets each chapter to `status: approved`.

## Discovery-writer mode
Run with `from = next chapter`, `to = next + 2`, so the outline stays only 1–3 chapters ahead of the prose.
