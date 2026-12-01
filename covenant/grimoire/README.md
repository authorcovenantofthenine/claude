# The Grimoire: fiction production

Eight stages take a book from a subgenre idea to a live KDP listing. AI does the typing and the checking. **The High Priestess owns every creative decision**: plot, world, voice and the final edit.

## Stage map

| # | Stage | Lives in | Pipeline spec | Human gate (must pass before the next stage) |
|---|---|---|---|---|
| 1 | Genre architecture | `genre-guides/<subgenre>/`, `story-hacks/<source>/` | `../potions/fiction-story-hack.md` | High Priestess approves the 7-document genre guide |
| 2 | Concept and dossier | `books/<book>/dossier.md` | `../potions/fiction-dossier.md` | High Priestess approves the pitch and the dossier |
| 3 | Characters and world | `series/<series>/bible/` | `../potions/fiction-entities.md` | High Priestess reviews profiles, sliders and the relationship map |
| 4 | Outline | `books/<book>/outline/` | `../potions/fiction-outline.md` | High Priestess edits beats chapter by chapter |
| 5 | Prose | `books/<book>/briefs/` → `drafts/` | `../potions/fiction-prose.md` | High Priestess line-edits every chapter, 1–3 chapters per batch |
| 6 | Editing | `books/<book>/reviews/` → `manuscript/` | `wards/ai-tells.md`, `tools/aisms.py` | High Priestess does a read-aloud pass and promotes the chapter to `manuscript/` |
| 7 | Formatting and cover | `books/<book>/publishing/` | `books/_template/publishing/launch.md` §1–2 | Proof copy checked |
| 8 | Distribution | `books/<book>/publishing/` | `books/_template/publishing/launch.md` §3–6 | High Priestess presses Publish |

## Start a new book

```bash
cp -r books/_template books/<book-slug>
cp -r series/_template series/<series-slug>      # only for a new series
cp -r genre-guides/_template genre-guides/<subgenre-slug>   # only for a new subgenre
```

## Ownership rule (the most important one)

| Folder | Who writes |
|---|---|
| `drafts/` | Agents and pipelines. AI prose lands here and only here. |
| `reviews/` | Agents: audits, AI-tells reports, logic checks |
| `manuscript/` | **High Priestess only.** A chapter moves here after the human line edit. The next chapter's "previous 2,000 words" context is always read from `manuscript/`, never from `drafts/`. |
| Everything else | Agents draft and the High Priestess approves (`status: draft` → `status: approved`) |

## Model tiers

The pipelines name a tier, not a model. Model names change every few months, so set the current models here once.

| Tier | Used for | Current model (fill in) |
|---|---|---|
| **Fast** | Scene briefs, summaries, segmentation, proofreading | |
| **Workhorse** | Prose drafts, dossier, profiles, outline | |
| **Deep** | Plot-logic audits, macro synthesis, developmental review | |
| **Creative** | Brainstorm variants, voice exploration | |

## Folder contents

- `spells/`: copy-paste prompt library (genre extraction, 11 brainstorm frameworks, production, editing, packaging)
- `wards/`: prose style sheet, slider rubrics, AI-tells catalogue, banned words, cliché names, editing split
- `tools/aisms.py`: scans a chapter for AI tells and writes a report to `reviews/`

## Scoreboard

Don't judge the business on a single launch. On the Book of Shadows and in the weekly review, track:
- **Catalog:** titles live, titles in the pipeline, and which stage each one is at
- **Craft:** AI tells per 1,000 words (from `aisms.py`, should trend down), and how many edit passes each chapter needed
- **Throughput:** chapters line-edited per week
- **Revenue:** trailing 90 days across the whole catalog, not per book
