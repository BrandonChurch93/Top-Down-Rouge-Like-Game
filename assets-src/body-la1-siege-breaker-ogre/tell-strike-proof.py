#!/usr/bin/env python3
"""Makes one work-in-progress picture of an attack of the Siege-Breaker Ogre in the real level (proof/): the wide
still in the attack's tell beside the wide still at the strike's first tick, both with the painted Ogre AS THE
SCENE'S ITEM SAYS IT (the game's own path: the item's state and card, no word of the dev page's), and under each
the Ogre of that still at 400 percent (nearest pixel).

Run: node src/world/bodies/big/dev/still.mjs --replay <replay> --fight 1 --moment tell:smash:0.85 --windows wide --out <tell>
     node src/world/bodies/big/dev/still.mjs --replay <replay> --fight 1 --moment strike:smash:0 --windows wide --out <strike>
     python3 assets-src/body-la1-siege-breaker-ogre/tell-strike-proof.py <tell> <strike> "Overhead Smash" "<whose ride>"

No size is typed: the stills' pixels a L, the body's place and the view are read from each FACTS-fight1.json, the
drawn length from the part. The picture holds no word: the file name says what it holds.
A file's name is at most 255 bytes: the name says the attack, the loop, what stands in the way and whose ride;
that the Ogre is drawn as the scene's item says it is this script's only way and is said here.
"""
import importlib.util, json, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
spec = importlib.util.spec_from_file_location('level_proof', os.path.join(HERE, 'level-proof.py'))
lp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(lp)
ZOOM = 4


def still_of(out, phase):
    facts = json.load(open(os.path.join(ROOT, out, 'FACTS-fight1.json')))
    f = next(s for s in facts['stills'] if s.get('window') == 'wide' and str(s.get('file', '')).endswith('-item.png'))
    if f['phase'] != phase:
        raise SystemExit(f'{out}: the still stands in {f["phase"]} {f["attack"]}, not in {phase}')
    return f, Image.open(os.path.join(ROOT, f['file'])).convert('RGB')


def main():
    tell_out, strike_out, attack, ride = sys.argv[1:5]
    part = json.load(open(os.path.join(HERE, 'part.json')))
    pairs = [still_of(tell_out, 'tell'), still_of(strike_out, 'strike')]
    if pairs[0][0]['attack'] != pairs[1][0]['attack']:
        raise SystemExit('the two stills are not of one attack')
    w, h = pairs[0][1].size
    side = round(part['size']['L'] * pairs[0][0]['pxPerL'] * lp.CLOSE)
    sheet = Image.new('RGB', (2 * w + 3 * lp.PAD, h + side * ZOOM + 3 * lp.PAD), (24, 24, 24))
    for k, (f, im) in enumerate(pairs):
        x = lp.PAD + k * (w + lp.PAD)
        sheet.paste(im, (x, lp.PAD))
        close = im.crop(lp.box_about(f, part, side, side)).resize((side * ZOOM, side * ZOOM), Image.NEAREST)
        sheet.paste(close, (x + (w - close.width) // 2, h + 2 * lp.PAD))
        print(f'{f["phase"]} {f["attack"]}: step {f["step"]}, tick {f["tick"]}, {f["until"] - f["tick"]} ticks left; {os.path.basename(f["file"])} {f["sha256"][:12]}')
    lp.save(sheet, f'Work In Progress - {lp.BODY} {attack} tell beside the strike\'s first tick, wide and at 400 percent, {ride}')


main()
