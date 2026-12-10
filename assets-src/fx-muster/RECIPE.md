# Recipe: the pale band of the Muster Line (`fx-muster`): a sheet of trials by code, no picture generated

Kept by effects_painter (Q7). Every claim below is MEASURED on the files of this folder unless it says otherwise.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

NO TAKE: nothing here was generated; the band is laid by code. Nothing of this folder is loaded by the game.

## What it is for

The Warlord's card W4, Muster Line (`game-plan/ENEMIES-bosses.md` l.519 to l.528): "the pale wash joins them into one unbroken band" (l.524). The scene will list a side's row as an item `burst`, look `muster.band`, form `live` (the scene builder's answer of Dec 6, 2026, 4:15 PM MT): `x`, `y` the capsule's middle at the gap, `x2`, `y2` its middle at the wall, `size` its radius, `angle` the march's way, `t` the share of the march run; listed after every danger mark of the ground and before every body. Until a painter answers that line the scene lists a plain live danger capsule.

## What is here

- `muster_sheet.py`: makes the pages of `proof/` from stills and PROVES on the stills what the pages say (its head says what and how).
- `proof/Dusk Knight - The pale band of the Muster Line, today beside three looks, ... - main 7e5612b0 - 2708x1745.png`: four pages (the palest paving at 0.06, 0.3 and 0.45 of the march; the darkest floor at 0.3).
- `proof/muster-band-measures.json`: every figure of the pages, the stills' sha256, the marks painter's tool's sha256.
- `faults/muster-band.txt`: my own list of faults, written after looking, by the kinds of `kit/FAULTS.md`.

## How the stills were made (they are not kept: `out/` is no part of the repo)

From the repo's root, the tree at 0ef187d9 and the dev files of the commit that holds this recipe (`src/world/effects/dev/muster.ts`, `dev.ts` `musterHere`, `still.mjs --muster`), over a pack of the game's sheets (`out/work/pack_t53/assets`, the pack of T53's first head):

    node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --out out/work/mu_p --muster 300 --musterway 1.3 --mustergap 1.2 --mustershares 0.06,0.3,0.45 --mustershows none,mark,today,B,Ag,Bg,Cg --packed out/work/pack_t53/assets
    node src/world/effects/dev/still.mjs --windows wide --level 1.1 --zoom 0.75 --out out/work/mu_d --muster 300 --musterway 1.3 --mustergap 1.2 --mustershares 0.3 --mustershows none,mark,today,B,Ag,Bg,Cg --packed out/work/pack_t53/assets
    python3 assets-src/fx-muster/muster_sheet.py 7e5612b0fc7f53c9d56addfdd78797b7e3e184ee <the marks painter's read-through.mjs of 8be4552e> "the palest paving=out/work/mu_p:level 1.5" "the darkest floor=out/work/mu_d:level 1.1"

Seed 20261202, tick 300, the computer's window 1920x1080, the view at 0.75 (`field_zoom_start`, by name): 106.67 px a L. `--musterway` and `--mustergap` are the page's own (the march's way in radians and where the aisle's middle lies across it, in L); they are no numbers of the game.

## The stand-in, said plainly

(Since Dec 8, 2026 the page's row is laid by `src/world/effects/dev/muster-row.ts`, the rules' lines as they stand since de73a091: see the last section. The sheets above it in this folder were made on the row as it stood before, drawn in from the wall.)

No main lists the row. The dev page copies the rules' `rowOf` (`src/sim/boss/warlord.ts`) line for line round the knight on open floor: a ring of `boss_arena_radius_L`, the row `deep_L` deep and the aisle `wide_L` wide of the kit's card W4, all by name. It lays two stand-in hazards (the rules' own capsule a side, live) with a printed Stampede box a side, drawn by the marks' painter of this tree. There is NO ring wall (the far ends are round where the game's are cut at the wall), NO guards stand in the row, and the marks are this tree's.

## The looks

- A: flat pale steel (`REACH.colour`, the effects' other held light), both long edges soft.
- B: pale steel, strong at the front and fading to the back.
- C: as B in the danger palette's bright colour.
- "on the capsule's own ground": from the aisle's edge (the end at the gap SQUARE), the capsule's own depth, its far end round.
- "grown": the front by the marks' outset (`mark_paint_outset_L`, read from the marks' numbers), the end at the gap as far as the inside of the mark's dark edge and pale edge (the marks' own `widths`), the back not at all.

Every strength, share and count of layers of the trials is in `src/world/effects/dev/muster.ts`, `MUSTER_TRIAL`: a trial's, PICKS of mine until the lead rules; none is a number of the plan.

## Found while making it

Where the rules cut a side's capsule to a disc (a side too short for the row: the first ticks at the wall, or the short side beside a gap far to one side) the item's two places are one and say no way out from the gap. ASKED of the scene's builder: `value` 1 or -1 on the item: the way out = (-sin, cos) of `angle` times `value`.

## The band as built (Dec 6, 2026, after the lead's ruling of 4:51 PM MT: look B, grown)

The game's own line is `src/world/effects/muster.ts` (`musterBand`, named by `installEffects` for `burst`, `muster.band`, `live`). The proof sets it beside the sheet's look B grown and the two marks alone, on the same stand-in row; no take, and no page of the sheet is made again.

From the repo's root, main d76bc4f5 merged in the tree, the pack of T53's first head:

    node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --out out/work/mu_g --muster 300 --musterway 1.3 --mustergap 1.2 --mustershares 0.06,0.3,0.45 --mustershows none,mark,Bg,game --packed out/work/pack_t53/assets
    node src/world/effects/dev/still.mjs --windows wide --level 1.1 --zoom 0.75 --out out/work/mu_gd --muster 300 --musterway 1.3 --mustergap 1.2 --mustershares 0.3 --mustershows none,mark,Bg,game --packed out/work/pack_t53/assets
    python3 assets-src/fx-muster/muster_built.py d76bc4f5fa369c3bba11f42389b0def180772ee1 <read-through.mjs of the marks painter's 8be4552e> "the palest paving=out/work/mu_g:level 1.5" "the darkest floor=out/work/mu_gd:level 1.1"

`game` hands the item the scene will list to the painter the register answers for the scene's own words (`lookFor`), in the page, where the packs are entered. The measures are `muster_sheet.py`'s own (`measure`, `read_through`), read from the drawn stills; `proof/muster-built-measures.json` holds them and each still's sha256. The stills are not kept.


## The page's row after the new rowOf (Dec 8, 2026; the lead's order of 9:04 AM MT; no take, nothing of the game moved)

- Why: the rules lay the row's far tip ON the wall since de73a091 (the lead's ruling of Dec 8, 6:12 AM MT); the page's stand-in still drew it in to touch the wall from inside, so a sheet of the band made from the page ended short of the game's. The lead, 9:04 AM: "Its four lines go after the new rowOf in your next hand-in over the joined main, ONE sha, with stills of both and the offset measured on the drawn picture, and a check that fails first where one can hold it. Until then no new sheet of the band is made from that page without the line on its face that the row ends short of the games."
- What: `src/world/effects/dev/muster-row.ts` (`musterRow`), a copy of `rowReach` and `rowOf` of `src/sim/boss/warlord.ts` with the names turned; `dev.ts` `musterHere` asks it once. PICK, one line more than the four ordered: the reach along the march is the rules' too (the row no nearer the start wall than its own depth); it tells only in the first tenth or so of the march. To undo: the lines as they stood, `git show 7b2298f8:src/world/effects/dev/dev.ts`, musterHere.
- The check: `tests/world/effects/muster-dev-row.test.ts` reads the rules' lines out of their own file and holds each against the copy, and holds the far tip on the wall on both sides at every share shown. FAILING FIRST, MEASURED with the lines as they stood set into the file: 4 failed, 1 passed ("share 0.02 gap 0 side 1: the far tip: expected 1.0958 to be close to 1.1940"); with this file: 5 passed. The day the rules move, the check turns red and the copy is moved after them.
- The stills of both (scratch, `out/` is no part of the repo; 17 s a ride, about 37 MB each), the darkest floor, the computer, two shares of the march, each row four ways:

      node src/world/effects/dev/still.mjs --windows wide --level 1.1 --muster 300 --musterway 1.3 --mustergap 1.2 --mustershares 0.3,0.62 --mustershows none,mark,today,game --packed public/assets --out out/work/mr_old     (muster-row.ts holding the lines as they stood, laid back after and compared byte for byte)
      node src/world/effects/dev/still.mjs  ... the same ...  --out out/work/mr_new     (this tree)
      DK_MAIN=<main> DK_HEAD=<head under this commit> python3 assets-src/fx-muster/muster_row.py

  The `old` ride was made twice, once with the page's lines as they stood in `dev.ts` and once with them set into `muster-row.ts`: MEASURED equal px for px on all eight stills.
- What the script proves on the stills before it writes (it stops otherwise): the stills with no row and with the marks alone are equal px for px before and after; the stills of the row differ; the offset of the drawn far tip from the wall (0 wanted) is within 1 px after and was short before at the share shown; the near tip did not move; the band's far end moved as the capsule's. The wall is not drawn on this page: where it would stand is counted from the ring's middle the page says and `boss_arena_radius_L` by name, and is the dotted line of the sheet, the sheet's own.
- MEASURED (`proof/muster-row-measures.json`), the far tip less the marks' outset less the wall: at 0.3 of the march -11.42 and -11.21 px before, -0.04 and +0.2 px after; the far tip moved 11.4 px, the band's far end 11.29 and 11.4 px, the near tip 0.0. At 0.62 of the march (where the old rule's draw-in was small): -0.16 and -0.41 px before, +0.37 and +0.29 px after. Px that differ before and after at 0.3: no row 0, the marks alone 0, the capsule 9,667, the band 16,514.
- Read with care: the printed capsule (`today`) is the scene's way of printing a hazard, grown by `mark_paint_outset_L`, so its PRINT stands that far past the wall line when its tip is on the wall; the game cuts it at the wall, the page has no wall. The band's round end stands inside the line, as built.
- From this commit a new sheet of the band made from the page needs no line that the row ends short of the game's. It still says on its face that the page draws no wall and no guards.
