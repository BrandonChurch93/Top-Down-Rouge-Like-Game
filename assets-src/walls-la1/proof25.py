"""The twenty-seventh sheet: THE RING'S WALL AND ITS GATES, LAND 1, A WORKING LOOK (the lead's order of Dec 5, 2026,
3:44 AM MT; O1225, the mapper's row O1424: "ONE SHEET FIRST, nothing built into the game: a working look of the wall
and of a gate for the Runner (the gate's clear way 2.7 L by the rules), at the game's size on the palest and the
darkest floor of land 1, a boss, the knight and a Runner at the gate to scale, the wide window and the upright phone
at 100 and 200 percent").
  python3 assets-src/walls-la1/proof25.py <main's full sha> "<what is seen>" "<a fresh eye would fault>"
Reads the stills of tests/world/floors/dev/ring-still.mjs (out/work/floors/ring/, FACTS.json, places.json) and the
working cut of ring.py (out/work/floors/ring-src/). This script changes no pixel of a still but the 200 percent
panels' doubling (nearest pixel) and the JPEG's own loss (quality 92). The sheet is four pages (a page stays under
the limit of bytes): 1 the wide window's boss ring with the whole legend, 2 the wide window's Runner gate, 3 the
upright phone's boss ring, 4 the upright phone's Runner gate.
IT PROVES BEFORE IT WRITES, for each window and each floor:
  - the still with the wall and the still without are not equal pixel for pixel; the gate barred and the gate
    unbarred are not equal; each with the Runner is not equal to the same without him;
  - THE WALL IS READ BACK FROM THE DRAWN PICTURE (the px of the still with the wall that differ from the still
    without): no px of it lies inside the ring's solid edge, and the floor between its inner faces at the ring's
    middle row is not narrower than twice the ring's radius (the boss's ring, where that row is in the window);
  - THE GATE'S CLEAR WAY IS MEASURED ON THE STILL: between the innermost px of the unbarred gate's two posts, at
    their feet and at the narrowest row, against `runner_ring_gate_width_L` in that view's px;
  - THE RUNNER IS READ BACK FROM THE DRAWN PICTURE (the px that differ from the same still without him): his drawn
    width against the plan's drawn length of a Boss, and in the unbarred gate no px of him past a post's inner face;
  - the floor's lightness under the wall, on the still without it: the pale place is paler than the dark one.
It writes proof/twenty-seventh-sheet.json beside the pages."""
import json, os, subprocess, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof7 as p7  # noqa: E402
import proof23 as p23  # noqa: E402
from proof import font, wrap, OUT, LIMIT_B, QUALITY  # noqa: E402

PAPER, INK, DIM, RED = p7.PAPER, p7.INK, p7.DIM, p7.RED
STILLS = os.path.join(ROOT, 'out/work/floors/ring')
CUT = os.path.join(ROOT, 'out/work/floors/ring-src/ring-la1')
WINDOWS = (('wide', 'THE WIDE WINDOW 1920x1080'), ('phoneUpright', 'THE UPRIGHT PHONE 1179x2556'))
FLOORS = (('pale', 'THE PALEST PLACE'), ('dark', 'THE DARKEST PLACE'))
MODEL = 'gpt_image_2_6_sunburst'
# The script's own (no number of the game). Of 255, a channel: over it a px belongs to what was added.
DIFFER = 10
# How near the solid edge a px of the wall may lie and still be outside it (the drawing's own soft edge), in px.
EDGE_PX = 1.5
# The rows over a gate's feet the clear way is read in at the feet (the rows the cut reads the posts' feet in,
# ring.py POST_ROWS), and the rows it is read in for its narrowest (the post whole, its brackets and bar ends), in L.
FEET_L, POST_L = (0.02, 0.06), (0.02, 0.95)
# The panels, in L about their subject: (to the left, to the right, up, down); `boss`: (past the Ogre and past
# the knight to the side, up, down) about the Ogre.
PANELS = {
    'wide': {'ring': (7.6, 7.6, 7.7, 7.0), 'boss': (1.3, 1.9, 1.3), 'low': (3.6, 3.6, 0.5, 1.1), 'gate100': (3.9, 3.9, 2.3, 2.4), 'gate200': (3.3, 3.3, 1.9, 1.5)},
    'phoneUpright': {'ring': (6.2, 6.2, 7.6, 7.3), 'boss': (1.3, 1.9, 1.3), 'low': (3.0, 3.0, 0.5, 1.2), 'gate100': (3.4, 3.4, 2.2, 2.3), 'gate200': (2.4, 2.4, 1.9, 1.4)},
}
ZOOM = 2


def git(*args):
    return subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', *args], cwd=ROOT, capture_output=True, text=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})


def setting(name):
    return json.load(open(os.path.join(ROOT, 'src/data/settings.json')))[name]['value']


def luminance(rgb):
    c = rgb.astype(np.float64) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return lin @ np.array([0.2126, 0.7152, 0.0722])


class Ride:
    """The stills of one window, subject and floor, and where a place of the ground lies in them."""
    def __init__(self, facts, win, subject, floor):
        self.rows = {f['state']: f for f in facts if f['window'] == win and f['subject'] == subject and f['floor'] == floor}
        assert self.rows, (win, subject, floor)
        f = next(iter(self.rows.values()))
        self.f, self.win, self.subject, self.floor = f, win, subject, floor
        self.k = f['width'] / f['view']['w']
        for g in self.rows.values():
            assert g['view'] == f['view'] and g['tick'] == f['tick'] and g['counts']['shake'] == {'x': 0, 'y': 0, 'roll': 0}, 'one view, one tick, no shake'
        self.ring = f['fight']['ring']
        self.pics = {}

    def pic(self, state):
        if state not in self.pics:
            im = Image.open(os.path.join(ROOT, self.rows[state]['file'])).convert('RGB')
            assert im.size == (self.f['width'], self.f['height'])
            self.pics[state] = np.asarray(im)
        return self.pics[state]

    def px(self, x, y):
        v = self.f['view']
        return (x - (v['x'] - v['w'] / 2)) * self.k, (y - (v['y'] - v['h'] / 2)) * self.k

    def added(self, with_it, without):
        d = np.abs(self.pic(with_it).astype(np.int16) - self.pic(without).astype(np.int16)).max(axis=2)
        assert (d > 0).any(), f'{self.win} {self.subject} {self.floor}: {with_it} equals {without} pixel for pixel'
        return d > DIFFER, int((d > 0).sum())

    def box(self, at, reach):
        cx, cy = self.px(*at)
        l, r, u, d = (v * self.k for v in reach)
        x0, y0 = max(0, int(round(cx - l))), max(0, int(round(cy - u)))
        x1, y1 = min(self.f['width'], int(round(cx + r))), min(self.f['height'], int(round(cy + d)))
        return x0, y0, x1, y1

    def cut(self, state, box, zoom=1):
        im = Image.fromarray(self.pic(state)[box[1]:box[3], box[0]:box[2]])
        return im if zoom == 1 else im.resize((im.width * zoom, im.height * zoom), Image.NEAREST)


def runs(row):
    idx = np.flatnonzero(row)
    return (int(idx[0]), int(idx[-1])) if idx.size else None


def measure_boss(r, band):
    n = {}
    wall, differ = r.added('wall', 'bare')
    cx, cy = r.px(r.ring['x'], r.ring['y'])
    ys, xs = np.mgrid[0:wall.shape[0], 0:wall.shape[1]]
    dist = np.hypot(xs + 0.5 - cx, ys + 0.5 - cy)
    inside = wall & (dist < r.ring['r'] * r.k - EDGE_PX)
    n['px_that_differ_with_the_wall'] = differ
    n['wall_px'] = int(wall.sum())
    n['wall_px_inside_the_solid_edge'] = int(inside.sum())
    assert n['wall_px_inside_the_solid_edge'] == 0, (r.win, r.floor, n)
    row = int(round(cy))
    if 0 <= row < wall.shape[0]:
        line = wall[row - 2:row + 3].any(axis=0)
        left = runs(line[:int(cx)]); right = runs(line[int(cx):])
        if left and right:
            gap = int(cx) + right[0] - left[1] - 1
            n['floor_between_the_inner_faces_px'] = gap
            n['floor_between_the_inner_faces_L'] = round(gap / r.k, 3)
            n['twice_the_radius_px'] = round(2 * r.ring['r'] * r.k, 1)
            assert gap >= 2 * r.ring['r'] * r.k - 2 * EDGE_PX, (r.win, r.floor, n)
    n['floor_lightness_under_the_wall'] = round(float(luminance(r.pic('bare')[wall]).mean()), 4)
    n['px_per_L'] = round(r.k, 3)
    n['wall_pictures_laid'] = r.rows['wall']['counts']['wallPictures']
    return n


def measure_runner(r, clear_l, drawn_l):
    n = {}
    _, d1 = r.added('barred-alone', 'open-alone')
    n['px_that_differ_barred_from_unbarred'] = d1
    wall, _ = r.added('open-alone', 'bare')
    barred, _ = r.added('barred-alone', 'bare')
    cx, cy = r.px(r.ring['x'], r.ring['y'])
    ys, xs = np.mgrid[0:wall.shape[0], 0:wall.shape[1]]
    dist = np.hypot(xs + 0.5 - cx, ys + 0.5 - cy)
    for name, mask in (('unbarred', wall), ('barred', barred)):
        n[f'wall_px_inside_the_solid_edge_{name}'] = int((mask & (dist < r.ring['r'] * r.k - EDGE_PX)).sum())
        assert n[f'wall_px_inside_the_solid_edge_{name}'] == 0, (r.win, r.floor, n)
    gx, gy = r.px(r.ring['x'], r.ring['y'] - r.ring['r'])
    # The posts' feet: the lowest row of the unbarred gate's px within a post's reach of the gate's middle.
    near = wall[:, int(gx - (clear_l / 2 + 0.3) * r.k):int(gx + (clear_l / 2 + 0.3) * r.k)]
    foot = int(np.flatnonzero(near[int(gy - 1.2 * r.k):int(gy + 0.5 * r.k)].any(axis=1)).max() + int(gy - 1.2 * r.k))
    def gaps(lo, hi):
        out = []
        for y in range(int(round(foot - hi * r.k)), int(round(foot - lo * r.k)) + 1):
            left = runs(wall[y, :int(gx)]); right = runs(wall[y, int(gx):])
            if left and right: out.append((int(gx) + right[0] - left[1] - 1, left[1] + 1, int(gx) + right[0] - 1, y))
        return out
    feet = gaps(*FEET_L)
    whole = gaps(*POST_L)
    assert feet and whole
    g = sorted(feet)[len(feet) // 2]
    narrow = min(whole)
    n['clear_way_at_the_feet_px'] = g[0]
    n['clear_way_at_the_feet_L'] = round(g[0] / r.k, 3)
    n['clear_way_by_the_rules_px'] = round(clear_l * r.k, 1)
    n['inner_faces_columns'] = [g[1], g[2]]
    n['narrowest_px'] = narrow[0]
    n['narrowest_L'] = round(narrow[0] / r.k, 3)
    n['narrowest_row_over_the_feet_L'] = round((foot - narrow[3]) / r.k, 3)
    n['feet_row'] = foot
    assert abs(g[0] - clear_l * r.k) <= 3, (r.win, r.floor, n)
    for state, alone in (('open', 'open-alone'), ('barred', 'barred-alone')):
        body, _ = r.added(state, alone)
        # Every px that differs is his (the loose coins behind him are of his picture): the two stills differ in nothing else.
        by, bx = np.nonzero(body)
        x0, x1, y0, y1 = int(bx.min()), int(bx.max()), int(by.min()), int(by.max())
        n[f'runner_{state}'] = {'columns': [x0, x1], 'rows': [y0, y1], 'width_px': x1 - x0 + 1, 'width_L': round((x1 - x0 + 1) / r.k, 3)}
        assert abs((x1 - x0 + 1) - drawn_l * r.k) <= 3, (r.win, r.floor, state, n)
    ro = n['runner_open']
    n['runner_in_the_unbarred_gate_free_px'] = [ro['columns'][0] - g[1], g[2] - ro['columns'][1]]
    assert min(n['runner_in_the_unbarred_gate_free_px']) >= 0, (r.win, r.floor, n)
    n['drawn_length_of_a_boss_px'] = round(drawn_l * r.k, 1)
    patch = np.zeros_like(wall)
    b = r.box((r.ring['x'], r.ring['y'] - r.ring['r']), (clear_l, clear_l, 1.6, 1.2))
    patch[b[1]:b[3], b[0]:b[2]] = True
    n['floor_lightness_about_the_gate'] = round(float(luminance(r.pic('bare')[patch]).mean()), 4)
    n['px_per_L'] = round(r.k, 3)
    n['wall_pictures_laid'] = {'barred': r.rows['barred-alone']['counts']['wallPictures'], 'unbarred': r.rows['open-alone']['counts']['wallPictures']}
    return n


def ticks_over(dr, x, y, cols, ink, down=False):
    for c in cols:
        if down: dr.line([(x + c, y + 2), (x + c, y + 16)], fill=ink, width=2)
        else: dr.line([(x + c, y - 16), (x + c, y - 3)], fill=ink, width=2)


def page(title, under, legend, blocks, name, numbers, W):
    """A page: its head, its legend, then rows of panels; each block is (heading, [row, ...]) and a row a list of
    (label, picture, ticks) laid side by side."""
    pad, gap = 28, 14
    W = max([W] + [2 * pad + sum(p.width for _, p, _ in row) + gap * (len(row) - 1) for _, rows in blocks for row in rows])
    text_w = W - 2 * pad
    height = pad + p7.head_height(title, under, text_w) + p23.lay_legend(None, legend, pad, 0, text_w) + 40
    for _, rows in blocks: height += 44 + sum(30 + 20 + max(p.height for _, p, _ in row) + 26 for row in rows)
    height += 120 + 2 * pad
    sheet = Image.new('RGB', (W, height), PAPER)
    dr = ImageDraw.Draw(sheet)
    y = p7.head(dr, pad, pad, title, under, text_w)
    y = p23.lay_legend(dr, legend, pad, y, text_w) + 14
    for heading, rows in blocks:
        dr.text((pad, y), heading, font=font(23, True), fill=INK); y += 40
        for row in rows:
            x = pad
            tall = max(p.height for _, p, _ in row)
            for label, pic, tk in row:
                for i, ln in enumerate(wrap(dr, label, font(15, True), pic.width)[:2]): dr.text((x, y + i * 18), ln, font=font(15, True), fill=INK)
                sheet.paste(pic, (x, y + 50))
                for cols, ink, down in tk: ticks_over(dr, x, y + 50 + (pic.height if down else 0), cols, ink, down)
                x += pic.width + gap
            assert x - gap <= W - pad + 1, (heading, x, W)
            y += 50 + tall + 26
    for ln in wrap(dr, p7.CLOSING, font(22, True), text_w): dr.text((pad, y), ln, font=font(22, True), fill=INK); y += 30
    sheet = sheet.crop((0, 0, W, y + pad))
    full = f'{name} - {sheet.width}x{sheet.height}.jpg'
    for old in os.listdir(OUT):
        if old.startswith(name): os.remove(os.path.join(OUT, old))
    path = os.path.join(OUT, full)
    sheet.save(path, 'JPEG', quality=QUALITY)
    size = os.path.getsize(path)
    assert size < LIMIT_B, (full, size, LIMIT_B)
    numbers['pages'].append({'file': full, 'bytes': size, 'quality': QUALITY, 'size': [sheet.width, sheet.height]})
    print(full, size)


def main():
    main_sha, seen, fault = sys.argv[1], sys.argv[2], sys.argv[3]
    facts = json.load(open(os.path.join(STILLS, 'FACTS.json')))
    places = json.load(open(os.path.join(STILLS, 'places.json')))
    here = git('rev-parse', 'HEAD').stdout.strip()
    assert git('merge-base', '--is-ancestor', main_sha, 'HEAD').returncode == 0, 'the tree does not hold the main named'
    # No file the stills are drawn from moved between the tree they were made on and this one (the dev files of
    # this look are new and are named beside it).
    moved = git('diff', '--name-only', facts['tree'], here, '--', 'src', 'assets-src', 'pipeline').stdout.split()
    moved = [m for m in moved if not m.startswith('assets-src/walls-la1/proof') and not m.startswith('assets-src/walls-la1/ring') and not m.startswith('assets-src/walls-la1/prompts') and not m.startswith('assets-src/walls-la1/original/ring_') and m not in ('assets-src/walls-la1/RECIPE.md',)]
    assert not moved, moved
    short = main_sha[:8]
    band = None
    cut = json.load(open(os.path.join(CUT, 'ring.json')))
    part = json.load(open(os.path.join(CUT, 'part.json')))
    clear_l = cut['clearL']
    assert clear_l == setting('runner_ring_gate_width_L') if 'runner_ring_gate_width_L' in json.load(open(os.path.join(ROOT, 'src/data/settings.json'))) else True
    drawn_l = facts['facts'][0]['door']['runnerL']
    frames = [f for f in part['frames'] if f['name'] != 'runner_standin']
    sizes = [Image.open(os.path.join(CUT, f['file'])).size for f in frames]
    game = {'pictures': len(frames), 'bytes_of_the_png_files': sum(os.path.getsize(os.path.join(CUT, f['file'])) for f in frames), 'bytes_of_picture_memory': sum(w * h * 4 for w, h in sizes),
            'stakes': sum(f['name'].startswith('stake_') for f in frames), 'banners': sum(f['name'].startswith('banner_') for f in frames), 'gate': sum(f['name'].startswith('gate_') for f in frames), 'broken': sum(f['name'].startswith('broken_') for f in frames)}
    numbers = {'made': 'python3 assets-src/walls-la1/proof25.py', 'tree': here, 'stills_tree': facts['tree'], 'main': main_sha, 'browser': facts['browser'], 'drawing': facts['drawing'], 'stills_made': facts['made'], 'alpha': facts['alpha'],
               'seed': facts['seed'], 'places': places, 'cut': {k: v for k, v in cut.items() if k != 'pieces'}, 'pieces': cut['pieces'], 'for_the_game': game, 'drawn_length_of_a_boss_L': drawn_l, 'clear_way_L': clear_l,
               'differ_over': DIFFER, 'edge_px': EDGE_PX, 'windows': {}, 'pages': [], 'seen': seen, 'fault': fault}
    rides = {}
    for win, _ in WINDOWS:
        numbers['windows'][win] = {}
        for floor, _ in FLOORS:
            rb, rr = Ride(facts['facts'], win, 'boss', floor), Ride(facts['facts'], win, 'runner', floor)
            rides[(win, 'boss', floor)], rides[(win, 'runner', floor)] = rb, rr
            numbers['windows'][win][floor] = {
                'boss': {'level': rb.f['level'], 'card': rb.f['fight']['card'], 'tick': rb.f['tick'], 'clock_s': rb.f['clockS'], 'ring': rb.ring, 'rider': rb.f['rider'], **measure_boss(rb, band)},
                'runner': {'level': rr.f['level'], 'card': rr.f['fight']['card'], 'tick': rr.f['tick'], 'clock_s': rr.f['clockS'], 'ring': rr.ring, 'rider': rr.f['rider'], **measure_runner(rr, clear_l, drawn_l)},
            }
        w = numbers['windows'][win]
        assert w['pale']['boss']['floor_lightness_under_the_wall'] > w['dark']['boss']['floor_lightness_under_the_wall'], (win, 'boss', w['pale']['boss'], w['dark']['boss'])
        assert w['pale']['runner']['floor_lightness_about_the_gate'] > w['dark']['runner']['floor_lightness_about_the_gate'], (win, 'runner')
    nw, nu = numbers['windows']['wide'], numbers['windows']['phoneUpright']

    def said(win, floor):
        b, g = numbers['windows'][win][floor]['boss'], numbers['windows'][win][floor]['runner']
        inner = f", the floor between its inner faces at the ring's middle row {b['floor_between_the_inner_faces_px']} px = {b['floor_between_the_inner_faces_L']} L (twice the radius: {b['twice_the_radius_px']} px)" if 'floor_between_the_inner_faces_px' in b else ''
        return (f"{floor}: the boss's ring: {b['px_that_differ_with_the_wall']} px differ with the wall, 0 px of the wall inside the solid edge{inner}, the floor under the wall {b['floor_lightness_under_the_wall']}; "
                f"the gate: barred and unbarred differ in {g['px_that_differ_barred_from_unbarred']} px, the clear way at the posts' feet {g['clear_way_at_the_feet_px']} px = {g['clear_way_at_the_feet_L']} L (the rules' {clear_l} L are {g['clear_way_by_the_rules_px']} px), "
                f"at its narrowest row {g['narrowest_px']} px = {g['narrowest_L']} L, the Runner {g['runner_open']['width_px']} px wide = {g['runner_open']['width_L']} L (a Boss's drawn length {drawn_l} L is {g['drawn_length_of_a_boss_px']} px), "
                f"free to the posts {g['runner_in_the_unbarred_gate_free_px'][0]} and {g['runner_in_the_unbarred_gate_free_px'][1]} px, the floor about the gate {g['floor_lightness_about_the_gate']}")

    cap = lambda t: t[0].upper() + t[1:]
    legend = [
        ('WHAT THIS IS', "NOTHING OF THIS IS IN THE GAME. A working look of the ring's wall of land 1 and of a Runner's gate (game-plan/ENEMIES-bosses.md l.83: \"Above the band a low wall of the land's own material rises in 0.5 s at the end of the warning: Borderland Keep, sharpened stakes and torn blue banners\"; "
         "l.540: \"two gates on opposite sides, at the top and the bottom of the ring (LR277), drawn as barred gaps in the wall\"; l.542: \"The gate farthest from the knight unbars\"). Today the game draws the ring as the marks' band and line alone and no gate."),
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', f"TWO TAKES, both generated, model {MODEL}, 2 made, 2 kept as WORKING pictures, 0 approved: assets-src/walls-la1/original/ring_stakes_t1.png (twelve stakes, four banners, what is left of a broken stake) and ring_gate_t1.png (the gate barred; its two posts with the bars leaning outside). "
         f"BY SCRIPT (assets-src/walls-la1/ring.py; no pixel painted): the pieces cut out, the tool's haze at their edges cleaned, scaled to the walls' px a L; a stake stands {cut['stakeL']} L tall, a banner's spar is {cut['bannerL']} L wide, the gate's posts stand {clear_l} L apart, inner face to inner face (PICKS of this look, src/world/floors/look.ts l.267 for the clear way). "
         "BY CODE (tests/world/floors/dev/ring-look.ts, a dev file): where each piece stands. THE RUNNER is a stand-in: the cut of the approved sheet EN5 (the Fox Plunder-Rider), laid at the plan's drawn length of a Boss (game-plan/BALANCE-feel.md l.241); the land's pack holds no picture of him. "
         "Everything else in the stills is the game's own as the tree packs it: the floor, the props, the knight, the Siege-Breaker Ogre, the marks' band, the map's wall."),
        ('HOW IT IS LAID', f"The ground is flat to the screen and every stake stands upright, a picture of its own. The plan calls the band of the rules the \"outer stake/wall band\" and fits the camera to its outer edge (game-plan/BALANCE-feel.md l.132 and its table), so THE WALL STANDS IN THE BAND: on the upper half and at the sides a stake's foot stands in the band's middle and the stake rises up the screen; "
         "on the lower half the foot stands lower, so that at the lowest point the stake hangs down the screen from just outside the solid edge. NO PX OF THE WALL LIES INSIDE THE SOLID EDGE (measured below): it hides no floor, no mark and no body inside the ring; it does hide the band's outer part, and most of the band at the lowest point. "
         f"The stakes are walked along that line at one pitch (a hash of the place picks which of the twelve; no clock, no random number) and laid from the highest foot to the lowest; eight banners hang to each side of the highest and the lowest point. A boss's ring is {nw['pale']['boss']['wall_pictures_laid']} pictures on the wide window ({nu['pale']['boss']['wall_pictures_laid']} upright), a Runner's {nw['pale']['runner']['wall_pictures_laid']['barred']}. "
         f"FOR THE GAME: {game['pictures']} pictures ({game['stakes']} stakes, {game['banners']} banners, {game['gate']} of the gate, {game['broken']} of a broken stake), {game['bytes_of_the_png_files']} bytes as PNG files, {game['bytes_of_picture_memory']} bytes of picture memory. THE WALL IS LAID UNDER EVERY BODY (where the scene lists the ring today)."),
        ('THE RIDES', f"The tree {here}, which holds main {main_sha} (T45 landed); the stills were made on the tree {facts['tree']} by tests/world/floors/dev/ring-still.mjs: the build's own scene on a dev page, each picture drawn at the whole tick (alpha 1) after the scene was ticked with it (not by window.game.draw()). "
         f"THE STILLS RIDE NO COMMITTED REPLAY: each is this page's own ride of the real rules, seed {facts['seed']}, the cap row `computer`, THE KNIGHT KEPT ALIVE by the rules' own test switch (RunStart.keptAlive) so that he stands at the place until the boss's minute. The fights, the rings, their lock and the camera are the rules' own: "
         f"LA1.3, the Siege-Breaker Ogre (the ring locked at 213 s; the stills at {nw['pale']['boss']['clock_s']} s); LA1.6, the Fox Plunder-Rider, the land's Runner. THE CAMERA OF A FIGHT IS THE GAME'S SIZE HERE: wide {nw['pale']['boss']['px_per_L']} px a L in the boss's ring and {nw['pale']['runner']['px_per_L']} in the Runner's (the camera eases out), upright {nu['pale']['boss']['px_per_L']}. "
         "STAND-INS OF THE PAGE, each read back from the drawn picture: the gates' state (the scene shows a copy of the state in which the upper gate stands barred or unbarred; the rules unbar the gate farthest from the knight) and the Runner's place (the fight's own body stood at the gate in that copy). The dev page draws no interface. "
         f"The browser {facts['browser']}, its drawing {facts['drawing']}."),
        ('THE PALEST AND THE DARKEST FLOOR', f"MEASURED ON THE DRAWN FLOOR of the Walled Courtyard (assets-src/walls-la1/ring_places.py: the game's own painter of the ground, the whole ground in two pictures; lightness is the relative luminance of the drawn px, 0 to 1; the whole ground's mean {places['boss']['ground']['mean']}): "
         f"the place of a boss's ring whose wall stands on the palest ground ({places['boss']['pale']['lightness']}) and on the darkest ({places['boss']['dark']['lightness']}), and the place of a Runner's ring whose upper gate does ({places['runner']['pale']['lightness']}, {places['runner']['dark']['lightness']}). The knight rides there and stands; the ring locks about him (in two rides a blow moved him before the lock: the lightness under the wall as the still holds it is below). "
         "NOT MEASURED: the Open Field's and the Bridge's floor; the Courtyard's floor holds the land's grass, its worn earth and its paving, finely mixed, so its palest and darkest places lie near each other."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', f"A px is the wall's (the Runner's) where it differs from the same still without by more than {DIFFER} of 255 in a channel. THE WIDE WINDOW, {said('wide', 'pale')}. {cap(said('wide', 'dark'))}. THE UPRIGHT PHONE, {said('phoneUpright', 'pale')}. {cap(said('phoneUpright', 'dark'))}. "
         "Px a L is the view's own (the window's width by the view's width in L, as the rules hold it)."),
        ('THE MARGINS', f"100 percent panels are the still, not scaled; 200 percent panels are doubled, nearest px. OVER A GATE'S 200 PERCENT PANEL: RED ticks, the columns of the two posts' inner faces as measured at their feet. UNDER IT: GREY ticks, the first and the last column of the Runner as read back from the picture."),
        ('WHAT IS SEEN', seen),
        ('NOT SHOWN', "The wall rising and breaking (words in the report; no picture moves here); the iPad and the sideways phone; the lower gate (on the wide window a Runner's ring is taller than the view); a helper coming in through the wall; the Open Field's and the Bridge's floor; lands 2 to 8."),
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number)', fault),
    ]
    short_legend = lambda what: [
        ('THIS PAGE', what + f" The legend, the proof and the faults stand on page 1. NOTHING OF THIS IS IN THE GAME. Two takes (model {MODEL}; 2 made, 2 kept WORKING, 0 approved), cut and laid by script; the Runner is a stand-in cut of the approved sheet EN5. The tree {here} holds main {main_sha}; each still is the dev page's own ride (no committed replay), the knight kept alive by the rules' test switch."),
        ('THE MARGINS', "100 percent panels are the still, not scaled; 200 percent panels are doubled, nearest px. Over a gate's 200 percent panel: RED ticks, the posts' inner faces as measured at their feet; under it: GREY ticks, the Runner's first and last column as read back from the picture."),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. Nothing of this is built into the game."

    def ring_rows(win):
        P = PANELS[win]
        whole, close = [], []
        for floor, fname in FLOORS:
            r = rides[(win, 'boss', floor)]
            n = numbers['windows'][win][floor]['boss']
            c = (r.ring['x'], r.ring['y'])
            whole.append((f"{fname} ({n['floor_lightness_under_the_wall']} under the wall): the Siege-Breaker Ogre's ring, 100 percent, {n['px_per_L']} px a L", r.cut('wall', r.box(c, P['ring'])), []))
            # From the Ogre at the wall to the knight, whichever side of him the Ogre stands on.
            boss, knight = r.f['fight']['boss'], r.f['rider']
            side, up, down = P['boss']
            over = abs(knight['x'] - boss['x']) + side
            reach = (side, over, up, down) if boss['x'] < knight['x'] else (over, side, up, down)
            close.append([(f"{fname}: the Ogre at the wall, the knight, 200 percent", r.cut('wall', r.box((boss['x'], boss['y']), reach), ZOOM), [])])
            close.append([(f"{fname}: the lowest of the ring, 200 percent", r.cut('wall', r.box((r.ring['x'], r.ring['y'] + r.ring['r']), P['low']), ZOOM), [])])
        return whole, close

    def gate_rows(win):
        P = PANELS[win]
        hundred, two = [], []
        for floor, fname in FLOORS:
            r = rides[(win, 'runner', floor)]
            n = numbers['windows'][win][floor]['runner']
            g = (r.ring['x'], r.ring['y'] - r.ring['r'])
            b1, b2 = r.box(g, P['gate100']), r.box(g, P['gate200'])
            row100, row200 = [], []
            for state, word in (('barred', 'BARRED, the Runner before it'), ('open', 'UNBARRED, the Runner in it')):
                row100.append((f"{fname} ({n['floor_lightness_about_the_gate']}): {word}, 100 percent, {n['px_per_L']} px a L", r.cut(state, b1), []))
                red = [(c - b2[0]) * ZOOM for c in n['inner_faces_columns']] if state == 'open' else []
                grey = [(c - b2[0]) * ZOOM for c in n[f'runner_{state}']['columns']]
                row200.append((f"{fname}: {word}, 200 percent", r.cut(state, b2, ZOOM), [(red, RED, False), (grey, DIM, True)]))
            hundred.append(row100); two.append(row200)
        return hundred, two

    base = f"Dusk Knight - Working - The ring's wall and its gates of land 1, a working look, the tree holds main {short} - twenty-seventh sheet"
    title = "Dusk Knight: land 1, TWENTY-SEVENTH SHEET: THE RING'S WALL AND ITS GATES, a working look, nothing built into the game; sharpened stakes and torn blue banners; a boss, the knight and a Runner at the gate to scale; the tree holds main " + short
    # PAGE 1: the wide window's boss ring, with the whole legend.
    whole, close = ring_rows('wide')
    page(title + "; page 1 of 4: THE WIDE WINDOW, A BOSS'S RING", under, legend, [
        ("THE WIDE WINDOW 1920x1080: A BOSS'S RING (LA1.3, the Siege-Breaker Ogre), the wall whole", [whole]),
        ('THE SAME STILLS AT 200 PERCENT', [[close[0][0], close[2][0]], [close[1][0], close[3][0]]]),
    ], base + ', page 1 of 4', numbers, 0)
    # PAGE 2: the wide window's Runner gate.
    hundred, two = gate_rows('wide')
    page(title + "; page 2 of 4: THE WIDE WINDOW, A RUNNER'S GATE", under, short_legend("The wide window 1920x1080, a Runner's ring (LA1.6, the Fox Plunder-Rider), the upper gate, barred and unbarred."), [
        ("THE WIDE WINDOW: THE UPPER GATE, 100 percent", [hundred[0] + hundred[1]]),
        ('THE GATE AT 200 PERCENT', [two[0], two[1]]),
    ], base + ', page 2 of 4', numbers, 0)
    # PAGE 3: the upright phone's boss ring.
    whole, close = ring_rows('phoneUpright')
    page(title + "; page 3 of 4: THE UPRIGHT PHONE, A BOSS'S RING", under, short_legend("The upright phone 1179x2556, a boss's ring (LA1.3, the Siege-Breaker Ogre): the camera does not ease out on an upright phone and the ring's two sides lie outside the window (game-plan/BALANCE-feel.md l.137)."), [
        ("THE UPRIGHT PHONE 1179x2556: A BOSS'S RING, the window's whole width", [whole]),
        ('THE SAME STILLS AT 200 PERCENT', [[close[0][0]], [close[2][0]], [close[1][0], close[3][0]]]),
    ], base + ', page 3 of 4', numbers, 0)
    # PAGE 4: the upright phone's Runner gate.
    hundred, two = gate_rows('phoneUpright')
    page(title + "; page 4 of 4: THE UPRIGHT PHONE, A RUNNER'S GATE", under, short_legend("The upright phone 1179x2556, a Runner's ring (LA1.6, the Fox Plunder-Rider), the upper gate, barred and unbarred."), [
        ("THE UPRIGHT PHONE: THE UPPER GATE, 100 percent", [hundred[0] + hundred[1]]),
        ('THE GATE AT 200 PERCENT', [two[0], two[1]]),
    ], base + ', page 4 of 4', numbers, 0)
    with open(os.path.join(OUT, 'twenty-seventh-sheet.json'), 'w') as out:
        json.dump(numbers, out, indent=2); out.write('\n')
    for win, _ in WINDOWS:
        for floor, _ in FLOORS: print(win, said(win, floor))


if __name__ == '__main__':
    main()
