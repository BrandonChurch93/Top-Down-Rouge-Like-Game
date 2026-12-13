"""THE SHEETS `Holy stage 3, the laid wing that reads as a pale skirt, one offer beside today's, the game's own
stills` (the lead's order of Dec 10, 2026, 11:56 PM MT: `then one offer for the laid wing that reads as a pale
skirt`). The fault is my own, on the sheet `from the halt to the gallop to the halt`: when he comes to a stand the
cape falls at once and the wings swing up over the rig's length; until they are up the near wing lies under the
fallen cape and only its pale feather tips show under the cape's hem (kit/FAULTS.md: one thing reads as another).

  node assets-src/mount-destrier/halt-gallop-halt.mjs --window <key> --wingover   (the cuts, scratch)
  python3 assets-src/mount-destrier/wing-over.py [<key>]                          (the sheets under proof/ and proof/wing-over.json)

A cell is ONE TICK OF THE GAME cut from the game's own picture in that window: a pixel of the game is a pixel of the
sheet. Every tick is laid, none left out: from the picks' `before` ticks before the first tick the offer lays
anything to the picks' `after` ticks after the last, today's line and under it the offer's line of the same ticks.

IT STOPS WITH `NOT PROVEN` AND WRITES NOTHING unless, in every window:
  - the ride was cut under the offer of the picks as it stands and under the painter as it stands;
  - the ticks on which the offer's picture is another than today's are ONE unbroken run, more than one tick long;
  - that run lies after the stick was let go, on keys of the halt alone, and inside the swing the scene told
    (the tick drawn less the item's gaitFrom is under the rig's length of the swing);
  - on every other tick of the ride (he stands, he sets off, he gallops, he stands with the wings up) the offer's
    picture is today's, pixel for pixel;
  - no two ticks beside each other in a line of the sheet are one picture.
What is counted beside is written down and claimed by nothing: the pixels of a cell that differ from today's.
Each sheet is a JPEG of the picks' quality under the picks' most bytes; the status line stands on each.
"""
import sys
import hashlib
import json
import os

from PIL import Image, ImageChops, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PICK = json.load(open(os.path.join(ROOT, 'assets-src/mount-destrier/wing-over.json')))
RIDE = json.load(open(os.path.join(ROOT, 'assets-src/mount-destrier/halt-gallop-halt.json')))
PROOF = 'assets-src/mount-destrier/proof'
CUTS = 'out/work/rider/halt-gallop-halt/over-%s'
RECORD = f'{PROOF}/wing-over.json'
STEM = "Dusk Knight - Holy stage 3, the laid wing that reads as a pale skirt, one offer beside today's, the game's own stills, "
STATUS = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, '
          'listed on a store or given a copyright line before Brandon\'s word in writing.')
PAPER = tuple(bytes.fromhex(PICK['paper']))
INK = tuple(bytes.fromhex(PICK['ink']))
NAMES = {'wide': 'computer', 'ipad': 'iPad', 'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone'}


def at(path):
    return os.path.join(ROOT, path)


def font(size, bold=False):
    path = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')
    return ImageFont.truetype(path, size) if os.path.exists(path) else ImageFont.load_default()


def differ(a, b):
    diff = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v else 0)
    return diff.histogram()[255]


def not_proven(why):
    raise SystemExit(f'NOT PROVEN, nothing written: {why}')


def window(key):
    """One window: its ride read and proved, its sheet laid. Returns the record's entry and the sheet (not yet saved)."""
    ride = json.load(open(at(CUTS % key + '/ride.json')))
    rig = json.load(open(at('src/world/rider/rig.json')))
    painter = hashlib.sha256(open(at('src/world/rider/index.ts'), 'rb').read()).hexdigest()
    if ride.get('wingOver') != PICK['offer']:
        not_proven(f'{key}: the ride was cut under the offer {ride.get("wingOver")}, the picks hold {PICK["offer"]}')
    if ride.get('painterSha256') != painter:
        not_proven(f'{key}: the ride was cut under another painter than the tree\'s')
    ticks = ride['ticks']
    swing = rig['wing']['raised']['swingS'] * ride['hz']
    if any(t.get('offerSha256') is None for t in ticks):
        not_proven(f'{key}: a tick holds no cut under the offer')
    other = [t['k'] for t in ticks if t['offerSha256'] != t['sha256']]
    if len(other) < 2 or other != list(range(other[0], other[-1] + 1)):
        not_proven(f'{key}: the ticks on which the offer differs are no one run of more than a tick: {other}')
    for k in other:
        t = ticks[k]
        if not (k > ride['letGoAt'] and t['key'] in rig['halt'] and t['gaitFrom'] is not None and 0 <= t['drawnAt'] - t['gaitFrom'] < swing):
            not_proven(f'{key}: tick {k} ({t["key"]}) differs under the offer and is no tick of the swing up at the stand')
    first, last = other[0] - PICK['before'], other[-1] + PICK['after']
    if first < 0 or last >= len(ticks):
        not_proven(f'{key}: the ride holds no {PICK["before"]} ticks before or {PICK["after"]} after the run {other[0]} to {other[-1]}')
    box, cell, ppl = ride['boxL'], RIDE['cellBoxL'], ticks[0]['pxPerL']
    crop = (round((cell[0] - box[0]) * ppl), round((cell[1] - box[1]) * ppl), round((cell[2] - box[0]) * ppl), round((cell[3] - box[1]) * ppl))
    if crop[0] < 0 or crop[1] < 0 or crop[2] > ticks[0]['w'] or crop[3] > ticks[0]['h']:
        raise SystemExit(f'{key}: the cell\'s cut {crop} leaves the picture {ticks[0]["w"]}x{ticks[0]["h"]}')
    cells = []
    for k in range(first, last + 1):
        t = ticks[k]
        now = Image.open(at(CUTS % key + f'/{k:04d}.png')).convert('RGB')
        offer = Image.open(at(CUTS % key + f'/offer/{k:04d}.png')).convert('RGB')
        whole = differ(now, offer)
        if (whole != 0) != (k in other):
            not_proven(f'{key}: tick {k}: {whole} px differ, and the bytes say {"another" if k in other else "the same"} picture')
        cells.append({'k': k, 'step': t['step'], 'key': t['key'], 'swing': None if t['gaitFrom'] is None else t['drawnAt'] - t['gaitFrom'], 'sha256': t['sha256'], 'offerSha256': t['offerSha256'],
                      'pxFromToday': whole, 'now': now.crop(crop), 'offer': offer.crop(crop)})
    for what in ('now', 'offer'):
        for i in range(1, len(cells)):
            if differ(cells[i - 1][what], cells[i][what]) == 0:
                not_proven(f'{key}: tick {cells[i]["k"]} is the picture of the tick before it ({what})')
        if what == 'offer' and any(differ(c['now'], c['offer']) == 0 for c in cells if c['k'] in other):
            not_proven(f'{key}: on a tick of the run the cell of the offer is today\'s: what differs lies outside the cell')

    pad, gap, line, small, per = PICK['pad'], PICK['gap'], PICK['line'], PICK['small'], PICK['row']
    f_title, f_text, f_bold, f_small = font(PICK['title'], True), font(PICK['type']), font(PICK['type'], True), font(small)
    cw, ch = crop[2] - crop[0], crop[3] - crop[1]
    lines = [cells[i:i + per] for i in range(0, len(cells), per)]
    title = f'Dusk Knight: Holy stage 3, THE LAID WING THAT READS AS A PALE SKIRT, ONE OFFER BESIDE TODAY\'S, DRAWN BY THE GAME, {NAMES[key]} at true size'
    head = [
        'AN OFFER, NOTHING CUT IN: the game lays today\'s. The offer is handed to the knight\'s painter by the proof page\'s hand for the one picture.',
        'THE FAULT (mine, on the sheet of the halt, the gallop and the halt): when he comes to a stand the cape falls at once and the wings swing up over the rig\'s',
        f'{swing:g} ticks. Until they are up the near wing lies UNDER the fallen cape, and only its pale feather tips show under the cape\'s hem: one thing reads as another.',
        'THE OFFER: on a key of the halt, while the wings swing up, the near wing is laid ONCE MORE OVER THE CAPE and under the knight, at the share it is not yet raised',
        f'(to the power {PICK["offer"]["ease"]:g}, my pick): whole as it lies along the flank, thinner with every tick, none when it stands raised behind the cape, as the look has it.',
        f'Every cell is ONE TICK OF THE GAME ({ride["hz"]} a second), none left out, cut from the game\'s own picture: {PICK["before"]} ticks before the offer lays anything, the {len(other)} ticks it does, {PICK["after"]} after.',
        f'The ride is the ride of the sheet `from the halt to the gallop to the halt` (my own: the stored ride {os.path.basename(ride["replay"])}, one steering, let go at tick {ride["letGoAt"]}); Holy stage 3 by the page\'s hand.',
        f'PROVED by the script: on every other tick of the ride ({len(ticks) - len(other)} of {len(ticks)}) the offer\'s picture is today\'s, pixel for pixel. Under a cell of the offer: the pixels that are not today\'s.',
        f'{ride["window"]}, {ride["width"]}x{ride["height"]}: {ppl:.1f} px of the game a L; a cell {cw}x{ch} px. The pack: the game\'s own ({ride["base"]}). {ride["browser"]}, drawn by {ride["drawing"]}.',
    ]
    foot = [STATUS]
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    under = 3 * (small + 4)
    strip_w = per * cw + (per - 1) * gap
    text_w = max(probe.textlength(t, font=f_text) for t in head + foot)
    W = int(2 * pad + max(strip_w, text_w, probe.textlength(title, font=f_title)))
    H = pad + PICK['title'] + pad + len(head) * line + pad + len(lines) * 2 * (line + ch + under + pad) + len(foot) * line + pad
    sheet = Image.new('RGB', (W, H), PAPER)
    draw = ImageDraw.Draw(sheet)
    y = pad
    draw.text((pad, y), title, font=f_title, fill=INK)
    y += PICK['title'] + pad
    for t in head:
        draw.text((pad, y), t, font=f_text, fill=INK)
        y += line
    y += pad
    for n, some in enumerate(lines):
        for what, name in (('now', 'TODAY, as the game lays it'), ('offer', 'THE OFFER: the near wing once more over the cape while it swings up')):
            draw.text((pad, y), f'{name}  (ticks {some[0]["k"]} to {some[-1]["k"]})', font=f_bold, fill=INK)
            y += line
            for i, c in enumerate(some):
                x = pad + i * (cw + gap)
                sheet.paste(c[what], (x, y))
                told = [f'tick {c["k"]}  {c["key"]}', 'no swing told' if c['swing'] is None else f'swing {min(c["swing"], swing):g} of {swing:g}' + (', over' if c['swing'] >= swing else ''),
                        'today\'s' if what == 'now' else f'{c["pxFromToday"]} px not today\'s']
                for j, t in enumerate(told):
                    draw.text((x, y + ch + 2 + j * (small + 4)), t, font=f_small, fill=INK)
            y += ch + under + pad
    for t in foot:
        draw.text((pad, y), t, font=f_text, fill=INK)
        y += line
    entry = {'window': key, 'name': ride['window'], 'width': ride['width'], 'height': ride['height'], 'pxPerL': ppl, 'cell': [cw, ch], 'painterSha256': ride['painterSha256'],
             'browser': ride['browser'], 'drawing': ride['drawing'], 'replay': ride['replay'], 'letGoAt': ride['letGoAt'], 'swingTicks': swing, 'rideTicks': len(ticks),
             'run': [other[0], other[-1]], 'sameElsewhere': len(ticks) - len(other),
             'cells': [{k: c[k] for k in ('k', 'step', 'key', 'swing', 'sha256', 'offerSha256', 'pxFromToday')} for c in cells]}
    return entry, sheet, f'{STEM}{NAMES[key]} at 100 percent - {W}x{H}.jpg'


def main(only):
    keys = [only] if only else RIDE['windows']
    made = [window(key) for key in keys]
    old = json.load(open(at(RECORD))) if only and os.path.exists(at(RECORD)) else None
    windows = [] if old is None else [w for w in old['windows'] if w['window'] != only]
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
        print(f'{name}: {size} bytes; the offer lays on ticks {entry["run"][0]} to {entry["run"][1]}; not today\'s {[c["pxFromToday"] for c in entry["cells"]]}')
    windows.sort(key=lambda w: RIDE['windows'].index(w['window']))
    record = {'note': 'MADE BY assets-src/mount-destrier/wing-over.py of the cuts of halt-gallop-halt.mjs --wingover (scratch, never committed). AN OFFER, NOTHING CUT IN. `run`: the first and the last tick of the ride on which the offer\'s picture is another than today\'s; `sameElsewhere`: the ticks of the ride on which it is today\'s, pixel for pixel. `pxFromToday`: the pixels of the whole cut that differ from today\'s on that tick. PROVED by the script before it wrote: see its head.',
              'status': STATUS, 'quality': PICK['quality'], 'offer': PICK['offer'], 'before': PICK['before'], 'after': PICK['after'], 'windows': windows}
    json.dump(record, open(at(RECORD), 'w'), indent=1)
    open(at(RECORD), 'a').write('\n')


main(sys.argv[1] if len(sys.argv) > 1 else None)
