# Potion: Analog journal → Markdown

| | |
|---|---|
| **Owner** | Hermes (intake), with ChatGPT Desktop as a fallback |
| **Trigger** | High Priestess texts or sends a photo of a notebook page |
| **Status** | Spec. Test with sample photos before going live. |

## Flow

1. **Input:** the High Priestess photographs one or more notebook pages on their phone.
2. **Ingestion:** the High Priestess sends the photo by SMS or MMS to the Hermes number, or attaches it in the ChatGPT mobile app. The raw image is saved to `attic/inbox/raw/YYYY-MM-DD-HHMM-page-N.jpg`.
3. **Processing:**
   - Run OCR on the handwriting.
   - Clean up the text: fix obvious OCR errors and keep the High Priestess's wording. **Do not paraphrase.**
   - Structure the text: headings for dated entries and `- [ ]` for anything that looks like a to-do.
   - Mark any word the OCR could not read as `[??word??]` rather than guessing.
4. **Output:** append the result to `attic/journal/YYYY-MM-DD-journal.md` under a `## Notebook (HH:MM)` heading, with front matter `source: priestess`, `type: journal`. Copy extracted to-dos to `attic/inbox/` as `type: request` so the High Priestess can confirm them before they become tasks.
5. **Confirm:** reply by SMS with "Got 2 pages, 3 to-dos, 1 unreadable word."

## Failure path

- Blurry or unreadable photo → reply asking for a retake. Write nothing to the journal.
- OCR confidence below the threshold on more than 20% of words → save it as `status: draft` and flag it for review in Obsidian.

## Test cases (Stage 5)

- [ ] Clear single page, printed handwriting
- [ ] Two pages sent as separate messages within 1 minute (should merge into one entry)
- [ ] Cursive and messy page (expect `[??]` markers, not invented words)
- [ ] Photo of something that isn't a notebook page (should be rejected politely)
- [ ] Open the result in Obsidian and check that front matter, headings and checkboxes render
