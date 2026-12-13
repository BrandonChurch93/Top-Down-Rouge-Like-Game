"""THE SHEET `the knight's flash at a hit in the data's HitFlash_rgb, before and after` (the mapper's row O1889; the
lead's kp9 of Dec 9, 2026, 10:00 PM MT; kit/addenda/047-a-hits-pulse-is-warm-white.md, rule 4: `The knight is not
ruled here. His own flash at a hit stays as it is built until a sheet of his shows it in this colour`).

Made of the cuts of hit-colour.mjs (scratch, never committed), run once on the tree before the change and once on
the tree with it: the game's own picture, cut round him at the game's own pixels, in each of the picks' windows and
under each of the picks' values of Flashing: the step before his first hit of the stored ride, and the step of it
on the tree before and on the tree after.

THE SCRIPT PROVES what it sets side by side, and stops otherwise: the two trees' painters are not the same file;
the step before the hit is the same picture on both trees (nothing but the hit's shape changed); the step of the
hit differs between the trees; with Flashing on the tree before holds pixels of pure white and none of the data's
colour, the tree after holds pixels of the data's colour and none of pure white; and the sheet is not over the
picks' most bytes. The colour is READ from src/data/settings.json by its name and typed nowhere here; each count
says the colour it read (rule 7 of the addendum). The record: proof/hit-colour.json.

  node assets-src/rider/hit-colour.mjs --tag before      (on the tree before)
  node assets-src/rider/hit-colour.mjs --tag after       (on the tree after)
  python3 assets-src/rider/hit-colour.py

THE TWO SHEETS MORE (the lead's kp12 of Dec 9, 2026, 11:04 PM MT: `make the sheet of the flash on the iPad and the
sideways phone and under Flashing off, from the games own pictures, no take`), of the driver's second run:

  node assets-src/rider/hit-colour.mjs --tag before --set more      (on the tree before)
  node assets-src/rider/hit-colour.mjs --tag after --set more       (on the tree after)
  python3 assets-src/rider/hit-colour.py more       (the iPad and the sideways phone, Flashing on and reduced)
  python3 assets-src/rider/hit-colour.py off        (Flashing off, the four windows)

WITH FLASHING OFF no shape is laid, so the change of the colour may change nothing: there the script proves that
the step of the hit is THE SAME PICTURE on both trees (and stops if it is not), that it is not the picture of the
step before it (the hit is told by something), and lays it once, not twice: nothing is set beside itself.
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
PICK = json.load(open(os.path.join(ROOT, 'assets-src/rider/hit-colour.json')))
PROOF = 'assets-src/rider/proof'
NAME = 'HitFlash_rgb'
STATUS = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, '
          'listed on a store or given a copyright line before Brandon\'s word in writing.')
PAPER = tuple(bytes.fromhex(PICK['paper']))
INK = tuple(bytes.fromhex(PICK['ink']))
PURE = (255, 255, 255)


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


def main(which):
    word, rgb = colour()
    if which == 'first':
        cuts, what, record_name = '%s', 'computer and upright phone', 'hit-colour.json'
        wanted = [{'window': w, 'flashing': PICK['flashing']} for w in PICK['windows']]
    else:
        if which not in PICK['sheets']:
            raise SystemExit(f'the picks hold no sheet {which}')
        cuts, what, record_name = 'more-%s', PICK['sheets'][which]['what'], PICK['sheets'][which]['record']
        wanted = PICK['sheets'][which]['rows']
    CUTS = 'out/work/rider/hit-colour/' + cuts
    RECORD = f'{PROOF}/{record_name}'
    only_off = all(f == 'off' for r in wanted for f in r['flashing'])
    rides = {tag: json.load(open(at(CUTS % tag + '/ride.json'))) for tag in ('before', 'after')}
    if rides['before']['painterSha256'] == rides['after']['painterSha256']:
        raise SystemExit('the two trees hold the same src/world/rider/index.ts: the sheet would set a thing beside itself')
    shot = lambda tag, key, flashing, what: next(s for s in rides[tag]['shots'] if s['window'] == key and s['flashing'] == flashing and s['what'] == what)
    load = lambda tag, s: Image.open(at(CUTS % tag + '/' + s['file'])).convert('RGB')
    names = {'wide': 'COMPUTER', 'ipad': 'IPAD', 'phoneUpright': 'UPRIGHT PHONE', 'phoneSideways': 'SIDEWAYS PHONE'}
    pad, gap, line, small = PICK['pad'], PICK['gap'], PICK['line'], PICK['small']
    f_title, f_text, f_bold, f_small = font(PICK['title'], True), font(PICK['type']), font(PICK['type'], True), font(small)
    blocks, told = [], []
    for want in wanted:
        key = want['window']
        rows = []
        for flashing in want['flashing']:
            sb, sa = shot('before', key, flashing, 'still'), shot('after', key, flashing, 'still')
            hb, ha = shot('before', key, flashing, 'hit'), shot('after', key, flashing, 'hit')
            if hb['step'] != ha['step'] or hb['tick'] != ha['tick']:
                raise SystemExit(f'{key} {flashing}: the two trees\' hits are not on the same step')
            still_b, still_a, hit_b, hit_a = load('before', sb), load('after', sa), load('before', hb), load('after', ha)
            if differ(still_b, still_a) != 0:
                raise SystemExit(f'{key} {flashing}: the step before the hit differs between the trees: more than the hit\'s shape changed')
            d_hit, d_before, d_after = differ(hit_b, hit_a), differ(still_b, hit_b), differ(still_a, hit_a)
            if flashing == 'off' and d_hit != 0:
                raise SystemExit(f'{key} off: {d_hit} px of the hit differ between the trees: with Flashing off no shape is laid, and the colour changed the picture')
            if flashing != 'off' and d_hit == 0:
                raise SystemExit(f'{key} {flashing}: the hit is the same picture on both trees: the sheet would set a thing beside itself')
            if d_before == 0 or d_after == 0:
                raise SystemExit(f'{key} {flashing}: the step of the hit is the picture of the step before it')
            fact = {'window': key, 'flashing': flashing, 'flashingBy': ha['flashingBy'], 'step': ha['step'], 'tick': ha['tick'], 'key': ha['state'],
                    'pixelsThatDifferBetweenTheTrees': d_hit, 'pixelsTheHitChangedBefore': d_before, 'pixelsTheHitChangedAfter': d_after,
                    'colourRead': word, 'pureWhite': '#FFFFFF',
                    'before': {'pureWhitePx': count(hit_b, PURE), 'dataColourPx': count(hit_b, rgb), 'sha256': hb['sha256']},
                    'after': {'pureWhitePx': count(hit_a, PURE), 'dataColourPx': count(hit_a, rgb), 'sha256': ha['sha256']}}
            if flashing == 'on':
                if not (fact['before']['pureWhitePx'] > 0 and fact['before']['dataColourPx'] == 0):
                    raise SystemExit(f'{key}: Flashing on, the tree before: {fact["before"]}')
                if not (fact['after']['dataColourPx'] > 0 and fact['after']['pureWhitePx'] == 0):
                    raise SystemExit(f'{key}: Flashing on, the tree after: {fact["after"]}')
            told.append(fact)
            if flashing == 'off':
                cells = [
                    (still_a, [f'step {sa["step"]}: the step before the hit', 'the same picture on both trees', f'key {sa["state"]}']),
                    (hit_a, [f'step {ha["step"]}: THE HIT, the same picture on both trees', f'{d_after} px differ from the step before it', f'{fact["after"]["pureWhitePx"]} px of #FFFFFF, {fact["after"]["dataColourPx"]} px of {word}']),
                ]
                rows.append((f'Flashing off (given by: {ha["flashingBy"]}): NO SHAPE IS LAID; 0 px differ between the two trees on the step of the hit', cells))
                continue
            cells = [
                (still_a, [f'step {sa["step"]}: the step before the hit', 'the same picture on both trees', f'key {sa["state"]}']),
                (hit_b, [f'step {hb["step"]}: THE HIT, BEFORE', f'{fact["before"]["pureWhitePx"]} px of #FFFFFF', f'{fact["before"]["dataColourPx"]} px of {word}']),
                (hit_a, [f'step {ha["step"]}: THE HIT, AFTER', f'{fact["after"]["pureWhitePx"]} px of #FFFFFF', f'{fact["after"]["dataColourPx"]} px of {word}']),
            ]
            rows.append((f'Flashing {flashing} (given by: {ha["flashingBy"]}): {d_hit} px differ between the two trees on the step of the hit', cells))
        s = shot('after', key, want['flashing'][0], 'hit')
        blocks.append((key, s, rows))
    after, before = rides['after'], rides['before']
    head_off = [
        'Every cell is ONE STEP OF THE GAME, cut from the game\'s own picture in that window: a pixel of the game is a pixel of this sheet.',
        f'BY THE RULES AND THE SCENE, nothing by the page\'s hand but the value of Flashing: the stored ride {os.path.basename(after["replay"])} as it is stored, to his first hit.',
        f'WITH FLASHING OFF NO SHAPE OF THE HIT IS LAID, so the change of its colour to the data\'s {NAME}, {word}, changes nothing here:',
        'the script proves the step of the hit is the same picture on the tree before the change and on the tree with it, and lays it once.',
        'What tells the hit with Flashing off is what told it before: the outline and the recoil. Not changed by this change; shown for Brandon\'s eye.',
        f'The pack: the game\'s own ({after["base"]}). The browser: {after["browser"]}, drawn by {after["drawing"]}.',
    ]
    head = head_off if only_off else [
        'Every cell is ONE STEP OF THE GAME, cut from the game\'s own picture in that window: a pixel of the game is a pixel of this sheet.',
        f'BY THE RULES AND THE SCENE, nothing by the page\'s hand but the value of Flashing: the stored ride {os.path.basename(after["replay"])} as it is stored, to his first hit.',
        f'BEFORE: the painter as it was (pure white). AFTER: the shape of the hit laid in the data\'s {NAME}, {word} (read from src/data/settings.json),',
        'the colour every foe\'s pulse is laid in. Whole with Flashing on, at the painter\'s cap with reduced; with off no shape is laid, as before'
        + (' (not shown).' if which == 'first' else ' (its own sheet).'),
        'A WORKING PICK of the knight\'s painter, BRANDON\'S TO REFUSE: one line of src/world/rider/index.ts (riderPlan, `flashRgb`) sets it back.',
        f'The pack: the game\'s own ({after["base"]}). The browser: {after["browser"]}, drawn by {after["drawing"]}.',
    ]
    foot = [STATUS]
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    title = ('Dusk Knight: the knight at a hit with Flashing off, the same before and after the data\'s colour, DRAWN BY THE GAME, at true size' if only_off
             else 'Dusk Knight: the knight\'s flash at a hit in the data\'s colour, before and after, DRAWN BY THE GAME, at true size')
    widths, heights = [], []
    for key, s, rows in blocks:
        most_cells = max(len(r[1]) for r in rows)
        widths.append(most_cells * s['w'] + (most_cells - 1) * gap)
        heights.append(line + pad + len(rows) * (line + s['h'] + 3 * (small + 4) + pad))
    text_w = max(probe.textlength(t, font=f_text) for t in head + foot + [r[0] for b in blocks for r in b[2]])
    W = int(2 * pad + max(max(widths), text_w, probe.textlength(title, font=f_title)))
    H = pad + PICK['title'] + pad + len(head) * line + pad + sum(heights) + len(foot) * line + pad
    sheet = Image.new('RGB', (W, H), PAPER)
    draw = ImageDraw.Draw(sheet)
    y = pad
    draw.text((pad, y), title, font=f_title, fill=INK)
    y += PICK['title'] + pad
    for t in head:
        draw.text((pad, y), t, font=f_text, fill=INK)
        y += line
    y += pad
    for key, s, rows in blocks:
        draw.text((pad, y), f'{names[key]} ({s["name"]}, {s["width"]}x{s["height"]}): {s["pxPerL"]:.1f} px of the game a L; a cell {s["w"]}x{s["h"]} px; the field: {s["field"]}', font=f_bold, fill=INK)
        y += line + pad
        for name, cells in rows:
            draw.text((pad, y), name, font=f_text, fill=INK)
            y += line
            for i, (picture, lines) in enumerate(cells):
                x = pad + i * (s['w'] + gap)
                sheet.paste(picture, (x, y))
                for j, t in enumerate(lines):
                    draw.text((x, y + s['h'] + 2 + j * (small + 4)), t, font=f_small, fill=INK)
            y += s['h'] + 3 * (small + 4) + pad
    for t in foot:
        draw.text((pad, y), t, font=f_text, fill=INK)
        y += line
    stem = (f'Dusk Knight - the knight at a hit {what}, the same before and after the colour of the data' if only_off
            else f'Dusk Knight - the flash of the knight at a hit in the colour of the data, before and after, {what}')
    for old in os.listdir(at(PROOF)):
        if old.startswith(stem + ' - '):
            _removes_nothing(at(f'{PROOF}/{old}'))
    name = f'{stem} - {W}x{H}.jpg'
    sheet.save(at(f'{PROOF}/{name}'), quality=PICK['quality'])
    size = os.path.getsize(at(f'{PROOF}/{name}'))
    if size > PICK['most']:
        _removes_nothing(at(f'{PROOF}/{name}'))
        raise SystemExit(f'the sheet is {size} bytes, over the most of {PICK["most"]}')
    record = {'note': 'MADE BY assets-src/rider/hit-colour.py of the cuts of hit-colour.mjs (scratch, never committed).', 'status': STATUS, 'quality': PICK['quality'],
              'colourName': NAME, 'colourRead': word, 'replay': after['replay'], 'base': after['base'], 'browser': after['browser'], 'drawing': after['drawing'], 'boxL': after['boxL'],
              'painterSha256': {'before': before['painterSha256'], 'after': after['painterSha256']}, 'proved': told,
              'sheet': {'file': f'{PROOF}/{name}', 'bytes': size, 'sha256': hashlib.sha256(open(at(f'{PROOF}/{name}'), 'rb').read()).hexdigest()}}
    json.dump(record, open(at(RECORD), 'w'), indent=1)
    open(at(RECORD), 'a').write('\n')
    print(f'{name}: {size} bytes; ' + '; '.join(f'{t["window"]} {t["flashing"]}: {t["pixelsThatDifferBetweenTheTrees"]} px differ' for t in told))


main(sys.argv[1] if len(sys.argv) > 1 else 'first')
