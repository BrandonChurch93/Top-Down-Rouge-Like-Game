"""LAND 2, THE RIM OF TREES AND ROOTS, THE FIRST WORKING SHEET (the lead's mails of Dec 6, 2026, 3:04 and 3:17 AM MT:
assets-src/walls-la2/ and assets-src/props-la2/ are the floors builder's; a first sheet of the rim).

  python3 assets-src/walls-la2/proof_first.py

One page into assets-src/walls-la2/proof/, JPEG, with first-sheet.json beside it: A LOOK of the rim, one take,
painted by the tool over a still that look_input.py made by script (land 2's working ground, the knight and two
bodies, the stand-in bands of land 1's first look); the still it was made over and the approved picture beside it.
A look alone: a reference, never a game picture; nothing is cut from it, nothing packed, nothing in src/.
PROVED before the page is written: the take is not the still it was made over (the still scaled to the take's
size), px for px; and MEASURED on the two: how far they stand apart in the bands and in the clearing, and how
light the clearing is on each.
"""
import json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'floor-la2'))
import proof_first as p1    # noqa: E402
import proof_second as p2   # noqa: E402
p25, p35 = p1.p25, p1.p35
OUT = os.path.join(HERE, 'proof')
MODEL, MAIN = p1.MODEL, p1.MAIN
TAKE = 'original/rim_look_t1.png'
STILL = 'prompts/take1_input_still.png'
PROMPT = 'prompts/take1_look.txt'
FAULT = os.path.join(HERE, 'first-sheet-faults.txt')
DIFFER = 12            # of 255, a channel: over it a px of the take is not the still's
FOOT_STRIP_L = 0.5     # the strip of the clearing under the upper band's foot that is read alone
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, first sheet"


def main():
    os.makedirs(OUT, exist_ok=True)
    p35.OUT = OUT
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', MAIN, 'HEAD').returncode == 0, 'the main named is not in this tree'
    take_b = open(os.path.join(HERE, TAKE), 'rb').read()
    take = Image.open(os.path.join(HERE, TAKE)); mode = take.mode; take = take.convert('RGB')
    still = Image.open(os.path.join(HERE, STILL)).convert('RGB')
    facts = json.load(open(os.path.join(HERE, 'prompts', 'take1_input_still.json')))
    assert facts['sha256'] == p1.sh256(open(os.path.join(HERE, STILL), 'rb').read()), 'the still is not the one look_input.py wrote'
    appr, appr_sha = p1.approved()
    small = still.resize(take.size, Image.LANCZOS)
    A, B = np.asarray(take).astype(int), np.asarray(small).astype(int)
    assert not np.array_equal(A, B), 'the take equals the still it was made over'
    k = take.width / still.width
    foot, inner, pxl = round(facts['the_upper_bands_foot_row'] * k), round(facts['the_left_bands_inner_column'] * k), facts['px_to_one_L'] * k
    band = np.zeros(A.shape[:2], bool); band[:foot] = True; band[:, :inner] = True
    strip = np.zeros_like(band); strip[foot:foot + round(FOOT_STRIP_L * pxl), inner:] = True
    field = ~band & ~strip
    apart = np.abs(A - B)
    lum = p25.luminance
    la, lb = lum(np.asarray(take)), lum(np.asarray(small))
    read = lambda m: {'px': int(m.sum()), 'apart_a_channel_in_the_mean_of_255': round(float(apart[m].mean()), 2), 'share_of_px_apart_by_more_than_12': round(float((apart.max(2) > DIFFER)[m].mean()), 3),
                      'median_luminance_on_the_still': round(float(np.median(lb[m])), 4), 'median_luminance_on_the_take': round(float(np.median(la[m])), 4)}
    m = {'the_bands': read(band), 'the_clearing_but_for_the_strip_at_the_foot': read(field), 'the_strip_of_half_a_L_under_the_upper_foot': read(strip)}
    assert m['the_bands']['apart_a_channel_in_the_mean_of_255'] > m['the_clearing_but_for_the_strip_at_the_foot']['apart_a_channel_in_the_mean_of_255'], 'the take stands no further from the still in the bands than in the clearing'
    fault = open(FAULT).read().strip() if os.path.exists(FAULT) else 'NOT WRITTEN YET: a dry page.'
    numbers = {'made': 'python3 assets-src/walls-la2/proof_first.py', 'tree': here, 'main_in_it': MAIN, 'model': MODEL,
               'take': {'file': f'assets-src/walls-la2/{TAKE}', 'sha256': p1.sh256(take_b), 'px': list(take.size), 'mode': mode, 'bytes': len(take_b)},
               'made_over': {'file': f'assets-src/walls-la2/{STILL}', 'sha256': facts['sha256'], 'px': list(still.size), 'by': 'python3 assets-src/walls-la2/look_input.py', 'facts': facts},
               'prompt': {'file': f'assets-src/walls-la2/{PROMPT}', 'sha256': p1.sh256(open(os.path.join(HERE, PROMPT), 'rb').read())},
               'approved': {'file': p1.APPROVED, 'sha256': appr_sha},
               'the_take_is_not_the_still_px_for_px': True, 'read_on_the_take_against_the_still_scaled_to_it': m,
               'on_the_takes_px': {'the_upper_bands_foot_row': foot, 'the_left_bands_inner_column': inner, 'px_to_one_L': round(pxl, 3)}, 'pages': []}
    b, f, s = m['the_bands'], m['the_clearing_but_for_the_strip_at_the_foot'], m['the_strip_of_half_a_L_under_the_upper_foot']
    half = lambda im: im.resize((take.width // 2 - 7, round((take.width // 2 - 7) * im.height / im.width)), Image.LANCZOS)
    legend = [('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST, WORST FIRST', fault),
              ('WHAT THIS IS', "A LOOK of land 2's rim: the edge of the wood that stands where land 1 has its wall, as layer (a) of the dusk by layers (the lead's rulings of Dec 6, 2:45, 3:04 and 3:17 AM MT). ONE take, painted by the tool over a still made by script. "
               "It is a reference alone, never a game picture: nothing is cut from it, it is in no pack and in no file the game loads. What comes of it (my picks, the lead's to turn): the upper rim as one run of root flares and trunk bases cut low, from one more take; the side rims from above; the trunks' height, the crowns and the dark behind them are the scene's light and not a wall. "
               "WORKING pictures, not approved: what Brandon has not seen is not approved."),
              ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE TAKE, generated, model {MODEL} named in the call: 1 made, 1 kept as a working look, 0 approved: assets-src/walls-la2/{TAKE}, the tool's file, bytes untouched ({take.width}x{take.height}, {mode}; sha256 {numbers['take']['sha256'][:12]}...); 16:9 asked, opaque; the prompt whole in assets-src/walls-la2/{PROMPT}. "
               f"Passed in, in this order: 1. assets-src/walls-la2/{STILL}; 2. the approved picture, key LA2. BY SCRIPT (assets-src/walls-la2/look_input.py): the still: the wide window at the far view, land 2's working ground of the fourth sheet (assets-src/floor-la2/ground4.py; its takes' model {MODEL}), the knight and the two bodies, "
               "and over it the stand-in bands of land 1's first look (the px of assets-src/walls-la1/prompts/take1_input_still.png, scaled; where they end is read from that picture). By this script: the scaling of the two small pictures, this page."),
              ('THE TREE', f"{here} (branch agent/world-floors; main {MAIN} is in it, and the knight and the two bodies of the still are as that main holds them; the cut of T50 is not in it). Nothing of this sheet is packed and nothing is in src/."),
              ('MEASURED BY THIS SCRIPT', f"THE TAKE IS NOT THE STILL IT WAS MADE OVER, px for px (asserted; the still scaled to the take's {take.width}x{take.height}). Apart a channel in the mean, of 255, and the share of px apart by more than {DIFFER}: IN THE BANDS {b['apart_a_channel_in_the_mean_of_255']} and {b['share_of_px_apart_by_more_than_12']}; "
               f"IN THE CLEARING {f['apart_a_channel_in_the_mean_of_255']} and {f['share_of_px_apart_by_more_than_12']} (the tool paints the whole picture again); in the strip of half a L under the upper rim's foot {s['apart_a_channel_in_the_mean_of_255']} and {s['share_of_px_apart_by_more_than_12']}. "
               f"The clearing's median luminance: {f['median_luminance_on_the_still']} on the still, {f['median_luminance_on_the_take']} on the take; the strip's: {s['median_luminance_on_the_still']} and {s['median_luminance_on_the_take']}. "
               f"The stand-in bands on the still: the upper {facts['the_upper_band_L']} L deep, the left {facts['the_left_band_L']} L wide (read from land 1's stand-in still, at this window's px to one L). NOT MEASURED: how deep the trunks' bases stand on the take; any size of a tree."),
              ('THE MARGINS', "No tick is drawn on this page.")]
    under = f"WORKING pictures, not approved. Model {MODEL}; takes of this sheet 1 made, 1 kept as a working look. Tree {here}."
    for old in os.listdir(OUT):
        if 'first sheet' in old and old.endswith('.jpg'): os.remove(os.path.join(OUT, old))
    p35.page(f"{T}: a look, one take painted over a still by script, the bodies as on main {MAIN[:8]}", under, legend,
             [(f"THE LOOK, the take whole, 100 percent ({take.width}x{take.height})", [[("A look alone: a reference, never a game picture. The tool painted the whole picture again: the clearing and the bodies are the tool's too.", take, [])]]),
              ("WHAT IT WAS MADE OVER, AND THE APPROVED PICTURE, each at half the take's width", [[(f"THE STILL BY SCRIPT ({still.width}x{still.height}): land 2's working ground, the three bodies, the stand-in bands of land 1's first look.", half(still), []),
                                                                                                  (f"THE APPROVED PICTURE, key LA2 ({appr.width}x{appr.height}).", half(appr), [])]])],
             f"{T}, a look painted over a still by script, the bodies as on main {MAIN[:8]}", numbers)
    json.dump(numbers, open(os.path.join(OUT, 'first-sheet.json'), 'w'), indent=1)
    print(json.dumps(m, indent=1))


if __name__ == '__main__':
    main()
