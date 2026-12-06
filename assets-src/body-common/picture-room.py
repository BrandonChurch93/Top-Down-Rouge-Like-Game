#!/usr/bin/env python3
"""python3 assets-src/body-common/picture-room.py   (env MAIN=<main's short sha>; run after `npm run art`, the levels' table and the ledger)

THE FORECAST OF PICTURE ROOM (the lead's row of Dec 6, 2026, 12:21 AM MT). Reads, and types no megabyte:
  pipeline/PICTURE-MEMORY.tsv   the picture ledger as made on this tree (src/app/doorways/picture-memory.mjs)
  pipeline/art/LEVELS.tsv       what a level loads of its land's pack
  public/assets/**/pack.json    the packs: sheets, frames, groups
and writes proof/picture-room.json (the megabytes by kind, the three ways' measures) and one sheet of proofs at 300
percent, nearest pixel. A picture held for drawing costs its width times its height times 4 bytes (the ledger's rule).
It MOVES NOTHING: no file under src/, public/ or pipeline/ is written. What it measures of a way is a measure of this
script on the packed pictures, not of a built game: each line of the file says MEASURED (by this script), STATED or UNKNOWN.
"""
import collections, glob, io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'assets-src', 'body-common', 'proof')
MB = 1e6
BYTES = 4
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
ZOOM, CUT = 3, 112            # the proof: a cut of CUT px a side shown ZOOM times, nearest pixel
WEBP_Q = (90, 75)             # the lossy file qualities measured
BITS = 4                      # the bits a channel of the 16 bit texture measured (red, green, blue, alpha: 4 each)


def rows():
    return [l.rstrip('\n').split('\t') for l in open(os.path.join(ROOT, 'pipeline', 'PICTURE-MEMORY.tsv'))]


def pack(name):
    return json.load(open(os.path.join(ROOT, 'public', 'assets', name, 'pack.json')))


def sheet_bytes(s):
    return s['width'] * s['height'] * BYTES


def psnr(a, b, mask=None):
    d = (a.astype(np.float64) - b.astype(np.float64)) ** 2
    if mask is not None:
        if not mask.any():
            return float('inf')
        d = d[mask]
    m = d.mean()
    return float('inf') if m == 0 else float(10 * np.log10(255 * 255 / m))


def over(floor, rgba, alpha=1.0):
    a = rgba[..., 3:4].astype(np.float64) / 255 * alpha
    return floor * (1 - a) + rgba[..., :3].astype(np.float64) * a


def worst_window(err, size):
    """The top-left corner of the window of `size` px a side that holds the most squared error."""
    h, w = err.shape
    if h <= size or w <= size:
        return 0, 0
    ii = np.pad(err, ((1, 0), (1, 0))).cumsum(0).cumsum(1)
    s = ii[size:, size:] - ii[:-size, size:] - ii[size:, :-size] + ii[:-size, :-size]
    y, x = np.unravel_index(int(s.argmax()), s.shape)
    return int(x), int(y)


def main():
    main_sha = os.environ.get('MAIN') or sys.exit('MAIN=<the short sha of the main this tree holds> is asked')
    tree = subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    dirty = subprocess.run(['git', 'status', '--porcelain', '--', 'src', 'assets-src'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    tree += ', no uncommitted file of src/ or assets-src/' if not dirty else ', WITH UNCOMMITTED FILES of src/ or assets-src/'
    led = rows()
    files = [r for r in led if not r[0].startswith('#') and r[0] != 'group']
    notes = [r for r in led if r[0].startswith('#')]
    sums = {r[1]: float(r[3].split()[0]) for r in notes if r[0] == '# sum'}
    peak = next(r for r in notes if r[0] == '# peak')
    cap = float(peak[3].split()[1]); peak_mb = float(peak[2].split()[0])
    kept = sum(float(r[3].split()[0]) for r in notes if r[0] == '# kept')
    page = next(r for r in notes if r[0] == '# page')
    page_ride = float(page[3].split()[3]); page_shown = float(page[2].split()[4])
    played = next(r for r in notes if r[0] == '# played' and r[1].startswith('judged'))
    level_rows = {r[1]: (r[2], float(r[3].split()[0])) for r in notes if r[0] == '# level'}
    heaviest_land = max(level_rows, key=lambda k: level_rows[k][1])
    heaviest_level, heaviest_mb = level_rows[heaviest_land]
    # the kind of every part of a land, read from the ledger's own forecast rows (its last field names the part)
    kind_of = {}
    for r in notes:
        if r[0] == '# forecast' and len(r) >= 5 and r[2] == 'MEASURED':
            if r[3] == 'ground' or r[3].startswith('bodies of the pack'):
                for p in r[4].split(', '):
                    if p: kind_of[p] = 'ground' if r[3] == 'ground' else 'unlisted'
            elif len(r) >= 8:
                kind_of[r[7]] = r[3]
    out = {'tree': tree, 'main': main_sha, 'cap': {'MB': cap, 'where': 'game-plan/STORES.md l.175', 'peak': peak_mb, 'under': round(cap - peak_mb, 1),
                                                    'counts': peak[1], 'heaviestLevel': heaviest_level, 'heaviestLevelMB': heaviest_mb,
                                                    'played': played[1] + ': ' + played[2] + ' ' + played[3]}}

    # ---- the megabytes by kind, as loaded (sheets), each pack whole ----
    kinds = collections.Counter()
    lands = {}
    for name in sorted(os.listdir(os.path.join(ROOT, 'public', 'assets'))):
        if not os.path.exists(os.path.join(ROOT, 'public', 'assets', name, 'pack.json')) or not name.startswith('la'):
            continue
        p = pack(name)
        groups = p.get('groups', {})
        grouped = {s for g in groups.values() for s in g['sheets']}
        base = sum(sheet_bytes(s) for i, s in enumerate(p['sheets']) if i not in grouped)
        per = collections.Counter({'ground': base})
        for g, v in groups.items():
            per[kind_of.get(g, 'unlisted')] += v['memoryBytes']
        lands[name.upper()] = {k: round(v / MB, 2) for k, v in per.items()}
        kinds.update(per)
    common = pack('common')
    cs = sum(sheet_bytes(s) for s in common['sheets'])
    area = collections.Counter()
    for k, f in common['frames'].items():
        area[k.split('/')[0]] += f['w'] * f['h']
    tot = sum(area.values())
    share = lambda pred: sum(v for k, v in area.items() if pred(k)) / tot * cs
    common_kinds = {'the knight and his mount': share(lambda k: k in ('rider',) or k.startswith('mount-')),
                    'effects of the weapons (fx-)': share(lambda k: k.startswith('fx-')),
                    'the ice, the shadow and the marks': share(lambda k: not (k == 'rider' or k.startswith('mount-') or k.startswith('fx-')))}
    kit = collections.Counter()
    elsewhere = {r[1] for r in notes if r[0] == "# another window's" and len(r) >= 6}
    for g, f, w, h, b, k in files:
        if f.startswith('assets/la') or f.startswith('assets/common') or f in elsewhere:
            continue
        nm = f.split('/')[-1]
        word = 'the items\' pictures (asked)' if '/items/' in f else 'the title (art.title, the heaviest window\'s; the other windows\' are in no sum)' if nm.startswith('art.title') else 'the map (land, node: by their names)' if nm.split('.')[0] in ('land1', 'node') else f'kit and screens, held: {g}'
        kit[word] += int(b)
    out['byKind'] = {
        'MEASURED from the packs, each land whole as sheets': lands,
        'floors, walls and props (the lands\' own base sheets)': round(kinds['ground'] / MB, 1),
        'bodies: regulars, their tougher and elite forms, named elites': round((kinds['regular'] + kinds['eliteForm'] + kinds['namedElite'] + kinds['unlisted']) / MB, 1),
        'giants and bosses': round((kinds['giant'] + kinds['boss']) / MB, 1),
        'lords': round(kinds['lord'] / MB, 1),
        'the common sheet, by its frames\' share': {k: round(v / MB, 2) for k, v in common_kinds.items()},
        'kit, screens, title, map and items': {k: round(v / MB, 1) for k, v in sorted(kit.items())},
        'the kept bytes of the let-go files': round(kept, 1), 'the page\'s own textures in a ride': page_ride, 'the page\'s own textures with the menus shown': page_shown,
        'the ledger\'s sums': sums,
    }

    # ---- what the plan still owes, by the ledger's own forecast rows: a body line of the plan's list with no picture ----
    measured = collections.defaultdict(list)      # the land of the most made: kind -> the megabytes of its made lines, as frames
    owed = collections.defaultdict(collections.Counter)
    fills = {}
    lines_a_land = collections.Counter()
    for r in notes:
        if r[0] != '# forecast':
            continue
        if len(r) == 3 and 'fill today' in r[2]:
            fills[r[1]] = float(r[2].split('fill today (')[1].split(' ')[0])
        if len(r) >= 7 and r[3] in ('regular', 'eliteForm', 'namedElite', 'giant', 'boss', 'lord'):
            if r[1] == heaviest_land:
                lines_a_land[r[3]] += 1
                if r[2] == 'MEASURED': measured[r[3]].append(float(r[6].split()[0]))
            if r[2] != 'MEASURED':
                owed[r[1]][r[3]] += 1
    for code in sums:
        if code.startswith('LA') and code not in fills:
            owed[code] = collections.Counter(lines_a_land)       # a land with no pack owes every line; each land lists the same counts (ENEMIES-bosses.md l.904)
    mean = {k: sum(v) / len(v) for k, v in measured.items()}
    f1 = fills[heaviest_land]
    ground_mb = lands[heaviest_land]['ground']
    est = {}
    for code in sorted(owed):
        bodies = sum(n * mean[k] for k, n in owed[code].items()) / f1
        ground = 0 if lands.get(code, {}).get('ground', 0) > 0 else ground_mb
        est[code] = {'linesOwed': dict(owed[code]), 'bodiesAsSheetsMB': round(bodies, 1), 'groundAsSheetsMB': round(ground, 1)}
    out['owed'] = {'how': f'STATED, an estimate of this script: a line owed costs the mean of {heaviest_land}\'s made lines of its kind (frames, from the ledger\'s forecast rows) over {heaviest_land}\'s fill {f1}; the ground as {heaviest_land}\'s base sheets',
                   'meanFramesMBOfAKind': {k: round(v, 2) for k, v in mean.items()}, 'madeLinesOfAKind': {k: len(v) for k, v in measured.items()}, 'linesALand': dict(lines_a_land), 'lands': est,
                   'allLandsAsSheetsMB': round(sum(v['bodiesAsSheetsMB'] + v['groundAsSheetsMB'] for v in est.values()), 1)}

    # ---- way 2, a denser pack: the dark edge is a frame of its own, as large as its key ----
    land = pack(heaviest_land.lower())
    part_group = {p: g for g, v in land['groups'].items() for p in v['parts']}
    names = next(l.rstrip('\n').split('\t') for l in open(os.path.join(ROOT, 'pipeline', 'art', 'LEVELS.tsv')) if l.startswith(heaviest_level + '\t'))[5].split()
    lay = collections.Counter(); whole_lay = collections.Counter()
    for k, f in land['frames'].items():
        p, nm = k.split('/', 1)
        kind = 'edge' if nm.startswith('edge-') else 'flash' if nm.startswith('flash-') else 'key'
        whole_lay[kind] += f['w'] * f['h'] * BYTES
        if part_group.get(p) in names:
            lay[kind] += f['w'] * f['h'] * BYTES
    level_sheets = sum(land['groups'][g]['memoryBytes'] for g in names)
    fill = sum(lay.values()) / level_sheets
    edge_as_sheets = lay['edge'] / fill
    out['denser'] = {
        'level': heaviest_level, 'groupsAsSheetsMB': round(level_sheets / MB, 1), 'fill': round(fill, 3),
        'framesMB': {k: round(v / MB, 1) for k, v in lay.items()}, 'landWholeFramesMB': {k: round(v / MB, 1) for k, v in whole_lay.items()},
        'edgeAsSheetsMB': round(edge_as_sheets / MB, 1), 'peakWithoutEdgeFramesMB': round(peak_mb - edge_as_sheets / MB, 1),
        'atFill92MB': round(level_sheets * (1 - fill / 0.92) / MB, 1),
    }

    # the floor of the proofs: a tile of the land's own floor from its pack, laid by this script (not the game's draw)
    sheets_img = {}
    def sheet(pk, name, i):
        key = (name, i)
        if key not in sheets_img:
            sheets_img[key] = np.array(Image.open(os.path.join(ROOT, 'public', 'assets', name, pk['sheets'][i]['file'])).convert('RGBA'))
        return sheets_img[key]
    def frame(pk, name, k):
        f = pk['frames'][k]
        return sheet(pk, name, f['sheet'])[f['y']:f['y'] + f['h'], f['x']:f['x'] + f['w']], f
    floor_key = max((k for k in land['frames'] if k.startswith('floor-')), key=lambda k: land['frames'][k]['w'] * land['frames'][k]['h'])
    tile = frame(land, heaviest_land.lower(), floor_key)[0][..., :3].astype(np.float64)
    def floor(h, w):
        return np.tile(tile, (h // tile.shape[0] + 1, w // tile.shape[1] + 1, 1))[:h, :w]

    # the heaviest key of the level that has an edge frame: laid as the game lays it (key, then edge) and baked into one
    cands = [(f['w'] * f['h'], k) for k, f in land['frames'].items() if part_group.get(k.split('/')[0]) in names and not k.split('/', 1)[1].startswith(('edge-', 'flash-')) and (k.split('/')[0] + '/edge-' + k.split('/', 1)[1]) in land['frames']]
    _, kname = max(cands)
    key_px, kf = frame(land, heaviest_land.lower(), kname)
    edge_px, ef = frame(land, heaviest_land.lower(), kname.split('/')[0] + '/edge-' + kname.split('/', 1)[1])
    ox, oy = ef['ax'] * ef['w'] - kf['ax'] * kf['w'], ef['ay'] * ef['h'] - kf['ay'] * kf['h']
    H, W = max(ef['h'], kf['h'] + int(round(oy))) + 2, max(ef['w'], kf['w'] + int(round(ox))) + 2
    K = np.zeros((H, W, 4), np.uint8); E = np.zeros((H, W, 4), np.uint8)
    K[int(round(oy)):int(round(oy)) + kf['h'], int(round(ox)):int(round(ox)) + kf['w']] = key_px
    E[:ef['h'], :ef['w']] = edge_px
    ak, ae = K[..., 3:4] / 255.0, E[..., 3:4] / 255.0
    ab = ae + ak * (1 - ae)
    cb = np.where(ab > 0, (E[..., :3] * ae + K[..., :3] * ak * (1 - ae)) / np.maximum(ab, 1e-9), 0)
    baked = np.concatenate([np.clip(np.round(cb), 0, 255), np.round(ab * 255)], axis=2).astype(np.uint8)
    F = floor(H, W)
    bake = {}
    views = {}
    for a in (1.0, 0.5):
        layered = np.clip(np.round(over(over(F, K, a), E, a)), 0, 255)
        one = np.clip(np.round(over(F, baked, a)), 0, 255)
        d = np.abs(layered - one).max(axis=2)
        bake[f'alpha {a:g}'] = {'pxDiffer': int((d > 0).sum()), 'pxOver15': int((d > 15).sum()), 'most': int(d.max()), 'of': int(H * W), 'psnr': None if d.max() == 0 else round(psnr(layered, one), 1)}
        views[a] = (layered, one, d)
    out['denser']['bake'] = {'key': kname, 'anchorShiftPx': [round(ox, 3), round(oy, 3)], 'keyPx': [kf['w'], kf['h']], 'edgePx': [ef['w'], ef['h']],
                             'edgePaintedShare': round(float((E[..., 3] > 0).mean() * H * W / (ef['w'] * ef['h'])), 3), 'edgeColours': int(len(np.unique(edge_px[edge_px[..., 3] > 200][:, :3], axis=0))), **bake}

    # ---- way 1, a lossy cut ----
    # (a) the files kept as fetched (menus, over, asked): lossy WebP at a measured quality; the loaded bytes do not move
    keptfiles = [f for g, f, w, h, b, k in files if int(k) > 0]
    lossy = {q: {'bytes': 0, 'worst': None} for q in WEBP_Q}
    now = 0
    worst_q = {}
    for f in keptfiles:
        path = os.path.join(ROOT, 'public', f)
        im = Image.open(path).convert('RGBA'); a = np.array(im)
        now += os.path.getsize(path)
        bg = np.full(a.shape[:2] + (3,), 128.0)
        ref = over(bg, a)
        for q in WEBP_Q:
            buf = io.BytesIO(); im.save(buf, 'WEBP', quality=q, method=4)
            b = np.array(Image.open(io.BytesIO(buf.getvalue())).convert('RGBA'))
            p = psnr(ref, over(bg, b))
            lossy[q]['bytes'] += len(buf.getvalue())
            if lossy[q]['worst'] is None or p < lossy[q]['worst'][0]:
                lossy[q]['worst'] = (round(p, 1), f); worst_q[q] = (a, b)
    out['lossy'] = {'keptFiles': len(keptfiles), 'keptNowMB': round(now / MB, 1),
                    'webp': {f'quality {q}': {'MB': round(v['bytes'] / MB, 1), 'savedMB': round((now - v['bytes']) / MB, 1), 'worstPsnrDb': v['worst'][0], 'worstFile': v['worst'][1]} for q, v in lossy.items()},
                    'note': 'the loaded bytes (width x height x 4) do not move with a file\'s quality: only the kept bytes do'}
    # (b) 16 bit textures (4 bits a channel) for the level's body sheets: half the loaded bytes; simulated with an ordered dither
    bayer = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + 0.5) / 16 - 0.5
    step = 255 / (2 ** BITS - 1)
    worst16 = None; psnrs = []
    for g in names:
        for i in land['groups'][g]['sheets']:
            a = sheet(land, heaviest_land.lower(), i)
            h, w = a.shape[:2]
            dth = np.tile(bayer, (h // 4 + 1, w // 4 + 1))[:h, :w, None] * step
            q = np.clip(np.round((a.astype(np.float64) + dth * (a[..., 3:4] > 0)) / step), 0, 2 ** BITS - 1) * step
            q[..., 3] = np.round(a[..., 3] / step) * step
            q = np.round(q).astype(np.uint8)
            fl = floor(h, w); ra, rq = over(fl, a), over(fl, q)
            mask = a[..., 3] > 0
            p = psnr(ra, rq, np.broadcast_to(mask[..., None], ra.shape))
            psnrs.append(p)
            if worst16 is None or p < worst16[0]:
                worst16 = (p, g, i, ra, rq)
    out['lossy']['sixteenBit'] = {'bitsAChannel': BITS, 'savedMB': round(level_sheets / 2 / MB, 1), 'sheets': len(psnrs), 'worstPsnrDb': round(worst16[0], 1), 'worstSheet': f'{worst16[1]}, sheet {worst16[2]}',
                                  'medianPsnrDb': round(float(np.median(psnrs)), 1), 'peakMB': round(peak_mb - level_sheets / 2 / MB, 1)}

    # ---- way 3, loading by the fight inside the level: no pixel moves ----
    by_kind_level = collections.Counter()
    for g in names:
        by_kind_level[kind_of.get(g, 'unlisted')] += land['groups'][g]['memoryBytes']
    bosses = by_kind_level['boss'] + sum(land['groups'][g]['memoryBytes'] for g in names if kind_of.get(g) == 'unlisted' and 'warchief' in g)
    lv = sorted(((float(l.split('\t')[1]) / MB, l.split('\t')[0]) for l in open(os.path.join(ROOT, 'pipeline', 'art', 'LEVELS.tsv')) if l.startswith(heaviest_land + '.')), reverse=True)
    with_lord = heaviest_mb - bosses / MB; before_lord = heaviest_mb - by_kind_level['lord'] / MB
    row = max(with_lord, before_lord, lv[1][0])
    out['byFight'] = {'level': heaviest_level, 'kindsMB': {k: round(v / MB, 1) for k, v in by_kind_level.items()}, 'bossesLetGoMB': round(bosses / MB, 1), 'lordMB': round(by_kind_level['lord'] / MB, 1),
                      'beforeTheLordMB': round(before_lord, 1), 'withTheLordAloneOfTheFightsMB': round(with_lord, 1), 'nextHeaviestLevel': [lv[1][1], round(lv[1][0], 1)],
                      'landRowMB': round(row, 1), 'peakMB': round(peak_mb - heaviest_mb + row, 1), 'countedBesideALandMB': round(peak_mb - heaviest_mb, 1)}

    # ---- the sheet ----
    font, head = ImageFont.load_default(size=14), ImageFont.load_default(size=18)
    def cut(img, x, y):
        c = np.clip(np.round(img[y:y + CUT, x:x + CUT]), 0, 255).astype(np.uint8)
        return Image.fromarray(c).resize((c.shape[1] * ZOOM, c.shape[0] * ZOOM), Image.NEAREST)
    panels = []   # (row title, [(caption, image)])
    a, b = worst_q[WEBP_Q[0]]; bg = np.full(a.shape[:2] + (3,), 128.0); ra, rb = over(bg, a), over(bg, b)
    x, y = worst_window(((ra - rb) ** 2).sum(axis=2), CUT)
    w90 = out['lossy']['webp'][f'quality {WEBP_Q[0]}']
    panels.append((f'WAY 1a, A LOSSY FILE: the kept files at WebP quality {WEBP_Q[0]}. The worst of {len(keptfiles)} files: {w90["worstFile"]} ({w90["worstPsnrDb"]} dB), its worst cut, on mid grey',
                   [('as shipped today', cut(ra, x, y)), (f'WebP quality {WEBP_Q[0]}', cut(rb, x, y))]))
    _, g16, i16, ra, rq = worst16
    x, y = worst_window(((ra - rq) ** 2).sum(axis=2), CUT)
    panels.append((f'WAY 1b, A LOSSY TEXTURE: {BITS} bits a channel, ordered dither. The worst of {len(psnrs)} sheets of {heaviest_level}: {g16} ({worst16[0]:.1f} dB), its worst cut',
                   [('8 bits a channel, as today', cut(ra, x, y)), (f'{BITS} bits a channel', cut(rq, x, y))]))
    for alpha in (1.0, 0.5):
        layered, one, d = views[alpha]
        x, y = worst_window(d.astype(np.float64) ** 2 + (K[..., 3] > 0) * 1e-6, CUT)
        m = bake[f'alpha {alpha:g}']
        panels.append((f'WAY 2, A DENSER PACK: the dark edge baked into its key, {kname}, drawn at alpha {alpha:g}: {m["pxDiffer"]} px of {m["of"]} differ, the most {m["most"]} of 255',
                       [('key, then edge: two frames (today)', cut(layered, x, y)), ('one baked frame', cut(one, x, y))]))
    legend = [
        f'MADE BY assets-src/body-common/picture-room.py on the tree {tree} (main {main_sha}), from the pack made by npm run art and the picture ledger made on it. Every cut is {CUT} px a side at {ZOOM * 100} percent, nearest pixel.',
        f'THE LINE: {cap:g} MB (game-plan/STORES.md l.175); the ledger\'s peak today {peak_mb} MB = what stays loaded and {heaviest_land} by its heaviest level {heaviest_level} ({heaviest_mb} MB).',
        f'WAY 1a moves the kept bytes alone ({out["lossy"]["keptNowMB"]} MB today; quality {WEBP_Q[0]}: {w90["savedMB"]} MB less; quality {WEBP_Q[1]}: {out["lossy"]["webp"][f"quality {WEBP_Q[1]}"]["savedMB"]} MB less): a picture loaded costs the same at any file quality.',
        f'WAY 1b halves the level\'s body sheets ({out["lossy"]["sixteenBit"]["savedMB"]} MB less); SIMULATED by this script, not drawn by the game.',
        f'WAY 2: in {heaviest_level} the edge frames are {out["denser"]["framesMB"]["edge"]} MB of frames ({out["denser"]["edgeAsSheetsMB"]} MB as sheets at the fill {fill:.3f}); composed by this script as the bodies\' painter lays them, not drawn by the game.',
        f'WAY 3, LOADING BY THE FIGHT INSIDE THE LEVEL, moves no pixel: no cut can show it. {heaviest_level}: the two bosses\' sheets {out["byFight"]["bossesLetGoMB"]} MB let go before the lord\'s {out["byFight"]["lordMB"]} MB are loaded.',
        'THE FLOOR under the body cuts is a tile of land 1\'s floor from the pack, laid by this script: NOT the game\'s own draw of the level. The pictures are generated working pictures, NOT APPROVED.',
        STATUS,
    ]
    pad = 16
    wsheet = pad * 2 + 2 * (CUT * ZOOM) + 24 + 620
    def wrap(d, text, f, width):
        words, lines, cur = text.split(' '), [], ''
        for wd in words:
            t = (cur + ' ' + wd).strip()
            if d.textlength(t, font=f) <= width: cur = t
            else: lines.append(cur); cur = wd
        lines.append(cur); return lines
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    title = 'PICTURE ROOM: three ways to make room under the line, each at 300 percent on the picture it hurts most'
    blocks = [(head, wrap(probe, title, head, wsheet - 2 * pad), (240, 214, 150))] + [(font, wrap(probe, t, font, wsheet - 2 * pad), (235, 235, 235)) for t in legend]
    hh = pad + sum(len(ls) * (f.size + 5) + 4 for f, ls, _ in blocks) + 8
    rows_h = sum((len(wrap(probe, t, font, wsheet - 2 * pad)) * 19 + 6 + max(im.size[1] for _, im in cells) + 24 + 14) for t, cells in panels)
    img = Image.new('RGB', (wsheet, hh + rows_h + pad), (14, 14, 14)); d = ImageDraw.Draw(img)
    y = pad
    for f, ls, col in blocks:
        for l in ls:
            d.text((pad, y), l, font=f, fill=col); y += f.size + 5
        y += 4
    y += 8
    for t, cells in panels:
        for l in wrap(d, t, font, wsheet - 2 * pad):
            d.text((pad, y), l, font=font, fill=(240, 214, 150)); y += 19
        y += 6
        x = pad
        for cap_, im in cells:
            img.paste(im, (x, y)); d.text((x, y + im.size[1] + 4), cap_, font=font, fill=(235, 235, 235)); x += im.size[0] + 24
        y += max(im.size[1] for _, im in cells) + 24 + 14
    # the stills that are set side by side are PROVED to differ, or said to be equal
    for (t, cells) in panels:
        a_, b_ = np.asarray(cells[0][1]).astype(int), np.asarray(cells[1][1]).astype(int)
        print('MEASURED', t[:60], ':', int((np.abs(a_ - b_).max(axis=2) > 0).sum()), 'px of', a_.shape[0] * a_.shape[1], 'differ in the cut shown')
    name = f'Dusk Knight - Picture room, three ways to make room at 300 percent (main {main_sha}) - {img.size[0]}x{img.size[1]}.jpg'
    for old in glob.glob(os.path.join(OUT, 'Dusk Knight - Picture room, three ways*')):
        os.remove(old)
    img.save(os.path.join(OUT, name), 'JPEG', quality=92)
    out['sheet'] = name
    text = json.dumps(out, indent=1)
    open(os.path.join(OUT, 'picture-room.json'), 'w').write(text + '\n')
    print('WROTE', name, os.path.getsize(os.path.join(OUT, name)), 'bytes')


if __name__ == '__main__':
    main()
