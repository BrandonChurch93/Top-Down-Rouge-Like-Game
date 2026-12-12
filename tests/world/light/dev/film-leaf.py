#!/usr/bin/env python3
"""THE LIGHT IN MOTION, STEP BY STEP (rule 28 of the light, tests/world/light/light.test.ts; the lead's fb45 of
Dec 10, 2026: "no look that moves is listed for a round on stills alone; a film of it, or a strip of it step by
step in motion, goes with the head").
  python3 tests/world/light/dev/film-leaf.py <film: light-film.mjs --ways today,plain,eased> [--see <file>] [--films] [--of <words>]
One run of steps of one stored ride, one picture a step, three ways: the game as it is, the light as it was before
rule 28 (the look with its times taken out), the light with rule 28. Every figure on the leaf is counted here from
the pictures; the record is ../proof/film-leaf.json. --of <words>: a second run of steps beside the first (the words go
into the names of its leaves, films and record, as `film-leaf, <words>.json`). --films: the two films beside the leaf (ffmpeg), the three
ways side by side, each the game's own px about the view's middle, at the rules' own speed and at a quarter of it."""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import Page, OUT, NAMES, PAD, W, INK, PAPER, font  # noqa: E402

NAME0 = 'Dusk Knight - Working - the light in motion step by step, before and after rule 28'
FILM0 = 'Dusk Knight - Working - the light in motion, the game as it is, before rule 28 and after'
WAYS = (('today', 'THE GAME AS IT IS (no light)'), ('plain', 'THE LIGHT AS IT WAS, before rule 28'), ('eased', 'THE LIGHT WITH RULE 28'))
# The leaf's own measures, of no rule of the game: the box about the view's middle the light is read in, the
# blocks a flash is counted by, the frames of a strip and its crop.
BOX, BLOCK, STRIP, CROP = 720, 60, 8, 600
# so many strips on the leaf's first page; the others, the chart and what was seen on its second
PAGE_ONE = 2
# a film's panel: so many px of the game about the view's middle, px for px
PANEL = 640
# the film's own measure of how hard it is pressed (x264's), so that a film of three seconds stays a few MB
CRF = {1: '27', 4: '31'}
# the rows of the light alone: how many times its difference is shown, and the JPEG's own noise left out of it
TIMES, NOISE = 4, 3
# The web's accessibility guide (WCAG 2, "general flash"): a flash is a pair of opposing changes of relative
# luminance of a tenth or more; its area of concern at 1024 by 768 is 21,824 px.
TENTH, AREA = 0.10, 21824


def lum(a):
    v = a.astype(np.float32) / 255
    lin = np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    return 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]


def turns(v):
    """The steps at which a run of values has moved a tenth or more against its last such move (a flash is two)."""
    out, way, lo, hi, ext = [], 0, v[0], v[0], v[0]
    for i, q in enumerate(v):
        if way == 0:
            lo, hi = min(lo, q), max(hi, q)
            if q - lo >= TENTH: way, ext = 1, q; out.append(i)
            elif hi - q >= TENTH: way, ext = -1, q; out.append(i)
        elif way == 1:
            if q > ext: ext = q
            elif ext - q >= TENTH: way, ext = -1, q; out.append(i)
        else:
            if q < ext: ext = q
            elif q - ext >= TENTH: way, ext = 1, q; out.append(i)
    return out


def main():
    args = sys.argv[1:]
    seen = args[args.index('--see') + 1] if '--see' in args else None
    d = args[0]
    of = ', ' + args[args.index('--of') + 1] if '--of' in args else ''
    NAME, FILM = NAME0 + of, FILM0 + of
    facts = json.load(open(os.path.join(d, 'FACTS.json')))
    Wp, Hp = facts['width'], facts['height']
    steps = [f['step'] for f in facts['ways']['eased']['frames']]
    n = len(steps)
    for k, _ in WAYS: assert [f['step'] for f in facts['ways'][k]['frames']] == steps, k
    load = lambda way, i: Image.open(os.path.join(d, facts['ways'][way]['frames'][i]['file'])).convert('RGB')
    bx, by = (Wp - BOX) // 2, (Hp - BOX) // 2
    rows, cols = Hp // BLOCK, Wp // BLOCK
    box = {k: np.zeros(n) for k, _ in WAYS}
    blocks = {k: np.zeros((n, rows, cols), np.float32) for k, _ in WAYS}
    for i in range(n):
        for k, _ in WAYS:
            l = lum(np.asarray(load(k, i)))
            box[k][i] = float(l[by:by + BOX, bx:bx + BOX].mean())
            blocks[k][i] = l[:rows * BLOCK, :cols * BLOCK].reshape(rows, BLOCK, cols, BLOCK).mean((1, 3))
    # the steps of the rules in a second: the plan's own (src/data/settings.json, `sim_step_hz`), never typed here
    hz = int(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..', 'src', 'data', 'settings.json')))['sim_step_hz']['value'])
    measures = {}
    for k, _ in WAYS:
        step = np.abs(np.diff(blocks[k], axis=0))
        area = (step >= TENTH).sum((1, 2)) * BLOCK * BLOCK
        measures[k] = {'framesWithABlockMovingATenthInOneStep': int((area > 0).sum()), 'largestSuchAreaPx': int(area.max()), 'framesWithSuchAreaOverTheGuides': int((area >= AREA).sum()),
                       'largestOneStepMoveOfTheBoxMean': round(float(np.abs(np.diff(box[k])).max()), 4)}
        flashes = np.zeros((rows, cols), int)
        for r in range(rows):
            for c in range(cols):
                marks = turns(blocks[k][:, r, c])
                for s0 in range(0, max(1, n - hz + 1)):
                    flashes[r, c] = max(flashes[r, c], sum(1 for q in marks if s0 <= q < s0 + hz) // 2)
        measures[k]['flashesInAnyOneSecond'] = {'mostOfABlock': int(flashes.max()), 'pxOfBlocksWithThreeOrMore': int((flashes >= 3).sum()) * BLOCK * BLOCK, 'pxOfBlocksWithMoreThanThree': int((flashes > 3).sum()) * BLOCK * BLOCK}
    adds = {k: box[k] - box['today'] for k in ('plain', 'eased')}
    for k in adds:
        dstep = np.abs(np.diff(adds[k]))
        measures[k]['whatTheLightAddsToTheBoxMean'] = {'least': round(float(adds[k].min()), 4), 'most': round(float(adds[k].max()), 4), 'mean': round(float(adds[k].mean()), 4),
                                                         'largestOneStepMove': round(float(dstep.max()), 4), 'stepsMovingOverAThirdOfItsMost': int((dstep > adds['plain'].max() / 3).sum())}
    # the strips: the largest one-step rise of what the light as it was adds; and the first tick of a swing of the sword
    frames = facts['ways']['plain']['frames']
    rise = int(np.argmax(np.diff(adds['plain']))) + 1
    live = lambda i, w: any(s.startswith(w + ' ') for s in frames[i]['shapes'])
    swings = [i for i in range(1, n) if live(i, 'greatsword') and not live(i - 1, 'greatsword')]
    swing = min(swings, key=lambda i: abs(i - n // 2)) if swings else None
    # does rule 28 dull a hit: on the first live step of each swing, how far the box's mean moves in that one step
    # in each way, and after how many steps the light with rule 28 adds nine tenths of what the light as it was adds
    hits = []
    for i in swings:
        late = next((j for j in range(0, 12) if i + j < n and adds['eased'][i + j] >= 0.9 * adds['plain'][i + j]), None)
        hits.append({'step': steps[i], 'theBoxMeanMovesOnThatStep': {k: round(float(box[k][i] - box[k][i - 1]), 4) for k, _ in WAYS},
                     'theLightAddsOnThatStep': {k: round(float(adds[k][i]), 4) for k in adds}, 'stepsUntilRule28AddsNineTenthsOfTheLightAsItWas': late})
    starts = [('THE LARGEST ONE-STEP RISE of the light as it was', max(0, min(rise - 2, n - STRIP)))]
    threads = [i for i in range(1, n - 1) if live(i, 'blight_curse') and not live(i - 1, 'blight_curse') and not live(i + 1, 'blight_curse') and not live(i, 'greatsword')]
    if threads: starts.append(('A THREAD OF THE CURSE, live for one step of the rules, and the next one', max(0, min(threads[0] - 2, n - STRIP))))
    if swing is not None: starts.append(('A SWING OF THE SWORD, from the step before it is live (does rule 28 dull it?)', max(0, min(swing - 1, n - STRIP))))
    record = {'made': 'python3 tests/world/light/dev/film-leaf.py ' + ' '.join(args), 'film': facts['made'], 'ride': facts['ride'], 'steps': [steps[0], steps[-1]], 'window': [Wp, Hp],
              'drawing': facts['drawing'], 'box': [bx, by, BOX, BOX], 'blockPx': BLOCK, 'measures': measures,
              'whatTheLightAddsToTheBoxMeanStepByStep': {k: [round(float(q), 4) for q in adds[k]] for k in adds}, 'lightsStepByStep': [f['lights'] for f in frames],
              # which live shapes of the player's weapons lay the lights, at each step where the set changes (as the film's facts name them)
              'liveShapesWhereTheyChange': [{'step': steps[i], 'shapes': frames[i]['shapes']} for i in range(n) if i == 0 or sorted(frames[i]['shapes']) != sorted(frames[i - 1]['shapes'])],
              'swingsOfTheSword': hits, 'strips': [{'what': t, 'steps': [steps[s], steps[s + STRIP - 1]]} for t, s in starts],
              'label': 'MEASURED on these pictures: one run of steps, one window, software drawing, JPEG pictures. Relative luminance by the web guide\'s formula.', 'pages': []}
    page = Page(f'Dusk Knight, working: the light in motion, step by step, before and after rule 28{of} (the light and the grade, P6)')
    m = measures
    page.text(f"A still cannot show a light that flashes. One picture a step of the rules, {n} steps ({n / hz:.1f} s) of the stored ride {facts['ride']} played as stored, steps {steps[0]} to {steps[-1]}; "
              f"{NAMES[facts['window']]} {Wp}x{Hp}, drawn by {facts['drawing']}; one light lays them one after the other, as a game in play does. THREE WAYS of the same steps: the game as it is; "
              "the light as it was before rule 28 (the land's look with its times taken out, nothing else); the light with rule 28 (src/core/look/index.ts, LA1 `ease`, a PICK). "
              f"Counted from the pictures, in blocks of {BLOCK} px: steps on which a block moves a tenth of relative luminance or more from the picture before: the game as it is {m['today']['framesWithABlockMovingATenthInOneStep']} "
              f"(largest part {m['today']['largestSuchAreaPx']:,} px), the light as it was {m['plain']['framesWithABlockMovingATenthInOneStep']} ({m['plain']['largestSuchAreaPx']:,} px), "
              f"with rule 28 {m['eased']['framesWithABlockMovingATenthInOneStep']} ({m['eased']['largestSuchAreaPx']:,} px). What the light adds to the mean of the {BOX} px box about the view's middle moves in one step by at most "
              f"{m['plain']['whatTheLightAddsToTheBoxMean']['largestOneStepMove']} as it was and {m['eased']['whatTheLightAddsToTheBoxMean']['largestOneStepMove']} with rule 28 (its most: {m['plain']['whatTheLightAddsToTheBoxMean']['most']} and {m['eased']['whatTheLightAddsToTheBoxMean']['most']}). "
              f"Blocks that flash three times or more in any one second (a flash: two moves of a tenth, one against the other): the game as it is {m['today']['flashesInAnyOneSecond']['pxOfBlocksWithThreeOrMore']:,} px, "
              f"the light as it was {m['plain']['flashesInAnyOneSecond']['pxOfBlocksWithThreeOrMore']:,} px, with rule 28 {m['eased']['flashesInAnyOneSecond']['pxOfBlocksWithThreeOrMore']:,} px. "
              + (f"THE HIT: on the first live step of each of the {len(hits)} swings of the sword here the box's mean moves by {min(h['theBoxMeanMovesOnThatStep']['today'] for h in hits):.3f} to {max(h['theBoxMeanMovesOnThatStep']['today'] for h in hits):.3f} in the game as it is "
                 f"(the scene's own picture of the swing, which the light does not touch), by {min(h['theBoxMeanMovesOnThatStep']['plain'] for h in hits):.3f} to {max(h['theBoxMeanMovesOnThatStep']['plain'] for h in hits):.3f} with the light as it was and by "
                 f"{min(h['theBoxMeanMovesOnThatStep']['eased'] for h in hits):.3f} to {max(h['theBoxMeanMovesOnThatStep']['eased'] for h in hits):.3f} with rule 28." if hits else ''), 17)
    page.y += 8
    cell = (W - 2 * PAD - (STRIP - 1) * 12) // STRIP
    cx, cy = (Wp - CROP) // 2, (Hp - CROP) // 2
    f16, f14 = font(16, True), font(14)
    for old in os.listdir(OUT):
        if old.startswith(NAME + ', leaf ') or old.startswith(NAME + ' - ') or (('--films' in args) and old.startswith(FILM + ', at ')): os.remove(os.path.join(OUT, old))
    for at, (title, s) in enumerate(starts):
        if at == PAGE_ONE:
            # the leaf's second page: the strips left, the chart and what was seen
            page.save(NAME + ', leaf 1 of 2', record)
            page = Page(f'Dusk Knight, working: the light in motion, step by step, before and after rule 28{of}, leaf 2 of 2 (the light and the grade, P6)')
        page.text(f'{title}: steps {steps[s]} to {steps[s + STRIP - 1]}, left to right; each crop {CROP} px of the game about the view\'s middle, shown at {cell} px.', 18, True)
        for k, said in WAYS:
            page.dr.text((PAD, page.y), said, font=f16, fill=INK)
            page.y += 24
            for j in range(STRIP):
                i = s + j
                x = PAD + j * (cell + 12)
                page.im.paste(load(k, i).crop((cx, cy, cx + CROP, cy + CROP)).resize((cell, cell), Image.LANCZOS), (x, page.y))
                fr = facts['ways'][k]['frames'][i]
                under = f"step {fr['step']}" + ('' if k == 'today' else f": {fr['lights']} lights, adds {adds[k][i]:.3f}")
                page.dr.text((x, page.y + cell + 4), under, font=f14, fill=INK)
            page.y += cell + 28
        for k, said in (('plain', 'WHAT THE LIGHT AS IT WAS ADDS, alone'), ('eased', 'WHAT THE LIGHT WITH RULE 28 ADDS, alone')):
            page.dr.text((PAD, page.y), f'{said} (its picture less the game as it is, times {TIMES}, on black)', font=f16, fill=INK)
            page.y += 24
            for j in range(STRIP):
                i = s + j
                a, b = (np.asarray(load(q, i).crop((cx, cy, cx + CROP, cy + CROP))).astype(int) for q in (k, 'today'))
                over = np.clip((a - b - NOISE) * TIMES, 0, 255).astype(np.uint8)
                page.im.paste(Image.fromarray(over).resize((cell, cell), Image.LANCZOS), (PAD + j * (cell + 12), page.y))
            page.y += cell + 10
        page.y += 10
    # the chart: what the light adds to the box's mean, step by step
    tall = 240
    page.text(f'WHAT THE LIGHT ADDS to the mean relative luminance of the box, step by step over the {n} steps (dark line: as it was; pale thick line: with rule 28; the scale is the same):', 18, True)
    x0, y0, wide = PAD, page.y + 6, W - 2 * PAD
    page.dr.rectangle((x0, y0, x0 + wide, y0 + tall), outline=(150, 150, 150), fill=(255, 255, 255))
    top = max(float(adds['plain'].max()), float(adds['eased'].max()), 1e-6) * 1.08
    pts = lambda v: [(x0 + i * wide / (n - 1), y0 + tall - max(float(q), 0) / top * tall) for i, q in enumerate(v)]
    page.dr.line(pts(adds['eased']), fill=(232, 150, 40), width=6)
    page.dr.line(pts(adds['plain']), fill=(30, 30, 40), width=2)
    for t, s in starts:
        xa = x0 + s * wide / (n - 1); xb = x0 + (s + STRIP - 1) * wide / (n - 1)
        page.dr.rectangle((xa, y0, xb, y0 + tall), outline=(200, 40, 40))
    page.y = y0 + tall + 6
    page.text(f'0 at the bottom, {top:.3f} at the top; the red boxes are the strips above. A step is 1/{hz} s.', 15)
    page.y += 8
    page.text('WHAT I SEE, not a ruling: ' + (open(seen).read().strip() if seen else 'NOT LOOKED AT YET.'), 16)
    page.save(NAME + (', leaf 2 of 2' if len(starts) > PAGE_ONE else ''), record)
    if '--films' in args:
        # the three ways side by side, a third of the window each, with the way's name over it
        pw = ph = PANEL
        px, py = (Wp - pw) // 2, (Hp - ph) // 2
        head = 36
        tmp = os.path.join(d, 'side')
        os.makedirs(tmp, exist_ok=True)
        for i in range(n):
            im = Image.new('RGB', (pw * 3, ph + head), PAPER)
            dr = ImageDraw.Draw(im)
            for j, (k, said) in enumerate(WAYS):
                im.paste(load(k, i).crop((px, py, px + pw, py + ph)), (j * pw, head))
                dr.text((j * pw + 8, 8), said, font=font(18, True), fill=INK)
            dr.text((pw * 3 - 150, 8), f'step {steps[i]}', font=font(18), fill=INK)
            im.save(os.path.join(tmp, f's-{i:05d}.jpg'), 'JPEG', quality=95, subsampling=0)
        record['films'] = []
        for said, slow in (('at the rules own speed', 1), ('at a quarter of the speed', 4)):
            rate = hz // slow
            out = os.path.join(OUT, f'{FILM}, {said} - {pw * 3}x{ph + head}.mp4')
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(rate), '-i', os.path.join(tmp, 's-%05d.jpg'), '-c:v', 'libx264', '-preset', 'slow', '-crf', CRF[slow], '-pix_fmt', 'yuv420p', '-r', str(rate), out], check=True)
            record['films'].append({'file': os.path.basename(out), 'bytes': os.path.getsize(out), 'picturesASecond': rate, 'pictures': n})
            print(os.path.basename(out), os.path.getsize(out))
        for f in os.listdir(tmp): os.remove(os.path.join(tmp, f))
        os.rmdir(tmp)
    json.dump(record, open(os.path.join(OUT, f'film-leaf{of}.json'), 'w'), indent=1)
    open(os.path.join(OUT, f'film-leaf{of}.json'), 'a').write('\n')


if __name__ == '__main__':
    main()
