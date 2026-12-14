#!/usr/bin/env python3
"""assets-src/floor-la1/proof_courtyard.py: the Walled Courtyard's pillars as the game's painter draws them
(the class 'pillar' of the rules, src/world/floors/solids.ts, through the app's door), beside the approved LA1
at the same pixels a L, as JPEG of quality 92 into assets-src/floor-la1/proof/.

  node tests/world/floors/dev/courtyard-still.mjs --windows wide --toward 0,1 --share 0.5 --out out/work/floors/courtyard/wide
  node tests/world/floors/dev/courtyard-still.mjs --windows phoneUpright --toward 1,2 --share 0.5 --out out/work/floors/courtyard/phoneUpright
  python3 assets-src/floor-la1/proof_courtyard.py --stills out/work/floors/courtyard --rev "main 470a8a74"

The stills are the floors' own (tests/world/floors/dev/courtyard.ts: `install`, the door's `enter` of the run's
level, a run of the real rules at the first land's first Walled Courtyard ridden by the page's own rider); no
committed replay is ridden. This script lays each beside LA1 and changes no pixel of either but for LA1's
scale; the third sheet cuts each pillar in view out of the stills and shows it at 300 percent, each pixel
three times (nearest), with its frame's name from src/world/floors/solids.json.
"""
import io, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
STILLS = sys.argv[sys.argv.index('--stills') + 1]
REV = sys.argv[sys.argv.index('--rev') + 1]
QUALITY, MOST = 92, 3_000_000
PALE = (219, 212, 206)
INK = (20, 20, 20)
# LA1's own scale, by its knight's ruler (references/drafts/round-6/extra/ground/pair/NOTE.md, line 8: 150 px a L)
LA1_PX_PER_L = 150.0
WINDOWS = (('wide', 'the wide window'), ('phoneUpright', 'the upright phone'))
# The cut about a pillar's foot, in L: the proof's own frame, no size of the game.
CUT_SIDE_L, CUT_UP_L, CUT_DOWN_L = 1.5, 2.6, 0.9
TIMES = 3
PILLAR = 'pillar'

def approved(code):
    names = subprocess.check_output(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-C', ROOT, 'ls-tree', '-r', '--name-only', 'HEAD', '--', 'references/approved'], text=True).splitlines()
    path = next(n for n in names if f' - Approved - {code} - ' in n)
    return Image.open(io.BytesIO(subprocess.check_output(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-C', ROOT, 'show', 'HEAD:' + path]))).convert('RGB')

def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def keep(out, file):
    path = os.path.join(HERE, 'proof', file)
    out.save(path, 'JPEG', quality=QUALITY)
    assert os.path.getsize(path) <= MOST, f'{file} is over 3 MB'
    print(file, os.path.getsize(path), 'bytes')

def main():
    la1 = approved('LA1')
    frames = [r['frame'] for r in json.load(open(os.path.join(ROOT, 'src', 'world', 'floors', 'solids.json')))['solids'] if r['class'] == PILLAR]
    cuts = []
    for window, said in WINDOWS:
        facts = next(s for s in json.load(open(os.path.join(STILLS, window, 'FACTS.json')))['stills'] if s['kind'] == 'through the door')
        still = Image.open(os.path.join(ROOT, facts['file'])).convert('RGB')
        view = facts['view']
        px = still.width / view['w']
        k = px / LA1_PX_PER_L
        ref = la1.resize((round(la1.width * k), round(la1.height * k)), Image.LANCZOS)
        pad, label = 12, 24
        out = Image.new('RGB', (pad + ref.width + pad + still.width + pad, pad + label + max(ref.height, still.height) + pad), PALE)
        d = ImageDraw.Draw(out)
        d.text((pad, pad), f'approved LA1 at {px:g} px a L', fill=INK, font=font(13))
        d.text((pad + ref.width + pad, pad), f'{said}, {still.width}x{still.height}, {facts["level"]} (Walled Courtyard) through the door on {REV}: seed {facts["seed"]}, tick {facts["tick"]}, the page\'s own ride of the real rules, no committed replay', fill=INK, font=font(13))
        out.paste(ref, (pad, pad + label)); out.paste(still, (pad + ref.width + pad, pad + label))
        keep(out, f'Dusk Knight - Courtyard pillars LA1 by the painter of the game on {REV} beside LA1, {said}, {facts["level"]} seed {facts["seed"]} tick {facts["tick"]} - {out.width}x{out.height}.jpg')
        for p in facts['pillars']:
            x = still.width / 2 + (p['x'] - view['x']) * px
            y = still.height / 2 + (p['y'] - view['y']) * px
            box = (round(x - CUT_SIDE_L * px), round(y - CUT_UP_L * px), round(x + CUT_SIDE_L * px), round(y + CUT_DOWN_L * px))
            if box[0] < 0 or box[1] < 0 or box[2] > still.width or box[3] > still.height: continue
            cut = still.crop(box)
            cuts.append((f'{frames[p["id"] % len(frames)]}, pillar {p["id"]}, {said}, {px:.4g} px a L', cut.resize((cut.width * TIMES, cut.height * TIMES), Image.NEAREST)))
    pad, label = 12, 24
    out = Image.new('RGB', (pad + sum(c.width + pad for _, c in cuts), pad + label + label + max(c.height for _, c in cuts) + pad), PALE)
    d = ImageDraw.Draw(out)
    d.text((pad, pad), f'The pillars in view cut from the two stills of {REV} at {TIMES * 100} percent, each pixel {TIMES} times: the game\'s painter for the class pillar, the page\'s own ride, no committed replay', fill=INK, font=font(13))
    x = pad
    for said, c in cuts:
        d.text((x, pad + label), said, fill=INK, font=font(12))
        out.paste(c, (x, pad + label + label)); x += c.width + pad
    keep(out, f'Dusk Knight - Courtyard pillars LA1 by the painter of the game on {REV} at {TIMES * 100} percent - {out.width}x{out.height}.jpg')

main()
