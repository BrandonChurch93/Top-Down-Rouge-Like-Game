"""THE SHEETS `the knight's flash at a hit, two offers beside today's, the game's own stills` (the lead's order of
Dec 10, 2026, 11:56 PM MT: `two offers on a sheet, nothing cut in, that cure your own four faults of the flash at a
hit (the flat form, the pop back, the cool outline round the warm form, reduced reading as a mist), inside the steps
of the plan and the colour of the data, beside today, on the computer and the upright phone`).

  node assets-src/rider/flash-offers.mjs         (the cuts, scratch: out/work/rider/flash-offers/)
  python3 assets-src/rider/flash-offers.py       (the sheets under proof/ and proof/flash-offers.json)

A cell is ONE STEP OF THE GAME cut from the game's own picture in that window: a pixel of the game is a pixel of the
sheet. Under each value of Flashing three rows lie under each other, step under step: today's, offer A, offer B.
A second sheet a window holds the steps of the flash once more at the picks' `close` percent, each pixel laid as a
square of whole pixels and none made up (nearest), for the eye that wants the edge of the shape.

The colour is READ from src/data/settings.json by its name and typed nowhere here; the flash's length is the
driver's, read from the data by its name; the offers are the picks' (flash-offers.json), typed nowhere here.
IT STOPS WITH `NOT PROVEN` AND WRITES NOTHING unless, in every window:
  - every row is cut on the same steps and ticks (one ride);
  - on every step before the hit all the rows are ONE picture, pixel for pixel (a picture changes nothing in the
    state, an offer lays nothing where no hit is, and the setting changes nothing before a hit);
  - on every step after the flash each offer's picture is today's, pixel for pixel (an offer ends with the plan's steps);
  - on every step of the flash each offer's picture differs from today's, and the two offers' from each other;
  - no two steps beside each other in a row are the same picture;
  - today, with Flashing on, pixels of the data's colour lie on every step of the flash and on no other step.
What else is counted is written down and claimed by nothing: the pixels of the data's very colour in a cell (the
flat form: a whole shape is that colour to the bit), and the pixels that differ from today's.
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
PICK = json.load(open(os.path.join(ROOT, 'assets-src/rider/flash-offers.json')))
PROOF = 'assets-src/rider/proof'
CUTS = 'out/work/rider/flash-offers'
RECORD = f'{PROOF}/flash-offers.json'
NAME = 'HitFlash_rgb'
STEM = "Dusk Knight - the knight's flash at a hit, two offers beside today's, the game's own stills, "
STATUS = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, '
          'listed on a store or given a copyright line before Brandon\'s word in writing.')
PAPER = tuple(bytes.fromhex(PICK['paper']))
INK = tuple(bytes.fromhex(PICK['ink']))
NAMES = {'wide': 'computer', 'ipad': 'iPad', 'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone'}
TODAY = 'today'
LAYS = [TODAY] + list(PICK['offers'])
FAULTS = [('flat', 'THE FLAT FORM'), ('pop', 'THE POP BACK'), ('coolLine', 'THE COOL OUTLINE ROUND THE WARM FORM'), ('mist', 'REDUCED READS AS A MIST')]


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


def shares(o):
    said = lambda xs: ', '.join(f'{round(x * 100)}' for x in xs)
    return (f'the shape at {said(o["body"])} percent on the flash\'s steps, the lit side added at {said(o["light"])}; '
            f'under reduced {said(o["reduced"]["body"])} and {said(o["reduced"]["light"])} percent OF THE CAP; '
            f'{"each layer\'s dark edge over its shape" if o["edge"] else "no edge over the shape"}; '
            f'the outline\'s pale line in {"the flash\'s colour" if o["pale"] == "flash" else "the plan\'s own colour"}')


def window(key, word, rgb):
    """One window: its ride read and proved, its two sheets laid. Returns the ride, the record's entry and the sheets (not yet saved)."""
    ride = json.load(open(at(f'{CUTS}/ride-{key}.json')))
    want = [(f, lay) for f in PICK['flashing'] for lay in LAYS]
    if [(r['flashing'], r['lay']) for r in ride['rows']] != want:
        not_proven(f'{key}: the ride holds the rows {[(r["flashing"], r["lay"]) for r in ride["rows"]]}, the picks {want}')
    if ride['before'] != PICK['before'] or ride['after'] != PICK['after'] or ride['boxL'] != PICK['boxL']:
        not_proven(f'{key}: the ride was cut under other picks than these')
    flash, hit = ride['flashTicks'], ride['hitStep']
    for o_key, o in PICK['offers'].items():
        if any(len(xs) != flash for xs in (o['body'], o['light'], o['reduced']['body'], o['reduced']['light'])):
            not_proven(f'{o_key}: a list of the offer does not hold {flash} shares, the steps of the plan\'s flash')
    rows, first, todays = [], None, {}
    for row in ride['rows']:
        name = f'{key} {row["flashing"]} {row["lay"]}'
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
        if row['lay'] == TODAY:
            todays[row['flashing']] = cells
        now = todays[row['flashing']]
        for i, c in enumerate(cells):
            if c['tick'] != first[i]['tick']:
                not_proven(f'{name}: step {c["step"]} is tick {c["tick"]}, and tick {first[i]["tick"]} in the first row')
            lit = 0 <= c['afterHit'] < flash
            c['pxFromToday'] = differ(now[i]['picture'], c['picture'])
            if c['afterHit'] < 0 and differ(first[i]['picture'], c['picture']) != 0:
                not_proven(f'{name}: step {c["step"]}, before the hit, is not the picture of the first row')
            if row['lay'] != TODAY and not lit and c['pxFromToday'] != 0:
                not_proven(f'{name}: {c["pxFromToday"]} px of step {c["step"]}, no step of the flash, differ from today\'s')
            if row['lay'] != TODAY and lit and c['pxFromToday'] == 0:
                not_proven(f'{name}: step {c["step"]}, a step of the flash, is today\'s picture')
            if row['lay'] == TODAY and row['flashing'] == 'on' and lit and c['dataColourPx'] == 0:
                not_proven(f'{name}: no pixel of {word} on step {c["step"]}, a step of the flash')
            if row['lay'] == TODAY and row['flashing'] == 'on' and not lit and c['dataColourPx'] != 0:
                not_proven(f'{name}: {c["dataColourPx"]} px of {word} on step {c["step"]}, no step of the flash')
        rows.append((row, cells))
    # the two offers against each other, on every step of the flash, under each value of Flashing
    offers = [k for k in LAYS if k != TODAY]
    for f in PICK['flashing']:
        a, b = (next(cells for row, cells in rows if row['flashing'] == f and row['lay'] == k) for k in offers)
        for ca, cb in zip(a, b):
            if 0 <= ca['afterHit'] < flash:
                cb['pxFromOtherOffer'] = ca['pxFromOtherOffer'] = differ(ca['picture'], cb['picture'])
                if ca['pxFromOtherOffer'] == 0:
                    not_proven(f'{key} {f}: the two offers are one picture on step {ca["step"]}')

    pad, gap, line, small = PICK['pad'], PICK['gap'], PICK['line'], PICK['small']
    f_title, f_text, f_bold, f_small = font(PICK['title'], True), font(PICK['type']), font(PICK['type'], True), font(small)
    cw, ch = first[0]['w'], first[0]['h']
    if any(c['w'] != cw or c['h'] != ch for _, cells in rows for c in cells):
        not_proven(f'{key}: the cuts are not of one size')
    times = PICK['close'] // 100
    if times * 100 != PICK['close'] or times < 2:
        raise SystemExit('the picks\' `close` is no whole count of pixels a pixel')
    hz = rows[0][0]['hz']
    cap = json.load(open(at('src/world/rider/rig.json')))['look']['flashCap']
    row_name = lambda lay: 'TODAY, as the game lays it' if lay == TODAY else PICK['offers'][lay]['name']
    told = [f'{PICK["offers"][k]["name"]}: {shares(PICK["offers"][k])}.' for k in offers]
    cures = [f'{title}.  ' + '   '.join(f'{PICK["offers"][k]["name"].split(":")[0]}: {PICK["offers"][k]["cures"][fault]}.' for k in offers) for fault, title in FAULTS]
    common = [
        f'AN OFFER, NOTHING CUT IN: the game lays today\'s. The offers are handed to the knight\'s painter by the proof page\'s hand; the hit, its step and its bit are the game\'s own.',
        f'Every cell is ONE STEP OF THE GAME ({hz} a second), cut from the game\'s own picture in this window. The stored ride {os.path.basename(ride["replay"])}, to his first hit (step {hit}).',
        f'INSIDE THE PLAN: the {flash} steps of the data\'s {ride["pulseName"]} and not one more; the one colour is the data\'s {NAME}, {word}. Under reduced nothing is laid over the cap ({round(cap * 100)} percent, rig.json).',
    ] + told + ['THE FOUR FAULTS I NAMED ON TODAY\'S, and what each offer does about it:'] + cures + [
        f'{ride["name"]}, {ride["width"]}x{ride["height"]}: {first[0]["pxPerL"]:.1f} px of the game a L; a cell {cw}x{ch} px. The pack: the game\'s own ({ride["base"]}). {ride["browser"]}, drawn by {ride["drawing"]}.',
    ]
    foot = [STATUS]
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    under = 3 * (small + 4)

    def label(c, lay):
        where = 'THE HIT' if c['afterHit'] == 0 else f'{-c["afterHit"]} before' if c['afterHit'] < 0 else f'{c["afterHit"]} after'
        return [f'step {c["step"]}: {where}', f'{c["dataColourPx"]} px of {word}', 'today\'s' if lay == TODAY else f'{c["pxFromToday"]} px not today\'s']

    def lay_sheet(title, head, blocks, k):
        """`blocks`: (heading, [(row name, lay, cells)]); every cell laid `k` times its size."""
        widest = max(len(cells) for _, rws in blocks for _, _, cells in rws)
        strip_w = widest * cw * k + (widest - 1) * gap
        text_w = max(probe.textlength(t, font=f_text) for t in head + foot)
        W = int(2 * pad + max(strip_w, text_w, probe.textlength(title, font=f_title)))
        H = pad + PICK['title'] + pad + len(head) * line + pad + sum(line + len(rws) * (line + ch * k + under + pad) for _, rws in blocks) + len(foot) * line + pad
        sheet = Image.new('RGB', (W, H), PAPER)
        draw = ImageDraw.Draw(sheet)
        y = pad
        draw.text((pad, y), title, font=f_title, fill=INK)
        y += PICK['title'] + pad
        for t in head:
            draw.text((pad, y), t, font=f_text, fill=INK)
            y += line
        y += pad
        for heading, rws in blocks:
            draw.text((pad, y), heading, font=f_bold, fill=INK)
            y += line
            for name, lay, cells in rws:
                draw.text((pad, y), name, font=f_bold, fill=INK)
                y += line
                for i, c in enumerate(cells):
                    x = pad + i * (cw * k + gap)
                    sheet.paste(c['picture'] if k == 1 else c['picture'].resize((cw * k, ch * k), Image.NEAREST), (x, y))
                    for j, t in enumerate(label(c, lay)):
                        draw.text((x, y + ch * k + 2 + j * (small + 4)), t, font=f_small, fill=INK)
                y += ch * k + under + pad
        for t in foot:
            draw.text((pad, y), t, font=f_text, fill=INK)
            y += line
        return sheet, W, H

    whole = [(f'FLASHING {f.upper()} (given by: {next(row for row, _ in rows if row["flashing"] == f)["flashingBy"]}). Left to right: {ride["before"]} before the hit, the {flash} steps of the flash, {ride["after"]} after it.',
              [(row_name(row['lay']), row['lay'], cells) for row, cells in rows if row['flashing'] == f]) for f in PICK['flashing']]
    title = f'Dusk Knight: the knight\'s flash at a hit, TWO OFFERS BESIDE TODAY\'S, DRAWN BY THE GAME, {NAMES[key]} at true size'
    sheet, W, H = lay_sheet(title, common, whole, 1)
    near = [(f'FLASHING {f.upper()}: {"the steps of the flash" if f == "on" else "the step of the hit"}, each pixel laid as {times}x{times}, none made up.',
             [(row_name(row['lay']), row['lay'], [c for c in cells if 0 <= c['afterHit'] < (flash if f == 'on' else 1)]) for row, cells in rows if row['flashing'] == f]) for f in PICK['flashing']]
    title2 = f'Dusk Knight: the knight\'s flash at a hit, TWO OFFERS BESIDE TODAY\'S, {NAMES[key]} AT {PICK["close"]} PERCENT (judge it on the sheet at true size)'
    sheet2, W2, H2 = lay_sheet(title2, common[:3] + told, near, times)
    entry = {'window': key, 'name': ride['name'], 'width': ride['width'], 'height': ride['height'], 'hitStep': hit, 'pxPerL': first[0]['pxPerL'],
             'cell': [cw, ch], 'field': rows[0][0]['field'], 'painterSha256': ride['painterSha256'], 'browser': ride['browser'], 'drawing': ride['drawing'],
             'rows': [{'flashing': row['flashing'], 'lay': row['lay'], 'flashingBy': row['flashingBy'],
                       'cells': [{k: c[k] for k in ('step', 'afterHit', 'tick', 'key', 'sha256', 'dataColourPx', 'pxFromStepBefore', 'pxFromToday', 'pxFromOtherOffer') if k in c} for c in cells]}
                      for row, cells in rows]}
    return ride, entry, [(sheet, f'{STEM}{NAMES[key]} at 100 percent - {W}x{H}.jpg', 100), (sheet2, f'{STEM}{NAMES[key]} at {PICK["close"]} percent - {W2}x{H2}.jpg', PICK['close'])]


def main(only):
    word, rgb = colour()
    keys = [only] if only else PICK['windows']
    made = [window(key, word, rgb) for key in keys]
    rides = [m[0] for m in made]
    for what in ('flashTicks', 'replay', 'base', 'pulseName', 'pulse'):
        if any(r[what] != rides[0][what] for r in rides):
            not_proven(f'the windows\' rides do not hold one {what}')
    old = json.load(open(at(RECORD))) if only and os.path.exists(at(RECORD)) else None
    windows = [] if old is None else [w for w in old['windows'] if w['window'] != only]
    for ride, entry, sheets, in made:
        key = entry['window']
        for stale in os.listdir(at(PROOF)):
            if stale.startswith(f'{STEM}{NAMES[key]} at '):
                _removes_nothing(at(f'{PROOF}/{stale}'))
        entry['sheets'] = []
        for sheet, name, percent in sheets:
            sheet.save(at(f'{PROOF}/{name}'), quality=PICK['quality'])
            size = os.path.getsize(at(f'{PROOF}/{name}'))
            if size > PICK['most']:
                _removes_nothing(at(f'{PROOF}/{name}'))
                raise SystemExit(f'the sheet of {key} at {percent} percent is {size} bytes, over the most of {PICK["most"]}')
            entry['sheets'].append({'file': name, 'bytes': size, 'percent': percent, 'sha256': hashlib.sha256(open(at(f'{PROOF}/{name}'), 'rb').read()).hexdigest()})
            print(f'{name}: {size} bytes')
        windows.append(entry)
        for r in entry['rows']:
            print(f'  {key} {r["flashing"]} {r["lay"]}: of the data\'s colour {[c["dataColourPx"] for c in r["cells"]]}; not today\'s {[c["pxFromToday"] for c in r["cells"]]}')
    windows.sort(key=lambda w: PICK['windows'].index(w['window']))
    record = {'note': 'MADE BY assets-src/rider/flash-offers.py of the cuts of flash-offers.mjs (scratch, never committed). AN OFFER, NOTHING CUT IN. `dataColourPx`: the pixels of the cell that are the data\'s colour to the bit. `pxFromStepBefore`: the pixels that differ from the cell of the step before in the same row. `pxFromToday`: the pixels that differ from today\'s cell of the same step and the same value of Flashing. `pxFromOtherOffer`: from the other offer\'s. PROVED by the script before it wrote: see its head.',
              'status': STATUS, 'quality': PICK['quality'], 'colourName': NAME, 'colourRead': word,
              'pulseName': rides[0]['pulseName'], 'pulse': rides[0]['pulse'], 'flashTicks': rides[0]['flashTicks'],
              'before': PICK['before'], 'after': PICK['after'], 'close': PICK['close'], 'boxL': PICK['boxL'],
              'offers': PICK['offers'], 'replay': rides[0]['replay'], 'base': rides[0]['base'], 'windows': windows}
    json.dump(record, open(at(RECORD), 'w'), indent=1)
    open(at(RECORD), 'a').write('\n')


main(sys.argv[1] if len(sys.argv) > 1 else None)
