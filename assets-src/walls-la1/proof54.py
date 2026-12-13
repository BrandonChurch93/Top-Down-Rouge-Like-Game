#!/usr/bin/env python3
"""The fifty-fourth sheet of land 1's walls: THE RUNNER'S GATE WITH THE INTERFACE, ON THE RIDERS' RIDE OF LA1.6, IN
THE IPAD AND THE SIDEWAYS PHONE AT TRUE SIZE: the two windows the fifty-third sheet (proof53.py) left. A WORKING look
under the guard. NOTHING OF THE GAME MOVES BY THIS SHEET: no take, no piece, no line of a painter, no stored ride.

  node tools/judged.mjs --ride LA1.6 --rider all --window ipad,phoneSideways --seed 20261202 --out out/work/floors/runner-ride2
  node tests/world/floors/dev/replay-still.mjs --rides out/work/floors/runner-ride2 --level LA1.6 --windows ipad \
       --source --pack out/work/floors/assets --out out/work/floors/runner-gate-ipad         (and --windows phoneSideways)
  python3 assets-src/walls-la1/proof54.py <the faults' file> <the file of what is seen>

The stills, the readings and the proofs are the fifty-third sheet's (proof53.py, its head: the stills of every pair
differ; no still under a shake, read from the picture; what the interface draws is the px a still differs in from its
plain still; a patch apart touches no px of the fixed interface): this script uses that one's Window and measures and
lays its own pages. A whole window of these two is too large for two to a page under the limit: of each window the
flight, the first and the last step of the gate and the step he is gone are laid whole, one a page; the middle step
and the second after are measured and not laid. It writes proof/fifty-fourth-sheet.json."""
import json, os, re, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
import proof53 as p53  # noqa: E402

MAIN, MODEL, NAMES = p53.MAIN, p53.MODEL, p53.NAMES
STILLS_TREE = '74521b3777315553ff34721e6a4b90230ca62c00'
p53.RIDE = 'out/work/floors/runner-ride2'
p53.FOLDERS = {'phoneSideways': 'out/work/floors/runner-gate-phoneSideways', 'ipad': 'out/work/floors/runner-gate-ipad'}
WINDOWS = {'phoneSideways': 'THE SIDEWAYS PHONE 2556x1179', 'ipad': 'THE IPAD 2048x1536'}
SHORT = {'phoneSideways': 'the sideways phone', 'ipad': 'the iPad'}
WHOLE = ('flight', 'gate-first', 'gate-last', 'gone')   # the stills laid whole, one a page
PANEL = (720, 520)                                      # a cut's width and height, px
# The cuts: (window, still, which gate the cut is about).
FIRST = (('phoneSideways', 'gate-last', 'upper'),)
LAST = (('phoneSideways', 'flight', 'upper'), ('phoneSideways', 'gone', 'upper'), ('ipad', 'flight', 'upper'), ('ipad', 'gate-last', 'lower'))


def main():
    fault, seen = (re.sub(r'\n(?!\(\d|A WORKING)', ' ', open(a, encoding='utf8').read().strip()) for a in sys.argv[1:3])
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', MAIN, STILLS_TREE).returncode == 0 and p25.git('merge-base', '--is-ancestor', STILLS_TREE, here).returncode == 0
    numbers = {'made': 'python3 assets-src/walls-la1/proof54.py', 'tree': here, 'the_stills_tree': STILLS_TREE, 'main': MAIN, 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    wins, said, ring_px = {}, [], {}
    for win in p53.FOLDERS:
        w = wins[win] = p53.Window(win)
        for kind in ('interface', 'plain'):
            for i, a in enumerate(NAMES):
                for b in NAMES[:i]: assert not np.array_equal(w.pic(a, kind), w.pic(b, kind)), (win, kind, a, 'equals', b)
        for n in NAMES: assert w.drawn[n].any(), (win, n, 'the still with the interface equals the plain still')
        m = {n: w.measure(n) for n in NAMES}
        r = w.w
        numbers['windows'][win] = {'replay': r['replay'], 'replay_sha256': r['replaySha256'], 'rider': r['rider'], 'seed': r['seed'], 'cap_row': r['capRow'], 'data': r['dataHash'], 'steps': r['rideSteps'], 'end': r['rideEnd'],
                                   'the_rides_record_end_hash': r['rideHash'], 'px_of_the_fixed_interface': int(w.fixed.sum()), 'stills': m}
        patches = lambda n: m[n]['patches_of_the_interface_apart_from_the_fixed_interface']
        box = lambda n: ', '.join('%dx%d px at (%d, %d)' % (p['box_px'][2] - p['box_px'][0], p['box_px'][3] - p['box_px'][1], p['box_px'][0], p['box_px'][1]) for p in patches(n))
        gf, gl = m['gate-first'], m['gate-last']
        open_gate = 'upper' if gf['STATED_the_fight']['the_upper_gate_open'] else 'lower'
        shut_gate = 'lower' if open_gate == 'upper' else 'upper'
        for n in ('gate-first', 'gate-middle', 'gate-last'): assert m[n]['STATED_the_fight'][f'the_{open_gate}_gate_open'] and not m[n]['STATED_the_fight'][f'the_{shut_gate}_gate_open'], (win, n)
        assert not m['flight']['STATED_the_fight']['the_upper_gate_open'] and not m['flight']['STATED_the_fight']['the_lower_gate_open']
        g0, g1, ru = gf[f'the_{open_gate}_gate'], gl[f'the_{open_gate}_gate'], gl['the_runner']
        not_read = [n for n in NAMES if m[n]['the_floors_shift_from_the_step_before_px']['a_shake'] != 'none']
        about = lambda g: f"of the {g['px_of_a_circle_of_the_runners_radius_about_it_in_the_window']} px of a circle of the Runner's radius about it the interface draws on {g['of_them_the_interface_draws_on']}"
        fl = m['flight']
        said.append(f"{SHORT[win].upper()} ({round(fl['px_a_L'], 1)} px a L while the ring stands; the replay {r['replay']}, sha256 {r['replaySha256'][:16]}, {r['rideSteps']} steps, its end `{r['rideEnd']['route']}`): "
                    f"NO STILL UNDER A SHAKE at {len(NAMES) - len(not_read)} of {len(NAMES)} stills (the floor's shift read from the picture is the view's move to {p53.SHAKE_PX} px)" + (f"; NOT READ at {', '.join(not_read)} (the zoom moves between the two steps)" if not_read else '') + '. '
                    f"PATCHES OF THE INTERFACE APART FROM THE FIXED INTERFACE: at the flight {len(patches('flight'))}" + (f" ({box('flight')})" if patches('flight') else '') + f"; at the three stills of the gate {len(patches('gate-first'))}, {len(patches('gate-middle'))}, {len(patches('gate-last'))}; gone {len(patches('gone'))}; after {len(patches('after'))}" + (f" ({box('after')})" if patches('after') else '') + '. '
                    f"AT THE FLIGHT (both gates barred, STATED) the upper gate's point lies {fl['the_upper_gate']['its_point']}" + (f" at row {round(fl['the_upper_gate']['STATED_its_point_px'][1])} px, the top strip ending at row {round(fl['STATED_the_top_strip_ends_at_row_px'])} px; {about(fl['the_upper_gate'])}" if fl['the_upper_gate']['its_point'] == 'in the window' else '') + f"; the lower gate's {fl['the_lower_gate']['its_point']}. "
                    f"STATED: THE {open_gate.upper()} GATE is open at steps {gf['step']} to {gl['step']} (the phase `gate`). AT THE FIRST STEP OF THE GATE its point lies {g0['its_point']}" + (f" at row {round(g0['STATED_its_point_px'][1])} px; {about(g0)}" if g0['its_point'] == 'in the window' else '') + '. '
                    f"AT THE LAST STEP BEFORE HE IS GONE (step {gl['step']}) the Runner's middle stands at row {round(ru['STATED_his_middle_px'][1])} px, the top strip ending at row {round(gl['STATED_the_top_strip_ends_at_row_px'])} px; "
                    f"of the {ru['px_of_the_circle_of_his_body_in_the_window']} px of the circle of his body the interface draws on {ru['of_them_the_interface_draws_on']}; the gate's point lies {g1['its_point']} at row {round(g1['STATED_its_point_px'][1])} px, {about(g1)}.")
        ring_px[win] = {n: None if w.stills[n]['state']['fight'] is None else w.stills[n]['state']['fight']['ring'] for n in NAMES}
    f0 = wins['ipad'].facts
    r = wins['ipad'].w
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "THE RUNNER'S GATE WITH ITS INTERFACE, THE TWO WINDOWS THE FIFTY-THIRD SHEET LEFT (the lead's fb17 and fb18, Dec 10, 2026; my pick said to the lead in FB15): the first Runner of LA1.6, the Fox Plunder-Rider, on the riders' own ride of the level in the sideways phone and the iPad, as the game's own page draws it, the interface on, at true size. "
         "Of each window four stills are laid WHOLE, one a page: the middle of his first flight, the first and the last step of his ride for the gate, the step he is gone; the middle step and the second after are measured (the proof) and not laid. "
         "The plan: game-plan/ENEMIES-bosses.md l.540 and l.542 (\"The gate farthest from the knight unbars, an edge marker points to it, and the Runner rides for it\"); game-plan/BALANCE-feel.md l.127 (\"both Runner exit gate edge marks during a `9 L` Runner fight\"), l.405 (the HUD-safe edge-marker boundary). "
         "A WORKING look under the guard (Partner, 1:08 PM MT, Dec 9, 2026): no painted look is called finished before Brandon has approved the look sample. NOTHING OF THE GAME MOVES BY THIS SHEET: no take was made, no piece and no line of a painter or of the interface moved, no ride was stored."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"NO TAKE WAS MADE FOR THIS SHEET: takes made 0, kept 0. OF WHAT STANDS IN THESE STILLS THE FLOORS' BUILDER'S ARE THE RING'S WALL AND ITS GATES (cut by script, assets-src/walls-la1/ring.py through make.py, from the kept working takes original/ring_gate_t1.png, take 8 of the walls, the stakes from take 7, the blue banners from take 10; "
         f"generated, model {MODEL}; the takes' bytes untouched), THE LEVEL'S OWN STONE WALL at the window's foot on the iPad (the walls' kept working takes, the same model) and the floor with its solids (assets-src/floor-la1). The walls' takes: 14 made, 14 kept as working pictures, 0 approved. BY CODE: where each piece stands (src/world/floors/ring-wall.ts and the floors' painters). "
         "THE INTERFACE (the bars, the plates, the counters, the edge markers), the knight, the Runner, the weapons' traces, the coins and gems, the danger marks and the grey band with its pale line are the game's, NOT the floors' builder's: shown as the game draws them, none judged here but where it meets the gate."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {STILLS_TREE} (branch agent/floors_builder-lent, pushed; it holds MAIN {MAIN}: asserted by ancestry). This script ran on the tree {here}. "
         f"THE RIDE IS THE RIDERS' (the riders' builder's mail of 4:23 AM MT, Dec 10, 2026, in the two other windows): `node tools/judged.mjs --ride LA1.6 --rider all --window ipad,phoneSideways --seed {r['seed']}`, made ON SCRATCH in each window, the data {r['dataHash'][:12]}; NOT STORED, in no commit (the lead's fb17). EACH WINDOW'S RIDE IS ITS OWN: the knight stands elsewhere in each, so the gate that unbars is not the same one. "
         "THE PAGE IS THE GAME'S OWN, SERVED FROM THE SOURCE (tests/world/floors/dev/source-site.mjs: no build), the level's pack made by pipeline/art/pack.mjs into scratch, nothing run into public/assets. The tool (tests/world/floors/dev/replay-still.mjs) loads the window's replay and rides it a step at a time; each still is the page's own screenshot at a whole step "
         f"(not window.game.draw()), no overlay open and the game not paused at any (asserted). The PLAIN stills are the same step with the interface switched off by the page's own switch. The browser {f0['browser']}, drawing by {f0['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE',
         "THE STILLS OF EVERY PAIR DIFFER: in each window no two of the six stills with the interface are equal px for px, nor any two of the six plain, and each still with the interface differs from its plain still (asserted). "
         f"WHAT THE INTERFACE DRAWS is the px in which a still differs from its plain still; THE FIXED INTERFACE is what is so drawn at all six stills; A PATCH APART is a patch of the interface, grown by {p53.GROW} px, that touches no px of the fixed interface (an edge marker is such a patch; a mark laid ON a bar is not told apart from the bar by this measure). "
         "The places of the Runner and of a gate's point are the rules', STATED from the page's state; the px about them are MEASURED. The circle of his body is the rules' (his feet), not his picture, which stands taller.\n" + '\n'.join(said)),
        ('THE MARGINS', "No tick is drawn in a margin. Pages 2 to 9: every panel is a whole window, the still itself at 100 percent, not scaled, not cut (pages 2 to 5 the sideways phone, 6 to 9 the iPad). Pages 1 and 10: every row is one cut of the window at 100 percent about a gate's point, the still with the interface, the plain still of the same step, and "
         "A THIRD PANEL DRAWN BY THIS SCRIPT that is no still: grey where the interface draws, white the circle of the Runner's body where it does not, ochre where it draws on it, a pale blue ring of his radius about the open gate's point."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. A working look under the guard."
    short = lambda what: [('THIS PAGE', what + f" The legend, the proof and what a fresh eye would fault stand on page 1. No take was made for this sheet; the ring's wall and gates are cut by script from the kept working takes of the walls (model {MODEL}; 14 made, 14 kept working, 0 approved). "
                           f"The stills' tree {STILLS_TREE[:8]} (main {MAIN[:8]} is in it); the riders' ride of LA1.6 on scratch, not stored; the game's own page from the source, the interface on.")]

    def label(win, name, kind='interface'):
        m = numbers['windows'][win]['stills'][name]
        f = m['STATED_the_fight']
        state = 'the fight is over (STATED)' if f is None else f"STATED: the phase `{f['phase']}`, the upper gate {'OPEN' if f['the_upper_gate_open'] else 'barred'}, the lower gate {'OPEN' if f['the_lower_gate_open'] else 'barred'}"
        how = 'WITH THE INTERFACE' if kind == 'interface' else 'PLAIN: the interface switched off'
        return f"{WINDOWS[win]}, step {m['step']} (tick {m['tick']}): {m['what']}. {state}. {how}, 100 percent."

    def cuts(which):
        rows = []
        for win, n, gate in which:
            w = wins[win]
            # The gate's point of the ring as it stood (after the fight's end: of the last step before it).
            ring = ring_px[win][n] or ring_px[win]['gate-last']
            gx, gy = w.px(n, ring['x'], ring['y'] + (-1 if gate == 'upper' else 1) * ring['r'])
            x0 = int(min(max(0, gx - PANEL[0] / 2), w.W - PANEL[0]))
            y0 = int(min(max(0, gy - PANEL[1] / 2), w.H - PANEL[1]))
            box = (x0, y0, x0 + PANEL[0], y0 + PANEL[1])
            with_it, plain = w.image(n, 'interface').crop(box), w.image(n, 'plain').crop(box)
            mask = ("BY THIS SCRIPT, NOT A STILL: grey, where the interface draws; white, the circle of the Runner's body; ochre, where the interface draws on it; the blue ring, the open gate's point.", w.mask(n, box), [])
            where = f" The cut about the {gate} gate: px {box[0]} to {box[2]} across, {box[1]} to {box[3]} down."
            if np.array_equal(np.asarray(with_it), np.asarray(plain)):
                # No pair is laid of two equal stills: the cut is laid once and says so.
                assert not w.drawn[n][box[1]:box[3], box[0]:box[2]].any()
                rows.append([(label(win, n) + where + " THE INTERFACE DRAWS ON NO PX OF THIS CUT (measured: the plain cut is equal px for px and is not laid).", with_it, []), mask])
            else:
                rows.append([(label(win, n) + where, with_it, []), (label(win, n, 'plain'), plain, []), mask])
        return rows

    pages = [("The sideways phone, the last step before the Runner is gone: the gate with the interface, plain, and what the interface draws on.", True,
              [("THE SIDEWAYS PHONE, THE LAST STEP: THE OPEN GATE WITH THE INTERFACE AND PLAIN, 100 percent", cuts(FIRST))])]
    for win in p53.FOLDERS:
        for n in WHOLE:
            pages.append((f"{WINDOWS[win]}: the whole window at true size, the interface on: {n}.", False, [(f"{WINDOWS[win]}, THE WHOLE WINDOW AT 100 PERCENT", [[(label(win, n), wins[win].image(n, 'interface'), [])]])]))
    pages.append(("The sideways phone at the flight and gone, the iPad at the flight and at the last step: a gate with the interface, plain, and what the interface draws on.", False,
                  [("A GATE WITH THE INTERFACE AND PLAIN, 100 percent: the sideways phone and the iPad", cuts(LAST))]))

    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for _, _, blks in pages:
        wide = max(sum(pic.width for _, pic, _ in r_) + 14 * (len(r_) - 1) for _, rws in blks for r_ in rws)
        for heading, _ in blks: assert probe.textlength(heading, font=p25.font(23, True)) <= wide, ('a heading is cut', heading, wide)
    for old in os.listdir(p35.OUT):
        if 'fifty-fourth sheet' in old: os.remove(os.path.join(p35.OUT, old))
    for i, (what, first, blks) in enumerate(pages):
        title = f"Dusk Knight - Working - The Runner's gate with the interface on the riders' ride of LA1.6, the sideways phone and the iPad at true size, main {MAIN[:8]} - fifty-fourth sheet, page {i + 1} of {len(pages)}"
        p35.page(title, under, legend if first else short(what), blks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'fifty-fourth-sheet.json'), 'w'), indent=1)
    for s in said: print(s)


if __name__ == '__main__':
    main()
