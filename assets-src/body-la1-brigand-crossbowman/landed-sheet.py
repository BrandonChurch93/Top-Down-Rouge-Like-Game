#!/usr/bin/env python3
"""THE LANDED BAKE SEEN IN THE GAME: the Brigand Crossbowman and the Warhorn Herald, the dark edge baked into the
key, in the states the bake's own sheets named NOT SHOWN (the lead's yes of Dec 6, 2026, 4:55 PM MT: `your landed
bake seen in the game on main ... the games own stills at true size, computer and upright phone, with the two
phones, a frozen body, a fade, Flashing reduced and a body over a danger mark`).

  python3 assets-src/body-la1-brigand-crossbowman/landed-sheet.py [landed-sheet.json]     from the repo's root,
        after the rides and the stills of RECIPE.md (landed-ride.mjs, npm run view), in out/work/bodies-q4/landed/

A sheet a body (computer and upright phone) and one of the sideways phone; a row a window; a cell a state: the still cut 1:1 about the body's ground point and, under it,
the same cut at BIG times, nearest pixel. Which ride, which step and which body of the ride a cell shows stands
in landed-sheet.json; the place of the body and the window's view on that step are read from the ride's own
<ride>.landed.json (the rules' figures), the pixels of one L are the still's width over the view's width. It
types no number of the game.

IT PROVES BEFORE IT WRITES, on the pictures themselves: every still named is made and is the window's size; the
moment named is one the ride kept; the hit's cell with Flashing on and with Flashing reduced are not one picture;
the two stills of a fade are not one picture, nor is the first the hit's. Where one does not hold it stops with
`NOT PROVEN` and writes nothing. A state the ride never met is a cell that says so. The record of what was cut
goes to proof/landed-sheet.json. The named values below are this sheet's own picks.
"""
import hashlib, importlib.util, io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(HERE, 'look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)

WHERE = 'out/work/bodies-q4/landed'
SIDE_L = 1.35               # PICK: the cut reaches this many L left and right of the body's ground point
UP_L, DOWN_L = 1.7, 0.7     # PICK: and this many L above and below it
BIG = 2                     # PICK: the close look: 200 percent, nearest pixel
GAP, M, LABEL = 10, 24, 250  # PICK: px between cells, the sheet's margin, the row label's width
TEXT_W = 2600               # PICK: the words under the rows wrap at this many px
INK, DIM, PAPER, HOLE = (236, 232, 222), (170, 166, 156), (22, 22, 26), (40, 40, 46)
SIZES = {'wide': (1920, 1080), 'phoneUpright': (1179, 2556), 'phoneSideways': (2556, 1179)}
COLUMNS = [('quiet', 'on'), ('hit', 'on'), ('hit', 'reduced'), ('frozen', 'on'), ('fade1', 'on'), ('fade2', 'on'), ('mark', 'on')]


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def still_path(ride, window, step, flashing):
    if flashing == 'reduced':
        return os.path.join(ROOT, WHERE, 'stills-reduced', f'{ride}-s{step}-{window}-flashing-reduced.png')
    return os.path.join(ROOT, WHERE, 'stills', f'{ride}-s{step}-{window}.png')


def moment(facts, kind, step, body_id):
    for m in facts['kept'][kind]:
        if m['step'] == step and m['id'] == body_id:
            return m
    return None


def cut(ride, window, m, step, flashing):
    f = still_path(ride, window, step, flashing)
    if not os.path.exists(f):
        LS.stop(f'{os.path.relpath(f, ROOT)} is not made: RECIPE.md, the stills of the landed bake')
    im = Image.open(f).convert('RGB')
    if im.size != SIZES[window]:
        LS.stop(f'{os.path.relpath(f, ROOT)} is {im.size}, the window {window} is {SIZES[window]}')
    v = m['view']; px_l = im.width / v['w']
    sx, sy = (m['x'] - v['x']) * px_l + im.width / 2, (m['y'] - v['y']) * px_l + im.height / 2
    box = (round(sx - SIDE_L * px_l), round(sy - UP_L * px_l), round(sx + SIDE_L * px_l), round(sy + DOWN_L * px_l))
    if box[0] < 0 or box[1] < 0 or box[2] > im.width or box[3] > im.height:
        LS.stop(f'{ride} step {step}: the cut {box} leaves the still')
    return im.crop(box), {'still': os.path.relpath(f, ROOT), 'stillSha256': sha(f), 'stillStep': step, 'flashing': flashing, 'pxPerL': round(px_l, 3), 'box': list(box)}


def main():
    words = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'landed-sheet.json')))
    head = subprocess.run(['git', '-C', ROOT, 'rev-parse', '--short=8', 'HEAD'], check=True, capture_output=True, text=True).stdout.strip()
    record = {'head': head, 'sideL': SIDE_L, 'upL': UP_L, 'downL': DOWN_L, 'big': BIG, 'quality': LS.QUALITY, 'sheets': []}
    f_t, f_h, f_s, f_b = (ImageFont.truetype(LS.BOLD, 28), ImageFont.truetype(LS.BOLD, 18), ImageFont.truetype(LS.FONT, 16), ImageFont.truetype(LS.FONT, 19))
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for sheet in words['sheets']:
        rows = []
        for row in sheet['rows']:
            ride, window = row['ride'], row['window']
            facts = json.load(open(os.path.join(ROOT, WHERE, f'{ride}.landed.json')))
            if not facts.get('secondRideEqual'):
                LS.stop(f'{ride}: the ride was not made twice and equal')
            replay = os.path.join(ROOT, WHERE, f'{ride}.json')
            if sha(replay) != facts['replaySha256']:
                LS.stop(f'{ride}: the replay on disk is not the one the ride wrote')
            cells, rec = {}, {'ride': ride, 'window': window, 'level': facts['level'], 'keptAlive': facts['keptAlive'], 'chase': facts['chase'], 'from': facts['from'], 'seed': facts['seed'],
                              'replaySha256': facts['replaySha256'], 'met': facts['counts'], 'cells': {}}
            for kind, flashing in COLUMNS:
                key = kind if flashing == 'on' else f'{kind}-{flashing}'
                pick = row['cells'].get('died' if kind.startswith('fade') else kind)
                if pick is None:
                    cells[key] = None; rec['cells'][key] = 'not met in this ride'; continue
                of = 'died' if kind.startswith('fade') else kind
                m = moment(facts, of, pick['step'], pick['id'])
                if m is None:
                    LS.stop(f'{ride}: the ride kept no {of} of body {pick["id"]} on step {pick["step"]}')
                step = pick['step'] + (pick['after'][int(kind[-1]) - 1] if kind.startswith('fade') else 0)
                im, r = cut(ride, window, m, step, flashing)
                cells[key] = im
                rec['cells'][key] = {**r, 'momentStep': m['step'], 'worldTick': m['tick'], 'bodyId': m['id'], 'state': m['st'], **({'hazards': m['hazards']} if 'hazards' in m else {}),
                                     **({'healthFrom': m['from'], 'healthTo': m['to']} if 'from' in m else {})}
            differ = lambda p, q: int((np.asarray(cells[p], dtype=np.int16) != np.asarray(cells[q], dtype=np.int16)).any(axis=2).sum())
            if cells['hit'] is not None:
                n = differ('hit', 'hit-reduced')
                if n == 0:
                    LS.stop(f'{ride}: the hit with Flashing on and with Flashing reduced are one picture')
                rec['hitOnAndReducedDifferPx'] = n
            if cells['fade1'] is not None:
                n = differ('fade1', 'fade2')
                if n == 0:
                    LS.stop(f'{ride}: the two stills of the fade are one picture')
                rec['fadesDifferPx'] = n
            rows.append((row, cells, rec))
        cw = max(im.width for _, cells, _ in rows for im in cells.values() if im is not None) * BIG
        W = M * 2 + LABEL + len(COLUMNS) * (cw + GAP)
        measured = 'MEASURED by this script on the stills: ' + ' '.join(
            f'{row["label"]}: {r["level"]}, the ride made twice and equal (replay sha256 {r["replaySha256"][:12]}), met in it: ' + ', '.join(f'{k} {n}' for k, n in r['met'].items())
            + (f'; the hit with Flashing on and reduced differ in {r["hitOnAndReducedDifferPx"]} px of the cut' if 'hitOnAndReducedDifferPx' in r else '')
            + (f'; the fade\'s two stills differ in {r["fadesDifferPx"]} px.' if 'fadesDifferPx' in r else '.') for row, _, r in rows)
        lines = [(f_s, words['how']), (f_s, measured), (f_b, 'WHAT A FRESH EYE SEES (kit/FAULTS.md). ' + sheet['faults']), (f_s, LS.STATUS)]
        title = LS.wrap(probe, sheet['title'], f_t, W - 2 * M)
        foot = [(f, l) for f, t in lines for l in LS.wrap(probe, t, f, min(W - 2 * M, TEXT_W)) + ['']]
        row_h = [max(im.height for im in cells.values() if im is not None) * (1 + BIG) + GAP + 26 for _, cells, _ in rows]
        H = M + len(title) * 36 + 12 + 50 + sum(h + GAP * 2 for h in row_h) + sum(26 if f is f_b else 22 for f, _ in foot) + M
        S = Image.new('RGB', (W, H), PAPER); d = ImageDraw.Draw(S)
        y = M
        for l in title:
            d.text((M, y), l, font=f_t, fill=INK); y += 36
        y += 12
        for i, (kind, flashing) in enumerate(COLUMNS):
            x = M + LABEL + i * (cw + GAP)
            for j, l in enumerate(LS.wrap(probe, words['columns'][kind if flashing == 'on' else f'{kind}-{flashing}'], f_h, cw)[:2]):
                d.text((x, y + j * 22), l, font=f_h, fill=INK)
        y += 50
        for (row, cells, rec), h in zip(rows, row_h):
            yy = y
            for j, t in enumerate([row['label'], f'{rec["level"]}; one L is {next(c["pxPerL"] for c in rec["cells"].values() if isinstance(c, dict)):.1f} px', 'above: 100 percent', f'below: {BIG * 100} percent, nearest pixel']):
                for l in LS.wrap(probe, t, f_h if j == 0 else f_s, LABEL - 12):
                    d.text((M, yy), l, font=f_h if j == 0 else f_s, fill=INK if j == 0 else DIM); yy += 24 if j == 0 else 21
                yy += 6
            for i, (kind, flashing) in enumerate(COLUMNS):
                key = kind if flashing == 'on' else f'{kind}-{flashing}'
                x = M + LABEL + i * (cw + GAP); im = cells[key]
                if im is None:
                    d.rectangle((x, y, x + cw - 1, y + h - 27), fill=HOLE)
                    for j, l in enumerate(LS.wrap(probe, row['notMet'].get(kind, 'NOT MET: the ride kept no such moment of this body clear of the window\'s edges.'), f_s, cw - 24)):
                        d.text((x + 12, y + 12 + j * 21), l, font=f_s, fill=INK)
                    continue
                S.paste(im, (x + (cw - im.width) // 2, y))
                S.paste(im.resize((im.width * BIG, im.height * BIG), Image.NEAREST), (x, y + im.height + GAP))
                c = rec['cells'][key]
                d.text((x, y + im.height * (1 + BIG) + GAP + 4), f'step {c["stillStep"]}, body {c["bodyId"]}' + (f', {c["hazards"][0]["attack"]}, {c["hazards"][0]["phase"]}' if 'hazards' in c else ''), font=f_s, fill=DIM)
            y += h + GAP * 2
        for f, l in foot:
            d.text((M, y), l, font=f, fill=INK if f is f_b else DIM); y += 26 if f is f_b else 22
        S = S.crop((0, 0, W, y + M))
        buf = io.BytesIO(); S.save(buf, 'JPEG', quality=LS.QUALITY)
        if buf.tell() > LS.MOST:
            LS.stop(f'{sheet["what"]}: {buf.tell()} B at quality {LS.QUALITY}, over {LS.MOST} B')
        name = f'Dusk Knight - {sheet["what"]} on main {words["main"]} - {S.width}x{S.height}.jpg'
        os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
        open(os.path.join(HERE, 'proof', name), 'wb').write(buf.getvalue())
        record['sheets'].append({'file': name, 'bytes': buf.tell(), 'sha256': hashlib.sha256(buf.getvalue()).hexdigest(), 'rows': [r for _, _, r in rows]})
        print(f'landed sheet: proof/{name}: {buf.tell()} B')
    json.dump(record, open(os.path.join(HERE, 'proof', 'landed-sheet.json'), 'w'), indent=1); open(os.path.join(HERE, 'proof', 'landed-sheet.json'), 'a').write('\n')


if __name__ == '__main__':
    main()
