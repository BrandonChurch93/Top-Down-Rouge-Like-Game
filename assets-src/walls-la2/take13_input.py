"""The two pictures passed into take 13 of land 2's rim beside the approved picture whole (the upper run anew, the
lead's fb96 (3) and (5) of Dec 12, 2026, 10:32 PM MT and fb97 (4) of 10:37 PM MT: the squat slabs of take 2 cured,
"one new take each"; "ONE GROUP of the pictures standing stones on the rim ... on ONE side or on the upper run").

  python3 -B assets-src/walls-la2/take13_input.py

Writes, by script, nothing painted:
  prompts/take13_input_run_top_no_stone.png  a stretch of take 2 (the upper run as the tool gave it, bytes untouched)
      THAT HOLDS NO STONE, on flat grey, the take's soft px left out;
  prompts/take13_input_approved_stones.png   the lower left of the approved picture of land 2 (key LA2), where its
      standing stones and its low ruined wall stand, cut out, its px untouched;
and one .json for both. The boxes are set by eye (PICKS, the lead's to hold or turn). The approved picture is read
from this commit's store (the sparse tree lays no file of it); no fetch.
"""
import hashlib, io, json, os, subprocess
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OF = 'original/rim_run_top_t1.png'
BOX = (690, 518, 1400, 700)     # PICK: the third strip of take 2 between two of its stones, with the room under its foot
ON = (118, 122, 112)            # as take 5's and take 11's input
SOFT = 240                      # as take 5's and take 11's input: alpha under this is left out
APPROVED = 'references/approved/Dusk Knight - Approved - LA2 - Land 2 Blackwood Weald - 1672x941.png'
STONES = (0, 560, 620, 941)     # PICK: the approved picture's lower left: three standing stones and the low wall of cut blocks
NAME = 'prompts/take13_input_run_top_no_stone'
NAME_STONES = 'prompts/take13_input_approved_stones'


def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def main():
    a = np.asarray(Image.open(os.path.join(HERE, OF)).convert('RGBA').crop(BOX))
    out = np.empty(a.shape[:2] + (3,), np.uint8); out[:] = ON
    keep = a[..., 3] >= SOFT; out[keep] = a[..., :3][keep]
    Image.fromarray(out).save(os.path.join(HERE, NAME + '.png'), optimize=True)
    env = dict(os.environ, GIT_NO_LAZY_FETCH='1')
    raw = subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'show', 'HEAD:' + APPROVED], capture_output=True, check=True, env=env, cwd=ROOT).stdout
    Image.open(io.BytesIO(raw)).convert('RGB').crop(STONES).save(os.path.join(HERE, NAME_STONES + '.png'), optimize=True)
    rec = {'no_stone': {'of': 'assets-src/walls-la2/' + OF, 'box': list(BOX), 'the_takes_soft_px_left_out': f'alpha under {SOFT} (the pale haze)', 'on': list(ON),
                        'px': [BOX[2] - BOX[0], BOX[3] - BOX[1]], 'holds_no_stone': 'by eye at its own px, not measured', 'sha256': sha(os.path.join(HERE, NAME + '.png'))},
           'stones': {'of': APPROVED, 'of_sha256': hashlib.sha256(raw).hexdigest(), 'box': list(STONES), 'px': [STONES[2] - STONES[0], STONES[3] - STONES[1]],
                      'sha256': sha(os.path.join(HERE, NAME_STONES + '.png'))}}
    json.dump(rec, open(os.path.join(HERE, 'prompts/take13_input.json'), 'w'), indent=1)
    print(json.dumps(rec))


if __name__ == '__main__':
    main()
