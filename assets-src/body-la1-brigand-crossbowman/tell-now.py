"""THE SHEET `the Brigand Crossbowman's tell as the game draws it today` (the mapper's row O1551; the lead's KP14 of
Dec 10, 2026, 1:08 AM MT).

Made of the cuts of tell-now.mjs (scratch, never committed): the game's own picture of the stored ride, cut round him
at the game's own pixels on every step on which the game lays the last key of his wind-up (the plan's W3:
game-plan/ENEMIES-behaviours.md l.246, `W3 holds the straight aiming silhouette, sight glint at the origin`).

THE SCRIPT PROVES what it says, and stops otherwise: on every such step the key is in the scene's list of the cut;
NO SHAPE LAID BY CODE meets the square round his sight's place (release.json of this folder; a glint by code would be
shapes there), and it tells every picture that does, by the name its pack gives it; the stills it sets side by side
differ from each other, and it says in how many pixels. The record: proof/tell-now.json.

  node assets-src/body-la1-brigand-crossbowman/tell-now.mjs
  python3 assets-src/body-la1-brigand-crossbowman/tell-now.py
  python3 assets-src/body-la1-brigand-crossbowman/tell-now.py --after

`--after`, FOR THE TREE THAT LAYS THE GLINT (the lead's kp15 of Dec 10, 2026, 1:40 AM MT: the bodies' builder calls
`sightGlint` at this place): the proof is turned round. The script stops unless shapes laid by code meet the square
round his sight's place on the last step of the key in every window, tells their count step by step, and writes a
sheet and a record of their own names (`... with the sight glint laid ...`, proof/tell-after.json), so the before
stands beside it untouched.
"""
import hashlib
import json
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
REGULAR = 'body-la1-brigand-crossbowman'
# `--part <a part's folder>` (Dec 11, 2026, for the tougher form): the picks, the points, the keys' rule and the proof
# folder are that part's, the cuts those of the driver run with the same word. Without it all is the regular's.
NAME = sys.argv[sys.argv.index('--part') + 1] if '--part' in sys.argv[1:] else REGULAR
PART = f'assets-src/{NAME}'
PICK = json.load(open(os.path.join(ROOT, f'{PART}/tell-now.json')))
POINTS = json.load(open(os.path.join(ROOT, f'{PART}/release.json')))
KEYS = json.load(open(os.path.join(ROOT, f'{PART}/keys.json')))
CUTS = 'out/work/crossbowman/tell-now' if NAME == REGULAR else f'out/work/crossbowman/tell-now-{NAME}'
# How the sheet calls him: a word of the part's picks (`who`), the regular's name without it.
WHO = PICK.get('who', 'Brigand Crossbowman')
PROOF = f'{PART}/proof'
AFTER = '--after' in sys.argv[1:]
RECORD = f'{PROOF}/tell-after.json' if AFTER else f'{PROOF}/tell-now.json'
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
    return diff.histogram()[255]


def red_near(picture, x, y, r, side):
    """The pixels within r of that place that are the quarrel head's red, by the body's own rule (keys.json, dangerCue):
    how many, and where their middle lies from the place, in pixels: behind it (against his facing) and above it."""
    least, over = KEYS['dangerCue']['red']['atLeast'], KEYS['dangerCue']['red']['overGreenAndBlue']
    found = []
    for py in range(int(y - r), int(y + r) + 1):
        for px in range(int(x - r), int(x + r) + 1):
            if 0 <= px < picture.width and 0 <= py < picture.height and (px + 0.5 - x) ** 2 + (py + 0.5 - y) ** 2 <= r * r:
                cr, cg, cb = picture.getpixel((px, py))
                if cr >= least and cr - cg >= over and cr - cb >= over:
                    found.append((px + 0.5, py + 0.5))
    if not found:
        return 0, None, None
    cx, cy = sum(p[0] for p in found) / len(found), sum(p[1] for p in found) / len(found)
    return len(found), round((x - cx) * side, 1), round(y - cy, 1)


def main():
    ride = json.load(open(at(f'{CUTS}/laid.json')))
    key = ride['key']
    pad, gap, line, small, big = PICK['pad'], PICK['gap'], PICK['line'], PICK['small'], PICK['big']
    f_title, f_text, f_bold, f_small = font(PICK['title'], True), font(PICK['type']), font(PICK['type'], True), font(small)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    rows, told = [], []
    for win in ride['windows']:
        steps = win['steps']
        facts = []
        for s in steps:
            c = s['cut']
            side = -1 if s['key']['mirrored'] else 1
            # his sight's place on the cut: the point his key is laid at, the sight's place of release.json from it
            sx = s['key']['ox'] - c['x'] + side * POINTS['sight_forward_L'] * c['pxPerL']
            sy = s['key']['oy'] - c['y'] - POINTS['sight_up_L'] * c['pxPerL']
            r = PICK['nearL'] * c['pxPerL']
            if not any(l['name'] == key for l in s['laid']):
                raise SystemExit(f'{win["window"]}, step {s["step"]}: {key} is not in the scene\'s list of the cut')
            meets = [l for l in s['laid'] if l['x'] - c['x'] < sx + r and l['x'] - c['x'] + l['w'] > sx - r and l['y'] - c['y'] < sy + r and l['y'] - c['y'] + l['h'] > sy - r]
            # a shape drawn by code that is smaller than the cut (the ground's own backing is larger than the picture)
            shapes = [l for l in meets if l['name'] in (None, 'Graphics') and (l['w'] < c['w'] or l['h'] < c['h'])]
            if shapes and not AFTER:
                raise SystemExit(f'{win["window"]}, step {s["step"]}: {len(shapes)} shapes laid by code meet the square round his sight\'s place: {shapes}; the sheet\'s words do not hold')
            names = {}
            for l in meets:
                if l['name'] not in (None, 'Graphics'):
                    names[l['name']] = names.get(l['name'], 0) + 1
            # THE SIGHT'S PLACE AND HIS QUARREL'S HEAD IN THE GAME'S OWN PICTURE: the red pixels, by the body's own rule of
            # its danger cue, within `headL` of the place laid UNTURNED from the point his key is laid at, and where
            # their middle lies from it (told on every step; held on the window below). The game leans the key back
            # in his wind-up (src/world/bodies/clip.ts, the wind-up's `tilt`; regular.ts lays the picture turned
            # about his feet), so the head stands a little behind and above the unturned place.
            reds, behind, above = red_near(Image.open(at(f'{CUTS}/{s["png"]}')).convert('RGB'), sx, sy, PICK['headL'] * c['pxPerL'], side)
            facts.append({'step': s['step'], 'tick': s['tick'], 'redOfHisQuarrelHeadWithinHeadLOfHisSight': reds, 'itsMiddleBehindTheSightPx': behind, 'itsMiddleAboveTheSightPx': above, 'laidInTheCut': len(s['laid']), 'sightOnTheCutPx': [round(sx, 1), round(sy, 1)], 'mirrored': s['key']['mirrored'],
                          'shapesByCodeInTheCutSmallerThanIt': len([l for l in s['laid'] if l['name'] in (None, 'Graphics') and (l['w'] < c['w'] or l['h'] < c['h'])]),
                          'shapesByCodeAtHisSight': len(shapes), 'picturesAtHisSight': names, 'nearestFoeByTheRules': s['key']['foe']})
        if AFTER and not facts[-1]['shapesByCodeAtHisSight']:
            raise SystemExit(f'{win["window"]}: --after, and no shape laid by code meets the square round his sight\'s place on the last step of the key: this tree lays no glint there')
        # THE PLACE IS PROVED AGAINST HIS QUARREL on the sheet without the glint alone. With --after the red is TOLD and
        # stops nothing (MEASURED Dec 11, 2026, on the tree that lays the glint: from the step the shapes are laid on
        # no red of his quarrel's head is left by the place in the computer's and the iPad's window; and a hit's flash
        # or another weapon's light may lie over him on any step of a ride with every weapon).
        ref = None if AFTER else facts[-1]
        if ref and not ref['redOfHisQuarrelHeadWithinHeadLOfHisSight']:
            raise SystemExit(f'{win["window"]}: on the last step no pixel of the quarrel head\'s red lies within {PICK["headL"]} L of his sight\'s place: the place of release.json does not lie by his quarrel in the game\'s picture')
        shown = [steps[0], steps[len(steps) // 2], steps[-1]] if len(steps) >= 3 else steps
        pictures = [Image.open(at(f'{CUTS}/{s["png"]}')).convert('RGB') for s in shown]
        apart = [differ(pictures[i], pictures[i + 1]) for i in range(len(pictures) - 1)]
        if any(px == 0 for px in apart):
            raise SystemExit(f'{win["window"]}: two of the stills set side by side are the same picture: the sheet would set a thing beside itself')
        last = facts[-1]
        told.append({'window': win['window'], 'name': win['name'], 'width': win['width'], 'height': win['height'], 'replay': win.get('replay', ride['replay']), 'ridesWithoutSuchAHold': win.get('ridesWithoutSuchAHold', []), 'level': win['level'], 'field': win['field'], 'sameData': win['sameData'],
                     'pxPerL': steps[0]['cut']['pxPerL'], 'cut': {'w': steps[0]['cut']['w'], 'h': steps[0]['cut']['h']}, 'stepsTheKeyIsLaidOn': [s['step'] for s in steps],
                     'standIns': win['standIns'], 'releaseKeyLaidAtHisPlaceOnTheStepAfter': win['releaseKey'], 'holdsPassedOverThatDidNotComeToHisShot': win.get('passed', []), 'thePlaceProvedOnStep': ref['step'] if ref else None, 'stillsShown': [s['step'] for s in shown], 'pixelsThatDifferBetweenTheStillsShown': apart, 'steps': facts})
        what = ['the first', 'the middle', 'the last'][:len(shown)]
        by_step = {f['step']: f['shapesByCodeAtHisSight'] for f in facts}
        # a cut of a window that shows more ground a pixel is narrower than the long words: the short words then
        fit = lambda picture, long, short: long if probe.textlength(long, font=f_small) <= picture.width else short
        cells = [(p, [f'step {s["step"]}, {w}', f'{len(s["laid"])} laid in the cut', fit(p, f'{by_step[s["step"]]} shapes by code at his sight', f'{by_step[s["step"]]} by code at his sight') if AFTER else 'no shape by code at his sight']) for p, s, w in zip(pictures, shown, what)]
        passed = win.get('passed', [])
        over = f'; passed over, {len(passed)} earlier holds that did not come to his shot' if passed else ''
        its = f' ({os.path.basename(win["replay"])}, {win["level"]})' if isinstance(ride['replay'], list) else ''
        rows.append((f'{win["name"].upper()}, {win["width"]}x{win["height"]}, {steps[0]["cut"]["pxPerL"]:.1f} px a L{its}: the key laid on {len(steps)} steps, {steps[0]["step"]} to {steps[-1]["step"]}, then his release key{over}; at true size, and the last step {big} times',
                     cells, pictures[-1], (last['sightOnTheCutPx'][0], last['sightOnTheCutPx'][1])))
    head_l = PICK['headL']
    lasts = [t['steps'][-1] for t in told]
    spread = '' if AFTER else (f'{min(f["itsMiddleBehindTheSightPx"] for f in lasts)} to {max(f["itsMiddleBehindTheSightPx"] for f in lasts)} px behind and '
                               f'{min(f["itsMiddleAboveTheSightPx"] for f in lasts)} to {max(f["itsMiddleAboveTheSightPx"] for f in lasts)} px above')
    red = ', '.join(f'{t["name"]} {t["steps"][0]["redOfHisQuarrelHeadWithinHeadLOfHisSight"]} and {t["steps"][-1]["redOfHisQuarrelHeadWithinHeadLOfHisSight"]}' for t in told)
    code = ', '.join(f'{t["name"]} {t["steps"][0]["shapesByCodeAtHisSight"]} and {t["steps"][-1]["shapesByCodeAtHisSight"]}' for t in told)
    head = [
        'Every cell is ONE STEP OF THE GAME, cut from the game\'s own picture round the kneeling Crossbowman: at true size a pixel of the game is a pixel of this sheet.',
        (f'BY THE RULES AND THE SCENE: a window the first of the picks\' {len(ride["replay"])} stored rides that shows him so (named in its row), as it is stored, stepped until the game itself lays `{key}`,'
         if isinstance(ride['replay'], list) else
         f'BY THE RULES AND THE SCENE: the stored ride {os.path.basename(ride["replay"])} as it is stored ({ride["windows"][0]["level"]}), stepped until the game itself lays `{key}`,'),
        'the last key of his wind-up (the plan\'s W3), whole on the picture, in a hold that comes to his shot (his release key laid at his place on the step after). No tick is typed.',
        'THE PLAN (game-plan/ENEMIES-behaviours.md l.246): `W3 holds the straight aiming silhouette, sight glint at the origin`; (ENEMIES-rosters.md l.69) for a regular',
        ('`no ground mark ..., the wind-up is the warning`. THIS TREE LAYS SHAPES BY CODE AT HIS SIGHT (the function `sightGlint`, src/world/effects/shots.ts, lays six); whose they are is the tree\'s to say.'
         if AFTER else '`no ground mark ..., the wind-up is the warning`. TODAY NOTHING OF THE GAME LAYS THE GLINT: `sightGlint` (src/world/effects/shots.ts) is called by the effects\' proof page alone.'),
        ('PROVED BY THE SCRIPT: on the last step of the key in every window shapes laid by code meet the square round his sight\'s place (release.json); the record counts them on every step.'
         if AFTER else 'PROVED BY THE SCRIPT on every step shown and not shown: NO SHAPE LAID BY CODE meets the square round his sight\'s place (release.json); the record names what does.'),
        'W3 IS ONE KEY HELD: the three stills of a row differ by the ground that moves under the view and by what passes him; the script proves that they differ and says in how many pixels.',
        f'THE TWO SMALL MARKS outside the enlarged cell, above it and left of it, point at his sight\'s place; nothing is drawn on the game\'s picture. ',
    ] + ([
        f'THE PLACE WAS PROVED AGAINST HIS BARE QUARREL on the regular\'s sheet without the glint ({REGULAR}/proof/tell-now.json); here the red of his quarrel\'s head is TOLD, and stops nothing.',
        f'MEASURED, a window, on the FIRST step of the key and on the LAST: shapes by code at his sight: {code};',
        f'pixels of his quarrel head\'s red (keys.json, dangerCue) within {head_l} L of the place: {red}. A ride with every weapon: a hit\'s flash or a weapon\'s light may lie over him.',
    ] if AFTER else [
        f'PROVED on the last step of each window: red of his quarrel\'s head lies within {head_l} L of that place laid unturned; MEASURED there, its middle lies {spread} it:',
        'the game leans his key back in the wind-up (src/world/bodies/clip.ts, the wind-up\'s `tilt`), so a glint laid at the place must take the same turn about his feet.',
    ]) + [
        f'The pack: the game\'s own ({ride["base"]}). The browser: {ride["browser"]}, drawn by {ride["drawing"]}.',
    ]
    foot = [STATUS]
    title = f'Dusk Knight: the {WHO}\'s tell as this tree draws it, the last key of his wind-up, SHAPES BY CODE LAID AT HIS SIGHT' if AFTER else f'Dusk Knight: the {WHO}\'s tell as the game draws it today, the last key of his wind-up, NO SIGHT GLINT LAID'
    mark = 2 * gap
    widths = [sum(p.width for p, _ in cells) + len(cells) * gap + mark + big_p.width * big for _, cells, big_p, _ in rows]
    text_w = max([probe.textlength(t, font=f_text) for t in head + foot] + [probe.textlength(r[0], font=f_bold) for r in rows])
    W = int(2 * pad + max(max(widths), text_w, probe.textlength(title, font=f_title)))
    H = pad + PICK['title'] + pad + len(head) * line + pad + sum(line + mark + big_p.height * big + pad for _, _, big_p, _ in rows) + len(foot) * line + pad
    sheet = Image.new('RGB', (W, H), PAPER)
    draw = ImageDraw.Draw(sheet)
    y = pad
    draw.text((pad, y), title, font=f_title, fill=INK)
    y += PICK['title'] + pad
    for t in head:
        draw.text((pad, y), t, font=f_text, fill=INK)
        y += line
    y += pad
    for name, cells, big_p, sight in rows:
        draw.text((pad, y), name, font=f_bold, fill=INK)
        y += line + mark
        x = pad
        for picture, lines in cells:
            sheet.paste(picture, (x, y))
            for j, t in enumerate(lines):
                if probe.textlength(t, font=f_small) > picture.width:
                    raise SystemExit(f'a line under a cell is wider than the cell: {t}')
                draw.text((x, y + picture.height + 2 + j * (small + 4)), t, font=f_small, fill=INK)
            x += picture.width + gap
        x += mark
        sheet.paste(big_p.resize((big_p.width * big, big_p.height * big), Image.NEAREST), (x, y))
        # the two marks outside the enlarged cell: above it at the sight's x, left of it at the sight's y
        mx, my = x + int(round(sight[0] * big)), y + int(round(sight[1] * big))
        draw.polygon([(mx - gap, y - mark), (mx + gap, y - mark), (mx, y - 2)], fill=INK)
        draw.polygon([(x - mark, my - gap), (x - mark, my + gap), (x - 2, my)], fill=INK)
        y += big_p.height * big + pad
    for t in foot:
        draw.text((pad, y), t, font=f_text, fill=INK)
        y += line
    which = 'the four windows' if len(told) == 4 else ', '.join(t['name'] for t in told)
    stem = (f'Dusk Knight - {WHO}, his tell as this tree draws it, the last key of his wind-up with the sight glint laid, {which}' if AFTER
            else f'Dusk Knight - {WHO}, his tell as the game draws it today, the last key of his wind-up with no sight glint laid, {which}')
    os.makedirs(at(PROOF), exist_ok=True)
    for old in os.listdir(at(PROOF)):
        if old.startswith(stem + ' - '):
            _removes_nothing(at(f'{PROOF}/{old}'))
    name = f'{stem} - {W}x{H}.jpg'
    sheet.save(at(f'{PROOF}/{name}'), quality=PICK['quality'])
    size = os.path.getsize(at(f'{PROOF}/{name}'))
    if size > PICK['most']:
        _removes_nothing(at(f'{PROOF}/{name}'))
        raise SystemExit(f'the sheet is {size} bytes, over the most of {PICK["most"]}')
    record = {'note': f'MADE BY {PART}/tell-now.py of the cuts of tell-now.mjs (scratch, never committed).', 'status': STATUS, 'quality': PICK['quality'],
              'replay': ride['replay'], 'rides': ride['rides'], 'base': ride['base'], 'browser': ride['browser'], 'drawing': ride['drawing'], 'key': key,
              'sight': {'forward_L': POINTS['sight_forward_L'], 'up_L': POINTS['sight_up_L'], 'from': f'{PART}/release.json', 'squareL': PICK['nearL']},
              'boxL': PICK['boxL'], 'proved': told,
              'sheet': {'file': f'{PROOF}/{name}', 'bytes': size, 'sha256': hashlib.sha256(open(at(f'{PROOF}/{name}'), 'rb').read()).hexdigest()}}
    json.dump(record, open(at(RECORD), 'w'), indent=1)
    open(at(RECORD), 'a').write('\n')
    print(f'{PROOF}/{name}: {size} bytes')
    for t in told:
        t = dict(t, redAStep=[(f['redOfHisQuarrelHeadWithinHeadLOfHisSight'], f['itsMiddleBehindTheSightPx'], f['itsMiddleAboveTheSightPx']) for f in t['steps']])
        print(f'{t["window"]}: the key laid on steps {t["stepsTheKeyIsLaidOn"][0]} to {t["stepsTheKeyIsLaidOn"][-1]} ({len(t["stepsTheKeyIsLaidOn"])}); shown {t["stillsShown"]}, {t["pixelsThatDifferBetweenTheStillsShown"]} px differ; red of the quarrel head by his sight, a step (pixels, px behind, px above): {t["redAStep"]}; shapes by code at his sight, a step: {[f["shapesByCodeAtHisSight"] for f in t["steps"]]}; pictures there on the last: {t["steps"][-1]["picturesAtHisSight"]}')


if __name__ == '__main__':
    main()
