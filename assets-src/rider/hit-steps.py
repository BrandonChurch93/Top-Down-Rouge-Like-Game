"""THE SHEETS `the knight's flash at a hit, step by step, the game's own stills` (the lead's rule of Dec 10, 2026,
10:39 PM MT: `no look that moves is listed on stills alone; a short film or a step by step sheet of the games own
motion goes with the head`). The look is the shape of a hit laid in the data's HitFlash_rgb (the mapper's row O1889),
listed until now on two stills a row (hit-colour.py: the step before the hit, the step of it). Here every step of
the game from before the hit to after the flash is laid beside the next, under each value of Flashing, a sheet a
window.

  node assets-src/rider/hit-steps.mjs            (the cuts, scratch: out/work/rider/hit-steps/)
  python3 assets-src/rider/hit-steps.py          (the sheets under proof/ and proof/hit-steps.json)

A cell is ONE STEP OF THE GAME cut from the game's own picture in that window: a pixel of the game is a pixel of the
sheet. Under the rows, the cells of Flashing on once more at the picks' `close` percent, each pixel laid as a square
of whole pixels and none made up (nearest), for the eye that wants the edge of the shape.

The colour is READ from src/data/settings.json by its name and typed nowhere here; the flash's length is the
driver's, read from the data by its name. IT STOPS WITH `NOT PROVEN` AND WRITES NOTHING unless, in every window:
  - the three rows are cut on the same steps and ticks, and their pictures before the hit are the same, pixel for
    pixel (one ride, and the setting changes nothing before a hit);
  - no two steps beside each other in a row are the same picture (a sheet of a thing beside itself says nothing);
  - with Flashing on, pixels of the data's colour lie on every step of the flash and on no other step;
  - with Flashing off, no pixel of the data's colour lies on any step.
What lies under `reduced` is written down as counted and claimed by nothing (the painter lays the shape thinner
there, so its pixels are a blend and not the data's colour).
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
PICK = json.load(open(os.path.join(ROOT, 'assets-src/rider/hit-steps.json')))
PROOF = 'assets-src/rider/proof'
CUTS = 'out/work/rider/hit-steps'
RECORD = f'{PROOF}/hit-steps.json'
NAME = 'HitFlash_rgb'
STEM = "Dusk Knight - the knight's flash at a hit, step by step, the game's own stills, Flashing on, reduced and off, "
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


def find(node, name):
    """The entry of that name anywhere in the data's settings."""
    if isinstance(node, dict):
        if name in node:
            return node[name]
        for v in node.values():
            got = find(v, name)
            if got is not None:
                return got
    return None


def colour():
    raw = find(json.load(open(at('src/data/settings.json'))), NAME)
    raw = raw['raw'] if isinstance(raw, dict) else raw
    if not isinstance(raw, str) or len(raw) != 7 or raw[0] != '#':
        raise SystemExit(f'src/data/settings.json holds no colour under {NAME}: {raw!r}')
    return raw, tuple(bytes.fromhex(raw[1:]))


def count(picture, rgb):
    return sum(n for n, c in picture.getcolors(picture.width * picture.height) if c == rgb)


def differ(a, b):
    diff = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v else 0)
    return diff.histogram()[255]


def not_proven(why):
    raise SystemExit(f'NOT PROVEN, nothing written: {why}')


def window(key, word, rgb):
    """One window: its ride read and proved, its sheet laid. Returns the record's entry and the sheet (not yet saved)."""
    ride = json.load(open(at(f'{CUTS}/ride-{key}.json')))
    if [r['flashing'] for r in ride['rows']] != PICK['flashing']:
        not_proven(f'{key}: the ride holds the rows {[r["flashing"] for r in ride["rows"]]}, the picks {PICK["flashing"]}')
    if ride['before'] != PICK['before'] or ride['after'] != PICK['after'] or ride['boxL'] != PICK['boxL']:
        not_proven(f'{key}: the ride was cut under other picks than these')
    flash, hit = ride['flashTicks'], ride['hitStep']
    rows, first = [], None
    for row in ride['rows']:
        name = f'{key} {row["flashing"]}'
        cells = []
        for i, c in enumerate(row['cells']):
            if c['afterHit'] != i - ride['before'] or c['step'] != hit + c['afterHit']:
                not_proven(f'{name}: cell {i} is step {c["step"]}, {c["afterHit"]} after the hit of step {hit}')
            picture = Image.open(at(f'{CUTS}/{c["file"]}')).convert('RGB')
            cells.append({**c, 'picture': picture, 'dataColourPx': count(picture, rgb)})
        if len(cells) != ride['before'] + flash + ride['after']:
            not_proven(f'{name}: {len(cells)} steps cut')
        for i in range(1, len(cells)):
            cells[i]['pxFromStepBefore'] = differ(cells[i - 1]['picture'], cells[i]['picture'])
            if cells[i]['pxFromStepBefore'] == 0:
                not_proven(f'{name}: step {cells[i]["step"]} is the picture of the step before it')
        if first is None:
            first = cells
        for i, c in enumerate(cells):
            if c['tick'] != first[i]['tick']:
                not_proven(f'{name}: step {c["step"]} is tick {c["tick"]}, and tick {first[i]["tick"]} under {PICK["flashing"][0]}')
            c['pxFromFirstRow'] = differ(first[i]['picture'], c['picture'])
            if c['afterHit'] < 0 and c['pxFromFirstRow'] != 0:
                not_proven(f'{name}: {c["pxFromFirstRow"]} px of step {c["step"]}, before the hit, differ from {PICK["flashing"][0]}')
            lit = 0 <= c['afterHit'] < flash
            if row['flashing'] == 'on' and lit and c['dataColourPx'] == 0:
                not_proven(f'{name}: no pixel of {word} on step {c["step"]}, a step of the flash')
            if row['flashing'] == 'on' and not lit and c['dataColourPx'] != 0:
                not_proven(f'{name}: {c["dataColourPx"]} px of {word} on step {c["step"]}, no step of the flash')
            if row['flashing'] == 'off' and c['dataColourPx'] != 0:
                not_proven(f'{name}: {c["dataColourPx"]} px of {word} on step {c["step"]}')
        rows.append((row, cells))

    pad, gap, line, small = PICK['pad'], PICK['gap'], PICK['line'], PICK['small']
    f_title, f_text, f_bold, f_small = font(PICK['title'], True), font(PICK['type']), font(PICK['type'], True), font(small)
    cw, ch = first[0]['w'], first[0]['h']
    if any(c['w'] != cw or c['h'] != ch for _, cells in rows for c in cells):
        not_proven(f'{key}: the cuts are not of one size')
    times = PICK['close'] // 100
    if times * 100 != PICK['close'] or times < 2:
        raise SystemExit('the picks\' `close` is no whole count of pixels a pixel')
    on = next(cells for row, cells in rows if row['flashing'] == 'on')
    shown = [c for c in on if -1 <= c['afterHit'] <= flash]
    title = f'Dusk Knight: the knight\'s flash at a hit, STEP BY STEP, DRAWN BY THE GAME, {NAMES[key]} at true size'
    hz = rows[0][0]['hz']
    head = [
        f'Every cell is ONE STEP OF THE GAME ({hz} a second), cut from the game\'s own picture in this window: a pixel of the game is a pixel of this sheet.',
        f'BY THE RULES AND THE SCENE, nothing by the page\'s hand but the value of Flashing: the stored ride {os.path.basename(ride["replay"])} played in this window, to his first hit.',
        f'Read left to right: {ride["before"]} steps before the hit, the {flash} steps of the flash ({ride["pulseName"]} of the data), {ride["after"]} steps after it.',
        f'The shape of the hit is laid in the data\'s {NAME}, {word} (read from src/data/settings.json). Under each cell: the pixels of that very colour in it.',
        'A WORKING PICK of the knight\'s painter, BRANDON\'S TO REFUSE. This sheet is the motion of the look the two-still sheets of Dec 9 showed.',
        f'{ride["name"]}, {ride["width"]}x{ride["height"]}: {first[0]["pxPerL"]:.1f} px of the game a L; a cell {cw}x{ch} px. The pack: the game\'s own ({ride["base"]}). {ride["browser"]}, drawn by {ride["drawing"]}.',
    ]
    close_head = f'THE SAME CELLS OF FLASHING ON AT {PICK["close"]} PERCENT (each pixel laid as {times}x{times}, none made up): the step before the hit, the flash, the step after it'
    foot = [STATUS]
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    under = 2 * (small + 4)
    strip_w = len(first) * cw + (len(first) - 1) * gap
    close_w = len(shown) * cw * times + (len(shown) - 1) * gap
    text_w = max(probe.textlength(t, font=f_text) for t in head + foot + [close_head])
    W = int(2 * pad + max(strip_w, close_w, text_w, probe.textlength(title, font=f_title)))
    H = (pad + PICK['title'] + pad + len(head) * line + pad + len(rows) * (line + ch + under + pad)
         + line + ch * times + under + pad + len(foot) * line + pad)
    sheet = Image.new('RGB', (W, H), PAPER)
    draw = ImageDraw.Draw(sheet)
    y = pad
    draw.text((pad, y), title, font=f_title, fill=INK)
    y += PICK['title'] + pad
    for t in head:
        draw.text((pad, y), t, font=f_text, fill=INK)
        y += line
    y += pad

    def label(c):
        where = 'THE HIT' if c['afterHit'] == 0 else f'{-c["afterHit"]} before' if c['afterHit'] < 0 else f'{c["afterHit"]} after'
        return [f'step {c["step"]}: {where}', f'{c["dataColourPx"]} px of {word}']

    for row, cells in rows:
        draw.text((pad, y), f'Flashing {row["flashing"]} (given by: {row["flashingBy"]})', font=f_bold, fill=INK)
        y += line
        for i, c in enumerate(cells):
            x = pad + i * (cw + gap)
            sheet.paste(c['picture'], (x, y))
            for j, t in enumerate(label(c)):
                draw.text((x, y + ch + 2 + j * (small + 4)), t, font=f_small, fill=INK)
        y += ch + under + pad
    draw.text((pad, y), close_head, font=f_bold, fill=INK)
    y += line
    for i, c in enumerate(shown):
        x = pad + i * (cw * times + gap)
        sheet.paste(c['picture'].resize((cw * times, ch * times), Image.NEAREST), (x, y))
        for j, t in enumerate(label(c)):
            draw.text((x, y + ch * times + 2 + j * (small + 4)), t, font=f_small, fill=INK)
    y += ch * times + under + pad
    for t in foot:
        draw.text((pad, y), t, font=f_text, fill=INK)
        y += line
    entry = {'window': key, 'name': ride['name'], 'width': ride['width'], 'height': ride['height'], 'hitStep': hit, 'pxPerL': first[0]['pxPerL'],
             'cell': [cw, ch], 'field': rows[0][0]['field'], 'painterSha256': ride['painterSha256'], 'browser': ride['browser'], 'drawing': ride['drawing'],
             'rows': [{'flashing': row['flashing'], 'flashingBy': row['flashingBy'],
                       'cells': [{k: c[k] for k in ('step', 'afterHit', 'tick', 'key', 'sha256', 'dataColourPx', 'pxFromStepBefore', 'pxFromFirstRow') if k in c} for c in cells]}
                      for row, cells in rows]}
    return ride, entry, sheet, f'{STEM}{NAMES[key]} at 100 percent - {W}x{H}.jpg'


def main(only):
    word, rgb = colour()
    keys = [only] if only else PICK['windows']
    made = [window(key, word, rgb) for key in keys]
    rides = [m[0] for m in made]
    for what in ('flashTicks', 'replay', 'base', 'pulseName', 'pulse'):
        if any(r[what] != rides[0][what] for r in rides):
            not_proven(f'the windows\' rides do not hold one {what}')
    if rides[0]['replay'] != PICK['replay']:
        not_proven(f'the windows\' ride is {rides[0]["replay"]}, the picks name {PICK["replay"]}')
    old = json.load(open(at(RECORD))) if only and os.path.exists(at(RECORD)) else None
    windows = [] if old is None else [w for w in old['windows'] if w['window'] != only]
    for ride, entry, sheet, name in made:
        key = entry['window']
        for stale in os.listdir(at(PROOF)):
            if stale.startswith(f'{STEM}{NAMES[key]} at 100 percent - '):
                _removes_nothing(at(f'{PROOF}/{stale}'))
        sheet.save(at(f'{PROOF}/{name}'), quality=PICK['quality'])
        size = os.path.getsize(at(f'{PROOF}/{name}'))
        if size > PICK['most']:
            _removes_nothing(at(f'{PROOF}/{name}'))
            raise SystemExit(f'the sheet of {key} is {size} bytes, over the most of {PICK["most"]}')
        entry['sheet'] = {'file': name, 'bytes': size, 'percent': 100, 'sha256': hashlib.sha256(open(at(f'{PROOF}/{name}'), 'rb').read()).hexdigest()}
        windows.append(entry)
        print(f'{name}: {size} bytes; hit on step {entry["hitStep"]}; '
              + '; '.join(f'{r["flashing"]}: {[c["dataColourPx"] for c in r["cells"]]}' for r in entry['rows']))
    windows.sort(key=lambda w: PICK['windows'].index(w['window']))
    record = {'note': 'MADE BY assets-src/rider/hit-steps.py of the cuts of hit-steps.mjs (scratch, never committed). `dataColourPx`: the pixels of the cell that are the data\'s colour to the bit. `pxFromStepBefore`: the pixels that differ from the cell of the step before in the same row. `pxFromFirstRow`: the pixels that differ from the same step of the first row.',
              'status': STATUS, 'quality': PICK['quality'], 'colourName': NAME, 'colourRead': word,
              'pulseName': rides[0]['pulseName'], 'pulse': rides[0]['pulse'], 'flashTicks': rides[0]['flashTicks'],
              'before': PICK['before'], 'after': PICK['after'], 'close': PICK['close'], 'boxL': PICK['boxL'],
              'replay': rides[0]['replay'], 'base': rides[0]['base'], 'windows': windows}
    json.dump(record, open(at(RECORD), 'w'), indent=1)
    open(at(RECORD), 'a').write('\n')


main(sys.argv[1] if len(sys.argv) > 1 else None)
