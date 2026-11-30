# ground_view_judge: what is the game's ground projection?

Written Nov 30, 2026, about 12:35 AM MT. Plan worktree read at fe0717e; Round 6 drafts read as the e11161a snapshot.
Labels: MEASURED (I ran it or looked), STATED (a file or page says so), UNKNOWN.
Scripts in this folder: `orient.py`, `orient2.py`, `lsd.py` (whole-picture line angles; noisy, kept for the record), `crops.py` (paving crops, tower crops). Pictures kept: `towers.jpg`, `runscreens.jpg`, (the clean LA7 to LA9 copies written out of git to `la/` were deleted after measuring; `git show HEAD:references/drafts/round-4/clean/...` restores them).

## Recommendation in one line

Rule A, flat ground, as Vampire Survivors, Survivor.io and Archero do it. 1 L is 96.4 px across the screen and up it. Anything that lies on the ground is a true shape. Anything that stands is painted standing. The eight land paintings are look references, not floors. Because Brandon praised pictures that show the tilted paving, put one side-by-side pair in front of him before the floors are redrawn.

## 1. The tilt of the lands as painted (MEASURED)

Method. (a) Paving: line segments (OpenCV LSD) in hand-picked paving crops; the two grid directions give squash = sqrt(tan a1 x tan a2), which holds for any turn of a square grid under a camera with no perspective. (b) Round things: width of a ruined round tower's top rim against its depth, read from 2x crops with pixel rulers (`towers.jpg`); the rims are ragged, so about +/- 0.06. (c) LA8 gold inlay circles: read from the picture, about +/- 0.03 (a colour-mask fit failed).

| Land | Feature | Squash | Grid turn | Note |
|---|---|---|---|---|
| LA1 | Paving, 3 crops | 0.43, 0.44, 0.45 | 46 deg | Edges at +24 and -23 deg. Diamonds. |
| LA1 | Round tower rim, lower left | about 0.45 | | 220 px wide, about 100 px deep |
| LA2 | Paving, 2 crops | 0.33, 0.29 | 42, 35 deg | Few clean edges (n 9 to 21); mossy, weak evidence |
| LA3 | Boardwalk planks, 2 crops | 0.41, 0.40 | 46, 40 deg | |
| LA4 | Paving, 2 crops | 0.45, 0.39 | 44, 42 deg | The reference chat used 0.55 on LA4 plates |
| LA5 | Paving in snow, 2 crops | 0.23, 0.25 | 41, 44 deg | Not trusted: drift tracks swamp the paver edges |
| LA5 | Round tower rim, lower left | about 0.49 | | 226 px wide, about 110 px deep |
| LA6 | Floor slabs, 1 large crop | 0.48 | 43 deg | n 110 and 53 lines; the best paving fit |
| LA6 | Round tower rim, lower left | about 0.52 | | 228 px wide, about 118 px deep |
| LA7 | none | UNKNOWN | | Grass and curved stepping-stone paths; no square or round ground feature |
| LA8 | Floor slabs | 0.45 | 46 deg | |
| LA8 | Gold inlay circles (inner, outer) | about 0.54, 0.54 | | The reference chat read 0.56 |

Do the eight agree? Only roughly. All eight are the same kind of view: a raised camera with no perspective, ground grid turned about 45 degrees, ruins showing two side faces (what people call isometric). The squash is near one half but not one number: trusted readings run 0.40 to 0.54 (LA2 lower and weak; LA7 unreadable). Line fits read lower than ellipse fits on the same land (LA8 0.45 against 0.54), so the truth for most lands is probably 0.45 to 0.55, that is, the common 2:1 view, drawn loosely. No land is flat.

Round 6's own readings (STATED, `r6_drafts/references/drafts/round-6/README.md`, grep "squash"; counted by me): .35 x1, .45 x1, .4773 x1, .52 x1, .55 x13, .56 x1, .57 x1, .581 x7, .59 x12, .60 x1, .61 x6, 1 x8. Thirteen values across 33 AT codes. These were read on the attack strips (each a separate painting with its own camera), not on the lands, which is why they sit higher (.55 to .61) than the lands (.45 to .54).

Run screens (MEASURED by looking, `runscreens.jpg`): Round 3 UI2-3 clean, UI2-1 clean and Round 6 UI64-1_m2 clean all show the LA1 diamond paving, so they carry the same tilt. The knight, mount and enemies are painted as standing three-quarter side figures. None of the three shows a ground danger mark. Painted marks in Round 5: STATED by the Round 6 README, they are ellipses (AT181 "906 x 464 px Round 5 ring (0.512)"; AT126-2 "visible R5 projected floor ring", .61; AT180-1 "installed rings at feet", .61). I did not open Round 5 strips myself (not got to).

## 2. What the plan assumes (STATED, with file and line)

Assumes flat (1 L the same up as across):
- `game-plan/BALANCE-feel.md` section 1 view table: upright phone 12.23 x 26.50 L at 96.4 px/L; all crossing times ("top edge to a centred knight in 0.56 s") divide screen L by ground speed.
- Same file line 133: the 12.0 L floor of a 6 L boss ring "fits side-to-side" at 12.23 L, and line 81 "11.83 L < 12.0 L" clips vertically: a ring is treated as round on screen.
- Lines 376 and 382: spawn band 0.75 L past the screen edge on every side; logical camera rectangle `visible_width_L x visible_height_L`.
- Line 169: camera lead 1.00 L, "5.11 L visible behind on an upright phone".
- Line 208: hit and body circles, centred on the ground shadow.
- `research/round6/tools/arena_mark_plates.py` lines 209 and 218: the arena rim is drawn with `d.ellipse` on a square box, a true circle at 96.4 px/L. The 15 plates in `research/round6/marks/arena/` are flat. LR164 ("circular rim at 8.00 L radius ... real 1179 px portrait crop at 96.4 px/L") is this.
- `research/round6/tools/mark_paint.py` line 654: `--depth-scale` defaults to 1.0. It does not project; it accepts a known squash if handed one.
- Muster Line plates AT161-2, AT163-2, AT165-2, AT167-2, AT169-2: "plan-coordinate plate, 96.4 px/L (squash 1)" (Round 6 README).

Assumes a tilt:
- `BALANCE-feel.md` line 316: sizes are "world ground axes unless marked art (projected sprite long axis x across at the game camera angle)". No angle is given anywhere.
- Line 370: "Anchor to the floor projection before compositing ... inverse ground projection for radii, widths and angles of world cues".
- Line 196: contact shadow ellipse 0.75 L x 0.24 L (ratio 0.32). This is a cast shadow, not a ground circle; it fits either rule.
- LR160: strokes "inside the projected mark". `ENEMIES-animation.md` line 25: "the projected mark". `GAME-PLAN-settings.md` line 123: the Bolt track is 21.2 px "before foreshortening".
- LR72: "at the game angle"; LR185: "camera tilt". Neither says what it is.
- Round 6 README: every "Mark projected onto the strip's ground" line; AT142 to AT150 at 80 px/L and .55 (`kbb_arena.py`), against LR164's round rim at 96.4.

Brandon's words on the view (PLAN.md): line 36, "a top down rogue light game tons of enemies coming at you in different waves getting harder". Line 304, after Round 3: "The first views look really good, but it does kinda make me wish we had another environment ..." (the finished views, which show the tilted LA1 paving). Line 517, Nov 29: "Pick the Recommended view size for the Round 5 run screens". I found no words of his about a camera angle, tilt, or isometric view. UNKNOWN whether he has a view on it; he has never been shown the two side by side.

## 3. What comparable games do

| Game | Ground on screen | Ground marks | Movement | Source and status |
|---|---|---|---|---|
| Vampire Survivors | Flat. "fixed top-down-ish perspective"; "the Inlaid Library's tiled floor is a flat, muted pattern" | "Garlic's aura is a semi-transparent flat circle, so its damage radius is visible" | Same speed every way (2D; not stated on the page) | OPENED: https://teemo.dev/game-design/vampire-survivors/systems/visual-style-and-art-direction/ . Hit test on ground or screen is the same thing when flat. |
| Survivor.io | Top-down, upright phone only, "camera sits close above the hero" | "red target areas on the ground" at bosses; shape not stated | UNKNOWN from a page | Search excerpts only (tyrbo.ai, talkandroid.com); the plan already cites tyrbo. I could not confirm circle against ellipse from a page I opened. |
| Archero (upright phone) | Flat floor: "the floor tiles in the middle are all perfect 32 x 32 pixel squares"; characters seen at about 30 degrees; a tilted strip only at the very top | Red lines and circles (excerpt, scottfinegamedesign.com) | UNKNOWN | OPENED: https://discourse.threejs.org/t/what-camera-settings-are-these/52979 (a developer's reading of screenshots, not the maker's word) |
| Hades | Tilted, 2:1 | "static hit boxes for explosions and such are a 2:1 oval. Not a circle" | Same speed on screen every way, so twice as fast over the ground up and down: "They are constant relative to the screen. Not the floor" | OPENED: https://www.reddit.com/r/HadesTheGame/comments/10k4rbf/ (players' measurement, not Supergiant's word); OPENED: https://discussions.unity.com/t/923320 ("its how Hades does it"). A player there also notes bosses can strike "from beyond the top or bottom without warning" because the wide screen shows less ground up and down. |
| Halls of Torment | Tilted, pre-rendered, after Diablo 1 and 2; "hit boxes are sized in the player's favor" | UNKNOWN | UNKNOWN | Search excerpts only (Wikipedia; fullcleared.com interview). Not opened. Landscape computer game first. |
| Death Must Die | Listed as isometric view, pixel art; has cone, circle and rectangle zones that fill | Shape UNKNOWN | UNKNOWN | OPENED: https://www.reddit.com/r/godot/comments/1iduwp0/ (does not answer ellipse against circle) |

What this shows. The two games Brandon named, and the one upright-phone game on the list, are flat. The tilted games are wide-screen computer games. Hades, the best of them, does not run a true tilt either: it moves on the screen and squashes its hit ovals, and players notice the oddities.

## 4. The three rules weighed

Numbers for the upright phone (12.23 x 26.50 L of screen at 96.4 px/L, knight 47% down, enemy at 4.4 L/s), my arithmetic:
- Flat: an enemy from the top edge takes 2.83 s to reach the knight; from the side 1.39 s.
- True tilt at squash 0.50: the 26.50 L of screen shows 53.0 L of ground depth. Top edge 5.7 s, side 1.39 s. The view holds twice the ground (648 L2 against 324), so twice the enemies on screen for the same density, and the spawn band is twice as far up and down. Up-and-down motion is 212 px/s against 424 px/s across. To hold 324 L2 instead, the view narrows to 8.65 L across at 136 px/L, and the 12.0 L ring floor no longer fits side to side.
- At 0.55: 48.2 L deep, 5.1 s. At 0.60: 44.2 L, 4.7 s.

(A) Flat ground.
- Look: loses the diamond paving and the tilted inlay circle of the paintings. Keeps their palette, materials and props. Standing props, walls, bodies stay three-quarter. A square grid may still be turned 45 degrees.
- Fairness on the upright phone: every number in the plan stands. A mark is the hurt area, pixel for pixel. Same speed every way.
- Round 6: the 26 group-1 mark entries, the 15 plan arena plates, the squash-1 plates stand. AT142 to AT150 are laid again at squash 1 and 96.4 px/L (LR164 as written). The roughly 33 AT codes with a mark projected on a painted strip stand as pose references whose mark was laid to match that painting; they are not the game's mark geometry, and the card plus a flat plate is. No body is redrawn.
- Build: the simplest. No projection code. Sort standing things by ground y.
- Cost: eight flat floors must be made (see 6).

(B) One true tilt.
- Look: matches the paintings best.
- Fairness: poor on the upright phone, as the numbers above show. The tall screen already shows 2.17 times more ground up than across; the tilt makes it 4.3 times. Every mark's short side lies along the screen's long side.
- Round 6: view table, spawn ring, edge-warning times, camera lead, ring-fit rules and `check_feel.py` all redone. Every mark relaid at one squash; all 15 flat arena plates remade. Strips at .35 to .61 no longer match.
- Build: projection in every draw, hit and input path; touch stick direction must be un-projected.

(C) Screen-flat play, marks squashed for looks only.
- If the hit test stays a true circle, the drawn mark is not the hurt area. That breaks the plan's own rule (`ENEMIES-animation.md`: "the outline of a warning is never stretched to fit the art") and LR160 ("Do not enlarge a hurt area").
- If the hit test is the squashed oval (the Hades way), every area in the balance files shrinks by the squash, a 16 L arena becomes 16 x 8 L on a screen that is tall, and up-and-down dodges get twice as easy. All area numbers rebalanced.

## 5. If the lead picks B or C anyway

Squash 0.50 (a 2:1 view; a camera 30 degrees above the ground, since sin 30 = 0.5). Derived: the trusted land readings centre on 0.45 to 0.54; 0.50 is the standard value, is what Hades uses, and makes the arithmetic clean (a 1 L circle is 96.4 x 48.2 px). Lands that differ (LA2 about 0.3, LA4 and LA3 about 0.4, LA8 about 0.54) get their floors redrawn at 0.50 in any case, since none is a tiling floor.

## 6. Why the lands cannot be floors under any rule

MEASURED: LA1 to LA8 clean are 1672 x 941 wide compositions with ruins framing an empty middle. The game needs an endless floor (Open Field "has no edge", LR71) seen through a 1179 x 2556 window at 96.4 px/L. A framed painting cannot scroll. So floors are new work under A, B and C alike; A only changes how they are drawn (flat ground paint, standing props on top). UNKNOWN: whether the "untouched 1179 x 2556 floor views" named at `BALANCE-feel.md` line 370 are crops of the tilted lands (I did not open them).

## 7. Exact text proposed

For `game-plan/LEAD-RULINGS.md` (new ruling, PROPOSAL, not Brandon's choice):

> Ground view. The ground is flat to the screen. 1 L is the same number of pixels up the screen as across it (96.4 px on the upright phone). Everything that lies on the ground is drawn at its true shape: a round hurt area is a circle, a lane is a rectangle, an arena rim is a circle. The drawn mark is the hurt area. Everything that stands (the knight, enemies, props, walls) is painted in three-quarter view and stands up from its ground anchor; it is sorted by the anchor's height on screen. Speeds are the same in every direction. The land paintings LA1 to LA8 are references for colour, materials and props; they are not floors and their tilt is not the game's. A mark laid on a painted strip at that strip's own squash is a pose reference only; the card and its flat plate hold the geometry. Reason: Vampire Survivors and Survivor.io, the baseline, and Archero on the upright phone, use a flat floor; on a tall screen a tilt halves every circle along the long side and doubles the ground shown above and below. Open, for Brandon: he has praised views that show tilted paving; show him one flat and one tilted run screen side by side.

For `game-plan/BALANCE-feel.md`:
- Line 316, replace the bracket with: "unless marked `art` (the painted sprite's long axis x across, as drawn; the ground is flat to the screen, see the Ground view ruling)".
- Line 370, replace "Anchor to the floor projection before compositing. Use ... inverse ground projection for radii, widths and angles of world cues" with: "Anchor to the body's ground pivot before compositing. Radii, widths and angles of world cues are true screen distances at 96.4 px/L; no squash".
- Section 1, add under the view table: "The view is flat: these L are ground L in both directions."
- LR160, `ENEMIES-animation.md` line 25, `GAME-PLAN-settings.md` line 123: drop "projected" and "before foreshortening".

## 8. The case against A

It changes the look of pictures Brandon called "really good"; the tilted paving is a large part of why the lands read as a place and not a carpet. Flat floors with three-quarter props can look like a cheaper phone game if the floor is painted without care. And about 33 AT codes of Round 6 marks were laid to a tilt that the game would not have. If Brandon, shown the pair, prefers the tilt, the fallback is the Hades way at 0.50 with the area numbers rebalanced, not a true tilt.

## Not got to

- Opening Round 5 strips to measure painted marks myself (taken from the Round 6 README instead).
- Round 5 UI29 and Round 6 UI85.
- A page that settles Survivor.io, Halls of Torment or Death Must Die mark shapes.
- A count of exactly which of the 842 entries carry a squash in their own text (README lines only: 33 AT codes).

## Competitors by picture (added Nov 30, about 12:55 AM MT)

Pictures are real store screenshots, saved in `comp/` with their addresses in `comp/SOURCES.txt`. Scripts: `comp/measure.py` plus the inline script that wrote `comp/sio_tiles.jpg`. Crops with pixel rulers: `comp/vs_crops.jpg`, `comp/sio_crops.jpg`, `comp/sio_tiles.jpg`.

Sources opened:
- Vampire Survivors: Steam store page https://store.steampowered.com/app/1794680/Vampire_Survivors/ (picture list read from https://store.steampowered.com/api/appdetails?appids=1794680&filters=screenshots). Seven pictures, 1280 x 800 as served; five show play (`vs_0` to `vs_4`, kept), two are menus (deleted).
- Survivor.io: App Store page https://apps.apple.com/us/app/survivor-io/id1528941310 (picture list read from https://itunes.apple.com/lookup?id=1528941310&country=us). Five pictures fetched at 828 x 1472; two show play behind the store's banner art (`sio_0`, `sio_2`, kept), three are menus (deleted). The Google Play page also loaded and lists pictures; not needed.

| Game, picture | What was measured | Result (MEASURED) |
|---|---|---|
| Vampire Survivors `vs_1` (Inlaid Library) | Floor pattern repeat, by autocorrelation of the floor below the carpet | 56 px across, 56 px up. Square. |
| Vampire Survivors `vs_1` | Garlic rings round the hero | Outer ring read off the ruler crop: about 153 px wide x 151 px tall (0.98). Automatic fits on the same ring gave 170 x 160 (0.94) and 0.90 to 0.91, with the long axis pointing a different way each time: the ring is a wobbly hand-drawn sprite, so the spread is noise. Round to within about 10%; nowhere near 0.5. |
| Vampire Survivors `vs_0` (Mad Forest) | Floor repeat | 22 px across; no clear repeat up the picture (too many bats). Not usable. |
| Vampire Survivors, all five | How bodies are drawn | Upright side-view pixel figures facing left or right, on a floor seen from straight above. Bookshelves in `vs_1` show their fronts (standing props). |
| Survivor.io `sio_0` (city street) | Paving joints, long straight segments | Upright joints at x = 41, 116, 191, 265, 338, 411, 479: 73 to 75 px apart. Level joints at y = 277, 345, 417, 488, 562, 636: 68 to 74 px apart. Tiles about 74 x 72 px (0.97). Square. 75% of long segment length is within 3 degrees of level or upright; no diagonal grid. |
| Survivor.io `sio_2` (boss) | The large red ring round the boss | Ellipse fit to 149 outer-edge points: 610.5 x 601.3 px, ratio 0.985. Half-width 305 to 315 px, radius straight up 302 px. A circle. |
| Survivor.io `sio_2` | Road markings | Crosswalk bars are upright rectangles and the kerb corner is a quarter circle: seen from straight above. Upright joints 77 px apart. |
| Survivor.io `sio_2` | Small red hoop at the hero's feet (and one at the helper's feet) | About 123 px wide x 28 px tall (0.23). A squashed hoop. UNKNOWN what it marks. |
| Survivor.io, both | How bodies are drawn | Upright cartoon figures seen from the front or three-quarter, standing on the flat floor; the boss the same. |

One line: yes, this confirms rule A. Both games Brandon named draw the floor from straight above (square tiles) and their large round ground effects as true circles, with bodies standing upright.

Two honest limits. One round effect was measured in each game, not the Forcefield or Santa Water by name (the store pictures do not show them clearly). And Survivor.io does draw one small foot hoop squashed (0.23) on its flat floor, so a foot marker drawn as a tilted hoop for looks exists in the baseline; it is a marker on a body, not a hurt area laid on the ground, and the large ring beside it is round.
