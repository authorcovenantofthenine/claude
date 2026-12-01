# Potion: Brain-dump → story dossier (Stage 2)

| | |
|---|---|
| **Owner** | n8n |
| **Trigger** | An n8n Form Trigger with fields: book slug, subgenre slug, micro-niche, brain-dump (long text) |
| **Status** | Spec |

## Flow
1. **Form:** the brain-dump and the subgenre.
2. **Load genre guide:** read `genre-guides/<subgenre>/01–07`.
3. **Pitches:** a Creative-tier call writes 5 pitches (`brainstorm.md` #1). A Workhorse-tier call scores them against the Hook Rubric (`production.md`) → `books/<book>/reviews/pitches.md`.
4. **Draft dossier:** expand the winning pitch into `books/_template/dossier.md` format.
5. **Gates:**
   - A: Emotion check (Deep tier)
   - B: Cliché names. This is a **Code node, not an LLM.** It compares every name against `wards/cliche-names.txt`, then an LLM call proposes replacements for the flagged names only.
   - C: Plot logic (Deep tier)
6. **Rewrite:** one call that applies all the gate feedback → `books/<book>/dossier.md` with `status: gates-passed` and the gate table filled in.
7. **Confirm:** the High Priestess reads it, edits it and sets `status: approved`. The outline pipeline will not run until then.

## Failure path
- Any gate still says REVISE after the rewrite → keep `status: draft` and put the open issues at the top of the dossier.

## Test cases
- [ ] A brain-dump that uses the name "Evelyn Thorne" → Gate B replaces it
- [ ] A brain-dump with a deliberate timeline contradiction → Gate C flags it
