#!/usr/bin/env python3
"""Castellan Vane, THE FOUR SINGLE KEYS AT THE LINE, in THE GAME'S OWN STILLS beside the guard of their phase (the
mapper's row O1705: `a still of the game of each of the four keys beside the guard; then the lead's look`). No take,
nothing cut: the keys as they lie in this tree.

    node assets-src/body-la1-castellan-vane/clip-stills.mjs --clips assets-src/body-la1-castellan-vane/singles.json \
         --windows wide --out out/work/bodies-q4/vane-singles/wide            (and --nopack --windows phoneUpright .../phoneUpright)
    python3 assets-src/body-la1-castellan-vane/singles-sheet.py

THE GAME'S ROW: this script lays no figure in it: it cuts a rectangle out of each still about the place the page itself
gives for his feet (where(), px and py) and sets a card's stills beside its phase's guard on one ground line.
THE BARE ROW under it (the scene's stand-in rider stands over him in the thrust's stills, the meeting rider being the
one he thrusts at): the same keys as the part holds them (keys/<key>.png), the same rectangle about the same feet,
scaled BY THIS SHEET to the still's px a L (Lanczos) on a flat ground of the game cell's mean colour. It is NOT the
game's draw and is named so on the sheet; it is there for the head's size alone. Under each cell: the key,
and for a key the helm's table counts (proof/helm-table.json) its helm against the guard's on the key's own pixels.
IT PROVES BEFORE IT WRITES, and stops with `NOT PROVEN` where one does not hold:
  - each still is the window's size and the key the page says it laid is the key the still is named for;
  - every single key singles.json names is stilled in every window, each after its phase's guard;
  - a cell holds the whole figure (the key's box of keys/index.json, turned by his facing, at the still's px a L),
    or its record says that it meets the window's edge;
  - no two cells of a row are one picture, in the game's row and in the bare row.
JPEG at the kit's quality; a sheet of 3 MB or more is not written.
"""
import glob, importlib.util, io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


LS = load('look_sheet', os.path.join(ROOT, 'assets-src/body-la1-warhorn-herald/look-sheet.py'))
STILLS = 'out/work/bodies-q4/vane-singles'
WINDOWS = {'wide': 'wide window', 'phoneUpright': 'upright phone'}
NAME = "Dusk Knight - Castellan Vane, four single keys whose helm stands over the guard's, the game's own stills beside the guard of their phase"
# ONCE THE KEYS ARE CUT (keys.json, `headOver`, `keys`: the lead's rulings of Dec 6, 2026, 3:17 AM MT) the sheets say so,
# and the bare rows set each key AS IT WAS beside the key as it lies: `WAS` is the hand-in the lead looked at.
NAME_CUT = "Dusk Knight - Castellan Vane, four single keys cut smaller by code to the guard's helm, the game's own stills beside the guard of their phase"
WAS = 'cabd2998f49023946f96ae948e99c562b81051bc'
# ONCE A KEY IS CUT BY ITS BODY'S FACTOR TOO (singles.json, `body`: the pikes' tell 2, whose head is turned so that the
# helm's table holds no factor of it; my pick in the T51 hand-in, the lead's yes of Dec 6, 2026, 4:23 AM MT) the sheets
# name it. `WAS` stays: that hand-in holds every one of these keys as it stood before any cut.
NAME_BODY = "Dusk Knight - Castellan Vane, the single keys cut smaller by code to the guard's helm and the pikes' tell 2 by its body, the game's own stills beside the guard of their phase"
# THE SHEET'S OWN (PICKS, none a number of the game): the floor kept about the figure's box and under his feet, in L;
# the enlargement; the margins; the most bytes of a sheet
PAD_L, BELOW_L, BIG = 0.2, 0.45, 3
M, GAP, GUT, MOST = 30, 18, 12, 3_000_000
DARK = (24, 24, 28)
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def word(k):
    n = k.split('-')
    what = {'guard': 'the guard', 'tell': 'tell', 'strike': 'strike', 'rec': 'recovery', 'recopen': 'open recovery'}[n[-2]]
    return what if n[-2] == 'guard' else f'{what} {n[-1]}'


def main():
    part = json.load(open(os.path.join(HERE, 'part.json'), encoding='utf8'))
    spec = json.load(open(os.path.join(HERE, 'keys.json'), encoding='utf8'))
    say = json.load(open(os.path.join(HERE, 'singles.json'), encoding='utf8'))
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json'), encoding='utf8'))
    table = json.load(open(os.path.join(HERE, 'proof', 'helm-table.json'), encoding='utf8'))
    helm = {k: v for r in table['rows'] for k, v in r.get('each', {}).items()}
    line = table['caughtLine']
    single = say['single']
    by_body = say.get('body', [])
    body = {r['key']: r['bodyOverTheGuard'] for r in json.load(open(os.path.join(HERE, 'proof', 'body-table.json'), encoding='utf8'))['rows']}
    cut = {k: v for row in spec.get('headOver', {}).values() for k, v in row.get('keys', {}).items() if k in single or k in by_body}
    if cut and sorted(cut) != sorted(single + by_body): stop(f'keys.json cuts {sorted(cut)} of the keys singles.json names, not all of them')
    name_of = NAME_BODY if cut and by_body else NAME_CUT if cut else NAME

    def was(path):
        r = subprocess.run(['git', 'show', f'{WAS}:assets-src/body-la1-castellan-vane/{path}'], cwd=ROOT, capture_output=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
        if r.returncode: stop(f'git holds no {path} at {WAS[:8]}')
        return r.stdout
    index_was = json.loads(was('keys/index.json')) if cut else index
    for k in single:
        if k not in helm: stop(f'the helm\'s table holds no factor of {k}')
        if helm[k] < line: stop(f'{k} stands at {helm[k]} in the helm\'s table, under its line {line}')
    for k in by_body:
        if k in helm: stop(f'{k} is named as cut by its body, and the helm\'s table holds a factor of it')
        if k not in body: stop(f'the body\'s table holds no factor of {k}')
    for k, v in cut.items():
        held = helm[k] if k in single else body[k]
        if v != held: stop(f'{k} is cut by {v}, the table holds {held}')
    key_px_a_l = part['size']['px'] / part['size']['L']
    fx, fy = spec['canvas']['footX'], spec['canvas']['footY']
    tree = subprocess.run(['git', 'rev-parse', '--short=8', 'HEAD'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    for old in glob.glob(os.path.join(out, NAME + '*')) + glob.glob(os.path.join(out, NAME_CUT + '*')) + glob.glob(os.path.join(out, NAME_BODY + '*')): _removes_nothing(old)
    record = dict(made_by='singles-sheet.py', stillsBy='clip-stills.mjs --clips singles.json', tree=tree, single=single, body=by_body, cutBy=cut, was=WAS if cut else None, tablesLine=line, helmOverTheGuard={k: helm[k] for k in single}, bodyOverTheGuard={k: body[k] for k in by_body}, windows={}, sheets=[])

    def strip(cs, labels, times):
        """the cells side by side on one ground line, each with its words under it"""
        high_of = max(c.height for c in cs)
        widths = [max(c.width * times, int(max(probe.textlength(l, font=f_s) for l in lab)) + 4) for c, lab in zip(cs, labels)]
        s = Image.new('RGB', (sum(widths) + (len(cs) - 1) * GUT, high_of * times + 6 + 20 * max(len(l) for l in labels)), DARK); d = ImageDraw.Draw(s); x = 0
        for c, lab, w in zip(cs, labels, widths):
            s.paste(c.resize((c.width * times, c.height * times), Image.NEAREST), (x, (high_of - c.height) * times))
            for i, l in enumerate(lab): d.text((x, high_of * times + 6 + 20 * i), l, font=f_s, fill=(255, 214, 120) if i == 0 and lab[0].startswith(('SINGLE', 'CUT')) else (210, 210, 210))
            x += w + GUT
        return s

    def page(title, says, blocks, foot, least=1500):
        wide = max(2 * M + max(b[1].width for b in blocks), least)
        title_l = LS.wrap(probe, title, f_t, wide - 2 * M)
        says_l = [l for para in says for l in LS.wrap(probe, para, f_b, wide - 2 * M) + ['']]
        foot_l = [l for para in foot for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
        high = M + len(title_l) * 38 + 8 + len(says_l) * 24 + sum(26 + b[1].height + GAP for b in blocks) + len(foot_l) * 20 + M
        s = Image.new('RGB', (wide, high), DARK); d = ImageDraw.Draw(s); y = M
        for l in title_l: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
        y += 8
        for l in says_l: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
        for label, pic in blocks:
            d.text((M, y), label, font=f_h, fill=(255, 214, 120)); s.paste(pic, (M, y + 26)); y += 26 + pic.height + GAP
        for l in foot_l: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
        return s

    for window, wword in WINDOWS.items():
        p = os.path.join(ROOT, STILLS, window, 'CLIPS.json')
        if not os.path.exists(p): stop(f'no stills of {window}: run clip-stills.mjs (the head of this file)')
        ride = json.load(open(p, encoding='utf8'))
        if ride['clips'] != say['clips']: stop(f'{window}: the ride was not made with singles.json as it lies')
        rows, facts, seen = [], [], []
        for clip in say['clips']:
            st = [s for s in ride['stills'] if s['clip'] == clip['name']]
            st = st[:1] + sorted(st[1:], key=lambda s: s['tick'])   # the guard, then the keys in the order they were played
            keys = [s['at']['key'] for s in st]
            if not keys or keys[0] != clip['guard'] or any(k not in keys for k in clip['keys']): stop(f"{window}: the stills of {clip['name']} are {keys}")
            cells, labels, bare, bare_was = [], [], [], []
            for s in st:
                n = s['at']['key']
                if n not in os.path.basename(s['file']): stop(f"{window}: {s['file']} holds the key {n}")
                per = s['at']['pxPerL']; f = per / key_px_a_l; face = s['at']['facing']
                bx, by, bw, bh = index['keys'][n]['box']
                l, r = fx - bx, bx + bw - fx
                if face < 0: l, r = r, l
                px, py = s['at']['px'], s['at']['py']
                rect = (round(px - l * f - PAD_L * per), round(py - (fy - by) * f - PAD_L * per), round(px + r * f + PAD_L * per), round(py + BELOW_L * per))
                clipped = rect[0] < 0 or rect[1] < 0 or rect[2] > s['width'] or rect[3] > s['height']
                rect = (max(rect[0], 0), max(rect[1], 0), min(rect[2], s['width']), min(rect[3], s['height']))
                im = Image.open(os.path.join(ROOT, s['file'])).convert('RGB')
                if im.size != (s['width'], s['height']): stop(f'{window} {n}: the still is not the window')
                cell = im.crop(rect)
                for other, o in zip(cells, keys):
                    if other.size == cell.size and not np.any(np.asarray(other) != np.asarray(cell)): stop(f'{window}: the cells of {o} and {n} are one picture')
                cells.append(cell)
                # the bare key about the same feet: the rectangle that holds the key as it was and as it lies
                def rect_of(box):
                    x, y, w, h = box
                    lft, rgt = fx - x, x + w - fx
                    if face < 0: lft, rgt = rgt, lft
                    return (px - lft * f - PAD_L * per, py - (fy - y) * f - PAD_L * per, px + rgt * f + PAD_L * per, py + BELOW_L * per)
                ra, rb = rect_of(index['keys'][n]['box']), rect_of(index_was['keys'][n]['box'])
                brect = (round(min(ra[0], rb[0])), round(min(ra[1], rb[1])), round(max(ra[2], rb[2])), round(max(ra[3], rb[3])))
                ground = tuple(int(v) for v in np.asarray(cell).reshape(-1, 3).mean(axis=0))

                def lay(key):
                    if key.size != (spec['canvas']['width'], spec['canvas']['height']): stop(f'{n}: the key is not the canvas')
                    if face < 0: key = key.transpose(Image.FLIP_LEFT_RIGHT); kfx = key.width - fx
                    else: kfx = fx
                    box = (kfx - (px - brect[0]) / f, fy - (py - brect[1]) / f, kfx + (brect[2] - px) / f, fy + (brect[3] - py) / f)
                    ox, oy = max(0, int(-box[0]) + 1), max(0, int(-box[1]) + 1)
                    room = Image.new('RGBA', (max(key.width + ox, int(box[2]) + ox + 2), max(key.height + oy, int(box[3]) + oy + 2)), (0, 0, 0, 0)); room.paste(key, (ox, oy))
                    small = room.resize((brect[2] - brect[0], brect[3] - brect[1]), Image.LANCZOS, box=(box[0] + ox, box[1] + oy, box[2] + ox, box[3] + oy))
                    pic = Image.new('RGB', small.size, ground); pic.paste(small, (0, 0), small)
                    return pic
                b = lay(Image.open(os.path.join(HERE, 'keys', n + '.png')).convert('RGBA'))
                b_was = lay(Image.open(io.BytesIO(was(f'keys/{n}.png'))).convert('RGBA')) if cut else b
                same = not np.any(np.asarray(b_was) != np.asarray(b))
                if cut and (n in cut) == same: stop(f"{window}: {n} as it was and as it lies are {'one picture' if same else 'two pictures'}")
                for other, o in zip(bare, keys):
                    if other.size == b.size and not np.any(np.asarray(other) != np.asarray(b)): stop(f'{window}: the bare cells of {o} and {n} are one picture')
                bare.append(b); bare_was.append(b_was)
                is_single = n in single
                lab = [('CUT SMALLER BY ITS BODY: ' if n in cut and n in by_body else 'SINGLE KEY, CUT SMALLER: ' if n in cut else 'SINGLE KEY: ' if is_single else '') + word(n), n]
                if n in cut and n in by_body: lab.append(f'body was {body[n]:.3f} of the guard\'s: cut by it')
                elif n in cut: lab.append(f'helm was {helm[n]:.3f} of the guard\'s: cut by it')
                elif n in helm: lab.append(f'helm {helm[n]:.3f} of the guard\'s')
                labels.append(lab)
                if is_single or n in by_body: seen.append(n)
                facts.append(dict(clip=clip['name'], key=n, single=is_single, helmOverTheGuard=helm.get(n), **({'bodyOverTheGuard': body[n]} if n in by_body else {}), **({'cutBy': cut[n]} if n in cut else {}), tick=s['tick'], keyFirstTick=s['keyFirstTick'], feetPx=[round(px, 2), round(py, 2)],
                                  pxPerL=round(per, 3), facing=face, state=s['at']['state'], cell=list(rect), cellMeetsTheWindowsEdge=clipped, file=s['file']))
            rows.append((clip, cells, labels, bare, bare_was))
        if sorted(seen) != sorted(single + by_body): stop(f'{window}: stilled of the keys singles.json names: {seen}')
        W, H = ride['stills'][0]['width'], ride['stills'][0]['height']
        per = facts[0]['pxPerL']
        says = [f"The game's own page ({wword} {W}x{H}, the level {ride['level']}, the seed {ride['seed']}, {per:.2f} px a L where he stands), the real rules, the painted floor and marks, tree {tree}. "
                "THE GAME: nothing is laid by the sheet's script: each cell is cut out of a still about his feet. "
                + ("No take: each single key is cut smaller BY CODE, alone on its sheet, by its helm's factor against the guard (keys.json, headOver; the lead's rulings of Dec 6, 2026, 3:17 AM MT). "
                   + ("The pikes' tell 2, whose head is turned so that the helm's table holds no factor of it, is cut by its BODY's factor against the guard (proof/body-table.json, read before the cuts; the lead's yes of Dec 6, 2026, 4:23 AM MT). " if by_body else '')
                   if cut else "No take, nothing cut: the keys as they lie. ")
                + "The white figure is the scene's stand-in rider (the page's meeting rider, the one he thrusts at): it stands over him in the thrust's stills.",
                "BARE: the same keys as the part holds them (keys/<key>.png), a rectangle about the same feet, scaled by this sheet to the still's px a L "
                "on a flat ground of the cell's mean colour: NOT the game's draw, there for the head's size alone."
                + (f" AS THEY WERE is the hand-in {WAS[:8]}; the script stops unless each cut key's two pictures differ and every other key's are one." if cut else ''),
                "Each row: the guard of the phase (stilled after the card, where he next stands in it), then the card's keys that were stilled in this playing, in the order they were played; "
                f"the SINGLE KEY is the one whose helm the table {'measured' if cut else 'measures'} at or over its line ({line} of the guard's) while the sheet it was cut from is not named "
                "(proof/helm-table.json; the factor under a cell is measured on the key's own pixels, not on the still)."]
        foot = [STATUS]
        game = lambda t: [(clip['name'] + ': THE GAME', strip(cells, labels, t)) for clip, cells, labels, bare, bare_was in rows]
        lies = 'BARE, AS THEY LIE: the single keys and the pikes\' tell 2 cut smaller' if cut and by_body else 'BARE, AS THEY LIE: the single keys cut smaller' if cut else 'BARE, the keys as the part holds them'
        bare_of = lambda t: [bl for clip, cells, labels, bare, bare_was in rows for bl in
                             ([(clip['name'] + f': BARE, AS THEY WERE (the hand-in {WAS[:8]}), scaled by this sheet (not the game\'s draw)', strip(bare_was, [l[1:2] + [f'helm {helm[l[1]]:.3f} of the guard\'s'] if l[1] in helm else l[1:2] + [f'body {body[l[1]]:.3f} of the guard\'s'] if l[1] in by_body else l[1:2] for l in labels], t))] if cut else [])
                             + [(clip['name'] + f': {lies}, scaled by this sheet (not the game\'s draw)', strip(bare, [l[1:] for l in labels], t))]]
        # one sheet at the game's size with both rows of each card; enlarged, the game's rows and the bare rows are a sheet each (under the most bytes)
        n_bare = 2 if cut else 1
        both = [b for c in range(len(rows)) for b in [game(1)[c]] + bare_of(1)[c * n_bare:(c + 1) * n_bare]]
        for times, what, blocks in ((1, '', both), (BIG, ', the game', game(BIG)), (BIG, ', bare', bare_of(BIG))):
            sheet = page(name_of.split(' - ', 1)[1].split(', the game')[0] + f': the game\'s own stills beside the guard, {wword} at {times * 100} percent{what}', says, blocks, foot)
            buf = io.BytesIO(); sheet.save(buf, 'JPEG', quality=LS.QUALITY, optimize=True, progressive=True)
            name = f'{name_of}, {wword} at {times * 100} percent{what} - {sheet.width}x{sheet.height}.jpg'
            if len(buf.getvalue()) >= MOST: stop(f'{name} is {len(buf.getvalue())} bytes')
            open(os.path.join(out, name), 'wb').write(buf.getvalue())
            record['sheets'].append(dict(file='proof/' + name, bytes=len(buf.getvalue()), window=window, percent=times * 100, rows=what.strip(', ') or 'the game and bare'))
            print(name, len(buf.getvalue()))
        record['windows'][window] = dict(width=W, height=H, level=ride['level'], seed=ride['seed'], browser=ride['browser'], drawing=ride['drawing'], stills=facts)
    json.dump(record, open(os.path.join(out, 'singles-sheet.json'), 'w', encoding='utf8'), indent=1); open(os.path.join(out, 'singles-sheet.json'), 'a').write('\n')


if __name__ == '__main__':
    main()
