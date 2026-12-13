#!/usr/bin/env python3
"""The fifty-third sheet of land 1's walls: THE RUNNER'S GATE WITH THE INTERFACE, ON THE RIDERS' RIDE OF LA1.6, IN
THE WIDE WINDOW AND THE UPRIGHT PHONE AT TRUE SIZE (the lead's fb17 and fb18 of Dec 10, 2026: "YES to the Runners
gate with its interface, NO to a new stored ride for a still", "ride it on scratch on the source-served page and
make the stills there, computer and upright phone at true size"). A WORKING look under the guard. NOTHING OF THE
GAME MOVES BY THIS SHEET: no take, no piece, no line of a painter, no stored ride.

  node tools/judged.mjs --ride LA1.6 --rider all --window wide,phoneUpright --seed 20261202 --out out/work/floors/runner-ride
  node tests/world/floors/dev/replay-still.mjs --rides out/work/floors/runner-ride --level LA1.6 --windows wide \
       --source --pack out/work/floors/assets --out out/work/floors/runner-gate-wide          (and --windows phoneUpright)
  python3 assets-src/walls-la1/proof53.py <the faults' file> <the file of what is seen>

The stills are the GAME'S OWN PAGE, served from the source (no build), riding the kept replay of the riders' ride a
step at a time; each still is the page's own screenshot at a whole step: with the interface, with the interface
switched off (PLAIN), and PLAIN one step before. This script changes no pixel of a still but the JPEG's own loss; the
mask panels are drawn by it and say so.

IT PROVES BEFORE IT WRITES, for each window:
  - THE STILLS OF EVERY PAIR DIFFER: no two of the six stills with the interface are equal px for px, nor the six
    plain; each still with the interface differs from its plain still (asserted);
  - NO STILL IS UNDER A SHAKE, READ FROM THE PICTURE: the floor's shift between the plain still of the step before
    and the plain still of the step (the peak of the two pictures' phase correlation, whole px) is the view's move
    between the two steps times the px a L, to SHAKE_PX px (asserted wherever the zoom stands; where it moves the
    still is named as not read);
  - WHAT THE INTERFACE DRAWS is read from the picture: the px in which the still with the interface differs from
    the plain still. THE FIXED INTERFACE is what is so drawn at all six stills; A PATCH APART is a patch (grown by
    GROW px) that touches no px of the fixed interface: an edge marker is such a patch;
  - what of the Runner and of the gate lies under the interface: of the px inside the circle of his body, and inside
    a circle of the same radius about the gate's point, those the interface draws on (the places are the rules',
    STATED from the page's state; the px are MEASURED).
What is read from the state and not from the picture is labelled STATED. It writes proof/fifty-third-sheet.json."""
import hashlib, json, os, re, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
import proof41 as p41  # noqa: E402

MAIN = '817cc4b7e9933ebde92fd85ac76a8306f95982e7'
STILLS_TREE = '680897a8fa7f21bf758972d56847194871d0752f'
MODEL = p41.MODEL
RIDE = 'out/work/floors/runner-ride'
FOLDERS = {'wide': 'out/work/floors/runner-gate-wide', 'phoneUpright': 'out/work/floors/runner-gate-phoneUpright'}
WINDOWS = {'wide': 'THE WIDE WINDOW 1920x1080', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
SHORT = {'wide': 'the wide window', 'phoneUpright': 'the upright phone'}
NAMES = ('flight', 'gate-first', 'gate-middle', 'gate-last', 'gone', 'after')
SHAKE_PX = 1.0   # a floor's shift read in whole px against a view's move in parts of a px
GROW = 6         # px a patch of the interface is grown by before patches are told apart
# The cuts of the pages that set the interface beside the plain still: (left, top, right, bottom) px of the window.
CUTS = {'wide': (600, 0, 1320, 440), 'phoneUpright': (0, 150, 1179, 900)}


def sha256(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def shift(a, b):
    """The whole-px shift that lays picture b on picture a: the peak of their phase correlation."""
    A, B = np.fft.rfft2(a - a.mean()), np.fft.rfft2(b - b.mean())
    R = A * np.conj(B)
    R /= np.abs(R) + 1e-9
    c = np.fft.irfft2(R, s=a.shape)
    y, x = np.unravel_index(np.argmax(c), c.shape)
    if y > a.shape[0] // 2: y -= a.shape[0]
    if x > a.shape[1] // 2: x -= a.shape[1]
    return int(x), int(y)


class Window:
    def __init__(self, win):
        self.win, self.dir = win, os.path.join(ROOT, FOLDERS[win])
        self.facts = json.load(open(os.path.join(self.dir, 'FACTS.json')))
        self.w = self.facts['windows'][win]
        self.W, self.H = self.w['width'], self.w['height']
        self.stills = {s['name']: s for s in self.w['stills']}
        assert tuple(self.stills) == NAMES, (win, tuple(self.stills))
        assert not self.w['pageSaid'] and not self.facts['site']['missing'], (win, 'the page said something or a pack is missing')
        assert sha256(os.path.join(ROOT, RIDE, self.w['replay'])) == self.w['replaySha256'], (win, 'the replay is not the one the stills rode')
        self._pic = {}
        for s in self.stills.values():
            for kind in ('interface', 'plain', 'before'):
                assert sha256(os.path.join(self.dir, s[kind]['file'])) == s[kind]['sha256'], (win, s['name'], kind)
            assert s['state']['overlay'] is None and not s['state']['paused'], (win, s['name'], 'an overlay is open')
        self.drawn = {n: np.abs(self.pic(n, 'interface') - self.pic(n, 'plain')).max(axis=2) > 0 for n in NAMES}
        self.fixed = np.logical_and.reduce([self.drawn[n] for n in NAMES])

    def image(self, name, kind):
        im = Image.open(os.path.join(self.dir, self.stills[name][kind]['file'])).convert('RGB')
        assert im.size == (self.W, self.H), (self.win, name, kind, im.size)
        return im

    def pic(self, name, kind):
        if (name, kind) not in self._pic: self._pic[name, kind] = np.asarray(self.image(name, kind)).astype(np.int16)
        return self._pic[name, kind]

    def k(self, name):
        return self.W / self.stills[name]['state']['view']['w']

    def px(self, name, x, y):
        v = self.stills[name]['state']['view']
        k = self.k(name)
        return (x - (v['x'] - v['w'] / 2)) * k, (y - (v['y'] - v['h'] / 2)) * k

    def circle(self, cx, cy, r):
        yy, xx = np.ogrid[0:self.H, 0:self.W]
        return (xx - cx) ** 2 + (yy - cy) ** 2 <= r ** 2

    def measure(self, name):
        s = self.stills[name]
        st, v0, v1 = s['state'], s['before']['view'], s['state']['view']
        k = self.k(name)
        out = {'step': s['step'], 'tick': st['tick'], 'what': s['what'], 'px_a_L': round(k, 3), 'the_interface_draws_on_px': int(self.drawn[name].sum())}
        # The shake, from the picture.
        if v0['w'] == v1['w']:
            want = ((v0['x'] - v1['x']) * k, (v0['y'] - v1['y']) * k)
            grey = lambda kind: np.asarray(self.image(name, kind).convert('L')).astype(float)
            got = shift(grey('plain'), grey('before'))
            assert max(abs(got[0] - want[0]), abs(got[1] - want[1])) <= SHAKE_PX, (self.win, name, 'the floor moved otherwise than the view: a shake?', got, want)
            out['the_floors_shift_from_the_step_before_px'] = {'read_from_the_picture': list(got), 'the_views_move_px': [round(want[0], 2), round(want[1], 2)], 'a_shake': 'none'}
        else:
            out['the_floors_shift_from_the_step_before_px'] = {'a_shake': 'NOT READ: the zoom moves between the two steps'}
        # The patches of the interface that stand apart from the fixed interface.
        lab, n = ndimage.label(ndimage.binary_dilation(self.drawn[name], iterations=GROW))
        apart = []
        for i, sl in enumerate(ndimage.find_objects(lab)):
            if not (self.fixed[sl] & (lab[sl] == i + 1)).any():
                yy, xx = sl
                apart.append({'box_px': [xx.start + GROW, yy.start + GROW, xx.stop - GROW, yy.stop - GROW], 'px': int((self.drawn[name][sl] & (lab[sl] == i + 1)).sum())})
        out['patches_of_the_interface_apart_from_the_fixed_interface'] = apart
        f = st['fight']
        out['STATED_the_fight'] = None if f is None else {'phase': f['phase'], 'the_upper_gate_open': f['ring']['gates'][0]['open'], 'the_lower_gate_open': f['ring']['gates'][1]['open'],
                                                           'the_runners_health': [round(f['body']['hp']), f['body']['maxHp']]}
        out['STATED_the_top_strip_ends_at_row_px'] = round(v1['hudTop'] * k, 1)
        if f is not None:
            b, ring = f['body'], f['ring']
            cx, cy = self.px(name, b['x'], b['y'])
            c = self.circle(cx, cy, b['radius'] * k)
            cols = self.drawn[name][:, max(0, int(cx - b['radius'] * k)):int(cx + b['radius'] * k) + 1]
            rows = np.nonzero(cols.any(axis=1))[0]
            out['the_runner'] = {'STATED_his_middle_px': [round(cx, 1), round(cy, 1)], 'in_the_window': bool(0 <= cx < self.W and 0 <= cy < self.H), 'px_of_the_circle_of_his_body_in_the_window': int(c.sum()),
                                 'of_them_the_interface_draws_on': int((c & self.drawn[name]).sum()), 'the_lowest_row_the_interface_draws_on_in_his_columns_px': int(rows.max()) if len(rows) else None}
            for which, (word, sign) in enumerate((('upper', -1), ('lower', 1))):
                gx, gy = self.px(name, ring['x'], ring['y'] + sign * ring['r'])
                g = self.circle(gx, gy, b['radius'] * k)
                where = 'in the window' if 0 <= gy < self.H and 0 <= gx < self.W else f"{round(-gy)} px ABOVE the window's top" if gy < 0 else f"{round(gy - self.H)} px BELOW the window's foot" if gy >= self.H else 'beside the window'
                out[f'the_{word}_gate'] = {'STATED_open': ring['gates'][which]['open'], 'STATED_its_point_px': [round(gx, 1), round(gy, 1)], 'its_point': where,
                                           'px_of_a_circle_of_the_runners_radius_about_it_in_the_window': int(g.sum()), 'of_them_the_interface_draws_on': int((g & self.drawn[name]).sum())}
        return out

    def mask(self, name, box):
        """BY THIS SCRIPT, NOT A STILL: grey where the interface draws; white the circle of the Runner's body; ochre
        where the interface draws on it; a pale ring about the open gate's point."""
        m = np.zeros((self.H, self.W, 3), np.uint8)
        m[self.drawn[name]] = (96, 96, 96)
        f = self.stills[name]['state']['fight']
        if f is not None:
            b, ring = f['body'], f['ring']
            k = self.k(name)
            c = self.circle(*self.px(name, b['x'], b['y']), b['radius'] * k)
            m[c] = (255, 255, 255)
            m[c & self.drawn[name]] = (200, 140, 40)
        im = Image.fromarray(m)
        if f is not None:
            dr = ImageDraw.Draw(im)
            for which, sign in ((0, -1), (1, 1)):
                if ring['gates'][which]['open']:
                    gx, gy = self.px(name, ring['x'], ring['y'] + sign * ring['r'])
                    r = b['radius'] * k
                    dr.ellipse((gx - r, gy - r, gx + r, gy + r), outline=(120, 200, 255), width=3)
        return im.crop(box)


def main():
    # The two files are laid as they are written, a line a point: a line's break inside a point is a space.
    fault, seen = (re.sub(r'\n(?!\(\d|A WORKING)', ' ', open(a, encoding='utf8').read().strip()) for a in sys.argv[1:3])
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', MAIN, STILLS_TREE).returncode == 0 and p25.git('merge-base', '--is-ancestor', STILLS_TREE, here).returncode == 0
    numbers = {'made': 'python3 assets-src/walls-la1/proof53.py', 'tree': here, 'the_stills_tree': STILLS_TREE, 'main': MAIN, 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    wins, said = {}, []
    for win in FOLDERS:
        w = wins[win] = Window(win)
        for kind in ('interface', 'plain'):
            for i, a in enumerate(NAMES):
                for b in NAMES[:i]: assert not np.array_equal(w.pic(a, kind), w.pic(b, kind)), (win, kind, a, 'equals', b)
        for n in NAMES: assert w.drawn[n].any(), (win, n, 'the still with the interface equals the plain still')
        m = {n: w.measure(n) for n in NAMES}
        r = w.w
        numbers['windows'][win] = {'replay': r['replay'], 'replay_sha256': r['replaySha256'], 'rider': r['rider'], 'seed': r['seed'], 'cap_row': r['capRow'], 'data': r['dataHash'], 'steps': r['rideSteps'], 'end': r['rideEnd'],
                                   'the_rides_record_end_hash': r['rideHash'], 'px_of_the_fixed_interface': int(w.fixed.sum()), 'stills': m}
        apart = lambda n: len(m[n]['patches_of_the_interface_apart_from_the_fixed_interface'])
        box = lambda n: ', '.join('%dx%d px at (%d, %d)' % (p['box_px'][2] - p['box_px'][0], p['box_px'][3] - p['box_px'][1], p['box_px'][0], p['box_px'][1]) for p in m[n]['patches_of_the_interface_apart_from_the_fixed_interface'])
        gf, gl = m['gate-first'], m['gate-last']
        open_gate = 'upper' if gf['STATED_the_fight']['the_upper_gate_open'] else 'lower'
        assert gf['STATED_the_fight'][f'the_{open_gate}_gate_open'] and not m['flight']['STATED_the_fight']['the_upper_gate_open'] and not m['flight']['STATED_the_fight']['the_lower_gate_open']
        g0, g1, ru = gf[f'the_{open_gate}_gate'], gl[f'the_{open_gate}_gate'], gl['the_runner']
        not_read = [n for n in NAMES if m[n]['the_floors_shift_from_the_step_before_px']['a_shake'] != 'none']
        said.append(f"{SHORT[win].upper()} ({round(m['flight']['px_a_L'], 1)} px a L while the ring stands; the replay {r['replay']}, sha256 {r['replaySha256'][:16]}, {r['rideSteps']} steps, its end `{r['rideEnd']['route']}`): "
                    f"NO STILL UNDER A SHAKE at {len(NAMES) - len(not_read)} of {len(NAMES)} stills (the floor's shift read from the picture is the view's move to {SHAKE_PX} px)" + (f"; NOT READ at {', '.join(not_read)} (the zoom moves between the two steps)" if not_read else '') + '. '
                    f"PATCHES OF THE INTERFACE APART FROM THE FIXED INTERFACE: at the flight {apart('flight')} ({box('flight')}: the Runner's own edge marker); at the three stills of the gate {apart('gate-first')}, {apart('gate-middle')}, {apart('gate-last')}; gone {apart('gone')}; after {apart('after')}" + (f" ({box('after')})" if apart('after') else '') + '. '
                    f"STATED: the {open_gate} gate is open at steps {gf['step']} to {gl['step']} (the phase `gate`), both barred at the flight. AT THE FIRST STEP OF THE GATE its point lies {g0['its_point']}"
                    + (f" at row {round(g0['STATED_its_point_px'][1])} px, the top strip ending at row {round(gf['STATED_the_top_strip_ends_at_row_px'])} px; of the {g0['px_of_a_circle_of_the_runners_radius_about_it_in_the_window']} px of a circle of the Runner's radius about it the interface draws on {g0['of_them_the_interface_draws_on']}" if g0['its_point'] == 'in the window' else '') + '. '
                    f"AT THE LAST STEP BEFORE HE IS GONE (step {gl['step']}) the Runner's middle stands at row {round(ru['STATED_his_middle_px'][1])} px; the lowest row the interface draws on in his columns is {ru['the_lowest_row_the_interface_draws_on_in_his_columns_px']} px; "
                    f"of the {ru['px_of_the_circle_of_his_body_in_the_window']} px of the circle of his body the interface draws on {ru['of_them_the_interface_draws_on']}; the gate's point at row {round(g1['STATED_its_point_px'][1])} px, of {g1['px_of_a_circle_of_the_runners_radius_about_it_in_the_window']} px about it the interface draws on {g1['of_them_the_interface_draws_on']}.")
    f0 = wins['wide'].facts
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "THE RUNNER'S GATE WITH ITS INTERFACE (the lead's fb17 and fb18, Dec 10, 2026): the first Runner of LA1.6, the Fox Plunder-Rider, on the riders' own ride of the level, at the middle of his first flight, at the first, the middle and the last step of his ride for the gate, at the step he is gone and a second after, "
         "in the wide window and the upright phone, each window WHOLE AT TRUE SIZE as the game's own page draws it, the interface on. The fifty-second sheet showed the gates on the floors' dev page, which draws no interface: this sheet is what that one could not show. "
         "The plan: game-plan/ENEMIES-bosses.md l.540 (\"two gates on opposite sides, at the top and the bottom of the ring (LR277), drawn as barred gaps in the wall\"), l.542 (\"The gate farthest from the knight unbars, an edge marker points to it, and the Runner rides for it\"); "
         "game-plan/BALANCE-feel.md l.127 (\"both Runner exit gate edge marks during a `9 L` Runner fight\"), l.405 (the HUD-safe edge-marker boundary: \"Any tracked boss, Runner, Runner exit gate ... whose centre lies outside this HUD-safe rectangle pins its marker cleanly along that border\"). "
         "A WORKING look under the guard (Partner, 1:08 PM MT, Dec 9, 2026): no painted look is called finished before Brandon has approved the look sample. NOTHING OF THE GAME MOVES BY THIS SHEET: no take was made, no piece and no line of a painter or of the interface moved, no ride was stored; the stills' tool is new (tests/world/floors/dev/replay-still.mjs)."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"NO TAKE WAS MADE FOR THIS SHEET: takes made 0, kept 0. OF WHAT STANDS IN THESE STILLS THE FLOORS' BUILDER'S ARE THE RING'S WALL AND ITS GATES: the gate's three pictures (barred; the unbarred left and right post) are cut by script (assets-src/walls-la1/ring.py through make.py) from the kept working take original/ring_gate_t1.png "
         f"(take 8 of the walls; generated, model {MODEL}; the take's bytes untouched); the stakes from take 7, the blue banners from take 10 (the same model). The walls' takes: 14 made, 14 kept as working pictures, 0 approved. BY CODE: where each piece stands, the rise, the break and the fade (src/world/floors/ring-wall.ts). "
         "The floor of the level and its solids are the floors' builder's too (assets-src/floor-la1; working, not approved). THE INTERFACE (the bars, the plates, the counters, the edge markers), the knight, the Runner, the weapons' traces, the coins and gems, the danger marks and the grey band with its pale line are the game's, NOT the floors' builder's: they are shown as the game draws them, and none is judged here but where it meets the gate."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {STILLS_TREE} (branch agent/floors_builder-lent, pushed; it holds MAIN {MAIN}: asserted by ancestry) with one file not yet committed, the stills' own tool. This script ran on the tree {here}. "
         f"THE RIDE IS THE RIDERS' (the riders' builder's mail of 4:23 AM MT, Dec 10, 2026): `node tools/judged.mjs --ride LA1.6 --rider all --window wide,phoneUpright --seed {r['seed']}`, made ON SCRATCH in each window, the data {r['dataHash'][:12]}; NOT STORED, in no commit (the lead's fb17: no new stored ride for a still). "
         "THE PAGE IS THE GAME'S OWN, SERVED FROM THE SOURCE (tests/world/floors/dev/source-site.mjs: no build), the level's pack made by pipeline/art/pack.mjs into scratch, nothing run into public/assets. The tool loads the window's replay and rides it a step at a time by the page's own stepping; each still is the page's own screenshot at a whole step "
         f"(not window.game.draw()), no overlay open and the game not paused at any (asserted). The PLAIN stills are the same step with the interface switched off by the page's own switch. The browser {f0['browser']}, drawing by {f0['drawing']}. "
         "The steps were found by the page's own state a step at a time: the Runner's phase `run` (the flight) and `gate`, and the first step at which the fight is over."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE',
         "THE STILLS OF EVERY PAIR DIFFER: in each window no two of the six stills with the interface are equal px for px, nor any two of the six plain, and each still with the interface differs from its plain still (asserted). "
         f"WHAT THE INTERFACE DRAWS is the px in which a still differs from its plain still; THE FIXED INTERFACE is what is so drawn at all six stills; A PATCH APART is a patch of the interface, grown by {GROW} px, that touches no px of the fixed interface (an edge marker is such a patch; a mark laid ON a bar is not told apart from the bar by this measure). "
         "The places of the Runner and of a gate's point are the rules', STATED from the page's state; the px about them are MEASURED. The circle of his body is the rules' (his feet), not his picture, which stands taller.\n" + '\n'.join(said)),
        ('THE MARGINS', "No tick is drawn in a margin. Pages 1 to 7: every panel is a whole window, the still itself at 100 percent, not scaled, not cut (pages 1 to 4 the wide window, 5 to 7 the upright phone, two abreast). Pages 8 and 9: every panel is one cut of the window at 100 percent, the still with the interface beside the plain still of the same step; "
         "THE THIRD PANEL OF PAGE 8 IS DRAWN BY THIS SCRIPT and is no still: grey where the interface draws, white the circle of the Runner's body where it does not, ochre where it draws on it, a pale blue ring of his radius about the open gate's point."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. A working look under the guard."
    short = lambda what: [('A FRESH EYE WOULD FAULT, THE FIRST OF IT (the whole list on page 1)', fault.split('\n(2)')[0].strip()),
                          ('THIS PAGE', what + f" The legend, the proof and what a fresh eye would fault stand on page 1. No take was made for this sheet; the ring's wall and gates are cut by script from the kept working takes of the walls (model {MODEL}; 14 made, 14 kept working, 0 approved). "
                           f"The stills' tree {STILLS_TREE[:8]} (main {MAIN[:8]} is in it); the riders' ride of LA1.6 on scratch, not stored; the game's own page from the source, the interface on.")]

    def label(win, name, kind='interface'):
        m = numbers['windows'][win]['stills'][name]
        f = m['STATED_the_fight']
        state = 'the fight is over (STATED)' if f is None else f"STATED: the phase `{f['phase']}`, the upper gate {'OPEN' if f['the_upper_gate_open'] else 'barred'}, the lower gate {'OPEN' if f['the_lower_gate_open'] else 'barred'}"
        how = 'WITH THE INTERFACE' if kind == 'interface' else 'PLAIN: the interface switched off'
        return f"{WINDOWS[win]}, step {m['step']} (tick {m['tick']}): {m['what']}. {state}. {how}, 100 percent."

    pages = []
    for group in (NAMES[0:1], NAMES[1:3], NAMES[3:5], NAMES[5:6]):
        pages.append((f"{WINDOWS['wide']}: the whole window at true size, the interface on: {' and '.join(group)}.", False,
                      [(f"{WINDOWS['wide']}, THE WHOLE WINDOW AT 100 PERCENT", [[(label('wide', n), wins['wide'].image(n, 'interface'), [])] for n in group])]))
    for a, b in (NAMES[0:2], NAMES[2:4], NAMES[4:6]):
        pages.append((f"{WINDOWS['phoneUpright']}: the whole window at true size, the interface on: {a} and {b}.", True,
                      [(f"{WINDOWS['phoneUpright']}, THE WHOLE WINDOW AT 100 PERCENT", [[(label('phoneUpright', n), wins['phoneUpright'].image(n, 'interface'), []) for n in (a, b)]])]))
    rows = []
    w = wins['wide']
    for n in ('flight', 'gate-first', 'gate-last', 'gone'):
        box = CUTS['wide']
        rows.append([(label('wide', n), w.image(n, 'interface').crop(box), []), (label('wide', n, 'plain'), w.image(n, 'plain').crop(box), []),
                     ("BY THIS SCRIPT, NOT A STILL: grey, where the interface draws; white, the circle of the Runner's body; ochre, where the interface draws on it; the blue ring, the open gate's point.", w.mask(n, box), [])])
        assert not np.array_equal(np.asarray(rows[-1][0][1]), np.asarray(rows[-1][1][1])), ('wide', n, 'the two cuts are equal')
    pages.append((f"{WINDOWS['wide']}: the window's upper middle with the interface, beside the same step plain, and what the interface draws on.", False, [(f"{WINDOWS['wide']}: THE UPPER MIDDLE OF THE WINDOW, WITH THE INTERFACE AND PLAIN, 100 percent (px {CUTS['wide'][0]} to {CUTS['wide'][2]} across, {CUTS['wide'][1]} to {CUTS['wide'][3]} down)", rows)]))
    rows = []
    w = wins['phoneUpright']
    for n in ('gate-first', 'gate-last'):
        box = CUTS['phoneUpright']
        rows.append([(label('phoneUpright', n), w.image(n, 'interface').crop(box), []), (label('phoneUpright', n, 'plain'), w.image(n, 'plain').crop(box), [])])
        assert not np.array_equal(np.asarray(rows[-1][0][1]), np.asarray(rows[-1][1][1])), ('phoneUpright', n, 'the two cuts are equal')
    pages.append((f"{WINDOWS['phoneUpright']}: the window's upper part with the interface, beside the same step plain.", False, [(f"{WINDOWS['phoneUpright']}: THE UPPER PART OF THE WINDOW, WITH THE INTERFACE AND PLAIN, 100 percent (the whole width, px {CUTS['phoneUpright'][1]} to {CUTS['phoneUpright'][3]} down)", rows)]))

    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for _, _, blks in pages:
        wide = max(sum(pic.width for _, pic, _ in r_) + 14 * (len(r_) - 1) for _, rws in blks for r_ in rws)
        for heading, _ in blks: assert probe.textlength(heading, font=p25.font(23, True)) <= wide, ('a heading is cut', heading, wide)
    for old in os.listdir(p35.OUT):
        if 'fifty-third sheet' in old: os.remove(os.path.join(p35.OUT, old))
    for i, (what, brief, blks) in enumerate(pages):
        title = f"Dusk Knight - Working - The Runner's gate with the interface on the riders' ride of LA1.6, the wide window and the upright phone at true size, main {MAIN[:8]} - fifty-third sheet, page {i + 1} of {len(pages)}"
        p35.page(title, under, legend if i == 0 else short(what)[1:] if brief else short(what), blks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'fifty-third-sheet.json'), 'w'), indent=1)
    for s in said: print(s)


if __name__ == '__main__':
    main()
