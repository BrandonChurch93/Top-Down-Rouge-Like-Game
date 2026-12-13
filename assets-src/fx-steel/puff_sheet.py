#!/usr/bin/env python3
"""
THE DEATHSHEAD'S DUST CLOUD OF ITS OWN PUFFS, BESIDE ITS FIRST TAKE, ON ONE SHEET (the keeper's row O3531; the lead's pr269 of
Dec 13, 2026, 2:42 AM MT: "YES, ONE take for a grey puff of the clouds own"). A WORKING LOOK: nothing here is judged finished.

TWO STATES SIDE BY SIDE, so the script PROVES the stills differ before a leaf is written:
  FIRST   the stills of the first take (the steel part's two kept pieces of dust, greyed by a shape under each): the dirs of --first,
          made by `still.mjs --cloudstand` with the pack of public/assets, which holds no puff of the cloud's own;
  OWN     the same shots with the cloud's own puffs: the dirs of --own, made by the same call with
          `--scratchpieces <the folder assets-src/fx-steel/puff_scratch.mjs wrote>:common:fx-steel`, so that the page's COPY of the
          pack holds the six frames as the pack's own script cuts them (in no pack of the game until the sheets builder packs).
Each shot is two pictures of one tick: the game's own painter (src/world/effects/cloud.ts, dustCloud) on the dev page's stand-in
ring, and its TWIN (the stand-in painted by nothing). All is read from the DRAWN stills, never from the state.

  python3 -B assets-src/fx-steel/puff_sheet.py --first <dirs> --own <dirs> --look
        # writes ONE picture, out/work/puff-look.png, for the maker's own eye
  python3 -B assets-src/fx-steel/puff_sheet.py --first <dirs> --own <dirs> --cells <label=window:shot,...>
        [--alone <label=window:shot,...>] [--strip <window:shot,...>] [--leaves "<n,n;n,n>"] --pieces <the scratch folder> --faults <a text file>
        --head <full sha> --over <the full sha the head lies over> --stands <the full sha of the main that stands at origin>
        --how "<how that main lies to the head, as MEASURED on the seat just before the run, with its clock>"
        --read <the clock of that reading> --to assets-src/fx-steel/proof
        # writes the sheet (with --leaves, a sheet a leaf: the blocks parted among them) and its measures (a json) into --to, nothing else;
        # every leaf is made in memory and all are laid as files only where each is under the most bytes: this script removes nothing

PROVES before a leaf is written, and stops (exit 2), writing nothing, if a proof fails:
  1. of every shot of --own, all that dust_cloud_sheet.py proves of a shot (not the same picture as its twin; of ONE cloud that
     hangs, the dust's middle near the ring's middle and no dust far outside; the ring neither bare nor full);
  2. THE TWO STATES DIFFER: in every cell of --cells the still of FIRST and the still of OWN differ in more than LEAST px;
  3. THE REST IS THE SAME PICTURE: in every cell of --cells the two TWINS (FIRST's and OWN's) are of one size and differ in no
     more than SAME px, so that what differs between the two stills is the dust alone (the count is said; 0 wanted).
--alone names shots that stand in --own alone (a window the first take was never stilled at): proven by 1, shown with their twin.
"""
import argparse
import hashlib
import io
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import dust_cloud_sheet as base  # noqa: E402  (this folder's own: measure, prove, cut, words, wrap, font and the terms)

SAME = 0        # px: the two twins of one cell differ in no more than this
GROUND = (36, 66, 58)   # the swatch the six pieces are shown over: no colour of the game, a dark green as the Glade's grass


def twins_differ(a, b):
    ta, tb = base.load(os.path.join(a['dir'], a['twin'])), base.load(os.path.join(b['dir'], b['twin']))
    if ta.shape != tb.shape:
        return None
    return int((np.abs(ta - tb).max(axis=2) > base.SEEN).sum())


def stills_differ(a, b):
    ga, gb = base.load(os.path.join(a['dir'], a['file'])), base.load(os.path.join(b['dir'], b['file']))
    if ga.shape != gb.shape:
        return None
    return int((np.abs(ga - gb).max(axis=2) > base.SEEN).sum())


def gather(dirs):
    done = {}
    for s in base.shots_of(dirs):
        m, kept = base.measure(s)
        key = (s['window'], s['shot'])
        if key in done:
            sys.exit(f"STOP: {key} stands twice in {dirs}")
        done[key] = (m, kept, s)
        print(f"{os.path.basename(s['dir'])} {s['window']} {s['shot']}: {base.words(m)}; faults: {base.prove(m) or 'none'}", flush=True)
    return done


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--first', required=True)
    p.add_argument('--own', required=True)
    p.add_argument('--look', action='store_true')
    p.add_argument('--cells', default='')
    p.add_argument('--alone', default='')
    p.add_argument('--strip', default='')
    p.add_argument('--leaves', default='')
    p.add_argument('--pieces')
    p.add_argument('--faults')
    p.add_argument('--over')
    p.add_argument('--stands')
    p.add_argument('--how')
    p.add_argument('--read')
    p.add_argument('--head')
    p.add_argument('--to')
    a = p.parse_args()
    first, own = gather(a.first.split(',')), gather(a.own.split(','))
    if not first or not own:
        sys.exit('STOP: no shot in those dirs')
    f_head, f_text, f_small = base.font(30), base.font(20), base.font(16)
    INK, PAPER, RULE = base.INK, base.PAPER, base.RULE

    if a.look:
        rows = []
        for key, (m, kept, _s) in own.items():
            side = kept[0].width
            has = key in first and first[key][1][0].width == side
            row = Image.new('RGB', (side * 3 + 20, side + 44), PAPER)
            d = ImageDraw.Draw(row)
            d.text((4, 2), f"{key[0]} {key[1]} t{m['tick']} ring r {m['ringRadiusPx']} px; OWN: {base.words(m)}", fill=INK, font=f_small)
            d.text((4, 22), ('first take | ' if has else '(no first take) | ') + 'own puffs | twin', fill=INK, font=f_small)
            if has:
                row.paste(first[key][1][0], (0, 44))
            row.paste(kept[0], (side + 10, 44))
            row.paste(kept[1], (side * 2 + 20, 44))
            rows.append(row)
        sheet = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), PAPER)
        y = 0
        for r in rows:
            sheet.paste(r, (0, y))
            y += r.height
        os.makedirs('out/work', exist_ok=True)
        sheet.save('out/work/puff-look.png')
        print(f'out/work/puff-look.png {sheet.width}x{sheet.height}')
        return

    for need in ('cells', 'pieces', 'faults', 'over', 'stands', 'how', 'read', 'head', 'to'):
        if not getattr(a, need):
            sys.exit(f'STOP: --{need} is wanted for the sheet')

    def find(spec, among, what):
        window, shot = spec.split(':')
        if (window, shot) not in among:
            sys.exit(f'STOP: {spec} is no shot of {what}')
        return (window, shot)

    cells = [(c.split('=')[0], find(c.split('=')[1], own, '--own')) for c in a.cells.split(',') if c]
    alone = [(c.split('=')[0], find(c.split('=')[1], own, '--own')) for c in a.alone.split(',') if c]
    strip = [find(c, own, '--own') for c in a.strip.split(',') if c]

    # THE PROOFS, all before anything is written
    stops = []
    for key, (m, _kept, _s) in own.items():
        for fault in base.prove(m):
            stops.append(f'{key}: {fault}')
    pairs = {}
    for label, key in cells:
        if key not in first:
            stops.append(f'{key}: no still of the first take stands for this cell')
            continue
        d1, d2 = stills_differ(first[key][2], own[key][2]), twins_differ(first[key][2], own[key][2])
        if d1 is None or d2 is None:
            stops.append(f'{key}: the stills of the two states are not of one size')
            continue
        pairs[key] = {'theTwoStillsDifferPx': d1, 'theTwoTwinsDifferPx': d2}
        if d1 <= base.LEAST:
            stops.append(f'{key}: the first take and the own puffs are the same picture ({d1} px differ, more than {base.LEAST} wanted)')
        if d2 > SAME:
            stops.append(f'{key}: the two twins differ in {d2} px ({SAME} at the most wanted): more than the dust differs between the two states')
        print(f"{key[0]} {key[1]}: first and own differ in {d1} px; their twins in {d2} px (0 wanted)", flush=True)
    if stops:
        for line in stops:
            print('STOP: ' + line)
        sys.exit(2)

    faults = open(a.faults).read().strip()
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    blocks = []

    # the six pieces as the pack's own script cuts them, at true size and three times as large, over a swatch
    index = json.load(open(os.path.join(a.pieces, 'index.json')))
    tiles = [Image.open(os.path.join(a.pieces, pc['file'])).convert('RGBA') for pc in index['pieces']]
    gap, big = 16, 3
    w_all = sum(t.width * big + gap for t in tiles) + sum(t.width + gap for t in tiles) + gap
    h_all = max(t.height for t in tiles) * big
    block = Image.new('RGB', (w_all, h_all + 60), PAPER)
    d = ImageDraw.Draw(block)
    d.text((12, 6), f"THE TAKE: the six pieces as the pack's own script cuts them ({', '.join(str(t.width) + 'x' + str(t.height) for t in tiles)} px in the pack), three times as large and at true size, over a swatch of no colour of the game", fill=INK, font=f_small)
    sw = Image.new('RGBA', (w_all - 2 * gap + gap, h_all + 12), GROUND + (255,))
    x = gap // 2
    for t in tiles:
        sw.alpha_composite(t.resize((t.width * big, t.height * big), Image.NEAREST), (x, 6 + (h_all - t.height * big) // 2))
        x += t.width * big + gap
    for t in tiles:
        sw.alpha_composite(t, (x, 6 + (h_all - t.height) // 2))
        x += t.width + gap
    block.paste(sw.convert('RGB'), (gap // 2, 36))
    blocks.append(block)

    by_window = {}
    for label, key in cells:
        by_window.setdefault(key[0], []).append((label, key))
    for window, items in by_window.items():
        m0 = own[items[0][1]][0]
        side = max(own[k][1][0].width for _, k in items)
        cols = 2 if side * 6 + 100 <= 3600 else 1
        rows_n = -(-len(items) // cols)
        cell_w, cell_h = side * 3 + 3 * 8 + 12, side + 100
        block = Image.new('RGB', (cols * cell_w + 12, rows_n * cell_h + 44), PAPER)
        d = ImageDraw.Draw(block)
        d.text((12, 6), f"{window} {m0['size'][0]}x{m0['size'][1]}, at true size (a px of the still is a px here); the ring's radius {m0['ringRadiusPx']} px. Each cell: THE FIRST TAKE | THE CLOUD'S OWN PUFFS | the twin (no cloud)", fill=INK, font=f_text)
        for i, (label, key) in enumerate(items):
            x, y = 12 + (i % cols) * cell_w, 44 + (i // cols) * cell_h
            d.text((x, y), label, fill=INK, font=f_text)
            d.text((x, y + 26), 'first take: ' + base.words(first[key][0]), fill=INK, font=f_small)
            d.text((x, y + 46), 'own puffs: ' + base.words(own[key][0]), fill=INK, font=f_small)
            d.text((x, y + 66), f"the two stills differ in {pairs[key]['theTwoStillsDifferPx']} px; their twins in {pairs[key]['theTwoTwinsDifferPx']} px (0 wanted)", fill=INK, font=f_small)
            block.paste(first[key][1][0], (x, y + 90))
            block.paste(own[key][1][0], (x + side + 8, y + 90))
            block.paste(own[key][1][1], (x + 2 * (side + 8), y + 90))
        blocks.append(block)
    if alone:
        sides = [own[k][1][0].width for _, k in alone]
        block = Image.new('RGB', (sum(2 * s + 8 + 24 for s in sides) + 12, max(sides) + 96), PAPER)
        d = ImageDraw.Draw(block)
        d.text((12, 6), "THE OTHER WINDOWS, the cloud's own puffs alone (the first take was not stilled there), at true size. Each cell: THE CLOUD'S OWN PUFFS | the twin (no cloud)", fill=INK, font=f_text)
        x = 12
        for (label, key), side in zip(alone, sides):
            m = own[key][0]
            d.text((x, 36), f"{label}: {key[0]} {m['size'][0]}x{m['size'][1]}, the ring's radius {m['ringRadiusPx']} px", fill=INK, font=f_small)
            d.text((x, 58), base.words(m), fill=INK, font=f_small)
            block.paste(own[key][1][0], (x, 84))
            block.paste(own[key][1][1], (x + side + 8, 84))
            x += 2 * side + 8 + 24
        blocks.append(block)
    if strip:
        side = max(own[k][1][0].width for k in strip)
        block = Image.new('RGB', (len(strip) * (side + 12) + 12, side + 100), PAPER)
        d = ImageDraw.Draw(block)
        d.text((12, 6), "ITS LIFE AND THE FAN, the cloud's own puffs, stills of one cloud (a look that moves is not judged on stills): the share of its life or of the fan under each", fill=INK, font=f_text)
        for i, key in enumerate(strip):
            m, game = own[key][0], own[key][1][0]
            x = 12 + i * (side + 12)
            c = m['asked']['clouds'][0]
            d.text((x, 40), f"{c.get('state', 'hangs')} {c['t']}" + (' (Reduce Motion)' if c.get('still') else '') + (' (the Moth lost at it)' if c.get('held') else ''), fill=INK, font=f_text)
            d.text((x, 66), base.words(m)[:int(side / 8.5)], fill=INK, font=f_small)
            block.paste(game, (x, 92))
        blocks.append(block)

    # THE LEAVES. --leaves "0,1,4;2,3": the blocks of each leaf by their number, in the order they are laid above (0: the pieces; then one block a window of
    # --cells, in the order the windows are first named; then --alone; then --strip). Left out: one leaf of all. Every block stands in one leaf and one alone.
    # Asked for where one leaf of all is over the most bytes of a proof (Dec 13, 2026, 4:34 AM MT: 4,371,102 B, a STOP, nothing written).
    # PICK: the one sheet is parted into leaves, the blocks unchanged and at true size. The lead's rule of the proofs (at most 3,000,000 B each) names no way
    # for a sheet that is over it; a smaller cut or a scaled picture would hide what a px of the still shows. Undo: leave --leaves out.
    if a.leaves:
        leaves = [[int(n) for n in part.split(',') if n] for part in a.leaves.split(';') if part]
        if sorted(n for leaf in leaves for n in leaf) != list(range(len(blocks))):
            sys.exit(f'STOP: --leaves must name each of the {len(blocks)} blocks (0 to {len(blocks) - 1}) once; nothing written')
    else:
        leaves = [list(range(len(blocks)))]
    placed = sum(1 for _k, (m, _kept, _s) in own.items() if m.get('placeAsked'))
    made = []
    for li, leaf in enumerate(leaves):
        mine = [blocks[n] for n in leaf]
        which = f' LEAF {li + 1} OF {len(leaves)}.' if len(leaves) > 1 else ''
        width = max(b.width for b in mine)
        head_lines = base.wrap(probe, "Dusk Knight: the Deathshead's dust cloud of ITS OWN PUFFS beside its first take, a WORKING LOOK (row O3531). The game's own painter on a stand-in of the dev page." + which, f_head, width - 24)
        info = (f"{base.LINE}\nMEASURED on the drawn stills, never from the state: the dust is what differs between a still and its twin (the same tick, the stand-in painted by nothing). "
                f"PROVEN before this leaf was written: the two states differ in every cell (more than {base.LEAST} px; the count stands in each cell) and their twins are one picture (0 px wanted and found); "
                f"every one of the {len(own)} stills of the own puffs differs from its twin; of the {placed} stills of ONE cloud that hangs, the dust's middle lies within {base.NEAR} of the radius of the ring's middle and no dust further out than {base.FAR} radii "
                f"(the place is NOT asked of a cloud the fan throws apart nor of two clouds in one still). "
                f"THE TREE, read {a.read}: head {a.head}, which lies over {a.over}; the main that stands at origin, {a.stands}, {a.how}. Seed 20261202, the Gloaming Glade level 1. "
                f"ONE take, gpt_image_2_6_flare (assets-src/fx-steel/original/t1_puff.png). The six frames stand in NO pack of the game yet: the page lists them in its own copy of the pack, cut by the pack's own script.\n"
                f"WHAT A FRESH EYE WOULD FAULT: {faults}")
        info_lines = base.wrap(probe, info, f_text, width - 24)
        top = len(head_lines) * 38 + len(info_lines) * 26 + 30
        sheet = Image.new('RGB', (width, top + sum(b.height for b in mine) + 12), PAPER)
        d = ImageDraw.Draw(sheet)
        y = 10
        for line in head_lines:
            d.text((12, y), line, fill=INK, font=f_head)
            y += 38
        for line in info_lines:
            d.text((12, y), line, fill=INK, font=f_text)
            y += 26
        y = top
        for b in mine:
            d.line([(0, y - 2), (width, y - 2)], fill=RULE)
            sheet.paste(b, (0, y))
            y += b.height
        leaf_of = f', leaf {li + 1} of {len(leaves)}' if len(leaves) > 1 else ''
        name = f"Dusk Knight - the Deathsheads dust cloud of its own puffs beside its first take, a working look, row O3531{leaf_of} - {sheet.width}x{sheet.height}.png"
        held = io.BytesIO()
        sheet.save(held, format='PNG', optimize=True)
        data = held.getvalue()
        if len(data) > base.MOST_BYTES:
            sys.exit(f'STOP: the sheet{leaf_of} is {len(data)} B, {base.MOST_BYTES} at the most; nothing written')
        made.append((name, data, leaf))
    # every leaf is made in memory and proven under the bound, and the record is made, BEFORE anything is laid as a file: this script removes nothing
    name, data = made[0][0], made[0][1]
    size = len(data)
    rec = {'line': base.LINE, 'row': 'O3531', 'what': "the Deathshead's dust cloud of its own puffs beside its first take, a working look", 'head': a.head, 'theHeadLiesOver': a.over,
           'theMainThatStandsAtOrigin': a.stands, 'howItLiesToTheHead': a.how, 'treeReadAt': a.read,
           'terms': {'SEEN': base.SEEN, 'LEAST': base.LEAST, 'NEAR': base.NEAR, 'FAR': base.FAR, 'CROP': base.CROP, 'SAME': SAME}, 'sheet': name, 'sheetBytes': size,
           'sheetMd5': hashlib.md5(data).hexdigest(), 'faults': faults,
           'thePiecesInThePacksPixels': [{'name': pc['name'], 'size': pc['size'], 'wL': pc['wL'], 'hL': pc['hL']} for pc in index['pieces']],
           'cells': [{'label': label, **pairs[key], 'first': first[key][0], 'own': own[key][0]} for label, key in cells],
           'alone': [{'label': label, **own[key][0]} for label, key in alone], 'strip': [own[key][0] for key in strip],
           **({'leaves': [{'sheet': n, 'sheetBytes': len(dt), 'sheetMd5': hashlib.md5(dt).hexdigest(), 'blocks': lf} for n, dt, lf in made]} if len(made) > 1 else {})}
    text = json.dumps(rec, indent=1) + '\n'
    os.makedirs(a.to, exist_ok=True)
    for n, dt, _lf in made:
        with open(os.path.join(a.to, n), 'wb') as fh:
            fh.write(dt)
    with open(os.path.join(a.to, 'dust-cloud-own-puffs.measures.json'), 'w') as fh:
        fh.write(text)
    for n, dt, _lf in made:
        print(f'{os.path.join(a.to, n)} {len(dt)} B')


if __name__ == '__main__':
    main()
