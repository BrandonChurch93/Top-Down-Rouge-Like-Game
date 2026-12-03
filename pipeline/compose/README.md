# pipeline/compose/: the build's own composed files (every one NOT APPROVED)

Lent to screens_helper_2 (G2) by the lead (mail of Dec 3, 2026, 6:11 AM MT). The manager's BUILD-27 rules the
place: nothing is laid, changed, moved or removed under `research/`. The planning's composer
(`research/round7/compose/`) is run where it stands and writes nothing there; what the build lays goes here.

The word: a composed file of `research/round7/compose/layouts/` is "the planning's one". A file here is the
build's own: Brandon has not seen it, and it carries `not_approved` in its name.

| Here | Holds |
| --- | --- |
| `lay.py` | The one command. It puts the composer on the path (no bytecode, no picture cache written), lays the moments of `moments/<screen>.py` over the planning's module by import, and writes `layouts/<screen>/`. `--prove` rebuilds the planning's moments and compares each file with `origin/main`'s, byte for byte. `--tool <copy> --render <folder>`, both outside the repo, draws the pictures. |
| `moments/<screen>.py` | The build's moments of a screen: `more(mod)` gives the list; `build(mod, S, m)`, where it stands, lays a moment the planning's module has no state for, by the library's own parts. The planning's `screens/<screen>.py` stays byte-equal to main. |
| `layouts/<screen>/` | Every new composed file, `<moment>_<shape>[_t125 or _t150].json`, the moment's id holding `not_approved`. No file here stands over one of the planning's. |
| `standin/` | The stand-in for the painted art's library, which is in no tree of main, and its gate (`standin/README.md`). |

    python3 -B pipeline/compose/lay.py title --prove      # the gate: the planning's files rebuild equal
    python3 -B pipeline/compose/lay.py title              # lay the build's moments, lint them

Needs Python 3 with Pillow, `references/kit/` checked out (the kit's list and its pictures), and `origin/main`
fetched for `--prove`. A screen is laid here only after `--prove` says 0 differ for it.
