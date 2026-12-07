#!/usr/bin/env python3
"""THE NAME PLATE OF THE BOSS'S BAR WITH A LARGER LIT SHARE AT THE SAME OUTER HEIGHT: AN OFFER ON A SHEET, NOTHING CUT
IN (KIT 104; the lead's order of Dec 7, 2026, 9:17 AM MT: "ONE sheet: the plate as it is, and ONE offer of the same
outer height whose lit flat face holds a name with tails at its size with 2 clear rows over and under it (rows of the
true window); the same name laid in both; computer and iPad at true size; beside the approved picture of the bar
(UI2-1); your own list of faults; what it costs in takes and in megabytes"; and his word of 9:56 AM MT: "the four
windows at true size; a name of one line and, on the upright phone, a name of two lines ...; and a thin line at the
foot of the strip the rules hold, so that I see that nothing of the block reaches under it").

The stills are drawn by the game's painter served from the source (the kit's tool). `<his>` is a folder that holds
the files of src/ by which the third screens helper's head differs from main (read from GitHub with no pack);
`<his+row>` is the same folder with the offer's rows beside the kept plate's (assets-src/ui-kit/lit/other.py):

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/lit/other.py <his> <his+row>
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/lit/lay.py out/work/bp
  T="--trial assets-src/ui-kit/lit/trial.json"; A="boss name plate=plate.boss_name.lit.not_approved"
  for each of: W="--windows wide,ipad,phoneUpright,phoneSideways" M=boss_bar/bar_giant L= LO= AS="--as"
               W="--windows phoneUpright" M=boss_bar/bar_twin L= LO= AS="--as"
               W="--windows phoneUpright" M=boss_bar/bar_dread L="--lay out/work/bp/lay.json" LO="--lay out/work/bp/lay_offer.json" AS= A=
               (the widest name of two lines; a laid layout is answered ahead of --as, so lay_offer.json names the offer's part itself)
  and each of: (words) and (bare: --wordless):
    node tests/world/kit/stills.mjs --source $L $W --out out/work/bp/main/<words|bare> $M
    node tests/world/kit/stills.mjs --source --other <his> $L $W --out out/work/bp/his/<words|bare> $M
    node tests/world/kit/stills.mjs --source $LO $W $T $AS "$A" --out out/work/bp/offer_main/<words|bare> $M
    node tests/world/kit/stills.mjs --source --other <his+row> $LO $W $T $AS "$A" --out out/work/bp/offer/<words|bare> $M
  node tests/world/kit/stills.mjs --source --wordless --windows phoneUpright --out out/work/bp/carried/bare boss_bar/bar_dread
  node assets-src/ui-kit/lit/strip.mjs out/work/bp/strip.json
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_boss_plate_lit.py <UI2-1.png> "<main, short>" "<his head, short>"

THE STATES of each window: MAIN as it is; THE HELPER'S HEAD, the plate grown (a state that is leaving: the lead's
ruling of 9:56 AM); THE OFFER IN MAIN'S OWN CODE (nothing but the picture of the plate changes: the tool's trial, no
moment of the game); THE OFFER UNDER THE HELPER'S RULE (his composer, with the offer's row of lit/edges.json beside
the kept plate's in the tables his rule reads).

IT PROVES BEFORE IT WRITES: the stills of the states differ (px counted); and it measures on each pair of stills (with
the words and without): THE LIT FLAT FACE (the rows about the plate's middle whose light, the middle value of the row
in the name's columns, stands within 4 levels of the face's own: the helper's reading, tests/ui/fit/part-edges.py
FLAT_LEVELS), THE LETTERS (the rows with a px the name makes lighter than the plate by more than LETTER levels), ALL
THE NAME CHANGES (letters, their dark edge and shadow), and THE LOWEST ROW IN WHICH THE STILL DIFFERS FROM MAIN'S
(the foot of what the state moves) against THE FOOT OF THE STRIP THE RULES HOLD (src/ui/hud-top.ts hudTopShare, by
lit/strip.mjs). Reads no clock and no random number. Needs Pillow and numpy.
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402

HERE = Path(__file__).resolve().parent
WORK = ROOT / 'out/work/bp'
SCREEN, PART = 'boss_bar', 'plate.boss_name'
WIDEST = 'Dread Gold-Thief on a Sand Strider'   # STATED by the third screens helper, 9:58 AM MT: the widest of the 11 names of two lines
# (the window's word, the layouts' family, the moment, its kind of bar in src/ui/hud-top.ts, the line of the sheet, the states shown)
CASES = [
    ('wide', 'computer', 'bar_giant', 'bar', 'THE COMPUTER, 1920 x 1080, a name of one line ("Giant Battering Rammer")', ('main', 'his', 'offer_main', 'offer')),
    ('ipad', 'ipad', 'bar_giant', 'bar', 'THE iPAD, 2048 x 1536, a name of one line', ('main', 'his', 'offer_main', 'offer')),
    ('phoneSideways', 'sideways_phone', 'bar_giant', 'bar', 'THE SIDEWAYS PHONE, 2556 x 1179, a name of one line', ('main', 'offer_main', 'offer')),
    ('phoneUpright', 'upright_phone', 'bar_twin', 'twin', 'THE UPRIGHT PHONE, 1179 x 2556, a name of one line ("Twin Forge-Wardens", the Twins\' bar as carried)', ('main', 'offer_main', 'offer')),
    ('phoneUpright', 'upright_phone', 'bar_dread', 'dread', f'THE UPRIGHT PHONE, 1179 x 2556, A NAME OF TWO LINES: "{WIDEST}", by the helper\'s word the widest of the 11 names of the game that go on two lines (laid into the Dread bar\'s carried layout by the tool)', ('main', 'offer_main', 'offer')),
]
STATES = {
    'main': 'MAIN AS IT IS',
    'his': 'THE HELPER\'S HEAD, THE PLATE GROWN (a state that is leaving)',
    'offer_main': 'THE OFFER IN MAIN\'S OWN CODE (only the plate\'s picture changes)',
    'offer': 'THE OFFER UNDER THE HELPER\'S RULE (his composer with the offer\'s row)',
}
NEEDS = {'computer': 40, 'ipad': 53, 'sideways_phone': 58, 'upright_phone': 58}   # STATED by the helper, 9:45 AM MT: the lit rows his rule asks for a name of one line (with his slack row)
RULES = json.loads((ROOT / 'src/data/ui/rules.json').read_text())
LIGHT = np.array((0.2126, 0.7152, 0.0722))   # the helper's light of a px (tests/ui/fit/part-edges.py LIGHT)
FLAT_LEVELS = 4                              # the helper's: a row within this of the face's light is of the lit flat face
LETTER = 20                                  # levels a px of a letter is lighter than the plate under it (MINE, the sheet's alone)
CHANGED = 8                                  # levels (any channel) from which a px counts as changed by the name (MINE)
CLEAR = 2                                    # the clear rows asked over and under the letters (the lead's order)
RIM = 0.4                                    # the share of the carried plate's height within which of the lit face a letter of the name is sought (MINE)
INNER = 0.25                                 # the share of the carried plate's width about its middle in which the lit face is first sought (MINE)
ROOM = 14                                    # px of the still shown about the block (MINE)
LARGE = 4                                    # times a px is drawn in the large cut (MINE)
TICK, LIT_INK, LETTER_INK, FOOT_INK = 14, (90, 200, 230), (240, 190, 70), (255, 60, 200)
APPROVED = 'UI2-1'                           # references/approved, the HUD in a run on the wide screen, 1672 x 941
APPROVED_BOX = (540, 91, 1132, 172)          # its name plate and bar, px of the approved picture (MINE, read off it)


def still(who, kind, moment, word):
    return np.asarray(Image.open(WORK / who / kind / SCREEN / f'{moment}_{word}.png').convert('RGB')).astype(np.int16)


def carried(moment, family):
    """The rows (px of the window) of the element that names the kept plate in the carried layout, and its height."""
    layout = json.loads((ROOT / 'src/ui/layouts' / SCREEN / f'{moment}_{family}.json').read_text())
    scale = RULES['shapes'][layout['shape']]['px_per_pt']
    found = [el['box'] for el in layout['elements'] if el.get('part') == PART]
    if len(found) != 1: raise SystemExit(f'{moment}_{family}: {len(found)} elements name {PART}: one is wanted')
    x, y, w, h = found[0]
    return y * scale, h * scale, w * scale


def lit_of(light, mid):
    own = float(np.median(light[mid - 2:mid + 3]))
    top = mid
    while abs(light[top - 1] - own) <= FLAT_LEVELS: top -= 1
    foot = mid
    while abs(light[foot + 1] - own) <= FLAT_LEVELS: foot += 1
    return top, foot


def read(words, bare, top, high, wide, centre):
    """The name's letters, all it changes, and the lit flat face in its columns, on a pair of stills."""
    half = int(wide * INNER / 2)
    mid = int(top + high / 2)
    first = lit_of(np.median((bare[:, centre - half:centre + half + 1] * LIGHT).sum(2), axis=1), mid)
    y0, y1 = first[0] - int(high * RIM), first[1] + int(high * RIM) + 1
    d = np.abs(words - bare).max(2)
    lw, lb = (words * LIGHT).sum(2), (bare * LIGHT).sum(2)
    letters = ((d > CHANGED) & (lw - lb > LETTER))[y0:y1]
    changed = (d > CHANGED)[y0:y1]
    cols = slice(int(centre - wide / 2), int(centre + wide / 2) + 1)
    lx = np.where(letters[:, cols].any(0))[0] + cols.start
    if lx.size == 0: raise SystemExit('no letter is found: the two stills hold no name')
    ly = np.where(letters[:, lx[0]:lx[-1] + 1].any(1))[0] + y0
    cy = np.where(changed[:, lx[0]:lx[-1] + 1].any(1))[0] + y0
    lit = lit_of(np.median((bare[:, lx[0]:lx[-1] + 1] * LIGHT).sum(2), axis=1), (first[0] + first[1]) // 2)
    return {'letters': (int(ly[0]), int(ly[-1])), 'cols': (int(lx[0]), int(lx[-1])), 'changed': (int(cy[0]), int(cy[-1])), 'lit': (int(lit[0]), int(lit[1]))}


def room(n, side): return f'{n} clear {side}' if n >= 0 else f'{-n} OUTSIDE it {side}'


def said(m):
    lit, le, ch = m['lit'], m['letters'], m['changed']
    return (f'lit flat face y{lit[0]}..{lit[1]} ({lit[1] - lit[0] + 1} rows); the letters y{le[0]}..{le[1]} ({le[1] - le[0] + 1} rows): '
            f'{room(le[0] - lit[0], "over")}, {room(lit[1] - le[1], "under")}; with their dark edge and shadow y{ch[0]}..{ch[1]}: {room(ch[0] - lit[0], "over")}, {room(lit[1] - ch[1], "under")}')


def main(approved, head, his):
    made = json.loads((HERE / 'lit/trial.json').read_text())['parts']
    (offer_name, offer_row), = made.items()
    edges = json.loads((HERE / 'lit/edges.json').read_text())['parts'][offer_name]
    kit = json.loads((HERE / 'kit.json').read_text())['rows'][PART]
    shipped = json.loads((ROOT / 'public/assets/ui/kit/register.json').read_text())['parts'][PART]
    strip = json.loads((WORK / 'strip.json').read_text())['windows']
    rows, lines, verdicts, measures = [], [], [], []
    for word, family, moment, kind, title, shown in CASES:
        top, high, wide = carried(moment, family)
        held = strip[word]['kinds'][kind]['held_px']
        line = math.ceil(held)                                                       # the first whole row under the strip
        bare = {who: still(who, 'bare', moment, word) for who in STATES}
        with_words = {who: still(who, 'words', moment, word) for who in STATES}
        for a, b in (('main', 'his'), ('main', 'offer_main'), ('main', 'offer'), ('his', 'offer')):
            for kind_of, stills in (('without the words', bare), ('with the words', with_words)):
                if not (np.abs(stills[a] - stills[b]).max(2) > 0).any(): raise SystemExit(f'{title}: the stills {kind_of} of {STATES[a]} and {STATES[b]} are EQUAL: no sheet')
        # where the block stands across the window: the columns in which the helper's head (the bar moved) differs from main
        moved = np.abs(bare['main'] - bare['his']).max(2) > 0
        moved[:int(top) - 2] = False; moved[int(held + high) + 1:] = False
        xs = np.where(moved.any(0))[0]
        centre = int((xs[0] + xs[-1]) // 2)
        m, foot, differ = {}, {}, {}
        for who in STATES:
            m[who] = read(with_words[who], bare[who], top, high, wide, centre)
            if who == 'main': continue
            d = np.abs(bare['main'] - bare[who]).max(2) > 0
            d[:int(top) - 2] = False; d[int(held + 2 * high) + 1:] = False        # the block and under it, not the field's far rows
            ys = np.where(d[:, xs[0]:xs[-1] + 1].any(1))[0]
            foot[who], differ[who] = int(ys[-1]), int(d.sum())
        if moment == 'bar_dread':                                                    # main with the widest name against main as carried: does main's own lay move the block
            c = np.abs(bare['main'] - still('carried', 'bare', moment, word)).max(2) > 0
            c[:int(top) - 2] = False; c[int(held + 2 * high) + 1:] = False
            ys = np.where(c.any(1))[0]
            own = 'MAIN with this name against main as carried, without the words: ' + ('no px differs: main lays this name in the carried plate' if ys.size == 0 else f'differs down to y{int(ys[-1])}: {room(line - 1 - int(ys[-1]), "of the strip\'s foot")}') + '. '
        else: own = ''
        under = lambda who: f'the lowest row that differs from main y{foot[who]}: ' + (f'{foot[who] - line + 1} ROWS UNDER THE STRIP\'S FOOT' if foot[who] >= line else 'nothing under the strip\'s foot')
        need = NEEDS[family]
        text = f'{title.split(",")[0]}, {moment}: the carried plate y{top:g}..{top + high:g} ({high:g} px high); the foot of the strip the rules hold y{held:g} (kind {kind}). '
        text += own
        for who in STATES:
            if who not in shown and who != 'his': continue
            text += f'{STATES[who].split(" (")[0]}: {said(m[who])}' + ('' if who == 'main' else f'; {under(who)}; differs from main without the words in {differ[who]:,} px') + '. '
        for who in STATES: measures.append((title.split(',')[0], moment, who, m[who]))
        for who in ('offer_main', 'offer'):
            le, lit = m[who]['letters'], m[who]['lit']
            holds = le[0] - lit[0] >= CLEAR and lit[1] - le[1] >= CLEAR and foot[who] < line
            verdicts.append((title.split(',')[0], moment, who, holds, lit[1] - lit[0] + 1, need))
        if moment == 'bar_giant' or moment == 'bar_twin':
            text += f'The helper\'s rule asks {need} lit rows for a name of one line here (STATED by him): the offer has {m["offer"]["lit"][1] - m["offer"]["lit"][0] + 1}, main {m["main"]["lit"][1] - m["main"]["lit"][0] + 1}.'
        lines.append(text)
        x0, x1 = max(0, xs[0] - 6 * ROOM), min(bare['main'].shape[1], xs[-1] + 1 + 6 * ROOM)
        y0 = int(top) - ROOM
        y1 = max(max(foot[w] for w in shown if w != 'main') + 1, line) + 2 * ROOM
        rows.append((title, (int(x0), y0, int(x1), y1), [(STATES[w], with_words[w], m[w], foot.get(w)) for w in shown], line, held, (int(xs[0]), int(top))))
    for line_ in lines: print(line_)
    for v in verdicts: print('VERDICT', v)

    ap = Image.open(approved).convert('RGB')
    ap_cut = ap.crop(APPROVED_BOX)
    ap_large = ap_cut.resize((round(ap_cut.width * 1920 / ap.width), round(ap_cut.height * 1920 / ap.width)), Image.LANCZOS)

    f_title, f_text, f_small = font(34), font(22), font(20)
    gap = 24
    width = max(max(r[1][2] - r[1][0] for r in rows) + 2 * TICK + 12 + 2 * PAD, 1800)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f):
        out, line = [], ''
        for w in words.split(' '):
            t = (line + ' ' + w).strip()
            if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
            else: out.append(line); line = w
        return out + [line]
    H, h = offer_row['size'][1], kit['size'][1]
    lit_rows = H - edges['flat'][0] - edges['flat'][1]
    kept_edges = json.loads((ROOT / 'src/ui/part-edges.json').read_text())['parts'][PART]
    kept_lit = kept_edges['size'][1] - kept_edges['flat'][0] - kept_edges['flat'][1]
    loaded_now = shipped['size'][0] * shipped['size'][1] * 4
    scale = shipped['size'][1] / h
    loaded_then = shipped['size'][0] * round(H * scale) * 4
    on_disk = (HERE / 'lit' / f'{offer_name}.png').stat().st_size
    all_hold = all(v[3] for v in verdicts)
    one_line = [v for v in verdicts if v[2] == 'offer' and v[1] != 'bar_dread']
    head_lines = [(l, f_title, INK) for l in wrapped('THE NAME PLATE OF THE BOSS\'S BAR WITH A LARGER LIT SHARE AT THE SAME OUTER HEIGHT: AN OFFER, NOTHING CUT IN. NOT APPROVED: a working picture. KIT 104.', f_title)]
    head_lines += [(l, f_text, SOFT) for l in wrapped(f'The bar of a boss in the four windows at true size, drawn by the game\'s painter from the source. MAIN {head} as it is. THE HELPER\'S HEAD {his} (the computer and the iPad alone: the plate GROWS so that the name stands in its lit flat face and pushes the bar under the strip; by the lead\'s ruling of 9:56 AM a state that is leaving). THE OFFER, a new cut of the SAME painted plate, twice: in main\'s own code (only the picture changes; the name stands where the carried layout lays it) and under the helper\'s rule of {his} (his composer, the offer\'s row beside the kept plate\'s in the tables his rule reads). Blue ticks at the left of every picture: the first and last row of the LIT FLAT FACE in the name\'s columns. Gold ticks at the right: the first and last row of the LETTERS. THE PINK LINE: the first whole row under the foot of the strip the rules and the camera hold (src/ui/hud-top.ts hudTopShare for the kind of bar).', f_text)]
    head_lines += [(l, f_text, SOFT) for l in wrapped(f'THE OFFER\'S PICTURE: no take and no call of a picture tool, no px painted. The kept take ({kit["size"][0]} x {h}) with the soft shade under its rims left out between the studs (the black line under the upper rim and over the lower gold line stays) and {H - h} rows of its own flat face laid in over and under the studs, {offer_row["size"][0]} x {H}: every px is a px of the same column of the take (held by assets-src/ui-kit/lit/make.py). By the helper\'s own measure (tests/ui/fit/part-edges.py) its lit flat face is {lit_rows} of {H} rows, {100 * lit_rows / H:.1f} %, against {kept_lit} of {kept_edges["size"][1]}, {100 * kept_lit / kept_edges["size"][1]:.1f} %, of the plate in the game. Drawn at the same outer height its rims, ends and studs are {100 * (1 - h / H):.1f} % smaller than the kept plate\'s.', f_text)]
    measured = [(l, f_small, INK if i == 0 else SOFT) for i, l in enumerate(wrapped('MEASURED by the script on these stills before it wrote (rows of the true window; the lit flat face is the rows within 4 levels of the face\'s own light in the name\'s columns; the letters are the px the name makes lighter than the plate by more than 20 levels; the stills of the states differ, with the words and without, else no sheet is written):', f_small))]
    for line_ in lines: measured += [(l, f_small, SOFT) for l in wrapped(line_, f_small)]
    said_holds = lambda who: ', '.join(f'{t} {mo.replace("bar_", "")}: {"YES" if ok else "NO"}' for t, mo, w, ok, _, _ in verdicts if w == who)
    measured += [(l, f_small, INK) for l in wrapped(f'THE LETTERS WITH {CLEAR} CLEAR LIT ROWS OVER AND UNDER, AND NOTHING UNDER THE STRIP\'S FOOT. The offer in main\'s own code: {said_holds("offer_main")}. The offer under the helper\'s rule: {said_holds("offer")}.', f_small)]
    of = lambda title, mo, who: next(m_ for t, mo_, w_, m_ in measures if t == title and mo_ == mo and w_ == who)
    one = [(t, mo) for t, mo, w, m_ in measures if w == 'offer' and mo != 'bar_dread']
    past = lambda who: sorted(max(0, of(t, mo, who)['changed'][1] - of(t, mo, who)['lit'][1]) for t, mo in one)
    short = [t.lower().replace('the ', 'the ', 1) for t, mo, w, ok, _, _ in verdicts if w == 'offer_main' and mo != 'bar_dread' and not ok]
    tight = [f'{t.lower()} {have} of {need}' for t, mo, w, ok, have, need in verdicts if w == 'offer' and mo != 'bar_dread' and have - need < CLEAR]
    two = of('THE UPRIGHT PHONE', 'bar_dread', 'offer')
    two_lit, two_let = two['lit'][1] - two['lit'][0] + 1, two['letters'][1] - two['letters'][0] + 1
    two_over = two['lit'][0] - two['letters'][0]
    trimmed = shipped.get('trimmed', {})
    faults = ['MY LIST OF FAULTS OF THE OFFER:',
              f'1. Its rims, its chamfered ends and its two studs are {100 * (1 - h / H):.1f} % smaller than on main at the same outer height (the picture is higher and is drawn in the same box). The rim is thinner than today\'s and still a double rim; the studs come out small.',
              '2. Between the studs the face has no soft shade under its rims: it reads flatter than the kept plate, nearer to the flat dark face of the approved picture. Toward each stud the shade comes back by a stair of the paint\'s own rows; at 4 times a faint slant shows there.',
              '3. The rim stays the kept plate\'s bevelled double rim with its inner gold line: the approved picture has one thin rim, and this cut cannot make one (a row left out of a rim would bend the chamfers). Only a new take gives that rim.',
              f'4. The LETTERS of a name of one line hold their {CLEAR} clear rows in all four windows under the helper\'s rule. Their DARK EDGE AND SHADOW pass the last lit row by {past("offer")[0]} to {past("offer")[-1]} rows (on main today by {past("main")[0]} to {past("main")[-1]}).'
              + (f' In main\'s own code, with no rule, the carried layout lays the name 1 row too low on {" and ".join(short)}: 1 clear row under, not {CLEAR}.' if short else ''),
              (f'5. Few rows to spare: {"; ".join(tight)} lit rows the helper\'s rule asks (his figure STATED). A higher cut gives more lit rows and still smaller rims.' if tight else '5. Every window has lit rows to spare over what the helper\'s rule asks (his figure STATED).'),
              f'6. THE NAME OF TWO LINES does not hold yet, and not by the picture: its letters are {two_let} rows, the offer\'s lit face there {two_lit}, but both lays set the first line {two_over} rows OVER the lit face ({two["lit"][1] - two["letters"][1]} clear under). Laid {two_over + CLEAR} rows lower it stands {CLEAR} clear over and {two["lit"][1] - two["letters"][1] - two_over - CLEAR} under: a row of the composer, the helper\'s second question, not built here.',
              '7. Not shown: Text 125 and 150, the Lord\'s and the runner\'s bars, the other ten names of two lines. The offer under the helper\'s rule is drawn by a head that does not land as it is; his next head is not read.',
              '8. The offer is in no register, no pack, no layout and no row of src/ui/part-edges.json: the row his rule would read lies in assets-src/ui-kit/lit/edges.json, made by his functions.',
              f'COST: 0 takes (a new cut of the kept take). MEGABYTES: the offer takes the kept plate\'s place and adds no file. On disk the cut is {on_disk:,} B at the take\'s size. In picture memory: by the kit\'s trim (a picture is made smaller once to the largest size any window draws it at; the kept plate\'s largest is {shipped["size"][1]} rows, {trimmed.get("widest", {}).get("layout", "")}) the offer is drawn in the same boxes and ships at the same {shipped["size"][0]} x {shipped["size"][1]}: {loaded_now:,} B as today, 0 B more. At the kept plate\'s scale of the take instead ({shipped["size"][0]} x {round(H * scale)}) {loaded_then:,} B, {loaded_then - loaded_now:,} B more: the upper bound. Figures of the sizes, not of a pack: none was made.']
    fault_lines = []
    for i, f in enumerate(faults): fault_lines += [(l, f_small, INK if i == 0 or f.startswith('COST') else SOFT) for l in wrapped(f, f_small)]
    foot_text = []
    for words in (f'{APPROVED} is the approved picture of the HUD in a run on the wide screen ({ap.width} x {ap.height}), shown as it is and made larger by 1920/{ap.width} to the computer\'s width (so soft). Stills: node tests/world/kit/stills.mjs --source, the tool\'s own moments of the carried layouts (no ride, so the field behind is the tool\'s); the helper\'s head by --other with the files of src/ by which it differs from main; the offer by --trial and --as; the widest name by --lay. The strip\'s foot: assets-src/ui-kit/lit/strip.mjs. Sheet: assets-src/ui-kit/proof_boss_plate_lit.py.', STATUS):
        foot_text += wrapped(words, f_small)

    step = lambda f: 48 if f is f_title else 30 if f is f_text else 28
    cap = lambda label, m, ft, line: f'{label}: {said(m)}' + ('' if ft is None else ('; nothing of it under the pink line' if ft < line else f'; {ft - line + 1} ROWS UNDER THE PINK LINE'))
    height = PAD + sum(step(f) for _, f, _ in head_lines) + 16
    height += 30 + ap_cut.height + 12 + 30 + ap_large.height + 26
    for title, cut, states, line, held, at in rows:
        height += 30 * len(wrapped(f'{title}, TRUE SIZE', f_text)) + 10 + sum(28 * len(wrapped(cap(label, m, ft, line), f_small)) + 2 + (cut[3] - cut[1]) + 12 for label, _, m, ft in states) + 14
    height += 30 + 62 * LARGE + 26
    height += sum(step(f) for _, f, _ in measured) + 16 + sum(step(f) for _, f, _ in fault_lines) + 16 + len(foot_text) * 28 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in head_lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += step(f)
    y += 16
    left = PAD + TICK + 6
    dr.text((PAD, y), f'THE APPROVED PICTURE {APPROVED}, its name plate and bar as approved, its own px:', font=f_small, fill=INK); y += 30
    sheet.paste(ap_cut, (left, y)); dr.rectangle([left - 1, y - 1, left + ap_cut.width, y + ap_cut.height], outline=RULE); y += ap_cut.height + 12
    dr.text((PAD, y), f'The same, made larger by 1920/{ap.width} to the computer\'s width:', font=f_small, fill=INK); y += 30
    sheet.paste(ap_large, (left, y)); dr.rectangle([left - 1, y - 1, left + ap_large.width, y + ap_large.height], outline=RULE); y += ap_large.height + 26
    for title, cut, states, line, held, at in rows:
        for l in wrapped(f'{title}, TRUE SIZE', f_text):
            dr.text((PAD, y), l, font=f_text, fill=INK); y += 30
        y += 10
        for label, im, m, ft in states:
            for l in wrapped(cap(label, m, ft, line), f_small):
                dr.text((PAD, y), l, font=f_small, fill=INK); y += 28
            y += 2
            pic = Image.fromarray(im[cut[1]:cut[3], cut[0]:cut[2]].astype(np.uint8))
            sheet.paste(pic, (left, y)); dr.rectangle([left - 1, y - 1, left + pic.width, y + pic.height], outline=RULE)
            dr.line([left, y + line - cut[1], left + pic.width - 1, y + line - cut[1]], fill=FOOT_INK)
            for row in m['lit']: dr.line([left - 4 - TICK, y + row - cut[1], left - 4, y + row - cut[1]], fill=LIT_INK)
            for row in m['letters']: dr.line([left + pic.width + 3, y + row - cut[1], left + pic.width + 3 + TICK, y + row - cut[1]], fill=LETTER_INK)
            y += pic.height + 12
        y += 14
    title, cut, states, line, held, at = rows[0]
    dr.text((PAD, y), f'THE COMPUTER, the plate\'s left end {LARGE} times, each px whole: main on the left, the offer in main\'s own code in the middle, under the helper\'s rule on the right.', font=f_small, fill=INK); y += 30
    x = left
    for label, im, m, ft in (states[0], states[2], states[3]):
        pic = Image.fromarray(im[at[1] - 4:at[1] + 58, at[0] + 50:at[0] + 190].astype(np.uint8))
        pic = pic.resize((pic.width * LARGE, pic.height * LARGE), Image.NEAREST)
        sheet.paste(pic, (x, y)); dr.rectangle([x - 1, y - 1, x + pic.width, y + pic.height], outline=RULE)
        x += pic.width + gap
    y += 62 * LARGE + 26
    for l, f, ink in measured:
        dr.text((PAD, y), l, font=f, fill=ink); y += step(f)
    y += 16
    for l, f, ink in fault_lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += step(f)
    y += 16
    for i, l in enumerate(foot_text): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the name plate of the boss bar with a larger lit share at the same outer height, an offer not cut in, not approved, KIT 104, main {head} and the helper head {his}, beside {APPROVED} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=92, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) != 4: raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2], sys.argv[3])
