#!/usr/bin/env python3
"""
THE RALLY PENNANT AS THE GAME DRAWS IT (the mapper's row O1683: "The Rally pennant's cloth reads a blank pale
bone where the plan says bone-gold: a row of look"; the lead's word of Dec 8, 2026, 1:46 AM MT: "O1683 stays a
look row under me until a still of the pennant on main is looked at"; mine by RULE 24 since Dec 9, 1:51 PM MT).
The stills are the GAME's own built page (assets-src/fx-pyre/pyre_views.mjs: the built site as `npm run view`
opens it), of the judged rides of the tree (judged/, seed 20261202): no dev page, no stand-in, nothing laid.

  node assets-src/fx-banner/pennant_scan.mjs --replay judged/<ride>.json --out out/work/pennant/scan     (a ride each)
  python3 assets-src/fx-banner/pennant_game_sheet.py --scan out/work/pennant/scan --stills out/work/pennant/stills \
      --main 988badfc --head <sha> --out assets-src/fx-banner/proof

THE MOMENTS, picked by this script from the scans (a floor and a window a leaf, five cells a leaf):
  first   the first rally of the ride that a twin can follow, at the middle step of its time;
  after   THE TWIN: the step after that rally ends, the same bodies, no rally standing on any body in the view;
  crowd   the step with the most rallied bodies in the view at once (then the most bodies in the view);
  mark    the step with the most rallied bodies standing inside a foe's danger mark;
  floor   of the middle steps of up to FLOOR_TRIED other rallies, the one whose cell is darkest (LA1.1) or
          palest (LA1.5) by the median light of the cell on the STILL, among those whose picture is not covered
          (proof 3); the covered ones are counted on the cell's strip and named in the measures file.
A step under a hand or a chest (the rules' overlay) is never picked, nor one where a body of the rally stands
in the window's upper part (CLEAR_OF_TOP), where the interface lies over the field: a pack under the interface
shows nothing of its pennants, and that is the interface's, not the pennant's; nor one where a body of the
rally stands at the window's side or foot (CLEAR_OF_SIDE), where the picture's edge cuts its pennant.

PROVES before a leaf is written, and breaks if a proof fails:
  1. no two cells shown are equal pixel for pixel;
  2. THE CLOTH'S COLOUR IS MEASURED ON THE STILL: the pixels that are, to TOL of 255 a channel, the colour the
     painter mixes by name (src/world/effects/status.ts, PENNANT.clothGold of the way from the data's
     veteran_ring_light_rgb to its elite_rim_gold_rgb); and the staff's the data's neutral_cue_outer_rgb;
  3. THE PLACE IS MEASURED ON THE STILL, never read from the state the pennant was laid from: for each rallied
     body the staff (a run of the staff's colour, upright, MIN_STAFF rows or more) is sought within SEEK body
     radii of where the painter stands it by its own picks read by name (PENNANT.behind, PENNANT.above; the
     side by the side the cloth is found on); its middle and its foot against that place are the offset (0
     wanted). A body whose pennant would stand outside the cell is counted apart. A pennant with no such staff or fewer than MIN_CLOTH pixels of cloth beside it is UNREAD (covered
     by a body in front or another pennant, or its staff shown only in part: fewer rows than WHOLE of the cell's
     longest staff): it is not read for the place and is counted, a part-covered one with its raw offset in the
     measures file. A PICTURE is covered when fewer than half its pennants are read; the script breaks when more
     than a tenth of a window's pictures are, but for --allow-unread. Each read staff is said a second time
     against the move all the read pennants of its picture share (the drawing moves the whole picture when it
     shakes); a picture moved as a whole by over MOVED pixels is named;
  4. THE TWIN: in `after`, about every body the rally stood on a step before, no staff is found and no pixel
     of the cloth's colour lies where a cloth would.
The whole stills stay under --stills (a folder git ignores) and are read again by a second run; remove them
by hand. Every cell is the window's own pixels, at no other scale. A leaf is a JPG at the highest quality that stays
under 3,000,000 B; the cells' own pixels are held by sha256 in the measures file.
"""
import argparse
import glob
import hashlib
import json
import os
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-pyre'))
from pyre_sheet import BOLD, DIM, FLOOR_NAME, FLOOR_WORDS, FONT, GROUND, INK, PARTNER, WARN, WINDOW_WORDS, fit_text, save_under  # noqa: E402

GUARD_LINE = 'A WORKING LOOK: no painted look is called finished before Brandon has approved the look sample (Borderland Keep level 1).'
WINDOW_OF = {'wide': 'wide', 'phone-upright': 'phoneUpright'}
CELL = {'wide': (960, 600), 'phoneUpright': (1179, 720)}   # PICK: the cell cut about the rallied bodies, window pixels
CASES = ['first', 'after', 'crowd', 'mark', 'floor']
CASE_WORDS = {
    'first': 'THE FIRST RALLY OF THE RIDE, at the middle of its time',
    'after': 'THE TWIN: THE STEP AFTER THAT RALLY ENDS, the same bodies',
    'crowd': 'THE MOST PENNANTS AT ONCE',
    'mark': "INSIDE A FOE'S DANGER MARK",
    'floor': {'LA1.1': 'THE DARKEST GROUND UNDER A RALLY, of those tried', 'LA1.5': 'THE PALEST GROUND UNDER A RALLY, of those tried'},
}
CLEAR_OF_TOP = 0.4  # PICK: a moment is picked only where every body of the rally stands below this share of the window's height (the interface lies over the field's top rows)
CLEAR_OF_SIDE = 0.08  # PICK: nor where one stands nearer a side or the foot of the window than this share of it (a pennant cut by the picture's edge)
FLOOR_TRIED = 10   # PICK: so many other rallies are drawn for the case `floor`
TOL = 2            # PICK of the reading: a pixel is of a colour where no channel is further from it than this of 255
SEEK = 0.6         # PICK of the reading: the staff is sought this many body radii about its place, both ways
TALL = 4.0         # PICK of the reading: and this many body radii upward
REACH = 3.0        # PICK of the reading: the cloth is counted this many body radii from the staff, on its side
MIN_STAFF = 4      # PICK of the reading: rows of the staff's colour, one over the other, that make a staff
MOVED = 1.0        # PICK of the reading: a picture whose read pennants share a move over so many pixels is named as moved as a whole
WHOLE = 0.85       # PICK of the reading: a staff that shows fewer rows than this share of the cell's longest staff is covered in part
MIN_CLOTH = 6      # PICK of the reading: pixels of the cloth's colour that make a cloth


def rgb_of(word):
    word = word.replace('#', '')
    return np.array([int(word[i:i + 2], 16) for i in (0, 2, 4)])


def picks():
    """The painter's own picks and the data's colours, read by name: nothing of the game is typed here."""
    src = open(os.path.join(ROOT, 'src/world/effects/status.ts')).read()
    body = src[src.index('export const PENNANT = {'):]
    body = body[:body.index('} as const;')]

    def pick(name):
        m = re.search(r'\b' + name + r':\s*([0-9.]+)(?:\s*/\s*([0-9.]+))?', body)
        if not m:
            raise SystemExit(f'pennant sheet: status.ts, PENNANT holds no `{name}`')
        return float(m.group(1)) / (float(m.group(2)) if m.group(2) else 1.0)
    data = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    bone, gold, graphite = (rgb_of(data[k]['value']) for k in ('veteran_ring_light_rgb', 'elite_rim_gold_rgb', 'neutral_cue_outer_rgb'))
    share = pick('clothGold')
    if pick('staffLight') != 0:
        raise SystemExit('pennant sheet: the staff is no longer the graphite itself (PENNANT.staffLight): the reading of the staff must be written anew')
    cloth = np.array([round(float(bone[i]) + (float(gold[i]) - float(bone[i])) * share) for i in range(3)])
    return {'above': pick('above'), 'behind': pick('behind'), 'clothGold': share, 'bone': bone, 'gold': gold, 'cloth': cloth, 'staff': graphite}


def of_colour(rgb, colour, tol=TOL):
    return np.abs(rgb.astype(int) - colour).max(axis=2) <= tol


def light(rgb):
    return float(np.median(rgb[..., 0] * 0.2126 + rgb[..., 1] * 0.7152 + rgb[..., 2] * 0.0722))


def spans_of(lines):
    spans = []
    for l in lines:
        if l.get('after'):
            continue
        if spans and l['step'] == spans[-1][-1]['step'] + 1:
            spans[-1].append(l)
        else:
            spans.append([l])
    return spans


def moments(scan, need_first=True):
    lines = scan['lines']
    by_step = {l['step']: l for l in lines}
    spans = [s for s in spans_of(lines)]
    def clear(l):
        # no hand, no chest; and every body of the rally in the window's lower part, clear of the interface's top rows
        who = l['rallied'] or l.get('was', [])
        v = l['view']
        return l['overlay'] is None and l['phase'] == 'live' and all(
            CLEAR_OF_TOP <= 0.5 + (b['y'] - v['y']) / v['h'] <= 1 - CLEAR_OF_SIDE and CLEAR_OF_SIDE <= 0.5 + (b['x'] - v['x']) / v['w'] <= 1 - CLEAR_OF_SIDE for b in who)
    got = {}
    used = set()
    for i, s in enumerate(spans):
        mid = s[len(s) // 2]
        after = by_step.get(s[-1]['step'] + 1)
        if clear(mid) and after is not None and after.get('after') and clear(after) and len(after['was']) == len(mid['rallied']) and all(l['overlay'] is None and l['phase'] == 'live' for l in s):
            got['first'], got['after'] = mid, after
            used.add(i)
            break
    if 'first' not in got and need_first:   # barb_game_sheet.py shows no twin `after` and goes on without it
        raise SystemExit('pennant sheet: no rally of the ride is followed by a clear step with all its bodies in the view')
    live = [l for l in lines if not l.get('after') and clear(l)]
    span_of = {l['step']: i for i, s in enumerate(spans) for l in s}
    got['crowd'] = max(live, key=lambda l: (len(l['rallied']), span_of[l['step']] not in used, l['inView'], -l['step']))
    used.add(span_of[got['crowd']['step']])
    marked = [l for l in live if any(r['inMark'] for r in l['rallied'])]
    if marked:
        free = [l for l in marked if span_of[l['step']] not in used] or marked
        got['mark'] = max(free, key=lambda l: (sum(1 for r in l['rallied'] if r['inMark']), len(l['rallied']), -l['step']))
        used.add(span_of[got['mark']['step']])
    rest = [s for i, s in enumerate(spans) if i not in used and clear(s[len(s) // 2])]
    most = max((len(s[len(s) // 2]['rallied']) for s in rest), default=0)
    rest = [s for s in rest if len(s[len(s) // 2]['rallied']) >= min(3, most)]
    n = min(FLOOR_TRIED, len(rest))
    idx = sorted({round(k * (len(rest) - 1) / max(n - 1, 1)) for k in range(n)})
    tried = [rest[i][len(rest[i]) // 2] for i in idx]
    return got, tried


def views(replay, window, steps, out):
    cmd = ['node', 'assets-src/fx-pyre/pyre_views.mjs', '--replay', replay, '--window', window, '--steps', ','.join(map(str, steps)), '--out', out]
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(f'pennant sheet: the views of {replay} failed:\n{r.stdout[-2000:]}\n{r.stderr[-2000:]}')
    return json.load(open(os.path.join(ROOT, out, 'views.json')))


def cut_of(line, size, cell):
    W, H = size
    cw, ch = cell
    cam = line['view']
    who = line['rallied'] or line['was']
    px = [(W / 2 + (b['x'] - cam['x']) * W / cam['w'], H / 2 + (b['y'] - cam['y']) * H / cam['h'], b['r'] * W / cam['w'], b) for b in who]
    cx, cy = sum(p[0] for p in px) / len(px), sum(p[1] for p in px) / len(px)
    x0 = min(max(int(round(cx - cw / 2)), 0), W - cw)
    y0 = min(max(int(round(cy - ch / 2)), 0), H - ch)
    return x0, y0, [(p[0] - x0, p[1] - y0, p[2], p[3]) for p in px]


def staff_at(G, fx, fy, r):
    """The staff nearest (fx, fy): columns of the staff's colour that run upright MIN_STAFF rows or more and end near the foot."""
    h, w = G.shape
    seek = SEEK * r
    xa, xb = max(int(np.floor(fx - seek)), 0), min(int(np.ceil(fx + seek)), w - 1)
    ya, yb = max(int(np.floor(fy - TALL * r)), 0), min(int(np.ceil(fy + seek)), h - 1)
    if xa > xb or ya > yb:
        return None
    cols = []
    for x in range(xa, xb + 1):
        col = G[ya:yb + 1, x]
        best = None
        y = len(col) - 1
        while y >= 0:
            if col[y]:
                e = y
                while y >= 0 and col[y]:
                    y -= 1
                if e - y >= MIN_STAFF and abs((ya + e + 1) - fy) <= seek and (best is None or e - y > best[1] - best[0] + 1):
                    best = (y + 1 + ya, e + ya)
            else:
                y -= 1
        cols.append(best)
    groups = []
    for i, c in enumerate(cols):
        if c is None:
            continue
        if groups and groups[-1][-1][0] == xa + i - 1:
            groups[-1].append((xa + i, c))
        else:
            groups.append([(xa + i, c)])
    found = []
    for g in groups:
        foot = max(c[1] for _, c in g)
        own = [(x, c) for x, c in g if c[1] >= foot - 1]
        x_mid = sum(x for x, _ in own) / len(own) + 0.5
        found.append({'x': x_mid, 'foot': foot + 1.0, 'top': min(c[0] for _, c in own), 'wide': len(own)})
    if not found:
        return None
    return min(found, key=lambda f: (f['x'] - fx) ** 2 + (f['foot'] - fy) ** 2)


def read_pennant(C, G, bx, by, r, p):
    """One body's pennant on the still: the staff, the side the cloth flies to, the cloth's pixels, the offset from the painter's place."""
    fy = by - r * p['above']
    h, w = C.shape
    sides = []
    for back in (1, -1):
        fx = bx + back * r * p['behind']
        st = staff_at(G, fx, fy, r)
        top = st['top'] if st else fy - TALL * r
        foot = st['foot'] if st else fy
        at = st['x'] if st else fx
        ya, yb = max(int(np.floor(top - 2)), 0), min(int(np.ceil(foot)), h)
        if back > 0:
            xa, xb = max(int(np.floor(at)), 0), min(int(np.ceil(at + REACH * r)), w)
        else:
            xa, xb = max(int(np.floor(at - REACH * r)), 0), min(int(np.ceil(at)), w)
        n = int(C[ya:yb, xa:xb].sum()) if ya < yb and xa < xb else 0
        sides.append({'back': back, 'fx': fx, 'fy': fy, 'staff': st, 'cloth': n})
    # the side: of the two places the painter may stand the staff (behind the head, the way the body looks), the one a
    # staff with its cloth on that side stands nearest
    read = [s for s in sides if s['staff'] is not None and s['cloth'] >= MIN_CLOTH]
    if read:
        s = min(read, key=lambda s: np.hypot(s['staff']['x'] - s['fx'], s['staff']['foot'] - s['fy']))
        dx, dy = s['staff']['x'] - s['fx'], s['staff']['foot'] - s['fy']
        return {'read': True, 'side': 'right' if s['back'] > 0 else 'left', 'offset': [dx, dy], 'offsetPx': float(np.hypot(dx, dy)), 'cloth': s['cloth'],
                'staffRows': int(s['staff']['foot'] - s['staff']['top']), 'staffWide': s['staff']['wide']}
    return {'read': False, 'cloth': max(s['cloth'] for s in sides), 'staff': any(s['staff'] is not None for s in sides)}


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def wrap(draw, text, font, width):
    """The text in lines no wider than the width, broken at spaces: no line is shrunk to be fitted."""
    lines, line = [], ''
    for word in text.split(' '):
        tried = word if not line else line + ' ' + word
        if line and draw.textlength(tried, font=font) > width:
            lines.append(line)
            line = word
        else:
            line = tried
    return lines + [line]


def read_cell(c, p):
    C, G = of_colour(c['_rgb'], p['cloth']), of_colour(c['_rgb'], p['staff'])
    c['clothPx'] = int(C.sum())
    c['clothPxExact'] = int(of_colour(c['_rgb'], p['cloth'], 0).sum())
    c['pennants'] = []
    ch_, cw_ = C.shape
    c['outside'] = 0
    for bx, by, r, b in c['_bodies']:
        # a body whose pennant would stand outside the cell (the cell is cut about the middle of the rallied bodies) is counted apart, not read
        if not (r * p['behind'] <= bx < cw_ - r * p['behind'] and 0 <= by - r * p['above'] < ch_):
            c['outside'] += 1
            continue
        m = read_pennant(C, G, bx, by, r, p)
        m['id'] = b['id']
        m['inMark'] = bool(b.get('inMark'))
        c['pennants'].append(m)
    # A STAFF PART COVERED: the whole staff is the longest one of the cell (measured on the still); a staff that shows fewer
    # than WHOLE of its rows is covered in part (a body in front, another pennant): it is not read for the place and is
    # named with its raw offset.
    longest = max((m['staffRows'] for m in c['pennants'] if m['read']), default=0)
    c['staffRows'] = longest
    for m in c['pennants']:
        if m['read'] and m['staffRows'] < WHOLE * longest:
            m['read'], m['partCovered'], m['rawOffset'], m['rawOffsetPx'] = False, True, m.pop('offset'), m.pop('offsetPx')
    # THE PICTURE'S OWN MOVE: what all the read pennants of a cell share (the drawing moves the whole picture by its
    # shake, src/scenes/level/model.ts, the build team's); each pennant is also said against that shared move.
    reads = [m for m in c['pennants'] if m['read']]
    c['shift'] = [float(np.mean([m['offset'][0] for m in reads])), float(np.mean([m['offset'][1] for m in reads]))] if reads else None
    for m in reads:
        m['aboutPx'] = float(np.hypot(m['offset'][0] - c['shift'][0], m['offset'][1] - c['shift'][1]))
    c['covered'] = bool(c['case'] != 'after' and c['pennants'] and 2 * len(reads) < len(c['pennants']))
    return c


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--scan', required=True)
    ap.add_argument('--stills', required=True)
    ap.add_argument('--main', required=True)
    ap.add_argument('--head', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--allow-unread', action='store_true')
    ap.add_argument('--jobs', type=int, default=2)   # page jobs at once: 1 where the seat's line is one job at a time
    ap.add_argument('--stem', default='pennant-in-game')   # the measures file's name: a second making on a later main takes a name of its own
    a = ap.parse_args()
    p = picks()
    out = os.path.join(ROOT, a.out) if not os.path.isabs(a.out) else a.out
    os.makedirs(out, exist_ok=True)
    stem = a.stem
    if os.path.exists(os.path.join(out, f'{stem}.measures.json')):
        raise SystemExit(f'pennant sheet: {stem}.measures.json stands in {a.out}: a proof that stands is never written over (--stem <another name>)')
    records, pages = [], {}
    jobs = []
    for f in sorted(glob.glob(os.path.join(ROOT, a.scan, '*.rallies.json'))):
        scan = json.load(open(f))
        m = re.match(r'la1-(\d+)-none-seed-(\d+)-(.+)\.rallies\.json', os.path.basename(f))
        level, window = f'LA1.{m.group(1)}', WINDOW_OF[m.group(3)]
        got, tried = moments(scan)
        steps = sorted({l['step'] for l in got.values()} | {l['step'] for l in tried})
        tag = f"{level.lower().replace('.', '-')}-{window}"
        jobs.append({'scan': scan, 'level': level, 'window': window, 'got': got, 'tried': tried, 'steps': steps, 'tag': tag, 'folder': os.path.join(a.stills, tag)})

    def drawn(job):
        vj = os.path.join(ROOT, job['folder'], 'views.json')
        if os.path.exists(vj) and sorted(s['step'] for s in json.load(open(vj))['stills']) == job['steps']:
            return json.load(open(vj))
        return views(job['scan']['replay'], job['window'], job['steps'], job['folder'])
    # two page jobs at a time at most (the lead's line on still jobs)
    with ThreadPoolExecutor(max_workers=max(1, min(2, a.jobs))) as pool:
        all_views = list(pool.map(drawn, jobs))
    for job, v in zip(jobs, all_views):
        scan, level, window, got, tried, steps, tag = (job[k] for k in ('scan', 'level', 'window', 'got', 'tried', 'steps', 'tag'))
        hz = scan['stepHz']
        pages[tag] = {k: v.get(k) for k in ('commit', 'dirty', 'made', 'browser', 'drawing')}
        if v.get('dirty') or not str(v.get('commit', '')).startswith(a.head):
            raise SystemExit(f"pennant sheet: {tag}: the page was built of {v.get('commit')} dirty {v.get('dirty')}, not of the clean head {a.head}")
        by_step = {s['step']: s for s in v['stills']}

        def cell(line, case, extra=None):
            still = by_step[line['step']]
            if still['run']['tick'] != line['tick'] or still['run']['step'] != line['step']:
                raise SystemExit(f"pennant sheet: {tag} step {line['step']}: the page stands at step {still['run']['step']}, tick {still['run']['tick']}; the scan says tick {line['tick']}")
            im = Image.open(os.path.join(ROOT, still['file'])).convert('RGB')
            x0, y0, bodies = cut_of(line, im.size, CELL[window])
            cw, ch = CELL[window]
            rgb = np.asarray(im.crop((x0, y0, x0 + cw, y0 + ch)))
            return read_cell({'level': level, 'window': window, 'case': case, 'step': line['step'], 'tick': line['tick'], 'second': line['step'] / hz, 'replay': scan['replay'],
                    'replaySha256': still['replaySha256'], 'stillSha256': still['sha256'], 'stillSize': list(im.size), 'stateEqual': still.get('stateEqual'),
                    'cut': [x0, y0, cw, ch], 'pxPerL': im.size[0] / line['view']['w'], 'inView': line['inView'], 'rallied': len(line['rallied']),
                    'inMark': sum(1 for r in line['rallied'] if r['inMark']), 'marks': sorted({k['attack'] for r in line['rallied'] for k in r['inMark']}),
                    'forms': sorted({b[3]['form'] for b in bodies}), 'floorLight': light(rgb), '_rgb': rgb, '_bodies': bodies, **(extra or {})}, p)
        for case in CASES:
            if case == 'floor':
                if not tried:
                    continue
                cands = [cell(l, 'floor') for l in tried]
                # PICK: the floor's cell is the darkest (LA1.1) or the palest (LA1.5) of the tried rallies whose picture is
                # NOT covered; the covered ones are counted on the cell's strip and named in the measures file.
                clear_ones = [c for c in cands if not c['covered']] or cands
                pick = (min if level == 'LA1.1' else max)(clear_ones, key=lambda c: c['floorLight'])
                pick['tried'] = [[c['step'], round(c['floorLight'], 1), c['covered'], sum(1 for m in c['pennants'] if m['read']), len(c['pennants'])] for c in cands]
                records.append(pick)
            elif case in got:
                records.append(cell(got[case], case))
        print(f"pennant sheet: {tag}: the page of {v.get('commit', '')[:8]}, {len(steps)} stills, cases {[c['case'] + '@' + str(c['step']) for c in records if c['level'] == level and c['window'] == window]}", flush=True)

    # the proofs
    for i, c in enumerate(records):
        c['cellSha256'] = hashlib.sha256(c['_rgb'].tobytes()).hexdigest()
        for d in records[:i]:
            if c['_rgb'].shape == d['_rgb'].shape and np.array_equal(c['_rgb'], d['_rgb']):
                raise SystemExit(f"pennant sheet: BROKEN: two cells are equal pixel for pixel: {c['level']} {c['window']} {c['case']} and {d['level']} {d['window']} {d['case']}")
    for c in records:
        if c['case'] == 'after':
            left = [m for m in c['pennants'] if m['read'] or m.get('partCovered') or m['cloth'] > 0]
            if left:
                raise SystemExit(f"pennant sheet: BROKEN: {c['level']} {c['window']}: the step after the rally ends {len(left)} of {len(c['pennants'])} bodies still show a pennant or its cloth's colour")
    said = {}
    for window in sorted({c['window'] for c in records}):
        every = [m for c in records if c['window'] == window and c['case'] != 'after' for m in c['pennants']]
        reads = [m for m in every if m['read']]
        twins = [m for c in records if c['window'] == window and c['case'] == 'after' for m in c['pennants']]
        worst = max(reads, key=lambda m: m['offsetPx'])
        said[window] = {'pennants': len(every), 'read': len(reads), 'unread': len(every) - len(reads), 'worstPx': worst['offsetPx'], 'meanPx': float(np.mean([m['offsetPx'] for m in reads])),
                        'meanOffset': [float(np.mean([m['offset'][0] for m in reads])), float(np.mean([m['offset'][1] for m in reads]))],
                        'worstAboutPx': max(m['aboutPx'] for m in reads), 'moved': [[c['level'], c['case'], c['step'], c['shift']] for c in records if c['window'] == window and c['case'] != 'after' and c['shift'] and float(np.hypot(*c['shift'])) > MOVED],
                        'twinBodies': len(twins), 'twinWithAPennant': 0, 'clothLeast': min(m['cloth'] for m in reads), 'clothMean': float(np.mean([m['cloth'] for m in reads]))}
        s = said[window]
        print(f"pennant sheet: {window}: {s['read']} of {s['pennants']} pennants read on the stills; the staff against its place: worst {s['worstPx']:.2f} px, mean {s['meanPx']:.2f} px, "
              f"mean ({s['meanOffset'][0]:+.2f}, {s['meanOffset'][1]:+.2f}) (0 wanted); against the move its whole picture shares: worst {s['worstAboutPx']:.2f} px; pictures moved as a whole by over {MOVED} px: "
              f"{'; '.join(f'{l} {k} step {st} by ({sh[0]:+.1f}, {sh[1]:+.1f})' for l, k, st, sh in s['moved']) or 'none'}; the cloth: {s['clothLeast']} px of its colour at the least, {s['clothMean']:.0f} in the mean; "
              f"the twins: {s['twinBodies']} bodies a step after their rally, a pennant or its cloth's colour on 0")
    print(f"pennant sheet: {len(records)} cells, no two equal; the cloth's colour as mixed by name: {tuple(int(v) for v in p['cloth'])} "
          f"({p['clothGold']:.2f} of the way from {tuple(int(v) for v in p['bone'])} to {tuple(int(v) for v in p['gold'])}); the staff's {tuple(int(v) for v in p['staff'])}")
    over = []
    for window, s in said.items():
        pics = [c for c in records if c['window'] == window and c['case'] != 'after' and c['pennants']]
        covered = [c for c in pics if 2 * sum(1 for m in c['pennants'] if m['read']) < len(c['pennants'])]
        s['pictures'], s['picturesCovered'] = len(pics), len(covered)
        print(f"pennant sheet: {window}: {len(covered)} of {len(pics)} pictures covered (fewer than half their pennants read)")
        for c in covered:
            raw = [f"{m['rawOffsetPx']:.1f}" for m in c['pennants'] if m.get('partCovered')]
            print(f"pennant sheet:   covered: {c['level']} {window} {c['case']} step {c['step']}: {sum(1 for m in c['pennants'] if m['read'])} of {len(c['pennants'])} read; "
                  f"the part-covered ones' raw offsets, px: {', '.join(raw) or 'none'}")
        if len(covered) > len(pics) / 10:
            over.append(window)
    if over and not a.allow_unread:
        raise SystemExit(f"pennant sheet: BROKEN: more than a tenth of the pictures are covered in {', '.join(over)}")

    leaves = []
    groups = {}
    for c in records:
        groups.setdefault((c['level'], c['window']), []).append(c)
    for (level, window), cells in sorted(groups.items()):
        cw, ch = CELL[window]
        cols, rows, gap = 3, 2, 6
        W = cols * cw + (cols - 1) * gap
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        dr = probe
        head_font, strip_font = ImageFont.truetype(FONT, 20), ImageFont.truetype(FONT, 15)
        title = f"DUSK KNIGHT  ·  THE RALLY PENNANT AS THE GAME DRAWS IT  ·  {FLOOR_WORDS[level]}  ·  {WINDOW_WORDS[window]}, true size"
        s = said[window]
        lines = [
            (f"The game's own built page of the clean head {a.head} over main {a.main}: no dev page, no stand-in, nothing laid by hand. The ride is the tree's judged ride {cells[0]['replay']} (seed 20261202), stills by the page's own call. "
             f"Every cell is the window's own pixels, at no other scale; the leaf is a JPG for its size limit, the cells' own pixels are held by sha256 in {stem}.measures.json.", DIM),
            (f"The pennant: src/world/effects/status.ts, rallyPennant, on every living body the War Banner's rally stands on. Its cloth is mixed by name {p['clothGold']:.2f} of the way from the plan's bone-white {tuple(int(v) for v in p['bone'])} "
             f"to its gold {tuple(int(v) for v in p['gold'])}: {tuple(int(v) for v in p['cloth'])}; its staff is the cue's graphite {tuple(int(v) for v in p['staff'])}. Over each cell, what the STILL ITSELF measures:", DIM),
            (f"read a of n = pennants found on the still (a staff of the staff's colour within {SEEK} body radii of its place and {MIN_CLOTH} pixels or more of the cloth's colour on its side);  staff off = the staff's middle and foot against the painter's place "
             f"(0 wanted);  cloth px = pixels of exactly the cloth's colour in the whole cell.  THE TWIN proves the reading: a step after the rally, no pennant and no pixel of the cloth's colour about the same bodies.", DIM),
            (f"THIS WINDOW, all its cells: {s['read']} of {s['pennants']} pennants read; the staff against its place: mean {s['meanPx']:.2f} px, worst {s['worstPx']:.2f} px (0 wanted), {s['worstAboutPx']:.2f} px against the move its whole picture shares; the twins: {s['twinBodies']} bodies, a pennant on none.  {GUARD_LINE}", INK),
            (PARTNER, INK),
        ]
        head_lines = [(l, ink) for t, ink in lines for l in wrap(probe, t, head_font, W - 32)]
        head = 62 + len(head_lines) * 26 + 8
        strips = []
        order = sorted(cells, key=lambda c: CASES.index(c['case']))
        for k, c in enumerate(order):
            words = CASE_WORDS[c['case']] if isinstance(CASE_WORDS[c['case']], str) else CASE_WORDS[c['case']][level]
            l1 = f"{words}  ·  step {c['step']}, world tick {c['tick']}, second {c['second']:.1f} of the ride"
            if c['case'] == 'after':
                l2 = f"no rally stands on a body in the view  ·  {len(c['pennants'])} bodies it stood on a step before  ·  {c['inView']} bodies in the view  ·  {c['pxPerL']:.1f} px a L  ·  floor's light {c['floorLight']:.0f} of 255"
                l3 = f"MEASURED: a pennant on 0 of {len(c['pennants'])}; pixels of the cloth's colour in the whole cell: {c['clothPx']}"
                fine = True
            else:
                reads = [m for m in c['pennants'] if m['read']]
                l2 = (f"{c['rallied']} rallied of {c['inView']} bodies in the view" + (f" ({c['outside']} of them outside this cell)" if c['outside'] else '') + (f"  ·  {c['inMark']} inside a foe's danger mark ({', '.join(c['marks'])})" if c['inMark'] else '')
                      + f"  ·  {c['pxPerL']:.1f} px a L  ·  floor's light {c['floorLight']:.0f} of 255" + (f" (of {len(c['tried'])} rallies tried: {min(t[1] for t in c['tried']):.0f} to {max(t[1] for t in c['tried']):.0f}; {sum(1 for t in c['tried'] if t[2])} of them covered and not picked)" if 'tried' in c else ''))
                if reads:
                    l3 = (f"MEASURED: read {len(reads)} of {len(c['pennants'])}; staff off mean ({np.mean([m['offset'][0] for m in reads]):+.1f}, {np.mean([m['offset'][1] for m in reads]):+.1f}) px, worst {max(m['offsetPx'] for m in reads):.1f} px; "
                          f"cloth px {c['clothPx']}" + (f"; ALL ITS PENNANTS MOVED ALIKE by ({c['shift'][0]:+.1f}, {c['shift'][1]:+.1f}) px: against that shared move worst {max(m['aboutPx'] for m in reads):.1f} px" if float(np.hypot(*c['shift'])) > MOVED else '') + (f"; COVERED {len(c['pennants']) - len(reads)} (by a body in front or another pennant): not read for the place" + (f", raw offsets {', '.join(format(m['rawOffsetPx'], '.1f') for m in c['pennants'] if m.get('partCovered'))} px" if any(m.get('partCovered') for m in c['pennants']) else '') if len(reads) < len(c['pennants']) else ''))
                else:
                    l3 = f"MEASURED: COVERED, 0 of {len(c['pennants'])} read: not read for the place; cloth px {c['clothPx']}"
                fine = len(reads) == len(c['pennants'])
            strips.append((c, l1, wrap(probe, l2, strip_font, cw - 16), wrap(probe, l3, strip_font, cw - 16), fine))
        strip = 32 + max(len(t2) + len(t3) for _, _, t2, t3, _ in strips) * 20 + 6
        H = head + rows * (strip + ch) + (rows - 1) * gap
        im = Image.new('RGB', (W, H), GROUND)
        dr = ImageDraw.Draw(im)
        dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 36, W - 32), fill=INK)
        for li, (t, ink) in enumerate(head_lines):
            dr.text((16, 62 + li * 26), t, font=head_font, fill=ink)
        for k, (c, l1, t2, t3, fine) in enumerate(strips):
            x, y = (k % cols) * (cw + gap), head + (k // cols) * (strip + ch + gap)
            dr.text((x + 8, y + 5), l1, font=fit_text(dr, l1, BOLD, 18, cw - 16), fill=INK)
            for li, t in enumerate(t2 + t3):
                dr.text((x + 8, y + 32 + li * 20), t, font=strip_font, fill=DIM if li < len(t2) else (INK if fine else WARN))
            im.paste(Image.fromarray(c['_rgb']), (x, y + strip))
        what = f"Rally pennant in the game, {FLOOR_NAME[level]}, {WINDOW_WORDS[window].split(' (')[0].replace('the ', '')}"
        tmp = os.path.join(out, '_leaf.jpg')
        q = save_under(im, tmp)
        name = f"Dusk Knight - {what} - main {a.main} - {W}x{H}.jpg"
        if os.path.exists(os.path.join(out, name)):
            os.remove(tmp)
            raise SystemExit(f'pennant sheet: {name} stands: a leaf that stands is never written over')
        os.replace(tmp, os.path.join(out, name))
        back = Image.open(os.path.join(out, name))
        if back.size != (W, H):
            raise SystemExit(f'pennant sheet: {name} is {back.size}, not {W}x{H}')
        leaves.append({'file': name, 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q, 'size': [W, H], 'cells': len(cells), 'level': level, 'window': window})
        print(f"pennant sheet: {name}: {leaves[-1]['bytes']} B, quality {q}, {len(cells)} cells")
    for c in records:
        del c['_rgb']
        del c['_bodies']
    json.dump({'main': a.main, 'head': a.head, 'pages': pages, 'partner': PARTNER, 'guard': GUARD_LINE, 'leaves': leaves,
               'colours': {k: [int(v) for v in p[k]] for k in ('bone', 'gold', 'cloth', 'staff')}, 'clothGold': p['clothGold'],
               'reading': {'tol': TOL, 'seekRadii': SEEK, 'tallRadii': TALL, 'reachRadii': REACH, 'minStaffRows': MIN_STAFF, 'minClothPx': MIN_CLOTH},
               'windows': said, 'cells': records}, open(os.path.join(out, f'{stem}.measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
