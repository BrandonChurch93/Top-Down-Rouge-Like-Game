# Dusk Knight - Round 6 entries: bodies

Made by code for Project Planner at about 8:22 PM MT, Nov 29, 2026, from the Round 6 list. This file sets out the bodies: enemies, bosses, giants, lords, harder versions (`EN`), the ninth mount (`MO`), the lords from behind (`LB`) and the finished view (`SC`): 58 sheets, 123 tiles, 124 entries, 118 pictures to draw (MEASURED by code from the list).

How to read it:

- The rules of the round, the codes, the words used and the order are in `references/SHEETS-PLAN.md`, section 11. Read that first.
- The same entries as data are in `references/ROUND6-ENTRIES.json`; `python3 research/round6/tools/entry.py <code>` prints the entries of one code, old or new.
- Every entry is a PROPOSAL of Project Planner, written by a helper who looked at the Round 5 picture and the plan. Brandon approved the nine recommendations as a whole on Nov 29, 2026; he chose no entry. MEASURED in an entry is its writer's measurement.
- `Pass in` lists what the picture call is given, in order. `Keep` is what must not change. `Test` is how the new picture is passed or failed. `Source` is the plan line the entry rests on.
- `picked` or `the pick` in an entry means the take that passed the reference chat's check, never a choice of Brandon's.

## `EN95`, follows `EN13`: Blackwood Weald regular enemies 6 to 10 (1 tile, 1 picture to draw)

### `EN95-1`, follows `EN13-5`: Relic Stag

Follows `EN13-5`. Way: edit, 1 picture to draw.

- Pass in: (1) EN13-5 as drawn (Round 3 EN13 clean, tile 5 cut-out); (2) Round 3 LA2 clean floor (land 2 floor) for scale and colour only.
- Change: Coat only: white hide becomes tawny fawn (warm light golden-brown, Lab about 64, 9, 30, about #BC9466), cream belly and throat; keep the coat's own shading.
- Keep: Chest where the picture has it: open iron-bound wooden chest of gold coins and a chalice strapped on its back with green vines. Moss-draped antlers, amber eye, dark hooves, leaping pose, size, outline.
- Test: research/round6/tools/stag_coat.py measure `<new picture cut-out>` `<Round 3 LA2 clean floor>` `<MO15-1 cut-out>` --len_px 101: coat:floor contrast >= 3.0 (code recolour 3.20); dE00 from White Hart coat >= 14 (15.3); dE00 from chest gold >= 12 (14.2); 0 coat pixels in danger range; body lost <= 0.35 (0.334; white 0.320).
- Source: game-plan/ENEMIES-rosters.md, #### 22. Relic Stag, Look line.
- Cause and evidence: plan change. MEASURED: as drawn, coat dE00 from the White Hart coat is 4.7 (research/round6/tools/stag_coat.py, widened mask), so the regular and the ninth mount share one white.

## `EN96`, follows `EN30`: Gloaming Glade regulars 1 to 5 (1 tile, 1 picture to draw)

### `EN96-1`, follows `EN30-5`: Cap-Blight Toadstool

Follows `EN30-5`. Way: edit, 1 picture to draw.

- Pass in: (1) EN30-5 clean cut-out; (2) PR7-2 clean cut-out, contrast only; (3) LA7 amber-mushroom floor crop.
- Change: Broaden and darken the solid root-basket only, with two hooked feet reaching forward and two splayed feet behind. Leave a notch between neighbouring feet, and make the foot plants look ready to scrabble, not rooted in the floor.
- Keep: Tall stepped profile, three stems and three steep ochre bell caps; gold only under the caps. This is the idle crawl, not Lit Fuse; no glow increase, floor, mark or planted scenery.
- Test: At 0.70 L on the 96.4 px/L amber LA7 patch, research/round6/tools/glade_check.py must find at least 23 dark support pixels per row at the median of rows 68% through 90% of the tight body, counting only alpha >=192 and >=2:1 darker than the same floor pixel. Tick four feet and three caps; image remains taller than wide.
- Source: game-plan/ENEMIES-rosters.md, #### 77. Cap-Blight Toadstool.
- Cause and evidence: picture fault. MEASURED: EN30-5 has 17 dark support px vs PR7-2's 19 at its scene scale; 18/128 bright body pixels are weak by the joint local contrast/colour test on the amber patch.

## `EN97`, follows `EN31`: Gloaming Glade regulars 6 to 10 (1 tile, 1 picture to draw)

### `EN97-1`, follows `EN31-3`: Gloom Piper

Follows `EN31-3`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN31-3 clean cut-out, identity and pose; (2) EN31-1 take 2 cut-out, outline comparison only; (3) LA7 moss floor crop.
- Change: Set three broad staggered silver chimes on the existing pivot clear of the rear hood edge, with open space between hood and crest. Turn the forearms and crooked bone pipes out ahead so the pipe ends project in front of the cloak.
- Keep: Right-facing stoop, charcoal-slate cloak, tarnished brass half-mask, bone instrument and silver chime carrier. No instrument flash or aura in the rest cut-out; the later War Banner aura is neutral.
- Test: At 0.78 L on the phone crowded LA7 patch, research/round6/tools/glade_check.py must find two separate 8-connected clusters >=9 px each brighter than their matched backgrounds at >=3:1 in the upper rear third-by-half. Same 120 px normalized dark-mask IoU against EN31-1 take 2 <=0.53; tick three rear chimes and pipe ends projecting ahead.
- Source: game-plan/ENEMIES-rosters.md, #### 80. Gloom Piper.
- Cause and evidence: plan gap. MEASURED: EN31-3 has 23 qualifying crest pixels but its two largest groups are only 7 and 4 px on the crowd plate; same-size dark-mask IoU with EN31-1 take 2 is 0.576.

## `EN98`, follows `EN32`: Gloaming Glade named elites and giants (2 tiles, 0 pictures to draw)

### `EN98-1`, follows `EN32-1`: Huntsman of the Glade and Armillary Countess, game-size plates

Follows `EN32-1`. Way: by code, no picture to draw.

- Pass in: (1) EN32-1 clean cut-out and old Game Size plate; (2) EN32-2 clean cut-out and old Game Size plate; (3) LA7 moss floor crop; (4) EN11 steady gold rim round the body, treatment only.
- Change: Remake both elite Game Size plates from the clean cut-outs at 1.35 L and add the LR70 elite rim round each body, drawn by code as LR202 gives it (2 px gold `#D9A441` with 1 px dark `#1A1410` outside it). Correct both old 0.78 L captions, not the body art.
- Keep: Each elite's artwork and palette, LA7 light, and Recommended view. EN32-3 through EN32-5 stay giant-size at 1.85 L and get no elite rim.
- Test: Measure the alpha-tight body before adding the rim: longest edge 108 px at 80.0 px/L and 130 px at 96.4 px/L, within 1 px from rounding; compare masks with originals scaled uniformly. Check 1.35 L label and an unbroken thin gold rim with a dark line outside it round the whole body, as on EN11 (LR70, LR202).
- Source: game-plan/BALANCE-feel.md, ## 4. Bodies; game-plan/ENEMIES-elites.md, ### 13 and ### 14; game-plan/LEAD-RULINGS.md, LR70.
- Cause and evidence: shape or size. MEASURED: alpha template matches give both EN32-1 and EN32-2 desktop plates 62 px / 0.78 L rather than 108 px / 1.35 L; the game-size plates also omit the elite rims.

### `EN98-2`, follows `EN32-3`: Giant Redcap Cutthroat

Follows `EN32-3`. Way: by code, no picture to draw.

- Pass in: EN32-3 clean RGBA cut-out.
- Change: Apply the section 3 research/round6/tools/danger_check.py recolour remedy to the matched paint only; research/round6/tools/glade_check.py records the asset proof. Retain local lightness and original alpha.
- Keep: Iron-oxblood wool cap, rust-brown leather, bells and sickle; leave all other pigment, silhouette, pose, size and attack marks unchanged.
- Test: At source and at 178 px longest edge (1.85 L x 96.4 px/L), this asset's clean-up reaches zero by the shared game-plan/GAME-PLAN-settings.md section 3 body measure. Compare decoded RGBA: alpha and all source pixels outside the matched mask are identical.
- Source: game-plan/boss-cards/LA7-gloaming-glade.md, ## Giant Redcap Cutthroat (giant of the Swarmer); game-plan/GAME-PLAN-settings.md, ## 3. Danger marks in colour.
- Cause and evidence: picture fault. MEASURED: The accepted source falls from 126/671,618 (0.018761%) to 0/671,618 (0%) near default danger body pixels under the shared plan checker.

## `EN99`, follows `EN33`: Gloaming Glade bosses A (1 tile, 1 picture to draw)

### `EN99-1`, follows `EN33-1`: Briar Boggart

Follows `EN33-1`. Way: draw again, 1 picture to draw. Drawn after `EN98-2` has passed.

- Pass in: (1) EN33-1 take 2 clean cut-out, face, palette, bark and double-spiral design (not the old club width); (2) EN32-3 cut-out, comparison only (LR104: as Round 6 leaves it by code, tile `EN98-2`); (3) EN32-5 cut-out, comparison only; (4) LA7 open moss floor crop.
- Change: Lower and pitch the brute forward into its right-facing knuckle gait. Plant the left foreknuckle and drag a broad double-spiral standing slab low on the moss behind the hips with the right hand; do not lift it as a shield in the rest reference. Give the spiral face a 1.5 L span at 1.85 L boss scale, about 0.4 L thickness and a taper into the narrow grip end.
- Keep: Five rust-ochre caps, long ragged ears, iron-brown bark and moss, and short legs. Keep the chest-high slab and its two spirals and silver-birch-root grip on their own layer; retain its 1.5 L face and about 0.4 L thickness in the attack keys. In the planted key, the face is square to the line from the Boggart and spans the full 1.5 L lee.
- Test: At 1.85 L boss scale, measure the widest span of the unforeshortened spiral face on the stone layer: its width divided by the drawn body length (excluding the stone) is 0.81 within 0.05, targeting 1.5 L. Confirm about 0.4 L thickness and a chest-high slab tapering to the grip. On the phone pose, ground-tag both feet, left foreknuckle and trailing stone tip. The left knuckle is ground-bearing; the centre of the stone's box is >=16 px behind the hip, both marked by the reviewer on the clean cut-out (hip = the top of the rear leg) and lower than the right-hand grip. Normalized dark-mask IoU against EN32-3 <=0.58; tick five caps and two stone spirals.
- Source: game-plan/boss-cards/LA7-gloaming-glade.md, ## Briar Boggart (Breaker), Standing Stone: Sees (span and lee), Look and Body and gait (default pose)
- Cause and evidence: picture fault. MEASURED: EN33-1 take 2 shows an upright club about 75 px wide on a body about 340 px long (about 0.4 L at boss scale), ahead of the hips with the left knuckle lifted; normalized dark-mask IoU is 0.644 against Giant Redcap and 0.544 against Giant Blackthorn. STATED: Standing Stone's Sees line calls for a 1.5 L obstacle as wide as its lee.

## `EN100`, follows `EN35`: The Gloaming Queen in her three phases (2 tiles, 2 pictures to draw)

### `EN100-1`, follows `EN35-2`: The Gloaming Queen, Phase II

Follows `EN35-2`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN35-1 clean cut-out, shared crown, torso, wand, mirror and foot anchor; (2) EN35-2 clean cut-out, materials and second phase only; (3) LA7 rosette floor crop, placement only.
- Change: Part the smoke-black veil into two pointed planes with air between the tips. Bring the thorn train to waist height on one side, keep the other side low and leave the true foot shadow readable.
- Keep: One solid two-branch silver-birch crown, silver bark ribs and bruised teal cloth, hooked-bud wand and left-hand mirror. Use the Phase I body rig, 2.20 L crown-to-ground axis and fixed foot anchor, not the new train width, for scale.
- Test: At 96.4 px/L register to EN35-1 by crown/ground and torso before adding cosmetic cloth: crown/base anchor drift <=4 px. Annotate a veil-tip gap >=6 px wide for >=8 successive rows; highest lifted thorn is at least 40 px above the highest opposite train thorn. By `research/round6/tools/lord_phase_check.py outline` (LR183): outline overlap with Phase III at most 0.64 and with Phase I at most 0.72; tick same wand, mirror, solid crown and true foot shadow.
- Source: game-plan/ENEMIES-lords.md, ## Gloaming Glade: The Gloaming Queen, Look and phases.
- Cause and evidence: picture fault. MEASURED: EN35-2 still has one dark drape beneath the crown in tile and plate; train is raised but dark-mask IoU with EN35-3 is 0.710 (I/II is 0.570).

### `EN100-2`, follows `EN35-3`: The Gloaming Queen, Phase III

Follows `EN35-3`. Way: edit, 1 picture to draw. Drawn after `EN100-1` has passed.

- Pass in: (1) EN35-3 clean cut-out; (2) EN35-1 clean cut-out, shared body anchors; (3) New picked EN35-2 cut-out, veil to shed and phase contrast (the Round 6 tile `EN100-1`); (4) LA7 rosette floor crop, placement only.
- Change: Remove the last veil cloth from the head and expose one broad flat dark-glass face inside a thin pale bark frame. Keep the low spread train open across both sides of the rosette; do not bring lifted Phase II thorn sheets back.
- Keep: Same arms, sleeves, crown, ribs, hooked-bud wand, left-hand mirror, low train and solid foot shadow. Fit the phase to the shared 2.20 L body anchor, not a longest-edge scale that shrinks the torso.
- Test: At 96.4 px/L after registering the common 2.20 L body, crown/base anchor drift <=4 px. The unobstructed flat glass face contains a 10 x 12 px continuous patch with no veil edge or human features; both outer thorn train tips are below the knee line. By `research/round6/tools/lord_phase_check.py outline` (LR183): outline overlap with Phase II at most 0.64 and with Phase I at most 0.72; tick the same crown, wand, mirror and shadow.
- Source: game-plan/ENEMIES-lords.md, ## Gloaming Glade: The Gloaming Queen, Look and phases.
- Cause and evidence: picture fault. MEASURED: EN35-3 has a dark sliver under its crown but layered cloth still defines the face in the game-size plate; II/III overlap is 0.710 and existing longest-edge sizing drops height to 190 px vs 212 px in I and II.

## `EN101`, follows `EN36`: Highdawn Terrace regulars 1 to 5 (1 tile, 1 picture to draw)

### `EN101-1`, follows `EN36-4`: Choir Cantor

Follows `EN36-4`. Way: edit, 1 picture to draw.

- Pass in: EN36-4 clean original.
- Change: Only the halo: make the floating notched bronze-gold halo larger and thicker, outer width at least 1.1 times the robe's widest width (now 0.71), band clearly thicker, raised so floor shows between halo and helm. The halo counts inside the 0.70 L length.
- Keep: Everything else: the slatted blindfold-helm, the midnight-blue vestments with gold trim and sun badges, the censer-sceptre held to the chest, the pose, the facing and the robe outline.
- Test: By code: (1) halo outer width divided by the robe's widest row, from the alpha mask, at least 1.1; (2) at upright-phone game size (96.4 px per L, Cantor 0.70 L, Acolyte 0.55 L, feet on one line), outline IoU against EN36-1 at most 0.60, measured with research/round6/tools/terrace_plate.py pair (now 0.69; a by-code mock of a 1.6x thickened halo gave 0.60); (3) the halo band shows as a ring with a hole on the 96.4 px per L plate (at least one floor pixel inside it). 0 danger-colour pixels.
- Source: game-plan/ENEMIES-rosters.md, #### 88. Choir Cantor, Look.
- Cause and evidence: picture fault. MEASURED: Acolyte-to-Cantor outline IoU 0.69 at upright-phone game size; the other land 8 regulars against the Acolyte are 0.24 to 0.33. The halo is 0.71 of the robe width, about 13 px across at game size.

## `EN102`, follows `EN38`: Highdawn Terrace named elites and giants (3 tiles, 1 picture to draw)

### `EN102-1`, follows `EN38-1`: Judicator Game Size plate

Follows `EN38-1`. Way: by code, no picture to draw.

- Pass in: (1) EN38-1 cut-out; (2) LA8 floor.
- Change: Remake the Game Size plate at 1.35 L (Elite, 108 px at 80 px per L) instead of 0.78 L; add the upright-phone plate at 96.4 px per L (130 px).
- Keep: The cut-out unchanged; same floor and plate layout.
- Test: By code: the body's longest side is 108 px (plus or minus 1) on the 80 px per L plate and 130 px on the 96.4 px per L plate.
- Source: game-plan/BALANCE-feel.md, Body radius table (Elite 1.35 L)
- Cause and evidence: shape or size. MEASURED: the Round 5 plate showed it at 0.78 L. Mock made: research/round6/en38_elite_plate_80pxL.jpg (75x108, 4.56:1 against the floor).

### `EN102-2`, follows `EN38-2`: Chime Caller Game Size plate

Follows `EN38-2`. Way: by code, no picture to draw.

- Pass in: (1) EN38-2 cut-out; (2) LA8 floor.
- Change: Remake the Game Size plate at 1.35 L (Elite, 108 px at 80 px per L) instead of 0.78 L; add the upright-phone plate at 96.4 px per L (130 px).
- Keep: The cut-out unchanged; same floor and plate layout.
- Test: By code: the body's longest side is 108 px (plus or minus 1) on the 80 px per L plate and 130 px on the 96.4 px per L plate.
- Source: game-plan/BALANCE-feel.md, Body radius table (Elite 1.35 L)
- Cause and evidence: shape or size. MEASURED: the Round 5 plate showed it at 0.78 L. Mock made: research/round6/en38_elite_plate_80pxL.jpg (108x106, 4.99:1).

### `EN102-3`, follows `EN38-5`: Giant Dawn Lancer

Follows `EN38-5`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN37-1 cut-out; (2) EN38-5 clean original.
- Change: Redraw the pose: the lance braced across the chest as EN37-1 holds it (long axis level, point forward to the right), not upright. At giant size the helm's wings sweep back past the shoulders, the tabard carries a gold sun, and the lance's head is a squared bronze spike as long as the knight (1 L, so at least 0.54 of the giant's 1.85 L length).
- Keep: From EN38-5: the obsidian and bronze armour, navy tabard and gold detail, the faceless winged helm, the giant's heavier build. From EN37-1: the lance hold and the outline. Facing right.
- Test: By code (research/round6/tools/terrace_plate.py kin EN37-1 EN38-5, alpha masks): (1) the cut-out's box is at least 1.2 times as wide as it is tall (EN37-1 is 1.52; the current EN38-5 is 0.46); (2) scaled to the same height as EN37-1, the outline overlaps EN37-1's at intersection over union 0.70 or more (now 0.42; the Giant Marble Acolyte against the Marble Acolyte is 0.86). Reviewer ticks: (3) the helm wing tips pass behind the shoulder line; (4) the gold sun on the tabard; (5) the spike head measured with a ruler on the cut-out is at least 0.54 of the body's longest side. By code: 0 danger-colour pixels.
- Source: game-plan/boss-cards/LA8-dawnreach-terrace.md, ## Giant Dawn Lancer (giant of the Telegraphed Charger), Picture and Body and gait.
- Cause and evidence: plan gap. MEASURED: EN38-5 clean cut-out box 685x1501 (upright lance) against EN37-1 1531x1007; height-matched outline IoU 0.42. STATED: the card said 'walks with the lance upright'.

## `EN103`, follows `EN40`: Highdawn Terrace bosses B (1 tile, 1 picture to draw)

### `EN103-1`, follows `EN40-3`: Treasury Chariot

Follows `EN40-3`. Way: edit, 1 picture to draw.

- Pass in: EN40-3 clean original.
- Change: Only the cargo in the car: the gold ark with two winged figures on its lid becomes an iron-bound treasury chest, a plain wooden box with blackened iron bands and corners, a tarnished gold lock plate and a plain flat lid, lid shut. No figures, carvings or wings on the lid; no carrying poles and no rings.
- Keep: Everything else as the clean original: the winged obsidian-veined marble horse and its gold-leafed wings, the faceless bronze driver in the navy cloak, the chariot body and plain heavy wheels, the gold casket on the car's side, the pose, the facing (right) and the outline outside the car.
- Test: Reviewer ticks, each yes or no: (1) no figure, wing or carving on or above the cargo's lid; (2) no pole and no ring on the cargo; (3) the lid is shut; (4) the cargo shows iron bands; (5) nothing outside the car's top edge has moved, checked by code: alpha masks of old and new cut-outs outside the cargo's box agree at intersection over union 0.95 or more. By code: 0 pixels of the danger colour on the body.
- Source: game-plan/boss-cards/LA8-dawnreach-terrace.md, ## Treasury Chariot (Runner), Look.
- Cause and evidence: plan gap. STATED: the card's Look asked for 'a gold ark, a box with two small winged figures on its lid'; the picture drew what the card asked. Patched to a plain treasury chest.

## `EN104`, follows `EN41`: The Dawn Archon in its three phases (1 tile, 1 picture to draw)

### `EN104-1`, follows `EN41-3`: The Dawn Archon: Phase III

Follows `EN41-3`. Way: edit, 1 picture to draw.

- Pass in: (1) EN41-3 clean original; (2) EN41-1 clean cut-out (halo design).
- Change: Split the upper halo ring into three separate gold arcs, each about a third of the ring with a clear gap between them, floating in the same place above the helm. The lower halo ring stays one whole ring.
- Keep: Everything else in EN41-3 unchanged: the crouch on knee and hand, the low stone-blade wings, the spear, the slit visor, the gold and blue-grey plate and the canvas.
- Test: MEASURED by research/round6/tools/lord_phase_check.py outline: overlap of the new picture with the old EN41-3 at least 0.95 (body unchanged) and with EN41-1 at most 0.72 (now 0.47); danger body share at most 0.10%. A reviewer ticks: the upper halo shows exactly three arcs, each with transparent ground visible in all three gaps at 2x zoom; the lower halo is one closed ring.
- Source: game-plan/ENEMIES-lords.md, ## Highdawn Terrace: The Dawn Archon, Look and phases and Phase pictures and layers.
- Cause and evidence: picture fault. STATED/seen: EN41-3 clean original, top centre: two whole rings above the helm, where the lords file asks the upper halo to split into three moving arcs.

## `EN105`, follows `EN43`: Elite versions of four regulars that have none (2 tiles, 2 pictures to draw)

### `EN105-1`, follows `EN43-3`: Elite Root Creeper

Follows `EN43-3`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN43-3 clean cut-out; (2) EN13-4 Root Creeper cut-out; (3) LA2 floor.
- Change: Re-centre the segmented root-worm inside a clean padded frame so zero pixels touch any canvas border, and pull the erupted dirt clods tight around the base so the worm body itself fills 1.35 L across. Put the LR70 elite rim round the worm body, drawn by code as LR202 gives it (2 px gold `#D9A441` with 1 px dark `#1A1410` outside it), not round the loose dirt mound, and replace warm red-orange mouth pixels with amber-gold. Drawn again, not edited (LR104: a change of framing is never an edit): `EN43-3` is passed in for its look.
- Keep: Keep the segmented pale-bark and mossy root-worm anatomy, bared root mandibles, and three-quarter right-facing eruption angle.
- Test: 0 px foreground within 6 px of all four cut-out borders; worm body width excluding loose soil clods measures 1.25 L to 1.35 L (120 px to 130 px at 96.4 px/L); passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`); reviewer ticks that the gold LR70 rim follows the outline of the worm body only.
- Source: game-plan/ENEMIES-behaviours.md, #### Double Break, elite Burrower.
- Cause and evidence: shape or size. MEASURED on EN43-3: 15 px left, 20 px right and 14 px top border clipping, 108x69 px (1.35x0.86 L) box where wide rimmed soil mound shrinks the worm body, and 27 px within RGB distance 45 of #CD2449.

### `EN105-2`, follows `EN43-4`: Elite Ring-Weaver

Follows `EN43-4`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN43-4 clean cut-out; (2) EN31-2 Ring-Weaver cut-out; (3) LA7 floor.
- Change: Restore the clipped extended left hand and add padding above the raised hoop so zero pixels touch any canvas border. Repaint the tan wooden hoop into a thin gleaming silver-wire armillary hoop held aloft, thin the thick white rope threads into fine translucent silver strands, and shift pink-violet hem pixels to deep plum-charcoal. Drawn again, not edited (LR104: a change of framing is never an edit): `EN43-4` is passed in for its look.
- Keep: Keep the hovering veiled fae caster posture, pale mask, dark plum-indigo robes, three-quarter right-facing angle, and the thin steady gold LR70 elite rim round the body, drawn by code as LR202 gives it.
- Test: 0 px foreground within 6 px of all four cut-out borders; hoop pixels measure neutral silver (mean chroma `C*` <= 12, luminance >= 0.60); passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`) and 0 magenta-crimson pixels; height 1.35 L (130 px at 96.4 px/L).
- Source: game-plan/ENEMIES-behaviours.md, #### Fairy-ring Rank Raise, LA7 elite Summoner.
- Cause and evidence: picture fault. MEASURED on EN43-4: 14 px vertical fingertip slice on left border x=0, 71 px top hoop graze on y=0, tan willow hoop instead of silver armillary hoop, thick rope strands, and 12 magenta-crimson pixels. MEASURED again by Project Planner, Nov 29, 2026, on the clean cut-out (1029 by 1528, alpha over 127): 58 px lie on the top edge and 17 rows lie within 6 px of the left border.

## `EN106`, follows `EN44`: Blackwood Weald bosses without a picture, part A (2 tiles, 2 pictures to draw)

### `EN106-1`, follows `EN44-1`: Briar Huntmistress

Follows `EN44-1`. Way: edit, 1 picture to draw.

- Pass in: (1) EN44-1 clean cut-out; (2) LA2 floor.
- Change: Redraw the pale vine bowstring as one taut, unbroken straight line running from the upper bow tip through the right drawing fingers to the lower bow tip in front of the bow arm, removing the kinked V-string behind her bicep. Brighten her bark skin, leaf-hood rim and living bow limbs with pale ash-bark and silver-green moss highlights, and shift red briar dart tips to warm amber-brown.
- Keep: Keep the gaunt three-quarter right-facing huntress silhouette (1.15x1.85 L), russet leaf hood, tall living bow, quiver of briar darts, and sideways mossy footing.
- Test: Hough/line fit on bowstring pixels between bow tips and drawing fingers has max perpendicular deviation <= 3 px with zero string segment behind the upper arm; mean body grey level (sRGB-encoded, 0 to 1; `research/round6/tools/body_value.py`) >= 0.40 on LA2 floor (0.32); passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/boss-cards/LA2-blackwood-weald.md, ### Briar Huntmistress (Marksman)
- Cause and evidence: picture fault. MEASURED on EN44-1: bowstring bends in a broken V behind her upper arm instead of meeting her right hand, and whole-body luminance 0.304 on LA2 floor 0.317 gives grey-level ratio 1.04.

### `EN106-2`, follows `EN44-3`: Hollowmoon Owl

Follows `EN44-3`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN13-3 Night Owlkin cut-out; (2) LA2 floor.
- Change: Draw a distinct Skylord owl body (1.60 L core body, 2.40 L spread wingspan) in moon-pale silver and charcoal-barred plumage rather than scaling up Night Owlkin EN13-3. Give it three clear boss-only parts: a wide concave moon-pale face disc with tall broken-horn ear tufts, strapped dark-bark talon guards on both legs, and a heavy split-end black deadfall log gripped across both talons.
- Keep: Keep right-facing three-quarter flight bearing, crisp separate ground shadow, and Weald bark-and-moonlight palette with zero danger crimson.
- Test: By `research/round6/tools/boss_separation.py` against EN13-3 (both cut-outs at equal height, 178 px, as masks of alpha over 127, feet on one line; LR190): binary silhouette non-overlap XOR / union >= 0.45; full wingspan 2.30 L to 2.50 L around a 1.50 L to 1.70 L core; mean body grey level (sRGB-encoded, 0 to 1; `research/round6/tools/body_value.py`) >= 0.50 and camo_de12_pct <= 10% on LA2; reviewer ticks concave face disc with broken-horn tufts, bark talon guards, and clutched deadfall log.
- Source: game-plan/boss-cards/LA2-blackwood-weald.md, ### Hollowmoon Owl (Skylord)
- Cause and evidence: shape or size. MEASURED on EN44-3: equal-height greyscale silhouette non-overlap vs regular EN13-3 is 21.4% (below the 25.8% giant median), wingspan is clamped to 1.85 L, and 24.9% of pixels fall within dE < 12 of LA2 floor.

## `EN107`, follows `EN45`: Blackwood Weald bosses without a picture, part B (1 tile, 1 picture to draw)

### `EN107-1`, follows `EN45-2`: Reliquary Hart

Follows `EN45-2`. Way: draw again, 1 picture to draw. Drawn after `EN95-1` and `MO16-1` have passed.

- Pass in: (1) EN13-5 Relic Stag cut-out (LR104: the Round 6 take, tile `EN95-1`, once it has passed); (2) MO15-1 clean cut-out (LR104: the Round 6 take, tile `MO16-1`, once it has passed); (3) LA2 floor.
- Change: Draw a distinct gaunt Runner stag body (1.80 L nose-to-rump, 1.75 L crown height) in a lunging forward canter, painted in the warm tawny fawn coat with cream belly and throat set by the mount fit ruling (never white or pearl-grey). Build three boss-only parts that Relic Stag EN13-5 lacks: wide multi-tined royal antlers hung with long black moss and dry briar seed pods, a flat hammered-gold reliquary chest with a visible side hinge wedged squarely between the antlers, and taut leather chest-straps cinching a lean rib-sprung runner frame.
- Keep: Keep right-facing three-quarter Runner bearing, unhelmeted dark eyes, and zero danger crimson.
- Test: By `research/round6/tools/boss_separation.py` against EN13-5 (both cut-outs at equal height, 178 px, as masks of alpha over 127, feet on one line; LR190): binary silhouette non-overlap XOR / union >= 0.45; passes the check of `research/round6/tools/stag_coat.py` (LA2 floor contrast >= 3.0, dE00 >= 14 from MO15-1 coat, dE00 >= 12 from chest gold, lost share <= 0.26, 0 danger pixels); reviewer ticks moss-and-pod royal antlers, hinged gold antler-reliquary, and strapped gaunt runner frame.
- Source: game-plan/boss-cards/LA2-blackwood-weald.md, ### Reliquary Hart (Runner)
- Cause and evidence: plan change. MEASURED on EN45-2: equal-height greyscale silhouette non-overlap vs regular EN13-5 is 37.4% (aspect 1.34 vs 1.33, reading as EN13-5 with a box on its head), and white hide now belongs to ninth mount MO15-1.

## `EN108`, follows `EN47`: Blighted Mire bosses without a picture, part A (1 tile, 1 picture to draw)

### `EN108-1`, follows `EN47-3`: Bloodfen Mosquito Queen

Follows `EN47-3`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN15-3 Plague Mosquito cut-out; (2) LA3 floor.
- Change: Draw a distinct Skylord brood-queen body (1.60 L torso, 2.40 L tattered ash-pale grey wingspan) rather than an enlarged Plague Mosquito EN15-3. Give her three boss-only parts: a tall spiked chitinous royal brood-crown crest atop her humped thorax, a heavy lance-straight armored proboscis levelled forward like a spear, and a long segmented distended plum-black blood-reserve sac (zero danger crimson) counterweighting a wet dark-peat mud clot clasped in her hind legs.
- Keep: Keep right-facing three-quarter hover bearing, six barbed legs, amber compound eyes, and separate sharp ground shadow.
- Test: By `research/round6/tools/boss_separation.py` against EN15-3 (both cut-outs at equal height, 178 px, as masks of alpha over 127, feet on one line; LR190): binary silhouette non-overlap XOR / union >= 0.45; wingspan 2.30 L to 2.50 L around a 1.50 L to 1.70 L torso; passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`); camo_de12_pct <= 10% on LA3 (`research/round6/tools/body_value.py`); reviewer ticks spiked thorax crown, lance proboscis, and plum-black sac with clasped peat clot.
- Source: game-plan/boss-cards/LA3-blighted-mire.md, ### Bloodfen Mosquito Queen (Skylord)
- Cause and evidence: shape or size. MEASURED on EN47-3: equal-height greyscale silhouette non-overlap vs regular EN15-3 is 28.4% (aspect 1.08 vs 1.11), wingspan is clamped to 1.85 L, and abdomen carries 208 px within RGB distance 45 of #CD2449.

## `EN109`, follows `EN48`: Blighted Mire bosses without a picture, part B (1 tile, 1 picture to draw)

### `EN109-1`, follows `EN48-1`: Drowned Bell-Captain

Follows `EN48-1`. Way: edit, 1 picture to draw.

- Pass in: (1) EN48-1 clean cut-out; (2) LA3 floor.
- Change: Replace the pirate tricorn/bicorne hat with a rusted open iron pot-helm showing wet weed hair, remove the separate face-height left-hand lamp, and replace the short right-hand cane-hook with one tall curved iron boathook rising to 2.30 L total height with a caged glowing green ship lantern hanging from its upper curve well above his 1.70 L helm. Add pale salt-crust and barnacle highlights across shoulders, helm rim and sodden coat hems so the figure lifts off the dark LA3 mire floor.
- Keep: Keep the drowned undead soldier face, beard, sodden naval coat silhouette, dragging boots, and right-facing three-quarter Warlord stance.
- Test: Commander body crown-to-boot height measures 1.65 L to 1.75 L while boathook-and-lantern rises to 2.20 L to 2.40 L above the boots; mean body grey level (sRGB-encoded, 0 to 1; `research/round6/tools/body_value.py`) >= 0.40 and camo_de12_pct <= 10% on LA3 floor (0.34); reviewer ticks rusted open helm, single tall curved boathook, and caged green lantern hung well above head.
- Source: game-plan/boss-cards/LA3-blighted-mire.md, ### Drowned Bell-Captain (Warlord)
- Cause and evidence: picture fault. MEASURED on EN48-1: wears a pirate bicorne hat and holds a separate face-height lamp plus short hook contrary to card, and body luminance 0.256 on LA3 floor 0.335 produces 21.1% dE < 12 camouflage.

## `EN110`, follows `EN50`: Scorched Wastes bosses without a picture, part A (2 tiles, 2 pictures to draw)

### `EN110-1`, follows `EN50-2`: Cinder Dung-Roller

Follows `EN50-2`. Way: edit, 1 picture to draw.

- Pass in: (1) EN50-2 clean cut-out; (2) EN16-5 Cinder Scarab cut-out; (3) LA4 floor.
- Change: Separate the 1.00 L sphere of compacted black cinder and amber-orange coals from the beetle's rear carapace so the sphere rests on the ground as a distinct round ball with rising smoke curls, and re-pose the scarab's hind legs braced against the sphere to push it rather than walking forward with the ball welded to its abdomen. Shift crimson-red coal pixels to warm amber-orange.
- Keep: Keep the 1.60 L jet-black domed scarab carapace with glowing amber seams, shovel-shaped head crest, spiked forelegs, and high-contrast dark read against LA4 sand (combined beetle-and-sphere span 2.20 L).
- Test: Combined span 2.10 L to 2.30 L with a visible background/shadow pinch or hind-tarsi joint separating the 1.60 L carapace from the 1.00 L ground-resting sphere; passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`); reviewer ticks separate ground-resting smoking sphere and hind legs braced against it.
- Source: game-plan/boss-cards/LA4-scorched-wastes.md, ### Cinder Dung-Roller (Bombardier)
- Cause and evidence: picture fault. MEASURED on EN50-2: cinder ball is fused seamlessly onto the rear shell off the ground like a spider abdomen while all six legs walk away from it, with no smoke and 122 px within RGB distance 45 of #CD2449.

### `EN110-2`, follows `EN50-3`: Great Roc

Follows `EN50-3`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN17-4 Desert Roc-Chick cut-out; (2) LA4 floor.
- Change: Draw an adult desert eagle-monarch body (1.60 L core body, 2.40 L spread wingspan) rather than a scaled-up Desert Roc-Chick EN17-4 clamped to 1.86 L. Give it three boss-only parts the fledgling lacks: a swept royal crown of rust-brown and gold-tipped adult head plumes above a heavy hooked ivory beak, wide layered golden-ochre and dark-tipped adult primary flight feathers fanned to 2.40 L, and riveted bronze talon-guards clutching a 1.00 L fluted sandstone column drum beneath its belly.
- Keep: Keep right-facing three-quarter Skylord flight bearing, dark wingtips that contrast cleanly against LA4 sand (0.64 grey level), and crisp ground shadow.
- Test: By `research/round6/tools/boss_separation.py` against EN17-4 (both cut-outs at equal height, 178 px, as masks of alpha over 127, feet on one line; LR190): binary silhouette non-overlap XOR / union >= 0.45; full wingspan 2.30 L to 2.50 L around a 1.50 L to 1.70 L core; passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`); camo_de12_pct <= 8% on LA4 (`research/round6/tools/body_value.py`); reviewer ticks adult plume crown, 2.40 L layered primaries, and clutched sandstone column drum.
- Source: game-plan/boss-cards/LA4-scorched-wastes.md, ### Great Roc (Skylord)
- Cause and evidence: shape or size. MEASURED on EN50-3: equal-height greyscale silhouette non-overlap vs fledgling EN17-4 is 31.1% (aspect 1.53 vs 1.57), total width is clamped to 1.86 L instead of card's 2.4 L wingspan, and plumage has 158 px within 45 of #CD2449.

## `EN111`, follows `EN52`: Scorched Wastes giants (1 tile, 1 picture to draw)

### `EN111-1`, follows `EN52-3`: Giant Sandstone Golem

Follows `EN52-3`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN52-3 clean cut-out; (2) EN16-3 Sandstone Golem cut-out; (3) LA4 floor.
- Change: Draw the giant again inside a padded frame, so that no pixel lies within 6 px of any border: the domed sandstone shield whole on the right, with its outer curve and riveted iron rim, and clear space above the head and left of the fist. Drawn again, not edited (LR104: a change of framing is never an edit): `EN52-3` is passed in for its look.
- Keep: Keep the 1.85 L blocky rose-sandstone body, glowing teal eyes, bare left-side stone fist, indigo cloth wrap, and faithful 2.5x giant match to regular EN16-3.
- Test: 0 px foreground within 6 px of all four cut-out borders (right border contact drops from 92 px to 0 px); by `research/round6/tools/boss_separation.py` against EN16-3 (both cut-outs at equal height, 178 px, as masks of alpha over 127, feet on one line; LR190), the silhouette non-overlap figure stays <= 0.25 so it still reads as the regular grown large.
- Source: game-plan/boss-cards/LA4-scorched-wastes.md, ### Giant Sandstone Golem (giant of Heavy Shieldbearer, LR3)
- Cause and evidence: picture fault. MEASURED on EN52-3: 92 px vertical cut along right art border x=1229 slices the domed sandstone shield flat. MEASURED again by Project Planner, Nov 29, 2026, on the clean cut-out (1315 by 1197, alpha over 127): 88 px lie on the right edge, and the body also lies within 6 px of the top border (the head, 64 columns) and of the left border (the fist, 25 rows).

## `EN112`, follows `EN53`: Frostpeak Pass bosses without a picture, part A (1 tile, 1 picture to draw)

### `EN112-1`, follows `EN53-2`: Frostbow Draugr

Follows `EN53-2`. Way: edit, 1 picture to draw.

- Pass in: (1) EN53-2 clean cut-out; (2) LA5 floor.
- Change: Complete the missing lower half of the bowstring as a crisp, straight taut line from the drawing gauntlet down to the bottom horn tip of the ice longbow. Darken the pale frost cloak and ringmail to rusted charcoal-iron and slate-black so the archer holds a dark silhouette against LA5's snow floor.
- Keep: Keep the 1.50x1.85 L tall corpse archer posture, broken iron brow-band, glowing cyan eyes, crystal-tipped arrow on the string, upper bowstring, and hip quiver.
- Test: Continuous bowstring line connects upper bow tip, drawing hand, and lower bow tip with zero gap > 2 px on either half; mean body grey level (sRGB-encoded, 0 to 1; `research/round6/tools/body_value.py`) <= 0.28 and camo_de12_pct <= 6% on LA5 snow floor (0.65).
- Source: game-plan/boss-cards/LA5-frostpeak-pass.md, ### Frostbow Draugr (Marksman)
- Cause and evidence: picture fault. MEASURED on EN53-2: lower bowstring is completely absent between the drawing hand and lower bow horn, and pale cloak leaves 8.3% snow camouflage at 0.308 mean luminance.

## `EN113`, follows `EN54`: Frostpeak Pass bosses without a picture, part B (1 tile, 1 picture to draw)

### `EN113-1`, follows `EN54-1`: Crag Wyvern Matriarch

Follows `EN54-1`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN19-4 Crag Wyvern cut-out; (2) LA5 floor.
- Change: Draw a distinct Skylord matriarch body (1.60 L core body, 2.40 L spread wingspan) in an upright coiled S-neck hover pose rather than EN19-4's flat forward swoop, replacing frost-white wing membranes with dark slate-indigo scales and deep bronze-amber inner wing membranes ribbed in dark bone. Add three boss-only parts EN19-4 lacks: a tall scarred twin-horn ice-crown skull crest, a swollen glowing pale-blue frost throat-sac, and a heavy spiked tail-mace behind hind talons clutching a 1.00 L jagged ice boulder.
- Keep: Keep right-facing three-quarter Skylord bearing, pale yellow reptile eyes, and zero danger crimson.
- Test: By `research/round6/tools/boss_separation.py` against EN19-4 (both cut-outs at equal height, 178 px, as masks of alpha over 127, feet on one line; LR190): binary silhouette non-overlap XOR / union >= 0.45; full wingspan 2.30 L to 2.50 L around a 1.50 L to 1.70 L core; mean body grey level (sRGB-encoded, 0 to 1; `research/round6/tools/body_value.py`) <= 0.34 and camo_de12_pct <= 10% on LA5 snow floor (0.65); reviewer ticks twin-horn ice crown, glowing throat sac, and spiked tail-mace with clutched ice boulder.
- Source: game-plan/boss-cards/LA5-frostpeak-pass.md, ### Crag Wyvern Matriarch (Skylord)
- Cause and evidence: plan gap. MEASURED on EN54-1: frost-white wings vanish on LA5 snow (mean luminance 0.479 vs floor 0.653, grey-level ratio 1.33, 26.7% dE < 12 snow camo), wingspan is clamped to 1.85x1.02 L, and equal-height outline non-overlap vs EN19-4 is 42.3% (aspect 1.80 vs 1.84).

## `EN114`, follows `EN56`: Ashen Citadel bosses without a picture, part A (3 tiles, 3 pictures to draw)

### `EN114-1`, follows `EN56-1`: Basalt Behemoth

Follows `EN56-1`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN56-1 clean cut-out; (2) LA6 floor.
- Change: Redraw the Breaker golem at 1.70 L wide by 1.85 L tall core body with its two-handed pale fluted limestone column club extending total span to 2.10 L without shrinking the body. Flip its stone value above the 0.35 LA6 floor using calcified ash-pale basalt slabs, pale-ash brow and shoulder rims, and wide bright amber-gold molten chest and forearm seams with zero danger crimson.
- Keep: Keep the towering chained stone-brute silhouette, detachable layered shoulder plates, twin glowing furnace eye-slits, and right-facing three-quarter Breaker stance.
- Test: Core stone body measures 1.65 L to 1.75 L wide by 1.80 L to 1.90 L tall with total column span 2.00 L to 2.20 L; mean body grey level (sRGB-encoded, 0 to 1; `research/round6/tools/body_value.py`) >= 0.40 with >= 25% of body pixels >= 0.50 and camo_de12_pct <= 10% on LA6 floor (0.35); passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/boss-cards/LA6-ashen-citadel.md, ### Basalt Behemoth (Breaker)
- Cause and evidence: plan gap. MEASURED on EN56-1: black basalt body measures 0.259 mean luminance on LA6's 0.351 floor (grey-level ratio 1.30, 16.2% dE < 12 camo) with 51 px within 45 of #CD2449 and no separate L span for the column.

### `EN114-2`, follows `EN56-2`: Ruin Arbalester

Follows `EN56-2`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN56-2 clean cut-out; (2) LA6 floor.
- Change: Redraw the Marksman at 1.45 L wide by 1.75 L tall armoured body with the heavy two-handed siege arbalest extending full horizontal span to 2.05 L without shrinking the body. Flip his value above the 0.35 LA6 floor with brushed ash-bright steel plate, a bleached cinder-parchment surcoat (any Citadel star drawn with plain rays, no arrowheads), pale-steel visor bars, and a bright amber-gold smouldering bolt-box with zero danger crimson.
- Keep: Keep the sideways retreating siege-marksman stance, barred furnace-visor helm, top-mounted bolt-box with rear crank, and right-facing three-quarter bearing.
- Test: Armoured body measures 1.40 L to 1.55 L wide by 1.70 L to 1.80 L tall with full arbalest span 1.95 L to 2.15 L; mean body grey level (sRGB-encoded, 0 to 1; `research/round6/tools/body_value.py`) >= 0.40 with >= 25% of pixels >= 0.50 and camo_de12_pct <= 10% on LA6 floor (0.35); passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/boss-cards/LA6-ashen-citadel.md, ### Ruin Arbalester (Marksman)
- Cause and evidence: plan gap. MEASURED on EN56-2: charred plate measures 0.243 mean luminance on LA6's 0.351 floor (grey-level ratio 1.37, 24.3% dE < 12 camo) and clamping full arbalest width to 1.85 L shrank the marksman height to 1.55 L.

### `EN114-3`, follows `EN56-3`: Ember Wyrm

Follows `EN56-3`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN56-3 clean cut-out; (2) LA6 floor.
- Change: Redraw the Skylord wyrm with a 1.60 L long by 1.35 L tall sinuous core torso and tattered wings extending to a full 2.40 L wingspan without shrinking the torso. Flip its value above the 0.35 LA6 floor using calcified ash-bone and pale-cinder scales, warm bright amber-gold inner wing membranes ribbed in pale ash-bone, a brushed pale-steel neck collar with broken chains, and amber-orange eyes with zero danger crimson.
- Keep: Keep the sinuous collared fire-wyrm anatomy, swept-back horns, barbed tail, hind talons, and right-facing three-quarter mid-air hover.
- Test: Core torso measures 1.50 L to 1.70 L long while full wingspan reaches 2.30 L to 2.50 L; mean body grey level (sRGB-encoded, 0 to 1; `research/round6/tools/body_value.py`) >= 0.40 with >= 25% of pixels >= 0.50 and camo_de12_pct <= 10% on LA6 floor (0.35); passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/boss-cards/LA6-ashen-citadel.md, ### Ember Wyrm (Skylord)
- Cause and evidence: plan gap. MEASURED on EN56-3: charred wyrm measures 0.253 mean luminance on LA6's 0.347 floor (grey-level ratio 1.31, 19.6% dE < 12 camo) and missing L span clamped full wingspan to 1.85x1.23 L.

## `EN115`, follows `EN57`: Ashen Citadel bosses without a picture, part B (2 tiles, 2 pictures to draw)

### `EN115-1`, follows `EN57-1`: Marshal of Ruin

Follows `EN57-1`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN57-1 clean cut-out; (2) LA6 floor.
- Change: Redraw the Warlord commander at 1.45 L wide by 1.75 L crown-to-boot body height, letting his planted iron Citadel banner rise to 2.45 L total height (0.70 L above his helm) and his notched greatsword span 1.95 L without shrinking his body. Paint fluted brushed ash-steel plate and a pale ash-bleached mantle, and replace the red arrow-tipped banner cloth with tattered ash-ivory and charcoal cloth bearing a bright amber-gold eight-rayed Citadel star with plain rays, no arrowheads, and zero danger crimson.
- Keep: Keep the upright siege-commander stance, spiked crown-helm, right-hand notched greatsword, left-hand planted iron banner standard, and right-facing three-quarter bearing.
- Test: Armoured commander body crown-to-boot height measures 1.70 L to 1.80 L while full banner height reaches 2.35 L to 2.55 L; mean body grey level (sRGB-encoded, 0 to 1; `research/round6/tools/body_value.py`) >= 0.40 with >= 25% of pixels >= 0.50 and camo_de12_pct <= 10% on LA6 floor (0.35); passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`); reviewer ticks eight-rayed star with plain rays and no arrowheads.
- Source: game-plan/boss-cards/LA6-ashen-citadel.md, ### Marshal of Ruin (Warlord)
- Cause and evidence: plan gap. MEASURED on EN57-1: clamping the tall banner pole into 98x148 px (1.23x1.85 L) crushed the commander body to 1.19 L, dark plate sank at 0.224 luminance on 0.352 floor (17.4% camo), and red banner carried 741 px near #CD2449 with arrow-tipped rays.

### `EN115-2`, follows `EN57-2`: Ashen Tithe-Rider

Follows `EN57-2`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN57-2 clean cut-out; (2) LA6 floor.
- Change: Redraw the Runner mount-and-rider rig at 1.95 L nose-to-tail length by 1.70 L crown-to-paw height inside a clean padded frame so zero paw pixels touch the bottom border. Flip value above the 0.35 LA6 floor with a pale ash-parchment cloak, brushed pale-iron tax-helm and plate, ash-crusted Hellhound hide with pale bone dorsal spines and bright amber-gold rib cracks, polished brass tithe-chests and a bright molten-gold side cauldron (any Citadel eight-rayed star drawn with plain rays, no arrowheads, and zero danger crimson).
- Keep: Keep the hunched tax-collector glancing greedily back in the stirrups, notched ledger-hook mace, slag-knife belt, galloping Hellhound mount, and right-facing three-quarter bearing.
- Test: 0 px foreground within 6 px of all four cut-out borders; full rig measures 1.85 L to 2.05 L long by 1.60 L to 1.80 L tall; mean body grey level (sRGB-encoded, 0 to 1; `research/round6/tools/body_value.py`) >= 0.40 with >= 25% of pixels >= 0.50 and camo_de12_pct <= 10% on LA6 floor (0.35); passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`); reviewer ticks plain rays, no arrowheads if any star appears.
- Source: game-plan/boss-cards/LA6-ashen-citadel.md, ### Ashen Tithe-Rider (Runner)
- Cause and evidence: plan gap. MEASURED on EN57-2: soot-black rider and hound measure 0.227 mean luminance on LA6's 0.350 floor (13.3% camo), bottom border clips 5 px of rear paw, and rib/chest embers carry 102 px within 45 of #CD2449.

## `EN116`, follows `EN62`: The Winter Sovereign (1 tile, 1 picture to draw)

### `EN116-1`, follows `EN62-2`: The Winter Sovereign: Phase III

Follows `EN62-2`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN62-1 clean cut-out (design and size); (2) EN25-4 cut-out (Round 3 EN25 clean, lower-right figure: phase I identity); (3) LA5 floor (Round 3 LA5 clean: style and light); (4) KN1-1 cut-out (camera).
- Change: Split the ice-spire crown into three or more separate blades with ground showing between them, and bow the head so the blade tips sit forward of the brow. Plant the staff heel low in front and set both shoulders down onto it in a braced crouch. Gather the mantle low and narrower than in Phase II, so the whole outline is lower and narrower than EN62-1.
- Keep: Same lord as EN25-4 and EN62-1: white beard, blue fur-lined mantle, dark armour, the crystal-tipped staff in the same hand, the blue-white palette, the 3x lord size and the back three-quarter-from-front camera. Transparent ground; no ice rim or floor in the cut-out.
- Test: MEASURED by repo research/round6/tools/lord_phase_check.py outline on the clean cut-out: overlap with EN62-1 at most 0.64 (run with --vs II) and with EN25-4 at most 0.72 (--vs I; the overlap is rounded to two places before the test); danger body share at most 0.10% (danger). A reviewer ticks: crown blades counted >= 3 with gaps; staff heel touches the bottom fifth of the body; beard, staff and mantle colour present.
- Source: game-plan/ENEMIES-lords.md, ## Frostpeak Pass: The Winter Sovereign, Look and phases and Phase pictures and layers; ### Phases, loops, helpers and the wall, Phase outlines.
- Cause and evidence: picture fault. MEASURED: outline overlap EN62-1 to EN62-2 0.78 on clean cut-outs at 212 px long side, over the 0.64 line (highest of the passed lords, EN61-1 to EN61-2); one spire crown, level head (EN62-2 clean, top of the figure).

## `EN117`, follows `EN64`: Blackwood Weald stronger forms, part A (1 tile, 1 picture to draw)

### `EN117-1`, follows `EN64-2`: Briar Huntmistress

Follows `EN64-2`. Way: edit, 1 picture to draw. Drawn after `EN106-1` has passed.

- Pass in: (1) EN44-1 picked Round 6 plain cut-out (first input; drawn after the Round 6 take of the plain body has passed) (the Round 6 tile `EN106-1`); (2) EN64-2 old clean crop of bow and grip only (upgrade reference); (3) LA2 floor crop without labels or other bodies.
- Change: PROPOSAL: After the EN44-1 plain pick, use that cut-out as the body. On the picked EN44-1 bow, add the second curved limb set opening away from the first, with its own working string, both strings drawing into the right hand. Keep the small twig crown secondary.
- Keep: STATED / PROPOSAL: Selected ash-bark and moss rim, rest pose, draw hand and first string.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. Trace exactly two independent tension paths, each running from an upper tip via the draw hand to its own lower tip. Away from the hand and tip anchors at 148 px, a strip of floor or backing at least 2 px wide must run between the two paths for at least 8 px. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA2-blackwood-weald.md, ### Briar Huntmistress (Marksman), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN64-2 - 1129x1320.jpg; Rouge lite Game - Round 5 EN64-2 Game Size - 1050x674.jpg; 178 px D/S/G 39.5/4.4/31.9%. PROPOSAL (visual finding): One visible string at the drawn grip even on full-size, despite the added limb; shares the plain bow-string fault. STATED: Follows EN44-1 after its Round 6 redraw or edit is picked.

## `EN118`, follows `EN65`: Blackwood Weald stronger forms, part B (2 tiles, 2 pictures to draw)

### `EN118-1`, follows `EN65-1`: Hollowmoon Owl

Follows `EN65-1`. Way: edit, 1 picture to draw. Drawn after `EN106-2` has passed.

- Pass in: (1) EN44-3 picked Round 6 plain cut-out (first input; drawn after the Round 6 take of the plain body has passed) (the Round 6 tile `EN106-2`); (2) EN65-1 old clean crop of split disc and wing-edge trim only (upgrade reference); (3) LA2 floor crop without labels or other bodies.
- Change: PROPOSAL: After the EN44-3 plain pick, use that cut-out as the body. Give the picked EN44-3 hollow face disc a split down the middle and two pairs of eyes, and add ragged black edging only to the ends of its wings.
- Keep: STATED / PROPOSAL: The new pale moon-disc face, broken-horn ear tufts, bark talon guards, heavy split-end black deadfall log and 1.60 L body / 2.40 L span; no new owl pose.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px count two sets of eyes in two outlined face halves and at least a 2 px central cleft through at least 6 px of face height; confirm that the log is still held in both talons. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA2-blackwood-weald.md, ### Hollowmoon Owl (Skylord), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN65-1 - 1230x990.jpg; Rouge lite Game - Round 5 EN65-1 Game Size - 1050x674.jpg; 178 px D/S/G 19.4/1.5/18.6%. PROPOSAL (visual finding): The open wing and owl head outline still tracks Night Owlkin EN13-3; split face is already a clear upgrade and serves as the carry-over sample. STATED: Follows EN44-3 after its Round 6 redraw or edit is picked.

### `EN118-2`, follows `EN65-3`: Reliquary Hart

Follows `EN65-3`. Way: edit, 1 picture to draw. Drawn after `EN107-1` and `MO16-1` have passed.

- Pass in: (1) EN45-2 picked Round 6 plain cut-out (first input; drawn after the Round 6 take of the plain body has passed) (the Round 6 tile `EN107-1`); (2) EN65-3 old clean crop of antler shrine only (upgrade reference); (3) LA2 floor crop without labels or other bodies; (4) MO15-1 selected mount cut-out (comparison only, not a paint reference) (LR104: the Round 6 take, tile `MO16-1`, once it has passed).
- Change: PROPOSAL: After the EN45-2 plain pick, use that cut-out as the body. On the picked EN45-2, widen only the antler crown enough to hold the gold-and-bone shrine with short candle tips. Leave the torso and coat alone. The candle flames on the shrine are amber, never the danger colour (mount fit).
- Keep: STATED / PROPOSAL: Coat as the mount fit ruling; gaunt 1.80 L nose-to-rump stag, 1.75 L base antler height, moss and selected narrow head, with no player tack. Crown accessories may extend the export, not shrink the body.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px count one shrine between the two antlers and at least two separate candle tips with a 2 px gap. On both sizes, compare against picked plain and MO15-1 cut-outs: tick coat as the mount fit ruling and no white-mount look-alike. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code. Coat (mount fit): `research/round6/tools/stag_coat.py measure <new cut-out> <Round 3 LA2 clean floor> <MO15-1 cut-out> --len_px 178`: coat to floor contrast at least 3.0; dE00 from the White Hart coat at least 14; dE00 from the new EN45-2 coat at most 3; no coat pixel in the danger range.
- Source: game-plan/boss-cards/LA2-blackwood-weald.md, ### Reliquary Hart (Runner), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN65-3 - 1230x1004.jpg; Rouge lite Game - Round 5 EN65-3 Game Size - 1050x674.jpg; 178 px D/S/G 27.5/1.5/20.8%. PROPOSAL (visual finding): Both old forms share the regular stag outline and pale coat; MO15-1 now owns the white mount. STATED: Follows EN45-2 after its Round 6 redraw or edit is picked.

## `EN119`, follows `EN67`: Blighted Mire stronger forms, part B (2 tiles, 2 pictures to draw)

### `EN119-1`, follows `EN67-1`: Bloodfen Mosquito Queen

Follows `EN67-1`. Way: edit, 1 picture to draw. Drawn after `EN108-1` has passed.

- Pass in: (1) EN47-3 picked Round 6 plain cut-out (first input; drawn after the Round 6 take of the plain body has passed) (the Round 6 tile `EN108-1`); (2) EN67-1 old clean crop of wing roots and abdomen glow only (upgrade reference); (3) LA3 floor crop without labels or other bodies.
- Change: PROPOSAL: After the EN47-3 plain pick, use that cut-out as the body. Root a second, smaller ragged wing pair behind and below the picked EN47-3 wings, with floor showing between their outer halves. Add a contained dark warm-red or amber glow inside the blood-sac, not across the torso or wings.
- Keep: STATED / PROPOSAL: Selected 1.60 L torso, primary 2.40 L wingspan, tattered pale-grey wings, royal brood-thorax crest, straight proboscis and blood-sac geometry.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px count two mounted wing pairs; between the outer ends of primary and extra wings, require at least one 2 px by 8 px floor slit per visible side. Compare the paint outside the abdomen and second wing roots against the selected plain; the added glow is confined to the abdomen mask. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA3-blighted-mire.md, ### Bloodfen Mosquito Queen (Skylord), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN67-1 - 1230x1199.jpg; Rouge lite Game - Round 5 EN67-1 Game Size - 1050x674.jpg; 178 px D/S/G 63.7/3.6/34.2%. PROPOSAL (visual finding): Final gold wing and body paint reads as a wasp and retains the copied regular form below the repaint; revised plain art replaces that base. STATED: Follows EN47-3 after its Round 6 redraw or edit is picked.

### `EN119-2`, follows `EN67-2`: Drowned Bell-Captain

Follows `EN67-2`. Way: edit, 1 picture to draw. Drawn after `EN109-1` has passed.

- Pass in: (1) EN48-1 picked Round 6 plain cut-out (first input; drawn after the Round 6 take of the plain body has passed) (the Round 6 tile `EN109-1`); (2) EN67-2 old clean crop of boathook lantern cluster only (upgrade reference); (3) LA3 floor crop without labels or other bodies.
- Change: PROPOSAL: After the EN48-1 plain pick, use that cut-out as the body. Hang three separately caged green lanterns on staggered branches of the picked EN48-1 boathook, including its upper hook. The off hand does not carry another light.
- Keep: STATED / PROPOSAL: Picked rusted open helm, 1.70 L body height, single 2.30 L boathook, coat trim and other body paint.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px count one pole and three cages, all attached to it, with two gaps at least 2 px wide through at least 5 px of cage height. Count zero tricorns and zero free-hand lamps. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA3-blighted-mire.md, ### Drowned Bell-Captain (Warlord), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN67-2 - 1202x1320.jpg; Rouge lite Game - Round 5 EN67-2 Game Size - 1050x674.jpg; 178 px D/S/G 16.8/2.9/11.8%. PROPOSAL (visual finding): Full tile retains a tricorn and holds three joined lamps in the off hand instead of mounting them on the boathook; follows the plain gear correction. STATED: Follows EN48-1 after its Round 6 redraw or edit is picked.

## `EN120`, follows `EN68`: Scorched Wastes stronger forms, part A (2 tiles, 2 pictures to draw)

### `EN120-1`, follows `EN68-1`: Giant Dune Scorpion

Follows `EN68-1`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN24-3 plain cropped body cut-out; (2) EN68-1 old clean crop of watchtower brazier only (upgrade reference); (3) LA4 floor crop without labels or other bodies.
- Change: PROPOSAL: Rebuild the stronger sprite around the plain dark-slate scorpion geometry and colour. Seat one wide iron brazier on the back tower, with tall amber flame above a dark lip and clear floor between it and the curled stinger; limit molten fissures to fine lines.
- Keep: STATED / PROPOSAL: Plain claw count, pincer shape, legs, tower, dark carapace, stinger and separately painted stinger secretion; leave export padding rather than truncating claws or legs.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px the black lip is at least 10 px wide and 2 px thick, flame rises at least 6 px above it, with a 2 px gap to the tail away from their roots. Transparent source has at least 8 px margin on every edge with full limb and claw tips. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA4-scorched-wastes.md, ### Giant Dune Scorpion (Breaker), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN68-1 - 1230x1023.jpg; Rouge lite Game - Round 5 EN68-1 Game Size - 1050x674.jpg; 178 px D/S/G 61.5/0.7/31.7%. PROPOSAL (visual finding): Old gold wash dominates the small flame and left/right pincer/leg margins are tight with foreground touching the left and right edges of the source crop.

### `EN120-2`, follows `EN68-3`: Cinder Dung-Roller

Follows `EN68-3`. Way: edit, 1 picture to draw. Drawn after `EN110-1` has passed.

- Pass in: (1) EN50-2 picked Round 6 plain cut-out (first input; drawn after the Round 6 take of the plain body has passed) (the Round 6 tile `EN110-1`); (2) EN68-3 old clean crop of boulder and hind-leg contact only (upgrade reference); (3) LA4 floor crop without labels or other bodies.
- Change: PROPOSAL: After the EN50-2 plain pick, use that cut-out as the body. Swap the picked EN50-2 cinder sphere for a visibly larger, angular magma boulder at the same push point. Keep the new gap to the shell and show the hind legs pushing it; put short orange vents inside the cracks.
- Keep: STATED / PROPOSAL: Picked 1.60 L scarab, pose, feet, shell, seam paint and the plain rolling orientation. Do not shrink the scarab to contain the larger boulder.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px boulder mask area excluding flames is at least 2 times the selected plain sphere mask. Trace at least four distinct angular corners; exclude hind legs when measuring a 2 px by 8 px floor gap between shell and rock. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA4-scorched-wastes.md, ### Cinder Dung-Roller (Bombardier), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN68-3 - 1230x1032.jpg; Rouge lite Game - Round 5 EN68-3 Game Size - 1050x674.jpg; 178 px D/S/G 70.4/3.7/47.2%. PROPOSAL (visual finding): Old ball is nearly round and only modestly larger by eye; its new counterpart inherits the picked shape and clear hind-leg contact before the boulder swap. STATED: Follows EN50-2 after its Round 6 redraw or edit is picked.

## `EN121`, follows `EN69`: Scorched Wastes stronger forms, part B (2 tiles, 2 pictures to draw)

### `EN121-1`, follows `EN69-1`: Great Roc

Follows `EN69-1`. Way: edit, 1 picture to draw. Drawn after `EN110-2` has passed.

- Pass in: (1) EN50-3 picked Round 6 plain cut-out (first input; drawn after the Round 6 take of the plain body has passed) (the Round 6 tile `EN110-2`); (2) EN69-1 old clean crop of crest and talon-cap trim only (upgrade reference); (3) LA4 floor crop without labels or other bodies.
- Change: PROPOSAL: After the EN50-3 plain pick, use that cut-out as the body. Fan the picked EN50-3 head crest into stiff golden sun plumes above the head; retain a small warm notch on each bronze talon cap, not an overall tint.
- Keep: STATED / PROPOSAL: Picked broad eagle chest, 1.60 L core and 2.40 L span, beak, pose, riveted talon caps and fluted 1.00 L sandstone column drum, held as selected.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px count at least three separated fan-plume peaks and measure crest at least 6 px above the picked crest at a shared eye anchor. Tick both talon grips and zero cropped wing tips. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA4-scorched-wastes.md, ### Great Roc (Skylord), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN69-1 - 1230x910.jpg; Rouge lite Game - Round 5 EN69-1 Game Size - 1050x674.jpg; 178 px D/S/G 20.0/1.7/11.0%. PROPOSAL (visual finding): Old crested form still uses the regular EN17-4 spread-wing and torso silhouette; the crest itself stands and is reused as a sample. STATED: Follows EN50-3 after its Round 6 redraw or edit is picked.

### `EN121-2`, follows `EN69-3`: Gold-Thief on a Sand Strider

Follows `EN69-3`. Way: edit, 1 picture to draw.

- Pass in: (1) EN69-3 old clean full-body tile cut-out (edit base; not a sheet); (2) EN51-2 plain cropped body cut-out; (3) LA4 floor crop without labels or other bodies.
- Change: PROPOSAL: Move the gilded chest and bronze-runner sledge behind the curled tail, with their own ground contact and a short low hitch running back from the existing mount harness. Leave the carriage free to swing without cutting through the tail.
- Keep: STATED / PROPOSAL: Same lizard, tail, rider, gold-and-turquoise collar, chest, runners and material; no remaining plain saddlebags.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px trace one continuous hitch from harness to sledge; elsewhere find at least 3 px of floor between tail silhouette and chest for at least 8 px of chest edge. Count exactly one distinct ground-contact sledge. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA4-scorched-wastes.md, ### Gold-Thief on a Sand Strider (Runner), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN69-3 - 1230x910.jpg; Rouge lite Game - Round 5 EN69-3 Game Size - 1050x674.jpg; 178 px D/S/G 41.6/6.1/32.6%. PROPOSAL (visual finding): Old chest is inside the tail curl and looks mounted on top of it; the lizard and collar already read.

## `EN122`, follows `EN70`: Frostpeak Pass stronger forms, part A (3 tiles, 3 pictures to draw)

### `EN122-1`, follows `EN70-1`: Avalanche Ettin

Follows `EN70-1`. Way: edit, 1 picture to draw.

- Pass in: (1) EN70-1 old clean full-body tile cut-out (edit base; not a sheet); (2) EN53-1 plain cropped body cut-out; (3) LA5 floor crop without labels or other bodies.
- Change: PROPOSAL: Open a clear notch of floor between the pine trunk and the ragged ice horn on each head. Simplify the frozen chain on the club into one dark winding, not scattered white ice lace.
- Keep: STATED / PROPOSAL: Both plain skulls and eye lines, same pine club and grip, body and icy trim away from the horn-and-chain edit.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px tick a horn rooted at each skull and one continuous chain winding; require a 2 px wide by 6 px long gap between each horn cluster and the club. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA5-frostpeak-pass.md, ### Avalanche Ettin (Breaker), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN70-1 - 1184x1320.jpg; Rouge lite Game - Round 5 EN70-1 Game Size - 1050x674.jpg; 178 px D/S/G 23.9/0.5/21.9%. PROPOSAL (visual finding): Both ice horns merge into the club's old icicle edge; desktop outline change is 0.008% of the mask union.

### `EN122-2`, follows `EN70-2`: Frostbow Draugr

Follows `EN70-2`. Way: edit, 1 picture to draw. Drawn after `EN112-1` has passed.

- Pass in: (1) EN53-2 picked Round 6 plain cut-out (first input; drawn after the Round 6 take of the plain body has passed) (the Round 6 tile `EN112-1`); (2) EN70-2 old clean crop of crystal longbow and quiver only (upgrade reference); (3) LA5 floor crop without labels or other bodies.
- Change: PROPOSAL: After the EN53-2 plain pick, use that cut-out as the body. Apply the jagged crystal-ice limbs and frost-plated quiver to the picked EN53-2, without changing the repaired string path. Limit mist to the quiver.
- Keep: STATED / PROPOSAL: Picked rest pose and grip, lower anchor, dark cloak and furs. Keep the resolved hand and the existing orientation of the quiver.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At full size and 148 px trace one unbroken string from upper horn through draw point to lower horn; count at least three crystal teeth visible on clear backing and confirm the plain-paint target (body cloak/furs lightness at most 0.28, same method as plain review). Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA5-frostpeak-pass.md, ### Frostbow Draugr (Marksman), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN70-2 - 1124x1320.jpg; Rouge lite Game - Round 5 EN70-2 Game Size - 1050x674.jpg; 178 px D/S/G 33.5/1.8/30.5%. PROPOSAL (visual finding): Full tile string stops at the draw point; does not complete the lower span to the horn. The jagged ice outline is worth keeping. STATED: Follows EN53-2 after its Round 6 redraw or edit is picked.

### `EN122-3`, follows `EN70-3`: Icebound Mortarman

Follows `EN70-3`. Way: edit, 1 picture to draw.

- Pass in: (1) EN70-3 old clean full-body tile cut-out (edit base; not a sheet); (2) EN53-3 plain cropped body cut-out; (3) LA5 floor crop without labels or other bodies.
- Change: PROPOSAL: Replace the held single muzzle with one iron-banded paired-bore end, its two dark holes separated by a light metal bridge. Remove the two shoulder-mounted mouths, leaving the one sealed rune keg strapped behind the shoulders.
- Keep: STATED / PROPOSAL: Plain grip and hand, same stance and clothing, held mortar material, single rune-etched frost keg with no bore.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px count exactly two dark bore holes on the held assembly, each at least 4 px across, divided by at least 2 px of visible bridge. Count zero shoulder bores and one sealed keg. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA5-frostpeak-pass.md, ### Icebound Mortarman (Bombardier), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN70-3 - 1230x1151.jpg; Rouge lite Game - Round 5 EN70-3 Game Size - 1050x674.jpg; 178 px D/S/G 35.6/3.4/33.6%. PROPOSAL (visual finding): Full sprite shows the aimed original single muzzle plus two shoulder mouths; the new cue reads as three weapons.

## `EN123`, follows `EN71`: Frostpeak Pass stronger forms, part B (1 tile, 1 picture to draw)

### `EN123-1`, follows `EN71-1`: Crag Wyvern Matriarch

Follows `EN71-1`. Way: edit, 1 picture to draw. Drawn after `EN113-1` has passed.

- Pass in: (1) EN54-1 picked Round 6 plain cut-out (first input; drawn after the Round 6 take of the plain body has passed) (the Round 6 tile `EN113-1`); (2) EN71-1 old clean crop of icicle-trimmed wing edges only (upgrade reference); (3) LA5 floor crop without labels or other bodies.
- Change: PROPOSAL: After the EN54-1 plain pick, use that cut-out as the body. Fit translucent hanging icicle teeth to the picked EN54-1 wing edges; layer a narrow pale-blue frost mane down the back. Keep the dark membranes visible between the teeth.
- Keep: STATED / PROPOSAL: Picked upright S-neck hover, slate-indigo core, bronze-amber membranes, pale-blue throat-sac, 1.60 L body and 2.40 L span. Do not return to the regular EN19-4 pose or icy wash.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px count three or more discrete teeth on each wing edge, with two gaps of at least 2 px wide per edge. Blind grayscale check also requires both selected dark inner membranes against LA5. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA5-frostpeak-pass.md, ### Crag Wyvern Matriarch (Skylord), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN71-1 - 1230x775.jpg; Rouge lite Game - Round 5 EN71-1 Game Size - 1050x674.jpg; 178 px D/S/G 16.2/1.0/14.7%. PROPOSAL (visual finding): Old pose copies the regular wyvern and white wing areas compete with snow; the edge teeth are already a useful cue. STATED: Follows EN54-1 after its Round 6 redraw or edit is picked.

## `EN124`, follows `EN72`: Ashen Citadel stronger forms, part A (2 tiles, 2 pictures to draw)

### `EN124-1`, follows `EN72-1`: Basalt Behemoth

Follows `EN72-1`. Way: edit, 1 picture to draw. Drawn after `EN114-1` has passed.

- Pass in: (1) EN56-1 picked Round 6 plain cut-out (first input; drawn after the Round 6 take of the plain body has passed) (the Round 6 tile `EN114-1`); (2) EN72-1 old clean crop of crown and caged shoulder trim only (upgrade reference); (3) LA6 floor crop without labels or other bodies.
- Change: PROPOSAL: After the EN56-1 plain pick, use that cut-out as the body. Fit jagged obsidian crown spikes and two framed furnace openings to the picked EN56-1; amber light stays inside the frames and existing seams.
- Keep: STATED / PROPOSAL: Picked ash-pale surfaces, 1.70 by 1.85 L body and 2.10 L column span; same grips, furnace and column.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px count two framed shoulder grates and at least three spaced crown peaks, with a 2 px gap between adjacent peaks. The R6 plain body lightness floor of 0.42 remains met (mask and metric as selected plain). Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA6-ashen-citadel.md, ### Basalt Behemoth (Breaker), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN72-1 - 1230x1214.jpg; Rouge lite Game - Round 5 EN72-1 Game Size - 1050x674.jpg; 178 px D/S/G 23.5/1.3/16.3%. PROPOSAL (visual finding): R5 crown/grates read but still sit over the near-black base on LA6; follows the lightened plain EN56-1 and larger prop scale. STATED: Follows EN56-1 after its Round 6 redraw or edit is picked.

### `EN124-2`, follows `EN72-2`: Ruin Arbalester

Follows `EN72-2`. Way: edit, 1 picture to draw. Drawn after `EN114-2` has passed.

- Pass in: (1) EN56-2 picked Round 6 plain cut-out (first input; drawn after the Round 6 take of the plain body has passed) (the Round 6 tile `EN114-2`); (2) EN72-2 old clean crop of double bolt-box and prod tines only (upgrade reference); (3) LA6 floor crop without labels or other bodies.
- Change: PROPOSAL: After the EN56-2 plain pick, use that cut-out as the body. Fit the final two brass bolt-box tiers to the picked EN56-2 arbalest and put hot-amber iron tines outside the original prod. Do not add a second trigger, bow or weapon.
- Keep: STATED / PROPOSAL: Picked lightened armour, 1.45 by 1.75 L body, 2.05 L arbalest span and grip; last Round 5 two-tier design as cue reference only.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px count two brass tiers, with at least 2 px of dark divider across 8 px, and two projecting tines outside the prod. Body lightness stays at least 0.42 by the plain metric. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA6-ashen-citadel.md, ### Ruin Arbalester (Marksman), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN72-2 - 1230x910.jpg; Rouge lite Game - Round 5 EN72-2 Game Size - 1050x674.jpg; 178 px D/S/G 30.6/3.9/25.7%. PROPOSAL (visual finding): Final two-tier box and tines still read; torso, hood and costume carry the dark-on-dark plain paint fault. STATED: Follows EN56-2 after its Round 6 redraw or edit is picked.

## `EN125`, follows `EN73`: Ashen Citadel stronger forms, part B (3 tiles, 3 pictures to draw)

### `EN125-1`, follows `EN73-1`: Ember Wyrm

Follows `EN73-1`. Way: edit, 1 picture to draw. Drawn after `EN114-3` has passed.

- Pass in: (1) EN56-3 picked Round 6 plain cut-out (first input; drawn after the Round 6 take of the plain body has passed) (the Round 6 tile `EN114-3`); (2) EN73-1 old clean crop of wing crack-and-censer assembly only (upgrade reference); (3) LA6 floor crop without labels or other bodies.
- Change: PROPOSAL: After the EN56-3 plain pick, use that cut-out as the body. Add the existing forked white-hot crack routes to the picked EN56-3 torn wings, with one burning iron censer hung openly below the neck collar. Keep heat highlights white-gold to amber, not magenta.
- Keep: STATED / PROPOSAL: Picked torn wing silhouette (1.60 L body, 2.40 L span), chain collar, head, tail and ash-light paint.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px count one hanging censer with a continuous attachment and at least 2 px of clear floor between pot and neck outside its chain. Tick one separate forked crack network on each wing; body lightness stays at least 0.42 by the plain metric. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA6-ashen-citadel.md, ### Ember Wyrm (Skylord), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN73-1 - 1230x910.jpg; Rouge lite Game - Round 5 EN73-1 Game Size - 1050x674.jpg; 178 px D/S/G 22.5/2.3/10.5%. PROPOSAL (visual finding): Old dark belly and wing paint still share the plain's floor-contrast fault; suspended censer and limited forked wing lines already work. STATED: Follows EN56-3 after its Round 6 redraw or edit is picked.

### `EN125-2`, follows `EN73-2`: Marshal of Ruin

Follows `EN73-2`. Way: edit, 1 picture to draw. Drawn after `EN115-1` has passed.

- Pass in: (1) EN57-1 picked Round 6 plain cut-out (first input; drawn after the Round 6 take of the plain body has passed) (the Round 6 tile `EN115-1`); (2) EN73-2 old clean crop of split-tail war banner only (upgrade reference); (3) LA6 floor crop without labels or other bodies.
- Change: PROPOSAL: After the EN57-1 plain pick, use that cut-out as the body. Split the picked EN57-1 banner into two long tails with a clean opening between, without changing the plain-ray device. Keep the triple-spiked iron crown's flame and any banner edge fire amber, not crimson.
- Keep: STATED / PROPOSAL: Picked lightened commander, 1.45 by 1.75 L body, planted 2.45 L banner, 1.95 L notched sword and eight plain rays with no arrowheads.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px count exactly two tails with a 3 px clear opening for at least 12 px through their lower half; count exactly eight plain rays and zero arrowheads. Body lightness stays at least 0.42 by the plain metric. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA6-ashen-citadel.md, ### Marshal of Ruin (Warlord), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN73-2 - 820x1320.jpg; Rouge lite Game - Round 5 EN73-2 Game Size - 1050x674.jpg; 178 px D/S/G 19.5/1.0/12.6%. PROPOSAL (visual finding): Old banner reads as one shredded tail and crown chiefly burns; MEASURED (shared section 3 clean-cut-out test): Rouge lite Game - Round 5 EN73-2 - Clean - 1024x1536.webp has 3,805 of 708,853 body pixels in the shared window (0.537%, fails), no danger-source exclusions. STATED: Follows EN57-1 after its Round 6 redraw or edit is picked.

### `EN125-3`, follows `EN73-3`: Ashen Tithe-Rider

Follows `EN73-3`. Way: edit, 1 picture to draw. Drawn after `EN115-2` has passed.

- Pass in: (1) EN57-2 picked Round 6 plain cut-out (first input; drawn after the Round 6 take of the plain body has passed) (the Round 6 tile `EN115-2`); (2) EN73-3 old clean crop of Hellhound brow brazier only (upgrade reference); (3) LA6 floor crop without labels or other bodies.
- Change: PROPOSAL: After the EN57-2 plain pick, use that cut-out as the body. Mount one recognisable flared iron bowl above the picked EN57-2 Hellhound's brow, white-gold fire above an unlit lip rather than on the muzzle. Add readable brass spikes to the chest bands only, and pad the brow, paws and tail.
- Keep: STATED / PROPOSAL: Picked lightened 1.95 by 1.70 L hound+rider, foreleg position, chain, chest shapes and eight plain banner rays with no arrowheads.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px find a bowl at least 8 px wide, with a 2 px dark separator across at least 6 px between flame and muzzle glow; count at least two distinct band spikes on each outward-visible chest. Body lightness stays at least 0.42 by the plain metric; source has at least 8 px margins. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA6-ashen-citadel.md, ### Ashen Tithe-Rider (Runner), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN73-3 - 1230x1133.jpg; Rouge lite Game - Round 5 EN73-3 Game Size - 1050x674.jpg; 178 px D/S/G 10.6/0.5/7.1%. PROPOSAL (visual finding): Old bowl and glowing muzzle overlap in the read, chest spikes disappear, source touches the paw/tail/brow margins; inherits plain dark-body fault. STATED: Follows EN57-2 after its Round 6 redraw or edit is picked.

## `EN126`, follows `EN74`: Gloaming Glade stronger forms, part A (2 tiles, 2 pictures to draw)

### `EN126-1`, follows `EN74-1`: Briar Boggart

Follows `EN74-1`. Way: edit, 1 picture to draw. Drawn after `EN99-1` has passed.

- Pass in: (1) EN33-1 picked Round 6 plain cut-out (first input; drawn after the Round 6 take of the plain body has passed) (the Round 6 tile `EN99-1`); (2) EN74-1 old clean crop of chained two-stone flail only (upgrade reference); (3) LA7 floor crop without labels or other bodies.
- Change: PROPOSAL: After the EN33-1 plain pick, use that cut-out as the body. On its low rest pose, replace the dragged club with two copies of the picked plain slab, each 1.5 L across its spiral face, joined by a visible chain and carried low behind the pulling hand. Keep the soft plum crown secondary and the other foreknuckle grounded.
- Keep: STATED / PROPOSAL: Picked take-2 face, crown shape, bark and grounded rest. For later strips, retain upright Stone key after the plant and the selected first stone still shelters the lane.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px count two distinct slab faces and trace one chain with at least 2 px floor separation between the slabs away from the chain. At both device scales, measure each spiral face edge to edge across its broad axis, excluding the grip and chain: each must be 0.81 of the Boggart's drawn body length within 0.05 (0.76 to 0.86), matching the plain 1.5 L slab. Tick one grounded foreknuckle and zero upright guarding slabs in rest. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA7-gloaming-glade.md, ## Briar Boggart (Breaker), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: plan change. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN74-1 - 1230x878.jpg; Rouge lite Game - Round 5 EN74-1 Game Size - 1050x674.jpg; 178 px D/S/G 67.3/17.9/55.9%. PROPOSAL (visual finding): Old flail reads, but the old upright guarding carry differs from the chosen Round 6 low rest with one foreknuckle on the ground. STATED: Follows EN33-1 after its Round 6 redraw or edit is picked.

### `EN126-2`, follows `EN74-2`: Lantern Courtier

Follows `EN74-2`. Way: edit, 1 picture to draw.

- Pass in: (1) EN74-2 old clean full-body tile cut-out (edit base; not a sheet); (2) EN33-2 plain cropped body cut-out; (3) LA7 floor crop without labels or other bodies.
- Change: PROPOSAL: Move the second ivory porcelain mask outward behind the bun so the rear-facing profile is visible in open space. Separate the two functional strings on the existing bow; each visibly runs from tip to tip via the draw hand.
- Keep: STATED / PROPOSAL: First facing mask, hairstyle, dress, torso, grip, original bow and facing.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px point to two masks with at least 2 px floor between hair and the outer edge of the rear profile for at least 5 px away from its fastening. Trace two string paths; away from their anchors find at least a 2 px split for at least 8 px. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA7-gloaming-glade.md, ## Lantern Courtier (Marksman), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN74-2 - 820x1288.jpg; Rouge lite Game - Round 5 EN74-2 Game Size - 1050x674.jpg; 178 px D/S/G 13.9/0.8/7.3%. PROPOSAL (visual finding): Rear mask is buried behind the bun and the strings read as one; desktop outline change is about 0.3%.

## `EN127`, follows `EN75`: Gloaming Glade stronger forms, part B (2 tiles, 2 pictures to draw)

### `EN127-1`, follows `EN75-1`: Death's-Head Moth

Follows `EN75-1`. Way: edit, 1 picture to draw.

- Pass in: (1) EN75-1 old clean full-body tile cut-out (edit base; not a sheet); (2) EN34-1 plain cropped body cut-out; (3) LA7 floor crop without labels or other bodies.
- Change: PROPOSAL: Replace the flat eye-spots with two open eyes, each with a pale raised lid rim, light iris and dark upright slit. Keep blinking as a later animation, not a substitute for readable open eyes in rest.
- Keep: STATED / PROPOSAL: Head, forewing stripes, skull, body and wing outline away from the two eye-spots; no hue-only wash.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px count exactly two raised lid rims and two dark slits each at least 2 px wide by 5 px tall, with at least 15 `L*` lightness difference from their irises. Both slits must remain visible in grayscale. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA7-gloaming-glade.md, ## Death's-Head Moth (Skylord), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN75-1 - 1230x878.jpg; Rouge lite Game - Round 5 EN75-1 Game Size - 1050x674.jpg; 178 px D/S/G 33.1/0.7/21.7%. PROPOSAL (visual finding): The plain spots already look eye-like and the old stronger lid lines disappear at game size; old phone colour difference 33.2% is not a pass. MEASURED (shared section 3 clean-cut-out test): Rouge lite Game - Round 5 EN75-1 - Clean - 1536x1024.webp has 0 of 502,556 body pixels in the shared window (0.000%, passes), no danger-source exclusions.

### `EN127-2`, follows `EN75-3`: Hob Horse-Thief

Follows `EN75-3`. Way: edit, 1 picture to draw.

- Pass in: (1) EN75-3 old clean full-body tile cut-out (edit base; not a sheet); (2) EN34-3 plain cropped body cut-out; (3) LA7 floor crop without labels or other bodies.
- Change: PROPOSAL: Move the second coffer farther behind the saddle and below the tail, suspended from the rear saddle on a clearly sagging chain. Keep the original saddle coffer and existing silver crown forks and drips as secondary trim.
- Keep: STATED / PROPOSAL: Same rider, horse and weed tail, mounted coffer, pins, mane and crown profile.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px count two coffer boxes; require 3 px of floor between the trailing coffer and tail for 8 px of the box edge. Trace one chain from saddle to box with its lowest point at least 3 px below its straight end-to-end chord. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA7-gloaming-glade.md, ## Hob Horse-Thief (Runner), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN75-3 - 1230x878.jpg; Rouge lite Game - Round 5 EN75-3 Game Size - 1050x674.jpg; 178 px D/S/G 12.7/0.5/9.1%. PROPOSAL (visual finding): Second coffer is dark on dark against the tail and its chain looks fused into the carrying rig; desktop outline change 0.052%.

## `EN128`, follows `EN76`: Highdawn Terrace stronger forms, part A (3 tiles, 3 pictures to draw)

### `EN128-1`, follows `EN76-1`: Gold-Seam Titan

Follows `EN76-1`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN39-1 plain cropped body cut-out; (2) EN76-1 old clean crop of matched pair of broken columns only (upgrade reference); (3) LA8 floor crop without labels or other bodies.
- Change: PROPOSAL: Return to the plain helm, torso, stance and dark obsidian/navy marble column with original gold fittings. Add a second matching shaft under the other arm, with a separate broken end, and retain a subordinate cracked gold halo behind the helm.
- Keep: STATED / PROPOSAL: First column, armour, body scale and silhouette outside the grips; only shift limbs enough to hold the second column. Only first column sheds drums.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px count two dark matching shaft ends, with 3 px of background or dark backing between them through at least 8 px. At equal scale compare median `L*` of the two shafts excluding gold/edges; each within 8 `L*` of the selected plain shaft and no white replacement shafts. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA8-dawnreach-terrace.md, ## Gold-Seam Titan (Breaker), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN76-1 - 1124x1288.jpg; Rouge lite Game - Round 5 EN76-1 Game Size - 1050x674.jpg; 178 px D/S/G 75.4/27.5/63.9%. PROPOSAL (visual finding): Two white shafts replace the original dark one and the torso and stance square off; 75.4% phone difference and 27.5% sizeable shape change do not imply preserved body identity.

### `EN128-2`, follows `EN76-2`: Arbiter of Rays

Follows `EN76-2`. Way: edit, 1 picture to draw.

- Pass in: (1) EN76-2 old clean full-body tile cut-out (edit base; not a sheet); (2) EN39-2 plain cropped body cut-out; (3) LA8 floor crop without labels or other bodies.
- Change: PROPOSAL: Tilt and offset the second halo behind the first, showing two separate ellipses and open crescents at rest. Its later opposite rotation confirms the cue, not replaces it.
- Keep: STATED / PROPOSAL: First halo, sceptre, helm, robe, ray pattern and brightness.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px trace two continuous halo bands, with two separated air crescents each at least 2 px wide through at least 8 px of arc. Do the grayscale sort on the same filigreed LA8 floor. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA8-dawnreach-terrace.md, ## Arbiter of Rays (Marksman), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN76-2 - 820x1288.jpg; Rouge lite Game - Round 5 EN76-2 Game Size - 1050x674.jpg; 178 px D/S/G 44.8/2.7/31.8%. PROPOSAL (visual finding): The rear band is nearly concentric and disappears into the first band and floor filigree.

### `EN128-3`, follows `EN76-3`: Smoke-Chain Bearer

Follows `EN76-3`. Way: edit, 1 picture to draw.

- Pass in: (1) EN76-3 old clean full-body tile cut-out (edit base; not a sheet); (2) EN39-3 plain cropped body cut-out; (3) LA8 floor crop without labels or other bodies.
- Change: PROPOSAL: Hang the white-gold caged censer from its own short belt chain, out from the robe stripe on a dark section of the side. Give the pot its own dark rim and hanging loop, separate from trim or buckle.
- Keep: STATED / PROPOSAL: Original held censer and chain, robe, belt, trim, arm and facing.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px count two distinct censer cages and trace the new one back to the belt through one visible loop. Require a 2 px by 6 px dark gap between pot and gold robe trim and a 2 px dark rim on the free-facing side of the belt pot. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA8-dawnreach-terrace.md, ## Smoke-Chain Bearer (Bombardier), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN76-3 - 820x1288.jpg; Rouge lite Game - Round 5 EN76-3 Game Size - 1050x674.jpg; 178 px D/S/G 42.2/0.7/32.1%. PROPOSAL (visual finding): New pot is buried in the continuous light robe trim and reads as a buckle; desktop sizeable shape change only 0.128%.

## `EN129`, follows `EN77`: Highdawn Terrace stronger forms, part B (2 tiles, 2 pictures to draw)

### `EN129-1`, follows `EN77-2`: Hierarch of the Host

Follows `EN77-2`. Way: edit, 1 picture to draw.

- Pass in: (1) EN77-2 old clean full-body tile cut-out (edit base; not a sheet); (2) EN40-2 plain cropped body cut-out; (3) LA8 floor crop without labels or other bodies.
- Change: PROPOSAL: Project a larger, more steeply tilted fourth hoop beyond the original three astrolabe rings. Give it two visible mounting tabs so it reads as new staff hardware, not a head halo.
- Keep: STATED / PROPOSAL: Original three rings, staff stem, mace, robe, mask, head and facing; the square still aligns every 5.0 s in play.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px trace four separate ring paths on the staff, count two new tabs and find a 2 px open crescent for at least 8 px of the new ring's arc, outside its tabs. Count zero new head halos. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA8-dawnreach-terrace.md, ## Hierarch of the Host (Warlord), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: picture fault. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN77-2 - 820x1288.jpg; Rouge lite Game - Round 5 EN77-2 Game Size - 1050x674.jpg; 178 px D/S/G 31.7/1.4/12.2%. PROPOSAL (visual finding): Old fourth ring sits almost tangent to existing hardware and is lost against the gold floor.

### `EN129-2`, follows `EN77-3`: Treasury Chariot

Follows `EN77-3`. Way: edit, 1 picture to draw. Drawn after `EN103-1` has passed.

- Pass in: (1) EN40-3 picked Round 6 plain cut-out (first input; drawn after the Round 6 take of the plain body has passed) (the Round 6 tile `EN103-1`); (2) EN77-3 old clean crop of second winged horse and iron-bound chest only (upgrade reference); (3) LA8 floor crop without labels or other bodies.
- Change: PROPOSAL: After the EN40-3 plain pick, use that cut-out as the body. Keep the picked EN40-3 iron-bound treasury chest; open its plain lid a crack with a contained warm light. Add the second winged horse in the traces without changing driver or vehicle.
- Keep: STATED / PROPOSAL: Picked chest has no figures, carrying poles or rings; preserve driver, first horse, vehicle, material and pose.
- Test: PROPOSAL: Use the shared colour and grayscale, label-free test and named-cue mask in game-plan/ENEMIES-bosses.md, after scaling both sprites with the same selected plain-body scale and anchors; 148/178 px for 1.85 L, or use the card’s body scale; the 148 px thresholds below are minimums at both device scales. At 148 px count two horse heads and two foreleg sets, with 2 px of floor at the head split and a trace from each horse to the vehicle. Tick one iron-bound chest, zero figures, rings or poles, and one ajar lid with a light slit at least 2 px thick for 6 px. Separately run game-plan/GAME-PLAN-settings.md section 3's research/round6/tools/danger_check.py on the clean stronger cut-out: at most 0.10% of body pixels at CIELAB dE76 under 20 from #CD2449 or #E63962. Exclude only a card-named danger source; tick that it is present. Recolour failures by code.
- Source: game-plan/boss-cards/LA8-dawnreach-terrace.md, ## Treasury Chariot (Runner), Stronger form; game-plan/ENEMIES-bosses.md, ### How a stronger form differs.
- Cause and evidence: plan change. MEASURED (Round 5 same-floor comparison): Rouge lite Game - Round 5 EN77-3 - 1230x878.jpg; Rouge lite Game - Round 5 EN77-3 Game Size - 1050x674.jpg; 178 px D/S/G 68.7/12.9/55.2%. PROPOSAL (visual finding): Two horses already read; older cargo still carries the now-removed decorative winged figures. This follows the independent plain chest correction. STATED: Follows EN40-3 after its Round 6 redraw or edit is picked.

## `EN130`, follows `EN78`: Blackwood Weald tougher regulars, part A (met from level 6) (3 tiles, 3 pictures to draw)

### `EN130-1`, follows `EN78-1`: Briar Thrall, tougher

Follows `EN78-1`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN12-1 cut-out; (2) LA2 floor.
- Change: Flip the bark husk and tattered leaves to bleached pale birch-bone and pale ash-grey so it separates from dark EN12-1 and dark LA2 soil. Add one spiked iron-thorn collar at the neck, and paint joint crevices soot-black with pale amber eye pits.
- Keep: Exact hunched clawing pose, twig crown, and knotted root-arms of EN12-1; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 13. Briar Thrall.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=19.5% (<34.6%) and floor_sep=3.9% (<10.0%) because EN12-1 was already dark brown bark.

### `EN130-2`, follows `EN78-3`: Barkskin Treant, tougher

Follows `EN78-3`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN12-3 cut-out; (2) LA2 floor.
- Change: Flip the trunk and broad bark tower-shield slab to bleached pale silver-birch and chalk-white shelf fungi. Add one forked bone-white deadwood crown atop the shoulders, bound with soot-black iron bark-straps.
- Keep: Exact 1.4x shield-braced stance, low club arm, and tower-shield silhouette of EN12-3; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 15. Barkskin Treant.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=32.3% (<34.6%) because darkening moss-brown bark stayed close to EN12-3 in grey.

### `EN130-3`, follows `EN78-4`: Thorn Archer, tougher

Follows `EN78-4`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN12-4 cut-out; (2) LA2 floor.
- Change: Bleach the limbs and leaf kilt to stark chalk-ivory and bone-birch (no warm autumn-russet), add one tall barbed bone-antler crest on the skull, and paint the longbow soot-black ironwood. Restore reserved #CD2449 strictly on the nocked thorn arrow tip.
- Keep: Exact bow-drawing stance and arrow alignment of EN12-4; zero #CD2449 on skull, bow, or leaf kilt.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%`, `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); inside the box of the active shot or orb the tougher cut-out holds at least half as many pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962` as the first form's shot holds in its own box, both cut-outs scaled to the same long side (LR199; the count in a box is the count `research/round6/tools/danger_check.py` prints without the box, less the count it prints with the box given as `--exclude`); and the cut-out passes `research/round6/tools/danger_check.py` with that box given as `--exclude` (LR184: at most 0.10% of body pixels), a reviewer ticking that the box holds the shot and nothing else.
- Source: game-plan/ENEMIES-rosters.md, #### 16. Thorn Archer.
- Cause and evidence: plan gap. MEASURED at 53 px: pair_grey=26.9% (<34.6%), warm russet kilt broke monochrome palette, and #CD2449 pixels dropped from 111 px on EN12-4 arrow tip to 0 px.

## `EN131`, follows `EN79`: Blackwood Weald tougher regulars, part B (met from level 6) (3 tiles, 3 pictures to draw)

### `EN131-1`, follows `EN79-2`: Coven Hexer, tougher

Follows `EN79-2`. Way: edit, 1 picture to draw.

- Pass in: (1) EN79-2 clean original; (2) EN13-2 cut-out; (3) LA2 floor.
- Change: Bleach the crow-feather robe and shoulder mantle value block from jet-black to stark ash-ivory and pale bone-grey feathers so the figure pops off dark LA2 earth, leaving soot-black inner hem creases.
- Keep: Exact EN79-2 silhouette (outline_diff 3.0%), stark bone-white horned skull mask, knotted wooden ring-staff, and hanging silver talismans; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 19. Coven Hexer.
- Cause and evidence: plan gap. MEASURED (added by the numerical rule; not among the 34 of the report): research/round6/tools/tougher_check.py at 53 px gives pair_grey=41.1%, floor_sep=3.9% (<10.0%), outline_diff=3.0%; code recolour proof passes at pair_grey=92.2%, floor_sep=89.2%.

### `EN131-2`, follows `EN79-4`: Root Creeper, tougher

Follows `EN79-4`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN13-4 cut-out; (2) LA2 floor.
- Change: Flip the splinter-wood carapace plates and curved digging claws to bleached chalk-ivory and pale birch-bone. Add one row of tall pale bone dorsal spines along the back arch above dark soot-earth base clumps.
- Keep: Exact erupting burrower pose, beak angle, and dirt-mound footprint of EN13-4; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 21. Root Creeper.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=21.4% (<34.6%) and floor_sep=5.0% (<10.0%) on dark LA2 forest earth.

### `EN131-3`, follows `EN79-5`: Relic Stag, tougher

Follows `EN79-5`. Way: edit, 1 picture to draw. Drawn after `EN95-1` has passed.

- Pass in: (1) new EN13-5 (after its edit) (LR104: the Round 6 take, tile `EN95-1`, once it has passed); (2) EN79-5 Round 5 tile; (3) Round 3 LA2 clean floor (land 2 floor) for scale and colour only.
- Change: Lift the slate-silver coat a little: Lab about 65, 0, -8 (pale cool slate-silver), so it clears the floor test; it stays cool grey against the plain form's warm fawn.
- Keep: Blackened ironwood antlers, dark open iron-bound coffer with gold and chalice on its back, amber eye, moss, pose matching new EN13-5.
- Test: research/round6/tools/stag_coat.py measure `<new picture cut-out>` `<Round 3 LA2 clean floor>` `<MO15-1 cut-out>` --len_px 101: contrast >= 3.0 (code lift 3.31; as drawn 2.93 fails); dE00 from White Hart >= 14 (18.9); dE00 from new EN13-5 coat >= 15 (25.4); 0 coat pixels in danger range; antlers median `L*` <= 35 (UNKNOWN, not measured).
- Source: game-plan/ENEMIES-rosters.md, #### 22. Relic Stag, Tougher tier line.
- Cause and evidence: plan change. MEASURED: as drawn coat Lab 61.3, 0.7, -6.3, contrast 2.93, dE00 19.7 from the White Hart, 24.2 from new fawn.

## `EN132`, follows `EN80`: Blighted Mire tougher regulars, part A (met from level 6) (2 tiles, 2 pictures to draw)

### `EN132-1`, follows `EN80-1`: Bog Drowned, tougher

Follows `EN80-1`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN14-1 cut-out; (2) LA3 floor.
- Change: Bleach the drowned hide and tattered rags to stark salt-chalk white and pale canvas. Add one spiked iron neck-yoke with trailing bone-white shackle links, and keep the two-handed boat-hook blackened iron.
- Keep: Exact two-handed boat-hook stance and stooped silhouette of EN14-1; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 25. Bog Drowned.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=22.5% (<34.6%) and floor_sep=5.0% (<10.0%) on dark LA3 mire.

### `EN132-2`, follows `EN80-5`: Bloat Corpse, tougher

Follows `EN80-5`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN14-5 cut-out; (2) LA3 floor.
- Change: Paint the waterlogged coat and cap soot-black against a broad stark chalk-white distended belly for a high-contrast value split. Add one rusted iron hoop-cage straining round the swollen ribs with bone-white rope bindings.
- Keep: Exact wide-armed waddling Sapper pose and swollen belly silhouette of EN14-5; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 29. Bloat Corpse.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=19.2% (<34.6%) because pale grey belly matched EN14-5's pale greenish-grey belly in grey.

## `EN133`, follows `EN81`: Blighted Mire tougher regulars, part B (met from level 6) (4 tiles, 4 pictures to draw)

### `EN133-1`, follows `EN81-2`: Swamp Hag, tougher

Follows `EN81-2`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN15-2 cut-out; (2) LA3 floor.
- Change: Flip the wide conical reed hat and ragged shawl to bleached pale reed-bone and stark ash-ivory. Add one pair of tall pale heron-skull totems jutting from her wicker back-pack, with soot-black hem trim and cold white lantern glow.
- Keep: Exact crooked lantern-staff pose and hunched silhouette of EN15-2; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 31. Swamp Hag.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=30.0% (<34.6%) and floor_sep=4.6% (<10.0%) on dark LA3 mire.

### `EN133-2`, follows `EN81-3`: Plague Mosquito, tougher

Follows `EN81-3`. Way: edit, 1 picture to draw.

- Pass in: (1) EN81-3 clean original; (2) EN15-3 cut-out; (3) LA3 floor.
- Change: Flip the veined wings and swollen abdomen value block from dark charcoal to stark milk-ivory membrane and pale chalk-bone hide so the flyer separates from dark LA3 mire.
- Keep: Exact EN81-3 hovering silhouette, jet-black thorax, six ivory-banded spindly legs, pale compound eyes, and downward needle proboscis; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 32. Plague Mosquito.
- Cause and evidence: plan gap. MEASURED (added by the numerical rule; not among the 34 of the report): research/round6/tools/tougher_check.py at 53 px gives pair_grey=66.8%, floor_sep=2.0% (<10.0%), outline_diff=14.7%; code recolour proof passes at pair_grey=75.2%, floor_sep=74.7%.

### `EN133-3`, follows `EN81-4`: Mud Lurker, tougher

Follows `EN81-4`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN15-4 cut-out; (2) LA3 floor.
- Change: Bleach the head, back, barbels, and webbed claws into chalk-pale albino cave-catfish hide. Add one jagged bone dorsal fin-crest rising behind the skull, contrasted with peat-black jaw and mud creases.
- Keep: Exact erupting catfish maw, four barbels, and webbed foreclaws of EN15-4; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 33. Mud Lurker.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=30.1% (<34.6%) and floor_sep=7.1% (<10.0%) on dark LA3 mud.

### `EN133-4`, follows `EN81-5`: Sunken Peddler, tougher

Follows `EN81-5`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN15-5 cut-out; (2) LA3 floor.
- Change: Flip the dripping coat, conical straw hat, and pack crate to bleached pale canvas and chalk-white bone-wash. Add one tall iron lantern-mast rising above the pack frame, keep chest straps soot-black, and strip all crimson from the rolled rug.
- Keep: Exact sprinting Plunderer pose, towering pack frame, and spilling gold coins of EN15-5; zero #CD2449 on rug or coat.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 34. Sunken Peddler.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=27.9% (<34.6%) and floor_sep=8.2% (<10.0%) on dark LA3 mire.

## `EN134`, follows `EN82`: Scorched Wastes tougher regulars, part A (met from level 6) (4 tiles, 4 pictures to draw)

### `EN134-1`, follows `EN82-1`: Sand Skitterer, tougher

Follows `EN82-1`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN16-1 cut-out; (2) LA4 floor.
- Change: Paint the central elytra shell stark chalk-white framed inside a bold pitch-black outer carapace rim and black legs so it contrasts against both dark-cobalt EN16-1 and bright LA4 sand. Add one tall barbed bone horn on the pronotum.
- Keep: Exact six-legged scarab stance, sweeping antennae, and twin pincer mandibles of EN16-1; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 37. Sand Skitterer.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=22.0% (<34.6%) because blackening an already dark-cobalt shell barely changed grey lightness.

### `EN134-2`, follows `EN82-2`: Jackal Raider, tougher

Follows `EN82-2`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN16-2 cut-out; (2) LA4 floor.
- Change: Pair a pitch-black jackal pelt and soot-black outer wraps with a stark chalk-white bone chest-cuirass and white-wrapped thighs. Add one spiked bone shoulder-rack, and lock both dark-rimmed pale steel scimitars strictly to EN16-2's pose.
- Keep: Exact wide flanking stride and dual curved scimitar angles of EN16-2; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 38. Jackal Raider.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: borderline pair_grey=35.7% came largely from twin-blade alignment shift (outline_diff=9.8%) while pelt value stayed close.

### `EN134-3`, follows `EN82-4`: Sun-Cult Archer, tougher

Follows `EN82-4`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN16-4 cut-out; (2) LA4 floor.
- Change: Flip the inner robe and hood to stark chalk-alabaster framed inside a bold pitch-black outer mantle border, and add one wider blackened-iron spiked sunburst halo behind the cowl. Keep the silver-white mask free of red marks and restore reserved #CD2449 strictly on the nocked arrow tip.
- Keep: Exact bow-drawing stance and recurve bow geometry of EN16-4; zero #CD2449 on mask, headdress, or robes.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%`, `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); inside the box of the active shot or orb the tougher cut-out holds at least half as many pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962` as the first form's shot holds in its own box, both cut-outs scaled to the same long side (LR199; the count in a box is the count `research/round6/tools/danger_check.py` prints without the box, less the count it prints with the box given as `--exclude`); and the cut-out passes `research/round6/tools/danger_check.py` with that box given as `--exclude` (LR184: at most 0.10% of body pixels), a reviewer ticking that the box holds the shot and nothing else.
- Source: game-plan/ENEMIES-rosters.md, #### 40. Sun-Cult Archer.
- Cause and evidence: plan gap. MEASURED at 53 px: pair_grey=26.4% (<34.6%), nocked arrow lost EN16-4's 70 px #CD2449 tip, and forehead mask gained an off-rule red dot.

### `EN134-4`, follows `EN82-5`: Cinder Scarab, tougher

Follows `EN82-5`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN16-5 cut-out; (2) LA4 floor.
- Change: Bleach the upper domed carapace into chalk-white calcified ash ringed by a pitch-black scorched lower shell rim and black legs against bright LA4 sand. Add one crown of jagged black-iron dorsal vents venting stark white-hot seams.
- Keep: Exact domed Sapper beetle silhouette and tucked legs of EN16-5; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 41. Cinder Scarab.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=24.2% (<34.6%) because EN16-5 already had a jet-black shell.

## `EN135`, follows `EN83`: Scorched Wastes tougher regulars, part B (met from level 6) (3 tiles, 3 pictures to draw)

### `EN135-1`, follows `EN83-1`: Dune Scorpion, tougher

Follows `EN83-1`. Way: edit, 1 picture to draw.

- Pass in: (1) EN83-1 clean original; (2) EN17-1 cut-out; (3) LA4 floor.
- Change: Bleach the central dorsal carapace plates and upper segmented tail arch into one stark chalk-white calcified bone value block, framed inside the existing pitch-black outer shell rim, pincers, and legs against bright LA4 sand.
- Keep: Exact EN83-1 1.4x stance, raised stinger curve, crushing front pincers, and dark outer silhouette rim (outline_diff 6.8%); zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 42. Dune Scorpion.
- Cause and evidence: plan gap. MEASURED (added by the numerical rule; not among the 34 of the report): research/round6/tools/tougher_check.py on the RGBA cut-out at 53 px gives pair_grey=34.1% (<34.6% by 0.5 point), floor_sep=85.2%, outline_diff=6.8%; code recolour proof passes at pair_grey=78.4%, floor_sep=48.9%.

### `EN135-2`, follows `EN83-2`: Sand Wraith, tougher

Follows `EN83-2`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN17-2 cut-out; (2) LA4 floor.
- Change: Invert the inner burial shroud and hood to stark chalk-white bordered by a heavy pitch-black outer cloak edge and dark soot-ash vortex tail so it stays crisp on bright LA4 sand. Add one spiked black-iron funerary collar.
- Keep: Exact floating posture, swirling funnel tail, and curved khopesh sickle of EN17-2; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 43. Sand Wraith.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=17.8% (<34.6%) because EN17-2's dark-indigo shroud was blackened to near-identical grey.

### `EN135-3`, follows `EN83-5`: Dune Wyrmling, tougher

Follows `EN83-5`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN17-5 cut-out; (2) LA4 floor.
- Change: Bleach the upper scales and belly plates to stark chalk-bone framed by pitch-black flank stripes and blackened foreclaws against bright LA4 sand. Add one twin-horned black-iron brow crest above the jaws.
- Keep: Exact forelegged drake-serpent eruption pose and sand base of EN17-5; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 46. Dune Wyrmling.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=27.0% (<34.6%) from mid-teal to dark-grey scales with pale belly unchanged.

## `EN136`, follows `EN84`: Frostpeak Pass tougher regulars, part A (met from level 6) (2 tiles, 2 pictures to draw)

### `EN136-1`, follows `EN84-1`: Frost Draugr, tougher

Follows `EN84-1`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN18-1 cut-out; (2) LA5 floor.
- Change: Paint the cuirass and nasal-helm stark chalk-white rime-bone framed inside a pitch-black outer wolf-hide cloak and black boots so it cuts cleanly against bright LA5 snow. Add one spiked black-iron shoulder pauldron.
- Keep: Exact raised-broadsword Swarmer stance and silhouette of EN18-1; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 49. Frost Draugr.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=22.5% (<34.6%) because dark hides and blue-grey flesh barely shifted value.

### `EN136-2`, follows `EN84-4`: Rime Javelineer, tougher

Follows `EN84-4`. Way: edit, 1 picture to draw.

- Pass in: (1) EN84-4 clean original; (2) EN18-4 cut-out; (3) LA5 floor.
- Change: Restore the reserved #CD2449 crimson-crystal danger colour on the raised javelin spearhead to match EN18-4.
- Keep: Keep EN84-4's dark charcoal wolfskin coat, bone-white fur trim, blackened iron snow-visor, and pose unchanged; zero #CD2449 on coat or visor.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%`, `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); inside the box of the active shot or orb the tougher cut-out holds at least half as many pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962` as the first form's shot holds in its own box, both cut-outs scaled to the same long side (LR199; the count in a box is the count `research/round6/tools/danger_check.py` prints without the box, less the count it prints with the box given as `--exclude`); and the cut-out passes `research/round6/tools/danger_check.py` with that box given as `--exclude` (LR184: at most 0.10% of body pixels), a reviewer ticking that the box holds the shot and nothing else.
- Source: game-plan/ENEMIES-rosters.md, #### 52. Rime Javelineer.
- Cause and evidence: picture fault. MEASURED on clean cut-outs: EN84-4 already passes grey separation (pair_grey=38.5%, floor_sep=85.5%), failing only because #CD2449 javelin pixels dropped from 46 px on EN18-4 to 0 px.

## `EN137`, follows `EN85`: Frostpeak Pass tougher regulars, part B (met from level 6) (3 tiles, 3 pictures to draw)

### `EN137-1`, follows `EN85-2`: Frost Revenant, tougher

Follows `EN85-2`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN19-2 cut-out; (2) LA5 floor.
- Change: Invert the burial tabard and rib-plate to stark chalk-white framed by a bold pitch-black outer shroud hem against bright LA5 snow. Add one tall spiked black-iron crown and darken the greatsword to soot-black obsidian.
- Keep: Exact greatsword-sweeping Splitter pose and frost-tail silhouette of EN19-2; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 55. Frost Revenant.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=31.5% (<34.6%) because EN19-2 already wore a dark midnight shroud.

### `EN137-2`, follows `EN85-3`: Runecarver, tougher

Follows `EN85-3`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN19-3 cut-out; (2) LA5 floor.
- Change: Bleach the winter coat to stark polar-white hide edged in bold pitch-black fur borders against bright LA5 snow. Add one wide black-iron antler rack on the hood, and paint the rune-pillar pitch-black basalt with stark white runes.
- Keep: Exact mallet-and-pillar War Banner stance of EN19-3; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 56. Runecarver.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=25.0% (<34.6%) because dark brown furs blackened to similar grey value.

### `EN137-3`, follows `EN85-5`: Ice Burrower, tougher

Follows `EN85-5`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN19-5 cut-out; (2) LA5 floor.
- Change: Lock strictly to EN19-5's exact coiled worm arc and bleach the dorsal shell segments to stark chalk-bone bordered by pitch-black iron under-rings against bright LA5 snow. Add one collar of long black-iron jaw spikes round the lamprey maw.
- Keep: Exact coiled body curve, circular maw position, and ice-slab base of EN19-5; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 58. Ice Burrower.
- Cause and evidence: picture fault. MEASURED on Round 5 studio and clean tiles: coiled arc shifted between EN19-5 and EN85-5, inflating pixel mismatch while dark iron segments kept the same dark tone.

## `EN138`, follows `EN86`: Ashen Citadel tougher regulars, part A (met from level 6) (5 tiles, 5 pictures to draw)

### `EN138-1`, follows `EN86-1`: Ash Thrall, tougher

Follows `EN86-1`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN20-1 cut-out; (2) LA6 floor.
- Change: Flip the kettle helm, tattered tunic, and rib-plates to bleached calcified bone-white and pale ash so the body pops clearly off dark LA6 basalt. Add one spiked iron-and-bone back rack, keeping limb joints and notched cleaver soot-black.
- Keep: Exact hunched cleaver-swinging Swarmer pose of EN20-1; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 61. Ash Thrall.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: floor_sep=0.6% (<10.0%, L_tough=20.4 on LA6 L_floor=36.1 with 0.0% bright pixels), sinking into the dark basalt floor.

### `EN138-2`, follows `EN86-2`: Hellhound, tougher

Follows `EN86-2`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN20-2 cut-out; (2) LA6 floor.
- Change: Bleach the flank and shoulder hide into pale pumice-ivory plates over dark soot-charred fissures so it separates from black-basalt EN20-2 and dark LA6 stone. Add one spiked blackened-iron siege collar at the throat with stark white dorsal spines.
- Keep: Exact low flanking sprint pose and jaw silhouette of EN20-2; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 62. Hellhound.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=20.5% (<34.6%) because EN20-2 already had cracked black basalt hide.

### `EN138-3`, follows `EN86-3`: Obsidian Knight, tougher

Follows `EN86-3`. Way: edit, 1 picture to draw.

- Pass in: (1) EN86-3 clean original; (2) EN20-3 cut-out; (3) LA6 floor.
- Change: Bleach the plate-armour value block (barred-visor helm, pauldrons, cuirass, and greaves) from soot-black to stark white-washed kiln-ash ceramic etched with dark soot seam cracks.
- Keep: Exact EN86-3 1.4x shield-braced silhouette (outline_diff 1.0%), white-rimmed cracked black obsidian tower shield, and low square-headed iron warhammer; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 63. Obsidian Knight.
- Cause and evidence: plan gap. MEASURED (added by the numerical rule; not among the 34 of the report): research/round6/tools/tougher_check.py at 53 px gives pair_grey=27.4% (<34.6%), floor_sep=11.7%, outline_diff=1.0%; code recolour proof passes at pair_grey=81.8%, floor_sep=59.4%.

### `EN138-4`, follows `EN86-4`: Cinder Acolyte, tougher

Follows `EN86-4`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN20-4 cut-out; (2) LA6 floor.
- Change: Flip the hooded robes to stark bleached ash-ivory edged with soot-black hem trim so it clears dark LA6 stone, and add one tall spiked iron-and-bone shoulder cowl-arch. Restore reserved #CD2449 strictly on the raised left-hand fire orb.
- Keep: Exact right-hand ring-staff and raised left-palm casting stance of EN20-4; zero #CD2449 on robes, cowl, or grate-mask.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%`, `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); inside the box of the active shot or orb the tougher cut-out holds at least half as many pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962` as the first form's shot holds in its own box, both cut-outs scaled to the same long side (LR199; the count in a box is the count `research/round6/tools/danger_check.py` prints without the box, less the count it prints with the box given as `--exclude`); and the cut-out passes `research/round6/tools/danger_check.py` with that box given as `--exclude` (LR184: at most 0.10% of body pixels), a reviewer ticking that the box holds the shot and nothing else.
- Source: game-plan/ENEMIES-rosters.md, #### 64. Cinder Acolyte.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py at 53 px: floor_sep=7.2% (<10.0%) sinking into dark LA6 stone, and raised left-hand orb dropped from 18 px of #CD2449 on EN20-4 to 0 px.

### `EN138-5`, follows `EN86-5`: Magma Imp, tougher

Follows `EN86-5`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN20-5 cut-out; (2) LA6 floor.
- Change: Bleach the imp hide and back boiler-tank shell into stark white-ash and pale calcified ceramic strapped in soot-black iron bands. Add one pair of tall twin bone-white chimney horns atop the boiler with blinding white-hot belly grates.
- Keep: Exact hunched furnace-belly Sapper stance of EN20-5; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 65. Magma Imp.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=14.0% (<34.6%) and floor_sep=8.0% (<10.0%), weakest dark-land pair outside LA7.

## `EN139`, follows `EN87`: Ashen Citadel tougher regulars, part B (met from level 6) (3 tiles, 3 pictures to draw)

### `EN139-1`, follows `EN87-1`: Iron Juggernaut, tougher

Follows `EN87-1`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN21-1 cut-out; (2) LA6 floor.
- Change: Flip the wedge helm, chest plate, and oversized gauntlets to pale white-washed kiln-ceramic armour riveted with soot-black iron trims. Add one row of tall bone-white dorsal furnace-stacks above the shoulders with a white-hot visor grate.
- Keep: Exact 1.4x bare-fisted charging brute stance and wedge-helm geometry of EN21-1; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 66. Iron Juggernaut.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=23.1% (<34.6%) and floor_sep=6.2% (<10.0%) on dark LA6 basalt.

### `EN139-2`, follows `EN87-3`: Dread Herald, tougher

Follows `EN87-3`. Way: edit, 1 picture to draw.

- Pass in: (1) EN87-3 clean original; (2) EN21-3 cut-out; (3) LA6 floor.
- Change: Bleach the upper cowl, back iron halo-brazier, and broad shoulder mantle into one stark chalk-white bone and white-hot ash value block so it clears dark LA6 basalt while keeping the lower tattered vestments soot-black against EN21-3's pale robes.
- Keep: Exact EN87-3 horned skull mask, curved back halo-brazier, three-pronged staff, and lower soot-black tattered robe silhouette (outline_diff 10.5%); zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 68. Dread Herald.
- Cause and evidence: plan gap. MEASURED (added by the numerical rule; not among the 34 of the report): research/round6/tools/tougher_check.py at 53 px gives pair_grey=46.1%, floor_sep=2.7% (<10.0%), outline_diff=10.5%; code recolour proof passes at pair_grey=71.0%, floor_sep=38.0%.

### `EN139-3`, follows `EN87-5`: Ash Drake, tougher

Follows `EN87-5`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN21-5 cut-out; (2) LA6 floor.
- Change: Lock strictly to EN21-5's exact wing and neck pose, bleaching the body hide to stark chalk-white ash while charring the wing membranes to soot-black (full tonal swap from EN21-5's dark hide and pale bone wings). Add one hooked bone-white tail-mace.
- Keep: Exact banking wing span, neck angle, and tail line of EN21-5 (no silhouette pose shift); zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 70. Ash Drake.
- Cause and evidence: picture fault. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: outline_diff=16.2% (>15.0% pose-drift ceiling, highest of all 70 tiles) while EN21-5 already had pale bone wings.

## `EN140`, follows `EN88`: Gloaming Glade tougher regulars, part A (met from level 6) (4 tiles, 4 pictures to draw)

### `EN140-1`, follows `EN88-1`: Redcap Cutthroat, tougher

Follows `EN88-1`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN30-1 cut-out; (2) LA7 floor.
- Change: Flip the boiled-leather jerkin and wool cap to stark bleached chalk-ivory hide and pale bone-washed wool, add one spiked blackened-iron cap band, keep heavy boots and curved pruning sickle soot-black, and cool the ruddy face, ears, and forearm skin to pale ash-putty with zero crimson.
- Keep: Exact hunched Swarmer lunging stance, iron-shod boots, and curved pruning sickle silhouette of EN30-1; cap and skin pass `research/round6/tools/danger_check.py` (LR184).
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 73. Redcap Cutthroat.
- Cause and evidence: plan gap. MEASURED (added by the numerical rule; not among the 34 of the report): research/round6/tools/tougher_check.py at 53 px gives pair_grey=32.4% (<34.6%), floor_sep=4.8% (<10.0%); the sweeper's own `#CD2449` check (CIEDE2000 under 14, by a script that is not kept in the repo) finds 0 px on the brown wool cap dome (min CIEDE2000=14.28) and 2050 px on ruddy brow/nose/ear/forearm skin below the brim (min CIEDE2000=9.23); code recolour proof passes at pair_grey=97.6%, floor_sep=72.2%.

### `EN140-2`, follows `EN88-3`: Blackthorn Knight, tougher

Follows `EN88-3`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN30-3 cut-out; (2) LA7 floor.
- Change: Flip the bark-plate armour and tall standing-stone slab shield to bleached silver-birch white and stark chalk-white stone etched with dark spiral carvings. Add one crown of tall bone-white stag-thorn spikes and blacken the glaive.
- Keep: Exact 1.4x standing-stone shield stance and low glaive arm of EN30-3; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 75. Blackthorn Knight.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=20.4% (<34.6%) and floor_sep=1.1% (<10.0%) on LA7 moss.

### `EN140-3`, follows `EN88-4`: Will-o'-Wisp, tougher

Follows `EN88-4`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN30-4 cut-out; (2) LA7 floor.
- Change: Bleach the trailing shroud tatters and lantern bars into broad stark chalk-ivory and pale silver-wash housing a blazing white skull core. Add one spiked bone-white halo crest atop the lantern roof over dark soot inner shadows.
- Keep: Exact floating wrought-iron cage-lantern silhouette and trailing cloth geometry of EN30-4; zero #CD2449 on body.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 76. Will-o'-Wisp.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=7.2% (<34.6%, lowest of all 70 tougher regulars) and floor_sep=7.4% (<10.0%).

### `EN140-4`, follows `EN88-5`: Cap-Blight Toadstool, tougher tier

Follows `EN88-5`. Way: edit, 1 picture to draw. Drawn after `EN96-1` has passed.

- Pass in: (1) New picked EN30-5 clean cut-out, after plain-form review (the Round 6 tile `EN96-1`); (2) EN88-5 clean cut-out, tougher paint only; (3) LA7 amber-mushroom floor crop.
- Change: After the plain form is picked, carry over its new widened dark basket and four hooked/splayed feet. Apply the established tougher colours to the new plain anatomy, not the old root outline.
- Keep: Plain form's stance, number and positions of caps and moving feet. Keep EN88-5's charred basket, plum-black stems and bleached-ivory caps with underneath white-gold; no extra foot halo.
- Test: At 0.70 L on the upright-phone amber LA7 patch, run the same >=23 px median dark support test as EN30-5. Tick the same four-foot outline over the picked plain mask, three ivory rather than ochre bells, and a separate underneath glow; check the tier against the shared tougher tier rule.
- Source: game-plan/ENEMIES-rosters.md, #### 77. Cap-Blight Toadstool, Look and Tougher tier from level 6.
- Cause and evidence: plan change. MEASURED: EN88-5 follows the EN30-5 body being sent back; its lower dark support measures 18.5 px like the old 17 px plain basket, so the recolour does not fix the footprint.

## `EN141`, follows `EN89`: Gloaming Glade tougher regulars, part B (met from level 6) (5 tiles, 5 pictures to draw)

### `EN141-1`, follows `EN89-1`: Glamour Changeling, tougher

Follows `EN89-1`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN31-1 cut-out; (2) LA7 floor.
- Change: Flip the full courtier gown and sleeves from dark plum-charcoal to stark porcelain-white edged with soot-black hem lace. Add one crescent crown of pale bone mirror-shards atop the head and blacken the hand-mirror frame.
- Keep: Exact slender courtier pose and raised oval hand-mirror of EN31-1; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 78. Glamour Changeling.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: floor_sep=6.7% (<10.0%) because jet-black robes sank into LA7's dark moss floor.

### `EN141-2`, follows `EN89-2`: Ring-Weaver, tougher

Follows `EN89-2`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN31-2 cut-out; (2) LA7 floor.
- Change: Invert the sleeveless hovering shroud and three orbiting body-hoops to stark chalk-white and bleached bone-white. Add one tall bone-white crescent collar behind the bare head, with soot-black inner hem lining and silver hand threads.
- Keep: Exact bare-headed hovering pose, three angled body-hoops, and bare outstretched hands of EN31-2 (no hood, no antlers, no staff, no ground ring); zero #CD2449.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 79. Ring-Weaver.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=22.6% (<34.6%, studio 17.4%) because EN31-2 already wore a dark charcoal-plum shroud.

### `EN141-3`, follows `EN89-3`: Gloom Piper, tougher

Follows `EN89-3`. Way: edit, 1 picture to draw. Drawn after `EN97-1` has passed.

- Pass in: (1) new picked EN31-3 cut-out (the Round 6 tile `EN97-1`); (2) LA7 floor.
- Change: Draw after the plain EN31-3 pick: invert the heavy cloak from dark charcoal-slate to stark chalk-ivory velvet bordered with soot-black iron embroidery, and render the updated neutral back crest and panpipes in blackened iron and bleached bone.
- Keep: Retain every updated neutral crest and panpipe cue and exact stooped musician pose of the new picked EN31-3 cut-out; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 80. Gloom Piper.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on Round 5 clean cut-outs at 53 px: pair_grey=34.0% (<34.6%) and floor_sep=3.7% (<10.0%); follows plain body EN31-3 drawn again in the Gloaming Glade group.

### `EN141-4`, follows `EN89-4`: Gorget Moth, tougher

Follows `EN89-4`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN31-4 cut-out; (2) LA7 floor.
- Change: Flip the broad velvet wing surfaces from charcoal-black to stark chalk-white marked with soot-black death's-head patterns and dark wing-margin borders. Add one pair of long bone-white tail-streamers on the hindwings.
- Keep: Exact hovering wing span, thorax skull motif, feathery antennae, and hooked forelegs of EN31-4; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 81. Gorget Moth.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py at 53 px: borderline pair_grey=36.3% and floor_sep=10.8% came only from small eye-spot swaps while broad charcoal wings stayed nearly identical.

### `EN141-5`, follows `EN89-5`: Gilded Hob, tougher

Follows `EN89-5`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN31-5 cut-out; (2) LA7 floor.
- Change: Invert the court waistcoat and overflowing tithe coffer to stark bleached-ivory cloth and gleaming silver-white plate. Add one tall spiked iron tax-banner rising from the coffer, with soot-black lapel and shoe trim.
- Keep: Exact hunched sprinting Plunderer pose, curling iron-toed shoes, and coin-spilling coffer of EN31-5; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 82. Gilded Hob.
- Cause and evidence: plan gap. MEASURED via research/round6/tools/tougher_check.py on clean cut-outs at 53 px: pair_grey=24.0% (<34.6%) and floor_sep=9.6% (<10.0%) on dark LA7 moss.

## `EN142`, follows `EN90`: Highdawn Terrace tougher regulars, part A (met from level 6) (1 tile, 1 picture to draw)

### `EN142-1`, follows `EN90-4`: Choir Cantor, tougher

Follows `EN90-4`. Way: edit, 1 picture to draw. Drawn after `EN101-1` has passed.

- Pass in: (1) EN90-4 clean original; (2) new EN36-4 cut-out (LR104: the Round 6 take, tile `EN101-1`, once it has passed).
- Change: Only the halo, made to the new EN36-4's size, thickness and height above the helm; keep its pale ivory colour.
- Keep: Everything else as the EN90-4 clean original: black vestments with bone-white hem trim, pose, facing, outline.
- Test: By code: halo outer width at least 1.1 times the robe's widest row; outline IoU against the new EN36-4 at the same height 0.90 or more (same body); against EN36-1 at most 0.60 at upright-phone game size. 0 danger-colour pixels.
- Source: game-plan/ENEMIES-rosters.md, #### 88. Choir Cantor, Look and Tougher tier.
- Cause and evidence: plan change. STATED: LR104: a body that follows a plain body drawn again gets its own entry.

## `EN143`, follows `EN91`: Highdawn Terrace tougher regulars, part B (met from level 6) (1 tile, 1 picture to draw)

### `EN143-1`, follows `EN91-5`: Winged Sentinel, tougher

Follows `EN91-5`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN37-5 cut-out; (2) LA8 floor.
- Change: Flip the inner wing feathers and cuirass to stark chalk-alabaster framed inside a bold pitch-black outer wing-blade rim and dark obsidian greaves so it cuts sharply against pale LA8 marble. Add one spiked black-iron crest above the blindfold halo.
- Keep: Exact banking flight pose, blindfold halo, and downward-angled executioner spear of EN37-5; zero #CD2449 anywhere.
- Test: Run `python3 research/round6/tools/tougher_check.py <first_cutout> <tougher_cutout> <floor_image>`: at 53 px upright-phone size in CIE L grey, `pair_grey_pct >= 34.6%` (or `--added-part` with `outline_diff_pct >= 12.0%` and `union_grey_or_outline_pct >= 38.5%`), `floor_sep_pct >= 10.0%`; without `--added-part`, `outline_diff_pct` over `15.0%` prints `pose_drift_warn` and a reviewer ticks that the pose is the first form's (a warning, not a gate, LR198); and the cut-out passes `research/round6/tools/danger_check.py` (LR184: at most 0.10% of body pixels within CIELAB dE76 under 20 of `#CD2449` or `#E63962`).
- Source: game-plan/ENEMIES-rosters.md, #### 94. Winged Sentinel.
- Cause and evidence: plan gap. MEASURED at 53 px: pair_grey=34.5% (<34.6%) on Round 5 studio tile and borderline 35.8% on clean cut-out because EN37-5 already had blackened iron wings.

## `EN144`, follows `EN92`: Named elites in veteran trim (from level 6), part A (4 tiles, 4 pictures to draw)

### `EN144-1`, follows `EN92-2`: Houndmaster, veteran trim

Follows `EN92-2`. Way: edit, 1 picture to draw.

- Pass in: (1) EN92-2 clean cut-out; (2) EN3-2 clean cut-out (plain form, for outline).
- Change: Add one part: a second iron chain coiled over the off shoulder, its hooked end hanging free below the elbow and at least 0.25 L outside the plain outline (Cross-Snap is a second chain lane). Nothing else is repainted.
- Keep: The body, pose, paint and veteran colours of the passed-in tile; the 1.35 L size; no danger colour anywhere except where the plain card has it.
- Test: research/round6/tools/veteran_check.py EN3-2 cut-out vs the new EN92-2 cut-out at 130 px long side: part >= 0.035 and added >= lost (MEASURED by script); research/round6/tools/danger_check.py (game-plan/GAME-PLAN-settings.md section 3) on the new cut-out: at most 0.10% of body pixels within CIELAB dE76 20 of #CD2449 or #E63962; reviewer ticks that the named part is present.
- Source: game-plan/ENEMIES-elites.md, ### Houndmaster, Veteran trim from Level 6; #### Chain-Collar Lash, Houndmaster, Changes.
- Cause and evidence: plan gap. MEASURED by research/round6/tools/veteran_check.py: largest added piece 0.004 of plain area as drawn (line 0.035; EN92-5 measures 0.040); the card named colours, not a part.

### `EN144-2`, follows `EN92-3`: Alpha Dire Wolf, veteran trim

Follows `EN92-3`. Way: edit, 1 picture to draw.

- Pass in: (1) EN92-3 clean cut-out; (2) EN22-1 clean cut-out (plain form, for outline).
- Change: Add one part: a ridge of four iron thorn spikes along the spine, rising at least 0.15 L above the plain back line (Fourth Snapping Lunge: one more strike). Nothing else is repainted.
- Keep: The body, pose, paint and veteran colours of the passed-in tile; the 1.35 L size; no danger colour anywhere except where the plain card has it.
- Test: research/round6/tools/veteran_check.py EN22-1 cut-out vs the new EN92-3 cut-out at 130 px long side: part >= 0.035 and added >= lost (MEASURED by script); research/round6/tools/danger_check.py (game-plan/GAME-PLAN-settings.md section 3) on the new cut-out: at most 0.10% of body pixels within CIELAB dE76 20 of #CD2449 or #E63962; reviewer ticks that the named part is present.
- Source: game-plan/ENEMIES-elites.md, ### Alpha Dire Wolf, Veteran trim from Level 6; #### Triple Briar Lunge, Alpha Dire Wolf, Changes.
- Cause and evidence: plan gap. MEASURED by research/round6/tools/veteran_check.py: largest added piece 0.000 of plain area as drawn (line 0.035; EN92-5 measures 0.040); the card named colours, not a part.

### `EN144-3`, follows `EN92-4`: Elder Briar Witch, veteran trim

Follows `EN92-4`. Way: edit, 1 picture to draw.

- Pass in: (1) EN92-4 clean cut-out; (2) EN22-2 clean cut-out (plain form, for outline).
- Change: Add one part: each wand tip forked in two, each fork at least 0.15 L long (PROPOSAL) and standing clear of the plain outline; the wands keep their plain length (Double-X Volley: wider twin origins). Nothing else is repainted.
- Keep: The body, pose, paint and veteran colours of the passed-in tile; the 1.35 L size; no danger colour anywhere except where the plain card has it.
- Test: research/round6/tools/veteran_check.py EN22-2 cut-out vs the new EN92-4 cut-out at 130 px long side: part >= 0.035 and added >= lost (MEASURED by script); research/round6/tools/danger_check.py (game-plan/GAME-PLAN-settings.md section 3) on the new cut-out: at most 0.10% of body pixels within CIELAB dE76 20 of #CD2449 or #E63962; reviewer ticks that the named part is present.
- Source: game-plan/ENEMIES-elites.md, ### Elder Briar Witch, Veteran trim from Level 6; #### Crossed Hex-Wands, Elder Briar Witch, Changes.
- Cause and evidence: plan gap. MEASURED by research/round6/tools/veteran_check.py: largest added piece 0.001 of plain area as drawn (line 0.035; EN92-5 measures 0.040); the card named colours, not a part.

### `EN144-4`, follows `EN92-6`: Coven Mire-Witch, veteran trim

Follows `EN92-6`. Way: edit, 1 picture to draw.

- Pass in: (1) EN92-6 clean cut-out; (2) EN23-2 clean cut-out (plain form, for outline).
- Change: Add one part: a crossbar near the staff head carrying two more bells, three bells in all, the outer two hanging out to the sides, the crossbar at least 0.30 L across (PROPOSAL) (Three-Ring Snare: a third ring). Nothing else is repainted.
- Keep: The body, pose, paint and veteran colours of the passed-in tile; the 1.35 L size; no danger colour anywhere except where the plain card has it.
- Test: research/round6/tools/veteran_check.py EN23-2 cut-out vs the new EN92-6 cut-out at 130 px long side: part >= 0.035 and added >= lost (MEASURED by script); research/round6/tools/danger_check.py (game-plan/GAME-PLAN-settings.md section 3) on the new cut-out: at most 0.10% of body pixels within CIELAB dE76 20 of #CD2449 or #E63962; reviewer ticks that the named part is present.
- Source: game-plan/ENEMIES-elites.md, ### Coven Mire-Witch, Veteran trim from Level 6; #### Mire Grasp, Coven Mire-Witch, Changes.
- Cause and evidence: plan gap. MEASURED by research/round6/tools/veteran_check.py: largest added piece 0.001 of plain area as drawn (line 0.035; EN92-5 measures 0.040); the card named colours, not a part.

## `EN145`, follows `EN93`: Named elites in veteran trim (from level 6), part B (6 tiles, 6 pictures to draw)

### `EN145-1`, follows `EN93-1`: Obsidian Scarab-Guard, veteran trim

Follows `EN93-1`. Way: edit, 1 picture to draw.

- Pass in: (1) EN93-1 clean cut-out; (2) EN24-1 clean cut-out (plain form, for outline).
- Change: Add one part: a second, rear-facing horn spike at the back end of the shell, about 0.25 L long (Turnback Lance: it charges back). Nothing else is repainted.
- Keep: The body, pose, paint and veteran colours of the passed-in tile; the 1.35 L size; no danger colour anywhere except where the plain card has it.
- Test: research/round6/tools/veteran_check.py EN24-1 cut-out vs the new EN93-1 cut-out at 130 px long side: part >= 0.035 and added >= lost (MEASURED by script); research/round6/tools/danger_check.py (game-plan/GAME-PLAN-settings.md section 3) on the new cut-out: at most 0.10% of body pixels within CIELAB dE76 20 of #CD2449 or #E63962; reviewer ticks that the named part is present.
- Source: game-plan/ENEMIES-elites.md, ### Obsidian Scarab-Guard, Veteran trim from Level 6; #### Obsidian Lance-Charge, Obsidian Scarab-Guard, Changes.
- Cause and evidence: plan gap. MEASURED by research/round6/tools/veteran_check.py: largest added piece 0.000 of plain area as drawn (line 0.035; EN92-5 measures 0.040); the card named colours, not a part.

### `EN145-2`, follows `EN93-2`: Sun-Priestess, veteran trim

Follows `EN93-2`. Way: edit, 1 picture to draw.

- Pass in: (1) EN93-2 clean cut-out; (2) EN24-2 clean cut-out (plain form, for outline).
- Change: Add one part: the standard head becomes a four-armed cross-star, each arm at least 0.20 L, wider than the plain sunburst (Four-Way Solar Cross); the palm orb of EN24-2 comes back in the danger colour as on the plain card. Nothing else is repainted.
- Keep: The body, pose, paint and veteran colours of the passed-in tile; the 1.35 L size; no danger colour anywhere except where the plain card has it.
- Test: research/round6/tools/veteran_check.py EN24-2 cut-out vs the new EN93-2 cut-out at 130 px long side: part >= 0.035 and added >= lost (MEASURED by script); research/round6/tools/danger_check.py (game-plan/GAME-PLAN-settings.md section 3) on the new cut-out: at most 0.10% of body pixels within CIELAB dE76 20 of #CD2449 or #E63962, with the palm orb's box passed as --exclude (the card names it as a danger source; a reviewer ticks that the orb is there, as on EN24-2); reviewer ticks that the named part is present.
- Source: game-plan/ENEMIES-elites.md, ### Sun-Priestess, Veteran trim from Level 6; #### Sunburst Split-Orb, Sun-Priestess, Changes.
- Cause and evidence: plan gap. MEASURED by research/round6/tools/veteran_check.py: largest added piece 0.002 of plain area as drawn (line 0.035; EN92-5 measures 0.040); the card named colours, not a part. Danger measure: EN24-2 0.617% all in the palm orb (0.000% with the orb box excluded); EN93-2 0.000%, the orb is gone.

### `EN145-3`, follows `EN93-3`: Frost Giant Jarl, veteran trim

Follows `EN93-3`. Way: edit, 1 picture to draw.

- Pass in: (1) EN93-3 clean cut-out; (2) EN25-1 clean cut-out (plain form, for outline).
- Change: Add one part: five upright ice shards standing from the shoulders and back, the tallest at least 0.25 L above the head (five splinters instead of three). Nothing else is repainted.
- Keep: The body, pose, paint and veteran colours of the passed-in tile; the 1.35 L size; no danger colour anywhere except where the plain card has it.
- Test: research/round6/tools/veteran_check.py EN25-1 cut-out vs the new EN93-3 cut-out at 130 px long side: part >= 0.035 and added >= lost (MEASURED by script); research/round6/tools/danger_check.py (game-plan/GAME-PLAN-settings.md section 3) on the new cut-out: at most 0.10% of body pixels within CIELAB dE76 20 of #CD2449 or #E63962; reviewer ticks that the named part is present.
- Source: game-plan/ENEMIES-elites.md, ### Frost Giant Jarl, Veteran trim from Level 6; #### Glacial Cleave, Frost Giant Jarl, Changes.
- Cause and evidence: plan gap. MEASURED by research/round6/tools/veteran_check.py: largest added piece 0.001 of plain area as drawn (line 0.035; EN92-5 measures 0.040); the card named colours, not a part. Danger measure: EN93-3 0.002% (EN25-1 0.000%): the crimson loincloth sits outside the window, so no change is asked of it.

### `EN145-4`, follows `EN93-4`: Blizzard Caller, veteran trim

Follows `EN93-4`. Way: edit, 1 picture to draw.

- Pass in: (1) EN93-4 clean cut-out; (2) EN25-2 clean cut-out (plain form, for outline).
- Change: Add one part: the staff head becomes two stacked crystal crescents, about 0.30 L across, the upper one turned against the lower (Staggered Twin-Wave: two waves). Nothing else is repainted.
- Keep: The body, pose, paint and veteran colours of the passed-in tile; the 1.35 L size; no danger colour anywhere except where the plain card has it.
- Test: research/round6/tools/veteran_check.py EN25-2 cut-out vs the new EN93-4 cut-out at 130 px long side: part >= 0.035 and added >= lost (MEASURED by script); research/round6/tools/danger_check.py (game-plan/GAME-PLAN-settings.md section 3) on the new cut-out: at most 0.10% of body pixels within CIELAB dE76 20 of #CD2449 or #E63962; reviewer ticks that the named part is present.
- Source: game-plan/ENEMIES-elites.md, ### Blizzard Caller, Veteran trim from Level 6; #### Crystal Hail Fan, Blizzard Caller, Changes.
- Cause and evidence: plan gap. MEASURED by research/round6/tools/veteran_check.py: largest added piece 0.007 of plain area as drawn (line 0.035; EN92-5 measures 0.040); the card named colours, not a part.

### `EN145-5`, follows `EN93-5`: Dread Champion, veteran trim

Follows `EN93-5`. Way: edit, 1 picture to draw.

- Pass in: (1) EN93-5 clean cut-out; (2) EN26-1 clean cut-out (plain form, for outline).
- Change: Add one part: two cracked smoking horn-chimneys on the back plate, rising at least 0.25 L above the helm, an ember-orange glow in the cracks, which must pass `research/round6/tools/danger_check.py` with no excluded box (Ashen Finality: he bursts on death). Nothing else is repainted.
- Keep: The body, pose, paint and veteran colours of the passed-in tile; the 1.35 L size; no danger colour anywhere except where the plain card has it.
- Test: research/round6/tools/veteran_check.py EN26-1 cut-out vs the new EN93-5 cut-out at 130 px long side: part >= 0.035 and added >= lost (MEASURED by script); research/round6/tools/danger_check.py (game-plan/GAME-PLAN-settings.md section 3) on the new cut-out: at most 0.10% of body pixels within CIELAB dE76 20 of #CD2449 or #E63962; reviewer ticks that the named part is present.
- Source: game-plan/ENEMIES-elites.md, ### Dread Champion, Veteran trim from Level 6; #### X-Cleave Finish, Dread Champion, Changes.
- Cause and evidence: plan gap. MEASURED by research/round6/tools/veteran_check.py: largest added piece 0.055 of plain area as drawn (line 0.035; EN92-5 measures 0.040); the card named colours, not a part.

### `EN145-6`, follows `EN93-6`: Brimstone Warlock, veteran trim

Follows `EN93-6`. Way: edit, 1 picture to draw.

- Pass in: (1) EN93-6 clean cut-out; (2) EN26-2 clean cut-out (plain form, for outline).
- Change: Add one part: a radial-spoke iron halo behind the head, about 0.30 L across, its spokes echoing the radial-spoke Cinder Burst ring. Nothing else is repainted.
- Keep: The body, pose, paint and veteran colours of the passed-in tile; the 1.35 L size; no danger colour anywhere except where the plain card has it.
- Test: research/round6/tools/veteran_check.py EN26-2 cut-out vs the new EN93-6 cut-out at 130 px long side: part >= 0.035 and added >= lost (MEASURED by script); research/round6/tools/danger_check.py (game-plan/GAME-PLAN-settings.md section 3) on the new cut-out: at most 0.10% of body pixels within CIELAB dE76 20 of #CD2449 or #E63962; reviewer ticks that the named part is present.
- Source: game-plan/ENEMIES-elites.md, ### Brimstone Warlock, Veteran trim from Level 6; #### Tri-Orb Barrage, Brimstone Warlock, Changes.
- Cause and evidence: plan gap. MEASURED by research/round6/tools/veteran_check.py: largest added piece 0.033 of plain area as drawn (line 0.035; EN92-5 measures 0.040); the card named colours, not a part.

## `EN146`, follows `EN94`: Named elites in veteran trim (from level 6), part C (4 tiles, 4 pictures to draw)

### `EN146-1`, follows `EN94-1`: Huntsman of the Glade, veteran trim

Follows `EN94-1`. Way: edit, 1 picture to draw.

- Pass in: (1) EN94-1 clean cut-out; (2) EN32-1 clean cut-out (plain form, for outline).
- Change: Add one part: loops of iron chain coiled at both hips, hanging at least 0.20 L outside the plain outline (Inward Chain Snap: he reels the chains in). Nothing else is repainted.
- Keep: The body, pose, paint and veteran colours of the passed-in tile; the 1.35 L size; no danger colour anywhere except where the plain card has it.
- Test: research/round6/tools/veteran_check.py EN32-1 cut-out vs the new EN94-1 cut-out at 130 px long side: part >= 0.035 and added >= lost (MEASURED by script); research/round6/tools/danger_check.py (game-plan/GAME-PLAN-settings.md section 3) on the new cut-out: at most 0.10% of body pixels within CIELAB dE76 20 of #CD2449 or #E63962; reviewer ticks that the named part is present.
- Source: game-plan/ENEMIES-elites.md, ### Huntsman of the Glade, Veteran trim from Level 6; #### Chain-Snare Orbit, Huntsman of the Glade, Changes.
- Cause and evidence: plan gap. MEASURED by research/round6/tools/veteran_check.py: largest added piece 0.000 of plain area as drawn (line 0.035; EN92-5 measures 0.040); the card named colours, not a part.

### `EN146-2`, follows `EN94-2`: Armillary Countess, veteran trim

Follows `EN94-2`. Way: edit, 1 picture to draw.

- Pass in: (1) EN94-2 clean cut-out; (2) EN32-2 clean cut-out (plain form, for outline).
- Change: Add one part: an outer hoop around the armillary, 1.5 times the plain hoop across, standing clear of her outline (Closing Rim Echo: a second, outer ring). Nothing else is repainted.
- Keep: The body, pose, paint and veteran colours of the passed-in tile; the 1.35 L size; no danger colour anywhere except where the plain card has it.
- Test: research/round6/tools/veteran_check.py EN32-2 cut-out vs the new EN94-2 cut-out at 130 px long side: part >= 0.035 and added >= lost (MEASURED by script); research/round6/tools/danger_check.py (game-plan/GAME-PLAN-settings.md section 3) on the new cut-out: at most 0.10% of body pixels within CIELAB dE76 20 of #CD2449 or #E63962; reviewer ticks that the named part is present.
- Source: game-plan/ENEMIES-elites.md, ### Armillary Countess, Veteran trim from Level 6; #### Fairy Ring Snare, Armillary Countess, Changes.
- Cause and evidence: plan gap. MEASURED by research/round6/tools/veteran_check.py: largest added piece 0.000 of plain area as drawn (line 0.035; EN92-5 measures 0.040); the card named colours, not a part.

### `EN146-3`, follows `EN94-3`: Judicator of the Gate, veteran trim

Follows `EN94-3`. Way: edit, 1 picture to draw.

- Pass in: (1) EN94-3 clean cut-out; (2) EN38-1 clean cut-out (plain form, for outline).
- Change: Add one part: a second crossbar on the halberd head turned 45 degrees, making an eight-point head at least 0.25 L across (Star-Turn: a 45-degree follow-up); the LR70 gold rim round the body is drawn by code as LR202 gives it. Nothing else is repainted.
- Keep: The body, pose, paint and veteran colours of the passed-in tile; the 1.35 L size; no danger colour anywhere except where the plain card has it.
- Test: research/round6/tools/veteran_check.py EN38-1 cut-out vs the new EN94-3 cut-out at 130 px long side: part >= 0.035 and added >= lost (MEASURED by script); research/round6/tools/danger_check.py (game-plan/GAME-PLAN-settings.md section 3) on the new cut-out: at most 0.10% of body pixels within CIELAB dE76 20 of #CD2449 or #E63962; reviewer ticks that the named part is present.
- Source: game-plan/ENEMIES-elites.md, ### Judicator of the Gate, Veteran trim from Level 6; #### Judgment Halberd-Cross, Judicator of the Gate, Changes.
- Cause and evidence: plan gap. MEASURED by research/round6/tools/veteran_check.py: largest added piece 0.000 of plain area as drawn (line 0.035; EN92-5 measures 0.040); the card named colours, not a part. Danger measure: EN38-1 and EN94-3 both 0.000%; the lost ring is gold.

### `EN146-4`, follows `EN94-4`: Chime Caller, veteran trim

Follows `EN94-4`. Way: edit, 1 picture to draw.

- Pass in: (1) EN94-4 clean cut-out; (2) EN38-2 clean cut-out (plain form, for outline).
- Change: Add one part: a second chime bell hung below the first on the chime-staff, at least 0.20 L across (PROPOSAL), hanging clear of the plain outline; the triple halo stays as on the plain form (Harmonic Echo-Ring: the staff tolls twice). Nothing else is repainted.
- Keep: The body, pose, paint and veteran colours of the passed-in tile; the 1.35 L size; no danger colour anywhere except where the plain card has it.
- Test: research/round6/tools/veteran_check.py EN38-2 cut-out vs the new EN94-4 cut-out at 130 px long side: part >= 0.035 and added >= lost (MEASURED by script); research/round6/tools/danger_check.py (game-plan/GAME-PLAN-settings.md section 3) on the new cut-out: at most 0.10% of body pixels within CIELAB dE76 20 of #CD2449 or #E63962; reviewer ticks that the named part is present.
- Source: game-plan/ENEMIES-elites.md, ### Chime Caller, Veteran trim from Level 6; #### Resonant Chime-Staff, Chime Caller, Changes.
- Cause and evidence: plan gap. MEASURED by research/round6/tools/veteran_check.py: largest added piece 0.000 of plain area as drawn (line 0.035; EN92-5 measures 0.040); the card named colours, not a part.

## `MO16`, follows `MO15`: The ninth mount (1 tile, 1 picture to draw)

### `MO16-1`, follows `MO15-1`: White Hart

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `MO15-1`: White Hart. Way: edit, 1 picture to draw.

- Pass in: MO15-1 clean ridden cut-out.
- Change: Lift or spread only the low inner antler tines so there is open space above and forward of the forehead below the lance. If needed, move a tack edge or expose a small natural rim of nape hair to leave room at the shoulder and nape. Do not draw Frost, Holy or any mutation.
- Keep: Keep the white coat, thin branches and both outer antler forks, body and tack design, pose and angle, and the KN1 knight, cape and lance exactly as in MO15-1.
- Test: Provide the clean transparent cut-out. Run research/round6/tools/mount_proof.py check-shape: at both 91 and 76 px full rig height, centred 50%-alpha mask 1−IoU ≥0.400 and mean two-way contour distance/rig height ≥0.035 against each of the eight mounts Brandon picked on Nov 28, 2026 (`PLAN.md`); IoU to MO15-1 ≥0.88. On a separate 91 px mask, confirm both outer forks and ruler-check each section 7 zone against horizontal rump-to-muzzle span B: Fire two 0.12B distal limbs and 0.35B rear ground; Storm 0.16B × 0.05B ridge and 0.06B tail; Steel 0.15B × 0.09B each breast and high rump; Blight 0.20B × 0.12B exposed lower flank; Frost 0.12B muzzle, 0.14B × 0.10B clear brow, 0.25B forward breath; Holy 0.12B × 0.10B shoulder root and 0.18B × 0.10B clear air apart from Frost. No extra generator retry if it fails.
- Source: game-plan/GAME-PLAN-systems.md section 7, Six places on every mount.
- Cause and evidence: plan gap. MEASURED: on Round 5 MO15-1 (1230×901), the low inner tines overlap the lance around x=880 to 950, y=225 to 285, crowding the forehead; original 1−IoU nearest-mount distance 0.417 at 91 px and 0.411 at 76 px.

Change 2 of 2. Follows `MO15-1`: White Hart game-size proof. Way: by code, no picture to draw.

- Pass in: (1) MO15-1 clean ridden cut-out as baseline; (2) White Hart second-take clean ridden cut-out from the preceding entry; (3) MO5-3 ivory War Bear clean ridden cut-out; (4) MO12-3 pale grey Gryphon clean ridden cut-out; (5) LA4 floor; (6) LA5 floor; (7) LA8 floor.
- Change: Make a game-size proof plate by code comparing the bare and outlined rider over the three pale floors, in colour and grey, with a separate clearance mask for the six places. Replace the baseline Hart in the floor test with the second take once it is available.
- Keep: Original floor colour and scale, clean cut-outs, rig proportions, no added mutation or glow.
- Test: At 96.4 px/L and 91 px full rig height, take the worst of nine prescribed patch positions per floor; 10th-percentile actual ink contrast ≤2 px from original contour must be ≥3.0:1 to visible adjacent floor. Preserve protected gaps, cap outside ink at 1 px, and check both antler forks; report the six separate clearance measurements. Run the wider nine-mount/eight-floor matrix with the White Hart take that passed before implementation sign-off.
- Source: game-plan/BALANCE-feel.md, Mounted rider edge and contact shadow; game-plan/GAME-PLAN-systems.md section 7, Six places on every mount.
- Cause and evidence: plan change. STATED: the Round 5 decisions call for same-rule rider readability on every floor, regardless of mount; this is the zero-call companion proof, not a second generator entry.

## `LB9`, follows `LB1`: Castellan Vane from behind (1 tile, 1 picture to draw)

### `LB9-1`, follows `LB1-3`: Vane from behind, Phase III

Follows `LB1-3`. Way: edit, 1 picture to draw.

- Pass in: (1) LB1-3 clean original; (2) EN6-3 cut-out (EN6 take 2, third pose).
- Change: Show the butt end of the halberd haft past his rear fist at the belt, on the screen-left side of that fist, the way EN6-3 shows it past the rear fist. End the butt in a snapped, splintered break.
- Keep: Everything else: pose, grey cropped hair, mail, tower cloth on the screen-left shoulder, belt, halberd head and its place at screen right, paint and line.
- Test: Reviewer ticks: (1) haft wood shows on the screen-left side of the rear fist, at least 4% of the figure's height long, measured in px on the cut-out; (2) the end is broken, not cut square. By code: outline overlap with the LB1-3 clean original at least 0.90 (`research/round6/tools/outline_overlap.py`, 96x96 masks), so nothing else moved.
- Source: game-plan/ENEMIES-lords.md, ## What is to be drawn, Vane, EN6 passing take 2 row; Castellan Vane card, Look and phases.
- Cause and evidence: picture fault. MEASURED by looking at the LB1-3 clean original at 1100 px wide: the haft enters the rear gauntlet at about x 590, y 445 and no wood shows to its left, so the phase III 'haft break' (STATED, game-plan/ENEMIES-lords.md phase table; fight order 'snaps the haft butt') cannot be seen.

## `LB10`, follows `LB2`: The Horned Warden from behind (2 tiles, 2 pictures to draw)

### `LB10-1`, follows `LB2-2`: The Horned Warden from behind, Phase II

Follows `LB2-2`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN59-1 cut-out; (2) LB2-2 clean original.
- Change: Turn EN59-1's low hunter's stance to the back three-quarter view: the same wide-set bent legs and lowered body, and the poleaxe blade carried low near the feet as in EN59-1, not raised above the shoulder. Root mantle, antlers and plate as LB2-2 paints them from behind.
- Keep: LB2-2's back parts: root trail, leaf mantle, antlers seen from behind, bark plate, no skull face; the two-handed grip.
- Test: By code: the height screen is run: a reviewer marks the centre line from the top of the head to the lowest planted sole on the new rear and on its front, and `research/round6/tools/height_pair.py` prints the rear's height against the front's at equal body length, which is written on the tile. It is a screen, not a gate: with no shared authored scale the 5% gate of `game-plan/ENEMIES-lords.md`, `### Back-view size check and crosswalk` (LR185) is recorded UNKNOWN, as that heading says, and neither the figure nor UNKNOWN is a fault or gives a retake. Reviewer marks the blade's box; code checks its centre lies in the lowest third of the figure's height. Parts checklist ticked: antlers, root trail, mantle, poleaxe blade and haft, no face.
- Source: game-plan/ENEMIES-lords.md, ## What is to be drawn, Warden, EN22 row; The Horned Warden card, Look and phases.
- Cause and evidence: picture fault. MEASURED: height/width 1.02 for LB2-2 against 0.69 for EN59-1 (the figure mask of `research/round6/tools/outline_overlap.py`), and by looking: the blade sits above the left shoulder in LB2-2 but beside the right foot in EN59-1, so the 'rooted low mantle' stance (STATED, phase table) does not show.

### `LB10-2`, follows `LB2-3`: The Horned Warden from behind, Phase III

Follows `LB2-3`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN59-2 cut-out; (2) LB2-3 clean original.
- Change: Turn EN59-2's pose to the back three-quarter view: head and antler base sunk below the top of the shoulders (the buried crown), the shorn shoulder bare, and the poleaxe blade low near the floor as in EN59-2. Shorn mantle and plate as LB2-3 paints them from behind.
- Keep: LB2-3's back parts: shorn mantle, bark plate, antlers seen from behind, no skull face; the two-handed grip.
- Test: By code: the height screen is run: a reviewer marks the centre line from the top of the head to the lowest planted sole on the new rear and on its front, and `research/round6/tools/height_pair.py` prints the rear's height against the front's at equal body length, which is written on the tile. It is a screen, not a gate: with no shared authored scale the 5% gate of `game-plan/ENEMIES-lords.md`, `### Back-view size check and crosswalk` (LR185) is recorded UNKNOWN, as that heading says, and neither the figure nor UNKNOWN is a fault or gives a retake. Reviewer marks the antler base and the higher shoulder; code checks the antler base is lower on screen than the shoulder top. Reviewer marks the blade's box; its centre lies in the lowest third of the figure's height. Shorn shoulder ticked as visible.
- Source: game-plan/ENEMIES-lords.md, ## What is to be drawn, Warden, EN22 row; The Horned Warden card, Look and phases.
- Cause and evidence: picture fault. MEASURED: height/width 0.96 for LB2-3 against 0.68 for EN59-2 (the figure mask of `research/round6/tools/outline_overlap.py`, which prints the same two figures), and by looking: in LB2-3 the antlers rise straight above the head over the shoulders and the blade is at mid-height on screen right, while in EN59-2 the skull sits below the shoulder top and the blade is near the floor.

## `LB11`, follows `LB6`: The Ashen Monarch from behind (1 tile, 1 picture to draw)

### `LB11-1`, follows `LB6-3`: The Ashen Monarch from behind, Phase III

Follows `LB6-3`. Way: edit, 1 picture to draw.

- Pass in: (1) LB6-3 clean original; (2) EN63-2 cut-out.
- Change: Lower the lance and the arm holding it so that the lance is low, as in EN63-2: the tip points down toward the floor and sits in the lowest quarter of the figure. Nothing else moves.
- Keep: Censer and chain on screen left, cloak, crown, the lit seams, body pose, paint and line.
- Test: By code: the lance tip (the extreme pixel along the lance, marked by a reviewer) is in the lowest quarter of the figure's height on the cut-out mask; outline overlap with the LB6-3 clean original, with the lance arm masked out, at least 0.90 (`research/round6/tools/outline_overlap.py`, the plain figure, with `--ignore` set to the lance arm's box). Reviewer ticks the censer still on screen left.
- Source: game-plan/ENEMIES-lords.md, ## What is to be drawn, Monarch, EN26 passing take 2 row; The Ashen Monarch card, Look and phases.
- Cause and evidence: picture fault. MEASURED on the figure mask by the entry's writer, with a script that is not in the repo: in LB6-3 the lance tip is both the top and the rightmost pixel (y 0.00 of the figure's height); in EN63-2 the tip is the leftmost pixel at y 1.00, the lowest point. The plan's phase III is 'lit low grille' and its open recovery 'a low lance' (STATED).

## `LB12`, follows `LB8`: The Dawn Archon from behind (1 tile, 1 picture to draw)

### `LB12-1`, follows `LB8-1`: The Dawn Archon from behind, Phase I

Follows `LB8-1`. Way: draw again, 1 picture to draw.

- Pass in: (1) EN41-1 cut-out; (2) LB8-1 clean original; (3) LB8-2 clean original (wing roots and back plate from behind).
- Change: Draw the Archon truly from behind: the spear in the hand on screen left, the folded wings rooted on the back plate so they overlap the back and upper arms, as LB8-2 shows them. Stacked halo rings, gold plate and stone wing blades as EN41-1.
- Keep: EN41-1's parts and colours: two stacked halo rings, two folded stone-blade wings, gold and blue-grey plate, the straight execution spear; no visor face showing.
- Test: By code: outline overlap with EN41-1, plain, at most 0.65 (`research/round6/tools/outline_overlap.py`, the plain figure; LB3, the strongest back set, measures 0.45 to 0.64); the height screen is run: a reviewer marks the centre line from the top of the head to the lowest planted sole on the new rear and on its front, and `research/round6/tools/height_pair.py` prints the rear's height against the front's at equal body length, which is written on the tile. It is a screen, not a gate: with no shared authored scale the 5% gate of `game-plan/ENEMIES-lords.md`, `### Back-view size check and crosswalk` (LR185) is recorded UNKNOWN, as that heading says, and neither the figure nor UNKNOWN is a fault or gives a retake. Reviewer marks the spear; code checks its shaft lies in the screen-left half of the figure box. Parts checklist ticked as in keep.
- Source: game-plan/ENEMIES-lords.md, ## What is to be drawn, Dawn Archon, to be drawn row; The Dawn Archon card, Look and phases.
- Cause and evidence: picture fault. MEASURED: plain outline overlap with EN41-1 0.79 (`research/round6/tools/outline_overlap.py` prints the same figure), and by looking: the spear stays on screen right as in EN41-1 and the wings sit behind the body as in the front, so it is the front with the face hidden; a one-handed item must change screen side when the figure turns.

## `SC9`, follows `SC8`: Finished game view of Highdawn Terrace (1 tile, 0 pictures to draw)

### `SC9-1`, follows `SC8-1`: Gem dark edge proof on the LA8 floor

Follows `SC8-1`. Way: by code, no picture to draw.

- Pass in: (1) SC8-1 gems; (2) LA8 floor.
- Change: Proof plate: the SC8-1 gems at upright-phone size on the LA8 floor, as drawn and with the 3 px #141018 edge.
- Keep: Gem colours and shapes as drawn.
- Test: By code: research/round6/tools/gem_edge_check.py prints PASS when every gem's edge ring reaches 3:1 against the floor ring just outside it (now median 7.10:1, worst 3.39:1; as drawn median 1.39:1).
- Source: game-plan/BALANCE.md, ## 7. Experience, Gem edge.
- Cause and evidence: plan gap. MEASURED: 13 gems cut from SC8-1, on the LA8 clean floor: 1.39:1 as drawn, 3.39:1 worst with the edge.
