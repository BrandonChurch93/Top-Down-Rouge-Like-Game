#!/usr/bin/env python3
"""A PROBE: what the light does to a ground danger mark, read from the light's own stills by their px.
kit/03-METHOD.md l.152: "Marks, enemy shots and the outline pair are drawn after the light and are not changed by
it"; l.153 asks that "the paint checks of the marks still pass" with the light on. Those checks are the marks'
painter's; this reads only how the px inside a mark's footprint move between the game as it is, the light and the
named fallback, at one state of a stored ride in which the rules hold a mark (found by the still tool's --scan).
  node tests/world/light/dev/light-still.mjs --windows wide --ride <file> --to <step> --cost 0 --look <look> --out <dir>
  python3 tests/world/light/dev/mark-probe.py <dir> [--as <words> --slug <word> [--see <file of text>]]
It writes the record ../proof/mark-probe.json and the leaf of the first mark it reads. `--as`: another mark's
leaf beside the first (a boss's): the words name the leaf, the slug its record ../proof/mark-probe-<slug>.json,
the look is the land's as it stands, and what its maker sees on it is the file's text, written after a look at
the leaf (without it the leaf says that nobody has looked yet).
THE FOOTPRINT: the hazard's own shape as the rules hold it (the page writes it into FACTS.json), a sector, a
circle, a capsule or a box, laid through the still's own view. THE BAND: the px within BAND_L of the footprint's line, in which the
painter lays the mark's dark rim and bright line (the painted mark is grown from the footprint, so the probe
does not say where in the band the lines lie). A mark is a wash over the ground: where a coded shadow or the
glow lies on the ground under it the px move, though the mark's own paint is not touched. So the probe says:
how many px of the footprint move, which way and how far; in the band, THE PX THAT ARE THE SAME IN ALL THREE
STILLS (the lines of the mark, and whatever else is drawn after the light there: a bar, a status sign, an
effect), and of those the dark ones (the rim) and the bright ones (the line) against the median of the band's
other px (the ground and the wash beside them), before and with the light: (the lighter's relative luminance
+ 0.05) / (the darker's + 0.05)."""
import json, math, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import Page, COL, OUT, NAMES  # noqa: E402

# The band and what counts as the dark rim and the bright line among the px that do not move: the probe's own.
WINDOW, BAND_L, DARK, BRIGHT = 'wide', 0.5, 0.03, 0.35
TALL, ZOOM, STRONGER = 440, 3, 6


def lum(im):
    c = im.astype(np.float64) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


def lab(rgb):
    """CIE L*a*b* of one sRGB colour (D65), for the difference of two colours as an eye takes it (dE of 1976)."""
    c = np.asarray(rgb, float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    x, y, z = (np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]) @ c) / np.array([0.9505, 1, 1.089])
    f = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    return np.array([116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))])


def main():
    d = sys.argv[1]
    opt = {sys.argv[i]: sys.argv[i + 1] for i in range(2, len(sys.argv) - 1, 2)}
    named = opt.get('--as')
    facts = json.load(open(os.path.join(d, 'FACTS.json')))
    win = facts['windows'][WINDOW]
    W, H = win['width'], win['height']
    load = lambda m: np.asarray(Image.open(os.path.join(d, win['stills'][m]['file'])).convert('RGB')).astype(np.int32)
    today = load('today')
    view = win['stills']['light']['view']
    px = view['pxPerL']
    ys, xs = np.mgrid[0:H, 0:W]
    wx, wy = (xs - W / 2) / px + view['x'], (ys - H / 2) / px + view['y']
    out = {'made': 'python3 tests/world/light/dev/mark-probe.py ' + ' '.join(sys.argv[1:]), 'stills': facts['made'], 'ride': facts['ride'], 'toStep': facts['toStep'], 'tick': win['held']['tick'],
           'window': [W, H], 'look': facts.get('look'), 'more': facts.get('more'), 'r2': win['r2'], 'bandL': BAND_L, 'marks': [], 'pages': []}
    leaf = None
    for word in win['held']['marks']:
        shape = json.loads(word[word.index('{'):])
        name = word[:word.index('{')].strip()
        dx, dy = wx - shape['x'], wy - shape['y']
        r = np.hypot(dx, dy)
        if shape['kind'] == 'sector':
            turn = np.abs((np.arctan2(dy, dx) - shape['dir'] + math.pi) % (2 * math.pi) - math.pi)
            # how far inside the footprint a px lies, in px of the window (under 0: outside)
            inside = np.minimum.reduce([(shape['rOuter'] - r) * px, (r - shape.get('rInner', 0)) * px if shape.get('rInner', 0) > 0 else np.full(r.shape, 1e9),
                                        np.where(turn < math.pi / 2, r * np.sin(shape['halfAngle'] - turn), -r) * px if shape['halfAngle'] < math.pi else np.full(r.shape, 1e9)])
        elif shape['kind'] == 'circle':
            inside = (shape['r'] - r) * px
        elif shape['kind'] == 'capsule':
            ax, ay = shape['x1'] - shape['x0'], shape['y1'] - shape['y0']
            len2 = ax * ax + ay * ay
            t = np.clip(((wx - shape['x0']) * ax + (wy - shape['y0']) * ay) / len2, 0, 1) if len2 > 0 else np.zeros(wx.shape)
            inside = (shape['r'] - np.hypot(wx - shape['x0'] - t * ax, wy - shape['y0'] - t * ay)) * px
        elif shape['kind'] == 'box' and math.hypot(shape['hx'], shape['hy']) > 0:
            ln = math.hypot(shape['hx'], shape['hy'])
            along, across = (dx * shape['hx'] + dy * shape['hy']) / ln, (dy * shape['hx'] - dx * shape['hy']) / ln
            inside = np.minimum(ln - np.abs(along), shape['w'] - np.abs(across)) * px
        else:
            out['marks'].append({'mark': name, 'kind': shape['kind'], 'read': 'NOT READ: the probe lays a sector, a circle, a capsule or a box alone'}); continue
        foot, band = inside >= 0, np.abs(inside) <= BAND_L * px
        if foot.sum() < 100: continue
        stills = {m: load(m) for m in ('light', 'fallback')}
        same = np.all([(im == today).all(2) for im in stills.values()], 0)
        lt = lum(today)
        rim, line, rest = band & same & (lt < DARK), band & same & (lt > BRIGHT), band & ~same
        row = {'mark': name, 'kind': shape['kind'], 'footprintPx': int(foot.sum()), 'bandPx': int(band.sum()),
               'bandTheSameInAllThree': int((band & same).sum()), 'ofThoseDark': int(rim.sum()), 'ofThoseBright': int(line.sum()), 'against the game as it is': {}}
        ratio = lambda a, b: round(float((max(a, b) + 0.05) / (min(a, b) + 0.05)), 2)
        row['rimAgainstTheBand'] = {'the game as it is': ratio(float(np.median(lt[rim])), float(np.median(lt[rest])))} if rim.any() and rest.any() else None
        row['lineAgainstTheBand'] = {'the game as it is': ratio(float(np.median(lt[line])), float(np.median(lt[rest])))} if line.any() and rest.any() else None
        for mode, im in stills.items():
            dl = im - today
            s = dl.sum(2)
            l = lum(im)
            row['against the game as it is'][mode] = {'footprint': {
                'moved': int(((dl != 0).any(2) & foot).sum()), 'darker': int(((s < 0) & foot).sum()), 'brighter': int(((s > 0) & foot).sum()),
                'mostDarkerOf255': int(-dl[foot].min()) if (dl[foot] < 0).any() else 0, 'mostBrighterOf255': int(dl[foot].max()) if (dl[foot] > 0).any() else 0}}
            if row['rimAgainstTheBand']: row['rimAgainstTheBand'][mode] = ratio(float(np.median(l[rim])), float(np.median(l[rest])))
            if row['lineAgainstTheBand']: row['lineAgainstTheBand'][mode] = ratio(float(np.median(l[line])), float(np.median(l[rest])))
        # THE FILL AGAINST THE GROUND BESIDE IT: the px of the footprint farther than the band's fifth from its
        # line against the px outside it between 0.3 and 1 L of the line, both without the px that never move
        # (bodies, bars, effects drawn after the light): their medians, and how far apart they are as colours
        half = {'sector': (shape.get('rOuter', 9) - shape.get('rInner', 0)) / 2, 'capsule': shape.get('r', 9), 'box': shape.get('w', 9)}.get(shape['kind'], 9)
        deep = (inside > min(0.6, half * 2 / 3) * px) & ~same
        beside = (inside < -0.3 * px) & (inside > -1.0 * px) & ~same
        if deep.sum() >= 100 and beside.sum() >= 100:
            row['fillAgainstTheGroundBeside'] = {}
            for mode, im in [('the game as it is', today)] + list(stills.items()):
                a, b = np.median(im[deep], 0), np.median(im[beside], 0)
                la, lb = lab(a), lab(b)
                row['fillAgainstTheGroundBeside'][mode] = {'fill': [int(v) for v in a], 'ground': [int(v) for v in b], 'dE76': round(float(np.linalg.norm(la - lb)), 1), 'chromaOfTheFill': round(float(math.hypot(la[1], la[2])), 1)}
        out['marks'].append(row)
        if leaf is None: leaf = (row, shape, stills, same, band, rim, line)
    out['label'] = ("MEASURED on these stills by their px: one state of one ride, one window, software drawing. Not the marks' paint checks (the marks' painter's). "
                    "A body, its bar or an effect standing in the footprint is counted with it.")
    if leaf is not None:
        row, shape, stills, same, band, rim, line = leaf
        cx, cy = round((shape['x'] - view['x']) * px + W / 2 + math.cos(shape.get('dir', 0)) * shape.get('rOuter', 0) * px / 2), round((shape['y'] - view['y']) * px + H / 2 + math.sin(shape.get('dir', 0)) * shape.get('rOuter', 0) * px / 2)
        x0, y0 = min(max(cx - COL // 2, 0), W - COL), min(max(cy - TALL // 2, 0), H - TALL)
        box = (x0, y0, x0 + COL, y0 + TALL)
        pic = lambda a: Image.fromarray(a.astype('uint8')).crop(box)
        lit = row['against the game as it is']['light']['footprint']; fb = row['against the game as it is']['fallback']['footprint']
        page = Page('Dusk Knight, working: a ground danger mark under the light (the light and the grade, P6): what the light moves in it and what it leaves')
        page.text(f"kit/03-METHOD.md l.152: \"Marks, enemy shots and the outline pair are drawn after the light and are not changed by it.\" One state: the stored ride {facts['ride']} played as stored to its step "
                  f"{facts['toStep']} (tick {win['held']['tick']}), level {json.load(open(facts['ride']))['start']['level'] if named else 'LA1.1'}, {NAMES[WINDOW]} {W}x{H}, drawn by {facts['drawing']}; R2 by {win['r2']}; "
                  + ("the land's look as it stands (a working pick, not approved)" if named else "the land's look with the shadows of way 3 of the shadows' leaf (my pick, not ruled)") +
                  f", the added laying on. The mark: {row['mark']}, a {row['kind']}, as the rules hold it. The crops are the game's own px, at {box[0]}, {box[1]}.", 17)
        page.y += 8
        page.row([('THE GAME AS IT IS (no light)', pic(today), []),
                  ('THE LIGHT, THE GRADE AND THE CODED SHADOWS', pic(stills['light']), [f"of the footprint's {row['footprintPx']} px: {lit['brighter']} brighter (the most by {lit['mostBrighterOf255']} of 255), {lit['darker']} darker (the most by {lit['mostDarkerOf255']})"]),
                  ('THE NAMED FALLBACK (no light map; the grade and the coded shadows)', pic(stills['fallback']), [f"{fb['brighter']} brighter, {fb['darker']} darker (the most by {fb['mostDarkerOf255']} of 255): the shadows alone"])])
        moved = np.clip(np.abs(stills['light'] - today).max(2) * STRONGER, 0, 255)
        still = np.where(same, 255, 0)
        zw, zh = COL // ZOOM, TALL // ZOOM
        ys_, xs_ = np.nonzero(line[y0:y0 + TALL, x0:x0 + COL])
        zx, zy = (int(np.median(xs_)) + x0, int(np.median(ys_)) + y0) if len(xs_) else (cx, cy)
        zx0, zy0 = min(max(zx - zw // 2, 0), W - zw), min(max(zy - zh // 2, 0), H - zh)
        big = Image.fromarray(stills['light'].astype('uint8')).crop((zx0, zy0, zx0 + zw, zy0 + zh)).resize((zw * ZOOM, zh * ZOOM), Image.NEAREST)
        rimC, lineC = row['rimAgainstTheBand'], row['lineAgainstTheBand']
        page.row([(f'WHAT THE LIGHT MOVES (the game as it is against the light), made {STRONGER} times stronger to be seen: black is a px that is the same', pic(np.stack([moved] * 3, 2)), []),
                  ('THE PX THAT ARE THE SAME IN ALL THREE STILLS, in white', pic(np.stack([still] * 3, 2)),
                   [f"within {BAND_L} L of the footprint's line: {row['bandTheSameInAllThree']} px the same; of them {row['ofThoseDark']} dark (the rim) and {row['ofThoseBright']} bright (the line)"]),
                  (f'THE LIGHT, {ZOOM} times larger ({zw}x{zh} px at {zx0}, {zy0})', big, [])])
        if rimC and lineC:
            page.text("THE MARK'S LINES AGAINST THE GROUND AND THE WASH BESIDE THEM (the median of the px that do not move against the median of the band's px that do; (the lighter + 0.05) / (the darker + 0.05)): "
                      f"THE DARK RIM {rimC['the game as it is']} to 1 as the game is, {rimC['light']} with the light, {rimC['fallback']} in the fallback; "
                      f"THE BRIGHT LINE {lineC['the game as it is']} to 1 as the game is, {lineC['light']} with the light, {lineC['fallback']} in the fallback.", 18, True)
        fill = row.get('fillAgainstTheGroundBeside')
        if named and fill:
            page.text("THE MARK'S FILL AGAINST THE GROUND BESIDE IT (the medians of the px that move, inside the footprint and from 0.3 to 1 L outside its line; how far apart the two colours are, dE of 1976): "
                      + '; '.join(f"{'THE GAME AS IT IS' if m == 'the game as it is' else 'THE LIGHT' if m == 'light' else 'THE FALLBACK'} {v['dE76']} (the fill {v['fill']}, the ground {v['ground']}, the fill's chroma {v['chromaOfTheFill']})" for m, v in fill.items()) + '.', 18, True)
        if named:
            page.text('WHAT I SEE, not a ruling: ' + (open(opt['--see']).read().strip() if '--see' in opt else 'NOT LOOKED AT YET.'), 17)
        else:
          page.text("WHAT I SEE, not a ruling: the lines of the mark, the bars and the status signs are the same px with the light as without it (black in the first picture of the second row); the light "
                  "does not touch them. What moves is under them: the fire's glow brightens the ground and the wash of the mark, and a body's coded shadow darkens them at its foot. Here the fire burns right "
                  "on the mark, so the ground beside the bright line is paler and the line stands a little less against it, while the dark rim stands more; the pair is laid together, so the edge still "
                  "reads. NOT MEASURED: the marks' own paint checks (the marks' painter's) with the light on; a mark on which no weapon burns; a boss's mark; the other windows and lands; a device's own drawing. "
                  "The dark and the bright px that do not move may hold a bar's or an effect's beside the mark's: the probe cannot tell them apart.", 17)
        page.save(f"Dusk Knight - Working - {named or 'a danger mark'} under the light, as it is, lit and in the fallback, and what moves", out)
    print(json.dumps({k: v for k, v in out.items() if k != 'look'}, indent=1))
    path = os.path.join(OUT, f"mark-probe-{opt['--slug']}.json" if named else 'mark-probe.json')
    json.dump(out, open(path, 'w'), indent=1); open(path, 'a').write('\n')


if __name__ == '__main__':
    main()
