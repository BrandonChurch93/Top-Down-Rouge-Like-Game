#!/usr/bin/env python3
"""THE BRIGAND CROSSBOWMAN'S TELL IN THE REAL LEVEL, BEFORE AND AFTER HIS SIGHT'S GLINT WAS LAID (the lead's order
bod166 of Dec 10, 2026, 1:40 AM MT: "a sheet of his tell before and after at true size on the computer and the
upright phone"; game-plan/ENEMIES-behaviours.md l.246; the keeper's rows O2576 and O2587).

  node src/world/bodies/dev/sight-glint-still.mjs --seed 20261202      (the stills, out/work/bodies/sightglint/SIGHT-GLINT.json)
  python3 assets-src/body-common/sight-glint-proof.py
  python3 assets-src/body-common/sight-glint-proof.py elite      the elite's (the stills by --part body-la1-brigand-crossbowman-elite --out out/work/bodies/sightglint-elite)
      proves, measures and lays the sheet into proof/, with sight-glint-measures.json

WHAT THE STILLS ARE (sight-glint-still.mjs): cuts of the level's own window on the bodies' dev page, LA1.2 ridden by
the real rules on the seed, round the first Brigand Crossbowman that plays his Single Bolt whole and well inside the
view; of his tell the first step of W1, of W2 and of W3, and steps of W3 to its last; each step AFTER (as the game
lays it) and BEFORE (the same step, the glint's shapes not laid: what main drew).

THE PROOF, on the stills themselves; the script STOPS and writes no sheet when one fails:
- every still is the file its list names (sha256);
- on W1, on W2 and on W3's first step the page counted NO shape of the glint, and BEFORE and AFTER are one picture;
- on every later step of W3 the page counted the glint's shapes, and BEFORE and AFTER differ pixel for pixel;
- WHERE THEY DIFFER IS AT THE QUARREL'S HEAD: the middle of the pixels that differ lies within the glint's own reach
  of the middle of the head's red (the active danger colour of the plan, found in the BEFORE cut by its red over its
  green and blue: the red pixel nearest the changed pixels' middle and those that touch it): the sight's place takes the key's lean (O2587);
- the stills of one window are of one size.
No number of the game is typed here.
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S
import differ as D


def module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


P = module('painted_proof', os.path.join(ROOT, 'assets-src', 'body-ice', 'painted-proof.py'))

# WHOSE SHEET (the first word of the command line; none: the regular's). Each: the run's folder, the folder of the
# sheet and its measures, the sheet's words that are his alone.
ELITE_PART = 'body-la1-brigand-crossbowman-elite'
WHOSE = {
    'regular': {
        'run': 'out/work/bodies/sightglint', 'proof': os.path.join(HERE, 'proof'), 'faults': os.path.join(HERE, 'sight-glint-faults.txt'),
        'stem': "Dusk Knight - Brigand Crossbowman, his tell in the real level before and after his sight's glint, step by step at 100 percent and the sight's key enlarged",
        'title': "THE BRIGAND CROSSBOWMAN'S TELL IN THE REAL LEVEL, BEFORE AND AFTER HIS SIGHT'S GLINT: W3 now shows where the shot will come from (a WORKING picture)",
    },
    'elite': {
        'run': 'out/work/bodies/sightglint-elite', 'proof': os.path.join(HERE, '..', ELITE_PART, 'proof'), 'faults': os.path.join(HERE, '..', ELITE_PART, 'sight-glint-faults.txt'),
        'stem': "Dusk Knight - Elite Brigand Crossbowman, his tell in the real level before and after his sight's glint, step by step at 100 percent and the sight's key enlarged",
        'title': "THE ELITE BRIGAND CROSSBOWMAN'S TELL IN THE REAL LEVEL, BEFORE AND AFTER HIS SIGHT'S GLINT: his W3 now shows where the shot will come from; his W4 lays none (a WORKING picture)",
    },
}
WHO = sys.argv[1] if len(sys.argv) > 1 else 'regular'
if WHO not in WHOSE:
    sys.exit(f"STOPPED: whose sheet? one of {', '.join(WHOSE)}")
PROOF = os.path.normpath(WHOSE[WHO]['proof'])
SAID = WHOSE[WHO]['run'] + '/SIGHT-GLINT.json'
STEM = WHOSE[WHO]['stem']
ORDER = ('wide', 'ipad', 'phoneUpright', 'phoneSideways')
# THE ELITE'S SHEETS, one a window (his tell has nine steps to show and his cuts are larger: one sheet of both windows
# came to 9,460,414 bytes, the limit is 3,000,000; at a share of 0.62 the upright phone's came to 3,211,123). The page's own, no number of the game: the share of a cut's width
# that a row shows of it, round his feet, at 100 percent; the shares of its width and height the enlarged row shows,
# round the glint.
ROW_SHARE = 0.46
NEAR_SHARE = (0.34, 0.5)
# the proof's own, no number of the game: how much redder than green and blue a pixel of the quarrel's head is, and how
# near the changed pixels' middle must lie to the head's middle, in the changed pixels' own box (its longer side)
RED_OVER, NEAR = 70, 0.25


def changed(a, b):
    """The pixels at which two stills differ: a mask."""
    return np.any(np.asarray(a, dtype=np.int16) != np.asarray(b, dtype=np.int16), axis=-1)


def head_of(im, near_xy, reach):
    """The middle of the quarrel's head's red within `reach` px of a point of the still; None where no such red stands."""
    px = np.asarray(im, dtype=np.int16)
    red = (px[..., 0] - np.maximum(px[..., 1], px[..., 2]) > RED_OVER)
    ys, xs = np.nonzero(red)
    keep = (np.abs(xs - near_xy[0]) <= reach) & (np.abs(ys - near_xy[1]) <= reach)
    if not keep.any():
        return None
    # the head's red alone, not a red of his clothes that the reach takes in: the red pixel nearest the point and
    # those that touch it, a pixel at a time
    xs, ys = xs[keep], ys[keep]
    d = (xs - near_xy[0]) ** 2 + (ys - near_xy[1]) ** 2
    todo, mine = [int(np.argmin(d))], set()
    while todo:
        i = todo.pop()
        if i in mine:
            continue
        mine.add(i)
        todo.extend(int(j) for j in np.nonzero((np.abs(xs - xs[i]) <= 1) & (np.abs(ys - ys[i]) <= 1))[0] if int(j) not in mine)
    own = sorted(mine)
    return float(xs[own].mean()), float(ys[own].mean()), len(own)


def main():
    said = json.load(open(os.path.join(ROOT, SAID)))
    cases = [n for n in ORDER if n in said['cases']]
    if not cases:
        sys.exit('STOPPED: the run holds no case')

    def pic(cut):
        raw = open(os.path.join(ROOT, cut['file']), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != cut['sha256']:
            sys.exit(f"STOPPED: {cut['file']} is not the still its list names")
        return Image.open(io.BytesIO(raw)).convert('RGB')

    measures = {'tree': S.tree(), 'runTree': said['tree'], 'main': S.main_of(), 'browser': said['browser'], 'drawing': said['drawing'], 'seed': said['seed'], 'cases': {}}
    pairs = same = unseen = 0
    parts = []
    spans = {}
    for name in cases:
        c = said['cases'][name]
        what = S.WINDOWS[name]
        shots = c['shots']
        ims = {s['what']: {k: pic(v) for k, v in s['cuts'].items()} for s in shots}
        if len({im.size for two in ims.values() for im in two.values()}) != 1:
            sys.exit(f'STOPPED: {what}: the stills are not of one size')
        m = measures['cases'][name] = {k: c[k] for k in ('window', 'width', 'height', 'capRow', 'seed', 'rider', 'level', 'body', 'id', 'form', 'card', 'tell', 'keyStarts', 'pxPerL')}
        m['steps'] = []
        m['facing'] = sorted({s['facing'] for s in shots})
        lit = []
        first_part = len(parts)
        for s in shots:
            two = ims[s['what']]
            n, seen = D.measure(two['before'], two['after'])
            # no glint: on the keys before the sight's, on the sight's key's first step, and on a key after it (an elite's W4)
            # the sight's key's first step is dark where the key begins ON a step (the share gone is nothing); where it
            # begins between two steps (an elite's tell: its keys' starts are no whole steps) that step is lit already
            first = s['key'] != 3 or (s['what'] == 'w3-first' and float(c['keyStarts'][2]).is_integer())
            row = {'what': s['what'], 'key': s['key'], 'step': s['step'], 'tick': s['tick'], 'laid': s['laid'], 'glintShapes': s['shapes'], 'beforeAndAfterDifferPx': n}
            if first:
                if s['shapes'] != 0 or n != 0:
                    sys.exit(f"STOPPED, no sheet written: {what}: {s['what']} (step {s['step']} of the tell): the page counted {s['shapes']} shapes of the glint and BEFORE and AFTER differ in {n} pixels, where no glint is due")
                same += 1
            else:
                if not (s['shapes'] > 0 and s['dropped'] == s['shapes']):
                    sys.exit(f"STOPPED, no sheet written: {what}: {s['what']} (step {s['step']} of the tell): the page counted {s['shapes']} shapes of the glint ({s['dropped']} dropped for the still before)")
                if s['what'] == 'w3-first' and n == 0:
                    # the key began between two steps: the share of it gone is under one step, the shapes are laid and change no pixel yet
                    row['laidAndNoPixelChanged'] = True
                    unseen += 1
                    m['steps'].append(row)
                    continue
                D.must_differ(two['before'], two['after'], f"{what}: {s['what']}: before and after")
                pairs += 1
                # WHERE THEY DIFFER IS AT THE QUARREL'S HEAD
                mask = changed(two['before'], two['after'])
                ys, xs = np.nonzero(mask)
                mid = (float(xs.mean()), float(ys.mean()))
                reach = max(int(xs.max() - xs.min()), int(ys.max() - ys.min())) + 1
                head = head_of(two['before'], mid, reach)
                if head is None:
                    sys.exit(f"STOPPED, no sheet written: {what}: {s['what']}: no red of a quarrel's head stands within {reach} px of the changed pixels' middle {mid}")
                off = (mid[0] - head[0], mid[1] - head[1])
                row.update({'glintMiddlePx': [round(mid[0], 2), round(mid[1], 2)], 'glintBoxPx': reach, 'headRedMiddlePx': [round(head[0], 2), round(head[1], 2)], 'headRedPx': head[2], 'glintFromHeadPx': [round(off[0], 2), round(off[1], 2)]})
                if max(abs(off[0]), abs(off[1])) > NEAR * reach:
                    sys.exit(f"STOPPED, no sheet written: {what}: {s['what']}: the glint's middle lies {off[0]:.1f}, {off[1]:.1f} px from the middle of the quarrel's head's red; its own box is {reach} px")
                lit.append(s)
            m['steps'].append(row)
        if not lit:
            sys.exit(f'STOPPED, no sheet written: {what}: no step of the sight\'s key shows the glint')

        def word(s):
            k = f"W{s['key']}"
            if s['what'] in ('w1', 'w2'):
                return f"{k}, its first step: step {s['step'] + 1} of the tell's {c['tell']['steps']}"
            if s['what'] == 'w3-first':
                return f"W3, its first step (step {s['step'] + 1}): " + ('the glint opens from nothing' if float(c['keyStarts'][2]).is_integer() else 'the glint is laid and changes no pixel yet' if any(r.get('laidAndNoPixelChanged') for r in m['steps'] if r['what'] == 'w3-first') else 'the glint opens')
            if s['what'] == 'w4-first':
                return f"W4, its first step (step {s['step'] + 1}): the sight's key is past, no glint"
            if s['what'] == 'w4-last':
                return f"W4, step {s['step'] + 1} of the tell: the last before the release"
            w3_last = [x for x in shots if x['key'] == 3][-1]
            return f"W3, step {s['step'] + 1} of the tell" + ((': the last before the release' if w3_last is shots[-1] else ": the key's last step") if s is w3_last else '')

        offs = [r['glintFromHeadPx'] for r in m['steps'] if 'glintFromHeadPx' in r]
        parts.append((
            f"{what.upper()} ({c['width']}x{c['height']}, {c['pxPerL']:.2f} px a L, cap row {c['capRow']}): {c['level']}, seed {c['seed']}; the body {c['id']} of the run ({c['form']}) plays \"{c['card']}\": his tell is steps {c['tell']['since']} to {c['tell']['until']} of the rules "
            f"({c['tell']['steps']} steps); his {len(c['keyStarts'])} keys begin at steps {', '.join(str(k + 1) for k in c.get('keyFirstSteps', c['keyStarts']))} of it. The glint's shapes the page counted, step by step as shown: {' '.join(str(s['shapes']) for s in shots)}. "
            f"MEASURED on the stills: the middle of the pixels the glint changes lies {min(abs(o[0]) for o in offs):.1f} to {max(abs(o[0]) for o in offs):.1f} px beside and {min(abs(o[1]) for o in offs):.1f} to {max(abs(o[1]) for o in offs):.1f} px over or under the middle of the red of his quarrel's head.",
            20, S.TITLE, None))
        if WHO == 'elite':
            # a row shows of each cut the part round his feet (he stands still in his tell; one box for all), at 100 percent
            cw, ch = ims[shots[0]['what']]['after'].size
            rw = round(cw * ROW_SHARE)
            rx = min(max(round(shots[0]['px'][0] - shots[0]['box']['x'] - rw / 2), 0), cw - rw)
            row_of = lambda im: im.crop((rx, 0, rx + rw, ch))
            # the enlarged row shows the part round the middle of the pixels the glint changes on the key's last step
            gx, gy = [r for r in m['steps'] if 'glintMiddlePx' in r][-1]['glintMiddlePx']
            nw, nh = round(cw * NEAR_SHARE[0]), round(ch * NEAR_SHARE[1])
            nx, ny = min(max(round(gx - nw / 2), 0), cw - nw), min(max(round(gy - nh / 2), 0), ch - nh)
            near_of = lambda im: im.crop((nx, ny, nx + nw, ny + nh))
            cut_word = f"each cut at 100 percent, its {rw} px round his feet of the still's {cw}"
            near_word = f", the {nw}x{nh} px round the glint"
        else:
            row_of = near_of = lambda im: im
            cut_word, near_word = 'each cut at 100 percent', ''
        parts.append((f"BEFORE: the tell as main {measures['main'][5:]} draws it, {cut_word} (the same steps, the glint's shapes not laid).", P.SMALL, S.TITLE, P.beside([P.captioned(row_of(ims[s['what']]['before']), word(s)) for s in shots])))
        parts.append((f"AFTER: the same steps as the game lays them on this tree, {cut_word}.", P.SMALL, S.TITLE, P.beside([P.captioned(row_of(ims[s['what']]['after']), word(s)) for s in shots])))
        near = [(lit[0], 'after'), (lit[-1], 'before'), (lit[-1], 'after')] + ([(shots[-1], 'after')] if shots[-1]['key'] == 4 else [])
        parts.append((
            f"THE SIGHT'S KEY at {P.ZOOM}00 percent, nearest pixel{near_word} (the game draws it at the size of the rows above): the glint's first step shown AFTER, and the key's last step BEFORE and AFTER" + ("; and W4's last step AFTER." if shots[-1]['key'] == 4 else '.'),
            P.SMALL, S.TITLE, P.beside([P.captioned(P.big(near_of(ims[s['what']][way])), f"{way.upper()}: {word(s)}") for s, way in near])))
        spans[name] = (first_part, len(parts))
    measures['pairsThatDiffer'] = pairs
    measures['pairsThatAreOnePicture'] = same
    print(f'MEASURED {pairs} pairs of stills differ, {same} pairs are one picture')

    main_word = S.main_of()
    faced = {s['facing'] for n in cases for s in said['cases'][n]['shots']}
    not_faced = '' if len(faced) > 1 else f"a Crossbowman facing {'left' if 1 in faced else 'right'} (every run gave one facing {'right' if 1 in faced else 'left'}); "
    whose_part = "this painter's" if WHO == 'elite' else "the knight's painter's"
    # the windows this run did not ride, said by name (none: every window was ridden)
    left = [S.WINDOWS[n] for n in ORDER if n not in cases]
    not_run = ('the ' + ' and the '.join(left) + '; ') if left else ''
    regular = [
        "WHAT IS SHOWN: the Brigand Crossbowman's wind-up in the real level where a player first meets him (game-plan/ENEMIES-rosters.md l.67, Level 2), on the bodies' dev page with the game's own painted floor, marks, effects, knight and bodies, the real rules riding the seed. "
        "The plan (game-plan/ENEMIES-behaviours.md l.244 and l.246): a regular has no ground mark before release, \"The wind-up is the warning\"; \"W3 holds the straight aiming silhouette, sight glint at the origin\".",
        "THE FAULT (found by the knight's painter, Dec 10, 2026, 1:30 AM MT; the lead's order bod166): the glint was made by the effects' painter (src/world/effects/shots.ts, sightGlint) and laid by nothing of the game. "
        "BUILT: the body's painter lays it (src/world/bodies/sight.ts; regular.ts, RegularBody.over) on every step of the sight's key, at the sight's place his painter measured on the kept key (assets-src/body-la1-brigand-crossbowman/release.json), "
        "mirrored by his facing, scaled by the pose's squash and turned by the pose's lean about his feet, with the share of that key's time that is gone. The glint's look is the effects' painter's and is not changed: it opens over the first third of W3 and stands to the release.",
        f"MEASURED before the sheet was written: {same} pairs BEFORE and AFTER on W1, W2 and W3's first step are one picture and the page counted no shape of the glint there; {pairs} pairs on the later steps of W3 differ pixel for pixel, the page counted the glint's shapes on each, "
        "and the middle of the changed pixels lies at the red of his quarrel's head. tests/world/bodies/sight-glint.test.ts holds the place and the share on the painter itself, a step at a time.",
        "HIS ELITE lays a glint by a measure of his own part (assets-src/body-la1-brigand-crossbowman-elite/release.json; his own two sheets). NOT DONE: his tougher part has no measure of its own sight on this tree and lays no glint (it is of pictures of its own). NOT RUN, NOT SEEN: " + not_run + "the glint as motion (stills alone, no film); the app's own window (these are the dev page's cuts of the level's scene); a crowd about him; " + not_faced + "a held or a hit Crossbowman in his tell; sound.",
    ]
    elite = [
        "WHAT IS SHOWN: the elite Brigand Crossbowman's wind-up in a real level of Borderland Keep, on the bodies' dev page with the game's own painted floor, marks, effects, knight and bodies, the real rules riding the seed. "
        "The plan (game-plan/ENEMIES-behaviours.md l.245): \"W3 holds the straight aiming silhouette, sight glint at the origin. Elite W4 reveals a forked charge at the muzzle.\"",
        "THE FAULT (NOT DONE of the lead's order bod166): the elite's part held no measure of its own sight, so his W3 laid no glint. "
        "BUILT: assets-src/body-la1-brigand-crossbowman-elite/release.json, made by release.py from his own kept keys by the regular's measure (the middle of the quarrel's head on windup-3), never typed; the body's painter (src/world/bodies/sight.ts) reads it and no code of the game is changed. The rules give him the card \"Fan Shot, elite Skirmisher\" (l.252 to l.256: \"W3 hold aim, W4 muzzle branches into three\"); the glint is of the key, whichever card plays it. "
        "The glint's look is the effects' painter's and is not changed; its size is the shot's disk as on the regular and does not grow with the body (a PICK: sight.ts l.27 to l.30).",
        f"MEASURED before the sheet was written: {same} pairs BEFORE and AFTER on W1, W2 and W4 are one picture and the page counted no shape of the glint of his there; " + (f"{unseen} pairs on W3's first step are one picture though the page counted the glint's shapes of his (the key begins between two steps of the rules, so under one step of it is gone); " if unseen else '') + f"{pairs} pairs on the steps of W3 differ pixel for pixel, the page counted the glint's shapes of his on each, "
        "and the middle of the changed pixels lies at the red of his quarrel's head. tests/world/bodies/sight-glint.test.ts holds the place, the share and the empty W4 on the painter itself, a step at a time.",
        "WHAT THE RIDE GAVE, not staged: the first elite of the seed who plays his card whole inside the view, in each window; the knight is kept alive by the page and rides where the stored ride takes him, before the body or not. "
        "NOT DONE: his tougher part (its release.json is the knight's painter's, on a head not yet under this tree). NOT RUN, NOT SEEN: " + not_run + "the glint as motion (stills alone, no film); the app's own window (these are the dev page's cuts of the level's scene); " + not_faced + "a held or a hit Crossbowman in his tell; sound.",
    ]
    common = (elite if WHO == 'elite' else regular) + [
        "__FAULTS__",
        f"The body's keys are generated WORKING pictures of {whose_part} part; the glint is shapes of code, no picture. No take was made for this sheet. Made on {main_word}.",
        "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.",
    ]
    os.makedirs(os.path.join(ROOT, 'out', 'work', 'bodies'), exist_ok=True)
    wide = max(r.width for _, _, _, r in parts if r is not None)
    laid = []
    for text, size, colour, r in parts:
        words = P.label(text, size=size, colour=colour, width=wide)
        laid.append(words if r is None else P.under([words, r], gap=4))
    body = P.under(laid, gap=P.GAP // 2)
    faults = os.path.normpath(WHOSE[WHO]['faults'])
    if not os.path.exists(faults):
        body.save(os.path.join(ROOT, 'out', 'work', 'bodies', f'sight-glint-look-{WHO}.png'))
        json.dump(measures, open(os.path.join(ROOT, 'out', 'work', 'bodies', 'sight-glint-measures.json'), 'w'), indent=1)
        sys.exit(f'STOPPED before the sheet: {faults} is not written: what a fresh eye faults is said on the sheet, after a look at out/work/bodies/sight-glint-look-{WHO}.png')
    common[common.index('__FAULTS__')] = ' '.join(open(faults).read().split())
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    # the regular: one sheet of all the windows; the elite: one sheet a window, each with the whole legend
    sheets = [(cases, body)] if WHO != 'elite' else [([n], P.under(laid[spans[n][0]:spans[n][1]], gap=P.GAP // 2)) for n in cases]
    measures['sheets'] = []
    for names, rows in sheets:
        sheet = S.legend(rows, WHOSE[WHO]['title'], common)
        fname = f"{STEM}, {', '.join(S.WINDOWS[n] for n in names)}, {main_word} - {sheet.width}x{sheet.height}.jpg"
        size = S.write(sheet, os.path.join(PROOF, fname))
        measures['sheets'].append({'file': fname, 'bytes': size})
        print(f'{fname}  {size} bytes')
    json.dump(measures, open(os.path.join(PROOF, 'sight-glint-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
