"""The picture passed into take 11 of land 2's rim (the right side anew, the lead's fb95 (a) of Dec 12, 2026, 9:34 PM MT:
"no stone, the lefts thin trunks and ivy, its foot no deeper into the field than the lefts").

  python3 -B assets-src/walls-la2/take11_input.py

Writes prompts/take11_input_left_side_no_stone.png and its .json: a stretch of take 4 (the left side as the tool gave
it, bytes untouched) THAT HOLDS NO STANDING STONE, on flat grey, the take's soft px (the pale haze) left out. By
script, nothing painted. The box is set by eye on the take at its own px (a PICK, the lead's to hold or turn).
"""
import hashlib, json, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OF = 'original/rim_side_upright_t1.png'
BOX = (20, 980, 300, 1800)      # PICK: columns as take 5's input (prompts/take5_input_left_side_crop.json), rows between two stones of the first strip
ON = (118, 122, 112)            # as take 5's input
SOFT = 240                      # as take 5's input: alpha under this is left out
NAME = 'prompts/take11_input_left_side_no_stone'


def main():
    a = np.asarray(Image.open(os.path.join(HERE, OF)).convert('RGBA').crop(BOX))
    out = np.empty(a.shape[:2] + (3,), np.uint8); out[:] = ON
    keep = a[..., 3] >= SOFT; out[keep] = a[..., :3][keep]
    Image.fromarray(out).save(os.path.join(HERE, NAME + '.png'), optimize=True)
    sha = hashlib.sha256(open(os.path.join(HERE, NAME + '.png'), 'rb').read()).hexdigest()
    json.dump({'of': 'assets-src/walls-la2/' + OF, 'box': list(BOX), 'the_takes_soft_px_left_out': f'alpha under {SOFT} (the pale haze)', 'on': list(ON),
               'px': [BOX[2] - BOX[0], BOX[3] - BOX[1]], 'holds_no_standing_stone': 'by eye at its own px, not measured', 'sha256': sha}, open(os.path.join(HERE, NAME + '.json'), 'w'), indent=1)
    print(NAME, out.shape, sha)


if __name__ == '__main__':
    main()
