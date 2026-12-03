#!/usr/bin/env python3
"""Makes the proof pictures of a death in the level (proof/): who draws what at one death, as the bodies'
painter (Q3) and the effects' (Q7) settled it on Dec 3, 2026, 3:08 AM MT: the body falling and its shadow are
the bodies'; the flash, the sparks, the dust, the splinters and the blood or grit are the effects'.

Run: node src/world/bodies/dev/still.mjs --seed <seed> --death <second>     (in each of the two trees)
     python3 assets-src/body-la1-gargoyle-hound/death-proof.py <settled> <as it stands> <EN1 sheet> <FX7-1> <words>

  <settled>       the folder that holds DEATH.json and its stills of the tree where the effects' burst is named
                  (this rev with the effects' branch merged in a scratch tree, never pushed)
  <as it stands>  the same of this rev alone (no painter answers for the burst: the scene lays its stand-in)
  <words>         what the settled tree was, for the file's name (the revs merged)

  a sheet a window (JPEG, quality 92). Upper block, the settled tree: the place of the death at four moments,
     at 100 percent and under it at 400 percent (nearest pixel): the first key's tick with no body painter (the
     effects alone), the same tick painted, the second key, the third key; beside them the approved key of
     that body (EN1) at the game's size, at 100 and at 400 percent, on the still's own ground. Lower block: the
     same four moments of this rev as it stands. To the right: the struck boars of FX7-1 at that picture's own
     pixels and at 200 percent.
  a still a window (PNG, the game's own window): the second key's tick of the settled tree.

No size is typed: pixels a L are read from DEATH.json and the drawn sizes from the plan's tables by the two
proof.py. The pictures hold no word: the file names say what each holds.
"""
import importlib.util, json, os, shutil, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PROOF = os.path.join(HERE, 'proof')
PAD = 12
NAMES = {'wide': 'wide', 'ipad': 'iPad', 'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone'}
BODY = {'body-la1-boar-raider': ('Boar Raider', 'EN1-1'), 'body-la1-gargoyle-hound': ('Gargoyle Hound', 'EN1-2')}
# What of FX7-1 a death answers to: the boars the sweep throws back, with their sparks (a box of that picture).
FX_BOX = (640, 400, 1000, 660)
# The crop about the dying body, in L: wide enough for the burst at its last moment.
CROP_L = 3.0


def module(folder):
    spec = importlib.util.spec_from_file_location(folder.replace('-', '_'), os.path.join(ROOT, 'assets-src', folder, 'proof.py'))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def save(im, what, kind='jpg'):
    name = f'Dusk Knight - {what} - {im.width}x{im.height}.{kind}'
    for old in os.listdir(PROOF):
        if old.startswith(f'Dusk Knight - {what} - '):
            os.remove(os.path.join(PROOF, old))
    path = os.path.join(PROOF, name)
    if kind == 'jpg':
        im.convert('RGB').save(path, quality=92)  # a side by side sheet (the lead's rule of Dec 3, 1:03 AM MT)
    else:
        im.save(path, optimize=True)
    print(f'{name}  {os.path.getsize(path)} bytes')
    return path


def ground_of(im):
    px = np.array(im).reshape(-1, 3)
    vals, counts = np.unique(px, axis=0, return_counts=True)
    return tuple(int(v) for v in vals[counts.argmax()])


def crops(folder, stills, half):
    out = []
    for s in stills:
        im = Image.open(os.path.join(folder, os.path.basename(s['file']))).convert('RGB')
        cx, cy = round(s['at']['px']), round(s['at']['py'] - half / 3)
        out.append(im.crop((cx - half, cy - half, cx + half, cy + half)))
    return out


def block(tiles, zoom):
    side = tiles[0].width
    row = Image.new('RGB', (len(tiles) * (side * zoom + PAD) - PAD, side + PAD + side * zoom), (0, 0, 0))
    for i, t in enumerate(tiles):
        x = i * (side * zoom + PAD)
        row.paste(t, (x + (side * zoom - side) // 2, 0))
        row.paste(t.resize((side * zoom, side * zoom), Image.NEAREST), (x, side + PAD))
    return row


def main():
    settled, stands, en1_path, fx_path, words = sys.argv[1:6]
    boar, hound = module('body-la1-boar-raider'), module('body-la1-gargoyle-hound')
    keys = {'body-la1-boar-raider': boar.en1_1(en1_path), 'body-la1-gargoyle-hound': hound.en1_2(en1_path)}
    drawn = {'body-la1-boar-raider': ('h', boar.plan_sizes()[0]), 'body-la1-gargoyle-hound': ('w', hound.plan_sizes()[0])}
    a, b = (json.load(open(os.path.join(f, 'DEATH.json'))) for f in (settled, stands))
    fx = Image.open(fx_path).convert('RGB').crop(FX_BOX)
    os.makedirs(PROOF, exist_ok=True)
    for window, shown in NAMES.items():
        sa = [s for s in a['stills'] if s['window'] == window]
        sb = [s for s in b['stills'] if s['window'] == window]
        if not sa or not sb:
            print(f'{window}: no death in one of the two trees')
            continue
        if [(s['tick'], s['id'], s['body']) for s in sa] != [(s['tick'], s['id'], s['body']) for s in sb]:
            sys.exit(f'{window}: the two trees do not show the same death at the same ticks')
        k = sa[0]['pxPerL']
        half = round(CROP_L * k / 2)
        part = sa[0]['part']
        name, key = BODY[part]
        ta, tb = crops(settled, sa, half), crops(stands, sb, half)
        ground = ground_of(Image.open(os.path.join(settled, os.path.basename(sa[0]['file']))).convert('RGB'))
        ref = keys[part]
        axis, size_l = drawn[part]
        f = size_l * k / (ref.height if axis == 'h' else ref.width)
        small = ref.resize((max(1, round(ref.width * f)), max(1, round(ref.height * f))), Image.LANCZOS)
        tile = Image.new('RGB', (2 * half, 2 * half), ground)
        tile.paste(small, (half - small.width // 2, half + half // 3 - small.height), small)
        zoom = 4
        top, low = block(ta + [tile], zoom), block(tb, zoom)
        fx2 = fx.resize((fx.width * 2, fx.height * 2), Image.LANCZOS)
        right = max(fx.width, fx2.width)
        sheet = Image.new('RGB', (top.width + PAD + right, max(top.height + PAD + low.height, fx.height + PAD + fx2.height)), (0, 0, 0))
        sheet.paste(top, (0, 0))
        sheet.paste(low, (0, top.height + PAD))
        sheet.paste(fx, (top.width + PAD, 0))
        sheet.paste(fx2, (top.width + PAD, fx.height + PAD))
        save(sheet, f'a death of the {name} in the level {shown}, effects alone then three keys at 100 and 400 percent beside {key} ({words}), under them this rev alone, right FX7-1')
        mid = [s for s in sa if s['key'] == 2][0]
        still = Image.open(os.path.join(settled, os.path.basename(mid['file'])))
        save(still, f'a death of the {name} in the level {shown} second key tick {mid["tick"]} ({words})', 'png')
    for src, dst in ((settled, 'death-stills.json'), (stands, 'death-stills-this-rev.json')):
        shutil.copyfile(os.path.join(src, 'DEATH.json'), os.path.join(PROOF, dst))


if __name__ == '__main__':
    main()
