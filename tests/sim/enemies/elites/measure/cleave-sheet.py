# The sheet of a case of O879 b: one step of one ride, drawn twice by `npm run view`: with the interface (left)
# and with `--interface off` (right). The two stills are proved
# to differ before the sheet is written, and the fan's place claimed by the measure is read off the plain still.
#   python3 cleave-sheet.py <still with the interface> <still without> <the measure's --sum file> <level> <window> <step> <out.png>
# The lead's rule of Dec 3, 2026, 11:34 PM MT: "EVERY SHEET THAT SETS TWO STATES SIDE BY SIDE ... is made by a
# script that PROVES the stills differ before the sheet is mailed (not equal pixel for pixel, and where the
# sheet claims a size or a place, that size or place measured on the still itself)".
import json, os, sys
from PIL import Image, ImageChops
ON, OFF, SUM, LEVEL, WINDOW, STEP, NAME = sys.argv[1:8]
rows = json.load(open(SUM))['rows']
row = [r for r in rows if r['level'] == LEVEL and r['window'] == WINDOW and r['step'] == int(STEP)][0]
on, off = Image.open(ON).convert('RGB'), Image.open(OFF).convert('RGB')
assert on.size == off.size, (on.size, off.size)
# The top of the window, as far down as the painted fan reaches and a body's worth more.
CUT = min(on.height, int(row['origin']['y'] + row['radiusPx'] + 3 * row['outsetPx']))
a, b = on.crop((0, 0, on.width, CUT)), off.crop((0, 0, off.width, CUT))
diff = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v else 0)
differing = diff.histogram()[255]
assert differing > 0, 'the two stills are equal pixel for pixel'
box = diff.getbbox()
# The painted fan's outer edge on the plain still, on the pixel row of the fan's apex: the last dark pixel of
# the mark's outer line, looked for from the right.
y = round(row['origin']['y'])
dark = lambda p: p[0] < 100 and p[1] < 70 and p[2] < 80
edge = next(x for x in range(off.width - 1, round(row['origin']['x']), -1) if dark(off.getpixel((x, y))))
claimed = row['origin']['x'] + row['radiusPx'] + row['outsetPx']
out = Image.new('RGB', (on.width * 2 + 12, CUT), (255, 255, 255))
out.paste(a, (0, 0)); out.paste(b, (on.width + 12, 0))
out.save(NAME, optimize=True)
print(json.dumps({'sheet': NAME, 'bytes': os.path.getsize(NAME), 'size': out.size, 'differingPx': differing, 'ofPx': a.width * CUT, 'differBox': box,
  'apexRowY': y, 'paintEdgeX_measuredOnStill': edge, 'paintEdgeX_claimedByMeasure': round(claimed, 1), 'fanOriginPx': row['origin'], 'radiusPx': row['radiusPx'], 'outsetPx': row['outsetPx'],
  'row': {k: row[k] for k in ['fan', 'outside', 'strip', 'any', 'pieces', 'drawn', 'paintFan', 'paintOutside', 'paintStrip', 'paintAny', 'paintPieces', 'paintDrawn', 'step', 'tick']}}, indent=1))
