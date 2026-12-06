"""The forty-third sheet: THE RING'S WALL WHERE A RUNNER GETS AWAY, AS THE GAME LAYS IT WITH THE SCENE'S FADE AT EVERY END
OF A RING (the forty-first sheet's fault 1, "where a Runner gets away the wall is gone at one tick"; the lead's ruling
of Dec 5, 2026, 5:23 PM MT: "THE POP AT AN ESCAPE IS A FAULT against kit/addenda/012 rule 10 ..., and YES your pick: the
scene begins the rings fade at every end of a ring (the rules event ringFell), not at bossKilled alone"; the scene
builder's word of 5:35 PM MT: built on agent/scene-t50 49d3498c, "your sheet 41 made again on this sha (or on the main
that holds it) is the picture's proof").

  node tests/world/floors/dev/ring-game-still.mjs --windows wide,phoneUpright --subject runner --death --before 14860 --every 6 --packed --out out/work/floors/esc2-now
  node tests/world/floors/dev/ring-game-still.mjs --windows wide,phoneUpright --subject runner --death --before 14860 --every 6 --packed --bare --out out/work/floors/esc2-bare
  python3 assets-src/walls-la1/proof43.py "<a fresh eye would fault>" "<what is seen>"

The stills are the GAME'S, as the forty-first sheet's (proof41.py): the page's own ride of the real rules, no
committed replay; the rules lock the ring and end the fight, the scene lists the wall's item, the game's own painter
lays it (src/world/floors/ring-wall.ts); the page lays nothing and for the BARE stills alone switches the wall's
painter off. This script changes no pixel of a still but the 300 percent panels' tripling (nearest pixel) and the
JPEG's own loss.

IT PROVES BEFORE IT WRITES, for each window:
  - the two rides are one at every still (the rules' ring and fight, the view, the shake; the same painter's file);
  - THE RUNNER GOT AWAY (the rules' own list of the bosses' deaths holds no tick for this fight: asserted);
  - WHAT THE GAME LAID OF THE WALL IS READ BACK FROM THE DRAWN PICTURE: the px of a still that differ from the bare
    still of the same tick, none farther from the ring's line as the rules held it than proof41's REACH (asserted);
  - ONE TICK BEFORE THE END the wall stands (asserted: the still's tick is the end's less one, the ring locked,
    some px differ);
  - NO POP: at the end's tick and at every still before the band's fade has run SOME PX OF THE WALL DIFFER
    (asserted) [WAS, the forty-first sheet, MEASURED there on main c2535c66 with my branch: 0 px from the end's
    tick, read here from proof/forty-first-sheet.json and asserted to be so]; at the end's tick the px that differ
    are no fewer than HOLD of those one tick before (asserted: the wall does not go at one tick);
  - THE WALL FADES: how far the px stand from the bare still (the mean of their greatest difference of 255) is said
    still by still; the last still before the fade has run stands nearer the bare one than the first (asserted);
  - from the tick the fade has run the still is equal to the bare one px for px (asserted).
It writes proof/forty-third-sheet.json beside the pages."""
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
NOW, BARE = 'out/work/floors/esc3-now', 'out/work/floors/esc3-bare'
MODEL = p41.MODEL
# AGAIN (the lead's order of Dec 5, 2026: "again on the main that holds the scenes fade when that lands (T50)"): the first
# making stood on a merge on my machine of my branch (1f75382d) with the scene's (1de7166e) over main c2535c66; its pages
# stay beside these. MAIN is the landing of round T50, which holds the scene's fade.
MAIN = '06f459f606e86668a4520d2e1f8d8023a53359e4'
FIRST = 'forty-third-sheet.json'
# The script's own, none a number of the game.
HOLD = 0.8                         # of the px one tick before the end
SHOWN = (0, 6, 12, 18, 24, 36, 42, 48)
A_ROW = {'wide': 5, 'phoneUpright': 3}
CLOSE_AT = 12
CLOSE = (1.6, 0.8, 1.6, 1.6)      # L about the tripled panels' place: the stakes stand on the near side of the line
CLOSE_ALONG = 2.6                 # L along the ring's line from the panels' place, to the left, where the stakes stand
ZOOM = 3


def main():
    fault, seen = sys.argv[1], sys.argv[2]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    was = json.load(open(os.path.join(p35.OUT, 'forty-first-sheet.json')))
    numbers = {'made': 'python3 assets-src/walls-la1/proof43.py', 'tree': here, 'main': MAIN, 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rides = {}
    for win in WINDOWS:
        now, bare = rides[win] = (p41.Ride(NOW, 'runner', win), p41.Ride(BARE, 'runner', win))
        assert now.facts['tree'] == bare.facts['tree'] and now.facts['seed'] == bare.facts['seed'] and now.facts['painter'] == bare.facts['painter']
        assert sorted(now.rows) == sorted(bare.rows), (win, 'the two rides hold other stills')
        for key in now.rows:
            fa, fb = now.rows[key], bare.rows[key]
            for q in ('ring', 'fight', 'view'): assert fa[q] == fb[q], (win, key, q, 'the two rides are not one')
            assert fa['counts']['shake'] == fb['counts']['shake'] and fa['painterOwn'] is True and fb['painterOwn'] is False
        stands = now.rows['rise+120']
        ring = stands['ring']
        ends = sorted((f for k, f in now.rows.items() if k.startswith('break+')), key=lambda f: f['broke'])
        fade, ended = ends[0]['fade'], ends[0]['diedAt']
        assert ends[0]['fight']['ended'][-1] == 'got away' and stands['fight']['ended'] == ends[0]['fight']['ended'][:-1], (win, 'the fight ended another way', ends[0]['fight']['ended'])
        s = numbers['windows'][win] = {'level': stands['level'], 'the_fight': stands['fight']['stage'], 'stills': len(now.rows), 'the_ring_as_the_rules_held_it': {q: ring[q] for q in ('x', 'y', 'r')}, 'the_fight_ended_at_tick': ended,
                                       'how_it_ended_by_the_rules_own_list': 'got away', 'the_bands_fade_ticks': fade, 'the_wall_standing': p41.read(now, bare, 'rise+120', ring), 'after_the_fights_end': {}}
        last = now.rows['before1']
        assert last['fight']['tick'] == ended - 1 and last['ring'] is not None and last['ring']['locked'] is True, (win, 'the still before the end is not one tick before it', last['fight']['tick'], ended)
        s['one_tick_before_the_end'] = p41.read(now, bare, 'before1', ring)
        before1 = s['one_tick_before_the_end']['px_that_differ_from_the_bare_still']
        assert before1 > 0, (win, 'no wall stands the tick before the end')
        for f in ends: s['after_the_fights_end'][f"+{f['broke']}"] = p41.read(now, bare, f"break+{f['broke']}", ring)
        got = {int(k): r['px_that_differ_from_the_bare_still'] for k, r in s['after_the_fights_end'].items()}
        before = sorted(k for k in got if k < fade)
        assert before and before[0] == 0 and all(got[k] > 0 for k in before), (win, 'a still of the break equals the bare one', got)
        assert got[0] >= HOLD * before1, (win, 'the wall goes at one tick', got[0], before1)
        after = [k for k in got if k >= fade]
        assert after and all(got[k] == 0 for k in after), (win, 'something of the wall is laid after the fade has run', got)
        far = [s['after_the_fights_end'][f'+{k}']['the_mean_of_the_px_greatest_difference_of_255'] for k in before]
        assert far[-1] < far[0], (win, 'the wall does not fade', far)
        w0 = was['windows'][win]['runner']
        assert w0['how_it_ended_by_the_rules_own_list'] == 'got away' and not any(r['px_that_differ_from_the_bare_still'] for r in w0['after_the_fights_end'].values()), (win, 'the forty-first sheet does not say what this one says it said')
        s['was_on_the_forty_first_sheet'] = {'tree': was['tree'], 'the_fight_ended_at_tick': w0['the_fight_ended_at_tick'], 'one_tick_before_the_end_px': w0['one_tick_before_the_end']['px_that_differ_from_the_bare_still'], 'after_the_fights_end_px': {k: r['px_that_differ_from_the_bare_still'] for k, r in w0['after_the_fights_end'].items()}}
        r0 = ends[0]['fight']['rider']
        dx, dy = r0['x'] - ring['x'], r0['y'] - ring['y']
        n = float(np.hypot(dx, dy)) or 1.0
        s['the_panels_place'] = {'x': ring['x'] + dx / n * ring['r'], 'y': ring['y'] + dy / n * ring['r'], 'the_knight_from_the_rings_middle_L': round(n, 2)}
        turns = [(ring['x'] + ring['r'] * float(np.cos(t)), ring['y'] + ring['r'] * float(np.sin(t))) for t in (float(np.arctan2(dy, dx)) + q * CLOSE_ALONG / ring['r'] for q in (-1, 1))]
        cx, cy = min(turns)
        s['the_tripled_panels_place'] = {'x': cx, 'y': cy, 'along_the_rings_line_from_the_panels_place_L': CLOSE_ALONG}
    os.makedirs('/tmp/g/p43', exist_ok=True)
    json.dump(numbers, open('/tmp/g/p43/numbers.json', 'w'), indent=1)

    def said(win):
        r = numbers['windows'][win]
        w0 = r['was_on_the_forty_first_sheet']
        return (f"{WINDOWS[win]} ({r['level']}, {r['the_fight']}; the ring {r['the_ring_as_the_rules_held_it']['r']} L; the fight ended at tick {r['the_fight_ended_at_tick']}, the Runner GOT AWAY by the rules' own list; the band's fade {r['the_bands_fade_ticks']} ticks): the two rides are one at all {r['stills']} stills. "
                f"The wall standing: {r['the_wall_standing']['px_that_differ_from_the_bare_still']:,} px differ from the bare still; ONE TICK BEFORE THE END (the ring locked): {r['one_tick_before_the_end']['px_that_differ_from_the_bare_still']:,} px. AFTER THE END, the px that differ and how far they stand from the bare still, of 255: "
                + '; '.join(f"{k} {q['px_that_differ_from_the_bare_still']:,} px" + (f", {q['the_mean_of_the_px_greatest_difference_of_255']}" if q['px_that_differ_from_the_bare_still'] else ': EQUAL to the bare still px for px') for k, q in r['after_the_fights_end'].items())
                + f". NO POP: the wall stands on at the end's tick, breaks and FADES, and from the tick the fade has run nothing of it is laid. WAS (the forty-first sheet, the fight ended at tick {w0['the_fight_ended_at_tick']}): {w0['one_tick_before_the_end_px']:,} px one tick before the end, then "
                + ', '.join(f"{k} {v} px" for k, v in w0['after_the_fights_end_px'].items()) + ".")

    f0 = rides['wide'][0].facts
    assert p25.git('merge-base', '--is-ancestor', MAIN, f0['tree']).returncode == 0, 'the stills\' tree does not hold the main named'
    first = json.load(open(os.path.join(p35.OUT, FIRST)))
    numbers['the_first_making'] = {'tree_of_its_script': first['tree'], 'the_fight_ended_at_tick': {w: first['windows'][w]['the_fight_ended_at_tick'] for w in WINDOWS}}
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "THE FORTY-THIRD SHEET MADE AGAIN ON THE MAIN THAT HOLDS THE SCENE'S FADE (the lead's order: \"again on the main that holds the scenes fade when that lands (T50)\"; the first making stood on a merge on my machine and its pages stay beside these): a Runner that gets away (LA1.6, the Fox Plunder-Rider). The scene begins the ring's fade at every end of a ring (the rules' event `ringFell`; the lead's ruling of Dec 5, 2026, 5:23 PM MT; landed with round T50), "
         "listing the ring and its wall in the form `dead` over the band's fade at the place the ring had; my painter breaks the wall as at a boss's death (the stakes fall, lie and fade; the banners come down, f35dc3a3). No line of mine moved for this sheet. "
         "The plan: kit/addenda/012-sizes-and-lengths.md, rule 10: \"The ring breaks into `runner.escape_gem_count` gems. They lie on the circle where the ring's wall stood\". WAS: the forty-first sheet's page 1 and 2 (nothing of the wall from the end's tick); no still of WAS is on these pages. No take was made."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE WALL'S PICTURES (the stakes, the banners, the gate, what lies) ARE CUT BY SCRIPT (assets-src/walls-la1/make.py) FROM TAKES, generated, model {MODEL}; the takes' bytes are untouched; of the walls' takes 12 made, 12 kept as working pictures, 0 approved. "
         "BY CODE: the break and the fade (src/world/floors/ring-wall.ts). The floor, the knight, the gems, the marks and the band are the game's; THE RUNNER IS A STAND-IN where he is seen."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {f0['tree']} (branch agent/world-floors, pushed; main {MAIN} is in it by a merge: the landing of round T50, later than the 9:28 PM main of Dec 4; the data starts the view at {p25.setting('field_zoom_start')} there). "
         f"This script ran on the tree {here}. THE WALL IS LAID BY THE GAME; the page lays nothing (in the BARE ride alone it switches the wall's painter off). THE STILLS RIDE NO COMMITTED REPLAY: the page's own ride of the real rules by inputs alone, seed {f0['seed']}, the cap row `computer`, "
         f"the knight kept alive by the rules' own test switch, riding at the Runner until the rules hold no fight. Each still is drawn at the whole tick by the page's own scene (alpha 1, not window.game.draw()). {f0['browser']}, {f0['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "What the game laid of the wall is read back from the DRAWN picture: the px of a still that differ from the bare still of the same tick. " + ' '.join(said(w) for w in WINDOWS)),
        ('THE MARGINS', "No tick is drawn in a margin. Every panel of a window is cut about one place: the place on the ring's line nearest the knight at the tick the fight ended, and is the still itself at 100 percent, not scaled, but the tripled row, nearest px, which is cut about the place " + str(CLOSE_ALONG) + " L along the ring's line to the left of it, where the stakes stand. "
         "The camera may move after a fight's end (the game's own): where a panel is short the window ends there. `end+N`: N ticks after the tick the rules held no fight any more."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved."
    short = lambda what: [('THIS PAGE', what + f" The faults, the legend and the proof stand on page 1. The wall's pictures are cut by script from takes (model {MODEL}; of the walls' takes 12 made, 12 kept working, 0 approved). "
                           f"The stills' tree {f0['tree']} (branch agent/world-floors; main {MAIN[:8]} is in it). The wall is laid by the game. Every panel is the still at 100 percent but the tripled row.")]

    def blocks(win):
        now, bare = rides[win]
        s = numbers['windows'][win]
        at = s['the_panels_place']
        q = s['one_tick_before_the_end']
        row = [(f"ONE TICK BEFORE THE END: {q['px_that_differ_from_the_bare_still']:,} px of the wall, {q['the_mean_of_the_px_greatest_difference_of_255']} of 255 from the bare still", now.cut('before1', at['x'], at['y'], p41.PANEL), [])]
        for k in SHOWN:
            q = s['after_the_fights_end'][f'+{k}']
            row.append((f"end+{k}: " + (f"{q['px_that_differ_from_the_bare_still']:,} px of the wall, {q['the_mean_of_the_px_greatest_difference_of_255']} of 255 from the bare still" if q['px_that_differ_from_the_bare_still'] else "EQUAL to the bare still px for px"), now.cut(f'break+{k}', at['x'], at['y'], p41.PANEL), []))
        n = A_ROW[win]
        out = [(f"{WINDOWS[win]}: A RUNNER GOT AWAY: the wall breaks and fades, 100 percent", [row[i:i + n] for i in range(0, len(row), n)])]
        key = f'break+{CLOSE_AT}'
        near = s['the_tripled_panels_place']
        pair = [(f"end+{CLOSE_AT}, AS BUILT, 300 percent", now.cut(key, near['x'], near['y'], CLOSE, ZOOM), []), (f"end+{CLOSE_AT}, BARE (the wall's painter off), 300 percent", bare.cut(key, near['x'], near['y'], CLOSE, ZOOM), [])]
        assert not np.array_equal(np.asarray(pair[0][1]), np.asarray(pair[1][1])), (win, 'the two panels are equal')
        out.append((f"{WINDOWS[win]}: THE BREAK beside the bare still, 300 percent", [pair]))
        wide = max(sum(pic.width for _, pic, _ in r) + 14 * (len(r) - 1) for _, rows in out for r in rows)
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        for heading, _ in out: assert probe.textlength(heading, font=p25.font(23, True)) <= wide, (win, 'a heading is cut', heading)
        return out

    for old in os.listdir(p35.OUT):
        if 'forty-third sheet again' in old: os.remove(os.path.join(p35.OUT, old))
    pages = [('wide', blocks('wide')), ('phoneUpright', blocks('phoneUpright'))]
    for i, (win, blks) in enumerate(pages):
        title = f"Dusk Knight - Working - The ring's wall where a Runner gets away breaks and fades, laid by the game, main {MAIN[:8]} - forty-third sheet again, page {i + 1} of {len(pages)}"
        p35.page(title, under, legend if i == 0 else short(f"{WINDOWS[win]}."), blks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'forty-third-sheet-again.json'), 'w'), indent=1)
    for w in WINDOWS: print(said(w))


if __name__ == '__main__':
    main()
