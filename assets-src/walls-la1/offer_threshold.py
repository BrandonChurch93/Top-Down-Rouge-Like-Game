"""THE THRESHOLD OF THE TWO GATES' CUT, WORN: AN OFFER FOR A SHEET ALONE (row O1362 of work/OWED.md; the lead's mail of
Dec 5, 2026, 12:15 AM MT: "the walls threshold of the gates cut: toned toward the walls own stone and its near edge
broken, for the look sample of Phase 3").
  python3 assets-src/walls-la1/offer_threshold.py <a folder under out/>
  python3 assets-src/walls-la1/offer_threshold.py <a folder under out/> --as-it-was
(--as-it-was, for the forty-ninth sheet: the pieces AS THEY WERE BEFORE THE CUT, make.WORN None for one build, written
under out/ in the same way; asserted there: the six pieces that differ are the same bytes as git holds of them at BEFORE,
the last sha before the cut.)
THIS SCRIPT CUTS NOTHING OF THE GAME: it sets make.WORN to PICK below for one build, makes the pieces again and
writes ONLY the files that differ from the kept ones, with offer.json, into the folder it is given. No take: every px
is the kept take's own (original/wall_run_top_t1.png) or drawn by script.
SINCE THE CUT (the lead's ruling of Dec 6, 2026, 11:13 PM MT on the forty-eighth sheet) make.py's own WORN holds the
ruled pick and the kept pieces are worn: the upper gate as PICK below, the lower gate its hue and saturation alone
(make.WORN['iron_near']). This script still makes the forty-eighth sheet's offer, both gates by PICK, as the record
of that sheet; against the kept pieces of today it differs at the lower gate alone (the light and the grain there).
When the sheet was made make.WORN was None and six files differed.
WHAT MOVES: (1) BOTH GATES: every px of the threshold goes PICK['hue'], PICK['sat'] and PICK['light'] of the way from
the threshold's own middle hue, saturation and light to those of the wall's stone on the two piers' faces beside the
way (past 1: past the wall's, for the shade that lies on the threshold greys it again), and a px darker than the
threshold's middle keeps PICK['grain'] times its dark (the stains the walk's top lost). (2) THE UPPER GATE ALONE
(the lower gate's iron stands on its near edge): the near edge is broken; in a bite lies the ground in the wall's
own shade, and the step's dark follows the bites.
THE PICKS of this offer stand in PICK below and nowhere else; none is a number of the game."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make  # noqa: E402

PICK = {'hue': 1.0, 'sat': 1.6, 'light': 0.45, 'grain': 2.0, 'bite_px': 16, 'bite_wide_px': (9, 46), 'wide_part': 0.65, 'bite_share': 0.55, 'inset_px': 5, 'salt': 'walls-la1 threshold worn'}

# What may differ from the kept pieces: the upper and the lower run, whole and in pieces, and the two json files.
MAY = ('run_top', 'run_low', 'make.json', 'part.json')


# The last sha before the cut of Dec 6, 2026 (the hand-in the cut was made over): what `--as-it-was` is held to.
BEFORE = 'aa7a56e94bc7d9168baa6a36df03a1cd775a57a1'


def build(pick=None, as_it_was=False):
    """The pieces with the threshold worn by PICK (or `pick`), or, `as_it_was`, not worn at all: name to bytes, as
    make.build() gives them."""
    was = make.WORN
    make.WORN = None if as_it_was else dict(PICK if pick is None else pick)
    try:
        return make.build()
    finally:
        make.WORN = was


def main():
    folder = os.path.abspath(sys.argv[1])
    assert os.sep + 'out' + os.sep in folder + os.sep and not folder.startswith(HERE), 'an offer is written under out/ alone'
    os.makedirs(folder, exist_ok=True)
    for n in os.listdir(folder):
        if n.endswith('.png') or n.endswith('.json'): os.remove(os.path.join(folder, n))
    as_it_was = '--as-it-was' in sys.argv[2:]
    out = build(as_it_was=as_it_was)
    differ = {}
    for n, data in sorted(out.items()):
        kept = os.path.join(HERE, n)
        if os.path.exists(kept) and open(kept, 'rb').read() == data: continue
        assert n.startswith(MAY), n
        open(os.path.join(folder, n), 'wb').write(data)
        if n != 'make.json': differ[n] = hashlib.sha256(data).hexdigest()
    kept_part, made_part = json.load(open(os.path.join(HERE, 'part.json'))), json.loads(out['part.json'])
    kf, mf = {f['name']: f for f in kept_part['frames']}, {f['name']: f for f in made_part['frames']}
    assert kf.keys() == mf.keys()                                             # no frame more, none less
    facts = {'part': {'frames': len(mf), 'frames_added': 0, 'moved': {n: sorted(k for k in set(kf[n]) | set(mf[n]) if kf[n].get(k) != mf[n].get(k)) for n in kf if kf[n] != mf[n]},
                      'else_moved': sorted(k for k in kept_part if k != 'frames' and kept_part[k] != made_part.get(k))}}
    px = {}
    for n in differ:
        if not n.endswith('.png'): continue
        a, b = np.asarray(Image.open(os.path.join(HERE, n)).convert('RGBA')).astype(int), np.asarray(Image.open(os.path.join(folder, n)).convert('RGBA')).astype(int)
        assert a.shape == b.shape, (n, a.shape, b.shape)                      # no piece changes its size
        d = np.abs(a - b).max(axis=2) > 0
        cols, rows = np.nonzero(d.any(axis=0))[0], np.nonzero(d.any(axis=1))[0]
        px[n] = {'size_px': [int(a.shape[1]), int(a.shape[0])], 'px_that_differ': int(d.sum()), 'columns_px': [int(cols.min()), int(cols.max())], 'rows_px': [int(rows.min()), int(rows.max())],
                 'alpha_px_that_differ': int((a[..., 3] != b[..., 3]).sum())}
    made = json.loads(out['make.json'])
    if as_it_was:
        # Held to git: each piece that differs from today's is, byte for byte, the piece of BEFORE.
        import subprocess
        for n in differ:
            got = subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'show', f'{BEFORE}:assets-src/walls-la1/{n}'], cwd=os.path.dirname(os.path.dirname(HERE)), capture_output=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
            assert got.returncode == 0 and hashlib.sha256(got.stdout).hexdigest() == differ[n], n
        facts['as_it_was'] = {'before': BEFORE, 'the_pieces_that_differ_are_the_same_bytes_as_git_holds_at_before': True}
    facts['differ'] = px
    facts['worn'] = {'run_top': made['run_top']['gate']['way'].get('worn'), 'run_low': made['run_low']['gate']['way'].get('worn')}
    json.dump({'made': 'python3 assets-src/walls-la1/offer_threshold.py <folder>' + (' --as-it-was' if as_it_was else ''), 'pick': None if as_it_was else {k: (list(v) if isinstance(v, tuple) else v) for k, v in PICK.items()}, **facts,
               'files_made': len(out), 'files_that_differ_from_the_kept': differ}, open(os.path.join(folder, 'offer.json'), 'w'), indent=2)
    print(f'offer threshold: {len(out)} files made, {len(differ)} differ from the kept: {", ".join(sorted(differ)) or "none"}')


if __name__ == '__main__':
    main()
