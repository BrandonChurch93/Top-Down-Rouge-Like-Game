#!/usr/bin/env python3
"""Dusk Knight: the six-place ruler check for a ridden mount picture (LR112; GAME-PLAN-systems.md section 7).

WHAT IT MEASURES
  The clean ridden cut-out is reduced to 91 px full rider-and-mount height (the same resize as mount_proof.py).
  B is the mount's rump-to-muzzle span in that picture, in pixels, from the windows file.
  For each place it finds the LARGEST box of the asked shape that fits, turned to any angle in 5 degree steps,
  inside a hand-set window, in one of three kinds of space:
    coat  bare coat: opaque, not red or gold kit, (on white or grey animals) not brown strap, not the rider's leg box
    body  any opaque part that is not red or gold kit (limb ends, tail)
    air   clear pixels, on a canvas padded by 36 px so lanes may run past the cut-out
  It prints the size asked, the space found, and PASS (more than one pixel over), TIE (within one pixel either
  side, to be judged by eye) or FAIL (more than one pixel under), and writes a gridded picture per mount with
  every window drawn (green PASS, amber TIE, red FAIL) and bare coat tinted cyan.

SIZES (shares of B, rounded to the nearest pixel)
  Fire    each near limb end 0.12 B long; rear ground lane 0.35 B long
  Storm   ridge 0.16 B x 0.05 B (nape or croup, the better one); free tail 0.06 B long
  Steel   breast and high rump, each 0.14 B x 0.09 B of bare coat
  Blight  bare coat in the flank window at least 0.06 B squared in all, with one piece at least 0.12 B x 0.08 B
  Frost   muzzle 0.12 B long; brow air 0.14 B x 0.10 B (under or above the lance, the better one); breath lane 0.25 B
  Holy    shoulder root 0.12 B x 0.10 B of bare coat; halo place 0.15 B x 0.09 B in front of the rider, above or
          below the lance, of which up to one third may lie over the mount's own bare coat, mane, crest or antler;
          none of it on the rider (rider_upper box), cape, or lance
  --as-written uses section 7 as first written instead (Steel 0.15 x 0.09, Blight one 0.20 x 0.12 patch,
  Holy 0.18 x 0.10 of clear air only, sizes rounded up, PASS or FAIL only).

WHAT IT DOES NOT DO
  It does not prove the six places fit at once: windows may overlap and the same coat can be counted twice.
  It does not check that the halo place is apart from Frost's brow place, nor the antler forks, nor contrast.
  The coat test is by colour, so silver armour inside a window counts as coat: keep windows off the rider.
  Windows are set by hand; expect about one pixel of difference between two people. Lengths are fitted as a
  box 2 px thick. The search steps the box in 5% sizes.

RUN, from the repo root
  python3 research/round6/tools/six_place.py --repo . --windows research/round6/tools/six_windows.json --out /tmp/six_place
  python3 research/round6/tools/six_place.py --repo . --windows <file> --out <folder> --mount MO16-1 --mount MO4-1
  python3 research/round6/tools/six_place.py --repo . --windows <file> --out <folder> --as-written
  A mount block may carry "file": the path of a clean transparent cut-out, absolute or from the repo root (read
  from Git HEAD if it is not in the working tree); without it the code is loaded as mount_proof.py loads the
  picked mounts. Needs numpy, OpenCV and Pillow. The clone is read only.
  Written by a helper of Project Planner on Nov 30, 2026 (LR225). Sizes and windows are PROPOSALS, not a standard.
"""
import sys
sys.dont_write_bytecode = True
import json, math
from argparse import ArgumentParser, RawDescriptionHelpFormatter
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw

PAD = 36
NEW = {'fire_hind': (.12, None), 'fire_fore': (.12, None), 'fire_ground': (.35, None), 'storm_ridge': (.16, .05),
       'storm_tail': (.06, None), 'steel_breast': (.14, .09), 'steel_rump': (.14, .09), 'blight_flank': (.12, .08),
       'frost_muzzle': (.12, None), 'frost_brow_air': (.14, .10), 'frost_breath': (.25, None), 'holy_root': (.12, .10),
       'holy_air': (.15, .09)}
OLD = dict(NEW, steel_breast=(.15, .09), steel_rump=(.15, .09), blight_flank=(.20, .12), holy_air=(.18, .10))
GROUPS = [('Fire, near hind limb end', ['fire_hind']), ('Fire, near fore limb end', ['fire_fore']), ('Fire, rear ground lane', ['fire_ground']),
          ('Storm, ridge', ['storm_ridge', 'storm_ridge_croup']), ('Storm, free tail', ['storm_tail']),
          ('Steel, breast', ['steel_breast']), ('Steel, high rump', ['steel_rump']),
          ('Blight, one piece of bare coat', ['blight_flank']), ('Blight, bare coat in all', ['blight_area']),
          ('Frost, muzzle', ['frost_muzzle']), ('Frost, brow air', ['frost_brow_air', 'frost_brow_air_above_lance']), ('Frost, breath lane', ['frost_breath']),
          ('Holy, shoulder root', ['holy_root']), ('Holy, halo place', ['holy_air', 'holy_air_above_lance'])]
RANK = {'PASS': 2, 'TIE': 1, 'FAIL': 0}
COLOUR = {'PASS': (90, 255, 120), 'TIE': (255, 200, 60), 'FAIL': (255, 80, 80)}


def lab(rgb):
    return cv.cvtColor(rgb.reshape(-1, 1, 3), cv.COLOR_RGB2LAB).reshape(rgb.shape).astype(np.float32) - np.array([0, 128, 128], np.float32)


def kernel(a, b, th):
    c, s = math.cos(math.radians(th)), math.sin(math.radians(th)); n = int(math.hypot(a, b)) + 4
    corners = ((-(a - 1) / 2, -(b - 1) / 2), ((a - 1) / 2, -(b - 1) / 2), ((a - 1) / 2, (b - 1) / 2), (-(a - 1) / 2, (b - 1) / 2))
    pts = np.array([[c * x - s * y, s * x + c * y] for x, y in corners]) + n
    k = np.zeros((2 * n + 1, 2 * n + 1), np.uint8); cv.fillConvexPoly(k, np.round(pts).astype(np.int32), 1)
    return k


def fits(M, a, b, own=None, share=1 / 3):
    """True if an a x b box fits inside M at some angle; with own, at most share of the box may lie on own."""
    if a < 1 or b < 1:
        return True
    for th in range(0, 180, 5):
        k = kernel(a, b, th)
        er = cv.erode(M.astype(np.uint8), k, borderType=cv.BORDER_CONSTANT, borderValue=0)
        if not er.any():
            continue
        if own is None:
            return True
        frac = cv.filter2D(own.astype(np.float32), -1, k.astype(np.float32) / k.sum(), borderType=cv.BORDER_CONSTANT)
        if ((er > 0) & (frac <= share + 1e-6)).any():
            return True
    return False


def best(M, a, b, own=None):
    s = 0.0
    for t in np.arange(0.2, 6.01, 0.05):
        if fits(M, a * t, b * t, own):
            s = t
        elif t > s + 0.3:
            break
    return float(s)


def grid_picture(rgb, a, boxes, z=8, pad=20):
    h, w = a.shape; H, W = h + 2 * pad, w + 2 * pad
    bg = np.full((H, W, 3), (40, 46, 56), np.float32)
    bg[pad:pad + h, pad:pad + w] = bg[pad:pad + h, pad:pad + w] * (1 - a[..., None]) + rgb * a[..., None]
    im = Image.fromarray(bg.astype(np.uint8)).resize((W * z, H * z), Image.NEAREST); d = ImageDraw.Draw(im)
    for x in range(0, w + 1, 10):
        d.line([((x + pad) * z, 0), ((x + pad) * z, H * z)], fill=(255, 255, 255) if x % 50 == 0 else (120, 120, 120)); d.text(((x + pad) * z + 2, 2), str(x), fill=(255, 255, 0))
    for y in range(0, h + 1, 10):
        d.line([(0, (y + pad) * z), (W * z, (y + pad) * z)], fill=(255, 255, 255) if y % 50 == 0 else (120, 120, 120)); d.text((2, (y + pad) * z + 2), str(y), fill=(255, 255, 0))
    for x0, y0, x1, y1, col, name in boxes:
        d.rectangle([(x0 + pad) * z, (y0 + pad) * z, (x1 + pad) * z - 1, (y1 + pad) * z - 1], outline=col, width=2)
        d.text(((x0 + pad) * z + 3, (y0 + pad) * z + 3), name, fill=col)
    return im


def open_cut_out(repo, path):
    """A "file" path may be absolute, or relative to the repo root. If it is not in the working tree
    (the drafts folders are often left out of a checkout), it is read from Git HEAD."""
    p = Path(path)
    if not p.is_absolute():
        p = Path(repo) / p
    if p.exists():
        return Image.open(p)
    import subprocess
    from io import BytesIO
    return Image.open(BytesIO(subprocess.check_output(["git", "-C", str(repo), "show", "HEAD:" + str(path)])))


def measure(code, block, repo, mp, as_written, out):
    rig = mp.transparent_rig(open_cut_out(repo, block['file']).convert('RGBA')) if block.get('file') else mp.load_rig(repo, code)
    rgb, a = mp.resize_rig(rig, 91); op = a >= .5
    L = lab(rgb); C = np.hypot(L[..., 1], L[..., 2])
    red = (L[..., 1] > 28) & (C > 36); gold = (L[..., 2] > 34) & (L[..., 1] < 26) & (L[..., 0] > 45)
    box = lambda r: (lambda m: (m.__setitem__((slice(max(r[1], 0), r[3]), slice(max(r[0], 0), r[2])), True), m)[1])(np.zeros_like(op))
    if block.get('kit_boxes'):  # PROPOSAL: kit marked by hand, for animals whose own body is red or gold
        red = np.zeros_like(op); gold = np.zeros_like(op)
        for r in block['kit_boxes']:
            red |= box(r)
    kit = red | gold | ((C > 17) if block['neutral'] else np.zeros_like(red))
    coat = op & ~kit & ~box(block['rider'])
    P = lambda m, fill=False: np.pad(m, PAD, constant_values=fill)
    region = {'coat': P(coat), 'body': P(op & ~red & ~gold), 'air': P(~op, True)}
    upper = P(box(block.get('rider_upper', [0, 0, 0, 0])))
    B = block['span'][1] - block['span'][0]; sizes = OLD if as_written else NEW
    rnd = (lambda v: math.ceil(v - 1e-9)) if as_written else (lambda v: max(1, int(math.floor(v + .5))))
    sites, boxes = {}, []
    for site, (kind, (x0, y0, x1, y1)) in block['windows'].items():
        key = site.replace('_croup', '').replace('_above_lance', '')
        fa, fb = sizes[key]; A = rnd(fa * B); Bb = 2 if fb is None else rnd(fb * B)
        win = np.zeros_like(upper); win[y0 + PAD:y1 + PAD, x0 + PAD:x1 + PAD] = True
        own = None
        if key == 'holy_air' and not as_written:
            M = win & (region['air'] | region['coat']) & ~upper; own = region['coat']
        else:
            M = win & region[kind]
        s = best(M, A, Bb, own); d = A * s - A
        verdict = ('PASS' if s >= .999 else 'FAIL') if as_written else ('PASS' if d > 1 else 'TIE' if d >= -1 else 'FAIL')
        sites[site] = dict(kind=kind, ask=f'{A}' if fb is None else f'{A}x{Bb}', found=f'{A * s:.0f}' if fb is None else f'{A * s:.0f}x{Bb * s:.0f}', scale=round(s, 2), verdict=verdict, px=int(M.sum()))
        boxes.append((x0, y0, x1, y1, COLOUR[verdict], site.replace('_above_lance', '^').replace('_croup', '2')))
        if site == 'blight_flank' and not as_written:
            need = int(math.floor(.06 * B * B + .5)); got = int((win & region['coat']).sum())
            sites['blight_area'] = dict(kind='coat', ask=f'{need} px', found=f'{got} px', scale=round(got / need, 2), verdict='PASS' if got >= need else 'FAIL', px=got)
    print(f'\n{code}  {block.get("name", "")}  B = {B} px  picture {a.shape[1]}x{a.shape[0]}  ({"section 7 as first written" if as_written else "sizes of the replacement words"})')
    summary = {'PASS': 0, 'TIE': 0, 'FAIL': 0}; places = {}
    for name, members in GROUPS:
        got = [(m, sites[m]) for m in members if m in sites]
        if not got:
            continue
        m, e = max(got, key=lambda t: (RANK[t[1]['verdict']], t[1]['scale']))
        summary[e['verdict']] += 1; places[name] = dict(site=m, **e)
        other = '; '.join(f'{k}: {v["found"]} {v["verdict"]}' for k, v in got if k != m)
        print(f'  {name:32} asked {e["ask"]:>7}   found {e["found"]:>7}   {e["verdict"]:4}  [{m}]' + (f'   other site {other}' if other else ''))
    print(f'  {summary["PASS"]} PASS, {summary["TIE"]} TIE, {summary["FAIL"]} FAIL of {sum(summary.values())}')
    tint = rgb.astype(np.float32).copy(); tint[coat] = tint[coat] * .45 + np.array([0, 200, 255]) * .55
    path = out / f'six_place_{code}{"_as_written" if as_written else ""}.png'
    grid_picture(tint.astype(np.uint8), a, boxes).save(path)
    return dict(B=B, sites=sites, places=places, summary=summary, picture=str(path))


if __name__ == '__main__':
    cv.setNumThreads(1)
    cli = ArgumentParser(description=__doc__, formatter_class=RawDescriptionHelpFormatter)
    cli.add_argument('--repo', required=True, type=Path, help='Read-only clone of the plan repo.')
    cli.add_argument('--windows', required=True, type=Path, help='JSON file, one block per mount.')
    cli.add_argument('--out', required=True, type=Path, help='Folder for the pictures and six_place.json.')
    cli.add_argument('--mount', action='append', help='Only these codes (repeatable). Default: every block.')
    cli.add_argument('--as-written', action='store_true', help='Sizes and rounding of section 7 as first written.')
    args = cli.parse_args()
    sys.path.insert(0, str(args.repo / 'research/round6/tools'))
    import mount_proof as mp
    blocks = {k: v for k, v in json.loads(args.windows.read_text()).items() if not k.startswith('_')}
    args.out.mkdir(parents=True, exist_ok=True)
    results = {c: measure(c, blocks[c], args.repo, mp, args.as_written, args.out) for c in (args.mount or blocks)}
    name = args.out / ('six_place_as_written.json' if args.as_written else 'six_place.json')
    name.write_text(json.dumps(results, indent=1)); print('\nwrote', name)
