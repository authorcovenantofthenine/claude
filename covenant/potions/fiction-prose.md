# Potion: Prose (Stage 5)

| | |
|---|---|
| **Owner** | n8n |
| **Trigger** | Manual, for **1 to 3 chapters at most** per run. Each chapter's outline must be `status: approved`. |
| **Status** | Spec |

## Flow (for each chapter)
1. **Scene brief (Fast tier):** filter the bible down to this chapter only. Word target × 1.5, spatial blocking, adjusted sliders and physical state, then Chronology check 1 → `briefs/chNN.md`.
2. **Assemble context:** the style sheet, the genre style guide, the scene brief, and the **last ~2,000 words from `manuscript/`** (the High Priestess's edited prose, never `drafts/`).
3. **Subroutine 1, draft (Workhorse tier)** → in memory.
4. **Audits:**
   - Chronology check 2 against the last ~20,000 words of `manuscript/`
   - `tools/aisms.py` (Execute Command node, or a Code node with the same rules)
   - Style-sheet compliance (Fast tier)
5. **Subroutine 2, polish:** the draft plus all audit feedback → `drafts/chNN.md`, with the audit reports in `reviews/`.
6. **Human loop:** the High Priestess line-edits the chapter and moves it to `manuscript/chNN.md`. The next run uses it as its "previous text", so the voice gets closer to the High Priestess's with every chapter.

## Guardrails
- The pipeline refuses to run if the previous chapter is not in `manuscript/` yet. This forces the human edit between batches.
- Never write to `manuscript/`.

## Test cases
- [ ] The draft reaches at least 90% of the brief's (unbuffered) word estimate
- [ ] aisms.py tells per 1,000 words is lower after polish than after the draft
- [ ] An injury in ch N-1 is still present in the ch N brief and draft
