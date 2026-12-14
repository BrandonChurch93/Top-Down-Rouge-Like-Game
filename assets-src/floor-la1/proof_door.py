#!/usr/bin/env python3
"""assets-src/floor-la1/proof_door.py: the floor and the solids as the game shows them through the app's door,
beside the approved LA1 at the same pixels a L, as JPEG of quality 92 into assets-src/floor-la1/proof/.

  node src/world/sheets/dev/painted.mjs --what "look wide" --door --at 120 --window wide --out <stills>
  node src/world/sheets/dev/painted.mjs --what "look phoneUpright" --door --at 120 --window phoneUpright --out <stills>
  python3 assets-src/floor-la1/proof_door.py --stills <stills> --rev "WORLD 5 86378726"

The stills are the sheets' painter's own (its dev page of the real level: `install`, the door's `enter` of the
run's level, a run of the real rules ridden by the dev rider); no committed replay is ridden. This script lays
each beside LA1 and changes no pixel of either but for LA1's scale.
"""
import io, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
STILLS = sys.argv[sys.argv.index('--stills') + 1]
REV = sys.argv[sys.argv.index('--rev') + 1]
QUALITY, MOST = 92, 3_000_000
PALE = (219, 212, 206)
VIEWS = json.load(open(os.path.join(ROOT, 'tests', 'world', 'floors', 'layouts.json')))
# LA1's own scale, by its knight's ruler (references/drafts/round-6/extra/ground/pair/NOTE.md, line 8: 150 px a L)
LA1_PX_PER_L = 150.0
WINDOWS = (('wide', 'wide', 'the wide window'), ('phoneUpright', 'phoneUpright', 'the upright phone'))

def approved(code):
    names = subprocess.check_output(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-C', ROOT, 'ls-tree', '-r', '--name-only', 'HEAD', '--', 'references/approved'], text=True).splitlines()
    path = next(n for n in names if f' - Approved - {code} - ' in n)
    return Image.open(io.BytesIO(subprocess.check_output(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-C', ROOT, 'show', 'HEAD:' + path]))).convert('RGB')

def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def px_per_l(window):
    def find(o):
        if isinstance(o, dict):
            if o.get('window') == window and 'pxPerL' in o: return o['pxPerL']
            for v in o.values():
                r = find(v)
                if r: return r
        if isinstance(o, list):
            for v in o:
                r = find(v)
                if r: return r
        return None
    got = find(VIEWS)
    assert got, f'layouts.json names no pixels a L for the window {window}'
    return float(got)

def main():
    la1 = approved('LA1')
    for window, key, said in WINDOWS:
        facts = json.load(open(os.path.join(STILLS, f'look-{window.lower()}-pair.json')))
        name = next(n for n in os.listdir(STILLS) if n.startswith(f'Dusk Knight - look {window} painted') and n.endswith('.png'))
        still = Image.open(os.path.join(STILLS, name)).convert('RGB')
        px = px_per_l(key)
        k = px / LA1_PX_PER_L
        ref = la1.resize((round(la1.width * k), round(la1.height * k)), Image.LANCZOS)
        pad, label = 12, 24
        out = Image.new('RGB', (pad + ref.width + pad + still.width + pad, pad + label + max(ref.height, still.height) + pad), PALE)
        d = ImageDraw.Draw(out)
        d.text((pad, pad), f'approved LA1 at {px:g} px a L', fill=(20, 20, 20), font=font(13))
        d.text((pad + ref.width + pad, pad), f'{said}, {still.width}x{still.height}, through the door on {REV}: seed {facts["seed"]}, tick {facts["tick"]}, the dev rider\'s own ride of the real rules, no committed replay', fill=(20, 20, 20), font=font(13))
        out.paste(ref, (pad, pad + label)); out.paste(still, (pad + ref.width + pad, pad + label))
        file = f'Dusk Knight - Floor and solids through the door on {REV} beside LA1, {said}, seed {facts["seed"]} tick {facts["tick"]} - {out.width}x{out.height}.jpg'
        path = os.path.join(HERE, 'proof', file)
        out.save(path, 'JPEG', quality=QUALITY)
        assert os.path.getsize(path) <= MOST, f'{file} is over 3 MB'
        print(file, os.path.getsize(path), 'bytes')

main()
