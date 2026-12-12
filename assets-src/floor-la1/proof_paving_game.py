#!/usr/bin/env python3
"""assets-src/floor-la1/proof_paving_game.py: ONE STILL OF THE RUNNING GAME AT THE PAVING, AT TRUE SIZE AND ENLARGED
(row O2869 of work/OWED.md; the lead's fb72 (3) of Dec 12, 2026: "when the pack is made anew, one still of the running
game at the paving, at true size and enlarged, comes to the keeper and to me").

  python3 assets-src/floor-la1/proof_paving_game.py <the folder of the stills> <the full sha of the head they were made on>

THE STILLS ARE THE GAME'S OWN PICTURE (tests/world/floors/dev/game-still.mjs: the real game through window.showcase, the
page from the source, the packs from the folder its FACTS.json names), made by the call FACTS.json holds in `made`.
This script draws nothing of the floor: it cuts the stills. It reads where each lot of paving lies from the lots' record
(tests/world/floors/lots.json, held by lots.test.ts) and from the view FACTS.json gives, ASSERTS that the lots it shows
lie wholly in the picture and clear of the knight, and lays the shown lots at the still's own px and enlarged, each px
laid whole, not smoothed. The whole still of the true window goes beside the sheet as a picture of its own (a JPG at the
still's own px: on the sheet it carried the page past the 3,000,000 B of a proof picture). It writes
proof/paving-game-sheet.json. The stills are not in the tree: the record holds the call that makes them, the head and
each still's sha256, and the script stops where a still is not the one FACTS.json names.
PAVING_GAME_OUT, PAVING_GAME_HERE: another folder to write to and to stand in, for a trial outside the tree."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
from PIL import Image, ImageDraw

HERE = os.environ.get('PAVING_GAME_HERE') or os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
import proof35 as p35      # noqa: E402

MARK = 'the paving in the running game'
RECORD = 'paving-game-sheet.json'
LEVEL = 'LA1.3'
TRUE, WIDE = 'ipad', 'phoneSideways'   # the window whose start view draws the tile at its file's px, and the other window ridden
SHOWN = (22, 92, 101)             # lot 22 showed the fault where two pieces meet (proof/lot-end-sheet.json); lot 92 holds paving_c_p3, the piece of the first fault; lot 101 holds paving_a_p1 and paving_a_p5, two of the six pieces whose boxes the cure moved
WIDE_SHOWN = (22,)                # of them, the lots shown in the other window too (all three carried the page past the 3,000,000 B of a proof picture)
EDGE = 20                         # px of the field round a shown lot
TIMES = 6                         # the enlarged panels: each px laid so many times each way
CLEAR_L = 1.0                     # a shown lot's box keeps so far from the knight's place, in L (the scene's own measure of him is not read)
RING = (255, 40, 200)             # the boxes of the shown lots on the small plan of the still
WHOLE_Q = 90                      # the JPEG quality of the whole still beside the sheet
PLAN_W = 1024                     # the plan's width in px (the whole still made smaller, to say where the lots lie)


def sha256(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def boxes(still, lots, row):
    """Each lot of the record as it lies in the still: its px box, by the view the rules held at the picture."""
    v, W, H = still['view'], still['width'], still['height']
    per = W / v['w']
    assert abs(per - H / v['h']) < 0.02, ('the view is not square in px', per, H / v['h'])
    out = []
    for l in lots:
        x0 = (l['x'] - l['wide'] / 2 - (v['x'] - v['w'] / 2)) * per
        y0 = (l['y'] - l['high'] / 2 - (v['y'] - v['h'] / 2)) * per
        x1, y1 = x0 + l['wide'] * per, y0 + l['high'] * per
        whole = x0 >= 0 and y0 >= 0 and x1 <= W and y1 <= H
        out.append({'lot': l['lot'], 'group': l['group'], 'pieces': [p['frame'] for p in row[l['lot']]['parts']], 'at_L': [l['x'], l['y']],
                    'px': [round(x0), round(y0), round(x1), round(y1)], 'wholly_in_the_picture': whole, 'mirrored': l['mirrored']})
    return per, out


def main():
    stills_dir, head = sys.argv[1], sys.argv[2]
    assert len(head) == 40, 'the full sha of the head'
    facts = json.load(open(os.path.join(stills_dir, 'FACTS.json')))
    assert facts['level'] == LEVEL and facts['site']['missing'] == [] and facts['site']['packsOfThePagesOwnFolder'] == {}, facts['site']
    lots = json.load(open(os.path.join(ROOT, 'tests/world/floors/lots.json')))['the_courtyards_lots']
    row = json.load(open(os.path.join(ROOT, 'src/world/floors/frames.json')))['lots']['row']
    plain = {s['window']: s for s in facts['stills'] if not s['interface']}
    seen, pics = {}, {}
    for win in (TRUE, WIDE):
        s = plain[win]
        path = os.path.join(stills_dir, s['file'])
        assert sha256(path) == s['sha256'], ('the still is not the one FACTS.json names', s['file'])
        pics[win] = Image.open(path).convert('RGB')
        assert pics[win].size == (s['width'], s['height'])
        per, laid = boxes(s, lots, row)
        seen[win] = {'file': s['file'], 'sha256': s['sha256'], 'size': [s['width'], s['height']], 'tick': s['tick'], 'the_rules_clock_s': s['clockS'], 'the_knight_at_L': [s['rider']['x'], s['rider']['y']],
                     'enemies': s['enemies'], 'view': s['view'], 'px_per_L': round(per, 4), 'lots_wholly_in_the_picture': [b for b in laid if b['wholly_in_the_picture']]}
    t = seen[TRUE]
    by = {b['lot']: b for b in t['lots_wholly_in_the_picture']}
    for n in SHOWN:
        assert n in by, (f'lot {n} does not lie wholly in the picture of the window {TRUE}', sorted(by))
        b, k = by[n], t['the_knight_at_L']
        l = next(x for x in lots if x['lot'] == n and [x['x'], x['y']] == b['at_L'])
        off = max(abs(k[0] - l['x']) - l['wide'] / 2, abs(k[1] - l['y']) - l['high'] / 2)
        assert off >= CLEAR_L, (f'lot {n} lies {off:.2f} L from the knight, under {CLEAR_L}')
        b['from_the_knight_L'] = round(off, 3)

    def cut(win, n, times):
        b = next(x for x in seen[win]['lots_wholly_in_the_picture'] if x['lot'] == n)
        x0, y0, x1, y1 = b['px']
        W, H = pics[win].size
        box = (max(0, x0 - EDGE), max(0, y0 - EDGE), min(W, x1 + EDGE), min(H, y1 + EDGE))
        c = pics[win].crop(box)
        return c if times == 1 else c.resize((c.width * times, c.height * times), Image.NEAREST)

    def plan(win):
        im = pics[win]
        small = im.resize((PLAN_W, round(im.height * PLAN_W / im.width)), Image.LANCZOS)
        dr = ImageDraw.Draw(small)
        f = PLAN_W / im.width
        for b in seen[win]['lots_wholly_in_the_picture']:
            if b['lot'] in SHOWN:
                x0, y0, x1, y1 = b['px']
                dr.rectangle([round((x0 - EDGE) * f), round((y0 - EDGE) * f), round((x1 + EDGE) * f), round((y1 + EDGE) * f)], outline=RING, width=2)
        return small

    words = {n: f"lot {n} of the row ({', '.join(by[n]['pieces'])}{', mirrored' if by[n]['mirrored'] else ''}) at {by[n]['at_L'][0]:.2f}, {by[n]['at_L'][1]:.2f} L, px {by[n]['px'][0]},{by[n]['px'][1]} to {by[n]['px'][2]},{by[n]['px'][3]} of the still" for n in SHOWN}
    wide_has = [n for n in WIDE_SHOWN if any(b['lot'] == n for b in seen[WIDE]['lots_wholly_in_the_picture'])]
    blocks = [
        (f"WHERE THE SHOWN LOTS LIE: the whole still of the window {TRUE} made smaller ({PLAN_W} px wide; pink: the boxes cut below)", [[
            (f"the still {t['file']}, {t['size'][0]} by {t['size'][1]} px, made smaller: for the place alone, not for the paint", plan(TRUE), []),
        ]]),
        (f"THE SHOWN LOTS AT TRUE SIZE (the still's own px) AND AT {TIMES * 100} PERCENT (each px laid {TIMES} by {TIMES}, not smoothed), with {EDGE} px of the field around", [
            [(f"{words[n]}: TRUE SIZE", cut(TRUE, n, 1), []), (f"the same px at {TIMES * 100} PERCENT", cut(TRUE, n, TIMES), [])] for n in SHOWN
        ]),
    ]
    if wide_has:
        blocks.append((f"THE SAME TICK IN THE WINDOW {WIDE} ({seen[WIDE]['px_per_L']} px a length): the shown lots that lie wholly in its picture, true size and {TIMES * 100} percent", [
            [(f"lot {n}: TRUE SIZE", cut(WIDE, n, 1), []), (f"lot {n} at {TIMES * 100} PERCENT", cut(WIDE, n, TIMES), [])] for n in wide_has
        ]))
    proof = os.environ.get('PAVING_GAME_OUT') or os.path.join(HERE, 'proof')
    fault = open(os.path.join(proof, 'paving-game-faults.txt')).read().strip()
    saw = open(os.path.join(proof, 'paving-game-seen.txt')).read().strip()
    numbers = {'made_by': 'assets-src/floor-la1/proof_paving_game.py', 'the_head_of_the_stills': head, 'the_stills_were_made_by': facts['made'], 'seed': facts['seed'], 'level': facts['level'],
               'browser': facts['browser'], 'drawing': facts['drawing'], 'site': facts['site'], 'shown': list(SHOWN), 'shown_in_the_other_window': wide_has, 'edge_px': EDGE, 'times': TIMES, 'windows': seen, 'pages': []}
    legend = [
        ('A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS, AND ITS WHOLE QUESTION', "ONE STILL OF THE RUNNING GAME AT THE PAVING, on the pack of land 1 made anew by the sheets' builder from the pieces as they are cut now (row O2869). "
         "The row's fault was a slab's dark rim that ended in a short straight line: once in a piece's own cut (paving_c_p3) and once where two pieces of a lot meet (five lots of the row, lot 22 among them). "
         "Both were cured on the files and held by tests on the files and on the pack; no one had yet looked at the game itself. THE QUESTION OF THIS SHEET: in the game's own picture, does a slab of these lots still end in such a line?"),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', "NO TAKE WAS MADE FOR THIS SHEET: takes made 0, kept 0. The grass, the paving, the knight and his stroke are generated pictures as the game holds them; the paving's pieces are parted from their groups by script "
         "(assets-src/floor-la1/pieces.py). THIS SHEET DRAWS NOTHING: every panel is a cut of the game's own still, and the pink boxes on the small plan are the script's."),
        ('MEASURED BY THIS SCRIPT, AND WHAT IT DID NOT MEASURE', f"The stills were made on the head {head} by `{facts['made']}`: the page from the source, no built site; the packs from the folder {facts['site']['packsFolder']} "
         f"({', '.join(f'{k} {v} files' for k, v in facts['site']['packsFromTheFolder'].items())}; missing none, asserted); drawing: {facts['drawing']}, browser {facts['browser']}; seed {facts['seed']}, level {facts['level']}. "
         f"AT THE PICTURE (the rules' own state, FACTS.json): tick {t['tick']} ({t['the_rules_clock_s']:.2f} s of the rules' clock), the knight at {t['the_knight_at_L'][0]:.2f}, {t['the_knight_at_L'][1]:.2f} L, {t['enemies']} enemies, the view's zoom {t['view']['zoom']} (the start view), "
         f"{t['px_per_L']} px a length in the window {TRUE}. By the lots' record {len(t['lots_wholly_in_the_picture'])} lots of paving lie wholly in that picture; the shown lots lie wholly in it and {min(by[n]['from_the_knight_L'] for n in SHOWN)} L or more from the knight (asserted). "
         "NOT MEASURED: the length of any end in the still. The game draws a piece larger than its file at the start view (row O1842, open) and smooths it, so the files' px are not the still's px; the ends are measured on the files and on the pack by "
         "tests/world/floors/paving-cut-end.test.ts, paving-lot-end.test.ts and paving-cut-end-pack.test.ts. This sheet is for the eye."),
        ('THE MARGINS', f"TRUE SIZE is the still's own px, nothing resized. An enlarged panel lays each px {TIMES} by {TIMES}, not smoothed, so a line there is the still's line. The small plan is made smaller and says the place alone. "
         "The whole still lies beside this sheet as a JPG at the still's own px. ONE tick of ONE ride on ONE level, the Walled Courtyard's first; the Open Field lays the same lots by the same rule. The drawing is the browser's software drawing, as every still of this build; a phone's own chip may smooth a little differently: UNKNOWN."),
        ('WHAT IS SEEN', saw),
    ]
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. The soft cut is a working look under the guard. "
             "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.")
    p35.OUT = proof
    for old in os.listdir(p35.OUT):
        if MARK in old: os.remove(os.path.join(p35.OUT, old))
    title = f"Dusk Knight - Working - {MARK}, one still on the pack made anew, lots {' and '.join(str(n) for n in SHOWN)} at true size and enlarged"
    p35.page(title, under, legend, blocks, title, numbers)
    whole = f"Dusk Knight - Working - {MARK}, the whole still of the window {TRUE}, the field alone - {t['size'][0]}x{t['size'][1]}.jpg"
    pics[TRUE].save(os.path.join(p35.OUT, whole), quality=WHOLE_Q, subsampling=0)
    assert os.path.getsize(os.path.join(p35.OUT, whole)) < 3_000_000, 'the whole still is too heavy for a proof picture'
    numbers['the_whole_still'] = {'file': whole, 'of': t['file'], 'jpeg_quality': WHOLE_Q, 'bytes': os.path.getsize(os.path.join(p35.OUT, whole))}
    json.dump(numbers, open(os.path.join(p35.OUT, RECORD), 'w'), indent=1)
    print(json.dumps({k: v for k, v in numbers.items() if k != 'windows'}, indent=1))


if __name__ == '__main__':
    main()
