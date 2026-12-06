"""The forty-first sheet: THE RING'S WALL BREAKING AT THE BOSS'S DEATH AS THE GAME LAYS IT, AND WHAT THE GAME LAYS WHERE A
RUNNER'S FIGHT ENDS (the row kept open since the thirty-eighth sheet: "the ring's break at the boss's death laid by the
game"; the plan, game-plan/ENEMIES-bosses.md l.86: "When the boss dies the wall breaks apart into experience gems that
scatter inward ... and the band fades").

  node tests/world/floors/dev/ring-game-still.mjs --windows wide,phoneUpright --subject boss --death --every 6 --packed --out out/work/floors/break-now
  node tests/world/floors/dev/ring-game-still.mjs --windows wide,phoneUpright --subject boss --death --every 6 --packed --bare --out out/work/floors/break-bare
  node tests/world/floors/dev/ring-game-still.mjs --windows wide,phoneUpright --subject runner --death --before 14860 --every 12 --packed --out out/work/floors/esc-now
  node tests/world/floors/dev/ring-game-still.mjs --windows wide,phoneUpright --subject runner --death --before 14860 --every 12 --packed --bare --out out/work/floors/esc-bare
(`--before`: the tick an earlier ride of the same seed said the Runner's fight ended at; from a little before it the
ride goes tick by tick, holds each tick's still and writes the last held when the fight ends. This script asserts
that still stands one tick before the end of THIS ride.)
  python3 assets-src/walls-la1/proof41.py "<a fresh eye would fault>" "<what is seen>"

The stills are the GAME'S: the build's own scene shown a run of the real rules ridden by the page's own rider (no
committed replay); the rules lock the ring and end the fight, the scene lists the wall's item, the game's own painter
lays it (src/world/floors/ring-wall.ts); the page lays nothing, and for the BARE stills alone it switches the wall's
painter off. The two rides of a subject are one ride. This script changes no pixel of a still but the 300 percent
panels' tripling (nearest pixel) and the JPEG's own loss (quality 92). The stills' names say `break+N`: N ticks after
the tick the rules held no fight any more, however the fight ended.

IT PROVES BEFORE IT WRITES, for each window and each subject:
  - the two rides are one: at every still the rules' ring and fight, the view and the shake are the same, and the two
    served the same painter's file (its sha256 in each ride's FACTS);
  - WHAT THE GAME LAID OF THE WALL IS READ BACK FROM THE DRAWN PICTURE: the px of a still that differ from the bare
    still of the same tick; how far each stands from the ring's line as the rules held it (the view and the shake of
    the still, the scene's state, STATED) is measured, and none lies farther from it than REACH (asserted);
  - THE STANDING WALL: some px differ (asserted);
  - HOW THE FIGHT ENDED is read from the rules' own list in the still's facts (the stats' ticks of the bosses'
    deaths: a tick for a boss killed, no tick for one that got away): asserted, the boss KILLED, the Runner GOT AWAY;
  - THE BOSS'S DEATH: at every still before the band's fade has run some px differ (asserted); how far they stand
    from the bare still (the mean of the px' greatest difference of 255) is said still by still, and the sheet says
    the wall FADES: asserted, the last such still nearer the bare one than the first; from the tick the fade has run
    the still is equal to the bare one px for px (asserted);
  - THE RUNNER GOT AWAY: ONE TICK BEFORE THE END the wall stands (asserted: the still's tick is the end's less
    one, the rules hold the ring locked, some px differ); the sheet says the game lays NOTHING of the wall from the tick the fight ends:
    asserted, every such still equal to the bare one px for px.
It writes proof/forty-first-sheet.json beside the pages."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402

WINDOWS = {'wide': 'THE WIDE WINDOW 1920x1080', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
RIDES = {'boss': ('out/work/floors/break-now', 'out/work/floors/break-bare'), 'runner': ('out/work/floors/esc-now', 'out/work/floors/esc-bare')}
MODEL = 'gpt_image_2_6_sunburst'
ZOOM = 3
# The script's own, none a number of the game, in L about a place on the ring's line (left, up, right, down).
PANEL = (4.0, 3.2, 4.0, 1.8)
CLOSE = (1.6, 1.5, 1.6, 0.7)
REACH = 3.0                       # L: no px of the wall lies farther from the ring's line
SHOWN = {'boss': (0, 12, 24, 36, 42, 48), 'runner': (0, 12, 24)}
CLOSE_AT = 24                     # the tick after the death the tripled panels show
MAIN = 'c2535c667522c30a533a7c697ab913909764f26d'


class Ride:
    """The stills of one ride in one window, by their name's last word (`rise+120`, `break+12`)."""
    def __init__(self, folder, subject, win):
        self.facts = json.load(open(os.path.join(ROOT, folder, f'FACTS-{subject}-top.json')))
        self.rows = {f['file'].rsplit('-', 1)[1][:-4]: f for f in self.facts['stills'] if f['window'] == win}
        assert self.rows, (folder, win)
        self.pics = {}

    def pic(self, key):
        if key not in self.pics: self.pics[key] = np.asarray(Image.open(os.path.join(ROOT, self.rows[key]['file'])).convert('RGB')).astype(np.int16)
        return self.pics[key]

    def px(self, key, x, y):
        f = self.rows[key]
        v, s = f['view'], f['counts']['shake']
        dx, dy = (x - v['x'] - s['x']) * v['pxPerL'], (y - v['y'] - s['y']) * v['pxPerL']
        c, n = np.cos(s['roll']), np.sin(s['roll'])
        return f['width'] / 2 + dx * c - dy * n, f['height'] / 2 + dx * n + dy * c

    def cut(self, key, x, y, reach, zoom=1):
        p = self.pic(key)
        x0, y0 = self.px(key, x - reach[0], y - reach[1])
        x1, y1 = self.px(key, x + reach[2], y + reach[3])
        a0, b0, a1, b1 = max(0, int(round(x0))), max(0, int(round(y0))), min(p.shape[1], int(round(x1))), min(p.shape[0], int(round(y1)))
        assert a1 - a0 > 8 and b1 - b0 > 8, ('the panel lies outside the window', key)
        im = Image.fromarray(p[b0:b1, a0:a1].astype(np.uint8))
        return im if zoom == 1 else im.resize((im.width * zoom, im.height * zoom), Image.NEAREST)


def read(now, bare, key, ring):
    """What the game laid of the wall at a still: the px that differ from the bare still; how far they stand from
    the bare still and from the ring's line."""
    d = np.abs(now.pic(key) - bare.pic(key)).max(axis=2)
    on = d > 0
    out = {'px_that_differ_from_the_bare_still': int(on.sum()), 'px_per_L': round(now.rows[key]['view']['pxPerL'], 3)}
    if on.any():
        ys, xs = np.nonzero(on)
        cx, cy = now.px(key, ring['x'], ring['y'])
        off = np.hypot(xs - cx, ys - cy) / now.rows[key]['view']['pxPerL'] - ring['r']
        assert float(np.abs(off).max()) <= REACH, (key, 'a px that differs lies off the ring', float(off.min()), float(off.max()))
        out.update({'the_mean_of_the_px_greatest_difference_of_255': round(float(d[on].mean()), 1), 'from_the_rings_line_L': [round(float(off.min()), 2), round(float(off.max()), 2)]})
    return out


def main():
    fault, seen = sys.argv[1], sys.argv[2]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    numbers = {'made': 'python3 assets-src/walls-la1/proof41.py', 'tree': here, 'main': MAIN, 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rides = {}
    for win in WINDOWS:
        w = numbers['windows'][win] = {}
        for subject, (a, b) in RIDES.items():
            now, bare = rides[win, subject] = (Ride(a, subject, win), Ride(b, subject, win))
            assert now.facts['tree'] == bare.facts['tree'] and now.facts['seed'] == bare.facts['seed'] and now.facts['painter'] == bare.facts['painter']
            assert sorted(now.rows) == sorted(bare.rows), (win, subject, 'the two rides hold other stills')
            for key in now.rows:
                fa, fb = now.rows[key], bare.rows[key]
                for q in ('ring', 'fight', 'view'): assert fa[q] == fb[q], (win, subject, key, q, 'the two rides are not one')
                assert fa['counts']['shake'] == fb['counts']['shake'] and fa['painterOwn'] is True and fb['painterOwn'] is False
            stands = now.rows['rise+120']
            ring = stands['ring']
            ends = sorted((f for k, f in now.rows.items() if k.startswith('break+')), key=lambda f: f['broke'])
            fade, ended = ends[0]['fade'], ends[0]['diedAt']
            how = ends[0]['fight']['ended'][-1]
            assert how == {'boss': 'killed', 'runner': 'got away'}[subject] and stands['fight']['ended'] == ends[0]['fight']['ended'][:-1], (win, subject, 'the fight ended another way', ends[0]['fight']['ended'])
            s = w[subject] = {'level': stands['level'], 'the_fight': stands['fight']['stage'], 'stills': len(now.rows), 'the_ring_as_the_rules_held_it': {q: ring[q] for q in ('x', 'y', 'r')}, 'the_fight_ended_at_tick': ended, 'how_it_ended_by_the_rules_own_list': how, 'the_bands_fade_ticks': fade,
                              'the_wall_standing': read(now, bare, 'rise+120', ring), 'after_the_fights_end': {}}
            assert s['the_wall_standing']['px_that_differ_from_the_bare_still'] > 0, (win, subject, 'no wall stands')
            for f in ends:
                s['after_the_fights_end'][f"+{f['broke']}"] = read(now, bare, f"break+{f['broke']}", ring)
            got = {int(k): r['px_that_differ_from_the_bare_still'] for k, r in s['after_the_fights_end'].items()}
            if subject == 'boss':
                before = [k for k in got if k < fade]
                assert before and all(got[k] > 0 for k in before), (win, 'a still of the break equals the bare one', got)
                assert all(got[k] == 0 for k in got if k >= fade), (win, 'something of the wall is laid after the fade has run', got)
                far = [s['after_the_fights_end'][f'+{k}']['the_mean_of_the_px_greatest_difference_of_255'] for k in sorted(before)]
                assert far[-1] < far[0], (win, 'the wall does not fade', far)
            else:
                last = now.rows['before1']
                assert last['fight']['tick'] == ended - 1 and last['ring'] is not None and last['ring']['locked'] is True, (win, 'the still before the end is not one tick before it', last['fight']['tick'], ended)
                s['one_tick_before_the_end'] = read(now, bare, 'before1', ring)
                assert s['one_tick_before_the_end']['px_that_differ_from_the_bare_still'] > 0, (win, 'no wall stands the tick before the end')
                assert not any(got.values()), (win, 'the game lays something of the wall where the Runner got away', got)
            # Where the panels are cut: the place on the ring's line nearest the knight at the fight's end.
            r0 = ends[0]['fight']['rider']
            dx, dy = r0['x'] - ring['x'], r0['y'] - ring['y']
            n = float(np.hypot(dx, dy)) or 1.0
            s['the_panels_place'] = {'x': ring['x'] + dx / n * ring['r'], 'y': ring['y'] + dy / n * ring['r'], 'the_knight_from_the_rings_middle_L': round(n, 2)}
    os.makedirs('/tmp/g/p41', exist_ok=True)
    json.dump(numbers, open('/tmp/g/p41/numbers.json', 'w'), indent=1)

    def said(win):
        b, r = numbers['windows'][win]['boss'], numbers['windows'][win]['runner']
        fade = b['the_bands_fade_ticks']
        st = b['the_wall_standing']
        return (f"{WINDOWS[win]}. THE BOSS ({b['level']}, {b['the_fight']}; the ring {b['the_ring_as_the_rules_held_it']['r']} L; the fight ended at tick {b['the_fight_ended_at_tick']}, the boss KILLED by the rules' own list; the band's fade {fade} ticks): the two rides are one at all {b['stills']} stills. "
                f"The wall standing: {st['px_that_differ_from_the_bare_still']:,} px differ from the bare still, from {st['from_the_rings_line_L'][0]} to {st['from_the_rings_line_L'][1]} L of the ring's line. AFTER THE DEATH, the px that differ and how far they stand from the bare still, of 255: "
                + '; '.join(f"{k} {q['px_that_differ_from_the_bare_still']:,} px" + (f", {q['the_mean_of_the_px_greatest_difference_of_255']}" if q['px_that_differ_from_the_bare_still'] else ': EQUAL to the bare still px for px') for k, q in b['after_the_fights_end'].items())
                + f". THE WALL FADES and from the tick the fade has run nothing of it is laid. THE RUNNER ({r['level']}, {r['the_fight']}; the ring {r['the_ring_as_the_rules_held_it']['r']} L; the fight ended at tick {r['the_fight_ended_at_tick']}, the Runner GOT AWAY by the rules' own list): the two rides are one at all {r['stills']} stills. "
                f"The wall standing: {r['the_wall_standing']['px_that_differ_from_the_bare_still']:,} px differ; ONE TICK BEFORE THE END (the ring locked): {r['one_tick_before_the_end']['px_that_differ_from_the_bare_still']:,} px differ. FROM THE TICK THE FIGHT ENDS: " + ', '.join(f"{k} {q['px_that_differ_from_the_bare_still']} px" for k, q in r['after_the_fights_end'].items())
                + ": every still EQUAL to the bare one px for px: the game lays nothing of the wall, no break and no fade.")

    fb, fr = rides['wide', 'boss'][0].facts, rides['wide', 'runner'][0].facts
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "THE RING'S WALL AT THE END OF A FIGHT, AS THE GAME LAYS IT, AS BUILT. Above: a boss killed (LA1.3, the Siege-Breaker Ogre): the scene lists the ring in the form `dead` over the band's fade and my painter breaks the wall (the stakes fall, lie and fade; the banners go). "
         "Below: a Runner that gets away (LA1.6, the Fox Plunder-Rider): from the tick the fight ends nothing of the wall is laid. The plan: game-plan/ENEMIES-bosses.md l.86, \"When the boss dies the wall breaks apart into experience gems that scatter inward ... and the band fades\"; "
         "kit/addenda/012-sizes-and-lengths.md, rule 10, of a Runner that gets away: \"The ring breaks into `runner.escape_gem_count` gems. They lie on the circle where the ring's wall stood\". Nothing here is a cure: every panel is the game as main and my branch hold it. No take was made."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE WALL'S PICTURES (the stakes, the banners, what lies) ARE CUT BY SCRIPT (assets-src/walls-la1/make.py) FROM TAKES, generated, model {MODEL}; the takes' bytes are untouched; of the walls' takes 12 made, 12 kept as working pictures, 0 approved. "
         "BY CODE: the rise, the break and the fade (src/world/floors/ring-wall.ts). The floor, the knight, the pickups, the marks and the band are the game's; THE BOSSES ARE STAND-INS where they are seen."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {fb['tree']} (agent/world-floors; it holds main {MAIN}, which is later than the 9:28 PM main of Dec 4); the Runner's on {fr['tree']}. This script ran on the tree {here}. "
         f"THE WALL IS LAID BY THE GAME: the rules lock the ring and end the fight, the scene lists the item, the game's own painter lays it; the page lays nothing (in the BARE rides alone it switches the wall's painter off). THE STILLS RIDE NO COMMITTED REPLAY: the page's own ride of the real rules by inputs alone, seed {fb['seed']}, "
         f"the cap row `computer`, the knight kept alive by the rules' own test switch, riding at the boss until the rules hold no fight. Each still is drawn at the whole tick by the page's own scene (alpha 1, not window.game.draw()). {fb['browser']}, {fb['drawing']}. "
         "HOW EACH FIGHT ENDED IS READ FROM THE RULES' OWN LIST (the stats' ticks of the bosses' deaths), MEASURED: the Ogre killed, the Fox got away. STATED, from the code on this tree: a boss or a Runner that is killed is told by the event `bossKilled` (src/sim/boss/index.ts, `die`), "
         "and the scene begins the ring's fade at that event alone (src/scenes/level/model.ts l.963 and l.964); a Runner that gets away is told by `bossEscaped` and `ringFell` (`leave`), which the scene reads nowhere, while the sound does (src/sound/signals.ts l.335 to l.339)."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "What the game laid of the wall is read back from the DRAWN picture: the px of a still that differ from the bare still of the same tick. " + ' '.join(said(w) for w in WINDOWS)),
        ('THE MARGINS', "No tick is drawn in a margin. Every panel of a row is cut about one place: the place on the ring's line nearest the knight at the tick the fight ended, and is the still itself at 100 percent, not scaled, but the tripled row, nearest px. "
         "The camera moves and closes in after a death (the game's own): the panels of a row are not all one size, and where a panel is short the window ends there. `end+N`: N ticks after the tick the rules held no fight any more; the wall standing is the still 120 ticks after the lock (measured, not shown)."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved."
    short = lambda what: [('THIS PAGE', what + f" The faults, the legend and the proof stand on page 1. The wall's pictures are cut by script from takes (model {MODEL}; of the walls' takes 12 made, 12 kept working, 0 approved). "
                           f"The stills' tree {fb['tree']} (agent/world-floors; it holds main {MAIN[:8]}). The wall is laid by the game. Every panel is the still at 100 percent but the tripled row.")]

    def blocks(win):
        out = []
        for subject, word in (('boss', "A BOSS KILLED: the wall breaks and fades"), ('runner', "A RUNNER GOT AWAY: the wall stands, and one tick on nothing of it is laid")):
            now, bare = rides[win, subject]
            s = numbers['windows'][win][subject]
            at = s['the_panels_place']
            row = []
            for k in SHOWN[subject]:
                q = s['after_the_fights_end'][f'+{k}']
                row.append((f"end+{k}: " + (f"{q['px_that_differ_from_the_bare_still']:,} px of the wall, {q['the_mean_of_the_px_greatest_difference_of_255']} of 255 from the bare still" if q['px_that_differ_from_the_bare_still'] else "EQUAL to the bare still px for px"), now.cut(f'break+{k}', at['x'], at['y'], PANEL), []))
            if subject == 'runner':
                q = s['one_tick_before_the_end']
                row.insert(0, (f"ONE TICK BEFORE THE END: {q['px_that_differ_from_the_bare_still']:,} px of the wall, {q['the_mean_of_the_px_greatest_difference_of_255']} of 255 from the bare still", now.cut('before1', at['x'], at['y'], PANEL), []))
            half = (len(row) + 1) // 2 if len(row) > 4 else len(row)
            out.append((f"{WINDOWS[win]}: {word}, 100 percent", [row[:half], row[half:]] if half < len(row) else [row]))
            if subject == 'boss':
                key = f'break+{CLOSE_AT}'
                pair = [(f"end+{CLOSE_AT}, AS BUILT, 300 percent", now.cut(key, at['x'], at['y'], CLOSE, ZOOM), []), (f"end+{CLOSE_AT}, BARE (the wall's painter off), 300 percent", bare.cut(key, at['x'], at['y'], CLOSE, ZOOM), [])]
                assert not np.array_equal(np.asarray(pair[0][1]), np.asarray(pair[1][1])), (win, 'the two panels are equal')
                out.append((f"{WINDOWS[win]}: THE BREAK beside the bare still, 300 percent", [pair]))
        wide = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in out for row in rows)
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        for heading, _ in out: assert probe.textlength(heading, font=p25.font(23, True)) <= wide, (win, 'a heading is cut', heading)
        return out

    for old in os.listdir(p35.OUT):
        if 'forty-first sheet' in old: os.remove(os.path.join(p35.OUT, old))
    pages = [('wide', blocks('wide')), ('phoneUpright', blocks('phoneUpright'))]
    for i, (win, blks) in enumerate(pages):
        title = f"Dusk Knight - Working - The ring's wall at a fight's end laid by the game, a boss killed and a Runner got away, main c2535c66 - forty-first sheet, page {i + 1} of {len(pages)}"
        p35.page(title, under, legend if i == 0 else short(f"{WINDOWS[win]}."), blks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'forty-first-sheet.json'), 'w'), indent=1)
    for w in WINDOWS: print(said(w))


if __name__ == '__main__':
    main()
