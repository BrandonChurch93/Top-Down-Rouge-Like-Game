"""The forty-first sheet's ADDED PAGES 3 AND 4: THE RING'S BANNERS FALL WITH THEIR STAKES, AS THE GAME LAYS THEM (the
cure of that sheet's fault 3, "the banners thin in place, they do not fall"; the lead's ruling of Dec 5, 2026, 5:23
PM MT: "ONE cure by code, no take ...: the banners fall with their stakes instead of thinning in place").

  node tests/world/floors/dev/ring-game-still.mjs --windows wide,phoneUpright --subject boss --death --every 2 --packed --out out/work/floors/ban-now
  node tests/world/floors/dev/ring-game-still.mjs --windows wide,phoneUpright --subject boss --death --every 2 --packed --bare --out out/work/floors/ban-bare
  python3 assets-src/walls-la1/proof41b.py "<a fresh eye would fault>" "<what is seen>"

The stills are the GAME'S, as the forty-first sheet's (proof41.py): the page's own ride of the real rules, no
committed replay; the page lays nothing and for the BARE stills alone switches the wall's painter off. This script
changes no pixel of a still but the 300 percent panels' tripling (nearest pixel) and the JPEG's own loss.

WHAT A BANNER IS ON A STILL, read from the DRAWN picture alone: the px that differ from the bare still of the same
tick and are BLUE there (blue over red by more than BLUE and over green by more than OVER_GREEN): of the wall's
pieces only the banners' cloth is blue. The banners are told apart at the death's tick (where they hang whole) by
their place in the field (the still's view turns a px into a place): the ring's upper half or its lower, and
across; a later still's blue px belong to the banner whose half and span they stand in.

IT PROVES BEFORE IT WRITES, for each window:
  - the two rides are one at every still (the rules' fight, the view, the shake; the same painter's file), and the
    boss was KILLED (the rules' own list);
  - at the death's tick banners hang. THE BANNERS READ are those seen whole in the window there and not covered
    at the next still by another thing of the game (a red lane of the game's marks lies over a part of the wall
    from the tick after the death: a banner under it is not blue on the still and is counted out, its count
    said); at least two are read (asserted);
  - EACH BANNER COMES DOWN: its highest blue px never stands higher than at the still before, by more than SLACK
    px (asserted), and at some still it stands lower than where it hung by more than a tenth of the cloth's height
    while blue px of it are still seen (asserted: it is seen part down);
  - IT GOES INTO A LINE, NOT ONTO THE GROUND: its lowest blue px stands at no still lower than where it hung to
    by more than FOOT (asserted); the farthest is said;
  - IT DOES NOT THIN: the middle value (the median) of its px' blue over red is at every still it is seen at no
    less than KEEP of what the SAME PART of the cloth (its upper part, as tall as what is still seen) had at the
    death's tick (asserted) [as it was built before, a banner's strength fell evenly to nothing over the same
    ticks];
  - NOT ALL AT ONE MOMENT: the ticks at which the banners are first seen lower are not all one tick (asserted);
  - ALL ARE DOWN LONG BEFORE THE BAND IS GONE: no banner read is seen at a still of the fade's later half
    (asserted); the last still one is seen at is said. [The look's share `fall.by` of the band's fade is held by
    the test tests/world/floors/ring-wall.test.ts, not by this script. Other blue px that differ from the bare
    still may stand later where no banner hung: a weapon's pale trace over the fading stakes; they are no
    banner's and are not counted.]
It writes proof/forty-first-sheet-added.json beside the pages."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
import proof41 as p41  # noqa: E402

WINDOWS = p41.WINDOWS
NOW, BARE = 'out/work/floors/ban-now', 'out/work/floors/ban-bare'
MAIN = p41.MAIN
MODEL = p41.MODEL
# The script's own, none a number of the game.
BLUE = 40            # a px is blue where blue stands over red by more than this, of 255,
OVER_GREEN = 25      # and over green by more than this (a weapon's pale trace over the wall is not a banner)
SLACK = 2.5          # px: the reading's own (the camera closes in between two stills, a px is not a place)
KEEP = 0.8           # of the death's tick's strength
FOOT = 0.15          # L: a banner's lowest blue px comes no farther down than this from where it hung to
COVERED = 0.5        # a banner that holds less than this share of its px at the next still is under another thing
GAP = 0.25           # L: two banners stand farther apart than this across the field
SEEN = 30            # px: a banner is read at a still that holds at least so many of its blue px
EDGE = 4             # px from the window's edge: a banner nearer than this is cut by the window
PANEL = {'wide': (5.4, 1.1, 5.4, 1.8), 'phoneUpright': (6.2, 1.1, 6.2, 1.8)}
A_ROW = {'wide': 3, 'phoneUpright': 2}
SHOWN = (0, 4, 8, 10, 12, 16)
CLOSE = (1.5, 1.6, 1.5, 0.6)
ZOOM = 3


def place(ride, key, xs, ys):
    """The place of a still's px in the field (the still's view and shake, undone)."""
    f = ride.rows[key]
    v, s = f['view'], f['counts']['shake']
    dx, dy = xs - f['width'] / 2, ys - f['height'] / 2
    c, n = np.cos(s['roll']), np.sin(s['roll'])
    return v['x'] + s['x'] + (dx * c + dy * n) / v['pxPerL'], v['y'] + s['y'] + (-dx * n + dy * c) / v['pxPerL']


def blue_of(now, bare, key):
    a, b = now.pic(key), bare.pic(key)
    on = (np.abs(a - b).max(axis=2) > 0) & (a[..., 2] - a[..., 0] > BLUE) & (a[..., 2] - a[..., 1] > OVER_GREEN)
    ys, xs = np.nonzero(on)
    wx, wy = place(now, key, xs.astype(float), ys.astype(float))
    return xs, ys, wx, wy, (a[ys, xs, 2] - a[ys, xs, 0]).astype(float)


def main():
    fault, seen = sys.argv[1], sys.argv[2]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    numbers = {'made': 'python3 assets-src/walls-la1/proof41b.py', 'tree': here, 'main': MAIN, 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rides = {}
    for win in WINDOWS:
        now, bare = rides[win] = (p41.Ride(NOW, 'boss', win), p41.Ride(BARE, 'boss', win))
        assert now.facts['tree'] == bare.facts['tree'] and now.facts['seed'] == bare.facts['seed'] and now.facts['painter'] == bare.facts['painter']
        assert sorted(now.rows) == sorted(bare.rows)
        for key in now.rows:
            fa, fb = now.rows[key], bare.rows[key]
            for q in ('ring', 'fight', 'view'): assert fa[q] == fb[q], (win, key, q, 'the two rides are not one')
            assert fa['counts']['shake'] == fb['counts']['shake'] and fa['painterOwn'] is True and fb['painterOwn'] is False
        ends = sorted((f for k, f in now.rows.items() if k.startswith('break+')), key=lambda f: f['broke'])
        assert ends[0]['broke'] == 0 and ends[0]['fight']['ended'][-1] == 'killed'
        fade = ends[0]['fade']
        ring = now.rows['rise+120']['ring']
        W, H = ends[0]['width'], ends[0]['height']
        # The banners at the death's tick, by their place across the field.
        xs, ys, wx, wy, strong = blue_of(now, bare, 'break+0')
        assert len(xs) > 0, (win, 'no blue px of the wall at the death\'s tick')
        banners, parts = [], []
        for lower in (False, True):
            half = np.nonzero((wy > ring['y']) == lower)[0]
            if len(half) == 0: continue
            order = half[np.argsort(wx[half])]
            cuts = np.nonzero(np.diff(wx[order]) > GAP)[0]
            for part in np.split(order, cuts + 1):
                if len(part) < SEEN: continue
                y0, y1 = int(ys[part].min()), int(ys[part].max())
                parts.append((wy[part] - wy[part].min(), strong[part]))
                banners.append({'lower_half': lower, 'from_x_L': float(wx[part].min()), 'to_x_L': float(wx[part].max()), 'top_L': float(wy[part].min()), 'foot_L': float(wy[part].max()), 'px': int(len(part)), 'strength': float(np.median(strong[part])),
                                'whole_in_the_window': bool(y0 >= EDGE and y1 < H - EDGE and xs[part].min() >= EDGE and xs[part].max() < W - EDGE), 'stills': {}})
        for b, part in zip(banners, parts): b['_part'] = part
        for f in ends:
            k = f['broke']
            key = f'break+{k}'
            xs, ys, wx, wy, strong = blue_of(now, bare, key)
            k_px = f['view']['pxPerL']
            for b in banners:
                mine = (wx >= b['from_x_L'] - GAP / 2) & (wx <= b['to_x_L'] + GAP / 2) & ((wy > ring['y']) == b['lower_half'])
                if mine.sum() < SEEN: continue
                b['stills'][k] = {'px': int(mine.sum()), 'top_L': float(wy[mine].min()), 'foot_L': float(wy[mine].max()), 'strength': float(np.median(strong[mine])), 'px_per_L': k_px,
                                  'cut_by_the_window': bool(ys[mine].max() >= H - EDGE or ys[mine].min() < EDGE)}
        nxt = ends[1]['broke']
        for b in banners: b['covered_at_the_next_still'] = bool(b['stills'].get(nxt, {'px': 0})['px'] < COVERED * b['px'])
        whole = [b for b in banners if b['whole_in_the_window'] and not b['covered_at_the_next_still']]
        assert len(whole) >= 2, (win, 'fewer than two banners are read', len(banners))
        first_lower, farthest = [], 0.0
        for b in whole:
            ks = sorted(b['stills'])
            tall = b['foot_L'] - b['top_L']
            last_top, lower_at = b['top_L'], None
            for k in ks:
                q = b['stills'][k]
                slack = SLACK / q['px_per_L']
                assert q['top_L'] >= last_top - slack, (win, 'a banner stands higher than at the still before', b['from_x_L'], k, q['top_L'], last_top)
                last_top = max(last_top, q['top_L'])
                assert q['foot_L'] - b['foot_L'] <= FOOT, (win, 'a banner\'s lower edge went down', b['from_x_L'], k, q['foot_L'], b['foot_L'])
                farthest = max(farthest, q['foot_L'] - b['foot_L'])
                down, strength = b['_part']
                q['the_same_part_at_the_deaths_tick'] = float(np.median(strength[down <= q['foot_L'] - q['top_L'] + slack]))
                assert q['strength'] >= KEEP * q['the_same_part_at_the_deaths_tick'], (win, 'a banner thins', b['from_x_L'], k, q['strength'], q['the_same_part_at_the_deaths_tick'])
                if lower_at is None and q['top_L'] - b['top_L'] > tall / 10: lower_at = k
            assert lower_at is not None, (win, 'a banner is never seen part down', b['from_x_L'], ks)
            b['first_seen_lower_at'] = lower_at
            b['last_seen_at'] = ks[-1]
            first_lower.append(lower_at)
        assert len(set(first_lower)) > 1, (win, 'every banner comes down at one tick', first_lower)
        last = max(b['last_seen_at'] for b in whole)
        assert last < fade / 2, (win, 'a banner is seen in the fade\'s later half', last)
        for b in banners: del b['_part']
        numbers['windows'][win] = {'level': ends[0]['level'], 'the_fight_ended_at_tick': ends[0]['diedAt'], 'the_bands_fade_ticks': fade, 'stills_after_the_death': len(ends), 'banners_seen_at_the_deaths_tick': len(banners), 'of_them_whole_in_the_window': sum(b['whole_in_the_window'] for b in banners), 'of_those_covered_at_the_next_still': sum(b['whole_in_the_window'] and b['covered_at_the_next_still'] for b in banners), 'read': len(whole), 'the_lowest_blue_px_farthest_below_where_it_hung_L': farthest,
                                  'the_last_still_a_banner_read_is_seen_at': last, 'the_banners_whole_in_the_window': whole, 'the_ring': {q: ring[q] for q in ('x', 'y', 'r')}}

    def said(win):
        w = numbers['windows'][win]
        bs = w['the_banners_whole_in_the_window']
        return (f"{WINDOWS[win]} ({w['level']}, the death at tick {w['the_fight_ended_at_tick']}, the band's fade {w['the_bands_fade_ticks']} ticks, a still every 2 ticks): the two rides are one at every still. At the death's tick {w['banners_seen_at_the_deaths_tick']} banners are seen, {w['of_them_whole_in_the_window']} of them whole in the window, {w['of_those_covered_at_the_next_still']} of those under the game's red lane from the next still (not blue there, counted out): {w['read']} READ. "
                f"EACH OF THOSE: its highest blue px never stands higher than at the still before; its lowest never farther below where it hung to than {FOOT} L (farthest {w['the_lowest_blue_px_farthest_below_where_it_hung_L']:.2f} L); its px' blue over red (the median) never under "
                f"{int(KEEP * 100)} percent of what the same part of the cloth had at the death's tick: least " + ', '.join(f"{round(100 * min(q['strength'] / q['the_same_part_at_the_deaths_tick'] for q in b['stills'].values()))}" for b in bs) + " percent. "
                "First seen lower at the ticks after the death: " + ', '.join(f"+{b['first_seen_lower_at']}" for b in bs) + "; last seen at: " + ', '.join(f"+{b['last_seen_at']}" for b in bs)
                + f". NO BANNER READ IS SEEN after +{w['the_last_still_a_banner_read_is_seen_at']}.")

    f0 = rides['wide'][0].facts
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "THE CURE OF THE FORTY-FIRST SHEET'S FAULT 3 (\"the banners do not fall: they thin in place\"), by code, no take (the lead's ruling of Dec 5, 2026, 5:23 PM MT): in the break each banner now comes down from where it hung, at a moment of its own, at its whole strength, "
         "laid lower tick by tick and that much cut from its foot; all are down by the share of the band's fade the last stake breaks by. WAS: the forty-first sheet's pages 1 and 2 (the banners see-through at end+12); no still of WAS is on these pages. Red first: tests/world/floors/ring-wall.test.ts, 1 failed and 12 passed before the painter moved."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE WALL'S PICTURES (the stakes, the banners, what lies) ARE CUT BY SCRIPT (assets-src/walls-la1/make.py) FROM TAKES, generated, model {MODEL}; the takes' bytes are untouched; of the walls' takes 12 made, 12 kept as working pictures, 0 approved; none made for this. "
         "BY CODE: the rise, the break, the banners' fall (src/world/floors/ring-wall.ts; the look's `fall.banner` in src/world/floors/look.ts). The floor, the knight, the pickups and the marks are the game's; THE BOSS IS A STAND-IN where he is seen."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {f0['tree']} (agent/world-floors; it holds main {MAIN}, later than the 9:28 PM main of Dec 4). This script ran on the tree {here}. THE WALL IS LAID BY THE GAME; the page lays nothing (in the BARE ride alone it switches the wall's painter off). "
         f"NO COMMITTED REPLAY: the page's own ride of the real rules by inputs alone, seed {f0['seed']}, LA1.3, the knight kept alive by the rules' own test switch; each still drawn at the whole tick by the page's own scene (alpha 1, not window.game.draw()). {f0['browser']}, {f0['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "A banner on a still is the px that differ from the bare still of the same tick and are blue there (of the wall's pieces only the banners' cloth is blue); the banners are told apart by their place in the field at the death's tick. " + ' '.join(said(w) for w in WINDOWS)),
        ('THE MARGINS', "No tick is drawn in a margin. Every panel of a window is cut about one place, the highest point of the ring's line, and is the still itself at 100 percent, not scaled, but the tripled row (nearest px). The camera moves and closes in after a death (the game's own): the panels are not all one size, and where a panel is short the window ends there. `end+N`: N ticks after the death's tick."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved."
    short = lambda what: [('THIS PAGE', what + f" The faults, the legend and the proof stand on the added page 3. The wall's pictures are cut by script from takes (model {MODEL}; of the walls' takes 12 made, 12 kept working, 0 approved). The stills' tree {f0['tree']} (agent/world-floors; it holds main {MAIN[:8]}). The wall is laid by the game. Every panel is the still at 100 percent but the tripled row.")]

    def blocks(win):
        now, bare = rides[win]
        w = numbers['windows'][win]
        ring = w['the_ring']
        x, y = ring['x'], ring['y'] - ring['r']
        row = [(f"end+{k}", now.cut(f'break+{k}', x, y, PANEL[win]), []) for k in SHOWN]
        n = A_ROW[win]
        out = [(f"{WINDOWS[win]}: THE BANNERS FALL, 100 percent", [row[i:i + n] for i in range(0, len(row), n)])]
        # The tripled pair: the banner seen at the most stills, at the still it is nearest half down.
        b = max(w['the_banners_whole_in_the_window'], key=lambda q: len(q['stills']))
        tall = b['foot_L'] - b['top_L']
        k = min(b['stills'], key=lambda q: abs((b['stills'][q]['top_L'] - b['top_L']) - tall / 2))
        cx, cy = (b['from_x_L'] + b['to_x_L']) / 2, b['foot_L']
        pair = [(f"end+{k}, AS BUILT, 300 percent: a banner part down", now.cut(f'break+{k}', cx, cy, CLOSE, ZOOM), []), (f"end+{k}, BARE (the wall's painter off), 300 percent", bare.cut(f'break+{k}', cx, cy, CLOSE, ZOOM), [])]
        assert not np.array_equal(np.asarray(pair[0][1]), np.asarray(pair[1][1])), (win, 'the two panels are equal')
        out.append((f"{WINDOWS[win]}: A BANNER PART DOWN beside the bare still, 300 percent", [pair]))
        wide = max(sum(pic.width for _, pic, _ in r) + 14 * (len(r) - 1) for _, rows in out for r in rows)
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        for heading, _ in out: assert probe.textlength(heading, font=p25.font(23, True)) <= wide, (win, 'a heading is cut', heading)
        return out

    for old in os.listdir(p35.OUT):
        if 'forty-first sheet, added page' in old: os.remove(os.path.join(p35.OUT, old))
    for i, win in enumerate(WINDOWS):
        title = f"Dusk Knight - Working - The ring's banners fall with their stakes as the game lays them, main c2535c66 - forty-first sheet, added page {i + 3}"
        p35.page(title, under, legend if i == 0 else short(f"{WINDOWS[win]}."), blocks(win), title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'forty-first-sheet-added.json'), 'w'), indent=1)
    for w in WINDOWS: print(said(w))


if __name__ == '__main__':
    main()
