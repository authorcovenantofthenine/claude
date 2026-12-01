# Stage 1: Genre architecture prompts

## 1. Tropes and subgenre expectations (Research mode on)
```
Please conduct a deep research evaluation and provide a complete, categorized breakdown of major and minor tropes within the subgenre of [SUBGENRE, e.g. Cozy Science Fiction]. Detail reader expectations, tone standards, found family dynamics, and foundational technological or environmental constraints. Format the output in clean Markdown with clear operational headers.
```
→ Save to `genre-guides/<subgenre>/06-tropes.md` (and pull the relevant parts into 03 and 04).

## 2. Chapter-by-chapter plot template
```
Act as a master narrative structure architect specializing in [SUBGENRE]. Generate a detailed, chapter-by-chapter plot template covering [CHAPTER COUNT, e.g. 18 to 40 chapters]. For each individual chapter, define: 1. Core Narrative Objective, 2. Emotional Arc Transition, 3. Micro-Conflict & Reader Hook, and 4. Specific Trope Integration Points. Ensure the structure perfectly balances subgenre expectations without relying on generic narrative placeholders.
```
→ Merge into `02-plot-template-40-scenes.md`.

## 3. Story-hack scene extraction (n8n: one call per scene)
```
You are a story structure analyst. Analyze ONE scene from {{source_title}}.
Return ONLY YAML matching this schema, with no commentary:
summary, characters, setting, conflict, tropes, intensity (1-10), spice (1-10), violence (1-10), swearing (1-10), archetypal_duty.
Rating rubrics: {{sliders_rubric}}
archetypal_duty must describe the scene's function with ALL names, places and unique objects replaced by roles
(e.g. "secondary comic characters escape an overwhelming threat carrying the key asset").

SCENE {{scene_number}}:
{{scene_text}}
```

## 4. Story-hack macro synthesis (Deep tier)
```
Below are scene-by-scene extractions of {{source_title}}.
1. Identify the 3-5 thematic pillars.
2. List the trope patterns and where in the story they land (as % of runtime).
3. Compress the scenes into an archetypal 40-scene template. Each row: scene #, beat name, archetypal duty (no names), intensity, pacing.
Never use character names, place names, or distinctive plot specifics from the source.

{{all_scene_yaml}}
```

## 5. Kit-bash into a genre guide (Deep tier)
```
Here are [N] story-hack syntheses from the [SUBGENRE] subgenre. Kit-bash them into one master 40-scene template:
- Keep a beat only if it appears (in some form) in at least 2 sources, OR mark it "[single-source — rewrite]".
- Average the slider values per scene and give a min–max range.
- Output the same table format as the inputs.
```
