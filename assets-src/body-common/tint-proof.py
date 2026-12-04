#!/usr/bin/env python3
"""A hit under the player's Flashing on, reduced and off on a giant and on a small body, on the palest and the
darkest floor, and the measure of how far the reduced hit moves each body (the manager's BUILD-47 and BUILD-49
and the lead's mails of Dec 4, 2026, 6:12 and 6:26 AM MT: under reduced the hit is a capped pulse in on's
colour, seen at the game's size with no pair beside it, never above half of on's). Two pictures:
  THE STILL, at 100 percent of the wide window and the upright phone: first the hit under reduced alone, no
  pair beside it; then, apart, under words of its own, the same bodies at the same tick with no hit, each on
  the same patch of floor: the eye is tested first, the proof shown after.
  THE SHEET, at 400 percent of the wide window: on, reduced and off side by side.

  node src/world/bodies/dev/tint-still.mjs --seed <seed> --floors <folder of floors.json>
      each body alone through its own painter, three moments a strip, in each window on three flat grounds
      (and the small body on the two floors, laid by its page)                              (TINT.json)
  python3 assets-src/body-common/tint-proof.py [<folder of TINT.json>]
      measures the strips, proves the three moments differ, writes the still, the sheet and tint-measures.json
      into proof/

THE BODY ON A FLOOR. The giants' dev page lays no floor, so a body is laid over a floor here by what its own
drawing says: drawn over black it is its own colour, and the white strip less the black one is how much of the
ground shows through each pixel (every layer of a body is laid over, none added). The script holds that against
a drawn picture before it believes it: the small body, laid here over the floor its own page drew it on, must
equal the page's drawing within WITHIN of 255, or the script STOPS.

THE MEASURE, on the strips at 100 percent of each window. The body's own pixels: where less than half of the
ground shows through under `off` (the contact shadow, at its opacity, is not the body). For `on` and `reduced`
against `off`, of 255, the mean of the three channels over those pixels: above 0 brighter. The script STOPS
when two of the three moments are one picture, when reduced moves a body by no more than SEEN (differ.py),
or by more than CAP of on's.

No number of the game is typed here: the reduced hit's opacity is read from the painter's own look value
(src/world/bodies/plan.ts, HIT_LOOK.reducedAlpha), the bodies' lengths from their part.json.
"""
import hashlib, io, json, math, os, re, subprocess, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import differ  # noqa: E402
import sheet as S  # noqa: E402

PROOF = os.path.join(HERE, 'proof')
# The proof's own, no number of the game:
WITHIN = 2   # of 255: how far a body laid over a floor here may part from the page's own drawing of it
CAP = 0.5    # the ruling's cap: under reduced a hit moves a body by no more than this share of on's
NEAR = 0.01  # how far the drawn share of on's may part from the look value (the edges of a body are part ground)
PAD = 14     # px between the cells of a sheet
GAP = 44     # px between the two floors' blocks
BIG = 4      # the enlargement of the sheet (the lead's 400 percent): each pixel of the 100 percent strip as BIG x BIG
NAMES = {'giant': 'Giant Boar Raider', 'small': 'Boar Raider'}
FLOORS = ['palest', 'darkest']
STILL_WINDOWS = ['wide', 'phoneUpright']   # the still's windows (the lead's mail of 6:26 AM MT)
APART = 120  # px of nothing between the still's test and its proof
FIRST = 'wide'


def show(path):
    r = subprocess.run(['git', 'show', f'origin/main:{path}'], cwd=ROOT, capture_output=True)
    if r.returncode != 0:
        sys.exit(f'STOPPED: git show origin/main:{path}: {r.stderr.decode()[:200]}')
    return Image.open(io.BytesIO(r.stdout)).convert('RGB')


def half_up(x):
    return math.floor(x + 0.5)   # as the page rounds a place (Math.round)


def over(black, white, floor):
    """A body drawn over black and over white, laid over `floor` (all three one size, floats of 0 to 255)."""
    return np.clip(np.rint(black + (white - black) / 255.0 * floor), 0, 255)


def band(sheet, title, lines):
    """As sheet.legend, without the tree's line: for the upper part of a picture whose lower part carries it."""
    size = max(15, sheet.width // 110)
    big, small = S.ImageFont.load_default(size=round(size * 1.3)), S.ImageFont.load_default(size=size)
    pad = size
    probe = S.ImageDraw.Draw(Image.new('RGB', (8, 8)))
    rows = [(l, big, S.TITLE) for l in S.wrap(probe, title, big, sheet.width - 2 * pad)]
    for text in lines:
        rows += [(l, small, S.WORDS) for l in S.wrap(probe, text, small, sheet.width - 2 * pad)]
    height = pad + sum(round(f.size * 1.35) for _, f, _ in rows) + pad
    out = Image.new('RGB', (sheet.width, height + sheet.height), S.BAND)
    draw, y = S.ImageDraw.Draw(out), pad
    for text, font, colour in rows:
        draw.text((pad, y), text, font=font, fill=colour)
        y += round(font.size * 1.35)
    out.paste(sheet.convert('RGB'), (0, height))
    return out


def main(folder):
    facts = json.load(open(os.path.join(folder, 'TINT.json')))
    fl = json.load(open(os.path.join(ROOT, facts['floors'])))
    words, windows = facts['words'], facts['windows']
    if windows != list(S.WINDOWS):
        sys.exit(f'STOPPED: TINT.json holds the windows {windows}, wanted {list(S.WINDOWS)}')
    still = {(s['body'], s['window'], s['ground']): s for s in facts['stills']}
    pic = lambda b, w, g: np.asarray(Image.open(os.path.join(ROOT, still[(b, w, g)]['file'])).convert('RGB')).astype(np.float64)  # noqa: E731
    said = re.search(r'^  reducedAlpha: ([\d.]+),$', open(os.path.join(ROOT, 'src', 'world', 'bodies', 'plan.ts')).read(), re.M)
    if not said:
        sys.exit('STOPPED: src/world/bodies/plan.ts names no HIT_LOOK.reducedAlpha as it did')
    alpha = float(said.group(1))
    lands = {}
    laid, measures, worst, drawn_bw = {}, {}, 0.0, {}
    for body, name in NAMES.items():
        part = json.load(open(os.path.join(ROOT, 'assets-src', still[(body, FIRST, 'flat')]['part'], 'part.json')))
        measures[body] = {'part': still[(body, FIRST, 'flat')]['part'], 'planLengthL': part['size']['L'], 'windows': {}}
        for w in windows:
            s = still[(body, w, 'flat')]
            flat, black, white = pic(body, w, 'flat'), pic(body, w, 'black'), pic(body, w, 'white')
            strip = Image.fromarray(flat.astype(np.uint8))
            cs = differ.cells(strip, len(words))
            for i in range(len(words)):   # the three moments of each strip are three pictures
                for j in range(i + 1, len(words)):
                    differ.must_differ(cs[i], cs[j], f'{name}, {S.WINDOWS[w]} at 100 percent: Flashing {words[i]} and {words[j]}')
            cw = strip.width // len(words)
            cut = {wd: slice(i * cw, (i + 1) * cw) for i, wd in enumerate(words)}
            through = ((white - black) / 255.0).mean(axis=2)
            drawn_bw[(body, w)] = (black, white, cut)
            own = through[:, cut['off']] < 0.5
            ys, xs = np.where(own)
            m = {'pxPerL': s['pxPerL'], 'cameraZoom': s['cameraZoom'], 'planLengthPx': part['size']['L'] * s['pxPerL'], 'ownPx': int(own.sum()),
                 'ownWidePx': int(xs.max() - xs.min() + 1), 'ownHighPx': int(ys.max() - ys.min() + 1), 'grounds': {}}
            # the small body, laid here over the floor its page drew it on, against that drawing
            if body == 'small':
                for floor in FLOORS:
                    f = np.asarray(Image.open(os.path.join(ROOT, fl[w][floor]['file'])).convert('RGB')).astype(np.float64)
                    drawn = pic(body, w, floor)
                    h, wd_ = drawn.shape[:2]
                    x0, y0 = -half_up((wd_ - f.shape[1]) / 2), -half_up((h - f.shape[0]) / 2)
                    if x0 < 0 or y0 < 0:
                        sys.exit(f'STOPPED: the floor of {w} is smaller than the strip of the {name}')
                    d = float(np.abs(over(black, white, f[y0:y0 + h, x0:x0 + wd_]) - drawn).max())
                    worst = max(worst, d)
                    print(f'MEASURED {name}, {S.WINDOWS[w]}, {floor} floor: laid here over the floor against the page\'s own drawing on it: at most {d:.0f} of 255 apart over {wd_}x{h} px')
                    if d > WITHIN:
                        sys.exit(f'STOPPED, no sheet written: a body laid over a floor here parts from the drawn one by {d:.0f} of 255 (allowed {WITHIN})')
            # each floor, cut about its place at the strip's own size and the window's px a L
            for floor in FLOORS:
                f = fl[w][floor]
                if f['picture'] not in lands:
                    lands[f['picture']] = show(f['picture'])   # read one at a time, never checked out
                im = lands[f['picture']]
                k = f['pictureWidthL'] * f['pxPerL'] / im.width
                bigger = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
                h, wd_ = flat.shape[:2]
                x0, y0 = round(bigger.width * f['place'][0] - wd_ / 2), round(bigger.height * f['place'][1] - h / 2)
                if x0 < 0 or y0 < 0 or x0 + wd_ > bigger.width or y0 + h > bigger.height:
                    sys.exit(f'STOPPED: the cut of {f["land"]} for the {name} leaves the picture in the window {w}')
                laid[(body, w, floor)] = over(black, white, np.asarray(bigger.crop((x0, y0, x0 + wd_, y0 + h))).astype(np.float64))
            for ground, a in [('flat', flat)] + [(floor, laid[(body, w, floor)]) for floor in FLOORS]:
                g = {}
                for wd in ('on', 'reduced'):
                    d = a[:, cut[wd]] - a[:, cut['off']]
                    g[wd] = {'own': float(d[own].mean()), 'seenPx': int((np.abs(d).max(axis=2)[own] > differ.SEEN).sum()), 'most': float(np.abs(d)[own].max())}
                g['share'] = g['reduced']['own'] / g['on']['own']
                m['grounds'][ground] = g
                what = f"{name}, {S.WINDOWS[w]} ({s['pxPerL']:.2f} px a L, zoom {S.number(s['cameraZoom'])}), {'flat ground' if ground == 'flat' else ground + ' floor'}"
                print(f"MEASURED {what}: the body's own {m['ownPx']} px ({m['ownWidePx']}x{m['ownHighPx']} px; the plan's length {m['planLengthPx']:.1f} px): under REDUCED brighter than off by {g['reduced']['own']:.1f} of 255 "
                      f"({g['reduced']['seenPx']} of them by more than {differ.SEEN}), under ON by {g['on']['own']:.1f}: {g['share']:.3f} of on's")
                if not g['reduced']['own'] > differ.SEEN:
                    sys.exit(f'STOPPED, no sheet written: {what}: the reduced hit moves the body by {g["reduced"]["own"]:.1f} of 255, not more than {differ.SEEN}')
                if abs(g['share'] - alpha) > NEAR:
                    sys.exit(f'STOPPED, no sheet written: {what}: the reduced hit is {g["share"]:.3f} of on\'s as drawn, the look value says {alpha}')
                if not 0 < g['share'] <= CAP:
                    sys.exit(f'STOPPED, no sheet written: {what}: the reduced hit is {g["share"]:.3f} of on\'s, the cap is {CAP}')
            measures[body]['windows'][w] = m

    # ---- the pictures ----
    img = lambda b, w, floor: Image.fromarray(laid[(b, w, floor)].astype(np.uint8))  # noqa: E731

    def row_of(w, floor, zoom):
        parts = [img(b, w, floor) for b in NAMES]
        if zoom != 1:
            parts = [p.resize((p.width * zoom, p.height * zoom), Image.NEAREST) for p in parts]
        out = Image.new('RGB', (sum(p.width for p in parts) + PAD * (len(parts) - 1), max(p.height for p in parts)), (0, 0, 0))
        x = 0
        for p in parts:
            out.paste(p, (x, out.height - p.height))
            x += p.width + PAD
        return out

    def stack(rows, gap):
        out = Image.new('RGB', (max(r.width for r in rows) + 2 * PAD, sum(r.height for r in rows) + gap * (len(rows) - 1) + 2 * PAD), (0, 0, 0))
        y = PAD
        for r in rows:
            out.paste(r, (PAD, y))
            y += r.height + gap
        return out

    def beside(blocks):
        out = Image.new('RGB', (sum(b.width for b in blocks) + GAP * (len(blocks) - 1), max(b.height for b in blocks)), (0, 0, 0))
        x = 0
        for b in blocks:
            out.paste(b, (x, 0))
            x += b.width + GAP
        return out

    f0 = fl[FIRST]
    land = lambda f: f"{f['land']} ({os.path.basename(f['picture'])})"  # noqa: E731
    g, sm = measures['giant']['windows'], measures['small']['windows']
    span = lambda ms, wd, key: (min(ms[w]['grounds'][gr][wd][key] if wd != 'share' else ms[w]['grounds'][gr]['share'] for w in windows for gr in ['flat'] + FLOORS),  # noqa: E731
                                max(ms[w]['grounds'][gr][wd][key] if wd != 'share' else ms[w]['grounds'][gr]['share'] for w in windows for gr in ['flat'] + FLOORS))
    cams = '; '.join(f"{S.WINDOWS[w]} {still[('small', w, 'flat')]['windowWidthPx']}x{still[('small', w, 'flat')]['windowHeightPx']}, zoom {S.number(g[w]['cameraZoom'])}, {g[w]['pxPerL']:.2f} px a L" for w in windows)
    sizes = '; '.join(f"{S.WINDOWS[w]} {g[w]['ownWidePx']}x{g[w]['ownHighPx']} and {sm[w]['ownWidePx']}x{sm[w]['ownHighPx']} px" for w in windows)
    common = [
        f"IN EACH STRIP, left to right: Flashing ON (the body's white shape, whole); Flashing REDUCED (the same shape in on's white at {alpha:g} of on's opacity, laid over, not added: the capped pulse); Flashing OFF (nothing laid: the body as it stands). "
        f"Left strip: the {NAMES['giant']} (the first key of its flinch, the flash's flag set); right strip: the {NAMES['small']} (the hit's first tick).",
        f"BUILT: every body, by the game's own painters of this tree (the giant's on the giants' dev page, the small body's on the bodies' dev page), each alone. The reduced hit is src/world/bodies/plan.ts, reducedHitTint "
        f"(the manager's BUILD-47 and BUILD-49; game-plan/GAME-PLAN-settings.md l.36, `reduced caps luminance pulses and drops bright strike flares`); its strength is the hit's own look value, HIT_LOOK.reducedAlpha, apart from the contact shadow's number.",
        f"NOT THE GAME'S FLOOR (the built level is land 1) AND NOT DRAWN ON IT BY THE PAGE: the floors are cuts of the approved land pictures, palest {land(f0['palest'])}, darkest {land(f0['darkest'])}, each at the window's px a L. "
        f"Each body is laid over the floor here by its own drawing over black and over white (the giants' page lays no floor); the same way held against the bodies' page's own drawing of the small body on both floors in the four windows: at most {worst:.0f} of 255 apart.",
        f"MEASURED on these strips before the pictures were written, of 255, mean of the three channels over the body's own pixels, over flat ground and both floors in the four windows: the {NAMES['giant']} under reduced is brighter than off by "
        f"{span(g, 'reduced', 'own')[0]:.1f} to {span(g, 'reduced', 'own')[1]:.1f}, under on by {span(g, 'on', 'own')[0]:.1f} to {span(g, 'on', 'own')[1]:.1f} ({span(g, 'share', '')[0]:.3f} to {span(g, 'share', '')[1]:.3f} of on's); "
        f"the {NAMES['small']} by {span(sm, 'reduced', 'own')[0]:.1f} to {span(sm, 'reduced', 'own')[1]:.1f}, under on by {span(sm, 'on', 'own')[0]:.1f} to {span(sm, 'on', 'own')[1]:.1f} ({span(sm, 'share', '')[0]:.3f} to {span(sm, 'share', '')[1]:.3f}). "
        f"The cap is {CAP} of on's. In each strip the three moments are three pictures (body-common/differ.py).",
        f"THE BODIES' OWN PIXELS as drawn (giant and small): {sizes}. The plan's lengths: {measures['giant']['planLengthL']} L and {measures['small']['planLengthL']} L (each part's part.json).",
    ]
    os.makedirs(PROOF, exist_ok=True)
    for old in os.listdir(PROOF):
        if old.startswith('Dusk Knight - Hit under Flashing'):
            os.remove(os.path.join(PROOF, old))
    written = []

    # ---- the still: the hit under reduced alone; then, apart, the same tick with no hit on the same patch of floor ----
    def on_patch(body, w, floor, word):
        """One moment of a body's strip laid over the patch of `floor` about its place, at the moment's own size."""
        black, white, cut = drawn_bw[(body, w)]
        f = fl[w][floor]
        im = lands[f['picture']]
        k = f['pictureWidthL'] * f['pxPerL'] / im.width
        bigger = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        h, cw = black.shape[0], cut[word].stop - cut[word].start
        x0, y0 = round(bigger.width * f['place'][0] - cw / 2), round(bigger.height * f['place'][1] - h / 2)
        patch = np.asarray(bigger.crop((x0, y0, x0 + cw, y0 + h))).astype(np.float64)
        return Image.fromarray(over(black[:, cut[word]], white[:, cut[word]], patch).astype(np.uint8))

    def block(word):
        halves = []
        for floor in FLOORS:
            rows = []
            for w in STILL_WINDOWS:
                parts = [on_patch(b, w, floor, word) for b in NAMES]
                row = Image.new('RGB', (sum(p.width for p in parts) + PAD * (len(parts) - 1), max(p.height for p in parts)), (0, 0, 0))
                x = 0
                for p in parts:
                    row.paste(p, (x, row.height - p.height))
                    x += p.width + PAD
                rows.append(row)
            halves.append(stack(rows, PAD))
        return beside(halves)

    for w in STILL_WINDOWS:   # the pair the still sets apart is two pictures, on the one patch of floor
        for floor in FLOORS:
            for b, name in NAMES.items():
                differ.must_differ(on_patch(b, w, floor, 'reduced'), on_patch(b, w, floor, 'off'), f'{name}, {S.WINDOWS[w]}, {floor} floor, one patch of floor: the hit under reduced and the same tick with no hit')
    shown = '; '.join(f"{S.WINDOWS[w]} {still[('small', w, 'flat')]['windowWidthPx']}x{still[('small', w, 'flat')]['windowHeightPx']}, zoom {S.number(g[w]['cameraZoom'])}, {g[w]['pxPerL']:.2f} px a L" for w in STILL_WINDOWS)
    where = f"LEFT the palest floor, RIGHT the darkest. ROWS, top to bottom, each at 100 percent (the game's own size): {shown}. In each: the {NAMES['giant']}, then the {NAMES['small']}."
    test = band(block('reduced'), 'A HIT under Flashing REDUCED, alone: no pair beside it', [where])
    proof = S.legend(block('off'), 'THE SAME TICK WITH NO HIT (nothing laid on the body), each on the same patch of floor as above',
                     [where,
                      f"ABOVE: the body's own white shape in on's white at {alpha:g} of on's opacity, laid over, not added (src/world/bodies/plan.ts, HIT_LOOK.reducedAlpha: a look value of its own, a PICK the lead took). "
                      "BELOW: the same key at the same tick with nothing laid, as Flashing off draws a hit.",
                      *common[1:]])
    done = Image.new('RGB', (test.width, test.height + APART + proof.height), (0, 0, 0))
    done.paste(test, (0, 0))
    done.paste(proof, (0, test.height + APART))
    path = os.path.join(PROOF, f'Dusk Knight - Hit under Flashing reduced alone, then the same tick with no hit, 100 percent, wide window and upright phone, palest and darkest floor - {done.width}x{done.height}.jpg')
    S.write(done, path, fine=True)
    written.append(path)
    # the sheet: the wide window's strips of the still, each pixel BIG x BIG
    four = stack([row_of(FIRST, floor, BIG) for floor in FLOORS], GAP)
    done = S.legend(four, f"A hit under Flashing on, reduced and off at {BIG}00 percent of the wide window, on the palest and the darkest floor",
                    [f"TOP ROW the palest floor, BOTTOM ROW the darkest. The wide window ({cams.split(';')[0][len('wide '):]}): the 100 percent still's own pixels of that window, each drawn {BIG} by {BIG}, nothing smoothed.", *common])
    path = os.path.join(PROOF, f'Dusk Knight - Hit under Flashing on, reduced and off at {BIG}00 percent of the wide window, palest and darkest floor - {done.width}x{done.height}.jpg')
    S.write(done, path)   # each pixel is BIG by BIG here: the colour's halved grid loses nothing of it
    written.append(path)
    json.dump({'tree': S.tree(), 'seed': facts['seed'], 'windows': windows, 'words': words, 'capShareOfOn': CAP, 'seenOf255': differ.SEEN, 'laidAgainstDrawnOf255': worst,
               'reduced': {'rgb': '#FFFFFF', 'alphaShareOfOn': alpha, 'name': 'src/world/bodies/plan.ts HIT_LOOK.reducedAlpha'}, 'floors': {w: fl[w] for w in windows}, 'bodies': measures,
               'stills': [{k: s[k] for k in ('file', 'body', 'part', 'window', 'ground', 'width', 'height', 'pxPerL', 'cameraZoom', 'sha256')} for s in facts['stills']]},
              open(os.path.join(PROOF, 'tint-measures.json'), 'w'), indent=1)
    for path in written:
        print(f'{os.path.basename(path)}  {os.path.getsize(path)} bytes  sha256 {hashlib.sha256(open(path, "rb").read()).hexdigest()}')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'out', 'work', 'bodies'))
