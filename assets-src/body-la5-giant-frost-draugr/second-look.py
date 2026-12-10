#!/usr/bin/env python3
"""The Giant Frost Draugr's LOOK TAKEN AGAIN, beside the first sheet of his keys that asked for it (the lead, Dec 4,
2026, 7:43 PM MT: "IF the first sheet of his keys still tangles blade and legs, the look is taken again before more
keys, say so then"; 8:22 PM MT: "his rest sheet to me before his other keys if blade and legs still tangle").

  python3 assets-src/body-la5-giant-frost-draugr/second-look.py

ONE SHEET, three parts. (1) The first sheet of his keys, the rest, take 1, the tool's file whole on a flat grey,
made smaller by one resampling. (2) Both takes of the look, the tool's files, at one height on the same flat grey.
(3) Both takes on the two reference grounds of this folder's own-ground.py (cuts of the approved picture LA5, NOT
the game's floor), laid by that script's own laying at the game's size, as taken and with the dark edge and no
pale line, and the cells with the edge again at twice the size, nearest pixel.
PROVED before the sheet is written: on every ground the cell with a look and the ground alone differ, and the
cells of take 1 and take 2 differ from one another. Reads no clock and no random number. No number of the game is
typed: the size, the px a L, the edge and the grounds are read through own-ground.py. The flat grey, the heights
and the cells' room are the sheet's own."""
import importlib.util, json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location('own_ground_la5', os.path.join(HERE, 'own-ground.py'))
G5 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(G5)
OG, FL, S, differ = G5.OG, G5.FL, G5.S, G5.differ

GREY = (96, 100, 112)
KEYS_W, LOOK_H = 1300, 560
ZOOM, PAD, LABEL = G5.ZOOM, G5.PAD, 24


def on_grey(im, size):
    out = Image.new('RGBA', im.size, GREY + (255,))
    out.alpha_composite(im)
    return out.convert('RGB').resize(size, Image.LANCZOS)


def main():
    book = json.load(open(os.path.join(HERE, 'takes.json'), encoding='utf8'))
    takes = sorted((m for m in book if m['piece'] == 'look'), key=lambda m: m['take'])
    rest = [m for m in book if m['file'] == 't1_rest']
    if [(m['take'], m['kept']) for m in takes] != [(1, False), (2, True)] or len(rest) != 1 or rest[0]['kept']:
        sys.exit('STOPPED: the sheet is of the look taken twice, take 2 kept, and of the first rest sheet, not kept: the book says otherwise')
    picture, sha = OG.approved()
    px = json.load(open(os.path.join(G5.LA4, 'proof', 'first-looks-measures.json')))['pxPerL']
    L = FL.giant_length()
    looks = [G5.read_look(HERE, 'frost-draugr', m, f'take {m["take"]}, ' + ('KEPT by the painter' if m['kept'] else 'NOT kept')) for m in takes]
    for l in looks:
        l['taken'] = OG.to_size(l['im'], L * px)
        l['edged'] = OG.to_size(OG.dark_edge(l['im'], l['own'] / L), L * px)
    keys = Image.open(os.path.join(HERE, 'original', 't1_rest.png')).convert('RGBA')
    keys_h = round(keys.height * KEYS_W / keys.width)
    font = ImageFont.load_default(size=16)
    cw = max(l['edged'].shape[1] for l in looks) + 24
    cell_h = G5.CELL_UP + G5.CELL_DOWN
    big = [on_grey(l['im'], (round(l['im'].width * LOOK_H / l['im'].height), LOOK_H)) for l in looks]
    laid = [(what, at, (pw, ph), 1 if times == 1 else 2) for what, at, (pw, ph), times in G5.GROUNDS]
    grounds_w = sum(pw * n + PAD for _, _, (pw, _), n in laid)
    ground_h = max(ph for _, _, (_, ph), _ in laid)
    width = 2 * PAD + max(KEYS_W, sum(b.width for b in big) + PAD, grounds_w, 4 * (cw * ZOOM + PAD))
    height = (PAD + LABEL + keys_h + PAD + LABEL + LOOK_H + PAD
              + LABEL + 2 * (LABEL + ground_h + PAD) + 2 * LABEL + cell_h * ZOOM + PAD)
    out = Image.new('RGB', (width, height), S.BAND)
    dr = ImageDraw.Draw(out)
    plain = dr.text

    def held(at, words, **kw):
        # a heading wider than the sheet would be cut at its edge: refused, not drawn
        if at[0] + dr.textlength(words, font=kw['font']) > width - PAD:
            sys.exit(f'the heading {words[:60]!r}... is wider than the sheet of {width} px')
        plain(at, words, **kw)
    dr.text = held
    y = PAD
    dr.text((PAD, y), f'(1) THE FIRST SHEET OF HIS KEYS, the rest, take 1, NOT KEPT: the tool\'s file {keys.width}x{keys.height}, whole, at {KEYS_W / keys.width * 100:.0f} percent. '
                      'Figure 1 is the look of take 1 again.', font=font, fill=S.TITLE)
    out.paste(on_grey(keys, (KEYS_W, keys_h)), (PAD, y + LABEL))
    y += LABEL + keys_h + PAD
    dr.text((PAD, y), '(2) THE LOOK, both takes, the tool\'s files at one height: ' + '; '.join(
        f'{l["name"]} ({l["canvas"][0]}x{l["canvas"][1]}, its outline {l["outline"][0]}x{l["outline"][1]})' for l in looks), font=font, fill=S.TITLE)
    x = PAD
    for b in big:
        out.paste(b, (x, y + LABEL))
        x += b.width + PAD
    y += LABEL + LOOK_H + PAD
    dr.text((PAD, y), '(3) BOTH TAKES AT THE GAME\'S SIZE on two cuts of the approved LA5, a REFERENCE GROUND, 100 percent: take 1 left, take 2 right; '
                      'as taken, then with THE DARK EDGE.', font=font, fill=S.TITLE)
    y += LABEL
    rows, cells = [], []
    for what, (left, top), (pw, ph), n in laid:
        patch = picture.crop((left, top, left + pw, top + ph))
        ground = Image.new('RGB', (pw * n, ph))
        for k in range(n):
            ground.paste(patch, (k * pw, 0))
        rows.append({'ground': what, 'patch': [left, top, left + pw, top + ph], 'laidTimes': n, 'picture': ground})
    for j, kind in enumerate(('taken', 'edged')):
        x = PAD
        for r in rows:
            ground = r['picture']
            step = ground.width / 2
            g, here = ground, []
            for k, l in enumerate(looks):
                g, cell, num = OG.lay(g, l[kind], step * (k + 0.5), G5.FEET_Y)
                m = differ.measure(g.crop(cell), ground.crop(cell))
                if m is None or m[1] == 0:
                    sys.exit(f'STOPPED, no sheet written: {l["name"]} on {r["ground"]}: the ground with it and the ground alone are one picture')
                here.append({'p10': round(num[0], 2), 'middle': round(num[1], 2), 'contourPx': num[2], 'differPx': m[1]})
            r['asTaken' if kind == 'taken' else 'darkEdge'] = here
            dr.text((x, y), f'{r["ground"]}, ' + ('as taken' if kind == 'taken' else 'the dark edge'), font=font, fill=S.TITLE)
            out.paste(g, (x, y + LABEL))
            x += ground.width + PAD
            if kind == 'edged':
                pair = [g.crop((round(step * (k + 0.5)) - cw // 2, G5.FEET_Y - G5.CELL_UP, round(step * (k + 0.5)) - cw // 2 + cw, G5.FEET_Y + G5.CELL_DOWN)) for k in range(2)]
                both = differ.measure(pair[0], pair[1])
                if both is None or both[1] == 0:
                    sys.exit(f'STOPPED, no sheet written: on {r["ground"]} the cells of take 1 and take 2 are one picture')
                r['takesDifferPx'] = both[1]
                cells += [(r['ground'], l['name'], c) for l, c in zip(looks, pair)]
        y += LABEL + ground_h + PAD
    for r in rows:
        del r['picture']
    for k, (what, name, c) in enumerate(cells):
        x = PAD + k * (cw * ZOOM + PAD)
        for row, words in enumerate((name, f'{what}, edge, {ZOOM * 100} percent')):
            if dr.textlength(words, font=font) > cw * ZOOM:
                sys.exit(f'the label {words!r} is wider than its cell of {cw * ZOOM} px')
            dr.text((x, y + row * LABEL), words, font=font, fill=S.TITLE)
        out.paste(c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST), (x, y + 2 * LABEL))
    lines = [
        'WHY: the first sheet of his keys copies its look. In take 1 of the look the blade slants down and FORWARD across both shins (my words asked it so; my own fault 1 on the sheet of 7:38 PM MT); in the rest sheet '
        'the blade crosses the legs in every figure, though each pose after the first was asked with the blade clear of the legs. By the lead\'s ruling of 7:43 PM MT the look was taken again before any more keys.',
        'TAKE 2, as asked: the same frozen corpse warrior, the broadsword low in the sword hand with the blade down and BACK behind the rear leg; both legs are whole from the hip to the boot and the blade crosses neither. '
        'It was passed the same three pictures as take 1: EN18-1 cut off approved EN18, EN18 whole, the Giant Boar Raider cut off approved EN3.',
        'THE PAINTER\'S OWN FAULTS of take 2: (1) he leans further forward and stands wider, so the figure is nearly as wide as tall where take 1 was upright: at the class\'s length he is drawn a little shorter in the body. '
        '(2) The skin is more mottled, brown with pale ice, where take 1 was a more even slate blue; the regular EN18-1 is nearer take 1 in colour. (3) The blade behind the leg is the darkest thing on the dark paving and reads less than the body there.',
        f'THE PAGE LAYS THEM, NOT THE GAME: each look by one resampling to the class Giant\'s drawn length, {L:g} L (game-plan/BALANCE-feel.md l.240), at {px:g} px a L; no contact shadow. '
        f'The approved LA5 ({OG.APPROVED}, sha256 {sha[:16]}..., equal to the approved set\'s list); the game\'s floors of land 5 are not painted.',
        'THE PAINTER\'S ROUGH MEASURE (contour against the ground under it; the tenth part from below / the middle; NOT the judge of the bodies\' builder), with the dark edge: '
        + '; '.join(f'{r["ground"]}: take 1 {r["darkEdge"][0]["p10"]:.2f} / {r["darkEdge"][0]["middle"]:.2f}, take 2 {r["darkEdge"][1]["p10"]:.2f} / {r["darkEdge"][1]["middle"]:.2f}' for r in rows) + '.',
        f'MEASURED before this sheet was written: each cell with a look differs from the ground alone, and the cells of take 1 and take 2 differ from one another by more than {differ.SEEN} of 255 on '
        + '; '.join(f'{r["takesDifferPx"]} px ({r["ground"]})' for r in rows) + '.',
        'NO OTHER KEY OF HIS IS ASKED before the lead\'s word on take 2. WORKING PICTURES, not approved: what Brandon has not seen is not approved. NOT in the game: no key is cut, no part.json stands. ' + FL.STATUS,
    ]
    sheet_im = S.legend(out, 'The Giant Frost Draugr: THE FIRST SHEET OF HIS KEYS STILL TANGLES BLADE AND LEGS, so THE LOOK IS TAKEN AGAIN: take 2, kept by the painter as a working look for the lead\'s eye.', lines)
    head = 'Dusk Knight - Work In Progress - Giant Frost Draugr, his first key sheet and the look taken again, take 1 beside take 2'
    name = f'{head} - {sheet_im.width}x{sheet_im.height}.jpg'
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    for old in os.listdir(os.path.join(HERE, 'proof')):
        if old.startswith(head) and old != name:
            os.remove(os.path.join(HERE, 'proof', old))
    size = S.write(sheet_im, os.path.join(HERE, 'proof', name))
    json.dump({'tree': S.tree(), 'approved': OG.APPROVED, 'approvedSha256': sha, 'pxPerL': px, 'drawnLengthL': L,
               'looks': [{k: l[k] for k in ('name', 'model', 'file', 'take', 'canvas', 'outline', 'paintOnEdge')} for l in looks],
               'keysSheet': {'file': 'assets-src/body-la5-giant-frost-draugr/original/t1_rest.png', 'canvas': [keys.width, keys.height]},
               'grounds': rows, 'sheet': name, 'bytes': size},
              open(os.path.join(HERE, 'proof', 'second-look-measures.json'), 'w'), indent=1)
    print(f'{name}: {size} B')


if __name__ == '__main__':
    main()
