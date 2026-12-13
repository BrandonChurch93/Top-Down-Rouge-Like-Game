#!/usr/bin/env python3
"""The two pictures passed in with THE WARD'S TAKE 1 (the look), written by script. Nothing painted here.

Row O1565, fault (10), the lord's ward of flagstones (the lead's kp129 (b) of Dec 13, 2026: the ward is the floors
builder's, a working look, 12 takes a piece). A WORKING LOOK ONLY: nothing of it goes into a pack, no key and no file
of src before the look sample is approved.

  python3 -B assets-src/floor-la1/ward_take1_input.py

It writes three files into assets-src/floor-la1/prompts/ and nothing else, and takes nothing out:
  1. the ward by script (proof_ward.py's own view, built once in memory, the lord and the knight at its places), cut
     to a square about the ring: the picture the take is asked to change inside the ring alone;
  2. a cut of the approved picture (key LA1), its px untouched: the bridge, the path to it and the meadow about them;
  3. a record of both, with their sums.
It refuses to write over a file that stands.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
"""
import hashlib, importlib.util, io, json, os, sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.dont_write_bytecode = True

# PICK 1 (mine, a working pick; undo: another box): the square of the view about the ring that the take is shown.
# The ring's own box by the record of proof_lord_ring.py with room for the stakes at its sides and above it; the
# view's lower edge cuts the ring, as on the first sheet.
SIDE_ROOM_PX = 69
# PICK 2 (mine, a working pick; undo: another box): the approved picture's upper right: the bridge, the path to it
# (the one place where its slabs lie shut) and the meadow about them, so that the take sees the slab and the grass.
APPROVED_CUT = (836, 0, 1672, 470)
# PICK 3 (mine, a working pick; undo: a PNG): the first picture as a JPEG of this quality, to keep the repo light; it
# is a picture shown to the tool, not a picture of the game. The approved cut is a PNG, its px untouched.
QUALITY = 95
OUT = os.path.join(HERE, 'prompts')
N_VIEW = 'ward take 1 input the ward by script - {w}x{h}.jpg'
N_APPR = 'ward take 1 input approved bridge and path - {w}x{h}.png'
N_REC = 'ward take 1 input.json'


def sha(b): return hashlib.sha256(b).hexdigest()


def main():
    spec = importlib.util.spec_from_file_location('proof_ward', os.path.join(HERE, 'proof_ward.py'))
    pw = importlib.util.module_from_spec(spec); spec.loader.exec_module(pw)
    made = pw.build()                                               # ONE build, in memory; it writes nothing
    view = made['view']
    rec = json.load(open(os.path.join(HERE, 'proof', pw.RING_RECORD)))
    mid_x, rad = rec['the_rings_middle_px'][0], rec['the_rings_radius_px']
    side = 2 * (round(rad) + SIDE_ROOM_PX)
    x0 = round(mid_x) - side // 2; box = (x0, view.height - side, x0 + side, view.height)
    assert 0 <= box[0] and box[2] <= view.width and 0 <= box[1], ('the box leaves the view', box, view.size)
    cut = view.crop(box)
    assert (np.asarray(cut) == np.asarray(view)[box[1]:box[3], box[0]:box[2]]).all()
    b_view = io.BytesIO(); cut.save(b_view, 'JPEG', quality=QUALITY, subsampling=0); b_view = b_view.getvalue()

    raw = pw.p11.blob(pw.APPROVED); appr = Image.open(io.BytesIO(raw)).convert('RGB')
    a = appr.crop(APPROVED_CUT)
    assert (np.asarray(a) == np.asarray(appr)[APPROVED_CUT[1]:APPROVED_CUT[3], APPROVED_CUT[0]:APPROVED_CUT[2]]).all(), 'the approved cut is not its px untouched'
    b_appr = io.BytesIO(); a.save(b_appr, 'PNG', optimize=True); b_appr = b_appr.getvalue()
    assert (np.asarray(Image.open(io.BytesIO(b_appr)).convert('RGB')) == np.asarray(a)).all(), 'the PNG does not give the cut back px for px'

    n_view, n_appr = N_VIEW.format(w=cut.width, h=cut.height), N_APPR.format(w=a.width, h=a.height)
    record = {'what': "the two pictures passed in with the ward's take 1 (the look), in this order", 'row': 'O1565, fault (10)',
              'first': {'file': n_view, 'bytes': len(b_view), 'sha256': sha(b_view), 'px': list(cut.size), 'jpeg_quality': QUALITY,
                        'cut_of': "proof_ward.py's view (the ward by script on the committed still WITH the ring), built once in memory",
                        'box_of_the_view': list(box), 'the_view_px': list(view.size), 'the_rings_middle_px': rec['the_rings_middle_px'],
                        'the_rings_radius_px': rad, 'px_a_L': rec['view']['pxPerL']},
              'second': {'file': n_appr, 'bytes': len(b_appr), 'sha256': sha(b_appr), 'px': list(a.size),
                         'cut_of': pw.APPROVED, 'the_approved_pictures_sha256': sha(raw), 'box': list(APPROVED_CUT), 'px_untouched': True},
              'picks': {'1': f'the square about the ring: the ring and {SIDE_ROOM_PX} px at each side', '2': 'the approved cut: the bridge, its path and the meadow', '3': f'the first picture a JPEG of quality {QUALITY}'}}
    b_rec = (json.dumps(record, indent=1) + '\n').encode()
    for n in (n_view, n_appr, N_REC):
        assert not os.path.exists(os.path.join(OUT, n)), ('a file stands and is not written over', n)
    for n, b in ((n_view, b_view), (n_appr, b_appr), (N_REC, b_rec)):
        with open(os.path.join(OUT, n), 'wb') as f: f.write(b)
        print(n, len(b), sha(b))
    print('written', len(b_view) + len(b_appr) + len(b_rec), 'B in 3 files')


if __name__ == '__main__':
    main()
