"""The Rallying Roar's gust, THE SETTLE'S SHEET: the strike's last tick and every second tick after it to
nothing, the gust's litter at rest and thinning where the gust was spent (Q6's proof; PICK 58, PICK 60; the
lead's ruling of Dec 5, 2026, 12:11 PM MT: "the sheet as before (the strikes last tick and every second tick
after it to nothing, wide and upright phone, 100 and 300 percent, your own S list first) ... In the sheets
words: the count of ticks to nothing, and whether any two neighbouring ticks still differ by a step the eye
meets").

    python3 src/world/marks/dev/settle-sheet.py --dir <stills> --land <LA1> --window <wide|phoneUpright>
        --title <words> --faults <file> --out <out.png>

`<stills>` holds gust-still.mjs --settle's files and FACTS.json: for EVERY tick `settle-NN`, the Roar NN ticks
after its strike's last with its front carried on by hand, and `floor-NN`, the same tick with nothing handed.
`<file>` is the painter's own list of faults, a line each.

The sheet: the ring at a third of the page's size at three of the shown ticks; then one cut of the window at
the page's own size (100%) at every second tick, and the same cut two ticks after the strike's last WITHOUT
the children; then one spot of that cut at 300% at each (nearest neighbour: every pixel three times its size).

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT), a tool's
figures (STATED), of EVERY tick and not the shown alone:
  - the stills the sheet sets side by side differ, each from each (differ.py, `refuse_equal`): this one is
    MEASURED, and the tool writes no sheet where two are one. A still of the settle that is one with its
    floor, pixel for pixel, is not shown: the sheet says in words that the dust is gone there;
  - whether the floors (nothing handed) of all the ticks are one picture;
  - THE COUNT OF TICKS TO NOTHING: the first tick whose still is one with its floor, pixel for pixel, and
    whether every later still is one too;
  - THE LITTER of a tick: where its still differs from the same tick with nothing handed: its pixels by the
    tool's own measure (a channel NEAR or more levels of 255 apart) and by THE LEAD'S (more than LEAD_OVER
    levels off the bare floor: his count on the clips), the brightest pixel (the most levels from its floor),
    how far from the banner's foot it lies;
  - THE STEPS between two NEIGHBOURING ticks: the most pixels lost (the lead's measure), as a share of the
    strike's last tick's; the most the brightest pixel falls; and the most ANY ONE PIXEL changes, in levels;
  - how many of a tick's litter pixels were no litter at the strike's last tick (dust that has moved or is new).
No number of the game is typed: the pixels to one L and the places on the screen are FACTS.json's. Reads PIL
and numpy.
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from differ import refuse_equal, unlike  # noqa: E402

NEAR = 4
# The lead's measure on the clips (Dec 5, 2026, 12:11 PM MT): "pixels more than 12 levels of 255 off the bare floor".
LEAD_OVER = 12
# The sheet shows every so many ticks, and the whole ring at so many of the shown.
EVERY = 2
WHOLES = 3
MOST_BYTES = 3_000_000
GUTTER = 12
LABEL = 36
PANEL = 640
PANEL_MOST = 3600
# The cut at 100%, in L, and the step of the search for its place, in pixels.
CUT_L = (3.5, 3.5)
STEP = 8
WHOLE = 1 / 3
BEYOND_L = 0.5
PER_ROW = 6
# The spot at 300%, in L, and how many times its size.
SPOT_L = 1.1
# The spot holds no body: it lies so far, in L, from the rider's, the Warlord's and each guard's place at the least.
CLEAR_L = 0.45
BIG = 3
INK = (232, 232, 228)
PAPER = (26, 26, 28)
BOX = (255, 255, 255)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
WORDS = [
    ("THE RULING (the lead, Dec 5, 2026, 12:11 PM MT, on the settle's first sheet 15bdf057 and its two clips)",
     "\"(1) YES: the carried front goes on by a third of its last step. The share is ONE named number in the rules or the painters own table ..., Brandons lever. (2) YES: the bands own dashes rest where they stood at the strikes last tick and thin by the hangs own rule; a child of its own, red first ... Its bounds, each held by the test: no dash lies beyond the reach; no dash is stronger at any tick after the last than it was at the last; no dash is born after the last tick; nothing of the settle is left 30 ticks after the last; no paint of the strikes own ticks moves by one pixel ... In the sheets words: the count of ticks to nothing, and whether any two neighbouring ticks still differ by a step the eye meets. I rule by eye on that sheet whether S1 is closed.\""),
    ("THE PLAN'S WORDS (game-plan/ENEMIES-bosses.md, card W2; not edited)",
     "l.500: \"On release a neutral gust spreads from the banner, 0 to 6 L: separated puffs of the land's own litter, thin and pale, with no ring line, no band edge, no fill, no glow and no danger colour\". l.502: \"its front of separated puffs is 0.4 L deep and has no line and no edge\". The plan says nothing of what is left when the gust is spent. No approved picture shows it."),
    ("WHAT THE TWO CHILDREN DO (src/world/marks/gust.ts; numbers.ts GUST.settleStepOf, PICK 60; tests/world/marks/gust-rest.test.ts, 8 tests: 7 written before the child, 5 of them red on the painter of 15bdf057; the eighth, no last wink, red on the child's first make)",
     "THE GUST IS SPENT AT ITS REACH AND NOTHING MOVES AFTER IT. Handed a front past the card's reach the painter lays the strike's last tick's picture at rest: no part is lifted anew, none lies beyond the reach, none is stronger than it was. The band's own dust, paler hearts and straws thin evenly with the carried front's way and are nothing when it has gone the hang's 1.0 L past the reach; what hung thins by the hang's rule as before. The front is carried on by a NAMED third of its own last step a tick: thirty ticks to the settle's end. THE HANG'S RULE IS READ FROM THE STRIKE'S LAST TICK: read from the band's back a dash at the band's front would be left 36 ticks, over the ruling's 30. No paint of the strike moves (the sum of every part of every tick of the strike is as it was). LEFT OUT (nobody hands a front past the reach): the picture is today's."),
    ("WHAT THE PAGE LAYS BY HAND, AND THE STAND-INS",
     "No builder of the scene lists the gust: the page hands it to its painter by hand, and after the strike's last tick it hands the front carried on by the named share of its last step a tick (THE SCENE'S PIECE IS NOT BUILT). The Warlord and the guards are STAND-INS of land 1's pack, standing still. No banner is drawn."),
]


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def far(a, b):
    return np.any(np.abs(a.astype(np.int16) - b.astype(np.int16)) >= NEAR, axis=-1)


def main(argv):
    folder, land, window, out = arg(argv, "--dir"), arg(argv, "--land"), arg(argv, "--window"), arg(argv, "--out")
    if not (folder and land and window and out):
        raise SystemExit(__doc__)
    who = f"settle sheet: {land} {window}"
    facts = {s["shot"]: s for s in json.load(open(os.path.join(folder, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window}
    ticks = sorted(s["past"] for n, s in facts.items() if n.startswith("settle-"))
    if not ticks or ticks[0] != 0:
        raise SystemExit(f"{who}: there is no still of the strike's last tick")
    for n in ticks:
        if f"floor-{n:02d}" not in facts:
            raise SystemExit(f"{who}: there is no still \"floor-{n:02d}\"")
    settle = {n: np.array(Image.open(facts[f"settle-{n:02d}"]["file"]).convert("RGB")) for n in ticks}
    floor = {n: np.array(Image.open(facts[f"floor-{n:02d}"]["file"]).convert("RGB")) for n in ticks}
    h, w = settle[0].shape[:2]
    f0 = facts["settle-00"]
    ppl = f0["pxPerL"]
    bx, by = f0["banner"]["x"], f0["banner"]["y"]
    mx, my = f0["middle"]["x"], f0["middle"]["y"]
    ring_px = math.hypot(f0["wall"]["x"] - mx, f0["wall"]["y"] - my)
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.hypot(xx - bx, yy - by) / ppl

    def note(line):
        print(f"{who}: {line}")

    one_floor = all(np.array_equal(floor[ticks[0]], floor[n]) for n in ticks)
    note(f"the floors (nothing handed) of the ticks {', '.join(str(n) for n in ticks)} after the strike's last are {'one picture, pixel for pixel' if one_floor else 'NOT one picture'}")

    got = {}
    for n in ticks:
        m = far(settle[n], floor[n])
        px = int(m.sum())
        same = unlike(settle[n], floor[n]) is None
        levels = np.abs(settle[n].astype(np.int16) - floor[n].astype(np.int16)).max(axis=-1)
        g = {"px": px, "mask": m, "same": same, "levels": levels, "lead": int((levels > LEAD_OVER).sum()), "most": int(levels.max())}
        got[n] = g
        if px == 0:
            note(f"{n} ticks after: no litter ({'one with its floor, pixel for pixel' if same else 'its still differs from its floor by less than the measure reads'})")
            continue
        d = dist[m]
        g.update({"mean": float(levels[m].mean()), "near": float(np.percentile(d, 0.5)), "front": float(np.percentile(d, 99.5)), "farthest": float(d.max())})
    first = got[0]
    if first["px"] == 0 or first["lead"] == 0:
        raise SystemExit(f"{who}: REFUSED: the strike's last tick shows no litter")
    for n in ticks:
        g = got[n]
        if g["px"]:
            g["new"] = int((g["mask"] & ~first["mask"]).sum())
            note(f"{n} ticks after: {g['px']} px of litter ({g['px'] / first['px'] * 100:.0f} in 100 of the strike's last tick's; {g['lead']} px more than {LEAD_OVER} levels off the floor), {g['near']:.2f} to {g['front']:.2f} L from the banner's foot (the farthest pixel {g['farthest']:.2f} L); "
                 f"it differs from its floor by {g['mean']:.0f} levels of 255 on the mean, {g['most']} at the most; {g['new']} of its pixels were no litter at the strike's last tick")
    # THE COUNT OF TICKS TO NOTHING: the first still that is one with its floor; every later one must be too.
    nothing = next((n for n in ticks if got[n]["same"]), None)
    if nothing is None:
        raise SystemExit(f"{who}: REFUSED: no still is one with its floor: the stills do not run to nothing")
    after_nothing = all(got[n]["same"] for n in ticks if n >= nothing)
    if ticks != list(range(ticks[-1] + 1)):
        raise SystemExit(f"{who}: REFUSED: the stills are not of every tick: {ticks}")
    note(f"THE COUNT: the first still that is one with its floor, pixel for pixel, is {nothing} ticks after the strike's last; every later still ({', '.join(str(n) for n in ticks if n > nothing)}) is {'one with its floor too' if after_nothing else 'NOT one with its floor'}")
    # THE STEPS between two neighbouring ticks (every tick, not the shown alone).
    lost, fall, jump = (0.0, 0), (0, 0), (0, 0)
    for n in ticks[:-1]:
        a, b = got[n], got[n + 1]
        lost = max(lost, ((a["lead"] - b["lead"]) / first["lead"], n))
        fall = max(fall, (a["most"] - b["most"], n))
        jump = max(jump, (int(np.abs(a["levels"] - b["levels"]).max()), n))
    note(f"THE STEPS between neighbouring ticks: the most litter lost (the lead's measure) {lost[0] * 100:.1f} in 100 of the strike's last tick's ({lost[1]} to {lost[1] + 1}); the brightest pixel falls {fall[0]} levels at the most ({fall[1]} to {fall[1] + 1}); the most any one pixel changes {jump[0]} levels ({jump[1]} to {jump[1] + 1})")
    note(f"the lead's measure at every tick: {', '.join(str(got[n]['lead']) for n in ticks)}")
    note(f"the brightest pixel at every tick: {', '.join(str(got[n]['most']) for n in ticks)}")

    # A still of the settle that is one with its floor is not shown twice: the words say the dust is gone.
    shown = [n for n in ticks if n % EVERY == 0 and not got[n]["same"]]
    gone = [n for n in ticks if n % EVERY == 0 and got[n]["same"]]
    without = next((n for n in shown if n > 0), None)
    if without is None:
        raise SystemExit(f"{who}: there is no still after the strike's last tick")
    lines = refuse_equal([(f"settle {n}", settle[n]) for n in shown] + [(f"floor {without} (without the child)", floor[without])], who)
    for line in lines:
        print(line)

    # The cut: the place in the window whose cut holds the most of the dust that is left after the strike's last tick.
    cw, ch = min(int(CUT_L[0] * ppl), w), min(int(CUT_L[1] * ppl), h)
    left = sum(got[n]["mask"].astype(np.int32) for n in ticks if n > 0 and got[n]["px"])
    if not isinstance(left, np.ndarray) or not left.any():
        left = first["mask"].astype(np.int32)
    acc = np.pad(left.cumsum(0).cumsum(1), ((1, 0), (1, 0)))
    best, x0, y0 = -1, 0, 0
    for y in range(0, h - ch + 1, STEP):
        for x in range(0, w - cw + 1, STEP):
            s = int(acc[y + ch, x + cw] - acc[y, x + cw] - acc[y + ch, x] + acc[y, x])
            if s > best:
                best, x0, y0 = s, x, y
    in_cut = {n: int(got[n]["mask"][y0:y0 + ch, x0:x0 + cw].sum()) for n in ticks}
    # The spot at 300%: the place in the cut where the same dust differs the most from its floor, summed
    # over its pixels and the ticks (where it shows best: dust on a pale stone hardly differs).
    sp = int(round(SPOT_L * ppl))
    strong = sum((got[n]["levels"] * got[n]["mask"]).astype(np.int64) for n in ticks if n > 0 and got[n]["px"])
    if not isinstance(strong, np.ndarray) or not strong.any():
        strong = (first["levels"] * first["mask"]).astype(np.int64)
    acc = np.pad(strong.cumsum(0).cumsum(1), ((1, 0), (1, 0)))
    best, sx, sy = -1, x0, y0
    bodies = [f0["rider"], f0["banner"]] + list(f0.get("guardsAt", []))
    clear = CLEAR_L * ppl
    for y in range(y0, y0 + ch - sp + 1, STEP // 2):
        for x in range(x0, x0 + cw - sp + 1, STEP // 2):
            # A STAND-IN or the knight in the spot hides the dust it is there to show.
            if any(x - clear < b["x"] < x + sp + clear and y - clear < b["y"] < y + sp + clear for b in bodies):
                continue
            q = int(acc[y + sp, x + sp] - acc[y, x + sp] - acc[y + sp, x] + acc[y, x])
            if q > best:
                best, sx, sy = q, x, y
    note(f"the cut at 100%: {cw} x {ch} px at ({x0}, {y0}); litter in it at each tick: {', '.join(f'{n}: {in_cut[n]}' for n in ticks)} px")

    small = ImageFont.truetype(FONT, 13)
    bold = ImageFont.truetype(BOLD, 14)
    head = ImageFont.truetype(BOLD, 18)

    def wrap(words, f, width):
        res, line = [], ""
        for word in words.split():
            tried = f"{line} {word}".strip()
            if line and f.getlength(tried) > width - 4:
                res.append(line)
                line = word
            else:
                line = tried
        return res + [line]

    panel = Image.new("RGB", (PANEL, PANEL_MOST), PAPER)
    ink = ImageDraw.Draw(panel)
    ty = 0

    def say(words, f=small, gap_after=3):
        nonlocal ty
        for part in wrap(words, f, PANEL):
            if ty + 17 > PANEL_MOST:
                raise SystemExit(f"{who}: the panel's words do not fit")
            ink.text((0, ty), part, fill=INK, font=f)
            ty += 17
        ty += gap_after

    for where, words in WORDS:
        say(where, bold, 0)
        say(words, small, 6)
    say("READ FROM THESE STILLS (dev/settle-sheet.py; a tool's figures, STATED)", bold, 0)
    lit = [n for n in shown if got[n]["px"]]
    every = ticks
    ticks = [n for n in every if n % EVERY == 0]
    say(f"The stills set side by side differ, each from each ({len(lines)} pairs: differ.py, MEASURED). "
        f"The floors (nothing handed) of all {len(every)} ticks are {('one picture, pixel for pixel: WITHOUT THE CHILDREN every tick after the strike\'s last is cell ' + str(min(WHOLES, len(shown)) + 2)) if one_floor else 'not one picture'}. "
        f"THE COUNT OF TICKS TO NOTHING: {nothing} (the first tick after the strike's last whose still is one with its floor, pixel for pixel; {'every later still is one with its floor too' if after_nothing else 'A LATER STILL IS NOT'}); a still was made of every tick, 0 to {every[-1]}. "
        f"THE STEPS BETWEEN TWO NEIGHBOURING TICKS, of all {len(every)}: the most litter lost in one tick, by the lead's measure (pixels more than {LEAD_OVER} levels of 255 off the floor), is {lost[0] * 100:.1f} in 100 of the strike's last tick's ({lost[1]} to {lost[1] + 1} ticks after); the brightest pixel falls {fall[0]} levels at the most in one tick ({fall[1]} to {fall[1] + 1}); the most ANY ONE PIXEL changes in one tick is {jump[0]} levels of 255 ({jump[1]} to {jump[1] + 1}). "
        f"THE LEAD'S MEASURE at the shown ticks ({', '.join(str(n) for n in ticks)}): {', '.join(str(got[n]['lead']) for n in ticks)} px. "
        f"THE BRIGHTEST PIXEL, levels of 255 from its floor, at the same ticks: {', '.join(str(got[n]['most']) for n in ticks)}. "
        f"THE LITTER by the tool's own measure (a channel {NEAR} levels or more from the same tick with nothing handed), in 100 of the strike's last tick's: {', '.join(f'{got[n]['px'] / first['px'] * 100:.0f}' for n in ticks)}; on the mean {', '.join(f'{got[n]['mean']:.0f}' for n in lit)} levels from the floor. "
        f"WHERE, in L from the banner's foot, nearest to farthest, at the strike's last tick {first['near']:.2f} to {first['front']:.2f}. "
        f"NOTHING BEYOND: the farthest pixel of litter against the strike's last tick's, at the most {max((got[n]['farthest'] - first['farthest']) * ppl for n in every if n > 0 and got[n]['px']):+.1f} px at any tick. "
        f"NOTHING ANEW AND NOTHING MOVED, as far as a picture tells: of a tick's litter pixels, so many were no litter at the strike's last tick, at the most {max(got[n]['new'] for n in every if n > 0 and got[n]['px'])} at any tick. "
        + (f"GONE: {', '.join(str(n) for n in gone)} ticks after the strike's last the still is one with its floor, pixel for pixel: not shown. " if gone else "No shown tick is one with its floor. ")
        + f"The cut of the cells at 100% is {cw} x {ch} px, placed where the most dust is left after the strike's last tick (the white box in cell 1, the sheet's own); the spot at {BIG * 100}% is {sp} x {sp} px of it, where that dust differs the most from its floor and no body stands.")
    faults = arg(argv, "--faults")
    if faults:
        say("WHAT A FRESH EYE WOULD FAULT (the painter's own list, kinds of kit/FAULTS.md)", bold, 0)
        for line in open(faults).read().splitlines():
            if line.strip():
                say(line.strip(), small, 3)

    def whole(pic, boxed):
        half = ring_px + BEYOND_L * ppl
        wx0, wy0 = int(max(0, mx - half)), int(max(0, my - half))
        wx1, wy1 = int(min(w, mx + half)), int(min(h, my + half))
        im = Image.fromarray(pic[wy0:wy1, wx0:wx1])
        im = im.resize((int(im.width * WHOLE), int(im.height * WHOLE)), Image.LANCZOS)
        if boxed:
            ImageDraw.Draw(im).rectangle([(x0 - wx0) * WHOLE, (y0 - wy0) * WHOLE, (x0 + cw - wx0) * WHOLE, (y0 + ch - wy0) * WHOLE], outline=BOX, width=1)
        return im

    def cut(pic):
        return Image.fromarray(pic[y0:y0 + ch, x0:x0 + cw])

    def when(n):
        return "THE STRIKE'S LAST TICK" if n == 0 else f"{n} TICKS AFTER"

    # The whole ring at so many of the shown ticks, spread from the first to the last.
    picked = sorted({shown[round(k * (len(shown) - 1) / max(1, WHOLES - 1))] for k in range(min(WHOLES, len(shown)))})
    wholes = [(whole(settle[n], n == 0), f"{WHOLE * 100:.0f}%: {when(n)}" + (". The box: the cut below. STAND-INS" if n == 0 else "")) for n in picked]
    cuts = [(cut(settle[n]), f"100%: {when(n)}" + (": the band and what hangs" if n == 0 else "")) for n in shown]
    cuts.insert(1, (cut(floor[without]), f"100%: {without} TICKS AFTER, WITHOUT THE CHILDREN (today): nothing"))
    def spot(pic):
        return Image.fromarray(pic[sy:sy + sp, sx:sx + sp]).resize((sp * BIG, sp * BIG), Image.NEAREST)

    spots = [(spot(settle[n]), f"{BIG * 100}%: {when(n)}") for n in shown]
    rows = [wholes] + [cuts[i:i + PER_ROW] for i in range(0, len(cuts), PER_ROW)] + [spots[i:i + PER_ROW] for i in range(0, len(spots), PER_ROW)]

    grid_w = max(sum(im.width for im, _ in cells) + GUTTER * (len(cells) - 1) for cells in rows)
    top = 66
    y = top
    lay = []
    for cells in rows:
        x = GUTTER
        tall = max(im.height for im, _ in cells)
        for im, words in cells:
            lay.append((im, words, x, y))
            x += im.width + GUTTER
        y += tall + LABEL + GUTTER
    width_px = GUTTER * 3 + grid_w + PANEL
    height = max(y, top + ty + GUTTER)
    sheet = Image.new("RGB", (width_px, height), PAPER)
    pen = ImageDraw.Draw(sheet)
    for q, part in enumerate(wrap(arg(argv, "--title", f"The Roar's gust, the settle, {land}, {window}"), head, width_px - GUTTER * 2)[:2]):
        pen.text((GUTTER, 10 + q * 24), part, fill=INK, font=head)
    sheet.paste(panel.crop((0, 0, PANEL, ty)), (GUTTER * 2 + grid_w, top))
    for k, (im, words, x, yq) in enumerate(lay):
        for q, part in enumerate(wrap(f"{k + 1}. {words}", small, im.width)[:2]):
            pen.text((x, yq + q * 16), part, fill=INK, font=small)
        sheet.paste(im, (x, yq + LABEL))
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    sheet.save(out, optimize=True)
    size = os.path.getsize(out)
    print(f"{who}: wrote {out}, {width_px} x {height}, {size} B; the cell WITHOUT THE CHILDREN is cell {len(wholes) + 2}")
    if size >= MOST_BYTES:
        os.remove(out)
        raise SystemExit(f"{who}: the sheet is {size} B, {MOST_BYTES} B or more: not kept")


if __name__ == "__main__":
    main(sys.argv[1:])
