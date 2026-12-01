# Potion: Story hack → genre guide (Stage 1)

| | |
|---|---|
| **Owner** | n8n (Docker on the NAS, or a VPS). Results are reviewed by the High Priestess. |
| **Trigger** | A manual run, with a source file in `grimoire/story-hacks/<source>/raw/` |
| **Status** | Spec |

## Flow
1. **Input:** a public-domain novel or screenplay, or a copy you own (private analysis only). Pre-format scene headings as `## SCENE n` or `INT./EXT.`.
2. **Segment:** a Code node splits on the headings → one item per scene.
3. **Extract:** a loop runs one Fast-tier call per scene (`spells/genre.md` §3) → `story-hacks/<source>/scenes/NN.md`.
4. **Synthesize:** one Deep-tier call over all the scene YAML (§4) → `story-hacks/<source>/synthesis.md`.
5. **Kit-bash** (after 3 or more syntheses in a subgenre): one Deep-tier call (§5) → `genre-guides/<subgenre>/02-plot-template-40-scenes.md` with `status: draft`.
6. **Confirm:** the High Priestess reviews the result, rewrites single-source beats, and sets `status: approved`.

## Failure path
- A scene returns invalid YAML → retry once, then write `scenes/NN.error.md` and continue.
- More than 10% of scenes fail → stop, and put a request note in `attic/inbox/`.

## Test cases
- [ ] Run on a short public-domain story (fewer than 15 scenes) and check every YAML file parses
- [ ] Synthesis contains **no** source character or place names (search for them)
