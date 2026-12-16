# Chirality Pilot! (CHEM 3B)

3-D arcade study game by Dr. Dan (ItsDrDan) for chirality and stereoisomers. A small ship flies around real 3-D molecules; students turn them (drag on a phone, mouse or arrow keys on a desktop) and fly to the carbon they choose.

- **⭐ Star Chart**: star every chiral carbon. A wrong carbon says why it isn't chiral (CH₂/CH₃, a double bond, two identical groups named for that molecule, identical paths around a ring). Then 2ⁿ: how many stereoisomers at most.
- **🪞 Mirror Gate**: identical, enantiomers, diastereomers or constitutional isomers. 🪞 *Line them up* fits one molecule onto the other and rings each chiral carbon green (matches) or coral (flipped).
- **⚓ Fischer Dock**: dock on the carbon that decides D or L (bottom-most chiral carbon of a sugar; the α-carbon of an amino acid). The molecule turns to the Fischer view, the student calls D or L, then sees the Fischer projection.
- **🔭 Beyond 3B: R/S** (`?course=28A`, organic majors and MCAT): 🔐 Priority Lock (tap groups in CIP order, ties explained sphere by sphere), R/S with group 4 in back or toward you, meso compounds. The CHEM 3B course itself uses no R/S, meso or E/Z, as in the CHEM 3B textbook.

Modes, Learn → Practice → Test: **Flight School** (10 lessons, +4 beyond), **Missions** (15 with 3 stars, +5 beyond), **Hyperdrive** (8 mixed, 10 beyond).

## How it works
Every molecule (64) is a SMILES string with `@`/`@@`. The page parses it, embeds it in 3-D (springs plus a chiral-volume term that keeps each center's handedness), and computes chiral carbons, groups, CIP priorities, R/S, D/L and the relation of two molecules. Nothing about the chemistry is typed by hand except the expected answers that `tools/check.js` compares against.

- Core (parser, embed, chirality, CIP, D/L, relations, molecules, lessons, missions): between `/*CORE-START*/` and `/*CORE-END*/` in `index.html`.
- 3-D drawing: Canvas 2-D (no WebGL), pixel ratio capped at 2 (1.5 on small phones), low-detail mode after slow frames, reduced-motion fallback (no spin or flight).
- `assets/kit3d.js`: copy of the shared Kit3D model-kit engine (atom colors, best view). Listed in `catalog/shared-files.json`.
- Shared live files: tour.v2, track.js, present.js, embed.js (ddView, `?mute=1`), party.v1, methods.v1 (method cards added locally with `ddMethod.add`), icons, chemparse, itsdrdan.css.

## Checks
`~/.local/node/bin/node tools/check.js` recomputes every chiral center, priority order, R/S and D/L label, hand-checked reasons, meso compounds and every lesson and mission (1,710 checks).

## Deep links
`?mode=learn|missions|test&level=N` · `?course=28A` · `?mol=<id>&task=tag|dock|rs` (one molecule, e.g. for the textbook) · `?mute=1` · `?motion=0` (reduced motion, as with the system setting)

Current version: **1.1** (2026-12-16).
- 1.1 (2026-12-16): Painted art from ART-BRIEF.md, made with ChatGPT: logo, ship sprite, 4 stage backgrounds (Star Chart, Mirror Gate, Fischer Dock, Beyond), 20 mission tiles, 11 badges (grey until earned), share picture. The canvas drawing stays as the fallback until each picture loads.
- 1.0 (2026-12-16): First version.
