#!/usr/bin/env python3
"""CASTELLAN VANE'S FIRST SHEET AT THE GAME'S SIZE (the lead's ruling of Dec 5, 2026, 7:16 AM MT, point 4: `the
first sheet shows him at 100 percent beside the knight and the Giant Boar Raider in the wide window and the upright
phone, and names both figures with their lines (the class row's and the card's own measure of BALANCE-feel.md and
UI2-1), so that I rule the size by eye there`).

  python3 assets-src/body-la1-castellan-vane/first-sheet.py <main> "<the tree's words>"
      from the repo's root, after cut-keys.py and after the floor's stills (the Fox's look.json, `floors`: the
      game's own page, `npm run view`, on a step of my ride where the knight stands alone on the open floor)

The floor and the knight are DRAWN BY THE GAME. Vane and the Giant Boar Raider are LAID BY THIS SCRIPT on that
still from their parts' keys: they are no part of a pack here, they cast no shadow, nothing of the game moves
them. Vane stands TWICE: once at the class row's drawn length (the plan's table, src/data/plan-tables, row Lord),
helm to boots, and once at the height the same row's note reads for him off UI2-1. Both figures are read from
the plan's table by this script; none is typed here.

IT PROVES BEFORE IT WRITES, on the pictures: no two laid figures are equal pixel for pixel; every laid figure is
read back from the drawn patch (the patch less the still) and stands as tall as its factor says, within a pixel
and a half, with its lowest paint where it was laid. Where one does not hold it stops with `NOT PROVEN`.
"""
import glob, importlib.util, json, os, re, sys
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
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(ROOT, 'assets-src/body-la1-warhorn-herald/look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)
FOX = 'assets-src/body-la1-fox-plunder-rider/look.json'          # the floors' stills and their facts
GIANT = 'assets-src/body-la1-giant-boar-raider'

# the sheet's own picks, no number of the game: where the figures stand about the knight, in L
ROW_1 = [('giant', 'rest-1', -4.7), ('card', 'p1-open-1', -2.35), ('class', 'p1-open-1', 2.35), ('giant', 'rest-2', 4.7)]
ROW_2 = [('card', 'p2-rest-1', -4.1), ('card', 'p3-rest-1', -1.7), ('class', 'p2-rest-1', 1.6), ('class', 'p3-rest-1', 4.2)]
ROW_L = 3.45                       # from the first row's ground line down to the second's
ABOVE_L, BELOW_L = 3.05, 0.6       # floor shown over the first ground line and under the second
HALF_L = 6.05                      # the patch's half width about the knight
M, GAP = 28, 18
WORDS = {'p1-open-1': 'Phase I', 'p2-rest-1': 'Phase II, rest', 'p3-rest-1': 'Phase III, rest'}


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def lord_row():
    t = json.load(open(os.path.join(ROOT, 'src/data/plan-tables/BALANCE-feel.json')))
    for tb in t['tables']:
        if 'Drawn length (L)' in tb['header'] and tb['header'][0] == 'Enemy class':
            for row in tb['rows']:
                if row[0] == 'Lord':
                    note = row[tb['header'].index('Notes')]
                    m = re.search(r'Castellan Vane.*?height `([0-9.]+) L`, full halberd/cape `([0-9.]+) L`', note)
                    if not m: stop('the Lord row\'s note no longer reads Vane\'s height off UI2-1')
                    return float(row[tb['header'].index('Drawn length (L)')]), float(m.group(1)), float(m.group(2)), tb['id']
    stop('the plan\'s table holds no row Lord')


def line_of(path, needle):
    for i, l in enumerate(open(os.path.join(ROOT, path), encoding='utf8'), 1):
        if needle in l: return i
    stop(f'{path} holds no line with {needle}')


def main():
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    main_sha, tree = sys.argv[1], sys.argv[2]
    class_l, card_l, card_full, table = lord_row()
    at = line_of('game-plan/BALANCE-feel.md', '| Lord | ')
    spec_v = json.load(open(os.path.join(HERE, 'keys.json')))
    part_g = json.load(open(os.path.join(ROOT, GIANT, 'part.json')))
    body_px = spec_v['reference']['heightPx']; foot = spec_v['canvas']
    floors = json.load(open(os.path.join(ROOT, FOX)))['floors']

    def key(who, name):
        """(picture trimmed, px of the key from its trimmed left edge to the anchor's column, px of the anchor's line over its lowest paint)"""
        if who == 'giant':
            im = Image.open(os.path.join(ROOT, GIANT, 'keys', name + '.png')).convert('RGBA'); ax, ay = part_g['anchor']
        else:
            im = Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA'); ax, ay = foot['footX'], foot['footY']
        a = np.asarray(im)[..., 3] > LS.ALPHA_MIN; ys, xs = np.where(a)
        x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
        return im.crop((x0, y0, x1, y1)), ax - x0, y1 - ay

    laid = ROW_1 + ROW_2
    for i, a in enumerate(laid):
        for b in laid[i + 1:]:
            if a[0] == b[0] and a[1] == b[1]: stop(f'{a} is laid twice at one size')
    full_px = key('class', 'p1-open-1')[0].height
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    rec = dict(main=main_sha, tree=tree, lordRow=dict(table=table, line=f'game-plan/BALANCE-feel.md l.{at}', drawnLengthL=class_l, cardHeightL=card_l, cardFullL=card_full),
               bodyPx=body_px, approvedFullPx=full_px, windows={})
    blocks, auto = [], []
    for win, fl in floors.items():
        facts = json.load(open(os.path.join(ROOT, fl['facts'])))
        g = glob.glob(os.path.join(ROOT, fl['still'], '*.png'))
        if len(g) != 1: stop(f'{win}: {len(g)} stills')
        still = Image.open(g[0]).convert('RGB')
        if facts.get('secondRideEqual') is not True: stop(f'{win}: the ride was not found equal on a second ride')
        v, r = facts['floor']['view'], facts['floor']['rider']
        if abs(still.width / v['w'] - still.height / v['h']) > 0.01: stop(f'{win}: the still is not the view\'s shape')
        per = still.width / v['w']
        kx, ky = (r['x'] - (v['x'] - v['w'] / 2)) * per, (r['y'] - (v['y'] - v['h'] / 2)) * per
        x0, y0 = max(0, round(kx - HALF_L * per)), round(ky - ABOVE_L * per)
        x1, y1 = min(still.width, round(kx + HALF_L * per)), round(ky + (ROW_L + BELOW_L) * per)
        if y0 < 0 or y1 > still.height: stop(f'{win}: the patch leaves the still')
        patch = still.crop((x0, y0, x1, y1)); labels = []
        wrec = dict(pxPerL=round(per, 3), step=facts['floor']['step'], seed=facts['seed'], level=facts['level'], capRow=facts['capRow'], figures=[])
        seen = []
        for ri, row in enumerate((ROW_1, ROW_2)):
            for who, name, dx in row:
                im, to_anchor, under = key(who, name)
                if who == 'giant': f = per * part_g['size']['L'] / part_g['size']['px']
                else: f = per * (class_l if who == 'class' else card_l) / body_px
                small = LS.scaled(im, f)
                cx, gy = kx - x0 + dx * per, ky - y0 + ri * ROW_L * per
                px, py = round(cx - to_anchor * f), round(gy + under * f - small.height)
                if px < 0 or py < 0 or px + small.width > patch.width or py + small.height > patch.height: stop(f'{win}: {who} {name} leaves the patch')
                for other in seen:
                    if other.size == small.size and np.array_equal(np.asarray(other), np.asarray(small)): stop(f'{win}: {who} {name} is equal to another laid figure')
                seen.append(small)
                before = patch.copy(); patch.paste(small, (px, py), small)
                d = np.abs(np.asarray(patch).astype(int) - np.asarray(before).astype(int)).sum(-1) > 24
                ys, xs = np.where(d)
                if abs((ys.max() + 1 - ys.min()) - im.height * f) > 1.5: stop(f'{win}, {who} {name}: drawn {ys.max() + 1 - ys.min()} px tall, the factor says {im.height * f:.1f}')
                if abs(ys.max() + 1 - (gy + under * f)) > 1.5: stop(f'{win}, {who} {name}: its lowest paint is not where it was laid')
                wrec['figures'].append(dict(who=who, key=name, drawnPx=[int(xs.max() + 1 - xs.min()), int(ys.max() + 1 - ys.min())], factor=round(f, 5)))
                if who == 'giant': word = ['Giant Boar Raider', f"{part_g['size']['L']} L, Giant"]
                else: word = [f"Vane, {WORDS[name]}", f"{class_l} L: CLASS ROW" if who == 'class' else f"{card_l} L: THE CARD"]
                labels.append((cx, gy, word))
        labels.append((kx - x0, ky - y0, ['the knight', 'the game\'s own']))
        rec['windows'][win] = wrec
        auto.append(f"{fl['short'].capitalize()}: the floor and the knight are the game's own page (npm run view) on step {facts['floor']['step']} of my ride of {facts['level']}, seed {facts['seed']}, "
                    f"handed a view {facts['view']['w']:.3f} by {facts['view']['h']:.3f} L with the '{facts['capRow']}' row of caps; the replay came equal on a second ride.")
        blocks.append((fl['label'].format(per=round(per, 1)), patch, labels))
    wide = 2 * M + sum(b[1].width for b in blocks) + GAP * (len(blocks) - 1)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    says = [
        f"TWO SIZES, ONE TO BE RULED. Right of the knight Vane stands at the class row's drawn length: Lord, {class_l} L, taken from the top of his helmet to his boots as every other body stands "
        f"(game-plan/BALANCE-feel.md l.{at}, table {table}; the plan's table in src/data holds it). Left of the knight he stands at the card's own measure: the same line's note reads his height off UI2-1 "
        f"as {card_l} L and his full halberd and cape as {card_full} L.",
        f"MEASURED on the part's key of the approved figure (EN6, Phase I): helm to boots {body_px} px, lowest paint to the halberd's tip {full_px} px. So at the class row the halberd's tip stands "
        f"{class_l * full_px / body_px:.2f} L over the ground; at the card's measure {card_l * full_px / body_px:.2f} L, which is not the card's {card_full} L: the card's two figures do not both hold on the "
        f"approved figure. A helm-to-boots height of {card_full * body_px / full_px:.2f} L would put the tip at the card's {card_full} L.",
        "The upper row is Phase I, the approved figure itself, with a Giant Boar Raider at either end. The lower row is Phases II and III at rest, each at the two sizes. The part as it is cut holds the class row's size.",
    ]
    foot_w = ["Laid by this script from the parts' keys on the game's own still: no shadow, no pack, nothing of the game moves them. Proven before writing: no two laid figures equal; each read back from the patch as tall as its factor says and with its lowest paint on its ground line."] + auto + [tree, LS.STATUS]
    title = LS.wrap(probe, f"Dusk Knight: Castellan Vane at the game's size beside the knight and the Giant Boar Raider, 100 percent, the two sizes the plan names", f_t, wide - 2 * M)
    says_l = [l for para in says for l in LS.wrap(probe, para, f_b, wide - 2 * M) + ['']]
    foot_l = [l for para in foot_w for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
    high = M + len(title) * 38 + 8 + len(says_l) * 24 + 26 + max(b[1].height for b in blocks) + GAP + len(foot_l) * 20 + M
    s = Image.new('RGB', (wide, high), (24, 24, 28)); d = ImageDraw.Draw(s)
    y = M
    for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
    y += 8
    for l in says_l: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
    x = M
    for label, patch, labels in blocks:
        d.text((x, y), label, font=f_h, fill=(255, 214, 120)); s.paste(patch, (x, y + 26))
        for cx, gy, word in labels:
            for i, w in enumerate(word):
                tw = d.textlength(w, font=f_s)
                tx, ty = x + cx - tw / 2, y + 26 + gy + 8 + i * 19
                tx = min(max(tx, x + 3), x + patch.width - tw - 3)
                d.rectangle((tx - 3, ty - 1, tx + tw + 3, ty + 18), fill=(24, 24, 28)); d.text((tx, ty), w, font=f_s, fill=(255, 255, 255))
        x += patch.width + GAP
    y += 26 + max(b[1].height for b in blocks) + GAP
    for l in foot_l: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    what = 'Castellan Vane at the two sizes beside the knight and the Giant Boar Raider'
    name = f"Dusk Knight - {what} on main {main_sha} - {wide}x{high}.jpg"
    for old in glob.glob(os.path.join(out, f"Dusk Knight - {what} on main *")): _removes_nothing(old)
    s.save(os.path.join(out, name), quality=LS.QUALITY)
    if os.path.getsize(os.path.join(out, name)) > LS.MOST: stop(f'{name} is over the proof\'s limit')
    rec['sheet'] = dict(file=name, bytes=os.path.getsize(os.path.join(out, name)))
    json.dump(rec, open(os.path.join(out, 'first-sheet.json'), 'w'), indent=1)
    print('PROVEN; written', name, rec['sheet']['bytes'])


if __name__ == '__main__':
    main()
