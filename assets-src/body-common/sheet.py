"""What a proof sheet of the bodies owes its reader: an approved figure at the plan's length, and a legend on the picture.

The lead, Dec 4, 2026, 12:03 AM MT, MEASURED on the elite Gargoyle Hound's attack sheet that the approved figure
stood at about 0.81 of the plan's length (the cut of EN27 kept its clear margin, and the margin was scaled with
it), and ordered: the approved figure's painted length equals the plan's length in that window's pixels, held by
an assertion in the script (within 1 px), and the legend says along which line the length is taken. And, 11:59 PM
MT, Dec 3: a sheet for Brandon carries its legend on the picture itself (title, what each row and column is, the
tree's sha, built or not built), made by the same script as the proof that its stills differ (differ.py).

  at_length(ref, want, upright, ground, what)
        the approved figure cut to its paint and scaled so that its painted length (its height if it stands
        upright, else its width) is `want` px; the length is MEASURED on the scaled figure as a reader sees it
        (laid on the sheet's ground, every pixel that parts from the ground by more than differ.SEEN), and the
        script STOPS when it is more than 1 px from `want`. Returns (the figure, the measured length).
  legend(sheet, title, lines)
        the sheet with a band of words over it: the title, a line a thing, and the tree it was made on (the sha
        of HEAD, whether the tree holds uncommitted edits of src/ or assets-src/, and the words of the
        environment's DUSK_PROOF_TREE where a scratch union must be named).

A still of the game's own window (PNG) gets no legend: it is the game's picture. No size of the game is typed
here: WITHIN is the lead's 1 px of a sheet, the band's sizes are shares of the sheet's width.
"""
import os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

import differ

WITHIN = 1
BAND, WORDS, TITLE = (14, 14, 14), (236, 236, 236), (255, 222, 150)
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))


def trimmed(ref):
    """The figure cut to its paint: the box of every pixel that is not clear."""
    ref = ref.convert('RGBA')
    ys, xs = np.where(np.asarray(ref)[..., 3] > 0)
    return ref.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))


def seen_box(fig, ground):
    """(width, height) of what a reader sees of `fig` laid on `ground`: the box of the pixels that part from it by more than SEEN."""
    flat = Image.new('RGB', fig.size, ground)
    flat.paste(fig, (0, 0), fig)
    d = np.abs(np.asarray(flat, dtype=np.int16) - np.array(ground, dtype=np.int16)).max(axis=2) > differ.SEEN
    ys, xs = np.where(d)
    return int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)


def at_length(ref, want, upright, ground, what):
    ref = trimmed(ref)
    k = want / (ref.height if upright else ref.width)
    best = None
    for _ in range(6):   # the nearest whole px to the plan's length, not the first that passes
        fig = ref.resize((max(1, round(ref.width * k)), max(1, round(ref.height * k))), Image.LANCZOS)
        w, h = seen_box(fig, ground)
        got = h if upright else w
        if best is None or abs(got - want) < abs(best[1] - want):
            best = (fig, got)
        if abs(got - want) <= 0.5:
            break
        k *= want / got   # the soft rim of a scaled edge fell under SEEN: scale by what is seen
    fig, got = best
    side = 'height' if upright else 'width'
    print(f'MEASURED {what}: the approved figure\'s painted {side} is {got} px, the plan\'s length {want:.1f} px')
    if abs(got - want) > WITHIN:
        sys.exit(f'STOPPED, no sheet written: {what}: the approved figure is {got} px along its {side}, the plan says {want:.1f} px')
    return fig, got


def tree():
    def git(*a):
        return subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    sha = git('rev-parse', 'HEAD')
    # what lies in a proof/ folder is what these scripts write (sheets, stills, the run's facts): it is no edit of the code that draws
    dirty = [l for l in git('status', '--porcelain', '--', 'src', 'assets-src').splitlines() if '/proof/' not in l]
    words = f'TREE: {sha}' + (f', with {len(dirty)} uncommitted file(s) of src/ or assets-src/' if dirty else ', no uncommitted file of src/ or assets-src/')
    note = os.environ.get('DUSK_PROOF_TREE')
    return words + (f' ({note})' if note else '')


def wrap(draw, text, font, width):
    out, line = [], ''
    for word in text.split(' '):
        trial = (line + ' ' + word).strip()
        if line and draw.textlength(trial, font=font) > width:
            out.append(line)
            line = word
        else:
            line = trial
    return out + [line]


def main_of():
    """Which main the tree stands on, for a sheet's name and legend (the lead's rule of Dec 4, 2026, 10:32 PM MT, point 5:
    "A sheet or still that shows a body is made from the 9:28 PM main or later, and its name says which main"):
    the newest commit of origin/main that this tree holds, by its first eight. The script stops where git cannot say."""
    r = subprocess.run(['git', 'merge-base', 'HEAD', 'origin/main'], cwd=ROOT, capture_output=True, text=True)
    sha = r.stdout.strip()
    if r.returncode != 0 or len(sha) != 40:
        raise SystemExit('sheet: which main this tree stands on cannot be said (git merge-base HEAD origin/main)')
    return 'main ' + sha[:8]


def legend(sheet, title, lines):
    """The sheet under a band of words: `title`, then `lines` (a line a thing), then the tree."""
    size = max(15, sheet.width // 110)
    big, small = ImageFont.load_default(size=round(size * 1.3)), ImageFont.load_default(size=size)
    pad = size
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    rows = [(l, big, TITLE) for l in wrap(probe, title, big, sheet.width - 2 * pad)]
    for text in [*lines, tree()]:
        rows += [(l, small, WORDS) for l in wrap(probe, text, small, sheet.width - 2 * pad)]
    height = pad + sum(round(f.size * 1.35) for _, f, _ in rows) + pad
    out = Image.new('RGB', (sheet.width, height + sheet.height), BAND)
    draw, y = ImageDraw.Draw(out), pad
    for text, font, colour in rows:
        draw.text((pad, y), text, font=font, fill=colour)
        y += round(font.size * 1.35)
    out.paste(sheet.convert('RGB'), (0, height))
    return out


LIMIT = 3_000_000   # bytes: no proof over 3 MB (the lead's rule of Dec 3, 8:41 PM MT)


def write(im, path, fine=False):
    """A sheet as JPEG of quality 92 (the lead's rule of Dec 3, 1:03 AM MT); a sheet over the limit is removed and the script stops.
    `fine` keeps the colour at every pixel (no halving of the colour's grid), for a sheet that is about lines of one pixel."""
    im.convert('RGB').save(path, quality=92, **({'subsampling': 0} if fine else {}))
    size = os.path.getsize(path)
    if size > LIMIT:
        os.remove(path)
        sys.exit(f'STOPPED, no sheet kept: {os.path.basename(path)} is {size} bytes, the limit is {LIMIT}')
    return size

KINDS = {'hook': 'the attack', 'walk': 'the walk', 'idle': 'the idle', 'arrival': 'the arrival', 'hit': 'the hit', 'death': 'the death'}


def moments(ms):
    """A strip's moments in words, left to right: each clip and the ticks of it that are shown (FACTS.json's `moments`)."""
    runs = []
    for m in ms:
        kind = next(k for k in KINDS if k in m)
        if not runs or runs[-1][0] != kind:
            runs.append((kind, []))
        runs[-1][1].append(f'{round(m[kind], 2):g}' + (' frozen' if m.get('frozen') else '') + (f" flashing {m['flashing']}" if m.get('flashing') else ''))
    return '; '.join(f"{KINDS[k]} at tick{'s' if len(v) > 1 else ''} {', '.join(v)}" for k, v in runs)


WINDOWS = {'wide': 'wide', 'ipad': 'iPad', 'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone'}


def camera(s):
    """What the dev page read of the rules' camera at a still (dev.ts, zoomOf): the pixels a L drawn, the window's own with no zoom, the rules' zoom."""
    for c in (s.get('handed'), s.get('at'), s):
        if isinstance(c, dict) and 'zoom' in c and 'basePxPerL' in c:
            return c
    sys.exit(f"STOPPED, no sheet written: the still {s.get('file')} names no zoom: ride it again with this tree's still.mjs")


def number(z):
    return f'{z:.2f}' if abs(z - round(z, 2)) < 5e-4 else f'{z:.3f}'


def scale(stills):
    """The scale of one window's stills in words: the pixels a L drawn and the rules' zoom beside the window's own pixels a L
    (the lead's mail of Dec 4, 2026, 1:48 AM MT: in a fight's ring the rules' camera widens the view, and a body is drawn smaller by the zoom)."""
    cams = [camera(s) for s in stills]
    px, zoom, base = [c['pxPerL'] for c in cams], [c['zoom'] for c in cams], cams[0]['basePxPerL']
    for c in cams:   # the claim is held on the still's own numbers: what is drawn is the window's scale over the zoom
        if abs(c['pxPerL'] * c['zoom'] - c['basePxPerL']) > 0.01 * c['basePxPerL']:
            sys.exit(f"STOPPED, no sheet written: {c['pxPerL']:.2f} px a L times the zoom {c['zoom']:.3f} is not the window's {c['basePxPerL']:.2f} px a L")
    if max(zoom) - min(zoom) < 5e-4:
        return f"{px[0]:.2f} px a L, zoom {number(zoom[0])} of the window's {base:.2f} px a L"
    return f"{min(px):.2f} to {max(px):.2f} px a L, zoom {number(max(zoom))} to {number(min(zoom))} of the window's {base:.2f} px a L"


def act_rows(stills, after=''):
    """The rows of a sheet of an attack in the level (ACT.json's stills): a window a row, its pixels a L, its body and its ticks."""
    said = []
    for w, label in WINDOWS.items():
        own = [s for s in stills if s['window'] == w]
        if own:
            said.append(f"{label} ({scale(own)}; body id {own[0]['id']}, attack from tick {own[0]['since']})")
    return f"ROWS, top to bottom: {', '.join(said)}, each at 100 percent of its window{after}."


def act_columns(stills):
    """The columns of such a row, left to right, as ACT.json names its stills (those of the first window that has any)."""
    first = next(w for w in WINDOWS if any(s['window'] == w for s in stills))
    own = [s for s in stills if s['window'] == first]
    return ', '.join((f"cut {s['cut']} " if s.get('cut') else '') + f"{s['state']} {s['at']}" + (f", key {s['handed']['key']}" if s.get('handed', {}).get('key') else '')
                     + f", tick {s['tick'] - s['since']} of the attack" + (" with the painter OFF (the scene's stand-in)" if s['painter'] == 'off' else '') for s in own)


LEVEL = ("BUILT: every figure but the approved one (the first of each row at 100 percent) is a cut of the game's own window in the level, as the rules play the seed (the knight is the scene's stand-in, "
         "the marks, bars and gold numbers are the scene's): painter on unless a column says off.")
