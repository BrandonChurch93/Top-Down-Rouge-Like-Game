#!/usr/bin/env python3
"""assets-src/floor-la1/proof_motion_bound.py: THE GROUND WITH THE DARK SIDE OF ITS STEP OF SHARPENING BOUNDED, WHILE THE
VIEW MOVES, BESIDE THE MILD STEP AS IT WAS (row O2763 of work/OWED.md; my own next row by the lead's fb36 of Dec 10,
2026, 2:14 PM MT and the keeper's word of 2:24 PM MT: "the bound in MOTION, a sheet alone"). The mild step got this look
on Dec 9 before its pack (proof_motion.py; the lead's word of Dec 9, 4:37 PM MT: "MOTION ... if the grass shimmers as
the view moves, lower the step"); the bound changes the tile again, so the look is taken again. A sheet alone: no file
of the game moves.

  (the mild tile as it was, the file of the commit 6dbb2287 held to proof/wear-sheet.json, with an offer.json of
   offer_sharp.py's kind, into out/work/floors/sharp-mild: said in RECIPE.md)
  node tests/world/floors/dev/courtyard-still.mjs --windows wide,phoneUpright --motion 6 --out out/work/floors/motion-today-one
  node tests/world/floors/dev/courtyard-still.mjs --windows wide,phoneUpright --view data --motion 6 --packed --out out/work/floors/motion-today-data
  node tests/world/floors/dev/courtyard-still.mjs --windows wide,phoneUpright --motion 6 --offer out/work/floors/sharp-mild --packed game --out out/work/floors/motion-mild-one
  node tests/world/floors/dev/courtyard-still.mjs --windows wide,phoneUpright --view data --motion 6 --offer out/work/floors/sharp-mild --packed --out out/work/floors/motion-mild-data
  (git rev-parse HEAD > TREE.txt in each folder; after each run, the game's before the mild's:)
  python3 assets-src/floor-la1/proof_motion.py cut <the run's folder> today|mild whole|closer out/work/floors/motion-kept
  python3 assets-src/floor-la1/proof_motion_bound.py out/work/floors/motion-kept "<main, in words>" assets-src/floor-la1/proof/motion-bound-faults.txt assets-src/floor-la1/proof/motion-bound-seen.txt

THE CUTS are proof_motion.py's own (its `cut`: the same patch of plain grass followed step by step, the measures, the
tile read back from the drawn picture). In ITS words `today` is the game's own files and `mild` the offer; SINCE THE
BOUND the game's own tile is the BOUNDED one, and the offer here is the mild tile as it was. This script reads those
cuts and writes its own pages with the right words. It changes no pixel of a cut.

IT PROVES BEFORE IT WRITES, for each view and window: the two rides are of one tree, one seed, the same ticks, views and
boxes; the game's run named no offer and its tile is the one frames.json names and says bounded; the offered tile is
the mild tile that was looked at (proof/wear-sheet.json); each cut is the file its record names (sha256); the two differ
at every step; THE BOUND MOVES NO MORE THAN THE MILD STEP: in every pair of steps one after the other the mean change of
a px of the followed ground with the bound is no greater than with the mild step, and its spread over all steps no
greater (asserted); the ground is still drawn fine (the bound's mean step at least KEEPS of the mild's).
It writes proof/motion-bound-sheet.json.

THE OTHER TWO WINDOWS (the iPad, the sideways phone), a second sheet of the same make: the four runs with
`--windows ipad,phoneSideways` into folders of their own, and `MOTION_WINDOWS=ipad,phoneSideways` before the cuts and
before this script, with a folder of cuts, a faults' file and a file of what is seen of its own. It writes
proof/motion-bound-sheet-ipad-phoneSideways.json and leaves the first sheet's pages be.

ANOTHER RIDE (the first sheets' own fault: "one ride straight up the screen"): the four runs with `--toward 1` (the
knight rides aslant, up and to the right: the view moves along both axes of the screen) or `--toward 1,2` (sideways, to
the right), and `MOTION_RIDE=aslant` or `MOTION_RIDE=sideways` before this script, with a folder of cuts, a faults' file
and a file of what is seen of its own. The script holds the ride's word to the way the view moved in the stills' own
facts (asserted) and writes proof/motion-bound-sheet-<ride>.json and pages that name the ride; without MOTION_RIDE it is
as it was and holds that the view moved straight up or down."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
sys.path.insert(0, HERE)
import proof_motion as pm  # noqa: E402
import proof25 as p25      # noqa: E402
import proof35 as p35      # noqa: E402

WINDOWS, SHORT, VIEWS = pm.WINDOWS, pm.SHORT, pm.VIEWS
ROLE = {'mild': 'mild', 'bound': 'today'}          # this sheet's word : the word of proof_motion.py's cut
WORD = {'mild': 'THE MILD STEP AS IT WAS', 'bound': 'ITS DARK SIDE BOUNDED'}
ORDER = ('mild', 'bound')
MARK = 'The bounded step of sharpening while the view moves'
# The sheet of the two windows of Dec 9 keeps its names; a sheet of other windows (MOTION_WINDOWS, read by proof_motion.py) says so.
DEC9 = list(WINDOWS) == ['wide', 'phoneUpright']
OTHERS = '' if DEC9 else 'the other two windows, '
# THE RIDE of a sheet: straight up the screen unless MOTION_RIDE names another (the stills' run rode it: --toward).
RIDES = {'': ('', 'straight up the screen (toward the middle of the first two pillars)', lambda dx, dy: dx == 0 and dy != 0),
         'aslant': ('the knight riding aslant, ', 'ASLANT, up and to the right (toward the second pillar, --toward 1): the view moves along both axes of the screen at once', lambda dx, dy: dx != 0 and dy != 0),
         'sideways': ('the knight riding sideways, ', 'SIDEWAYS, to the right (toward the middle of the second and the third pillar, --toward 1,2): the view moves along the screen\'s width alone', lambda dx, dy: dx != 0 and dy == 0)}
RIDE = os.environ.get('MOTION_RIDE', '')
assert RIDE in RIDES, f'MOTION_RIDE names no ride of this script: {RIDE}'
RIDING, RIDE_SAID, RIDE_HOLDS = RIDES[RIDE]
RECORD = 'motion-bound-sheet' + (f'-{RIDE}' if RIDE else '') + ('' if DEC9 else f"-{'-'.join(WINDOWS)}") + '.json'
KEEPS = 0.8                        # the script's own, no number of the game: the bound's mean step is at least this share of the mild's
FIRST = pm.SHOWN[0]                # the step shown at true size; the change shown is from it to the next


def main():
    keep, main_said, fault_file, seen_file = sys.argv[1:5]
    fault, seen = (' '.join(open(p).read().split()) for p in (fault_file, seen_file))
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    got = {(k, v): json.load(open(os.path.join(ROOT, keep, f'{ROLE[k]}-{v}.json'))) for k in ORDER for v in VIEWS}
    trees = {g['the_stills_tree'] for g in got.values()}
    assert len(trees) == 1, 'the rides are not of one tree'
    tree = trees.pop()
    assert len({g['seed'] for g in got.values()}) == 1 and len({g['the_base_in_use_sha256'] for g in got.values()}) == 1
    frames = json.load(open(os.path.join(ROOT, 'src', 'world', 'floors', 'frames.json')))
    in_use = pm.sha_of('assets-src/floor-la1/base.png')
    f0 = got[('bound', 'whole')]
    assert f0['the_base_in_use_sha256'] == in_use == frames['files']['base.png'] and frames['sharp'].get('dark_side') == 'bounded', 'the tile in use is not the bounded one frames.json names'
    looked = json.load(open(os.path.join(HERE, 'proof', 'wear-sheet.json')))['the_tile_offered_sha256']
    for v in VIEWS:
        assert got[('bound', v)]['offer'] is None, (v, 'the game\'s run names an offer')
        assert got[('mild', v)]['offer']['base_sha256'] == looked != in_use, (v, 'the offered tile is not the mild tile that was looked at')
    offer = got[('mild', 'whole')]['offer']
    numbers = {'made': 'python3 assets-src/floor-la1/proof_motion_bound.py', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start, 'seed': f0['seed'],
               'the_tile_in_use_bounded_sha256': in_use, 'the_mild_tile_as_it_was_sha256': looked, 'the_step': {'blur_px': offer['blur_px'], 'times': offer['times'], 'dark_reach_px': frames['sharp']['dark_reach_px']},
               'only_the_tile_differs_the_five_pieces_of_wear_are_the_bounded_ones_in_both_runs': True, 'views': {}, 'pages': [], 'fault': fault, 'seen': seen}
    pics = {}
    for v in VIEWS:
        numbers['views'][v] = {}
        for w in WINDOWS:
            r = {k: got[(k, v)]['windows'][w] for k in ORDER}
            for key in ('ticks', 'views', 'the_box_at_each_step', 'px_a_L', 'the_still_with_no_picture_laid_sha256'):
                assert r['mild'][key] == r['bound'][key], (v, w, key, 'the two rides are not one ride')
            for k in ORDER:
                for c in r[k]['cuts']:
                    assert pm.sha_of(c['file']) == c['sha256'], (v, w, k, c['step'], 'the cut is not the file its record names')
                    pics[(v, w, k, c['step'])] = np.asarray(Image.open(os.path.join(ROOT, c['file'])).convert('RGB'))
            assert all(RIDE_HOLDS(dx, dy) for dx, dy in r['bound']['the_view_moves_a_step_px']), (v, w, 'the view did not move as the ride of this sheet is named', RIDE or 'straight', r['bound']['the_view_moves_a_step_px'])
            steps = [c['step'] for c in r['bound']['cuts']]
            n_diff = [int((pics[(v, w, 'mild', s)] != pics[(v, w, 'bound', s)]).any(axis=2).sum()) for s in steps]
            assert min(n_diff) > 0, (v, w, 'a cut of the bound and of the mild step are equal px for px')
            fine = {k: round(float(np.mean(r[k]['mean_step_between_neighbours_each_step'])), 3) for k in ORDER}
            pairs = {k: r[k]['mean_change_of_a_px_of_the_followed_ground_between_two_steps'] for k in ORDER}
            change = {k: round(float(np.mean(pairs[k])), 3) for k in ORDER}
            spread = {k: r[k]['mean_over_the_box_of_a_px_spread_over_all_steps'] for k in ORDER}
            assert all(b <= m for b, m in zip(pairs['bound'], pairs['mild'])), (v, w, 'the bound changes more between two steps than the mild step', pairs)
            assert spread['bound'] <= spread['mild'], (v, w, 'the bound spreads more over the steps than the mild step', spread)
            assert KEEPS * fine['mild'] <= fine['bound'] <= fine['mild'], (v, w, 'the bound is not drawn between KEEPS of the mild step and the mild step', fine)
            numbers['views'][v][w] = {'px_a_L': r['bound']['px_a_L'], 'one_px_of_the_tile_is_drawn_over_px_of_the_window': r['bound']['one_px_of_the_tile_is_drawn_over_px_of_the_window'], 'ticks': r['bound']['ticks'],
                                      'the_view_moves_a_step_px': r['bound']['the_view_moves_a_step_px'], 'the_ground_stands_off_the_box_px': r['bound']['the_ground_stands_off_the_box_px'], 'the_box_at_the_first_step': r['bound']['the_box_at_the_first_step'],
                                      'px_that_differ_each_step_of': [pm.BOX[0] * pm.BOX[1], n_diff], 'read_back_first_step_far_of_255': {k: r[k]['read_back_first_step_far_of_255'] for k in ORDER},
                                      'mean_step_between_neighbours': {**fine, 'bound_times_mild': round(fine['bound'] / fine['mild'], 3)},
                                      'mean_change_of_a_px_between_two_steps': {'mild_each_pair': pairs['mild'], 'bound_each_pair': pairs['bound'], **change, 'bound_times_mild': round(change['bound'] / change['mild'], 3)},
                                      'the_change_as_a_share_of_the_step': {k: round(change[k] / fine[k], 3) for k in ORDER}, 'spread_over_all_steps': spread,
                                      'cuts': {k: r[k]['cuts'] for k in ORDER}}

    def said(v, w):
        r = numbers['views'][v][w]; f, c, sh, sp = r['mean_step_between_neighbours'], r['mean_change_of_a_px_between_two_steps'], r['the_change_as_a_share_of_the_step'], r['spread_over_all_steps']
        return (f"{VIEWS[v]}, {WINDOWS[w]}: {r['px_a_L']} px of the window a L, one px of the tile drawn over {r['one_px_of_the_tile_is_drawn_over_px_of_the_window']} px; ticks {r['ticks'][0]} to {r['ticks'][-1]}, the view moves {abs(r['the_view_moves_a_step_px'][0][1])} px a step{'' if not RIDE else f" up or down and {abs(r['the_view_moves_a_step_px'][0][0])} px sideways"}; "
                f"MEAN STEP between neighbours: the mild step {f['mild']}, the bound {f['bound']} of 255 ({f['bound_times_mild']} times); MEAN CHANGE of a px of the followed ground between two steps: the mild step {c['mild']}, the bound {c['bound']} ({c['bound_times_mild']} times), "
                f"pair by pair the mild step {c['mild_each_pair']}, the bound {c['bound_each_pair']}; that change as a share of the step: {sh['mild']}, {sh['bound']}; the spread of a px over all the steps: {sp['mild']}, {sp['bound']}.")

    def legend(w):
        return [
            ('A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
            ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE GRASS OF LAND 1 WHILE THE VIEW MOVES, with the dark side of its step of sharpening BOUNDED (the tile in use on this tree) beside the MILD step as it was, at the Walled Courtyard (LA1.3), the knight riding, at steps of the rules one after the other, at the whole view and at the closer start. "
             + ('' if not RIDE else f"THIS SHEET'S RIDE IS {RIDE_SAID} (held to the stills' own facts); the sheets before it rode straight up the screen, and \"one ride straight up the screen\" was their own fault. ") +
             "WHY: the mild step got this look on Dec 9 before its pack (the lead's word: \"MOTION ... if the grass shimmers as the view moves, lower the step\"); the bound (row O2763: no px darker than the darkest px the plain picture has one px round it) changes the tile again. The question: does the bounded grass shimmer (flicker, pop) more than the mild grass as the view moves. "
             "A sheet of stills cannot show motion itself: it shows the SAME PATCH OF GROUND at one step at true size, the change of that patch to the next step as a picture, and the measure. THE RIGHT PANELS ARE THE GAME'S OWN FILES on this tree; the left panels are drawn with the mild tile as it was, in a folder of out/ and in no pack of the game."),
            ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"NO TAKE WAS MADE FOR THIS SHEET: takes made 0, kept 0. THE GRASS: the take floor_base_t9 (generated, model {pm.MODEL_BASE}, its bytes untouched; base takes made 14, in use 1, none approved), joined and cast by script (assets-src/floor-la1/make.py). "
             f"THE STEP is BY SCRIPT (assets-src/floor-la1/sharpen.py): blur {offer['blur_px']} px, {offer['times']} times in both (the script's own step, picked by eye; no number of the game); on the right its dark side bounded. ONLY THE TILE DIFFERS between the two runs: the five pieces of wear are the bounded ones in both. "
             f"The panels show the plainest grass the script found off the knight; what lies in it besides is cut by script from takes of {pm.MODEL_THINGS}, the same files in both, NOT sharpened."),
            ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}); the data's start of the view there: {start}. This script ran on the tree {here}. ONE RIDE, made twice at each view: the dev page's own ride of the real rules by inputs alone, seed {f0['seed']} "
             "(no committed replay; no stored ride recorded or played), once with the game's own files and once with the mild tile; the two are of the same ticks, views and boxes at every step (asserted). The bare field is drawn (no enemy, no solid; the knight stays), by the page's own scene halfway between the tick before and its own tick. "
             f"Chrome {f0['browser']}, drawing {f0['drawing']}: the machine's software drawing, not a phone's or a computer's own chip."),
            ('PROVED AND MEASURED BY THIS SCRIPT ON THE CUTS (PNG)', "The cuts are proof_motion.py's (each still was the picture its FACTS named when it was cut; the box follows the ground to the whole px); each cut is the file its record names; the two differ at every step; "
             f"THE BOUND MOVES NO MORE THAN THE MILD STEP: in every pair of steps one after the other the mean change of a px with the bound is no greater than with the mild step, and its spread over all steps no greater (asserted); the bound's mean step is at least {KEEPS} of the mild step's and no greater (asserted). "
             + ' '.join(said(v, w) for v in VIEWS)),
            ('THE MARGINS', f"A panel at 100 percent is the still's own px, not scaled: the true size of that window. A panel at 300 percent is the still's px each laid three by three, not smoothed. THE PICTURE OF THE CHANGE is made by this script and is no picture of the game: each px is how much that px of the followed ground changed from the step shown to the next, of 255, times {pm.GAIN}, white the most. The page is a JPEG of quality 92: its own loss lies over every panel alike."),
            ('WHAT IS SEEN', seen),
        ]
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. The step of sharpening is a working look under the guard. "
             "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.")
    p35.OUT = os.path.join(HERE, 'proof')
    for old in os.listdir(p35.OUT):
        if MARK in old and any(f', {SHORT[w]}, ' in old for w in WINDOWS) and all((word[0] in old) == (word is RIDES[RIDE]) for word in RIDES.values() if word[0]): os.remove(os.path.join(p35.OUT, old))

    def pair(make, label, why):
        row = [(label(k), make(k), []) for k in ORDER]
        assert row[0][1].size == row[1][1].size and row[0][1].tobytes() != row[1][1].tobytes(), (why, 'the two panels of a row are equal')
        return [row]

    nb = ((pm.BOX[0] - pm.NEAR[0]) // 2, (pm.BOX[1] - pm.NEAR[1]) // 2)
    for n, w in enumerate(WINDOWS):
        blocks = []
        for v in VIEWS:
            r = numbers['views'][v][w]; c = r['mean_change_of_a_px_between_two_steps']; f = r['mean_step_between_neighbours']
            a = lambda k, s=FIRST: pics[(v, w, k, s)]                                       # noqa: E731
            chg = lambda k: np.clip(np.abs(pm.grey(a(k, FIRST + 1)) - pm.grey(a(k))) * pm.GAIN, 0, 255).astype(np.uint8)  # noqa: E731
            blocks.append((f"{VIEWS[v]}: ONE STEP AT TRUE SIZE (100 percent)", pair(lambda k: Image.fromarray(a(k)), lambda k: f"{WORD[k]}, 100 percent; mean step {f[k]} of 255", (v, w, 'true'))))
            blocks.append((f"{VIEWS[v]}: THE SAME AT 300 PERCENT", pair(lambda k: Image.fromarray(a(k)[nb[1]:nb[1] + pm.NEAR[1], nb[0]:nb[0] + pm.NEAR[0]]).resize((pm.NEAR[0] * pm.TIMES, pm.NEAR[1] * pm.TIMES), Image.NEAREST), lambda k: f"{WORD[k]}, 300 percent, the middle {pm.NEAR[0]} by {pm.NEAR[1]} px", (v, w, 'near'))))
            blocks.append((f"{VIEWS[v]}: ITS CHANGE TO THE NEXT STEP, by script", pair(lambda k: Image.fromarray(chg(k)).convert('RGB'), lambda k: f"{WORD[k]}; mean change of a px over all pairs {c[k]} of 255", (v, w, 'change'))))
        width = max(2 * 28 + sum(p.width for _, p, _ in row) + 14 * (len(row) - 1) for _, rs in blocks for row in rs)
        for h_, _ in blocks: assert p25.font(23, True).getlength(h_) <= width - 2 * 28, ('a heading is wider than its page', h_)
        title = f"Dusk Knight - Working - {MARK}, beside the mild step as it was, LA1.3, step by step, {RIDING}{OTHERS}page {n + 1} of {len(WINDOWS)}, {SHORT[w]}, {main_said}"
        p35.page(title, under, legend(w), blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, RECORD), 'w'), indent=1)
    for v in VIEWS:
        for w in WINDOWS: print(said(v, w))
    for pg in numbers['pages']: print(pg)


if __name__ == '__main__':
    main()
