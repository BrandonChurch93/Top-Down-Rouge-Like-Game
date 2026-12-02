#!/usr/bin/env python3
"""Dusk Knight window rule table. Run: python3 windows.py  (writes windows_table.tsv, windows_summary.md)
Units: pt on iOS, dp on Android, CSS px on the web, px on computer. Every window row names its source in SRC.
ASSUMPTION (mine, not the plan's): a window's safe box = window minus, per edge, max(system inset, family margin).
The family margins are read off the plan's reference boxes (they give back the plan's boxes on the reference windows):
  upright_phone  top max(inset+1,16) bottom max(inset,16) sides max(inset,16)  -> 393x852 with 59/34/0/0 gives x16..377 y60..818
  sideways_phone top max(inset,12)   bottom max(inset,24) sides max(inset,16)  -> 852x393 with 0/20/59/59 gives x59..793 y12..369
  ipad           top max(inset,32)   bottom max(inset,25) sides max(inset,10)  -> 1024x768 gives x10..1014 y32..743
  computer       none
Where no page states a window's insets they are taken as 0 and the row says so (INS = none)."""
import math, csv

REF = {  # family: (ref W, ref H, box w, box h, smallest text, smallest touch/click side)
 'upright_phone':  (393, 852, 361, 758, 12, 48),
 'sideways_phone': (852, 393, 734, 357, 12, 48),
 'ipad':           (1024, 768, 1004, 711, 16, 48),
 'computer':       (1920, 1080, 1920, 1080, 26, 67),
}
REF_INSET = {'upright_phone': (60, 34, 16, 16), 'sideways_phone': (12, 24, 59, 59), 'ipad': (32, 25, 10, 10), 'computer': (0, 0, 0, 0)}
LEAST = {'upright_phone': 0.90, 'sideways_phone': 0.90, 'ipad': 1.00, 'computer': 0.50}   # PROPOSAL
MOST  = {'upright_phone': 2.00, 'sideways_phone': 2.00, 'ipad': 2.00, 'computer': None}   # PROPOSAL

SRC = {
 'SG': 'screens.guide (measured there on simulators)', 'UYL': 'Use Your Loaf, iPhone 16 / iPhone 17 Screen Sizes',
 'IOSREF': 'iOS Ref, Resolution by device', 'MOD': 'Modaal, screen design constraints', 'SC': 'StatCounter, screen resolution stats, Nov 2026 (Oct where said)',
 'AND': 'Android Developers, Adaptive app quality guidelines', 'WI': 'windowinsets.info, Galaxy Z Fold7', 'FOLIO': 'Folio Launcher, Every screen Folio is tested on',
 'KOB': 'Kobiton, Common Screen Resolutions 2026 (cites StatCounter)', 'TASK': 'named in the task file, no page read', 'DIF': 'doesitfit.lol',
 'BP': 'Breakpane, Safari 100vh guide', 'CURL': 'CurlShot viewport cheat sheet (Playwright descriptor)', 'VALVE': 'Steamworks, Steam Deck Compatibility Review',
 'CALC': 'computed by me from a stated full screen (split share, divider ignored); real split sizes UNKNOWN', 'DA': 'DeviceAtlas (width stated; height computed by me at the same aspect)',
 'OB': 'Obelisk, iPhone and iPad Screen Sizes', 'SAFE': 'safearea.info, iPhone Duo', 'TAP': 'Tapflare (cites StatCounter tablet, Oct 2026)',
}
# name, W, H, insets (top,bottom,left,right) or None, kind (phone, fold, tablet, computer, webphone), touch, source key, note
W = [
 ('iPhone SE 3 / iPhone 8 upright', 375, 667, (20,0,0,0), 'phone', 1, 'SG', 'smallest iPhone that runs iOS 16 and iOS 27'),
 ('iPhone SE 3 / iPhone 8 sideways', 667, 375, (0,0,0,0), 'phone', 1, 'SG', ''),
 ('iPhone 8 Plus upright', 414, 736, None, 'phone', 1, 'IOSREF', 'insets not read'),
 ('iPhone 13 mini upright', 375, 812, None, 'phone', 1, 'IOSREF', 'Obelisk says 360x780; insets not read'),
 ('iPhone 16e / 17e upright', 390, 844, (47,34,0,0), 'phone', 1, 'SG', ''),
 ('iPhone 16e / 17e sideways', 844, 390, (0,20,47,47), 'phone', 1, 'SG', ''),
 ('iPhone 16 upright (reference)', 393, 852, (59,34,0,0), 'phone', 1, 'SG', 'the plan reference'),
 ('iPhone 16 sideways (reference)', 852, 393, (0,20,59,59), 'phone', 1, 'SG', 'Use Your Loaf says bottom 21'),
 ('iPhone 17 / 18 Pro upright', 402, 874, (62,34,0,0), 'phone', 1, 'UYL', ''),
 ('iPhone 17 / 18 Pro sideways', 874, 402, (20,20,62,62), 'phone', 1, 'UYL', 'iOS 26: top 20 sideways'),
 ('iPhone Air upright', 420, 912, (68,34,0,0), 'phone', 1, 'SG', ''),
 ('iPhone Air sideways', 912, 420, (0,20,68,68), 'phone', 1, 'SG', ''),
 ('iPhone 16 Plus upright', 430, 932, (59,34,0,0), 'phone', 1, 'UYL', 'largest iPhone size class that iOS 16 runs (14 Pro Max)'),
 ('iPhone 17 / 18 Pro Max upright', 440, 956, (62,34,0,0), 'phone', 1, 'SG', 'largest current'),
 ('iPhone 17 / 18 Pro Max sideways', 956, 440, (0,20,62,62), 'phone', 1, 'SG', ''),
 ('iPhone 11 / XR upright', 414, 896, None, 'phone', 1, 'SC', '12.29% of mobile; insets not read'),
 ('iPhone 16, Larger Text zoom, upright', 320, 694, None, 'phone', 1, 'DA', '320 px wide is 7.0% of mobile web'),
 ('iPhone Duo cover upright', 466, 678, (0,34,0,84), 'fold', 1, 'SG', 'iOS 27.1'),
 ('iPhone Duo cover sideways', 678, 466, (0,34,84,0), 'fold', 1, 'SG', ''),
 ('iPhone Duo inner upright', 669, 951, (82,34,0,0), 'fold', 1, 'SG', ''),
 ('iPhone Duo inner sideways', 951, 669, (0,34,0,84), 'fold', 1, 'SG', 'natural pose'),
 ('Android 360x800 upright', 360, 800, None, 'phone', 1, 'SC', '9.19% of mobile; insets not stated'),
 ('Android 360x800 sideways', 800, 360, None, 'phone', 1, 'SC', 'insets not stated'),
 ('Android 360x780 upright', 360, 780, (45.33,24,0,0), 'phone', 1, 'SG', '3.03% of mobile; bars shown'),
 ('Android 360x780 sideways', 780, 360, (24,24,45.33,0), 'phone', 1, 'SG', 'bars shown'),
 ('Android 384x832 upright', 384, 832, None, 'phone', 1, 'SC', '6.61% of mobile'),
 ('Android 384x854 upright', 384, 854, None, 'phone', 1, 'TASK', ''),
 ('Android 393x873 upright', 393, 873, None, 'phone', 1, 'SC', '3.91% of mobile'),
 ('Pixel 8 (412x915) upright', 411.43, 914.29, (50.29,24,0,0), 'phone', 1, 'SG', '412x915 4.26% per Kobiton'),
 ('Pixel 8 (412x915) sideways', 914.29, 411.43, (28.19,24,50.29,0), 'phone', 1, 'SG', ''),
 ('Phone 412x915 in 50/50 split, upright', 412, 457, None, 'phone', 1, 'CALC', 'Tier 3 names 50/50 split'),
 ('Pixel Fold cover upright', 411.43, 796.95, (41.9,24,0,0), 'fold', 1, 'SG', ''),
 ('Pixel Fold inner (wide)', 841.14, 700.95, (28.19,32,0,0), 'fold', 1, 'SG', ''),
 ('Pixel Fold inner turned (tall)', 700.95, 841.14, (28.19,32,0,0), 'fold', 1, 'MOD', ''),
 ('Pixel 9 Pro Fold cover upright', 443.08, 994.46, (62.36,24.21,0,0), 'fold', 1, 'SG', ''),
 ('Pixel 9 Pro Fold inner (tall by 31)', 851.69, 882.87, (55.79,32,0,0), 'fold', 1, 'SG', 'near square'),
 ('Pixel 9 Pro Fold inner turned', 882.87, 851.69, (55.79,32,0,0), 'fold', 1, 'SG', 'near square; insets taken as the same'),
 ('Galaxy Z Fold7 cover upright', 411.43, 960, None, 'fold', 1, 'WI', ''),
 ('Galaxy Z Fold7 inner (tall)', 749.71, 832, None, 'fold', 1, 'WI', ''),
 ('Galaxy Z Fold7 inner turned', 832, 749.71, None, 'fold', 1, 'WI', ''),
 ('Galaxy Z Fold8 cover upright', 475, 751, None, 'fold', 1, 'FOLIO', '10:16 cover'),
 ('Galaxy Z Fold8 cover sideways', 751, 475, None, 'fold', 1, 'FOLIO', '16:10; Tier 3 asks for it'),
 ('Galaxy Z Fold8 inner (wide)', 932, 704, None, 'fold', 1, 'FOLIO', '4:3'),
 ('Galaxy Z Fold8 inner turned', 704, 932, None, 'fold', 1, 'FOLIO', '3:4; Tier 3 allows letterbox'),
 ('Android test fold 1:1 inner', 802, 802, None, 'fold', 1, 'AND', 'the store test shape'),
 ('1:1 fold in 50/50 split', 401, 802, None, 'fold', 1, 'CALC', ''),
 ('iPad mini (A17 Pro) sideways', 1133, 744, (32,20,0,0), 'tablet', 1, 'SG', ''),
 ('iPad mini (A17 Pro) upright', 744, 1133, (32,20,0,0), 'tablet', 1, 'SG', ''),
 ('iPad 9.7 sideways (reference)', 1024, 768, None, 'tablet', 1, 'OB', 'the plan reference; insets not stated'),
 ('iPad 9.7 upright', 768, 1024, None, 'tablet', 1, 'OB', '7.39% of tablets (Oct)'),
 ('iPad (A16) / Air 11 sideways', 1180, 820, (32,20,0,0), 'tablet', 1, 'SG', ''),
 ('iPad (A16) / Air 11 upright', 820, 1180, (32,20,0,0), 'tablet', 1, 'SG', ''),
 ('iPad Pro 11 (M5) sideways', 1210, 834, (32,20,0,0), 'tablet', 1, 'SG', ''),
 ('iPad Pro 13 (M5) sideways', 1376, 1032, (32,20,0,0), 'tablet', 1, 'SG', ''),
 ('iPad Pro 13 (M5) upright', 1032, 1376, (32,20,0,0), 'tablet', 1, 'SG', ''),
 ('iPad Pro 13 half window (sideways device)', 688, 1032, (32,20,0,0), 'tablet', 1, 'CALC', ''),
 ('iPad Pro 13 third window', 459, 1032, (32,20,0,0), 'tablet', 1, 'CALC', ''),
 ('iPad Pro 13 two thirds window', 917, 1032, (32,20,0,0), 'tablet', 1, 'CALC', ''),
 ('iPad Air 11 half window (sideways device)', 590, 820, (32,20,0,0), 'tablet', 1, 'CALC', ''),
 ('iPad window 500 wide (Apple example least)', 500, 820, (32,20,0,0), 'tablet', 1, 'CALC', 'TN3192 example: preferred minimum width 500'),
 ('Pixel Tablet sideways', 1280, 800, (24,32,0,0), 'tablet', 1, 'SG', '1280x800 7.96% of tablets (Oct)'),
 ('Pixel Tablet / Galaxy Tab S9 upright', 800, 1280, (24,32,0,0), 'tablet', 1, 'MOD', '800x1280 7.89% of tablets (Oct)'),
 ('Pixel Tablet 50/50 split (sideways device)', 640, 800, (24,32,0,0), 'tablet', 1, 'CALC', ''),
 ('Safari iPhone 16, bars shown', 393, 699, None, 'webphone', 1, 'DIF', 'first load'),
 ('Browser iPhone 15, Playwright viewport', 393, 659, None, 'webphone', 1, 'CURL', ''),
 ('Safari iPhone 16 Pro, toolbar shown', 402, 718, None, 'webphone', 1, 'BP', '754 when collapsed'),
 ('Safari iPhone Duo inner', 951, 589, None, 'webphone', 1, 'DIF', 'read off simulator pictures there'),
 ('Computer 800x600', 800, 600, None, 'computer', 0, 'SC', '8.85% of desktop in Oct, gone from the Nov top six'),
 ('Computer 1024x768', 1024, 768, None, 'computer', 0, 'TASK', ''),
 ('Computer 1280x720', 1280, 720, None, 'computer', 0, 'SC', '4.56%'),
 ('Steam Deck 1280x800', 1280, 800, None, 'computer', 0, 'VALVE', ''),
 ('Computer 1366x768', 1366, 768, None, 'computer', 0, 'SC', '7.16%'),
 ('Computer 1440x900', 1440, 900, None, 'computer', 0, 'TASK', ''),
 ('Computer 1536x864', 1536, 864, None, 'computer', 0, 'SC', '8.89%'),
 ('Computer 1280x1200', 1280, 1200, None, 'computer', 0, 'SC', '4.43%'),
 ('Computer 1920x1080 (reference)', 1920, 1080, None, 'computer', 0, 'SC', '32.21%'),
 ('Computer 2560x1440', 2560, 1440, None, 'computer', 0, 'SC', '3.79% in Oct'),
 ('Computer 2560x1600', 2560, 1600, None, 'computer', 0, 'SC', '3.67%'),
 ('Computer 3440x1440', 3440, 1440, None, 'computer', 0, 'TASK', ''),
 ('Computer 3840x2160', 3840, 2160, None, 'computer', 0, 'TASK', ''),
]

def safe_box(fam, w, h, ins):
    t, b, l, r = ins or (0, 0, 0, 0)
    if fam == 'upright_phone':  T, B, L, R = max(t + 1, 16), max(b, 16), max(l, 16), max(r, 16)
    elif fam == 'sideways_phone': T, B, L, R = max(t, 12), max(b, 24), max(l, 16), max(r, 16)
    elif fam == 'ipad': T, B, L, R = max(t, 32), max(b, 25), max(l, 10), max(r, 10)
    else: T = B = L = R = 0
    return w - L - R, h - T - B, (T, B, L, R)

def fit(fam, w, h, ins):
    sw, sh, edges = safe_box(fam, w, h, ins)
    return min(sw / REF[fam][2], sh / REF[fam][3]), sw, sh, edges

# ---- which layout a window gets -------------------------------------------------
def fam_shape(w, h, kind, touch, ins=None):   # PROPOSAL: by the window's shape and size, never by the device
    if not touch: return 'computer'
    if w >= h and fit('ipad', w, h, ins)[0] >= 0.999: return 'ipad'      # the ipad layout only where it fits at scale 1 or more (1024 x 768 with plain insets)
    return 'sideways_phone' if w >= h else 'upright_phone'
def fam_size_class(w, h, kind, touch):     # the Android breakpoints: ipad from 840 wide and 600 high
    if not touch: return 'computer'
    if w >= h and w >= 840 and h >= 600: return 'ipad'
    return 'sideways_phone' if w >= h else 'upright_phone'
def fam_device(w, h, kind, touch):         # by platform or device: an iPad or a tablet always gets ipad
    if not touch: return 'computer'
    if kind == 'tablet': return 'ipad'
    return 'sideways_phone' if w >= h else 'upright_phone'
def fam_aspect(w, h, kind, touch):         # nearest reference shape (log scale): cuts at 0.82 and 1.70
    if not touch: return 'computer'
    a = w / h
    return 'upright_phone' if a < 0.82 else ('ipad' if a < 1.70 else 'sideways_phone')
def fam_best(w, h, kind, touch, ins):      # the family whose fit scale stands highest over its own least
    if not touch: return 'computer'
    return max(('upright_phone', 'sideways_phone', 'ipad'), key=lambda f: fit(f, w, h, ins)[0] / LEAST[f])

def text_floor(fam, kind): return 16 if (kind == 'tablet' and fam != 'computer') else REF[fam][4]

def row(rule, fam, w, h, ins, kind):
    rw, rh, bw, bh, txt, tch = REF[fam]
    raw, sw, sh, edges = fit(fam, w, h, ins)
    under = False
    if rule == 'R1 safe free': s = raw
    elif rule == 'R1 full free': s = min(w / rw, h / rh)
    elif rule == 'R1 safe cap 1 on phones': s = min(1, raw) if 'phone' in fam else raw
    elif rule == 'R1 safe least and most': s = max(LEAST[fam], min(raw, MOST[fam] or raw)); under = raw < LEAST[fam]
    elif rule == 'R2 fixed sizes': s = 1.0
    elif rule == 'R3 mixed':                       # computer and ipad: R1 safe free. phones: sizes fixed, side margins may drop to 8 pt
        if 'phone' in fam:
            s = 1.0
            if fam == 'upright_phone' and sw < bw:            # the narrow phone exception: side margins 16 -> 8, sizes stay
                l, r = (ins or (0, 0, 0, 0))[2:]
                sw = min(bw, w - max(l, 8) - max(r, 8))
        else: s = raw
    elif rule == 'R4 with the LR302 cap':          # the PROPOSAL, but no scaling up on a phone-size window (short side under 600)
        s = min(raw, 1.0) if min(w, h) < 600 else min(raw, MOST[fam] or raw); under = raw < LEAST[fam]
    elif rule == 'R4 PROPOSAL':                    # shape family, safe fit, the formula runs on under the least (nothing is cut)
        s = min(raw, MOST[fam] or raw); under = raw < LEAST[fam]
    need_w, need_h = bw * s, bh * s
    free_w, free_h = sw - need_w, sh - need_h
    clash = ''
    if rule == 'R1 full free':                     # the box is laid at ref inset x s from each edge; does that clear this window's own edges?
        ri = REF_INSET[fam]; worst = max(e - i * s for e, i in zip(edges, ri))
        free_w = free_h = float('nan')
        if worst > 0.5: clash = f'box edge {worst:.0f} inside the unsafe band'
    t_pt, c_pt = txt * s, tch * s
    flags = []
    if t_pt < text_floor(fam, kind) - 0.05: flags.append('TEXT')
    if fam != 'computer' and c_pt < 47.95: flags.append('TOUCH')
    if fam != 'computer' and (t_pt < 10.95 or c_pt < 43.95): flags.append('UNDER-APPLE')   # HIG games: 11 pt least text, 44 pt default button
    if rule != 'R1 full free' and (free_w < -0.5 or free_h < -0.5): flags.append('NOFIT')
    if clash: flags.append('NOFIT')
    if under: flags.append('UNDER-LEAST')
    return dict(rule=rule, family=fam, s=s, text=t_pt, touch=c_pt, free_w=free_w, free_h=free_h, flags=' '.join(flags), clash=clash)

RULES = ['R1 safe free', 'R1 full free', 'R1 safe cap 1 on phones', 'R1 safe least and most', 'R2 fixed sizes', 'R3 mixed', 'R4 PROPOSAL', 'R4 with the LR302 cap']
out = []; fams = []
for name, w, h, ins, kind, touch, src, note in W:
    fA = fam_shape(w, h, kind, touch, ins); fE = fam_size_class(w, h, kind, touch); fB = fam_device(w, h, kind, touch); fC = fam_aspect(w, h, kind, touch); fD = fam_best(w, h, kind, touch, ins)
    fits = {f: fit(f, w, h, ins)[0] for f in (('upright_phone', 'sideways_phone', 'ipad') if touch else ('computer',))}
    fams.append((name, w, h, ins, kind, src, note, fA, fB, fC, fD, fits, fE))
    for r in RULES:
        d = row(r, fA, w, h, ins, kind); d.update(window=name, W=w, H=h, insets='/'.join(f'{x:g}' for x in ins) if ins else 'none', kind=kind, source=SRC[src], note=note)
        out.append(d)
    if fE != fA:
        d = row('R1 safe free', fE, w, h, ins, kind); d['rule'] = 'R1 safe free, family by size class'
        d.update(window=name, W=w, H=h, insets='/'.join(f'{x:g}' for x in ins) if ins else 'none', kind=kind, source=SRC[src], note=note); out.append(d)
    if fB != fA:                                   # what the device rule would do under the plain fit
        d = row('R1 safe free', fB, w, h, ins, kind); d['rule'] = 'R1 safe free, family by device'
        d.update(window=name, W=w, H=h, insets='/'.join(f'{x:g}' for x in ins) if ins else 'none', kind=kind, source=SRC[src], note=note); out.append(d)

cols = ['window', 'W', 'H', 'insets', 'kind', 'rule', 'family', 's', 'text', 'touch', 'free_w', 'free_h', 'flags', 'clash', 'source', 'note']
with open('windows_table.tsv', 'w', newline='') as f:
    wr = csv.writer(f, delimiter='\t'); wr.writerow(cols)
    for d in out: wr.writerow([f'{d[c]:.3f}' if c == 's' else (f'{d[c]:.1f}' if isinstance(d[c], float) else d[c]) for c in cols])

short = {'upright_phone': 'upright', 'sideways_phone': 'sideways', 'ipad': 'ipad', 'computer': 'computer'}
L = ['# Window table (made by windows.py; do not edit by hand)', '',
     f'{len(W)} windows. Units: pt (iOS), dp (Android), CSS px (web), px (computer). INS = top/bottom/left/right system insets as a page states them, none = not stated, taken as 0.',
     'Fit = min(safe width / box width, safe height / box height) for each touch family. Text and touch are the smallest text (12, 12, 16, 26) and the smallest touch side (48; computer click side 67 px) times the scale.',
     'Flags: TEXT = under the plan floor (12 phone layouts, 16 on a tablet, 26 px computer); TOUCH = under 48 pt; UNDER-APPLE = text under 11 pt or touch under 44 pt; NOFIT = the layout box does not fit; UNDER-LEAST = under the proposed least scale.', '',
     '## 1. Which layout each window gets, and how each layout would fit', '',
     '| Window | Size | INS | fit upright | fit sideways | fit ipad | by shape (PROPOSAL) | by size class (840 x 600) | by device | by nearest aspect | by best fit |', '|---|---|---|---|---|---|---|---|---|---|---|']
for name, w, h, ins, kind, src, note, fA, fB, fC, fD, fits, fE in fams:
    g = lambda f: f'{fits[f]:.2f}' if f in fits else ''
    L.append(f"| {name} | {w:g} x {h:g} | {'/'.join(f'{x:g}' for x in ins) if ins else 'none'} | {g('upright_phone')} | {g('sideways_phone')} | {g('ipad')} | {short[fA]} | {short[fE]} | {short[fB]} | {short[fC]} | {short[fD]} |")
for r in RULES:
    L += ['', f'## {r} (family by shape)', '', '| Window | Layout | Scale | Text | Touch | Free W | Free H | Flags |', '|---|---|---|---|---|---|---|---|']
    for d in out:
        if d['rule'] != r: continue
        fw = '' if d['free_w'] != d['free_w'] else f"{d['free_w']:.0f}"; fh = '' if d['free_h'] != d['free_h'] else f"{d['free_h']:.0f}"
        L.append(f"| {d['window']} | {short[d['family']]} | {d['s']:.3f} | {d['text']:.1f} | {d['touch']:.1f} | {fw} | {fh} | {d['flags']} {d['clash']} |")
L += ['', '## Counts', '', '| Rule | TEXT | TOUCH | UNDER-APPLE | NOFIT | UNDER-LEAST | clean windows |', '|---|---|---|---|---|---|---|']
names = RULES + ['R1 safe free, family by size class', 'R1 safe free, family by device']
for r in names:
    rs = [d for d in out if d['rule'] == r]; c = lambda k: sum(1 for d in rs if k in d['flags'].split())
    L.append(f"| {r} | {c('TEXT')} | {c('TOUCH')} | {c('UNDER-APPLE')} | {c('NOFIT')} | {c('UNDER-LEAST')} | {sum(1 for d in rs if not d['flags'])} of {len(rs)} |")
open('windows_summary.md', 'w').write('\n'.join(L) + '\n')
print('\n'.join(L[-len(names) - 3:]))
