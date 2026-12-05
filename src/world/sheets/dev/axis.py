# The measure and the look of axis.mjs: the still of the page holds one run laid four times (no word, true,
# "x", "y"); for each, the outermost drawn pixels of its four sides are read from the still and held against
# the run's own colour of that side: a side that repeats is mixed with the far side's colour, a side that is
# held is the run's own. The sheet shows each run's top left corner at 800 percent with the measure under it.
#   python3 src/world/sheets/dev/axis.py <still.png> <out dir> <facts.json>
# No sheet is written where a side is not as the word says, or where two of the four drawn runs are equal
# pixel for pixel (the lead's rule of Dec 3, 2026, 11:34 PM MT).
import json
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

still, out, facts_path = sys.argv[1:4]
facts = json.load(open(facts_path))
img = Image.open(still).convert('RGB')
F = facts['fields']
TIMES = 8
# the corner shown: this many pixels of the still a side, this many of them the ground outside the run
CUT, OUTSIDE = 56, 8
GAP, PAD, LINE, STRIP = 8, 10, 24, 244
# a colour is "the run's own" within this much a channel (the filter's rounding), and "mixed" beyond it
OWN = 2
WANT = {None: (False, False), False: (False, False), True: (True, True), 'x': (True, False), 'y': (False, True)}


def far(a, b):
    return max(abs(p - q) for p, q in zip(a, b))


runs = []
for laid, said in zip(facts['laid'], facts['pack']):
    x, y, w, h = laid['x'], laid['y'], laid['w'], laid['h']
    # each side read at a quarter of its length, away from the corners and from the run's middle seam
    sides = {
        'top': (img.getpixel((x + w // 4, y)), F['topLeft'], F['bottomLeft']),
        'bottom': (img.getpixel((x + w // 4, y + h - 1)), F['bottomLeft'], F['topLeft']),
        'left': (img.getpixel((x, y + h // 4)), F['topLeft'], F['topRight']),
        'right': (img.getpixel((x + w - 1, y + h // 4)), F['topRight'], F['topLeft']),
    }
    along_x, along_y = WANT[said['repeat']]
    lines, faults = [], []
    for name, (got, own, other) in sides.items():
        mixed = far(got, own) > OWN
        # a mixed side lies between its own colour and the far side's, on every channel
        between = all(min(o, f) - OWN <= g <= max(o, f) + OWN for g, o, f in zip(got, own, other))
        want = along_y if name in ('top', 'bottom') else along_x
        if mixed != want or (mixed and not between):
            faults.append(f"{said['frame']}: the {name} side is {got}, its own colour {tuple(own)}, the far side's {tuple(other)}: {'mixed' if mixed else 'its own'}, and the word {said['repeat']!r} asks {'mixed' if want else 'its own'}")
        show = lambda c: ' '.join(str(v) for v in c)
        lines.append(f"{name} side {show(got)}: " + (f"MIXED with the far side {show(other)}" if mixed else "the run's own colour"))
    runs.append({'frame': said['frame'], 'repeat': said['repeat'], 'u': laid['u'], 'v': laid['v'], 'box': [x, y, w, h], 'sides': {n: list(s[0]) for n, s in sides.items()}, 'lines': lines, 'faults': faults})

faults = [f for r in runs for f in r['faults']]
# the four drawn runs, pair by pair: no two are equal pixel for pixel
unlike = {}
crops = [img.crop((r['box'][0], r['box'][1], r['box'][0] + r['box'][2], r['box'][1] + r['box'][3])) for r in runs]
for i in range(len(runs)):
    for j in range(i + 1, len(runs)):
        d = Image.merge('RGB', [c.point(lambda v: 255 if v else 0) for c in ImageChops.difference(crops[i], crops[j]).split()]).convert('L').point(lambda v: 255 if v else 0)
        n = crops[i].width * crops[i].height - d.histogram()[0]
        unlike[f"{runs[i]['frame']} | {runs[j]['frame']}"] = n
        if n == 0:
            faults.append(f"{runs[i]['frame']} and {runs[j]['frame']} are drawn the same, pixel for pixel")
# and the texture's own style, read back from the picture PixiJS holds, says the same as the word
STYLE = {None: ('clamp-to-edge', 'clamp-to-edge'), True: ('repeat', 'repeat'), 'x': ('repeat', 'clamp-to-edge'), 'y': ('clamp-to-edge', 'repeat')}
for r in runs:
    if (r['u'], r['v']) != STYLE[r['repeat']]:
        faults.append(f"{r['frame']}: the loaded picture's style says U {r['u']}, V {r['v']}; the word {r['repeat']!r} asks {STYLE[r['repeat']]}")
if faults:
    sys.stderr.write('axis: no sheet is written:\n' + '\n'.join(f'  {f}' for f in faults) + '\n')
    sys.exit(1)

big = CUT * TIMES
sheet = Image.new('RGB', (len(runs) * big + (len(runs) - 1) * GAP, big + STRIP), (0, 0, 0))
draw = ImageDraw.Draw(sheet)
font = ImageFont.load_default(size=16)
WORD = {None: 'no word (as every other sheet)', True: '"repeat": true (a tile, both axes)', 'x': '"repeat": "x" (a run along x)', 'y': '"repeat": "y" (a run along y)'}
GLASS = facts.get('glass', False)
FOOT1 = f"One picture ({facts['run']['width']} x {facts['run']['height']} px, made by code; its top long side red, its bottom long side blue, its right end yellow and cyan) packed four ways, loaded by the game's loader, each laid {facts['times']} times its size."
FOOT2 = 'Each side is read at a quarter of its length. The run along x (third from the left) keeps its own colour at its long sides: the far long side does not bleed into the near one.'
if GLASS:
    FOOT1 = f"One picture ({facts['run']['width']} x {facts['run']['height']} px, by code; its top half paint of alpha {facts['alpha']['topLeft']} (red, at its right end yellow), its bottom half clear), alone, alpha as is, each laid {facts['times']} times."
    FOOT2 = 'The colours named are the paint over the grey ground. The run along x keeps its clear foot clear and its top its own: the far long side does not bleed in.'
for i, r in enumerate(runs):
    x, y = r['box'][0] - OUTSIDE, r['box'][1] - OUTSIDE
    ox = i * (big + GAP)
    sheet.paste(img.crop((x, y, x + CUT, y + CUT)).resize((big, big), Image.NEAREST), (ox, 0))
    words = [WORD[r['repeat']], f"loaded: U {r['u']}, V {r['v']}", *r['lines'], f"shown: its top left corner, {CUT} px of the still, {TIMES * 100} percent"]
    for j, line in enumerate(words):
        if font.getlength(line) > big - 2 * PAD:
            sys.stderr.write(f"axis: the line \"{line}\" is {font.getlength(line):.0f} px, wider than its column of {big - 2 * PAD} px: no sheet is written\n")
            sys.exit(1)
        draw.text((ox + PAD, big + PAD // 2 + j * LINE), line, font=font, fill=(255, 232, 96) if j == 0 else (235, 235, 235))
for line in (FOOT1, FOOT2):
    if font.getlength(line) > sheet.width - 2 * PAD:
        sys.stderr.write(f"axis: the line \"{line}\" is wider than the sheet: no sheet is written\n")
        sys.exit(1)
draw.text((PAD, big + PAD // 2 + 7 * LINE + 8), FOOT1, font=font, fill=(170, 170, 170))
draw.text((PAD, big + PAD // 2 + 8 * LINE + 8), FOOT2, font=font, fill=(170, 170, 170))
name = f"{out}/Dusk Knight - a {'see-through run that repeats by axis, no word and x and y' if GLASS else 'run that repeats by axis, the four words of repeat'} at 800 percent - {sheet.width}x{sheet.height}.jpg"
sheet.save(name, 'JPEG', quality=92)
facts['measured'] = {'runs': [{k: v for k, v in r.items() if k not in ('lines', 'faults')} for r in runs], 'unlikePixels': unlike, 'sheet': name[name.index('pipeline/'):] if 'pipeline/' in name else name}
json.dump(facts, open(facts_path, 'w'), indent=2)
open(facts_path, 'a').write('\n')
print(f"axis: {name}")
for r in runs:
    print(f"axis: MEASURED on the still: {r['frame']} (repeat {r['repeat']!r}; loaded U {r['u']}, V {r['v']}): " + '; '.join(r['lines']))
print('axis: MEASURED on the still: pixels unlike, pair by pair: ' + '; '.join(f'{k} {v}' for k, v in unlike.items()))
