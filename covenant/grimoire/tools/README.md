# grimoire tools

## aisms.py: AI-tells scanner
Needs only Python 3 (no installs). It flags; it never edits.

```bash
python3 grimoire/tools/aisms.py grimoire/books/<book>/drafts/ch03.md
```

- The report goes to `books/<book>/reviews/ch03-aisms.md`. It has a checkbox per flag, so you can tick them off in Obsidian.
- Options: `--stdout` prints instead of writing, `--out DIR` sets the folder, and several chapters can be scanned at once.
- Word lists: `../wards/banned-words.txt` and `../wards/cliche-names.txt`. Add to them whenever you spot a new tell.
- Front matter records `tells_per_1000_words`, which feeds the craft score on the Book of Shadows.
- Self-test: `python3 grimoire/tools/aisms.py grimoire/tools/samples/sample-chapter.md --stdout` should report all 11 check types.
