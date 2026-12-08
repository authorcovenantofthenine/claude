# Second Brain OS

A personal AI operating system drawn as a living brain, with a physical meeting room where your agents talk.

Live (private to you): https://claude.ai/artifact/GPS635rsniAYrgXSPq8WL8

## Brain view
- **Lobes = regions of your second brain**
  - Frontal lobe → Projects (plans, goals, decisions)
  - Parietal lobe → Areas (ongoing areas of life)
  - Temporal lobe → Memory (notes, facts, meeting minutes)
  - Occipital lobe → Ideas (inspiration, what-ifs)
  - Cerebellum → Routines (habits, automations)
  - Brainstem → Inbox (raw captures)
- **Neurons = notes.** **Synapses** form automatically between notes that share meaning, and signals fire along them.
- **Capture:** a new thought enters at the brainstem and travels to its lobe (auto-filed by keywords, or pick one yourself).
- **Think:** search lights up matching neurons and spreads activation to connected ones. In live mode, **Ask** answers from your notes.
- **Sleep cycle:** files everything in the Inbox and rebuilds connections. In live mode Claude does the filing.
- Click a neuron to edit it, move it to another lobe, follow its links or delete it (with undo). You can back up or restore the whole brain as JSON.

## Agent room
A lamp-lit room with a round table and a holographic brain in the middle. Five default agents sit around it: Atlas (Strategist), Forge (Builder), Mnemo (Archivist), Muse (Creative) and Sentinel (Critic). You can rename them, rewrite them, add or remove them under **Edit team** (up to 6).
- **Convene:** give a topic and the agents take turns. Before speaking, each one recalls related notes from your brain, and you can watch those notes fire. The Archivist closes with minutes.
- **Speak to the room** to jump in. Say an agent's name to direct the question to them.
- **Save minutes to brain** files the meeting as a Memory neuron.

## Modes
- **Opened as the Claude artifact:** the agents think with Claude (the `sample` capability) and your brain is saved privately to your Claude account (the `db` capability, `data/users/<you>/brain`).
- **Opened as a local file:** everything still works as an offline simulation with scripted agent replies, and the brain is saved in browser storage.

The starter notes are samples. Delete them whenever you like.

## Files
- `index.html`: the whole app in one file (no build step, no dependencies)
