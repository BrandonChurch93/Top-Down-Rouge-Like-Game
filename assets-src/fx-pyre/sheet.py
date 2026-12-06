#!/usr/bin/env python3
"""THE PYRE NOVA'S RING OF FLAME: THE SHEET OF THE PLAN'S WORDS AND THE DRAFT (the lead's order of Dec 6, 2026,
12:30 AM MT: "Each on a sheet first with your faults and pick, then built red first, on the computer and the
upright phone at the closer view").

Reads the stills the dev page made (src/world/effects/dev/still.mjs --keys ... --pyre band, the draft of
src/world/effects/dev/pyre.ts; RECIPE.md says the commands), their twins with nothing laid, the plan's words by
file and line, and the picture the plan names for the weapon. It types no number of the game: the ring's radii
are read from the stills' own json (what the dev page laid, by the rules' bandAt) and from src/data by name.

PROVES before it writes the sheet: every still shown differs from its twin with nothing laid; every two stills
of one row differ pixel for pixel; and it MEASURES on each drawn still where the ring lies (a circle fitted to
the paint's strong pixels: its middle against the knight's ground point, 0 wanted; the radii the paint reaches
against the rule's band).

  DK_LOOK=1 python3 -u assets-src/fx-pyre/sheet.py    the rows alone to /tmp/lvl/pyre_look (to be looked at)
  python3 -u assets-src/fx-pyre/sheet.py              the sheet; dies without faults/sheet.txt
"""
import io
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
WORK = Path(os.environ.get('DK_STILLS', str(ROOT / 'out/work')))
OUT = Path(os.environ.get('DK_OUT', str(HERE / 'proof')))
MAIN = os.environ.get('DK_MAIN', '')
LOOK = os.environ.get('DK_LOOK', '') == '1'
CAP_B = 3_000_000
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
BG, INK, DIM_INK = (24, 24, 28), (236, 232, 222), (170, 166, 158)
GREY = (72, 72, 76)
WINDOWS = {'wide': 'computer', 'phoneUpright': 'upright phone'}
SHORT = {'wide': 'w', 'phoneUpright': 'p'}
# the plan's words, by file and line: the script reads each line and dies if the words it quotes are not on it
WORDS = [
    ('game-plan/GAME-PLAN-catalogue.md', 21, 'An expanding ring of orange fire.'),
    ('game-plan/BALANCE-weapons.md', 426, 'A ring of flame grows from the knight and pushes. Pyre of Kings sends two rings and the second leaves Burn.'),
    ('game-plan/BALANCE-weapons.md', 130, 'The ring grows from 0.5 L to its last radius between 0.25 and 0.85 s; the ring band is 0.5 L thick'),
    ('game-plan/BALANCE-weapons.md', 448, 'two rings 0.5 s apart'),
    ('game-plan/sound/cues.tsv', 40, 'a quick indrawn breath of air, then a widening dry roar of flame that thins and dies as it spreads'),
    ('references/drafts/round-3/prompts/WE3_t1.txt', 0, 'One thin ring of fire rolls out from the saddle to two horse-lengths. Its gold-white inner seam stays close to the ground while short deep-orange tongues lean outward and snap apart behind the moving edge. The middle stays empty; place the ring beneath feet and drops, with only a few scattered embers in its wake rather than a filled disk.'),
]
PARENT = 'references/drafts/round-3/Rouge lite Game - Round 3 WE3 - 1672x941.jpg'


def die(msg):
    sys.exit(f'sheet.py: {msg}')


def git_show(path):
    r = subprocess.run(['git', '-C', str(ROOT), 'show', f'origin/main:{path}'], capture_output=True)
    if r.returncode != 0:
        die(f'origin/main holds no {path}')
    return r.stdout


def plan_words():
    out = []
    for path, line, words in WORDS:
        p = ROOT / path
        text = p.read_text() if p.exists() else git_show(path).decode()
        if line:
            got = text.split('\n')[line - 1]
            if words not in got:
                die(f'{path} l.{line} does not hold the words quoted: {words[:50]}')
            out.append(f'{path} l.{line}: "{words}"')
        else:
            at = [i + 1 for i, l in enumerate(text.split('\n')) if words in l]
            if not at:
                die(f'{path} does not hold the words quoted: {words[:50]}')
            out.append(f'{path} l.{at[0]} (the words the picture WE3-2 was made from): "{words}"')
    return out


def setting(name):
    s = json.loads((ROOT / 'src/data/settings.json').read_text())
    if name not in s:
        die(f'src/data/settings.json holds no {name}')
    v = s[name]
    return v['value'] if isinstance(v, dict) and 'value' in v else v


def label_font(size=15, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


def wrap(draw, text, font, width):
    out = []
    for para in text.split('\n'):
        line = ''
        for word in para.split(' '):
            trial = (line + ' ' + word).strip()
            if draw.textlength(trial, font=font) <= width or not line:
                line = trial
            else:
                out.append(line)
                line = word
        out.append(line)
    return out


class Make:
    """One make of the stills of one window: the dev page's json and the pictures, and the twin with nothing laid."""

    def __init__(self, window, make):
        self.window = window
        self.dir = WORK / f'pyre_{SHORT[window]}{make}'
        self.bare_dir = WORK / f'pyre_{SHORT[window]}1'
        j = json.loads((self.dir / f'keys-{window}.json').read_text())
        self.seed = j['seed']
        self.ride = (j.get('rideAs') or 'the ride not said').split(', cap row')[0]
        self.stills = {s['what']: s for s in j['stills']}
        b = json.loads((self.bare_dir / f'keys-{window}-bare.json').read_text())
        self.bare_still = b['stills'][0]
        if any(s['sha256'] != self.bare_still['sha256'] for s in b['stills']):
            die(f'{window}: the stills with nothing laid are not one picture')
        self._bare = None

    def path(self, s, d):
        return d / Path(s['file']).name

    def bare(self):
        if self._bare is None:
            self._bare = np.array(Image.open(self.path(self.bare_still, self.bare_dir)).convert('RGB'))
        return self._bare

    def still(self, what):
        if what not in self.stills:
            die(f'{self.dir}: no still of {what}')
        s = self.stills[what]
        if s['tick'] != self.bare_still['tick'] or abs(s['rider']['px'] - self.bare_still['rider']['px']) > 1e-9:
            die(f'{what}: not the tick or the place of the still with nothing laid')
        return s, np.array(Image.open(self.path(s, self.dir)).convert('RGB'))


def measure(m, what):
    """On the DRAWN still against its twin with nothing laid: a circle fitted to the paint's strong pixels, and the
    radii the paint reaches round the knight's ground point."""
    s, a = m.still(what)
    b = m.bare()
    moved = int(np.any(a != b, axis=2).sum())
    if moved == 0:
        die(f'{m.window} {what}: the still is equal pixel for pixel to the one with nothing laid')
    d = np.abs(a.astype(np.int32) - b.astype(np.int32)).sum(axis=2).astype(np.float64)
    r = s['rider']
    k = r['pxPerL']
    h, w = d.shape
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.hypot(xx + 0.5 - r['px'], yy + 0.5 - r['py'])
    bins = dist.astype(np.int32).ravel()
    mean = np.bincount(bins, weights=d.ravel()) / np.maximum(np.bincount(bins), 1)
    lit = np.nonzero(mean > 0.25 * mean.max())[0]
    out = {'window': m.window, 'what': what, 'file': Path(s['file']).name, 'sha256': s['sha256'], 'tick': s['tick'], 'pxPerL': k,
           'movedPx': moved, 'rings': []}
    for shape in [l['shape'] for l in s['laid']]:
        inner, outer = shape['rInner'] * k, shape['rOuter'] * k
        # the paint of THIS ring: the strong pixels between the rule's band widened by half its width each side
        half = (outer - inner) / 2
        near = (dist > inner - half) & (dist < outer + half)
        if not near.any() or d[near].max() == 0:
            die(f'{m.window} {what}: no paint on the rule\'s band')
        strong = near & (d > 0.5 * d[near].max())
        ys, xs = np.nonzero(strong)
        A = np.c_[2 * xs, 2 * ys, np.ones(len(xs))]
        sol, *_ = np.linalg.lstsq(A, xs.astype(np.float64) ** 2 + ys.astype(np.float64) ** 2, rcond=None)
        cx, cy = sol[0] + 0.5, sol[1] + 0.5
        rad = float(np.sqrt(sol[2] + sol[0] ** 2 + sol[1] ** 2))
        band = np.nonzero(mean[: int(outer + half) + 1] > 0.25 * mean[int(max(inner - half, 0)): int(outer + half) + 1].max())[0]
        band = band[band >= max(inner - half, 0)]
        out['rings'].append({
            'ruleInnerPx': round(inner, 1), 'ruleOuterPx': round(outer, 1), 'ruleMidPx': round((inner + outer) / 2, 1),
            'fitMiddleOffPx': [round(cx - r['px'], 1), round(cy - r['py'], 1)], 'fitRadiusPx': round(rad, 1),
            'fitRadiusOffPx': round(rad - (inner + outer) / 2, 1),
            'paintFromPx': int(band.min()), 'paintToPx': int(band.max()),
        })
    return out, a


def crop(a, rider, half_w, half_h=None, up=0):
    """A piece of the still at 100 percent, the knight's ground point in its middle (moved up by `up`)."""
    half_h = half_w if half_h is None else half_h
    cx, cy = int(round(rider['px'])), int(round(rider['py'])) - up
    h, w = a.shape[:2]
    x0, x1 = max(cx - half_w, 0), min(cx + half_w, w)
    y0, y1 = max(cy - half_h, 0), min(cy + half_h, h)
    return a[y0:y1, x0:x1]


def differ(pics, where):
    least = None
    for i in range(len(pics)):
        for j in range(i + 1, len(pics)):
            a, b = pics[i][1], pics[j][1]
            if a.shape != b.shape:
                continue
            n = int(np.any(a != b, axis=2).sum())
            if n == 0:
                die(f'{where}: two stills set side by side are equal pixel for pixel ({pics[i][0][:40]} | {pics[j][0][:40]})')
            least = n if least is None else min(least, n)
    return least


def build_sheet(name, head, rows, faults):
    f, fb, ft = label_font(15), label_font(15, True), label_font(21, True)
    pad, gap = 22, 14
    width = max(max(sum(p.shape[1] for _, p in pics) + gap * (len(pics) - 1) for _, pics in rows), 1100) + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    head_lines = [l for h in head for l in wrap(probe, h, f, width - 2 * pad)]
    fault_lines = [l for h in faults for l in wrap(probe, h, f, width - 2 * pad)]
    cap = {}
    height = pad + 30 + 20 * len(head_lines) + 10
    for title, pics in rows:
        height += 26 * len(wrap(probe, title, fb, width - 2 * pad))
        tall = 0
        for c, p in pics:
            cap[id(p)] = wrap(probe, c, f, p.shape[1])
            tall = max(tall, p.shape[0] + 19 * len(cap[id(p)]) + 6)
        height += tall + gap
    height += 26 + 20 * len(fault_lines) + pad
    im = Image.new('RGB', (width, height), BG)
    d = ImageDraw.Draw(im)
    y = pad
    d.text((pad, y), name, font=ft, fill=INK)
    y += 30
    for l in head_lines:
        d.text((pad, y), l, font=f, fill=DIM_INK)
        y += 20
    y += 10
    for title, pics in rows:
        for l in wrap(probe, title, fb, width - 2 * pad):
            d.text((pad, y), l, font=fb, fill=INK)
            y += 26
        x, tall = pad, 0
        for c, p in pics:
            im.paste(Image.fromarray(p), (x, y))
            for k, l in enumerate(cap[id(p)]):
                d.text((x, y + p.shape[0] + 4 + 19 * k), l, font=f, fill=DIM_INK)
            tall = max(tall, p.shape[0] + 19 * len(cap[id(p)]) + 6)
            x += p.shape[1] + gap
        y += tall + gap
    d.text((pad, y), 'MY OWN LIST OF FAULTS (by the kinds of kit/FAULTS.md; no picture gets a number), and my pick', font=fb, fill=INK)
    y += 26
    for l in fault_lines:
        d.text((pad, y), l, font=f, fill=INK)
        y += 20
    return im


def save(im, stem):
    OUT.mkdir(parents=True, exist_ok=True)
    for ext, kw in (('png', {'optimize': True}), ('jpg', {'quality': 92, 'subsampling': 0}), ('jpg', {'quality': 88, 'subsampling': 0}), ('jpg', {'quality': 84})):
        b = io.BytesIO()
        im.save(b, 'PNG' if ext == 'png' else 'JPEG', **kw)
        if len(b.getvalue()) <= CAP_B:
            path = OUT / f'{stem} - {im.width}x{im.height}.{ext}'
            if path.exists():
                die(f'{path.name} stands already: a sheet mailed is never written over; name the new one anew')
            path.write_bytes(b.getvalue())
            print(f'{path.name}: {len(b.getvalue())} B ({ext} {kw})')
            return path.name, len(b.getvalue())
    die(f'{stem}: over the cap of {CAP_B} B in every form tried')


def on_grey(rgba, scale=1.0):
    im = rgba.convert('RGBA')
    if scale != 1.0:
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    bg = Image.new('RGBA', im.size, GREY + (255,))
    bg.alpha_composite(im)
    return np.array(bg.convert('RGB'))


def main():
    if not MAIN:
        die('DK_MAIN names the main the branch that made the stills holds (git merge-base HEAD origin/main, its first eight letters)')
    words = plan_words()
    band_l = setting('w_pyre_ring_band_L')
    radii = setting('w_pyre_radius_L')
    cap_l = setting('w_pyre_radius_cap_L')
    evolved_l = setting('w_pyre_radius_L_evolved')
    hit_s = setting('w_pyre_hit_s')
    hz = setting('sim_step_hz')
    measures = []
    rows = []

    def pic(m, what, half_w, half_h=None, says='', up=0):
        got, a = measure(m, what)
        measures.append(got)
        s = m.stills[what]
        ring = got['rings'][0]
        cap = (f'{says} Paint from {ring["paintFromPx"]} to {ring["paintToPx"]} px of the knight (the rule\'s band {ring["ruleInnerPx"]} to {ring["ruleOuterPx"]}); '
               f'fitted circle {ring["fitRadiusPx"]} px (the band\'s middle {ring["ruleMidPx"]}), its middle {ring["fitMiddleOffPx"][0]:+.1f}, {ring["fitMiddleOffPx"][1]:+.1f} px off the knight\'s ground point (0 wanted).')
        return (cap.strip(), crop(a, s['rider'], half_w, half_h, up))

    # ---- the parents and the pieces -------------------------------------------------------------------------
    parent = Image.open(io.BytesIO(git_show(PARENT))).convert('RGB')
    quarter = np.array(parent.crop((parent.width // 2, 0, parent.width, parent.height // 2)))
    trail = Image.open(ROOT / 'assets-src/fx-trail/pieces/trail.png').convert('RGBA')
    two = Image.new('RGBA', (trail.width * 2, trail.height), (0, 0, 0, 0))
    two.paste(trail, (0, 0))
    two.paste(trail.transpose(Image.FLIP_LEFT_RIGHT), (trail.width, 0))
    embers = Image.open(ROOT / 'assets-src/fx-fireball/pieces/embers.png').convert('RGBA')
    w3 = Make('wide', '')
    rows.append(('THE PLAN\'S PICTURE, THE PIECES THE DRAFT IS LAID FROM (no new picture, no take), AND THE RING AS THE GAME SHOWS IT TODAY', [
        (f'The plan\'s picture for the weapon, WE3-2 (catalogue l.21): the upper right quarter of {PARENT} of origin/main, at 100 percent. It lies under references/drafts, not under references/approved.', quarter),
        ('THE DRAFT\'S PIECE: the fire trail\'s band (assets-src/fx-trail/pieces/trail.png, kept), twice, the second end for end as the draft lays every second chord; 100 percent, on grey.', on_grey(two)),
        ('TRIED: the Fireball\'s ring of embers (assets-src/fx-fireball/pieces/embers.png, kept), at 40 percent, on grey.', on_grey(embers, 0.4)),
        pic(w3, 'pyre1g19r', 240, says='TODAY, computer, 100 percent: no painter is named for the look, so the scene shows the rule\'s band as two white circles, over the bodies.'),
    ]))
    # ---- the two windows ------------------------------------------------------------------------------------
    for window, grow, last in (('wide', [('pyre1g5', 150), ('pyre1g11', 200), ('pyre1g19', 250), ('pyre1g27', 320)], 370), ('phoneUpright', [('pyre1g5', 180), ('pyre1g19', 300), ('pyre1g27', 400)], 450)):
        m = Make(window, '')
        s0 = next(iter(m.stills.values()))
        k = s0['rider']['pxPerL']
        pics = []
        for what, half in grow:
            n = int(what.split('g')[1])
            pics.append(pic(m, what, half, says=f'Step {n + 1} of the ring\'s {round(hit_s * hz)}.'))
        pics.append(pic(m, 'pyre1g31', last, last // 2 + 40, says='Step 32, thinning: the upper half.', up=last // 2 - 40))
        pics.append(pic(m, 'pyre1g35', last, last // 2 + 40, says='Step 36, the last: the upper half.', up=last // 2 - 40))
        differ(pics, window)
        rows.append((f'THE DRAFT, {WINDOWS[window].upper()} {s0["width"]}x{s0["height"]}, the closer view (the start value 0.75 of field_zoom_start_choices), {k:.1f} px a L STATED by the page and held on the drawn stills (the paint lies on the rule\'s band: the numbers under each crop); every crop at 100 percent, '
                     f'the knight\'s ground point in its middle; rank 1 (last radius {radii[0]} L by w_pyre_radius_L, band {band_l} L by w_pyre_ring_band_L); {m.ride}, tick {s0["tick"]}', pics))
    # ---- tried and set aside, and the evolved pair ----------------------------------------------------------
    w1, w2 = Make('wide', '1'), Make('wide', '2')
    tried = [
        pic(w1, 'pyre1g5', 150, says='FIRST MAKE, step 6: the Fireball\'s blast at the birth. SET ASIDE: it hides the knight.'),
        pic(w1, 'pyre1g35', 370, 225, says='FIRST MAKE, step 36: 24 chords, the light laid over at every joint. SET ASIDE: a bead on every joint.', up=145),
        pic(w2, 'pyre1g31', 370, 225, says='SECOND MAKE, step 32: each chord pales at its own time. SET ASIDE: a chord that pales alone shows its two straight ends.', up=145),
        pic(w3, 'pyre1g19e', 300, says='TRIED, step 20: the Fireball\'s ring of embers scaled to the band\'s middle. SET ASIDE: its paint is one width for its radius, wider than the band that hits, and magnified.'),
    ]
    differ(tried, 'tried')
    rows.append(('TRIED AND SET ASIDE (computer, 100 percent)', tried))
    ev = [pic(w3, 'pyreEg33', 400, 300, says=f'PYRE OF KINGS (evolved, last radius {evolved_l} L by w_pyre_radius_L_evolved), step 34 of the first ring, the second behind it (BALANCE-weapons.md l.448, "two rings 0.5 s apart"): the SAME paint on both, the item says not which ring it is.')]
    rows.append(('THE EVOLVED PAIR (computer, 100 percent)', ev))

    if LOOK:
        out = Path('/tmp/lvl/pyre_look')
        out.mkdir(parents=True, exist_ok=True)
        for i, (title, pics) in enumerate(rows):
            for j, (c, p) in enumerate(pics):
                Image.fromarray(p).save(out / f'row{i}-{j}.png')
                print(f'row{i}-{j} {p.shape[1]}x{p.shape[0]}: {c}')
        return
    faults_file = HERE / 'faults' / 'sheet.txt'
    if not faults_file.exists():
        die('faults/sheet.txt is not written: look at the rows first (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
    least = min(g['movedPx'] for g in measures)
    worst = max(max(abs(r['fitMiddleOffPx'][0]), abs(r['fitMiddleOffPx'][1])) for g in measures for r in g['rings'] if 'r' != g['what'][-1] and 'e' != g['what'][-1])
    head = [LINE,
            f'Made by assets-src/fx-pyre/sheet.py from stills of the dev page of agent/world-effects (the main it holds: {MAIN}); the draft is src/world/effects/dev/pyre.ts, on the dev page alone: NOTHING OF IT IS IN THE GAME. '
            f'The ring is laid by the page into a copy of the list of shapes, with the radii of the rules\' own bandAt (src/sim/weapons/pyre_nova.ts); the state of the rules is not written.',
            'THE PLAN\'S WORDS:'] + ['  ' + w for w in words] + [
            f'  The cap: the last radius never passes {cap_l} L (w_pyre_radius_cap_L), whatever Area gives.',
            f'MEASURED by this script before the sheet was written: every still shown differs from its twin with nothing laid (the least by {least} px); every two stills of a row differ pixel for pixel; '
            f'the middle of the circle fitted to the draft\'s paint lies at most {worst} px off the knight\'s ground point (0 wanted). All numbers: proof/pyre-sheet-measures.json.']
    im = build_sheet('DUSK KNIGHT. PYRE NOVA, THE RING OF FLAME: THE PLAN\'S WORDS AND THE DRAFT', head, rows, faults)
    name, size = save(im, f'Dusk Knight - Pyre Nova the plan\'s words and the draft of the ring, computer and upright phone at the closer view - main {MAIN}')
    (OUT / 'pyre-sheet-measures.json').write_text(json.dumps({'sheet': name, 'bytes': size, 'main': MAIN, 'measures': measures}, indent=1) + '\n')
    print(f'least moved {least} px; worst middle off {worst} px')


if __name__ == '__main__':
    main()
