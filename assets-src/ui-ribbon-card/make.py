#!/usr/bin/env python3
"""ribbon.card of the UI kit, the state tag of a Level Up card: a cream ribbon with a gold rim and notched ends,
made BY SCRIPT from pictures that stand, with no generated take. A WORKING PICTURE, NOT APPROVED.

    python3 assets-src/ui-ribbon-card/make.py            writes ribbon.card.png and measured.json; exit 1 on a fault
    python3 assets-src/ui-ribbon-card/make.py --check    writes nothing; makes both again and compares: the picture
                                                         px for px, the measures word for word; exit 1 when one differs

THE ORDER (the lead, Dec 9, 2026, 3:00 PM MT, with the kit builder's lines): "Cream, gold rim, notched ends fixed,
the middle a run; 555 x 108 by STAND-INS O6. By script from the approved pictures own pixels where you can ... no
generated take ... The script reads no clock and no random number, holds its numbers in a json beside it, and
--check makes the picture again and compares; the picture a PNG, RGBA." The kit builder, 3:07 PM MT: "the outline
and the rim's relief from take 2's own px, the face toned by script to the cream ..., the rim's gold against UI3-1's
gold, the middle a true run (every column alike); say in your json where each colour was measured (file, box),
none typed."

WHAT IS DONE, and nothing else. Every number is ribbon.json's; no colour is typed anywhere.
  1 THE PICTURE IT IS MADE OF (`of`): take 2 of the ribbon, 555 x 108, which stays where it is, untouched. Its
    file is held to its sha256.
  2 THE RUN. One column is made of the take's middle: for every row, the median of the take's px between the two
    caps, channel by channel (alpha too). That column is laid at every column between the caps, so every column
    of the run is alike. The caps are the take's own px where they stood. Over the last `join` columns of each
    cap the take's px go over into that column, evenly, so no step stands where a cap meets the run.
  3 THE FACE. The flat face inside the rim is found on the picture so made: the px brighter than
    `face.brighter_than` (luma in thousandths: `luma`) and at least `face.solid_from` solid that hang together with
    the px `face.seed`, holes filled. The rim's own dark inner line bounds it all round. A px's share of the face
    is the count of face px among itself and its eight neighbours over nine, so the face's edge is soft over one px.
  4 THE CREAM. The face's colour is MEASURED on an approved picture (`colours.face`: its file, its box, its rule),
    held to its sha256. Every face px is the take's px over the median of the take's face, channel by channel,
    times that cream: the take's own light and shade stay, its yellow goes. The rim keeps the take's px.
  5 THE RIM'S GOLD is not changed: it is measured against the gold of the same approved picture (`colours.gold`,
    each a file and a box) and both are written to measured.json, a low, a middle and a high of each.
  6 HELD of ribbon.json, in both ways of running (each a fault, exit 1): `size` is the picture's; `caps` and `run`
    make the width; the notches and the join lie inside the caps; `clear_from` is where the face begins in the rows
    of the notches' points (the rows in which the outline begins furthest in), from the left and from the right;
    every column of the run is alike.

THE APPROVED PICTURES are read from references/approved/ or, where a sparse tree does not hold them, from
out/work/approved/ under the same names (got with no pack: gh api, Accept: application/vnd.github.raw, the path
repos/<owner>/<repo>/contents/references/approved/<name>?ref=<sha>); either way the file is held to the sha256 of
ribbon.json, which is that of references/approved/MANIFEST.sha256. Reads no clock and no random number. Needs
Pillow, numpy and scipy.
"""
import hashlib
import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402
from scipy import ndimage  # noqa: E402

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
J = json.loads((HERE / 'ribbon.json').read_text())
PICTURE = HERE / J['file']
MEASURED = HERE / 'measured.json'
APPROVED = [ROOT / 'references/approved', ROOT / 'out/work/approved']
SHARES = 9  # a px and its eight neighbours


def fault(words):
    print(f'FAULT: {words}')
    sys.exit(1)


def held(path, sha):
    got = hashlib.sha256(path.read_bytes()).hexdigest()
    if got != sha:
        fault(f'{path.relative_to(ROOT)} is {got}, not the {sha} of ribbon.json')
    return path


def approved(key):
    row = J['approved'][key]
    for folder in APPROVED:
        if (folder / row['file']).exists():
            return held(folder / row['file'], row['sha256'])
    fault(f"{row['file']} is in neither references/approved/ nor out/work/approved/ (see this file's head)")


def luma(rgb):
    return (rgb.astype(np.int64) * np.array(J['luma'], dtype=np.int64)).sum(-1) // sum(J['luma'])


def box_of(row):
    x0, y0, x1, y1 = row['box']
    px = np.asarray(Image.open(approved(row['of'])).convert('RGB')).astype(np.int64)[y0:y1, x0:x1].reshape(-1, 3)
    if 'brighter_than' in row:
        px = px[luma(px) > row['brighter_than']]
    if px.shape[0] == 0:
        fault(f"no px in the box {row['box']} of {row['of']}")
    return px


def spread(px):
    """A low, a middle and a high of some px, channel by channel: whole numbers."""
    ordered = np.sort(px, axis=0)
    n = ordered.shape[0]
    return {name: [int(v) for v in ordered[(n - 1) * share // 100]] for name, share in J['spread'].items()}


def middle(px):
    return [int(v) for v in np.sort(px, axis=0)[(px.shape[0] - 1) // 2]]


def make():
    take = np.asarray(Image.open(held(ROOT / J['of']['file'], J['of']['sha256']))).astype(np.int64)
    if Image.open(ROOT / J['of']['file']).mode != 'RGBA':
        fault('the take is not RGBA')
    high, wide = take.shape[:2]
    if [wide, high] != J['size']:
        fault(f"the take is {wide} x {high}, not the size {J['size']} of ribbon.json")
    left, right = J['caps']
    if left + J['run'] + right != wide:
        fault(f"caps {J['caps']} and run {J['run']} do not make the width {wide}")
    join = J['join']
    # 2 THE RUN
    column = np.sort(take[:, left:wide - right], axis=1)[:, (J['run'] - 1) // 2]  # high x 4: the median, a px of the take
    made = take.astype(np.float64)
    made[:, left:wide - right] = column[:, None, :]
    for i in range(join):
        share = (i + 1) / (join + 1)
        for x in (left - join + i, wide - right + join - 1 - i):
            made[:, x] = (1 - share) * take[:, x] + share * column
    made = np.rint(made).astype(np.int64)
    # 3 THE FACE
    sx, sy = J['face']['seed']
    bright = (luma(made[..., :3]) > J['face']['brighter_than']) & (made[..., 3] >= J['face']['solid_from'])
    labels, _ = ndimage.label(bright)
    if labels[sy, sx] == 0:
        fault(f"the seed {J['face']['seed']} is no px of the face")
    face = ndimage.binary_fill_holes(labels == labels[sy, sx])
    if face[0].any() or face[-1].any() or face[:, 0].any() or face[:, -1].any():
        fault('the face reaches the picture\'s edge: the rim\'s dark line does not bound it')
    padded = np.pad(face.astype(np.int64), 1)
    count = sum(padded[dy:dy + high, dx:dx + wide] for dy in range(3) for dx in range(3))
    # 4 THE CREAM
    cream = np.array(middle(box_of(J['colours']['face'])), dtype=np.float64)
    was = np.array(middle(take[..., :3][face]), dtype=np.float64)
    toned = np.clip(made[..., :3] / was * cream, 0, 255)
    share = (count / SHARES)[..., None]
    out = made.copy()
    out[..., :3] = np.rint(share * toned + (1 - share) * made[..., :3]).astype(np.int64)
    out = out.astype(np.uint8)
    # 6 HELD
    if not (out[:, left:wide - right] == out[:, left:left + 1]).all():
        fault('a column of the run is not like the others')
    rows = np.nonzero(face[:, left])[0]
    solid = made[..., 3] >= J['face']['solid_from']
    clear, points = [], []
    for side in (solid, solid[:, ::-1]):
        edge = np.array([int(np.argmax(side[y])) for y in rows])  # how far in the outline begins, row by row
        at = rows[edge == edge.max()]  # the rows of this notch's point
        mirrored = face if side is solid else face[:, ::-1]
        clear.append(max(int(np.argmax(mirrored[y])) for y in at))
        points.append([int(at[0]), int(at[-1])])
    if clear != J['clear_from']:
        fault(f"clear_from is {clear} on the picture, not the {J['clear_from']} of ribbon.json")
    notch = max(clear)
    if notch > left - join or notch > right - join:
        fault(f"a notch reaches {notch} px in: not inside a cap less its join ({J['caps']}, join {join})")
    rim = (count == 0) & (out[..., 3] >= J['face']['solid_from'])
    measured = {
        'note': 'Written by make.py, never by hand: what it measured, as whole numbers of the pictures\' own px (red, green, blue). `--check` holds it word for word.',
        'face': {'cream': [int(v) for v in cream], 'measured_on': J['colours']['face'], 'the_take_s_face_was': [int(v) for v in was],
                 'px': int(face.sum()), 'rows': [int(rows[0]), int(rows[-1])], 'rows_of_the_notches_points': points},
        'not_kept': {name: {'colour': middle(box_of(row)), 'measured_on': row} for name, row in J['colours']['not_kept'].items()},
        'gold': {'the_rim_of_this_picture': {'px': int(rim.sum()), **spread(out[..., :3][rim].astype(np.int64))},
                 **{name: {'measured_on': row, **spread(box_of(row))} for name, row in J['colours']['gold'].items()}},
        'run': {'columns': [left, wide - right], 'alike': True},
    }
    return Image.fromarray(out, 'RGBA'), json.dumps(measured, indent=1) + '\n'


def main():
    picture, measured = make()
    if '--check' in sys.argv[1:]:
        faults = []
        if not PICTURE.exists():
            faults.append(f'{PICTURE.name} is not there')
        else:
            kept = Image.open(PICTURE)
            if kept.format != 'PNG' or kept.mode != 'RGBA' or list(kept.size) != J['size']:
                faults.append(f'{PICTURE.name} is {kept.format} {kept.mode} {kept.size}, not a PNG, RGBA, of {J["size"]}')
            elif not (np.asarray(kept) == np.asarray(picture)).all():
                differ = int((np.asarray(kept) != np.asarray(picture)).any(-1).sum())
                faults.append(f'{PICTURE.name}: {differ} px are not what the script makes now')
        held_px = not faults
        if not MEASURED.exists() or MEASURED.read_text() != measured:
            faults.append('measured.json is not what the script measures now')
        for line in faults:
            print(f'FAULT: {line}')
        print(f'{PICTURE.name}: {"held px for px" if held_px else "NOT held"}; measured.json: {"held word for word" if len(faults) == (0 if held_px else 1) else "NOT held"}')
        sys.exit(1 if faults else 0)
    picture.save(PICTURE, format='PNG', optimize=False, compress_level=9)
    MEASURED.write_text(measured)
    print(f'wrote {PICTURE.relative_to(ROOT)} ({picture.size[0]} x {picture.size[1]}, {picture.mode}) and {MEASURED.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
