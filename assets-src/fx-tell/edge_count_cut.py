#!/usr/bin/env python3
"""
The stills of edge_count.py cut to what it counts, for the disk (24 states of 19 whole pictures are about 2.7 GB; this machine had 1.7 GB free): every
finished state's folder under out/work/ec and out/work/ec_bare keeps the pictures of the tell's ticks alone, each cut to a square about the mark (the mark's
own point and radius as the page said them when it was laid, carried to each tick by his drawn point and his place in the state, so that every state of a
window is cut alike on a tick; MARGIN px about it). The cut of each tick is written to <folder>/cuts.json. Run as often as wanted while the jobs go on.
  python3 assets-src/fx-tell/edge_count_cut.py
"""
import json
from pathlib import Path

from PIL import Image

WORK = Path(__file__).resolve().parent.parent.parent / 'out/work'
MARGIN = 48   # PICK of this script: px of floor kept about the mark's reach


def main():
    for folder in ('ec', 'ec_bare'):
        for jf in sorted((WORK / folder).glob('tellfilm-*.json')):
            d = jf.with_suffix('')
            if (d / 'cuts.json').exists() or not d.is_dir():
                continue
            window = jf.stem.split('-')[1]
            ref = WORK / 'ec' / f'tellfilm-{window}-rim.json'
            if not ref.exists():
                continue
            r = json.loads(ref.read_text())
            tell = {tw['tick'] for tw in r['twins']}
            mark, ppl = r['mark'], float(r['pxPerL'])
            j = json.loads(jf.read_text())
            W, H = int(j['width']), int(j['height'])
            half = int(mark['rPx'] + MARGIN)
            cuts = {}
            for p in j['pictures']:
                f = d / f'{p["frame"]:04d}.png'
                if p['tick'] not in tell:
                    f.unlink()
                    continue
                # the mark's point on this tick's picture: his drawn point and the mark's place off his in the state (the page's camera lays 1 L as pxPerL px both ways)
                mx = p['drawn']['knight']['px'] + (mark['shape']['x'] - p['rider']['x']) * ppl
                my = p['drawn']['knight']['py'] + (mark['shape']['y'] - p['rider']['y']) * ppl
                l, t = int(min(max(round(mx) - half, 0), W - 2 * half)), int(min(max(round(my) - half, 0), H - 2 * half))
                box = (max(l, 0), max(t, 0), min(l + 2 * half, W), min(t + 2 * half, H))
                im = Image.open(f).convert('RGB')
                if im.size != (W, H):
                    raise SystemExit(f'{f}: not the window\'s size')
                im.crop(box).save(f)
                cuts[str(p['tick'])] = list(box)
            (d / 'cuts.json').write_text(json.dumps({'window': [W, H], 'margin': MARGIN, 'cuts': cuts}, indent=1) + '\n')
            print(f'{folder}/{d.name}: {len(cuts)} pictures kept, cut to {box[2] - box[0]}x{box[3] - box[1]}')


if __name__ == '__main__':
    main()
