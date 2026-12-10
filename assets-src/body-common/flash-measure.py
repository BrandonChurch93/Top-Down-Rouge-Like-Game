#!/usr/bin/env python3
"""THE FLASH MADE AT THE DRAW, the measure from the packs (the lead's order of Dec 4, 2026, 4:17 PM MT: "which frames
of your folders are flash frames and their bytes by kind (MEASURED from the packs)").

Run: python3 assets-src/body-common/flash-measure.py [--assets <a public/assets folder>]     (after `npm run art`)

For every part of the bodies' builder, from the pack's own pack.json and sheets:
  the flash frames by kind (the whole key's; the head's layer; what stays), how many, and their bytes of picture
  memory once loaded (width x height x 4 of each frame's box on its sheet; what the frames cost in the sheets' files
  cannot be told frame by frame);
  for a flash frame the draw can make (src/world/bodies/flash.ts, flashFrom): whether its box, its size in L and its
  anchor are its plain frame's, the most its opacity differs from the plain frame's in a pixel AS PACKED, and the
  most a colour of it is off white where it is not clear; and the same opacity's difference in the RING of RING_PX
  px round the box on the sheet (what a draw between two pixels reads beyond the box's edge). The rule holds in the
  pack if all four say nothing.
Writes assets-src/body-common/proof/flash-measure.json. No picture is made, none changed.
"""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PARTS = ['body-la1-boar-raider', 'body-la1-gargoyle-hound', 'body-la1-boar-raider-elite', 'body-la1-gargoyle-hound-elite', 'body-la1-ogre-knight']
PREFIX = 'flash-'
STORED = ('head-', 'nohead-')   # src/world/bodies/flash.ts, FLASH.stored
BYTES_A_PIXEL = 4
RING_PX = 2   # the sheet's pixels round a frame's box that a draw between two pixels, or one mip step, can read
Image.MAX_IMAGE_PIXELS = None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--assets', default=os.path.join(ROOT, 'public', 'assets'))
    a = ap.parse_args()
    packs = {}
    for name in sorted(os.listdir(a.assets)):
        at = os.path.join(a.assets, name, 'pack.json')
        if not os.path.isfile(at):
            continue
        said = json.load(open(at))
        if any(k.split('/')[0] in PARTS for k in said.get('frames', {})):
            packs[name] = said
    if not packs:
        raise SystemExit('no pack holds a part of the bodies: run npm run art')
    out = {'packs': {}, 'parts': {}, 'kinds': {}}
    worst = {'box': 0, 'opacity': 0, 'white': 0, 'ring': 0}
    for name, said in packs.items():
        sheets = []
        for s in said['sheets']:
            file = os.path.join(a.assets, name, s['file'])
            sha = hashlib.sha256(open(file, 'rb').read()).hexdigest()
            if sha != s['sha256']:
                raise SystemExit(f'{file}: not the sheet pack.json names')
            sheets.append(np.array(Image.open(file).convert('RGBA')))
        out['packs'][name] = {'pxPerL': said['pxPerL'], 'sheets': [{k: s[k] for k in ('file', 'width', 'height', 'bytes', 'sha256')} for s in said['sheets']]}
        frames = said['frames']
        px = lambda f, g=0: sheets[f['sheet']][max(0, f['y'] - g):f['y'] + f['h'] + g, max(0, f['x'] - g):f['x'] + f['w'] + g].astype(int)
        for full, f in sorted(frames.items()):
            part, frame = full.split('/', 1)
            if part not in PARTS:
                continue
            row = out['parts'].setdefault(part, {'pack': name, 'frames': 0, 'bytes': 0, 'kinds': {}})
            mem = f['w'] * f['h'] * BYTES_A_PIXEL
            row['frames'] += 1
            row['bytes'] += mem
            if not frame.startswith(PREFIX):
                continue
            of = frame[len(PREFIX):]
            layer = next((l for l in STORED if of.startswith(l)), None)
            kind = PREFIX + layer.rstrip('-') if layer else 'flash'
            k = row['kinds'].setdefault(kind, {'frames': 0, 'bytes': 0, 'made': layer is None, 'boxOff': 0, 'opacityOffMost': 0, 'whiteOffMost': 0, 'ringOffMost': 0})
            k['frames'] += 1
            k['bytes'] += mem
            if layer is not None:
                continue
            plain = frames.get(f'{part}/{of}')
            if plain is None:
                raise SystemExit(f'{full}: the pack holds no plain frame {part}/{of}')
            if any(plain[c] != f[c] for c in ('w', 'h', 'wL', 'hL', 'ax', 'ay')):
                k['boxOff'] += 1
                continue
            fl, pl = px(f), px(plain)
            k['opacityOffMost'] = max(k['opacityOffMost'], int(np.abs(fl[..., 3] - pl[..., 3]).max()))
            fr, pr = px(f, RING_PX), px(plain, RING_PX)
            if fr.shape != pr.shape:
                k['ringOffMost'] = 255
            else:
                k['ringOffMost'] = max(k['ringOffMost'], int(np.abs(fr[..., 3] - pr[..., 3]).max()))
            seen = fl[..., 3] > 0
            if seen.any():
                k['whiteOffMost'] = max(k['whiteOffMost'], int((255 - fl[..., :3][seen]).max()))
    for part in PARTS:
        if part not in out['parts']:
            raise SystemExit(f'{part}: in no pack')
        row = out['parts'][part]
        for kind, k in row['kinds'].items():
            t = out['kinds'].setdefault(kind, {'frames': 0, 'bytes': 0, 'made': k['made']})
            t['frames'] += k['frames']
            t['bytes'] += k['bytes']
            worst['box'] = max(worst['box'], k['boxOff'])
            worst['opacity'] = max(worst['opacity'], k['opacityOffMost'])
            worst['white'] = max(worst['white'], k['whiteOffMost'])
            worst['ring'] = max(worst['ring'], k['ringOffMost'])
            print(f"MEASURED {part} {kind}: {k['frames']} frames, {k['bytes']:,} bytes of picture memory" + (f"; as packed against its plain frame: {k['boxOff']} with another box, opacity off by at most {k['opacityOffMost']} of 255, colour off white by at most {k['whiteOffMost']} of 255, opacity in the ring of {RING_PX} px round the box off by at most {k['ringOffMost']} of 255" if k['made'] else '; STORED (the draw cannot make it: its plain frame holds its outline)'))
        print(f"MEASURED {part}: all its frames {row['frames']}, {row['bytes']:,} bytes of picture memory")
    made = sum(t['bytes'] for t in out['kinds'].values() if t['made'])
    kept = sum(t['bytes'] for t in out['kinds'].values() if not t['made'])
    out['madeBytes'], out['storedBytes'] = made, kept
    out['madeFrames'] = sum(t['frames'] for t in out['kinds'].values() if t['made'])
    out['storedFrames'] = sum(t['frames'] for t in out['kinds'].values() if not t['made'])
    out['worst'] = worst
    out['ringPx'] = RING_PX
    out['tree'] = subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=os.path.dirname(os.path.abspath(a.assets)), capture_output=True, text=True).stdout.strip()
    print(f"MEASURED, the five parts: the draw can make {out['madeFrames']} flash frames, {made:,} bytes of picture memory; {out['storedFrames']} stay stored, {kept:,} bytes")
    print(f"MEASURED, the rule in the pack: {worst['box']} made frames with a box not their plain frame's; opacity off by at most {worst['opacity']} of 255; colour off white by at most {worst['white']} of 255; opacity in the ring of {RING_PX} px round the box off by at most {worst['ring']} of 255")
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    with open(os.path.join(HERE, 'proof', 'flash-measure.json'), 'w') as fh:
        json.dump(out, fh, indent=1, sort_keys=True)
        fh.write('\n')
    if worst['box'] or worst['opacity'] or worst['white'] or worst['ring']:
        raise SystemExit('THE RULE DOES NOT HOLD IN THE PACK')


if __name__ == '__main__':
    main()
