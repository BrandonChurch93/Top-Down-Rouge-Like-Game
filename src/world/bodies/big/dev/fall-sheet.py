#!/usr/bin/env python3
"""A BIG BODY'S FALL TICK BY TICK, AS BUILT AND BY THE PAGE'S OWN TRIALS OF AN EASE: one sheet.

The lead's order of Dec 9, 2026, 8:59 PM MT: "his fall out of an opening step by step on your page, and on that ONE
sheet lay it two ways side by side, as built and with the cross-fade done by the page alone (a third if you see a
better one); no code of the game, no take. I rule from the sheet."

Run: python3 src/world/bodies/big/dev/fall-sheet.py tints <part> <key before>:<key> [<key before>:<key> ...]
        prints the tint trial's colours for still.mjs's --tints: for each pair the mean colour of the key before
        over the mean colour of the key (the pixels with ink of each), brought to its largest part as white.
     python3 src/world/bodies/big/dev/fall-sheet.py sheet <dir> <part> <the body's name> <main's sha> <further lines, split by |> [times=2,2]
        <dir> is what src/world/bodies/big/dev/still.mjs left of ONE body with
        `--fall open:<share>:<cells a row> --through <a second ground> --tints ...`: for each way (built, cross, over,
        tint) fall-<way>-wide-1x.png (the fall, a cell a tick, at the wide window's own pixels a L, laid through the
        scene's sink on the strips' ground) and fall-<way>-through-wide-1x.png (the same on the second ground), and
        FACTS-fight0.json (the labels and sizes of the cells).
     python3 src/world/bodies/big/dev/fall-sheet.py ease <dir> <part> <the body's name> <main's sha> <further lines, split by |> [times=3,2]
        THE EASE AS THE GAME DRAWS IT (the lead's ruling of Dec 9, 2026, 10:00 PM MT: way C, at the switch out of the
        opening's key alone; src/world/bodies/big/big.ts, BigClips.openEase), of a body whose clips name it: two
        rows, the fall as it was (still.mjs's `plain` strips: the body less its ease) and the game's painter now (its
        `built` strips), with the same measures; and MEASURED beside them, pixel by pixel: the game's cells against
        the page's trial `over` through the first switch, and against the fall as it was in every other cell.
        Another file and another record (EASE-SHEET.json): the sheet the lead ruled from stands beside it.

The sheet, top to bottom:
  EVERY SWITCH OF A KEY in the fall, a row a way: the tick before the switch, the ticks of the ease and the one after
  it; the first switch at 300 percent of the wide window, each later one at 200 percent (`times=2,2`: both at 200
  percent, where a larger body's sheet is over the proof rule's most bytes) (each pixel so many times, no
  pixel made here; a cell is cut to the box of all that is drawn in any cell of any way, the same box for all);
  THE WHOLE FALL, every tick, at 100 percent, a block a way (the cells cut to the same box).
MEASURED and said on the sheet, for each way, tick by tick round the first switch, over the pixels where the key
before AND the key after are both solid body (no ground shows through either as built):
  WARM  the share of those pixels with red over blue by more than WARM of 255 (attacks-sheet.py's measure of a warm
        pixel), in parts of a hundred, as the reader sees them on the strips' ground;
  GROUND the mean share of the ground that shows through them, in parts of a hundred, by the two grounds: a pixel of
        the body alone is the same on both, a pixel of ground alone differs by the grounds' own difference;
  STEP  over the pixels where EITHER key is solid body: the mean change of a pixel from the tick before (the greatest
        of its three parts, of 255). The strips' cells are of whole pixels (still.mjs), so two ticks of one key are the
        same pixels and their step is 0.

The sheet and its record go to assets-src/<part>/proof/. Reads no clock and no random number; no number of the game
is typed (the cells' sizes, the ticks and the ease are the strips' own facts).
"""
import hashlib, json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
SRC = os.path.join(ROOT, 'assets-src')
sys.path.insert(0, os.path.join(SRC, 'body-common'))
import sheet as S    # noqa: E402

WAYS = [('built', 'A  AS BUILT', "the game's painter: the key is switched whole in one tick"),
        ('cross', 'B  CROSS-FADE', 'the page alone: the key before pales beneath as the new key grows over it'),
        ('over', 'C  OVER', 'the page alone: the key before stays whole beneath while the new key grows over it'),
        ('tint', 'D  TINT', "the page alone: no second picture; the new key is laid times a colour that eases to white")]
FIRST, LATER = 3, 2               # each pixel of the window so many times (nearest) at the first switch and at a later one: this sheet's
AFTER = 1                         # the ticks shown after an ease: this sheet's (with two the sheet is over the proof rule's most bytes)
EASED = [('plain', 'A  AS IT WAS', 'the body less the ease its clips name: every key is switched whole in one tick'),
         ('built', 'B  THE GAME NOW', "the game's painter: the opening's key stays whole beneath while the first key of the fall grows over it; every later key is switched whole")]
TIMES = {1: '100', 2: '200', 3: '300'}
LABEL, SIDE, BACK, LINE, WORDS, DIM = 56, 380, (14, 14, 14), (60, 60, 60), (236, 236, 236), (170, 170, 170)
WARM = 40                         # of 255, red over blue: attacks-sheet.py's measure of a warm pixel
SEEN, MARGIN = 6, 8                # a pixel that parts from the ground by more than SEEN of 255 is drawn; px of ground left round the box of all that is drawn: this sheet's
NEAR = 8                          # of 255: a tint so near white is not laid as a row of its own at that switch: this sheet's
SOLID = 0.05                      # a pixel through which less than this share of the ground shows is solid body: this sheet's
WINDOW = 'wide window'
KEY = re.compile(r'^tick (\d+): ([a-z]+-\d+)(?:, (.*))?$')


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def ink(part, key):
    a = np.asarray(Image.open(os.path.join(SRC, part, 'keys', f'{key}.png')).convert('RGBA')).astype(float)
    return a[a[..., 3] > 127][:, :3].mean(0)


def tint_of(part, before, key):
    """The colour that lays the key nearer the key before: the key before's mean ink over the key's, its largest part as white."""
    r = ink(part, before) / ink(part, key)
    r = r / r.max()
    return '%02x%02x%02x' % tuple(int(round(v * 255)) for v in r)


def rgb(n):
    return ((n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff)


def cell(im, f, t, zoom=1, box=None):
    """The cell of the tick `t`, cut from the strip by the strip's own cell size (to `box` of it where one is named), each pixel laid `zoom` times."""
    cw, ch, per = f['cellW'], f['cellH'], f['perRow']
    x, y = round((t % per) * cw), round((t // per) * ch)
    c = im.crop((x, y, x + round(cw), y + round(ch)))
    if box:
        c = c.crop(box)
    return c if zoom == 1 else c.resize((c.width * zoom, c.height * zoom), Image.NEAREST)


def through(a, b, ga, gb):
    """Of each pixel, the share of the ground that shows through it: by the parts of the colour in which the two grounds differ most."""
    d = np.array(ga, dtype=float) - np.array(gb, dtype=float)
    use = [i for i in range(3) if abs(d[i]) >= 0.5 * np.abs(d).max()]
    s = np.mean([(a[..., i].astype(float) - b[..., i].astype(float)) / d[i] for i in use], axis=0)
    return np.clip(s, 0, 1)


def main():
    if sys.argv[1] == 'tints':
        part = sys.argv[2]
        print(','.join(f"{p.split(':')[1]}={tint_of(part, *p.split(':'))}" for p in sys.argv[3:]))
        return
    _, mode, d, part, body, main_sha, more = sys.argv[:7]
    eased = mode == 'ease'
    # `times=2,2`: a larger body's sheet is over the proof rule's most bytes at 300 percent; the first switch and a later one so many times
    first, later = (int(v) for v in sys.argv[7].split('=')[1].split(',')) if len(sys.argv) > 7 else (FIRST, LATER)
    facts = json.load(open(os.path.join(d, 'FACTS-fight0.json')))
    falls = [f for f in facts['strips'] if 'fall' in f] if 'strips' in facts else [f for v in facts.values() if isinstance(v, list) for f in v if isinstance(f, dict) and 'fall' in f]
    by = {(f['fall'], bool(f.get('second'))): f for f in falls}
    strips = {k: Image.open(os.path.join(d, os.path.basename(f['file']))).convert('RGB') for k, f in by.items()}
    for k, f in by.items():
        if sha(os.path.join(d, os.path.basename(f['file']))) != f['sha256']:
            sys.exit(f"STOPPED, no sheet written: {f['file']} is not the strip its facts name")
    # the fall with every key switched whole: the body less the ease its clips name, where still.mjs drew it apart (`plain`); else the game's own
    ref = 'plain' if ('plain', False) in by else 'built'
    if eased and ref != 'plain':
        sys.exit('STOPPED, no sheet written: these strips hold no `plain` fall: the body names no ease')
    ways = EASED if eased else [(ref if w == 'built' else w, n, t) for w, n, t in WAYS]
    f0 = by[(ref, False)]
    labels = {w: by[(w, False)]['labels'] for w, _, _ in ways}
    keys = [KEY.match(l).group(2) for l in labels[ref]]
    ticks, ease, hitstop, stand = len(keys), f0['ease'], f0['hitstop'], f0['stand']
    switches = [t for t in range(1, ticks) if keys[t] != keys[t - 1]]
    ground, second = rgb(f0['ground']), rgb(by[(ref, True)]['ground'])
    # the tint trial's colours are the keys' own: reckoned here again, and the strips' must be these
    for t in ([] if eased else switches):
        want, got = tint_of(part, keys[t - 1], keys[t]), f0['tints'].get(keys[t])
        if got is None or '%06x' % got != want:
            sys.exit(f'STOPPED, no sheet written: the tint of {keys[t]} over {keys[t - 1]} is {want} by the keys, the strips were laid with {got}')

    font, small = ImageFont.load_default(size=24), ImageFont.load_default(size=19)
    # an enlarged cell is cut to the box of all that is drawn in any cell of any way (what parts from the ground), and a margin: the same box for every cell
    x0, y0, x1, y1 = round(f0['cellW']), round(f0['cellH']), 0, 0
    for way, _, _ in ways:
        for t in range(ticks):
            a = np.asarray(cell(strips[(way, False)], by[(way, False)], t)).astype(int)
            ys, xs = np.where(np.abs(a - np.array(ground)).max(axis=2) > SEEN)
            if len(xs):
                x0, y0, x1, y1 = min(x0, int(xs.min())), min(y0, int(ys.min())), max(x1, int(xs.max()) + 1), max(y1, int(ys.max()) + 1)
    box = (max(x0 - MARGIN, 0), max(y0 - MARGIN, 0), min(x1 + MARGIN, round(f0['cellW'])), min(y1 + MARGIN, round(f0['cellH'])))
    cw, ch = box[2] - box[0], box[3] - box[1]
    blocks = []

    def head(text, width):
        b = Image.new('RGB', (width, 54), BACK)
        ImageDraw.Draw(b).text((12, 10), text, font=font, fill=S.TITLE)
        return b

    # every switch of a key: a row a way
    shown = []
    for n, t in enumerate(switches):
        zoom = first if n == 0 else later
        cols = list(range(t - 1, min(t + ease + AFTER, ticks)))
        shown.append((t, cols, zoom))
        width = SIDE + len(cols) * cw * zoom
        # the tint's row is not laid at a switch where its colour is within NEAR of white: it is row A there, and the head says so
        tint = tint_of(part, keys[t - 1], keys[t])
        pale = not eased and min(int(tint[i:i + 2], 16) for i in (0, 2, 4)) >= 255 - NEAR
        blocks.append(head(f'THE SWITCH FROM {keys[t - 1]} TO {keys[t]} AT TICK {t} OF THE FALL, ticks {cols[0]} to {cols[-1]} at {TIMES[zoom]} percent of the {WINDOW}'
                           + (f" (no row D: its colour here is {tint}, within {NEAR} of 255 of white, so it is row A; the whole fall below has it)" if pale else ''), width))
        for way, name, what in ways:
            if way == 'tint' and pale:
                continue
            row = Image.new('RGB', (width, ch * zoom + LABEL), BACK)
            draw = ImageDraw.Draw(row)
            draw.text((12, 14), name, font=font, fill=WORDS)
            for i, line in enumerate(S.wrap(draw, what, small, SIDE - 24)):
                draw.text((12, 52 + i * 25), line, font=small, fill=DIM)
            for i, c in enumerate(cols):
                x = SIDE + i * cw * zoom
                row.paste(cell(strips[(way, False)], by[(way, False)], c, zoom, box), (x, 0))
                draw.line([(x, 0), (x, ch * zoom)], fill=LINE)
                m = KEY.match(labels[way][c])
                draw.text((x + 8, ch * zoom + 5), f'tick {c}: {m.group(2)}', font=small, fill=WORDS)
                if m.group(3):
                    # a cell too narrow for the whole word of the ease: its share alone (the head names the two keys)
                    said = m.group(3) if draw.textlength(m.group(3), font=small) <= cw * zoom - 12 else m.group(3).split(' over ')[0]
                    draw.text((x + 8, ch * zoom + 29), said, font=small, fill=DIM)
            blocks.append(row)

    # the whole fall at the window's own size, a block a way
    # the cells cut to the same box, as many a row as the first switch's row is wide
    per = len(shown[0][1]) * first
    blocks.append(head(f'THE WHOLE FALL, every tick (ticks 0 to {ticks - 1}, left to right and row after row, {per} a row), at 100 percent of the {WINDOW}', SIDE + per * cw))
    for way, name, what in ways:
        row = Image.new('RGB', (SIDE + per * cw, -(-ticks // per) * ch + 6), BACK)
        draw = ImageDraw.Draw(row)
        draw.text((12, 14), name, font=font, fill=WORDS)
        for i, line in enumerate(S.wrap(draw, what, small, SIDE - 24)):
            draw.text((12, 52 + i * 25), line, font=small, fill=DIM)
        for t in range(ticks):
            row.paste(cell(strips[(way, False)], by[(way, False)], t, 1, box), (SIDE + (t % per) * cw, (t // per) * ch))
        blocks.append(row)

    width = max(b.width for b in blocks)
    out = Image.new('RGB', (width, sum(b.height for b in blocks)), BACK)
    y = 0
    for b in blocks:
        out.paste(b, (0, y))
        y += b.height

    # MEASURED round the first switch: warm, ground through, step
    t0, cols0, _ = shown[0]
    arr = lambda way, sec, t: np.asarray(cell(strips[(way, sec)], by[(way, sec)], t)).astype(int)
    thr = lambda way, t: through(arr(way, False, t), arr(way, True, t), ground, second)
    both = (thr(ref, t0 - 1) < SOLID) & (thr(ref, t0) < SOLID)
    either = (thr(ref, t0 - 1) < SOLID) | (thr(ref, t0) < SOLID)
    measured = {}
    for way, name, _ in ways:
        rows = []
        for t in cols0:
            a = arr(way, False, t)
            warm = int(round(100 * float(((a[..., 0] - a[..., 2]) > WARM)[both].mean())))
            shows = int(round(100 * float(thr(way, t)[both].mean())))
            step = None if t == cols0[0] else round(float(np.abs(a - arr(way, False, t - 1)).max(axis=2)[either].mean()), 1)
            rows.append({'tick': t, 'warmOf100': warm, 'groundOf100': shows, 'step': step})
        measured[way] = rows
    said = []
    for way, name, _ in ways:
        r = measured[way]
        said.append(f"{name}: WARM {', '.join(str(x['warmOf100']) for x in r)}; GROUND THROUGH {', '.join(str(x['groundOf100']) for x in r)}; STEP {', '.join(f'{x['step']:g}' for x in r[1:])} (the greatest {max(x['step'] for x in r[1:]):g}).")

    tints = ', '.join(f"{keys[t]} times {tint_of(part, keys[t - 1], keys[t])} (the mean ink of {keys[t - 1]} over that of {keys[t]}, its largest part as white)" for t in switches)
    lines = [
        f"WHAT IT IS: {body} killed in his opening, his fall as his item says it to his painter (deadAt, hitAt and the bit of the opening; src/scenes/level/model.ts, layDead), a cell a tick of the rules, the body alone on a flat ground of the colour {'%02x%02x%02x' % ground} (the commonest pixel of the game's still of his level), laid by the game's painter through the scene's sink at the {WINDOW}'s own {f0['pxPerL']:.2f} px a L. The fall is {ticks} ticks: {hitstop} of the hitstop on the opening's key, then {' and '.join(f'{keys[t]} from tick {t}' for t in switches)}; the last key pales to nothing as built in every row.",
        "ROW A IS THE GAME AS BUILT. ROWS B, C AND D ARE DRAWN BY THE DEV PAGE ALONE (src/world/bodies/big/dev/dev.ts, fall): no code of the game draws so, nothing of them is in the game, no picture was made or changed.",
        f"THE EASE of B, C and D lasts {ease} ticks from each switch: a third of the {stand:g} ticks a key of the fall stands (this sheet's choice, no line of the plan). B: the two strengths add to one. C: the key before whole beneath, one shadow. D: {tints}.",
        f"MEASURED over the pixels where {keys[t0 - 1]} and {keys[t0]} are both solid body ({int(both.sum())} px of a cell; solid: under {round(SOLID * 100)} of a hundred of the ground shows through as built), at ticks {cols0[0]} to {cols0[-1]}: WARM, of a hundred of them with red over blue by more than {WARM} of 255; GROUND THROUGH, of a hundred, by the same strip laid on a second ground ({'%02x%02x%02x' % second}); STEP, over the {int(either.sum())} px where either key is solid body, the mean change of a pixel from the tick before, of 255 (two ticks of one key are the same pixels: 0).",
        *said,
        *[l for l in more.split('|') if l],
        f"The keys are those of the branch agent/world-giants on main {main_sha[:8]}; the strips are still.mjs's of this tree.",
    ]
    proof = os.path.join(SRC, part, 'proof')
    os.makedirs(proof, exist_ok=True)
    if eased:
        # THE GAME AGAINST THE PAGE'S TRIAL AND AGAINST THE FALL AS IT WAS, pixel by pixel, on both grounds: whole cells
        differs = lambda a, b, t: int((np.abs(arr(a, s2, t) - arr(b, s2, t)).max(axis=2) > 0).sum())
        eases = list(range(t0, t0 + ease))
        same = {'easeTicks': eases, 'againstTheTrialOverInTheEase': 0, 'againstAsItWasInTheEase': 0, 'againstAsItWasElsewhere': 0}
        for s2 in (False, True):
            same['againstTheTrialOverInTheEase'] += sum(differs('built', 'over', t) for t in eases)
            same['againstAsItWasInTheEase'] += sum(differs('built', 'plain', t) for t in eases)
            same['againstAsItWasElsewhere'] += sum(differs('built', 'plain', t) for t in range(ticks) if t not in eases)
        lines = [
            lines[0].replace('as built in every row', 'in both rows'),
            f"ROW A IS THE FALL AS IT WAS. ROW B IS THE GAME'S PAINTER NOW (src/world/bodies/big/big.ts, BigClips.openEase and bigPoseAt; painter.ts): way C of the sheet the lead ruled from on Dec 9, 2026, 10:00 PM MT, at the switch out of the opening's key ALONE, named by the body. A WORKING LOOK: {body} is drawn by no door of the game (src/world/bodies/big/working.ts), no player sees him, no picture was made or changed.",
            f"THE EASE lasts {ease} ticks from tick {t0}: a third of the {stand:g} ticks a key of the fall stands. The opening's key and its edge stay whole beneath as the hitstop held them, under one shadow; {keys[t0]} and its edge are laid over them at 1 of {ease + 1}, then 2 of {ease + 1}, to {ease} of {ease + 1}; on the next tick the opening's key is gone.",
            lines[3],
            *said,
            f"MEASURED pixel by pixel on both grounds, whole cells: through the {ease} ticks of the ease the game's cells part from the page's trial C (`over`) in {same['againstTheTrialOverInTheEase']} px and from the fall as it was in {same['againstAsItWasInTheEase']} px; in every other tick of the fall ({ticks - ease} ticks, the later switch among them) the game's cells part from the fall as it was in {same['againstAsItWasElsewhere']} px.",
            *lines[4 + len(said):],
        ]
        done = S.legend(out, f"Dusk Knight - WORK IN PROGRESS - {body}: the ease out of the key of his opening as the game's painter now draws it, tick by tick, beside his fall as it was", lines)
        title = f"Dusk Knight - Work In Progress - {body} the ease out of the key of his opening as the game now draws it, tick by tick, beside his fall as it was, keys of the branch on main {main_sha[:8]} - {done.width}x{done.height}.jpg"
        for old in os.listdir(proof):
            if old.startswith(f'Dusk Knight - Work In Progress - {body} the ease out of the key of his opening') and old != title:
                os.remove(os.path.join(proof, old))
        size = S.write(done, os.path.join(proof, title))
        record = {'sheet': title, 'bytes': size, 'sha256': sha(os.path.join(proof, title)), 'main': main_sha, 'body': body, 'part': part, 'tree': S.tree(),
                  'ticks': ticks, 'hitstop': hitstop, 'keyStands': stand, 'ease': ease, 'keys': keys, 'switches': switches,
                  'ground': '%02x%02x%02x' % ground, 'secondGround': '%02x%02x%02x' % second, 'pxPerL': f0['pxPerL'],
                  'warmIsRedOverBlueBy': WARM, 'solidUnder': SOLID, 'pixelsMeasured': int(both.sum()), 'pixelsOfStep': int(either.sum()),
                  'measured': measured, 'pixelsThatPart': same, 'labelsOfTheEase': [labels['built'][t] for t in eases],
                  'strips': {f"{w}{'-through' if s else ''}": {'file': os.path.basename(f['file']), 'sha256': f['sha256']} for (w, s), f in by.items()}}
        json.dump(record, open(os.path.join(proof, 'EASE-SHEET.json'), 'w'), indent=1)
        print(f'{title}\n{size} bytes, {done.width}x{done.height}')
        for l in said:
            print(l)
        print(lines[4 + len(said)])
        return
    done = S.legend(out, f'Dusk Knight - WORK IN PROGRESS - {body}: his fall out of an opening tick by tick, as built and three ways of easing the switch of a key', lines)
    title = f'Dusk Knight - Work In Progress - {body} his fall out of an opening tick by tick, as built and eased three ways by the dev page alone, keys of the branch on main {main_sha[:8]} - {done.width}x{done.height}.jpg'
    for old in os.listdir(proof):
        if old.startswith(f'Dusk Knight - Work In Progress - {body} his fall out of an opening') and old != title:
            os.remove(os.path.join(proof, old))
    size = S.write(done, os.path.join(proof, title))
    record = {'sheet': title, 'bytes': size, 'sha256': sha(os.path.join(proof, title)), 'main': main_sha, 'body': body, 'part': part, 'tree': S.tree(),
              'ticks': ticks, 'hitstop': hitstop, 'keyStands': stand, 'ease': ease, 'easeShare': f0['share'], 'keys': keys, 'switches': switches,
              'ground': '%02x%02x%02x' % ground, 'secondGround': '%02x%02x%02x' % second, 'pxPerL': f0['pxPerL'],
              'tints': {keys[t]: tint_of(part, keys[t - 1], keys[t]) for t in switches}, 'warmIsRedOverBlueBy': WARM, 'solidUnder': SOLID, 'pixelsMeasured': int(both.sum()), 'pixelsOfStep': int(either.sum()),
              'measured': measured, 'strips': {f"{w}{'-through' if s else ''}": {'file': os.path.basename(f['file']), 'sha256': f['sha256']} for (w, s), f in by.items()}}
    json.dump(record, open(os.path.join(proof, 'FALL-SHEET.json'), 'w'), indent=1)
    print(f'{title}\n{size} bytes, {done.width}x{done.height}')
    for l in said:
        print(l)


main()
