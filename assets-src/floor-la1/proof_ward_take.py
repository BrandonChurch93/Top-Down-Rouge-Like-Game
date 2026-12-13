#!/usr/bin/env python3
"""assets-src/floor-la1/proof_ward_take.py: THE LORD'S WARD OF FLAGSTONES: THE SHEET OF ONE LATER TAKE OF THE WARD (A LOOK)
BESIDE THE PICTURES IT WAS MADE FROM, THE TAKE BEFORE IT AND THE APPROVED PICTURE (row O1565, fault (10); the lead's
kp129 (b) of Dec 13, 2026: the ward is the floors builder's, a working look, 12 takes a piece; fb105 (4): the sheet of
the take beside the approved picture with my own list of faults).

  WARD_TAKE=<the take's number> WARD_LOOK_SCRATCH=<an empty folder> python3 -B assets-src/floor-la1/proof_ward_take.py

A WORKING LOOK ONLY. Each take is a LOOK: the tool was handed the first sheet's view (the ward by script, the lord and
the knight on it), a cut of the approved picture and, where its record says so, an earlier take, and asked to change
the ground inside the ring alone. Nothing is cut from it here, no key, nothing in a pack, no file of src before the
look sample is approved.

What is the take's own (its file and sum, how it was made, its prompt, what was passed in, the sheet's place in the
row, the count of takes, the file of my faults) is READ from the take's record, prompts/ward take <N>.json, written
by me after the call; this script holds no word of any one take. It paints nothing. It lays the take, its bytes
untouched, beside the pictures passed in, and MEASURES as proof_ward_look.py does (the same lines, the same picks,
taken from that script, not typed again): with the first picture brought to the take's px, the mean difference of a px
outside the ring's line and inside it (WRITTEN, not asserted: a tool repaints every px). It asserts that the take and
every picture passed in are the files their records name (bytes) and that the approved cut is the approved picture's
px untouched. The page is weighed in the scratch folder first; this script takes nothing out.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
"""
import hashlib, importlib.util, io, json, os, sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True


def load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, name + '.py'))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


pl = load('proof_ward_look')            # the first take's sheet: its cuts and its margin (PICKS 1 and 2 at its l.43 to l.51); its build is NOT called here
pw = pl.pw; p25, p35, p11 = pw.p25, pw.p35, pw.p11
CLOSE, TWICE, EDGE, WHOLE_WIDE, STAKES_PX = pl.CLOSE, pl.TWICE, pl.EDGE, pl.WHOLE_WIDE, pl.STAKES_PX
INPUT_RECORD = pl.INPUT_RECORD          # the two pictures passed in with every take of the ward: the ward by script, the approved cut
T0 = "Dusk Knight - Working - Land 1 Borderland Keep, the lord's ward of flagstones"


def sha(b): return hashlib.sha256(b).hexdigest()


def measure(take, first, rec):
    """How far a take kept what it was told to keep: the first picture brought to the take's px (proof_ward_look.py's lines)."""
    kx, ky = take.width / first.width, take.height / first.height
    f_small = np.asarray(first.resize(take.size, Image.LANCZOS)).astype(np.int32); t = np.asarray(take).astype(np.int32)
    box0 = rec['first']['box_of_the_view']; mid = rec['first']['the_rings_middle_px']; rad = rec['first']['the_rings_radius_px']
    cx, cy = (mid[0] - box0[0]) * kx, (mid[1] - box0[1]) * ky
    yy, xx = np.mgrid[0:take.height, 0:take.width]; d = np.hypot((xx - cx) / kx, (yy - cy) / ky)
    outside, inside = d > rad + STAKES_PX, d < rad - STAKES_PX
    diff = np.abs(t - f_small).mean(axis=2)
    kept = {'the_takes_px': list(take.size), 'the_first_pictures_px': list(first.size), 'share_of_the_first_pictures_px': [round(kx, 4), round(ky, 4)],
            'mean_difference_of_a_px_of_255_outside_the_rings_line': round(float(diff[outside].mean()), 2),
            'mean_difference_of_a_px_of_255_inside_the_rings_line': round(float(diff[inside].mean()), 2),
            'mean_colour_inside_the_rings_line_the_first_picture': [round(float(v), 1) for v in f_small[inside].mean(axis=0)],
            'mean_colour_inside_the_rings_line_the_take': [round(float(v), 1) for v in t[inside].mean(axis=0)]}
    of = lambda b: (round(b[0] * kx), round(b[1] * ky), round(b[2] * kx), round(b[3] * ky))
    return kept, of, f_small


def build(n):
    """Everything of the page but its writing: nothing is written here."""
    tr = json.load(open(os.path.join(HERE, 'prompts', f'ward take {n}.json'), encoding='utf-8'))
    assert tr['take'] == n, ('the record is another take\'s', tr['take'])
    raw_take = open(os.path.join(HERE, tr['file']), 'rb').read()
    assert sha(raw_take) == tr['sha256'] and len(raw_take) == tr['bytes'], ('the take on disk is not the take its record names', sha(raw_take))
    take_as_given = Image.open(io.BytesIO(raw_take)); mode = take_as_given.mode; take = take_as_given.convert('RGB')
    rec = json.load(open(os.path.join(HERE, INPUT_RECORD)))
    raws = {}
    for k in ('first', 'second'):
        raws[k] = open(os.path.join(HERE, 'prompts', rec[k]['file']), 'rb').read()
        assert sha(raws[k]) == rec[k]['sha256'] and len(raws[k]) == rec[k]['bytes'], ('a picture passed in is not the one its record names', k)
    first, second = Image.open(io.BytesIO(raws['first'])).convert('RGB'), Image.open(io.BytesIO(raws['second'])).convert('RGB')
    appr_raw = p11.blob(pw.APPROVED); appr = Image.open(io.BytesIO(appr_raw)).convert('RGB'); bx = rec['second']['box']
    assert sha(appr_raw) == rec['second']['the_approved_pictures_sha256']
    assert (np.asarray(second) == np.asarray(appr)[bx[1]:bx[3], bx[0]:bx[2]]).all(), 'the approved cut passed in is not the approved picture px for px'
    # what was passed in, in the call's order: the record's list is held against the files
    passed = tr['passed_in']; assert [p['file'] for p in passed[:2]] == ['prompts/' + rec['first']['file'], 'prompts/' + rec['second']['file']], 'the first two pictures passed in are not the two of the input record'
    for p in passed:
        assert sha(open(os.path.join(HERE, p['file']), 'rb').read()) == p['sha256'], ('a picture passed in is not the one the take\'s record names', p['file'])
    before = None
    if tr.get('the_take_before'):
        tb = tr['the_take_before']; raw_b = open(os.path.join(HERE, tb['file']), 'rb').read()
        assert sha(raw_b) == tb['sha256'], ('the take before is not the file named', tb['file'])
        before = Image.open(io.BytesIO(raw_b)).convert('RGB')
    prompt_raw = open(os.path.join(HERE, tr['prompt']), 'rb').read()
    assert sha(prompt_raw) == tr['the_prompts_sha256'], 'the prompt on disk is not the prompt the record names'

    kept, of, f_small = measure(take, first, rec); kept['the_takes_mode_as_given'] = mode
    kept_before = None
    if before is not None: kept_before, of_b, _ = measure(before, first, rec)
    whole = lambda im: im.resize((WHOLE_WIDE, round(im.height * WHOLE_WIDE / im.width)), Image.LANCZOS)
    twice = take.crop(of(TWICE)); twice = twice.resize((twice.width * 2, twice.height * 2), Image.NEAREST)
    plan = open(os.path.join(ROOT, pw.PLAN), encoding='utf-8').read().split('\n')[pw.PLAN_LINE - 1]
    assert pw.PLAN_WORDS in plan, ('the plan has moved: its line of the arena is not where it was', pw.PLAN_LINE)
    arena = plan[plan.index('Sunlit'):plan.index(' Blue flags')] if 'Sunlit' in plan and ' Blue flags' in plan else plan
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    fault_file = os.path.join(HERE, tr['faults'])
    faults = open(fault_file, encoding='utf-8').read().strip() if os.path.exists(fault_file) else None
    T = f"{T0}, {tr['sheet']}"
    under_t = f"A WORKING picture, not approved. The ward's take {n} of the tripwire's 12: a LOOK, not a piece. Nothing cut from it, no key, nothing in a pack, no file of src. Tree {here}."
    passed_words = '; '.join(f"{i + 1}. {os.path.basename(p['file'])} ({p['what']})" for i, p in enumerate(passed))
    legend = [('WHAT THIS SHEET IS', f"Row O1565, fault (10): THE LORD'S WARD OF FLAGSTONES (the lead's kp129 (b): the ward is the floors builder's). THE WARD'S TAKE {n}, A LOOK. {tr['what']} "
               "NOT APPROVED. It is not a piece of the game and decides nothing of how the game would lay a ward."),
              (f"THE PLAN'S WORD ({pw.PLAN} l.{pw.PLAN_LINE}, read by this script)", f"\"{arena}\""),
              ('HOW THE TAKE WAS MADE', f"{tr['made']} Its file, bytes untouched: assets-src/floor-la1/{tr['file']} ({take.width}x{take.height} {mode}, {len(raw_take)} B, sha256 {tr['sha256']}). "
               f"Its prompt whole: assets-src/floor-la1/{tr['prompt']} (sha256 {sha(prompt_raw)}). {tr['turned']} Passed in, in this order: {passed_words}."),
              ('MEASURED BY THIS SCRIPT', f"ASSERTED: the take and the pictures passed in are the files their records name (bytes); the approved cut is the approved picture px for px. WRITTEN, NOT ASSERTED "
               f"(the first picture brought to the take's px, {kept['share_of_the_first_pictures_px'][0]} of its own): outside the ring's line a px of the take differs from the first picture's by "
               f"{kept['mean_difference_of_a_px_of_255_outside_the_rings_line']} of 255 in the mean, inside it by {kept['mean_difference_of_a_px_of_255_inside_the_rings_line']}; the mean colour inside the ring's line was "
               f"{kept['mean_colour_inside_the_rings_line_the_first_picture']} and is {kept['mean_colour_inside_the_rings_line_the_take']}."
               + (f" THE TAKE BEFORE, by the same lines: outside {kept_before['mean_difference_of_a_px_of_255_outside_the_rings_line']}, inside {kept_before['mean_difference_of_a_px_of_255_inside_the_rings_line']}, "
                  f"its mean colour inside {kept_before['mean_colour_inside_the_rings_line_the_take']}." if kept_before else '')
               + " NOT MEASURED: a flag's size; the count of flags across the ward; whether a seam helps to judge a lane; whether the bodies were kept px for px; whether a warning, a pickup or a number reads on these flags; how the game would lay such a ward."),
              ('TAKES', tr['takes']),
              ('SEEN ON THIS PAGE, AND MY PICKS', faults or 'NOT YET WRITTEN.')]
    blocks = [("THE APPROVED PICTURE (key LA1), px untouched: the cut that was passed in", [[("Approved by Brandon: the bridge, the path of slabs to it and the meadow.", second, [])]]),
              (f"PASSED IN AND GIVEN BACK, each whole, {WHOLE_WIDE} px wide",
               [[("PASSED IN: the first sheet's view, the ward by script (setts).", whole(first), []), (f"GIVEN BACK: the ward's take {n}, the look. NOT APPROVED.", whole(take), [])]])]
    if before is not None:
        blocks += [(f"THE TAKE BEFORE BESIDE THIS TAKE, each whole, {WHOLE_WIDE} px wide",
                    [[(f"{tr['the_take_before']['label']}", whole(before), []), (f"The ward's take {n}. NOT APPROVED.", whole(take), [])]]),
                   ("THE TAKE BEFORE AT ITS OWN PX: THE LORD, THE KNIGHT AND THE FLAGS BETWEEN THEM", [[(f"{tr['the_take_before']['label']}", before.crop(of_b(CLOSE)), [])]])]
    blocks += [(f"THIS TAKE AT ITS OWN PX: THE LORD, THE KNIGHT AND THE FLAGS BETWEEN THEM", [[(f"The ward's take {n}, its px untouched.", take.crop(of(CLOSE)), [])]]),
               ("THIS TAKE AT ITS OWN PX: THE RING'S LINE AT ITS UPPER LEFT", [[("PASSED IN, brought to the take's px.", Image.fromarray(f_small.astype(np.uint8)).crop(of(EDGE)), []), (f"The ward's take {n}: how the paving ends at the stakes.", take.crop(of(EDGE)), [])]]),
               ("EACH PX TWICE: THE FLAGS AND THEIR SEAMS", [[(f"The ward's take {n}, between the lord and the knight.", twice, [])]])]
    name = f"{T}, {tr['name']}"
    title = f"{T}: {tr['title']}"
    numbers = {'sheet': T, 'row': 'O1565 (10)', 'tree': here, 'takes_made_for_this_sheet': 1, 'the_ward_takes_made': tr['the_ward_takes_made'],
               'the_plan': {'file': pw.PLAN, 'line': pw.PLAN_LINE, 'the_arena': arena},
               'the_take': {'take': n, 'file': 'assets-src/floor-la1/' + tr['file'], 'bytes': len(raw_take), 'sha256': tr['sha256'], 'px': list(take.size), 'mode': mode, 'made': tr['made'],
                            'prompt': 'assets-src/floor-la1/' + tr['prompt'], 'the_prompts_sha256': sha(prompt_raw), 'record': f'assets-src/floor-la1/prompts/ward take {n}.json'},
               'the_approved_picture': {'file': pw.APPROVED, 'sha256': sha(appr_raw), 'cut': bx},
               'kept': kept, 'the_take_before_by_the_same_lines': kept_before,
               'picks': {'from': 'assets-src/floor-la1/proof_ward_look.py', 'CLOSE': list(CLOSE), 'TWICE': list(TWICE), 'EDGE': list(EDGE), 'WHOLE_WIDE': WHOLE_WIDE, 'STAKES_PX': STAKES_PX}, 'pages': []}
    return {'title': title, 'under': under_t, 'legend': legend, 'blocks': blocks, 'name': name, 'numbers': numbers, 'faults': faults, 'record': tr['sheets_record']}


def main():
    n = int(os.environ['WARD_TAKE'])
    OUT, scratch = os.environ.get('WARD_LOOK_OUT') or os.path.join(HERE, 'proof'), os.environ.get('WARD_LOOK_SCRATCH')
    assert scratch, 'WARD_LOOK_SCRATCH (an empty folder for the page weighed first; this script takes nothing out) must be named'
    assert os.path.isdir(scratch) and not os.listdir(scratch), ('WARD_LOOK_SCRATCH is no folder or is not empty', scratch)
    b = build(n)
    assert b['faults'], 'the list of faults is not written'
    assert not os.path.exists(os.path.join(OUT, b['record'])), ('the sheet\'s record stands already: this script writes over nothing', b['record'])
    pw.fits(b['blocks'], b['legend'], b['name'])
    weighed = {'pages': []}; p35.OUT = scratch                      # weighed in the scratch folder first, as proof_ward.py does
    p35.page(b['title'], b['under'], b['legend'], b['blocks'], b['name'], weighed)
    numbers = b['numbers']; p35.OUT = OUT
    p35.page(b['title'], b['under'], b['legend'], b['blocks'], b['name'], numbers)
    assert [(p['file'], p['bytes']) for p in numbers['pages']] == [(p['file'], p['bytes']) for p in weighed['pages']], 'the page under proof/ is not the page weighed'
    with open(os.path.join(OUT, b['record']), 'w') as f: f.write(json.dumps(numbers, indent=1) + '\n')
    print(json.dumps({'pages': numbers['pages'], 'kept': numbers['kept'], 'the_take_before': numbers['the_take_before_by_the_same_lines']}))


if __name__ == '__main__':
    main()
