# Chirality Pilot!: art brief

**Status (2026-12-16):** all made with ChatGPT. v1.1: logo, ship, 4 backgrounds, 20 mission tiles, 11 badges (+ a spare locked badge, not used), share.jpg. v1.2: Nav the guide robot (nav, nav-cheer, nav-hmm), the Polar Lights tile, a polarimeter background (bg-light), Light Bender and Comeback badges. The mirrored ship is the ship sprite flipped in code (a true mirror image), drawn at the Mirror Gate.

All art must be original. The ship and world are our own design: not based on any commercial flying or space game, and no look-alike ships, logos or characters.

The game works now with drawn placeholders (a canvas-drawn arrow ship, a canvas starfield, emoji badges, an SVG logo). Each item below replaces one of those. Keep files small (phones): PNG or WebP, transparent where noted, under about 80 KB each.

## 1. The ship (most important)
- A small, friendly scout ship, seen from above and slightly behind, pointing up. Round and readable at 28–40 px tall.
- Color: warm gold body (#f7c968) with a coral engine glow (#ff7d73) so it stands out against dark blue space and the black, white, red and blue atoms.
- Idea that ties to the topic: the ship is mirror-symmetric *except* for one small fin or stripe on one side, so the ship itself is "chiral". (Optional: a mirrored version for the Mirror Gate.)
- Files: `assets/ship.png` (256 × 256, transparent), plus `ship-boost.png` with a brighter flame for flight.

## 2. Backgrounds (behind the molecules)
- Dark navy space (#0d1630 → #1b2a55), very low contrast so atoms stay readable. No bright planets behind the center.
- One per area: Star Chart (soft star field), Mirror Gate (a faint glassy mirror line down the middle), Fischer Dock (a faint docking grid / cross), Beyond 3B (a deeper violet nebula).
- Files: `assets/bg-tag.webp`, `bg-gate.webp`, `bg-dock.webp`, `bg-beyond.webp`, 1200 × 800, drawn so that cropping to a square (phones) still works.

## 3. Logo and hub tile
- Title "Chirality Pilot!" with the ship flying past a left and a right hand (mirror images) or a starred carbon.
- Files: `logo.png` (512 × 512, for the Study Hub tile) and a wide version 1200 × 630 for sharing.

## 4. Mission map tiles (20)
- Small round planet/moon badges, one per mission, about 96 × 96. Names from the game: Launch Pad, Sour Belt, Amino Nebula, Ring Moons, Pharmacy Station, Sugar Comet, Mirror Moons, Diastereomer Drift, Asteroid Sort, Fischer Dock, Sugar Harbor, Protein Port, Scent Sector, Clinic Run, Deep Space; Beyond 3B: Priority Lock, Tie Breakers, Backwards View, Ring Priorities, Meso Mirror.
- Locked state: the same tile in grey.

## 5. Badges (11)
First Star, Star Chart, Clean Flight, Mirror Master, Dock Pilot, Flight School, Ace, Deep Space, Hyperdrive, On Fire, Priority Pro. Round, 96 × 96, same frame style, color fills when earned.

## 6. Optional: a guide character
A small robot navigator ("Nav") who appears in the coach line with 3 faces: normal, cheering, "hmm" (for hints). 160 × 160 each, transparent. Not a person or a known character.

## Rules
- Atom colors stay as they are (Kit3D: C black, H white, O red, N blue, S yellow, halogens green/brown). Art never recolors atoms.
- No text baked into images except the logo.
- Good contrast for color-blind players: never rely on red vs green alone (the game already uses green vs coral plus dashed rings).

## 7. v1.3 pictures (done 2026-12-17)
Same styles as sections 4 and 5 above. Until these exist the game shows an emoji (`ART_TODO` in index.html); remove each id from `ART_TODO` when its file is added.
- Mission tiles (96 × 96 planets/moons, like the others): `tile-swap.webp` Mirror Workshop (a space workshop with two robot arms swapping colored balls), `tile-anomer.webp` Sugar Rings (a ringed planet whose ring is a hexagon). Lesson tiles are not used.
- Badges (96 × 96, same frame): `badge-swap.webp` Swap Master (two curved arrows trading places), `badge-fmove.webp` Fischer Juggler (a plus-sign cross with a turning arrow), `badge-ring.webp` Ring Reader (a hexagon ring with one arrow up and one down (no letters)).
- v1.7 mission tile: `tile-sugarlab.webp` Sugar Lab (a small space lab with two hexagon-ring flasks side by side, one glowing spot that differs).
- v1.4 badges: `badge-day3.webp` Daily Pilot (a small sun with a flame), `badge-day7.webp` Week Flyer (a shooting star with a 7-dot trail, no digits).

## 8. v1.12 pictures (done 2026-12-17)
- Mission tiles (same round style as section 4): **Drug Store Run** (a little space pharmacy with a pill-capsule sign), **Mirror Medicine** (two capsules facing each other across a mirror line), **Pharmacy Finals** (a stethoscope ring around a small planet). Files `assets/tile-rxA.webp`, `tile-rxB.webp`, `tile-rxC.webp`, 96 × 96.
- Badge **Boss Hunter** (same style as section 5): a friendly, original space creature (not any known game's alien) inside the badge ring. File `assets/badge-boss.webp`.
- Remove `rxA`, `rxB`, `rxC` and `boss` from `ART_TODO` in index.html once the files exist.

## 9. v1.13 pictures (done 2026-12-17)
- Made with ChatGPT 2026-12-17 from two sheets (source PNGs in Study Games/Chirality Pilot art source). ART_TODO is now empty.
- Mission tiles (same round style as section 4): **Paper Planes** (a paper airplane folded from a page with a wedge-and-dash drawing on it), **Line Drawings** (a pencil drawing a zigzag molecule), **Exam Day** (a clipboard with two small molecule drawings and a check box), **Mirror Workshop** (a friendly robot arm holding a molecule up to a mirror; this mission is now named **Builder Bay**, same tile), **Diastereomer Forge** (an anvil with a glowing ★ carbon). Files `assets/tile-paA.webp`, `tile-paB.webp`, `tile-paC.webp`, `tile-flA.webp`, `tile-flB.webp`, 96 × 96.
- Badges (same style as section 5): **Paper Pilot** (a paper airplane with a gold star) and **Isomer Builder** (a wrench crossed with a ★). Files `assets/badge-paper.webp`, `assets/badge-builder.webp`.
- Lesson tiles are not needed (lessons use the 🎓 icon).
- Remove `paA`, `paB`, `paC`, `flA`, `flB`, `paper` and `builder` from `ART_TODO` in index.html once the files exist.


## 10. v1.15–v1.16 pictures (done 2026-12-17)
- Made with ChatGPT 2026-12-17 from a style sheet of four older tiles (full PNGs in Study Games/Chirality Pilot art source/v116-rs-tiles). ART_TODO is now empty.
- Mission tiles, same round style as section 4, 136 px WebP: **Paper Priorities** (paper with a wedge-and-dash molecule and 1 2 3 4), **Fischer Flip** (a Fischer cross with a curved arrow), **Newman Station** (a station seen end-on like a Newman projection), **Full Names** (a name badge reading (2R,3S)), **Blueprint Bay** (a blueprint of a molecule with a pencil; build from the name), **Translator Ring** (a cross, a circle with spokes and a zigzag joined by arrows; drawing conversions). Files assets/tile-rs5.webp to tile-rs10.webp.

## 11. v1.17–v1.19 pictures (done)
- Four mission tiles, same round style as section 4, 136 px WebP, made together in one ChatGPT zip:
  - **Spin Station** (rs11): a space station seen end-on like a Newman projection, its outer ring turning, with a curved arrow and a small energy hill. File assets/tile-rs11.webp.
  - **Double-Bond Dock** (ez1, CHEM 3B): two ships docked by a double bridge (C=C), one on each side, like an E/Z alkene. File assets/tile-ez1.webp.
  - **Mixed Signals** (ez2, majors): a double bond and a starred chiral carbon side by side with signal flags, for names like (2E,4S); no letters in the picture. File assets/tile-ez2.webp.
  - **Chair Lift** (ch1, majors): a cyclohexane chair shape as a ski-lift chair over a planet, with up/down (axial) and outward (equatorial) arrows. File assets/tile-ch1.webp.
- Done 2026-12-18 (ChatGPT zip chair-tiles.zip; full PNGs in Study Games/Chirality Pilot art source/v119-tiles). ART_TODO is empty.
