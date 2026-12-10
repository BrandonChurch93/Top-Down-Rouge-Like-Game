#!/usr/bin/env python3
"""
ONE LEAF FOR BRANDON, by script, no take and no build (the lead's fx29 of Dec 9, 2026, 6:26 PM MT): THE SNARES'
IRON AT THE PLAN'S CAP, AS BUILT, BESIDE THE OFFER: the iron whole outside a foe's danger mark, back at the cap
inside one. game-plan/BALANCE-weapons.md l.1211 sets `weapon_ground_alpha_max` and names the snares ("ground
effects (Censer smoke, Plague Mire pools, snares, Fireball scorch) never draw above this opacity anywhere, so a
ground danger mark under them reads"), so the offer is a change of the plan and is his alone to rule.

  python3 assets-src/fx-snare/snare_offer.py out/work/snare/cells out/work/snare/rides --main 988badfc --head <sha> --out assets-src/fx-snare/proof

Reads <cells>/with (the head as it is committed) and <cells>/without (a scratch of the same head in which the
look's line lays nothing), both cut by assets-src/fx-falcon/falcon_stills.py at the same steps of the same rides
by the same boxes, the rides' scans made with --dangers (every foe's danger mark with the rules' shape of it),
and the common pack of the tree (the trap's and the jaws' own pictures).

AS BUILT is the game's still, untouched. THE OFFER IS BUILT BY NOBODY: the scene lays the snares in the ground
looks' one layer, shown once at the plan's most (src/scenes/level/kinds.ts, groundShownAt), so a waiting trap's
change of the floor is its own paint at that share. The script brings that change from the share to whole,
pixel by pixel (offer = twin + (built - twin) / share) where a snare's iron lies (the pack's own picture of a
trap that waits, on the rules' place of it; the iron's own circle of one that has sprung), and leaves it as
built on every pixel inside the rules' shape of a danger mark and wherever no iron lies: the burst of a snap
and the Maw's pull stay at the cap in the offer. The leaf shows the trap that waits.

PROVES before the leaf is written, and breaks if a proof fails: the two stills of a pair stood at the same step
and tick of the same ride on a screen of the level, the one of the head named and clean, the other of a scratch;
they are not equal pixel for pixel; the offer is not the built still pixel for pixel wherever a pixel of the
iron lies outside a mark, and IS the built still on every pixel inside one and on every pixel where no iron lies. READS BACK FROM THE PICTURES
THEMSELVES, never from what was laid: the iron's strength on the built still and on the offer, as the share of
the way from the twin's pixel to the pack's own picture of the trap laid on the rules' place (least squares over
the pixels where that picture is opaque and no body covers it); the plan's most wanted on the first, whole on
the second, the most again inside a mark. No number of the game is typed here.
"""
import hashlib
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from snare_sheet import BOLD, CASE_WORDS, DIM, FLOOR_NAME, FONT, GROUND, INK, PARTNER, ROOT, WARN, fit_text, head_of, named, save_under  # noqa: E402

CROP = (300, 220)    # PICK: the window's own pixels about the rules' place, no scaling
BIG = 2              # PICK: the same crop again, each pixel doubled (no smoothing: nothing is invented)
CASES = ['alone', 'mark']
WINDOWS = ['wide', 'phoneUpright']
WINDOW_HEAD = {'wide': 'THE COMPUTER', 'phoneUpright': 'THE UPRIGHT PHONE'}
SCREENS = ('hud', 'boss_bar', 'boss_warning')
FRAME = {'base': 'fx-snare/open', 'evolved': 'fx-maw/open'}
OPAQUE = 0.98        # PICK: the pack's picture counts as opaque where its own alpha is this or more, one pixel in from its edge
COVERED = 12         # PICK: a body covers a pixel where the two stills are equal though the trap's paint differs from the floor by more than this of 255
FEW = 150            # PICK: a strength is claimed from this many read pixels on
OFF_BUILT = 0.03     # PICK: the built iron's strength may stand this far off the plan's most
OFF_WHOLE = 0.08     # PICK: the offer's this far off whole


def in_shape(s, x, y):
    """Whether world points lie in a shape of the contract (assets-src/fx-falcon/falcon_ride.mjs, inShape: the same reading)."""
    k = s['kind']
    if k == 'circle':
        return np.hypot(x - s['x'], y - s['y']) <= s['r']
    if k == 'ring':
        d = np.hypot(x - s['x'], y - s['y'])
        return (d >= s['rInner']) & (d <= s['rOuter'])
    if k == 'sector':
        d = np.hypot(x - s['x'], y - s['y'])
        t = np.arctan2(y - s['y'], x - s['x']) - s['dir']
        t = np.arctan2(np.sin(t), np.cos(t))
        return (d >= s['rInner']) & (d <= s['rOuter']) & (np.abs(t) <= s['halfAngle'])
    if k == 'capsule':
        dx, dy = s['x1'] - s['x0'], s['y1'] - s['y0']
        l2 = dx * dx + dy * dy
        u = np.clip(((x - s['x0']) * dx + (y - s['y0']) * dy) / l2, 0, 1) if l2 > 0 else 0
        return np.hypot(x - (s['x0'] + u * dx), y - (s['y0'] + u * dy)) <= s['r']
    if k == 'box':
        l = math.hypot(s['hx'], s['hy'])
        if not l > 0:
            return np.zeros_like(x, dtype=bool)
        ux, uy = s['hx'] / l, s['hy'] / l
        along = (x - s['x']) * ux + (y - s['y']) * uy
        across = -(x - s['x']) * uy + (y - s['y']) * ux
        return (np.abs(along) <= l) & (np.abs(across) <= s['w'])
    raise SystemExit(f'snare offer: a danger mark of a shape this script does not read: {k}')


def load(src, which):
    out, pages = {}, {}
    for f in sorted(os.listdir(os.path.join(src, which))):
        if f.endswith('.cells.json'):
            d = json.load(open(os.path.join(src, which, f)))
            pages[f] = d['page']
            for c in d['cells']:
                out[(c['level'], c['window'], c['form'], c['case'], c['col'])] = c
    return out, pages


def pack_picture(pack, sheets, name):
    f = pack['frames'][name]
    if f['sheet'] not in sheets:
        sheets[f['sheet']] = Image.open(os.path.join(ROOT, 'public/assets/common', pack['sheets'][f['sheet']]['file'] if isinstance(pack['sheets'][f['sheet']], dict) else pack['sheets'][f['sheet']])).convert('RGBA')
    return f, sheets[f['sheet']].crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))


def laid(frame, picture, place, sx, sy, size, side):
    """The pack's picture as the painter lays it on the rules' place (src/world/effects/snares.ts: as large as the pack holds it, about its own anchor, mirrored for every other trap), in the cell's pixels: colour and alpha."""
    W, H = size
    w, h = frame['wL'] * sx, frame['hL'] * sy
    pre = np.asarray(picture).astype(np.float32)
    pre[..., :3] *= pre[..., 3:4] / 255.0
    src = Image.fromarray(np.clip(pre + 0.5, 0, 255).astype(np.uint8), 'RGBA')
    if side < 0:
        src = src.transpose(Image.FLIP_LEFT_RIGHT)
    ax = frame['ax'] if side > 0 else 1 - frame['ax']
    x0, y0 = place[0] - ax * w, place[1] - frame['ay'] * h
    kx, ky = frame['w'] / w, frame['h'] / h
    # output pixel (u, v), its middle at (u + 0.5, v + 0.5), reads the source at ((u + 0.5 - x0) * kx, (v + 0.5 - y0) * ky)
    out = src.transform((W, H), Image.AFFINE, (kx, 0, (0.5 - x0) * kx - 0.5, 0, ky, (0.5 - y0) * ky - 0.5), resample=Image.BILINEAR, fillcolor=(0, 0, 0, 0))
    a = np.asarray(out).astype(np.float32)
    alpha = a[..., 3] / 255.0
    colour = np.where(alpha[..., None] > 0, a[..., :3] / np.maximum(alpha[..., None], 1e-6), 0)
    return colour, alpha


def strength(px, twin, colour, where):
    """The share of the way from the twin's pixel to the picture's own colour that `px` stands at: each pixel's own share
    (least squares over its three channels), and of those the middle one (a pixel another thing is drawn over does not pull it)."""
    d = (colour - twin)[where]
    e = (px - twin)[where]
    den = (d * d).sum(axis=1)
    ok = den > 0
    if not ok.any():
        return None
    return float(np.median((e * d).sum(axis=1)[ok] / den[ok]))


def main():
    src, rides = sys.argv[1], sys.argv[2]
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    head_sha = sys.argv[sys.argv.index('--head') + 1]
    out = sys.argv[sys.argv.index('--out') + 1]
    n = named()
    most = n['most']
    share = math.floor(most * 255) / 255    # src/scenes/level/kinds.ts, groundShownAt: the most brought down to a whole step of a colour's channel
    built, pages_with = load(src, 'with')
    bare, pages_bare = load(src, 'without')
    for tag, page in pages_with.items():
        if page['dirty'] or not page['commit'].startswith(head_sha):
            raise SystemExit(f"snare offer: the stills of {tag} are of {page['commit']} (dirty: {page['dirty']}), not of the head {head_sha} as it is committed")
    for tag, page in pages_bare.items():
        if not page['dirty']:
            raise SystemExit(f'snare offer: the twin of {tag} is not of a scratch')
    pack = json.load(open(os.path.join(ROOT, 'public/assets/common/pack.json')))
    sheets, scans, pairs = {}, {}, []
    for key, b in sorted(built.items()):
        level, window, form, case, col = key
        if col != 'armed' or case not in CASES:
            continue
        t = bare.get(key)
        name = b['file']
        if t is None:
            raise SystemExit(f'snare offer: {name} has no twin')
        for k in ('step', 'tick', 'replaySha256', 'cut', 'stillSize'):
            if b[k] != t[k]:
                raise SystemExit(f'snare offer: {name}: {k} is not the same in the two')
        for who in (b, t):
            if who['screen'] not in SCREENS or who['stateEqual'] is None:
                raise SystemExit(f"snare offer: {name}: screen {who['screen']}, state {who['stateEqual']}")
        px = np.asarray(Image.open(os.path.join(src, 'with', b['file'])).convert('RGB')).astype(np.float32)
        tw = np.asarray(Image.open(os.path.join(src, 'without', t['file'])).convert('RGB')).astype(np.float32)
        if (px == tw).all():
            raise SystemExit(f'snare offer: {name}: the still is its twin, pixel for pixel')
        H, W = px.shape[:2]
        ex, ey = b['place']
        sx = b['pxPerL']
        sy = b['stillSize'][1] / b['pool']['view']['h']
        yy, xx = np.mgrid[0:H, 0:W]
        # WHERE A FOE'S DANGER MARK LIES, by the rules' own shape of it on this step (the ride's scan, --dangers)
        scan_file = os.path.join(rides, os.path.basename(b['replay']).replace('.json', '.scan.json'))
        if scan_file not in scans:
            scans[scan_file] = {l['step']: l for l in json.load(open(scan_file))['lines']}
        line = scans[scan_file][b['step']]
        if 'dangers' not in line:
            raise SystemExit(f'snare offer: {scan_file} names no danger marks: make the ride with --dangers')
        wx = b['pool']['x'] + (xx + 0.5 - ex) / sx
        wy = b['pool']['y'] + (yy + 0.5 - ey) / sy
        mark = np.zeros((H, W), dtype=bool)
        for h in line['dangers']:
            mark |= in_shape(h['shape'], wx, wy)
        gap = np.hypot((xx + 0.5 - ex) / sx, (yy + 0.5 - ey) / sy)
        disc = gap <= n['ironL'][form]
        # WHERE IRON LIES: every snare of the step, by the rules' place of it. One that waits: where the pack's own picture of it
        # is laid (either way round, a pixel about it; on its way down, the whole of its way). One that has sprung: the iron's
        # own circle, where the painter lays the iron and nothing else (its burst begins where that circle ends).
        frame, picture = pack_picture(pack, sheets, FRAME[form])
        region = np.zeros((H, W), dtype=bool)
        for o in line['shapes']:
            ox, oy = ex + (o['x'] - b['pool']['x']) * sx, ey + (o['y'] - b['pool']['y']) * sy
            if o['phase'] == 'live':
                region |= np.hypot((xx + 0.5 - ox) / sx, (yy + 0.5 - oy) / sy) <= n['ironL'][form]
                continue
            drop = int(math.ceil(n['ironL'][form] * n['dropR'] * sy)) if o['phase'] == 'tell' else 0
            for side in (1, -1):
                for up in range(0, drop + 1):
                    _, alpha = laid(frame, picture, (ox, oy - up), sx, sy, (W, H), side)
                    region |= np.asarray(Image.fromarray((alpha > 0).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(3))) > 0
        # THE OFFER: the iron's change of the floor from the layer's share to whole; as built inside a mark and wherever no iron lies
        raw = tw + (px - tw) / share
        whole = np.clip(np.rint(raw), 0, 255)
        lift = region & ~mark
        clipped = int((((raw < -4) | (raw > 259)).any(axis=2) & lift).sum())
        offer = np.where(lift[..., None], whole, px)
        other = int(((px != tw).any(axis=2) & ~region).sum())
        iron = (np.abs(px - tw).max(axis=2) > 0) & region & disc
        iron_out, iron_in = int((iron & ~mark).sum()), int((iron & mark).sum())
        differ = int((offer != px).any(axis=2).sum())
        if (offer != px)[mark].any():
            raise SystemExit(f'snare offer: {name}: the offer is not the built still inside the mark')
        if (offer != px)[~region].any():
            raise SystemExit(f'snare offer: {name}: the offer is not the built still where no iron lies')
        if iron_out > 0 and not (offer != px)[iron & ~mark].any():
            raise SystemExit(f'snare offer: {name}: the offer is the built still outside the mark')
        if case == 'mark' and iron_in == 0:
            raise SystemExit(f"snare offer: {name}: named in a mark, yet no pixel of the iron lies in a danger mark's shape")
        # READ BACK FROM THE PICTURES: the iron's strength against the pack's own picture on the rules' place
        best = None
        for side in (1, -1):
            colour, alpha = laid(frame, picture, (ex, ey), sx, sy, (W, H), side)
            core = np.asarray(Image.fromarray((alpha >= OPAQUE).astype(np.uint8) * 255).filter(ImageFilter.MinFilter(3))) > 0
            seen = core & ~(((px == tw).all(axis=2)) & (np.abs(colour - tw).max(axis=2) > COVERED))
            if not seen.any():
                continue
            a = strength(px, tw, colour, seen)
            resid = float(np.abs(px - (tw + a * (colour - tw)))[seen].mean()) if a is not None else 1e9
            if best is None or resid < best['resid']:
                best = {'side': side, 'resid': resid, 'core': int(core.sum()), 'seen': int(seen.sum()), 'colour': colour, 'where': seen}
        read = {'corePx': 0, 'seenPx': 0}
        if best:
            out_w, in_w = best['where'] & ~mark, best['where'] & mark
            read = {'side': best['side'], 'corePx': best['core'], 'seenPx': best['seen'], 'meanMissOf255': best['resid'],
                    'outsideAMarkPx': int(out_w.sum()), 'insideAMarkPx': int(in_w.sum()),
                    'built': {'outside': strength(px, tw, best['colour'], out_w) if out_w.sum() >= FEW else None, 'inside': strength(px, tw, best['colour'], in_w) if in_w.sum() >= FEW else None},
                    'offer': {'outside': strength(offer, tw, best['colour'], out_w) if out_w.sum() >= FEW else None, 'inside': strength(offer, tw, best['colour'], in_w) if in_w.sum() >= FEW else None}}
            for which, part, want, room in (('built', 'outside', share, OFF_BUILT), ('built', 'inside', share, OFF_BUILT), ('offer', 'outside', 1.0, OFF_WHOLE), ('offer', 'inside', share, OFF_BUILT)):
                v = read[which][part]
                if v is not None and abs(v - want) > room:
                    raise SystemExit(f"snare offer: {name}: the iron's strength read back from the picture, {which}, {part} a mark: {v:.3f}, wanted {want:.3f}")
        # HOW THE MARK READS UNDER THE IRON: the twin's own redness inside the mark's shape against outside it, in the cell
        red = tw[..., 0] - (tw[..., 1] + tw[..., 2]) / 2
        mark_red = {'inside': float(red[mark].mean()) if mark.any() else None, 'outside': float(red[~mark].mean()) if (~mark).any() else None, 'markPxInCell': int(mark.sum())}
        change = {'built': float(np.abs(px - tw).max(axis=2)[disc].mean()), 'offer': float(np.abs(offer - tw).max(axis=2)[disc].mean())}
        cw, ch = CROP
        x0 = min(max(int(round(ex - cw / 2)), 0), W - cw)
        y0 = min(max(int(round(ey - ch / 2)), 0), H - ch)
        crops = {k: Image.fromarray(v[y0:y0 + ch, x0:x0 + cw].astype(np.uint8)) for k, v in (('built', px), ('offer', offer))}
        pairs.append({'file': name, 'level': level, 'window': window, 'form': form, 'case': case, 'step': b['step'], 'tick': b['tick'], 'replaySha256': b['replaySha256'], 'rank': b['rank'], 'pxPerL': sx,
                      'dangers': [[h['attack'], h['phase'], h['shape']['kind'], h['mark']] for h in line['dangers'] if in_shape(h['shape'], wx, wy).any()],
                      'ironPx': {'outsideAMark': iron_out, 'insideAMark': iron_in}, 'offerUnlikeBuiltPx': differ, 'pastTheChannelPx': clipped, 'otherPaintOfTheLookLeftAsBuiltPx': other, 'readBack': read, 'markRedness': mark_red, 'change': change,
                      'sha256': {'built': hashlib.sha256(px.astype(np.uint8).tobytes()).hexdigest(), 'twin': hashlib.sha256(tw.astype(np.uint8).tobytes()).hexdigest(), 'offer': hashlib.sha256(offer.astype(np.uint8).tobytes()).hexdigest()},
                      '_crops': crops})
        r = read
        print(f"snare offer: {level} {window} {form} {case} step {b['step']}: iron px outside a mark {iron_out}, inside {iron_in}; read back ({r.get('seenPx', 0)} px, side {r.get('side')}, miss {r.get('meanMissOf255', 0):.1f}): built {r.get('built')}, offer {r.get('offer')}; change built {change['built']:.1f}, offer {change['offer']:.1f}; mark redness {mark_red}; past the channel {clipped}; other paint of the look left as built {other} px")
    if not pairs:
        raise SystemExit('snare offer: no pair')
    hashes = [p['sha256'][k] for p in pairs for k in ('built', 'offer')]
    if len(set(hashes)) != len(hashes) and not all(p['ironPx']['outsideAMark'] == 0 for p in pairs if p['sha256']['built'] == p['sha256']['offer']):
        raise SystemExit('snare offer: two pictures of the leaf are equal pixel for pixel')

    def span(vals):
        vals = [v for v in vals if v is not None]
        return [min(vals), max(vals), len(vals)] if vals else None

    summary = {
        'pairs': len(pairs), 'share': share, 'most': most,
        'builtOutside': span([p['readBack'].get('built', {}).get('outside') for p in pairs]), 'builtInside': span([p['readBack'].get('built', {}).get('inside') for p in pairs]),
        'offerOutside': span([p['readBack'].get('offer', {}).get('outside') for p in pairs]), 'offerInside': span([p['readBack'].get('offer', {}).get('inside') for p in pairs]),
        'fewestPxOfferUnlikeBuilt': {c: min((p['offerUnlikeBuiltPx'] for p in pairs if p['case'] == c), default=None) for c in CASES},
        'change': {f'{FLOOR_NAME[l]}, {c}': {k: span([p['change'][k] for p in pairs if p['level'] == l and p['case'] == c]) for k in ('built', 'offer')} for l in sorted({p['level'] for p in pairs}) for c in CASES},
        'pastTheChannelPx': max(p['pastTheChannelPx'] for p in pairs),
    }
    print('snare offer:', json.dumps(summary))

    # THE LEAF
    cw, ch = CROP
    gap, strip, between = 6, 62, 28
    block = 2 * cw + 2 * cw * BIG + 3 * gap
    W = 2 * block + between
    rows = [(l, f, c) for l in sorted({p['level'] for p in pairs}) for f in ('base', 'evolved') for c in CASES]
    fmt = lambda s: 'not read' if s is None else (f'{s[0]:.2f}' if abs(s[0] - s[1]) < 0.005 else f'{s[0]:.2f} to {s[1]:.2f}')
    title = f"DUSK KNIGHT  ·  THE IRON SNARES  ·  THE IRON AT THE PLAN'S CAP ({most:g}), AS BUILT, BESIDE THE OFFER: WHOLE OUTSIDE A FOE'S DANGER MARK, BACK AT THE CAP INSIDE ONE"
    lines = [
        (f"LEFT of each pair, AS BUILT: the game's own still of my head {head_sha} over main {main_sha}. The trap lies on the ground under every body, never above the plan's most opacity of a ground effect (game-plan/BALANCE-weapons.md l.1211, which names the snares: \"so a ground danger mark under them reads\").", INK),
        ("RIGHT of each pair, THE OFFER, BUILT BY NOBODY: made by script from the game's two stills of the same step (with the trap and without it). The trap's own change of the floor is brought from the cap's share to whole, pixel by pixel; on every pixel inside the rules' shape of a foe's danger mark and wherever no iron lies it is left as built: the burst of a snap and the Maw's pull stay at the cap.", WARN),
        (f"Each pair twice: the window's own pixels (true size), then the same crop with each pixel doubled. Same ride, same step, same box. THE DARKEST FLOOR is the grass of level 1 of land 1, THE PALEST PAVING level 5 of land 1.", DIM),
        (f"MEASURED on the pictures themselves, {len(pairs)} pairs, none equal pixel for pixel outside a mark (the fewest pixels that differ: alone {summary['fewestPxOfferUnlikeBuilt']['alone']}, in a mark {summary['fewestPxOfferUnlikeBuilt']['mark']}); inside a mark's shape the two are equal on every pixel. The iron's strength READ BACK as the share of the way from the bare floor to the pack's own picture of the trap: as built {fmt(summary['builtOutside'])} outside a mark and {fmt(summary['builtInside'])} inside one ({share:.2f} wanted); the offer {fmt(summary['offerOutside'])} outside (1.00 wanted) and {fmt(summary['offerInside'])} inside ({share:.2f} wanted).", INK),
        ("It is a change of the plan, so it is Brandon's alone: the lead ruled NO for now (Dec 9, 6:26 PM MT). Nothing of it is in the game. A WORKING LOOK: nothing here is called finished before the look sample is approved.", DIM),
        (PARTNER, INK),
    ]
    laid_lines, hfont, head = head_of(lines, W, size=19, lead=25, top=54)
    band = 34
    H = head + band + len(rows) * (strip + ch * BIG + gap) - gap
    im = Image.new('RGB', (W, H), GROUND)
    dr = ImageDraw.Draw(im)
    dr.text((12, 10), title, font=fit_text(dr, title, BOLD, 30, W - 24), fill=INK)
    for t, ink, ty in laid_lines:
        dr.text((16, ty), t, font=hfont, fill=ink)
    for wi, window in enumerate(WINDOWS):
        bx = wi * (block + between)
        t = f"{WINDOW_HEAD[window]}  ·  true size, then each pixel doubled"
        dr.text((bx + 4, head + 4), t, font=fit_text(dr, t, BOLD, 20, block - 8), fill=INK)
    by_key = {(p['level'], p['window'], p['form'], p['case']): p for p in pairs}
    missing = []
    for ri, (level, form, case) in enumerate(rows):
        y = head + band + ri * (strip + ch * BIG + gap)
        for wi, window in enumerate(WINDOWS):
            bx = wi * (block + between)
            p = by_key.get((level, window, form, case))
            l1 = f"{FLOOR_NAME[level].upper()}  ·  {'THE SNARE' if form == 'base' else 'THE MAW OF THE PIT (evolved)'}  ·  {CASE_WORDS[case]}"
            dr.text((bx + 4, y + 3), l1, font=fit_text(dr, l1, BOLD, 16, block - 8), fill=INK)
            if p is None:
                missing.append([level, window, form, case])
                t = 'The ride holds no such trap: nothing is shown here.'
                dr.text((bx + 4, y + 25), t, font=fit_text(dr, t, FONT, 14, block - 8), fill=WARN)
                continue
            r = p['readBack']
            f2 = lambda v: 'not read' if v is None else f'{v:.2f}'
            marks = ', '.join(sorted({d[0] for d in p['dangers']}))
            if case == 'mark':
                l2 = f"step {p['step']}  ·  the mark: {marks}  ·  iron pixels inside the mark's shape {p['ironPx']['insideAMark']}, outside it {p['ironPx']['outsideAMark']}"
                l3 = f"READ BACK, the iron's strength: as built {f2(r.get('built', {}).get('inside'))} inside, {f2(r.get('built', {}).get('outside'))} outside; the offer {f2(r.get('offer', {}).get('inside'))} inside, {f2(r.get('offer', {}).get('outside'))} outside  ·  change of the floor {p['change']['built']:.0f} and {p['change']['offer']:.0f} of 255"
            else:
                l2 = f"step {p['step']}  ·  no danger mark on the iron"
                l3 = f"READ BACK, the iron's strength: as built {f2(r.get('built', {}).get('outside'))}, the offer {f2(r.get('offer', {}).get('outside'))}  ·  change of the floor {p['change']['built']:.0f} and {p['change']['offer']:.0f} of 255"
            dr.text((bx + 4, y + 25), l2, font=fit_text(dr, l2, FONT, 14, block - 8), fill=DIM)
            dr.text((bx + 4, y + 43), l3, font=fit_text(dr, l3, FONT, 14, block - 8), fill=DIM)
            x = bx
            for k, which in enumerate(('built', 'offer')):
                im.paste(p['_crops'][which], (x, y + strip))
                tag = 'AS BUILT' if which == 'built' else 'THE OFFER'
                dr.text((x + 4, y + strip + ch + 6), tag, font=fit_text(dr, tag, BOLD, 15, cw - 8), fill=INK if which == 'built' else WARN)
                x += cw + gap
            for k, which in enumerate(('built', 'offer')):
                im.paste(p['_crops'][which].resize((cw * BIG, ch * BIG), Image.NEAREST), (x, y + strip))
                x += cw * BIG + gap
    tmp = os.path.join(out, '_leaf.jpg')
    q = save_under(im, tmp)
    name = f"Dusk Knight - Iron Snares, the iron at the plan's cap as built beside the offer (whole outside a danger mark), both floors, computer and upright phone - main {main_sha} - {W}x{H}.jpg"
    os.replace(tmp, os.path.join(out, name))
    if Image.open(os.path.join(out, name)).size != (W, H):
        raise SystemExit(f'snare offer: {name} is not {W}x{H}')
    for p in pairs:
        del p['_crops']
    leaf = {'file': name, 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q, 'size': [W, H], 'pairs': len(pairs), 'notOnTheLeaf': missing}
    print(f"snare offer: {name}: {leaf['bytes']} B, quality {q}, {len(pairs)} pairs, {len(missing)} places empty")
    json.dump({'main': main_sha, 'head': head_sha, 'partner': PARTNER, 'named': n, 'leaf': leaf, 'summary': summary, 'pairs': pairs}, open(os.path.join(out, 'snares-offer.measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
