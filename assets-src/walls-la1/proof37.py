"""The thirty-seventh sheet: THE BATTLEMENT GARGOYLE'S BLOCK DROP AS THE GAME LAYS IT, THE BLOCK FALLING (the lead,
Dec 5, 2026, 12:52 PM MT: "judged on the thirty-seventh sheet, where the game lays the block falling and cracked";
2:53 PM MT: "SHEET 37 is for T50, on a join of your sha and his: the three faults you name (the block out of the air
above the hovering Gargoyle and under him till he flies off; the falls shadow on the bodies and not under them; 9
ticks a streak) each shown as built, each with your pick of a cure, wide and upright phone at 100 percent; I rule on
the sheet").

  node tests/world/floors/dev/block-game-still.mjs --windows wide,phoneUpright --ends 2 --tell 6 --out out/work/floors/block-game-now
  node tests/world/floors/dev/block-game-still.mjs --windows wide,phoneUpright --ends 2 --tell 6 --packed --bare --out out/work/floors/block-game-now-bare
  python3 assets-src/walls-la1/proof37.py "<a fresh eye would fault>" "<the three faults, each with my pick of a cure>" "<what is seen>"

The stills are the GAME'S: the build's own scene shown a run of the real rules ridden by the page's own rider (no
committed replay); the rules begin a Block Drop, the scene lists the block that falls (its T49: the form `falling`)
and the one that lies, and the game's own painters lay them (src/world/floors/raised.ts). The page lays nothing; for
the BARE stills alone it switches the painters of a raised solid off. The two rides are one ride: the same seed, the
same inputs, the same ticks. This script changes no pixel of a still but the 300 percent panels' tripling (nearest
pixel) and the JPEG's own loss (quality 92).

IT PROVES BEFORE IT WRITES, for each window:
  - the two rides are one: at every still the rules' fight, the Skylord's bag, the Block Drop's mark, the view and the
    shake are the same, and the two served the same painters' files (their sha256 in each ride's FACTS);
  - WHAT THE GAME LAID OF A BLOCK IS READ BACK FROM THE DRAWN PICTURE: the px of a still that differ from the bare
    still of the same tick;
  - THE TELL: how many px of each still of the tell differ from the bare one (the sheet says the game lays nothing of
    the block before the strike: asserted, none);
  - A PLACE OF THE RULES IN A STILL is set by the view and by the shake the scene says it drew that picture with
    (the scene's state, STATED), and CHECKED ON THE STILLS: wherever the lying block is seen whole its upper edge
    stands as far over its place as at any other such still (asserted, to within STEADY px);
  - THE FALL, on each of its stills: the still is NOT equal to the bare one (but the last, said as it is); the
    block's upper edge is the highest px that differs, and how far it stands over the upper edge of the block that
    lies (read the same way on the still where most of the lying block is seen) is the block's height at that
    tick, in px of the still and in L by the window's px a L; the sheet says the block comes DOWN: asserted, each
    still lower than the one before;
  - THE FALL'S SHADOW ON THE BODY: on the stills where the falling block's own px all lie over the Gargoyle's round
    (the rules' place and hurt radius of the boss, set into the still's px), the px inside that round that differ
    from the bare still are the shadow's and nothing else's; the sheet says the shadow lies ON the body: asserted
    (some such px, and darker than the bare still's);
  - THE BLOCK THAT LIES, WHOLE AND CRACKED: which of the two standing frames a still holds (each laid on the bare
    still at the place, set against the still as built: asserted, the block no lane ended at nearer the whole one,
    the block a lane ended at nearer the cracked one), and the drawn block's own box in L beside the rules' solid;
  - THE BLOCK THAT LIES UNDER THE BOSS: at each still after the landing, how many px of the block are seen (differ
    from the bare still within the block's reach of its place) against the most seen at any still, and how far
    the boss is from the place by the rules (STATED: the rules' state, not read from the picture).
It writes proof/thirty-seventh-sheet.json beside the pages."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402

SIDES = {'now': 'out/work/floors/block-game-now', 'bare': 'out/work/floors/block-game-now-bare'}
WINDOWS = {'wide': 'THE WIDE WINDOW 1920x1080', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
MODEL = 'gpt_image_2_6_sunburst'
ZOOM = 3
# The script's own, none a number of the game, in L about the mark's middle (left, up, right, down): a panel of the
# drop; a panel of the shadow, about the boss; how far from its place a lying block's px are looked for.
PANEL = (2.2, 3.9, 2.2, 1.9)
CLOSE = (1.25, 1.25, 1.25, 1.25)
REACH = (1.4, 2.0, 1.4, 1.0)
AFTER = (0, 6, 12, 18, 36, 120)   # the ticks after a landing the stills' script draws
WHOLE, STEADY = 0.9, 1.5           # a lying block is seen whole from this share of the most seen; the place holds from still to still to within so many px
NUDGE = 2                          # px each way a frame is moved to where it fits a still best
MAIN = 'c2535c667522c30a533a7c697ab913909764f26d'
MINE = 'd4f1fa75d169fc5c071669c4a0a242c5757a4473'
SCENE = 'f58369b810eed3802ad4f40a2295a1e0617b539b'


class Ride:
    """The stills of one ride in one window, by the rules' tick."""
    def __init__(self, side, win):
        self.side, self.win = side, win
        self.facts = json.load(open(os.path.join(ROOT, SIDES[side], 'FACTS.json')))
        self.rows = {f['fight']['tick']: f for f in self.facts['stills'] if f['window'] == win}
        assert self.rows, (side, win)
        self.by = {s: f for f in self.rows.values() for s in f['states']}
        self.k = next(iter(self.rows.values()))['view']['pxPerL']
        self.pics = {}

    def pic(self, tick):
        if tick not in self.pics: self.pics[tick] = np.asarray(Image.open(os.path.join(ROOT, self.rows[tick]['file'])).convert('RGB')).astype(np.int16)
        return self.pics[tick]

    def px(self, tick, x, y):
        """A place of the rules in the still's px: by the view and by THE SHAKE the scene says it drew that picture
        with (src/scenes/level/view.ts: the picture moved by the shake's x and y, in L, and rolled about its middle)."""
        f = self.rows[tick]
        v, s = f['view'], f['counts']['shake']
        dx, dy = (x - v['x'] - s['x']) * v['pxPerL'], (y - v['y'] - s['y']) * v['pxPerL']
        c, n = np.cos(s['roll']), np.sin(s['roll'])
        return f['width'] / 2 + dx * c - dy * n, f['height'] / 2 + dx * n + dy * c

    def box(self, tick, x, y, reach):
        """The px box of `reach` (L: left, up, right, down) about a place, cut by the window."""
        p = self.pic(tick)
        x0, y0 = self.px(tick, x - reach[0], y - reach[1])
        x1, y1 = self.px(tick, x + reach[2], y + reach[3])
        return max(0, int(round(x0))), max(0, int(round(y0))), min(p.shape[1], int(round(x1))), min(p.shape[0], int(round(y1)))

    def cut(self, tick, x, y, reach, zoom=1):
        a0, b0, a1, b1 = self.box(tick, x, y, reach)
        assert a1 - a0 > 8 and b1 - b0 > 8, ('the panel lies outside the window', self.win, tick)
        im = Image.fromarray(self.pic(tick)[b0:b1, a0:a1].astype(np.uint8))
        return im if zoom == 1 else im.resize((im.width * zoom, im.height * zoom), Image.NEAREST)


def laid(now, bare, tick):
    """What the game's painters of a raised solid laid at a tick: the px that differ from the bare still."""
    return np.abs(now.pic(tick) - bare.pic(tick)).max(axis=2) > 0


def nearer(now, bare, tick, x, y, part):
    """Which of the two standing pictures a still holds at a place: each frame of the walls' part (its file, scaled
    to the window's px a L) is laid on the BARE still with its anchor on the place, moved by up to NUDGE px each way
    to where it fits best (the game lays it between px), and how far it then stands from the still as built is said:
    the mean of the px' greatest difference of 255, over the px where the two frames so laid differ from each other
    by more than p35.CRACK of 255 (elsewhere they are one picture and say nothing)."""
    cx, cy = now.px(tick, x, y)
    X0, Y0, X1, Y1 = now.box(tick, x, y, REACH)
    a, b = now.pic(tick)[Y0:Y1, X0:X1].astype(np.float32), bare.pic(tick)[Y0:Y1, X0:X1].astype(np.float32)

    def lay(name, dx, dy):
        rgb, alpha, ax, ay = part.at(name, now.k)
        x0, y0 = int(round(cx - ax)) + dx - X0, int(round(cy - ay)) + dy - Y0
        h, w = alpha.shape[:2]
        assert x0 >= 0 and y0 >= 0 and x0 + w <= a.shape[1] and y0 + h <= a.shape[0], (now.win, tick, name, 'the frame leaves the looked-at box')
        out = b.copy()
        out[y0:y0 + h, x0:x0 + w] = out[y0:y0 + h, x0:x0 + w] * (1 - alpha) + rgb * alpha
        return out

    differ = np.abs(lay(p35.STANDS[0], 0, 0) - lay(p35.STANDS[1], 0, 0)).max(axis=2) > p35.CRACK
    assert differ.sum() > 50, differ.sum()
    return {name: round(min(float(np.abs(lay(name, dx, dy) - a).max(axis=2)[differ].mean()) for dy in range(-NUDGE, NUDGE + 1) for dx in range(-NUDGE, NUDGE + 1)), 2) for name in p35.STANDS} | {'px_where_the_two_frames_differ': int(differ.sum())}


def box_of(now, bare, tick, x, y):
    """The drawn block's own box about its place: the px that differ from the bare still, in px from the place."""
    a0, b0, a1, b1 = now.box(tick, x, y, REACH)
    part = laid(now, bare, tick)[b0:b1, a0:a1]
    rows, cols = np.nonzero(part.any(axis=1))[0], np.nonzero(part.any(axis=0))[0]
    cx, cy = now.px(tick, x, y)
    return {'px': int(part.sum()), 'wide_L': round((cols[-1] - cols[0] + 1) / now.k, 2), 'tall_L': round((rows[-1] - rows[0] + 1) / now.k, 2),
            'upper_edge_over_the_place_L': round((cy - (rows[0] + b0)) / now.k, 2), 'lower_edge_under_the_place_L': round((rows[-1] + b0 + 1 - cy) / now.k, 2)}


def drop_of(now):
    """The first Block Drop of the ride whose tell, whose fall and whose landing the stills hold: its mark and its block."""
    marks = {}
    for f in now.rows.values():
        d = f.get('drop')
        if d and d['mark'] and d['attack'] == 'drop': marks.setdefault(d['mark']['id'], d['mark'])
    for mid, m in sorted(marks.items()):
        tells = sorted(t for t, f in now.rows.items() if any(s.startswith(f'b{mid}-tell-') for s in f['states']))
        falls = sorted(t for t, f in now.rows.items() if any(s.startswith(f'b{mid}-fall+') for s in f['states']))
        lands = [f for f in now.rows.values() if f['fight']['tick'] == m['endAt'] and any(s.endswith('-land+0') for s in f['states'])]
        if tells and len(falls) == m['endAt'] - m['liveAt'] and lands:
            n = int(next(s for s in lands[0]['states'] if s.endswith('-land+0')).split('-')[0][1:])
            return m, n, tells, falls
    raise AssertionError((now.win, 'no Block Drop was followed from its tell to its landing'))


def main():
    fault, cures, seen = sys.argv[1], sys.argv[2], sys.argv[3]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    numbers = {'made': 'python3 assets-src/walls-la1/proof37.py', 'tree': here, 'main': MAIN, 'mine': MINE, 'scene': SCENE, 'windows': {}, 'pages': [], 'fault': fault, 'cures': cures, 'seen': seen}
    rides, drops = {}, {}
    frames = p35.Part()
    for win in WINDOWS:
        now, bare = rides[win] = (Ride('now', win), Ride('bare', win))
        assert now.facts['tree'] == bare.facts['tree'] and now.facts['seed'] == bare.facts['seed'] and now.facts['painters'] == bare.facts['painters']
        assert now.facts['bare'] is False and bare.facts['bare'] is True
        assert sorted(now.rows) == sorted(bare.rows), (win, 'the two rides hold other ticks')
        for t in now.rows:
            fa, fb = now.rows[t], bare.rows[t]
            for q in ('fight', 'sky', 'drop', 'view', 'states'): assert fa[q] == fb[q], (win, t, q, 'the two rides are not one')
            assert fa['counts']['shake'] == fb['counts']['shake'], (win, t, 'the shake')
            assert fa['painterOwn'] is True and fb['painterOwn'] is False
        m, n, tells, falls = drops[win] = drop_of(now)
        k = now.k
        span = m['endAt'] - m['liveAt']
        w = numbers['windows'][win] = {'level': now.rows[falls[0]]['level'], 'px_per_L': round(k, 3), 'stills': len(now.rows), 'the_mark_as_the_rules_hold_it': m, 'the_block': n, 'the_fall_ticks': span,
                                       'the_tell': {}, 'the_fall': {}, 'after_the_landing': {}}
        # THE TELL: nothing of the block.
        for t in tells:
            w['the_tell'][f'-{m["liveAt"] - t}'] = int(laid(now, bare, t).sum())
        assert not any(w['the_tell'].values()), (win, 'the game lays something at the tell', w['the_tell'])
        # THE BLOCK THAT LIES: read on the still after the landing where most of it is seen.
        lies = {}
        for a in AFTER:
            f = now.by.get(f'b{n}-land+{a}')
            if f is None: continue
            t = f['fight']['tick']
            a0, b0, a1, b1 = now.box(t, m['x'], m['y'], REACH)
            part = laid(now, bare, t)[b0:b1, a0:a1]
            rows = np.nonzero(part.any(axis=1))[0]
            lord = f['fight']['lord']
            lies[a] = {'tick': t, 'px_seen': int(part.sum()), 'top': int(rows[0]) + b0 - now.px(t, m['x'], m['y'])[1] if len(rows) else None,
                       'the_boss_from_the_place_L': round(float(np.hypot(lord['x'] - m['x'], lord['y'] - m['y'])), 2) if lord else None, 'the_boss_aloft': f['sky']['air']}
        most = max(lies.values(), key=lambda q: q['px_seen'])
        assert most['px_seen'] > 0
        # THE SHAKE IS CHECKED ON THE STILLS: wherever the lying block is seen whole (WHOLE of the most seen), its
        # upper edge stands as far over the place as at any other such still, to within STEADY px.
        tops = [q['top'] for q in lies.values() if q['px_seen'] >= WHOLE * most['px_seen']]
        assert len(tops) >= 2 and max(tops) - min(tops) <= STEADY, (win, 'the place moves from still to still', tops)
        w['the_place_checked_on_the_stills'] = {'stills_with_the_lying_block_whole': len(tops), 'its_upper_edge_over_the_place_px': [round(float(-q), 1) for q in tops], 'spread_px': round(float(max(tops) - min(tops)), 2)}
        for a, q in lies.items():
            w['after_the_landing'][f'+{a}'] = {'tick': q['tick'], 'px_of_the_block_seen': q['px_seen'], 'of_100_of_the_most_seen': round(100 * q['px_seen'] / most['px_seen'], 1),
                                               'the_boss_from_the_place_L_by_the_rules': q['the_boss_from_the_place_L'], 'the_boss': q['the_boss_aloft']}
        # THE FALL: the block's upper edge over the lying block's, still by still; the shadow on the body.
        before, on_body = None, 0
        for t in falls:
            i = t - m['liveAt']
            d = laid(now, bare, t)
            row = w['the_fall'][f'+{i}'] = {'tick': t, 'the_share_drawn': f'{i + 1} of {span}', 'px_that_differ_from_the_bare_still': int(d.sum())}
            if not d.any():
                assert i == span - 1, (win, i, 'a still of the fall equals the bare one')
                continue
            cx, cy = now.px(t, m['x'], m['y'])
            rows = np.nonzero(d.any(axis=1))[0]
            up = most['top'] - (rows[0] - cy)
            row['the_blocks_upper_edge_over_the_lying_blocks_px'] = round(float(up), 1)
            row['in_L'] = round(float(up) / k, 2)
            if before is not None:
                assert up < before, (win, i, 'the block does not come down', up, before)
                row['came_down_this_tick_L'] = round(float(before - up) / k, 2)
            before = up
            # the shadow on the body: only where the block's own px all lie over the boss's round
            lord = now.rows[t]['fight']['lord']
            lx, ly = now.px(t, lord['x'], lord['y'])
            yy, xx = np.mgrid[0:d.shape[0], 0:d.shape[1]]
            disc = (xx - lx) ** 2 + (yy - ly) ** 2 <= (lord['r'] * k) ** 2
            # the block's px: the differing px over the round's upper edge; it is clear of the round where its
            # run of rows from the upper edge ends over the round (a row without a differing px between them)
            top_of_disc = int(ly - lord['r'] * k)
            gap = [r for r in range(int(rows[0]), top_of_disc) if not d[r].any()]
            if gap:
                inside = d & disc
                dark = (now.pic(t).sum(axis=2) < bare.pic(t).sum(axis=2)) & inside
                row['the_shadows_px_on_the_boss_round'] = int(inside.sum())
                row['of_them_darker_than_the_bare_still'] = int(dark.sum())
                row['of_100_px_of_the_round'] = round(100 * float(inside.sum()) / float(disc.sum()), 1)
                on_body = max(on_body, int(dark.sum()))
        assert on_body > 0, (win, 'no still shows the shadow on the body')
        w['the_boss_at_the_fall'] = {'from_the_marks_middle_L_by_the_rules': round(float(np.hypot(now.rows[falls[0]]['fight']['lord']['x'] - m['x'], now.rows[falls[0]]['fight']['lord']['y'] - m['y'])), 3),
                                     'hurt_radius_L': now.rows[falls[0]]['fight']['lord']['r'], 'aloft': now.rows[falls[0]]['sky']['air']}
        # THE BLOCK THAT LIES, WHOLE AND CRACKED (the question kept from the thirty-sixth sheet).
        f = now.by[f'b{n}-land+{max(a for a in AFTER if f"b{n}-land+{a}" in now.by)}']
        t = f['fight']['tick']
        whole = {'tick': t, 'block': n, 'x': m['x'], 'y': m['y'], 'nearer': nearer(now, bare, t, m['x'], m['y'], frames), 'box': box_of(now, bare, t, m['x'], m['y'])}
        assert whole['nearer']['block_whole'] < whole['nearer']['block_cracked'], (win, 'the block no lane ended at is not read whole', whole)
        cracked = None
        for st in ('laned+24', 'laned+6'):
            g = next((g for s, g in now.by.items() if s.endswith('-' + st)), None)
            if g is None: continue
            bn = int(next(s for s in g['states'] if s.endswith('-' + st)).split('-')[0][1:])
            blk = next(b for b in g['sky']['blocks'] if b['id'] == bn)
            assert blk['lanedAt'] >= 0
            tt = g['fight']['tick']
            cracked = {'tick': tt, 'block': bn, 'x': blk['x'], 'y': blk['y'], 'ticks_after_the_lane_ended_at_it': tt - blk['lanedAt'], 'nearer': nearer(now, bare, tt, blk['x'], blk['y'], frames), 'box': box_of(now, bare, tt, blk['x'], blk['y']),
                       'the_rules_solid_across_L': 2 * blk['r']}
            break
        assert cracked is not None and cracked['nearer']['block_cracked'] < cracked['nearer']['block_whole'], (win, 'the block a lane ended at is not read cracked', cracked)
        w['the_block_that_lies'] = {'whole': whole, 'cracked': cracked}
    os.makedirs('/tmp/g/p37', exist_ok=True)
    json.dump(numbers, open('/tmp/g/p37/numbers.json', 'w'), indent=1)

    def said(win):
        w = numbers['windows'][win]
        m = w['the_mark_as_the_rules_hold_it']
        fall = w['the_fall']
        out = [f"{WINDOWS[win]} ({w['level']}, {w['px_per_L']} px a L; the Block Drop's mark {m['id']}: live from tick {m['liveAt']}, ends at {m['endAt']}, the fall {w['the_fall_ticks']} ticks; the block {w['the_block']}): "
               f"the two rides are one at all {w['stills']} stills. THE TELL: at its {len(w['the_tell'])} stills (" + ', '.join(w['the_tell']) + " ticks before the strike) no px differs from the bare still: the game lays nothing of the block before the strike. "
               "THE FALL, the block's upper edge over the lying block's: " + '; '.join(
                   f"{i} {r['in_L']} L ({r['the_blocks_upper_edge_over_the_lying_blocks_px']} px)" + (f", down {r['came_down_this_tick_L']} L" if 'came_down_this_tick_L' in r else '') if 'in_L' in r
                   else f"{i} equal to the bare still px for px (drawn at the whole tick the scene lists no falling block and the rules have not raised the lying one: in play a frame is drawn between two ticks and holds it)" for i, r in fall.items()) + '.']
        sh = [(i, r) for i, r in fall.items() if 'the_shadows_px_on_the_boss_round' in r]
        out.append("THE SHADOW ON THE BODY (the stills where the block's own px lie clear over the boss's round of the rules' hurt radius): " + '; '.join(
            f"{i}: {r['the_shadows_px_on_the_boss_round']:,} px of the round differ from the bare still ({r['of_100_px_of_the_round']} of 100 of it), {r['of_them_darker_than_the_bare_still']:,} of them darker" for i, r in sh) + '.')
        b = w['the_boss_at_the_fall']
        out.append(f"THE BOSS at the fall's first tick stands {b['from_the_marks_middle_L_by_the_rules']} L from the mark's middle by the rules (STATED: the rules' state), aloft (`{b['aloft']}`), his hurt radius {b['hurt_radius_L']} L. "
                   "THE BLOCK THAT LIES, the px of it seen against the most seen at any still: " + '; '.join(
                       f"{a} {q['of_100_of_the_most_seen']} of 100 ({q['px_of_the_block_seen']:,} px; the boss {q['the_boss_from_the_place_L_by_the_rules']} L off, `{q['the_boss']}`)" for a, q in w['after_the_landing'].items()) + '.')
        lw, lc = w['the_block_that_lies']['whole'], w['the_block_that_lies']['cracked']
        out.append(f"THE BLOCK THAT LIES, WHICH PICTURE (each of the two standing frames laid on the bare still at the place; how far that stands from the still as built, of 255, the less the nearer): the block {lw['block']} at tick {lw['tick']}, no lane ended at it: "
                   f"whole {lw['nearer']['block_whole']}, cracked {lw['nearer']['block_cracked']}: READ WHOLE; the block {lc['block']} at tick {lc['tick']}, {lc['ticks_after_the_lane_ended_at_it']} ticks after a lane ended at it: whole {lc['nearer']['block_whole']}, cracked {lc['nearer']['block_cracked']}: READ CRACKED. "
                   f"ITS DRAWN BOX (the px that differ from the bare still, its shadow with it): whole {lw['box']['wide_L']} L wide, {lw['box']['tall_L']} L tall, its upper edge {lw['box']['upper_edge_over_the_place_L']} L over the place and its lower {lw['box']['lower_edge_under_the_place_L']} L under it; "
                   f"cracked {lc['box']['wide_L']} L wide, {lc['box']['tall_L']} L tall, {lc['box']['upper_edge_over_the_place_L']} L over, {lc['box']['lower_edge_under_the_place_L']} L under; the rules' solid is {lc['the_rules_solid_across_L']} L across.")
        return ' '.join(out)

    fw = rides['wide'][0].facts
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('THE THREE FAULTS, EACH WITH MY PICK OF A CURE (the lead rules on this sheet)', cures),
        ('WHAT THIS IS', "THE BATTLEMENT GARGOYLE'S BLOCK DROP AT LA1.4 AS THE GAME LAYS IT, AS BUILT: the tell, the block that falls (the scene's T49: a solid of the look `barrier` in the form `falling`, over the bodies, the lead's ruling of Dec 5, 2026, 9:29 AM MT, (5)), "
         "the block that lies. The plan's card S2 (game-plan/ENEMIES-bosses.md l.442 to l.446): the tell, 1.0 s, \"the block's shadow grows inside it as the fill closes\"; the wind-up, 1.0 s, \"it flies to above the rider, hovers with heavy wingbeats, and lifts the block in both claws\"; "
         "the strike, 0.15 s, \"the block lands. Heavy.\" Nothing here is a cure: every panel is the game as the two hand-ins join. No take was made."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE BLOCK'S PICTURES ARE CUT BY SCRIPT (assets-src/walls-la1/block.py through make.py) FROM TWO TAKES, generated, model {MODEL}: take 11 (original/fallen_chunk_t1.png: the whole block and the cracked one) and take 12 "
         "(original/fallen_heaps_t1.png: the heaps); the takes' bytes are untouched; of the walls' takes 12 made, 12 kept as working pictures, 0 approved. BY CODE: the fall (how far over its place, how faint at first, the shadow under it: src/world/floors/raised.ts, paintRaisedFalling; look.ts, FALLEN_BLOCK.fall). "
         "The landing ring, the floor, the knight, the pickups and the ring's wall's item are the game's; THE GARGOYLE IS A STAND-IN (the dark round with the spiked rim and the white wedge: he has no picture yet; the bodies' builder's row)."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {fw['tree']}: a merge on my machine, pushed nowhere, of agent/world-floors {MINE} with the scene's hand-in agent/scene-t49 {SCENE} (the lead's mail of 2:53 PM MT); both hold main {MAIN}, "
         f"which is later than the 9:28 PM main of Dec 4. This script ran on the tree {here}; the stills' script's `--tell` (the stills of the tell) stood uncommitted in the working tree at the rides and is committed in the tree this script ran on; it draws nothing. Each ride's FACTS holds the sha256 of the painters' files it served (raised.ts {fw['painters']['src/world/floors/raised.ts'][:16]}..., look.ts {fw['painters']['src/world/floors/look.ts'][:16]}...). "
         "THE BLOCK IS LAID BY THE GAME: the rules begin the drop, the scene lists the item, the game's own painter lays it; the page lays nothing and names no painter (in the BARE ride alone it switches the painters of a raised solid off). "
         f"THE STILLS RIDE NO COMMITTED REPLAY: the page's own ride of the real rules by inputs alone, seed {fw['seed']}, the cap row `computer`, the knight kept alive by the rules' own test switch, riding round the boss. "
         f"Each still is drawn at the whole tick by the page's own scene (alpha 1, not window.game.draw()): the still of the fall's tick k shows the share k + 1 of the fall. {fw['browser']}, {fw['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "What the game laid of a block is read back from the DRAWN picture: the px of a still that differ from the bare still of the same tick. " + ' '.join(said(w) for w in WINDOWS)),
        ('THE MARGINS', "No tick is drawn in a margin. Every panel is cut about the middle of the Block Drop's mark as the rules hold it (the place the block will lie), the same cut at every tick, and is the still itself at 100 percent, not scaled; "
         "the panels of the shadow are cut about the boss as the rules hold him and tripled, nearest px. `tell-N`: N ticks before the mark is live; `fall+N`: N ticks after; `land+N`: N ticks after the tick the rules raised the block that lies."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved."
    short = lambda what: [('THIS PAGE', what + f" The faults, my pick of a cure for each, the legend and the proof stand on page 1. The block's pictures are cut by script from two takes (model {MODEL}; of the walls' takes 12 made, 12 kept working, 0 approved); the Gargoyle is a stand-in. "
                           f"The stills' tree {fw['tree']} (a merge on my machine of agent/world-floors {MINE[:8]} with the scene's hand-in {SCENE[:8]}; both hold main {MAIN[:8]}). The block is laid by the game. Every panel is the still at 100 percent but the shadow's, tripled.")]

    def blocks(win):
        now, bare = rides[win]
        m, n, tells, falls = drops[win]
        w = numbers['windows'][win]
        span = w['the_fall_ticks']
        pan = lambda t, label: (label, now.cut(t, m['x'], m['y'], PANEL), [])
        early = [t for t in tells if m['liveAt'] - t in (30, 1)]
        row1 = [pan(t, f"tell-{m['liveAt'] - t}: the landing ring, the Gargoyle on its middle; no block") for t in early]
        for t in falls:
            r = w['the_fall'][f"+{t - m['liveAt']}"]
            row1.append(pan(t, f"fall+{t - m['liveAt']} (the share {r['the_share_drawn']}): " + (f"the block's upper edge {r['in_L']} L over the lying block's" if 'in_L' in r else "no block: equal to the bare still (the whole tick)")))
        half = (len(row1) + 1) // 2
        row2 = []
        for a in AFTER:
            f = now.by.get(f'b{n}-land+{a}')
            if f is None: continue
            q = w['after_the_landing'][f'+{a}']
            row2.append(pan(f['fight']['tick'], f"land+{a}: {q['of_100_of_the_most_seen']} of 100 of the block's px seen; the boss {q['the_boss_from_the_place_L_by_the_rules']} L from the place"))
        sh = [t for t in falls if 'the_shadows_px_on_the_boss_round' in w['the_fall'][f"+{t - m['liveAt']}"]][:2]
        row3 = []
        for t in sh:
            lord = now.rows[t]['fight']['lord']
            for r, word in ((now, 'AS BUILT'), (bare, 'THE BARE STILL (the painters of a raised solid off)')):
                row3.append((f"fall+{t - m['liveAt']}, {word}, 300 percent", r.cut(t, lord['x'], lord['y'], CLOSE, ZOOM), []))
            assert not np.array_equal(np.asarray(row3[-2][1]), np.asarray(row3[-1][1])), (win, t, 'the two panels are equal')
        row4 = []
        for word, q in (('WHOLE', w['the_block_that_lies']['whole']), ('CRACKED', w['the_block_that_lies']['cracked'])):
            for z in (1, ZOOM):
                row4.append((f"THE BLOCK {q['block']} THAT LIES, {word}, tick {q['tick']}, {z * 100} percent", now.cut(q['tick'], q['x'], q['y'], CLOSE, z), []))
        assert not np.array_equal(np.asarray(row4[1][1]), np.asarray(row4[3][1])), (win, 'whole and cracked are equal')
        return [(f"{WINDOWS[win]}: FAULTS 1 AND 3: the drop tick by tick: the block out of the air over the hovering Gargoyle, in {span} ticks, 100 percent", [row1[:half], row1[half:]]),
                (f"{WINDOWS[win]}: FAULT 1: the block that lies, under the Gargoyle until he flies off, 100 percent", [row2]),
                (f"{WINDOWS[win]}: FAULT 2: the fall's shadow lies on the body, not under it: as built beside the bare still of the same tick, 300 percent", [row3]),
                (f"{WINDOWS[win]}: THE PIVOT (the question kept from sheet 36), AND FAULT 6: the block that lies, whole and cracked", [row4])]

    for old in os.listdir(p35.OUT):
        if 'thirty-seventh sheet' in old: os.remove(os.path.join(p35.OUT, old))
    # The upright phone's panels are large: its drop stands on a page of its own (a page stays under 3 MB).
    wide, phone = blocks('wide'), blocks('phoneUpright')
    # The legend is long: the wide window's drop stands with it, the rest on a page of its own.
    pages = [('wide', wide[:1]), ('wide', wide[1:]), ('phoneUpright', phone[:1]), ('phoneUpright', phone[1:])]
    for i, (win, blks) in enumerate(pages):
        title = f"Dusk Knight - Working - The Gargoyle's Block Drop laid by the game, the block falling, three faults as built, main c2535c66 with the scene's T49 - thirty-seventh sheet, page {i + 1} of {len(pages)}"
        p35.page(title, under, legend if i == 0 else short(f"{WINDOWS[win]}."), blks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'thirty-seventh-sheet.json'), 'w'), indent=1)
    for w in WINDOWS: print(said(w))


if __name__ == '__main__':
    main()
