#!/usr/bin/env python3
"""board.py: one screen in its four shapes, side by side at one scale, beside a named reference picture.

  python3 board.py proof/hand_layouts/pause --ref references/round6/UI26-1.png   -> out/pause_board.webp
  python3 board.py layouts/_example_pause/build --ref /path/ref.webp  -> out/build_board.webp

The screen is the start of the layout file names: <screen>_upright_phone.json, <screen>_sideways_phone.json,
<screen>_ipad.json, <screen>_computer.json, looked for in --layouts (default layouts/, and the folders under it),
or a path to them without the shape. A shape's picture in --out is used if it is newer than its layout; if not,
compose.py draws it (one run for all that are missing). The four are set at ONE scale: --scale px for each point
of the layout (default 1), so a 56 pt button is as large on the upright phone as on the iPad, and the computer
(1 px a point, sizes x 1.40 by ruling 2) is shown at the same px for each of its px. The reference has no points:
it is fitted to the height of the tallest shape and the board says so. The full path of the reference is printed.
The reference is --ref, else the "ref" key of the layouts. Path rules as SCHEMA.md section 4.
Exit: 0 board written, four shapes and a reference; 1 board written but a shape or the reference is missing;
2 nothing written."""
import argparse, glob, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.abspath(__file__))
SHAPES = ('upright_phone', 'sideways_phone', 'ipad', 'computer')
WORDS = dict(upright_phone='Upright phone', sideways_phone='Sideways phone', ipad='iPad', computer='Computer')
BG, INK, DIM, RED, GREEN, LINE = (24, 22, 20), (236, 230, 216), (160, 152, 138), (232, 96, 72), (130, 190, 120), (70, 64, 56)


def parts_line(parts):
    """KP42, one line: how many kit parts are used, how many are not passed, and their names by status (the same words as compose.py writes)."""
    notp = [q for q in parts if q['status'] != 'passed']; said = []
    for st in ('fault', 'not judged', 'placeholder'):
        ids = [q['id'] + (f' ({q["fault"]})' if q.get('fault') else '') for q in notp if q['status'] == st]
        if ids: said.append(f'{st}: ' + ', '.join(ids))
    return f'{len(parts)} kit parts used, {len(notp)} not passed' + (': ' + '; '.join(said) if said else '')


def find(rel, bases):
    if os.path.isabs(rel): return rel if os.path.exists(rel) else None
    for b in bases:
        if b and os.path.exists(os.path.join(b, rel)): return os.path.abspath(os.path.join(b, rel))
    return None


def main(argv=None):
    ap = argparse.ArgumentParser(description='One screen in its four shapes at one scale, beside a named reference picture.')
    ap.add_argument('screen', help='the start of the layout names (pause), or a path to them without the shape (layouts/_example_pause/build)')
    ap.add_argument('--ref', default=None, help='the reference picture. Default: the "ref" key of the layouts')
    ap.add_argument('--no-ref', action='store_true', help='write the board with no reference (exit 1)')
    ap.add_argument('--layouts', default=os.path.join(ROOT, 'layouts')); ap.add_argument('--out', default=os.path.join(ROOT, 'out'))
    ap.add_argument('--scale', type=float, default=1.0, help='px on the board for each point of the layout (default 1)')
    ap.add_argument('--text-scale', type=float, default=None, help='1.25 or 1.5: the board of the screen at that text size')
    ap.add_argument('--repo', default=None); ap.add_argument('--format', default='webp', choices=('webp', 'jpg', 'png'))
    ap.add_argument('--parts', default=None, help='the folder of parts, handed to compose.py')
    ap.add_argument('--fresh', action='store_true', help='draw the four again even if their pictures are there')
    a = ap.parse_args(argv)
    repo = a.repo or os.environ.get('DK_REPO') or ('/home/user/workspace/tdr_r6' if os.path.isdir('/home/user/workspace/tdr_r6') else None)
    # 1. the four layouts
    lay = {}
    for s in SHAPES:
        c = [f'{a.screen}_{s}.json', os.path.join(a.layouts, f'{a.screen}_{s}.json')] + sorted(glob.glob(os.path.join(a.layouts, '**', f'{os.path.basename(a.screen)}_{s}.json'), recursive=True))
        hit = [p for p in c if os.path.isfile(p)]
        if hit: lay[s] = os.path.abspath(hit[0])
    if not lay:
        print(f'ERROR no layout found for "{a.screen}": looked for {a.screen}_<shape>.json here and under {a.layouts}', file=sys.stderr); return 2
    base = os.path.basename(a.screen); L = {}
    for s, p in lay.items():
        try: L[s] = json.load(open(p))
        except ValueError as e: print(f'ERROR {p}: not readable: {e}', file=sys.stderr); return 2
    # 2. their pictures: used if newer than the layout and the tool, else drawn now, in one run
    os.makedirs(a.out, exist_ok=True); name = {}; todo = []
    for s, p in lay.items():
        ts = float(a.text_scale if a.text_scale else L[s].get('text_scale', 1)); name[s] = f'{base}_{s}' + (f'_t{round(ts * 100)}' if ts != 1 else '')
        pic = os.path.join(a.out, f'{name[s]}.{a.format}'); mj = os.path.join(a.out, f'{name[s]}_measures.json')
        newest = max(os.path.getmtime(x) for x in (p, f'{ROOT}/compose.py', f'{ROOT}/rules.json', f'{ROOT}/styles.json', os.path.join(a.parts or os.environ.get('DK_PARTS') or f'{ROOT}/parts', 'parts.json')) if os.path.exists(x))
        if a.fresh or not (os.path.exists(pic) and os.path.exists(mj) and min(os.path.getmtime(pic), os.path.getmtime(mj)) >= newest): todo.append(p)
    if todo:
        cmd = [sys.executable, f'{ROOT}/compose.py'] + todo + ['--out', a.out, '--format', a.format, '--quiet'] + (['--text-scale', str(a.text_scale)] if a.text_scale else []) + (['--repo', repo] if repo else []) + (['--parts', a.parts] if a.parts else [])
        r = subprocess.run(cmd, capture_output=True, text=True); print(r.stdout.strip())
        if r.returncode == 2: print(r.stderr.strip(), file=sys.stderr)
    # 3. the reference
    refrel = a.ref or next((L[s]['ref'] for s in SHAPES if s in L and L[s].get('ref')), None); ref = None; missing = []
    if refrel:
        ref = find(refrel, [os.path.dirname(p) for p in lay.values()] + [ROOT, os.getcwd(), repo])
        if not ref:
            print(f'ERROR reference picture not found: {refrel} (looked in the layouts\' folders, the tool\'s folder, here, and the repo {repo})', file=sys.stderr)
            if not a.no_ref: return 2
            missing.append('reference')
    elif not a.no_ref:
        print('ERROR no reference named: give --ref PICTURE, or a "ref" key in a layout, or --no-ref', file=sys.stderr); return 2
    else: missing.append('reference')
    # 4. the board
    rules = json.load(open(f'{ROOT}/rules.json'))['shapes']; k = a.scale; pad = 28; cap_h = 66; head = 74
    f1 = ImageFont.truetype(f'{ROOT}/fonts/NotoSans-var.ttf', 26); f2 = ImageFont.truetype(f'{ROOT}/fonts/NotoSans-var.ttf', 17); f3 = ImageFont.truetype(f'{ROOT}/fonts/NotoSans-var.ttf', 15)
    for f, wt in ((f1, 700), (f2, 600), (f3, 400)):
        try: f.set_variation_by_axes([wt, 100])
        except Exception:
            try: f.set_variation_by_axes([wt])
            except Exception: pass
    cells = []; row_h = round(max(rules[s]['pt'][1] for s in SHAPES) * k); kit = {}; old = []
    for s in SHAPES:
        w, h = (round(v * k) for v in rules[s]['pt']); im = None; l1 = f'{WORDS[s]}, {rules[s]["pt"][0]} by {rules[s]["pt"][1]} ' + ('px' if not rules[s]['touch'] else 'pt'); l2 = ''; col = DIM
        if s in lay:
            pic = os.path.join(a.out, f'{name[s]}.{a.format}'); mj = os.path.join(a.out, f'{name[s]}_measures.json')
            if os.path.exists(pic) and os.path.exists(mj):
                m = json.load(open(mj)); im = Image.open(pic).convert('RGB').resize((w, h), Image.LANCZOS)
                if 'parts' in m: kit.update({q['id']: q for q in m['parts']})        # KIT-RULINGS-2 KP42: the foot line
                else: old.append(s)
                l2 = f'{m["result"]}' + (f', {m["misses"]} misses' if m['misses'] else '') + f', {len(m["notes"])} notes  ·  {os.path.relpath(lay[s], ROOT)}'; col = RED if m['misses'] else GREEN
            else: l2 = f'not drawn: compose.py could not read {os.path.relpath(lay[s], ROOT)}'; col = RED; missing.append(s)
        else: l2 = f'no layout: {base}_{s}.json'; col = RED; missing.append(s)
        cells.append((w, h, im, l1, l2, col))
    if ref:
        im = Image.open(ref).convert('RGB'); h = row_h; w = round(im.width * h / im.height); wmax = round(1920 * k)
        if w > wmax: w = wmax; h = round(im.height * w / im.width)
        cells.append((w, h, im.resize((w, h), Image.LANCZOS), 'Reference, fitted to the height', f'{os.path.basename(refrel)}  ·  {im.width} by {im.height} px', DIM))
    W = pad + sum(c[0] + pad for c in cells)
    # the foot (KIT-RULINGS-2 KP42): one line, how many kit parts the screen uses, how many are not passed, and their names. It is broken only if it is wider than the board.
    foot = parts_line([kit[i] for i in sorted(kit)]) if kit else 'kit parts: no measures file to read them from'
    if old: foot += f'  ·  {", ".join(old)}: measures written before the tool listed part status; draw again with --fresh'
    flines = ['']
    for wd in foot.split(' '):
        t = (flines[-1] + ' ' + wd).strip()
        if f3.getlength(t) > W - 2 * pad and flines[-1]: flines.append(wd)
        else: flines[-1] = t
    foot_h = 22 * len(flines) + 10; H = head + row_h + cap_h + foot_h + pad
    B = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(B); scr = next((L[s].get('screen') for s in SHAPES if s in L and L[s].get('screen')), base)
    ts_all = sorted({float(a.text_scale if a.text_scale else L[s].get('text_scale', 1)) for s in L})
    now = subprocess.run(['date', '+%b %-d, %Y, %-I:%M %p'], env=dict(os.environ, TZ='America/Boise'), capture_output=True, text=True).stdout.strip()
    d.text((pad, 14), f'{scr}', font=f1, fill=INK)
    sub = f'four shapes at one scale: {k:g} px for each point  ·  text scale {", ".join(f"{t:g}" for t in ts_all)}  ·  kit parts are placeholders where the measures file says so  ·  {now} MT'
    d.text((pad, 48), sub, font=f3, fill=DIM); x = pad
    for w, h, im, l1, l2, col in cells:
        if im is not None: B.paste(im, (x, head))
        else: d.rectangle([x, head, x + w - 1, head + h - 1], outline=RED, width=2); d.text((x + 16, head + 16), 'missing', font=f2, fill=RED)
        d.rectangle([x - 1, head - 1, x + w, head + h], outline=LINE, width=1)
        def cut(t, f):                     # a caption never runs past its own picture
            while d.textlength(t, font=f) > w and len(t) > 8: t = t.rstrip('…')[:-1].rstrip() + '…'
            return t
        d.text((x, head + h + 10), cut(l1, f2), font=f2, fill=INK); d.text((x, head + h + 36), cut(l2, f3), font=f3, fill=col); x += w + pad
    notp = any(q['status'] != 'passed' for q in kit.values()) or not kit or old
    for i, t in enumerate(flines): d.text((pad, head + row_h + cap_h + 6 + 22 * i), t, font=f3, fill=RED if notp else GREEN)
    suffix = f'_t{round(a.text_scale * 100)}' if a.text_scale and a.text_scale != 1 else ''
    outp = os.path.join(a.out, f'{base}{suffix}_board.{a.format}')
    if a.format == 'webp': B.save(outp, quality=88, method=4)
    elif a.format == 'jpg': B.save(outp, quality=90)
    else: B.save(outp)
    if ref: print(f'reference: {ref}')
    print(foot)
    print(f'{outp}  {W}x{H} px, {os.path.getsize(outp) // 1024} KB' + (f'  MISSING: {", ".join(missing)}' if missing else ''))
    return 1 if missing else 0


if __name__ == '__main__':
    sys.exit(main())
