# Decision 6, land 8 Dawnreach Terrace: new bodies (terrace_bodies_reviewer)

Nov 29, 2026, about 2:45 PM MT. Pictures looked at as tiles and `Game Size` plates; numbers by Python (script `dk_decisions/terrace_bodies_reviewer/measure.py`). The `clean/` folder named in the brief is not on this machine, so the cut-outs were measured on the game-size plates: the body is the difference between each plate and a floor made by code from all 24 LA8 plates (per pixel, median of the plates where that pixel is pale blue-grey floor).

## Verdict

- Regulars EN36-1 to EN36-5, EN37-1 to EN37-5: keep all ten. MEASURED: every body 3.7:1 to 5.6:1 luminance contrast and CIEDE2000 40 to 45 against the floor; 2 to 6% of body pixels near floor colour. No pale body is lost. One pair too alike: Marble Acolyte EN36-1 and Choir Cantor EN36-4 (game-size overlap 0.69; both narrow dark hooded columns). PROPOSAL: fix by code or a small edit, not a full redraw: give the Cantor a bigger, brighter halo and a wider hem, or give the Acolyte a lighter sword glint and squatter stance.
- Named elites EN38-1 Judicator, EN38-2 Seraph of the Choir: keep the paintings; remake their Game Size plates by code. MEASURED: both plates use 0.78 L (Medium), not 1.35 L (Elite, BALANCE-feel). So the Judicator shows smaller than the 1.05 L Marble Praetor it should tower over, and the 1.8x tier does not read on the plates.
- Seraph of the Choir change (dark wings): right; keep. MEASURED: 4.66:1 and dE 44.6 on the floor after the change. Before it, in EN29-4, the wings were pale silver.
- Giants EN38-3 Acolyte, EN38-4 Sun-Wheel: keep. EN38-5 Giant Dawn Lancer: draw again (PROPOSAL). It holds the lance upright, not braced across the chest, so it loses the regular's couched-lance outline. The card asks for helm wings that sweep back past the shoulders and a squared spike as long as the knight; the picture has neither.
- Bosses EN39-1 Colossus, EN39-2 Arbiter, EN39-3 Thurifer, EN40-1 Seraph of the Long Watch, EN40-2 Hierarch: keep. Note the robed family: Giant Acolyte, Arbiter, Thurifer and Hierarch are four navy-robed, hooded or masked figures (overlap 0.65 to 0.71). They read apart by their props, and they come one at a time with a name bar.
- EN40-3 Treasury Chariot: change the cargo (PROPOSAL). The gold box with two winged figures on its lid is the Ark of the Covenant, a real sacred object, and is known from film. Replace it with a plain treasury chest or a sun-disc reliquary. Keep the horse and the driver.
- Lord EN41-1 to EN41-3 The Dawn Archon: keep. Three distinct phases, one body. It is the only pale-winged body in the land, which marks it as the lord. MEASURED: its contrast is the lowest in the land (2.2 to 2.8:1), but only about 2% of its pixels are near floor colour, and it is 176 px.
- Danger colour: no body carries it. MEASURED: 0 to 6 stray pixels per body, none forming a mark.
- SC8: partly meets "The graphics should look better". It has more finish than both competitors, but the experience gems are lost on this floor. MEASURED: cyan gems 1.37:1, dE 15 in SC8, against 4.21:1, dE 42 for the blue gems in a Vampire Survivors store shot. PROPOSAL: on LA8 give gems a dark outline or a warmer or greener hue. This belongs to the gem art and danger-mark owners, not to the bodies.
- EN29 land test: it was drawn from separate pictures. Its Shattered Idol is bare-headed, but EN37-2 wears a crested helm. So EN29 does not prove the final tiles. The Game Size plates do (MEASURED by eye, EN29-4 against EN37-2).

## Evidence

Plates: `round-5/Rouge lite Game - Round 5 <TILE> Game Size - 1050x674.jpg`, 80 px per L; the target length is printed on each plate. Contact sheet of every plate at 1x: `dk_decisions/terrace_bodies_reviewer/gamesize_crops_1x.jpg`.

MEASURED on game-size plates (body box w x h px; median-luminance contrast; CIEDE2000 body to floor ring; % of body pixels within dE 15 of the floor; plate length):

| Tile | Body | Box px | Contrast | dE | Near floor | Plate L |
|---|---|---|---|---|---|---|
| EN36-1 | Marble Acolyte | 20x44 | 4.43:1 | 42.1 | 2.9% | 0.55 |
| EN36-2 | Sun-Wheel | 44x56 | 3.71:1 | 41.2 | 2.5% | 0.70 |
| EN36-3 | Marble Praetor | 57x81 | 4.45:1 | 42.9 | 3.5% | 1.05 |
| EN36-4 | Choir Cantor | 16x51 | 5.20:1 | 43.9 | 4.0% | 0.70 |
| EN36-5 | Votive Censer | 50x56 | 4.15:1 | 44.6 | 2.2% | 0.70 |
| EN37-1 | Dawn Lancer | 80x55 | 4.41:1 | 43.2 | 3.9% | 1.05 |
| EN37-2 | Shattered Idol | 37x84 | 3.90:1 | 40.8 | 2.5% | 1.05 |
| EN37-3 | Gate Prelate | 32x56 | 3.83:1 | 40.3 | 4.2% | 0.70 |
| EN37-4 | Standard of Dawn | 35x62 | 4.35:1 | 43.2 | 4.2% | 0.78 |
| EN37-5 | Winged Sentinel | 53x34 | 5.56:1 | 45.1 | 5.6% | 0.70 |
| EN38-1 | Judicator (elite) | 43x61 | 3.80:1 | 41.1 | 4.1% | 0.78 (should be 1.35) |
| EN38-2 | Seraph of the Choir (elite) | 62x61 | 4.66:1 | 44.6 | 4.4% | 0.78 (should be 1.35) |
| EN38-3 | Giant Marble Acolyte | 72x148 | 3.83:1 | 40.1 | 1.1% | 1.85 |
| EN38-4 | Giant Sun-Wheel | 126x148 | 3.17:1 | 38.6 | 1.3% | 1.85 |
| EN38-5 | Giant Dawn Lancer | 68x146 | 4.39:1 | 43.0 | 2.4% | 1.85 |
| EN39-1 | Colossus of the Gate | 117x148 | 3.93:1 | 41.4 | 1.9% | 1.85 |
| EN39-2 | Arbiter of Rays | 84x148 | 4.72:1 | 45.0 | 1.4% | 1.85 |
| EN39-3 | Thurifer | 92x148 | 5.58:1 | 47.0 | 1.1% | 1.85 |
| EN40-1 | Seraph of the Long Watch | 137x147 | 5.06:1 | 46.2 | 2.1% | 1.85 |
| EN40-2 | Hierarch of the Host | 85x147 | 4.79:1 | 45.5 | 1.4% | 1.85 |
| EN40-3 | Treasury Chariot | 148x114 | 4.26:1 | 43.9 | 1.2% | 1.85 |
| EN41-1 | Archon, Phase I | 103x176 | 2.45:1 | 31.1 | 2.1% | 2.20 |
| EN41-2 | Archon, Phase II | 176x176 | 2.79:1 | 33.7 | 1.8% | 2.20 |
| EN41-3 | Archon, Phase III | 172x116 | 2.22:1 | 29.3 | 2.3% | 2.20 |

Caveat: thin parts (halos, staff tips) at 1x fall under the difference threshold, so small boxes such as the Acolyte's 20 px are the dark core. Floor: L* 66 to 69 everywhere.

1. Found on the floor. MEASURED: every body is darker than the floor by about 3.7 to 5.6 times (regulars, elites, giants, bosses) and colour distance is 29 to 47. The test `no pale body lost on the pale floor` is passed by every body. Gold share of body pixels is 4 to 49% (MEASURED: hue 25 to 60 deg, saturation over 0.35); the gold sits on dark bodies, so it does not merge with the gold floor inlay. The palest is the Archon (10 to 16% of pixels with L* over 70: its stone wings), kept apart by hue (warm ivory against cool blue-grey).
2. Gems and marks among gold enemies, SC8-1 (`Rouge lite Game - Round 5 SC8-1 - 1230x782.jpg`). MEASURED: 17 cyan gems, median contrast 1.37:1 (min 1.08), dE 15.1 (min 9.9). That is weak: cyan sits next to blue-grey. The 5 crimson-pink danger marks score 1.53:1 but dE 23. They read by hue and by their solid crimson edge. Gold coins (a few px) sit near gold-trimmed enemies, but they are rare.
3. Silhouettes. MEASURED: overlap of feet-aligned body masks at game size (intersection over union). Pairs at 0.65 or more: Sun-Wheel and Votive Censer 0.71, Giant Acolyte and Thurifer 0.71, Giant Acolyte and Arbiter 0.71, Acolyte and Cantor 0.69, Arbiter and Thurifer 0.65, Sun-Wheel and Judicator 0.66 (the last only because the Judicator plate is undersized).
   By eye in SC8-1: the Sun-Wheel (spiked gold disc) and the Censer (amber-lit dome on legs) read apart by colour. Acolyte and Cantor do not: in SC8 both are small dark hooded columns, and the Cantor's halo is a 1 to 2 px ring.
   Dawn Lancer against the knight: the lancer is on foot, dark navy and bronze; KN1 is silver with a red cape on a chestnut horse (`round-3/Rouge lite Game - Round 3 KN1 - 1672x941.jpg`). It cannot be taken for the player (PROPOSAL, by eye at game size in SC8-1).
   Judicator against Praetor: same idea (polearm plus shield knight). They are told apart by the elite's gold rim and, once the plate is fixed, by size.
4. Size tiers. MEASURED from the plate captions: 1x at 0.55 to 0.78 L, 1.4x at 1.05 L, giants and bosses at 1.85 L, lord at 2.20 L. All match BALANCE-feel `Body radius`. The exception is the elites at 0.78 L, which should be 1.35 L. STATED: README line 563 notes the Acolyte drawn at Fodder-like 0.55 although the roster says 1x.
   In SC8-1 the Judicator is drawn larger than the Praetors, so the finished view is right and only the plates are wrong. The Archon in Phase III is 116 px tall, lower than the 148 px bosses; it is 172 px wide, so it still covers more floor.
5. The Archon (`EN41-1`, `EN41-2`, `EN41-3` tiles and plates). Phase I: upright, wings folded, two stacked halo rings. Phase II: wings opened square with dark undersides, rings side by side. Phase III: crouched on knee and wing, upper halo split into three arcs. This is what ENEMIES-lords.md `## Dawnreach Terrace: The Dawn Archon` asks, line for line. The face, plate, spear and visor hold across all three, so it is one body.
   Last-lord read: PROPOSAL. It reads apart from its host because it alone is pale-winged and 3x. The risk: its armour is the same gold-on-dark as the Judicator and the Seraphs. README line 638 records the palette gap: the lords file asks for pale stone, the rosters ask for dark.
6. Painting level against lands 1 to 6. MEASURED on `round-3/... EN1`, `EN2` against `round-5/... EN36-3`, `EN37-2`, `EN38-2`: hue entropy 1.82 and 2.03 bits for Round 3, against 1.63 to 1.78 for Round 5; mean saturation 0.41 to 0.46 for both; fine texture 16 to 17 against 14 to 16 (a rough measure: the scale differs).
   By eye: the same bold dark outline and painted, slightly pixel-crisp finish, at about the same detail. Round 5 is smoother and less rusty, and it uses one palette (navy, black bronze, gold) for the whole land. Level, but less varied in colour than lands 1 to 6. The land rule asks for that, and it costs some variety in a crowd (SC8-1).
7. Danger colour and lookalikes. MEASURED: 0 to 6 pixels per body in the danger range (hue 300 to 5 deg, saturation over 0.35), none forming a mark.
   Lookalikes (PROPOSAL): the Treasury Chariot's gold box with two winged figures on its lid (`EN40-3`, the card's own words in `boss-cards/LA8-dawnreach-terrace.md` `## Treasury Chariot`: `a gold ark, a box with two small winged figures on its lid`) is the Ark of the Covenant. It is the one sacred object drawn as itself, and the one well-known image.
   Crosses on the Judicator's shield and on the Round 3 Ogre-Knight's shield (EN1) are generic heraldry. The Seraphs are faceless iron constructs, not depictions of figures of worship. Censers and prelates are shown as statues and constructs, with no named faith.
   STATED: Vampire Survivors uses `Archon` for enemies too (`Archon Fiamma`, `Archon Oro`, `Archon Rame`), so the Dawn Archon's name is not unique to us.
8. Cards against pictures (ENEMIES-rosters.md, Land 8 entries 85 to 95; ENEMIES-elites.md section 16; boss-cards LA8; ENEMIES-lords.md). Every regular matches its Look line.
   Seraph of the Choir: the card says `triple notched bronze halo`; I count two rings with notches at tile size (`EN38-2 - 1204x1288.jpg`). This is minor and does not show at game size.
   Giant Dawn Lancer: the card says `helm's wings sweep back past the shoulders` and `a squared bronze spike as long as the knight`; neither is drawn (`EN38-5 - 820x1288.jpg`), hence draw again.
   The bosses and Chariot match their cards, including the ark, which is why the change goes to the card as well.
9. SC8 against competitors. Comparison picture: `dk_decisions/terrace_bodies_reviewer/sc8_vs_competitors.jpg` (SC8-1, a Vampire Survivors Steam shot, a Survivor.io App Store shot).
   SC8 has far more painted detail and light than either. Its crowd is about 150 bodies in one navy and gold palette, so the eye has less to sort by than in Survivor.io's bright reds and oranges.
   VS's blue gems pop on its green floor (4.21:1, dE 42, MEASURED on the Steam shot); SC8's cyan gems do not (1.37:1, dE 15). The finish meets the bar; the pickups do not.

## Competitors and guidelines

- Vampire Survivors Steam store screenshot (opened, measured): https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1794680/ss_6c55afe36be2a7784bf18cb9b3218321ae2d10e5.1920x1080.jpg (listed by the Steam store data for app 1794680). It shows dense black bat crowds on green grass with bright blue gems.
- Survivor.io App Store listing https://apps.apple.com/us/app/survivor-io/id1528941310. First screenshot: https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/ba/ff/f2/bafff2b8-6ae3-f5da-c29c-08c135f8c531/d6b27e65-2c23-4452-ab30-7dfa7c7ba045_1.png/600x1066bb.png. It shows saturated red and orange crowds on a grey street, with a red warning sign.
- Vampire Survivors Wiki, Cappella Magna: https://vampire.survivors.wiki/w/Cappella_Magna. STATED: the stage's enemies include `Fallen Angel`, `Fallen Archangel`, `Fallen Cherub`, `Fallen Throne`, `Archon Fiamma`, `Archon Oro`, `Archon Rame` and `Demon Priest`. The market leader uses angels, archons and clergy as enemies.
- Vampire Survivors Wiki, King Bible: https://vampire.survivors.wiki/w/King_Bible. STATED: a starting weapon that `spawns a ring of blue bibles around the player`. The genre leader shows holy objects openly, but as the player's weapons, not as named real relics carried by enemies.
- BALANCE.md line 349 (STATED): our gem colours follow Vampire Survivors (blue, green, red), from https://vampire.survivors.wiki/w/Experience_Gem (cited there; not opened by me).

## Against my own verdict

- Acolyte against Cantor: in motion the Cantor walks in straight warning lines and the Acolyte swarms, so behaviour may tell them apart before outline does. Overlap of 0.69 on small blobs is also high for many compact pairs. Still, SC8-1 shows them as near twins.
- Chariot ark: a box with winged figures may pass as fantasy treasure to most players; Vampire Survivors ships angels and bibles without visible trouble. The strongest reason to keep it: it is what the card asked for. The counter: it is the one item that is a specific real sacred object, and changing it costs one prop.
- Giant Dawn Lancer redraw: the upright pose may be a deliberate idle so the charge pose can be a separate attack strip. If the attack strips show it couched, the idle may stand.
- Gem read: SC8 is a single edit of the frame. Gems may be drawn larger or with a glow in the build, so 1.37:1 may overstate the problem.
- Archon palette: dark plate with pale wings is a compromise between two plan files. A darker lord would read more strongly, but the plan's lords file asks for pale stone.

## Unknown

- The clean cut-outs (`round-5/clean/`) are not on this machine, so I did not place cut-outs on a floor sample myself; I measured the plates.
- Phone sizes (96.4 px per L) were not plated; I judged the computer plates only.
- Whether Survivor.io or Vampire Survivors received complaints over religious imagery: UNKNOWN (no page opened says).
- Whether the Sun-Wheel's eye-in-a-wheel or the blindfolded six-winged Seraph is close to a specific character in another game: UNKNOWN. I found none on a page.

Pictures made (JPEG, at most 1600 px wide):

- `planning-workspace/terrace_bodies_reviewer/gamesize_crops_1x.jpg`
- `planning-workspace/terrace_bodies_reviewer/sc8_vs_competitors.jpg`
- `planning-workspace/terrace_bodies_reviewer/floor_median.jpg` (the floor made by code)
