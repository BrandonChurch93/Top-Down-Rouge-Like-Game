#!/usr/bin/env python3
"""Dusk Knight, draft ruling P2C-141, piece 1 of the lead's second mail (12:12 PM MT, Dec 1, 2026): rule BF ("best fit") beside the draft's family rule.
By window_mock_maker. Run: python3 bestfit_p2c141.py            (writes BF.tsv and part 7 of TABLE.md, replacing an older part 7)
                           python3 bestfit_p2c141.py sheets     (also the sheets S13 on, into sheets/)

RULE BF as built here (the lead's words):
  on a touch window compute s for all three touch families by the draft's scale formula (each with its own box and margins);
  the iPad family is on offer only if s_ipad >= T; take the family on offer whose block (box width x box height x s squared) is largest;
  on an exact tie the draft's order (upright if width < height, else iPad, else sideways). Computer windows unchanged.

HOW I READ what it leaves open:
  a. s_ipad >= T with the same tolerance of 0.0005 as in the draft rule's table.
  b. "exact tie": two block areas within one part in a thousand million of each other. On a tie: upright_phone if width < height; else ipad if it is
     on offer and among the tied; else sideways_phone if among the tied; else whichever of the tied the order reaches first (upright, ipad, sideways).
  c. "covered share": block area over the area of the window less its SYSTEM insets (one ground for all three families, so the largest share is the
     largest block). The share over the family's own safe box (window less max(inset, own margin times s) per edge) is in BF.tsv as own_share_*.
  d. "flaps": at a given T, among the families on offer, the winner's share less the second's is under 5 points.
  e. the added upright holds: see ADDED below.
"""
import csv, json, os, sys
sys.dont_write_bytecode = True
from windows_p2c141 import FAM, EPS, SHORT, build, place, family, ins_txt, z, is_android

HERE = os.path.dirname(os.path.abspath(__file__))
T_BF = (0.6875, 0.70, 0.75, 0.80)
TOUCH_FAMS = ('upright_phone', 'sideways_phone', 'ipad')
FLAP = 5.0


def tl(T):
    return '0.6875' if abs(T - 0.6875) < 1e-9 else f'{T:.2f}'

# The lead's seven upright holds. Four are in the researcher's list already (under these names); three are not and are added here.
ALREADY = [('Galaxy Z Fold7 inner upright 750 x 832', 'Galaxy Z Fold7 inner (tall)', '749.71 x 832'),
           ('Pixel 9 Pro Fold inner upright 852 x 883', 'Pixel 9 Pro Fold inner (tall by 31)', '851.69 x 882.87'),
           ('Pixel Fold inner upright 701 x 841', 'Pixel Fold inner turned (tall)', '700.95 x 841.14'),
           ('iPad mini upright 744 x 1133', 'iPad mini (A17 Pro) upright', '744 x 1133')]
ADDED = [  # name, W, H, insets (top, bottom, left, right), inset line, kind, what was assumed
    ('ADDED iPad 11 inch upright', 834, 1194, (32, 20, 0, 0), 'as the list gives iPads', 'tablet',
     'not in the list (it has iPad (A16) / Air 11 upright 820 x 1180 and iPad Pro 11 (M5) sideways 1210 x 834). Insets top 32, bottom 20, as the list gives every iPad, both ways up'),
    ('ADDED 7 inch Android tablet upright', 600, 960, (24, 32, 0, 0), 'bars, as Pixel Tablet', 'tablet',
     'no 7 inch tablet is in the list. Insets as the list gives the Pixel Tablet both ways up: status bar 24 at the top, navigation bar 32 at the bottom'),
    ('ADDED 7 inch Android tablet upright', 600, 960, (24, 0, 0, 0), 'immersive', 'tablet',
     'as my immersive rule does for the Pixel Tablet: the top 24 kept, the bottom bar hidden. A 7 inch tablet has no hole in its screen as a rule, so the true top is likely 0; not checked'),
    ('ADDED 7 inch Android tablet sideways', 960, 600, (24, 32, 0, 0), 'bars, as Pixel Tablet', 'tablet',
     'the same insets, the top inset staying at the top'),
    ('ADDED 7 inch Android tablet sideways', 960, 600, (24, 0, 0, 0), 'immersive', 'tablet',
     'the same, bottom bar hidden'),
]


def bf_one(W, H, ins, T):
    """Rule BF for one touch window at one T. Returns (family, placements dict, shares dict, on offer list, margin in share points to the second)."""
    P = {f: place(f, W, H, ins) for f in TOUCH_FAMS}
    t, b, l, r = ins
    ground = (W - l - r) * (H - t - b)
    area = {f: (P[f]['block'][2] - P[f]['block'][0]) * (P[f]['block'][3] - P[f]['block'][1]) for f in TOUCH_FAMS}
    share = {f: 100 * area[f] / ground for f in TOUCH_FAMS}
    offer = ['upright_phone', 'sideways_phone'] + (['ipad'] if P['ipad']['s'] >= T - EPS else [])
    best = max(area[f] for f in offer)
    tied = [f for f in offer if area[f] >= best * (1 - 1e-9)]
    if len(tied) == 1: fam = tied[0]
    elif W < H and 'upright_phone' in tied: fam = 'upright_phone'
    elif 'ipad' in tied: fam = 'ipad'
    elif 'sideways_phone' in tied: fam = 'sideways_phone'
    else: fam = tied[0]
    rest = sorted((share[f] for f in offer if f != fam), reverse=True)
    return fam, P, share, offer, share[fam] - rest[0], len(tied) > 1


def lines_bf():
    L = build()
    for name, W, H, ins, line, kind, assumed in ADDED:
        L.append(dict(window=name, W=W, H=H, kind=kind, touch=1, source='the lead, mail of 12:12 PM MT', note='', line=line, ins=ins, assumed=assumed, listed=False, added=True))
    for ln in L:
        ln.setdefault('added', False)
        if not ln['touch']:
            ln['bf'] = None; continue
        ln['bf'] = {}
        for T in T_BF:
            fam, P, share, offer, margin, tie = bf_one(ln['W'], ln['H'], ln['ins'], T)
            ln['bf'][T] = dict(family=fam, d=P[fam], offer=offer, margin=margin, tie=tie, draft=family(ln['W'], ln['H'], 1, ln['ins'], T))
        ln['P'] = P; ln['share'] = share
        t, b, l, r = ln['ins']
        ln['own_share'] = {f: 100 * (P[f]['block'][2] - P[f]['block'][0]) * (P[f]['block'][3] - P[f]['block'][1]) /
                           ((P[f]['safe'][2] - P[f]['safe'][0]) * (P[f]['safe'][3] - P[f]['safe'][1])) for f in TOUCH_FAMS}
    return L


def drawn_min():
    """The smallest DRAWN side of a touch thing per family at the reference, from piece 2 (TOUCH_min.json), if it is there."""
    p = os.path.join(HERE, 'TOUCH_min.json')
    return json.load(open(p)) if os.path.exists(p) else None


def cell(b, dm):
    d = b['d']
    t = f"{SHORT[b['family']]} {d['s']:.3f}, text {d['text']:.2f}, touch {d['touch']:.1f}"
    if dm: t += f", drawn {dm[b['family']]['drawn'] * d['s']:.1f}"
    return t


def wname(ln):
    return f"{ln['window']} {ln['W']:g} x {ln['H']:g}, {ln['line']}"


def write_tsv(L, path):
    cols = ['window', 'W', 'H', 'inset_line', 'insets_t/b/l/r', 'added', 's_upright', 's_sideways', 's_ipad', 'share_upright', 'share_sideways', 'share_ipad',
            'own_share_upright', 'own_share_sideways', 'own_share_ipad']
    for T in T_BF: cols += [f'BF_{T:g}_family', f'BF_{T:g}_s', f'BF_{T:g}_text', f'BF_{T:g}_touch48', f'BF_{T:g}_margin_points', f'draft_{T:g}_family']
    with open(path, 'w', newline='') as f:
        wr = csv.writer(f, delimiter='\t'); wr.writerow(cols)
        for ln in L:
            if not ln['touch']: continue
            row = [ln['window'], f"{ln['W']:g}", f"{ln['H']:g}", ln['line'], ins_txt(ln['ins']), int(ln['added'])]
            row += [f"{ln['P'][f]['s']:.4f}" for f in TOUCH_FAMS] + [f"{ln['share'][f]:.1f}" for f in TOUCH_FAMS] + [f"{ln['own_share'][f]:.1f}" for f in TOUCH_FAMS]
            for T in T_BF:
                b = ln['bf'][T]; row += [b['family'], f"{b['d']['s']:.3f}", f"{b['d']['text']:.2f}", f"{b['d']['touch']:.1f}", f"{b['margin']:.1f}", b['draft']]
            wr.writerow(row)


def part7(L):
    dm = drawn_min()
    touch = [ln for ln in L if ln['touch']]; comp = [ln for ln in L if not ln['touch']]
    o = ['## 7. Rule BF ("best fit") beside the draft rule, at T = 0.6875, 0.70, 0.75, 0.80', '',
         'Asked by the lead at 12:12 PM MT, December 1, 2026. Made by `bestfit_p2c141.py`; every number here is MEASURED by that script. The same lines as tab-separated values: `BF.tsv`.', '',
         'Rule BF: on a touch window s is worked out for all three touch families by the draft\'s scale formula. The iPad family is on offer only if s_ipad >= T. '
         'The family on offer whose block (box width x box height x s squared) is largest is taken. On an exact tie the draft\'s order. Computer windows are unchanged.', '',
         'How I read what it leaves open:', '',
         '- s_ipad >= T is taken with the same tolerance of 0.0005 as in the draft rule\'s table.',
         '- Covered share = block area over the window less its system insets, in percent. That ground is the same for all three families, so the largest share is the largest block. '
         'The share over the family\'s own safe box is in `BF.tsv` (own_share columns); it is a little higher.',
         '- An exact tie did not occur on any line (MEASURED): the tie order was never used.' if not any(ln['bf'][T]['tie'] for ln in touch for T in T_BF) else
         '- Exact ties occurred on: ' + '; '.join(sorted({wname(ln) for ln in touch for T in T_BF if ln['bf'][T]['tie']})) + '.',
         '- "Touch" in the cells is rule 6\'s 48 pt times s.' + (' "Drawn" is the smallest drawn side of any touch thing in that family\'s layouts (piece 2, `TOUCH.md`) times s: '
            + ', '.join(f"{SHORT[f]} {dm[f]['drawn']:g} pt ({dm[f]['what']})" for f in TOUCH_FAMS) + '.' if dm else ''), '',
         '### 7.1 The upright holds the lead named', '',
         'Four of the seven are in the researcher\'s list already and were in parts 1 to 6:', '']
    o += [f'- {a}: there as "{b}", {c}.' for a, b, c in ALREADY]
    o += ['', 'Three were not there and are added (5 lines, each named ADDED in the table). What I assumed, exactly:', '']
    o += [f'- {n} {W:g} x {H:g}, insets top/bottom/left/right {ins_txt(ins)} ({line}): {a}.' for n, W, H, ins, line, kind, a in ADDED]
    o += ['', f'### 7.2 Every touch line ({len(touch)}: {len([l for l in touch if not l["added"]])} of the 100 lines of part 1, and the 5 added)', '',
          'Share = block area over the window less its system insets. A cell under a T: family by BF, its s, smallest text (pt), 48 pt touch side times s'
          + (', smallest drawn touch side times s' if dm else '') + '. "= draft" or "DRAFT: family" says what the draft rule gives at the same T.', '',
          '| Window | Size | Inset line | Insets | s upright | s sideways | s ipad | share upright | share sideways | share ipad | ' + ' | '.join(f'BF at T {tl(T)}' for T in T_BF) + ' |',
          '|---|---|---|---|---|---|---|---|---|---|' + '---|' * len(T_BF)]
    for ln in touch:
        cells = []
        for T in T_BF:
            b = ln['bf'][T]
            cells.append(cell(b, dm) + (' (= draft)' if b['draft'] == b['family'] else f" (DRAFT: {SHORT[b['draft']]})") + (f" [flaps, {b['margin']:.1f}]" if b['margin'] < FLAP else ''))
        o.append(f"| {ln['window']} | {ln['W']:g} x {ln['H']:g} | {ln['line']} | {ins_txt(ln['ins'])} | " + ' | '.join(f"{ln['P'][f]['s']:.3f}" for f in TOUCH_FAMS) + ' | '
                 + ' | '.join(f"{ln['share'][f]:.1f}" for f in TOUCH_FAMS) + ' | ' + ' | '.join(cells) + ' |')
    o += ['', f'The {len(comp)} computer lines are unchanged by BF: family computer, s = min(W / 1920, H / 1080), as in part 1.', '',
          '### 7.3 Counts', '', 'The 67 touch windows of the list with their insets as listed (no immersive lines, no added lines):', '',
          '| T | BF upright | BF sideways | BF ipad | draft upright | draft sideways | draft ipad | lines where BF differs from the draft | lines that flap (under 5 points) |', '|---|---|---|---|---|---|---|---|---|']
    listed = [ln for ln in touch if ln['listed']]
    for T in T_BF:
        c = {f: sum(ln['bf'][T]['family'] == f for ln in listed) for f in TOUCH_FAMS}; dd = {f: sum(ln['bf'][T]['draft'] == f for ln in listed) for f in TOUCH_FAMS}
        o.append(f"| {tl(T)} | {c['upright_phone']} | {c['sideways_phone']} | {c['ipad']} | {dd['upright_phone']} | {dd['sideways_phone']} | {dd['ipad']} | "
                 f"{sum(ln['bf'][T]['family'] != ln['bf'][T]['draft'] for ln in listed)} | {sum(ln['bf'][T]['margin'] < FLAP for ln in listed)} |")
    o += ['', f'All {len(touch)} touch lines (with the 20 immersive lines and the 5 added):', '',
          '| T | BF upright | BF sideways | BF ipad | draft upright | draft sideways | draft ipad | lines where BF differs from the draft | lines that flap (under 5 points) |', '|---|---|---|---|---|---|---|---|---|']
    for T in T_BF:
        c = {f: sum(ln['bf'][T]['family'] == f for ln in touch) for f in TOUCH_FAMS}; dd = {f: sum(ln['bf'][T]['draft'] == f for ln in touch) for f in TOUCH_FAMS}
        o.append(f"| {tl(T)} | {c['upright_phone']} | {c['sideways_phone']} | {c['ipad']} | {dd['upright_phone']} | {dd['sideways_phone']} | {dd['ipad']} | "
                 f"{sum(ln['bf'][T]['family'] != ln['bf'][T]['draft'] for ln in touch)} | {sum(ln['bf'][T]['margin'] < FLAP for ln in touch)} |")
    # differs
    diff = [ln for ln in touch if any(ln['bf'][T]['family'] != ln['bf'][T]['draft'] for T in T_BF)]
    o += ['', f'### 7.4 Every line where BF\'s family differs from the draft rule\'s at the same T ({len(diff)} lines)', '',
          'A cell: draft family and s, then BF family and s, with the BF family\'s text and 48 pt touch side. A dash: the two agree at that T.', '',
          '| Window | Size | Inset line | Shares upright / sideways / ipad | ' + ' | '.join(f'T {tl(T)}' for T in T_BF) + ' | Sheet |', '|---|---|---|---|' + '---|' * (len(T_BF) + 1)]
    sheet_of = sheet_jobs(L)[1]
    for ln in diff:
        cells = []
        for T in T_BF:
            b = ln['bf'][T]
            if b['family'] == b['draft']: cells.append('-')
            else:
                dr = ln['P'][b['draft']]
                cells.append(f"draft {SHORT[b['draft']]} {dr['s']:.3f} (text {dr['text']:.2f}, touch {dr['touch']:.1f}), BF {SHORT[b['family']]} {b['d']['s']:.3f} (text {b['d']['text']:.2f}, touch {b['d']['touch']:.1f})")
        o.append(f"| {ln['window']} | {ln['W']:g} x {ln['H']:g} | {ln['line']} | " + ' / '.join(f"{ln['share'][f]:.1f}" for f in TOUCH_FAMS) + ' | ' + ' | '.join(cells)
                 + f" | {sheet_of.get((ln['window'], ln['line']), '')} |")
    same = [ln for ln in touch if ln not in diff]
    o += ['', f'On the other {len(same)} touch lines BF and the draft rule give the same family at all four T.', '']
    # flaps
    flap = [ln for ln in touch if any(ln['bf'][T]['margin'] < FLAP for T in T_BF)]
    o += [f'### 7.5 Lines where the winner\'s share beats the second by under 5 points ({len(flap)} lines; these flap on a live resize)', '',
          'A cell: winner, then the second, then the gap in points of share. A dash: the gap is 5 points or more at that T.', '',
          '| Window | Size | Inset line | Shares upright / sideways / ipad | ' + ' | '.join(f'T {tl(T)}' for T in T_BF) + ' |', '|---|---|---|---|' + '---|' * len(T_BF)]
    for ln in flap:
        cells = []
        for T in T_BF:
            b = ln['bf'][T]
            if b['margin'] >= FLAP: cells.append('-'); continue
            sec = max((f for f in b['offer'] if f != b['family']), key=lambda f: ln['share'][f])
            cells.append(f"{SHORT[b['family']]} over {SHORT[sec]} by {b['margin']:.1f}")
        o.append(f"| {ln['window']} | {ln['W']:g} x {ln['H']:g} | {ln['line']} | " + ' / '.join(f"{ln['share'][f]:.1f}" for f in TOUCH_FAMS) + ' | ' + ' | '.join(cells) + ' |')
    near = [(ln, T) for ln in touch for T in T_BF if abs(ln['P']['ipad']['s'] - T) < 0.03 and ln['share']['ipad'] > max(ln['share']['upright_phone'], ln['share']['sideways_phone'])]
    o += ['', 'A second way to flap, which the 5 points do not catch: the iPad family comes on offer or goes off it when s_ipad crosses T, and the family then jumps however far apart the shares are. '
          'Lines whose s_ipad is within 0.03 of a T and whose iPad block is the largest of the three:', '']
    o += [f"- {wname(ln)}: s_ipad {ln['P']['ipad']['s']:.4f}, near T {tl(T)}; shares upright / sideways / ipad " + ' / '.join(f"{ln['share'][f]:.1f}" for f in TOUCH_FAMS) for ln, T in near] or ['- none']
    o += ['']
    return o


def sheet_jobs(L):
    """One sheet per window that changes family under BF (against the draft rule at the same T, at any of the four T). Returns (jobs, {(window, inset line): sheet id})."""
    jobs = []; seen = {}; of = {}
    n = 13
    for ln in L:
        if not ln['touch']: continue
        if not any(ln['bf'][T]['family'] != ln['bf'][T]['draft'] for T in T_BF): continue
        key = (round(ln['W']), round(ln['H']))
        if key in seen:      # the same window with another inset line: one sheet, the first line's insets
            of[(ln['window'], ln['line'])] = seen[key]; continue
        sid = f'S{n}'; n += 1; seen[key] = sid; of[(ln['window'], ln['line'])] = sid
        fams = []
        for T in T_BF:
            for f in (ln['bf'][T]['draft'], ln['bf'][T]['family']):
                if f not in fams: fams.append(f)
        fams += [f for f in TOUCH_FAMS if f not in fams]      # the third family too, so that all three stand side by side
        jobs.append((sid, ln, fams))
    return jobs, of


if __name__ == '__main__':
    L = lines_bf()
    write_tsv(L, os.path.join(HERE, 'BF.tsv'))
    md = os.path.join(HERE, 'TABLE.md')
    old = open(md).read()
    cut = old.find('\n## 7. ')
    if cut >= 0: old = old[:cut + 1]
    open(md, 'w').write(old.rstrip('\n') + '\n\n' + '\n'.join(part7(L)))
    print('wrote BF.tsv and part 7 of TABLE.md')
    if 'sheets' in sys.argv[1:]:
        import mocks_p2c141 as M
        for sid, ln, fams in sheet_jobs(L)[0]:
            rows = []
            for i, f in enumerate(fams, 1):
                d = ln['P'][f]
                who = [f'BF at T {tl(T)}' for T in T_BF if ln['bf'][T]['family'] == f]; dr = [f'draft at T {tl(T)}' for T in T_BF if ln['bf'][T]['draft'] == f]
                tag = ('never chosen' if not who and not dr else '') + ('BF at every T' if len(who) == len(T_BF) else ', '.join(who)) + ('; ' if who and dr else '') + ('the draft rule at every T' if len(dr) == len(T_BF) else ', '.join(dr))
                rows.append((f"Row {i}: {f} at s = {d['s']:.3f}, covers {ln['share'][f]:.1f}% ({tag})", ln['window'].replace('ADDED ', ''), ln['W'], ln['H'], ln['ins'], f))
            title = f"{sid}  {ln['window'].replace('ADDED ', '')}, {ln['W']:g} x {ln['H']:g} pt, " + ('no system insets' if not any(ln['ins']) else f"insets top/bottom/left/right {ins_txt(ln['ins'])}") + '  (rule BF beside the draft rule)'
            p, size, f = M.sheet(sid, title, rows, M.SCREENS, None)
            print(f'{sid}\t{size[0]} x {size[1]}\tfactor {f:.3f}\t{os.path.getsize(p) / 1e6:.2f} MB\t{p}', flush=True)
