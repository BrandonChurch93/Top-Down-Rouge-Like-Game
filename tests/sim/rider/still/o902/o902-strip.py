# The O902 strip (the lead's order of Dec 6, 2026, 10:49 PM MT): one giant's warning through the lock, every
# sixth step from the warning's first step to 30 steps past the lock, the game's own pictures (npm run view,
# --clip --fps 10 --keep-frames), laid side by side, with what the picture moves in a step written on it from
# the ride's own rows (state.view, state.rider.pos, state.boss.ringShown of every step). It PROVES ITSELF:
# the sha256 of every picture is taken and two neighbours that are equal fail the run (exit 1).
# usage: python3 make.py <frames dir> <rows.json> <out.jpg> <cols> <cell width> <title>
import hashlib, json, math, os, sys
from PIL import Image, ImageDraw, ImageFont

frames_dir, rows_file, out_file, cols, cell_w, title = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
EVERY = 6
PAST = 30
d = json.load(open(rows_file))
rows = {r['step']: r for r in d['rows']}
first, lock = d['first'], d['lockedAt']
last = lock + PAST
names = sorted(n for n in os.listdir(frames_dir) if n.endswith('.png'))
steps = [first + EVERY * i for i in range(len(names))]
assert last - EVERY < steps[-1] <= last, (steps[-1], last)
last = steps[-1]

# The proof: neighbours differ, by their bytes and by their pixels.
hashes = [hashlib.sha256(open(os.path.join(frames_dir, n), 'rb').read()).hexdigest() for n in names]
same = [(steps[i], steps[i + 1]) for i in range(len(names) - 1) if hashes[i] == hashes[i + 1]]

W, H = Image.open(os.path.join(frames_dir, names[0])).size

def glass(r):
    # The knight's place on the glass, in px of the window, from the view's centre and sides.
    return ((r['kx'] - r['vx']) / r['vw'] * W + W / 2, (r['ky'] - r['vy']) / r['vh'] * H + H / 2)

def moves(a, b):
    # In one step: the picture's middle over the ground, and the knight's place on the glass, both in px.
    ground = math.hypot(b['vx'] - a['vx'], b['vy'] - a['vy']) * W / b['vw']
    ga, gb = glass(a), glass(b)
    return ground, math.hypot(gb[0] - ga[0], gb[1] - ga[1])

per = {}
for s in range(first + 1, last + 1):
    per[s] = moves(rows[s - 1], rows[s])
most_ground = max(per, key=lambda s: per[s][0])
most_glass = max(per, key=lambda s: per[s][1])
warn = [s for s in per if s < lock]
after = [s for s in per if s >= lock]
def most(keys, i):
    k = max(keys, key=lambda s: per[s][i]); return per[k][i], k

cell_h = round(cell_w * H / W)
LINES = 2 if cell_w >= 600 else 4
LABEL = 6 + 19 * LINES
HEAD = 230
rows_n = math.ceil(len(names) / cols)
GAP = 6
sheet = Image.new('RGB', (cols * (cell_w + GAP) + GAP, HEAD + rows_n * (cell_h + LABEL + GAP) + GAP), (18, 18, 22))
draw = ImageDraw.Draw(sheet)
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
big, mid, small = ImageFont.truetype(FB, 26), ImageFont.truetype(F, 19), ImageFont.truetype(F, 15)
r0 = rows[first]
wg, wgs = most(warn, 0); wk, wks = most(warn, 1); ag, ags = most(after, 0); ak, aks = most(after, 1)
def off(s):
    # How far the drawn ring's middle stands from the knight, in L.
    r = rows[s]
    return 0.0 if r['sx'] is None else math.hypot(r['sx'] - r['kx'], r['sy'] - r['ky'])
ring_off = max(off(s) for s in range(first, lock))
ride = max(math.hypot(rows[s]['kx'] - rows[s - 1]['kx'], rows[s]['ky'] - rows[s - 1]['ky']) * W / rows[s]['vw'] for s in per)
draw.text((GAP, 8), title, font=big, fill=(255, 236, 170))
lines = [
    f"{r0['card']}, ring r {r0['r']} L; LA1.1, seed {d['seed']}; the warning's first step {first}, the lock at step {lock}; a picture every {EVERY}th step to {PAST} steps past the lock ({len(names)} pictures, {W} x {H} px each, shown at {cell_w} x {cell_h}).",
    f"THE MOST THE PICTURE MOVES IN A STEP (its middle over the ground, px of this window): in the warning {wg:.2f} px (step {wgs}); from the lock on {ag:.2f} px (step {ags}).",
    f"THE MOST THE KNIGHT MOVES ON THE GLASS IN A STEP: in the warning {wk:.2f} px (step {wks}); from the lock on {ak:.2f} px (step {aks}). His own ride is at most {ride:.2f} px a step.",
    f"THE FAINT RING'S MIDDLE STANDS AT MOST {ring_off:.2f} L FROM HIM in the warning ({ring_off * W / r0['vw']:.0f} px at the warning's first width). Under each picture: its step, its place from the lock, how far the drawn ring's middle is from him, and the most of the six steps that end at it. Gold frame: the first picture from the lock. Neighbours differ: {len(names) - 1 - len(same)} of {len(names) - 1} pairs (sha256).",
]
import textwrap
y_ = 46
for line in lines:
    for part in textwrap.wrap(line, width=max(60, int(sheet.size[0] / 10.6))):
        draw.text((GAP, y_), part, font=mid, fill=(230, 230, 230)); y_ += 25
assert y_ <= HEAD, y_
for i, (n, s) in enumerate(zip(names, steps)):
    im = Image.open(os.path.join(frames_dir, n)).convert('RGB').resize((cell_w, cell_h), Image.LANCZOS)
    x = GAP + (i % cols) * (cell_w + GAP)
    y = HEAD + (i // cols) * (cell_h + LABEL + GAP)
    sheet.paste(im, (x, y))
    if s >= lock and s - EVERY < lock:
        draw.rectangle((x - 3, y - 3, x + cell_w + 2, y + cell_h + 2), outline=(255, 200, 40), width=3)
    six = [k for k in range(s - EVERY + 1, s + 1) if k in per]
    where = 'the lock' if s == lock else (f'{lock - s} before the lock' if s < lock else f'{s - lock} past the lock')
    words = [f'step {s}: {where}', f'ring {off(s):.2f} L off him']
    if six:
        g = max(per[k][0] for k in six); k_ = max(per[k][1] for k in six)
        words += [f'picture {g:.2f} px a step', f'knight on glass {k_:.2f} px a step']
    else:
        words += ["the warning's first step"]
    # Laid in lines that fit the cell: a part goes on the line while it fits, else on the next.
    lines_, line_ = [], ''
    for part in words:
        trial = part if line_ == '' else f'{line_}; {part}'
        if line_ != '' and draw.textlength(trial, font=small) > cell_w - 4:
            lines_.append(line_); line_ = part
        else:
            line_ = trial
    lines_.append(line_)
    assert len(lines_) <= LINES, lines_
    for j, text_ in enumerate(lines_):
        assert draw.textlength(text_, font=small) <= cell_w - 2, text_
        draw.text((x + 2, y + cell_h + 3 + j * 19), text_, font=small, fill=(255, 236, 170) if j == 0 else (230, 230, 230))
q = 86
while True:
    sheet.save(out_file, quality=q, optimize=True)
    if os.path.getsize(out_file) < 2_900_000 or q <= 50: break
    q -= 4
proof = {
    'title': title, 'frames': len(names), 'steps': steps, 'first': first, 'lock': lock, 'last': last, 'window_px': [W, H],
    'neighbour_pairs': len(names) - 1, 'neighbours_equal': same, 'sha256': dict(zip(map(str, steps), hashes)),
    'most_px_a_step': {'warning_picture_over_ground': [round(wg, 3), wgs], 'warning_knight_on_glass': [round(wk, 3), wks], 'from_lock_picture_over_ground': [round(ag, 3), ags], 'from_lock_knight_on_glass': [round(ak, 3), aks]},
    'faint_ring_most_off_knight_L': round(ring_off, 3), 'knight_own_ride_most_px_a_step': round(ride, 3), 'out': os.path.basename(out_file), 'bytes': os.path.getsize(out_file), 'jpeg_quality': q, 'sheet_px': list(sheet.size),
}
json.dump(proof, open(out_file.replace('.jpg', '.proof.json'), 'w'), indent=1)
print(json.dumps({k: v for k, v in proof.items() if k not in ('sha256', 'steps')}))
sys.exit(1 if same else 0)
