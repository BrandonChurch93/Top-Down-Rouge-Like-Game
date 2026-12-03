# Art index: what a screen can place

Written by the art indexer, Nov 30, 2026, 1:50 AM MT. Index built at the time in `art_index.json` (key `made`).

## The short of it

- `art_index.json` lists 377 pieces of 19 kinds (375 of 18 as the art indexer built it; two stand-in chest cuts added Dec 1, 2026, section "Stand-in cuts" below). Checks by script: 0 failures (every path exists at the repo revision, every box lies inside its picture, ids are unique).
- Every one of the 176 Bestiary bodies has a picture. So have the knight, the nine mounts, the 18 base weapons, 18 evolved weapons, 6 fused weapons, 12 relics and 8 lands.
- Nothing exists that a screen can place as it is for: a field without a HUD, the world map, fog, the title painting. These 14 entries are stand-ins (whole screens with controls painted in). The two chest cuts of Dec 1 are stand-ins of another sort: cuts of a painting, until the kit redraw.
- No portrait was ever drawn as a portrait. The rule used is a PROPOSAL (below).

## How to read a picture

MEASURED by me: the clone at `/home/user/workspace/tdr_r6` is a sparse checkout on branch `round6-build`. No picture is on disk there. The pictures are in git. I read them from git objects at `origin/main`, revision `0163011`, and changed nothing in the clone.

- `path` is from the repo root at that revision.
- `python3 art/artlib.py <id> [--max N]` writes `art/cache/<id>.webp`.
- In Python: `artlib.load(path)` gives the whole picture; `artlib.piece(id)` gives the piece, cut by its `box`.
- `box` is `[x, y, w, h]` in px. `null` means the whole picture. Boxes of neighbours on a sheet can overlap by a few px (13 warnings); `piece(id)` clears the neighbour's paint.
- `content_box` is the painted part of a whole-picture cut-out. `alpha` true means a clear ground.
- PROPOSAL: tools read art through `artlib.py`, so no picture is copied.

## Status rule (PROPOSAL)

- `passed`: Brandon picked or praised it in his own words. `record` says where. A pick is not a final approval: `references/approved/` is empty (MEASURED).
- `working pick`: the reference chat's shown take, with no word of his on that picture.
- `stand-in`: nothing of this kind exists that a screen can place as it is. The entry says what is used meanwhile.

## Counts by kind and status

| kind | pieces | passed | working pick | stand-in |
|---|---|---|---|---|
| weapon icon | 18 | 0 | 18 | 0 |
| evolved icon | 18 | 0 | 18 | 0 |
| fused icon | 6 | 0 | 6 | 0 |
| relic icon | 12 | 0 | 12 | 0 |
| knight | 1 | 1 | 0 | 0 |
| mount | 9 | 9 | 0 | 0 |
| enemy | 96 | 71 | 25 | 0 |
| boss | 72 | 14 | 58 | 0 |
| lord (8 lords, 3 phases each) | 24 | 8 | 16 | 0 |
| land painting | 8 | 8 | 0 | 0 |
| map | 5 | 0 | 0 | 5 |
| fog | 1 | 0 | 0 | 1 |
| title art | 4 | 0 | 0 | 4 |
| field (one per shape) | 4 | 0 | 0 | 4 |
| app icon | 2 | 1 | 1 | 0 |
| card picture | 20 | 18 | 2 | 0 |
| pickup (kind is a PROPOSAL) | 7 | 0 | 7 | 0 |
| cosmetic (kind is a PROPOSAL) | 68 | 19 | 49 | 0 |
| portrait | 0 | 0 | 0 | 0 |
| chest (front view, cut by a matte; added Dec 1) | 2 | 0 | 0 | 2 |
| all | 377 | 149 | 212 | 16 |

All counts MEASURED by `build_index.py` on `art_index.json`.

## Where each kind comes from

- Base weapon icons (18): cells of the Round 3 sheets `WE1 Icons` to `WE5 Icons`. Relic icons (12): cells of `PA1`, `PA2`. Boxes found by script (parts of the alpha layer, joined at 6 px, read row by row) and checked by me on the contact sheets. MEASURED by me on all seven sheets: they are cut-outs on a clear ground already. MEASURED on the 30 cut icons: no green key colour on any edge; 2 magenta-like edge px on `plague_mire`, of 4,431. So the kit lister's UNKNOWN (KIT-PARTS section 3, "how many cuts pass") reads: all 30 cut clean. Working pick, not passed: PLAN.md says of PA1 to PA4 "not said in this message, and left as they are"; no word of his on the base weapon icons is on record.
- Evolved icons (18), fused icons (6): Round 4 tiles `WE-EV6` to `WE-EV10`, `WE-FU3`, `WE-FU4`, one picture each, 1254 x 1254, clear ground.
- Knight: the game view of Round 3 `KN1`. Mounts: his eight picks (STATED `references/SHEETS-PLAN.md` section 9 pick table), `MO14-2` for the red drake (section 10), and `MO15-1` of Round 5.
- Enemies, bosses, lords: ids and picture codes from `game-plan/GAME-PLAN-catalogue.md`. Lands 1 to 6 mostly Round 3 (passed: "All the enemies look really good, as well as the land areas"). The rest Round 5, with 26 bodies replaced by Round 6 takes (`references/ROUND6-ENTRIES.json`). The replaced picture is kept in `earlier`.
- Land paintings: `LA1` to `LA6` Round 3, `LA7`, `LA8` Round 4. They are framed, tilted views, not the endless floor of a run.
- Card pictures: the 18 mutation stages (Round 4 `MU5` to `MU7`, passed) and two chests (Round 3 `PA4`).
- Cosmetics: armour, dyes, banners, card frames, horse cloths (Round 3 `CO1` to `CO8`, Round 4 `CO9` to `CO13`).

## Stand-in cuts (added Dec 1, 2026, 1:27 AM MT, by the tile form helper on the lead's order)

Ruling P2-58 of G2R-13 Part 2 (`dk_decisions/round7/lead/g2/RULINGS-G2.md`): the chest screen's painting has a front-view chest, closed and open; the kit has a three-quarter closed chest only. These two are cut out of the approved Round 5 paintings to stand in the chest writer's placeholders. Each is STAND-IN, and is replaced by the kit redraw.

| id | cut from | box in the picture | size px | left in the cut |
|---|---|---|---|---|
| `standin_chest_front_closed` | Round 5 `UI22-1_m1` (computer, 1672 x 941) | 630, 564, 411, 274 | 411 x 274 | the lit seam under the lid, one thin ray on the lid, sparks on the base |
| `standin_chest_front_open` | Round 5 `UI22-3_m6` (upright phone, 852 x 1846) | 234, 1276, 381, 298 | 381 x 298 | the glow inside lid and body, dust lapping the base's foot beside both lower corner guards |

- A cut only: nothing is generated or repainted. The colours are the painting's own. The alpha is a grey picture, `standin/<id>_matte.png`, as large as the box; the entry names it in `matte` and `artlib.piece(id)` lays it on the crop. `alpha` stays false: it tells of the source picture, which has no clear ground.
- `standin/make_mattes.py` makes both mattes again from the git pictures (MEASURED: the same bytes as the ones looked at). Steps: GrabCut inside a hand-set rectangle, holes filled, the foot's line made straight where dust laps the open chest's base, the outline smoothed, pulled in 1 px and softened.
- The ring of light, the dust cloud and the rays are not in the cuts.
- MEASURED: the cuts have 411 and 381 px of width. The chest is laid 172 pt wide on the phones (516 px at 3 px per pt), 257 pt on the iPad (514 px at 2) and 418 px on the computer: on every shape it is drawn above its own pixels, by 1.02 to 1.35 times. No Round 5 picture holds more (closed: 372 px upright, about 380 sideways, about 366 iPad).
- `check_index.py` check 7 (new): a matte is a file in `art/`, as large as the entry's size, with clear and solid parts.

## Fields for run screens

All four carry a painted HUD and danger marks. STATED in `references/drafts/round-5/README.md` and MEASURED by eye by me.

| shape | id | picture | size px | made how | scale |
|---|---|---|---|---|---|
| computer | `field_computer` | Round 5 UI50-1_m2 | 1920 x 1080 | by code | true scale, 80.0 px per L; 105 regular enemies and 1 elite |
| upright phone | `field_upright_phone` | Round 5 UI50-2_m2 | 1179 x 2556 | by code | true scale, 96.4 px per L |
| iPad | `field_ipad` | Round 5 UI30-2_m2 | 1448 x 1086 | generator edit of a by-code frame | not device pixels (1.414 px per pt); gold revive ring round the knight |
| sideways phone | `field_sideways_phone` | Round 5 UI30-4_m2 | 1846 x 852 | generator edit of a by-code frame | not device pixels (2.167 px per pt); same ring |

The view size was picked by Brandon (Round 5 README: "PICKED BY BRANDON at about 12:24 PM MT, Nov 29"). He picked the size, not these pictures.

## No art exists at all

1. A field with no HUD, for any shape. A by-code crowd at device pixels for the iPad (2048 x 1536) and the sideways phone (2556 x 1179). A flat, endless floor for each land.
2. A world map painting without header, plaques, flags and marker. The road. The eight lord flags and the knight marker as cut-outs.
3. Fog as its own layer (KIT-PARTS section 4: white on black). It exists only painted into the map.
4. The title painting without controls. The DUSK KNIGHT lettering as a cut-out.
5. Portraits drawn as portraits: knight, mounts, Bestiary bodies in their land.
6. Icons KIT-PARTS section 3 orders and no round has drawn: mutation elements (6), currency (2), stats (17), status marks (5), Roast Haunch (1), button icons (20), marks (15), menu icons (12), input icons (6), achievement medals (9).
7. Credits and ending art. The Store plinth. Boss, lord and Runner edge marks.
8. The default cosmetics the catalogue names as still to draw: a stock banner tile, the updated default card border.
9. Card frames as blank borders: the six on `CO7` are cut-outs, but MEASURED by me the well inside is dark paint (alpha 253), not clear.

Can be made from what exists (not missing): land thumbnails (crop of `LA1` to `LA8`), a gold coin (`pickup_gold`, cell 4 of `PA3`), the heal vial (`pickup_heal`).

Not indexed on purpose: tougher and stronger forms, veteran trims, rim forms, lord back views, effects (FX), props (PR), attack strips (AT), Round 4 `MU8` to `MU10`, the two rider studies on `CO2`.

## PROPOSALS for the lead to rule

1. The status rule above. Why: it keeps "passed" for his own words only.
2. Portrait rule: a portrait is the body cut-out of the same id, laid on its land painting. Why: `game-plan/SCREENS-menus.md` asks for "the slain creature's painting in its land", and every body has a cut-out.
3. Fields, maps and titles are stand-ins, since each has UI painted in. Why: a screen that lays its own HUD on them shows two HUDs.
4. Two extra kinds, `pickup` and `cosmetic`, with ids of mine where the catalogue has none (`pickup_xp_gem_1` to `_3`, `pickup_gold`, `pickup_heal`, `pickup_magnet`, `pickup_bomb`, `chest_ordinary`, `chest_rare`, `<dye id>.matching_cloak`). Why: the Store, the Outfitter and the field place them.
5. Lord phases are `<id>`, `<id>.phase2`, `<id>.phase3`. Why: one catalogue id, three bodies.
6. `mount` `MO15-1` is marked passed on the catalogue's "approved by Brandon with the Round 5 report" (LR111), though he named no picture. Why: it is the only record; say if it should be working pick.

## Doubts

- 16 of the 26 Round 6 body replacements are shown with a review fault on record (10 bosses, 4 lord phases, 2 enemies). Each note gives the fault. Brandon has not seen Round 6.
- `enemy_la7_briar_boggart` uses the by-code cut `EN99-1_c take 2` (review: pass). The full take holds a second, loose stone.
- Two of the four Round 6 maps carry a review fault (upright phone: wrong picture shape, 934 x 1684; sideways phone: Back measures 46.2 pt, under 48 pt).
- The catalogue's "To draw" rows are stale: Round 5 drew those bodies (SHEETS-PLAN sections 10 and 11).
- The tool builder's proof files in this folder (`field_*.jpg`, `greatsword.png`, `pyre_nova.png`, `whetstone.png`) are older than the index. The index entries of the same names replace them. I left them: they are not mine.

## Files

- `standin/`: the two chest mattes and the script that makes them (Dec 1).
- `art_index.json`: the index. `artlib.py`: reads pictures. `build_index.py`: writes the index (about 30 s). `check_index.py`: the checks. `make_sheets.py [kind ...]`: the contact sheets.
- `sheets/<kind>.webp`: 18 contact sheets, about 1.4 MB in all. Id and tile code under each tile; green is passed, yellow working pick, red stand-in. I opened all 18 and checked each tile against its id. One fault found and fixed: `CO2` holds five riders (three armour sets, two studies), so its third cell had been cut too wide.
