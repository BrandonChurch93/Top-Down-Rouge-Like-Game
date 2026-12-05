#!/usr/bin/env python3
"""Cuts the frames of a clip of the game (src/world/bodies/big/dev/still.mjs, --clip) round the body, so that a clip of
some seconds does not fill the disk: each frame of <dir>/clip/ (the whole window) becomes <dir>/<name>/clip/NNNN.png,
a box of BOX px whose place is the body's place as the game told it (FACTS-fight0.json, the clip's `track`), and
<dir>/<name>/boxes.json says, a frame, the box's corner in the window and the body's feet inside the box. The whole
frames are then removed; FACTS-fight0.json and the stills of the moment are copied beside the cut frames.

Run: python3 assets-src/body-la1-skull-banner-warchief/crop-clip.py <dir> <name>
Nothing is drawn or changed: every pixel kept is the game's own. BOX is this script's, no size of the game.
"""
import json, os, shutil, sys
from PIL import Image

BOX, LEFT, ABOVE = (640, 460), 320, 330


def clip_of(o):
    if isinstance(o, dict):
        if 'track' in o and 'clip' in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            found = clip_of(v)
            if found:
                return found
    return None


def main():
    root, name = sys.argv[1], sys.argv[2]
    facts = json.load(open(os.path.join(root, 'FACTS-fight0.json')))
    clip = clip_of(facts)
    track = clip['track']
    first = next(t for t in track if t)     # before the body stands in the world the box waits where it will stand
    if 'boxes' in clip:
        # still.mjs --clip-box cut the frames itself: they are moved as they are, with the boxes it wrote
        shutil.rmtree(os.path.join(root, name), ignore_errors=True)
        os.makedirs(os.path.join(root, name))
        shutil.move(os.path.join(root, 'clip'), os.path.join(root, name, 'clip'))
        json.dump(clip['boxes'], open(os.path.join(root, name, 'boxes.json'), 'w'))
        shutil.copy(os.path.join(root, 'FACTS-fight0.json'), os.path.join(root, name))
        for s in os.listdir(root):
            if s.startswith('fight0-') and s.endswith('.png'):
                shutil.copy(os.path.join(root, s), os.path.join(root, name))
        print(f'{name}: {len(clip["boxes"])} frames, cut round the body by the page')
        return
    os.makedirs(os.path.join(root, name, 'clip'), exist_ok=True)
    px = next(s['pxPerL'] for s in facts['stills'] if 'pxPerL' in s)
    boxes = []
    for i, t in enumerate(track):
        t = t or first
        im = Image.open(os.path.join(root, 'clip', f'{i:04d}.png')).convert('RGB')
        cx = clip['width'] / 2 + (t['body']['x'] - t['view']['x']) * px
        cy = clip['height'] / 2 + (t['body']['y'] - t['view']['y']) * px
        x0 = max(0, min(clip['width'] - BOX[0], round(cx - LEFT)))
        y0 = max(0, min(clip['height'] - BOX[1], round(cy - ABOVE)))
        im.crop((x0, y0, x0 + BOX[0], y0 + BOX[1])).save(os.path.join(root, name, 'clip', f'{i:04d}.png'))
        boxes.append([x0, y0, round(cx - x0, 2), round(cy - y0, 2)])
    json.dump(boxes, open(os.path.join(root, name, 'boxes.json'), 'w'))
    shutil.copy(os.path.join(root, 'FACTS-fight0.json'), os.path.join(root, name))
    for s in os.listdir(root):
        if s.startswith('fight0-') and s.endswith('.png'):
            shutil.copy(os.path.join(root, s), os.path.join(root, name))
    shutil.rmtree(os.path.join(root, 'clip'))
    print(f'{name}: {len(boxes)} frames cut round the body')


if __name__ == '__main__':
    main()
