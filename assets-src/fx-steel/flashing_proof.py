#!/usr/bin/env python3
"""The sheet of the mapper's row O234: a death, a hit and a guarded hit of the Steel effects under the three
words of the player's `flashing` (game-plan/GAME-PLAN-settings.md l.36: "`reduced` caps luminance pulses and
drops bright strike flares; `off` removes all flashes"), at one tick of one ride of the real level.

Run from the repository's root, a window at a time (the stills first; the dev page hands the word to the scene):
    node src/world/effects/dev/still.mjs --tick <T> --windows wide --flashing on      --out out/work/d234_wide_on
    node src/world/effects/dev/still.mjs --tick <T> --windows wide --flashing reduced --out out/work/d234_wide_reduced
    node src/world/effects/dev/still.mjs --tick <T> --windows wide --flashing off     --out out/work/d234_wide_off
    (and, with src/world/effects/steel.ts as it stood before the build, the same with --flashing off into
     out/work/d234_wide_before: the still of the game as it is)
    python3 assets-src/fx-steel/flashing_proof.py wide:<T> [phoneUpright:<T>] --main <main's short sha>

THE SCRIPT PROVES, before it writes a sheet, on the drawn stills alone:
  * the three words' stills are not equal pixel for pixel, in the part shown, two by two;
  * the still before the build under `off` holds light over the build's still under `off` (the fault of the row:
    the Steel hearts did not read the word); how far it stands from the still under `on` is said (other painters
    read the word too);
  * the light the heart adds over the still under `off`, summed over the part shown, falls from `on` to
    `reduced` and is nothing under `off`; the brightest pixel of that added light falls with it.
Nothing is repainted. One PNG a window into proof/, and the numbers into proof/flashing-measured.json.
"""
import json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
W, H, ZOOM, PAD, BG, INK, DIM = 300, 220, 3, 20, (24, 24, 28), (236, 236, 230), (170, 170, 164)
WORDS = ('on', 'reduced', 'off')
LINE = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def still(window, tick, word):
    folder = os.path.join(ROOT, 'out', 'work', f'd234_{window}_{word}')
    facts = json.load(open(os.path.join(folder, f'FACTS-t{tick}.json')))
    s = next(x for x in facts['stills'] if x['window'] == window and x['mode'] == 'painted')
    return s, Image.open(os.path.join(ROOT, s['file']) if not os.path.isabs(s['file']) else s['file']).convert('RGB')


def lum(im):
    return im.convert('L')


def added(im, floor):
    """The light a still carries over another, pixel by pixel (never under nothing): its sum and its brightest pixel."""
    d = ImageChops.subtract(lum(im), lum(floor))
    return int(ImageStat.Stat(d).sum[0]), d.getextrema()[1], sum(1 for v in d.getdata() if v > 0)


def unlike(a, b):
    d = ImageChops.difference(a, b).convert('L')
    return sum(1 for v in d.getdata() if v > 0)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--') and ':' in a]
    main_sha = sys.argv[sys.argv.index('--main') + 1] if '--main' in sys.argv else 'UNKNOWN'
    out = {}
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    for arg in args:
        window, tick = arg.split(':')[0], int(arg.split(':')[1])
        got = {w: still(window, tick, w) for w in WORDS}
        before = still(window, tick, 'before')
        s = got['on'][0]
        for w in WORDS:
            assert got[w][0]['tick'] == s['tick'] and got[w][0].get('flashing', 'on') in (w, 'on' if w == 'on' else w), (w, got[w][0].get('flashing'))
        assert before[0]['tick'] == s['tick']
        groups = []
        for kind, name in (('kill', 'deaths'), ('hit', 'hits')):
            rs = [r for r in s['recent'] if r['type'] == kind and 0 <= r['px'] < s['width'] and 0 <= r['py'] < s['height']]
            if not rs:
                continue
            # the part shown: the box of W by H about the one of them whose heart burns most at this tick, read on the
            # DRAWN stills (the most pixels unlike between `on` and `off` in its box), not on the list: a hit of the
            # half second whose heart has gone out shows nothing of the word
            corner = lambda c: (max(0, min(s['width'] - W, int(c['px']) - W // 2)), max(0, min(s['height'] - H, int(c['py']) - H // 2)))
            burns = lambda c: unlike(got['on'][1].crop((*corner(c), corner(c)[0] + W, corner(c)[1] + H)), got['off'][1].crop((*corner(c), corner(c)[0] + W, corner(c)[1] + H)))
            best = max(rs, key=burns)
            if burns(best) == 0:
                print(window, name, 'no heart of the half second burns at this tick: not shown')
                continue
            x0, y0 = corner(best)
            n = sum(1 for r in rs if x0 <= r['px'] < x0 + W and y0 <= r['py'] < y0 + H)
            if any(abs(g['box'][0] - x0) < W // 2 and abs(g['box'][1] - y0) < H // 2 for g in groups):
                continue
            groups.append({'what': name, 'box': [x0, y0, x0 + W, y0 + H], 'inBox': n, 'ofTheHalfSecond': len(rs)})
        assert groups, 'no death and no hit of the last half second is in this window at this tick'
        rows = []
        for g in groups:
            crop = {w: got[w][1].crop(tuple(g['box'])) for w in WORDS}
            was = before[1].crop(tuple(g['box']))
            m = {'what': g['what'], 'box': g['box'], 'inBox': g['inBox'], 'ofTheHalfSecond': g['ofTheHalfSecond']}
            m['unlikePx'] = {'on|reduced': unlike(crop['on'], crop['reduced']), 'on|off': unlike(crop['on'], crop['off']), 'reduced|off': unlike(crop['reduced'], crop['off'])}
            m['beforeOff|on'] = unlike(was, crop['on'])
            m['beforeOff|off'] = unlike(was, crop['off'])
            m['added'] = {w: dict(zip(('sum', 'brightest', 'px'), added(crop[w], crop['off']))) for w in WORDS}
            m['brightest'] = {w: lum(crop[w]).getextrema()[1] for w in WORDS}
            # THE PROOFS
            for pair, n in m['unlikePx'].items():
                assert n > 0, f'{window} {g["what"]}: the stills {pair} are equal pixel for pixel in the part shown'
            # before the build the Steel hearts did not read the word: its still under `off` holds light the build's
            # `off` does not. (It need not BE the still under `on`: the rider's and the bodies' painters read the
            # word too, and what they drop under `off` is theirs; the number of that is said, not asserted.)
            assert m['beforeOff|off'] > 0, f'{window} {g["what"]}: the build changes nothing of the still under off'
            m['addedBeforeOff'] = dict(zip(('sum', 'brightest', 'px'), added(was, crop['off'])))
            assert m['addedBeforeOff']['sum'] > 0, m['addedBeforeOff']
            assert m['added']['off']['sum'] == 0
            assert m['added']['on']['sum'] > m['added']['reduced']['sum'] >= 0, m['added']
            assert m['added']['on']['brightest'] >= m['added']['reduced']['brightest'], m['added']
            rows.append((m, crop, was))
        out[window] = {'tick': s['tick'], 'width': s['width'], 'height': s['height'], 'main': main_sha, 'pictures': {w: got[w][0]['counts']['pictures'] for w in WORDS}, 'parts': [r[0] for r in rows]}
        # THE SHEET
        f, small = font(20), font(16)
        cols = [('the game as it is, flashing off', 'was')] + [(f'the build, flashing {w}', w) for w in WORDS]
        head = 150
        cellH = H * ZOOM + 78
        sheet = Image.new('RGB', (len(cols) * (W * ZOOM + PAD) + PAD, head + len(rows) * (cellH + PAD) + 60), BG)
        d = ImageDraw.Draw(sheet)
        d.text((PAD, PAD), f'O234, a sheet before a build: the Steel death, hit and guarded hit under the player\'s flashing. The real level, seed 20261202, {window} {s["width"]}x{s["height"]}, tick {s["tick"]}, main {main_sha}.', font=f, fill=INK)
        d.text((PAD, PAD + 30), 'reduced: the heart of the flash is paint with no light, at or under half; off: no heart at all; the embers and the broken ring of a guarded hit stand under every word. Enlarged 3 times by whole pixels, nothing repainted.', font=small, fill=INK)
        d.text((PAD, PAD + 54), 'MEASURED on these stills by the script: the three words differ pixel for pixel; before the build the still under off holds light the off of the build does not (the white of a struck body is the reading of the word by the painter of the bodies, not this build); the light added over the off still falls from on to reduced and is 0 under off.', font=small, fill=INK)
        d.text((PAD, PAD + 78), LINE, font=small, fill=DIM)
        for i, (label, _) in enumerate(cols):
            d.text((PAD + i * (W * ZOOM + PAD), head - 30), label, font=small, fill=INK)
        for j, (m, crop, was) in enumerate(rows):
            y = head + j * (cellH + PAD)
            for i, (_, key) in enumerate(cols):
                x = PAD + i * (W * ZOOM + PAD)
                im = was if key == 'was' else crop[key]
                sheet.paste(im.resize((W * ZOOM, H * ZOOM), Image.NEAREST), (x, y))
                if key == 'was':
                    said = [f'{m["what"]}: {m["inBox"]} in the part shown, {m["ofTheHalfSecond"]} in the last half second', f'unlike the still under on: {m["beforeOff|on"]} px; under off: {m["beforeOff|off"]} px']
                else:
                    a = m['added'][key]
                    said = [f'light added over the off still: sum {a["sum"]}, brightest +{a["brightest"]}, on {a["px"]} px', f'brightest pixel of the part: {m["brightest"][key]} of 255']
                for k, line in enumerate(said):
                    d.text((x, y + H * ZOOM + 6 + k * 22), line, font=small, fill=INK)
        what = f'O234 Steel death and hit under flashing on reduced off - {window} tick {s["tick"]} - main {main_sha}'
        path = os.path.join(HERE, 'proof', f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.png')
        sheet.save(path, optimize=True)
        size = os.path.getsize(path)
        assert size <= 3_000_000, size
        out[window]['sheet'] = os.path.relpath(path, ROOT)
        out[window]['bytes'] = size
        print(os.path.relpath(path, ROOT), size)
        print(json.dumps(out[window]['parts']))
    json.dump(out, open(os.path.join(HERE, 'proof', 'flashing-measured.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
