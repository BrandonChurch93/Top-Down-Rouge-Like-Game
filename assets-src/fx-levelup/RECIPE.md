# fx-levelup: the paint of the Level Up moment (sheets only)

No take is in this folder: nothing here was made by a picture model. The sheets are drawn by a script over stills of the built page. Nothing of it is cut into the game.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `stills.mjs`: takes the stills. Run from a built tree of main (here a worktree of main bb9f84f1 with its own node_modules and `dist`): `node <this folder>/stills.mjs <wide|phoneUpright> <ride json> <steps, comma> <out dir>`. For each step it saves `<window>-<step>.png` (interface on), `<window>-<step>.field.png` (interface off) and `<window>-<step>.json` (view, rider, xp, tick).
- `sheet.py`: lays the paint and the stand-ins over those stills and makes the sheets. `DK_MAIN=<short sha of the stills' main> python3 -u assets-src/fx-levelup/sheet.py`. Other names it reads: `DK_STILLS` (the folder of the stills), `DK_OUT` (default `proof/`), `DK_ADDENDUM_REF`.
- `faults/`: my own list of faults for each sheet, written after looking at the sheet; the script prints it at the sheet's foot.
- `proof/`: the nine sheets and `level-up-measures.json`.

## What the script reads by name, and types none of

- The times and shares `level_up_*`: the lines of `kit/addenda/037-level-up-is-a-moment.md` (from the tree, else from `origin/lead/addenda-037`).
- The layout: the plan's lines the addendum quotes (its line 86 computer, 87 upright phone). The danger colours: its line 117.
- The HUD's boxes: `src/ui/layouts/hud/hud_wave_<shape>.json`. The colours: `elite_rim_gold_rgb`, `veteran_ring_light_rgb`, `elite_rim_dark_rgb` of `src/data/settings.json`. The words: `run.card.title` of `src/data/text.json`. The typeface: `public/assets/ui/fonts/Vollkorn-wght.ttf`.
- Seed 20261202 deals the sparks. No wall clock, no Math.random: every state is a function of the moment's own time.

## The picks of the look

All in the `LOOK` table at the top of `sheet.py`, each with a line saying what it sets. They are PICKS of mine for the sheet; none is a setting of the game until the lead's look.

## The stills of these sheets

Main bb9f84f1, ride of la1-1 at start zoom 0.75, the step before a level: computer steps 360 (pale) and 7732 (dark), upright phone 3674 (pale) and 12380 (dark). Land 1 has one floor; pale and dark are the palest and the darkest of the ride's level-up moments by the drawn field under the paint.

## What the script proves before it saves

- every pair of stills set side by side differs (it dies on two equal);
- the ring's radius and middle are read back from the drawn still;
- the XP bar as drawn lies on the layout's box;
- the sparks alive never pass `level_up_sparks_most` (it dies if they do);
- nothing of the paint is left at the choice's end;
- the paint raises no pixel past its palest gold (it dies if it does);
- no sheet reaches 3,000,000 B (it dies if one does).

## The clip of the moment (the lead's order of Dec 6, 2026, 12:33 AM MT)

No film is committed. The two films were mailed to the lead; their names, sizes and what ffprobe reads of them stand in `proof/level-up-clip-measures.json`, and the sheet of eight frames a window stands in `proof/`.

1. The stills, from a built tree of main bb9f84f1 (its own node_modules and `dist`), two jobs at once and nothing else beside them:
   `node <this folder>/clip_stills.mjs wide /tmp/zoomprobe/rides/wide-0.75.json 7732 30 36 <stills>` and `... phoneUpright /tmp/zoomprobe/rides/phoneUpright-0.75.json 3674 30 36 <stills>`.
   It saves every step from 30 before the level to the step before it, then the steps after the ride's own choice at which the clock runs again. The step the level is earned on is left out: there the built page of today draws its own Level Up screen.
2. The frames: `DK_STILLS=<stills> DK_MAIN=bb9f84f1 python3 -u clip.py <wide|phoneUpright> <W> <H> <out>` (1280 720 and 590 1278). It lays the moment by `sheet.py` (`compose`) on the still of the step before the level, a frame a step, the choice taken 2.0 s after the level (a PICK of the clip: the lead's "about 2.5 s" less the half second before). It writes the frames twice, with the caption of the stand-ins and the speed's word, and `<window>-clip-measures.json`. About 1 GB of frames for the two windows: make one window, encode it, delete its frames.
3. The film, one a window, true speed then a quarter (each frame four times), half a second of the last frame after each:
   `ffmpeg -framerate 60 -i <out>/<window>/true/%04d.png -framerate 15 -i <out>/<window>/quarter/%04d.png -filter_complex "[0:v]tpad=stop_mode=clone:stop_duration=0.5[a];[1:v]fps=60,tpad=stop_mode=clone:stop_duration=0.5[b];[a][b]concat=n=2:v=1[v]" -map "[v]" -c:v libx264 -preset slow -crf <27 computer, 25 phone> -pix_fmt yuv420p -movflags +faststart <film>.mp4`
   The crf is the lowest whole number that kept each film under 3,000,000 B (MEASURED: computer 24 gave 4,136,201 B, 27 gave 2,793,025 B; phone 24 gave 3,237,850 B, 25 gave 2,847,124 B).
4. The sheet: `DK_STILLS=<stills> DK_MAIN=bb9f84f1 python3 -u clip_sheet.py <out> <the two films>`. It dies on two equal frames side by side, reads the words' place back from the drawn frames, and draws my pick (`PICK` at its top; the words fall and are struck) beside the clip's own frames. The faults are `faults/clip.txt`, written after the frames were looked at.

## The second pair of films: the stronger moment (the lead's order of Dec 6, 2026, 12:51 AM MT)

`strong.py` lays the stronger moment over `sheet.py` in the process alone (`apply(sh, hz)`, `.undo()`); `sheet.py` and the nine sheets of Dec 5 are not touched. Its picks stand at its top (`STRONG`); none is a number of the game. Inside addendum 037: its sizes and times are read by name as before, one soft gold pulse, never the whole screen, never white (the paint goes no paler than the pennant's bone colour).

1. The words fall from above the window and are struck on their line at `level_up_heading_from_s + level_up_heading_s x peak_share` (0.32 s), by the plan's three sizes; the rays open from the strike; the one sweep runs from the strike for `level_up_heading_s`. The stand-in plate darkens as the words near it.
2. The ring is born at the knight as a broad band with a flat top (half width 14 points) and thins to the first pair's line as it runs out; the field's darkening follows the square of its time and is done on `level_up_dim_s`.
3. The sparks (`level_up_sparks_most` at most) are all struck within two steps of the strike, on the letters' foot, fly up and out as streaks and fall, in front of the words.

The frames: `DK_FORM=strong DK_FRAMES=jpg DK_STILLS=<stills> DK_MAIN=bb9f84f1 python3 -u clip.py <wide|phoneUpright> <W> <H> <out2>` (the same stills as the first pair; JPEG frames of quality 96 because the disk had no room for two windows of PNG; the eight key frames stay PNG).
The films: the first pair's ffmpeg line with `%04d.jpg` and `-crf 28.5` (computer) and `26.5` (upright phone). MEASURED: 27 and 25 gave 3,158,540 B and 3,208,204 B, over the cap; 28.5 and 26.5 gave 2,582,933 B and 2,630,143 B.
The sheet: `DK_STILLS=<stills> DK_MAIN=bb9f84f1 python3 -u clip_sheet2.py <out of the first pair> <out2> <first film, computer> <first film, phone> <second film, computer> <second film, phone>`. Every picture on it is decoded from the films. It dies if the eight frames of the two pairs are not the same eight, if no frame differs, or if the ring's steps or the strike's frames are one picture in both; it proves which of the eight differ on the PNG frames that went to the coder (pixel for pixel, above the caption line); it reads the ring's radius, width and light from the computer's film and the words' place from the drawn frames. Its numbers stand in `proof/level-up-clip2-measures.json`; the faults are `faults/clip2.txt`, written after the frames were looked at.
No film is committed.

## The shares sheet (Dec 6, 2026; the lead's order of 10:18 AM MT: the ring, the sparks, the rays and the pip's pulse, each against a share of the schedule)

No take and no new picture: every pixel of mine on it is drawn by `share_sheet.py` from a share.
The shares: in a folder of /tmp, `src/run.ts` (a copy of `shares_run.ts`), `src/app/hand-moment/{index,parts,stage,data}.ts` (by `git show origin/agent/signs-a-moment-parts:src/app/hand-moment/<file>` at 4094569e3f815cdc7f0ed3e6d222948f531a8407), and `src/sim`, `src/data` as links to this tree's; then `<tree>/node_modules/.bin/rolldown src/run.ts --platform node --format esm --file run.mjs` and `node run.mjs > shares.json`.
The fields: two stills of the reach sheet's ride (`out/work/reach_w_pale/` and `out/work/reach_p_dark/`, state `none`, step 4; made on main fe55e8f6 by `src/world/effects/dev/still.mjs --reach cinder_hatchets`, the lines in `assets-src/fx-greatsword/reach_sheet.py`), dimmed by the schedule's `field` share.
The sheet: `DK_SHARES=<shares.json> DK_MAIN=fe55e8f6 DK_PARTS=4094569e python3 assets-src/fx-levelup/share_sheet.py` (`DK_LOOK=1`: to /tmp/lu/pages, for a look before the faults are written). It dies if a moving cell equals its Reduce Motion cell, if any paint of mine is brighter than the stand-in words, or if the ring or the sparks gain as much light in one step under Flashing off as moving. The faults: `faults/shares.txt`, written after looking.

## The show's page and the sweep's sheet (Dec 6, 2026)

Nothing here is a take: no picture was generated. The paint is drawn by the game's own drawer (`levelUpShow` of
`src/app/level-up-show.ts`, Pixi) on a dev page, over a still of the game and stand-ins cut from one.

1. The field: two stills of the game made on main 7e5612b0 (the reach page's `reach-<window>-knight_lance-none-a3.png`,
   tick 994; the computer on the palest paving, the upright phone on the darkest ground).
2. The stand-ins and the places: `DK_MAIN=7e5612b0 DK_FIELD_wide=<dir> DK_FIELD_phoneUpright=<dir> DK_STILL=knight_lance,none,3
   python3 assets-src/fx-levelup/standins.py out/work/lu_page` (the words, the plate, the pill, the cards and pips as
   pictures; `places.json`; the knight's box read from the still's own pale outline; `mask.png` is the words' own
   picture, as the apps builder lays the mask).
3. The schedule's rows: `assets-src/fx-levelup/show_run.ts`, bundled with the hand-moment files of the cards and chests
   builder at bf1a49a1 (read file by file, no fetch of his branch), writes `shares.json` (60 steps a second).
4. The asks: `DK_STEP=asks python3 assets-src/fx-levelup/sweep_sheet.py` (84 stills a window, each a box of the window
   round the words: with and without the sweep on every step from one before the strike to one after the rest; the
   calm forms).
5. The stills, one window at a time: `node src/world/effects/dev/levelup-still.mjs --window <wide|phoneUpright> --page
   out/work/lu_page --shares out/work/lu_page/shares.json --out out/work/lu_sweep/<window> --asks
   out/work/lu_sweep/<window>.asks.json`.
6. The sheet: `DK_MAIN=7e5612b0 DK_PARTS=bf1a49a1 DK_OUT=assets-src/fx-levelup/proof python3
   assets-src/fx-levelup/sweep_sheet.py`. It dies before a page is written if a moment's still with the sweep equals
   its still without it, if any of the sweep's light lies farther than one pixel from a letter, if on one of the
   three moments the band's middle read on the still lies farther from the told place than a tenth of its breadth, if the steady highlight is missing or moves by more than a rounding, or if Reduce
   Motion draws either. MEASURED and written into `proof/sweep-measures.json`, with no gate on them: the
   stills one step before the strike, at the strike and from one step after the last lit one are equal with and without. The faults
   (`faults/sweep.txt`) were written after the pages were looked at.

The bottom row of each page is the FIRST BUILD (the same asks, made before the sweep had a colour of its own and with a
white cut of the letters as the mask); its stills are not kept in the repo.

## The films of the built show and their page (Dec 6, 2026; the lead's ruling of 11:42 AM MT: "then the film")

Films are not committed (the lead's rule). What is committed is `film_check.py`, the two pages of `proof/` named
"Level Up moment, eight steps of each film", `proof/film-measures.json` and `faults/film.txt`.

1. The page's folder and the schedule's shares as for the sweep's sheet (steps 1 to 4 above).
2. The asks: `DK_STEP=asks python3 assets-src/fx-levelup/film_check.py` writes `out/work/lu_film/<window>.asks.json`:
   the stills the measures are read from (the whole show with and without the paint, the ring alone, the sparks alone,
   each cut to a box) and three films a window (moving; Flashing off; Reduce Motion), each the entrance at true speed
   and then every step four times.
3. A window: `node src/world/effects/dev/levelup-still.mjs --window <window> --page out/work/lu_page --shares
   out/work/lu_page/shares.json --out out/work/lu_film/<window> --asks out/work/lu_film/<window>.asks.json`. The
   film's pictures go straight to ffmpeg (libx264, 60 a second); a window of an odd side gets one black column or row
   more (the upright phone's films are 1180 wide), said in `facts.json`.
4. The measures: `DK_STEP=measure DK_WIN=<window> python3 assets-src/fx-levelup/film_check.py`. It dies if a still
   without the paint differs between Flashing on and off, if a tile that claims paint equals its still without it, if
   the moving tile equals a calm one on the ring's step, or if on a measured step the paint adds more brightness to a
   pixel off the words than the words' brightest pixel has, or if a pixel a spark lit stands brighter than that pixel or
   darker than without the sparks. Everything else it writes is MEASURED and gated by nothing.
5. The page: `DK_MAIN=7e5612b0 DK_PARTS=bf1a49a1 DK_OUT=assets-src/fx-levelup/proof python3
   assets-src/fx-levelup/film_check.py`. The faults were written after the pages and cuts of the stills at 100 percent
   were looked at; no film was watched at speed by its maker.

Two runs of the films came before these and none of their films was sent. In the first (the sparks added light, their
strongest corner 0.9) step 4 died on the computer: the paint added 212 of 255 where sparks cross, the words' brightest
pixel being 181. In the second (the corner 0.6) it died on the upright phone at 189, and on the computer the picture
where sparks cross stood at 255, 235, 125. The cure was not the corner: the sparks are drawn as the lighter of the two
(`blendMode` `max` in `src/app/level-up-show.ts`), red first, the corner back at 0.9; step 4 now also dies if a pixel a
spark lit is brighter than the words' brightest pixel or darker than without the sparks.

In step 4 the pixel "the paint adds most to" is read with every part drawn; the sparks' own gate is read on the stills of
the sparks alone.

## The films made again for the sparks' longer light (Dec 6, 2026, 2:10 to 2:23 PM MT; the lead's working pick of 1:47 PM)

`LEVEL_UP.sparks.hold` 3 (src/world/effects/levelup.ts, commit 3c1171bf). Steps 3 and 4 above for the computer and the
upright phone, one window at a time, then the page under a NEW name and with its own faults and numbers:
`DK_WORD=", the sparks keeping their light longer" DK_TAG=longer-light DK_FAULTS=film-longer-light.txt DK_MAIN=7e5612b0
DK_PARTS=bf1a49a1 DK_OUT=assets-src/fx-levelup/proof python3 assets-src/fx-levelup/film_check.py`. The pages of
1:44 PM, `proof/film-measures.json` and `faults/film.txt` stand untouched. (As run, the DK_OUT word was left out: the
two pages and their numbers were written into assets-src/fx-greatsword/proof/ and moved here by `mv`, bytes untouched.) The cuts looked at were taken from the films
(`ffmpeg -i moving.mp4 -vf "select='eq(n,24)+eq(n,30)+eq(n,34)+eq(n,38)+eq(n,42)'" -vsync 0`): the stills were thrown
away once measured. The Reduce Motion films came out byte for byte the films of 1:44 PM (`cmp`), both windows.
