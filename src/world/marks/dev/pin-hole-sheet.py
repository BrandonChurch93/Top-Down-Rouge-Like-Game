"""The sheet of THE PIN HOLES IN THE REST OF A CUT EDGE LINE, BEFORE beside AFTER, at true size and enlarged
(the lead's order of Dec 8, 2026, 10:46 PM MT, row O2186: "a sheet at true size before beside after, looked at
by you"; MARKS 178), at three places a window: over a weapon's look, over bare ground, and where the pale and
the dark line change places with the cure.
    python3 -B src/world/marks/dev/pin-hole-sheet.py --dir <folder> --out "<file with WxH>.png"
        [--names stored,wide,phoneUpright] [--before main] [--after b] [--after-word "AFTER (...)"]
WHAT IT READS, AND WHERE THAT COMES FROM (said plainly: NOT from this repository alone). <folder> holds
rows-<tag>-<name>.json and pics/<tag>-<name>-<step>-{full,whole}.png, written by a SCRATCH measuring page
that is in no sha (out/work/marks/m178r/, git ignores out/): the scene builder's measuring page of his row
O1693 (out/work/scene/vane/o1693/) with one word more of mine (`m178`), driven over his rides of Castellan
Vane's sweep (LA1.10) by a scratch script that serves the page another edge-fade.ts in the tree's place
(<tag>: `main` = main's file; `b` = the cure). For each warning step the page reads from the DRAWN picture,
never from the state: the still as built (`full`), the still with no box answered (`whole`), the edges'
listing alone as built and with no box answered; and it lists, farther than 60 px from the body's grown
box, the pixels the listing with no box lays and the listing as built leaves (HOLES) and those it lays in
the other line's colour (CHANGED PLACES). HELD: a still is one step of a ride, the picture drawn once.
A software GPU (SwiftShader); a real GPU is UNKNOWN.
No pixel of a still is blended: true size is the still's own pixels, enlarged is each pixel a square of TIMES.
THE PLACES are picked by count, not by eye, among the steps pictures were taken of:
  a weapon's look: the cut with the most far holes of the BEFORE listing that are SEEN (the still differs
    there from the still with no box answered: something other than the ground's own line shows through);
  bare ground: the true-size cut with the most far holes of the BEFORE listing and NO pixel in which the
    BEFORE still differs from the still with no box answered (the ground's own line shows through every
    hole);
  changed places: the cut with the most far pixels the AFTER listing lays in the other line's colour.
IT STOPS unless BEFORE and AFTER are stills of ONE scene at every step pictured (the same region, the same
box of the body, the same place of the mark's apex).
The numbers here are the sheet's own and none is a number of the game."""
import argparse, json, os, textwrap
import numpy as np
from PIL import Image, ImageDraw, ImageFont
OUT = ''
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
INK, DIM, BACK = (236, 236, 236), (170, 170, 170), (22, 22, 26)
WINDOWS = {"wide": "the computer", "phoneUpright": "the upright phone", "stored": "the iPad (the stored ride)"}
WORDS = {}
TW, TH = 200, 150      # the true-size cut
EW, EH, TIMES = 48, 36, 8  # the enlarged cut: the middle of the true one
GAP = 12
SEEN = 8
def rows(tag, name): return json.load(open(f'{OUT}/rows-{tag}-{name}.json'))
def pic(tag, name, step, k): return np.array(Image.open(f'{OUT}/pics/{tag}-{name}-{step}-{k}.png').convert('RGB'))
def differ(a, b): return np.abs(a.astype(int) - b.astype(int)).max(axis=2)
def best(mask, veto, w, h):
    """The middle of the w by h cut that holds the most pixels of `mask` and none of `veto`, and how many."""
    H, W = mask.shape
    def integ(m):
        s = np.zeros((H + 1, W + 1), dtype=np.int64); s[1:, 1:] = m.astype(np.int64).cumsum(0).cumsum(1); return s
    def box(s): return s[h:, w:] - s[:-h, w:] - s[h:, :-w] + s[:-h, :-w]
    n = box(integ(mask))
    if veto is not None: n = np.where(box(integ(veto)) > 0, -1, n)
    j, i = np.unravel_index(np.argmax(n), n.shape)
    got = int(n[j, i])
    if got > 0 and veto is None:
        # Set about the middle of the pixels it holds (the same count or the first cut stands).
        ys, xs = np.nonzero(mask[j:j + h, i:i + w]); i2 = int(min(max(i + round(xs.mean()) - w // 2, 0), W - w)); j2 = int(min(max(j + round(ys.mean()) - h // 2, 0), H - h))
        if int(n[j2, i2]) == got: i, j = i2, j2
    return int(i + w // 2), int(j + h // 2), got
def cut(a, cx, cy, w, h):
    x0 = max(0, min(a.shape[1] - w, cx - w // 2)); y0 = max(0, min(a.shape[0] - h, cy - h // 2))
    return a[y0:y0 + h, x0:x0 + w], x0, y0
def main():
    global OUT
    ap = argparse.ArgumentParser(); ap.add_argument('--dir', required=True); ap.add_argument('--out', required=True); ap.add_argument('--names', default='stored,wide,phoneUpright')
    ap.add_argument('--before', default='main'); ap.add_argument('--after', default='b'); ap.add_argument('--before-word', default='BEFORE (main)'); ap.add_argument('--after-word', default='AFTER (the cure)')
    ap.add_argument('--said', default="AFTER = a whole stretch of a cut straight piece laid as broad as its piece came (the lead's ruling of Dec 9, 2026, 12:32 AM MT).")
    a = ap.parse_args()
    OUT = a.dir.rstrip('/')
    after = [a.after]; tags = [a.before] + after
    WORDS[a.before] = a.before_word; WORDS[a.after] = a.after_word
    f = ImageFont.truetype(FONT, 13); fb = ImageFont.truetype(BOLD, 15); fh = ImageFont.truetype(BOLD, 19)
    blocks = []
    for name in a.names.split(','):
        R = {t: rows(t, name) for t in tags}
        by = {t: {r['step']: r for r in R[t]['rows']} for t in tags}
        have = sorted({int(p.split('-')[2]) for p in os.listdir(f'{OUT}/pics') if p.startswith(f'{tags[0]}-{name}-') and p.endswith('-full.png')})
        have = [s for s in have if all(os.path.exists(f'{OUT}/pics/{t}-{name}-{s}-full.png') for t in tags)]
        W = R[tags[0]]['width']
        S = {}
        for step in have:
            rm = by[tags[0]][step]
            for t in after: assert by[t][step]['region'] == rm['region'] and by[t][step]['thisBox'] == rm['thisBox'] and by[t][step]['apex'] == rm['apex'], f'{name} {step}: the stills are not one scene'
            r = rm['region']
            P = {t: {k: pic(t, name, step, k) for k in ['full', 'whole']} for t in tags}
            shape = P[tags[0]]['full'].shape[:2]
            def mask(lst):
                m = np.zeros(shape, dtype=bool)
                for v in lst:
                    v = abs(v); x, y = v % W - r['x'], v // W - r['y']
                    if 0 <= x < shape[1] and 0 <= y < shape[0]: m[y, x] = True
                return m
            S[step] = dict(r=r, P=P, holes={t: mask(by[t][step]['farHoles']) for t in tags}, swapped={t: mask(by[t][step]['farSwapped']) for t in tags},
                           off={t: differ(P[t]['full'], P[t]['whole']) >= SEEN for t in tags})
        picks = []
        cand = [(best(S[s]['holes'][tags[0]] & S[s]['off'][tags[0]], None, EW, EH), s) for s in have]
        (cx, cy, n), s = max(cand, key=lambda c: c[0][2]); picks.append(("over a weapon's look", s, cx, cy, f"{n} seen holes of the BEFORE listing in the cut"))
        cand = []
        for s in have:
            bx, by_, n = best(S[s]['holes'][tags[0]], S[s]['off'][tags[0]], TW, TH)
            cand.append(((bx, by_, n), s))
        (cx, cy, n), s = max(cand, key=lambda c: c[0][2])
        if n > 0:
            sub, x0, y0 = cut(S[s]['holes'][tags[0]], cx, cy, TW, TH); bx, by_, n2 = best(sub, None, EW, EH)
            picks.append(("over bare ground", s, x0 + bx, y0 + by_, f"{n} holes of the BEFORE listing in the true-size cut and no pixel of the BEFORE still off the still with no box answered"))
        else: picks.append(("over bare ground: NO SUCH CUT among the steps pictured (every cut with a hole has a seen pixel); the cut with the most unseen holes", s, *best(S[s]['holes'][tags[0]] & ~S[s]['off'][tags[0]], None, EW, EH)[:2], "none clean"))
        cand = [(best(S[s]['swapped'][after[0]], None, EW, EH), s) for s in have]
        (cx, cy, n), s = max(cand, key=lambda c: c[0][2])
        if n > 0: picks.append(("where the pale and the dark line change places with the cure", s, cx, cy, f"{n} such pixels in the cut"))
        for place, step, cx, cy, why in picks:
            d = S[step]; tiles = []
            for t in tags:
                c, _, _ = cut(d['P'][t]['full'], cx, cy, TW, TH); tiles.append((Image.fromarray(c), f'{WORDS[t]}, true size'))
            for t, k, words in [(t, 'full', WORDS[t]) for t in tags] + [(after[0], 'whole', 'NO BOX ANSWERED')]:
                c, x0, y0 = cut(d['P'][t][k], cx, cy, EW, EH)
                tiles.append((Image.fromarray(c).resize((EW * TIMES, EH * TIMES), Image.NEAREST), f'{words}, x{TIMES}'))
            sl = (slice(y0, y0 + EH), slice(x0, x0 + EW))
            cap = [f"picked: {why}. The enlarged cut: {EW} by {EH} px, the middle of the true one, at {d['r']['x'] + x0},{d['r']['y'] + y0} of the window."]
            cap.append("In it: " + "; ".join(f"{WORDS[t]}: holes of the listing {int(d['holes'][t][sl].sum())}, changed places {int(d['swapped'][t][sl].sum())}, px of the still off the still with no box answered {int(d['off'][t][sl].sum())}" for t in tags)
                       + "; " + "; ".join(f"BEFORE differs from {WORDS[t]} in {int((differ(d['P'][tags[0]]['full'], d['P'][t]['full']) >= SEEN)[sl].sum())} px" for t in after))
            cap = [l for c in cap for l in textwrap.wrap(c, (GAP + 2 * (TW + GAP) + (len(tags) + 1) * (EW * TIMES + GAP) - 2 * GAP) // 7)]
            blocks.append((f"{WINDOWS[name]}, {R[tags[0]]['width']}x{R[tags[0]]['height']}, step {step}: {place}", tiles, cap))
    width = GAP + sum(t[0].width + GAP for t in blocks[0][1])
    said = textwrap.wrap("HELD stills of the scene builder's measuring page on his rides (a software GPU, no built site). " + a.said + " True size = the still's own pixels; enlarged = each pixel a square; none blended.", (width - 2 * GAP) // 7)
    top = 44 + 18 * len(said) + 10
    height = top + sum(28 + 20 + max(t[0].height for t in b[1]) + 6 + 18 * len(b[2]) + GAP for b in blocks)
    sheet = Image.new('RGB', (width, height), BACK); dr = ImageDraw.Draw(sheet)
    dr.text((GAP, 10), "THE PIN HOLES IN THE REST OF A CUT EDGE LINE (Castellan Vane's sweep, LA1.10): BEFORE beside AFTER", font=fh, fill=INK)
    for i, line in enumerate(said): dr.text((GAP, 40 + 18 * i), line, font=f, fill=DIM)
    y = top
    for title, tiles, cap in blocks:
        dr.text((GAP, y), title, font=fb, fill=INK); y += 28
        x = GAP
        for im, words in tiles:
            dr.text((x, y), words, font=f, fill=DIM); sheet.paste(im, (x, y + 20)); x += im.width + GAP
        y += 20 + max(t[0].height for t in tiles) + 6
        for line in cap: dr.text((GAP, y), line, font=f, fill=DIM); y += 18
        y += GAP
    sheet.save(a.out)
    print(f'{a.out}: {sheet.width}x{sheet.height}')
    for title, _, cap in blocks: print(' ', title); [print('     ', c) for c in cap]
main()
