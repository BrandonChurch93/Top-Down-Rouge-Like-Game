# Decision 9: lords from behind (LB1 to LB8), judged by lord_backs_judge

Written Nov 29, 2026, about 2:40 PM MT. Pictures opened from `references/drafts/round-5/` (tiles, not sheets), fronts from Round 3 sheets and Round 5 tiles. Labels: MEASURED, STATED, UNKNOWN, PROPOSAL.

## Verdict

- LB1 Castellan Vane: keep. Same lord in all three phases, weapon changes sides as a real turn should, silhouette clearly different from the front (MEASURED, silhouette overlap 0.27 to 0.53). Missing: game-size plates (PROPOSAL: make them by code).
- LB2 The Horned Warden: keep. Same parts; back poses stand more upright than the front lunges (MEASURED, height/width 0.59 to 0.69 front, 0.96 to 1.04 back), which is acceptable for a turn.
- LB3 The Drowned Baron: keep. Anchor changes sides correctly in all three phases; strongest back-view painting of the set (by eye, PROPOSAL).
- LB4 Pharaoh of Dust: change: do not build a back set; mirror the front only. He has no weapon, is symmetric, and his back is almost the front without a mask (MEASURED, overlap 0.69 to 0.73). In grey at phone size facing cannot be named (by eye).
- LB5 The Winter Sovereign: draw again, or drop to mirror only. The staff stays on screen right in all three, so he has swapped hands (a true turn puts it on screen left), and the back is the set's closest copy of the front (MEASURED, overlap 0.79 to 0.82). It reads as a large cloak.
- LB6 The Ashen Monarch: keep. Lance and censer change sides correctly; the back reads as a different shape (overlap 0.35 to 0.59). Missing: game-size plates.
- LB7 The Gloaming Queen: keep the pictures, low value. Mirror and wand change sides correctly, but the veil is symmetric (overlap 0.70 to 0.83), so at game size only the hand items show which way she faces. PROPOSAL: mirror only unless the play test says otherwise.
- LB8 The Dawn Archon: change LB8-1 (draw again), keep LB8-2 and LB8-3. In LB8-1 the spear stays on screen right and the wings are layered as in the front (overlap 0.79), so it is the front with the face painted over. Missing: game-size plates.
- Overall: give lords back views only where the silhouette changes (Vane, Warden, Baron, Monarch, Archon). Mirror the symmetric ones (Pharaoh, Queen, Sovereign). Do not commit to drawing attack strips from behind until a play test on Vane shows the back view helps a player read the attack. The plan itself lists that question as UNKNOWN (PROPOSAL).
- The trial EN42's `passed` rests on less than its own test. There is no greyscale upright-phone plate beside KN1, the height test has no number, and EN42-1 keeps the halberd on screen right, the same hand swap as LB5 (MEASURED by looking at every EN42 file; STATED in the README).

## Evidence

The method, all by code (`planning-workspace/lord_backs_judge/measure.py`, `iou.py`):
- I cut each figure from the flat grey ground (RGB 123,122,118; distance over 30) and took the bounding box.
- Height/width and fill come from that cut.
- Gradient is the mean greyscale gradient inside the figure, as a proxy for painted detail.
- Overlap is the intersection over union of the front and back outlines, each fitted to a 96 by 96 box, with the plain back and with the back mirrored (first number plain).
- Fronts for phase I of lords 2 to 6 are the bottom-right quarter of the Round 3 sheets, and Vane's three are thirds of `Round 3 EN6 take 2`. Those come at a smaller scale, so gradient comparisons against them are rough.

| Back tile | Front used | Height/width front / back | Detail ratio back/front | Outline overlap (plain / mirrored back) |
|---|---|---|---|---|
| LB1-1 / -2 / -3 | EN6 take 2, three poses | 1.59/2.24, 1.28/0.88, 1.00/1.01 | 0.87, 1.02, 0.72 | 0.45/0.50, 0.27/0.55, 0.53/0.43 |
| LB2-1 / -2 / -3 | EN22-4, EN59-1, EN59-2 | 0.59/1.04, 0.69/1.02, 0.68/0.96 | 0.98, 1.04, 0.88 | 0.57/0.45, 0.60/0.43, 0.51/0.42 |
| LB3-1 / -2 / -3 | EN23-4, EN60-1, EN60-2 | 0.69/1.13, 0.65/0.99, 0.93/1.15 | 0.96, 1.03, 1.00 | 0.53/0.67, 0.45/0.54, 0.64/0.66 |
| LB4-1 / -2 / -3 | EN24-4, EN61-1, EN61-2 | 1.02/1.24, 1.13/0.99, 1.15/1.02 | 0.95, 1.10, 0.99 | 0.73/0.58, 0.69/0.56, 0.69/0.58 |
| LB5-1 / -2 / -3 | EN25-4, EN62-1, EN62-2 | 0.81/0.85, 0.90/0.85, 0.80/0.85 | 0.82, 1.07, 0.91 | 0.82/0.56, 0.79/0.74, 0.82/0.64 |
| LB6-1 / -2 / -3 | EN26-4 take 2, EN63-1, EN63-2 | 0.56/0.59, 0.70/0.74, 0.66/0.77 | 1.10, 1.13, 1.00 | 0.59/0.36, 0.35/0.74, 0.50/0.63 |
| LB7-1 / -2 / -3 | EN35-1, -2, -3 | 1.55/1.95, 1.09/1.21, 0.89/0.94 | 0.97, 1.05, 1.02 | 0.70/0.67, 0.75/0.37, 0.83/0.49 |
| LB8-1 / -2 / -3 | EN41-1, -2, -3 | 1.70/1.78, 1.01/1.02, 0.55/0.62 | 0.91, 0.94, 1.07 | 0.79/0.65, 0.63/0.62, 0.61/0.49 |

What this says (MEASURED):
- No back is a dull painting. On the pairs drawn at the same scale (Round 5 fronts), back detail is 0.88 to 1.13 of the front.
- The danger is a back that is the front's outline again. High plain overlap (0.70 and up: LB4, LB5, LB7, LB8-1) means the outline barely changes when the lord turns. A player then has to read facing from small inner detail, which is lost at phone size.

The rule I checked by hand, which hand holds the weapon: seen from above, a figure's right hand is on screen left whenever he faces down-screen and on screen right whenever he faces up-screen. So a one-handed item must change screen side between front and back (PROPOSAL: geometry; MEASURED by looking at each pair).
- It changes correctly in LB1-1 (halberd from screen right to screen left), LB3-1 to -3 (anchor), LB6-1 to -3 (censer), and LB7-1 to -3 (mirror and wand). LB7's own README fault on take 1 says the same (STATED, Round 5 README, `### Lords from behind`, LB7).
- It does not change in LB5-1 to -3 (staff stays screen right), LB8-1 (spear stays screen right) or EN42-1 (halberd stays screen right).
- LB2 (two-handed poleaxe), LB8-2 and LB8-3 (spear held two-handed along the facing) are fine either way.

Per lord, by eye from the tiles (`Rouge lite Game - Round 5 LB<n>-<k> - <W>x<H>.jpg`) beside their fronts. Comparison pictures are in my folder (list below).
- LB1: helm, plume, mantle with tower badge, gold trim, halberd with pennant, and the cropped grey hair with chain in III all match EN6. LB1-2 shows no cape, as EN6-2 shows only torn tails. The halberd in III is full length, as the README notes against ENEMIES-lords.md (STATED). It is good painting, the equal of the front.
- LB2: antlers, leaf mantle, bark plate, poleaxe, root trail in II and shorn mantle in III all match. The skull face is hidden, as it should be from behind.
- LB3: crown, coral collar, weed, the anchor on its ring and the green-bronze plate all match all three phases.
- LB4: headdress, two floating pillars, funnel of sand, blue and cream wraps. The parts match, but nothing tells front from back except the missing mask.
- LB5: crown of ice spires, fur mantle, staff, diamonds. The parts match, but the hand swap noted above is there, and about 80 percent of the outline is cloak.
- LB6: battlement crown, cinder cloak, lance, censer on its chain. All match.
- LB7: antler crown, veil, mirror, wand, the train in II and III. All match.
- LB8: halo rings (two in I, two in II, broken arcs in III), wings, spear, gold plate. All match. In LB8-1 only, the layering and spear side copy the front.

The three tiles of each lord agree with each other in scale of parts and palette, and each set covers phases I, II and III with one still pose per phase (MEASURED: 8 lords, 3 tiles, 24 pictures; STATED, README line 6). They show no attack keys from behind. The plan wanted one tile per phase per lord (STATED, SHEETS-PLAN.md, conditional list after AT88 and AT89, line 2295), so the round delivered what it asked.

Game size (opened every plate):
- Plates exist for EN42-1 to -3 and LB2, LB3, LB4, LB5, LB7, all on the computer at 80.0 px per L, in colour, with no knight beside them. There are none for LB1, LB6 or LB8 (MEASURED by listing).
- I made `phone_grey_all.jpg`: every front and back in greyscale, longest side 2.20 L at 96.4 px per L, which is 212 px, the upright phone (MEASURED).
- At that size the halberd, poleaxe, anchor, lance and censer directions can be named, and Vane, Warden, Baron and Monarch read as turned away.
- The Pharaoh, Sovereign, Queen and Archon I read as the same picture front and back (by eye, PROPOSAL).

## Competitors and guidelines

- Vampire Survivors: STATED. The wiki's animated enemy sprite list has one file per enemy or variant, with none named for a back, up or other direction ([Vampire Survivors Wiki, Animated enemy sprites](https://vampire.survivors.wiki/w/Category:Animated_enemy_sprites)). The game design analysis mentions only a `facing check` for ranged enemies, nothing on sprite directions ([Game Design Lab, enemy design](https://teemo.dev/game-design/vampire-survivors/systems/enemy-opponent-design/)). The plan already rules `Regulars and bosses are painted in one facing and mirrored, as Vampire Survivors does` (STATED, LEAD-RULINGS.md LR39). Do bosses have back views? No page I opened shows one: UNKNOWN beyond that.
- Survivor.io: UNKNOWN. No page I found says how its bosses face.
- Death Must Die: STATED only by a player on Steam, not the developer: characters `only have 1 ... animation direction` and the game does a flip ([Steam discussion](https://steamcommunity.com/app/2334730/discussions/0/4036976402237186500/)). That is weak evidence. Enemy and boss facing is otherwise UNKNOWN.
- HoloCure: STATED, the player sprites mirror left and right with the weapon, so the axe swaps hands ([TV Tropes, HoloCure](https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/HoloCure)). Enemy facing is UNKNOWN.
- Hades: STATED, the characters were 3D-rendered into `thousands upon thousands of frames ... from many different angles`, 942,489 character and enemy frames in all ([Hyperlific](https://www.hyperlific.com/articles/jen-zees-2d-defiance-and-the-hand-that-paints-hades-ii/)). Many facings, but only because of a 3D pipeline. The exact number of directions is UNKNOWN from an opened page.
- Halls of Torment: STATED, the developer says `We create 3D assets in Blender and render them out via scripts as sprites` ([Steam discussion](https://steamcommunity.com/app/2218750/discussions/0/3803901984159893279/)). The number of directions is UNKNOWN.
- Brotato: UNKNOWN (no page opened).
- Does a back view help the player read an attack? No page I opened measures it: UNKNOWN. Guidance says a telegraph must show `which way it goes` and should use pose plus at least one other channel, such as floor marks ([Boss Fight Atlas, Telegraph](https://polyakovin.github.io/boss-fight-atlas/en/mechanics/telegraph/)). The plan already gives every lord attack a locked floor mark (STATED, ENEMIES-lords.md, Targeting line 28), so the mark, not the body, carries the direction. The plan itself lists `whether extra lord facing improves the read enough to warrant painting it` as UNKNOWN until play review (STATED, ENEMIES-lords.md, `## What is to be drawn`).

So the family splits by pipeline (PROPOSAL from the above). Hand-painted 2D games in this genre mirror one facing. Games with many facings (Hades, Halls of Torment) render from 3D. Painted back views for lords would go beyond Vampire Survivors, and beyond Survivor.io as far as can be known.

## What it costs

- The plan: `Lords are planned with front and back three-quarter key poses, each mirrored` (STATED, LEAD-RULINGS.md LR39). So the attacks are to be drawn from behind too, not only the stance. SHEETS-PLAN line 1376 says `every lord gets back three-quarter key poses` (STATED).
- Drawn from the front so far: the lord strips AT51 to AT69 are 63 tiles and 205 pictures for lords 2 to 8 (MEASURED, summed from the README's tile and picture counts), with Vane's elsewhere.
- In the game: 55 keyed attack clips (STATED, ENEMIES-lords.md). Each needs at least 3 wind-up keys, 1 impact key and 3 recovery keys (STATED, LR39), so at least 385 front key poses. Back views add at least 385 more, before the march, phase-break and defeat sets (PROPOSAL arithmetic). Each must also be cut into layers for the moving parts (weapon, arms, cloak, head, wings; STATED, LR39).
- Back views only for the five lords whose outline changes (Vane, Warden, Baron, Monarch, Archon), about 31 of the 55 clips by the cards' counts (V1 to V6, W1 to W6, B1 to B6, A1 to A7, R1 to R8 = 33; PROPOSAL estimate), save roughly 40 percent of that extra painting.

## Against my own verdict

- The strongest case against me: Brandon asked to "improve upon everything", and a lord that visibly turns his back as he marches is something neither Vampire Survivors nor Survivor.io shows, as far as the pages say. Cutting the symmetric lords could leave the set uneven: five lords turn and three do not.
- My answer: the symmetric three would not look turned at phone size anyway (overlap 0.69 to 0.83). Painting them would spend art time on a change the player cannot see.
- The strongest case against keeping any back views: the floor mark already says where the attack goes, and doubling ≥385 key poses is the largest single art cost this decision touches. One facing plus a turning weapon layer (EN42-3) may read just as well. Only the play test can settle it, which is why I would not commit to the back attack strips before it.

## Unknown

- The height test: the plan gives no number, and the cut-outs are trimmed to the figure, so share of canvas cannot be compared (MEASURED: only height/width could be compared).
- The EN42 trial's own files and prompts: the README says they are not in the sandbox (STATED, LB6 and LB8 notes).
- Survivor.io, Brotato and Death Must Die enemy facing, and the number of directions in Hades and Halls of Torment.
- Any measured evidence that a back view helps a player read where an attack goes.

## Pictures made (my folder, JPEG, at most 1600 px wide)

- `planning-workspace/lord_backs_judge/cmp_EN42.jpg` and `cmp_LB1.jpg` to `cmp_LB8.jpg`: fronts on top, backs below.
- `planning-workspace/lord_backs_judge/phone_grey_all.jpg`: every front and back in greyscale at upright phone size (212 px longest side).
- `planning-workspace/lord_backs_judge/gs_a.jpg`, `gs_b.jpg`, `gs_fronts.jpg`: the existing game-size plates gathered.
