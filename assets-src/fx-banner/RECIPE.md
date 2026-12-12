# Recipe: the War Banner's aura, pennant and refresh pulse (`fx-banner`)

Kept by effects_painter (Q7). The row O36 of the mapper's list, ordered by the lead on Dec 4, 2026, 9:11 PM MT: "FIRST A SHEET, NOTHING BUILT INTO THE GAME".

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- NO TAKE and NO PIECE: nothing of this part was made by a picture model, nothing of it is in a pack (`part.json` is absent on purpose: `npm run art` takes nothing from this folder).
- `aura_proof.py`: makes the sheet from stills of the dev page and lays nothing itself. It PROVES that the stills of every row differ each from each and MEASURES on the drawn stills the outline's middle against the stand-in bearer's drawn place, its radius against the card's reach (`range_L` of `src/data/views.json`, by name), how far a raised end climbs past the footprint, what of it shows under the danger mark, its light against the floor, and the pennant's and the pulse's painted size. It stops where a claim does not hold.
- `aura_words.json`: the sheet's words (what was asked and how it is drawn; my own list of faults and my pick; the seam, as questions).
- `proof/`: the sheet in five parts and `aura-measured.json` (every row's numbers).
- The painters of the sheet: `src/world/effects/dev/banner.ts` (PICKS B1 to B9, each with the plan's line), a file of the dev page alone: `src/world/effects/index.ts` does not name it and the game loads none of it. The doors of the dev page: `bannerHere`, `bannerShown`, `pennantsHere`, `pennantsShown` and the scan `ralliesSeen` of `src/world/effects/dev/dev.ts`; the stills: `--banner` and `--rallies` of `src/world/effects/dev/still.mjs`.

## How the sheet is made again

```
S=rally:circle:mine:warm,march:octagon:mine:warm,rally:circle:built:warm,rally:circle:aura:warm,rally:circle:mine:plain,rally:circle:mine:gold
node src/world/effects/dev/still.mjs --windows wide --replay judged/la1-1-none-seed-20261202-wide.json --out out/work/ban_a_wide --banner 12600,17850 --sets $S --shares 0.1,0.2,0.33,0.8 --at 2.0,-0.3 --mark sector,0.5,0,0.6 --pulse 2,5,9
node src/world/effects/dev/still.mjs --windows phoneUpright --replay judged/la1-1-none-seed-20261202-phone-upright.json --out out/work/ban_a_phoneUpright --banner 7200,13200 --sets $S --shares 0.1,0.2,0.33,0.8 --at 1.6,-1.2 --mark sector,0.5,0,0.6 --pulse 2,5,9
python3 assets-src/fx-banner/aura_proof.py out/work "<the tree, in words>"
```

The ticks are the darkest and the palest window of each stored ride with enemies in view (`--floor 300,<the ride's end>,150` of the same tool: the median light of the window every 150 ticks). The stills were made on agent/world-effects at 76a50ba314fb6dce77dfb1c31c81ce0b80c69a38.

## What is not here (as of the first sheet)

At the first sheet nothing was built. Since then: see "The outline by the game's painter" below.


## The outline by the game's painter (the lead's rulings of Dec 4, 2026, 9:58 PM MT; written 10:29 PM MT, Dec 4, 2026)

- The painter: `src/world/effects/banner.ts` (`rallyAura`, `RALLY_LOOK`, `RALLY_OCTAGON`, `AURA`, `BONE`, `unfolded`), named by `installEffects` of `src/world/effects/index.ts` for the kind `warning` and the look `rally`. Shapes of the scene alone: no picture, no frame, no `part.json`. Until the scene's R129 lists the Banner's hazard under that look the line answers nothing and the game's picture is as before.
- The tests: `tests/world/effects/banner.test.ts` (written first and committed red at 68d65f06d).
- The dev page's doors (`src/world/effects/dev/dev.ts`): `startRun(row, seed, fieldAspect, {land, level})` starts another level than the first ride's with the contract's test switch `keptAlive`; `ralliesAs('game' | 'built' | 'none', skin)` hands the ride's own Banner outlines to the game's painter as R129's seam will, leaves them to the marks' painter, or paints none; `ralliesNow()` says the outlines standing; `bannerHere(..., 'game')` lays the stand-in for the game's painter. The stills: `--level 1.4`, `--ridden <ticks>` of `still.mjs`.
- The sheet: `circle_proof.py` (it stops where a claim fails), its words in `circle_words.json`, its numbers in `proof/circle-measured.json`, seven parts under `proof/`.

```
node src/world/effects/dev/still.mjs --windows wide --level 1.4 --out out/work/lvl_scan_wide --rallies 45000          # which ticks hold a real outline
node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.4 --out out/work/lvl_scan_phoneUpright --rallies 12000
node src/world/effects/dev/still.mjs --windows wide --level 1.4 --out out/work/lvl_real_wide --ridden $(seq -s, 3811 3833),3836,3840,3846,3852,3853
node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.4 --out out/work/lvl_real_phoneUpright --ridden $(seq -s, 3687 3709),3712,3716,3722,3728,3729
S=rally:circle:game:warm,march:octagon:game:warm,rally:circle:built:warm
node src/world/effects/dev/still.mjs --windows wide --replay judged/la1-1-none-seed-20261202-wide.json --out out/work/ban_g_wide --banner 12600,17850 --sets $S --shares 0.1,0.2,0.33,0.5,0.8 --at 2.0,-0.3 --mark sector,0.5,0,0.6
node src/world/effects/dev/still.mjs --windows phoneUpright --replay judged/la1-1-none-seed-20261202-phone-upright.json --out out/work/ban_g_phoneUpright --banner 7200,13200 --sets $S --shares 0.1,0.2,0.33,0.5,0.8 --at 1.6,-1.2 --mark sector,0.5,0,0.6
# ban_h_<window>: the same two lines without --mark
python3 assets-src/fx-banner/circle_proof.py out/work "<the tree, in words>"
```

The stills were made on agent/world-effects at 4489b40c0 with the dev page's doors of the commit that holds this text. T44's join makes every stored ride anew (the pipeline's DV46), so the ticks of the stored ride of LA1.1 named here will not hold after it; the level-4 run is the page's own and holds while the rules and the data hold.

MADE AGAIN on Dec 5, 2026, 12:22 AM MT on agent/world-effects 0e1ddb8d6 (main f66c178e, T44 landed, by a merge; `npm run art` first): the seven parts whose names end "on main f66c178e" replace the seven of 4489b40c0. The same commands; the ticks named above held (the real outlines begin at the same ticks; the stored rides of LA1.1, made anew by T44, play to those ticks). `circle_proof.py` changed in one thing: a moment at which nothing of the outline shows beside or under the mark gives a still equal to the mark's alone; the script now proves that case on the stills and says it in the cell (NEAR, 30 px) where it stopped before.

## FX 34 (Dec 5, 2026): THE CUT STEPPED FINER, THE END GOING OUT, THE PENNANT, THE CLIP

Made on agent/world-effects (main f66c178e by a merge), `npm run art` first; every sheet by script from stills of the dev page, no take. The trees are named on each sheet.

```
RW=judged/la1-1-none-seed-20261202-wide.json; RU=judged/la1-1-none-seed-20261202-phone-upright.json
S=rally:circle:game:warm,march:octagon:game:warm
# THE CUT: the same lines on the tree before (kept apart) and on the tree after; --maskhalf writes the scene's own word of every pixel's place
node src/world/effects/dev/still.mjs --windows wide --replay $RW --out out/work/ban_m_wide --banner 12600,17850 --sets $S --shares 0.1,0.2,0.5 --at 2.0,-0.3 --mark sector,0.5,0,0.6 --maskhalf 4,8
node src/world/effects/dev/still.mjs --windows phoneUpright --replay $RU --out out/work/ban_m_phoneUpright --banner 7200,13200 --sets $S --shares 0.1,0.2,0.5 --at 1.6,-1.2 --mark sector,0.5,0,0.6 --maskhalf 4,8
# ban_h_<window>: the same two lines without --mark and without --maskhalf
python3 assets-src/fx-banner/cut_proof.py <the folder of the stills before> out/work out/work "<the tree before>" "<the tree after>"
# THE END GOING OUT: the real Banner of LA1.4, the last ticks of its first tell and the tick after
node src/world/effects/dev/still.mjs --windows wide --level 1.4 --out out/work/lvl_fade_wide --ridden 3846,3848,3849,3850,3851,3852,3853
python3 assets-src/fx-banner/fade_proof.py out/work/lvl_fade_wide "<the tree>"
# THE CLIP (the lead, Dec 5, 12:24 AM MT: lifted ends beside flat ends, at the game's speed and at a quarter): 120 ticks from 3803, each tick twice (AURA.raised as built, and nothing)
node src/world/effects/dev/still.mjs --windows wide --level 1.4 --out out/work/clip_wide --clip 3803,120
python3 assets-src/fx-banner/clip_proof.py out/work/clip_wide out/work/clip_out "<the tree>"     # the film is NOT committed (out/); the strip of its stills and clip-measured.json are
# THE PENNANT: see pennant_proof.py's head for its stills
python3 assets-src/fx-banner/pennant_proof.py out/work "<the tree>"
```

`circle_proof.py` measures the whole outline before the tell's last ticks from this rev on (they go out: AURA.fade); the sheets of FX 33 were NOT made again for it.

## T51 (Dec 6, 2026): THE PENNANT'S CLOTH FROM PALE TO GOLD, A SHEET, NOTHING BUILT

No take. The game's own pennant under other values of one word of its table (`clothPale`), by the dev page's door `pennantsCured`; from this rev that door lays the ride's OWN pennants (a Rally standing at the still's tick) under the same words too, so a still of a value shows no pennant of two colours (`src/world/effects/dev/dev.ts`, a file of the dev page alone).

```
C="bone=clothPale:0/half=clothPale:-0.5/deep=clothPale:-1/gold=clothPale:-2"
node src/world/effects/dev/still.mjs --windows wide --replay judged/la1-1-none-seed-20261202-wide.json --banner 17850 --sets march:octagon:game:warm --shares 0.5 --at 2.0,-0.3 --pennant --gamepennant --pennantcure "$C" --out out/work/cloth_wide
node src/world/effects/dev/still.mjs --windows phoneUpright --replay judged/la1-1-none-seed-20261202-phone-upright.json --banner 7200 --sets march:octagon:game:warm --shares 0.5 --at 1.6,-1.2 --pennant --gamepennant --pennantcure "$C" --out out/work/cloth_phoneUpright
python3 assets-src/fx-banner/cloth_proof.py --main 054cb0ea wide:17850 phoneUpright:7200
```

`cloth_proof.py` proves the stills differ two by two, that every linked body wears a pennant under every value, and reads the cloth's colour back from the drawn still against the colour asked (summed from the data's two colours by name and the painter's own lines). `cloth_faults.txt`: my faults and my pick, written after the look, printed at the sheet's foot. The numbers: `proof/cloth-measured.json`.

## T51 (Dec 6, 2026): THE PENNANT'S CLOTH HALF WAY FROM BONE-WHITE TO GOLD, BUILT

The lead's ruling of 12:21 AM MT on the sheet above: its cell HALF. No take. The word of the painter's table is now `clothGold` (the plan's bone-white this far toward its gold; `src/world/effects/status.ts`), no longer `clothPale` (the outline's warm bone this far back toward the bone-white). `cloth_proof.py` and the commands above are of the sheet's own rev, b8aaa971507533d1bb354078b974907830c50f14: they read and ask the old word and are run again on that sha alone. The sheet of the build, BEFORE beside BUILT:

```
node src/world/effects/dev/still.mjs --windows wide --replay judged/la1-1-none-seed-20261202-wide.json --banner 17850 --sets march:octagon:game:warm --shares 0.5 --at 2.0,-0.3 --pennant --gamepennant --out out/work/clothbuilt_wide
node src/world/effects/dev/still.mjs --windows phoneUpright --replay judged/la1-1-none-seed-20261202-phone-upright.json --banner 7200 --sets march:octagon:game:warm --shares 0.5 --at 1.6,-1.2 --pennant --gamepennant --out out/work/clothbuilt_phoneUpright
python3 assets-src/fx-banner/cloth_built_proof.py --main 054cb0ea wide:17850 phoneUpright:7200
```

BEFORE and the sheet's HALF are the stills of the sheet above (`out/work/cloth_<window>`, kept from that rev). `cloth_built_proof.py` proves before it writes (its head says what); `cloth_built_faults.txt`: my faults, written after the look. The numbers: `proof/cloth-built-measured.json`.

## O1683 (Dec 9, 2026): THE RALLY PENNANT AS THE GAME DRAWS IT, A SHEET OF THE GAME'S OWN PAGE, NOTHING BUILT

No take, no code of the game moved. The keeper's row O1683 lacked a still of the pennant on the built page of main. The sheet is four leaves (the darkest floor LA1.1 and the palest paving LA1.5, the computer and the upright phone at true size): the first rally of the tree's judged ride, its twin a step after the rally ends, the most pennants at once, a rally inside a foe's danger mark, and the darkest (palest) ground under a rally of up to ten tried.

```
node assets-src/fx-banner/pennant_scan.mjs --replay judged/la1-1-none-seed-20261202-wide.json --out out/work/pennant/scan          # and the other three judged rides of LA1.1 and LA1.5 (wide, phone-upright)
python3 assets-src/fx-banner/pennant_game_sheet.py --scan out/work/pennant/scan --stills out/work/pennant/stills --main 988badfc --head 3bb590a0 --out assets-src/fx-banner/proof
```

`pennant_scan.mjs` plays a stored ride headless by the rules alone and writes, a step, the bodies a rally stands on in the view (and whether a foe's danger mark lies on them) and the step after a rally ends. `pennant_game_sheet.py` picks the moments, has the stills drawn by the game's built page (`assets-src/fx-pyre/pyre_views.mjs`, two page jobs at once), cuts the cells at true size and PROVES before it writes (its head says what): no two cells equal; the cloth's colour as mixed by name; each staff against the painter's place (0 wanted) and against the move its whole picture shares; no pennant on the twin; it breaks when over a tenth of a window's pictures are covered, and on a dirty page or another head. The page must be built of the clean head (`npm run build`; this time `dist` was a link into the machine's memory, removed after). `pennant_game_faults.txt`: my faults, written after the look.


## O2498 (Dec 9, 2026): THE PENNANT'S READ AT TRUE SIZE, THE CURE, BEFORE BESIDE AFTER ON THE GAME'S OWN PAGE

The cure is code alone (src/world/effects/status.ts, PENNANT and pennantWith); no take, no picture of a pack. The sheet
sets the page of the head before the cure beside the page of the head that holds it, at the same steps of the same
judged rides. The scans are those of O1683 above. The stills of a head are made while that head is checked out and
clean (the page records its commit and whether it was dirty; the sheet refuses another head or a dirty page):

    # on each of the two heads (git checkout --detach <before>; then the branch again):
    python3 assets-src/fx-banner/pennant_game_sheet.py --scan out/work/pennant/scan --stills out/work/pennant/<before|after> \
        --main 988badfc --head <sha> --out <a scratch folder>
    python3 assets-src/fx-banner/pennant_cure_sheet.py --draw --scan out/work/pennant/scan --stills out/work/pennant/<before|after> --head <sha>
    # then, on either head:
    python3 assets-src/fx-banner/pennant_cure_sheet.py --scan out/work/pennant/scan --before out/work/pennant/before --before-head e7ffff1c \
        --after out/work/pennant/after --after-head a77f8c6a --main 988badfc --out assets-src/fx-banner/proof

It PROVES before a leaf is written (the script's head): every pair stands in one state of the rules and is not equal
pixel for pixel; the staff's place before and after (0 wanted); the cloth's pixels, the staff's rows and width, pennant
by pennant, on the stills. Out: two leaves (a window a leaf), `proof/pennant-cure.measures.json`; my faults in
`pennant_cure_faults.txt`.

## O2505 (Dec 9, 2026): THE DARK BARBS AT THE TAILS' POINTS, BEFORE BESIDE AFTER AS THE PAINTER LAYS IT, OFFLINE

The cure is code alone (src/world/effects/status.ts, PENNANT.tip and pennantWith); no take, no picture of a pack.
NOT A STILL OF THE GAME: the painter's own parts are written down and drawn by a script of this folder; the game's leaf
comes with the next hand-in.

    node assets-src/fx-banner/barb_laid.mjs --out <before.json>                      # on the tree before the cure (7b80ee90)
    node assets-src/fx-banner/barb_laid.mjs --out <after.json>                       # on the tree that holds it
    node assets-src/fx-banner/barb_laid.mjs --out <b2.json> --words '{"tip":99}'     # the cloth as it was, laid by the cured tree: equal to before.json part for part (MEASURED, worst difference 0)
    python3 assets-src/fx-banner/barb_look.py --before <before.json> --after <after.json> --out <look.png> --measures <measures.json>

`barb_laid.mjs` hands the game's painter (rallyPennant at pennantFacts) a status item at the px a L and the px a point of
two windows (the computer 64.9 and 1, the upright phone 128.6 and 3: this script's, the first camera of level 1 as my
earlier stills measured it) at rest and at the swing's two ends. `barb_look.py` draws the parts at true size (each pixel
sampled 8 by 8, the last part laid wins a place) on two flat grounds of its own and enlarges each whole.
It PROVES before the look is written: no pair equal pixel for pixel; in every pair more of the cloth's colour and less
graphite round it after; the staff's paint equal; the graphite past the cloth's farthest place shorter after on each
tail. Out: `proof/Dusk Knight - Rally pennant tail points before and after as the painter lays it, offline, no still of
the game - 2796x1426.png`, `proof/pennant-barbs.measures.json`, the two laid lists beside them.
The lower tail's number is read in the rows under the cloth's middle: at the swing that brings the upper tail down into
those rows the BEFORE number (6.5 px, 13 px) is the upper tail's point and not the lower's; the at-rest pairs read each
tail alone.


## O2505, ITS LEFT PART (Dec 10, 2026): THE TAILS' POINTS, BEFORE BESIDE AFTER ON THE GAME'S OWN PAGE

No take, no code of the game moved. The leaf the section above owed: the game drawing the cure, at the same steps of
the tree's judged rides (LA1.1 and LA1.5, the computer and the upright phone, seed 20261202).

    node assets-src/fx-banner/pennant_scan.mjs --replay judged/la1-1-none-seed-20261202-wide.json --out out/work/pennant/scan   # and the other three rides, one at a time
    node assets-src/fx-banner/barb_laid.mjs --out <tip99.json> --words '{"tip":99}'                                             # on the head: the cloth as it was
    # BEFORE: a local trial of the head, NEVER PUSHED, one word set back (src/world/effects/status.ts, PENNANT.tip 1 -> 99), committed there so the page is clean
    git switch -c trial/<name>; (the one word); git commit; npm run build
    python3 assets-src/fx-banner/barb_game_sheet.py --draw --scan out/work/pennant/scan --stills out/work/pennant/before --head <the trial's sha>
    # AFTER: the head itself
    git switch <the branch>; npm run build
    python3 assets-src/fx-banner/barb_game_sheet.py --draw --scan out/work/pennant/scan --stills out/work/pennant/after --head <the head's sha>
    python3 assets-src/fx-banner/barb_game_sheet.py --scan out/work/pennant/scan --before out/work/pennant/before --before-head <trial> \
        --after out/work/pennant/after --after-head <head> --laid <tip99.json> --main <main> --out assets-src/fx-banner/proof

WHY A TRIAL AND NOT THE OLD HEAD: the tree before the cure (7b80ee90) stands under an older main; its page would differ
from today's in more than the pennant. The trial differs from the head in the one word, and the script holds
`<tip99.json>` against `proof/pennant-barbs-before-laid.json` (the old tree's own list) part for part and breaks unless
the worst difference is 0 (MEASURED: 42 parts, 0).

`barb_game_sheet.py` draws one page job at a time and PROVES before a leaf is written (its head says what): one state of
the rules a pair and no pair equal; EVERY pixel that differs inside a rallied body's pennant box; no staff moved; and,
on the pennants that stand clear of every other, the pixels that differ lie on the cloth's side, in its far half, and
were darker before. `pennant_game_sheet.py`, moments(): goes on without a row `first` where asked (LA1.5 on the computer
has no rally followed by a clear step today; the leaf says so).

Out: two leaves (a window a leaf, JPG: a PNG of either is over 3,000,000 B), `proof/pennant-barbs-in-game.measures.json`.
The stills (22 a head, 134 MB a head, MEASURED) are scratch under out/ and are removed after the leaf is looked at.

## O1416, e-pennant OF THE LOOK SAMPLE'S LIST (Dec 11, 2026, 7:02 PM MT): THE PENNANTS ON TODAY'S MAIN, THE GAME'S OWN PAGE; no take, nothing of the game moved

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.

Three leaves, `Dusk Knight - Rally pennant in the game, <the darkest floor | the palest paving>, <computer | upright phone> - main c8fa7029 - ...jpg` (the darkest floor in both windows, the palest paving on the upright phone), and `proof/pennant-in-game-c8fa7029.measures.json`, by the script of the section O1683 with its two new words (`--jobs 1`: one page job at a time on this seat; `--stem`: a name of its own for the measures; it writes over nothing that stands):

```
node assets-src/fx-banner/pennant_scan.mjs --replay judged/la1-1-none-seed-20261202-wide.json --out out/work/pennant/scan     # and la1-1 phone-upright, la1-5 wide, la1-5 phone-upright, one at a time
python3 assets-src/fx-banner/pennant_game_sheet.py --scan out/work/pennant/scan --stills out/work/pennant/stills --main c8fa7029 --head 5a2752b1 --out out/work/pennant/leaves --jobs 1 --stem pennant-in-game-c8fa7029 --allow-unread
```

then the leaves and the measures copied into proof/ (no name stood). The page is the build of the clean head 5a2752b1 (its src/, public/, config and tools equal b8368c06's: `git diff --name-only` 0 lines; `dist` built at 5:36 PM of b8368c06 by the measure). TWO THINGS OF THIS MAKING: (1) the scan of level 5 on the computer was set aside: today's judged ride there has no rally followed by a clear step with all its bodies in the view, so the script's twin cannot be made (the script breaks, as it should): the palest paving on the computer is NOT MADE; (2) `--allow-unread`: without it the script breaks, rightly, because on the upright phone 2 of 8 pictures are covered (the fullest file of level 5, 5 of 12 read; inside a mark, 2 of 7): that covering IS the row's finding, the knot, and the leaf says it in its warning ink. `pennant_game_faults-c8fa7029.txt`: my faults, written after the look.
