#!/usr/bin/env python3
"""The Golem's flinch take 2 measured after the cut against the two rest keys: head across, the shield's long side,
the planted foot. The marks are set by the painter's eye on the cut keys (keys/, 10 px grid) and drawn here so that
each can be checked; the lengths are computed from the marks. Writes the sheet and the measures."""
import json, math, sys
from PIL import Image, ImageDraw
folder, marks_file, out_jpg, out_json = sys.argv[1:5]
marks = json.load(open(marks_file))
Z = 2; cells = []; res = {}
for key, parts in marks.items():
    im = Image.open(f'{folder}/keys/{key}.png').convert('RGBA'); im.alpha_composite(Image.open(f'{folder}/edge/{key}.png').convert('RGBA'))
    crop = (250, 300, 780, 760)
    c = im.crop(crop); bg = Image.new('RGBA', c.size, (105, 110, 120, 255)); bg.alpha_composite(c)
    bg = bg.convert('RGB').resize((c.width * Z, c.height * Z), Image.NEAREST); d = ImageDraw.Draw(bg)
    for x in range(crop[0], crop[2] + 1, 50):
        d.line([((x - crop[0]) * Z, 0), ((x - crop[0]) * Z, bg.height)], fill=(150, 155, 90), width=1); d.text(((x - crop[0]) * Z + 2, bg.height - 12), str(x), fill=(230, 230, 160))
    for y in range(crop[1], crop[3] + 1, 50):
        d.line([(0, (y - crop[1]) * Z), (bg.width, (y - crop[1]) * Z)], fill=(150, 155, 90), width=1); d.text((2, (y - crop[1]) * Z + 2), str(y), fill=(230, 230, 160))
    res[key] = {}
    for n, (xa, ya, xb, yb) in parts.items():
        p = [((xa - crop[0]) * Z, (ya - crop[1]) * Z), ((xb - crop[0]) * Z, (yb - crop[1]) * Z)]
        d.line(p, fill=(0, 255, 0), width=2)
        for q in p: d.ellipse([q[0] - 5, q[1] - 5, q[0] + 5, q[1] + 5], outline=(255, 0, 255), width=2)
        L = round(math.hypot(xb - xa, yb - ya), 1); res[key][n] = L
        d.text((p[0][0] + 8, p[0][1] - 14), f'{n} {L} px', fill='white')
    d.text((8, 8), key, fill='white'); cells.append(bg)
o = Image.new('RGB', (sum(c.width for c in cells) + 8 * (len(cells) - 1), cells[0].height), (0, 0, 0)); x = 0
for c in cells: o.paste(c, (x, 0)); x += c.width + 8
o.save(out_jpg, quality=92)
rest = {n: [res['rest-1'][n], res['rest-2'][n]] for n in res['rest-1']}
ratios = {k: {n: {'px': v, 'ofRest1': round(v / rest[n][0], 3), 'ofRest2': round(v / rest[n][1], 3), 'ofTheirMean': round(v / (sum(rest[n]) / 2), 3)} for n, v in res[k].items()} for k in res if k.startswith('flinch')}
json.dump({'marks': marks, 'px': res, 'flinchAgainstTheRests': ratios, 'grid': '50 px lines; the marks read on a 10 px grid at 4 and 6 times'}, open(out_json, 'w'), indent=1)
print(o.size); print(json.dumps(res)); print(json.dumps(ratios))
