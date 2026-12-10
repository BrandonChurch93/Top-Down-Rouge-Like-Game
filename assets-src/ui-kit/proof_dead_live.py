#!/usr/bin/env python3
"""A dead plate beside a live one at 100 percent in the four judged windows, with the difference measured
(the manager's ask of BUILD-36B, the lead's mail of 8:14 PM MT on December 3, 2026).

    rm -rf dist; node tests/world/kit/stills.mjs <screen>/<moment> ...
    node tests/world/kit/stills.mjs --wordless <screen>/<moment> ...
    python3 assets-src/ui-kit/proof_dead_live.py "<the tree's words>" <live>=<dead> ...

A pair is `<screen>/<moment>:<control id>=<screen>/<moment>:<control id>`, the live button first. Each button
is found on its still by the page's own list of controls (window.showcase.controls(), written beside the
still by stills.mjs), never by a typed place, and cut from the still as it stands: no pixel is scaled. The
pair is checked: the first must be live there and the second not.

THE MEASURE, named on the sheet too:
  plate   every pixel of the control's box in the still drawn with no words (stills.mjs --wordless)
  words   the pixels of the box whose lightness the words changed by more than WORDS_SHARE of the largest
          change in that box (the fill of the letters; their dark edge and shadow change less and stay out);
          where a button holds letters both lighter and darker than its plate (a key's chip on a gold
          button), the larger group
  L*      the mean CIE L* (D65) of those pixels, 0 black to 100 white
  C*      the mean CIE chroma C*ab of those pixels, 0 grey
  contrast  the WCAG ratio (L1 + 0.05) / (L2 + 0.05) of the words' mean relative luminance and the mean
          relative luminance of the bare plate under those same pixels
The floors are read by name from src/data/ui/rules.json `contrast`. Nothing was generated; only letters and
lines are added. Writes assets-src/ui-kit/proof/Dusk Knight - kit dead plate beside a live one at 100 percent
in the four windows - WxH.png (.webp where the PNG is over HEAVY bytes) and the numbers to out/work/dead_live.json. Needs Pillow and numpy. Reads no clock and no random number.
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
STILLS, BARE = (os.path.join(ROOT, 'out', 'work', 'stills', d) for d in ('kit', 'kit-wordless'))
WINDOWS = {'wide': 'the wide window', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
# the sheet's own: the share of the largest change that makes a pixel a word's, and px of the sheet
WORDS_SHARE = 0.5
WHAT = 'kit dead plate beside a live one at 100 percent in the four windows'
PAD, GAP, LEAD = 28, 24, 30
HEAVY, WEBP = 2_000_000, 92
PAPER, INK, FAINT, RULE = (24, 24, 28), (236, 232, 220), (160, 160, 150), (70, 70, 76)
FACE = os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf')
FONT, SMALL, TITLE = (ImageFont.truetype(FACE, s) for s in (24, 20, 32))


def linear(rgb):
    c = rgb.astype(np.float64) / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def luminance(rgb):
    return linear(rgb) @ np.array([0.2126, 0.7152, 0.0722])


def lab(rgb):
    xyz = linear(rgb) @ np.array([[0.4124564, 0.2126729, 0.0193339], [0.3575761, 0.7151522, 0.1191920], [0.1804375, 0.0721750, 0.9503041]])
    f = xyz / np.array([0.95047, 1.0, 1.08883])
    f = np.where(f > (6 / 29) ** 3, np.cbrt(f), f / (3 * (6 / 29) ** 2) + 4 / 29)
    return 116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])


def part_of(node, cid):
    """The kit part of the button whose words are `cid`, as the layout file names it."""
    if isinstance(node, dict):
        if str(node.get('part', '')).startswith('button.'):
            keys = [node.get('text_key')] + [c.get('text_key') for c in node.get('children', []) if isinstance(c, dict)]
            if cid in keys:
                return node['part']
        node = list(node.values())
    if isinstance(node, list):
        for n in node:
            found = part_of(n, cid)
            if found:
                return found
    return None


def button(spec, window, live):
    where, cid = spec.split(':')
    held = json.load(open(os.path.join(STILLS, f'{where}_{window}.controls.json')))
    c = next((c for c in held['controls'] if c['id'] == cid), None)
    if c is None:
        raise SystemExit(f'{spec}, {window}: the page holds no such control')
    if c['enabled'] != live:
        raise SystemExit(f'{spec}, {window}: the control is {"live" if c["enabled"] else "dead"} there')
    box = (math.floor(c['x']), math.floor(c['y']), math.ceil(c['x'] + c['width']), math.ceil(c['y'] + c['height']))
    still = Image.open(os.path.join(STILLS, f'{where}_{window}.png')).convert('RGB')
    bare = Image.open(os.path.join(BARE, f'{where}_{window}.png')).convert('RGB')
    if still.size != bare.size:
        raise SystemExit(f'{spec}, {window}: the two stills are not of one size')
    cut, plate = still.crop(box), bare.crop(box)
    a, b = np.asarray(cut), np.asarray(plate)
    (la, aa, ba), (lb, ab, bb) = lab(a), lab(b)
    change = np.abs(la - lb)
    if change.max() == 0:
        raise SystemExit(f'{spec}, {window}: no word stands on the button')
    words = change > WORDS_SHARE * change.max()
    # letters both lighter and darker than the plate (a key's chip on a gold button): the larger group is the words
    lighter = words & (la > lb)
    words = lighter if 2 * lighter.sum() >= words.sum() else words & ~lighter
    lw, lp = float(luminance(a)[words].mean()), float(luminance(b)[words].mean())
    layout = json.load(open(os.path.join(ROOT, 'src', 'ui', 'layouts', f'{where}_{held["family"]}.json')))
    return {
        'spec': spec, 'part': part_of(layout, cid), 'box': box, 'cut': cut, 'words_px': int(words.sum()),
        'plate_L': float(lb.mean()), 'plate_C': float(np.hypot(ab, bb).mean()),
        'words_L': float(la[words].mean()), 'words_C': float(np.hypot(aa, ba)[words].mean()),
        'contrast': (max(lw, lp) + 0.05) / (min(lw, lp) + 0.05),
    }


def line_of(m):
    return f'plate L* {m["plate_L"]:.1f}, C* {m["plate_C"]:.1f}   words L* {m["words_L"]:.1f}, C* {m["words_C"]:.1f}   contrast {m["contrast"]:.2f} to 1'


def main():
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    args = sys.argv[1:]
    # `--what "<words>"` names the sheet's file after `Dusk Knight - ` (a sheet of some pairs alone, so that it does
    # not take the name of the sheet of the three); with none, the name it always had.
    what = WHAT
    if args[0] == '--what':
        what, args = args[1], args[2:]
    tree, pairs = args[0], [a.split('=') for a in args[1:]]
    floors = json.load(open(os.path.join(ROOT, 'src', 'data', 'ui', 'rules.json')))['contrast']
    sizes = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows']
    rows, numbers, proved = [], {}, []
    for window, said in WINDOWS.items():
        for live_spec, dead_spec in pairs:
            live, dead = button(live_spec, window, True), button(dead_spec, window, False)
            # THE PROOF THAT THE TWO DIFFER, before a sheet sets them side by side: a dead cut that is pixel for
            # pixel its live one is no pair, and no sheet is made of it.
            if live['cut'].size == dead['cut'].size:
                differ = int(np.any(np.asarray(live['cut']) != np.asarray(dead['cut']), axis=2).sum())
                if differ == 0:
                    raise SystemExit(f'{live_spec} = {dead_spec}, {window}: the dead cut is pixel for pixel the live one; no sheet')
                dead['differ_px'] = differ
            else:
                dead['differ_px'] = None  # of two sizes: they differ by their size
            proved.append((window, live_spec, dead_spec, dead['differ_px'], live['cut'].size, dead['cut'].size))
            rows.append((window, said, live, dead))
            numbers.setdefault(window, []).append({k: {x: v for x, v in m.items() if x != 'cut'} for k, m in (('live', live), ('dead', dead))})
    head = [
        'THE KIT: A DEAD PLATE BESIDE A LIVE ONE, AT 100 PERCENT, IN THE FOUR WINDOWS',
        f'{tree}. Each button is cut from the game\'s own still where the page says its control stands; no pixel is scaled. Nothing was generated.',
        'THE MEASURE. plate: every pixel of the control\'s box in the same still drawn with no words. words: the pixels of the box whose lightness the words',
        f'changed by more than {WORDS_SHARE:g} of the largest change in the box (the fill of the letters; of letters both lighter and darker than the plate, the larger group).',
        'L*: mean CIE lightness, 0 black to 100 white. C*: mean CIE chroma, 0 grey.',
        'contrast: the WCAG ratio of the words\' mean relative luminance to that of the bare plate under the same pixels. Floors, src/data/ui/rules.json contrast: '
        + ', '.join(f'{k} {v} to 1' for k, v in sorted(floors.items())) + '.',
    ]
    width = max(max(l['cut'].width + GAP + d['cut'].width for _, _, l, d in rows), max(int(SMALL.getlength(h)) for h in head[1:])) + 2 * PAD
    height = PAD + 44 + (len(head) - 1) * LEAD + GAP
    last = None
    for window, _, l, d in rows:
        height += (GAP + 40 if window != last else 0) + 2 * LEAD + max(l['cut'].height, d['cut'].height) + 8 + 3 * LEAD + GAP
        last = window
    sheet = Image.new('RGB', (width, height + PAD), PAPER)
    draw = ImageDraw.Draw(sheet)
    y = PAD
    draw.text((PAD, y), head[0], font=TITLE, fill=INK); y += 44
    for h in head[1:]:
        draw.text((PAD, y), h, font=SMALL, fill=FAINT); y += LEAD
    y += GAP
    last = None
    for window, said, l, d in rows:
        if window != last:
            draw.line((PAD, y, width - PAD, y), fill=RULE, width=2); y += GAP
            draw.text((PAD, y), f'{said}, {sizes[window]["width"]}x{sizes[window]["height"]}', font=FONT, fill=INK); y += 40
            last = window
        x2 = PAD + l['cut'].width + GAP
        draw.text((PAD, y), f'LIVE, on the left:  {l["part"]}  ({l["spec"]})  {l["cut"].width}x{l["cut"].height}', font=SMALL, fill=INK); y += LEAD
        draw.text((PAD, y), f'DEAD, on the right:  {d["part"]}  ({d["spec"]})  {d["cut"].width}x{d["cut"].height}', font=SMALL, fill=INK); y += LEAD
        sheet.paste(l['cut'], (PAD, y)); sheet.paste(d['cut'], (x2, y)); y += max(l['cut'].height, d['cut'].height) + 8
        draw.text((PAD, y), 'live:  ' + line_of(l), font=SMALL, fill=INK); y += LEAD
        draw.text((PAD, y), 'dead:  ' + line_of(d), font=SMALL, fill=INK); y += LEAD
        draw.text((PAD, y), f'dead against live:  plate L* {d["plate_L"] - l["plate_L"]:+.1f}, C* {d["plate_C"] - l["plate_C"]:+.1f}   words L* {d["words_L"] - l["words_L"]:+.1f}, C* {d["words_C"] - l["words_C"]:+.1f}'
                  f'   contrast {d["contrast"] / l["contrast"]:.2f} of the live one\'s', font=SMALL, fill=FAINT); y += LEAD + GAP
    out = os.path.join(HERE, 'proof', f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.png')
    sheet.save(out, optimize=True)
    if os.path.getsize(out) > HEAVY:
        os.remove(out)
        out = out[:-4] + '.webp'
        sheet.save(out, 'WEBP', quality=WEBP, method=6)
    os.makedirs(os.path.join(ROOT, 'out', 'work'), exist_ok=True)
    json.dump(numbers, open(os.path.join(ROOT, 'out', 'work', 'dead_live.json'), 'w'), indent=1)
    for window, live_spec, dead_spec, differ, ls, ds in proved:
        print(f'PROVED {window}: {dead_spec} differs from {live_spec} in ' + (f'{differ} of {ls[0] * ls[1]} px' if differ is not None else f'its size, {ds[0]}x{ds[1]} against {ls[0]}x{ls[1]}'))
    print(out, os.path.getsize(out))
    for window, _, l, d in rows:
        print(f'{window:14} live {l["part"]:18} {line_of(l)}')
        print(f'{"":14} dead {d["part"]:18} {line_of(d)}')


main()
