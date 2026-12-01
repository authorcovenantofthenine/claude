# Stage 6: Editing prompts

## 1. Inline fix (use on a selected passage)
```
Make this selection more concise, delete all abstract metaphors, remove filter verbs, and enhance sensory details. Keep the POV character's voice. Return only the revised passage.
```

## 2. Targeted AISM fix (paste one flag from the aisms.py report)
```
This passage contains the AI tell "[TELL NAME]". Rewrite only this passage to remove it, following this fix rule: [FIX FROM standards/ai-tells.md]. Return 3 options.
```

## 3. Subgenre appropriateness pass
```
This is a [SUBGENRE] novel. Allowed ranges: swearing [x–y], violence [x–y], spice [x–y], dread [x–y].
Flag every line that exceeds a range, with a compliant replacement. Do not change anything else.
```

## 4. Developmental audit (Deep tier, whole manuscript or one act)
```
Act as a developmental editor for [SUBGENRE]. Assess: structure against this 40-scene template, pacing (where it sags or rushes), character arc completion, plot holes, theme consistency, and subgenre promise delivery. Rank the top 10 issues by impact. Do not line-edit.
```

## 5. Proofread (Fast tier, one chapter at a time)
```
Proofread for typos, punctuation, grammar and consistency only. Do not change style or word choice. Output a list: original → corrected, with the line. Also list every capitalized proper noun so spelling can be checked against the series bible.
```
