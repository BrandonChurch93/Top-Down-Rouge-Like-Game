#!/usr/bin/env python3
"""assets-src/props-la1/make.py: the breakable props of land 1 (the crate, the food barrel), made from the
tool's own files in original/.

  python3 assets-src/props-la1/make.py            writes crate.png, food_barrel.png and part.json
  python3 assets-src/props-la1/make.py --check    writes nothing; exit 0 only when all three are as this
                                                  script makes them from original/ today

The tool's files in original/ are never written. What stands here is cut and scaled down only: no colour is
changed and no alpha is cleaned (the pack cleans the tool's alpha, PACK SHAPE of the sheets' builder).
Each prop is one picture with its own shadow in it (LR282: painted once, alone; code places and scales it).
No clock and no random number: the same originals give the same bytes. Needs Python 3 with Pillow and numpy.
"""
import hashlib, io, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))

# The size, by name: a breakable prop of the rules is a round of prop_small_radius_L (src/sim/field/index.ts,
# place: `ctx.data.number('prop_small_radius_L')`). The body of a prop (its solid paint, without its shadow)
# is as wide as that round: BODY_PX pixels of a made file stand for two of that radius. No size is typed.
SETTING = 'prop_small_radius_L'
TIMES = 2
# A count of pixels of the made files, no number of the game: both bodies are scaled down to this width, well
# above what the sharpest window draws (pipeline/art/pack.mjs scales it down once more, to that window).
BODY_PX = 512
# The body is the solid paint: alpha at or above this of 255. The shadow is see-through and lies under it.
SOLID = 250
# The whole picture, the shadow's soft edge in: alpha above this of 255.
PAINT = 6
# PICK (mine, by ruler on the two kept takes): the middle of a prop's foot on the ground, the point the rules
# hold as its place, lies this share of the body's width above the body's lowest solid row. On the crate it
# is the middle between the foot's left and right corners; on the barrel the middle of its lowest hoop's
# round. No plan or kit line gives it (kit/03-METHOD.md l.31 and LR282 say only that code places the prop).
FOOT_UP = 0.15

PROPS = [
    # the frame, the tool's file, the look of the scene (src/scenes/level/kinds.ts, PROP_LOOKS)
    ('crate', 'prop_crate_t1.png', 'standard'),
    ('food_barrel', 'prop_food_barrel_t1.png', 'food'),
]

def sha(b): return hashlib.sha256(b).hexdigest()

def png_bytes(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=False); return b.getvalue()

def box(alpha, level):
    ys, xs = np.nonzero(alpha >= level)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1

def build():
    files, frames, looks, facts = {}, [], [], {}
    for name, original, look in PROPS:
        path = os.path.join(HERE, 'original', original)
        im = Image.open(path).convert('RGBA')
        alpha = np.asarray(im)[..., 3]
        bx0, by0, bx1, by1 = box(alpha, SOLID)          # the body
        px0, py0, px1, py1 = box(alpha, PAINT + 1)      # the body and its shadow
        pad = 6
        cx0, cy0 = max(0, px0 - pad), max(0, py0 - pad)
        c = im.crop((cx0, cy0, min(im.width, px1 + pad), min(im.height, py1 + pad)))
        factor = BODY_PX / (bx1 - bx0)
        assert factor <= 1.0, 'a picture is never scaled up'
        w, h = round(c.width * factor), round(c.height * factor)
        # colours weighted by their alpha, so no fringe of the clear pixels' colour comes in
        out = c.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
        # the foot's middle, in pixels of the made file from its top left
        ax = ((bx0 + bx1) / 2 - cx0) * factor
        ay = (by1 - cy0) * factor - FOOT_UP * BODY_PX
        files[name + '.png'] = png_bytes(out)
        frames.append({'name': name, 'file': name + '.png', 'anchor': [round(ax, 2), round(ay, 2)], 'from': 'original/' + original})
        looks.append({'kind': 'prop', 'look': look, 'form': '*', 'sets': {'still': [name]}})
        facts[name] = {'original': 'original/' + original, 'original_sha256': sha(open(path, 'rb').read()),
                       'body_px_in_the_original': bx1 - bx0, 'scaled_by': round(factor, 6), 'px': [w, h]}
    part = {
        'part': 'props-la1',
        'pack': 'la1',
        'size': {'px': BODY_PX, 'setting': SETTING, 'times': TIMES},
        'anchor': 'centre',
        'frames': frames,
        'looks': looks,
        'made_by': 'assets-src/props-la1/make.py',
        'facts': facts,
    }
    files['part.json'] = (json.dumps(part, indent=2) + '\n').encode()
    return files

def main():
    files = build()
    if '--check' in sys.argv:
        bad = [n for n, b in files.items() if not os.path.exists(os.path.join(HERE, n)) or open(os.path.join(HERE, n), 'rb').read() != b]
        for n in bad: print('props make: not as the script makes it today:', n)
        print('props make: check', 'FAILED' if bad else 'ok', '(%d files)' % len(files))
        sys.exit(1 if bad else 0)
    for n, b in files.items():
        open(os.path.join(HERE, n), 'wb').write(b)
        print('props make: %s  %d bytes  %s' % (n, len(b), sha(b)[:12]))

if __name__ == '__main__':
    main()
