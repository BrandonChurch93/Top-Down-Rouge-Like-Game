#!/usr/bin/env python3
"""
HOLY STAGE 3: WHAT A CUT OF THE LOOK'S THIRD COLUMN WOULD HOLD IN PICTURE MEMORY. NOTHING IS CUT INTO THE GAME,
NOTHING WIRED: scratch frames, scratch packs (the lead, Dec 7, 2026, 5:54 AM MT: `MEMORY FIRST: state what a cut
of column 3 would hold (each new picture: pixels wide and high, the count of frames, the megabytes at 4 bytes a
pixel)`).

  python3 assets-src/mount-destrier/holy-three-memory.py     scratch under out/work/rider/holy-three/, proof/holy-three-memory.json

The shared pack is packed anew in scratch by the game's own packer (pipeline/art/pack.mjs, as wing-between.py packs
it) from this tree's parts by links, the part of the mount a scratch copy with a part.json of its own, three ways:
  today    the part as it stands;
  cut      the near wing RAISED cut as the wing of stage 2 is cut, a frame and its white shape a key of the horse
           (the picks of holy-three-marks.json: share, the turn a gait; the rear turned as the halt), the far wing ONE
           picture and its white shape (it lies under the horse and the rig can turn it), the rayed ring ONE picture
           and its white shape;
  rig      the lead's other way: NO new picture of the near wing (the cut's own spread wing turned and drawn larger
           by the rig); the far wing and the ring as above.
  one      my question after the lead ruled `rig` (Dec 7, 2026, 6:01 AM MT): the near wing as ONE picture and its white
           shape, the spread piece alone at the raised size with no shade of it on the horse, turned by the rig; the
           far wing and the ring as above.
The memory of a way is width times height times 4 of every sheet of the pack, as the packer says it itself (proved
equal). The pictures of a frame as the packer cut it are read from its pack.json.
"""
import copy, hashlib, json, os, shutil, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import wingcut   # noqa: E402

M = json.load(open(os.path.join(HERE, 'holy-three-marks.json')))
cutmarks = json.load(open(os.path.join(HERE, 'wing-cut-marks.json')))
first = json.load(open(os.path.join(HERE, 'wing-marks.json')))
second = json.load(open(os.path.join(HERE, 'wing-edge-marks.json')))
part = json.load(open(os.path.join(HERE, 'part.json')))
rig = json.load(open(os.path.join(ROOT, 'src/world/rider/rig.json')))
lines = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
BY = {f['name']: f for f in part['frames']}
dark = lines['edge_dark_rgb']['value']
LINE = (tuple(int(dark[i:i + 2], 16) for i in (1, 3, 5)), lines['edge_dark_L']['value'], lines['edge_dark_inside_L']['value'])
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
OUT = os.path.join(ROOT, 'out', 'work', 'rider', 'holy-three')
PX = part['size']['px'] / part['size']['L']
KEYS = [f['name'][len('horse-'):] for f in part['frames'] if f['name'].startswith('horse-')]
COLUMN = M['columns'][M['memory']['column']]
if COLUMN[1] != 'raised' or COLUMN[2] != M['far']['way']:
    sys.exit('NOT PROVEN: the column the picks name is not the raised wing with the far wing of the picks')

_removes_nothing(OUT, ignore_errors=True)
os.makedirs(os.path.join(OUT, 'frames'))
new = dict(near=[], far=[], ring=[])


def put(kind, name, im, anchor, source):
    Image.fromarray(im, 'RGBA').save(os.path.join(OUT, 'frames', f'{name}.png'), optimize=True)
    new[kind].append(dict(name=name, file=f'holy-three/{name}.png', anchor=[round(float(v), 2) for v in anchor], **{'from': source}))


def white(im):
    w = im.copy()
    w[..., :3] = 255
    return w


def sized(piece8, anchor, own):
    """A piece of a take at the part's own pixels a L."""
    k = PX / own
    im = Image.fromarray(piece8, 'RGBA')
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    return np.array(im), [anchor[0] * k, anchor[1] * k]


# the near wing raised: the cut's own steps, a key at the turn of its gait (the rear as the halt)
spread = cutmarks['game']['beat'][1][0]
marks = copy.deepcopy(cutmarks)
marks['share'][spread] = M['near']['share']
marks['canvasPadPx'] = M['memory']['canvasPadPx']   # the larger wing needs more room round the horse than the cut's own pad
for k in KEYS:
    gait = 'gallop' if k.startswith('gallop') else 'halt'
    marks['turnDeg'][spread] = M['near']['turnDeg'][gait]
    horses = {k: (np.array(Image.open(os.path.join(HERE, BY[f'horse-{k}']['file'])).convert('RGBA')), BY[f'horse-{k}']['anchor'])}
    frames, _m, _ = wingcut.cut(HERE, marks, horses, part['size']['px'], rig, LINE)
    F, flash, anchor = frames[spread][k]
    put('near', f'wing-raised-horse-{k}', F, anchor, first['takes']['near']['file'])
    put('near', f'flash-wing-raised-horse-{k}', flash, anchor, first['takes']['near']['file'])

# the near wing as ONE picture for the rig: the spread piece alone at the raised size (no shade of it on the horse), and its white shape
marks1 = copy.deepcopy(cutmarks)
marks1['share'][spread] = M['near']['share']
p1 = wingcut.pieces_of(HERE, marks1, LINE)[spread]
im, anchor = sized(wingcut.as8(p1['wing']), list(p1['root']), p1['own'])
new['one'] = []
put('one', 'wing-raised', im, anchor, first['takes']['near']['file'])
put('one', 'flash-wing-raised', white(im), anchor, first['takes']['near']['file'])

# the far wing: one picture, as the look lays it (mirrored, dimmed whole), and its white shape
FARWAY = cutmarks['farLook']['ways'][M['far']['way']]
take = first['takes']['far']
P = wingcut.pieces_of(HERE, dict(take=take['file'], pieces=take['pieces'], piecePadPx=cutmarks['piecePadPx'], takePxPerL=first['takes']['near']['pxPerL'] / take['shareOfNear'],
                                 share={n: 1 for n in take['pieces']}, glowCutPx=cutmarks['glowCutPx'], form=cutmarks['form'], cast=cutmarks['cast'],
                                 root={n: take['root'].get(n, [0, 0]) for n in take['pieces']}, mirror=bool(FARWAY.get('mirror'))), LINE)
p = P[M['far']['state']]
pic = p['wing'].copy()
pic[..., :3] *= np.array(second['shade']['farRgb'])
im, anchor = sized(wingcut.as8(pic), list(p['root']), p['own'])
put('far', 'wing-far', im, anchor, take['file'])
put('far', 'flash-wing-far', white(im), anchor, take['file'])

# the rayed ring of the column: one picture and its white shape
R = M['ring']
piece_name, wider = R['ways'][COLUMN[3]]
ta = np.array(Image.open(os.path.join(HERE, R['take'])).convert('RGBA'))
lab, _n = ndimage.label(ndimage.binary_dilation(ta[..., 3] > 128, iterations=4))
boxes = sorted(((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop) for sl in ndimage.find_objects(lab) if (sl[1].stop - sl[1].start) * (sl[0].stop - sl[0].start) > 4000), key=lambda b: b[0])
if len(boxes) != len(R['pieces']):
    sys.exit(f"NOT PROVEN: {R['take']} holds {len(boxes)} pieces, the picks name {len(R['pieces'])}")
b = boxes[R['pieces'].index(piece_name)]
box = (max(0, b[0] - R['padPx']), max(0, b[1] - R['padPx']), min(ta.shape[1], b[2] + R['padPx']), min(ta.shape[0], b[3] + R['padPx']))
piece = ta[box[1]:box[3], box[0]:box[2]].astype(np.float64) / 255
solid = piece[..., 3] > wingcut.SOLID
piece[..., 3] = np.where(solid, piece[..., 3], piece[..., 3] * np.clip(cutmarks['glowCutPx'] - ndimage.distance_transform_edt(~solid), 0, 1))
im, anchor = sized(wingcut.as8(piece), [piece.shape[1] / 2, piece.shape[0] / 2], R['bandWidePx'][piece_name] / (first['ringWideL'] * wider))
put('ring', 'ring-rayed', im, anchor, R['take'])
put('ring', 'flash-ring-rayed', white(im), anchor, R['take'])

ways = dict(today=[], cut=new['near'] + new['far'] + new['ring'], rig=new['far'] + new['ring'], one=new['one'] + new['far'] + new['ring'])
common = sorted(os.path.basename(os.path.dirname(q)) for q in
                (os.path.join(ROOT, 'assets-src', d, 'part.json') for d in os.listdir(os.path.join(ROOT, 'assets-src')))
                if os.path.exists(q) and json.load(open(q)).get('pack') == part['pack'])
facts = dict(note='MADE BY assets-src/mount-destrier/holy-three-memory.py. NOTHING CUT INTO THE GAME, NOTHING WIRED: the shared pack packed anew in scratch (out/work/rider/holy-three/) from this tree\'s parts by the game\'s own packer, with the pictures a cut of the look\'s column would add. `memoryBytes`: width times height times 4 of every sheet (the packer\'s own figure, proved equal). `pictures`: each new frame as the packer cut it, in the pixels of the sheet. `megabytes`: bytes over 1,048,576.',
             status=STATUS, column=COLUMN[0], pack=part['pack'], near=M['near'], ways={})
for way, more in ways.items():
    src = os.path.join(OUT, f'src-{way}')
    mine = os.path.join(src, part['part'])
    os.makedirs(mine)
    for d in common:
        if d != os.path.basename(HERE):
            os.symlink(os.path.join(ROOT, 'assets-src', d), os.path.join(src, d))
    for e in os.listdir(HERE):
        if e != 'part.json':
            os.symlink(os.path.join(HERE, e), os.path.join(mine, e))
    os.symlink(os.path.join(OUT, 'frames'), os.path.join(mine, 'holy-three'))
    json.dump(dict(part, frames=part['frames'] + more), open(os.path.join(mine, 'part.json'), 'w'), indent=1)
    run = subprocess.run(['node', 'pipeline/art/pack.mjs', '--src', src, '--out', os.path.join(OUT, f'packed-{way}')], cwd=ROOT, capture_output=True, text=True)
    if run.returncode != 0:
        sys.exit(f'NOT PROVEN: the packer on {way}: {run.stdout[-900:]} {run.stderr[-900:]}')
    pj = json.load(open(os.path.join(OUT, f'packed-{way}', part['pack'], 'pack.json')))
    mem = sum(s['width'] * s['height'] * 4 for s in pj['sheets'])
    if mem != pj['memoryBytes']:
        sys.exit('NOT PROVEN: the packer\'s own figure is not width times height times 4 of its sheets')
    pics = {}
    for f in more:
        got = pj['frames'].get(f['name']) or pj['frames'].get(f"{part['part']}/{f['name']}")
        if got is None:
            sys.exit(f"NOT PROVEN: the pack {way} holds no frame {f['name']}")
        pics[f['name']] = got
    facts['ways'][way] = dict(frames=len(pj['frames']), newFrames=len(more), pxPerL=pj.get('pxPerL'),
                              sheets=[dict(width=s['width'], height=s['height'], fileBytes=s['bytes']) for s in pj['sheets']], memoryBytes=mem, megabytes=round(mem / 1048576, 3), packed=pics)
base = facts['ways']['today']
for way in ('cut', 'rig', 'one'):
    w = facts['ways'][way]
    add = w['memoryBytes'] - base['memoryBytes']
    w['adds'] = dict(frames=w['frames'] - base['frames'], memoryBytes=add, megabytes=round(add / 1048576, 3),
                     fileBytes=sum(s['fileBytes'] for s in w['sheets']) - sum(s['fileBytes'] for s in base['sheets']))
    if w['adds']['frames'] != w['newFrames']:
        sys.exit(f'NOT PROVEN: the pack {way} gained another count of frames than was added')
json.dump(facts, open(os.path.join(HERE, 'proof', 'holy-three-memory.json'), 'w'), indent=1)
for way, w in facts['ways'].items():
    print(way, w['frames'], 'frames', [(s['width'], s['height']) for s in w['sheets']], w['memoryBytes'], 'B', w.get('adds', ''))
print(json.dumps(list(facts['ways']['cut']['packed'].items())[:2])[:600])
