#!/usr/bin/env python3
"""AI-tells (AISMs) scanner for fiction chapters.

Usage:
    python3 aisms.py CHAPTER.md [CHAPTER2.md ...] [--out DIR] [--stdout]

For each chapter, writes `<chapter>-aisms.md` to --out. If --out is not given,
it uses the sibling `reviews/` folder when the chapter sits in `drafts/` or
`manuscript/`, and otherwise the chapter's own folder.

It uses only the standard library and makes no network calls. Word lists are
read from ../standards/.
It flags patterns for a human to judge. It never edits the chapter.
"""
from __future__ import annotations

import argparse
import re
import sys
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
STANDARDS = HERE.parent / "standards"

FILTER_VERBS = r"(?:saw|see|sees|heard|hear|hears|felt|feel|feels|noticed|notice|notices|realized|realised|realize|" \
               r"thought|wondered|watched|watches|seemed|seems|smelled|smelt|tasted|knew)"
PRONOUNS = r"(?:I|he|she|they|we|you)"

CHECKS = {
    "contrast": "Contrastive hook (not X, but Y)",
    "rhetorical": "Rhetorical question + instant answer",
    "triple": "Triple-emphasis list",
    "banned-word": "AI vocabulary",
    "abstract-metaphor": "Grand abstract metaphor",
    "importance": "Generic importance adjective",
    "vague": "Bland generalization",
    "repeat-opener": "Repetitive sentence openers",
    "bow-tie": "Bow-tied scene ending",
    "filter": "Filter verb (Deep POV)",
    "cliche-name": "Cliché character name",
}
SECTION_TO_CHECK = {"vocab": "banned-word", "metaphor": "abstract-metaphor",
                    "importance": "importance", "vague": "vague"}


def load_banned(path: Path) -> dict[str, list[str]]:
    out: dict[str, list[str]] = defaultdict(list)
    section = "banned-word"
    if not path.exists():
        return out
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        m = re.fullmatch(r"\[(\w+)\]", line)
        if m:
            section = SECTION_TO_CHECK.get(m.group(1), "banned-word")
            continue
        out[section].append(line.lower())
    return out


def load_names(path: Path) -> list[str]:
    if not path.exists():
        return []
    return [l.strip() for l in path.read_text(encoding="utf-8").splitlines()
            if l.strip() and not l.strip().startswith("#")]


def strip_front_matter(text: str) -> tuple[str, int]:
    """Remove YAML front matter. Return (body, number of lines removed)."""
    if text.startswith("---\n"):
        end = text.find("\n---", 4)
        if end != -1:
            cut = text.find("\n", end + 4)
            cut = len(text) if cut == -1 else cut + 1
            return text[cut:], text[:cut].count("\n")
    return text, 0


def sentences_with_lines(body: str, offset: int):
    """Yield (line_no, sentence) for prose. Headings and blank lines are skipped."""
    for i, line in enumerate(body.splitlines(), start=1 + offset):
        s = line.strip()
        if not s or s.startswith("#") or s in {"***", "* * *", "---", "#"}:
            continue
        for sent in re.split(r"(?<=[.!?…])[\"”’)]*\s+(?=[\"“‘(]?[A-Z])", s):
            if sent.strip():
                yield i, sent.strip()


def scan(text: str, banned: dict[str, list[str]], names: list[str]) -> tuple[list[tuple[int, str, str, str]], int]:
    body, offset = strip_front_matter(text)
    hits: list[tuple[int, str, str, str]] = []  # (line, check, match, context)
    words = len(re.findall(r"\b[\w'’-]+\b", body))
    lines = body.splitlines()

    def add(line_no: int, check: str, match: str, ctx: str):
        ctx = ctx.strip()
        if len(ctx) > 160:
            ctx = ctx[:157] + "…"
        hits.append((line_no, check, match, ctx))

    sents = list(sentences_with_lines(body, offset))

    # Word-list checks, run sentence by sentence so the context stays short
    for check, terms in banned.items():
        for term in terms:
            pat = re.compile(r"(?<![\w'])" + re.escape(term) + r"(?![\w'])", re.I)
            for line_no, s in sents:
                for m in pat.finditer(s):
                    add(line_no, check, m.group(0), s)

    # Cliché names (case-sensitive): flag the first use of each name only
    for name in names:
        pat = re.compile(r"\b" + re.escape(name) + r"\b")
        for line_no, s in sents:
            if pat.search(s):
                add(line_no, "cliche-name", name, s)
                break

    contrast = [
        re.compile(r"\b(?:was|is|were|are)(?:n['’]t| not) (?:just|only|merely|simply)\b.{0,80}?[;,—–-]\s*(?:it|this|that|they|he|she) (?:was|were|is|are)\b", re.I),
        re.compile(r"\bnot (?:just |only |merely )?(?:a |an |the )?\w+(?: \w+){0,3},? but (?:a |an |the )?\w+", re.I),
        re.compile(r"\b(?:It|This|That) (?:was|is)n['’]t (?:about|that)\b.{0,60}?\.\s*(?:It|This|That) (?:was|is) ", re.I),
    ]
    triple = re.compile(r"\b(\w+(?:ly|er|est)?),\s+(\w+(?:ly|er|est)?),?\s+and\s+(\w+(?:ly|er|est)?)\b")
    filt = re.compile(r"\b" + PRONOUNS + r"\s+(?:could\s+|had\s+|did\s+)?" + FILTER_VERBS + r"\b", re.I)
    bow = re.compile(r"\b(?:learned|realized|realised|understood|knew now|finally understood|that was what|in the end|and so|after all)\b", re.I)

    for line_no, s in sents:
        for p in contrast:
            m = p.search(s)
            if m:
                add(line_no, "contrast", m.group(0), s)
                break
        m = triple.search(s)
        if m and len({w.lower() for w in m.groups()}) == 3:
            add(line_no, "triple", m.group(0), s)
        for m in filt.finditer(s):
            add(line_no, "filter", m.group(0), s)

    # Rhetorical question followed by a short answer
    for (l1, a), (l2, b) in zip(sents, sents[1:]):
        if a.endswith("?") and not a.startswith(("\"", "“")) and len(b.split()) <= 6 and not b.endswith("?"):
            add(l1, "rhetorical", a[-40:], f"{a} {b}")

    # Repetitive openers: 3+ consecutive sentences in a paragraph with the same first word
    para_sents: dict[int, list[str]] = defaultdict(list)
    for line_no, s in sents:
        para_sents[line_no].append(s)
    for line_no, group in para_sents.items():
        firsts = [re.sub(r"^[\"“‘(]+", "", x).split()[0].lower() if x.split() else "" for x in group]
        run = 1
        for j in range(1, len(firsts)):
            run = run + 1 if firsts[j] == firsts[j - 1] and firsts[j] else 1
            if run == 3:
                add(line_no, "repeat-opener", f"{firsts[j]!r} ×3", " ".join(group[j - 2:j + 1]))

    # Bow-tie: check the last prose paragraph of each scene
    scenes, cur = [], []
    for i, line in enumerate(lines, start=1 + offset):
        st = line.strip()
        if st in {"***", "* * *", "#", "---"} or st.startswith("#"):
            if cur:
                scenes.append(cur)
            cur = []
        elif st:
            cur.append((i, st))
    if cur:
        scenes.append(cur)
    for sc in scenes:
        i, last = sc[-1]
        if not last.startswith(("\"", "“")) and bow.search(last):
            add(i, "bow-tie", bow.search(last).group(0), last)

    hits.sort(key=lambda h: (h[0], h[1]))
    return hits, words


def report(path: Path, hits, words: int) -> str:
    counts = Counter(h[1] for h in hits)
    per_k = (len(hits) / words * 1000) if words else 0
    out = [
        "---",
        f"created: {datetime.now():%Y-%m-%dT%H:%M}",
        "source: aisms.py",
        "type: review",
        "status: ready",
        f"chapter: {path.name}",
        f"words: {words}",
        f"tells: {len(hits)}",
        f"tells_per_1000_words: {per_k:.1f}",
        "---",
        "",
        f"# AI-tells report: {path.name}",
        "",
        f"**{len(hits)} flags in {words:,} words ({per_k:.1f} per 1,000).** These are flags, not verdicts. "
        "Fixes are in `standards/ai-tells.md`.",
        "",
        "| Check | Count |",
        "|---|---|",
    ]
    for check, label in CHECKS.items():
        if counts.get(check):
            out.append(f"| {label} | {counts[check]} |")
    if not hits:
        out.append("| (none) | 0 |")
    out += ["", "## Flags", ""]
    for check, label in CHECKS.items():
        group = [h for h in hits if h[1] == check]
        if not group:
            continue
        out.append(f"### {label}")
        for line_no, _, match, ctx in group:
            out.append(f"- [ ] L{line_no}: **{match}**: {ctx}")
        out.append("")
    return "\n".join(out).rstrip() + "\n"


def default_out(chapter: Path) -> Path:
    if chapter.parent.name in {"drafts", "manuscript"}:
        return chapter.parent.parent / "reviews"
    return chapter.parent


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("chapters", nargs="+", type=Path)
    ap.add_argument("--out", type=Path, help="folder for reports")
    ap.add_argument("--stdout", action="store_true", help="print the report instead of writing a file")
    ap.add_argument("--banned", type=Path, default=STANDARDS / "banned-words.txt")
    ap.add_argument("--names", type=Path, default=STANDARDS / "cliche-names.txt")
    args = ap.parse_args(argv)

    banned, names = load_banned(args.banned), load_names(args.names)
    for ch in args.chapters:
        if not ch.is_file():
            print(f"skip: {ch} is not a file", file=sys.stderr)
            continue
        hits, words = scan(ch.read_text(encoding="utf-8"), banned, names)
        rep = report(ch, hits, words)
        if args.stdout:
            print(rep)
            continue
        out_dir = args.out or default_out(ch)
        out_dir.mkdir(parents=True, exist_ok=True)
        dest = out_dir / f"{ch.stem}-aisms.md"
        dest.write_text(rep, encoding="utf-8")
        print(f"{ch.name}: {len(hits)} flags ({words} words) → {dest}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
