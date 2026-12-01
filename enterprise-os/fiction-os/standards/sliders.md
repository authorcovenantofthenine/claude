# Slider rubrics

Sliders turn tone into numbers, so prompts and checks can enforce it. Always paste the rubric line along with a number. A bare "spice: 3" means nothing to a model.

## Character behavioral sliders (−10 to +10)

Set a baseline in the character profile. The scene brief adjusts them for the current scene's pressure (see `pipelines/fiction-prose.md`, step 4).

| Slider | −10 | 0 | +10 |
|---|---|---|---|
| **Stress ↔ Calm** | Panic-prone, volatile | Ordinary composure | Unshakeable composure |
| **Fear ↔ Courage** | Paralyzed by risk | Cautious but willing | Reckless audacity |
| **Intimacy ↔ Isolation** | Hyper-vulnerable, overshares | Opens up to trusted people | Guarded, distant |

## Chapter and plot sliders (1 to 10)

Each chapter brief carries all nine. The genre guide (`05-prose-style-guide.md`) sets the **allowed range** for each slider in the subgenre. A cozy sci-fi book might cap Swearing at 2 and Violence at 4.

| Slider | 1 | 5 | 10 |
|---|---|---|---|
| **Spice** | Clean, fade-to-black | Moderate sensual friction | Explicit |
| **Violence** | No physical conflict | Minor scuffles or threat | Explicit, visceral |
| **Swearing** | No profanity | Mild colloquial swearing | Heavy, explicit |
| **Tension** | Stillness, safety | Moderate pressure | Immediate threat, crisis |
| **Dread** | Full optimism | Creeping unease | Overwhelming psychological terror |
| **Emotional intimacy** | Complete internal distance | Moderate vulnerability | Deep core exposure |
| **Relationship tension** | Perfect harmony | Passive-aggressive friction | Open interpersonal warfare |
| **Pacing energy** | Slow, contemplative | Steady movement | High-speed action |
| **Humor** | Deadly serious | Light wit | Screwball comedy or satire |

## Scene-extraction ratings (story hacking)

Story-hack extraction uses four of these on the same 1–10 scale: **Intensity** (= Tension), **Spice**, **Violence** and **Swearing**. That makes extracted templates directly comparable with your own chapter briefs.
