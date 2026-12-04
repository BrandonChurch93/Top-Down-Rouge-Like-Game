#!/usr/bin/env python3
"""assets-src/floor-la1/proof_strips.py: the proof sheets of FLOOR 8 (the manager's BUILD-32, 2 (k), Dec 3, 2026,
2:35 PM MT: "two strips one period apart read on the four windows with the decals on, and LR330's dummy"; the
lead's order of 3:07 PM MT: "what the floor reads laid mirrored and repeated as kit/03-METHOD.md l.82 has it,
measured the same way"), JPEG of quality 92, at most 3 MB each, into assets-src/floor-la1/proof/.

  python3 tests/world/floors/floor_pixels.py --out <renders>      the floor alone, drawn from the layouts
  python3 assets-src/floor-la1/proof_strips.py --renders <renders> --rev "<the rev>"

Every picture is at 100%: one pixel of the game is one pixel here, nothing scaled (the last sheet shows its boxes
again at 300%, each pixel made three by three). Seven sheets:
  four, a window each: the strip at the window's near edge beside the strip one tile on (the longer way of the
        window), as the game lays the floor, with the decals on; under them what STRIPS reads
        (tests/world/floors/readings.json).
  one:  LR330's dummy with a hard seam, the wide window whole: the tool's take 9 laid plainly without its
        join, under the floor's own decals.
  one:  the wide window, the floor as it is laid (plainly) above the same floor laid mirrored, with the readings
        of both.
  one:  where four tiles meet in the wide window, at 100% and at 300%: laid plainly, laid mirrored, the dummy.
A tile line is marked by a tick in the pale margin, never on the picture. A sheet over 3 MB is made again
with less of the strips' length, never scaled and never at a lower quality. No clock, no random number.
"""
import io, json, os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from proof import font, HERE, ROOT, QUALITY, MOST   # noqa: E402

RENDERS = sys.argv[sys.argv.index('--renders') + 1]
REV = sys.argv[sys.argv.index('--rev') + 1]
READ = json.load(open(os.path.join(ROOT, 'tests', 'world', 'floors', 'readings.json')))
LAYOUTS = json.load(open(os.path.join(ROOT, 'tests', 'world', 'floors', 'layouts.json')))['layouts']
PALE, INK = (219, 212, 206), (30, 26, 22)
WINDOWS = {'wide': 'the wide window', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the phone held sideways'}
EDGE, GAP, LINE, TICK = 16, 24, 24, 10

def picture(name): return Image.open(os.path.join(RENDERS, name)).convert('RGB')

def words(r):
    return '; '.join(f'{n} {r[n]["one_tile_apart"]:.3f} (any other two strips at most {r[n]["any_other_two_most"]:.3f}): {"FOUND" if r[n]["found"] else "not found"}' for n in ('blade', 'tuft', 'landmark'))

def folded(r):
    return '; '.join(f'{n} {r[n]["folded_at_a_tile_line"]:.3f} (folded anywhere else at most {r[n]["folded_anywhere_else_most"]:.3f}): {"FOUND" if r[n]["found"] else "not found"}' for n in ('blade', 'tuft', 'landmark'))

def seams(lines):
    return ', '.join(f'{l["axis"]} {l["at"]}: {l["step"] / l["bound"]:.2f} of its bound' for l in lines)

def laid(boxes, notes, title):
    """Pictures side by side (each with a label and its ticks), a title above, the notes under."""
    W = max(sum(im.width for _, im, _ in boxes) + GAP * (len(boxes) - 1) + 2 * EDGE, 1200)
    H = EDGE + 34 + LINE + TICK + max(im.height for _, im, _ in boxes) + TICK + LINE * len(notes) + EDGE
    out = Image.new('RGB', (W, H), PALE); d = ImageDraw.Draw(out)
    d.text((EDGE, EDGE), title, font=font(20), fill=INK)
    y = EDGE + 34; x = EDGE
    for label, im, ticks in boxes:
        d.text((x, y + 2), label, font=font(15), fill=INK)
        out.paste(im, (x, y + LINE + TICK))
        for axis, at in ticks:
            if axis == 'x':
                d.line([(x + at, y + LINE), (x + at, y + LINE + TICK - 2)], fill=INK, width=2)
                d.line([(x + at, y + LINE + TICK + im.height + 2), (x + at, y + LINE + 2 * TICK + im.height)], fill=INK, width=2)
            else:
                d.line([(x - TICK, y + LINE + TICK + at), (x - 2, y + LINE + TICK + at)], fill=INK, width=2)
                d.line([(x + im.width + 2, y + LINE + TICK + at), (x + im.width + TICK, y + LINE + TICK + at)], fill=INK, width=2)
        x += im.width + GAP
    y += LINE + TICK + max(im.height for _, im, _ in boxes) + TICK
    for n in notes:
        d.text((EDGE, y + 2), n, font=font(15), fill=INK); y += LINE
    return out

def saved(make, what):
    """`make(less)` gives the sheet with `less` pixels cut from the pictures' length; the first that fits is written."""
    less = 0
    while True:
        im = make(less)
        b = io.BytesIO(); im.save(b, 'JPEG', quality=QUALITY, subsampling=0)
        if b.tell() <= MOST: break
        less += 80
    name = f'Dusk Knight - {what}, on {REV} - {im.width}x{im.height}.jpg'
    open(os.path.join(HERE, 'proof', name), 'wb').write(b.getvalue())
    print(name, b.tell(), 'bytes; cut', less)

def window_sheet(window, less):
    name = f'{window}-corner-high'
    lay = LAYOUTS[name]; r = READ['floor'][name]['strips_with_decals']; P = r['period_px']
    im = picture(f'{name}.png')
    # the longer way of the window
    axis = max((a for a in ('x', 'y') if a in r), key=lambda a: r[a]['strip_px'][0 if a == 'x' else 1])
    w = r[axis]['strip_px'][0 if axis == 'x' else 1]
    if axis == 'x':
        first, second = im.crop((0, 0, w, im.height - less)), im.crop((P, 0, P + w, im.height - less))
        where = (f'pixels 0 to {w} from the left', f'pixels {P} to {P + w} from the left: one tile on')
    else:
        first, second = im.crop((0, 0, im.width - less, w)), im.crop((0, P, im.width - less, P + w))
        where = (f'pixels 0 to {w} from the top', f'pixels {P} to {P + w} from the top: one tile on')
    notes = [f'READ by tests/world/floors/floor_pixels.py (STRIPS): how alike the two strips are, their colour laid one on the other (1 is the same picture, 0 is no likeness), at three sizes of shape.',
             f'These two strips: {words(r[axis])}.']
    other = [a for a in ('x', 'y') if a in r and a != axis]
    if other: notes.append(f'The other way of the window (strips {r[other[0]]["strip_px"][0]} x {r[other[0]]["strip_px"][1]}): {words(r[other[0]])}.')
    notes.append(f'The second seam meter on this window, decals on: {seams(READ["floor"][name]["seam_with_decals_local_lines"])}. No tile line lies inside either strip unless a tick marks it.')
    title = f'TWO STRIPS ONE TILE APART, {WINDOWS[window]} {lay["width"]} x {lay["height"]}, decals on, at 100% (a tile is {P} px here). Floor LA1 as the game lays it.'
    ticks = lambda x0: [('x' if axis == 'x' else 'y', e - x0) for e in (l['at'] for l in READ['floor'][name]['seam_with_decals_local_lines'] if l['axis'] == axis) if 0 < e - x0 < w]
    return laid([(where[0], first, ticks(0)), (where[1], second, ticks(P))], notes, title)

def dummy_sheet(less):
    name = 'wide-corner-high'
    d = next(v for k, v in READ['dummies'].items() if 'hard seam' in k)['windows'][name]
    im = picture(f'{name}-dummy-take9.png'); im = im.crop((0, 0, im.width, im.height - less))
    s = d['take 9 without its join, the strips']['strips']
    notes = [f'The second seam meter: {seams(d["take 9 without its join, the second seam meter"]["lines"])}: FOUND (a tile line passes when it reads no more than its bound).',
             f'STRIPS, one tile of this take apart ({s["period_px"]} px): {words(s["x"])}.',
             'Found by the second seam meter and by STRIPS in each of the four windows, and a slope under the same decals by the seam meter (readings.json, "dummies").',
             'The ticks mark where its tile lines lie. The line across (y) is found by no meter of mine; the take is found by its line down.']
    lines = [(l['axis'], l['at']) for l in d['take 9 without its join, the second seam meter']['lines']] + [('y', LAYOUTS[name]['height'] // 2)]
    return laid([('the wide window, whole', im, [t for t in lines if t[0] == 'x' or t[1] < im.height])], notes,
                'LR330\'S DUMMY WITH A HARD SEAM: the tool\'s take 9 laid plainly without its join, under the floor\'s own decals, at 100%. NOT the floor.')

def mirrored_sheet(less):
    name = 'wide-corner-high'
    f = READ['floor'][name]; m = READ['mirrored_reading'][name]
    plain = picture(f'{name}.png'); mirror = picture(f'{name}-mirrored.png')
    h = plain.height - less
    lines = [(l['axis'], l['at']) for l in f['seam_with_decals_local_lines'] if l['axis'] == 'x' or l['at'] < h]
    two = m['strips_two_tiles_apart']
    notes = ['READ the same way on both (tests/world/floors/floor_pixels.py, the wide window, decals on). The ticks mark the tile lines.',
             f'LAID PLAINLY (as the game lays it). Seam: {seams(f["seam_with_decals_local_lines"])}.',
             f'    strips one tile apart: {words(f["strips_with_decals"]["x"])}.',
             f'    folded at a tile line (the strip before it on the mirror image of the strip after it): {folded(f["fold_with_decals"]["x"])}.',
             f'LAID MIRRORED (kit/03-METHOD.md l.82). Seam: {seams(m["seam_with_decals_local_lines"])}.',
             f'    strips one tile apart: {words(m["strips_one_tile_apart"]["x"])}.',
             f'    folded at a tile line: {folded(m["fold"]["x"])}.'
             + (f' Strips two tiles apart ({two["x"]["strip_px"][0]} px wide): {words(two["x"])}.' if 'x' in two else '')]
    return laid([('laid plainly: every tile the same way', plain.crop((0, 0, plain.width, h)), lines), ('laid mirrored: every other tile is its mirror image, each way', mirror.crop((0, 0, mirror.width, h)), lines)], notes,
                'THE SAME FLOOR LAID PLAINLY AND LAID MIRRORED, the wide window whole, decals on, at 100%.')

def meet_sheet(less):
    """Where four tiles meet, the hardest place: the middle of the wide window, at 100% and at 300%."""
    name = 'wide-corner-high'; lay = LAYOUTS[name]
    cx, cy = lay['width'] // 2, lay['height'] // 2
    w, h = MEET[0] - less, MEET[1] - less * MEET[1] // MEET[0]
    boxes = []
    for label, file in (('laid plainly: the floor as the game lays it', f'{name}.png'), ('laid mirrored (kit/03-METHOD.md l.82)', f'{name}-mirrored.png'),
                        ('LR330\'s dummy: take 9 without its join. NOT the floor', f'{name}-dummy-take9.png')):
        c = picture(file).crop((cx - w // 2, cy - h // 2, cx - w // 2 + w, cy - h // 2 + h))
        both = Image.new('RGB', (w * 3, h * 3 + GAP + h), PALE)
        both.paste(c, (0, 0)); both.paste(c.resize((w * 3, h * 3), Image.NEAREST), (0, h + GAP))
        boxes.append((label + ': at 100%, and under it the same at 300%', both, [('x', w * 3 // 2)]))
    notes = ['The four tiles meet at the middle of each picture (the tick marks the line down on the picture at 300%; the line across lies at half its height).',
             'What a fresh eye finds (mine, one eye, and it knew where the lines lie; no number): laid plainly, no line and no shape found again; laid mirrored, the grass folds into a figure with two like halves',
             'about the meeting point (kit/FAULTS.md: a shape an eye finds again); the dummy, a line down and a line across where blades stop short, faint at 100% and plain at 300%.']
    return laid(boxes, notes, 'WHERE FOUR TILES MEET, the middle of the wide window, decals on: laid plainly, laid mirrored, and the dummy with a hard seam.')

# PICK of the sheet (no number of the game): the box round the meeting point, in pixels of the wide window.
MEET = (400, 320)

def main():
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    for window in WINDOWS:
        saved(lambda less, w=window: window_sheet(w, less), f'Floor LA1 two strips one tile apart with the decals on, {WINDOWS[window]}')
    saved(dummy_sheet, 'Floor LA1 the dummy with a hard seam under the decals, the wide window')
    saved(mirrored_sheet, 'Floor LA1 laid plainly beside laid mirrored with the decals on, the wide window')
    saved(meet_sheet, 'Floor LA1 where four tiles meet laid plainly, laid mirrored and the dummy with a hard seam, at 100 and 300 percent')

if __name__ == '__main__':
    main()
