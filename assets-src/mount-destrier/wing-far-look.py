#!/usr/bin/env python3
"""A LOOK, NOT THE GAME: THE WING LAID BACK BESIDE THE FAR WING OF STAGE 3 (the lead, Dec 7, 2026, 3:18 AM MT: `one
proof sheet: ... and BACK beside the far wing of stage 3`). The far wing is cut nowhere and wired nowhere: it was
kept for stage 3 by the ruling of Dec 7, 12:28 AM MT, and stands here as the second look had it (wing-edge-look.py:
the take `original/t2_wing.png`, dimmed whole as a thing on the far side, under all of the rig).

  python3 assets-src/mount-destrier/wing-far-look.py            the cells of the sheet (scratch: out/work/rider/far/)
  python3 assets-src/mount-destrier/wing-far-look.py grid <out.png>   the same, enlarged, for the painter's eye

A cell: the rig laid by a script as the painter lays it (assets-src/rider/rigdraw.py), with the NEAR wing's CUT
frame of the key (wing/, as it stands) over the mane and under the cape and the knight, and the FAR wing under all
of it, on the palest floor of land 1 at the wide screen's own px a L. The far wing in each `way` of
wing-cut-marks.json, `farLook`: `forward`, where the second look laid it (the marks of wing-edge-marks.json, read
by name), and `back`, mirrored about its root and raised over the croup (a PICK of this look).
The script stops with NOT PROVEN unless every cell with the far wing differs from the cell without it and the cells
of the ways differ from each other. Writes the cells and far.json; nothing of the game is written.
"""
import importlib.util, json, math, os, shutil, sys, tempfile
import numpy as np
from PIL import Image


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
RIDER = os.path.join(ROOT, 'assets-src', 'rider')
sys.path.insert(0, RIDER)
sys.path.insert(0, HERE)
import rigdraw   # noqa: E402
import wingcut   # noqa: E402
spec = importlib.util.spec_from_file_location('contrast_pass', os.path.join(RIDER, 'contrast-pass.py'))
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)

cutmarks = json.load(open(os.path.join(HERE, 'wing-cut-marks.json')))
first = json.load(open(os.path.join(HERE, 'wing-marks.json')))
second = json.load(open(os.path.join(HERE, 'wing-edge-marks.json')))
closer = json.load(open(os.path.join(RIDER, 'proof', 'closer-built.json')))
lines = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
M = cutmarks['farLook']
RIG = rigdraw.RIG
dark = lines['edge_dark_rgb']['value']
LINE = (tuple(int(dark[i:i + 2], 16) for i in (1, 3, 5)), lines['edge_dark_L']['value'], lines['edge_dark_inside_L']['value'])
OUT = os.path.join(ROOT, 'out', 'work', 'rider', 'far')
tmp = tempfile.mkdtemp(prefix='wing-far-look-')

# the far take's pieces by the cut's own steps (its glow cut, its form shade, the rig's dark line), dimmed whole
take = first['takes']['far']
WAYS = {}
for way, w in M['ways'].items():
    marks = dict(take=take['file'], pieces=take['pieces'], piecePadPx=cutmarks['piecePadPx'], takePxPerL=first['takes']['near']['pxPerL'] / take['shareOfNear'],
                 share={n: 1 for n in take['pieces']}, glowCutPx=cutmarks['glowCutPx'], form=cutmarks['form'], cast=cutmarks['cast'],
                 root={n: take['root'].get(n, [0, 0]) for n in take['pieces']}, mirror=bool(w.get('mirror')))
    P = wingcut.pieces_of(HERE, marks, LINE)
    for state in M['states']:
        p = P[state]
        pic = p['wing'].copy()
        pic[..., :3] *= np.array(second['shade']['farRgb'])
        path = os.path.join(tmp, f'{way}-{state}.png')
        Image.fromarray(wingcut.as8(pic), 'RGBA').save(path)
        rigdraw._frames[f'look/far-{way}-{state}'] = (path, list(p['root']), p['own'])
    WAYS[way] = dict(w, fromWithersL=second['far']['fromWithersL'], turnDeg={g: second['far']['gaitTurnDeg'][g] for g in ('halt', 'gallop')}) if w.get('asTheSecondLook') else w


def lay(size, origin, px, key, state, way):
    """The rig with the near wing's cut frame of `state` (None: no wing at all) and the far wing in `way` (None: none)."""
    canvas = Image.new('RGBA', size, (0, 0, 0, 0))
    plain = rigdraw.layer
    gait = 'halt' if key in RIG['halt'] else 'gallop'
    if state and way:
        w = WAYS[way]
        at = (RIG['states'][key]['withers'][0] + w['fromWithersL'][gait][0], RIG['states'][key]['withers'][1] + w['fromWithersL'][gait][1])
        plain(canvas, origin, px, f'look/far-{way}-{state}', at, math.radians(w['turnDeg'][gait]))

    def watched(cv, org, p, n, a, r=0.0):
        plain(cv, org, p, n, a, r)
        if state and n.startswith('mount-destrier/edge-mane'):
            plain(cv, org, p, f'mount-destrier/wing-{state}-horse-{key}', (0, 0), 0.0)
    rigdraw.layer = watched
    try:
        rigdraw.rig(canvas, origin, px, key, mane=0, tail=0, cape=0, edge=True, hang=key in RIG['halt'], cape_edge=not C.BARE)
    finally:
        rigdraw.layer = plain
    return np.array(canvas)


def lin(rgb):
    c = rgb.astype(float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


win = closer['windows'][M['window']]
px, b = win['drawnPxPerL'], M['boxL']
floors = C.build_floors(px)
size, origin = (floors[0][1].shape[1], floors[0][1].shape[0]), floors[0][2]
window = (slice(int(round(origin[1] + b[1] * px)), int(round(origin[1] + b[3] * px))), slice(int(round(origin[0] + b[0] * px)), int(round(origin[0] + b[2] * px))))
if window[0].start < 0 or window[1].start < 0 or window[0].stop > size[1] or window[1].stop > size[0]:
    sys.exit('NOT PROVEN: the cut leaves the patch')
palest = max(floors, key=lambda f: float(lin(f[1][window]).mean()))
ground = C.shadow(palest[1].astype(float), origin, px)
cells, facts = {}, dict(note='MADE BY assets-src/mount-destrier/wing-far-look.py. A LOOK laid by a script, not the game: the near wing\'s cut frames beside the far wing of stage 3 (cut nowhere).',
                        window=win['name'], pxPerL=px, boxL=b, floor=palest[0], cells=[])
for key in M['keys']:
    for state in M['states']:
        got = {way: C.over(ground.astype(float), lay(size, origin, px, key, state, way))[window] for way in [None] + list(WAYS)}
        names = list(got)
        for i, a in enumerate(names):
            for c in names[i + 1:]:
                if np.array_equal(got[a], got[c]):
                    sys.exit(f'NOT PROVEN: {key} {state}: the cell {a} equals the cell {c}')
        for way, pic in got.items():
            cells[(key, state, way or 'none')] = pic
            seen = int((np.abs(pic.astype(int) - got[None].astype(int)).max(-1) > 0).sum())
            facts['cells'].append(dict(file=f"{key}-{state}-{way or 'none'}.png", key=key, state=state, far=way or 'none', pixelsTheFarWingChanges=seen))

if len(sys.argv) > 2 and sys.argv[1] == 'grid':
    t = M['times']
    rows = [np.concatenate([cells[(key, state, way)] for way in ['none'] + list(WAYS)], 1) for key in M['keys'] for state in M['states']]
    im = Image.fromarray(np.concatenate(rows, 0), 'RGB')
    im.resize((im.width * t, im.height * t), Image.NEAREST).save(sys.argv[2])
else:
    _removes_nothing(OUT, ignore_errors=True)
    os.makedirs(OUT)
    for (key, state, way), pic in cells.items():
        Image.fromarray(pic, 'RGB').save(os.path.join(OUT, f'{key}-{state}-{way}.png'))
    json.dump(facts, open(os.path.join(OUT, 'far.json'), 'w'), indent=1)
    print(len(cells), 'cells in', os.path.relpath(OUT, ROOT))
shutil.rmtree(tmp)
