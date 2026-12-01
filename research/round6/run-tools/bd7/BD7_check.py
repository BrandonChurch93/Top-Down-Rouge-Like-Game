"""hba independent check of the BD7 tool (root HBA-CHK5 job 4). MEASURED.
old = mark_paint7.py f5674436 (r6/m5c_in/g5in/scripts), new = mark_paint7_bd7.py 364a16e5 (/dev/shm/hba/bd7).
(a) every non-Bolt mark: old vs new paint, px for px, over stages 0-2, four palettes, eight lands, several ppl, single and stacked.
(b) every Bolt (a mark whose layers carry a lit stretch): changed px vs MY band (Euclidean dt from the lit stretch <= r, r = 2 px at
    80 px/L scaled, inside core, off the lit stretch); colour of each changed px = the palette's rim colour; none outside the
    grown footprint; none round the faint stretch away from the lit; lit px unchanged; widths both sides and at the tip.
(c) must-fails of my own: MF1 a surround laid round the faint stretch too; MF2 a surround 1 px too wide (3 px at 80 px/L, the
    fixed 7x7 cone width). Both must be refused by (b).
(d) the old tool's cone travelling-arc surround width at several ppl (root's reading: a fixed 7x7 ellipse = 3 px).
(e) two Bolt tracks crossing in one stacked call: lit px of the earlier track darkened by the later one (draw order)."""
import sys, json, math, itertools, numpy as np, cv2 as cv
sys.path.insert(0, '/home/user/workspace/r6/m5c_in/g5in/scripts'); import mark_paint7 as O
sys.path.insert(0, '/dev/shm/hba/bd7/honest_lay_bd7_pack'); import mark_paint7_bd7 as N
assert O.__file__.endswith('g5in/scripts/mark_paint7.py')
LANDS = [f'LA{i}' for i in range(1, 9)]; PALS = ['default', 'red_green', 'blue_yellow', 'neutral']
MARKS = sorted(O.HARMFUL_MARKS | O.NON_HARMFUL_MARKS)
R = {}


def dt(m): return cv.distanceTransform(np.uint8(m), cv.DIST_L2, cv.DIST_MASK_PRECISE)


def canvas(ppl):
    w = max(800, int(round(9 * ppl))); h = max(600, int(round(6 * ppl))); return w, h


def pair(mark, st, ppl, pal, land):
    w, h = canvas(ppl); cx, cy = w // 2, h // 2; fl = np.full((h, w, 3), (120, 125, 118), np.uint8)
    lo = O.build_honest_layers(mark, st, w, h, cx, cy, ppl=ppl, palette=pal, land=land)
    ln = N.build_honest_layers(mark, st, w, h, cx, cy, ppl=ppl, palette=pal, land=land)
    io = O.paint_single(fl, lo)[0]; inn = N.paint_single(fl, ln)[0]
    return lo, ln, io, inn


def is_bolt(lo): return lo.bolt_lit is not None and np.any(lo.bolt_lit)


def band_check(lo, ln, io, inn, ppl, pal, r_override=None):
    fp = np.asarray(ln.footprint, bool); _, _, core = N._rings(fp)
    lit = np.asarray(ln.bolt_lit, bool) & core; rest = (np.asarray(ln.bolt_rest, bool) & core) if ln.bolt_rest is not None else np.zeros_like(lit)
    r = 2.0 * ppl / 80.0 if r_override is None else r_override
    D = dt(~lit); band = (D <= r + 0.5) & ~lit & core          # MY band: within r px (Euclidean, px centres) of the lit stretch
    ch = np.any(io != inn, -1); rim = np.array(N.rgb(N.PALETTES[pal][0]))
    e = dict(changed_px=int(ch.sum()), band_px=int(band.sum()), changed_outside_band=int((ch & ~band).sum()),
             changed_outside_fp=int((ch & ~fp).sum()), lit_px=int(lit.sum()), lit_changed=int((ch & lit).sum()),
             changed_not_rim_colour=int((ch & ~np.all(inn == rim, -1)).sum()),
             band_not_rim_colour=int((band & ~np.all(inn == rim, -1)).sum()),
             faint_far_changed=int((ch & (dt(~rest) <= r + 1.5) & (D > r + 1.5)).sum()),
             changed_max_dist_from_lit=round(float(D[ch].max()), 2) if ch.any() else 0.0)
    # widths at final size: perpendicular runs of rim colour beside the lit stretch at its middle column, and ahead of the tip
    ys, xs = np.nonzero(lit)
    if len(xs):
        xm = int(np.median(xs)); col = ys[xs == xm]; rimm = np.all(inn == rim, -1)
        up = 0
        while rimm[col.min() - 1 - up, xm] and ch[col.min() - 1 - up, xm]: up += 1
        dn = 0
        while rimm[col.max() + 1 + dn, xm] and ch[col.max() + 1 + dn, xm]: dn += 1
        xt = int(xs.max()); yt = int(round(ys[xs == xt].mean())); tip = 0
        while rimm[yt, xt + 1 + tip] and ch[yt, xt + 1 + tip]: tip += 1
        e.update(width_top=up, width_bottom=dn, width_tip=tip)
    e['r_rule'] = round(r, 2); e['r_tool'] = N.bolt_lit_surround_px(ppl)
    neutral = pal == 'neutral'
    ok = (e['changed_outside_fp'] == 0 and e['lit_changed'] == 0 and e['changed_not_rim_colour'] == 0 and e['faint_far_changed'] == 0 and e['changed_outside_band'] == 0)
    if not neutral: ok = ok and e['changed_px'] > 0 and e['band_not_rim_colour'] <= max(2, int(0.02 * e['band_px']))
    e['pass'] = bool(ok); return e


def main():
    # (a)
    a = dict(cases=0, diff_px=0, bad=[]); bolts = set()
    for mark in MARKS:
        for st in (0, 1, 2):
            for ppl, lands in ((96.4, LANDS), (80.0, ['LA1', 'LA6']), (160.0, ['LA1', 'LA8']), (253.0, ['LA4'])):
                for pal in PALS:
                    for land in lands:
                        lo, ln, io, inn = pair(mark, st, ppl, pal, land)
                        if is_bolt(lo) or is_bolt(ln): bolts.add(mark); break
                        a['cases'] += 1; dpx = int(np.any(io != inn, -1).sum()); a['diff_px'] += dpx
                        if dpx: a['bad'].append([mark, st, ppl, pal, land, dpx])
    # stacked: every pair of non-Bolt marks, overlapping, two palettes
    nb = [m for m in MARKS if m not in bolts]; W, H = 900, 700; fl = np.full((H, W, 3), (120, 125, 118), np.uint8); st_cases = 0
    for m1, m2 in itertools.combinations(nb, 2):
        for pal in ('default', 'blue_yellow'):
            Lo = [O.build_honest_layers(m1, 1, W, H, 420, 350, palette=pal, time_to_land=1.0), O.build_honest_layers(m2, 2, W, H, 480, 360, palette=pal, time_to_land=.5, start_order=1)]
            Ln = [N.build_honest_layers(m1, 1, W, H, 420, 350, palette=pal, time_to_land=1.0), N.build_honest_layers(m2, 2, W, H, 480, 360, palette=pal, time_to_land=.5, start_order=1)]
            d = int(np.any(O.paint_overlap(fl, Lo)[0] != N.paint_overlap(fl, Ln)[0], -1).sum()); st_cases += 1; a['diff_px'] += d
            if d: a['bad'].append(['stacked', m1, m2, pal, d])
    a['stacked_cases'] = st_cases; a['bolt_marks_found'] = sorted(bolts); a['non_bolt_marks'] = nb; a['pass'] = a['diff_px'] == 0
    R['a_non_bolt'] = a; print('a', {k: v for k, v in a.items() if k != 'bad'}, a['bad'][:5], flush=True)
    # (b)
    b = []
    for mark in sorted(bolts):
        for st in (0, 1, 2):
            for ppl in (80.0, 96.4, 160.0, 240.0):
                for pal in PALS:
                    for land in (LANDS if ppl == 96.4 else ['LA1']):
                        lo, ln, io, inn = pair(mark, st, ppl, pal, land)
                        if not is_bolt(ln): b.append(dict(mark=mark, stage=st, ppl=ppl, pal=pal, land=land, note='no lit stretch at this stage', changed_px=int(np.any(io != inn, -1).sum()), pass_=int(np.any(io != inn, -1).sum()) == 0)); continue
                        e = band_check(lo, ln, io, inn, ppl, pal); e.update(mark=mark, stage=st, ppl=ppl, pal=pal, land=land); b.append(e)
    R['b_bolt'] = b
    fails = [e for e in b if not e.get('pass', e.get('pass_', True))]
    print('b cases', len(b), 'fails', len(fails), flush=True)
    for e in fails[:12]: print('  FAIL', e)
    # (c) must-fails
    mf = {}
    lo, ln, io, inn = pair('FX8-5', 1, 80.0, 'default', 'LA1')
    fp = np.asarray(ln.footprint, bool); _, _, core = N._rings(fp); rest = np.asarray(ln.bolt_rest, bool) & core; lit = np.asarray(ln.bolt_lit, bool) & core
    rim = N.rgb(N.PALETTES['default'][0])
    bad1 = inn.copy(); sur_f = (dt(~rest) <= 2.5) & ~rest & ~lit & core; N.alpha_blend(bad1, rim, sur_f)
    mf['MF1 surround round the faint stretch'] = band_check(lo, ln, io, bad1, 80.0, 'default')
    bad2 = io.copy(); sur3 = (dt(~lit) <= 3.5) & ~lit & core; N.alpha_blend(bad2, rim, sur3); N.alpha_blend(bad2, N.rgb(N.PALETTES['default'][1]), lit, ln.lit_strength)
    mf['MF2 surround 3 px at 80 px/L'] = band_check(lo, ln, io, bad2, 80.0, 'default')
    mf['control: the tool itself'] = band_check(lo, ln, io, inn, 80.0, 'default')
    for k, e in mf.items(): print(k, 'pass' if e['pass'] else 'REFUSED', {q: e[q] for q in ('changed_outside_band', 'faint_far_changed', 'width_top', 'width_bottom', 'width_tip')})
    R['c_must_fails'] = mf
    # (d) old tool cone travelling arc surround
    d = []
    for ppl in (80.0, 96.4, 160.0, 240.0, 388.6):
        w, h = canvas(ppl); cx, cy = w // 2, h // 2; fl = np.full((h, w, 3), (120, 125, 118), np.uint8)
        for mark in ('FX6-8', 'FX6-4', 'FX6-6'):
            lo = O.build_honest_layers(mark, 1, w, h, cx, cy, ppl=ppl, palette='default')
            if lo.motion is None or not np.any(lo.motion): continue
            img = O.paint_single(fl, lo)[0]; m = np.asarray(lo.motion) > 0; _, _, core = O._rings(np.asarray(lo.footprint, bool))
            dark = np.all(img == O.rgb(O.PALETTES['default'][0]), -1) & core & ~m
            Dm = dt(~m); near = dark & (Dm <= 10)
            d.append(dict(ppl=ppl, mark=mark, arc_surround_max_px=round(float(Dm[near].max()), 2) if near.any() else None,
                          arc_px=int(m.sum()), surround_px=int(near.sum())))
    R['d_cone_arc_surround'] = d; print('d', d, flush=True)
    # (e) two Bolt tracks crossing, stacked
    W, H = 1000, 800; fl = np.full((H, W, 3), (120, 125, 118), np.uint8); e = {}
    for pal in ('default', 'red_green', 'blue_yellow'):
        A1 = N.build_honest_layers('FX8-5', 1, W, H, 500, 400, palette=pal, time_to_land=1.0)
        rows = []
        for ang in (90, 30):
            A2 = N.paint_mark_on_floor  # rotation path builds layers itself
            img2, L2 = N.paint_mark_on_floor(fl, 'FX8-5', 1, (520, 420), rotation_deg=ang, palette=pal)
            L2.time_to_land = .5; L2.start_order = 1
            out, _ = N.paint_overlap(fl, [A1, L2]); outO, _ = O.paint_overlap(fl, [O.build_honest_layers('FX8-5', 1, W, H, 500, 400, palette=pal, time_to_land=1.0), L2])
            lit1 = np.asarray(A1.bolt_lit, bool); lit2 = np.asarray(L2.bolt_lit, bool)
            p = np.array(N.rgb(N.PALETTES[pal][1]))
            l1_changed = int((lit1 & np.any(out != outO, -1)).sum()); l1_dark = int((lit1 & ~lit2 & np.all(out == N.rgb(N.PALETTES[pal][0]), -1)).sum())
            rows.append(dict(angle=ang, lit1_px=int(lit1.sum()), lit1_changed_vs_old=l1_changed, lit1_painted_rim_colour=l1_dark))
        e[pal] = rows
    R['e_crossing_tracks'] = e; print('e', e, flush=True)
    json.dump(R, open('/home/user/workspace/r6/m5c_check/BD7-CHECK.json', 'w'), indent=1, default=str)


if __name__ == '__main__':
    main()
