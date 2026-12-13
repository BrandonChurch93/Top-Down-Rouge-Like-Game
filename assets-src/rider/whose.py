"""THE SHEET `whose picture stands by the knight` (the mapper's row O2552; the lead's KP14 of Dec 10, 2026, 1:08 AM MT:
`name by a still with the layers turned off whose picture it is, then hand the row to that owner through the keeper`).

Made of the cuts of whose.mjs (scratch, never committed): the game's own picture of the stored ride, cut round him at
the game's own pixels on the step before his first hit and on the step of it: whole, and once for each of the picks'
`off` with that layer turned off.

THE SCRIPT PROVES what it sets side by side, and stops otherwise: each still with a layer off differs from the whole
still of its step, and it says in how many pixels and inside which box of the cut; the blade laid far off leaves the
scene's list of the cut shorter by the blade's own shapes; a layer left out of the render alone leaves the list as
long. The record: proof/whose.json, with what the scene laid in the cut by name and in the order it is rendered.

  node assets-src/rider/whose.mjs
  python3 assets-src/rider/whose.py
"""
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
PICK = json.load(open(os.path.join(ROOT, 'assets-src/rider/whose.json')))
CUTS = 'out/work/rider/whose'
PROOF = 'assets-src/rider/proof'
RECORD = f'{PROOF}/whose.json'
STATUS = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, '
          'listed on a store or given a copyright line before Brandon\'s word in writing.')
PAPER = tuple(bytes.fromhex(PICK['paper']))
INK = tuple(bytes.fromhex(PICK['ink']))


def at(path):
    return os.path.join(ROOT, path)


def font(size, bold=False):
    path = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')
    return ImageFont.truetype(path, size) if os.path.exists(path) else ImageFont.load_default()


def differ(a, b):
    diff = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v else 0)
    return diff.histogram()[255], diff.getbbox()


def main():
    ride = json.load(open(at(f'{CUTS}/laid.json')))
    says = {o['tag']: o['says'] for o in PICK['off']}
    load = lambda c: Image.open(at(f'{CUTS}/{c["file"]}')).convert('RGB')
    pad, gap, line, small, big = PICK['pad'], PICK['gap'], PICK['line'], PICK['small'], PICK['big']
    f_title, f_text, f_bold, f_small = font(PICK['title'], True), font(PICK['type']), font(PICK['type'], True), font(small)
    rows, told = [], []
    for step in ride['steps']:
        whole = next(c for c in step['cuts'] if c['tag'] == 'whole')
        picture = load(whole)
        cells = [(picture, ['THE GAME\'S OWN PICTURE', f'{whole["laid"]} pictures and shapes laid', f'key {whole["state"]}'])]
        first = {}
        for l in step['laid']:
            first.setdefault(l['name'], l['n'])
        # the shapes drawn by code that are smaller than the cut (the field's own shape is not one), with their place in the order
        shapes = [{'n': l['n'], 'x': l['x'] - whole['x'], 'y': l['y'] - whole['y'], 'w': l['w'], 'h': l['h'], 'alpha': round(l['alpha'], 2)}
                  for l in step['laid'] if l['name'] in (None, 'Graphics') and l['w'] < whole['w']]
        fact = {'what': step['what'], 'step': step['step'], 'tick': step['tick'], 'laidInTheCut': whole['laid'],
                'firstInTheRenderOrder': first, 'shapesByCodeInTheCut': shapes, 'nearByTheRules': step['near'], 'dangerMarksNear': step['marks'], 'stills': []}
        for cut in step['cuts']:
            if cut['tag'] == 'whole':
                continue
            other = load(cut)
            px, box = differ(picture, other)
            if px == 0:
                raise SystemExit(f'step {step["step"]}, {cut["tag"]}: the still is the whole picture: the sheet would set a thing beside itself')
            fewer = whole['laid'] - cut['laid']
            if cut['blade'] and fewer <= 0:
                raise SystemExit(f'step {step["step"]}, {cut["tag"]}: the blade laid far off left the scene\'s list of the cut as long')
            if not cut['blade'] and fewer != 0:
                raise SystemExit(f'step {step["step"]}, {cut["tag"]}: a layer left out of the render changed the scene\'s list of the cut by {fewer}')
            fact['stills'].append({'tag': cut['tag'], 'off': cut['off'], 'blade': cut['blade'], 'pixelsThatDifferFromTheWhole': px, 'boxOfTheDifferenceInTheCut': list(box),
                                   'fewerLaidInTheCut': fewer, 'sha256': cut['sha256']})
            cells.append((other, [says[cut['tag']], f'{px} px differ' + (f'; {fewer} fewer laid in the cut' if cut['blade'] else ' from the whole'),
                                  f'in {box[0]},{box[1]} to {box[2]},{box[3]} of the cut']))
        told.append(fact)
        rows.append((f'STEP {step["step"]} ({"the step before his first hit" if step["what"] == "still" else "the step of his first hit"}), at true size', cells, 1))
    rows.append((f'STEP {ride["steps"][0]["step"]} once more, each pixel of the game {big} pixels of the sheet across and down, nothing smoothed', rows[0][1], big))
    c0 = ride['steps'][0]['cuts'][0]
    head = [
        'Every cell is ONE STEP OF THE GAME, cut from the game\'s own picture: at true size a pixel of the game is a pixel of this sheet.',
        f'BY THE RULES AND THE SCENE: the stored ride {os.path.basename(ride["replay"])} as it is stored, to his first hit; {ride["name"]}, {ride["width"]}x{ride["height"]}, {c0["pxPerL"]:.1f} px a L; the field: {ride["field"]}.',
        'THE DARK SPIKE is THE FACING BLADE: the scene\'s item of kind `warning`, look `facing` (src/scenes/level/model.ts), painted by code by',
        'src/world/marks/facing.ts, the marks\' painter\'s. Laid far off by the page\'s hand, the spike is gone and nothing else of the picture changes.',
        'THE PALE STAR is the frame `status-mark/chill`, the marks\' painter\'s row of status marks over a foe (src/world/marks/status-item.ts).',
        'NEITHER IS DRAWN OVER HIM: both are rendered before his shadow and his parts (the order is in the record). With him left out, a second',
        'status mark shows that his picture hides: the frame `status-mark/bleed` over the hound that stands behind him.',
        f'The pack: the game\'s own ({ride["base"]}). The browser: {ride["browser"]}, drawn by {ride["drawing"]}.',
    ]
    foot = [STATUS]
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    title = 'Dusk Knight: whose picture stands by the knight at his first hit, by stills with the layers turned off, DRAWN BY THE GAME'
    w, h = c0['w'], c0['h']
    n = len(rows[0][1])
    text_w = max(probe.textlength(t, font=f_text) for t in head + foot + [r[0] for r in rows])
    W = int(2 * pad + max(n * w * big + (n - 1) * gap, text_w, probe.textlength(title, font=f_title)))
    H = pad + PICK['title'] + pad + len(head) * line + pad + sum(line + h * k + 3 * (small + 4) + pad for _, _, k in rows) + len(foot) * line + pad
    sheet = Image.new('RGB', (W, H), PAPER)
    draw = ImageDraw.Draw(sheet)
    y = pad
    draw.text((pad, y), title, font=f_title, fill=INK)
    y += PICK['title'] + pad
    for t in head:
        draw.text((pad, y), t, font=f_text, fill=INK)
        y += line
    y += pad
    for name, cells, k in rows:
        draw.text((pad, y), name, font=f_bold, fill=INK)
        y += line
        for i, (picture, lines) in enumerate(cells):
            x = pad + i * (w * k + gap)
            sheet.paste(picture if k == 1 else picture.resize((w * k, h * k), Image.NEAREST), (x, y))
            for j, t in enumerate(lines):
                if probe.textlength(t, font=f_small) > w:
                    raise SystemExit(f'a line under a cell is wider than the cell: {t}')
                draw.text((x, y + h * k + 2 + j * (small + 4)), t, font=f_small, fill=INK)
        y += h * k + 3 * (small + 4) + pad
    for t in foot:
        draw.text((pad, y), t, font=f_text, fill=INK)
        y += line
    stem = 'Dusk Knight - whose picture stands by the knight at his first hit, stills with the layers turned off, computer'
    for old in os.listdir(at(PROOF)):
        if old.startswith(stem + ' - '):
            _removes_nothing(at(f'{PROOF}/{old}'))
    name = f'{stem} - {W}x{H}.jpg'
    sheet.save(at(f'{PROOF}/{name}'), quality=PICK['quality'])
    size = os.path.getsize(at(f'{PROOF}/{name}'))
    if size > PICK['most']:
        _removes_nothing(at(f'{PROOF}/{name}'))
        raise SystemExit(f'the sheet is {size} bytes, over the most of {PICK["most"]}')
    record = {'note': 'MADE BY assets-src/rider/whose.py of the cuts of whose.mjs (scratch, never committed).', 'status': STATUS, 'quality': PICK['quality'],
              'replay': ride['replay'], 'base': ride['base'], 'browser': ride['browser'], 'drawing': ride['drawing'], 'window': ride['window'],
              'width': ride['width'], 'height': ride['height'], 'boxL': ride['boxL'], 'cut': {'w': w, 'h': h, 'pxPerL': c0['pxPerL']}, 'proved': told,
              'sheet': {'file': f'{PROOF}/{name}', 'bytes': size, 'sha256': hashlib.sha256(open(at(f'{PROOF}/{name}'), 'rb').read()).hexdigest()}}
    json.dump(record, open(at(RECORD), 'w'), indent=1)
    open(at(RECORD), 'a').write('\n')
    print(f'{name}: {size} bytes; ' + '; '.join(f'step {t["step"]} {s["tag"]}: {s["pixelsThatDifferFromTheWhole"]} px' for t in told for s in t['stills']))


main()
