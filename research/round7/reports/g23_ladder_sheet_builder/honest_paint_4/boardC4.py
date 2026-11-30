#!/usr/bin/env python3
"""Fifth order, part 2: Board C4. The Bolt track's faint stretch by rule BD1 on all eight lands.

  python3 honest_paint_4/boardC4.py [land=strength ...] > honest_paint_4/boardC4_run.log   (from the builder folder; writes only honest_paint_4/)
  A `land=strength` argument (e.g. 8=0.60) adds a marked cell pair "raised by eye" for that land on a third board.

Rule: on each land the strength, to 0.01, at which the faint stretch measures 8.0 L* above the wash beside it at the
first frame, never above 0.50. The measure is Board C3's (honest_paint_3/boards3.py: bolt_cell, track_measure), imported.
Read as: of the whole hundredths 0.01 .. 0.50, the one whose measured dL* lies nearest to 8.0 (dL* rises with strength;
the search prints every strength it tries and the two neighbours of the one it keeps).
Cells as on C3: 660 x 300, the floor at Board C2's place on each land, KN1-1 and the grey cross.
"""
import sys, json, csv
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'honest_paint_3'))
import hp3, boards3
from boards3 import bolt_cell, CW, CH
from hp3 import hp2, mp, font, INK, BG
TARGET, CAP = 8.0, .50


def search(crop, rig, n):
    seen = {}

    def dl(s):
        s = round(s, 2)
        if s not in seen:
            seen[s] = bolt_cell(crop, rig, s, 0)[1]['dL']; print(f'  LA{n} search: strength {s:.2f} -> dL* {seen[s]:+.2f}')
        return seen[s]
    lo, hi = 1, 50                                  # hundredths
    if dl(CAP) < TARGET:
        print(f'  LA{n}: at the cap {CAP:.2f} the track reads {dl(CAP):+.2f}, short of {TARGET}; the cap holds'); dl(CAP - .01)
        return CAP, True, seen
    while hi - lo > 1:                              # dL*(lo) < 8 <= dL*(hi)
        mid = (lo + hi) // 2
        if dl(mid / 100) >= TARGET: hi = mid
        else: lo = mid
    cands = [c for c in (lo - 1, lo, hi, hi + 1) if 1 <= c <= 50]
    best = min(cands, key=lambda c: (abs(dl(c / 100) - TARGET), c))
    assert all(dl(a / 100) <= dl(b / 100) for a, b in zip(cands, cands[1:])), 'dL* does not rise with strength'
    print(f'  LA{n}: kept {best / 100:.2f} ({dl(best / 100):+.2f}); neighbours ' + ', '.join(f'{c / 100:.2f} {dl(c / 100):+.2f}' for c in cands if c != best))
    return best / 100, False, seen


def pair(crop, rig, n, s, Lcrop, note=''):
    out = []
    for progress in (0, .5):
        cell, rec, _ = bolt_cell(crop, rig, s, progress)
        out.append((cell, dict(land=f'LA{n}', floor_crop_mean_Lstar=Lcrop, strength=s, progress=progress, note=note, **rec)))
    return out


def board(cells, name, title, sub):
    STRIP, GAP = 24, 8
    im = Image.new('RGB', (12 + 2 * (CW + GAP) + 4, 64 + ((len(cells) + 1) // 2) * (CH + STRIP + GAP) + 6), BG); dr = ImageDraw.Draw(im)
    dr.text((12, 8), title, font=font(17, True), fill=INK); dr.text((12, 34), sub, font=font(13), fill=INK)
    where = {}
    for j, (cell, rec, label) in enumerate(cells):
        xx = 12 + (j % 2) * (CW + GAP); yy = 60 + (j // 2) * (CH + STRIP + GAP)
        dr.text((xx + 2, yy + 3), label, font=font(14, True), fill=INK)
        im.paste(Image.fromarray(cell), (xx, yy + STRIP)); where[label] = [xx, yy + STRIP]
    im.save(HERE / name, optimize=True)
    return dict(file=name, size_px=list(im.size), cell_origins=where)


if __name__ == '__main__':
    cv.setNumThreads(2)
    raised = {int(a.split('=')[0]): float(a.split('=')[1]) for a in sys.argv[1:]}
    F = hp3.floors(); rig = hp2.LC.rigs()['KN1-1']
    pt = boards3.prove_track_measure(rig); print('PROOF OF THE TRACK MEASURE (Board C3\'s, run again)', json.dumps(pt))
    crops = {n: mp.get_patch(F[n], CW, CH, *mp.POSITIONS[4]).copy() for n in F}
    # the crop is Board C3's: LA1 at 0.35 must read C3's numbers
    c3 = {(r['floor'], r['strength'], r['progress']): r for r in csv.DictReader(open(HERE.parent / 'honest_paint_3' / 'boardC3_track.csv'))}
    rows, first, half, extra, searches, table = [], [], [], [], {}, []
    for n in sorted(F):
        Lc = round(hp3.mean_L(crops[n]), 2)
        s, capped, seen = search(crops[n], rig, n); searches[f'LA{n}'] = {f'{k:.2f}': v for k, v in sorted(seen.items())}
        (c0, r0), (c1, r1) = pair(crops[n], rig, n, s, Lc, 'cap' if capped else 'rule')
        rows += [r0, r1]; lab = f"LA{n}   faint stretch {s:.2f}" + ('  (the cap; reads %+.2f)' % r0['dL'] if capped else '')
        first.append((c0, r0, lab)); half.append((c1, r1, lab))
        table.append(dict(land=f'LA{n}', floor_crop_mean_Lstar=Lc, wash_Lstar_beside=r0['beside_L'], strength=s, held_by_cap=capped,
                          dL_first_frame=r0['dL'], dL_half_way=r1['dL'], dE00_first_frame=r0['dE00'], dE00_half_way=r1['dE00'],
                          lit_Lstar_half_way=r1['lit_L'], lit_less_faint_half_way=r1['lit_less_faint_dL'],
                          wash_L_sd_beside_first_frame=r0['beside_L_sd'], track_L_sd_first_frame=r0['track_L_sd'],
                          dL_over_wash_sd=round(r0['dL'] / r0['beside_L_sd'], 2), track_px=r0['track_px'], beside_px=r0['beside_px']))
        if n in raised:
            (e0, q0), (e1, q1) = pair(crops[n], rig, n, raised[n], Lc, 'raised by eye (builder\'s proposal)'); rows += [q0, q1]
            for c, q, w in ((e0, q0, 'first frame'), (e1, q1, 'half way')):
                extra.append((c, q, f"LA{n}   RAISED BY EYE to {raised[n]:.2f} (rule gives {s:.2f})   {w}   dL* {q['dL']:+.2f}"))
    for key, r in c3.items():                       # the same cell built here must read what C3 read
        n = int(key[0][2:]); got = bolt_cell(crops[n], rig, float(key[1]), float(key[2]))[1]
        assert abs(got['dL'] - float(r['dL'])) < .005 and abs(got['beside_L'] - float(r['beside_L'])) < .005, (key, got['dL'], r['dL'])
    print(f'Board C3\'s {len(c3)} cells built again here read C3\'s dL* and wash L* (to 0.005)')
    info = dict(first=board(first, 'boardC4_first_frame.png', 'Board C4, first frame of the tell (nothing lit): the Bolt track\'s faint stretch by the rule, LA1 to LA8. 1:1. Grey cross: the shooter.',
                            'Rule: the strength, to 0.01, at which the faint stretch reads 8.0 L* over the wash beside it at this frame; never above 0.50.'),
                half=board(half, 'boardC4_half_way.png', 'Board C4, the tip at half way: lit from the shooter to the tip, the rest at the land\'s faint strength, LA1 to LA8. 1:1.',
                           'Same strengths as on the first-frame board.'))
    if extra:
        info['raised'] = board(extra, 'boardC4_raised_by_eye.png', 'Board C4, cells raised by eye (the builder\'s proposal, not the rule). 1:1.', 'Left: first frame. Right: half way.')
    print('TABLE')
    for t in table: print(' ', json.dumps(t))
    with open(HERE / 'boardC4_table.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(table[0])); w.writeheader(); w.writerows(table)
    with open(HERE / 'boardC4_cells.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
    p = HERE / 'numbers.json'; num = json.load(open(p)) if p.exists() else {}
    num['boardC4'] = dict(rule=f'strength to 0.01 whose first-frame dL* is nearest {TARGET}, never above {CAP}', proof_of_track_measure=pt, table=table, searches=searches, cells=rows, boards=info, raised_by_eye=raised)
    json.dump(num, open(p, 'w'), indent=1, default=float)
    print('BOARDS', json.dumps(info))
