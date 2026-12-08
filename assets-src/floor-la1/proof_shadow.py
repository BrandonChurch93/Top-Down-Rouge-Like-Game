"""THE PILLAR'S SHADOW, A SHEET (the floors' builder's row of Dec 7, 2026, said to the lead 10:07 AM MT: on the sheet of
the pillars' repeat a pillar stands with no shadow that reads). The Courtyard's pillars as the game draws them TODAY
beside THE SAME SHADOW LAID WIDER, by code on the dev page, no take. NOTHING IS CUT IN.
  python3 assets-src/floor-la1/proof_shadow.py <the iPad's folder> <the computer's folder> "<which main>"
Each folder is one run of tests/world/floors/dev/courtyard-still.mjs --shadow 0,<widths> (its "through the door" still,
one still for each width, FACTS.json, and TREE.txt, the tree it was made on): one ride, tick and view. A width is a
share of the pillar's body, where the game's is SOLID_SHADOW.wide of src/world/floors/look.ts; the width 0 is the
pillar with no shadow, drawn to measure what today's shadow shows and set in no panel.
IT PROVES, on the stills (PNG), READ FROM THE DRAWN PICTURE, before a page is written:
  1 each still of another width differs from today's;
  2 every px in which it differs lies within GROW px of the box of a shadow that drawing laid (the facts' own list of
    them, in the view of the facts): the pillar, the ground and all else are the same;
  3 no px of a wider shadow is lighter than today's, and the px that differ are more with each wider one;
  4 what today's shadow shows: the px in which today's still differs from the still with no shadow, and by how much.
SHEET_DRY=1: a page under out/ of a tree not as committed, named DRY. It writes proof/shadow-sheet.json."""
import json, os, sys
sys.dont_write_bytecode = True

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
import proof_tufts as pt  # noqa: E402
import proof_pillars as pp  # noqa: E402

OFFER = "the pillars' shadow, an offer: "
# PICKS of this script's own (a sheet's measure, no number of the game).
PACKS_APART = 0      # of 255: one pack, one ride: two stills lie apart where a channel differs at all
GROW = 8             # px: as on the sheet of the pillars' repeat (the still is drawn half-way between two ticks)
SEEN = 8             # of 255: a px today's shadow darkens by this much or more is counted as one an eye might see
ZOOM = 2
RIM = {'ipad': (56, 24), 'wide': (36, 16)}       # px of the still kept beside and over or under a pillar's picture in a close cut
CUT = {'ipad': (500, 400), 'wide': (480, 300)}   # px of the still in a cut at 100 percent about one pillar
INK = (60, 60, 60)
WINDOWS = (('ipad', ('b',)), ('wide', ('a', 'b')))
FAULTS = os.path.join(HERE, 'proof', 'shadow-faults.txt')


def light(a):
    return a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114


def one(folder, window, letters):
    facts = json.load(open(os.path.join(ROOT, folder, 'FACTS.json')))
    today = [s for s in facts['stills'] if s['kind'] == pp.KIND]
    offers = [s for s in facts['stills'] if s['kind'].startswith(OFFER)]
    assert len(today) == 1 and len(offers) >= 3 and facts['offer'] is None, folder
    t = today[0]
    assert t['window'] == window, (folder, t['window'])
    for s in [t] + offers:
        assert pp.sha(s['file']) == s['sha256'], (s['file'], 'the still is not the picture the facts name')
        for k in ('window', 'width', 'height', 'seed', 'level', 'tick', 'view', 'rider'): assert s[k] == t[k], (s['file'], k)
    W, H, v = t['width'], t['height'], t['view']
    ppl = W / v['w']
    A = pt.read(t['file'])
    games = offers[0]['shadow']['today']
    px_of = lambda x, y: ((x - v['x']) * ppl + W / 2, (y - v['y']) * ppl + H / 2)
    # THE PILLARS WHOLE IN THE WINDOW, by the pack's size and anchor at the rules' place (as on the pillars' sheet).
    shown = []
    for p in t['pillars']:
        name = pp.ROWS[p['id'] % len(pp.ROWS)]
        fr, (ax, ay) = pp.FRAMES[name], pp.ANCHOR[name]
        s = fr['wL'] * ppl / (fr['box'][2] - fr['box'][0])
        X, Y = px_of(p['x'], p['y'])
        b = [X + (fr['box'][0] - ax) * s, Y + (fr['box'][1] - ay) * s, X + (fr['box'][2] - ax) * s, Y + (fr['box'][3] - ay) * s]
        if b[0] >= 0 and b[1] >= 0 and b[2] <= W and b[3] <= H: shown.append({'pillar': p['id'], 'picture': name, 'at_px': [round(X, 1), round(Y, 1)], 'picture_box_px': [round(c) for c in b]})
    assert sorted(r['picture'][-1] for r in shown) == sorted(letters), (folder, [r['picture'] for r in shown])
    rows, before = [], None
    for o in sorted(offers, key=lambda s: s['shadow']['wide']):
        wide = o['shadow']['wide']
        assert o['shadow']['today'] == games, o['kind']
        B = pt.read(o['file'])
        apart = np.abs(A - B).max(axis=2) > PACKS_APART
        assert apart.any(), (o['file'], 'the still does not differ from today\'s')
        # the box of each shadow this drawing laid, and of today's at the same pillar (the larger of the two holds every px that may differ)
        near = np.zeros(apart.shape, bool)
        ends = {}
        for sh in o['shadow']['laid']:
            X, Y = px_of(sh['x'], sh['y'])
            k = max(1.0, games / wide) if wide else None
            rx, ry = (sh['wL'] * k / 2 * ppl, sh['hL'] * k / 2 * ppl) if wide else (None, None)
            if not wide:   # the width 0: today's own shadow is what differs; its sides are the widest offer's over that offer's share
                ref = max(offers, key=lambda s: s['shadow']['wide'])['shadow']
                r0 = next(x for x in ref['laid'] if x['id'] == sh['id'])
                rx, ry = r0['wL'] * games / ref['wide'] / 2 * ppl, r0['hL'] * games / ref['wide'] / 2 * ppl
            g = [max(0, int(np.floor(X - rx)) - GROW), max(0, int(np.floor(Y - ry)) - GROW), min(W, int(np.ceil(X + rx)) + GROW), min(H, int(np.ceil(Y + ry)) + GROW)]
            if g[2] > g[0] and g[3] > g[1]: near[g[1]:g[3], g[0]:g[2]] = True
            ends[sh['id']] = [X - sh['wL'] / 2 * ppl, X + sh['wL'] / 2 * ppl]
        assert not (apart & ~near).any(), (o['file'], 'the stills differ away from a shadow', int((apart & ~near).sum()))
        d = light(B) - light(A)       # under 0: the offer's still is darker there
        row = {'wide': wide, 'file': o['file'], 'sha256': o['sha256'], 'shadows_laid': len(o['shadow']['laid']), 'px_that_differ_from_todays': int(apart.sum()),
               'px_darker': int((apart & (d < 0)).sum()), 'px_lighter': int((apart & (d > 0)).sum()), 'darkest_by_of_255': round(float(-d[apart].min()), 1) if wide else None, 'ends_px': ends}
        if wide == 0:
            row['todays_shadow_darkens_px'] = int((apart & (d > 0)).sum())
            row['of_them_by_SEEN_or_more'] = int((apart & (d >= SEEN)).sum())
            row['todays_shadow_darkens_at_most_by_of_255'] = round(float(d[apart].max()), 1)
            assert not (apart & (d < 0)).any(), 'the pillar with no shadow is darker somewhere than today\'s'
        else:
            assert wide > games, (wide, 'no wider than the game\'s')
            assert not (apart & (d > 0)).any(), (o['file'], 'a wider shadow is lighter than today\'s somewhere')
            if before is not None: assert row['px_that_differ_from_todays'] > before, (o['file'], 'a wider shadow does not differ in more px')
            before = row['px_that_differ_from_todays']
        row['still'] = Image.open(os.path.join(ROOT, o['file'])).convert('RGB')
        rows.append(row)
    todays_ends = {}
    ref = max(offers, key=lambda s: s['shadow']['wide'])['shadow']
    for sh in ref['laid']:
        X, _ = px_of(sh['x'], sh['y'])
        half = sh['wL'] * games / ref['wide'] / 2 * ppl
        todays_ends[sh['id']] = [X - half, X + half]
    got = {'window': window, 'folder': folder, 'today': t['file'], 'sha256_today': t['sha256'], 'made': facts['made'], 'seed': t['seed'], 'level': t['level'], 'tick': t['tick'], 'bodies': t['bodies'], 'view': v,
           'px_a_L': round(ppl, 3), 'the_games_width': games, 'pillars_whole_in_the_window': shown, 'widths': [{k: x for k, x in r.items() if k != 'still'} for r in rows]}
    return got, Image.open(os.path.join(ROOT, t['file'])).convert('RGB'), rows, shown, todays_ends


def ticks_at(ends, box, zoom=1):
    cols = [round((e - box[0]) * zoom) for e in ends if box[0] <= e < box[2]]
    return [(cols, INK, False)] if cols else []


def main():
    if len(sys.argv) != 4: sys.exit(__doc__)
    dirs = [os.path.relpath(os.path.abspath(a), ROOT) for a in sys.argv[1:3]]
    main_words = sys.argv[3]
    dry = bool(os.environ.get('SHEET_DRY'))
    trees = {open(os.path.join(ROOT, d, 'TREE.txt')).read().strip() for d in dirs}
    assert len(trees) == 1, ('the stills are not of one tree', trees)
    tree = trees.pop()
    head = p25.git('rev-parse', 'HEAD').stdout.strip()
    if not dry:
        assert p25.git('status', '--porcelain').stdout.strip() == '', 'the tree is not as committed'
        apart_files = p25.git('diff', '--name-only', tree, head).stdout.split('\n')
        own = {'assets-src/floor-la1/proof_shadow.py', 'assets-src/floor-la1/proof/shadow-faults.txt', 'assets-src/floor-la1/RECIPE.md', 'work/reports/floors_builder.md', ''}
        assert set(apart_files) <= own, ('the stills are of a tree that differs from this one by more than this script, its faults, the recipe and the report', apart_files)
    got = [one(d, w, letters) for d, (w, letters) in zip(dirs, WINDOWS)]
    start = p25.setting('field_zoom_start')
    games = got[0][0]['the_games_width']
    widths = [r['wide'] for r in got[0][2] if r['wide']]
    assert all([r['wide'] for r in g[2] if r['wide']] == widths and g[0]['the_games_width'] == games for g in got), 'the two windows are not of the same widths'
    numbers = {'made': 'python3 assets-src/floor-la1/proof_shadow.py ' + ' '.join(dirs + [json.dumps(main_words)]), 'dry': dry, 'the_tree_of_the_stills': tree, 'the_tree_of_this_script': head, 'main': main_words,
               'PACKS_APART_of_255': PACKS_APART, 'GROW_px': GROW, 'SEEN_of_255': SEEN, 'windows': [g[0] for g in got], 'pages': []}
    faults = open(FAULTS).read().strip().split('\n')
    line = pt.line_of('src/world/floors/look.ts', 'export const SOLID_SHADOW')
    title = f"Dusk Knight - Working - The pillar's shadow, today beside the same shadow laid wider, LA1.3, the iPad at the closer start and the computer at the whole view, {main_words}" + (' DRY' if dry else '')
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. NOTHING IS CUT IN: the wider shadows are drawn by the dev page alone; the game draws the first panel of each row."
    words = {'ipad': f'at the closer start (field_zoom_start {start} of src/data/settings.json, read)', 'wide': 'at the whole view (a view of 1, by name)'}

    def proved(g):
        f, _, rows, shown, _ = g
        none = rows[0]
        assert none['wide'] == 0
        said = '; '.join(f"the width {r['wide']}: {r['px_that_differ_from_todays']:,} px differ from today's, every one darker (by {r['darkest_by_of_255']} of 255 at the most), none lighter, all within {GROW} px of a shadow that drawing laid" for r in rows[1:])
        return (f"{pp.WINDOW[f['window']]}, {words[f['window']]}, tick {f['tick']}, {f['px_a_L']} px a L, {none['shadows_laid']} pillars drawn: TODAY'S SHADOW (the width {games}) darkens {none['todays_shadow_darkens_px']:,} px of the still against the same still with no shadow, "
                f"by {none['todays_shadow_darkens_at_most_by_of_255']} of 255 at the most, {none['of_them_by_SEEN_or_more']:,} of them by {SEEN} or more. LAID WIDER: " + said + '.')

    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', ' '.join(faults)),
        ('WHAT THIS IS',
         "MY OWN FAULT of the sheet of the pillars' repeat (mailed Dec 7, 2026, 10:04 AM MT): \"FLAT: I see no cast shadow under a pillar on this ground at either window\". The game lays a contact shadow under each pillar (game-plan/BALANCE-feel.md l.216, the plan's shadow; src/world/floors/things.ts, shadowOf), "
         f"as wide as {games} of the pillar's body by a PICK of mine (src/world/floors/look.ts l.{line}, SOLID_SHADOW.wide: \"a little wider than the stone\"); the pillar's own base is wider than that, so nearly all of it lies under the picture. "
         f"EACH ROW: the pillar TODAY, then THE SAME SHADOW at the widths {', '.join(str(w) for w in widths)} of the body: the game's own picture of the shadow, its place, its tint and its strength, both its sides grown alike; nothing else moves. "
         "Cuts at 100 percent are the still's own px, not scaled; the close cuts are each px of the still twice, not smoothed."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT',
         "NO TAKE WAS MADE FOR THIS SHEET. THE WIDER SHADOWS ARE BY CODE on the dev page (tests/world/floors/dev/courtyard.ts, pngShadow): the game's own painter of the pillar, run with a sink that hands every call on as it is but the shadow's, whose two sides it grows. "
         "THE SHADOW'S PICTURE is the common pack's soft shadow, another part's (body-common/shadow, the bodies'; how it was made I have not read: UNKNOWN to me), drawn as the game draws it. "
         "THE THREE PICTURES OF THE PILLAR are cut by script (make.py through solids.py) from ONE TAKE, generated: original/solid_pillar_sheet_t2.png, model gpt_image_2_6_flare, the tool's bytes untouched; pillar sheet takes 2 made, 1 in use; pillar reference 1 made, 1 in use. "
         "THE GROUND, THE FLOWERS AND STONES OF THE FIELD are cut by script from takes, generated: " + '; '.join(f'{k}: {v}' for k, v in pt.MODELS.items()) + '. Takes made and in use before: ' + pt.TAKES
         + '. The knight is of another part.'),
        ('THE TREE AND THE RIDE',
         f"THE STILLS WERE MADE ON THE TREE {tree} ({main_words}, merged under it); this script ran on {head}" + (', NOT AS COMMITTED (a dry page)' if dry else ', as committed') + '; the two differ by this script, its list of faults, the recipe and my report at most (asserted). '
         f"The dev page's own ride of the real rules by inputs alone, seed {got[0][0]['seed']}, toward the pillars shown (no committed replay; no stored ride was recorded or played); assets-src/ packed by the game's own packer under out/ and entered through the app's door; "
         "the build's own scene and painters, no interface; each still drawn by the page's own scene half-way between two ticks, not window.game.draw(); after the widths the whole was drawn once more and was today's still to the byte."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE',
         'EACH WIDER SHADOW DIFFERS FROM TODAY\'S, ONLY AT A SHADOW, AND ONLY DARKER. ' + ' '.join(proved(g) for g in got)
         + f" A shadow's box is its sides as the drawing laid them at the pillar's place of the rules in the view the facts name; the {GROW} px are this script's own allowance for the half tick the drawn view stands behind it. The {SEEN} of 255 is this script's own word for a darkening an eye might see, not a measure of seeing."),
        ('THE MARGIN', "THE TICKS OVER A PANEL stand at the two ends of the shadow as that panel's drawing laid it (over today's panel: the ends of today's shadow), DARK GREY. Where the ticks stand inside the pillar's base the shadow lies under it. A panel with no tick: the shadow's ends lie past the cut."),
    ]
    p35.OUT = os.path.join(ROOT, 'out', 'work', 'floors', 'shadow-sheet') if dry else os.path.join(HERE, 'proof')
    os.makedirs(p35.OUT, exist_ok=True)
    for old in os.listdir(p35.OUT):
        if "The pillar's shadow" in old: os.remove(os.path.join(p35.OUT, old))
    blocks, cuts = [], []
    for f, today, rows, shown, todays_ends in got:
        W, H = today.size
        win = f['window']
        for r in shown:
            b = r['picture_box_px']
            box = pp.cut_about(W, H, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, *CUT[win])
            rx, ry = RIM[win]
            cb = (max(0, b[0] - rx), max(0, b[1] - ry), min(W, b[2] + rx), min(H, b[3] + ry))
            big = lambda im: im.crop(cb).resize(((cb[2] - cb[0]) * ZOOM, (cb[3] - cb[1]) * ZOOM), Image.NEAREST)
            whole = [(f"TODAY, the width {games}: pillar {r['pillar']} (picture {r['picture'][-1]}), at 100 percent", today.crop(box), ticks_at(todays_ends[r['pillar']], box))]
            close = [(f"TODAY, the width {games}, {ZOOM}00 percent", big(today), ticks_at(todays_ends[r['pillar']], cb, ZOOM))]
            for o in rows[1:]:
                e = o['ends_px'][r['pillar']]
                whole.append((f"THE WIDTH {o['wide']}, at 100 percent", o['still'].crop(box), ticks_at(e, box)))
                close.append((f"THE WIDTH {o['wide']}, {ZOOM}00 percent", big(o['still']), ticks_at(e, cb, ZOOM)))
            cuts.append({'window': win, 'pillar': r['pillar'], 'cut_px': list(box), 'close_cut_px': list(cb)})
            blocks.append((f"{pp.WINDOW[win]}, {words[win]}, pillar {r['pillar']} (picture {r['picture'][-1]}): {f['px_a_L']} px a L, tick {f['tick']}", [whole, close]))
    for g in got:
        for r in g[0]['widths']: r['ends_px'] = {str(k): [round(x, 1) for x in v] for k, v in r['ends_px'].items()}
    p35.page(title, under, legend, blocks, title, numbers)
    numbers['the_panels_cuts'] = cuts
    json.dump(numbers, open(os.path.join(p35.OUT, 'shadow-sheet.json'), 'w'), indent=1)
    for g in got: print(proved(g))


if __name__ == '__main__':
    main()
