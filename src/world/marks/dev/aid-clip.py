"""The films and the strip of THE FACING AID'S CLIP BY HAND, from the frames of dev/aid-clip.mjs.

    python3 src/world/marks/dev/aid-clip.py --dir <frames> --main <sha8> --out <folder>

The lead's word of Dec 5, 2026, 6:03 PM MT: "About 4 s on the upright phone, the pick turning with the stick
through a full turn and a halt, beside the Greatswords cut; and the SAME ride twice side by side, steel left
and the contact shadows tone right, on the palest and on the darkest floor". NOTHING OF THE GAME IS BUILT.

For each floor: every picture of the ride in steel is set left of the same tick's in the shadow tone, at 100
percent (the frames' own px, none scaled), under one line of words. PROVED before a film is written (the
lead's rule of Dec 3, 2026, 11:33 PM MT; differ.py, refuse_equal): at EVERY tick the two tones differ, pixel
for pixel; and the tool says in how many px the two differ at the least, how many of the ride's pictures are
unlike each other, and how far the aid's px move from one tick to the next at the most (read off the
pictures: the middle of the px the two tones differ in). A film is an .mp4 of the frames at the rules' ticks
a second (ffmpeg, x264, yuv420p); it is committed nowhere. The strips (a PNG under 3 MB a floor): the ticks
of `--ticks` of each film, steel over the shadow tone, at 100 percent, each cell cut out about his feet, for
an eye that reads stills. `--no-film` measures and writes the strips alone.
"""
import argparse
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from differ import refuse_equal  # noqa: E402

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
BG = (22, 24, 29)
INK = (235, 235, 235)
DIM = (170, 170, 170)
MOST_BYTES = 2_900_000
FLOOR_WORDS = {"pale": "palest floor", "dark": "darkest floor"}
HEAD = 44
GAP = 6


# The strips' cut about his feet, in L (the tool's own: a sheet's layout, nothing of the game).
CUT_L = {"side": 1.25, "up": 2.2, "down": 1.1}


def px(path):
    return np.array(Image.open(path).convert("RGB"))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--main", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--ticks", default="10,45,77,90,135,143,160,210", help="the strips' ticks of the ride")
    ap.add_argument("--no-film", action="store_true", help="measure and write the strips only")
    a = ap.parse_args()
    facts = json.load(open(os.path.join(a.dir, "FACTS.json")))
    os.makedirs(a.out, exist_ok=True)
    small, bold = ImageFont.truetype(FONT, 13), ImageFont.truetype(BOLD, 15)
    rides = {(r["floor"], r["tone"]): r for r in facts["rides"]}
    window = facts["rides"][0]["window"]
    words = {"phoneUpright": "upright phone", "wide": "wide"}.get(window, window)
    strips = []
    ticks = [int(t) for t in a.ticks.split(",")]
    for floor in ("pale", "dark"):
        left, right = rides[(floor, "steel")], rides[(floor, "shadow")]
        n = len(left["frames"])
        if n != len(right["frames"]):
            raise SystemExit(f"aid clip: {floor}: the two rides are not one length")
        w, h = left["part"]["w"], left["part"]["h"]
        W = w * 2 + GAP
        W += W % 2
        H = HEAD + h
        H += H % 2
        tmp = os.path.join(a.dir, f"film-{floor}")
        if not a.no_film:
            os.makedirs(tmp, exist_ok=True)
        least = None
        moves = []
        last = None
        unlike = set()
        cells = []
        for k in range(n):
            fl, fr = left["frames"][k], right["frames"][k]
            if fl["way"] != fr["way"] or fl["gallop"] != fr["gallop"] or fl["cuts"] != fr["cuts"]:
                raise SystemExit(f"aid clip: {floor} tick {k}: the two rides are not the same ride")
            pl = px(os.path.join(a.dir, os.path.basename(fl["file"])))
            pr = px(os.path.join(a.dir, os.path.basename(fr["file"])))
            # The proof: the two tones of one tick are two pictures.
            refuse_equal([(f"{floor} steel tick {k}", pl), (f"{floor} shadow tick {k}", pr)], "aid clip")
            d = np.any(pl != pr, axis=-1)
            c = int(np.count_nonzero(d))
            least = c if least is None else min(least, c)
            ys, xs = np.nonzero(d)
            mid = (float(xs.mean()), float(ys.mean()))
            if last is not None:
                moves.append(float(np.hypot(mid[0] - last[0], mid[1] - last[1])))
            last = mid
            unlike.add(fl["sha"])
            if k in ticks:
                cells.append((k, fl, pl, pr))
            if a.no_film:
                continue
            frame = Image.new("RGB", (W, H), BG)
            g = ImageDraw.Draw(frame)
            g.text((8, 4), f"FACING AID BY HAND, nothing built · main {a.main} · {words} at 100% · {FLOOR_WORDS[floor]}", font=bold, fill=INK)
            g.text((8, 25), "STEEL", font=small, fill=INK)
            g.text((w + GAP + 8, 25), "THE CONTACT SHADOW'S TONE", font=small, fill=INK)
            state = "at the gallop, the stick going round" if fl["gallop"] else "HALTED: the aid as it last pointed"
            g.text((w - 8 - g.textlength(state, font=small), 25), state, font=small, fill=DIM)
            frame.paste(Image.fromarray(pl), (0, HEAD))
            frame.paste(Image.fromarray(pr), (w + GAP, HEAD))
            frame.save(os.path.join(tmp, f"{k:03d}.png"))
        hz = left["hz"]
        top = int(np.argmax(moves))
        fast = sum(1 for m in moves if m > 2 * np.median(moves))
        print(f"aid clip: {floor}: MEASURED: at every one of {n} ticks the two tones differ, in {least} px at the least; {len(unlike)} of {n} pictures of the steel ride are unlike each other; the aid's middle moves {max(moves):.1f} px a tick at the most (into tick {top + 1}, the way at {left['frames'][top + 1]['way'] % 360:.0f} degrees; {max(moves) / left['pxPerL']:.3f} L), {np.median(moves):.1f} px at the middle, and over twice that in {fast} ticks")
        strips.append((floor, cells, w, h, left))
        if a.no_film:
            continue
        film = os.path.join(a.out, f"Dusk Knight - facing aid by hand, the blade turning with the stick, steel and shadow tone, {words}, {FLOOR_WORDS[floor]} on main {a.main} - {W}x{H}.mp4")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(hz), "-i", os.path.join(tmp, "%03d.png"), "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-pix_fmt", "yuv420p", "-movflags", "+faststart", film], check=True)
        print(f"aid clip: {film}: {n} pictures at {hz} a second ({n / hz:.2f} s), {os.path.getsize(film)} bytes")
    # The strips: for each floor one, a row of steel over a row of the shadow tone, a cell at each of `--ticks`,
    # at 100 percent (no px scaled), cut out about his feet so that the PNG stays under the proofs' limit.
    f1 = ImageFont.truetype(FONT, 12)
    for floor, cells, w, h, ride in strips:
        ppl = ride["pxPerL"]
        half, up, down = int(CUT_L["side"] * ppl), int(CUT_L["up"] * ppl), int(CUT_L["down"] * ppl)
        cw, ch = 2 * half, up + down
        LEFT, TOP, ROWH = 96, 66, ch + 18
        sheet = Image.new("RGB", (LEFT + len(cells) * (cw + 3) + 6, TOP + 2 * ROWH + 30), BG)
        g = ImageDraw.Draw(sheet)
        g.text((8, 6), f"DUSK KNIGHT · THE FACING AID IN MOTION, stills of the clip · the blade, clear of his picture · {words} at 100% · {FLOOR_WORDS[floor]}", font=ImageFont.truetype(BOLD, 15), fill=INK)
        g.text((8, 28), f"BY HAND, NOTHING BUILT (main {a.main}): the rider is moved by hand, the way going once round with the clock from right, then a halt;", font=f1, fill=DIM)
        g.text((8, 44), f"the Greatsword's two side cuts listed about the way. Each cell is cut out about his feet ({CUT_L['side']} L to each side, {CUT_L['up']} up, {CUT_L['down']} down): a cut may run off it.", font=f1, fill=DIM)
        named = []
        y = TOP
        for tone, which in (("steel", 2), ("shadow tone", 3)):
            g.text((6, y + 4), tone, font=f1, fill=INK)
            for i, cell in enumerate(cells):
                k, fl = cell[0], cell[1]
                fx, fy = int(round(fl["feet"]["x"])), int(round(fl["feet"]["y"]))
                x0, y0 = max(0, min(w - cw, fx - half)), max(0, min(h - ch, fy - up))
                im = Image.fromarray(cell[which][y0:y0 + ch, x0:x0 + cw])
                x = LEFT + i * (cw + 3)
                sheet.paste(im, (x, y))
                named.append((f"{floor} {tone} tick {k}", np.array(im)))
                t = f"t {k} · {fl['way'] % 360:.0f}°" + (" · cut" if fl["cuts"] else "") + ("" if fl["gallop"] else " · halt")
                g.text((x + 2, y + ch + 2), t, font=f1, fill=DIM)
            y += ROWH
        proof = refuse_equal(named, "aid clip strip")
        g.text((8, y + 6), f"MEASURED on these cells: the {len(named)} differ, each from each ({len(proof)} pairs, differ.py); in the film the two tones differ at every tick.", font=f1, fill=INK)
        out = os.path.join(a.out, f"Dusk Knight - facing aid by hand, stills of the clip, steel over shadow tone, {words}, {FLOOR_WORDS[floor]} on main {a.main} - {sheet.width}x{sheet.height}.png")
        sheet.save(out, optimize=True)
        size = os.path.getsize(out)
        if size >= MOST_BYTES:
            os.remove(out)
            raise SystemExit(f"aid clip: REFUSED: the strip would be {size} bytes")
        print(f"aid clip: {out}: {sheet.width}x{sheet.height}, {size} bytes; {len(proof)} pairs differ")


if __name__ == "__main__":
    main()
