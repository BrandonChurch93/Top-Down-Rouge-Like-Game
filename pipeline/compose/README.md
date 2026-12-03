# pipeline/compose/: the build's own composed files (every one NOT APPROVED)

Lent to screens_helper_2 (G2) by the lead (mail of Dec 3, 2026, 6:11 AM MT). The manager's BUILD-27 rules the
place: nothing is laid, changed, moved or removed under `research/`. The planning's composer
(`research/round7/compose/`) is run where it stands and writes nothing there; what the build lays goes here.

The word: a composed file of `research/round7/compose/layouts/` is "the planning's one". A file here is the
build's own: Brandon has not seen it, and it carries `not_approved` in its name.

| Here | Holds |
| --- | --- |
| `lay.py` | The one command. It puts the composer on the path (no bytecode written), lays the moments of `moments/<screen>.py` over the planning's module by import, and writes `layouts/<screen>/`. The painted art is the planning's own library, `research/round7/compose/art/artlib.py` (on main since 5e88c7a7): each piece is cut out of the repo's git objects at the revision the index names. The picture cache `dk/art.py` would write beside the composer goes to `--cache`, a folder outside the repo (default `/tmp/dk-compose-cache/real`); the layout names each picture `art/cache/<id>.webp` all the same. `--prove` rebuilds the planning's moments and compares each file with `origin/main`'s, byte for byte. `--tool <copy> --render <folder>`, both outside the repo, draws the pictures (the copy holds `art/`). |
| `moments/<screen>.py` | The build's moments of a screen: `more(mod)` gives the list; `build(mod, S, m)`, where it stands, lays a moment the planning's module has no state for, by the library's own parts. The planning's `screens/<screen>.py` stays byte-equal to main. |
| `layouts/<screen>/` | Every new composed file, `<moment>_<shape>[_t125 or _t150].json`, the moment's id holding `not_approved`. No file here stands over one of the planning's. |

    python3 -B pipeline/compose/lay.py title --prove      # the gate: the planning's files rebuild equal
    python3 -B pipeline/compose/lay.py title              # lay the build's moments, lint them

Needs Python 3 with Pillow, numpy and scipy (the art library's), `references/kit/` and
`research/round7/compose/art/` checked out, and `origin/main` fetched for `--prove`. In a partial clone git
fetches each source picture as the library asks for it, by its path. A screen is laid here only after `--prove`
says 0 differ for it. After a run `git status` shows nothing of `research/`.

The stand-in art library (`standin/`, COMPOSER 1 to 3) is gone: it stood until the planning's `art/` landed, and
every screen it carried rebuilds equal with the real one (the table below).

## The gate with the real art (MEASURED Dec 3, 2026, main 5e88c7a7)

`python3 -B pipeline/compose/lay.py <screen> --prove`, three Text sizes, four shapes: the planning's moments
rebuilt here and each file compared with `origin/main:research/round7/compose/layouts/<screen>/`.

| screen (module) | the planning's files | byte-equal | equal but for the root of a path | differ |
| --- | --- | --- | --- | --- |
| title | 84 | 84 | 0 | 0 |
| main_menu | 219 | 207 | 12 | 0 |
| loadout | 57 | 21 | 36 | 0 |
| stable | 108 | 84 | 24 | 0 |
| outfitter | 99 | 75 | 24 | 0 |
| store | 182 | 182 | 0 | 0 |
| codex_armoury | 66 | 66 | 0 | 0 |
| codex_bestiary | 108 | 108 | 0 | 0 |
| settings | 302 | 302 | 0 | 0 |
| packs | 84 | 84 | 0 | 0 |
| pack_page | 168 | 168 | 0 | 0 |
| save_notices | 84 | 60 | 24 | 0 |
| import_save | 72 | 48 | 24 | 0 |
| delete_save | 24 | 0 | 24 | 0 |
| all 14 | 1657 | 1489 | 168 | 0 |

"Equal but for the root of a path": the module names a picture from the planning machine's root
(`/home/user/workspace/tdr_r6/` or `/home/user/workspace/r6_drafts/`) and main's file names the same picture
from the repo root; nothing else differs (main_menu: the seal's `icon` of the 12 `view_victory_*`; loadout,
stable, outfitter, save_notices, import_save, delete_save: the `ref` line). UNKNOWN: by what step the planning's files took the repo-root form.

The cache: the 14 runs wrote 328 pictures to `/tmp/dk-compose-cache/real`; by sha256 328 are equal to
`research/round7/compose/art/CACHE-SHA256.txt` (807 listed), 0 differ, 0 are not listed there. The other 479
listed pictures are of screens not run here.

## What the build has laid (every file NOT APPROVED)

| screen | moment | files | for |
| --- | --- | --- | --- |
| main_menu | `cannot_save_not_approved`, `cannot_save_saved_not_approved`, `other_tab_not_approved` | 36 | O88: the storage banner; the other tab's banner over the early menu, read-only, LEVEL SELECT in its iron face |
| title | `returning_other_tab_not_approved`, `returning_cannot_save_not_approved`, `first_ride_other_tab_not_approved` | 36 | O88: the other-tab notice, the storage notice; the other tab's banner on a first launch, RIDE disabled (H6) |
| stable | `stall_turned_not_approved` | 12 | O76: the placeholder `TURNED` in the mount's own box |
| outfitter | `look_turned_not_approved` | 12 | O76: the library's `on_plinth(owed='TURNED')`, the form of the Store's `preview_turned` |
