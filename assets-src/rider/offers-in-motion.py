"""THE SHEETS `the two offers of the flash at a hit and the wing's one offer AS AN EYE THAT SUMS THE GAME'S STEPS
WOULD SEE THEM, A MODEL` (the lead's kp40 of Dec 11, 2026, 12:47 AM MT: `judge your two offers IN MOTION at the games
speed on the proof page (computer and upright phone) and mail what a fresh eye faults there: that is the UNKNOWN of
your point 7`).

I CANNOT WATCH A THING MOVE HERE: I read pictures. So this is A MODEL and every sheet says so. A cell is the MEAN OF
THE LIGHT of the game's own stills over a run of steps (each still taken from its sRGB bytes to light, the mean
taken, brought back): what an eye that sums light over that long would have in it. The lengths are the picks'
`eyeMs`, my pick and no measure of any eye. NO RIDE IS MADE FOR IT: the stills are the cuts of
`flash-offers.mjs` and of `halt-gallop-halt.mjs --wingover` as they lie in scratch.

  python3 assets-src/rider/offers-in-motion.py        (the sheets under proof/ and proof/offers-in-motion.json)

THE FLASH, under Flashing on and reduced, today's and each offer: the step before the hit, then for each length the
sum of that many steps laid so that every step of the plan's flash is in it. Beside each row A MEASURE, THE FLASH'S
LIGHT: over the steps of the flash, the mean of the cut's luminance (in light) less that of the steps cut after the
flash, where the hurt's outline stands and no flash lies; as a share of today's flash with Flashing on, whole and
step by step. `noise`: what that measure moves by between the steps cut after the flash (his own riding and the
floor), times the flash's steps; a share under it tells nothing.
THE WING, today's and the offer: for each length the sums laid end to end over the ticks the offer lays anything,
with the picks' sums before and after.

IT STOPS WITH `NOT PROVEN` AND WRITES NOTHING unless, in every window: both rides were cut under the painter as it
stands; before the hit every row is one picture; each offer's sum of the flash is another picture than today's;
a sum of the wing that holds no tick of the offer's run is today's, pixel for pixel, and one that holds any is not.
Each sheet is a JPEG of the picks' quality under the picks' most bytes; the status line stands on each.
"""
import hashlib
import json
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PICK = json.load(open(os.path.join(ROOT, 'assets-src/rider/offers-in-motion.json')))
OFFERS = json.load(open(os.path.join(ROOT, 'assets-src/rider/flash-offers.json')))
RIDE = json.load(open(os.path.join(ROOT, 'assets-src/mount-destrier/halt-gallop-halt.json')))
PROOF = 'assets-src/rider/proof'
FLASH = 'out/work/rider/flash-offers'
WING = 'out/work/rider/halt-gallop-halt/over-%s'
RECORD = f'{PROOF}/offers-in-motion.json'
STEM = "Dusk Knight - the two offers of the flash at a hit and the wing's one offer as an eye that sums the game's steps would see them, a model, "
STATUS = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, '
          'listed on a store or given a copyright line before Brandon\'s word in writing.')
MODEL = ('A MODEL, NOT A LOOK AT THE GAME IN MOTION: a cell is the mean of the light of the game\'s own stills over a run of steps; '
         'the lengths are the painter\'s pick and no measure of any eye.')
PAPER = tuple(bytes.fromhex(PICK['paper']))
INK = tuple(bytes.fromhex(PICK['ink']))
NAMES = {'wide': 'computer', 'ipad': 'iPad', 'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone'}
TODAY = 'today'
LAYS = [TODAY] + list(OFFERS['offers'].keys())
LAY_NAMES = {TODAY: 'TODAY', **{k: v['name'] for k, v in OFFERS['offers'].items()}}
# sRGB to light and back (IEC 61966-2-1): the screen's own curve, no number of the game
TO_LIGHT = np.array([(v / 255 / 12.92) if v / 255 <= 0.04045 else ((v / 255 + 0.055) / 1.055) ** 2.4 for v in range(256)])
LUMA = np.array([0.2126, 0.7152, 0.0722])


def at(path):
    return os.path.join(ROOT, path)


def font(size, bold=False):
    path = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')
    return ImageFont.truetype(path, size) if os.path.exists(path) else ImageFont.load_default()


def light(path, crop=None):
    picture = Image.open(at(path)).convert('RGB')
    if crop is not None:
        picture = picture.crop(crop)
    return TO_LIGHT[np.asarray(picture)]


def bytes_of(lit):
    srgb = np.where(lit <= 0.0031308, lit * 12.92, 1.055 * np.power(np.maximum(lit, 0), 1 / 2.4) - 0.055)
    return np.clip(np.rint(srgb * 255), 0, 255).astype(np.uint8)


def luminance(lit):
    return float((lit @ LUMA).mean())


def differ(a, b):
    return int((a != b).any(axis=2).sum())


def not_proven(why):
    raise SystemExit(f'NOT PROVEN, nothing written: {why}')


def flash_part(key, painter):
    ride = json.load(open(at(f'{FLASH}/ride-{key}.json')))
    if ride['painterSha256'] != painter:
        not_proven(f'{key}: the cuts of the flash are of another painter than the tree\'s')
    flash, before = ride['flashTicks'], ride['before']
    hz = ride['rows'][0]['hz']
    rows, first, todays, on = [], None, {}, None
    for row in ride['rows']:
        name = f'{key} {row["flashing"]} {row["lay"]}'
        stills = {c['afterHit']: light(f'{FLASH}/{c["file"]}') for c in row['cells']}
        if first is None:
            first = stills
        if differ(bytes_of(stills[-1]), bytes_of(first[-1])) != 0:
            not_proven(f'{name}: the step before the hit is not the picture of the first row')
        sums = []
        for i, ms in enumerate(PICK['eyeMs']):
            steps = round(ms * hz / 1000)
            start = -((steps - flash) // 2) if steps > flash else 0
            run = list(range(start, start + steps))
            if steps < flash or any(s not in stills for s in run):
                not_proven(f'{name}: a sum of {ms} ms ({steps} steps from {start:+d}) does not hold the flash\'s {flash} steps inside the steps cut')
            picture = bytes_of(np.mean([stills[s] for s in run], axis=0))
            if row['lay'] == TODAY:
                todays[(row['flashing'], i)] = picture
            px = differ(picture, todays[(row['flashing'], i)])
            if row['lay'] != TODAY and px == 0:
                not_proven(f'{name}: the sum of {ms} ms is today\'s picture')
            sums.append({'ms': ms, 'steps': steps, 'from': run[0], 'to': run[-1], 'pxFromToday': px, 'picture': picture})
        # THE FLASH'S LIGHT: each step of the flash over the steps cut after it, where no flash lies
        after = [luminance(stills[s]) for s in sorted(stills) if s >= flash]
        if not after:
            not_proven(f'{name}: no step is cut after the flash')
        steps = [luminance(stills[s]) - sum(after) / len(after) for s in range(flash)]
        if row['flashing'] == 'on' and row['lay'] == TODAY:
            on = sum(steps)
            if on <= 0:
                not_proven(f'{name}: today\'s flash holds no light over the steps after it')
        rows.append({'flashing': row['flashing'], 'lay': row['lay'], 'unhit': bytes_of(stills[-1]), 'sums': sums,
                     'lightOfTodayOn': sum(steps) / on, 'stepsOfTodayOn': [v / (on / flash) for v in steps],
                     'noise': flash * (max(after) - min(after)) / on})
    return ride, rows


def wing_part(key, painter):
    ride = json.load(open(at(WING % key + '/ride.json')))
    if ride.get('painterSha256') != painter:
        not_proven(f'{key}: the cuts of the wing are of another painter than the tree\'s')
    ticks = ride['ticks']
    other = [t['k'] for t in ticks if t['offerSha256'] != t['sha256']]
    if not other or other != list(range(other[0], other[-1] + 1)):
        not_proven(f'{key}: the ticks on which the wing\'s offer differs are no one run')
    box, cell, ppl = ride['boxL'], RIDE['cellBoxL'], ticks[0]['pxPerL']
    crop = (round((cell[0] - box[0]) * ppl), round((cell[1] - box[1]) * ppl), round((cell[2] - box[0]) * ppl), round((cell[3] - box[1]) * ppl))
    rows = []
    for ms in PICK['eyeMs']:
        n = round(ms * ride['hz'] / 1000)
        start, cells = other[0] - PICK['wing']['before'] * n, []
        while start <= other[-1] + PICK['wing']['after'] * n:
            run = list(range(start, start + n))
            if run[0] < 0 or run[-1] >= len(ticks):
                not_proven(f'{key}: a sum of {ms} ms from tick {start} leaves the ride')
            now = bytes_of(np.mean([light(WING % key + f'/{k:04d}.png', crop) for k in run], axis=0))
            offer = bytes_of(np.mean([light(WING % key + f'/offer/{k:04d}.png', crop) for k in run], axis=0))
            inside, px = sum(1 for k in run if k in other), differ(now, offer)
            if (inside == 0) != (px == 0):
                not_proven(f'{key}: the sum of ticks {run[0]} to {run[-1]} holds {inside} ticks of the offer and {px} px differ from today\'s')
            cells.append({'from': run[0], 'to': run[-1], 'inRun': inside, 'pxFromToday': px, 'now': now, 'offer': offer})
            start += n
        rows.append({'ms': ms, 'ticks': n, 'cells': cells})
    return ride, [other[0], other[-1]], rows


def window(key):
    painter = hashlib.sha256(open(at('src/world/rider/index.ts'), 'rb').read()).hexdigest()
    f_ride, f_rows = flash_part(key, painter)
    w_ride, run, w_rows = wing_part(key, painter)
    pad, gap, line, small = PICK['pad'], PICK['gap'], PICK['line'], PICK['small']
    f_title, f_text, f_bold, f_small = font(PICK['title'], True), font(PICK['type']), font(PICK['type'], True), font(small)
    fh, fw = f_rows[0]['unhit'].shape[:2]
    wh, ww = w_rows[0]['cells'][0]['now'].shape[:2]
    hz = f_ride['rows'][0]['hz']
    noise = max(r['noise'] for r in f_rows)
    title = f'Dusk Knight: THE OFFERS AS AN EYE THAT SUMS THE GAME\'S STEPS WOULD SEE THEM, A MODEL, {NAMES[key]} at true size'
    head = [
        MODEL,
        'WHY A MODEL: the painter cannot watch a thing move; it reads pictures. Every still summed here is the game\'s own, cut at the game\'s pixels; nothing is drawn between two steps.',
        f'THE FLASH AT A HIT ({f_ride["flashTicks"]} steps of {hz} a second): the step before the hit, then the sum of {" and of ".join(str(s["steps"]) for s in f_rows[0]["sums"])} steps, laid so that every step of the flash is in each.',
        'THE FLASH\'S LIGHT, a measure beside each row: over the steps of the flash, the mean light of the cut less that of the steps after the flash (the hurt\'s outline stands there, no flash),',
        f'as a share of TODAY\'s flash with Flashing on; whole, and step by step. What his riding and the floor move that measure by where no flash lies: {noise * 100:.1f} percent. A share near it tells nothing.',
        f'THE WING: the sums laid end to end over the {run[1] - run[0] + 1} ticks the offer lays anything (ticks {run[0]} to {run[1]} of the ride), one sum before and one after; today\'s line over the offer\'s.',
        'AN OFFER IS NOTHING CUT IN: the game lays today\'s. The stills are those of the offers\' own sheets (flash-offers.mjs; halt-gallop-halt.mjs --wingover): no ride was made for this sheet.',
        f'{f_ride["name"]}, {f_ride["width"]}x{f_ride["height"]}; the pack: the game\'s own ({f_ride["base"]}). {f_ride["browser"]}, drawn by {f_ride["drawing"]}.',
    ]
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    under = 3 * (small + 4)
    per_flash = 1 + len(PICK['eyeMs'])
    labels = {(r['flashing'], r['lay']): f'the flash\'s light {r["lightOfTodayOn"] * 100:.0f} percent of today\'s on (step by step {", ".join(f"{v * 100:.0f}" for v in r["stepsOfTodayOn"])})' for r in f_rows}
    block = int(max(per_flash * fw + (per_flash - 1) * gap, max(probe.textlength(t, font=f_text) for t in labels.values()), max(probe.textlength(LAY_NAMES[k], font=f_bold) for k in LAYS)))
    flash_w = len(OFFERS['flashing']) * block + (len(OFFERS['flashing']) - 1) * 4 * gap
    wing_w = max(len(r['cells']) for r in w_rows) * (ww + gap) - gap
    W = int(2 * pad + max(flash_w, wing_w, max(probe.textlength(t, font=f_text) for t in head + [STATUS]), probe.textlength(title, font=f_title)))
    H = (pad + PICK['title'] + pad + len(head) * line + pad + line + len(LAYS) * (2 * line + fh + under + pad) + pad
         + sum(2 * (line + wh + under + pad) for _ in w_rows) + line + pad)
    sheet = Image.new('RGB', (W, H), PAPER)
    draw = ImageDraw.Draw(sheet)
    y = pad
    draw.text((pad, y), title, font=f_title, fill=INK)
    y += PICK['title'] + pad
    for t in head:
        draw.text((pad, y), t, font=f_text, fill=INK)
        y += line
    y += pad
    for b, flashing in enumerate(OFFERS['flashing']):
        draw.text((pad + b * (block + 4 * gap), y), f'THE FLASH, Flashing {flashing}', font=f_bold, fill=INK)
    y += line
    for lay in LAYS:
        for b, flashing in enumerate(OFFERS['flashing']):
            row = next(r for r in f_rows if r['flashing'] == flashing and r['lay'] == lay)
            x0 = pad + b * (block + 4 * gap)
            draw.text((x0, y), LAY_NAMES[lay], font=f_bold, fill=INK)
            draw.text((x0, y + line), labels[(flashing, lay)], font=f_text, fill=INK)
            cells = [(row['unhit'], ['the step before the hit', 'no flash', ''])] + [
                (s['picture'], [f'{s["ms"]} ms: steps {s["from"]:+d} to {s["to"]:+d}', 'of the hit, summed', 'today\'s' if lay == TODAY else f'{s["pxFromToday"]} px not today\'s'])
                for s in row['sums']]
            for i, (picture, told) in enumerate(cells):
                x = x0 + i * (fw + gap)
                sheet.paste(Image.fromarray(picture), (x, y + 2 * line))
                for j, t in enumerate(told):
                    draw.text((x, y + 2 * line + fh + 2 + j * (small + 4)), t, font=f_small, fill=INK)
        y += 2 * line + fh + under + pad
    y += pad
    for row in w_rows:
        for what, name in (('now', 'THE WING, TODAY'), ('offer', 'THE WING, THE OFFER: the near wing once more over the cape while it swings up')):
            draw.text((pad, y), f'{name}: sums of {row["ticks"]} ticks ({row["ms"]} ms)', font=f_bold, fill=INK)
            y += line
            for i, c in enumerate(row['cells']):
                x = pad + i * (ww + gap)
                sheet.paste(Image.fromarray(c[what]), (x, y))
                told = [f'ticks {c["from"]} to {c["to"]}, summed', f'{c["inRun"]} of them in the swing', 'today\'s' if what == 'now' else f'{c["pxFromToday"]} px not today\'s']
                for j, t in enumerate(told):
                    draw.text((x, y + wh + 2 + j * (small + 4)), t, font=f_small, fill=INK)
            y += wh + under + pad
    draw.text((pad, y), STATUS, font=f_text, fill=INK)
    entry = {'window': key, 'name': f_ride['name'], 'width': f_ride['width'], 'height': f_ride['height'], 'hz': hz,
             'flashPainterSha256': f_ride['painterSha256'], 'wingPainterSha256': w_ride['painterSha256'], 'flashTicks': f_ride['flashTicks'], 'hitStep': f_ride['hitStep'],
             'noiseOfTodayOn': noise,
             'flash': [{'flashing': r['flashing'], 'lay': r['lay'], 'lightOfTodayOn': r['lightOfTodayOn'], 'stepsOfTodayOn': r['stepsOfTodayOn'], 'sums': [{k: v for k, v in s.items() if k != 'picture'} for s in r['sums']]} for r in f_rows],
             'run': run,
             'wing': [{'ms': r['ms'], 'ticks': r['ticks'], 'cells': [{k: v for k, v in c.items() if k not in ('now', 'offer')} for c in r['cells']]} for r in w_rows]}
    return entry, sheet, f'{STEM}{NAMES[key]} at 100 percent - {W}x{H}.jpg'


def main():
    made = [window(key) for key in OFFERS['windows']]
    windows = []
    for entry, sheet, name in made:
        key = entry['window']
        for stale in os.listdir(at(PROOF)):
            if stale.startswith(f'{STEM}{NAMES[key]} at '):
                _removes_nothing(at(f'{PROOF}/{stale}'))
        sheet.save(at(f'{PROOF}/{name}'), quality=PICK['quality'])
        size = os.path.getsize(at(f'{PROOF}/{name}'))
        if size > PICK['most']:
            _removes_nothing(at(f'{PROOF}/{name}'))
            raise SystemExit(f'the sheet of {key} is {size} bytes, over the most of {PICK["most"]}')
        entry['sheet'] = {'file': name, 'bytes': size, 'percent': 100, 'sha256': hashlib.sha256(open(at(f'{PROOF}/{name}'), 'rb').read()).hexdigest()}
        windows.append(entry)
        print(f'{name}: {size} bytes; noise {entry["noiseOfTodayOn"] * 100:.1f} percent')
        for r in entry['flash']:
            print(f'  {key} {r["flashing"]} {r["lay"]}: the flash\'s light {r["lightOfTodayOn"]:.3f} of today\'s on, step by step {[round(v, 3) for v in r["stepsOfTodayOn"]]}')
    record = {'note': 'MADE BY assets-src/rider/offers-in-motion.py of the cuts of flash-offers.mjs and of halt-gallop-halt.mjs --wingover (scratch, never committed); no ride was made for it. `lightOfTodayOn`: THE FLASH\'S LIGHT: over the steps of the flash, the mean of the cut\'s luminance (in light) less that of the steps cut after the flash, where the hurt\'s outline stands and no flash lies, as a share of today\'s flash with Flashing on; `stepsOfTodayOn`: the same step by step, each as a share of today\'s mean step; `noiseOfTodayOn`: what that measure moves by between the steps cut after the flash, times the flash\'s steps. `from`, `to`: of the flash, steps after the hit; of the wing, ticks of the ride. `inRun`: the ticks of a sum on which the wing\'s offer lays anything. `pxFromToday`: the pixels of the summed picture that differ from today\'s.',
              'model': MODEL, 'status': STATUS, 'quality': PICK['quality'], 'eyeMs': PICK['eyeMs'], 'windows': windows}
    json.dump(record, open(at(RECORD), 'w'), indent=1)
    open(at(RECORD), 'a').write('\n')


main()
