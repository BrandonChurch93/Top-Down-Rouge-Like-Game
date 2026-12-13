#!/usr/bin/env python3
"""The first picture passed in with THE WARD'S TAKE 5 (the ward alone, its faces asked plain), written by script.
Nothing painted here.

Row O1565, fault (10), the lord's ward of flagstones (the lead's kp129 (b) of Dec 13, 2026: the ward is the floors
builder's, a working look, 12 takes a piece). A WORKING LOOK ONLY: nothing of it goes into a pack, no key and no file
of src before the look sample is approved.

  python3 -B assets-src/floor-la1/ward_take5_input.py

WHY. On takes 2, 3 and 4 the face of each flag is crazed all over into small cells (the fifth sheet's fault (1)); take
4's prompt asked in words that it be one worn stone, and the words did not turn it. Each of those takes was handed a
picture whose faces were already in cells. So this script hands the tool take 4 with its faces flattened: a median of
each px's neighbours, which takes the thin lines of the cells out and leaves the flags, their seams and their places.
The picture it writes is a picture shown to the tool, NOT a picture of the game, and it is soft: it is never laid in a
view and never cut.

It writes two files into assets-src/floor-la1/prompts/ and nothing else, and takes nothing out:
  1. take 4 with its faces flattened (a median filter of Pillow, no other change), a JPEG;
  2. a record of it, with its sums.
It refuses to write over a file that stands.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
"""
import hashlib, io, json, os, sys

import numpy as np
import PIL
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.dont_write_bytecode = True

TAKE = 'original/ward_look_t4.png'          # the ward's take 4, bytes untouched (the fifth sheet's)
TAKES_RECORD = 'prompts/ward take 4.json'   # its record: the take's sha256 is read from it, not typed
# PICK 1 (mine, a working pick, read by floor reader 2; undo: another breadth, or take 4 itself bytes untouched): the
# median's breadth in px of the take. Seen by me on one cut of take 4 at its own px at three breadths (5, 9, 13): at 5
# the cells still show; at 9 they are gone and every seam still shows; at 13 the short seams begin to go. Not a
# number of the game: a picture shown to the tool.
MEDIAN_PX = 9
# PICK 2 (mine, a working pick; undo: a PNG): a JPEG of this quality, as the first picture of take 1 (ward_take1_input.py,
# PICK 3), to keep the repo light.
QUALITY = 95
OUT = os.path.join(HERE, 'prompts')
N_FLAT = 'ward take 5 input take 4 faces flattened - {w}x{h}.jpg'
N_REC = 'ward take 5 input.json'


def sha(b): return hashlib.sha256(b).hexdigest()


def main():
    tr = json.load(open(os.path.join(HERE, TAKES_RECORD), encoding='utf-8'))
    assert tr['file'] == TAKE, (tr['file'], TAKE)
    raw = open(os.path.join(HERE, TAKE), 'rb').read()
    assert sha(raw) == tr['sha256'] and len(raw) == tr['bytes'], 'take 4 on disk is not the take its record names'
    take = Image.open(io.BytesIO(raw)); mode = take.mode; take = take.convert('RGB')
    flat = take.filter(ImageFilter.MedianFilter(size=MEDIAN_PX))
    assert flat.size == take.size and flat.mode == 'RGB'
    again = take.filter(ImageFilter.MedianFilter(size=MEDIAN_PX))
    assert (np.asarray(again) == np.asarray(flat)).all(), 'the median does not give the same px twice'
    a, f = np.asarray(take).astype(np.float64), np.asarray(flat).astype(np.float64)
    b_flat = io.BytesIO(); flat.save(b_flat, 'JPEG', quality=QUALITY, subsampling=0); b_flat = b_flat.getvalue()
    n_flat = N_FLAT.format(w=flat.width, h=flat.height)
    record = {'what': "the first picture passed in with the ward's take 5: take 4 with its faces flattened by script, a picture shown to the tool, not a picture of the game",
              'row': 'O1565, fault (10)',
              'first': {'file': n_flat, 'bytes': len(b_flat), 'sha256': sha(b_flat), 'px': list(flat.size), 'jpeg_quality': QUALITY,
                        'made_of': 'assets-src/floor-la1/' + TAKE, 'its_sha256': tr['sha256'], 'its_mode_as_given': mode,
                        'by': f'PIL.ImageFilter.MedianFilter(size={MEDIAN_PX}) on the take as RGB, no other change', 'pillow': PIL.__version__,
                        'mean_colour_of_the_take': [round(float(v), 1) for v in a.reshape(-1, 3).mean(axis=0)],
                        'mean_colour_of_the_flattened': [round(float(v), 1) for v in f.reshape(-1, 3).mean(axis=0)],
                        'mean_difference_of_a_px_of_255': round(float(np.abs(a - f).mean()), 2)},
              'picks': {'1': f'the median over {MEDIAN_PX} px of the take', '2': f'a JPEG of quality {QUALITY}'}}
    b_rec = (json.dumps(record, indent=1) + '\n').encode()
    for n in (n_flat, N_REC):
        assert not os.path.exists(os.path.join(OUT, n)), ('a file stands and is not written over', n)
    for n, b in ((n_flat, b_flat), (N_REC, b_rec)):
        with open(os.path.join(OUT, n), 'wb') as fh: fh.write(b)
        print(n, len(b), sha(b))
    print('written', len(b_flat) + len(b_rec), 'B in 2 files')


if __name__ == '__main__':
    main()
