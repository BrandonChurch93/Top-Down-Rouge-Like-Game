# A stand-in for `art/` (NOT APPROVED; not the art indexer's library)

Written Dec 3, 2026 by screens_helper_2, the composer's owner by the lead's mail of 5:22 AM MT. STAND-IN: it goes
the hour the real `research/round7/compose/art/` (artlib.py, art_index.json) is in the repo.

Why: MEASURED, `research/round7/compose/art/` is in no tree of origin/main (5228ca74), so every screen module that
draws painted art stops with `No module named 'artlib'`. The lead's ruling (5:40 AM MT): a stand-in index for one
screen at a time, taken ONLY if every composed file of that screen rebuilds byte-equal to main.

What it is: `artlib.py` answers `index()` from `standin_index.json` and gives an empty picture for `piece()`. It
knows no picture. The index holds, for the ids main_menu and title use, the one thing a layout reads of a
picture: its width to its height (`size`), and whether the source is longer than 640 px (`long`). Each ratio is
FITTED from main's own composed files, not read from a picture: the interval of ratios under which every box of
that picture in main's files comes out as it stands there (`ratio_interval`, `proof`). The value used is inside
the interval. A `size` of null stops a layout that asks for it (no guess).

The gate, MEASURED Dec 3, 2026 (tool as on main, `--no-render`, compared with `cmp` to origin/main):

| screen | files of main | byte-equal | note |
| --- | --- | --- | --- |
| title | 84 (28 at each of 100%, 125%, 150%) | 84 | |
| main_menu | 219 (73 at each size) | 207 with `parts/parts.json` as committed; 219 with the one row below | the 12 `view_victory_*` |

The 12 `view_victory_*` files of main name the seal's picture `references/kit/parts/redraw/seal.seal.png`; the
row `seal` of `parts/parts.json` on main names it `/home/user/workspace/tdr_r6/references/kit/parts/redraw/seal.seal.png`,
and `screens/_title_parts.py` `kit_file` writes the row's `file` as it stands. One line differs in each of the 12
(the `icon` path), nothing else. With the row's `file` written from the repo root all 219 are byte-equal. UNKNOWN:
which form the row had when the 12 were composed. No new file here draws the seal.

New composed files made with it (each NOT APPROVED, and so named; none stands over a file of main):

- `layouts/main_menu/cannot_save_not_approved_*` (12) and `cannot_save_saved_not_approved_*` (12): OWED O88, the
  storage banner on Main (exact rules H7), over the early menu and over Main with a ride saved.
- `layouts/title/returning_other_tab_not_approved_*` (12): OWED O88, the other tab's notice on the Title (H6).
- `layouts/title/returning_cannot_save_not_approved_*` (12): the storage banner on a returning Title (H7).

For each, MEASURED: the tool's lint (`python3 -m dk.measure --fit-layout`) PASS; rendered at the three Text sizes
on the four shapes, `make.py` says PASS with 0 MISS lines; and the file is the same at the two ends and the
middle of the knight's proven interval (48 builds, 0 move). The pictures are not in the repo: the stand-in
draws no rider, so they are not the screen as Brandon would see it. Owed: a render with the real `art/`.

How it was run (paths of the machine it ran on): a scratch copy of the tool with this folder's two files as
`art/artlib.py` and `art/standin_index.json`, `kit` a link to `references/kit`, and `DK_REPO` a folder that
holds the repo's top entries. `prove.sh <module>` rebuilds at the three sizes and compares with main;
`render_new.sh <module> <moment>...` renders the new moments.
