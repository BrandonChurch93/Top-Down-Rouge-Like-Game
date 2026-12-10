#!/usr/bin/env python3
"""THE CHIME CALLER'S THREAD ON A SHEET, BEFORE ANY BUILD (the lead's row of Dec 6, 2026, 5:06 AM MT: "a drawing
first (one sheet at 100 and 300 percent, pale and dark ground), nothing built before my look").

The plan, game-plan/ENEMIES-elites.md, the card Resonant Chime-Staff: "a thin neutral bone-gold harmonic thread
back to Chime Caller" from her planted staff. THIS SCRIPT DRAWS THE DRAFTS: lines by code laid on bare stills of
the dev page (land 8, level 2, where a Chime Caller and her planted staff stand). NO TAKE, no picture, no frame of
a pack. Nothing here is the game's painter; no line of src/world/effects/ draws a thread.

  DK_MAIN=<the main the branch that made the stills holds> python3 -u assets-src/fx-thread/sheet.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/thread_look (to be looked at before the faults are written)

The tell's time, the colours and the tick are read by name from src/data; where the two bodies stand is the dev
page's list of bodies of each still. What stands under THE DRAFT'S PICKS is the look alone.
No chance and no clock: the thread moves by the tick of the rules."""
import json
import math
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402  the Pyre's helpers: the sheet's frame, the cap, the line every sheet carries

S.OUT = Path(os.environ.get('DK_OUT', str(HERE / 'proof')))
ROOT, WORK = S.ROOT, S.WORK

CARD = 'Resonant Chime-Staff, Chime Caller'
PLAN = 'game-plan/ENEMIES-elites.md'
WORDS = [
    'a thin neutral bone-gold harmonic thread back to Chime Caller',
    'triple notched bronze halo spins faster feeding golden thread light into the staff\'s twin rings (staff vibrates wider',
    'plus 240-degree crimson Bell-Arc floor overlay and neutral gold link thread',
    'staff shatters into harmless gold dust, no drops',
    'recalls or removes any planted chime-staff cleanly without pulsing',
]
BODY = 'enemy_la8_chime_caller'
# the stills: (window, its name on the sheet, the folder under out/work, the tick at which a planted staff stands)
WINDOWS = [('wide', 'computer', 'chime_w_bare', 6000), ('phoneUpright', 'upright phone', 'chime_p_bare', 5900)]
DARK = ('wide', 'stone_dw_bare')   # a bare still of land 2 (level 2.1), the darkest ground of my stills: the thread never lies there in the game (the Chime Caller is land 8's)
LAND = 'level 2 of land 8'

# THE DRAFT'S PICKS (looks, none a number of the game)
BONE_TO_GOLD = 1 / 3      # "bone-gold": the plan's bone-white a third of the way to its gold, as the Captain's aura was ruled (src/world/effects/banner.ts, BONE)
CORE_L = 0.025            # "thin": the bone-gold strand's breadth, in L
EDGE_PX = 1.0             # a dark edge of this many px on each side (the neutral cue's graphite), as the glaive's trace was ruled
HALF_WAVES = 3            # "harmonic": the strand stands as a string's third harmonic, still at the two ends and at two points between
AMP_L = 0.06              # the widest swing of the strand from the straight line, in L, at the tell's end ("staff vibrates wider")
PERIOD_TICKS = 12         # one swing there and back, in ticks of the rules
ENVELOPE = 0.35           # the two farthest places of the swing, laid faint under the strand, at this share of its paint
SS = 4                    # the script draws at 4 by 4 and scales down, as a smooth line of the game would be


def rgb(word):
    return tuple(int(word[i:i + 2], 16) for i in (1, 3, 5))


def card():
    j = json.loads((ROOT / 'src/data/attack-cards.json').read_text())
    hit = [c for c in j['cards'] if c.get('card') == CARD]
    if not hit:
        S.die(f'src/data/attack-cards.json holds no card {CARD}')
    return hit[0]


def plan_words():
    text = (ROOT / PLAN).read_text().split('\n')
    out = []
    for w in WORDS:
        at = [i + 1 for i, l in enumerate(text) if w in l]
        if not at:
            S.die(f'{PLAN} does not hold the words quoted: {w[:50]}')
        out.append(f'{PLAN} l.{at[0]}: "{w}"')
    return out


def still_at(window, folder, tick):
    j = json.loads((WORK / folder / f'keys-{window}-bare.json').read_text())
    s = j['stills'][0] if tick is None else next((s for s in j['stills'] if s['tick'] == tick), None)
    if s is None:
        S.die(f'{folder} holds no still of tick {tick}')
    return s, np.array(Image.open(WORK / folder / Path(s['file']).name).convert('RGB')), (j.get('rideAs') or '').split(', cap row')[0]


def strand(points, breadth, colour, alpha, size, off):
    """One strand of `breadth` px along `points` (px of the still), as an RGBA layer of `size` at `off`, smooth."""
    w, h = size
    layer = Image.new('L', (w * SS, h * SS), 0)
    d = ImageDraw.Draw(layer)
    pts = [((x - off[0]) * SS, (y - off[1]) * SS) for x, y in points]
    bw = max(1, round(breadth * SS))
    d.line(pts, fill=255, width=bw, joint='curve')
    for x, y in (pts[0], pts[-1]):   # round ends
        d.ellipse((x - bw / 2, y - bw / 2, x + bw / 2, y + bw / 2), fill=255)
    m = np.asarray(layer.resize((w, h), Image.LANCZOS)).astype(np.float64) / 255 * alpha
    return m, colour


def thread(base, p0, p1, r0, r1, k, bone, dark, swing=0.0, amp=0.0, envelope=False):
    """Lays the thread on `base` (float RGB) from the place p0 (the staff's foot) to p1 (the Caller's), drawn between
    the two bodies' circles (r0, r1 px): `amp` px is the swing's reach now, `swing` its share of it at this tick (-1..1)."""
    L = math.hypot(p1[0] - p0[0], p1[1] - p0[1])
    ux, uy = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L
    nx, ny = -uy, ux
    s0, s1 = r0 / L, 1 - r1 / L

    def line(sw):
        out = []
        for i in range(97):
            s = s0 + (s1 - s0) * i / 96
            y = amp * sw * math.sin(HALF_WAVES * math.pi * s)   # still at the two PLACES and at the points between
            out.append((p0[0] + ux * L * s + nx * y, p0[1] + uy * L * s + ny * y))
        return out

    pad = int(amp + CORE_L * k + EDGE_PX + 6)
    x0, y0 = int(min(p0[0], p1[0]) - pad), int(min(p0[1], p1[1]) - pad)
    x1, y1 = int(max(p0[0], p1[0]) + pad) + 1, int(max(p0[1], p1[1]) + pad) + 1
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(base.shape[1], x1), min(base.shape[0], y1)
    size, off = (x1 - x0, y1 - y0), (x0, y0)
    core = CORE_L * k
    lays = []
    if envelope and amp > 0:
        for sw in (1.0, -1.0):
            lays.append(strand(line(sw), core, bone, ENVELOPE, size, off))
    lays.append(strand(line(swing), core + 2 * EDGE_PX, dark, 1.0, size, off))
    lays.append(strand(line(swing), core, bone, 1.0, size, off))
    box = base[y0:y1, x0:x1]
    for m, colour in lays:
        box[:] = box * (1 - m[:, :, None]) + np.array(colour, dtype=np.float64) * m[:, :, None]
    return (s0 * L, s1 * L, core + 2 * EDGE_PX)


def u8(f):
    return np.clip(np.round(f), 0, 255).astype(np.uint8)


def by(img, n):
    return np.asarray(Image.fromarray(img).resize((img.shape[1] * n, img.shape[0] * n), Image.NEAREST))


def cut(img, cx, cy, hw, hh):
    x0 = min(max(int(round(cx - hw)), 0), img.shape[1] - 2 * hw)
    y0 = min(max(int(round(cy - hh)), 0), img.shape[0] - 2 * hh)
    return img[y0:y0 + 2 * hh, x0:x0 + 2 * hw]


def measure(bare, drawn, p0, p1):
    """MEASURED on the drawn picture: where the paint that differs from the bare still begins and ends along the line
    from p0 to p1 (px from p0), and how far it reaches to either side of that line (px)."""
    m = np.abs(drawn.astype(int) - bare.astype(int)).sum(axis=2) > 30
    ys, xs = np.nonzero(m)
    if len(xs) == 0:
        S.die('the thread moved no pixel of the still')
    L = math.hypot(p1[0] - p0[0], p1[1] - p0[1])
    ux, uy = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L
    along = (xs - p0[0]) * ux + (ys - p0[1]) * uy
    across = -(xs - p0[0]) * uy + (ys - p0[1]) * ux
    # the breadth at the line's middle tenth, where no end rounds it: the pixels moved there over the length of that
    # piece (a smooth line's soft rim counts as whole pixels, so this reads up to a pixel over the breadth asked)
    mid = (along > L * 0.45) & (along < L * 0.55)
    return {'fromPx': round(float(along.min()), 1), 'toPx': round(float(along.max()), 1), 'acrossPx': [round(float(across.min()), 1), round(float(across.max()), 1)],
            'breadthAtMiddlePx': round(float(mid.sum()) / (L * 0.1), 1) if mid.any() else None, 'moved': int(m.sum())}


def lum(c):
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def clear_patch(s, a, hw, hh):
    """A patch of the still where no body stands and no mark lies: the middle of the cut whose pixels are most alike."""
    best = None
    for cy in range(hh, a.shape[0] - hh, 40):
        for cx in range(hw, a.shape[1] - hw, 40):
            if any(abs(b['px'] - cx) < hw + 60 and abs(b['py'] - cy) < hh + 60 for b in s['bodies']):
                continue
            if abs(s['rider']['px'] - cx) < hw + 140 and abs(s['rider']['py'] - cy) < hh + 140:
                continue
            c = a[cy - hh:cy + hh, cx - hw:cx + hw].astype(np.float64)
            spread = float(c.std(axis=(0, 1)).sum())
            if best is None or spread < best[0]:
                best = (spread, cx, cy)
    if best is None:
        S.die('no clear patch of ground in the still')
    return best[1], best[2]


def main():
    words = plan_words()
    hz = S.setting('sim_step_hz')
    tell = round(card()['tell_s'] * hz)
    light, gold = rgb(S.setting('veteran_ring_light_rgb')), rgb(S.setting('elite_rim_gold_rgb'))
    bone = tuple(round(light[i] + (gold[i] - light[i]) * BONE_TO_GOLD) for i in range(3))
    dark = rgb(S.setting('neutral_cue_outer_rgb'))
    rows, measures = [], []
    swatch = np.zeros((60, 240, 3), dtype=np.uint8)
    swatch[:, :120], swatch[:, 120:] = bone, dark
    rows.append(('THE TWO COLOURS OF THE DRAFT, by the data\'s names: no picture, no take', [
        ('LEFT the strand: ' + '#%02x%02x%02x' % bone + f', veteran_ring_light_rgb a third of the way to elite_rim_gold_rgb (the "warm bone-gold" of the Captain\'s aura, banner.ts). RIGHT its edge: ' + '#%02x%02x%02x' % dark + ', neutral_cue_outer_rgb.', swatch)]))

    def moments(k):
        """The pictures of a row: (words, swing, amp px, envelope)."""
        full = AMP_L * k
        return [('A, TAUT: one straight strand, still.', 0.0, 0.0, False),
                (f'B, HARMONIC, a third into the tell (tick {tell // 3} of {tell}): the swing at a third of its reach, at its far side.', 1.0, full / 3, True),
                (f'B, HARMONIC, the tell\'s end (tick {tell}): the swing at its whole reach, at its far side.', 1.0, full, True),
                (f'B, the same {PERIOD_TICKS // 2} ticks later: at the other side.', -1.0, full, True),
                (f'B, {PERIOD_TICKS // 4} ticks after that: the strand passing the straight line; the two faint lines are where it turns.', 0.0, full, True)]

    for window, name, folder, tick in WINDOWS:
        s, a, ride = still_at(window, folder, tick)
        k = s['rider']['pxPerL']
        staff = [b for b in s['bodies'] if b['body'] == BODY and b['form'] == 'part']
        caller = [b for b in s['bodies'] if b['body'] == BODY and b['form'] == 'namedElite']
        if len(staff) != 1 or len(caller) != 1:
            S.die(f'{window}: the still of tick {tick} holds {len(staff)} planted staff and {len(caller)} Chime Caller')
        p0, p1 = (staff[0]['px'], staff[0]['py']), (caller[0]['px'], caller[0]['py'])
        r0, r1 = staff[0]['rPx'], caller[0]['rPx']
        apart = math.hypot(p1[0] - p0[0], p1[1] - p0[1])
        cx, cy = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2
        hw, hh = int(abs(p1[0] - p0[0]) / 2 + 1.0 * k), int(abs(p1[1] - p0[1]) / 2 + 0.9 * k)
        pics, z, ms = [], [], []
        for said, swing, amp, env in moments(k):
            f = a.astype(np.float64)
            asked = thread(f, p0, p1, r0, r1, k, bone, dark, swing, amp, env)
            d = u8(f)
            m = measure(a, d, p0, p1)
            m.update({'what': said[:22], 'askedFromPx': round(asked[0], 1), 'askedToPx': round(asked[1], 1), 'askedBreadthPx': round(asked[2], 1), 'askedReachPx': round(amp + asked[2] / 2, 1)})
            # the ends: the strand's round end stands half its breadth past the place asked
            if abs(m['fromPx'] - (asked[0] - asked[2] / 2)) > 1.6 or abs(m['toPx'] - (asked[1] + asked[2] / 2)) > 1.6:
                S.die(f'{window}: the thread\'s ends are not where asked: {m}')
            if max(abs(m['acrossPx'][0]), abs(m['acrossPx'][1])) > amp + asked[2] / 2 + 1.5:
                S.die(f'{window}: the thread reaches farther to the side than asked: {m}')
            ms.append(m)
            pics.append((said + f' {m["moved"]} px differ from the bare still.', cut(d, cx, cy, hw, hh)))
            z.append((said.split(':')[0] + ', 3 by 3.', by(cut(d, cx, cy, int(apart / 2 + 0.25 * k), int(max(abs(p1[1] - p0[1]) / 2 + 0.25 * k, 0.5 * k))), 3)))
        S.differ(pics, window)
        S.differ(z, window + ' 3 by 3')
        taut = ms[0]
        if abs(taut['breadthAtMiddlePx'] - taut['askedBreadthPx']) > 1.5:
            S.die(f'{window}: the taut strand is {taut["breadthAtMiddlePx"]} px across at its middle, {taut["askedBreadthPx"]} asked')
        # the paint as drawn at the strand's middle against the ground beside it (the mark's fill, in this still)
        mx, my = int(round(cx)), int(round(cy))
        f = a.astype(np.float64)
        thread(f, p0, p1, r0, r1, k, bone, dark)
        d = u8(f)
        ground = np.median(a[my - 12:my + 13, mx - 12:mx + 13].reshape(-1, 3), axis=0)
        box = d[my - 3:my + 4, mx - 3:mx + 4].reshape(-1, 3).astype(float)
        brightest = box[np.argmax([lum(c) for c in box])]
        measures.append({'window': window, 'tick': s['tick'], 'pxPerL': k, 'staffPx': list(p0), 'callerPx': list(p1), 'apartPx': round(apart, 1), 'apartL': round(apart / k, 2), 'staffRadiusPx': r0, 'callerRadiusPx': r1,
                         'corePx': round(CORE_L * k, 2), 'groundUnderRgb': [int(v) for v in ground], 'strandBrightestRgb': [int(v) for v in brightest], 'groundLum': round(lum(ground), 1), 'strandLum': round(lum(brightest), 1), 'pictures': ms})
        said = (f'{name.upper()} {s["width"]}x{s["height"]}, {k:.1f} px a L STATED by the page (the level\'s clock has widened the view to its whole by this tick; at the level\'s start view the same thread is 1 / {S.setting("field_zoom_start")} as large); {ride}, tick {s["tick"]}, {LAND}. '
                f'THE BODIES OF LAND 8 ARE THE BUILD\'S STAND-INS (shapes by code), not pictures: the small dark shape is her planted staff, the large one with the gold rim the Chime Caller; the pink ground is the Bell-Arc\'s fill, the marks painter\'s. '
                f'The two places are the page\'s (its bodies(), whole pixels): {apart:.1f} px apart, {apart / k:.2f} L. The thread is drawn BETWEEN THE TWO BODIES\' CIRCLES ({r0} and {r1} px), since the script lays it over the still and cannot lay it under a body.')
        rows.append((f'THE DRAFTS ON LAND 8\'S STILL, 100 percent. {said}', [('THE BARE STILL: no thread is drawn by the game today.', cut(a, cx, cy, hw, hh))] + pics))
        rows.append((f'{name.upper()}: THE SAME, each pixel 3 by 3 (no smoothing). MEASURED on the drawn pictures: the taut strand is {taut["breadthAtMiddlePx"]} px across at its middle ({taut["askedBreadthPx"]} asked: {CORE_L} L of bone-gold and {EDGE_PX:g} px of edge a side); '
                     f'it begins {taut["fromPx"]} px and ends {taut["toPx"]} px from the staff\'s place (asked {taut["askedFromPx"] - taut["askedBreadthPx"] / 2:.1f} and {taut["askedToPx"] + taut["askedBreadthPx"] / 2:.1f}, its round ends); the harmonic\'s farthest paint at the tell\'s end stands {max(abs(v) for v in ms[2]["acrossPx"])} px from the straight line ({ms[2]["askedReachPx"]} asked).', z))

    # THE GROUNDS: the same thread, the same length, on a pale and on a dark ground without a mark under it
    s8, a8, _ = still_at(*WINDOWS[0][0:1], WINDOWS[0][2], WINDOWS[0][3])
    sd, ad, ride_d = still_at(DARK[0], DARK[1], None)
    k = s8['rider']['pxPerL']
    length = measures[0]['apartPx']
    hw, hh = int(length / 2 + 0.35 * k), int(0.45 * k)
    grounds = []
    for label, s, a in (('PALE: land 8\'s marble, clear of bodies and marks', s8, a8), (f'DARK: the ground of level 2.1 (land 2), the darkest of my stills; she never stands there in the game', sd, ad)):
        gx, gy = clear_patch(s, a, hw, hh)
        p0, p1 = (gx - length / 2, gy), (gx + length / 2, gy)
        for said, swing, amp, env in (('A, taut', 0.0, 0.0, False), ('B, harmonic, the tell\'s end', 1.0, AMP_L * k, True)):
            f = a.astype(np.float64)
            thread(f, p0, p1, 0, 0, k, bone, dark, swing, amp, env)
            d = u8(f)
            ground = np.median(a[gy - hh:gy + hh, gx - hw:gx + hw].reshape(-1, 3), axis=0)
            grounds.append((label, said, cut(d, gx, gy, hw, hh), ground))
        measures.append({'ground': label.split(':')[0], 'groundRgb': [int(v) for v in ground], 'groundLum': round(lum(ground), 1), 'strandLum': round(lum(bone), 1), 'edgeLum': round(lum(dark), 1)})
    g100 = [(f'{label}. {said}. 100 percent. The ground\'s middle colour ' + '#%02x%02x%02x' % tuple(int(v) for v in g) + f' (luminance {lum(g):.0f}; the strand {lum(bone):.0f}, its edge {lum(dark):.0f}).', p) for label, said, p, g in grounds]
    S.differ(g100, 'grounds')
    rows.append((f'THE THREAD ALONE ON A PALE AND A DARK GROUND, the computer\'s size ({k:.1f} px a L), the length of the still above ({length:.1f} px), no body at its ends, 100 percent', g100))
    g300 = [(f'{label.split(":")[0]}, {said}, 3 by 3.', by(p[:, p.shape[1] // 2 - int(0.9 * k):p.shape[1] // 2 + int(0.9 * k)], 3)) for label, said, p, g in grounds]
    S.differ(g300, 'grounds 3 by 3')
    rows.append(('THE SAME, the middle of each, each pixel 3 by 3 (no smoothing)', g300))

    if S.LOOK:
        out = Path('/tmp/lvl/thread_look')
        out.mkdir(parents=True, exist_ok=True)
        for i, (title, pics) in enumerate(rows):
            print(title[:500])
            for j, (c, p) in enumerate(pics):
                Image.fromarray(p).save(out / f'row{i}-{j}.png')
                print(f'  row{i}-{j} {p.shape[1]}x{p.shape[0]}: {c[:200]}')
        print(json.dumps(measures)[:3000])
        return
    faults_file = HERE / 'faults' / 'thread.txt'
    if not faults_file.exists():
        S.die('faults/thread.txt is not written: look at the rows first (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
    w = [m for m in measures if 'window' in m]
    head = [S.LINE,
            f'Made by assets-src/fx-thread/sheet.py on bare stills of the dev page of agent/world-effects (the main it holds: {S.MAIN}). THE DRAFTS ARE LINES LAID BY THE SCRIPT, NOT BY THE GAME\'S PAINTER: no line of src/world/effects/ draws a thread, and nothing is built before the lead\'s look. NO TAKE, no picture, no frame of a pack.',
            f'WHAT THE STATE HOLDS (STATED by the elites builder, Dec 6, 5:08 AM MT): the planted staff is a body of form `part` whose `parent` is the Chime Caller\'s id and whose `pos` is the staff\'s foot; the thread lives from the part\'s first tick until the part is gone (recalled or broken). The tell lasts {tell} ticks (tell_s of the card, by the data).',
            'THE PLAN\'S WORDS:'] + ['  ' + x for x in words] + [
            'MEASURED by this script before the sheet was written: every picture of a row differs from every other pixel for pixel; on each drawn picture the thread begins and ends where asked within 1.6 px and reaches no farther to the side than asked within 1.5 px; '
            + '; '.join(f'{dict((a, b) for a, b, _, _ in WINDOWS)[m["window"]]}: the two places {m["apartL"]} L apart, the strand {m["corePx"]} px of bone-gold, the taut one {m["pictures"][0]["breadthAtMiddlePx"]} px across with its edges; under it the mark\'s fill of luminance {m["groundLum"]}, the strand\'s brightest pixel as drawn {m["strandLum"]}' for m in w)
            + '. All numbers: proof/thread-measures.json.']
    im = S.build_sheet('DUSK KNIGHT. THE CHIME CALLER\'S THREAD: THE PLAN\'S WORDS AND TWO DRAFTS BY SCRIPT, BEFORE ANY BUILD. Computer and upright phone, 100 and 300 percent, pale and dark ground', head, rows, faults)
    fname, size = S.save(im, f'Dusk Knight - Chime Caller thread two drafts by script from her planted staff to her, computer and upright phone at 100 and 300 percent, pale and dark ground - main {S.MAIN}')
    (S.OUT / 'thread-measures.json').write_text(json.dumps({'sheet': fname, 'bytes': size, 'main': S.MAIN, 'tellTicks': tell, 'bone': '#%02x%02x%02x' % bone, 'edge': '#%02x%02x%02x' % dark, 'measures': measures}, indent=1) + '\n')


if __name__ == '__main__':
    main()
