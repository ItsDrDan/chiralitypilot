# Chirality Pilot! (CHEM 3B)

3-D arcade study game by Dr. Dan (ItsDrDan) for chirality and stereoisomers. A small ship flies around real 3-D molecules; students turn them (drag on a phone, mouse or arrow keys on a desktop) and fly to the carbon they choose.

- **⭐ Star Chart**: star every chiral carbon. A wrong carbon says why it isn't chiral (CH₂/CH₃, a double bond, two identical groups named for that molecule, identical paths around a ring). Then 2ⁿ: how many stereoisomers at most.
- **🪞 Mirror Gate**: identical, enantiomers, diastereomers or constitutional isomers. 🪞 *Line them up* fits one molecule onto the other and rings each chiral carbon green (matches) or coral (flipped).
- **⚓ Fischer Dock**: dock on the carbon that decides D or L (bottom-most chiral carbon of a sugar; the α-carbon of an amino acid). The molecule turns to the Fischer view, the student calls D or L, then sees the Fischer projection.
- **🔄 Swap Bay**: tap two groups on the ★ carbon of your copy to swap them (both branches turn 180° about the line between them). Goal: make the mirror image, or make a mirror image match the target. One swap = enantiomer, two = same molecule.
- **✋ Fischer Moves**: a Fischer projection, then the same one after a move (turned 90° or 180° in the page, one pair swapped, two pairs swapped, or three groups turned around H). Same molecule or mirror image? The move is acted out on the stage; ▶ Replay shows it again.
- **💍 Sugar rings** (CHEM 3B 8.3): fly to the anomeric carbon of a ring sugar (glucose, galactose, fructose, ribose); the ring turns flat into a Haworth view and the student calls α or β. Star Chart counts the extra chiral carbon (5 in ring glucose, 4 in the open chain); Mirror Gate: α vs β = diastereomers (anomers), α-D vs α-L = enantiomers.
- **🔭 Beyond 3B: R/S** (`?course=28A`, organic majors and MCAT): 🔐 Priority Lock (tap groups in CIP order, ties explained sphere by sphere), R/S with group 4 in back or toward you, meso compounds. The CHEM 3B course itself uses no R/S, meso or E/Z, as in the CHEM 3B textbook.

Modes, Learn → Practice → Test: **Flight School** (14 lessons, +4 beyond), **Missions** (18 with 3 stars, +5 beyond), **Hyperdrive** (8 mixed, 10 beyond, ends with a skill report by topic). 🔁 **Fix my mistakes**: every challenge you miss comes back until you get it right twice (now, then a day later). Returning students see ▶ **Continue**, ☀️ **Daily Flight** (3 a day, day streak) and 🔁 **due for review** at the top.

## How it works
Every molecule (72) is a SMILES string with `@`/`@@`. The page parses it, embeds it in 3-D (springs plus a chiral-volume term that keeps each center's handedness), and computes chiral carbons, groups, CIP priorities, R/S, D/L and the relation of two molecules. Nothing about the chemistry is typed by hand except the expected answers that `tools/check.js` compares against.

- Core (parser, embed, chirality, CIP, D/L, relations, molecules, lessons, missions): between `/*CORE-START*/` and `/*CORE-END*/` in `index.html`.
- 3-D drawing: Canvas 2-D (no WebGL), pixel ratio capped at 2 (1.5 on small phones), low-detail mode after slow frames, reduced-motion fallback (no spin or flight).
- `assets/kit3d.js`: copy of the shared Kit3D model-kit engine (atom colors, best view). Listed in `catalog/shared-files.json`.
- Shared live files: tour.v2, track.js, present.js, embed.js (ddView, `?mute=1`), party.v1, methods.v1 (method cards added locally with `ddMethod.add`), icons, chemparse, itsdrdan.css.

## Checks
`~/.local/node/bin/node tools/check.js` recomputes every chiral center, priority order, R/S and D/L label, hand-checked reasons, meso compounds, every lesson and mission, each ring sugar's α/β, D/L and Haworth up/down pattern against the 3-D model, the Fischer-move rule for every one-carbon Fischer view, and one swap/two swaps for every single-center molecule (2,570 checks).

## Deep links
`?mode=learn|missions|test&level=N` · `?course=28A` · `?mol=<id>&task=tag|dock|rs` (one molecule, e.g. for the textbook) · `?mute=1` · `?motion=0` (reduced motion, as with the system setting) · `?view=lab` (compact view for a textbook box: only the play card plus "Open the full game") · `?project` (📽️ projector warm-up for class: 8 class votes, big text, nothing saved; add `&sec=8.2` to pick the textbook section; Shift+V turns it on or off)

Current version: **1.7** (2026-12-16).
- 1.7 (2026-12-16): 🧪 Sugar Lab. New Lesson 15 "Epimers: one carbon different" and Mission 19 "Sugar Lab" (textbook 8.2–8.4): the new 🔍 Epimer Hunt lines two sugars up side by side with C1…C6 labels, and the student flies to the one chiral carbon that differs (glucose/galactose C4, glucose/mannose C2, glucose/allose C3, erythrose/threose C2). Gate answers now say when diastereomers are epimers, and that glucose and fructose are functional group isomers. Wrong-answer highlights: a wrong tap on a carbon colors its four groups on the molecule, with matching groups in coral marked "same" (a C=O partner is marked "double bond"); missed carbons get the same picture. 📽️ Projector warm-up (`?project`, or Shift+V): 8 class-vote cards (gold-ring "chiral or not?" plus gate, dock, epimer and polarimeter cards), large text, a class score at the end, and nothing saved or logged.
- 1.6 (2026-12-16): 📖 Textbook section tags. Every lesson and mission shows its CHEM 3B textbook section (5.5 Stereochemistry, 8.2 Monosaccharides, 8.3 Hexoses, 8.4 Cyclic structures, 10.1 Amino acids; R/S, meso and Fischer moves are marked ➕ extra). The map has 📖 Textbook filter buttons, and the level heading links to the section on LibreTexts. A class page can link to `?sec=8.4` to open a "This week: Textbook 8.4" bar with the next levels for that section, a done count, an "All N" button and a link to read the section.
- 1.5 (2026-12-16): 🎨 Ship paint in the Pilot Log: 8 colors that unlock by level (Gold, Coral L2, Mint L3, Sky L4, Violet L6, Rose L8, Mirror chrome L10, Nebula L12), drawn by recoloring the ship picture; ✨ star trail from level 5 (off with reduced motion); level-up toasts name the new paint. Bigger tap targets on touch screens: each atom answers from farther away, and when only carbons count (stars, docking, sugar rings) a tap between a carbon and an H picks the carbon. Fixed a duplicate button id (swap Start over vs Reset progress).
- 1.4 (2026-12-16): Easier to start, reasons to come back. 👆 First flight: a new student lands on lesson 1, a pulsing hand marks the carbon to tap, then the Done button pulses (the automatic tour is off; 🧭 Tour stays one tap away). ▶ Continue (next unfinished lesson, then mission, then Hyperdrive) at the top for returning students, with ☀️ Daily Flight (3 challenges a day, the same for everyone, day streak, 🔥 Daily Pilot and 🌠 Week Flyer badges) and 🔁 "n due for review" (Fix my mistakes). Lesson coach lines show one rule, the rest behind More ▸.
- 1.3 (2026-12-16): 🔄 Swap Bay (lesson 12 + Mirror Workshop mission), ✋ Fischer Moves (lesson 13 + Mirror Workshop), 💍 Sugar rings: anomeric carbon, α or β in a Haworth view (lesson 14 + Sugar Rings mission). New lessons come after lesson 11, so textbook links (`level=1`, `level=11`) are unchanged. 8 ring-sugar molecules (PubChem SMILES). Embed fix: each chiral center now keeps all four neighbor volumes (ring sugars had come out with a center inverted). Hyperdrive adds one swap or Fischer move and one ring. 3 method cards, 3 reference rows, 3 badges; new tiles and badges show an emoji until their art is made (ART-BRIEF section 7).
- 1.2 (2026-12-16): 🔦 Polarimeter (optical activity, CHEM 3B textbook 8.2): lesson 11 and the Polar Lights mission, plus one tube in Scent Sector, Clinic Run, Deep Space, Hyperdrive and Meso Mirror; + or −, mirror images turn light the same amount the other way, racemic = 0°, D/L doesn't predict the sign. 🔁 Fix my mistakes rounds. Hyperdrive skill report. Keyboard play (arrows, N/P, Enter, 1–4, D, H, L, M) and screen-reader readouts. Nav the guide robot, mirrored ships at the Mirror Gate, new tile, background and 2 badges. Fixes from a fresh-eyes review: score for every right call, running Hyperdrive clock, stars = shields, Fischer Dock fades the atoms off the dock carbon, ring paths named, dashed coral rings for flipped carbons, contrast, Present questions with same-looking names skipped, wording. `?view=lab` for textbook boxes.
- 1.1 (2026-12-16): Painted art from ART-BRIEF.md, made with ChatGPT: logo, ship sprite, 4 stage backgrounds (Star Chart, Mirror Gate, Fischer Dock, Beyond), 20 mission tiles, 11 badges (grey until earned), share picture. The canvas drawing stays as the fallback until each picture loads.
- 1.0 (2026-12-16): First version.

## Links for class pages (one per textbook section)

| Section | Link |
|---|---|
| 5.5 Introduction to Stereochemistry | https://itsdrdan.github.io/chiralitypilot/?sec=5.5 |
| 8.2 Classes of Monosaccharides | https://itsdrdan.github.io/chiralitypilot/?sec=8.2 |
| 8.3 Important Hexoses | https://itsdrdan.github.io/chiralitypilot/?sec=8.3 |
| 8.4 Cyclic Structures of Monosaccharides | https://itsdrdan.github.io/chiralitypilot/?sec=8.4 |
| 10.1 Properties of Amino Acids | https://itsdrdan.github.io/chiralitypilot/?sec=10.1 |
