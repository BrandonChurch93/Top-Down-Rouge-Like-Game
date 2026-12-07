#!/usr/bin/env python3
"""FOR THE DISK ALONE: crops the finished stills of the film at the gallop (gallop_film.py; the jobs out/work/gl*_*) in place to
the film's own cut of each window (lossless, nothing scaled), while the jobs run; it ends when /tmp/gs/gl/queue.done stands
and every still is cut.

  python3 assets-src/fx-flare/gallop_film_compact.py
"""
import glob
import os
import time
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
# the film's cut of each window's picture (left, top, right, bottom): PICKS of the film, about where his picture rides at the gallop
CUT = {'wide': (480, 228, 1440, 948), 'phoneUpright': (108, 1590, 1068, 2310)}
SIZE = (960, 720)

if __name__ == '__main__':
    os.chdir(ROOT)
    while True:
        done = os.path.exists('/tmp/gs/gl/queue.done')
        left = 0
        for f in sorted(glob.glob('out/work/gl*_*/level-*-t*-*.png')):
            w = Path(f).name.split('-')[1]
            if time.time() - os.path.getmtime(f) < 6:
                left += 1
                continue
            im = Image.open(f)
            if im.size == SIZE:
                continue
            im.convert('RGB').crop(CUT[w]).save(f + '.tmp', 'PNG')
            os.replace(f + '.tmp', f)
        if done and left == 0:
            break
        time.sleep(3)
    open('/tmp/gs/gl/compact.done', 'w').write('done')
