#!/usr/bin/env python3
"""assets-src/floor-la1/proof_closer.py: A PILLAR OF THE WALLED COURTYARD AGAINST A CROWD AT THE CLOSER VIEW, beside the
same pillar at the view of the whole window (the lead's mail of Dec 5, 2026, 9:07 PM MT: "OWED as you name it: a still
of a pillar against a crowd AT the closer view by a ring of its own, in the round the datas start moves."; 11:55 PM MT:
"the closer stills sheet AFTER T50 lands, from the main that holds the datas move"; kit/addenda/
031-the-fields-view-starts-closer.md, what is UNKNOWN: "How the pack reads drawn 1.31 to 1.33 times larger on the iPad
and the upright phone. Nothing is measured yet.").

  node tests/world/floors/dev/courtyard-still.mjs --crowd closer --out out/work/floors/courtyard-closer
  node tests/world/floors/dev/courtyard-still.mjs --crowd --out out/work/floors/courtyard-bed
  git rev-parse HEAD > out/work/floors/courtyard-closer/TREE.txt
  python3 assets-src/floor-la1/proof_closer.py out/work/floors/courtyard-closer out/work/floors/courtyard-bed "<main, in words>" "<a fresh eye would fault>" "<what is seen>"

The stills are the floors' dev page's (tests/world/floors/dev/courtyard.ts): a run of the real rules at the first land's
first Walled Courtyard, ridden by the page's own rider (no committed replay), the packs through the app's door, the
build's own scene and painters; no interface. THE CLOSER ride starts at the data's own start of the view and rides the
way of courtyard-crowd-closer.json; THE BED's starts at the view of the whole window BY NAME and rides
courtyard-crowd.json. The two are two rides: the crowd of the one is not the crowd of the other; the pillar is one.
No picture is generated here. This script changes no pixel of a still but the 300 percent panels' tripling (nearest
pixel) and the JPEG's own loss.

IT PROVES BEFORE IT WRITES, for each window and each of the two stills:
  - the still is the picture its FACTS name (sha256);
  - a crowd is drawn (the still is not "the pillars alone" px for px) and a pillar is drawn ("the pillars alone" is not
    "the bare field");
  - THE PILLAR AS DRAWN (the px in which "the pillars alone" is not "the bare field", about its foot) stands over the
    foot the state gives (the middle of its box within OFF_L of it; the foot inside its rows) and is whole in the still;
and for each window:
  - the closer still's view is closer than the bed's (px a L, the still's width by the view's);
  - THE SIZE, MEASURED ON THE STILLS: the height of the pillar as drawn in the closer still by its height in the bed's
    is the views' own ratio within NEAR (asserted);
  - the two panels of a row are not equal px for px (asserted).
It says, of each still, how many px a L it holds against the density the pack is cut at (pipeline/art/pack.mjs,
sharpest, read by node), and of the pillar's px how many a body covers. It writes proof/closer-sheet.json."""
import hashlib, json, os, subprocess, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402

WINDOWS = {'wide': 'THE WIDE WINDOW 1920x1080', 'ipad': 'THE IPAD 2048x1536', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556', 'phoneSideways': 'THE SIDEWAYS PHONE 2556x1179'}
MODELS = {'the pillar': 'gpt_image_2_6_flare', 'the base tile of the grass': 'gpt_image_2_6_sunburst', 'the paving and the worn earth': 'gpt_image_2_6_flare'}
TAKES = 'floor reference 2 made, 1 in use; base 10, 1; decals 6, 3; earth 7, 1; drifts 2, 0; pillar reference 1, 1; pillar sheet 2, 1; none approved'
# The script's own frames and bounds, in L or as shares: none a number of the game.
SEEK = (1.5, 2.6, 0.9)             # side, up, down of the foot: the box the pillar as drawn is looked for in (no other pillar in it)
WIDE = (3.4, 3.0, 2.4)             # the 100 percent panel
NEAR_CUT = (1.0, 1.9, 0.6)         # the 300 percent panel
OFF_L = 0.05                       # the middle of the drawn box from the foot the state gives
NEAR = 0.03                        # the measured ratio from the views' ratio
ZOOM = 3
TICK = (190, 30, 60)


def read(path):
    return np.asarray(Image.open(os.path.join(ROOT, path)).convert('RGB')).astype(np.int16)


def differs(a, b):
    return np.abs(a - b).max(axis=2) > 0


def box(x, y, px, frame):
    side, up, down = frame
    return (round(x - side * px), round(y - up * px), round(x + side * px), round(y + down * px))


def one(facts, window, what):
    stills = [s for s in facts['stills'] if s['window'] == window]
    f = next(s for s in stills if s['kind'] == 'through the door')
    part = {s['kind'].split(': ')[1]: s['file'] for s in stills if s['kind'].startswith('part: ')}
    assert hashlib.sha256(open(os.path.join(ROOT, f['file']), 'rb').read()).hexdigest() == f['sha256'], (window, what, 'the still is not the picture the facts name')
    whole, bare, pillars, higher, lower = read(f['file']), read(part['bare']), read(part['pillars']), read(part['higher']), read(part['lower'])
    view = f['view']
    px = whole.shape[1] / view['w']
    p = next(q for q in f['pillars'] if q['id'] == f['crowd']['pillar'])
    x = whole.shape[1] / 2 + (p['x'] - view['x']) * px
    y = whole.shape[0] / 2 + (p['y'] - view['y']) * px
    crowd_px = int(differs(whole, pillars).sum())
    assert crowd_px > 0, (window, what, 'no body is drawn')
    assert int(differs(pillars, bare).sum()) > 0, (window, what, 'no pillar is drawn')
    x0, y0, x1, y1 = box(x, y, px, SEEK)
    assert x0 >= 0 and y0 >= 0 and x1 <= whole.shape[1] and y1 <= whole.shape[0], (window, what, 'the pillar is not whole in the still', (x0, y0, x1, y1))
    seek = (slice(y0, y1), slice(x0, x1))
    drawn = differs(pillars, bare)[seek]
    ys, xs = np.nonzero(drawn)
    left, right, top, bottom = int(xs.min()) + x0, int(xs.max()) + x0, int(ys.min()) + y0, int(ys.max()) + y0
    assert left > x0 and right < x1 - 1 and top > y0 and bottom < y1 - 1, (window, what, 'the pillar as drawn touches the box it is looked for in')
    off = (left + right) / 2 - x
    assert abs(off) <= OFF_L * px, (window, what, 'the pillar as drawn stands beside the foot the state gives', off)
    assert top < y < bottom, (window, what, 'the foot the state gives is not inside the rows of the pillar as drawn')
    covered = differs(whole, pillars)[seek] & drawn
    by_higher, by_lower = differs(higher, pillars)[seek] & drawn, differs(lower, pillars)[seek] & drawn
    still = Image.open(os.path.join(ROOT, f['file'])).convert('RGB')
    w = box(x, y, px, WIDE)
    wide = still.crop((max(w[0], 0), max(w[1], 0), min(w[2], still.width), min(w[3], still.height)))
    n = box(x, y, px, NEAR_CUT)
    n = (max(n[0], 0), max(n[1], 0), min(n[2], still.width), min(n[3], still.height))
    cut = still.crop(n)
    near = cut.resize((cut.width * ZOOM, cut.height * ZOOM), Image.NEAREST)
    c = f['crowd']
    got = {'file': f['file'], 'sha256': f['sha256'], 'tick': f['tick'], 'clock_s': round(f['clockS'], 2), 'the_view': view, 'px_a_L': round(px, 2), 'the_foot_the_state_gives_px': [round(x, 1), round(y, 1)],
           'the_pillar_as_drawn_box': [left, top, right, bottom], 'the_pillar_as_drawn_wide_px': right - left + 1, 'the_pillar_as_drawn_high_px': bottom - top + 1, 'the_pillar_px': int(drawn.sum()),
           'its_middle_beside_the_foot_px': round(off, 1), 'covered_by_a_body_px': int(covered.sum()), 'covered_by_a_body_higher_on_the_screen_px': int(by_higher.sum()), 'covered_by_a_body_lower_px': int(by_lower.sum()),
           'the_crowds_px': crowd_px, 'the_crowd_by_the_rides_own_measure': c, 'enemies': f['bodies']}
    ticks = [((left - n[0]) * ZOOM, (right + 1 - n[0]) * ZOOM)]
    return got, wide, near, ticks


def main():
    closer_dir, bed_dir, main_said, fault, seen = sys.argv[1:6]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    tree = open(os.path.join(ROOT, closer_dir, 'TREE.txt')).read().strip()
    closer, bed = json.load(open(os.path.join(ROOT, closer_dir, 'FACTS.json'))), json.load(open(os.path.join(ROOT, bed_dir, 'FACTS.json')))
    assert closer['seed'] == bed['seed'] and closer['browser'] == bed['browser']
    start = p25.setting('field_zoom_start')
    pack = json.loads(subprocess.run(['node', '-e', "import('./pipeline/art/pack.mjs').then(m=>console.log(JSON.stringify(m.sharpest())))"], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    cut_at = pack['pxPerL']
    windows = [w for w in WINDOWS if any(s['window'] == w for s in closer['stills'])]
    numbers = {'made': 'python3 assets-src/floor-la1/proof_closer.py', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start, 'the_pack_is_cut_at_px_a_L': round(cut_at, 2), 'the_pack_is_cut_for': pack['name'],
               'seed': closer['seed'], 'the_closer_stills_made_by': closer['made'], 'the_beds_stills_made_by': bed['made'], 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rows = {}
    for w in windows:
        a, b = one(closer, w, 'closer'), one(bed, w, 'the bed')
        ratio_view = a[0]['px_a_L'] / b[0]['px_a_L']
        ratio = a[0]['the_pillar_as_drawn_high_px'] / b[0]['the_pillar_as_drawn_high_px']
        assert ratio_view > 1, (w, 'the closer still is not closer than the bed\'s', ratio_view)
        assert abs(ratio / ratio_view - 1) <= NEAR, (w, 'the pillar is not larger by the views\' ratio', ratio, ratio_view)
        for i in (1, 2): assert a[i].size != b[i].size or not np.array_equal(np.asarray(a[i]), np.asarray(b[i])), (w, 'two panels are equal')
        numbers['windows'][w] = {'closer': a[0], 'the_bed': b[0], 'the_pillars_height_closer_by_the_beds_measured': round(ratio, 3), 'the_views_ratio': round(ratio_view, 3),
                                 'the_closer_still_draws_the_pack_times_larger_than_cut': round(a[0]['px_a_L'] / cut_at, 2), 'the_beds_still_draws_the_pack_times': round(b[0]['px_a_L'] / cut_at, 2)}
        rows[w] = (a, b)
    os.makedirs('/tmp/g', exist_ok=True)
    json.dump(numbers, open('/tmp/g/closer-numbers.json', 'w'), indent=1)

    def said(w):
        r = numbers['windows'][w]
        a, b = r['closer'], r['the_bed']
        c = a['the_crowd_by_the_rides_own_measure']
        return (f"{WINDOWS[w]}: CLOSER, tick {a['tick']} ({a['clock_s']} s): {a['px_a_L']} px a L; the pillar as drawn {a['the_pillar_as_drawn_wide_px']} by {a['the_pillar_as_drawn_high_px']} px, its middle {abs(a['its_middle_beside_the_foot_px'])} px beside the foot the state gives; "
                f"of its {a['the_pillar_px']:,} px a body covers {a['covered_by_a_body_px']:,} ({a['covered_by_a_body_lower_px']:,} by bodies lower on the screen, {a['covered_by_a_body_higher_on_the_screen_px']:,} by bodies higher); "
                f"the crowd by the ride's own measure, which the test holds: {c['within']} within reach of the pillar, {c['seen']} of them in the view, {c['left']} left and {c['right']} right of it. "
                f"THE BED, tick {b['tick']} ({b['clock_s']} s): {b['px_a_L']} px a L; the pillar {b['the_pillar_as_drawn_wide_px']} by {b['the_pillar_as_drawn_high_px']} px. "
                f"THE SIZE MEASURED: the pillar is {r['the_pillars_height_closer_by_the_beds_measured']} times as high in the closer still as in the bed's (the views' ratio: {r['the_views_ratio']}). "
                f"AGAINST THE PACK'S CUT: the bed's still draws the pack at {r['the_beds_still_draws_the_pack_times']} of its cut, the closer at {r['the_closer_still_draws_the_pack_times_larger_than_cut']}.")

    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "A PILLAR OF THE WALLED COURTYARD (LA1.3, pillar 0) AGAINST A CROWD AT THE CLOSER VIEW the data now starts the field at (kit/addenda/031-the-fields-view-starts-closer.md), beside the same pillar at the view of the whole window, which the field held before. "
         "Owed by the lead's mail of Dec 5, 2026, 9:07 PM MT. Two rides: the crowd of the one is not the crowd of the other; the pillar and the floor are one. No take was made and no picture of the floor is changed: the pack is not cut denser (addendum 031, rule 15)."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', "THE PILLAR, THE GRASS, THE PAVING AND THE WORN EARTH ARE CUT BY SCRIPT (assets-src/floor-la1/make.py) FROM TAKES, generated; the takes' bytes are untouched. The models: " + '; '.join(f"{k}: {v}" for k, v in MODELS.items())
         + f". Takes made and in use: {TAKES}. BY CODE: where each piece lies (src/world/floors/). The bodies, the knight and the effects are of other parts."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}); the data's start of the view there: {start}. This script ran on the tree {here}. THE STILLS RIDE NO COMMITTED REPLAY: the dev page's own ride of the real rules by inputs alone, seed {closer['seed']}; "
         "the closer ride by the way of tests/world/floors/dev/courtyard-crowd-closer.json at the data's own start, the bed's by courtyard-crowd.json at the view of the whole window by name; tests/world/floors/courtyard.test.ts rides the same ways with no browser. "
         f"A dev page on the build's own scene and painters, the packs through the app's door, no interface; each still is drawn at the whole tick by the page's own scene, not window.game.draw(). Chrome {closer['browser']}, drawing {closer['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', f"For each still: it is the picture its FACTS name; a crowd and a pillar are drawn (the still, the pillars alone and the bare field differ px for px); the pillar as drawn stands over the foot the state gives and is whole in the still. "
         f"For each window: the two panels of a row are not equal px for px; the pillar's height in the closer still by its height in the bed's is the views' ratio within {NEAR} of it (asserted). The pack is cut at {round(cut_at, 2)} px a L (pipeline/art/pack.mjs, sharpest: {pack['name']}). " + ' '.join(said(w) for w in windows)),
        ('THE MARGINS', "The two ticks over and under each 300 percent panel stand at the first and the last column of the pillar as drawn. The upper row of a window is each still at 100 percent, not scaled, cut about the pillar's foot by one frame in L (so the closer panel is the larger); the lower row is tripled, nearest px."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved."
    short = lambda w: [('THIS PAGE', f"{WINDOWS[w]}. The faults, the legend and the proof stand on page 1. The pillar, the grass, the paving and the earth are cut by script from takes (models: " + '; '.join(f"{k}: {v}" for k, v in MODELS.items())
                        + f"; none approved). The stills' tree {tree} ({main_said}). {said(w)} The ticks at a 300 percent panel: the first and the last column of the pillar as drawn.")]
    p35.OUT = os.path.join(HERE, 'proof')
    for old in os.listdir(p35.OUT):
        if 'at the closer view' in old: os.remove(os.path.join(p35.OUT, old))
    for i, w in enumerate(windows):
        (a, aw, an, at), (b, bw, bn, bt) = rows[w]
        r = numbers['windows'][w]
        blocks = [(f"{WINDOWS[w]}: 100 percent", [[(f"THE BED, the view of the whole window: {b['px_a_L']} px a L", bw, []), (f"THE CLOSER VIEW, the data's start: {a['px_a_L']} px a L, the pack drawn at {r['the_closer_still_draws_the_pack_times_larger_than_cut']} of its cut", aw, [])]]),
                  (f"{WINDOWS[w]}: 300 percent", [[(f"THE BED: the pillar {b['the_pillar_as_drawn_wide_px']} by {b['the_pillar_as_drawn_high_px']} px of the still", bn, [(bt[0], TICK, False), (bt[0], TICK, True)]),
                                                    (f"THE CLOSER VIEW: the pillar {a['the_pillar_as_drawn_wide_px']} by {a['the_pillar_as_drawn_high_px']} px of the still", an, [(at[0], TICK, False), (at[0], TICK, True)])]])]
        title = f"Dusk Knight - Working - A pillar against a crowd at the closer view beside the view of the whole window, LA1.3, {main_said} - page {i + 1} of {len(windows)}"
        p35.page(title, under, legend if i == 0 else short(w), blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'closer-sheet.json'), 'w'), indent=1)
    for w in windows: print(said(w))


if __name__ == '__main__':
    main()
