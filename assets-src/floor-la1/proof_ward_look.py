#!/usr/bin/env python3
"""assets-src/floor-la1/proof_ward_look.py: THE LORD'S WARD OF FLAGSTONES, SECOND SHEET: THE WARD'S TAKE 1 (A LOOK)
BESIDE THE PICTURE IT WAS MADE FROM AND THE APPROVED PICTURE (row O1565, fault (10); the lead's kp129 (b) of
Dec 13, 2026: the ward is the floors builder's, a working look, 12 takes a piece).

  WARD_LOOK_SCRATCH=<an empty folder> python3 -B assets-src/floor-la1/proof_ward_look.py

A WORKING LOOK ONLY. The take is a LOOK: the tool was handed the first sheet's view (the ward by script, the lord and
the knight on it) and a cut of the approved picture, and asked to change the ground inside the ring alone. Nothing is
cut from it here, no key, nothing in a pack, no file of src before the look sample is approved.

This script paints nothing. It lays the take, its bytes untouched, beside the two pictures passed in, and MEASURES how
far the take kept what it was told to keep: with the first picture brought to the take's px, the mean difference of a
px outside the ring's line and inside it (WRITTEN, not asserted: a tool repaints every px). It asserts that the take
and the two pictures passed in are the files their records name (bytes) and that the approved cut is the approved
picture's px untouched. The page is weighed in the scratch folder first; this script takes nothing out.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
"""
import hashlib, importlib.util, io, json, os, sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True

spec = importlib.util.spec_from_file_location('proof_ward', os.path.join(HERE, 'proof_ward.py'))
pw = importlib.util.module_from_spec(spec); spec.loader.exec_module(pw)     # its page, its measures of a page, the store's blobs; its build is NOT called here
p25, p35, p11 = pw.p25, pw.p35, pw.p11

TAKE = 'original/ward_look_t1.png'      # the tool's file, bytes untouched
TAKE_SHA256 = '1d74cee95e6f4bdb0abeb5ab23e6a839e4e62e95bc08a27a53a008e51b513026'  # the script stops where the file is another
# how it was made: the call's own words; the stamp is the file's own (7:50:05 AM MT), STATED here, not read by this script
TAKE_MADE = ("Dec 13, 2026, 7:50 AM MT, by the workspace's picture tool, generate_image, model gpt_image_2_6_sunburst named in the call, 1:1 and an opaque ground asked, "
             "ONE call, ONE try, on the lead's fb105 (2) of 7:43 AM MT (\"YES, THE WARDS TAKE 1 OF 12: one call, one try, a LOOK\"); the prompt read by floor reader 2 before the call.")
PROMPT = 'prompts/prompt ward take 1.txt'
INPUT_RECORD = 'prompts/ward take 1 input.json'
FAULT = os.path.join(HERE, 'ward-look-sheet-faults.txt')
RECORD = 'ward-look-sheet.json'
T = "Dusk Knight - Working - Land 1 Borderland Keep, the lord's ward of flagstones, second sheet"
# PICK 1 (mine, a working pick; undo: other boxes): the cuts, in the px of the FIRST picture passed in; each is laid
# from the take at the take's own px by the same share of its width and height.
CLOSE = (330, 480, 1070, 980)           # the lord, the knight and the ground between them
TWICE = (420, 640, 780, 860)            # the flags and their seams between the lord and the knight, each px twice
EDGE = (40, 60, 620, 440)               # the ring's line at its upper left: how the paving ends at the stakes
WHOLE_WIDE = 652
# PICK 2 (mine, a working pick; undo: another margin): the ring's line is taken wider by this many px of the first
# picture where "outside the ring" is measured, so that the stakes that stand on the line are counted with neither side.
STAKES_PX = 40


def sha(b): return hashlib.sha256(b).hexdigest()


def build():
    """Everything of the page but its writing: nothing is written here."""
    assert TAKE_SHA256 and TAKE_MADE, 'the take is not laid into this script yet (TAKE_SHA256, TAKE_MADE)'
    raw_take = open(os.path.join(HERE, TAKE), 'rb').read()
    assert sha(raw_take) == TAKE_SHA256, ('the take on disk is not the take named', sha(raw_take))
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
    prompt_raw = open(os.path.join(HERE, PROMPT), 'rb').read()

    # how far the take kept what it was told to keep: the first picture brought to the take's px
    kx, ky = take.width / first.width, take.height / first.height
    f_small = np.asarray(first.resize(take.size, Image.LANCZOS)).astype(np.int32); t = np.asarray(take).astype(np.int32)
    box0 = rec['first']['box_of_the_view']; mid = rec['first']['the_rings_middle_px']; rad = rec['first']['the_rings_radius_px']
    cx, cy = (mid[0] - box0[0]) * kx, (mid[1] - box0[1]) * ky
    yy, xx = np.mgrid[0:take.height, 0:take.width]; d = np.hypot((xx - cx) / kx, (yy - cy) / ky)
    outside, inside = d > rad + STAKES_PX, d < rad - STAKES_PX
    diff = np.abs(t - f_small).mean(axis=2)
    kept = {'the_takes_px': list(take.size), 'the_takes_mode_as_given': mode, 'the_first_pictures_px': list(first.size), 'share_of_the_first_pictures_px': [round(kx, 4), round(ky, 4)],
            'mean_difference_of_a_px_of_255_outside_the_rings_line': round(float(diff[outside].mean()), 2),
            'mean_difference_of_a_px_of_255_inside_the_rings_line': round(float(diff[inside].mean()), 2),
            'mean_colour_inside_the_rings_line_the_first_picture': [round(float(v), 1) for v in f_small[inside].mean(axis=0)],
            'mean_colour_inside_the_rings_line_the_take': [round(float(v), 1) for v in t[inside].mean(axis=0)]}

    of = lambda b: (round(b[0] * kx), round(b[1] * ky), round(b[2] * kx), round(b[3] * ky))
    whole = lambda im: im.resize((WHOLE_WIDE, round(im.height * WHOLE_WIDE / im.width)), Image.LANCZOS)
    twice = take.crop(of(TWICE)); twice = twice.resize((twice.width * 2, twice.height * 2), Image.NEAREST)
    plan = open(os.path.join(ROOT, pw.PLAN), encoding='utf-8').read().split('\n')[pw.PLAN_LINE - 1]
    assert pw.PLAN_WORDS in plan, ('the plan has moved: its line of the arena is not where it was', pw.PLAN_LINE)
    arena = plan[plan.index('Sunlit'):plan.index(' Blue flags')] if 'Sunlit' in plan and ' Blue flags' in plan else plan
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    faults = open(FAULT, encoding='utf-8').read().strip() if os.path.exists(FAULT) else None
    under_t = f"A WORKING picture, not approved. The ward's take 1 of the tripwire's 12: a LOOK, not a piece. Nothing cut from it, no key, nothing in a pack, no file of src. Tree {here}."
    legend = [('WHAT THIS SHEET IS', "Row O1565, fault (10): THE LORD'S WARD OF FLAGSTONES (the lead's kp129 (b): the ward is the floors builder's). THE WARD'S TAKE 1, A LOOK: the picture tool was handed the first sheet's view "
               "(the kept paving laid shut by script, which read as setts, not flagstones) and a cut of the approved picture, and asked to change ONLY the ground inside the ring into few, large, worn, sunlit flags. "
               "NOT APPROVED; judged by nobody but me. It is not a piece of the game and decides nothing of how the game would lay a ward."),
              (f"THE PLAN'S WORD ({pw.PLAN} l.{pw.PLAN_LINE}, read by this script)", f"\"{arena}\""),
              ('HOW THE TAKE WAS MADE', f"{TAKE_MADE} Its file, bytes untouched: assets-src/floor-la1/{TAKE} ({take.width}x{take.height} {mode}, {len(raw_take)} B, sha256 {TAKE_SHA256}). "
               f"Its prompt whole: assets-src/floor-la1/{PROMPT} (sha256 {sha(prompt_raw)}). Passed in, in this order: 1. {rec['first']['file']} (a square of the first sheet's view, written by ward_take1_input.py); "
               f"2. {rec['second']['file']} (a cut of the approved picture, key LA1, its px untouched)."),
              ('MEASURED BY THIS SCRIPT', f"ASSERTED: the take and the two pictures passed in are the files their records name (bytes); the approved cut is the approved picture px for px. WRITTEN, NOT ASSERTED "
               f"(the first picture brought to the take's px, {kept['share_of_the_first_pictures_px'][0]} of its own): outside the ring's line a px of the take differs from the first picture's by "
               f"{kept['mean_difference_of_a_px_of_255_outside_the_rings_line']} of 255 in the mean, inside it by {kept['mean_difference_of_a_px_of_255_inside_the_rings_line']}; the mean colour inside the ring's line was "
               f"{kept['mean_colour_inside_the_rings_line_the_first_picture']} and is {kept['mean_colour_inside_the_rings_line_the_take']}. NOT MEASURED: a flag's size; whether a seam helps to judge a lane; whether the bodies were kept "
               "px for px; whether a warning, a pickup or a number reads on these flags; how the game would lay such a ward."),
              ('TAKES', "The ward: 1 made (this one), kept as a working look, 0 approved (tripwire 12 a piece)."),
              ('SEEN ON THIS PAGE, AND MY PICKS', faults or 'NOT YET WRITTEN.')]
    blocks = [("THE APPROVED PICTURE (key LA1), px untouched: the cut that was passed in", [[("Approved by Brandon: the bridge, the path of slabs to it and the meadow.", second, [])]]),
              (f"PASSED IN AND GIVEN BACK, each whole, {WHOLE_WIDE} px wide",
               [[("PASSED IN: the first sheet's view, the ward by script (setts).", whole(first), []), ("GIVEN BACK: the ward's take 1, the look. NOT APPROVED.", whole(take), [])]]),
              ("THE TAKE AT ITS OWN PX: THE LORD, THE KNIGHT AND THE FLAGS BETWEEN THEM", [[("The ward's take 1, its px untouched.", take.crop(of(CLOSE)), [])]]),
              ("THE TAKE AT ITS OWN PX: THE RING'S LINE AT ITS UPPER LEFT", [[("PASSED IN, brought to the take's px.", Image.fromarray(f_small.astype(np.uint8)).crop(of(EDGE)), []), ("The ward's take 1: how the paving ends at the stakes.", take.crop(of(EDGE)), [])]]),
              ("EACH PX TWICE: THE FLAGS AND THEIR SEAMS", [[("The ward's take 1, between the lord and the knight.", twice, [])]])]
    name = f"{T}, the ward's take 1, a look, beside the picture it was made from and the approved picture"
    title = f"{T}: THE WARD'S TAKE 1, A LOOK, beside the picture it was made from and the approved picture"
    numbers = {'sheet': T, 'row': 'O1565 (10)', 'tree': here, 'takes_made_for_this_sheet': 1, 'the_ward_takes_made': 1,
               'the_plan': {'file': pw.PLAN, 'line': pw.PLAN_LINE, 'the_arena': arena},
               'the_take': {'file': 'assets-src/floor-la1/' + TAKE, 'bytes': len(raw_take), 'sha256': TAKE_SHA256, 'px': list(take.size), 'mode': mode, 'made': TAKE_MADE,
                            'prompt': 'assets-src/floor-la1/' + PROMPT, 'the_prompts_sha256': sha(prompt_raw), 'passed_in': 'assets-src/floor-la1/' + INPUT_RECORD},
               'the_approved_picture': {'file': pw.APPROVED, 'sha256': sha(appr_raw), 'cut': bx},
               'kept': kept, 'picks': {'CLOSE': list(CLOSE), 'TWICE': list(TWICE), 'EDGE': list(EDGE), 'WHOLE_WIDE': WHOLE_WIDE, 'STAKES_PX': STAKES_PX}, 'pages': []}
    return {'title': title, 'under': under_t, 'legend': legend, 'blocks': blocks, 'name': name, 'numbers': numbers, 'faults': faults}


def main():
    OUT, scratch = os.environ.get('WARD_LOOK_OUT') or os.path.join(HERE, 'proof'), os.environ.get('WARD_LOOK_SCRATCH')
    assert scratch, 'WARD_LOOK_SCRATCH (an empty folder for the page weighed first; this script takes nothing out) must be named'
    assert os.path.isdir(scratch) and not os.listdir(scratch), ('WARD_LOOK_SCRATCH is no folder or is not empty', scratch)
    b = build()
    assert b['faults'], ('the list of faults is not written', FAULT)
    pw.fits(b['blocks'], b['legend'], b['name'])
    weighed = {'pages': []}; p35.OUT = scratch                      # weighed in the scratch folder first, as proof_ward.py does
    p35.page(b['title'], b['under'], b['legend'], b['blocks'], b['name'], weighed)
    numbers = b['numbers']; p35.OUT = OUT
    p35.page(b['title'], b['under'], b['legend'], b['blocks'], b['name'], numbers)
    assert [(p['file'], p['bytes']) for p in numbers['pages']] == [(p['file'], p['bytes']) for p in weighed['pages']], 'the page under proof/ is not the page weighed'
    with open(os.path.join(OUT, RECORD), 'w') as f: f.write(json.dumps(numbers, indent=1) + '\n')
    print(json.dumps({'pages': numbers['pages'], 'kept': numbers['kept']}))


if __name__ == '__main__':
    main()
