#!/usr/bin/env python3
"""The proof that the word of `graphics_quality` thins the dust and the loose embers of the Steel effects and
nothing a blow is read by: the same tick of the same ride of the real level at high, medium and low.

Run from the repository's root:
    node src/world/effects/dev/still.mjs --tick 13160 --windows wide --quality high --out out/work/q
    node src/world/effects/dev/still.mjs --tick 13160 --windows wide --quality medium --out out/work/q
    node src/world/effects/dev/still.mjs --tick 13160 --windows wide --quality low --out out/work/q
    python3 assets-src/fx-steel/quality_proof.py
The ride is the dev page's own (the scene's own rider, seed 20261202, the wide window; no committed replay).
The part shown is the box about the deaths of the last half second (FACTS of the still), at 100 percent and
enlarged 4 times by whole pixels. Nothing is repainted. One JPEG of quality 92 into proof/.
"""
import json, os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
TICK, W, H, ZOOM, PAD, BG, INK = 13160, 360, 270, 4, 24, (24, 24, 28), (236, 236, 230)


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def main():
    f = font(22)
    cells, said = [], []
    folder = os.path.join(ROOT, 'out', 'work', 'q')
    facts = json.load(open(os.path.join(folder, f'FACTS-t{TICK}.json')))
    for word in ('high', 'medium', 'low'):
        tail = '' if word == 'high' else f'-{word}'
        file = f'level-wide-t{TICK}-painted{tail}.png'
        s = next(x for x in facts['stills'] if x['window'] == 'wide' and x['mode'] == 'painted' and os.path.basename(x['file']) == file)
        kills = [r for r in s['recent'] if r['type'] == 'kill']
        cx, cy = sum(r['px'] for r in kills) // len(kills), sum(r['py'] for r in kills) // len(kills)
        x0, y0 = max(0, min(s['width'] - W, cx - W // 2)), max(0, min(s['height'] - H, cy - H // 2))
        im = Image.open(os.path.join(folder, file)).convert('RGB').crop((x0, y0, x0 + W, y0 + H))
        word = f'graphics_quality {word}'
        cells.append((word, im))
        said.append(f'{len(kills)} deaths and {len([r for r in s["recent"] if r["type"] == "hit"])} hits in the last half second, {s["counts"]["pictures"]} pictures laid')
    head = 112
    sheet = Image.new('RGB', (3 * W * ZOOM + 4 * PAD, head + H * ZOOM + H + 3 * PAD + 40), BG)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), f'Steel deaths in a crowd at the three words of the graphics quality: the dust and the loose embers are thinned by the body\'s id, the spray, the splinters and the flash stand. The real level (the page\'s own ride, seed 20261202, no committed replay), wide window, tick {TICK}. GENERATED pieces (gpt_image_2_6_flare) laid by code.', font=f, fill=INK)
    for i, (word, im) in enumerate(cells):
        x = PAD + i * (W * ZOOM + PAD)
        d.text((x, PAD + 30), f'{word}.', font=font(18), fill=INK)
        d.text((x, PAD + 54), f'{said[i][0].upper()}{said[i][1:]}.', font=font(18), fill=INK)
        sheet.paste(im.resize((W * ZOOM, H * ZOOM), Image.NEAREST), (x, head))
        d.text((x, head + H * ZOOM + PAD - 6), '100 percent:', font=f, fill=INK)
        sheet.paste(im, (x, head + H * ZOOM + PAD + 28))
    what = 'Steel deaths in a crowd in the real level at graphics quality high medium and low at 100 and 400 percent'
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    path = os.path.join(HERE, 'proof', f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.jpg')
    sheet.save(path, quality=92)
    print(os.path.relpath(path, ROOT), os.path.getsize(path))


if __name__ == '__main__':
    main()
