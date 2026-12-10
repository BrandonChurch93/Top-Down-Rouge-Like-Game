"""The forty-fourth sheet: THE RING'S WALL AT A FIGHT'S END IN THE IPAD AND THE SIDEWAYS PHONE, AS THE GAME LAYS IT: a
boss killed (LA1.3) and a Runner that gets away (LA1.6), with the scene's fade at every end of a ring (the row kept
open on the sheets 38, 41 and 43: "the iPad and the sideways phone"; the lead, Dec 5, 2026, 7:06 PM MT: "Until then
your NOT DONE list in your order").

  node tests/world/floors/dev/ring-game-still.mjs --windows ipad,phoneSideways --subject boss --death --every 6 --packed --out out/work/floors/w2-boss-now
  node tests/world/floors/dev/ring-game-still.mjs --windows ipad,phoneSideways --subject runner --death --before 14860 --every 6 --packed --out out/work/floors/w2-esc-now
  and each again with --bare and --out out/work/floors/w2-boss-bare, out/work/floors/w2-esc-bare
  python3 assets-src/walls-la1/proof44.py "<a fresh eye would fault>" "<what is seen>"

The stills are the GAME'S, as the sheets 41 and 43 (proof41.py, proof43.py): the page's own ride of the real rules,
no committed replay; the rules lock the ring and end the fight, the scene lists the wall's item, the game's own
painter lays it (src/world/floors/ring-wall.ts); the page lays nothing and for the BARE stills alone switches the
wall's painter off. This script changes no pixel of a still but the 300 percent panels' tripling (nearest pixel) and
the JPEG's own loss.

IT PROVES BEFORE IT WRITES, for each window and each of the two fights:
  - the two rides are one at every still (the rules' ring and fight, the view, the shake; the same painter's file);
  - HOW THE FIGHT ENDED, from the rules' own list of the bosses' deaths: the boss KILLED, the Runner GOT AWAY (asserted);
  - WHAT THE GAME LAID OF THE WALL IS READ BACK FROM THE DRAWN PICTURE: the px of a still that differ from the bare
    still of the same tick, none farther from the ring's line as the rules held it than proof41's REACH (asserted);
  - the wall stands 120 ticks after the lock (asserted: some px differ);
  - THE RUNNER: one tick before the end the wall stands (asserted: the still's tick is the end's less one, the ring
    locked, some px differ), and at the end's tick the px that differ are no fewer than HOLD of those (asserted: no pop);
  - at the end's tick and at every still before the band's fade has run SOME PX OF THE WALL DIFFER (asserted);
  - THE WALL FADES: how far the px stand from the bare still (the mean of their greatest difference of 255) is said
    still by still; the last still before the fade has run stands nearer the bare one than the first (asserted);
  - from the tick the fade has run the still is equal to the bare one px for px (asserted);
  - each tripled pair (as built, bare) is not equal px for px (asserted).
It writes proof/forty-fourth-sheet.json beside the pages."""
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

WINDOWS = {'ipad': 'THE IPAD 2048x1536', 'phoneSideways': 'THE SIDEWAYS PHONE 2556x1179'}
RIDES = {'boss': ('out/work/floors/w2-boss-now', 'out/work/floors/w2-boss-bare'), 'runner': ('out/work/floors/w2-esc-now', 'out/work/floors/w2-esc-bare')}
WORD = {'boss': 'A BOSS KILLED', 'runner': 'A RUNNER GOT AWAY'}
HOW = {'boss': 'killed', 'runner': 'got away'}
MODEL = p41.MODEL
MAIN = p41.MAIN
MINE = '933cd5e9404758184356b76675dcde7704af2a90'
SCENE = '9a11eaa043413c7d50381f1fa7e5379c153f8b9d'
# The script's own, none a number of the game.
HOLD = 0.8                         # of the px one tick before the end
SHOWN = (0, 6, 12, 18, 24, 36, 42, 48)
A_ROW = 4
CLOSE_AT = 12
CLOSE = (1.6, 0.8, 1.6, 1.6)      # L about the tripled panels' place: the stakes stand on the near side of the line
CLOSE_ALONG = 2.6                 # L along the ring's line from the panels' place, to the left
ZOOM = 3


def main():
    fault, seen = sys.argv[1], sys.argv[2]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    numbers = {'made': 'python3 assets-src/walls-la1/proof44.py', 'tree': here, 'main': MAIN, 'mine': MINE, 'scene': SCENE, 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rides = {}
    for win in WINDOWS:
        w = numbers['windows'][win] = {}
        for subject, (a, b) in RIDES.items():
            now, bare = rides[win, subject] = (p41.Ride(a, subject, win), p41.Ride(b, subject, win))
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
            assert how == HOW[subject] and stands['fight']['ended'] == ends[0]['fight']['ended'][:-1], (win, subject, 'the fight ended another way', ends[0]['fight']['ended'])
            s = w[subject] = {'level': stands['level'], 'the_fight': stands['fight']['stage'], 'px_per_L': round(stands['view']['pxPerL'], 3), 'stills': len(now.rows), 'the_ring_as_the_rules_held_it': {q: ring[q] for q in ('x', 'y', 'r')}, 'the_fight_ended_at_tick': ended,
                              'how_it_ended_by_the_rules_own_list': how, 'the_bands_fade_ticks': fade, 'the_wall_standing': p41.read(now, bare, 'rise+120', ring), 'after_the_fights_end': {}}
            assert s['the_wall_standing']['px_that_differ_from_the_bare_still'] > 0, (win, subject, 'no wall stands')
            for f in ends: s['after_the_fights_end'][f"+{f['broke']}"] = p41.read(now, bare, f"break+{f['broke']}", ring)
            got = {int(k): r['px_that_differ_from_the_bare_still'] for k, r in s['after_the_fights_end'].items()}
            before = sorted(k for k in got if k < fade)
            assert before and before[0] == 0 and all(got[k] > 0 for k in before), (win, subject, 'a still of the break equals the bare one', got)
            after = [k for k in got if k >= fade]
            assert after and all(got[k] == 0 for k in after), (win, subject, 'something of the wall is laid after the fade has run', got)
            far = [s['after_the_fights_end'][f'+{k}']['the_mean_of_the_px_greatest_difference_of_255'] for k in before]
            assert far[-1] < far[0], (win, subject, 'the wall does not fade', far)
            if subject == 'runner':
                last = now.rows['before1']
                assert last['fight']['tick'] == ended - 1 and last['ring'] is not None and last['ring']['locked'] is True, (win, 'the still before the end is not one tick before it', last['fight']['tick'], ended)
                s['one_tick_before_the_end'] = p41.read(now, bare, 'before1', ring)
                before1 = s['one_tick_before_the_end']['px_that_differ_from_the_bare_still']
                assert before1 > 0 and got[0] >= HOLD * before1, (win, 'the wall goes at one tick', got[0], before1)
            r0 = ends[0]['fight']['rider']
            dx, dy = r0['x'] - ring['x'], r0['y'] - ring['y']
            n = float(np.hypot(dx, dy)) or 1.0
            s['the_panels_place'] = {'x': ring['x'] + dx / n * ring['r'], 'y': ring['y'] + dy / n * ring['r'], 'the_knight_from_the_rings_middle_L': round(n, 2)}
            turns = [(ring['x'] + ring['r'] * float(np.cos(t)), ring['y'] + ring['r'] * float(np.sin(t))) for t in (float(np.arctan2(dy, dx)) + q * CLOSE_ALONG / ring['r'] for q in (-1, 1))]
            cx, cy = min(turns)
            s['the_tripled_panels_place'] = {'x': cx, 'y': cy, 'along_the_rings_line_from_the_panels_place_L': CLOSE_ALONG}
    os.makedirs('/tmp/g/p44', exist_ok=True)
    json.dump(numbers, open('/tmp/g/p44/numbers.json', 'w'), indent=1)

    def said(win, subject):
        r = numbers['windows'][win][subject]
        end = {'boss': 'the boss KILLED', 'runner': 'the Runner GOT AWAY'}[subject]
        one = f" ONE TICK BEFORE THE END (the ring locked): {r['one_tick_before_the_end']['px_that_differ_from_the_bare_still']:,} px." if subject == 'runner' else ''
        return (f"{WINDOWS[win]}, {WORD[subject]} ({r['level']}, {r['the_fight']}; {r['px_per_L']} px a L; the ring {r['the_ring_as_the_rules_held_it']['r']} L; the fight ended at tick {r['the_fight_ended_at_tick']}, {end} by the rules' own list; the band's fade {r['the_bands_fade_ticks']} ticks): the two rides are one at all {r['stills']} stills. "
                f"The wall standing: {r['the_wall_standing']['px_that_differ_from_the_bare_still']:,} px differ from the bare still.{one} AFTER THE END, the px that differ and how far they stand from the bare still, of 255: "
                + '; '.join(f"{k} {q['px_that_differ_from_the_bare_still']:,} px" + (f", {q['the_mean_of_the_px_greatest_difference_of_255']}" if q['px_that_differ_from_the_bare_still'] else ': EQUAL to the bare still px for px') for k, q in r['after_the_fights_end'].items())
                + ". The wall stands on at the end's tick, breaks and FADES, and from the tick the fade has run nothing of it is laid.")

    f0 = rides['ipad', 'boss'][0].facts
    assert all(rides[k][0].facts['tree'] == f0['tree'] for k in rides), 'the rides are not of one tree'
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "THE RING'S WALL AT THE END OF A FIGHT IN THE TWO WINDOWS THE SHEETS 38, 41 AND 43 DID NOT SHOW: the iPad and the sideways phone. A boss killed (LA1.3, the Siege-Breaker Ogre) and a Runner that gets away (LA1.6, the Fox Plunder-Rider), as the game lays them, as built: "
         "the scene lists the ring and its wall in the form `dead` over the band's fade at every end of a ring (agent/scene-t50, the lead's ruling of Dec 5, 2026, 5:23 PM MT); my painter breaks the wall (the stakes fall, lie and fade; the banners come down, f35dc3a3). No line of mine moved for this sheet; nothing here is a cure. "
         "The plan: game-plan/ENEMIES-bosses.md l.86, \"When the boss dies the wall breaks apart into experience gems that scatter inward ... and the band fades\"; kit/addenda/012-sizes-and-lengths.md, rule 10: \"The ring breaks into `runner.escape_gem_count` gems. They lie on the circle where the ring's wall stood\". No take was made."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE WALL'S PICTURES (the stakes, the banners, the gate, what lies) ARE CUT BY SCRIPT (assets-src/walls-la1/make.py) FROM TAKES, generated, model {MODEL}; the takes' bytes are untouched; of the walls' takes 12 made, 12 kept as working pictures, 0 approved. "
         "BY CODE: the break and the fade (src/world/floors/ring-wall.ts). The floor, the knight, the gems, the marks and the band are the game's; THE OGRE IS DRAWN BY THE GAME'S OWN PICTURES ON THIS TREE (no line of mine); THE RUNNER IS A STAND-IN (the purple round with the spiked rim and the white wedge)."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {f0['tree']}: a merge on my machine, pushed nowhere, of agent/world-floors {MINE} with the scene's branch agent/scene-t50 {SCENE} (not yet a hand-in); both hold main {MAIN}, which is later than the 9:28 PM main of Dec 4; `tsc --noEmit` 0 on it. "
         f"This script ran on the tree {here}. THE WALL IS LAID BY THE GAME; the page lays nothing (in the BARE rides alone it switches the wall's painter off). THE STILLS RIDE NO COMMITTED REPLAY: the page's own ride of the real rules by inputs alone, seed {f0['seed']}, the cap row `computer`, "
         f"the knight kept alive by the rules' own test switch, riding at the boss until the rules hold no fight. Each still is drawn at the whole tick by the page's own scene (alpha 1, not window.game.draw()). {f0['browser']}, {f0['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "What the game laid of the wall is read back from the DRAWN picture: the px of a still that differ from the bare still of the same tick. " + ' '.join(said(w, s) for w in WINDOWS for s in RIDES)),
        ('THE MARGINS', "No tick is drawn in a margin. Every panel of a page is cut about one place: the place on the ring's line nearest the knight at the tick the fight ended, and is the still itself at 100 percent, not scaled, but the tripled row, nearest px, which is cut about the place " + str(CLOSE_ALONG) + " L along the ring's line to the left of it. "
         "The camera moves and closes in after a death (the game's own): the panels are not all one size, and where a panel is short the window ends there. `end+N`: N ticks after the tick the rules held no fight any more."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved."
    short = lambda what: [('THIS PAGE', what + f" The faults, the legend and the proof stand on page 1. The wall's pictures are cut by script from takes (model {MODEL}; of the walls' takes 12 made, 12 kept working, 0 approved). "
                           f"The stills' tree {f0['tree']} (a merge on my machine of agent/world-floors {MINE[:8]} with the scene's agent/scene-t50 {SCENE[:8]}; both hold main {MAIN[:8]}). The wall is laid by the game. Every panel is the still at 100 percent but the tripled row.")]

    def blocks(win, subject):
        now, bare = rides[win, subject]
        s = numbers['windows'][win][subject]
        at = s['the_panels_place']
        row = []
        if subject == 'runner':
            q = s['one_tick_before_the_end']
            row.append((f"ONE TICK BEFORE THE END: {q['px_that_differ_from_the_bare_still']:,} px of the wall, {q['the_mean_of_the_px_greatest_difference_of_255']} of 255 from the bare still", now.cut('before1', at['x'], at['y'], p41.PANEL), []))
        for k in SHOWN:
            q = s['after_the_fights_end'][f'+{k}']
            row.append((f"end+{k}: " + (f"{q['px_that_differ_from_the_bare_still']:,} px of the wall, {q['the_mean_of_the_px_greatest_difference_of_255']} of 255 from the bare still" if q['px_that_differ_from_the_bare_still'] else "EQUAL to the bare still px for px"), now.cut(f'break+{k}', at['x'], at['y'], p41.PANEL), []))
        out = [(f"{WINDOWS[win]}: {WORD[subject]}: the wall breaks and fades, 100 percent", [row[i:i + A_ROW] for i in range(0, len(row), A_ROW)])]
        key = f'break+{CLOSE_AT}'
        near = s['the_tripled_panels_place']
        pair = [(f"end+{CLOSE_AT}, AS BUILT, 300 percent", now.cut(key, near['x'], near['y'], CLOSE, ZOOM), []), (f"end+{CLOSE_AT}, BARE (the wall's painter off), 300 percent", bare.cut(key, near['x'], near['y'], CLOSE, ZOOM), [])]
        assert not np.array_equal(np.asarray(pair[0][1]), np.asarray(pair[1][1])), (win, subject, 'the two panels are equal')
        out.append((f"{WINDOWS[win]}: THE BREAK beside the bare still, 300 percent", [pair]))
        wide = max(sum(pic.width for _, pic, _ in r) + 14 * (len(r) - 1) for _, rows in out for r in rows)
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        for heading, _ in out: assert probe.textlength(heading, font=p25.font(23, True)) <= wide, (win, 'a heading is cut', heading)
        return out

    for old in os.listdir(p35.OUT):
        if 'forty-fourth sheet' in old: os.remove(os.path.join(p35.OUT, old))
    pages = [(w, s) for w in WINDOWS for s in RIDES]
    for i, (win, subject) in enumerate(pages):
        title = f"Dusk Knight - Working - The ring's wall at a fight's end in the iPad and the sideways phone, laid by the game, main c2535c66 with the scene's T50 branch - forty-fourth sheet, page {i + 1} of {len(pages)}"
        p35.page(title, under, legend if i == 0 else short(f"{WINDOWS[win]}, {WORD[subject].lower()}."), blocks(win, subject), title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'forty-fourth-sheet.json'), 'w'), indent=1)
    for w in WINDOWS:
        for s in RIDES: print(said(w, s))


if __name__ == '__main__':
    main()
