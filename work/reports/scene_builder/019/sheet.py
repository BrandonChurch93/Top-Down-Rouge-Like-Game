# Addendum 019's field stills side by side: AS BUILT (main cdde0066) and UNDER THE RULE (trial/tw bc913752).
# Proves each pair differs before a sheet is written (the lead's rule of Dec 4, 2026, 11:34 PM MT): the two
# bare stills (the drawn picture as the dev page gave it, no mark of this script's) are compared pixel by
# pixel, and the script fails on a pair with no differing pixel. One sheet a case, PNG.
import hashlib, json, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont
D = 'stills'
CASES = {'i': ['LOWER', 'MIDDLE', 'UPPER'], 'ii': ['MIDDLE', 'UPPER'], 'iii': ['LOWER', 'MIDDLE', 'UPPER']}
facts = {t: {(f['case'], f['name']): f for f in json.load(open(f'FACTS-{t}.json'))} for t in ('asbuilt', 'rule')}
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
out = []
bad = False
for c, names in CASES.items():
    cells = []
    for n in names:
        a = Image.open(f'{D}/bare-019-{c}-asbuilt-{n}.png').convert('RGB')
        b = Image.open(f'{D}/bare-019-{c}-rule-{n}.png').convert('RGB')
        if a.size != b.size: print('SIZES DIFFER', c, n); bad = True; continue
        diff = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v else 0)
        count = sum(diff.histogram()[1:])
        total = a.size[0] * a.size[1]
        print(f'({c}) {n}: {count} of {total} pixels differ between AS BUILT and UNDER THE RULE')
        if count == 0: bad = True
        out.append({'case': c, 'name': n, 'differ': count, 'of': total})
        cells.append((n, Image.open(f'{D}/019-{c}-asbuilt-{n}.png').convert('RGB'), Image.open(f'{D}/019-{c}-rule-{n}.png').convert('RGB')))
    if bad: continue
    w, h = cells[0][1].size
    cw, ch, lab = w // 2, h // 2, 34
    sheet = Image.new('RGB', (cw * 2, (ch + lab) * len(cells)), (16, 16, 16))
    g = ImageDraw.Draw(sheet)
    for r, (n, a, b) in enumerate(cells):
        y = r * (ch + lab)
        for k, (tree, im, word) in enumerate((('asbuilt', a, 'AS BUILT cdde0066'), ('rule', b, 'UNDER THE RULE bc913752'))):
            f = facts[tree][(c, n)]
            text = f'({c}) {n}  {word}  step {f["step"]}  zoom {f["zoom"]:.4f}  view y {f["viewY"]:.3f}'
            if g.textlength(text, font=font) > cw - 16: print('A LABEL DOES NOT FIT', text); bad = True
            g.text((k * cw + 8, y + 7), text, fill=(255, 255, 255), font=font)
            sheet.paste(im.resize((cw, ch), Image.LANCZOS), (k * cw, y + lab))
    p = f'sheet-019-{c}.png'
    sheet.save(p)
    print(p, hashlib.sha256(open(p, 'rb').read()).hexdigest(), sheet.size)
json.dump(out, open('PAIRS.json', 'w'), indent=1)
sys.exit(1 if bad else 0)
