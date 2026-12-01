# story-hacks

Reverse-engineered structure from successful books and screenplays. The output is **archetypal patterns**, not plot copies. Pipeline: `../../pipelines/fiction-story-hack.md`.

One folder per source: `story-hacks/<source-slug>/`
- `source.md`: title, author, subgenre, why it was chosen, and the **legal basis**: public domain, or a copy you own used only for private analysis. Never store copyrighted text in a shared or published location.
- `scenes/NN.md`: one extraction per scene (schema below)
- `synthesis.md`: themes, trope patterns and a 40-scene archetypal template with no names

## Scene extraction schema
```yaml
---
source: <source-slug>
scene: 12
---
summary:        # action and character choices, 2–3 sentences
characters: []  # who is present
setting:        # place plus sensory environment
conflict:       # the main opposing force in this scene
tropes: []
intensity: 1-10
spice: 1-10
violence: 1-10
swearing: 1-10
archetypal_duty: # the scene's job with names removed, e.g. "secondary comic characters escape an overwhelming threat carrying the key asset"
```

## Kit-bashing rule
Combine **3 or more** syntheses into a genre guide. If a beat comes from a single source, rewrite it until you can't recognize the source.
