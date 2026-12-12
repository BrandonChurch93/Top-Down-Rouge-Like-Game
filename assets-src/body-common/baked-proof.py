#!/usr/bin/env python3
"""THE BAKED EDGE'S SHEET: one body two-layered and baked, side by side, from the game's own painter's stills.

The lead's ruling of Dec 6, 2026, 12:49 AM MT (the proof) and of 12:53 AM MT (the early look). No picture is generated.

  python3 assets-src/body-common/baked-proof.py ledger <two|baked> [<part> ...]
      on a tree where `npm run art`, the levels and the picture ledger were made: writes
      out/work/bodies/baked/<way>/LEDGER.json (the megabytes the pack and the ledger say of that tree)
  python3 assets-src/body-common/baked-proof.py ledger baked --of <sha> <folder>
      the same of another owner's head, its two files read into <folder> with no checkout (see `ledger`)
  python3 assets-src/body-common/baked-proof.py sheet --two <folder> --baked <folder> --main <short sha> [--out <folder>]
      the two folders of src/world/bodies/dev/baked-still.mjs (each with BAKED.json and, where measured, LEDGER.json):
      proves the stills of the two ways differ, measures every pair, and lays the sheet with its legend
  python3 assets-src/body-common/baked-proof.py level --two <folder> --baked <folder> --main <short sha> [--out <folder>]
      the two folders of src/world/bodies/dev/ice-level.mjs (each with ICE-LEVEL.json), the same seed and wants on a
      tree two-layered and on the same tree baked: the real level at one tick both ways, cut about the body ridden to
      (an elite with its rim; a body the pale line of a warning mark crosses; a body standing in such a mark), as the
      rules have it and shown frozen (a stand-in of the page, said on the sheet); proves the cuts differ and that the
      body is baked in one run and not in the other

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
ELITE_SHOWN = ('standing', 'at a hit, flashing on', 'frozen')
LEAVE_OUT = ()


def ledger(way, only=(), of=None):
    # `of` = (sha, folder): THE PACK OF ANOTHER OWNER'S HEAD, READ WITH NO CHECKOUT (the lead's bod168 of Dec 10, 2026,
    # 4:53 AM MT: "Make the record anew over that head"; the sheets' builder's agent/world-sheets-table): the folder
    # holds that head's public/assets/la1/pack.json and pipeline/PICTURE-MEMORY.tsv, read file by file from the host
    # (no pack of git is fetched for two files); the record names that head as its tree. The side the record held
    # until then stays in it as `<way>Before`, a part's too where its bytes moved: a tree whose pack is still of the
    # lay before (this painter's own, until that head lands) is held by tests/world/bodies/baked.test.ts to that side.
    root = ROOT if of is None else of[1]
    pack = json.load(open(os.path.join(root, 'public', 'assets', 'la1', 'pack.json')))
    peak = None
    for line in open(os.path.join(root, 'pipeline', 'PICTURE-MEMORY.tsv'), encoding='utf8'):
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
    if way == 'baked' and not only:
        # a run of every part: a part that says the word no more leaves the record. A run for named parts (`only`)
        # writes their lines anew and keeps the others' as they stand (Dec 12, 2026: the pack of the sheets' head
        # 9008c6fa moved one part's bytes; two parts' two-layered side was still owed, baked.test.ts AHEAD, RECORD_OWED)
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
    tree = subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=ROOT, capture_output=True, text=True).stdout.strip() if of is None else of[0]
    out = {'way': way, 'tree': tree, 'la1MB': round(pack['memoryBytes'] / MB, 3), 'peak': peak, 'parts': parts}
    path = os.path.join(ROOT, 'out', 'work', 'bodies', 'baked', way, 'LEDGER.json')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    json.dump(out, open(path, 'w'), indent=1)
    dirty = subprocess.run(['git', 'status', '--porcelain', '--', 'assets-src', 'src', 'pipeline/art'], cwd=ROOT, capture_output=True, text=True).stdout.strip().splitlines()
    if of is not None:
        dirty = []
        # the side as it stood stays, where this one is of another tree
        if rec.get(way, {}).get('tree') not in (None, tree):
            rec[way + 'Before'] = rec[way]
            for p in listed:
                if way in rec['parts'].get(p, {}) and rec['parts'][p][way]['bytes'] != pack['groups'][p]['memoryBytes']:
                    rec['parts'][p][way + 'Before'] = rec['parts'][p][way]
    else:
        # a side measured on this tree itself: the side before it is no pack of this tree any more
        rec.pop(way + 'Before', None)
        for p in listed:
            rec['parts'].get(p, {}).pop(way + 'Before', None)
    rec['what'] = "The megabytes of the baked edge, MEASURED by the pack and the picture ledger (python3 assets-src/body-common/baked-proof.py ledger <two|baked>, after npm run art, pipeline/art/dev/levels.mjs --write and src/app/doorways/picture-memory.mjs): `two` is the tree named with every listed part's edge a frame of its own again (bake.py --undo, in the working tree alone), `baked` the tree as committed. A part's bytes are its own sheets' as the pack says them (groups.<part>.memoryBytes)."
    rec[way] = {'tree': tree, 'changedInTheWorkingTree': len([d for d in dirty if not d.endswith('proof/baked-ledger.json')]), 'la1Bytes': pack['memoryBytes'], 'peakMB': peak['MB'], 'peakOf': peak['of'], 'peakCounts': peak['counts']}
    if of is not None:
        rec[way]['readWithNoCheckout'] = ['public/assets/la1/pack.json', 'pipeline/PICTURE-MEMORY.tsv']
    for p in listed:
        names = [n for n in pack['frames'] if n.startswith(p + '/')]
        side = {'frames': len(names), 'edgeFrames': sum('/edge-' in n for n in names), 'bytes': pack['groups'][p]['memoryBytes']}
        was = rec['parts'].setdefault(p, {})
        was['sizeL'], was['pxPerL'] = pack['parts'][p]['sizeL'], pack['parts'][p]['pxPerL']
        was[way] = side
    json.dump(rec, open(rec_path, 'w'), indent=1)
    open(rec_path, 'a').write('\n')
    print(f'WROTE {os.path.relpath(path, ROOT)}: ' + '; '.join(f'{p} {v["groupMB"]} MB as sheets, {v["framesMB"]} of frames, {v["frames"]} frames ({v["edgeFrames"]} edge)' for p, v in parts.items()) + f'; LA1 {out["la1MB"]} MB; the peak {peak["MB"]} MB')


def tree_line(said):
    """A run's own line of its tree, short: the sha, and where files of the working tree were not that tree's, how many and in which folders."""
    mark = ', with these files not of that tree: '
    if mark not in said:
        return said
    sha, files = said.split(mark)
    files = files.split(', ')
    folders = sorted({'/'.join(f.split('/')[:2]) for f in files})
    return f'{sha}, with {len(files)} files of the working tree not of that tree, in {", ".join(f.split("/")[-1] for f in folders)}'


# the sheet's own: a pixel of the two-layered cut is DARK where its level (0 to 255, the three channels weighed 0.2126, 0.7152, 0.0722) is under this
DARK = 50


def dark_of(two, baked):
    """HOW DARK THE DARK STAYS: the pixels of the two-layered cut that are dark (the edge and the darkest lines of the body),
    their mean level there and the mean level of the same pixels of the baked cut. (count, two, baked), levels of 0 to 255."""
    w = np.array([0.2126, 0.7152, 0.0722])
    a, b = two.astype(float) @ w, baked.astype(float) @ w
    m = a < DARK
    return (int(m.sum()), round(float(a[m].mean()), 1), round(float(b[m].mean()), 1)) if m.any() else (0, None, None)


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
                    pairs.append({'window': window, 'part': part, 'elite': s1['elite'], 'floor': floor, 'moment': m['what'], 'box': list(box), 'px': int(d.size), 'dark': dark_of(one['two'], one['baked']),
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
    names = []
    # ONE SHEET A WINDOW AND A FLOOR: a sheet of a window whole is over the 3 MB a proof sheet may weigh
    for WINDOW, FLOOR in [(w, f) for w in said['two']['windows'] for f in floors]:
        WIDTH = 0
        blocks = []
        hit = next((p for p in worst if p['window'] == WINDOW and p['floor'] == FLOOR and p['moment'].startswith('at a hit, flashing on') and not p['elite']), None)
        for window in [WINDOW]:
            for floor in [FLOOR]:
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
            f'MADE BY assets-src/body-common/baked-proof.py from the stills of src/world/bodies/dev/baked-still.mjs (the game\'s own painter and the pack made of each tree\'s sources; seed {said["two"]["seed"]}; {said["two"]["browser"]}). TWO-LAYERED: the tree {tree_line(said["two"]["tree"])}. BAKED: the tree {tree_line(said["baked"]["tree"])}. Both hold main {opt["main"]}; the two-layered run is the same tree with the bake of the eleven parts taken back in the working tree (bake.py --undo), the baked run\'s one file is the ledger\'s record being written.',
            'EACH PAIR: left the body as today (its key, then its dark edge, a frame of its own), right the same body with the edge baked into the key (one frame). Both by the same painter\'s rules; the floor is land 1\'s painted floor as the game\'s window draws it, cut at its palest and its darkest place. ' + ', '.join(f'{WINDOW_WORDS.get(w, w)} at {v:.1f} px a L' for w, v in px.items()) + '. The 300 percent is the page\'s nearest pixel.',
            'MEASURED, the megabytes: ' + '; '.join(mbs) + '. ' + peaks,
            f'MEASURED, the differences (on the stills at 100 percent, in each body\'s box): {len(pairs) - same} of {len(pairs)} pairs differ, both windows together (every pair is in baked-edge.json). Under each pair, last: HOW DARK THE DARK STAYS, the mean level (0 black to 255 white) of the pixels that are dark two-layered (under 50: the edge and the body\'s darkest lines), left, and of the same pixels baked, right. Before it: the pixels that differ at all, those that differ by more than 15 of 255, and the most any channel differs.',
            'WORST FIRST, in this window on this floor: ' + '; '.join(f'{("the elite" if p["elite"] else "the regular")} {p["moment"]}, {WINDOW_WORDS.get(p["window"], p["window"]).split(",")[0]}, {p["floor"]} floor: {p["pxOver15"]} px over 15, the most {p["most"]}' for p in [q for q in worst if q['window'] == WINDOW and q['floor'] == FLOOR][:6]) + '.',
            'THE ELITE is a part of its own (its keys, its edge and its head layers); baked with the regulars by the lead\'s word of Dec 6, 2026, 1:27 AM MT. FROZEN here is the body as its painter holds it frozen, alone on the floor; the veil of ice of the level, the rim beside a health mark and the pale line of a danger mark are on the sheets "the baked edge in the level" (the real level, both ways).',
            'AT A HIT the white shape of a baked body covers its dark edge for the length of the flash (two-layered it lies inside the edge): TAKEN AS IT IS for the regulars by the lead\'s ruling of Dec 6, 2026, 1:25 AM MT. With flashing reduced and off the painter lays what the player\'s word says, both ways.',
            'The pictures are generated working pictures, NOT APPROVED. ' + STATUS,
        ]
        title = f'THE DARK EDGE BAKED INTO THE KEY: the Boar Raider two-layered (left of each pair) and baked (right), {WINDOW_WORDS.get(WINDOW, WINDOW)}, the {FLOOR} floor, main {opt["main"]}'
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
                        d.text((x, y + hmax + 3 + 28, ), f'{p["pxDiffer"]} px differ, {p["pxOver15"]} over 15, most {p["most"]}; dark {p["dark"][1]} to {p["dark"][2]}', font=small, fill=(170, 170, 160))
                    x += wpair + 2 * GAP
                y += hmax + (56 if z > 1 else 14)
        sheet = sheet.crop((0, 0, WIDTH, y + PAD))
        out_dir = opt.get('out', os.path.join(HERE, 'proof'))
        os.makedirs(out_dir, exist_ok=True)
        name = f'Dusk Knight - Boar Raider, {WINDOW_WORDS.get(WINDOW, WINDOW).split(",")[0]}, {FLOOR} floor, the dark edge two-layered beside baked at 100 and 300 percent (main {opt["main"]}) - {sheet.width}x{sheet.height}.jpg'
        path = os.path.join(out_dir, name)
        sheet.save(path, quality=92)
        names.append(name)
        print(f'WROTE {name} {os.path.getsize(path)} bytes')
    facts = {'sheets': names, 'two': said['two']['tree'], 'baked': said['baked']['tree'], 'main': opt['main'], 'ledger': led, 'pack': {w: said[w]['pack'] for w in ('two', 'baked')},
             'pairs': [{k: v for k, v in p.items() if k != 'cut'} for p in pairs], 'pairsTheSame': same}
    json.dump(facts, open(os.path.join(out_dir, 'baked-edge.json'), 'w'), indent=1)
    for p in worst[:6]:
        print(f'  {p["part"]} {p["moment"]}, {p["window"]}, {p["floor"]}: {p["pxDiffer"]} of {p["px"]} px differ, {p["pxOver15"]} over 15, most {p["most"]}')


LEVEL_WANT = {'elite': 'AN ELITE WITH ITS RIM AND ITS HEALTH MARK', 'line': 'A BODY THE LINE OF A WARNING MARK CROSSES', 'danger': 'A BODY STANDING IN A WARNING MARK OF DANGER'}
LEVEL_WHAT = {'thawed': 'as the rules have it at that tick', 'game': 'the same tick, the body shown frozen (a stand-in of the page): the veil of ice over it'}
# the sheet's own: half the side of the cut about the body, in lengths of the level at the still's own px a L
LEVEL_HALF_L = 1.0


def level(args):
    opt = {args[i][2:]: args[i + 1] for i in range(0, len(args), 2)}
    for k in ('two', 'baked', 'main'):
        if k not in opt:
            raise SystemExit(__doc__)
    said = {w: json.load(open(os.path.join(opt[w], 'ICE-LEVEL.json'))) for w in ('two', 'baked')}
    for k in ('seed', 'windows', 'wants', 'only', 'from', 'within', 'game'):
        if said['two'][k] != said['baked'][k]:
            raise SystemExit(f'the two runs are not of one {k}: {said["two"][k]} and {said["baked"][k]}')
    by = {w: {(s['window'], s['want'], s['what']): s for s in said[w]['stills']} for w in ('two', 'baked')}
    pairs, same = [], 0
    for window in said['two']['windows']:
        for want in said['two']['wants']:
            for what in LEVEL_WHAT:
                a, b = by['two'].get((window, want, what)), by['baked'].get((window, want, what))
                if a is None or b is None:
                    print(f'NOT FOUND by the rules in one of the runs: {window}, {want}, {what}')
                    continue
                for k in ('tick', 'id', 'part', 'form', 'width', 'height'):
                    if a[k] != b[k]:
                        raise SystemExit(f'{window}, {want}: the two runs differ in {k}: {a[k]} and {b[k]} (one seed should give one tick and one body)')
                if a['part'] in said['two']['bakedParts'] or a['part'] not in said['baked']['bakedParts']:
                    raise SystemExit(f'{window}, {want}: {a["part"]} is not two-layered in {opt["two"]} and baked in {opt["baked"]}')
                im = {w: Image.open(os.path.join(opt[w], os.path.basename(s['file']))).convert('RGB') for w, s in (('two', a), ('baked', b))}
                half = int(round(LEVEL_HALF_L * a['at']['pxPerL']))
                cx, cy = int(round(a['at']['px'])), int(round(a['at']['py']))
                box = (max(0, cx - half), max(0, cy - half), min(a['width'], cx + half), min(a['height'], cy + half))
                cut = {w: im[w].crop(box) for w in im}
                d = np.abs(np.asarray(cut['two']).astype(int) - np.asarray(cut['baked']).astype(int)).max(-1)
                if not d.any():
                    same += 1
                pairs.append({'key': a['at'].get('key'), 'dark': dark_of(np.asarray(cut['two']), np.asarray(cut['baked'])), 'window': window, 'want': want, 'what': what, 'part': a['part'], 'form': a['form'], 'id': a['id'], 'tick': a['tick'], 'clockS': a['clockS'], 'pxPerL': a['at']['pxPerL'],
                              'marks': [t['attack'] for t in a.get('tells', [])], 'box': list(box), 'px': int(d.size), 'pxDiffer': int((d > 0).sum()), 'pxOver15': int((d > 15).sum()), 'most': int(d.max()), 'cut': cut})
    if not pairs:
        raise SystemExit('no pair was read')
    if same == len(pairs):
        raise SystemExit(f'THE CUTS OF THE TWO WAYS DO NOT DIFFER in any of the {len(pairs)} pairs: nothing is proved by setting them side by side')
    # A pair the same to the pixel is shown and SAID on the picture, in its place, where the pack gives the cause: the key
    # holds a stored pair of layers (`nohead-<key>`), which the painter lays in the key's stead while the head travels.
    for p in pairs:
        if p['pxDiffer'] == 0:
            frames = json.load(open(os.path.join(opt['two'], 'pack', said['two'].get('pack', 'la1'), 'pack.json')))['frames']
            if f'{p["part"]}/nohead-{p["key"]}' not in frames:
                raise SystemExit(f'{p["window"]}, {p["want"]}, {p["what"]}: the cuts of the two ways are the same to the pixel and the key {p["key"]} holds no stored pair of layers: nothing explains it')
    print(f'PROVED: the cuts of the two ways differ in {len(pairs) - same} of {len(pairs)} pairs' + (': THE SAME TO THE PIXEL: ' + '; '.join(f'{p["window"]}, {p["want"]}, {p["what"]}, key {p["key"]}' for p in pairs if p['pxDiffer'] == 0) if same else ''))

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

    def body(part):
        return ' '.join(w.capitalize() for w in part.split('-')[2:] if w != 'elite')

    Z = 3
    out_dir = opt.get('out', os.path.join(HERE, 'proof'))
    os.makedirs(out_dir, exist_ok=True)
    names = []
    worst = sorted(pairs, key=lambda p: (-p['pxOver15'], -p['most'], -p['pxDiffer']))
    for window in said['two']['windows']:
        ps = [p for p in pairs if p['window'] == window]
        if not ps:
            continue
        side = max(p['cut']['two'].width for p in ps)
        WIDTH = max(2 * (2 * side * Z + GAP) + 2 * GAP + 2 * PAD, 1500)
        legend = [
            f'MADE BY assets-src/body-common/baked-proof.py level from the stills of src/world/bodies/dev/ice-level.mjs: THE REAL LEVEL of land 1, the game\'s own painted floor, its own marks of danger and of health, the rules riding seed {said["two"]["seed"]} with the page\'s rider; {said["two"]["browser"]}. TWO-LAYERED: the tree {tree_line(said["two"]["tree"])}. BAKED: the tree {tree_line(said["baked"]["tree"])}. The two-layered run is the same tree with the bake of the eleven parts taken back in the working tree (bake.py --undo). One seed gives one tick and one body in both runs (held by the script).',
            f'EACH PAIR: left the body as today (its key, then its dark edge, a frame of its own), right the same body at the same tick with the edge baked into its key (one frame). Cut about the body, {2 * LEVEL_HALF_L:g} lengths of the level a side, at {WINDOW_WORDS.get(window, window)}, at the px a L of the level\'s own view at that tick (said over each row; the view opens from its closer start as the run goes on). Above at {Z * 100} percent (this script\'s enlargement, nearest pixel), under it the same at 100 percent.',
            ('THE KNIGHT, his weapons, the effects and the great bodies are laid by the game\'s own painters (the app\'s door, named as the app names it).' if said['two'].get('game') else 'THE KNIGHT AND HIS MOUNT, where a cut shows them, are the page\'s own pale stand-in shapes: this page installs the bodies\' painters alone, the game draws the knight\'s own pictures there.'),
            'THE FREEZE IS A STAND-IN: the rules froze no such body well inside the view on this seed, so the page shows the body frozen in a COPY of the state at a tick the rules gave; the run is not touched. The floor, the marks, the rim, the health mark and the veil are the game\'s own drawing.',
            *(['A PAIR SAID TO BE THE SAME TO THE PIXEL is no slip of the sheet: the key shown there holds a stored pair of layers (the head, and what stays: held by this script on the pack), which the painter lays in the key\'s stead while the head travels (regular.ts). The two layers hold their own outline and the bake does not touch them: both ways draw the same two frames there (STATED, by the code read).'] if any(p['pxDiffer'] == 0 for p in ps) else []),
            f'MEASURED, the differences in each cut at 100 percent, WORST FIRST: ' + '; '.join(f'{body(p["part"])}{" (elite)" if p["form"] == "elite" else ""}, {LEVEL_WANT[p["want"]].lower()}, {"frozen" if p["what"] == "game" else "not frozen"}: {p["pxDiffer"]} of {p["px"]} px differ, {p["pxOver15"]} over 15, the most {p["most"]}' for p in sorted(ps, key=lambda p: (-p['pxOver15'], -p['most'], -p['pxDiffer']))) + '.',
            'The pictures are generated working pictures, NOT APPROVED. ' + STATUS,
        ]
        title = f'THE DARK EDGE BAKED INTO THE KEY, IN THE LEVEL: two-layered (left of each pair) and baked (right), {WINDOW_WORDS.get(window, window)}, main {opt["main"]}'
        lines = [l for t in legend for l in wrap(t, font, WIDTH - 2 * PAD) + ['']]
        wants = [w for w in said['two']['wants'] if any(p['want'] == w for p in ps)]
        height = PAD + 30 + len(lines) * 19 + sum(30 + max(p['cut']['two'].height for p in ps if p['want'] == w) * (Z + 1) + 60 + 3 * GAP for w in wants) + PAD
        sheet = Image.new('RGB', (WIDTH, height), PAPER)
        d = ImageDraw.Draw(sheet)
        y = PAD
        d.text((PAD, y), title, font=head, fill=HEAD); y += 30
        for l in lines:
            d.text((PAD, y), l, font=font, fill=INK); y += 19
        for w in wants:
            row = [p for p in ps if p['want'] == w]
            p0 = row[0]
            d.text((PAD, y), f'{LEVEL_WANT[w]}: the body ridden to, at the cut\'s middle, is the {body(p0["part"])}{" as an elite" if p0["form"] == "elite" else ""} (others of the level stand about it and over it as they are), second {p0["clockS"]:.2f} of the run, {p0["pxPerL"]:.2f} px a L' + (f'; the mark: {", ".join(p0["marks"])}' if p0['marks'] else ''), font=font, fill=HEAD); y += 30
            x, hmax = PAD, max(p['cut']['two'].height for p in row)
            for p in row:
                big = {k: v.resize((v.width * Z, v.height * Z), Image.NEAREST) for k, v in p['cut'].items()}
                sheet.paste(big['two'], (x, y)); sheet.paste(big['baked'], (x + big['two'].width + GAP, y))
                d.text((x, y + hmax * Z + 4), LEVEL_WHAT[p['what']], font=small, fill=INK)
                if p['pxDiffer'] == 0:
                    d.text((x, y + hmax * Z + 20), 'THE SAME TO THE PIXEL in this cut: the head travels, and its two stored layers are laid in both ways (see below)', font=small, fill=(230, 180, 90))
                else:
                    d.text((x, y + hmax * Z + 20), f'{p["pxDiffer"]} px differ, {p["pxOver15"]} over 15, most {p["most"]}; the dark of the whole cut {p["dark"][1]} to {p["dark"][2]} (mean level of the pixels dark two-layered, and of the same baked)', font=small, fill=(170, 170, 160))
                sheet.paste(p['cut']['two'], (x, y + hmax * Z + 44)); sheet.paste(p['cut']['baked'], (x + p['cut']['two'].width + GAP, y + hmax * Z + 44))
                x += 2 * big['two'].width + GAP + 2 * GAP
            y += hmax * (Z + 1) + 44 + 2 * GAP
        sheet = sheet.crop((0, 0, WIDTH, y + PAD))
        name = f'Dusk Knight - the baked edge in the level, {WINDOW_WORDS.get(window, window).split(",")[0]}, two-layered beside baked at 300 and 100 percent (main {opt["main"]}) - {sheet.width}x{sheet.height}.jpg'
        path = os.path.join(out_dir, name)
        sheet.save(path, quality=92)
        names.append(name)
        print(f'WROTE {name} {os.path.getsize(path)} bytes')
    json.dump({'sheets': names, 'two': said['two']['tree'], 'baked': said['baked']['tree'], 'main': opt['main'], 'seed': said['two']['seed'], 'freeze': said['two']['freeze'],
               'pairs': [{k: v for k, v in p.items() if k != 'cut'} for p in pairs]}, open(os.path.join(out_dir, 'baked-level.json'), 'w'), indent=1)
    for p in worst[:6]:
        print(f'  {p["part"]} {p["want"]} {p["what"]}, {p["window"]}: {p["pxDiffer"]} of {p["px"]} px differ, {p["pxOver15"]} over 15, most {p["most"]}')


if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[1] == 'ledger':
        rest = sys.argv[3:]
        if rest[:1] == ['--of']:
            ledger(sys.argv[2], rest[3:], (rest[1], rest[2]))
        else:
            ledger(sys.argv[2], rest)
    elif len(sys.argv) >= 2 and sys.argv[1] == 'sheet':
        main(sys.argv[2:])
    elif len(sys.argv) >= 2 and sys.argv[1] == 'level':
        level(sys.argv[2:])
    else:
        raise SystemExit(__doc__)
