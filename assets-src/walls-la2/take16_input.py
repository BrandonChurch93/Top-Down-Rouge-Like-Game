"""The picture cut for take 16 of land 2's rim (THE LOWER RUN, a take of its own: the lead's fb95 of Dec 12, 2026,
9:34 PM MT, (b): "YES, after (a): the lower run, a take of its own", and (c): "the lower two corners with the lower
run"; his fb97 (5) and (6) of 10:37 PM MT: YES).

  python3 -B assets-src/walls-la2/take16_input.py

Writes, by script, nothing painted:
  prompts/take16_input_approved_lower_right.png   the lower right of the approved picture of land 2 (key LA2), where
      its fallen mossed log, its ferns and its foxgloves lie at the picture's lower edge, cut out, its px untouched (a
      cut of the approved picture made by script with its px untouched is a source as the approved picture itself is:
      the lead's fb98);
and prompts/take16_input.json. The box is set by eye (a PICK, the lead's to hold or turn; to undo it, take out this
script and its two files: nothing else reads them). The approved picture is read from this commit's store (the sparse
tree lays no file of it); no fetch. The take's first input is take 13's own (prompts/take13_input_run_top_no_stone.png,
take13_input.py): its hash is written into the json.
"""
import hashlib, io, json, os, subprocess
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
APPROVED = 'references/approved/Dusk Knight - Approved - LA2 - Land 2 Blackwood Weald - 1672x941.png'
LOWER_RIGHT = (1040, 560, 1672, 941)    # PICK: the approved picture's lower right: the fallen log, ferns, foxgloves, roots
NAME = 'prompts/take16_input_approved_lower_right'
FIRST = 'prompts/take13_input_run_top_no_stone.png'


def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def main():
    env = dict(os.environ, GIT_NO_LAZY_FETCH='1')
    raw = subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'show', 'HEAD:' + APPROVED], capture_output=True, check=True, env=env, cwd=ROOT).stdout
    whole = Image.open(io.BytesIO(raw)).convert('RGB')
    cut = whole.crop(LOWER_RIGHT); cut.save(os.path.join(HERE, NAME + '.png'), optimize=True)
    back = Image.open(os.path.join(HERE, NAME + '.png')).convert('RGB')
    assert back.tobytes() == whole.crop(LOWER_RIGHT).tobytes(), 'the cut is not the approved picture\'s own px'
    rec = {'lower_right': {'of': APPROVED, 'of_sha256': hashlib.sha256(raw).hexdigest(), 'box': list(LOWER_RIGHT), 'px': [LOWER_RIGHT[2] - LOWER_RIGHT[0], LOWER_RIGHT[3] - LOWER_RIGHT[1]],
                           'its_px_are_the_approved_pictures_own': True, 'sha256': sha(os.path.join(HERE, NAME + '.png'))},
           'first_input': {'file': 'assets-src/walls-la2/' + FIRST, 'sha256': sha(os.path.join(HERE, FIRST)), 'by': 'assets-src/walls-la2/take13_input.py'}}
    json.dump(rec, open(os.path.join(HERE, 'prompts/take16_input.json'), 'w'), indent=1)
    print(json.dumps(rec))


if __name__ == '__main__':
    main()
