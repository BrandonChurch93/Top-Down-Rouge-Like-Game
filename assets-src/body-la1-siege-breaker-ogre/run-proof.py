#!/usr/bin/env python3
"""The Breaker Charge's run, its four keys before and now, as one picture in proof/ (the map's row O393).

Above: the four keys of the rev named (read out of git, never checked out), cut from take 4. Below: the four keys
of this tree (takes 8, 10, 6 and 11). Every key at 100 percent of the keys' own scale on one ground line, in the
run's order; under each the ground the boot on the ground asks to the next key, in L, as run-steps.py measures it
(run for this tree; the figures of the rev named are the ones its recipe holds).
Run from the repository's root:  python3 assets-src/body-la1-siege-breaker-ogre/run-proof.py [rev]
"""
import io, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
REV = sys.argv[1] if len(sys.argv) > 1 else 'f7801f0d'
NAMES = [f'charge-strike-{i}' for i in range(1, 5)]
SAY = ['near step', 'rise', 'far step', 'drop']
BEFORE = [0.768, 0.242, 0.65, 0.603]  # MEASURED by run-steps.py on the rev named (its RECIPE.md, What a fresh eye would fault)
BOX = (440, 420, 1000, 910)
GROUND = (96, 112, 92)


def old(name):
    rel = os.path.relpath(os.path.join(HERE, 'keys', name + '.png'), ROOT)
    return Image.open(io.BytesIO(subprocess.run(['git', 'show', f'{REV}:{rel}'], cwd=ROOT, capture_output=True, check=True).stdout)).convert('RGBA')


def main():
    said = subprocess.run([sys.executable, os.path.join(HERE, 'run-steps.py')], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    steps = json.loads(said[:said.index('MEASURED:')])
    now = steps['paintedStepL']; rule = steps['rulesPoseL']
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20)
    cw, ch, lab = BOX[2] - BOX[0], BOX[3] - BOX[1], 92
    out = Image.new('RGB', (cw * 4, (ch + lab) * 2), (24, 24, 24)); d = ImageDraw.Draw(out)
    rows = ((f'BEFORE, rev {REV}: one sheet, take 4', [old(n) for n in NAMES], BEFORE),
            ('NOW: takes 8, 10, 6 and 11, one sheet a key', [Image.open(os.path.join(HERE, 'keys', n + '.png')).convert('RGBA') for n in NAMES], now))
    for r, (title, ims, st) in enumerate(rows):
        y = r * (ch + lab)
        for i, im in enumerate(ims):
            cell = Image.new('RGBA', (cw, ch), GROUND + (255,)); cell.alpha_composite(im.crop(BOX))
            out.paste(cell.convert('RGB'), (i * cw, y + lab))
            d.text((i * cw + 8, y + 34), f'{NAMES[i]}, the {SAY[i]}', fill=(240, 240, 240), font=font)
            d.text((i * cw + 8, y + 62), f'its boot asks {st[i]} L to the next key', fill=(240, 232, 160), font=font)
        d.text((8, y + 6), f'{title}. The boot on the ground, key to key; the rules give {rule} L a pose', fill=(255, 255, 255), font=font)
    name = f"Dusk Knight - Siege-Breaker Ogre Breaker Charge the run's four keys before and now at 100 percent of the keys - {out.width}x{out.height}.jpg"
    for o in os.listdir(os.path.join(HERE, 'proof')):
        if o.startswith("Dusk Knight - Siege-Breaker Ogre Breaker Charge the run's four keys before and now"):
            os.remove(os.path.join(HERE, 'proof', o))
    out.save(os.path.join(HERE, 'proof', name), quality=92)
    print(name, os.path.getsize(os.path.join(HERE, 'proof', name)), 'bytes')


if __name__ == '__main__':
    main()
