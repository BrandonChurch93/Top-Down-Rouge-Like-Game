#!/usr/bin/env python3
"""THE TWO REGULARS AT THE CLOSER CUT, BEFORE BESIDE AFTER, AT TRUE SIZE ON THE iPAD (the lead's order of Dec 6,
2026, 6:54 PM MT: `the two regulars at the closer cut, red first where it can be`; what a body at the closer cut
needs of its painter by pipeline/art/held.json's own words: `a sheet at true size on the iPad, before beside
after`).

  python3 assets-src/body-la1-brigand-crossbowman/closer-sheet.py [closer-sheet.json]     from the repo's root,
        after closer-pack.mjs, the iPad's rides (landed-ride.mjs) and closer-stills.mjs (RECIPE.md)

A sheet a body, a row a moment of the ride: the game's own still as the pack stands today beside the same step
with the body's sheet at the closer cut, each cut 1:1 about the body's ground point (true size on the iPad) and,
right of the pair, the same two cuts at BIG times, nearest pixel. Which ride, step and body a row shows stands in
closer-sheet.json; the body's place and the view on that step are the ride's own (<ride>.landed.json, the rules'
figures); the pixels of one L are the still's width over the view's width. It types no number of the game.

IT PROVES BEFORE IT WRITES, and stops with `NOT PROVEN` where one does not hold:
  the two stills of a row are of one ride, one window, one step and one world tick, and of the window's size;
  the page of `today` was served the game's own pack.json (public/assets/), the page of `closer` the scratch's;
  the two stills DIFFER inside the body's cut;
  the scratch pack tells the word `closer` of the part and cuts it at more pixels a L than the game's pack;
  every frame of the part has the same width, height and ground point in L in both packs: what is drawn is the
  same size at the same place, of more pixels.
The record goes to the body's proof/closer-sheet.json. The named values below are this sheet's own picks.
"""
import hashlib, importlib.util, io, json, os, sys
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
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(HERE, 'look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)

SIDE_L = 0.8                # PICK: the cut reaches this many L left and right of the body's ground point
UP_L, DOWN_L = 1.3, 0.4     # PICK: and this many L above and below it
BIG = 3                     # PICK: the close look, nearest pixel
M, GAP, LABEL = 28, 14, 300
PAPER, INK, DIM = (24, 24, 28), (236, 236, 236), (170, 170, 176)
PAGES = [('game', 'TODAY: the pack\'s cut'), ('closer', 'THE CLOSER CUT')]


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def stop(why):
    LS.stop(f'NOT PROVEN: {why}')


def main():
    words = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'closer-sheet.json')))
    where = os.path.join(ROOT, words['closer'])
    packed = json.load(open(os.path.join(where, 'closer-pack.json')))
    game = json.load(open(os.path.join(ROOT, 'public/assets', packed['pack'], 'pack.json')))
    closer = json.load(open(os.path.join(where, 'assets', packed['pack'], 'pack.json')))
    if sha(os.path.join(ROOT, 'public/assets', packed['pack'], 'pack.json')) != packed['packJsonSha256']['game']:
        stop('the game\'s pack.json is not the one closer-pack.mjs measured')
    if sha(os.path.join(where, 'assets', packed['pack'], 'pack.json')) != packed['packJsonSha256']['closer']:
        stop('the scratch\'s pack.json is not the one closer-pack.mjs measured')
    window = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows'][words['window']]
    f_t, f_h, f_s, f_b = (ImageFont.truetype(LS.BOLD, 28), ImageFont.truetype(LS.BOLD, 18), ImageFont.truetype(LS.FONT, 16), ImageFont.truetype(LS.BOLD, 18))
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for sheet in words['sheets']:
        part = sheet['part']
        g, c = game['parts'][part], closer['parts'][part]
        if c.get('closer') is None or 'closer' in g or not c['pxPerL'] > g['pxPerL']:
            stop(f'{part}: the scratch pack does not cut it closer than the game\'s ({g["pxPerL"]} against {c["pxPerL"]} px a L)')
        frames = lambda pack: {k: f for k, f in pack['frames'].items() if f['sheet'] in pack['groups'][part]['sheets']}
        gf, cf = frames(game), frames(closer)
        if set(gf) != set(cf) or any(gf[k][q] != cf[k][q] for k in gf for q in ('wL', 'hL', 'ax', 'ay')):
            stop(f'{part}: a frame has another size or ground point in L at the closer cut')
        facts = json.load(open(os.path.join(ROOT, sheet['ride'].replace('.json', '.landed.json'))))
        stills = json.load(open(os.path.join(where, 'stills', f'{os.path.basename(sheet["ride"])[:-5]}-{words["window"]}.stills.json')))
        if stills['ride'] != sheet['ride'] or stills['window'] != words['window'] or stills['packJsonSha256'] != packed['packJsonSha256']:
            stop(f'{part}: the stills are of another ride, window or pack')
        if hashlib.sha256(open(os.path.join(ROOT, sheet['ride']), 'rb').read()).hexdigest() != facts['replaySha256'] or not facts['secondRideEqual']:
            stop(f'{part}: the ride is not the one its record names, or was not made twice and equal')
        rec = {'part': part, 'ride': sheet['ride'], 'replaySha256': facts['replaySha256'], 'level': facts['level'], 'window': words['window'],
               'pxPerL': {'game': g['pxPerL'], 'closer': c['pxPerL']}, 'frames': len(gf), 'loadedBytes': {k: packed['parts'][part][k]['memoryBytes'] for k in ('game', 'closer')}, 'rows': []}
        rows = []
        for row in sheet['rows']:
            m = next((m for m in facts['kept'][row['kind']] if m['step'] == row['step'] and m['id'] == row['id']), None)
            if m is None:
                stop(f'{sheet["ride"]}: the ride kept no {row["kind"]} of body {row["id"]} on step {row["step"]}')
            cuts, r = {}, {'kind': row['kind'], 'step': m['step'], 'worldTick': m['tick'], 'bodyId': m['id'], 'state': m['st']}
            for k, _ in PAGES:
                s = [s for s in stills['stills'] if s['page'] == k and s['step'] == row['step']]
                if len(s) != 1:
                    stop(f'{sheet["ride"]}: no one still of step {row["step"]} from the page {k}')
                s = s[0]; f = os.path.join(ROOT, s['file'])
                if not os.path.exists(f) or sha(f) != s['sha256']:
                    stop(f'{s["file"]} is not the still its record names')
                im = Image.open(f).convert('RGB')
                if im.size != (window['width'], window['height']):
                    stop(f'{s["file"]} is {im.size}, the window is {window["width"]} by {window["height"]}')
                v = m['view']; px_l = im.width / v['w']
                sx, sy = (m['x'] - v['x']) * px_l + im.width / 2, (m['y'] - v['y']) * px_l + im.height / 2
                box = (round(sx - SIDE_L * px_l), round(sy - UP_L * px_l), round(sx + SIDE_L * px_l), round(sy + DOWN_L * px_l))
                if box[0] < 0 or box[1] < 0 or box[2] > im.width or box[3] > im.height:
                    stop(f'{sheet["ride"]} step {row["step"]}: the cut {box} leaves the still')
                cuts[k] = (im.crop(box), np.asarray(im, dtype=np.int16))
                r[k] = {'still': s['file'], 'stillSha256': s['sha256'], 'now': s['now']}
                r['box'], r['viewPxPerL'] = list(box), round(px_l, 3)
            if r['game']['now'] != r['closer']['now']:
                stop(f'{sheet["ride"]} step {row["step"]}: the two pages stand on another step or tick: {r["game"]["now"]} against {r["closer"]["now"]}')
            inside = int((np.asarray(cuts['game'][0], dtype=np.int16) != np.asarray(cuts['closer'][0], dtype=np.int16)).any(axis=2).sum())
            if inside == 0:
                stop(f'{sheet["ride"]} step {row["step"]}: today and the closer cut are one picture inside the body\'s cut')
            r['differPxInTheCut'] = inside
            r['differPxInTheStill'] = int((cuts['game'][1] != cuts['closer'][1]).any(axis=2).sum())
            # how the sheet's pixels meet the screen's: over 1 the sheet is drawn larger than it is cut (made soft), under 1 smaller
            r['drawnOverCut'] = {k: round(r['viewPxPerL'] / rec['pxPerL'][k], 3) for k in ('game', 'closer')}
            rows.append((row, {k: v[0] for k, v in cuts.items()}, r)); rec['rows'].append(r)
        cw, ch = max(c['game'].width for _, c, _ in rows), max(c['game'].height for _, c, _ in rows)
        W = M * 2 + LABEL + 2 * (cw + GAP) + 2 * (cw * BIG + GAP)
        xs = [M + LABEL, M + LABEL + cw + GAP, M + LABEL + 2 * (cw + GAP), M + LABEL + 2 * (cw + GAP) + cw * BIG + GAP]
        measured = ('MEASURED by closer-pack.mjs and this script: ' + f'the part is cut at {g["pxPerL"]:.2f} px a L today and at {c["pxPerL"]:.2f} at the closer cut; its {len(gf)} frames keep their width, height and ground point in L, so the body is drawn the same size at the same place; '
                    + f'its sheet takes {rec["loadedBytes"]["game"]:,} B loaded today and {rec["loadedBytes"]["closer"]:,} B at the closer cut. ' + ' '.join(
                        f'{row["label"]} (step {r["step"]}, body {r["bodyId"]}): one L is {r["viewPxPerL"]:.1f} px of the window, so the sheet is drawn at {r["drawnOverCut"]["game"]:.2f} of its size today and at {r["drawnOverCut"]["closer"]:.2f} at the closer cut; the two stills differ in {r["differPxInTheCut"]:,} px of the cut and in {r["differPxInTheStill"]:,} px of the whole still.' for row, _, r in rows))
        lines = [(f_s, words['how']), (f_s, measured), (f_b, 'WHAT A FRESH EYE SEES (kit/FAULTS.md). ' + sheet['faults']), (f_s, LS.STATUS)]
        title = LS.wrap(probe, sheet['title'], f_t, W - 2 * M)
        foot = [(f, l) for f, t in lines for l in LS.wrap(probe, t, f, W - 2 * M) + ['']]
        H = M + len(title) * 36 + 12 + 30 + len(rows) * (ch * BIG + GAP * 2) + sum(26 if f is f_b else 22 for f, _ in foot) + M
        S = Image.new('RGB', (W, H), PAPER); d = ImageDraw.Draw(S)
        y = M
        for l in title:
            d.text((M, y), l, font=f_t, fill=INK); y += 36
        y += 12
        for x, t in zip(xs, [PAGES[0][1], PAGES[1][1], f'{PAGES[0][1]}, {BIG * 100} percent', f'{PAGES[1][1]}, {BIG * 100} percent']):
            d.text((x, y), t if x >= xs[2] else t.split(':')[0], font=f_h, fill=INK)
        y += 30
        for row, cuts, r in rows:
            yy = y
            for j, t in enumerate([row['label'], f'{rec["level"]}, step {r["step"]}, body {r["bodyId"]}', f'one L is {r["viewPxPerL"]:.1f} px of the window', 'left pair: 100 percent, true size on the iPad', f'right pair: {BIG * 100} percent, nearest pixel']):
                for l in LS.wrap(probe, t, f_h if j == 0 else f_s, LABEL - 14):
                    d.text((M, yy), l, font=f_h if j == 0 else f_s, fill=INK if j == 0 else DIM); yy += 24 if j == 0 else 21
                yy += 6
            for i, (k, _) in enumerate(PAGES):
                im = cuts[k]
                S.paste(im, (xs[i], y))
                S.paste(im.resize((im.width * BIG, im.height * BIG), Image.NEAREST), (xs[2 + i], y))
            y += ch * BIG + GAP * 2
        for f, l in foot:
            d.text((M, y), l, font=f, fill=INK if f is f_b else DIM); y += 26 if f is f_b else 22
        S = S.crop((0, 0, W, y + M))
        buf = io.BytesIO(); S.save(buf, 'JPEG', quality=LS.QUALITY)
        if buf.tell() > LS.MOST:
            LS.stop(f'{sheet["what"]}: {buf.tell()} B at quality {LS.QUALITY}, over {LS.MOST} B')
        name = f'Dusk Knight - {sheet["what"]} - {S.width}x{S.height}.jpg'
        folder = os.path.join(ROOT, 'assets-src', part, 'proof')
        os.makedirs(folder, exist_ok=True)
        for old in os.listdir(folder):
            if old.startswith(f'Dusk Knight - {sheet["what"]} - '):
                _removes_nothing(os.path.join(folder, old))
        open(os.path.join(folder, name), 'wb').write(buf.getvalue())
        rec.update({'file': name, 'bytes': buf.tell(), 'sha256': hashlib.sha256(buf.getvalue()).hexdigest(), 'sideL': SIDE_L, 'upL': UP_L, 'downL': DOWN_L, 'big': BIG, 'quality': LS.QUALITY, 'head': words['head']})
        with open(os.path.join(folder, 'closer-sheet.json'), 'w') as o:
            json.dump(rec, o, indent=1); o.write('\n')
        print(f'closer sheet: assets-src/{part}/proof/{name}: {buf.tell()} B')


if __name__ == '__main__':
    main()
