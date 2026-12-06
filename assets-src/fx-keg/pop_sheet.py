#!/usr/bin/env python3
"""THE DEAD FUSE'S POP ON A SHEET, BEFORE THE BUILD: the plan's words and a draft laid BY THIS SCRIPT on bare stills
of the dev page (land 1, level 3, where the Siege Sapper is first met). NO TAKE: the puffs are the keg's kept young
puff (pieces/puff-1.png, take 1 of this folder), the grit is the steel part's kept piece
(assets-src/fx-steel/pieces/grit.png), the flash is flat warm-white discs by code. Nothing here is the game's
painter; no line of src/world/effects/ draws a Dead Fuse yet.

  DK_MAIN=<the main the branch that made the stills holds> python3 -u assets-src/fx-keg/pop_sheet.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/pop_look (to be looked at before the faults are written)

Every size and time of the game is read by name from src/data; what stands under THE DRAFT'S PICKS is the look alone.
No chance and no clock: what differs between two pops differs by the pop's own count."""
import importlib.util
import json
import math
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402  the Pyre's helpers: the sheet's frame, the cap, the line every sheet carries

_spec = importlib.util.spec_from_file_location('hatchet_sheet', HERE.parent / 'fx-hatchet' / 'sheet.py')
H = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(H)   # the hatchets' lay of a picture (it refuses a picture larger than its file), of an ellipse, of the sheet's thin circle
S.OUT = Path(os.environ.get('DK_OUT', str(HERE / 'proof')))
ROOT, WORK = S.ROOT, S.WORK

CARD = 'Dead Fuse, Sapper killed by the player or by another Sapper before a live blast'
PLAN = 'game-plan/ENEMIES-behaviours.md'
WORDS = [
    'Show a neutral broken spark at the death point and play a short muffled pop, not the hiss.',
    'S1 centre flashes warm white, S2 spills a low burst of smoke and grit in separated puffs, S3 crumples into the killing element\'s remnant.',
    'Never leave red danger fill on this branch.',
    '0.35 s visual only, same residue art as Lit Fuse, no body.',
    'chain births delayed by 0.10 s per link to show cause',
    'Do not confuse this dry pop with a live fuse still ringing nearby.',
]
# DK_SAPPER=1: THE SECOND SHEET (the lead's find of Dec 6, 4:37 AM MT: "your stills held no Sapper; lay the pop on him
# in the next sheet"): stills of the same level at the ticks named here, where Siege Sappers stand (the bodies
# builder, 4:41 AM: the first comes at tick 3600), and the pop laid at a Sapper's own place.
SAPPER = os.environ.get('DK_SAPPER', '') == '1'
WINDOWS = ([('wide', 'computer', 'sap_w_bare', 4020), ('phoneUpright', 'upright phone', 'sap_p_bare', 4200)] if SAPPER
           else [('wide', 'computer', 'pop3_w_bare', None), ('phoneUpright', 'upright phone', 'pop3_p_bare', None)])
SAPPER_BODY = 'enemy_la1_siege_sapper'
MEASURES = 'deadfuse-pop-on-a-sapper-measures.json' if SAPPER else 'deadfuse-pop-measures.json'
LAND = 'level 3 of land 1 (where the Siege Sapper is first met: src/data/rosters.json, "First met")'

# THE DRAFT'S PICKS (looks, none a number of the game)
WARM_WHITE = (255, 244, 222)   # "warm white": white leant to the fuse's pale light (kegs.ts flamePale), no orange and no red in it
FLASH_SHARE = 0.34      # S1: the flash's reach as a share of the pop's radius, at its largest
FLASH_FLAT = 0.8        # the flash lies on the ground so flat (the keg's own glow: kegs.ts flashFlat)
FLASH_DISCS = 9         # discs the flash's soft edge is made of
FLASH_TICKS = 3         # S1 lasts this many ticks of the strike, the last a thin one
FLASH_REDUCED = 0.2     # under reduced flashing: this share of its paint, laid under the smoke (the kegs' ruling of Dec 5, 12:27 PM)
PUFFS = 5               # S2: "separated puffs"
PUFF_FROM, PUFF_TO = 0.22, 0.62   # a puff's middle, as shares of the radius, at the flash's end and at the strike's end
PUFF_SIZE = (0.2, 0.36, 0.44)     # a puff's breadth as a share of the radius: born, at the strike's end, at its last
PUFF_ALPHA = 0.85       # the puff's paint at the strike; thinned to none over the recovery
PUFF_RISE = 0.06        # "a low burst": a puff rises this share of the radius over its life (the keg's blast: 0.3)
GRITS = 5               # streaks of grit, each between two puffs
GRIT_FROM, GRIT_TO = 0.3, 0.86    # a streak's middle, as shares of the radius
GRIT_SIZE = 0.34        # a streak's length as a share of the radius
GRIT_STAYS = 0.6        # the grit lies whole for this share of the recovery, then thins


def card_of(path, key):
    j = json.loads((ROOT / path).read_text())
    hits = []

    def walk(o):
        if isinstance(o, dict):
            if o.get('card') == CARD or o.get('heading') == CARD:
                hits.append(o)
            for k, v in o.items():
                if k == CARD and isinstance(v, dict):
                    hits.append(v)
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
    walk(j)
    if not hits:
        S.die(f'{path} holds no card {CARD}')
    return hits[0]


def plan_words():
    text = (ROOT / PLAN).read_text().split('\n')
    out = []
    for w in WORDS:
        at = [i + 1 for i, l in enumerate(text) if w in l]
        if not at:
            S.die(f'{PLAN} does not hold the words quoted: {w[:50]}')
        out.append(f'{PLAN} l.{at[0]}: "{w}"')
    return out


def bare_at(window, folder, tick):
    """The bare still of `folder` at `tick` (the first of the folder when no tick is named), its facts and its ride."""
    j = json.loads((WORK / folder / f'keys-{window}-bare.json').read_text())
    s = j['stills'][0] if tick is None else next((s for s in j['stills'] if s['tick'] == tick), None)
    if s is None:
        S.die(f'{folder} holds no still of tick {tick}')
    return s, np.array(Image.open(WORK / folder / Path(s['file']).name).convert('RGB')), (j.get('rideAs') or '').split(', cap row')[0]


def frac(i, salt):
    """A share of one from two whole numbers: the sheet's own, the same on every run (no chance, no clock)."""
    return ((i * 2654435761 + salt * 40503 + 12345) % 4294967296 >> 9) % 1000 / 1000


def cut_to_paint(path):
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im)
    ys, xs = np.nonzero(a[:, :, 3] >= 12)
    return im.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))


def long_axis(pic):
    a = np.asarray(pic)
    ys, xs = np.nonzero(a[:, :, 3] >= 64)
    pts = np.stack([xs - xs.mean(), ys - ys.mean()], axis=1)
    w, v = np.linalg.eigh(pts.T @ pts)
    d = v[:, int(np.argmax(w))]
    return math.atan2(d[1], d[0]), (float(xs.mean()), float(ys.mean())), float(np.ptp(pts @ d))


def main():
    words = plan_words()
    hz = S.setting('sim_step_hz')
    zooms = S.setting('field_zoom_start_choices')
    radius = card_of('src/data/enemy-card-measures.json', CARD)['Strike']['named']['radius_L']
    ac = card_of('src/data/attack-cards.json', CARD)
    strike, recover = round(ac['strike_s'] * hz), round(ac['recovery_s'] * hz)
    life = strike + recover
    puff = cut_to_paint(HERE / 'pieces/puff-1.png')
    grit = cut_to_paint(HERE.parent / 'fx-steel/pieces/grit.png')
    g_rot, g_mid, g_len = long_axis(grit)

    def pop(f, k, x, y, t, n=0, flash=True, puffs=True, grits=True, reduced=False):
        """One pop of the draft, `t` ticks after its strike began, at (x, y) px on a picture of `k` px a L; `n` is the pop's own count."""
        if t < 0 or t > life:
            return
        r = radius * k
        turn = frac(n, 1) * math.tau

        def lay_flash():
            if not flash or t >= FLASH_TICKS:
                return
            grow = (0.7, 1.0, 0.8)[t]
            paint = (0.9, 0.75, 0.3)[t] * (FLASH_REDUCED if reduced else 1.0)
            each = 1 - (1 - paint) ** (1 / FLASH_DISCS)
            for i in range(FLASH_DISCS):
                rr = r * FLASH_SHARE * grow * (1 - 0.75 * i / (FLASH_DISCS - 1))
                H.ellipse(f, x, y, rr, rr * FLASH_FLAT, WARM_WHITE, each)

        if reduced:
            lay_flash()
        if grits and t >= 1:
            out = min(1.0, (t - 1) / max(1, strike - 1))
            out = 1 - (1 - out) ** 2
            rec = max(0.0, (t - strike) / recover)
            alpha = 1.0 if rec <= GRIT_STAYS else max(0.0, 1 - (rec - GRIT_STAYS) / (1 - GRIT_STAYS))
            for i in range(GRITS):
                way = turn + (i + 0.5) * math.tau / GRITS + (frac(n * 7 + i, 2) - 0.5) * 0.3
                d = r * (GRIT_FROM + (GRIT_TO - GRIT_FROM) * out) * (0.85 + 0.15 * frac(n * 7 + i, 3))
                s = r * GRIT_SIZE / g_len
                H.lay(f, grit, g_mid, x + math.cos(way) * d, y + math.sin(way) * d * FLASH_FLAT, grit.width * s, grit.height * s, way - g_rot, alpha=alpha, flip=frac(n * 7 + i, 4) < 0.5)
        if puffs and t >= 1:
            out = min(1.0, (t - 1) / max(1, strike - 1))
            out = 1 - (1 - out) ** 2
            rec = max(0.0, (t - strike) / recover)
            size = PUFF_SIZE[0] + (PUFF_SIZE[1] - PUFF_SIZE[0]) * out + (PUFF_SIZE[2] - PUFF_SIZE[1]) * rec
            alpha = PUFF_ALPHA * (1 - rec) ** 1.5
            order = sorted(range(PUFFS), key=lambda i: math.sin(turn + i * math.tau / PUFFS))   # the far ones first
            for i in order:
                way = turn + i * math.tau / PUFFS + (frac(n * 5 + i, 5) - 0.5) * 0.25
                d = r * (PUFF_FROM + (PUFF_TO - PUFF_FROM) * out + 0.06 * rec)
                w = r * size * (0.85 + 0.3 * frac(n * 5 + i, 6))
                H.lay(f, puff, (puff.width / 2, puff.height / 2), x + math.cos(way) * d, y + math.sin(way) * d * FLASH_FLAT - r * PUFF_RISE * (out + rec) / 2,
                      w, w * puff.height / puff.width, (frac(n * 5 + i, 7) - 0.5) * 1.2, alpha=alpha, flip=False)
        if not reduced:
            lay_flash()

    def u8(f):
        return np.clip(np.round(f), 0, 255).astype(np.uint8)

    def cut(img, x, y, hw, hh):
        if 2 * hw > img.shape[1] or 2 * hh > img.shape[0]:
            S.die(f'a cut of {2 * hw}x{2 * hh} is larger than the still')
        # a cut that would leave the still is slid back into it (the place is then off the cut's middle)
        x0 = min(max(int(round(x - hw)), 0), img.shape[1] - 2 * hw)
        y0 = min(max(int(round(y - hh)), 0), img.shape[0] - 2 * hh)
        return img[y0:y0 + 2 * hh, x0:x0 + 2 * hw]

    def by(img, n):
        return np.asarray(Image.fromarray(img).resize((img.shape[1] * n, img.shape[0] * n), Image.NEAREST))

    rows, measures, starts, sizes, ticks_of = [], [], {}, [], {}
    # px a L at the level's start view, by window: as the page said it on the first sheet's stills (tick 1500 of the same level)
    start_k = dict((m['window'], m['pxPerL']) for m in json.loads((HERE / 'proof' / 'deadfuse-pop-measures.json').read_text())['measures']) if SAPPER else {}
    rows.append(('THE KEPT PIECES, each at its own size on grey: no take was made', [
        (f'THE KEG\'S YOUNG PUFF (assets-src/fx-keg/pieces/puff-1.png, take 1 of fx-keg, cut.py): {puff.width}x{puff.height} px.', S.on_grey(puff)),
        (f'THE STEEL PART\'S GRIT (assets-src/fx-steel/pieces/grit.png), cut to its paint: {grit.width}x{grit.height} px, {g_len:.0f} px along its length.', S.on_grey(grit)),
        ('THE FLASH is no picture: flat discs of one warm white by code, ' + '#%02x%02x%02x' % WARM_WHITE + '.', np.full((120, 200, 3), WARM_WHITE, dtype=np.uint8)),
    ]))
    for window, name, folder, tick in WINDOWS:
        s, a, ride = bare_at(window, folder, tick)
        k = s['rider']['pxPerL']
        r = radius * k
        rider = s['rider']
        bodies = [(b['px'], b['py']) for b in s['bodies']]
        sappers = [b for b in s['bodies'] if b['body'] == SAPPER_BODY]
        if SAPPER:
            # the place: the Siege Sapper nearest the knight, as the page says where he stands (its bodies(), rounded to a pixel)
            if not sappers:
                S.die(f'{window}: no Siege Sapper stands in the still of tick {s["tick"]}')
            him = min(sappers, key=lambda b: math.hypot(b['px'] - rider['px'], b['py'] - rider['py']))
            x, y = him['px'], him['py']
            links = sorted(((b['px'], b['py']) for b in sappers if b is not him), key=lambda q: math.hypot(q[0] - x, q[1] - y))[:2]
        else:
            # the place: the body nearest the knight that has a crowd about it (five bodies or more within the pop's radius)
            crowd = [p for p in bodies if sum(1 for q in bodies if q != p and math.hypot(q[0] - p[0], q[1] - p[1]) <= r) >= 5]
            if not crowd:
                S.die(f'{window}: no body of the still stands in a crowd')
            x, y = min(crowd, key=lambda p: math.hypot(p[0] - rider['px'], p[1] - rider['py']))
            links = sorted((q for q in bodies if q != (x, y) and r * 0.45 <= math.hypot(q[0] - x, q[1] - y) <= r), key=lambda q: math.hypot(q[0] - x, q[1] - y))[-2:]
            if len(links) < 2:
                links = []
        within = sum(1 for q in bodies if math.hypot(q[0] - x, q[1] - y) <= r) - 1
        starts[window] = len(rows)
        ticks_of[window] = s['tick']
        hw, hh = int(r * 1.25), int(r * 1.15)

        def shot(t, **kw):
            f = a.astype(np.float64)
            pop(f, k, x, y, t, **kw)
            return u8(f)

        # MEASURED on the drawn pictures: the pop's reach (the farthest pixel the lay moved, from the place) and the flash's breadth
        reach, moved_at = 0.0, {}
        yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
        dist = np.hypot(xx - x, (yy - y))
        for t in range(0, life + 1):
            m = np.abs(shot(t).astype(int) - a.astype(int)).sum(axis=2) > 24
            moved_at[t] = int(m.sum())
            if m.any():
                reach = max(reach, float(dist[m].max()))
        if reach > r:
            S.die(f'{window}: the pop\'s paint reaches {reach:.1f} px, past its radius {r:.1f}')
        if moved_at[life] > 0:
            S.die(f'{window}: {moved_at[life]} px of the pop still stand at its last tick')
        fm = np.abs(shot(1, puffs=False, grits=False).astype(int) - a.astype(int)).sum(axis=2) > 24
        fx = np.nonzero(fm.any(axis=0))[0]
        fy = np.nonzero(fm.any(axis=1))[0]
        flash_px = [int(fx.max() - fx.min() + 1), int(fy.max() - fy.min() + 1)]
        flash_off = [round((fx.max() + fx.min()) / 2 - x, 1), round((fy.max() + fy.min()) / 2 - y, 1)]
        if max(abs(v) for v in flash_off) > 1:
            S.die(f'{window}: the flash is not at the place asked: {flash_off}')
        puff_px = round(r * PUFF_SIZE[2] * 1.15)
        measures.append({'window': window, 'tick': s['tick'], 'sappersInTheStill': len(sappers), 'pxPerL': k, 'radiusPx': round(r, 1), 'placePx': [x, y], 'bodiesWithin': within, 'reachPx': round(reach, 1), 'flashPx': flash_px, 'flashAskedPx': [round(2 * r * FLASH_SHARE), round(2 * r * FLASH_SHARE * FLASH_FLAT)],
                         'flashOffPx': flash_off, 'movedPxByTick': moved_at, 'largestPuffPx': puff_px, 'puffFilePx': puff.width})
        sizes.append((name, s, measures[-1]))

        ticks = [0, 1, 2, strike, strike + recover // 3, strike + 2 * recover // 3, life - 2]
        if SAPPER:
            said = (f'{name.upper()} {s["width"]}x{s["height"]}, {k:.1f} px a L STATED by the page: the level began at the closer view (the start value {zooms[1]} of field_zoom_start_choices, {start_k[window]:.1f} px a L in this window) and its own clock has widened the view since; '
                    f'{ride}, tick {s["tick"]}, {LAND}. {len(sappers)} SIEGE SAPPER{"S STAND" if len(sappers) != 1 else " STANDS"} IN THIS STILL: the pop is laid at the place of the one nearest the knight, as the page says where he stands (its bodies(), a whole pixel; '
                    f'the SHEET\'S small circle on the bare still is his body\'s radius of {him["rPx"]} px about that place, to be judged by eye against his picture). {within} other bodies stand within the pop\'s radius. '
                    f'HE STANDS ALIVE UNDER THE POP: the still was made of a live ride and no body is taken out; his death (the bodies builder\'s) and the killing element\'s remnant (S3) are NOT SHOWN. '
                    f'Radius {radius} L (the card\'s Strike), strike {strike} ticks, recovery {recover} ticks.')
        else:
            said = (f'{name.upper()} {s["width"]}x{s["height"]}, the closer view (the start value {zooms[1]} of field_zoom_start_choices), {k:.1f} px a L STATED by the page; {ride}, tick {s["tick"]}, {LAND}. NO SAPPER STANDS IN THIS STILL (none had come by this tick): '
                    f'the pop is laid at the place of the Boar Raider nearest the knight that has a crowd about it ({within} bodies within the pop\'s radius); that body stands for the Sapper and is not taken out, and the Sapper\'s death pose and the killing element\'s remnant (S3) are NOT SHOWN. '
                    f'Radius {radius} L (the card\'s Strike), strike {strike} ticks, recovery {recover} ticks.')
        life_row = [(f'{t} ticks: ' + ('S1, the flash' if t < 1 else 'S1 to S2: the flash thins, the puffs and the grit leave the middle' if t < FLASH_TICKS else 'the strike\'s end: the puffs at their place' if t == strike else 'the recovery: the puffs thin, the grit lies' if t < life - 2 else 'the last of it')
                     + f'. {moved_at[t]} px differ from the bare still.', cut(shot(t), x, y, hw, hh)) for t in ticks]
        S.differ(life_row, window)
        rows.append((f'THE DRAFT, ONE POP TICK BY TICK, 100 percent. {said}', [('THE BARE STILL, the pop\'s radius as the SHEET\'S thin line (never the game\'s)' + ('; the small circle: the Sapper\'s body.' if SAPPER else '.'), cut(H.ring(H.ring(a, x, y, him['rPx']), x, y, r) if SAPPER else H.ring(a, x, y, r), x, y, hw, hh))] + life_row))
        z = [(f'{t} ticks, 2 by 2.', by(cut(shot(t), x, y, int(r * 0.9), int(r * 0.8)), 2)) for t in (1, strike, strike + recover // 2)]
        S.differ(z, window + ' 2 by 2')
        rows.append((f'{name.upper()}: THREE MOMENTS, each pixel 2 by 2 (no smoothing)', z))
        t0 = 2
        parts = [('THE FLASH ALONE (S1): ' + f'{flash_px[0]}x{flash_px[1]} px on the picture at its largest ({round(2 * r * FLASH_SHARE)}x{round(2 * r * FLASH_SHARE * FLASH_FLAT)} asked), {FLASH_SHARE} of the radius, off the place by {flash_off[0]:+} and {flash_off[1]:+} px (0 wanted).', by(cut(shot(1, puffs=False, grits=False), x, y, int(r * 0.9), int(r * 0.8)), 2)),
                 (f'THE PUFFS ALONE (S2) at the strike\'s end: {PUFFS} of the keg\'s young puff, {PUFF_TO} of the radius out, each about {PUFF_SIZE[1]} of it across, apart from each other.', by(cut(shot(strike, flash=False, grits=False), x, y, int(r * 0.9), int(r * 0.8)), 2)),
                 (f'THE GRIT ALONE at the strike\'s end: {GRITS} streaks of the steel part\'s grit between the puffs, out to {GRIT_TO} of the radius.', by(cut(shot(strike, flash=False, puffs=False), x, y, int(r * 0.9), int(r * 0.8)), 2)),
                 (f'UNDER REDUCED FLASHING, {t0 - 1} tick: the flash at {FLASH_REDUCED} of its paint, laid under the smoke (as the kegs\' blast was ruled).', by(cut(shot(1, reduced=True), x, y, int(r * 0.9), int(r * 0.8)), 2))]
        S.differ(parts, window + ' parts')
        rows.append((f'{name.upper()}: WHAT THE DRAFT IS MADE OF, 2 by 2. MEASURED on the stills: the pop\'s farthest paint stands {reach:.1f} px from its place, within its radius of {r:.1f} px; nothing of it stands at tick {life}.', parts))
        if links:
            link = strike   # the plan's 0.10 s a link is the strike's own time (both 0.10 s in the card's words): read by the strike's name, not typed
            chain = []
            pts = [(x, y)] + links
            cx, cy = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
            chw = min(a.shape[1] // 2, int(max(abs(p[0] - cx) for p in pts) + r * 1.15))
            chh = min(a.shape[0] // 2, int(max(abs(p[1] - cy) for p in pts) + r * 1.1))
            last = (len(pts) - 1) * link
            for t in sorted({1, link + 1, last + 1, last + strike}):
                f = a.astype(np.float64)
                for n, (px, py) in enumerate(pts):
                    pop(f, k, px, py, t - n * link, n=n)
                chain.append((f'{t} ticks after the first: ' + ', '.join(f'pop {n + 1} at {t - n * link} ticks' for n in range(len(pts)) if t - n * link >= 0) + '.', cut(u8(f), cx, cy, chw, chh)))
            S.differ(chain, window + ' chain')
            count = {2: 'TWO', 3: 'THREE'}[len(pts)]
            apart = ', '.join(f'{math.hypot(q[0] - x, q[1] - y) / k:.2f} L' for q in links)
            where = (f'at the places of the {len(links)} other Siege Sapper{"s" if len(links) > 1 else ""} of the still nearest the first ({apart} from him; whether one Sapper\'s blast reaches the next is the rules\' and is NOT SHOWN)' if SAPPER
                     else 'at the places of two more bodies of the crowd')
            rows.append((f'{name.upper()}: A CHAIN OF {count}, 100 percent: each link {link} ticks after the one before ("chain births delayed by 0.10 s per link"; the strike\'s own time by the data), {where}; each pop turned by its own count, so no two are one picture', chain))
            measures[-1]['chainApartL'] = [round(math.hypot(q[0] - x, q[1] - y) / k, 2) for q in links]

    if S.LOOK:
        out = Path('/tmp/lvl/pop_look')
        out.mkdir(parents=True, exist_ok=True)
        for i, (title, pics) in enumerate(rows):
            print(title[:400])
            for j, (c, p) in enumerate(pics):
                Image.fromarray(p).save(out / f'row{i}-{j}.png')
                print(f'  row{i}-{j} {p.shape[1]}x{p.shape[0]}: {c[:200]}')
        print(json.dumps(measures)[:1500])
        return
    faults_file = HERE / 'faults' / ('pop-on-a-sapper.txt' if SAPPER else 'pop.txt')
    if not faults_file.exists():
        S.die(f'faults/{faults_file.name} is not written: look at the rows first (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
    label = dict((w, nm) for w, nm, _, _ in WINDOWS)
    # CORRECTED Dec 6, 2026 (found while making the second sheet): the first sheets' head said "at the closest start view 1"
    # and grew the puff by 1 / 0.75. The closest start is the SMALLEST of field_zoom_start_choices (a window shows its px
    # for 1 L divided by the start), so the largest puff is the drawn one times the still's start over the smallest choice.
    def at_start(m, start):
        base = start_k[m['window']] * zooms[1] if SAPPER else m['pxPerL'] * zooms[1]   # px a L at a view of 1
        return m['largestPuffPx'] * (base / start) / m['pxPerL']
    head = ['THE LARGEST PUFF AS DRAWN beside its file\'s ' + f'{puff.width}x{puff.height} px (arithmetic, at the view of each still): ' + '; '.join(f'{name}: {m["largestPuffPx"]} px across' for name, _, m in sizes)
            + '. The script refuses to lay any picture larger than its file. At the level\'s start view ' + f'{S.setting("field_zoom_start")} the largest puff is ' + ', '.join(f'{at_start(m, S.setting("field_zoom_start")):.0f} px on the {name}' for name, _, m in sizes)
            + f'; at the closest of the start choices ({min(zooms)}): ' + ', '.join(f'{at_start(m, min(zooms)):.0f} px on the {name}' for name, _, m in sizes) + '.'
            + (' CORRECTION OF THE FIRST TWO SHEETS (mailed before 4:37 AM MT): their head said "at the closest start view 1" and gave 97 and 117 px; the closest start is the smallest choice, and the figures of this line are the right ones. All are under the piece\'s size and under the 143x143 px of the frame land 1\'s pack holds of it (STATED by the sheets builder, 4:47 AM MT).' if SAPPER else ''),
            S.LINE,
            f'Made by assets-src/fx-keg/pop_sheet.py on bare stills of the dev page of agent/world-effects (the main it holds: {S.MAIN}). THE DRAFT IS LAID BY THE SCRIPT, NOT BY THE GAME\'S PAINTER: no line of src/world/effects/ draws a Dead Fuse yet. NO TAKE. '
            f'The rules lay the pop as a hazard of the hand `sapper.dead` with the neutral mark `spark` over the pop\'s own disk (src/sim/enemies/sapper.ts); that mark is the marks painter\'s and is NOT DRAWN here. How the pop reaches my painter (an item of the scene) is NOT READ: asked with this sheet.',
            'THE PLAN\'S WORDS:'] + ['  ' + w for w in words] + [
            'MEASURED by this script before the sheet was written: every picture of a row differs from every other pixel for pixel; the pop\'s farthest paint stands within its radius ('
            + ', '.join(f'{m["reachPx"]} px of {m["radiusPx"]} on the {name}' for name, _, m in sizes) + '); the flash as drawn: '
            + ', '.join(f'{m["flashPx"][0]}x{m["flashPx"][1]} px of {m["flashAskedPx"][0]}x{m["flashAskedPx"][1]} asked, off its place by {m["flashOffPx"][0]:+} and {m["flashOffPx"][1]:+} px on the {name}' for name, _, m in sizes)
            + ' (0 wanted); nothing of the pop stands at its last tick. All numbers: proof/' + MEASURES + '.']
    sheets = []
    order = list(starts)
    for n, window in enumerate(order):
        mine = rows[starts[window]:starts[order[n + 1]] if n + 1 < len(order) else len(rows)]
        if n == 0:
            mine = rows[:starts[window]] + mine
        other = ', '.join(label[w] for w in order if w != window)
        if SAPPER:
            im = S.build_sheet(f'DUSK KNIGHT. THE DEAD FUSE\'S POP LAID ON A SIEGE SAPPER: THE SAME DRAFT BY SCRIPT, BEFORE THE BUILD. THE {label[window].upper()} (the {other}: its own sheet, made by the same run)', head, mine, faults)
            fname, size = S.save(im, f'Dusk Knight - Dead Fuse pop laid on a Siege Sapper, the draft by script from kept pieces, {label[window]} at tick {ticks_of[window]} of level 3 of land 1 - main {S.MAIN}')
        else:
            im = S.build_sheet(f'DUSK KNIGHT. THE DEAD FUSE\'S POP: THE PLAN\'S WORDS AND A DRAFT LAID BY SCRIPT, BEFORE THE BUILD. THE {label[window].upper()} (the {other}: its own sheet, made by the same run)', head, mine, faults)
            fname, size = S.save(im, f'Dusk Knight - Dead Fuse pop the plan\'s words and the draft laid by script from kept pieces, {label[window]} at the closer view - main {S.MAIN}')
        sheets.append({'sheet': fname, 'bytes': size})
    (S.OUT / MEASURES).write_text(json.dumps({'sheets': sheets, 'main': S.MAIN, 'radiusL': radius, 'strikeTicks': strike, 'recoveryTicks': recover, 'measures': measures}, indent=1) + '\n')


if __name__ == '__main__':
    main()
