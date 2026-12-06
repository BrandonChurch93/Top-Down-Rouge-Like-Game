#!/usr/bin/env python3
"""THE TALL NAME PLATE OF A BOSS WITH A SHORT RUN: A SHEET FOR THE LEAD'S WORD BEFORE ANYTHING IS MADE (KIT 74; the
lead's ruling of Dec 6, 2026, 5:18 AM MT, THE MEGABYTES: "... then the tall plate short ... THE BOUND: a short cut
rides only where the pixels that differ are 0, or I have looked and said yes", and his word of 11:42 AM MT: "NEXT:
YES, the short cut of the tall name plate (megabytes), a sheet beside today first").

WHY A TRIAL. plate.boss_name.tall is in the pack and no carried moment draws it (pipeline/art/ui_kit.trim.mjs
--where plate.boss_name.tall: 0 places), so the plan of the trim cannot take it: a short run is planned from a
picture's draws. This script therefore makes the short picture itself, by the very function the trim makes every
run with (assets-src/ui-kit/trim/make.py `smaller`: the two ends as cut, the run between them made to the asked px
with Pillow's Lanczos on colour multiplied by alpha), lays it in the WORKING TREE's pack for the time of a drawing,
and takes it out again. Nothing of it is committed, nothing of src/ is touched, no layout is written.

Steps, from the repo's root (S = node tests/world/kit/stills.mjs --source, M = the five moments below, L = --lay
out/work/tallp/lay_tall.json, the trial of KIT 69: the element `boss name plate` drawn as plate.boss_name.tall, as
high as its name asks, its top edge kept, what stands under it moved down as one piece; made by
`python3 assets-src/ui-kit/proof_tall.py lay`):

  $S --out out/work/talls/now $M                  today, the carried layouts
  $S $L --out out/work/talls/whole $M             the tall plate, whole (the pack as committed)
  $S $L --wordless --out out/work/talls/bare $M   the same with no word: where a word stands
  python3 assets-src/ui-kit/proof_tall_short.py pack <run>      the short picture into the working tree's pack
  $S $L --out out/work/talls/short<run> $M
  python3 assets-src/ui-kit/proof_tall_short.py unpack          the pack as committed again (checked by sha256)
  python3 assets-src/ui-kit/proof_tall_short.py sheet <run shown> "<main, short sha>" "<the head, in words>" [<run> ...]

IT PROVES BEFORE IT WRITES: in every cell (a moment, a window) today's still and the tall plate's differ (a sheet of
two states is not written when they do not); the whole and the short still are compared px for px and the sheet
says, for each run, how many px differ at all, by more than SMALL and by more than BOUND levels of a channel, the
largest difference, how many of them lie on a word, and that no px differs outside the plate's own box.

No size of the game is typed: the windows are the stills' own sizes, the plate's box is the trial file's, the
picture's size and ends are the register's. Reads no clock and no random number. Needs Pillow and numpy.
"""
import hashlib
import importlib.util
import io
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'out/work/talls'
LAY = ROOT / 'out/work/tallp/lay_tall.json'
PROOF = HERE / 'proof'
FONT = HERE / 'fonts/Vollkorn-wght.ttf'
PACK = ROOT / 'public/assets/ui'
PART = 'plate.boss_name.tall'
PLATE = 'boss name plate'
MOMENTS = ['bar_giant', 'bar_runner_escaping', 'bar_twin', 'bar_dread', 'bar_level_clear']
SHOWN = MOMENTS[0]          # the cuts on the sheet: the widest plate, and on the upright phone the name on two lines
WINDOWS = [('wide', 'computer', 'the computer'), ('ipad', 'ipad', 'the iPad'), ('phoneUpright', 'upright_phone', 'the upright phone'), ('phoneSideways', 'sideways_phone', 'the sideways phone')]
SMALL = 8                   # levels of a channel: a difference under it is the resampling's own grain
BOUND = 64                  # the lead's, Dec 6, 2026, 5:47 AM MT: "no px differs by more than 64 levels"
WORD = 24                   # tests/world/kit/lay_measure.mjs, INK: where a letter stands
ROOM = 14                   # px of the still shown about the plate on the sheet
TIMES = 6                   # the difference is shown this many times as strong
ZOOM = 3                    # the run at 300 percent
BAND = 200                  # px of the still, across, of the run shown at ZOOM
BYTES_A_PX = 4              # pipeline/PICTURE-MEMORY.tsv: width times height times four
BACK, INKC, SOFT = (24, 22, 26), (236, 228, 208), (176, 168, 150)
PAD, GAP = 28, 14


def font(size):
    return ImageFont.truetype(str(FONT), size)


def sha256(b):
    return hashlib.sha256(b).hexdigest()


def register():
    return json.loads((PACK / 'kit/register.json').read_text())['parts']


def committed(path):
    return subprocess.run(['git', 'show', f'HEAD:{path.relative_to(ROOT)}'], cwd=ROOT, check=True, capture_output=True).stdout


def trim_maker():
    spec = importlib.util.spec_from_file_location('trim_make', HERE / 'trim/make.py')
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def short_of(run):
    """The short picture's bytes and size: the committed picture, its two ends as cut, its run made `run` px."""
    row = json.loads(committed(PACK / 'kit/register.json'))['parts'][PART]
    raw = committed(PACK / row['file'])
    img = Image.open(io.BytesIO(raw)).convert('RGBA')
    W, H = img.size
    if [W, H] != row['size']: raise SystemExit(f'{row["file"]} is {W} x {H}, the register says {row["size"]}')
    left, right = row['caps']
    if not 0 < run < W - left - right: raise SystemExit(f'a run of {run} px is not shorter than the picture\'s own ({W - left - right})')
    maker = trim_maker()
    xs = [[0, 0], [left, left], [W - right, left + run], [W, left + run + right]]
    out = maker.smaller(img, xs, [[0, 0], [H, H]])
    return maker.encode(out, Path(row['file']).suffix), out.size, row


def pack(run):
    data, (w, h), row = short_of(run)
    (PACK / row['file']).write_bytes(data)
    reg = json.loads((PACK / 'kit/register.json').read_text())
    reg['parts'][PART]['size'] = [w, h]
    (PACK / 'kit/register.json').write_text(json.dumps(reg, indent=1) + '\n')
    p = json.loads((PACK / 'pack.json').read_text())
    frame = p['frames'][f'{PART}/whole']
    frame['w'] = w
    sheet = p['sheets'][frame['sheet']]
    if sheet['file'] != row['file']: raise SystemExit('the pack\'s sheet of the tall plate is not its file')
    sheet['bytes'], sheet['sha256'] = len(data), sha256(data)
    (PACK / 'pack.json').write_text(json.dumps(p))
    print(f'IN THE WORKING TREE\'S PACK, NOT COMMITTED: {row["file"]} {w} x {h} (run {run}), {len(data):,} B, {w * h * BYTES_A_PX:,} B loaded; the whole one {row["size"][0]} x {row["size"][1]}, {row["size"][0] * row["size"][1] * BYTES_A_PX:,} B loaded')


def unpack():
    row = json.loads(committed(PACK / 'kit/register.json'))['parts'][PART]
    paths = [PACK / row['file'], PACK / 'kit/register.json', PACK / 'pack.json']
    subprocess.run(['git', 'checkout', '--', *[str(p.relative_to(ROOT)) for p in paths]], cwd=ROOT, check=True)
    for p in paths:
        if sha256(p.read_bytes()) != sha256(committed(p)): raise SystemExit(f'{p.relative_to(ROOT)} is not the committed file')
    print('the pack is the committed one again (3 files, by sha256)')


def plate_box(trial, moment, family, width):
    """The plate's box in px of a still `width` px wide, from the trial file's elements (a child's box is in its parent's)."""
    els = trial[f'{moment}_{family}']
    k = width / els[0]['box'][2]

    def walk(nodes, ox, oy):
        for e in nodes:
            b = e.get('box') or [0, 0, 0, 0]
            x, y = ox + b[0], oy + b[1]
            if e.get('name') == PLATE: return [x * k, y * k, (x + b[2]) * k, (y + b[3]) * k], e
            got = walk(e.get('children') or [], x, y)
            if got: return got
        return None
    got = walk(els, 0, 0)
    if not got: raise SystemExit(f'{moment} {family}: the trial holds no "{PLATE}"')
    if got[1].get('part') != PART: raise SystemExit(f'{moment} {family}: the trial draws "{PLATE}" as {got[1].get("part")}')
    return got[0]


def still(which, moment, window):
    path = WORK / which / 'boss_bar' / f'{moment}_{window}.png'
    if not path.exists(): raise SystemExit(f'the still {path.relative_to(ROOT)} is not drawn')
    return np.asarray(Image.open(path).convert('RGB')).astype(np.int16)


def main(argv):
    if argv[:1] == ['pack']: return pack(int(argv[1]))
    if argv[:1] == ['unpack']: return unpack()
    if argv[:1] != ['sheet']: raise SystemExit(__doc__)
    shown, main_sha, head_said = int(argv[1]), argv[2], argv[3]
    runs = sorted({shown, *[int(a) for a in argv[4:]]})
    trial = json.loads(LAY.read_text())
    row = register()[PART]
    if sha256((PACK / row['file']).read_bytes()) != sha256(committed(PACK / row['file'])): raise SystemExit('the working tree\'s pack holds a trial picture: unpack first')
    W, H = row['size']
    ends = sum(row['caps'])
    whole_bytes = W * H * BYTES_A_PX
    f_head, f_small = font(34), font(21)
    lines_high = 28
    counts = {run: dict(at_all=0, small=0, bound=0, largest=0, on_word=0, word_small=0, word_largest=0, outside=0, cells=0, same=0) for run in runs}
    stretch = {run: [] for run in runs}
    rows, band_rows, differ_now = [], [], 0
    for moment in MOMENTS:
        for window, family, called in WINDOWS:
            now, whole, bare = still('now', moment, window), still('whole', moment, window), still('bare', moment, window)
            box = plate_box(trial, moment, family, whole.shape[1])
            x0, y0, x1, y1 = int(np.floor(box[0])), int(np.floor(box[1])), int(np.ceil(box[2])), int(np.ceil(box[3]))
            d_now = np.abs(now - whole).max(axis=2)
            if not d_now.any(): raise SystemExit(f'{moment} {window}: today\'s still and the tall plate\'s are one: no sheet of two states')
            differ_now += int((d_now > 0).sum())
            word = np.abs(whole - bare).max(axis=2) > WORD
            inside = np.zeros(d_now.shape, bool)
            inside[y0:y1, x0:x1] = True
            scale = (box[3] - box[1]) / H               # the plate is laid by its height
            drawn_run = (box[2] - box[0]) - ends * scale  # px of the still the run fills
            cuts = {}
            for run in runs:
                short = still(f'short{run}', moment, window)
                d = np.abs(whole - short).max(axis=2)
                c = counts[run]
                c['cells'] += 1
                c['same'] += int(not d.any())
                c['at_all'] += int((d > 0).sum()); c['small'] += int((d > SMALL).sum()); c['bound'] += int((d > BOUND).sum())
                c['largest'] = max(c['largest'], int(d.max())); c['on_word'] += int(((d > 0) & word).sum()); c['word_small'] += int(((d > SMALL) & word).sum()); c['word_largest'] = max(c['word_largest'], int(d[word].max()) if word.any() else 0); c['outside'] += int(((d > 0) & ~inside).sum())
                stretch[run].append((drawn_run / run, called, moment))
                cuts[run] = (short, d)
            if moment != SHOWN: continue
            a, b = max(0, y0 - ROOM), min(whole.shape[0], y1 + ROOM)
            l, r = max(0, x0 - ROOM), min(whole.shape[1], x1 + ROOM)
            pic = lambda arr: Image.fromarray(arr[a:b, l:r].astype(np.uint8))
            short, d = cuts[shown]
            strong = np.clip(d[a:b, l:r].astype(np.int32) * TIMES, 0, 255).astype(np.uint8)
            cell = dict(at_all=int((d > 0).sum()), small=int((d > SMALL).sum()), bound=int((d > BOUND).sum()), largest=int(d.max()))
            rows.append(([f'{called.upper()} (still {whole.shape[1]} x {whole.shape[0]}; the plate {box[2] - box[0]:.0f} x {box[3] - box[1]:.0f} px, drawn at {scale:.3f} of its cut; its run fills {drawn_run:.0f} px of the still: a run of {shown} is drawn at {drawn_run / shown:.2f} times, the whole run of {W - ends} at {drawn_run / (W - ends):.2f}). '
                          f'TODAY (plate.boss_name, the carried layout)   |   THE TALL PLATE WHOLE (the trial)   |   THE TALL PLATE WITH A RUN OF {shown} PX   |   WHERE THE LAST TWO DIFFER, {TIMES} times as strong: {cell["at_all"]:,} px at all, {cell["small"]:,} by more than {SMALL} levels, {cell["bound"]:,} by more than {BOUND}, the largest {cell["largest"]}.'],
                         [pic(now), pic(whole), pic(short), Image.fromarray(strong).convert('RGB')]))
            # the run at ZOOM: the middle of the plate, whole over short
            mid = (x0 + x1) // 2
            bl, br = mid - BAND // 2, mid + BAND // 2
            big = lambda arr: Image.fromarray(arr[y0:y1, bl:br].astype(np.uint8)).resize(((br - bl) * ZOOM, (y1 - y0) * ZOOM), Image.NEAREST)
            band_rows.append(([f'THE RUN AT {ZOOM * 100} PERCENT, {called}: {BAND} px of the still about the plate\'s middle, every px {ZOOM} x {ZOOM}, none smoothed. WHOLE   |   RUN OF {shown}' + ''.join(f'   |   RUN OF {run}' for run in runs if run != shown) + ':'],
                              [big(whole), big(short)] + [big(cuts[run][0]) for run in runs if run != shown]))
    rows += band_rows
    width = PAD * 2 + max(sum(p.width for p in pics) + GAP * (len(pics) - 1) for _, pics in rows)

    def wrapped(lines):
        out = []
        for line in lines:
            now = ''
            for w in line.split(' '):
                if now and f_small.getlength(now + ' ' + w) > width - PAD * 2:
                    out.append(now)
                    now = '    ' + w
                else: now = w if not now else now + ' ' + w
            out.append(now)
        return out
    cells = len(MOMENTS) * len(WINDOWS)
    said = []
    for run in runs:
        c = counts[run]
        loaded = (ends + run) * H * BYTES_A_PX
        most = max(stretch[run])
        least = min(stretch[run])
        said.append(f'A RUN OF {run} PX: the picture {ends + run} x {H}, {loaded:,} B loaded, {whole_bytes - loaded:,} B fewer than the whole. Over the {c["cells"]} cells: {c["at_all"]:,} px differ at all, {c["small"]:,} by more than {SMALL} levels, {c["bound"]:,} by more than {BOUND}, the largest {c["largest"]}; '
                    f'{c["on_word"]:,} of them lie on a word (the rim of a letter and its shadow, where the plate shows through: {c["word_small"]:,} by more than {SMALL} levels, the largest {c["word_largest"]}); {c["outside"]:,} lie outside the plate\'s box; {c["same"]} cells are px for px the same. The run is drawn at {least[0]:.2f} to {most[0]:.2f} times its made px (the most: {most[1]}, {most[2]}).')
    head = [f'RULED 5:18 AM: "then the tall plate short ... a short cut rides only where the pixels that differ are 0, or I have looked and said yes". The tall name plate ({row["file"]}, {W} x {H}, ends {row["caps"][0]} and {row["caps"][1]} px, a run of {W - ends}) is {whole_bytes:,} B loaded where a screen draws it. TODAY NO SCREEN DRAWS IT: it is in the pack and not wired, so today it costs the picture memory nothing and a short cut gives nothing back until it is wired; the megabytes below are what the wiring will cost, whole and short.',
            f'The painter lays a plate by its height and stretches the run between the two ends along the box. The whole run of {W - ends} px is drawn SQUEEZED in every cell here; a shorter run is squeezed less, or stretched where it is shorter than the px it fills.']
    foot = [f'The moments: boss_bar/{", ".join(MOMENTS)}, Text 100 (the boss bar\'s layouts are one at every Text size), the game\'s own page served from the source, {head_said}. TODAY is the carried layout. The tall plate is the stills tool\'s trial (--lay, KIT 69\'s file): NOT a moment of the game. The short picture is made by the trim\'s own function (assets-src/ui-kit/trim/make.py, smaller) and stood in the working tree\'s pack for the drawing alone: NOT COMMITTED, nothing wired, nothing of src/ touched.',
            f'MEASURED by this script before the sheet was written: today\'s still and the tall plate\'s differ in every one of the {cells} cells ({differ_now:,} px together). The whole against the short, px for px, the {cells} cells (five moments, four windows):'] + said + [
            'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.']
    height = PAD * 2 + 52 + lines_high * (len(wrapped(head)) + len(wrapped(foot)) + 2) + sum(lines_high * len(wrapped(w)) + max(p.height for p in pics) + GAP * 2 for w, pics in rows)
    sheet = Image.new('RGB', (width, height), BACK)
    draw = ImageDraw.Draw(sheet)
    y = PAD
    draw.text((PAD, y), f'Dusk Knight: the boss\'s tall name plate, whole and with a run of {shown} px, beside today. NOT APPROVED: a trial, nothing made, nothing wired.', font=f_head, fill=INKC)
    y += 52
    for line in wrapped(head):
        draw.text((PAD, y), line, font=f_small, fill=SOFT)
        y += lines_high
    y += GAP
    for words, pics in rows:
        for line in wrapped(words):
            draw.text((PAD, y), line, font=f_small, fill=INKC)
            y += lines_high
        x = PAD
        for p in pics:
            sheet.paste(p, (x, y))
            x += p.width + GAP
        y += max(p.height for p in pics) + GAP * 2
    for line in wrapped(foot):
        draw.text((PAD, y), line, font=f_small, fill=SOFT)
        y += lines_high
    height = y + PAD
    sheet = sheet.crop((0, 0, width, height))
    out = PROOF / f'Dusk Knight - the tall name plate whole and with a run of {shown} px beside today, the four windows and the run at 300 percent, not approved, {main_sha} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=92, method=6)      # the cuts are px for px; the file is not lossless
    for line in said: print(line)
    print('WROTE', out.relative_to(ROOT), out.stat().st_size, 'B')


if __name__ == '__main__':
    main(sys.argv[1:])
