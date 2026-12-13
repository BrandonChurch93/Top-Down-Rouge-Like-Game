#!/usr/bin/env python3
"""THE ARMOUR'S MEAN COLOUR in the approved EN1-3, the approved EN11-1 and the elite's built walk key (row O1534;
the lead's ruling (d) of Dec 5, 2026, 5:32 AM MT: "OWED with his hand-in, a measure and no cure: the mean colour of
the armour in EN1-3, EN11-1 and the built walk key. Regrade nothing now.").

Run: python3 assets-src/<the regular's part>-elite/armour-colour.py <the approved sheet of its rim form>

The approved sheet is read where the caller keeps it (one file of references/approved/, never a checkout of the
folder). The three pictures: the regular's approved cut (passed-in/ of the regular's folder), this body's figure of
the approved sheet of rim forms (body-common/rimform.py), and the file part.json names for the walk's first key,
which is what the packer packs. Each is cut to its paint. The plates and their boxes are armour-colour.json's (a
pick, said there). MEASURED in each box over its opaque pixels: the mean of red, green and blue, the luminance of
that mean (0.2126 R + 0.7152 G + 0.0722 B on the stored values of 0 to 255), its chroma (the largest of the three
less the smallest) and the median of the pixels' luminance; and the same over every opaque pixel of the figure.
The script stops if a box holds a pixel that is not opaque. It writes proof/armour-colour-measures.json and one
sheet with the boxes drawn and each mean as a swatch. Nothing is regraded, no key is written.
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
NAME = os.path.basename(HERE)
REG = os.path.join(ROOT, 'assets-src', NAME[:-len('-elite')])
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S     # noqa: E402
import rimform        # noqa: E402

SPEC = json.load(open(os.path.join(HERE, 'armour-colour.json')))
WEIGHTS = np.array([0.2126, 0.7152, 0.0722])
OPAQUE = 128  # a cut's alpha inside a plate is 252 or 253, not 255: opaque is the upper half
GROUND = (120, 120, 120)   # the sheet's own ground: the pictures are sources, not the game's window
PAD, SWATCH = 16, (150, 44)
BOX = (255, 255, 255)


def measure(px):
    """px: opaque pixels, n x 3."""
    mean = px.mean(axis=0)
    return {'pixels': int(len(px)), 'mean': [round(float(v), 1) for v in mean], 'luminance': round(float(mean @ WEIGHTS), 1),
            'chroma': round(float(mean.max() - mean.min()), 1), 'medianLuminance': round(float(np.median(px @ WEIGHTS)), 1)}


def main():
    if len(sys.argv) != 2:
        sys.exit('armour-colour.py <the approved sheet of its rim form>')
    part = json.load(open(os.path.join(HERE, 'part.json')))
    walk = part['looks'][0]['sets']['move'][0]
    built_file = next(f['file'] for f in part['frames'] if f['name'] == walk)
    reg_ref = next(f for f in sorted(os.listdir(os.path.join(REG, 'passed-in'))) if f.endswith('-crop-alpha.png'))
    fig, rim_name, where = rimform.figure(sys.argv[1], rimform.id_of(NAME))
    reg_name = reg_ref[:-len('-crop-alpha.png')]
    pictures = [
        (reg_name, f'approved {reg_name}: the regular, a cut of the approved sheet, NOT built', S.trimmed(Image.open(os.path.join(REG, 'passed-in', reg_ref)))),
        (rim_name, f'approved {rim_name}: the {where} figure of the approved rim sheet, NOT built', S.trimmed(fig)),
        ('built', f'BUILT: {built_file} of {NAME}, walk key 1 as packed', S.trimmed(Image.open(os.path.join(HERE, built_file)))),
    ]
    if set(SPEC['boxes']) != {k for k, _, _ in pictures}:
        sys.exit(f'STOPPED: armour-colour.json names boxes of {sorted(SPEC["boxes"])}, the pictures are {[k for k, _, _ in pictures]}')
    font, small = ImageFont.load_default(size=15), ImageFont.load_default(size=13)
    out, cells = {}, []
    for key, words, im in pictures:
        a = np.asarray(im.convert('RGBA'))
        row = {'file': words, 'sizePx': list(im.size), 'plates': {}, 'figure': measure(a[a[..., 3] >= OPAQUE][:, :3].astype(float))}
        lines = [f'every opaque pixel: {row["figure"]["mean"]}, luminance {row["figure"]["luminance"]}']
        shown = Image.new('RGB', im.size, GROUND)
        shown.paste(im, (0, 0), im)
        d = ImageDraw.Draw(shown)
        sw = []
        for plate, (l, t, r, b) in zip(SPEC['plates'], SPEC['boxes'][key]):
            cut = a[t:b, l:r]
            if (cut[..., 3] < OPAQUE).any():
                sys.exit(f'STOPPED: {key}, {plate}: the box [{l}, {t}, {r}, {b}] holds a pixel that is not opaque')
            m = measure(cut[..., :3].reshape(-1, 3).astype(float))
            row['plates'][plate] = {'box': [l, t, r, b], **m}
            d.rectangle([l - 1, t - 1, r, b], outline=BOX)
            sw.append((tuple(int(round(v)) for v in m['mean']), f'{plate}: {m["mean"]}, luminance {m["luminance"]}, chroma {m["chroma"]}'))
        out[key] = row
        cell = Image.new('RGB', (max(im.width, 560), im.height + PAD + (SWATCH[1] + 22) * len(sw) + 44), S.BAND)
        cell.paste(shown, (0, 0))
        dc, y = ImageDraw.Draw(cell), im.height + 6
        if dc.textlength(words, font=small) > cell.width - 4:
            sys.exit(f'STOPPED: the line under {key} is wider than its cell: {words}')
        dc.text((2, y), words, font=small, fill=S.WORDS)
        y += 20
        for colour, text in sw:
            dc.rectangle([2, y, 2 + SWATCH[0], y + SWATCH[1]], fill=colour)
            dc.text((2, y + SWATCH[1] + 2), text, font=small, fill=S.WORDS)
            y += SWATCH[1] + 22
        dc.text((2, y), lines[0], font=small, fill=S.WORDS)
        cells.append(cell)
    sheet = Image.new('RGB', (sum(c.width for c in cells) + PAD * (len(cells) + 1), max(c.height for c in cells) + 2 * PAD), S.BAND)
    x = PAD
    for c in cells:
        sheet.paste(c, (x, PAD))
        x += c.width + PAD
    # the built key against each approved picture, plate by plate
    against = {}
    for other in [k for k, _, _ in pictures if k != 'built']:
        against[other] = {}
        for plate in SPEC['plates']:
            b, o = out['built']['plates'][plate], out[other]['plates'][plate]
            against[other][plate] = {'meanLess': [round(x - y, 1) for x, y in zip(b['mean'], o['mean'])], 'luminanceShare': round(b['luminance'] / o['luminance'], 3),
                                     'chromaLess': round(b['chroma'] - o['chroma'], 1)}
    said = '; '.join(f'against {other}, {plate}: red, green, blue {v["meanLess"]}, luminance {round(v["luminanceShare"] * 100)} percent of it, chroma {v["chromaLess"]:+}'
                     for other, ps in against.items() for plate, v in ps.items())
    lines = [
        'A MEASURE AND NO CURE (the lead\'s ruling (d) of Dec 5, 2026, 5:32 AM MT; row O1534): nothing is regraded, no key is written. The three pictures stand at their own size on the sheet\'s own grey, NOT in the game\'s window and NOT on the game\'s floor.',
        f'THE WHITE BOXES are the measure\'s own (armour-colour.json, a pick): {", ".join(SPEC["plates"])}, each laid by eye inside the plate and clear of its trim. Each swatch is the mean of its box\'s pixels; the numbers are red, green, blue of 0 to 255, the luminance of the mean (0.2126 R + 0.7152 G + 0.0722 B) and its chroma (the largest less the smallest).',
        'MEASURED, THE BUILT KEY LESS THE APPROVED: ' + said + '.',
        f'THE BUILT KEY is a generated working picture, NOT APPROVED (assets-src/{os.path.basename(REG)}/RECIPE.md says its model); the elite\'s walk is its regular\'s six keys.',
        'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.',
    ]
    folder = os.path.join(HERE, 'proof')
    stem = f'Dusk Knight - {look_name()} elite, the armour\'s mean colour in the approved {reg_name}, the approved {rim_name} and the built walk key'
    for f in os.listdir(folder):
        if f.startswith(stem):
            os.remove(os.path.join(folder, f))
    main_of = S.main_of()
    sheet = S.legend(sheet, f'{look_name().upper()} ELITE, THE ARMOUR\'S MEAN COLOUR: the approved {reg_name}, the approved {rim_name} and the built walk key ({main_of})', lines)
    name = f'{stem} ({main_of}) - {sheet.width}x{sheet.height}.jpg'
    got = S.write(sheet, os.path.join(folder, name), fine=True)
    print(f'{name}  {got} bytes')
    print('MEASURED: ' + said)
    json.dump({'tree': S.tree(), 'main': main_of, 'spec': SPEC, 'pictures': out, 'builtLess': against, 'sheet': {'name': name, 'bytes': got}},
              open(os.path.join(folder, 'armour-colour-measures.json'), 'w'), indent=1)


def look_name():
    spec = __import__('importlib.util').util.spec_from_file_location('look', os.path.join(REG, 'look-proof.py'))
    mod = __import__('importlib.util').util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.NAME


if __name__ == '__main__':
    main()
