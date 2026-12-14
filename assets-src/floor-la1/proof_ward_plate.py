#!/usr/bin/env python3
"""assets-src/floor-la1/proof_ward_plate.py: THE LORD'S WARD OF FLAGSTONES: THE SHEET OF A TAKE THAT IS THE WARD ALONE
(A PLATE OF FLAGS, NO RING, NO BODY, NO GRASS), LAID BY SCRIPT, IN MEMORY, INSIDE ONE LORD'S LOCKED RING UNDER THE
GAME'S OWN KEPT LORD AND KNIGHT, beside the look it was made from and the approved picture (row O1565, fault (10); the
lead's kp129 (b) of Dec 13, 2026: the ward is the floors builder's, a working look, 12 takes a piece; fb105 (4): the
sheet of the take beside the approved picture with my own list of faults).

  WARD_TAKE=<the take's number> WARD_LOOK_SCRATCH=<an empty folder> python3 -B assets-src/floor-la1/proof_ward_plate.py

A WORKING LOOK ONLY. The takes before were LOOKS with the ring and two bodies painted into them by the tool; none can
show the flags under the game's own bodies. This take is the flags alone. The script paints nothing: it brings the
plate, whole, to the square that the first picture passed in to the earlier takes was cut from (so a flag lies where
the look's flag lay and is as large against the ring), lays it inside the ring's line alone on the committed still of
that ring, and draws the lord and the knight over it by the rider's rigdraw.py, at proof_ward.py's own places. Nothing
is cut into a piece, no key, nothing in a pack, no file of src before the look sample is approved.

What is the take's own is READ from its record, prompts/ward take <N>.json, written by me after the call. The still,
the ring, the bodies' places, the cuts of the page and the approved picture's cut are proof_ward.py's and the input
record's, taken from them, not typed again; proof_ward.py's build is NOT called. The page is weighed in the scratch
folder first; this script takes nothing out.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
"""
import hashlib, importlib.util, io, json, os, sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True


def load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, name + '.py'))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


pl = load('proof_ward_look')            # for the input record's name and the sheets' whole width alone; its build is NOT called
pw = pl.pw; p25, p35, p11 = pw.p25, pw.p35, pw.p11
INPUT_RECORD, WHOLE_WIDE = pl.INPUT_RECORD, pl.WHOLE_WIDE
CLOSE, EDGE, TWICE, INSIDE_PX = pw.CLOSE, pw.EDGE, pw.TWICE, pw.INSIDE_PX     # the first sheet's cuts of the still and its lay's distance inside the ring's line
T0 = "Dusk Knight - Working - Land 1 Borderland Keep, the lord's ward of flagstones"
# PICK 1 (mine, a working pick, to be read by floor reader 2; undo: lay the plate px for px about the ring's middle):
# THE PLATE IS BROUGHT TO THE SQUARE OF THE FIRST PICTURE PASSED IN (the input record's box_of_the_view), whole, by
# LANCZOS. The look (the take before) was painted over that square brought to the tool's px, so a flag of the plate
# then lies where the look's lay and is as large against the ring and the bodies as on the look. The price: each px of
# the plate is made a little larger than one px of the still (the share is written on the page), which softens it a little.
# PICK 2 (mine, a working pick; undo: lay the two cuts back and make the sheet two pages): TODAY's two cuts at 100
# percent are not on the page. With them the page weighed 3,228,803 B at its first run (Dec 13, 2026, 8:48 AM MT),
# over the page-maker's limit (assets-src/walls-la1/proof.py l.33, LIMIT_B, held at proof35.py l.327 as p25.LIMIT_B),
# and that run stopped there, nothing written under proof/. Both cuts stand px for px on the ward's first sheet; the
# whole still of today stays on that page beside the laid view.
# PICK 3 (mine, a working pick; undo: the blocks of PICK 2's page for every take): WHERE THE PICTURE A TAKE WAS MADE
# FROM IS ITSELF A PLATE (its record's the_look names kind "the ward alone"), the plate before is laid by the same
# lines and the page shows BOTH laid: the whole still of each, and each px twice of each side by side at the same rows
# and columns. The ring's middle at 100 percent is shown of the take alone: the plate before's stands on its own sheet.
# To hold the page-maker's limit, TODAY's whole still, the cut at the ring's line and the plate before as the tool
# gave it are then left off as well: all three stand on the fifth sheet, and the ward's end at the ring's line is the
# same round cut for every plate. Shown whole beside the take is the picture the tool was handed (the record's
# "handed"). WHERE A RECORD NAMES NO "handed", the tool was handed the plate before itself, bytes untouched: it is
# then shown whole as the tool gave it, and the page's words say so (take 6 on; take 5's words stay as they were).
# WHERE A RECORD NAMES "handed" AND ITS the_look NAMES ITS OWN "sheet" (take 7 on), the plate before as the tool gave it
# stands on that sheet, not on the fifth, and the page's words say so; take 5's words stay as they were.
# PICK 4 (mine, a working pick; undo: take the key "two_pages" out of the take's record): WHERE A TAKE'S RECORD NAMES
# "two_pages", THE SHEET IS MADE AS TWO PAGES, nothing left off and no picture made smaller: page 1 holds the legend
# and the first blocks (the record says how many: the approved cut, and what the tool was handed and gave), page 2 a
# legend of one entry (the record's words) and the plates laid inside the ring. Why: take 7's one page weighed
# 3,466,343 B at its first run (Dec 13, 2026, 10:46 AM MT), over the page-maker's limit (proof35.py l.327), and that
# run stopped there, nothing written under proof/. Each page is weighed in the scratch folder first, as one page is.
# The limit is not turned and the page-maker's quality is not turned. A record without the key makes one page as before.
# PICK 5 (mine, a working pick; undo: take the key "level" out of the take's record): WHERE A TAKE'S RECORD NAMES
# "level" (the lead's fb107 of Dec 13, 2026, 11:23 AM MT: the ward's courses lie level), THREE THINGS MORE, each
# WRITTEN, NOT ASSERTED. (a) THE PLATE'S LEVEL SEAMS ARE MEASURED: a px is a seam px by ward_take7_input.py's own sieve
# (its seams(), DARKER and BREADTH_TAKE, taken from it, not typed again); a level seam is a run of rows in each of
# which at least LEVEL_SHARE of the px are seam px, and its place is the run's middle (where a slab has a dark lower
# side, that side counts into the run of the joint under it); the page says how many were found and how far the
# nearest lies from the level diameter through the ring's middle (fb107 (2)). (b) THE KNIGHT'S LENGTH IS MEASURED: the
# breadth of the box of the px of alpha OPAQUE and over of his kept picture, drawn alone by the rider's rigdraw.py at
# the page's own place and px a L, the cloak and the lance with it; the page says how many of the guide's middle slabs
# that is and how long the guide's longest slab is against it (fb107 (3); the guide's figures are its record's).
# (c) ONE CUT MORE, each px twice: RIM, the ring's line at its right, where a lot of the land's own slabs lies close
# outside the stakes, so that it is seen whether the two lies jar there (fb107 (5)). Not numbers of the game.
LEVEL_SHARE, OPAQUE, RIM = 0.5, 128, (1290, 690, 1942, 1000)
# PICK 6 (mine, a working pick; undo: take the key "line" out of the take's record): WHERE A TAKE'S RECORD NAMES
# "line" (the lead's fb108 (2) of Dec 13, 2026, 1:14 PM MT: "Say on the sheet, by your script, over what share of the
# line left and right of the middle a level joint lies within half a flag of it."), TWO THINGS MORE, each WRITTEN,
# NOT ASSERTED. (a) THE PLATE'S LEVEL JOINTS BY THE RING'S LEVEL LINE ARE MEASURED on the plate as the tool gave it: a
# px is a seam px by ward_take7_input.py's sieve, as in PICK 5; it is a LEVEL-JOINT px where it lies in a level run of
# seam px at least one cell of the guide long (the guide's record: an upright joint is thinner than that); a px
# column of the ring's level diameter HOLDS a level joint where a level-joint px lies in it within half a flag of the
# level line (half a flag is the guide's record's). The page says the share of the px columns that hold one, left
# and right of the ring's middle, on the two outer parts from the Pike Wall's gap to the rim and over the gap (the
# gap is the guide's record's, which read it from the plan), and beside each the guide's own share as its script
# measured it on its net. (b) ONE CUT MORE at 100 percent: the ring's level line from rim to rim, LINE_BAND px of the
# still over and under it, the line at the cut's middle height; nothing is drawn on it. Not numbers of the game.
LINE_BAND = 90
# PICK 7 (mine, a working pick; undo: take the key "colour" out of the take's record): WHERE A TAKE'S RECORD NAMES
# "colour" (floor reader 2's fault on take 12, Dec 13, 2026, 5:34 PM MT, in my words: the stone reads warm orange-tan
# where the prompt asks a pale grey-tan as light as the path of the approved picture; it is to be settled by script
# against the approved cut), ONE THING MORE, WRITTEN, NOT ASSERTED: THE MEAN COLOUR OF THE SLAB PX of the approved picture's path, of the
# take, of the plate before and of every plate the record names beside them. A slab px is a px that is no seam px by
# ward_take7_input.py's sieve (as in PICK 5; its breadth of the cut for the path, of the take for a plate) and no green
# px by ward_take11_input.py's sieve of the green (GREENER, taken from it). The path is ward_take7_input.py's own box
# of the cut passed in (its PICK 1, PATH_BOX, taken from it). Nothing is typed here: no number of the game.


def sha(b): return hashlib.sha256(b).hexdigest()


def build(n):
    """Everything of the page but its writing: nothing is written here."""
    tr = json.load(open(os.path.join(HERE, 'prompts', f'ward take {n}.json'), encoding='utf-8'))
    assert tr['take'] == n and tr.get('kind') == 'the ward alone', ("the record is another take's, or is not a plate's", tr['take'], tr.get('kind'))
    raw_take = open(os.path.join(HERE, tr['file']), 'rb').read()
    assert sha(raw_take) == tr['sha256'] and len(raw_take) == tr['bytes'], ('the take on disk is not the take its record names', sha(raw_take))
    as_given = Image.open(io.BytesIO(raw_take)); mode = as_given.mode; plate = as_given.convert('RGB')
    for p in tr['passed_in']:
        assert sha(open(os.path.join(HERE, p['file']), 'rb').read()) == p['sha256'], ("a picture passed in is not the one the take's record names", p['file'])
    look_raw = open(os.path.join(HERE, tr['the_look']['file']), 'rb').read()
    assert sha(look_raw) == tr['the_look']['sha256'], ('the look is not the file named', tr['the_look']['file'])
    look = Image.open(io.BytesIO(look_raw)).convert('RGB')
    look_is_plate = tr['the_look'].get('kind') == 'the ward alone'                 # PICK 3
    prompt_raw = open(os.path.join(HERE, tr['prompt']), 'rb').read()
    assert sha(prompt_raw) == tr['the_prompts_sha256'], 'the prompt on disk is not the prompt the record names'
    irec = json.load(open(os.path.join(HERE, INPUT_RECORD)))
    appr_raw = p11.blob(pw.APPROVED); appr = Image.open(io.BytesIO(appr_raw)).convert('RGB'); bx = irec['second']['box']
    assert sha(appr_raw) == irec['second']['the_approved_pictures_sha256']
    second = appr.crop(tuple(bx)); assert (np.asarray(second) == np.asarray(appr)[bx[1]:bx[3], bx[0]:bx[2]]).all()

    # the still of the ring, as proof_ward.py reads it
    settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json'))); radius_l = settings['lord_arena_radius_L']['value']
    rec = json.load(open(os.path.join(HERE, 'proof', pw.RING_RECORD)))
    assert rec['ring']['r'] == radius_l and rec['ring']['locked'], ("the record's ring is not the settings' radius, or is not locked", rec['ring'], radius_l)
    px_l = rec['view']['pxPerL']; mid = tuple(rec['the_rings_middle_px']); rad_px = rec['the_rings_radius_px']
    assert abs(rad_px - radius_l * px_l) < 1
    row = rec['the_whole_stills']['with']; path = os.path.join(HERE, 'proof', row['file'])
    assert os.path.getsize(path) == row['bytes'], ('the still on disk is not the still its record names', row['file'])
    today = Image.open(path).convert('RGB'); assert list(today.size) == rec['size']
    box = irec['first']['box_of_the_view']
    assert irec['first']['the_view_px'] == list(today.size) and irec['first']['the_rings_middle_px'] == list(mid) and irec['first']['the_rings_radius_px'] == rad_px, 'the input record is of another still'
    side = (box[2] - box[0], box[3] - box[1]); share = (side[0] / plate.width, side[1] / plate.height)
    def brought(p):
        full = Image.new('RGB', today.size); full.paste(p.resize(side, Image.LANCZOS), (box[0], box[1])); return full
    lay = brought(plate)
    mask = Image.new('L', today.size, 0); r_in = rad_px - INSIDE_PX
    ImageDraw.Draw(mask).ellipse((mid[0] - r_in, mid[1] - r_in, mid[0] + r_in, mid[1] + r_in), fill=255)
    m = np.asarray(mask) > 0
    yy, xx = np.mgrid[0:today.size[1], 0:today.size[0]]
    assert ((xx >= box[0]) & (xx < box[2]) & (yy >= box[1]) & (yy < box[3]))[m].all(), "the ring's line leaves the square the plate is brought to"
    ground = Image.composite(lay, today, mask)
    assert (np.asarray(ground)[~m] == np.asarray(today)[~m]).all(), "outside the ring's line the view is not the still's px"
    body, drawn = pw.bodies(today.size, px_l, mid)
    def under_bodies(g):
        v = g.convert('RGBA'); v.alpha_composite(body); return v.convert('RGB')
    view = under_bodies(ground)
    clear = np.asarray(body)[..., 3] == 0
    assert (np.asarray(view)[~m & clear] == np.asarray(today)[~m & clear]).all()
    assert (np.asarray(view)[m & clear] == np.asarray(lay)[m & clear]).all(), "inside the ring's line, clear of a body, the view is not the plate's px"
    lay0 = view0 = None
    if look_is_plate:                                                             # the plate before, laid by the same lines
        assert look.size == plate.size, ('the plate before is of another size', look.size, plate.size)
        lay0 = brought(look); view0 = under_bodies(Image.composite(lay0, today, mask))
        assert (np.asarray(view0)[~m & clear] == np.asarray(today)[~m & clear]).all()
        assert (np.asarray(view0)[m & clear] == np.asarray(lay0)[m & clear]).all(), "inside the ring's line, clear of a body, the view before is not the plate before's px"
    # the look's flags inside its ring, by proof_ward_take.py's own lines of the ring in a take's px
    kx, ky = look.width / side[0], look.height / side[1]; cx, cy = (mid[0] - box[0]) * kx, (mid[1] - box[1]) * ky
    ly, lx = np.mgrid[0:look.height, 0:look.width]; inside_look = np.hypot((lx - cx) / kx, (ly - cy) / ky) < rad_px - pl.STAKES_PX
    mean = lambda a: [round(float(v), 1) for v in a.mean(axis=0)]
    made = {'the_plates_px': list(plate.size), 'the_plates_mode_as_given': mode, 'brought_to_px': list(side), 'the_square_of_the_still': box,
            'a_px_of_the_plate_is_this_many_px_of_the_still': [round(share[0], 4), round(share[1], 4)], 'laid_inside_the_rings_line_by_px': INSIDE_PX,
            'the_stills_px_a_L': round(px_l, 4), 'the_rings_radius_L': radius_l,
            'mean_colour_of_the_plate_inside_the_rings_line': mean(np.asarray(lay)[m].astype(np.int32)),
            **({'mean_colour_of_the_plate_before_inside_the_rings_line': mean(np.asarray(lay0)[m].astype(np.int32)),
                'mean_colour_of_the_whole_plate_before': mean(np.asarray(look).astype(np.int32).reshape(-1, 3))} if look_is_plate else
               {'mean_colour_of_the_look_inside_the_rings_line': mean(np.asarray(look).astype(np.int32)[inside_look])}),
            'mean_colour_of_the_whole_plate': mean(np.asarray(plate).astype(np.int32).reshape(-1, 3)),
            'mean_colour_of_the_plates_four_corners_a_tenth_of_its_side_each': [mean(np.asarray(plate.crop(b)).astype(np.int32).reshape(-1, 3)) for b in (
                (0, 0, plate.width // 10, plate.height // 10), (plate.width - plate.width // 10, 0, plate.width, plate.height // 10),
                (0, plate.height - plate.height // 10, plate.width // 10, plate.height), (plate.width - plate.width // 10, plate.height - plate.height // 10, plate.width, plate.height))],
            'the_lords_keys_drawn': drawn, 'the_knights_key': pw.KNIGHT_KEY, 'the_bodies_stand_at_L_from_the_rings_middle': {'lord': list(pw.LORD_AT), 'knight': list(pw.KNIGHT_AT)}}
    level = tr.get('level'); level_words = None                                    # PICK 5
    if level:
        t7 = load('ward_take7_input')                                              # for its sieve alone: its main is NOT called
        rows = np.flatnonzero(t7.seams(np.asarray(plate).astype(np.float64), t7.BREADTH_TAKE).mean(axis=1) >= LEVEL_SHARE); runs = []
        for y in rows:
            if runs and y == runs[-1][1] + 1: runs[-1][1] = int(y)
            else: runs.append([int(y), int(y)])
        seams_y = [(a + b + 1) / 2 for a, b in runs]                               # a row r holds y from r to r + 1
        dia = (mid[1] - box[1]) / share[1]; near = min(seams_y, key=lambda y: abs(y - dia)) if seams_y else None
        highs = [round(b - a, 1) for a, b in zip(seams_y[:-1], seams_y[1:])]
        alone = Image.new('RGBA', today.size, (0, 0, 0, 0))
        pw.rigdraw.rig(alone, (mid[0] + pw.KNIGHT_AT[0] * px_l, mid[1] + pw.KNIGHT_AT[1] * px_l), px_l, pw.KNIGHT_KEY)
        kb = Image.fromarray(((np.asarray(alone)[..., 3] >= OPAQUE) * 255).astype(np.uint8)).getbbox(); long_px = kb[2] - kb[0]
        guide = json.load(open(os.path.join(HERE, tr['handed']['record']), encoding='utf-8'))['first']
        assert guide['sha256'] == tr['handed']['sha256'], "the guide's record is of another picture than the one handed"
        g_mid = guide['the_middle_slab_of_the_court_px_breadth_and_height'][0]; g_long = guide['slab_lengths_px_least_and_most_with_the_joint'][1]
        made['level'] = {'a_level_seam_is_a_run_of_rows_with_this_share_of_seam_px': LEVEL_SHARE, 'the_sieve': 'assets-src/floor-la1/ward_take7_input.py, seams(), DARKER and BREADTH_TAKE',
                         'level_seams_found': len(seams_y), 'their_places_y_of_the_plate': seams_y, 'the_level_diameter_through_the_rings_middle_y_of_the_plate': round(dia, 2),
                         'the_nearest_level_seam_y': near, 'it_lies_from_the_diameter_px_of_the_plate': None if near is None else round(abs(near - dia), 2),
                         'it_lies_from_the_diameter_px_of_the_still': None if near is None else round(abs(near - dia) * share[1], 2),
                         'it_lies_from_the_diameter_L': None if near is None else round(abs(near - dia) * share[1] / px_l, 3),
                         'course_heights_between_the_seams_found_px_least_and_most': [min(highs), max(highs)] if highs else None,
                         'the_knights_box_of_px_of_alpha_this_and_over': OPAQUE, 'the_knights_box': list(kb), 'the_knights_length_px_of_the_still': long_px,
                         'the_knights_length_px_of_the_plate': round(long_px / share[0], 1), 'the_guides_record': 'assets-src/floor-la1/' + tr['handed']['record'],
                         'the_guides_middle_slab_px_of_the_plate': g_mid, 'the_knight_is_this_many_of_them_long': round(long_px / share[0] / g_mid, 2),
                         'the_guides_longest_slab_px_of_the_plate': g_long, 'it_is_this_share_of_the_knights_length': round(g_long * share[0] / long_px, 2), 'RIM': list(RIM)}
        lv = made['level']
        level_words = (f"{level} LEVEL SEAMS FOUND on the plate as the tool gave it: {len(seams_y)} (a level seam is a run of rows in each of which at least {LEVEL_SHARE} of the px are seam px by ward_take7_input.py's sieve; its place is the run's middle). "
                       + (f"The level diameter through the ring's middle lies at y {dia:.1f} of the plate. THE NEAREST LEVEL SEAM LIES AT y {near:.1f}: {lv['it_lies_from_the_diameter_px_of_the_plate']} px of the plate from it, "
                          f"{lv['it_lies_from_the_diameter_px_of_the_still']} px of the still, {lv['it_lies_from_the_diameter_L']} L. " if seams_y else "NONE FOUND: no level seam can be set against the level diameter. ")
                       + (f"The courses between the seams found are {min(highs)} to {max(highs)} px of the plate high. " if highs else "")
                       + f"THE KNIGHT'S LENGTH, by the box of the px of alpha {OPAQUE} and over of his kept picture ({pw.KNIGHT_KEY}) drawn alone, the cloak and the lance with it: {long_px} px of the still, {lv['the_knights_length_px_of_the_plate']} px of the plate. "
                       f"The guide's middle slab is {g_mid} px of the plate long (its record): he is {lv['the_knight_is_this_many_of_them_long']} of them long; the guide's longest slab is {g_long} px, {lv['it_is_this_share_of_the_knights_length']} of his length. "
                       "WRITTEN, NOT ASSERTED. NOT MEASURED: a slab's size on the take itself; whether an upright joint runs on through two courses; the horse alone without cloak and lance.")
    line = tr.get('line'); line_words = None                                      # PICK 6
    if line:
        assert level, 'PICK 6 stands on PICK 5: a record that names "line" names "level" too'
        seam = t7.seams(np.asarray(plate).astype(np.float64), t7.BREADTH_TAKE); joints = np.zeros_like(seam)
        run_least = guide.get('a_cell_of_take_10s_net_px', guide['a_cell_px'])   # from take 11 on the guide's net is finer than take 10's: the least run stays a cell of take 10's net, so that the sheets are measured alike
        for y, across in enumerate(seam):                                          # the level runs of seam px at least a cell of take 10's guide long
            ends = np.flatnonzero(np.diff(np.concatenate(([0], across.astype(np.int8), [0]))))
            for a, b in zip(ends[::2], ends[1::2]):
                if b - a >= run_least: joints[y, a:b] = True
        cxp, radp, halfp, gapp = (mid[0] - box[0]) / share[0], rad_px / share[0], guide['half_a_flag_px'], guide['the_gap_in_this_picture_px']
        holds = joints[max(int(np.ceil(dia - halfp - .5)), 0):int(np.floor(dia + halfp - .5)) + 1].any(axis=0)   # a row r holds y from r to r + 1: its middle within half a flag of the line
        xs = np.arange(max(int(np.ceil(cxp - radp)), 0), min(int(np.floor(cxp + radp)) + 1, plate.width))       # the px columns of the ring's level diameter
        parts = {'left_of_the_middle': xs + .5 < cxp, 'right_of_the_middle': xs + .5 >= cxp,
                 'left_outer_part_from_the_gap_to_the_rim': xs + .5 <= cxp - gapp / 2, 'right_outer_part_from_the_gap_to_the_rim': xs + .5 >= cxp + gapp / 2,
                 'the_gap': np.abs(xs + .5 - cxp) < gapp / 2}
        gs = guide['shares_of_the_rings_level_diameter_measured_on_the_net_px_column_by_px_column']
        got = {k: {'px_columns': int(v.sum()), 'the_plates_share_that_holds_a_level_joint_within_half_a_flag_of_the_line': round(float(holds[xs][v].mean()), 3),
                   'the_guides_share_on_its_net': gs[k]['a_level_joint_within_half_a_flag_of_it'], 'the_guides_share_with_a_joint_on_the_line_itself': gs[k]['a_level_joint_on_the_line']} for k, v in parts.items()}
        made['line'] = {'a_level_joint_px_is': "a seam px by ward_take7_input.py's sieve that lies in a level run of seam px at least a cell of take 10's guide long", 'a_cell_of_the_guide_px': guide['a_cell_px'], 'the_least_level_run_px': run_least,
                        'half_a_flag_px_of_the_plate': halfp, 'the_pike_walls_gap_px_of_the_plate': gapp, 'the_gap_read_by_the_guides_script_from': guide['the_pike_walls_gap_read_from'], 'the_gap_L': guide['the_pike_walls_gap_L'],
                        'the_rings_middle_x_and_radius_px_of_the_plate': [round(cxp, 2), round(radp, 1)], 'the_level_line_y_of_the_plate': round(dia, 2), 'shares': got, 'LINE_BAND': LINE_BAND}
        say = lambda k: (f"{got[k]['the_plates_share_that_holds_a_level_joint_within_half_a_flag_of_the_line']} of {got[k]['px_columns']} px columns "
                         f"(the guide on its net: {got[k]['the_guides_share_on_its_net']} within half a flag, {got[k]['the_guides_share_with_a_joint_on_the_line_itself']} on the line itself)")
        line_words = (f"{line} MEASURED ON THE PLATE AS THE TOOL GAVE IT: a level-joint px is a seam px (ward_take7_input.py's sieve) in a level run of seam px at least {run_least} px long, a cell of take 10's guide; "
                      f"a px column of the ring's level diameter holds a level joint where such a px lies in it within half a flag ({halfp} px of the plate, the guide's record) of the level line, y {dia:.1f} of the plate. "
                      f"THE SHARE OF THE PX COLUMNS THAT HOLD ONE: LEFT of the ring's middle {say('left_of_the_middle')}; RIGHT of it {say('right_of_the_middle')}. "
                      f"The Pike Wall's gap ({guide['the_pike_walls_gap_L']} L, read by the guide's script from {guide['the_pike_walls_gap_read_from']}) is {gapp} px of the plate: "
                      f"ON THE LEFT OUTER PART, from the gap to the rim, {say('left_outer_part_from_the_gap_to_the_rim')}; ON THE RIGHT OUTER PART {say('right_outer_part_from_the_gap_to_the_rim')}; OVER THE GAP {say('the_gap')}. "
                      "WRITTEN, NOT ASSERTED. NOT MEASURED: whether a joint found is one joint or the dark lower side of a flag beside a joint; a joint under a body is counted as it lies on the plate, the bodies are not on the plate.")
    colour = tr.get('colour'); colour_words = None                                # PICK 7
    if colour:
        t7c, t11c = load('ward_take7_input'), load('ward_take11_input')            # for the seam sieve, the path's box and the green sieve alone: no main is called
        def stone(im, breadth):                                                    # the slab px of a picture: their mean colour, its red over its blue, their share of the picture's px
            a = np.asarray(im).astype(np.int64); keep = ~t7c.seams(a.astype(np.float64), breadth) & ~((a[..., 1] - a[..., 0] >= t11c.GREENER) & (a[..., 1] - a[..., 2] >= t11c.GREENER))
            c = mean(a[keep]); return {'mean_colour_of_the_slab_px': c, 'red_over_blue': round(c[0] - c[2], 1), 'the_slab_px_share': round(float(keep.mean()), 3)}
        cut_p = [p for p in tr['passed_in'] if 'approved' in p['file']]; assert len(cut_p) == 1, 'one cut of the approved picture is passed in'
        beside = [(f'TAKE {n}', plate)] + ([(tr['the_look'].get('short') or 'THE PLATE BEFORE', look)] if look_is_plate else [])
        for o in colour['others']:
            o_raw = open(os.path.join(HERE, o['file']), 'rb').read(); assert sha(o_raw) == o['sha256'], ('a plate named for its colour is not the file named', o['file'])
            beside.append((o['short'], Image.open(io.BytesIO(o_raw)).convert('RGB')))
        got_c = {'THE APPROVED PATH': stone(Image.open(os.path.join(HERE, cut_p[0]['file'])).convert('RGB').crop(t7c.PATH_BOX), t7c.BREADTH_CUT), **{k: stone(v, t7c.BREADTH_TAKE) for k, v in beside}}
        made['colour'] = {'a_slab_px_is': "a px that is no seam px by ward_take7_input.py's sieve and no green px by ward_take11_input.py's sieve of the green", 'the_cut': cut_p[0]['file'], 'the_paths_box_of_the_cut': list(t7c.PATH_BOX),
                          'the_breadth_of_the_sieve_px_on_the_cut_and_on_a_plate': [t7c.BREADTH_CUT, t7c.BREADTH_TAKE], 'green_over_red_and_blue_by': t11c.GREENER, 'measured': got_c}
        colour_words = (f"{colour['why']} A SLAB PX is a px that is no seam px (ward_take7_input.py's sieve, as in PICK 5) and no green px (its green over its red and over its blue by {t11c.GREENER} or more: ward_take11_input.py's sieve of the green). "
                        f"THE APPROVED PATH is the box {list(t7c.PATH_BOX)} of the cut passed in (ward_take7_input.py's PICK 1). THE MEAN COLOUR OF THE SLAB PX, then its red over its blue, then the share of the px that are slab px: "
                        + '; '.join(f"{k} {v['mean_colour_of_the_slab_px']}, {v['red_over_blue']}, {v['the_slab_px_share']}" for k, v in got_c.items())
                        + ". WRITTEN, NOT ASSERTED. NOT MEASURED: the light the path lies in on the approved picture; whether its box holds slabs alone.")
    whole = lambda im: im.resize((WHOLE_WIDE, round(im.height * WHOLE_WIDE / im.width)), Image.LANCZOS)
    def px_twice(v, cut=TWICE):
        c = v.crop(cut); return c.resize((c.width * 2, c.height * 2), Image.NEAREST)
    twice = px_twice(view)
    half = (TWICE[0], TWICE[1], TWICE[0] + WHOLE_WIDE // 2, TWICE[3])   # the left of the first sheet's cut, so that two stand side by side, each as wide as a whole still
    plan = open(os.path.join(ROOT, pw.PLAN), encoding='utf-8').read().split('\n')[pw.PLAN_LINE - 1]
    assert pw.PLAN_WORDS in plan, ('the plan has moved: its line of the arena is not where it was', pw.PLAN_LINE)
    arena = plan[plan.index('Sunlit'):plan.index(' Blue flags')] if 'Sunlit' in plan and ' Blue flags' in plan else plan
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    fault_file = os.path.join(HERE, tr['faults'])
    faults = open(fault_file, encoding='utf-8').read().strip() if os.path.exists(fault_file) else None
    T = f"{T0}, {tr['sheet']}"
    under_t = (f"WORKING pictures, not approved. The ward's take {n} of the tripwire's 12: THE WARD ALONE, laid by script inside the ring under the game's own kept bodies. "
               f"A look: nothing cut into a piece, no key, nothing in a pack, no file of src. Tree {here}.")
    passed_words = '; '.join(f"{i + 1}. {os.path.basename(p['file'])} ({p['what']})" for i, p in enumerate(tr['passed_in']))
    legend = [('WHAT THIS SHEET IS', f"Row O1565, fault (10): THE LORD'S WARD OF FLAGSTONES (the lead's kp129 (b): the ward is the floors builder's). THE WARD'S TAKE {n}: THE WARD ALONE. {tr['what']} "
               "NOT APPROVED. Nothing of it is in the game: the game draws no ward, and this sheet decides nothing of how the game would lay one."),
              (f"THE PLAN'S WORD ({pw.PLAN} l.{pw.PLAN_LINE}, read by this script)", f"\"{arena}\""),
              ('HOW THE TAKE WAS MADE', f"{tr['made']} Its file, bytes untouched: assets-src/floor-la1/{tr['file']} ({plate.width}x{plate.height} {mode}, {len(raw_take)} B, sha256 {tr['sha256']}). "
               f"Its prompt whole: assets-src/floor-la1/{tr['prompt']} (sha256 {sha(prompt_raw)}). {tr['turned']} Passed in, in this order: {passed_words}."),
              ('HOW IT IS LAID, by script, nothing painted', f"The plate whole is brought to the square of the still that the first picture of the earlier takes was cut from ({side[0]}x{side[1]} px at {box[0]}, {box[1]}; "
               f"a px of the plate becomes {round(share[0], 3)} px of the still, PICK 1 of the script) and laid inside the ring's line alone, {INSIDE_PX} px inside it, on proof_lord_ring.py's still WITH the ring "
               f"(the game's own painter, iPad, {round(px_l, 2)} px a L). The lord ({', '.join(drawn)}) and the knight ({pw.KNIGHT_KEY}) are the game's kept pictures, drawn by the rider's rigdraw.py at the first sheet's places. "
               "NO SHADOW of a body is drawn and the ward's end at the stakes is the ring's line itself: a round cut, not a painted edge. "
               + (f"THE PLATE BEFORE ({tr['the_look']['label']}) is laid by the same lines and shown beside the take's, the whole still and each px twice (PICK 3 of the script). "
                  + ((f"NOT shown here: the plate before's middle at 100 percent and the plate before as the tool gave it (they stand on the plate before's own sheet, {tr['the_look']['sheet']}); TODAY's still and the cut at the ring's line (they stand on the fifth sheet); today's cuts at 100 percent (on the first sheet, PICK 2)." if 'sheet' in tr['the_look'] else
                      "NOT shown here: the plate before's middle at 100 percent (it stands on the plate before's own sheet); TODAY's still, the cut at the ring's line and the plate before as the tool gave it (they stand on the fifth sheet); today's cuts at 100 percent (on the first sheet, PICK 2).") if 'handed' in tr else
                     "NOT shown here: the plate before's middle at 100 percent (it stands on the plate before's own sheet); TODAY's still and the cut at the ring's line (they stand on the fifth sheet); today's cuts at 100 percent (on the first sheet, PICK 2). "
                     "SHOWN: the plate before as the tool gave it, whole: it is itself the first picture the tool was handed.") if look_is_plate else
                  "TODAY's two cuts at 100 percent (the ring's middle, the ring's line) are NOT shown here: they stand px for px on the first sheet (PICK 2 of the script).")),
              ('MEASURED BY THIS SCRIPT', f"ASSERTED: the take, the pictures passed in, the look and the prompt are the files the record names; the still on disk is the still its record names and its ring is the settings' radius, locked; "
               "outside the ring's line every px of the view is the still's but under a body; inside it, clear of a body, every px is the plate's as brought to the square; the approved cut is the approved picture px for px. "
               f"WRITTEN, NOT ASSERTED: the mean colour of the plate inside the ring's line is {made['mean_colour_of_the_plate_inside_the_rings_line']}; "
               + (f"of the plate before there {made['mean_colour_of_the_plate_before_inside_the_rings_line']}, of the whole plate before {made['mean_colour_of_the_whole_plate_before']}; " if look_is_plate else
                  f"of the look inside its ring's line {made['mean_colour_of_the_look_inside_the_rings_line']}; ") +
               f"of the whole plate {made['mean_colour_of_the_whole_plate']}; of its four corners {made['mean_colour_of_the_plates_four_corners_a_tenth_of_its_side_each']}. "
               "NOT MEASURED: a flag's size; whether the plate's flags are the look's flags; whether a seam helps to judge a lane; whether a warning, a strike, a pickup or a number reads on these flags; "
               "the ward without the ring; other windows than the iPad; the closer view; how the game would lay it (no file of src moves before the look sample)."),
              *([('THE LEVEL COURSES, MEASURED BY THIS SCRIPT (PICK 5)', level_words)] if level else []),
              *([("THE JOINT BY THE RING'S LEVEL LINE, MEASURED BY THIS SCRIPT (PICK 6)", line_words)] if line else []),
              *([('THE COLOUR OF THE STONE BESIDE THE APPROVED PATH, MEASURED BY THIS SCRIPT (PICK 7)', colour_words)] if colour else []),
              ('TAKES', tr['takes']),
              ('SEEN ON THIS PAGE, AND MY PICKS', faults or 'NOT YET WRITTEN.')]
    blocks_look = [("THE APPROVED PICTURE (key LA1), px untouched: the cut that was passed in", [[("Approved by Brandon: the bridge, the path of slabs to it and the meadow.", second, [])]]),
              (f"THE LOOK AND THE PLATE, each whole, {WHOLE_WIDE} px wide", [[(tr['the_look']['label'], whole(look), []), (f"The ward's take {n}: THE WARD ALONE, as the tool gave it. NOT APPROVED.", whole(plate), [])]]),
              (f"THE WHOLE STILL, each px of {WHOLE_WIDE} one of {today.width}",
               [[("TODAY: one lord's locked ring as the game draws it.", whole(today), []), (f"TAKE {n} LAID BY SCRIPT inside the ring's line, the game's own lord and knight over it.", whole(view), [])]]),
              ("100 PERCENT, THE MIDDLE OF THE RING", [[(f"TAKE {n} LAID BY SCRIPT, the first sheet's rows and columns; the game's own kept bodies.", view.crop(CLOSE), [])]]),
              ("100 PERCENT, THE RING'S LINE AT ITS UPPER LEFT", [[(f"TAKE {n} LAID BY SCRIPT: the ward ends at the ring's line, a round cut.", view.crop(EDGE), [])]]),
              ("EACH PX TWICE: THE FLAGS AND THEIR SEAMS BETWEEN THE LORD AND THE KNIGHT", [[(f"TAKE {n} LAID BY SCRIPT.", twice, [])]])]
    before = tr['the_look'].get('short') or 'THE PLATE BEFORE'
    handed = tr.get('handed') or tr['the_look']                                    # the first picture passed in, where it is not the plate before itself
    assert handed['file'] in [p['file'] for p in tr['passed_in']] and handed['sha256'] == sha(open(os.path.join(HERE, handed['file']), 'rb').read()), ('the picture handed is not one passed in', handed['file'])
    handed_pic = Image.open(os.path.join(HERE, handed['file'])).convert('RGB')
    blocks_plate = [("THE APPROVED PICTURE (key LA1), px untouched: the cut that was passed in", [[("Approved by Brandon: the bridge, the path of slabs to it and the meadow.", second, [])]]),
                    (f"WHAT THE TOOL WAS HANDED AND WHAT IT GAVE, each whole, {WHOLE_WIDE} px wide", [[(handed['label'], whole(handed_pic), []), (f"The ward's take {n}: THE WARD ALONE, as the tool gave it. NOT APPROVED.", whole(plate), [])]]),
                    (f"THE WHOLE STILL, each px of {WHOLE_WIDE} one of {today.width}: BOTH PLATES LAID BY SCRIPT",
                     [[(f"{before} LAID BY SCRIPT inside the ring's line, the game's own lord and knight over it.", whole(view0), []),
                       (f"TAKE {n} LAID BY SCRIPT inside the ring's line, the game's own lord and knight over it.", whole(view), [])]]) if look_is_plate else None,
                    ("100 PERCENT, THE MIDDLE OF THE RING", [[(f"TAKE {n} LAID BY SCRIPT, the first sheet's rows and columns; the game's own kept bodies.", view.crop(CLOSE), [])]]),
                    ("EACH PX TWICE: THE SAME FLAGS' PLACE BETWEEN THE LORD AND THE KNIGHT",
                     [[(f"{before} LAID BY SCRIPT.", px_twice(view0, half), []), (f"TAKE {n} LAID BY SCRIPT, the same rows and columns.", px_twice(view, half), [])]]) if look_is_plate else None,
                    ("EACH PX TWICE: THE RING'S LINE AT ITS RIGHT, A LOT OF THE LAND'S OWN SLABS CLOSE OUTSIDE",
                     [[(f"TAKE {n} LAID BY SCRIPT inside the ring's line; right of the stakes the land's own lot of slabs, as the game draws it.", px_twice(view, RIM), [])]]) if level else None,
                    ("100 PERCENT, THE RING'S LEVEL LINE FROM RIM TO RIM",
                     [[(f"TAKE {n} LAID BY SCRIPT: the level line through the ring's middle lies at the middle height of this cut, from its left end to its right; nothing is drawn on it.",
                        view.crop((int(mid[0] - rad_px), int(mid[1]) - LINE_BAND, int(mid[0] + rad_px) + 1, int(mid[1]) + LINE_BAND + 1)), [])]]) if line else None]
    blocks = [b for b in blocks_plate if b] if look_is_plate else blocks_look
    two = tr.get('two_pages')                                                      # PICK 4
    if two:
        assert look_is_plate and 0 < two['blocks_on_the_first'] < len(blocks) and len(two['names']) == 2, 'the record\'s two_pages does not fit the page\'s blocks'
        legend.insert(1, ('THIS SHEET IS TWO PAGES', two['why']))
    name = f"{T}, {tr['name']}"
    title = f"{T}: {tr['title']}"
    numbers = {'sheet': T, 'row': 'O1565 (10)', 'tree': here, 'takes_made_for_this_sheet': 1, 'the_ward_takes_made': tr['the_ward_takes_made'],
               'the_plan': {'file': pw.PLAN, 'line': pw.PLAN_LINE, 'the_arena': arena},
               'the_take': {'take': n, 'kind': tr['kind'], 'file': 'assets-src/floor-la1/' + tr['file'], 'bytes': len(raw_take), 'sha256': tr['sha256'], 'px': list(plate.size), 'mode': mode, 'made': tr['made'],
                            'prompt': 'assets-src/floor-la1/' + tr['prompt'], 'the_prompts_sha256': sha(prompt_raw), 'record': f'assets-src/floor-la1/prompts/ward take {n}.json'},
               'the_look': tr['the_look'],
               'the_still': {'record': 'assets-src/floor-la1/proof/' + pw.RING_RECORD, 'file': row['file'], 'bytes': row['bytes'], 'window': rec['window'], 'size': rec['size']},
               'the_approved_picture': {'file': pw.APPROVED, 'sha256': sha(appr_raw), 'cut': bx},
               'made': made,
               'picks': {'from': 'assets-src/floor-la1/proof_ward.py', 'CLOSE': list(CLOSE), 'EDGE': list(EDGE), 'TWICE': list(TWICE), 'INSIDE_PX': INSIDE_PX, 'WHOLE_WIDE': WHOLE_WIDE,
                         'LORD_AT': list(pw.LORD_AT), 'LORD_KEY': pw.LORD_KEY, 'KNIGHT_AT': list(pw.KNIGHT_AT), 'KNIGHT_KEY': pw.KNIGHT_KEY,
                         **({'LEVEL_SHARE': LEVEL_SHARE, 'OPAQUE': OPAQUE, 'RIM': list(RIM)} if level else {}), **({'LINE_BAND': LINE_BAND} if line else {})}, 'pages': []}
    if two: numbers['two_pages'] = two
    return {'title': title, 'under': under_t, 'legend': legend, 'blocks': blocks, 'name': name, 'numbers': numbers, 'faults': faults, 'record': tr['sheets_record'], 'two': two}


def main():
    n = int(os.environ['WARD_TAKE'])
    OUT, scratch = os.environ.get('WARD_LOOK_OUT') or os.path.join(HERE, 'proof'), os.environ.get('WARD_LOOK_SCRATCH')
    assert scratch, 'WARD_LOOK_SCRATCH (an empty folder for the page weighed first; this script takes nothing out) must be named'
    assert os.path.isdir(scratch) and not os.listdir(scratch), ('WARD_LOOK_SCRATCH is no folder or is not empty', scratch)
    b = build(n)
    assert b['faults'], 'the list of faults is not written'
    assert not os.path.exists(os.path.join(OUT, b['record'])), ('the sheet\'s record stands already: this script writes over nothing', b['record'])
    parts = [(b['title'], b['legend'], b['blocks'], b['name'])]
    if b['two']:                                                    # PICK 4: the sheet as two pages
        k, T = b['two']['blocks_on_the_first'], b['numbers']['sheet']
        parts = [(f"{b['title']}. PAGE 1 OF 2", b['legend'], b['blocks'][:k], f"{T}, {b['two']['names'][0]}"),
                 (f"{b['title']}. PAGE 2 OF 2", [('WHAT THIS PAGE IS', b['two']['second'])], b['blocks'][k:], f"{T}, {b['two']['names'][1]}")]
    for _, lg, bl, nm in parts: pw.fits(bl, lg, nm)
    weighed = {'pages': []}; p35.OUT = scratch                      # weighed in the scratch folder first, as proof_ward.py does
    for t, lg, bl, nm in parts: p35.page(t, b['under'], lg, bl, nm, weighed)
    numbers = b['numbers']; p35.OUT = OUT
    for t, lg, bl, nm in parts: p35.page(t, b['under'], lg, bl, nm, numbers)
    assert [(p['file'], p['bytes']) for p in numbers['pages']] == [(p['file'], p['bytes']) for p in weighed['pages']], 'the page under proof/ is not the page weighed'
    with open(os.path.join(OUT, b['record']), 'w') as f: f.write(json.dumps(numbers, indent=1) + '\n')
    print(json.dumps({'pages': numbers['pages'], 'made': numbers['made']}))


if __name__ == '__main__':
    main()
