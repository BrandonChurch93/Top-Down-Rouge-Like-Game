# Decision 6, lords' new bodies: lords_bodies_sweeper

Nov 29, 2026, about 2:40 PM MT. Slice: EN59 to EN63 (phases II and III of lands 2 to 6), compared with EN35, EN41 and Castellan Vane (EN6 take 2).

## Verdict

- EN59-1 Horned Warden II: keep. MEASURED shape overlap with phase I 0.66; roots tether the cloak as the lords file asks. Drift: antlers taller with more tines than EN22-4.
- EN59-2 Horned Warden III: keep. Torn mantle, pale shoulder, head lowered, as asked; overlap with I 0.61, with II 0.56. Same antler drift.
- EN60-1 / EN60-2 Drowned Baron II / III: keep both. Cape soaks black, anchor dragged low (II), cape in strips with the anchor upright in front (III), as asked. Overlap 0.57 / 0.64. Weak contrast on the mire floor (see Evidence).
- EN61-1 / EN61-2 Pharaoh of Dust II / III: keep both. Pillars cant (II) and lie level with lit caps (III), sand narrows to a funnel, as asked. Overlap 0.69 / 0.60.
- EN62-1 Winter Sovereign II: keep. Diamonds level like spearheads, staff low, as asked. Weakest change of the five II phases (overlap 0.74).
- EN62-2 Winter Sovereign III: draw again. MEASURED overlap with phase II 0.81, the highest of any phase pair. The crown is not split into separate blades and the brow is not bowed. Ask for split crown blades, head bowed, shoulders down on a low staff brace, and a lower, narrower mantle.
- EN63-1 / EN63-2 Ashen Monarch II / III: keep both. Censer raised on a glowing chain (II); lance low and censer dragged (III), as asked. Overlap 0.63 / 0.69. Flag: red-range share rises I 8.3%, II 12.4%, III 15.1%, and the file says the ember art must not use the danger colour.
- EN35-1 Gloaming Queen I: keep. EN35-2 II: change. The train rises, but the veil is not split into two planes. EN35-3 III: draw again. The veil is still on, where the file asks for a bare dark-glass face, and the palette barely moves (colour distance 2.0).
- EN41-1 / EN41-2 Dawn Archon I / II: keep. EN41-3 III: keep, with one fix: the halo is still two rings, and the file asks for three arcs.
- Castellan Vane EN6 take 2, phases I to III: keep. His phases differ most (overlap 0.47 to 0.56) and set the bar. I did not open strips AT1-4 and AT18 (UNKNOWN).
- Eight lords as a set: eight different designs (PROPOSAL). Their dark shapes fall into three families (MEASURED overlap 0.57 to 0.66; see Evidence). Colour keeps them apart.

## Evidence

Method (MEASURED). Each figure was cut from its grey tile by colour distance from the corner background, and the stamped label band was removed. Phase I comes from the Round 3 sheets: the lower-right quarter of EN22, EN23, EN24, EN25 and EN26 take 2, and the three thirds of EN6 take 2. Phases II and III come from the Round 5 tiles.

- Shape overlap: each mask was scaled to equal area, centred on its centroid, and scored as intersection over union. I took the better of the plain and mirrored scores, because facing is mirrored in game.
- Colour: CIELAB, with k-means (4 colours) per body. The palette distance is the weighted distance to the nearest phase I colour.
- Scripts: `planning-workspace/lords_bodies_sweeper/ext.py`, `meas.py`, `lineup.py`; raw numbers in `meas.txt`.

| Lord | Phase tile | Overlap vs I | Overlap II vs III | Mean colour dE vs I | Palette dE vs I |
|---|---|---|---|---|---|
| Vane | EN6 t2 II / III | 0.50 / 0.47 | 0.56 | 2.2 / 4.9 | 4.4 / 4.8 |
| Warden | EN59-1 / EN59-2 | 0.66 / 0.61 | 0.56 | 1.7 / 2.4 | 2.1 / 5.3 |
| Baron | EN60-1 / EN60-2 | 0.57 / 0.64 | 0.59 | 2.5 / 3.2 | 6.7 / 7.7 |
| Pharaoh | EN61-1 / EN61-2 | 0.69 / 0.60 | 0.65 | 4.1 / 4.8 | 7.6 / 7.4 |
| Sovereign | EN62-1 / EN62-2 | 0.74 / 0.73 | 0.81 | 4.8 / 5.8 | 5.4 / 6.4 |
| Monarch | EN63-1 / EN63-2 | 0.63 / 0.69 | 0.63 | 5.0 / 6.0 | 4.8 / 7.2 |
| Queen | EN35-2 / EN35-3 | 0.59 / 0.52 | 0.73 | 2.0 / 4.7 | 1.4 / 2.0 |
| Archon | EN41-2 / EN41-3 | 0.54 / 0.47 | 0.51 | 1.4 / 2.8 | 2.3 / 3.5 |

Reading (PROPOSAL):

- Colour hardly changes between phases for any lord (dE under 8), so a player tells phases apart by shape alone.
- Different lords' phase I shapes overlap 0.36 to 0.66. Any phase pair at 0.73 or above is closer than two different lords, and so reads as the same pose in a fight. That is Sovereign II and III (0.74, 0.73, and 0.81 to each other) and Queen II to III (0.73).
- The best phase changes are Vane, Archon and the Warden's II to III.

Per tile (looked at in `lords_0.jpg` to `lords_3.jpg`, from the tiles named):

- `Rouge lite Game - Round 5 EN59-1 - 1230x960.jpg`, `EN59-2 - 1230x960.jpg`: same bone stag skull, birch-bark plate, bronze poleaxe in the same two hands and moss cloak as EN22-4. Roots drag in II; the mantle is torn short and the head is down in III. Drift the file does not ask for: the antlers grow from a wide, low few-tine rack into a tall many-tine rack in both. It does not break identity.
- `EN60-1 - 1230x917.jpg`, `EN60-2 - 1230x1008.jpg`: same crowned grille face, fur collar, green-bronze plate and two-fluke rusted anchor. No sword or chain, as the file requires. The pose change is large (anchor overhead in I, dragged in II, upright in III).
- `EN61-1 - 1098x1288.jpg`, `EN61-2 - 1098x1288.jpg`: same crown-mask and gold-banded pillars. The II and III bodies are nearly one drawing; only the pillar angle and the narrower funnel change. Phase I's broad sand skirt becomes a corkscrew, as asked.
- `EN62-1 - 1230x1078.jpg`, `EN62-2 - 1230x1078.jpg`: same beard, spire crown and crystal staff. The mantle grows much wider and bluer than EN25-4's. III differs from II mainly in the staff angle and the loss of the level diamonds. The crown in III is one spire cluster, not split blades.
- `EN63-1 - 1230x878.jpg`, `EN63-2 - 1230x878.jpg`: same battlement crown-helm, ember lance and spiked censer. The glow brightens from II to III as asked.
- Danger colour (MEASURED, my count on the JPEG cut, hue 300 to 5 deg, saturation over 0.35): I 8.3%, II 12.4%, III 15.1% of the body. The README, on the clean cut-outs, counts 9,128 and 6,276 pixels for II and III (`README.md`, EN63 entry). The two methods differ, but both show the Monarch carries by far the most red of any lord.
- `EN35-1/2/3 - 1230x878 / 1230x878 / 1230x1182.jpg`: the same hooded silhouette, birch crown, thorn wand and mirror in all three. Only the train widens. The README itself says the phase I picture was passed in as `not this phase's profile` (`README.md` line 540).
- `EN41-1/2/3`: folded wings, then open wings with side-by-side rings, then a crouch on knee and hand with low wings. The halo stays two rings in III.
- Painting level: no broken anatomy, no weapon changing hand or kind, no changed face or helm in EN59 to EN63 (PROPOSAL, by eye at tile size). EN59-1 and EN61-1 touch the canvas edge (STATED, `README.md`, EN59 and EN61 entries `touches edge: yes`). In these tiles that is an antler or cloth tip, not a missing part.

Game size, from the `Game Size` plates (`plates_0.jpg`, `plates_1.jpg`, 1:1 crops). Each plate's caption says 80.0 px per L, with a 2.20 L target length for the Warden; that is about 176 px, against the knight on the Destrier at about 137 px (brief). So the lord is only about 1.3 times the rider's length (MEASURED from the captions and the brief).

| Plate | Floor L | Body L | Colour distance | Body share close to floor colour |
|---|---|---|---|---|
| EN59 (LA2) | 31 | 30 | 20 | 4% |
| EN60 (LA3 mire) | 38 | 27 | 11 | 22% |
| EN61 (LA4 sand) | 61 | 35 | 36 | 10% |
| EN62 (LA5 snow) | 60 | 30 | 30 | 9% |
| EN63 (LA6 ash) | 35 | 24 to 27 | 13 | 23% |
| EN35 | 41 | 25 | 24 | 1% |
| EN41 | 64 | 41 | 28 | 9% |

`Body share close to floor colour` means body pixels within dE 15 of the floor's mean colour. The Baron and the Monarch blend most with their floors (PROPOSAL: give them a rim light or dark outline in the engine, not a redraw). The Pharaoh's sand funnel is the same hue as its floor.

Set against each other (`lineup_game_size.jpg`, phase I dark shapes in the bottom row). The cross-lord phase I overlap matrix is in `meas.txt`. Three shape families:

- upright figures with a pole weapon: Vane, Archon, Queen (0.57 to 0.63);
- robed casters with a crown: Pharaoh, Sovereign, Queen (0.59 to 0.66);
- hunched heavy armour with a weapon: Warden, Baron, Monarch (0.59 to 0.63).

Colour and motif keep the eight apart: blue heraldry, bone and moss, verdigris, gold and turquoise, ice blue, ember, teal-black, white marble.

The Monarch's phase I dark shape has a flat left edge because my quarter crop cut his cloak at the sheet's midline. That is my crop, not the art.

Pictures (each at most 1600 px wide):

- `planning-workspace/lords_bodies_sweeper/lineup_game_size.jpg`: all eight lords, three phases, at game size, with phase I dark shapes.
- `planning-workspace/lords_bodies_sweeper/lords_0.jpg` to `lords_3.jpg`: two lords per picture, I, II and III.
- `planning-workspace/lords_bodies_sweeper/plates_0.jpg`, `plates_1.jpg`: Game Size plates, 1:1 crops.

## Competitors and guidelines

- The Vampire Survivors last boss is The Reaper. It spawns at the time limit and then once a minute, rushes the player and ends the run. Its HP is 655,350 times the player's level, and the page lists one sprite, `Sprite-The_Reaper.png`, with no phases. Its robe and posture resemble Death from Castlevania: Bloodlines (STATED, [Vampire Survivors Wiki, The Reaper](https://vampire.survivors.wiki/w/The_Reaper)).
- Vampire Survivors' bosses mostly reuse regular enemies at a larger size, named `Giant` or `Colossal` (STATED, [Vampire Survivors Wiki, Enemies](https://vampire.survivors.wiki/w/Enemies)). The Ender is an amalgam of the five Reapers (STATED, [Fandom, The Ender](https://vampire-survivors.fandom.com/wiki/The_Ender)).
- Survivor.io bosses (Devourer, Director, Rushgnasher and others) are told apart by their attacks. Rushgnasher `has different phases` in which it shoots lasers and throws its head (STATED, [Pro Game Guides, chapters 1-10](https://progameguides.com/survivor-io/how-to-clear-chapters-1-10-in-survivor-io/)). Later chapters reuse bosses as `Mega` versions (same page).
- Where these lords stand (PROPOSAL): neither competitor page shows a boss whose body changes by phase. Vampire Survivors reuses one sprite at a larger scale. Ours redraw the body per phase, which already goes past both, as long as each phase reads by shape at game size. How their boss sprites look at game size was not compared picture against picture (UNKNOWN).

## Against my own verdict

- Phases may not need to differ in shape at all. The boss bar, the phase-break overlay (UI51) and the floor cues already tell the player. Moreover, the lords file asks for continuity (`not another running silhouette` for the Warden), so high overlap can be the intent. On that reading, EN62-2 and EN35-3 pass, and redrawing them costs a round for a small gain.
- The Monarch's red share may be rust and ember orange that my hue window catches as JPEG noise, not true danger colour. The README's count on clean cut-outs is far lower.

## Unknown

- AT1-4 and AT18 (Vane's phase strips): not opened in the time.
- Each lord's final lengthL: only the Warden's 2.20 L is on a plate caption. So whether each lord is `plainly the biggest thing` beside the land's 3x bosses and crowds is not measured.
- How the competitors' boss sprites look beside ours at game size.
