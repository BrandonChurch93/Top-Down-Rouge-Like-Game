#!/usr/bin/env python3
"""THE BAKED EDGE'S SHEET: one body two-layered and baked, side by side, from the game's own painter's stills.

The lead's ruling of Dec 6, 2026, 12:49 AM MT (the proof) and of 12:53 AM MT (the early look). No picture is generated.

  python3 assets-src/body-common/baked-proof.py ledger <two|baked> [<part> ...]
      on a tree where `npm run art`, the levels and the picture ledger were made: writes
      out/work/bodies/baked/<way>/LEDGER.json (the megabytes the pack and the ledger say of that tree)
  python3 assets-src/body-common/baked-proof.py sheet --two <folder> --baked <folder> --main <short sha> [--out <folder>]
      the two folders of src/world/bodies/dev/baked-still.mjs (each with BAKED.json and, where measured, LEDGER.json):
      proves the stills of the two ways differ, measures every pair, and lays the sheet with its legend

A PAIR is one moment of one body in one window on one floor, the two ways cut by ONE box (the body's own box, read
from the same strip drawn on flat black, both ways' together). The differences are counted on the stills at 100
percent, in the pixels of that box. The sheet shows each pair at 300 and at 100 percent (the page's own nearest-pixel
enlargement, not this script's), and the worst pair of a hit again at 600 percent (this script's, nearest pixel).
No number of the game is typed here.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
MB = 1e6
WINDOW_WORDS = {'wide': 'computer, 1920x1080', 'ipad': 'iPad, 2048x1536', 'phoneUpright': 'upright phone, 1179x2556', 'phoneSideways': 'sideways phone, 2556x1179'}
# the sheet's own: the room round a body's box in px of the still at 100 percent, the gaps and the paper
ROOM, GAP, PAD, PAPER, INK, HEAD = 10, 10, 16, (14, 14, 16), (236, 236, 230), (240, 214, 140)
# the sheet's own: which moments an elite is shown in at 300 percent (the others at 100 alone would say nothing of its rim)
ELITE_SHOWN = ('standing', 'at a hit, flashing on')
LEAVE_OUT = ('at a hit, flashing reduced',)


def ledger(way, only=()):
    pack = json.load(open(os.path.join(ROOT, 'public', 'assets', 'la1', 'pack.json')))
    peak = None
    for line in open(os.path.join(ROOT, 'pipeline', 'PICTURE-MEMORY.tsv'), encoding='utf8'):
        r = line.rstrip('\n').split('\t')
        if r[0] == '# peak':
            peak = {'counts': r[1], 'MB': float(r[2].split()[0]), 'of': r[3]}
    if peak is None:
        raise SystemExit('pipeline/PICTURE-MEMORY.tsv holds no row of the peak')
    # THE RECORD OF EVERY BAKED PART (assets-src/body-common/proof/baked-ledger.json; tests/world/bodies/baked.test.ts holds
    # it): on the baked tree the parts are those the pack says the word of; on the two-layered tree (bake.py --undo of the
    # same parts) those the record names already, so the baked side is written first.
    rec_path = os.path.join(HERE, 'proof', 'baked-ledger.json')
    rec = json.load(open(rec_path)) if os.path.exists(rec_path) else {'parts': {}}
    listed = sorted(n for n, v in pack['parts'].items() if v.get('edge') == 'baked' and (not only or n in only)) if way == 'baked' else sorted(rec['parts'])
    if way == 'baked':
        rec['parts'] = {n: v for n, v in rec['parts'].items() if n in listed}
    if not listed:
        raise SystemExit('no part to measure: on the baked tree the pack says the word of none; on the two-layered tree the record names none yet (measure the baked side first)')
    if way == 'two' and any(pack['parts'][n].get('edge') is not None for n in listed):
        raise SystemExit('this pack says the word of a part the record names: it is not the two-layered tree (bake.py --undo, npm run art)')
    parts = {}
    for p in listed:
        names = [n for n in pack['frames'] if n.startswith(p + '/')]
        g = pack['groups'].get(p)
        parts[p] = {'word': pack['parts'][p].get('edge'), 'frames': len(names), 'edgeFrames': sum('/edge-' in n for n in names),
                    'framesMB': round(sum(pack['frames'][n]['w'] * pack['frames'][n]['h'] * 4 for n in names) / MB, 3),
                    'groupMB': None if g is None else round(g['memoryBytes'] / MB, 3),
                    'groupSheets': None if g is None else [[pack['sheets'][i]['width'], pack['sheets'][i]['height']] for i in g['sheets']]}
    tree = subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    out = {'way': way, 'tree': tree, 'la1MB': round(pack['memoryBytes'] / MB, 3), 'peak': peak, 'parts': parts}
    path = os.path.join(ROOT, 'out', 'work', 'bodies', 'baked', way, 'LEDGER.json')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    json.dump(out, open(path, 'w'), indent=1)
    dirty = subprocess.run(['git', 'status', '--porcelain', '--', 'assets-src', 'src', 'pipeline/art'], cwd=ROOT, capture_output=True, text=True).stdout.strip().splitlines()
    rec['what'] = "The megabytes of the baked edge, MEASURED by the pack and the picture ledger (python3 assets-src/body-common/baked-proof.py ledger <two|baked>, after npm run art, pipeline/art/dev/levels.mjs --write and src/app/doorways/picture-memory.mjs): `two` is the tree named with every listed part's edge a frame of its own again (bake.py --undo, in the working tree alone), `baked` the tree as committed. A part's bytes are its own sheets' as the pack says them (groups.<part>.memoryBytes)."
    rec[way] = {'tree': tree, 'changedInTheWorkingTree': len([d for d in dirty if not d.endswith('proof/baked-ledger.json')]), 'la1Bytes': pack['memoryBytes'], 'peakMB': peak['MB'], 'peakOf': peak['of'], 'peakCounts': peak['counts']}
    for p in listed:
        names = [n for n in pack['frames'] if n.startswith(p + '/')]
        side = {'frames': len(names), 'edgeFrames': sum('/edge-' in n for n in names), 'bytes': pack['groups'][p]['memoryBytes']}
        was = rec['parts'].setdefault(p, {})
        was['sizeL'], was['pxPerL'] = pack['parts'][p]['sizeL'], pack['parts'][p]['pxPerL']
        was[way] = side
    json.dump(rec, open(rec_path, 'w'), indent=1)
    open(rec_path, 'a').write('\n')
    print(f'WROTE {os.path.relpath(path, ROOT)}: ' + '; '.join(f'{p} {v["groupMB"]} MB as sheets, {v["framesMB"]} of frames, {v["frames"]} frames ({v["edgeFrames"]} edge)' for p, v in parts.items()) + f'; LA1 {out["la1MB"]} MB; the peak {peak["MB"]} MB')


def boxes(black, cells):
    """Each cell's box of paint on a strip drawn on flat black: (x0, y0, x1, y1) in the strip, or None."""
    a = np.asarray(black.convert('RGB')).sum(-1) > 0
    w = a.shape[1] / cells
    out = []
    for n in range(cells):
        x0, x1 = int(round(n * w)), int(round((n + 1) * w))
        ys, xs = np.nonzero(a[:, x0:x1])
        out.append(None if not len(xs) else (x0 + int(xs.min()), int(ys.min()), x0 + int(xs.max()) + 1, int(ys.max()) + 1))
    return out


def main(args):
    opt = {args[i][2:]: args[i + 1] for i in range(0, len(args), 2)}
    for k in ('two', 'baked', 'main'):
        if k not in opt:
            raise SystemExit(__doc__)
    said = {w: json.load(open(os.path.join(opt[w], 'BAKED.json'))) for w in ('two', 'baked')}
    led = {w: (json.load(open(os.path.join(opt[w], 'LEDGER.json'))) if os.path.exists(os.path.join(opt[w], 'LEDGER.json')) else None) for w in ('two', 'baked')}
    for w in ('two', 'baked'):
        if said[w]['way'] != w:
            raise SystemExit(f'{opt[w]} holds the stills of the way {said[w]["way"]}')
    if said['two']['seed'] != said['baked']['seed'] or said['two']['windows'] != said['baked']['windows'] or said['two']['parts'] != said['baked']['parts']:
        raise SystemExit('the two runs are not of one seed, one list of windows and one list of bodies')

    def still(way, part, window, ground, zoom, moment):
        s = next(x for x in said[way]['stills'] if x['part'] == part and x['window'] == window and x['ground'] == ground and x['zoom'] == zoom and x['moment'] == moment)
        return s, Image.open(os.path.join(opt[way], os.path.basename(s['file']))).convert('RGB')

    floors = sorted({s['ground'] for s in said['two']['stills'] if s['ground'] != 'black'}, key=lambda f: (f != 'palest', f))
    pairs, same = [], 0
    for window in said['two']['windows']:
        for part in said['two']['parts']:
            for n in sorted({x['moment'] for x in said['two']['stills'] if x['part'] == part and x['window'] == window}):
                s1, b_two = still('two', part, window, 'black', 1, n)
                _, b_baked = still('baked', part, window, 'black', 1, n)
                if b_two.size != b_baked.size:
                    raise SystemExit(f'{part}, {window}, {s1["what"]}: the two ways\' stills are {b_two.size} and {b_baked.size}')
                a, b = boxes(b_two, 1)[0], boxes(b_baked, 1)[0]
                if a is None or b is None:
                    raise SystemExit(f'{part}, {window}, {s1["what"]}: a still on flat black holds no body')
                m = {'what': s1['what']}
                for floor in floors:
                    at = {(way, z): still(way, part, window, floor, z, n)[1] for way in ('two', 'baked') for z in said['two']['zooms']}
                    box = (max(0, min(a[0], b[0]) - ROOM), max(0, min(a[1], b[1]) - ROOM), min(b_two.width, max(a[2], b[2]) + ROOM), min(b_two.height, max(a[3], b[3]) + ROOM))
                    one = {w: np.asarray(at[(w, 1)].crop(box)).astype(int) for w in ('two', 'baked')}
                    d = np.abs(one['two'] - one['baked']).max(-1)
                    cut = {(w, z): at[(w, z)].crop(tuple(v * z for v in box)) for w in ('two', 'baked') for z in said['two']['zooms']}
                    if not d.any():
                        same += 1
                    pairs.append({'window': window, 'part': part, 'elite': s1['elite'], 'floor': floor, 'moment': m['what'], 'box': list(box), 'px': int(d.size),
                                  'pxDiffer': int((d > 0).sum()), 'pxOver15': int((d > 15).sum()), 'most': int(d.max()), 'cut': cut})
    if not pairs:
        raise SystemExit('no pair was read')
    if same == len(pairs):
        raise SystemExit('THE STILLS OF THE TWO WAYS DO NOT DIFFER in any pair: nothing is proved by setting them side by side')
    print(f'PROVED: the stills of the two ways differ in {len(pairs) - same} of {len(pairs)} pairs ({same} pairs are the same pixel for pixel)')

    font, small, head = ImageFont.load_default(size=15), ImageFont.load_default(size=13), ImageFont.load_default(size=20)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrap(text, f, width):
        lines, line = [], ''
        for word in text.split(' '):
            t = (line + ' ' + word).strip()
            if probe.textlength(t, font=f) <= width or not line:
                line = t
            else:
                lines.append(line); line = word
        return lines + ([line] if line else [])

    shown = [p for p in pairs if p['moment'] not in LEAVE_OUT]
    worst = sorted(shown, key=lambda p: (-p['pxOver15'], -p['most'], -p['pxDiffer']))
    hit = next((p for p in worst if p['moment'].startswith('at a hit, flashing on') and not p['elite']), None)

    def named(part, elite):
        body = ' '.join(w.capitalize() for w in part.split('-')[2:] if w != 'elite')
        return f'THE {body.upper()} AS AN ELITE, with its rim (the line by code)' if elite else f'THE {body.upper()}'
    elite_of = {p['part']: p['elite'] for p in pairs}
    zooms = sorted(said['two']['zooms'], reverse=True)
    mbs = []
    for p in said['two']['parts']:
        a, b = (led['two'] or {}).get('parts', {}).get(p), (led['baked'] or {}).get('parts', {}).get(p)
        if a and b:
            mbs.append(f'{named(p, elite_of[p])}: {a["groupMB"]:.2f} MB as sheets two-layered ({a["frames"]} frames, {a["edgeFrames"]} of them edge frames), {b["groupMB"]:.2f} MB baked ({b["frames"]} frames)')
        else:
            a, b = said['two']['pack'][p], said['baked']['pack'][p]
            mbs.append(f'{named(p, elite_of[p])}: frames {a["framesBytes"] / MB:.2f} MB two-layered ({a["frames"]} frames, {a["edgeFrames"]} edge), {b["framesBytes"] / MB:.2f} MB baked ({b["frames"]} frames); the ledger NOT RUN on it')
    peaks = f'THE LEDGER\'S PEAK: {led["two"]["peak"]["MB"]:.1f} MB two-layered, {led["baked"]["peak"]["MB"]:.1f} MB baked; land 1 whole {led["two"]["la1MB"]:.1f} and {led["baked"]["la1MB"]:.1f} MB (npm run art, the levels and the ledger run on the trees {led["two"]["tree"][:8]} and {led["baked"]["tree"][:8]}).' if led['two'] and led['baked'] else 'THE LEDGER: NOT RUN.'
    WIDTH = 0
    blocks = []
    for window in said['two']['windows']:
        for floor in floors:
            rows = []
            for part in said['two']['parts']:
                ps = [p for p in shown if p['window'] == window and p['floor'] == floor and p['part'] == part]
                for z in zooms:
                    row = [p for p in ps if not (p['elite'] and z > 1 and p['moment'] not in ELITE_SHOWN)]
                    if row:
                        rows.append((part, z, row))
                        WIDTH = max(WIDTH, sum(2 * p['cut'][('two', z)].width + GAP + 2 * GAP for p in row))
            blocks.append((window, floor, rows))
    WIDTH = max(WIDTH + 2 * PAD, 1500)

    px = {w: next(s['pxPerL'] for s in said['two']['stills'] if s['window'] == w) for w in said['two']['windows']}
    legend = [
        f'MADE BY assets-src/body-common/baked-proof.py from the stills of src/world/bodies/dev/baked-still.mjs (the game\'s own painter and the pack made of each tree\'s sources; seed {said["two"]["seed"]}; {said["two"]["browser"]}). TWO-LAYERED: the tree {said["two"]["tree"]}. BAKED: the tree {said["baked"]["tree"]}. Both hold main {opt["main"]}.',
        'EACH PAIR: left the body as today (its key, then its dark edge, a frame of its own), right the same body with the edge baked into the key (one frame). Both by the same painter\'s rules; the floor is land 1\'s painted floor as the game\'s window draws it, cut at its palest and its darkest place. ' + ', '.join(f'{WINDOW_WORDS.get(w, w)} at {v:.1f} px a L' for w, v in px.items()) + '. The 300 percent is the page\'s nearest pixel.',
        'MEASURED, the megabytes: ' + '; '.join(mbs) + '. ' + peaks,
        f'MEASURED, the differences (on the stills at 100 percent, in each body\'s box): {len(pairs) - same} of {len(pairs)} pairs differ ({len(pairs) - len(shown)} pairs, {", ".join(LEAVE_OUT)}, are measured in baked-edge.json and not drawn here). Under each pair: the pixels that differ at all, those that differ by more than 15 of 255, and the most any channel differs.',
        'WORST FIRST: ' + '; '.join(f'{("the elite" if p["elite"] else "the regular")} {p["moment"]}, {WINDOW_WORDS.get(p["window"], p["window"]).split(",")[0]}, {p["floor"]} floor: {p["pxOver15"]} px over 15, the most {p["most"]}' for p in worst[:4]) + '.',
        'THE ELITE is a part of its own (its keys, its edge and its head layers); it is baked HERE ONLY so that a body with its rim can be seen both ways: the ruling names the regulars alone. NOT DRAWN on this sheet: a hit with flashing reduced and off, a frozen body, the pale line of a danger mark.',
        'The pictures are generated working pictures, NOT APPROVED. ' + STATUS,
    ]
    title = f'THE DARK EDGE BAKED INTO THE KEY: the Boar Raider two-layered (left of each pair) and baked (right), main {opt["main"]}'
    lines = [l for t in legend for l in wrap(t, font, WIDTH - 2 * PAD) + ['']]
    hit_h = 0
    if hit:
        hz = 6
        hit_cut = {w: hit['cut'][(w, 1)].resize((hit['cut'][(w, 1)].width * hz, hit['cut'][(w, 1)].height * hz), Image.NEAREST) for w in ('two', 'baked')}
        hit_h = hit_cut['two'].height + 60
    height = PAD + 30 + len(lines) * 19 + hit_h
    for window, floor, rows in blocks:
        height += 34 + sum(max(p['cut'][('two', z)].height for p in row) + 56 + 22 for _, z, row in rows)
    sheet = Image.new('RGB', (WIDTH, height + PAD), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    d.text((PAD, y), title, font=head, fill=HEAD); y += 30
    for l in lines:
        d.text((PAD, y), l, font=font, fill=INK); y += 19
    if hit:
        d.text((PAD, y), f'THE FAULT SEEN FIRST, at 600 percent: {hit["moment"]}, {WINDOW_WORDS.get(hit["window"], hit["window"])}, {hit["floor"]} floor. Two-layered, the white shape of the flash lies inside the dark edge; baked, the white shape is the key\'s, which holds the edge, so the white covers the dark edge for the length of the hit.', font=font, fill=HEAD)
        y += 24
        x = PAD
        for w, word in (('two', 'two-layered (today)'), ('baked', 'baked')):
            sheet.paste(hit_cut[w], (x, y)); d.text((x, y + hit_cut[w].height + 4), word, font=font, fill=INK); x += hit_cut[w].width + 2 * GAP
        y += hit_cut['two'].height + 36
    for window, floor, rows in blocks:
        d.text((PAD, y), f'{WINDOW_WORDS.get(window, window).upper()}, THE {floor.upper()} FLOOR', font=head, fill=HEAD); y += 34
        for part, z, row in rows:
            d.text((PAD, y), f'{named(part, elite_of[part])}, at {z * 100} percent', font=font, fill=HEAD); y += 22
            x, hmax = PAD, max(p['cut'][('two', z)].height for p in row)
            for p in row:
                a, b = p['cut'][('two', z)], p['cut'][('baked', z)]
                sheet.paste(a, (x, y)); sheet.paste(b, (x + a.width + GAP, y))
                wpair = 2 * a.width + GAP
                for n, l in enumerate(wrap(p['moment'], small, max(wpair, 120))[:2] if z > 1 else []):
                    d.text((x, y + hmax + 3 + n * 14), l, font=small, fill=INK)
                if z > 1:
                    d.text((x, y + hmax + 3 + 28, ), f'{p["pxDiffer"]} px differ, {p["pxOver15"]} over 15, most {p["most"]}', font=small, fill=(170, 170, 160))
                x += wpair + 2 * GAP
            y += hmax + (56 if z > 1 else 14)
    sheet = sheet.crop((0, 0, WIDTH, y + PAD))
    out_dir = opt.get('out', os.path.join(HERE, 'proof'))
    os.makedirs(out_dir, exist_ok=True)
    name = f'Dusk Knight - Boar Raider, the dark edge two-layered beside baked at 100 and 300 percent (main {opt["main"]}) - {sheet.width}x{sheet.height}.jpg'
    path = os.path.join(out_dir, name)
    sheet.save(path, quality=92)
    facts = {'sheet': name, 'two': said['two']['tree'], 'baked': said['baked']['tree'], 'main': opt['main'], 'ledger': led, 'pack': {w: said[w]['pack'] for w in ('two', 'baked')},
             'pairs': [{k: v for k, v in p.items() if k != 'cut'} for p in pairs], 'pairsTheSame': same}
    json.dump(facts, open(os.path.join(out_dir, 'baked-edge.json'), 'w'), indent=1)
    print(f'WROTE {name} {os.path.getsize(path)} bytes')
    for p in worst[:6]:
        print(f'  {p["part"]} {p["moment"]}, {p["window"]}, {p["floor"]}: {p["pxDiffer"]} of {p["px"]} px differ, {p["pxOver15"]} over 15, most {p["most"]}')


if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[1] == 'ledger':
        ledger(sys.argv[2], sys.argv[3:])
    elif len(sys.argv) >= 2 and sys.argv[1] == 'sheet':
        main(sys.argv[2:])
    else:
        raise SystemExit(__doc__)
