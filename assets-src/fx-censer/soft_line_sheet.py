#!/usr/bin/env python3
"""O1036, THE CENSER'S CURLS WITH A SOFTER LINE: a sheet, NOTHING BUILT, NO TAKE (the lead's order of Dec 8, 2026, 10:35 AM MT, (2): "the
curls own picture with a softer line, by the cuts script alone, two or three strengths of the line beside todays, on the darkest floor and
the palest paving, computer and upright phone, at the cap and at 0.45, cuts at true size").

    bash assets-src/fx-censer/soft_line_stills.sh      (the cuts of the stills, one ride at a time)
    DK_MAIN=<main> DK_HEAD=<this tree's head> [DK_LOOK=1] python3 -u assets-src/fx-censer/soft_line_sheet.py
    DK_LOOK=1: the sheets to /tmp/dg/sl_look, no proof file.

OF THE GAME in every cut: the built game, its rider, its floor, the smoke's painter, the scene's cap. NOT OF THE GAME: the softer-line
pieces (soft_line_cut.py, from the cut's own piece of the kept take) standing in a copy of the pack (soft_line_packs.py), and the strength
0.45 (the dev page's hand: still.mjs, --groundas; the setting is in no file of src/data).

THE SCRIPT PROVES ON THE CUTS OF THE STILLS THEMSELVES, and stops where one fails, before a sheet is written:
  (1) THE RIDE IS ONE: the floor with no ground look is equal pixel for pixel in all the rides of a case (the four packs), so that what
      differs between two columns is the curls' picture and nothing else;
  (2) today's column is the game's own: drawn from the game's pack, and the page's hand at the cap's own strength draws the game's still
      pixel for pixel (every column: the page's hand at the cap against that ride's own still);
  (3) the strengths are READ BACK FROM THE DRAWN TREE (dev.ts, groundShown): the cap and the stronger, each brought down to a whole step of
      a screen's channel; AND ON THE DRAWN PICTURE: the stronger still's smoke over the cap's, px by px where the cap's is plain,
      must be the stronger shown over the cap shown (within 0.03);
  (4) every cut set beside another differs from it: each softer line from today's at both strengths, and the cap from the stronger for
      every line; the px that differ are counted;
  (5) THE LINE, MEASURED ON THE STILL: the px the smoke DARKENS the bare floor by SEEN steps or more (the ink's px) and the deepest such
      step; both must fall with every softer line, at both strengths; and a px a softer line changes where today's changes none is a rounding of one step of the channel, no more (no paint is added);
  (6) the smoke lies within the Censer's circle about the place the scene lists it at, for every line: 0 px beyond it.
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
WORK = ROOT / 'out/work'
MAIL = WORK / 'mail'
PROOF = HERE / 'proof'
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
LOOK = os.environ.get('DK_LOOK', '') == '1'
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
SETTINGS = json.loads((ROOT / 'src/data/settings.json').read_text())
CAP = SETTINGS['weapon_ground_alpha_max']['value']
WHOLE = 255            # a screen's channel, a fact of the screen
SEEN = 8               # PICK: a change of a channel an eye catches (as on the wings' sheets)
RIM = 3                # PICK: px beyond the Censer's circle a soft edge's last px may lie
SHOWN_L = {'wide': (3.0, 3.0), 'phoneUpright': (3.0, 2.2)}   # PICK: L across and down of a cut on the sheet (the phone's is the ring's upper part with the knight: a sheet is 3,000,000 B at most)
CAP_B = 3_000_000
LINES = ['100', '066', '033', '000']
FLOORS = [('p', 'the palest paving'), ('d', 'the darkest floor')]
WINDOWS = [('wide', 'THE COMPUTER', 'computer'), ('phoneUpright', 'THE UPRIGHT PHONE', 'upright phone')]
BG, INK, DIM, WARM = (16, 16, 20), (236, 236, 240), (168, 168, 178), (255, 214, 130)


def die(msg):
    print(f'soft line sheet: STOPPED: {msg}', file=sys.stderr)
    sys.exit(1)


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def load(p):
    return np.asarray(Image.open(p).convert('RGB')).astype(np.int32)


def diff(a, b):
    return np.abs(a - b).max(axis=2)


def one_case(floor, window):
    d = WORK / f'sl_{floor}_{window}'
    rides = {}
    for line in LINES:
        f = d / f'line{line}.json'
        if not f.exists():
            die(f'no stills of {floor} {window}, line {line}')
        s = json.loads(f.read_text())
        s['px'] = {k: load(d / v) for k, v in s['cuts'].items()}
        rides[line] = s
    first = rides['100']
    L = first['pxPerL']
    cap_key = f'ground{round(CAP * 100)}'
    strong_key = sorted((k for k in first['px'] if k.startswith('ground')), key=lambda k: int(k[6:]))[-1]
    strong = [t['asked'] for t in first['groundAs'] if f"ground{round(t['asked'] * 100)}" == strong_key][0]
    if strong_key == cap_key or 'ground0' not in first['px'] or cap_key not in first['px']:
        die(f'{floor} {window}: the twins are {sorted(first["px"])}')
    if 'public/assets' != first['pack']:
        die(f'{floor} {window}: today\'s column is drawn from {first["pack"]}, the game\'s own pack wanted')
    out = {'floor': floor, 'window': window, 'tick': first['tick'], 'pxPerL': L, 'stronger': strong, 'box': first['box'],
           'riderHurt': first['riderHurt'], 'bodiesInTheCut': first['bodiesInTheCut'], 'gemsInTheCut': first['gemsInTheCut'], 'lines': {}}
    want_cap, want_strong = int(CAP * WHOLE) / WHOLE, int(strong * WHOLE + 1e-9) / WHOLE
    h, w = first['px']['ground0'].shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    from_him = np.hypot(xx + first['box'][0] - first['censer']['px'], yy + first['box'][1] - first['censer']['py'])
    beyond_zone = from_him > first['censer']['sizeL'] * L + RIM
    last = None
    for line in LINES:
        s = rides[line]
        if s['tick'] != first['tick'] or s['box'] != first['box'] or s['censer'] != first['censer']:
            die(f'{floor} {window}, line {line}: another tick, cut or place than today\'s ride')
        # (1)
        if (diff(s['px']['ground0'], first['px']['ground0']) > 0).any():
            die(f'{floor} {window}, line {line}: the floor with no ground look is not today\'s ride\'s, pixel for pixel')
        # (2)
        if (diff(s['px']['game'], s['px'][cap_key]) > 0).any():
            die(f'{floor} {window}, line {line}: the page\'s hand at the cap is not the ride\'s own still')
        # (3)
        read = {f"ground{round(t['asked'] * 100)}": t['shownAt'] for t in s['groundAs']}
        if s['groundShownAt'] != [want_cap] or read[cap_key] != [want_cap] or read[strong_key] != [want_strong] or read['ground0'] != [0]:
            die(f'{floor} {window}, line {line}: strengths read back {s["groundShownAt"]}, {read}')
        row = {}
        for name, key in (('cap', cap_key), ('stronger', strong_key)):
            smoke = s['px'][key] - s['px']['ground0']
            changed = np.abs(smoke).max(axis=2)
            darker = (-smoke).max(axis=2)
            # (6)
            beyond = int(((changed > 0) & beyond_zone).sum())
            if beyond:
                die(f'{floor} {window}, line {line}, {name}: {beyond} px of the smoke lie beyond the Censer\'s circle')
            row[name] = {'pxChanged': int((changed > 0).sum()), 'pxChangedBySeen': int((changed >= SEEN).sum()),
                         'pxDarkenedBySeen': int((darker >= SEEN).sum()), 'deepestDarkeningStep': int(darker.max()),
                         'strongestLighteningStep': int(smoke.max()), 'pxBeyondTheCircle': 0}
            # (4)
            if line != '100':
                px = int((diff(s['px'][key], first['px'][key]) > 0).sum())
                if px == 0:
                    die(f'{floor} {window}, line {line}, {name}: equal to today\'s pixel for pixel')
                row[name]['pxThatDifferFromTodays'] = px
                row[name]['pxThatDifferFromTodaysBySeen'] = int((diff(s['px'][key], first['px'][key]) >= SEEN).sum())
            # (5)
            if last is not None:
                was = last[name]
                if row[name]['pxDarkenedBySeen'] >= was['pxDarkenedBySeen'] or row[name]['deepestDarkeningStep'] >= was['deepestDarkeningStep']:
                    die(f'{floor} {window}, line {line}, {name}: the line is no softer on the still than the line before ({row[name]} against {was})')
                # NO PAINT ADDED, on the still: a px the softer line changes and today's does not is a rounding of one step, no more
                todays = np.abs(first['px'][key] - first['px']['ground0']).max(axis=2)
                fresh = (changed > 0) & (todays == 0)
                row[name]['pxChangedWhereTodaysChangesNone'] = int(fresh.sum())
                row[name]['theirDeepestStep'] = int(changed[fresh].max()) if fresh.any() else 0
                if row[name]['theirDeepestStep'] > 1:
                    die(f'{floor} {window}, line {line}, {name}: paint where today\'s lays none, {row[name]["theirDeepestStep"]} steps')
        # (3) ON THE DRAWN PICTURE: the stronger still's smoke over the cap's, px by px where the cap's is plain to read
        a = (s['px'][cap_key] - s['px']['ground0']).astype(float)
        b = (s['px'][strong_key] - s['px']['ground0']).astype(float)
        plain = np.abs(a) >= 20
        drawn = float(np.median(b[plain] / a[plain]))
        asked = want_strong / want_cap
        if abs(drawn - asked) > 0.03:
            die(f'{floor} {window}, line {line}: the stronger smoke is drawn at {drawn:.3f} of the cap\'s, {asked:.3f} wanted')
        row['strongerOverCapDrawn'] = round(drawn, 3)
        row['strongerOverCapWanted'] = round(asked, 3)
        row['channelValuesReadForIt'] = int(plain.sum())
        px = int((diff(s['px'][cap_key], s['px'][strong_key]) > 0).sum())
        if px == 0:
            die(f'{floor} {window}, line {line}: the cap equals the stronger pixel for pixel')
        row['capAgainstStrongerPx'] = px
        row['shownAt'] = {'cap': want_cap, 'stronger': want_strong}
        out['lines'][line] = row
        last = row
    out['proved'] = {'theRideIsOnePxForPx': True, 'thePagesHandAtTheCapIsTheRidesOwnStill': True}
    # the cut shown: about the Censer's middle, SHOWN_L across and down; where it is not the whole circle, its upper part
    sw, sh = int(round(SHOWN_L[window][0] * L)), int(round(SHOWN_L[window][1] * L))
    x0 = (w - sw) // 2
    y0 = (h - int(round(SHOWN_L[window][0] * L))) // 2
    out['shown'] = [first['box'][0] + x0, first['box'][1] + y0, sw, sh]
    cells = {(line, name): rides[line]['px'][key][y0:y0 + sh, x0:x0 + sw] for line in LINES for name, key in (('cap', cap_key), ('stronger', strong_key))}
    for line in LINES[1:]:
        for name in ('cap', 'stronger'):
            if not (diff(cells[(line, name)], cells[('100', name)]) > 0).any():
                die(f'{floor} {window}, line {line}, {name}: the cut shown equals today\'s')
    return out, cells


def wrap(draw, text, fnt, width):
    lines, line = [], ''
    for word in text.split(' '):
        t = (line + ' ' + word).strip()
        if draw.textlength(t, font=fnt) <= width:
            line = t
        else:
            lines.append(line)
            line = word
    lines.append(line)
    return lines


def sheet(fname, wname, m, cells, words, cut_said):
    pad, gap = 22, 10
    f_h, f_b, f_t, f_s = font(21, True), font(15, True), font(14), font(13)
    sw, sh = m['shown'][2], m['shown'][3]
    W = pad * 2 + sw * 4 + gap * 3
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    strong = m['stronger']
    hurt = m['riderHurt'] or {}
    safe = hurt.get('endAt') is not None and m['tick'] < hurt['endAt']
    head = [
        (f_h, INK, f'The Censer\'s curls with a softer line, {wname.lower()}, {fname}: today\'s beside three strengths of the line, at the cap and at {strong}. Nothing built, no take.'),
        (f_t, DIM, f'A SHEET BEFORE ANY BUILD (the keeper\'s row O1036; the lead, Dec 8, 10:35 AM MT, (2)). THE TREE: main {MAIN[:8]} under the effects\' head {HEAD[:8]}; seed 20261202; the page\'s own rider with the Censer alone, tick {m["tick"]} (between two beats, before he meets the bodies{"; he is inside the safe time after a hit" if safe else ""}); the closer view; every cut at 100 percent, {cut_said}.'),
        (f_t, DIM, f'OF THE GAME: the built game, its floor, the smoke\'s painter and the scene\'s cap ({CAP}, shown at {int(CAP * WHOLE) / WHOLE:.3f} of a channel); the first column is the game\'s own still. NOT OF THE GAME: the softer lines, made BY PAINT ALONE from the cut\'s own piece of the kept take (soft_line_cut.py: the ink paled toward the curl\'s own body by the share the line loses, and the outer edge thinned over up to {FEATHER} px of the piece; no pixel moved, none painted in) and laid in a copy of the pack; and the strength {strong} (the dev page\'s hand, shown at {int(strong * WHOLE + 1e-9) / WHOLE:.3f}; MEASURED on these stills: its smoke is drawn at {min(v["strongerOverCapDrawn"] for v in m["lines"].values()):.3f} to {max(v["strongerOverCapDrawn"] for v in m["lines"].values()):.3f} of the cap\'s, {m["lines"]["100"]["strongerOverCapWanted"]:.3f} wanted).'),
        (f_t, DIM, 'THE CURLS ARE INKED BY THE MANAGER\'S WORD (BUILD-37 4: "inked shapes and no fog"): every softer line departs from that word, the last column most.'),
        (f_t, DIM, LINE),
    ]
    foot = [(f_b, INK, 'MY OWN LIST OF FAULTS (by the kinds of kit/FAULTS.md; no picture gets a number), and my pick')] + [(f_t, DIM, t) for t in words]
    def height(block):
        return sum(len(wrap(probe, t, f, W - pad * 2)) * (f.size + 5) + 6 for f, _, t in block)
    cap_h = 17 * 4 + 6
    H = pad + height(head) + 8 + 24 + 2 * (24 + sh + cap_h + 10) + height(foot) + pad
    im = Image.new('RGB', (W, H), BG)
    dr = ImageDraw.Draw(im)
    y = pad
    def block(bl, y):
        for f, col, t in bl:
            for ln in wrap(dr, t, f, W - pad * 2):
                dr.text((pad, y), ln, font=f, fill=col)
                y += f.size + 5
            y += 6
        return y
    y = block(head, y) + 8
    titles = {'100': 'TODAY\'S LINE (the game)', '066': 'THE LINE AT 66 PERCENT', '033': 'THE LINE AT 33 PERCENT', '000': 'NO LINE, the edge thinned'}
    for i, line in enumerate(LINES):
        dr.text((pad + i * (sw + gap), y), titles[line], font=f_b, fill=WARM if line == '100' else INK)
    y += 24
    for name, label in (('cap', f'AT THE CAP AS BUILT ({CAP})'), ('stronger', f'AT {strong}, by the page\'s hand')):
        dr.text((pad, y), label, font=f_b, fill=INK)
        y += 24
        for i, line in enumerate(LINES):
            x = pad + i * (sw + gap)
            im.paste(Image.fromarray(cells[(line, name)].astype(np.uint8)), (x, y))
            r = m['lines'][line][name]
            said = f'MEASURED on the still: floor darkened by {SEEN} steps or more on {r["pxDarkenedBySeen"]} px, {r["deepestDarkeningStep"]} of {WHOLE} at the deepest; paler by {r["strongestLighteningStep"]} at the most.'
            if line != '100':
                said += f' {r["pxThatDifferFromTodays"]} px differ from today\'s.'
            yy = y + sh + 5
            shown = wrap(dr, said, f_s, sw)
            if len(shown) * 17 > cap_h:
                die(f'{fname} {wname}, line {line}, {name}: the words under the cut do not fit ({len(shown)} lines)')
            for ln in shown:
                dr.text((x, yy), ln, font=f_s, fill=DIM)
                yy += 17
        y += sh + cap_h + 10
    block(foot, y)
    return im


def main():
    global FEATHER
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD say the tree')
    said = json.loads((WORK / 'soft_line/soft-line.json').read_text())
    packs = json.loads((WORK / 'soft_line/soft-line-packs.json').read_text())
    FEATHER = said['picks']['FEATHER']
    if [f"{round(x['line'] * 100):03d}" for x in said['lines']] != LINES:
        die(f'the pieces cut are {[x["line"] for x in said["lines"]]}')
    if packs.get('todaysByThisHandIsThePacksFramePxForPx') is not True:
        die('the packs\' script did not prove today\'s frame')
    words = json.loads((HERE / 'soft_line_words.json').read_text()) if (HERE / 'soft_line_words.json').exists() else {}
    measures = {'main': MAIN, 'head': HEAD, 'picks': {'SEEN': SEEN, 'RIM': RIM, 'SHOWN_L': SHOWN_L}, 'read': {'weapon_ground_alpha_max': CAP},
                'pieces': said, 'packs': packs, 'cases': {}, 'sheets': []}
    only = os.environ.get('DK_FLOORS', 'pd')
    for floor, fname in FLOORS:
        if floor not in only:
            continue
        for window, wname, wshort in WINDOWS:
            m, cells = one_case(floor, window)
            measures['cases'][f'{floor} {window}'] = m
            print(f'{floor} {window}: tick {m["tick"]}; ' + '; '.join(f'line {k}: dark px {v["cap"]["pxDarkenedBySeen"]}/{v["stronger"]["pxDarkenedBySeen"]}, deepest {v["cap"]["deepestDarkeningStep"]}/{v["stronger"]["deepestDarkeningStep"]}, paler {v["cap"]["strongestLighteningStep"]}/{v["stronger"]["strongestLighteningStep"]}' for k, v in m['lines'].items()))
            whole = SHOWN_L[window][0] == SHOWN_L[window][1]
            cut_said = 'the whole circle in each' if whole else 'the circle\'s upper part with the knight in each (the whole circle of four lines at two strengths would pass a sheet\'s 3,000,000 B)'
            im = sheet(fname, wname, m, cells, words.get(floor, ['(the faults are written after the sheet is looked at)']), cut_said)
            stem = f'Dusk Knight - The Censers curls with a softer line by paint alone, todays beside three strengths, at the cap and at {m["stronger"]}, {fname}, {wshort} at true size, nothing built, no take - main {MAIN[:8]} under {HEAD[:8]}'
            name = f'{stem} - {im.size[0]}x{im.size[1]}.png'
            if len(name.encode()) > 255:
                die(f'the name is {len(name.encode())} bytes')
            target = Path('/tmp/dg/sl_look') if LOOK else PROOF
            target.mkdir(parents=True, exist_ok=True)
            im.save(target / name, 'PNG', optimize=True)
            size = (target / name).stat().st_size
            if size > CAP_B:
                die(f'{name}: {size} B')
            if not LOOK:
                MAIL.mkdir(parents=True, exist_ok=True)
                (MAIL / name).write_bytes((target / name).read_bytes())
            measures['sheets'].append({'file': name, 'bytes': size, 'px': list(im.size)})
            print(name[-40:], size)
    out = Path('/tmp/dg/sl_look/soft-line-measures.json') if LOOK else PROOF / 'soft-line-measures.json'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(measures, indent=1) + '\n')


main()
