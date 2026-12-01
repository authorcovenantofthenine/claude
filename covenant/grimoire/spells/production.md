# Stages 2–5: Production prompts (used by the n8n pipelines)

Every production prompt starts with this shared preamble:
```
Genre guide excerpts: {{genre_guide_relevant}}
Hard rules: never use names from this list: {{cliche_names}}. Never use these words: {{banned_words}}.
```

## Dossier: Hook Rubric scoring (step 3)
```
Score each of these 5 pitches 1-10 on: conflict clarity, stakes, trope integration, freshness of spin, marketability in {{micro_niche}}.
Return a table with a total for each pitch, then name the winner and give 2 sentences on why.
{{pitches}}
```

## Dossier: Gate A, emotion check
```
Audit this synopsis. For each major character decision, state the internal emotional driver behind it. Flag any decision that exists only because the plot needs it ("mechanical"). Flag any stretch longer than 2 chapters with no emotional stakes. Output: PASS or REVISE, then a bullet list of fixes.
{{dossier}}
```

## Dossier: Gate C, plot logic
```
Audit for plot holes: contradictions, timeline errors, unmotivated actions, solutions that appear without set-up, and threads that are dropped. Output: PASS or REVISE, then a numbered list with the location and a suggested fix.
{{dossier}}
```

## Dossier: Rewrite pass
```
Revise the dossier to resolve every item below. Change only what the feedback requires. Keep the author's ideas intact.
FEEDBACK: {{gate_a}} {{gate_b}} {{gate_c}}
DOSSIER: {{dossier}}
```

## Character: Expansion (one call per character)
```
Using the dossier and the archetype guidance, write a full character profile for {{character_name}} in exactly the structure of this template: {{character_template}}.
Be specific: one concrete backstory wound, a dialogue style with 2 example lines, and slider baselines with a one-line justification each.
DOSSIER: {{dossier}}   ARCHETYPES: {{archetypes}}
```

## Character: Logic gate
```
Check this profile: does the backstory explain the flaw? Does the flaw block the external goal? Does the arc resolve the internal need? Do the sliders match the described personality? Output PASS or REVISE with fixes.
```

## Relationship map
```
Given all of these character profiles, build a relationship map table: A | B | bond | friction point | power balance | dialogue contrast rule. Cover every pair that shares a scene in the dossier.
```

## World entry (one call per entry)
```
Write the world entry "{{entry_name}}" (category: {{category}}) for this story. At least 4 dense sentences, using sight, sound, smell and texture. Then list its rules and constraints and its story use. Stay consistent with: {{existing_entries_summary}} and the worldbuilding standards {{world_standards}}.
```

## Outline: Compile chapter briefs
```
Using the dossier, the character profiles and relationship map, the world entries and the 40-scene template, write chapter outlines for chapters {{from}}–{{to}}.
For each chapter use exactly this template: {{chapter_template}}.
Beats must be imperative ghostwriter instructions with concrete actions, physical interactions and specific dialogue beats. No vague summaries like "they grow closer".
Set all 9 sliders inside the genre's allowed ranges: {{slider_ranges}}.
```

## Outline: Targeted re-prompt (High Priestess)
```
Chapter [X] is currently too vague. Expand this chapter outline to detail explicit character blocking, define the exact spatial catastrophe, and specify how the dialogue reveals the protagonist's core flaw.
```

## Scene brief (Fast tier)
```
From the materials below, build a scene brief for chapter {{n}} using this template: {{scene_brief_template}}.
Include ONLY characters, places and objects that appear in this chapter's beats.
Word target = your estimate × 1.5.
Adjust each present character's sliders from baseline according to this chapter's tension, and track physical state carried over from the previous chapter.
Then do Chronology check 1 against the previous chapter's ending and list any issues.
OUTLINE: {{chapter_outline}}  BIBLE: {{bible}}  PREVIOUS CHAPTER ENDING: {{prev_ending}}
```

## Prose: Subroutine 1, draft (Workhorse tier)
```
You are ghostwriting chapter {{n}} of a {{subgenre}} novel.
Follow the STYLE SHEET exactly. Follow the SCENE BRIEF beat by beat. Write at least {{word_target}} words, and do not rush or summarize beats.
Match the voice and rhythm of PREVIOUS TEXT, which is the author's own edited prose.
Output only the chapter prose, with a "# Chapter {{n}}" heading.

STYLE SHEET: {{style_sheet}} {{genre_style}}
SCENE BRIEF: {{scene_brief}}
PREVIOUS TEXT (last ~2,000 words): {{prev_2000}}
```

## Prose: Chronology check 2
```
Compare the NEW CHAPTER against the STORY SO FAR. Flag: continuity errors (objects, injuries, time, who knows what), dialogue or beats that repeat earlier scenes, and characters acting against their established profile. Give line references and fixes.
NEW CHAPTER: {{draft}}   STORY SO FAR (last ~20,000 words): {{prev_20000}}
```

## Prose: Subroutine 2, polish
```
Rewrite this chapter to fix every issue in the FEEDBACK while keeping the beats, the word count (±10%) and the voice. Remove all AI tells listed in the AISMS REPORT. Output only the revised chapter.
FEEDBACK: {{chronology_2}} {{style_audit}}
AISMS REPORT: {{aisms_report}}
CHAPTER: {{draft}}
```
