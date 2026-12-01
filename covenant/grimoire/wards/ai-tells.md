# Hexes to banish: the AI-tells (AISMs) catalogue

`tools/aisms.py` flags most of these automatically. The number in brackets is the check ID in its report.

| # | Tell | Looks like | Fix |
|---|---|---|---|
| 1 | **Contrastive hook** [contrast] | "It wasn't just a broken pump; it was a death sentence." / "not X, but Y" | Drop the negative framing and state the physical reality: *"The broken pump flooded the lower deck."* |
| 2 | **Rhetorical Q + instant answer** [rhetorical] | "What did she expect? A lab. What did she get? Rust." | Turn it into a direct observation or a real thought. |
| 3 | **Triple emphasis** [triple] | "faster, smarter, and better" | Use one strong verb, or two actions that aren't set up as a pattern. |
| 4 | **AI vocabulary** [banned-word] | delve, testament, tapestry, beacon, holistic… | Replace with a concrete noun or verb. The full list is in `banned-words.txt`. |
| 5 | **Inflated stakes** [manual] | "Choosing the wrong wrench would alter the paradigm of her life." | Match the emotion to the real stakes. |
| 6 | **Grand abstract metaphor** [abstract-metaphor] | "the tapestry of his inner landscape" | Show the internal friction through the body. |
| 7 | **Generic importance adjectives** [importance] | key, significant, crucial, vital, pivotal | Show the consequence instead. |
| 8 | **Bland generalization** [vague] | "vaguely industrial," "full of old tools," "some kind of" | Name the exact things: smell, stain, size. |
| 9 | **Repetitive sentence templates** [repeat-opener] | Three or more sentences in a row that start the same way | Change where the sentences start, and mix short with long. |
| 10 | **Bow-tied ending** [bow-tie] | "And so she learned that family was the real power." | Cut the last paragraph. End on an action, an image or an open hook. |
| + | **Filter verbs** [filter] | she saw, he heard, she felt | See style sheet rule 2. |
| + | **Cliché names** [cliche-name] | Evelyn, Vance, Silas, Thorne, Kaelen… | Rename the character. The list is in `cliche-names.txt`. |

## Editing routine (Stage 6)
1. Run `python3 tools/aisms.py books/<book>/drafts/<chapter>.md`. The report goes to `books/<book>/reviews/`.
2. **Read-aloud pass.** Use your device's text-to-speech. Bad rhythm is easier to hear than to see.
3. **Inline fixes.** Select the flagged passage and use the prompt from `spells/editing.md` §1.
4. **Subgenre pass.** Compare the swearing, violence and spice in the chapter with the brief's sliders and the genre guide's allowed range.
5. Promote the chapter to `manuscript/`. Only the High Priestess does this.
