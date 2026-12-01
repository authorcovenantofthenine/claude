# Potion: Characters and world (Stage 3)

| | |
|---|---|
| **Owner** | n8n |
| **Trigger** | `books/<book>/dossier.md` reaches `status: approved` |
| **Status** | Spec |

## Characters
1. **Parse:** extract the list of required characters from the dossier (Fast tier, returns JSON).
2. **Loop, one character per call** (keeps the context small): expansion → logic gate → one revision if the gate says REVISE → `series/<series>/bible/characters/<name>.md`.
3. **Relationship map:** one call over all the profiles → `relationship-map.md`.

## World
1. **Parse** the setting requirements from the dossier into the 10 categories.
2. **Loop, one entry per call:** at least 4 sensory sentences, then the logic gate against existing entries and the genre's worldbuilding standards, then a revision.
3. Write each entry to `series/<series>/bible/world/<category>-<name>.md`.

## Confirm
The High Priestess reviews the profiles, especially the sliders and dialogue style, and sets `status: approved`.

## Test cases
- [ ] A 6-character dossier produces 6 files and a map that covers every pair who share a scene
- [ ] Every world entry has 4 or more sentences and mentions at least 2 senses other than sight
