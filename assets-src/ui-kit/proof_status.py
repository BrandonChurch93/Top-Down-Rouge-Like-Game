#!/usr/bin/env python3
"""THE FIVE STATUS MARKS OF THE KIT AT THE CHIP OF EACH WINDOW: ONE CUT DRAWN SMALLER BESIDE A SECOND CUT (KIT 117).

The lead's word of Dec 8, 2026, 3:44 AM MT: "the five parts serve BOTH 16 and 24 on the computer without a new cut
later: your pick how (one cut drawn smaller, or two cuts), with one line on which reads sharper at 16 by your eye,
and the cost of each in bytes and picture memory."

    PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_status.py <a chip in px that the data does not name> ... "<for the file's name>"

THE CHIPS: the plan's chip (src/data/settings.json, `hud_status_chip_pt`, read by name) in each window's px to a point
(src/data/ui/rules.json, `shapes`), and the chips handed on the command line (the lead's recommendation for the
computer, which is no number of the data yet). No size of the game is typed here.
THE LAY is the third screens helper's as he wrote it (his mail of 3:46 AM MT, STATED; his row is not in this tree):
"all five at ONE scale (the tallest of the five as high as the chip)", each "in a box of that shape on whole pixels",
the tops level. The room between two marks is this sheet's alone.
THE DRAWING IS THIS SCRIPT'S, NOT THE GAME'S PAINTER: a picture drawn smaller is sampled as a texture with a linear
filter and no mipmaps is (the two by two px about each px's middle, on colour times alpha; src/world/sheets/pack.ts
l.95: "no mipmaps"). A SECOND CUT is the piece made smaller once by the mean of the px each new px covers (colour
times alpha), which is what a cut made by a script would hold; none is made in the kit, none is shipped.
THE WAYS at a chip of the computer: (1) the one cut drawn smaller; (2) a second cut made at the LARGEST chip of the
computer, drawn as it is there and smaller at the lesser chip; (3) a cut made at this very chip, drawn as it is; and at
the least chip (4) the one cut with each mark half a px to the right of a whole px: what a place across that is no
whole px gives (the marks painter's finding of Dec 8, 2026, 3:52 AM MT; the lead's word of 4:01 AM MT: "your sheet at
16 shows the marks one by one at true size and enlarged, and says which of those faults your cut shares").
IT PROVES BEFORE IT WRITES: at every chip where two ways stand side by side their pictures differ, and it says by
how many px. Reads no clock and no random number. Needs Pillow and numpy.
"""
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402

HERE = Path(__file__).resolve().parent
LOOKS = ['bleed', 'burn', 'chill', 'rot', 'shock']
CHIP = 'hud_status_chip_pt'
COMPUTER = 'computer'                       # the rules' word for the window of the computer
PALE = (201, 193, 172)                      # a pale ground (MINE, the sheet's alone: no colour of the game)
LARGE = 6                                   # times a px is drawn in the large cut (MINE, the sheet's alone)
ROOM_SHARE = 4                              # the room between two marks: a chip over this (MINE, the sheet's alone)
HALF = 0.5                                  # of a px: a place across that is no whole px (the marks painter's finding of Dec 8, 2026, 3:52 AM MT)
MIN_WIDE = 2400                             # px: the least the sheet is wide, for its words (MINE, the sheet's alone)
SEEN = 8                                    # levels of 255 over which two px are counted as other (MINE, the sheet's alone)


def piece(look):
    """A piece of the kit as colour times alpha, 0 to 1."""
    a = np.asarray(Image.open(HERE / 'status' / f'{look}.png').convert('RGBA')).astype(np.float64) / 255
    a[..., :3] *= a[..., 3:4]
    return a


def drawn_smaller(a, w, h, off=0.0):
    """The picture drawn w by h as a texture with a linear filter and no mipmaps gives it; `off`: its place across is
    so much of a px to the right of a whole px (the picture then lies over one px more, and nothing lies beside it)."""
    scale = a.shape[1] / w
    if off:
        a = np.pad(a, ((0, 0), (1, 1), (0, 0)))
    H, W = a.shape[:2]
    sy = (np.arange(h) + 0.5) * H / h - 0.5
    sx = (np.arange(w + (1 if off else 0)) + 0.5 - off) * scale - 0.5 + (1 if off else 0)
    y0, x0 = np.floor(sy).astype(int), np.floor(sx).astype(int)
    fy, fx = (sy - y0)[:, None, None], (sx - x0)[None, :, None]
    ya, yb = np.clip(y0, 0, H - 1), np.clip(y0 + 1, 0, H - 1)
    xa, xb = np.clip(x0, 0, W - 1), np.clip(x0 + 1, 0, W - 1)
    return (a[ya][:, xa] * (1 - fx) + a[ya][:, xb] * fx) * (1 - fy) + (a[yb][:, xa] * (1 - fx) + a[yb][:, xb] * fx) * fy


def cut_anew(a, w, h):
    """The picture made w by h once: each new px the mean of the px it covers."""
    H, W = a.shape[:2]
    return np.repeat(np.repeat(a, h, axis=0), w, axis=1).reshape(h, H, w, W, 4).mean(axis=(1, 3))


def as_png(a):
    """A cut as the bytes of a PNG file (straight colour, as a piece is kept)."""
    rgb = np.where(a[..., 3:4] > 0, a[..., :3] / np.maximum(a[..., 3:4], 1e-9), 0)
    px = np.clip(np.concatenate([rgb, a[..., 3:4]], axis=2) * 255, 0, 255).round().astype(np.uint8)
    out = io.BytesIO()
    Image.fromarray(px, 'RGBA').save(out, 'PNG', optimize=True)
    return px, out.getvalue()


def main(argv):
    if len(argv) < 1:
        raise SystemExit(__doc__)
    short, more = argv[-1], [int(n) for n in argv[:-1]]
    pt = json.loads((ROOT / 'src/data/settings.json').read_text())[CHIP]['value']
    shapes = json.loads((ROOT / 'src/data/ui/rules.json').read_text())['shapes']
    of_plan = {name: round(pt * shape['px_per_pt']) for name, shape in shapes.items()}
    chips = sorted(set(of_plan.values()) | set(more))
    computer = sorted({of_plan[COMPUTER]} | set(more))
    pieces = {look: piece(look) for look in LOOKS}
    tallest = max(a.shape[0] for a in pieces.values())
    if tallest < max(chips):
        raise SystemExit(f'the tallest piece is {tallest} px high, lower than the chip of {max(chips)} px: it would be drawn larger than it is cut')

    def sizes(chip):
        k = chip / tallest
        return {look: (max(1, round(a.shape[1] * k)), max(1, round(a.shape[0] * k))) for look, a in pieces.items()}

    # The second cuts: one at the largest chip of the computer, one at each lesser chip of it.
    second = {chip: {look: cut_anew(pieces[look], *sizes(chip)[look]) for look in LOOKS} for chip in computer}
    said = []
    one_px = sum(a.shape[0] * a.shape[1] for a in pieces.values())
    one_bytes = sum((HERE / 'status' / f'{look}.png').stat().st_size for look in LOOKS)
    said.append(f'ONE CUT (the marks painter\'s five, as the kit ships them): {one_bytes:,} B as files, {one_px * 4:,} B loaded ({one_px:,} px, four bytes a px).')
    for chip in computer:
        px = sum(a.shape[0] * a.shape[1] for a in second[chip].values())
        size = sum(len(as_png(a)[1]) for a in second[chip].values())
        said.append(f'A SECOND CUT at the chip of {chip} px ({", ".join(f"{look} {w} x {h}" for look, (w, h) in sizes(chip).items())}): {size:,} B more as files (this script\'s PNG), {px * 4:,} B more loaded ({px:,} px). NOT MADE.')

    def row_of(chip):
        """The ways at a chip: [(words, {look: picture})]."""
        at = sizes(chip)
        ways = [('(1) the one cut drawn smaller', {look: drawn_smaller(pieces[look], *at[look]) for look in LOOKS})]
        if chip in computer:
            top = max(computer)
            if chip == top:
                ways.append((f'(2) a second cut made at {top} px, as it is', second[top]))
            else:
                ways.append((f'(2) a second cut made at {top} px, drawn smaller', {look: drawn_smaller(second[top][look], *at[look]) for look in LOOKS}))
                ways.append((f'(3) a cut made at {chip} px, as it is', second[chip]))
            if chip == min(computer):
                ways.append((f'(4) the one cut, each mark {HALF} px to the right of a whole px', {look: drawn_smaller(pieces[look], *at[look], off=HALF) for look in LOOKS}))
        return ways

    def strip(pictures, chip, ground):
        room = max(2, chip // ROOM_SHARE)
        widths = [sizes(chip)[look][0] for look in LOOKS]        # a mark's box across, whatever the px its picture lies over
        out = np.empty((chip + 2 * room, sum(widths) + room * (len(LOOKS) + 1), 3))
        out[...] = np.asarray(ground) / 255
        x = room
        for look in LOOKS:
            p = np.clip(pictures[look], 0, 1)
            h, w = p.shape[:2]
            out[room:room + h, x:x + w] = p[..., :3] + out[room:room + h, x:x + w] * (1 - p[..., 3:4])
            x += sizes(chip)[look][0] + room
        return Image.fromarray((out * 255).round().astype(np.uint8))

    rows = []
    for chip in chips:
        ways = row_of(chip)
        strips = {ground: [strip(p, chip, ground) for _, p in ways] for ground in (GROUND, PALE)}
        # THE PROOF: two ways side by side are two pictures.
        for i in range(1, len(ways)):
            for j in range(i):
                d = np.abs(np.asarray(strips[GROUND][i]).astype(np.int16) - np.asarray(strips[GROUND][j]).astype(np.int16)).max(axis=2)
                if not (d > SEEN).any():
                    raise SystemExit(f'chip {chip}: {ways[i][0]} and {ways[j][0]} are EQUAL to {SEEN} levels: no sheet')
                said.append(f'chip {chip} px: {ways[j][0][:3]} and {ways[i][0][:3]} differ in {int((d > SEEN).sum()):,} px by more than {SEEN} levels, the most {int(d.max())} of 255.')
        if chip == min(computer):
            # The ground seen between two neighbours, way by way: the columns of the dark strip that hold no px of a mark.
            room = max(2, chip // ROOM_SHARE)
            for (way, _), s in zip(ways, strips[GROUND]):
                ink = (np.abs(np.asarray(s).astype(np.int16) - np.asarray(GROUND, dtype=np.int16)).max(axis=2) > SEEN).any(axis=0)
                gaps, run, inside = [], 0, False
                for col in ink:
                    if col:
                        if inside and run:
                            gaps.append(run)
                        inside, run = True, 0
                    elif inside:
                        run += 1
                said.append(f'chip {chip} px, {way[:3]}: the ground seen between neighbours {", ".join(str(g) for g in gaps)} px, each laid {room} px from the next box (the room is the sheet\'s own).')
        windows = [name for name, px in of_plan.items() if px == chip]
        where = f'the plan\'s chip in {", ".join(windows)}' if windows else 'no number of the data: handed on the command line (the lead\'s recommendation for the computer, Brandon\'s to settle)'
        rows.append((f'CHIP {chip} px: {where}. The five at one scale, {chip} / {tallest} of the cut.', ways, strips))
    for line in said:
        print(line)

    f_title, f_text, f_small = font(34), font(22), font(19)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    # A cell across: a strip at true size, a little room, the same strip large. Each row of the sheet by its own strips.
    cell_of = lambda strips: strips[GROUND][0].size[0] * (LARGE + 1) + PAD
    width = max(PAD + max(len(ways) * (cell_of(strips) + PAD) for _, ways, strips in rows), MIN_WIDE)

    def wrapped(words, f):
        lines, line = [], ''
        for word in words.split(' '):
            trial = f'{line} {word}'.strip()
            if probe.textlength(trial, font=f) > width - 2 * PAD and line:
                lines.append(line)
                line = word
            else:
                line = trial
        return lines + [line]

    head = [
        ('The five status marks as parts of the kit, at the chip of each window: one cut drawn smaller beside a second cut. WORKING PICTURES, NOT APPROVED.', f_title, INK),
        ('KIT 117. Bleed, Burn, Chill (the flake alone), Rot, Shock: the marks painter\'s files of look B byte for byte. Each cell: at true size, then every px drawn ' + str(LARGE) + ' times; on a dark and on a pale ground (the sheet\'s own, no colour of the game).', f_text, INK),
        ('THIS SCRIPT\'S DRAWING, NOT THE GAME\'S PAINTER: laid as the third screens helper wrote (one scale, the tallest as high as the chip, whole px, tops level); a picture drawn smaller is sampled with a linear filter and no mipmaps. No second cut is made in the kit.', f_text, SOFT),
        ('THE THREE FAULTS THE MARKS PAINTER NAMES AT THE LEAST CHIP (his word of 3:52 AM MT; the lead\'s of 4:01 AM): (a) UNEVEN GAPS: a matter of the lay, on any cut; the lines below say the ground seen between neighbours in each way. (b) A MARK HALF A PX OFF A WHOLE PX READS AS ANOTHER SHAPE: way (4) shows it on the one cut; any cut drawn at a place that is no whole px shares it, and none does where the row lays on whole px (the third helper\'s word). (c) THE PIPS OF CHILL: laid by code, no px of a piece of the kit; not on this sheet.', f_text, SOFT),
    ] + [(line, f_small, SOFT) for line in said]
    y = PAD
    plan = []
    for words, f, ink in head:
        for line in wrapped(words, f):
            plan.append((line, f, ink, y))
            y += f.size + 8
        y += 8
    body = []
    for words, ways, strips in rows:
        y += PAD // 2
        body.append(('rule', y))
        y += PAD // 2
        for line in wrapped(words, f_text):
            body.append(('text', line, f_text, INK, PAD, y))
            y += f_text.size + 8
        tall = strips[GROUND][0].size[1]
        cell_w = cell_of(strips)
        for i, (way, _) in enumerate(ways):
            body.append(('text', way, f_small, SOFT, PAD + i * (cell_w + PAD), y))
        y += f_small.size + 10
        for ground in (GROUND, PALE):
            for i in range(len(ways)):
                body.append(('strip', strips[ground][i], PAD + i * (cell_w + PAD), y))
            y += tall * LARGE + PAD // 2
    foot = wrapped(STATUS, f_small)
    height = y + PAD // 2 + len(foot) * (f_small.size + 8) + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    d = ImageDraw.Draw(sheet)
    for line, f, ink, at in plan:
        d.text((PAD, at), line, font=f, fill=ink)
    for item in body:
        if item[0] == 'rule':
            d.line([(PAD, item[1]), (width - PAD, item[1])], fill=RULE, width=2)
        elif item[0] == 'text':
            d.text((item[4], item[5]), item[1], font=item[2], fill=item[3])
        else:
            s, x, at = item[1], item[2], item[3]
            d.rectangle([x - 1, at - 1, x + s.size[0], at + s.size[1]], outline=RULE)
            sheet.paste(s, (x, at))
            big = s.resize((s.size[0] * LARGE, s.size[1] * LARGE), Image.NEAREST)
            d.rectangle([x + s.size[0] + PAD // 2 - 1, at - 1, x + s.size[0] + PAD // 2 + big.size[0], at + big.size[1]], outline=RULE)
            sheet.paste(big, (x + s.size[0] + PAD // 2, at))
    at = height - PAD - len(foot) * (f_small.size + 8)
    for line in foot:
        d.text((PAD, at), line, font=f_small, fill=SOFT)
        at += f_small.size + 8
    out = HERE / 'proof' / f'Dusk Knight - The five status marks of the kit at the chip of each window, one cut drawn smaller beside a second cut, not approved, {short} - {width}x{height}.png'
    sheet.save(out, 'PNG', optimize=True)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
