"""KIT 162, the proof sheet: the evolved weapon's slot, slot.hud.final, at the size the Pause's list of O3043 draws it.

    python3 assets-src/ui-kit/proof_slot_final.py

LEFT: the picture as it shipped before (read from the commit named in BEFORE, `git show`), enlarged to the size the
plan's row gives its widest draw, as the page would enlarge it. RIGHT: the picture as it ships now, px for px. Both on
the kit's dark ground. NOT A STILL OF THE PAGE: the layout that draws it so large (pause/pause_key_caps, O3043) is no
file of this tree yet; the size is read from assets-src/ui-kit/trim/asked.json, no number is typed here.

THE SCRIPT PROVES THAT THE TWO DIFFER before it writes the sheet: the two are compared px for px at the drawn size and
the count is printed; if no px differs it stops, for the sheet would show one state twice.
"""
import io
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_memory import DIM, GROUND, INK, font  # noqa: E402

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
FILE = 'kit/slot.hud.final.png'
BEFORE = '4f6ef29591167d6cb610665fb2b463be94f627fc'  # KIT 161, the last head that ships the picture as it was
PAD = 24


def main():
    row = json.loads((HERE / 'trim' / 'asked.json').read_text())['rows'][FILE]
    size = tuple(row['size'])
    now = Image.open(ROOT / 'public' / 'assets' / 'ui' / FILE).convert('RGBA')
    if now.size != size:
        sys.exit(f'{FILE} ships at {now.size}, the plan asks {size}')
    was_bytes = subprocess.run(['git', 'show', f'{BEFORE}:public/assets/ui/{FILE}'], cwd=ROOT, capture_output=True, check=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'}).stdout
    was = Image.open(io.BytesIO(was_bytes)).convert('RGBA')
    drawn = was.resize(size, Image.BICUBIC)
    a, b = np.asarray(drawn).astype(int), np.asarray(now).astype(int)
    differ = int((np.abs(a - b).max(axis=2) > 0).sum())
    step = int(np.abs(a - b).max())
    print(f'{FILE}: {was.size[0]} x {was.size[1]} before, {now.size[0]} x {now.size[1]} now; at {size[0]} x {size[1]}: {differ} px differ of {size[0] * size[1]}, the largest step {step}')
    if differ == 0:
        sys.exit('no px differs between the two; the sheet would show one state twice')
    f_head, f_small = font(22), font(16)
    lines = [
        f'{differ} px differ of {size[0] * size[1]}, the largest step {step} of 255.',
        f'Widest draw: {row["widest"]["layout"]}, {row["widest"]["window"]}.',
        'Not a still of the page: the picture alone on the dark ground.',
    ]
    title = 'KIT 162: the evolved slot at the size the Pause of O3043 draws it. NOT JUDGED.'
    probe = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
    head = 56
    # The sheet is as wide as its two pictures or its longest line, whichever is wider: no line is cut at the edge.
    w = PAD * 2 + int(max(PAD + size[0] * 2, probe.textlength(title, font=f_head), *(probe.textlength(t, font=f_small) for t in lines))) + 1
    h = head + PAD + size[1] + (1 + len(lines)) * 22 + PAD
    sheet = Image.new('RGBA', (w, h), GROUND)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD - 6), title, font=f_head, fill=INK)
    sheet.alpha_composite(drawn, (PAD, head + PAD))
    sheet.alpha_composite(now, (PAD * 2 + size[0], head + PAD))
    y = head + PAD + size[1] + 8
    d.text((PAD, y), f'before: cut {was.size[0]} px, enlarged to {size[0]}', font=f_small, fill=DIM)
    d.text((PAD * 2 + size[0], y), f'now: cut {now.size[0]} px, px for px', font=f_small, fill=DIM)
    for i, t in enumerate(lines):
        d.text((PAD, y + 22 * (i + 1)), t, font=f_small, fill=DIM)
    out = HERE / 'proof' / f'Dusk Knight - the evolved slot as cut before and as cut now at the size the Pause draws it, not judged - {w}x{h}.png'
    sheet.convert('RGB').save(out, optimize=True)
    print(f'MEASURED: the two differ; written {out.relative_to(ROOT)} ({out.stat().st_size} B)')


if __name__ == '__main__':
    main()
