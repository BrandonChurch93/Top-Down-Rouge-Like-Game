# A stand-in for the composer's `art/` (NOT APPROVED; not the art indexer's library)

Written Dec 3, 2026 by screens_helper_2 (G2). STAND-IN: it goes the hour the real `art/` of the composer
(artlib.py, art_index.json) is in the repo.

Why: MEASURED, `research/round7/compose/art/` is in no tree of origin/main, so every screen module that draws
painted art stops with `No module named 'artlib'`. The lead's ruling (5:40 AM MT): a stand-in index for one screen
at a time, taken ONLY if every composed file of that screen rebuilds byte-equal to main.

What it is: `artlib.py` answers `index()` from `standin_index.json` and gives an empty picture for `piece()`. It
knows no picture. The index holds, for the ids a proven screen uses, the one thing a layout reads of a picture:
its pixels wide and high (`size`), and for a picture stated by its shape alone the long side the cache keeps
(`long`). Each value is FITTED from the planning's own composed files of main, not read from a picture
(`ratio_interval`, `proof`). A `size` of null stands for a picture whose shape no proven layout reads.
`../lay.py` puts it before the composer and writes no cache: the name `art/cache/<id>.webp` goes into the layout
as on main, and the picture's pixels are told to the composer in memory.

The gate, MEASURED Dec 3, 2026 with `python3 -B pipeline/compose/lay.py <screen> --prove` on the composer as it
stands on main b636686e (three Text sizes, four shapes):

| screen | the planning's files | byte-equal | equal but for the root of a path | differ |
| --- | --- | --- | --- | --- |
| title | 84 | 84 | 0 | 0 |
| main_menu | 219 | 207 | 12 | 0 |
| loadout | 57 | 21 | 36 | 0 |
| stable | 108 | 84 | 24 | 0 |

"Equal but for the root of a path": the module names a picture from the planning machine's root
(`/home/user/workspace/tdr_r6/` or `/home/user/workspace/r6_drafts/`) and main's file names the same picture from
the repo root; nothing else differs. main_menu: the 12 `view_victory_*`, the seal's `icon` (the row `seal` of
`parts/parts.json`). loadout: the `ref` line of 36 files (`screens/loadout.py` `R6`); stable: the `ref` line of 24. UNKNOWN: by what step the
planning's files took the repo-root form.

Not through the gate (MEASURED the same way, nothing laid for them): outfitter 99 differ; store 36 equal, 146
differ. Their pictures' sizes and foot shares are not fitted yet.

Fitted for loadout: the knight's source is 792 by 543 (171 knight pictures of the 57 files; title and main_menu
rebuilt again with it), and each of nine mounts has the one whole-pixel size under which its 11 distinct head
crops come out as on main.

Fitted for stable: the Wingless Drake's foot share (811 of 960; its source's own size is UNKNOWN, the entry's
`proof` says what is proven of it) from its three figure boxes of main; the two stage paintings main names
(`mutation_fire_blazing_hooves`, `mutation_steel_forged_plate`) are longer than 640 px and their shape is read
by no layout. The other eight mounts stand in the stall as on main with the sizes loadout gave and no foot share.

New composed files made with it (`../layouts/`, each NOT APPROVED; none stands over a planning file):

- `main_menu/cannot_save_not_approved_*` (12) and `cannot_save_saved_not_approved_*` (12): OWED O88, the storage
  banner on Main (exact rules H7), over the early menu and over Main with a ride saved.
- `title/returning_other_tab_not_approved_*` (12): OWED O88, the other tab's notice on the Title (H6).
- `title/returning_cannot_save_not_approved_*` (12): the storage banner on a returning Title (H7).
- `stable/stall_turned_not_approved_*` (12): OWED O76, the Stable's stall with the mount turned one step. It is
  `stall_save_a` of the planning with one element changed: the mount's picture gives its box to the library's
  placeholder `TURNED`, the one the Store's `preview_turned` lays (`../moments/stable.py` `build`). MEASURED: lint
  PASS; drawn on a copy outside the repo at the three Text sizes on the four shapes, tool exit 0, 0 MISS lines;
  the files of that run equal the ones here; two pictures looked at (the computer at 100%, the upright phone at
  150%): the marked box in the stall between the arrows, under the name plate, nothing over anything.

For each of the first 48, MEASURED: the composer's lint (`dk.measure --fit-layout`) PASS; the 48 are byte-equal to the 48 laid
in a scratch copy before the move (rendered there at the three Text sizes on the four shapes, 0 MISS lines; the
same at the two ends and the middle of the knight's proven interval). After the move one moment was drawn again
with `lay.py --tool <copy> --render` (12 pictures, tool exit 0, 0 MISS lines). The pictures are not in the repo:
the stand-in draws no rider, so they are not the screen as Brandon would see it. Owed: a render with the real `art/`.
