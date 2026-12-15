#!/usr/bin/env python3
"""A RUNE STONE THE RULES HAVE LET GO CRUMBLES TO GRIT, TICK BY TICK, BEFORE AND AFTER (Dec 12, 2026; the keeper's row O2866:
"A RUNE STONE LET GO FADES WHERE IT STANDS WITH NO TRACE").

The fault: the plan's word for a stone's end is its sound, the cue W040 (game-plan/sound/cues.tsv l.63: "A small stone
crumbling to grit: a soft dry crunch and a short sift of sand. Low and brief."); the painter let the stone go out
evenly where it stood and laid nothing else. The cure: src/world/effects/stones.ts (STONE_GRIT, layGrit, runeStone),
tests/world/effects/stone-grit.test.ts (red first).

THIS SCRIPT MAKES NO STILL AND REMOVES NOTHING. It reads the lots of stills made, one job a lot, by the dev page's own
tool (src/world/effects/dev/still.mjs: the page's own first ride of Borderland Keep level 1 with the Rune Stones as the
starter, the computer's window) and cut for the disk (the lead's fx161): out/work/grit/<lot>/FACTS-t*.json (the tool's
facts of every still, its sha256 among them), BLOBS.json (the blobs of the painter and of the page as they stood in the
tree when the job began), cut/<still>.png (one rectangle of the still, pixel for pixel) and cut/CUT.json (for each
still: its sha256, the rectangle, the cut's sha256, the sha256 of its pixels OUTSIDE the rectangle).

  python3 -B assets-src/fx-stone/grit_sheet.py --after <lots> --before <lots> --still <lots> --mute <lots>
          --after-end <lot> --before-end <lot> --cure <commit> --was <commit> --main <sha> [--faults <file>] [--look]
      (<lots>: one lot's name or several with commas; several of one painter are read as one, and a tick two of them
       hold must be the same cut pixel for pixel)
      --after: the cure's painter, every tick of the cue's keep (the page's stand-in `--stoneend <tick>:<kept>`: every
               stone the rules list on that tick painted from the next on as let go on it and kept so many ticks);
      --before: the painter of --was on the same stand-in; --still: the cure's painter with the bit of Reduce motion;
      --mute: the stones painted by nothing (the page's `--muteshapes rune_stones`), no stand-in;
      --after-end, --before-end: THE GAME'S OWN END of a stone on this main (the scene's short keep), no stand-in;
      the leaf and its record (stone-grit-wide.measures.json) under assets-src/fx-stone/proof/; with --look a first
      leaf into out/work/grit/leaves/look-<n> and no record, to be looked at before the faults are written.

PROVED before the leaf is written (the script stops where one fails), ON THE CUTS AND THEIR RECORDS:
  1. every cut is the file its record names (sha256) and its still was the file the tool's facts name (sha256); every
     lot is of the computer's window and of one ride: tick for tick the knight and the ground's fixed point are listed
     at the same pixel in every lot that holds the tick, the bodies as many, the pixels a L equal;
  2. THE PAINTERS: the lots of --after, --still, --mute and --after-end stood on the painter of --cure (its blob), the
     lots of --before and --before-end on the painter of --was; the page (dev.ts, still.mjs) is one in every lot and
     the one of --cure (so a BEFORE lot is the old painter under the new page: the tree of no commit, said here);
     between --was and --cure no file under src/ differs but the painter and the page's two;
  3. THE STAND-IN IS READ BACK FROM THE DRAWN PICTURE, not from the state it was laid into. What differs between a
     still of --before and the still of --mute of the same tick is what the old painter drew of the stone; where it
     is DARKER it is the stone's shadow, which the painter lays about the stone's ground point (the plan's oval of a
     shot). THE PLACE READ ON THE PICTURE is the middle of the darker pixels' columns and their lowest row less the
     oval's own height (by name from src/data). It is read at every kept tick on which the old painter's stone
     still stands at READ_WHILE of its strength or more (later its shadow's soft edge is too faint to be read to the
     pixel: said, not hidden). The page says where it laid the stand-in (`heldPx`, `heldPy`): the two are set side
     by side at each of those ticks, the offset is said (0 wanted) and may not pass PLACE_PX. Every measure below
     is from THE PLACE READ ON THE PICTURE at the nearest such tick, carried to its own tick by the ground's fixed
     point in the window (the facts' second point of the knight's entry: the camera's ride), not by the page's
     words of its stand-in;
  4. BEFORE and AFTER DIFFER: at every tick of the keep that both hold, the two cuts are NOT equal pixel for pixel;
     on the tick the stones are let go (no stone is kept yet) they ARE equal; the same for the game's own end: not
     equal at every tick the scene lists the stone as kept, equal the tick before and the tick after; how many ticks
     the two stills are equal everywhere OUTSIDE the cut is said, not assumed;
  5. THE GRIT, measured on the stills: a pixel is LIT where a still is lighter than the still with the stones
     painted by nothing (LIT of 255 in a channel). THE CONTROL: at every kept tick the OLD painter lights NOT ONE
     pixel below the drawn stone's lower edge (its stone and its trace lie higher, its shadow only darkens), so
     what the cure lights there is grit alone. Said tick by tick: how many such pixels, their lowest row and their
     outermost columns against the place. HELD: at no tick does a lit pixel lie lower than the oval of what the
     stone could hit reaches below the place, nor farther aside than the hit radius (ROOM px for the smoothing); over
     the first half of the keep the lowest lit row comes down and does not go up again by more than a pixel; on the
     last kept tick fewer pixels are lit than at the most; the tick after the keep the cure's cut is equal to the cut
     with the stones painted by nothing (nothing is left);
  6. REDUCE MOTION: the cut with the bit differs from the cut without it at every tick before the grit lies and is
     equal to it pixel for pixel at every tick from then (nothing of it moves: it stands where it would lie).
The radius, the shadow's shares, the flight's height, the ticks a second and the cue's length are read by name from
src/data; the picks from the cure's own painter. None is typed here.
"""
import argparse
import copy
import hashlib
import io
import json
import math
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))   # the sheets' helpers (this folder holds a sheet.py of its own: fx-pyre's goes first)
import sheet as S  # noqa: E402
import stone_reads_sheet as R  # noqa: E402
import motion_strips as M  # noqa: E402

WORK = ROOT / 'out/work/grit'
PROOF = HERE / 'proof'
PAINTER = 'src/world/effects/stones.ts'
PAGE = ('src/world/effects/dev/dev.ts', 'src/world/effects/dev/still.mjs')
LOOK_NAME = 'rune_stones'
KNIGHT = 'the knight'
WINDOW = 'wide'
PLACE_PX = 3        # px the place read on the picture may lie from the place the page says (the picture is drawn smoothed, the shadow's edge is soft)
ROOM = 3            # px beyond a bound of the plan (the same smoothing)
LIT = 10            # of 255: a pixel is lit where a channel of the cure's still is this much lighter than the still with the stones painted by nothing
DARK = 4            # of 255: a pixel is of the shadow where every channel is this much darker
DARK_LEAST = 60     # darker pixels a shadow must show to be read at a tick
READ_WHILE = 2 / 3  # the place is read on the picture while the old painter's stone stands at this share of its strength or more
CELL = 96           # px of the window a cell shows, each way
TIMES = 3           # each pixel of a cell drawn this many times
PER_LINE = 10


def git(*a):
    r = subprocess.run(['git', '-C', str(ROOT), *a], capture_output=True, text=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1', TZ='America/Boise'))
    if r.returncode != 0:
        S.die(f'git {" ".join(a)}: {r.stderr.strip()[:200]}')
    return r.stdout.strip()


def picks(commit):
    text = git('show', f'{commit}:{PAINTER}')
    def block(name):
        m = re.search(r'export const ' + name + r' = \{(.*?)\n\} as const;', text, re.S)
        if not m:
            S.die(f'{commit[:8]}: no {name} in {PAINTER}')
        return m.group(1)
    def num(body, key):
        m = re.search(r'^\s*' + key + r': ([0-9.]+)(?: / ([0-9.]+))?,', body, re.M)
        if not m:
            S.die(f'{commit[:8]}: no {key}')
        return float(m.group(1)) / float(m.group(2) or 1)
    st, gr = block('STONES'), block('STONE_GRIT')
    return {'share': num(st, 'share'), 'low': num(st, 'low'), 'reach': num(gr, 'reach'), 'falls': num(gr, 'falls'), 'stoneGoes': num(gr, 'stoneGoes')}


class Lot:
    """One lot of cut stills: its facts, its blobs, its cuts, each proved to be the file its record names."""
    def __init__(self, name):
        self.name = name
        d = WORK / name
        facts = sorted(d.glob('FACTS-t*.json'))
        if len(facts) != 1:
            S.die(f'{name}: not one FACTS file')
        self.facts = {}
        for s in json.loads(facts[0].read_text())['stills']:
            if s['file'].endswith('-painted.png'):
                if s['window'] != WINDOW or s['mode'] != 'painted':
                    S.die(f'{name}: tick {s["tick"]} is not a painted still of the window {WINDOW}')
                self.facts[s['tick']] = s
        self.blobs = json.loads((d / 'BLOBS.json').read_text())
        cut = json.loads((d / 'cut/CUT.json').read_text())
        self.cut, self.rect, self.pic = {}, None, {}
        for c in cut['stills']:
            if not c['still'].endswith('-painted.png'):
                continue
            f = self.facts.get(c['tick'])
            if f is None or f['sha256'] != c['sha256']:
                S.die(f'{name}: tick {c["tick"]}: the still cut was not the file the facts name')
            raw = (d / 'cut' / c['still']).read_bytes()
            if hashlib.sha256(raw).hexdigest() != c['cutSha256']:
                S.die(f'{name}: tick {c["tick"]}: the cut is not the file its record names')
            rect = (c['x0'], c['y0'], c['w'], c['h'])
            if self.rect not in (None, rect):
                S.die(f'{name}: two rectangles in one lot')
            self.rect = rect
            self.cut[c['tick']] = c
            self.pic[c['tick']] = np.array(Image.open(io.BytesIO(raw)).convert('RGB')).astype(np.int16)
        if sorted(self.cut) != sorted(self.facts):
            S.die(f'{name}: the cuts are not the stills of the facts')
        self.ticks = sorted(self.cut)

    def knight(self, t):
        k = [s for s in self.facts[t]['shapes'] if s['look'] == KNIGHT]
        if len(k) != 1:
            S.die(f'{self.name}: tick {t}: no one entry "{KNIGHT}"')
        return (k[0]['px'], k[0]['py'], self.facts[t]['bodies'], self.facts[t]['pxPerL'], k[0]['p2x'], k[0]['p2y'])


def one_ride(lots):
    seen = {}
    for lot in lots:
        for t in lot.ticks:
            k = lot.knight(t)
            if t in seen and seen[t][0] != k:
                S.die(f'tick {t}: {lot.name} and {seen[t][1]} are not of one ride: {k} against {seen[t][0]}')
            seen.setdefault(t, (k, lot.name))
    return {t: v[0] for t, v in seen.items()}


def merged(lots):
    """Several lots of one painter and one rectangle as one: a tick held by two must be the same cut. The lots themselves are left as they were read (the record names each lot's own stills)."""
    out = copy.copy(lots[0])
    out.name = '+'.join(lot.name for lot in lots)
    out.pic, out.cut, out.facts = dict(lots[0].pic), dict(lots[0].cut), dict(lots[0].facts)
    for lot in lots[1:]:
        if lot.rect != out.rect:
            S.die(f'{lot.name}: another rectangle than {out.name}')
        for t in lot.ticks:
            if t in out.pic and not np.array_equal(out.pic[t], lot.pic[t]):
                S.die(f'tick {t}: {lot.name} and {out.name} are of one painter and are not equal')
            out.pic[t], out.cut[t], out.facts[t] = lot.pic[t], lot.cut[t], lot.facts[t]
    out.ticks = sorted(out.pic)
    return out


def held(lot, t):
    """Where the page says it laid its stand-in at that tick, in the window's px: the entries the rectangle holds."""
    x0, y0, w, h = lot.rect
    got = [(s['heldPx'], s['heldPy'], s['heldEndAt'], s['heldKeptUntil'], s['sizeL']) for s in lot.facts[t]['shapes']
           if s['look'] == LOOK_NAME and 'heldPx' in s and x0 <= s['heldPx'] < x0 + w and y0 <= s['heldPy'] < y0 + h]
    return got[0] if len(got) == 1 else None


def kept_in_game(lot, t):
    """The stone the SCENE lists as kept at that tick (its own short keep), in the window's px: the entries the rectangle holds."""
    x0, y0, w, h = lot.rect
    got = [(s['px'], s['py'], s['endAt'], s['keptUntil'], s['sizeL']) for s in lot.facts[t]['shapes']
           if s['look'] == LOOK_NAME and 'endAt' in s and x0 <= s['px'] < x0 + w and y0 <= s['py'] < y0 + h]
    return got[0] if len(got) == 1 else None


def cell(lot, t, px, py):
    """A cell: CELL px each way about the stone (its ground point a little under the middle), out of the lot's cut."""
    x0, y0, w, h = lot.rect
    cx, cy = int(round(px)) - x0, int(round(py)) - y0 - CELL // 8
    a, b = cx - CELL // 2, cy - CELL // 2
    if a < 0 or b < 0 or a + CELL > w or b + CELL > h:
        S.die(f'{lot.name}: tick {t}: the cell leaves the cut ({a}, {b})')
    return lot.pic[t][b:b + CELL, a:a + CELL]


def save(im, stem, look):
    if look:
        d = WORK / 'leaves'
        d.mkdir(parents=True, exist_ok=True)
        n = len(list(d.glob('look-*.png'))) + 1
        path = d / f'look-{n}.png'
        im.save(path, 'PNG')
        print(f'{path.relative_to(ROOT)}: {path.stat().st_size} B')
        return path.name, path.stat().st_size
    PROOF.mkdir(parents=True, exist_ok=True)
    for ext, kw in (('png', {'optimize': True}), ('jpg', {'quality': 92, 'subsampling': 0}), ('jpg', {'quality': 88, 'subsampling': 0})):
        b = io.BytesIO()
        im.save(b, 'PNG' if ext == 'png' else 'JPEG', **kw)
        if len(b.getvalue()) <= S.CAP_B:
            path = PROOF / f'{stem} - {im.width}x{im.height}.{ext}'
            if path.exists() and path.read_bytes() == b.getvalue():
                print(f'{path.name} stands, byte for byte the leaf made now: not written again')
                return path.name, len(b.getvalue())
            if path.exists():
                S.die(f'{path.name} stands already and is another: a sheet mailed is never written over; name the new one anew')
            path.write_bytes(b.getvalue())
            print(f'{path.name}: {len(b.getvalue())} B ({ext} {kw})')
            return path.name, len(b.getvalue())
    S.die(f'{stem}: over the cap of {S.CAP_B} B in every form tried')


def main():
    ap = argparse.ArgumentParser()
    for k in ('after', 'before', 'still', 'mute', 'after-end', 'before-end', 'cure', 'was', 'main'):
        ap.add_argument('--' + k, required=True)
    ap.add_argument('--faults', default='')
    ap.add_argument('--look', action='store_true')
    a = ap.parse_args()
    cure, was = git('rev-parse', a.cure), git('rev-parse', a.was)
    if len(a.main) != 40:
        S.die('--main: the full sha')

    after_lots = [Lot(n) for n in a.after.split(',')]
    before_lots, still_lots, mute_lots = ([Lot(n) for n in v.split(',')] for v in (a.before, a.still, a.mute))
    after_end, before_end = Lot(a.after_end), Lot(a.before_end)
    every = after_lots + before_lots + still_lots + mute_lots + [after_end, before_end]
    olds = before_lots + [before_end]
    ride = one_ride(every)                                                              # clause 1
    def per(t):
        return ride[t][3]
    def carried(q, n, t):
        """A place of the window at tick n, where the same place of the ground stands at tick t: by the ground's fixed point."""
        return (q[0] + ride[t][4] - ride[n][4], q[1] + ride[t][5] - ride[n][5])

    # clause 2: the painters and the page
    blob = {c: git('rev-parse', f'{c}:{PAINTER}') for c in (cure, was)}
    page = {p: git('rev-parse', f'{cure}:{p}') for p in PAGE}
    if blob[cure] == blob[was]:
        S.die('the two painters are one blob')
    for lot in every:
        want = blob[was] if any(lot is o for o in olds) else blob[cure]
        if lot.blobs[PAINTER] != want:
            S.die(f'{lot.name}: its painter {lot.blobs[PAINTER][:8]} is not the one of its commit {want[:8]}')
        for p in PAGE:
            if lot.blobs[p] != page[p]:
                S.die(f'{lot.name}: its {p} is not the one of {cure[:8]}')
    moved = [l.split('\t')[1] for l in git('diff', '--no-renames', '--name-status', was, cure, '--', 'src').splitlines()]
    if sorted(moved) != sorted([PAINTER, *PAGE]):
        S.die(f'between {was[:8]} and {cure[:8]} other files of src/ differ: {moved}')
    after, before, still, mute = merged(after_lots), merged(before_lots), merged(still_lots), merged(mute_lots)
    if not (after.rect == before.rect == still.rect == mute.rect) or after_end.rect != before_end.rect:
        S.die('the rectangles of the lots set side by side are not one')

    # the data, by name
    radius = S.setting('w_runestones_radius_L')
    sw, sh, feather = S.setting('shot_shadow_w_share'), S.setting('shot_shadow_h_share'), S.setting('shot_shadow_feather_L')
    high = S.setting('shot_flight_height_L')
    hz = S.setting('sim_step_hz')
    cue = json.loads((ROOT / 'src/data/sound.json').read_text())['cues']['W040']
    cue_ticks = round(cue['length_s'] * hz)
    p = picks(cure)

    # the keep of the stand-in, by the page's own words in the facts
    hs = {t: held(after, t) for t in after.ticks}
    said = [t for t in after.ticks if hs[t] and t <= hs[t][3]]      # the page says the place on the ticks after the keep too: nothing is painted there
    if not said:
        S.die('no stand-in in the cut of --after')
    end_at, kept_until = hs[said[0]][2], hs[said[0]][3]
    if kept_until - end_at != cue_ticks:
        S.die(f'the stand-in is kept {kept_until - end_at} ticks and the cue W040 is {cue_ticks}')
    kept = [t for t in after.ticks if end_at < t <= kept_until]
    if kept != list(range(end_at + 1, kept_until + 1)) or said != kept:
        S.die(f'--after does not hold every tick of the keep on end, each with the page\'s place: {kept}')
    if end_at not in after.ticks or kept_until + 1 not in after.ticks:
        S.die('--after holds no tick before the keep or none after it')
    x0, y0, w, h = after.rect

    # clause 3: the place read on the picture, against the place the page says
    def shadow_place(t):
        d = before.pic[t] - mute.pic[t]
        dark = (d <= -DARK).all(axis=2)
        if dark.sum() < DARK_LEAST:
            return None
        ys, xs = np.nonzero(dark)
        return (x0 + (xs.min() + xs.max() + 1) / 2, y0 + ys.max() + 1 - (radius * sh + feather / 2) * per(t), int(dark.sum()))
    places, offsets = {}, []
    for t in kept:
        if t in before.pic and t in mute.pic and 1 - (t - end_at) / (cue_ticks + 1) >= READ_WHILE:
            got = shadow_place(t)
            hb = held(before, t)
            if not got or not hb:
                S.die(f'tick {t}: the old painter\'s shadow is not read on the picture, or the page says no place')
            if True:
                off = (got[0] - hb[0], got[1] - hb[1])
                if abs(off[0]) > PLACE_PX or abs(off[1]) > PLACE_PX:
                    S.die(f'tick {t}: the place read on the picture lies ({off[0]:.2f}, {off[1]:.2f}) px from the place the page says: over {PLACE_PX}')
                places[t] = got
                offsets.append({'tick': t, 'dxPx': round(off[0], 2), 'dyPx': round(off[1], 2), 'darkerPixels': got[2]})
    if not places:
        S.die('at no tick of the keep is the old painter\'s shadow strong enough to read the place on the picture')
    def place(t):
        """The place read on the picture at the nearest tick it was read at, carried to this tick by the ground's fixed point."""
        n = min(places, key=lambda u: abs(u - t))
        return carried(places[n], n, t)

    # clause 4: before and after differ
    both = [t for t in kept if t in before.pic]
    for t in both:
        if np.array_equal(after.pic[t], before.pic[t]):
            S.die(f'tick {t}: BEFORE and AFTER are equal pixel for pixel')
    if end_at not in before.pic or not np.array_equal(after.pic[end_at], before.pic[end_at]):
        S.die(f'tick {end_at} (no stone kept yet): BEFORE and AFTER are not equal')
    outside_cue = sum(1 for t in both if after.cut[t]['outsideSha256'] == before.cut[t]['outsideSha256'])
    ge = {t: kept_in_game(after_end, t) for t in after_end.ticks}
    game_kept = [t for t in after_end.ticks if ge[t]]
    if not game_kept or after_end.ticks != before_end.ticks:
        S.die('the game\'s own end: no kept stone in the cut, or the two lots are not of the same ticks')
    if game_kept != list(range(game_kept[0], game_kept[-1] + 1)) or game_kept[0] - 1 not in after_end.ticks or game_kept[-1] + 1 not in after_end.ticks:
        S.die(f'the game\'s own end: the kept ticks are not on end with a tick before and after: {game_kept}')
    game_keep = ge[game_kept[0]][3] - ge[game_kept[0]][2]
    for t in after_end.ticks:
        same = np.array_equal(after_end.pic[t], before_end.pic[t])
        if (t in game_kept) == same:
            S.die(f'the game\'s own end, tick {t}: BEFORE and AFTER are {"equal" if same else "not equal"} where the stone is {"kept" if t in game_kept else "not kept"}')
    outside_end = sum(1 for t in after_end.ticks if after_end.cut[t]['outsideSha256'] == before_end.cut[t]['outsideSha256'])

    # clause 5: the grit, on the stills
    r_px = radius * per(kept[0])
    under = (high * p['low'] - radius * p['share']) * per(kept[0])      # the drawn stone's lower edge over the place, px
    low_bound = radius * sh * per(kept[0]) + ROOM
    side_bound = r_px + ROOM
    def lit_below(lot, t):
        px, py = place(t)
        lit = ((lot.pic[t] - mute.pic[t]) >= LIT).any(axis=2)
        ys, xs = np.nonzero(lit)
        below = (y0 + ys + 0.5) > (py - under + ROOM)
        return px, py, ys[below], xs[below]
    rows, lowest, old_read = [], {}, 0
    for t in kept:
        if t not in mute.pic:
            continue
        if t in before.pic:
            _, _, oy, _ = lit_below(before, t)
            if len(oy):
                S.die(f'tick {t}: the OLD painter lights {len(oy)} pixels below its stone: what is lit there is not grit alone')
            old_read += 1
        px, py, ys, xs = lit_below(after, t)
        n = int(len(ys))
        row = {'tick': t, 'keptTick': t - end_at, 'litBelowTheStone': n}
        if n:
            lo = y0 + ys.max() + 1 - py
            left, right = px - (x0 + xs.min()), x0 + xs.max() + 1 - px
            row.update({'lowestUnderPlacePx': round(lo, 2), 'leftOfPlacePx': round(left, 2), 'rightOfPlacePx': round(right, 2),
                        'middleOffPlacePx': round((right - left) / 2, 2)})
            if lo > low_bound or left > side_bound or right > side_bound:
                S.die(f'tick {t}: grit outside what the stone could hit: {row} against {low_bound:.2f} below and {side_bound:.2f} aside')
            lowest[t] = lo
        rows.append(row)
    if len(rows) < 4 or not any(r['litBelowTheStone'] for r in rows) or not old_read:
        S.die('the grit is read at fewer than four ticks, or nothing is lit below the stone, or the control was read at no tick')
    lies = end_at + math.ceil(p['falls'] * (cue_ticks + 1))
    first_half = [lowest[t] for t in sorted(lowest) if t <= lies]
    for u, v in zip(first_half, first_half[1:]):
        if v < u - 1:
            S.die(f'the lowest lit row goes up again while the grit falls: {first_half}')
    most = max(r['litBelowTheStone'] for r in rows)
    if rows[-1]['litBelowTheStone'] >= most:
        S.die('on the last tick read as many pixels are lit as at the most: the grit does not thin')
    gone = kept_until + 1
    if gone not in mute.pic or not np.array_equal(after.pic[gone], mute.pic[gone]):
        S.die(f'tick {gone}, after the keep: the cure\'s cut is not equal to the cut with the stones painted by nothing')

    # clause 6: Reduce motion
    still_rows = []
    for t in still.ticks:
        if t <= end_at or t > kept_until:
            continue
        same = np.array_equal(still.pic[t], after.pic[t])
        if (t >= lies) != same:
            S.die(f'Reduce motion, tick {t}: the cut with the bit is {"equal to" if same else "not equal to"} the cut without it, and the grit {"lies" if t >= lies else "falls"}')
        still_rows.append({'tick': t, 'keptTick': t - end_at, 'equalToMoving': bool(same)})
    if not any(r['equalToMoving'] for r in still_rows) or all(r['equalToMoving'] for r in still_rows):
        S.die('Reduce motion: the lot holds no tick before the grit lies, or none after')

    # the leaf
    def caps_cue(t, extra=''):
        j = t - end_at
        return [f'tick {t}', 'not let go yet' if j <= 0 else ('after the keep' if j > cue_ticks else f'kept tick {j} of {cue_ticks}'), extra]
    def place_any(t):
        if t in kept:
            return place(t)
        n = kept[0] if t <= end_at else kept[-1]
        return carried(place(n), n, t)      # outside the keep the cell stays on the same place of the ground: a frame for the eye, nothing is measured there
    by_tick = {r['tick']: r for r in rows}
    def grit_cap(t):
        r = by_tick.get(t)
        return '' if not r else (f'grit: {r["litBelowTheStone"]} px lit' + (f', lowest {r["lowestUnderPlacePx"]:.1f} px' if r['litBelowTheStone'] else ''))
    sheet_rows = [
        (f'AFTER, the painter of {cure[:8]}: every tick of a keep of {cue_ticks} ticks, the length of the plan\'s cue W040 ({cue["length_s"]} s). The keep is THE DEV PAGE\'S STAND-IN for the scene\'s (the scene on this main keeps a let-go stone {game_keep} ticks). Under each: the pixels the cure lit below the drawn stone, and how far the lowest lies under the stone\'s place.',
         [(cell(after, t, *place_any(t)), caps_cue(t, grit_cap(t))) for t in after.ticks]),
        (f'BEFORE, the painter of {was[:8]}, the same stand-in, the same ticks: the stone goes out evenly where it stood.',
         [(cell(before, t, *place_any(t)), caps_cue(t)) for t in before.ticks]),
        ('AFTER with the bit of Reduce motion on the stand-in (the scene of this main lays no such bit on a weapon\'s shape): nothing of the grit moves.',
         [(cell(still, t, *place_any(t)), caps_cue(t, next((('equal to the moving one' if r['equalToMoving'] else 'differs from the moving one') for r in still_rows if r['tick'] == t), ''))) for t in still.ticks]),
        ('THE CONTROL: the stones painted by nothing, every third tick (what the measures are read against, at every tick).',
         [(cell(mute, t, *place_any(t)), [f'tick {t}', '', '']) for t in mute.ticks if t in after.pic and (t - end_at) % 3 == 2]),
    ]
    def end_place(t):
        if ge[t]:
            return ge[t][0], ge[t][1]
        n = game_kept[0] if t < game_kept[0] else game_kept[-1]
        return carried((ge[n][0], ge[n][1]), n, t)
    def caps_end(t):
        return [f'tick {t}', f'kept tick {t - ge[t][2]} of {game_keep}' if ge[t] else ('still listed by the rules' if t < game_kept[0] else 'after the keep'), '']
    sheet_rows += [
        (f'THE GAME AS IT IS ON THIS MAIN, BEFORE ({was[:8]}): a stone the rules let go, the scene\'s own keep of {game_keep} ticks, no stand-in. (The cell rides with the place the scene lists.)',
         [(cell(before_end, t, *end_place(t)), caps_end(t)) for t in before_end.ticks]),
        (f'THE GAME AS IT IS ON THIS MAIN, AFTER ({cure[:8]}): the same ticks.',
         [(cell(after_end, t, *end_place(t)), caps_end(t)) for t in after_end.ticks]),
    ]
    off_x = max(abs(o['dxPx']) for o in offsets)
    off_y = max(abs(o['dyPx']) for o in offsets)
    grit_rows = [r for r in rows if r['litBelowTheStone']]
    low_most = max(r['lowestUnderPlacePx'] for r in grit_rows)
    side_most = max(max(r['leftOfPlacePx'], r['rightOfPlacePx']) for r in grit_rows)
    mid_most = max(abs(r['middleOffPlacePx']) for r in grit_rows)
    faults = Path(a.faults).read_text().strip() if a.faults else 'NOT YET LOOKED AT: a first leaf into scratch.'
    texts = [
        (S.INK, S.LINE),
        (S.INK, R.GUARD),
        (S.DIM_INK, f'The dev page\'s own first ride of Borderland Keep level 1 with the Rune Stones as the starter, seed {after.facts[kept[0]]["seed"]}, the computer\'s window (1920x1080), '
                    f'the pack as it stands on main {a.main[:8]}; cells of {CELL} px each way, each pixel drawn {TIMES} times; {per(kept[0]):.2f} px a L. Made by assets-src/fx-stone/grit_sheet.py from '
                    f'stills of src/world/effects/dev/still.mjs. No take; no new frame (the grit is the steel part\'s kept shards and dusts).'),
        (S.INK, f'PROVED by the script before this leaf was written: the two painters are two blobs, each the one of its commit ({was[:8]}, {cure[:8]}), and between the two commits nothing else of src/ differs but the dev page\'s two files; '
                f'every lot is of one ride. BEFORE and AFTER are NOT equal pixel for pixel at every tick of the keep both hold ({len(both)} ticks) and ARE equal on tick {end_at}, before a stone is kept; '
                f'in the game as it is, NOT equal at every kept tick ({len(game_kept)}) and equal the tick before and the tick after. Outside the cut the two stills are equal at {outside_end} of {len(after_end.ticks)} ticks of the game\'s own end '
                f'and at {outside_cue} of {len(both)} of the stand-in\'s (a second stone is let go by the stand-in outside the cut).'),
        (S.INK, f'MEASURED ON THE STILLS THEMSELVES. THE STAND-IN\'S PLACE is read back from the drawn picture (the old painter\'s shadow against the stones painted by nothing) at {len(offsets)} ticks, while the old painter\'s stone stands at two thirds of its strength or more: '
                f'it lies at most {off_x:.2f} px across and {off_y:.2f} px down from where the page says it laid it (0 wanted; {PLACE_PX} allowed). THE GRIT (pixels the cure lit below the drawn stone, against the stones painted by nothing, at {len(rows)} ticks; the old painter lights none there at any of {old_read} ticks read): '
                f'at the lowest {low_most:.1f} px under the place (what the stone could hit reaches {radius * sh * per(kept[0]):.1f} px under it), at the farthest {side_most:.1f} px aside (the hit radius is {r_px:.1f} px), '
                f'its middle at most {mid_most:.1f} px off the place across (0 wanted); the lowest lit row comes down over the first half of the keep and does not rise again; '
                f'{most} px lit at the most, {rows[-1]["litBelowTheStone"]} on the last tick read; on tick {gone}, after the keep, the cut is equal pixel for pixel to the one with the stones painted by nothing. '
                f'REDUCE MOTION: the cut with the bit differs from the moving one at the ticks before the grit lies and is equal to it pixel for pixel at every tick from kept tick {lies - end_at} on.'),
        (S.INK, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + faults),
    ]
    M.TIMES = TIMES
    title = f'A Rune Stone the rules have let go crumbles to grit, tick by tick: BEFORE ({was[:8]}) and AFTER ({cure[:8]}) (the keeper\'s row O2866)'
    leaf = M.lay_rows(title, texts, sheet_rows, CELL, CELL, PER_LINE)
    stem = (f'Dusk Knight - A Rune Stone let go crumbles to grit, every tick, BEFORE and AFTER, a keep of {cue_ticks} ticks as the dev pages stand-in '
            f'and the games own of {game_keep}, Borderland Keep level 1, the computer - main {a.main[:8]}')
    if len(stem) + len(' - 00000x00000.png') > 240:
        S.die(f'the leaf\'s name is {len(stem)} letters before its size: too long for a file name')
    name, size = save(leaf, stem, a.look)
    if a.look:
        print(json.dumps({'offsets': offsets, 'grit': rows, 'reduceMotion': still_rows}, indent=1)[:6000])
        return
    record = {
        'row': 'O2866', 'leaf': name, 'leafBytes': size, 'main': a.main, 'was': was, 'cure': cure, 'painters': blob, 'page': page, 'window': WINDOW, 'pxPerL': per(kept[0]),
        'lots': {lot.name: {'blobs': lot.blobs, 'rect': lot.rect, 'stills': [{k: lot.cut[t][k] for k in ('still', 'tick', 'sha256', 'cutSha256', 'outsideSha256', 'wholeStays')} for t in lot.ticks]} for lot in every},
        'data': {'w_runestones_radius_L': radius, 'shot_shadow_w_share': sw, 'shot_shadow_h_share': sh, 'shot_shadow_feather_L': feather, 'shot_flight_height_L': high, 'sim_step_hz': hz, 'W040.length_s': cue['length_s']},
        'picks': p, 'bounds': {'PLACE_PX': PLACE_PX, 'ROOM': ROOM, 'LIT': LIT, 'DARK': DARK, 'DARK_LEAST': DARK_LEAST, 'READ_WHILE': READ_WHILE}, 'oldPainterLitBelowTheStone': {'ticksRead': old_read, 'pixels': 0},
        'standIn': {'endAt': end_at, 'keptUntil': kept_until, 'cueTicks': cue_ticks}, 'placeReadOnThePictureAgainstThePage': offsets,
        'beforeAndAfter': {'notEqualTicks': both, 'equalTick': end_at, 'equalOutsideTheCut': outside_cue},
        'theGameOwnEnd': {'keptTicks': game_kept, 'keep': game_keep, 'ticks': after_end.ticks, 'equalOutsideTheCut': outside_end},
        'grit': rows, 'liesFromTick': lies, 'goneTick': gone, 'reduceMotion': still_rows, 'faults': faults,
    }
    (PROOF / 'stone-grit-wide.measures.json').write_text(json.dumps(record, indent=1) + '\n')
    print('stone-grit-wide.measures.json written')


if __name__ == '__main__':
    main()
