# THE FILMS AND THE STRIPS OF THE CHASE (MARKS 164; the lead's orders of Dec 8, 2026, 8:06 AM and 8:15 AM MT:
# "(b) IN MOTION. A film and a strip of its stills"), from the stills and the facts of
# dev/status-chase-still.mjs (one cast, one window):
#   python3 -B src/world/marks/dev/status-chase-film.py --facts <dir>/<cast>-<window>-FACTS.json
#       --film-dir <folder> [--proof-dir <folder>] [--faults <txt>] [--strips-only]
# It writes two films into --film-dir (NO film is a proof of the repo; none is committed) and, with
# --proof-dir, two strips at true size, which are:
#   the LONG film, the whole chase at every fourth step of the rules' clock, as drawn now beside the rows of
#     a huddle as one row (the offer (b));
#   the HOP film, the one second round the greatest move of a joined row in one step, at EVERY step, at true
#     speed and then at a quarter: as drawn now, the one row, and the one row with the least cure (eased).
# NOT HELD: the rules' clock runs. On the page no weapon fires, the knight takes no harm, the director brings
# nobody, and the words are laid and ended by hand (dev/status-chase.ts): the films say so in their first line.
# Every picture is drawn by the game's own drawer on the dev page; this script pastes no mark.
# IT PROVES before it writes, from the DRAWN pictures and the rows the code laid (the facts): that no two
# drawn steps next to each other are one picture, way by way; that `now` and `joined` are one picture in
# every step where the code joins no row and differ in every step where it joins one; that `eased` and
# `joined` are one picture where their rows stand in one place and differ where a row stands a pixel or more
# apart; and it READS BACK the rows from the picture: where a way differs from the bare still of its step
# lies about the boxes of the marks the code laid and nowhere else, and every such box holds a difference
# but for the few that lie under a picture drawn in front of them (the knight's, a nearer hound's): those are
# counted and named, and are a fault of the proof where they are more than a named share of the boxes.
# Else nothing is written. The numbers here are the films' own and none is a number of the game.
# THE PAIR SMALL (the tool's --pair small; the computer): the long film and its strip alone, as drawn now
# beside the same rows at the chip's size; no hop second (nothing joins). Proved: no two drawn steps next to
# each other one picture; now and small differ in every drawn step where a row is laid at another size and
# are one picture where none is; and the same read-back.
import argparse
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
INK = (20, 20, 24)
PAPER = (244, 242, 236)
MARKED = (150, 20, 20)
# The films' own: the gap between panels; the hop film's panel (px, true size); how many pictures the first
# stands before a run and the last after it; how often the true speed is run; how many pictures a step
# stands at a quarter; the encoder's quality (x264's crf). The strips': the cut of a still on them (px: of
# the hop strip the least, grown to hold both ends of the hop and HOP_ROOM marks about them), the steps of the
# hop strip counted from the hop's own (fewer where the strip weighs too much), and the most a strip may weigh (bytes). The read-back's: how far about a mark's box its
# picture may reach, as a share of a mark, the least share of a box that must differ from the bare still,
# the greatest share of the boxes read that may hold less (marks under a picture in front), and how many
# of those a sheet names (the log names all).
PAD = 10
HOP_PANEL = (620, 760)
HOLD = 30
REST = 30
TRUE_RUNS = 3
QUARTER = 4
HOP_CUT = (260, 220)
HOP_ROOM = 3.0
HOP_COLS = ((-1, 0, 8, 20), (-1, 0, 12), (-1, 0))
CRF = 22
LONG_CUT = (520, 380)
MOST = 2_900_000
REACH = 0.5
LEAST = 0.02
HIDDEN = 0.05
NAMED = 4
WINDOWS = {"wide": "computer", "ipad": "iPad", "phoneUpright": "upright phone", "phoneSideways": "sideways phone"}
CASTS = {
    "same": ("i", "the same two words on each hound (Burn and Shock)"),
    "differ": ("ii", "the words differ: a third of the hounds with Burn, a third with Burn and Shock, a third with none"),
    "turn": ("iii", "Burn on each; Shock is laid on every second hound at second 4, Burn ends on every hound at second 8"),
}
WAYS = {"now": "AS DRAWN NOW: each hound its own row", "joined": "ONE ROW (b): the rows of a huddle as one row", "eased": "ONE ROW with the least cure: a row glides, at most a quarter of a mark a step", "small": "AS DRAWN NOW at the chip's size"}


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)


def wrap(words, fnt, broad):
    out, line = [], ""
    for word in words.split():
        tried = (line + " " + word).strip()
        if line and fnt.getlength(tried) > broad:
            out.append(line)
            line = word
        else:
            line = tried
    return out + ([line] if line else [])


def even(n):
    return int(n) // 2 * 2


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--facts", required=True)
    p.add_argument("--film-dir", required=True)
    p.add_argument("--proof-dir")
    p.add_argument("--faults")
    p.add_argument("--strips-only", action="store_true")
    q = p.parse_args()
    with open(q.facts) as f:
        facts = json.load(f)
    cast, window = facts["cast"], facts["window"]
    hz, every, steps = int(facts["chase"]["hz"]), int(facts["every"]), int(facts["steps"])
    name = WINDOWS[window]
    W, H = facts["width"], facts["height"]
    cw, ch = facts["cut"]["w"], facts["cut"]["h"]
    hop = facts["hop"]
    mark = facts["measured"]["now"]["mark"]
    small = facts.get("pair") == ["now", "small"]
    pair = ("now", "small") if small else ("now", "joined")
    mark_small = facts["measured"]["small"]["mark"] if small else mark
    rec = {(s["kind"], s["step"], s["way"]): s for s in facts["stills"]}
    cache = {}

    def pic(kind, step, way):
        key = (kind, step, way)
        if key not in cache:
            if len(cache) > 12:
                cache.pop(next(iter(cache)))
            cache[key] = np.asarray(Image.open(os.path.join(ROOT, rec[key]["file"])).convert("RGB"))
            if cache[key].shape[:2] != (ch, cw):
                sys.exit(f"status chase film: {rec[key]['file']} is not the cut {cw}x{ch}")
        return cache[key]

    def places(kind, step, way):
        return sorted((tuple(r["ids"]), round(r["x"], 3), round(r["foot"], 3)) for r in rec[(kind, step, way)]["rows"])

    long_steps = sorted(s for (k, s, w) in rec if k == "long" and w == "now")
    hop_steps = sorted(s for (k, s, w) in rec if k == "hop" and w == "now")
    bare_steps = sorted(s for (k, s, w) in rec if k == "bare")
    if long_steps != list(range(0, steps, every)) or hop_steps != ([] if small else list(range(hop["from"], hop["from"] + hop["steps"]))):
        sys.exit("status chase film: the stills are not the steps the facts name")

    # THE PROOFS.
    faults = []
    counts = {"next": 0, "one": 0, "joinedDiffer": 0, "easedOne": 0, "easedDiffer": 0, "easedUnjudged": 0, "read": 0, "boxes": 0, "hidden": 0, "smallOne": 0, "smallDiffer": 0}
    hidden = []
    reach_most = 0.0
    for kind, list_, ways in (("long", long_steps, pair), ("hop", hop_steps, ("now", "joined", "eased"))):
        for i, s in enumerate(list_):
            for way in ways:
                if i > 0:
                    counts["next"] += 1
                    if np.array_equal(pic(kind, s, way), pic(kind, list_[i - 1], way)):
                        faults.append(f"{kind} {way}: steps {list_[i - 1]} and {s} are one picture")
            if small:
                # The pair small: the pictures differ where a row is laid at another size, and are one where none is.
                sized = [round(r["size"], 6) for r in rec[(kind, s, "now")]["rows"]] != [round(r["size"], 6) for r in rec[(kind, s, "small")]["rows"]]
                same = np.array_equal(pic(kind, s, "now"), pic(kind, s, "small"))
                if sized and same:
                    faults.append(f"{kind} step {s}: the code lays a row at the chip's size and the pictures of now and small are one")
                if not sized and not same:
                    faults.append(f"{kind} step {s}: the code lays every row at one size and the pictures of now and small differ")
                counts["smallDiffer" if sized else "smallOne"] += 1
            else:
                joins = any(len(r["ids"]) > 1 for r in rec[(kind, s, "joined")]["rows"])
                same = np.array_equal(pic(kind, s, "now"), pic(kind, s, "joined"))
                if joins and same:
                    faults.append(f"{kind} step {s}: the code joins a row and the pictures of now and joined are one")
                if not joins and not same:
                    faults.append(f"{kind} step {s}: the code joins no row and the pictures of now and joined differ")
                counts["joinedDiffer" if joins else "one"] += 1
            if "eased" in ways:
                a, b = places(kind, s, "eased"), places(kind, s, "joined")
                far = max((max(abs(x[1] - y[1]), abs(x[2] - y[2])) for x, y in zip(a, b)), default=0) if [x[0] for x in a] == [y[0] for y in b] else 1e9
                same = np.array_equal(pic(kind, s, "eased"), pic(kind, s, "joined"))
                if far == 0:
                    counts["easedOne"] += 1
                    if not same:
                        faults.append(f"hop step {s}: eased and joined stand in one place and their pictures differ")
                elif far >= 1:
                    counts["easedDiffer"] += 1
                    if same:
                        faults.append(f"hop step {s}: an eased row stands {far:.1f} px from the joined and the pictures are one")
                else:
                    counts["easedUnjudged"] += 1
            # THE READ-BACK against the bare still of the step.
            if s in bare_steps:
                bare = pic("bare", s, "bare")
                for way in ways:
                    diff = np.any(pic(kind, s, way) != bare, axis=2)
                    near = np.zeros_like(diff)
                    grow = int(np.ceil(REACH * (mark_small if way == "small" else mark)))
                    for r in rec[(kind, s, way)]["rows"]:
                        for x0, y0, x1, y1 in r["boxes"]:
                            counts["boxes"] += 1
                            bx0, by0, bx1, by1 = max(0, int(np.floor(x0))), max(0, int(np.floor(y0))), min(cw, int(np.ceil(x1))), min(ch, int(np.ceil(y1)))
                            near[max(0, by0 - grow):by1 + grow, max(0, bx0 - grow):bx1 + grow] = True
                            if bx1 <= bx0 or by1 <= by0:
                                continue
                            held = diff[by0:by1, bx0:bx1].mean()
                            if held < LEAST:
                                # A mark that left no trace: it must lie whole in the boxes of the pictures of the knight and of the hounds but its own bearer
                                # (a mark under a picture drawn in front of it), else it is a fault; counted, and a fault of the proof where they are many.
                                counts["hidden"] += 1
                                hidden.append(f"{kind} step {s} {way}: body {r['bearer']}")
                                under = np.zeros((by1 - by0, bx1 - bx0), dtype=bool)
                                own = {r["bearer"]}
                                still = rec[(kind, s, way)]
                                for pb in ([still["rider"]] if still.get("rider") else []) + [p["box"] for p in still.get("pictures", []) if p["id"] not in own]:
                                    px0, py0, px1, py1 = int(np.floor(pb[0])) - bx0, int(np.floor(pb[1])) - by0, int(np.ceil(pb[2])) - bx0, int(np.ceil(pb[3])) - by0
                                    under[max(0, py0):max(0, py1), max(0, px0):max(0, px1)] = True
                                if not under.all():
                                    faults.append(f"{kind} step {s} {way}: the mark of body {r['bearer']} left no trace in the picture and {int((~under).sum())} px of its box lie under no other body's picture")
                    out = diff & ~near
                    if out.any():
                        faults.append(f"{kind} step {s} {way}: {int(out.sum())} px differ from the bare still away from every mark's box")
                    counts["read"] += 1
                    if diff.any():
                        ys, xs = np.nonzero(diff)
                        tight = np.zeros_like(diff)
                        for r in rec[(kind, s, way)]["rows"]:
                            for x0, y0, x1, y1 in r["boxes"]:
                                tight[max(0, int(np.floor(y0))):int(np.ceil(y1)), max(0, int(np.floor(x0))):int(np.ceil(x1))] = True
                        over = diff & ~tight
                        if over.any():
                            # The greatest distance of a differing pixel from the boxes, by growing them a pixel at a time.
                            g = 0
                            grown = tight
                            while (diff & ~grown).any() and g < grow + 1:
                                g += 1
                                pad = np.zeros_like(tight)
                                pad[g:, :] |= tight[:-g, :]
                                pad[:-g, :] |= tight[g:, :]
                                wide = pad | tight
                                grown = wide.copy()
                                grown[:, g:] |= wide[:, :-g]
                                grown[:, :-g] |= wide[:, g:]
                            reach_most = max(reach_most, g)
    if counts["hidden"] > HIDDEN * counts["boxes"]:
        faults.append(f"{counts['hidden']} of the {counts['boxes']} boxes read hold no difference from the bare still: more than {HIDDEN} of them ({'; '.join(hidden[:6])})")
    proved = (
        f"PROVED from the drawn pictures of {cast} on the {name}: {counts['next']} pairs of neighbouring drawn steps, none one picture; "
        + (f"now and the chip's size different pictures in each of the {counts['smallDiffer']} drawn steps where the code lays a row at the chip's size, and one picture in the {counts['smallOne']} where it lays none so; " if small else
           f"now and joined one picture in each of the {counts['one']} drawn steps where the code joins no row and different in each of the {counts['joinedDiffer']} where it joins one; "
           f"eased and joined one picture in {counts['easedOne']} steps where they stand in one place, different in {counts['easedDiffer']} where a row stands a pixel or more apart ({counts['easedUnjudged']} steps under a pixel apart not judged); ")
        + (
        f"READ BACK against the bare still in {counts['read']} stills: every difference lies within {REACH} of a mark of the {counts['boxes']} boxes the code laid (the farthest {reach_most:.0f} px from a box), and every box holds one but {counts['hidden']}, each of them whole inside the picture boxes of the knight and of hounds other than its bearer (a mark under a picture drawn in front of it{': ' + '; '.join(hidden[:NAMED]) if hidden else ''}{f'; and {len(hidden) - NAMED} more, named in the log' if len(hidden) > NAMED else ''})."
        )
    )
    if faults:
        if q.faults:
            with open(q.faults, "w") as f:
                f.write("\n".join(faults) + "\n")
        sys.exit(f"status chase film: NOT PROVED, {len(faults)} faults; the first: " + " | ".join(faults[:4]))
    print("status chase film: " + proved)
    if len(hidden) > NAMED:
        print("status chase film: the marks under a picture in front, all: " + "; ".join(hidden))

    os.makedirs(q.film_dir, exist_ok=True)
    roman, words = CASTS[cast]
    viewer = "On this test page no weapon fires, the knight takes no harm, nobody else arrives, and the status words are put on and taken off by hand."
    moved = "The knight and the hounds move by the game's own rules and the camera is the game's own; the game's clock runs (NOT HELD)."
    drawn = f"Drawn in {facts.get('drawing', 'UNKNOWN')}: the GPU is UNKNOWN. Working pictures, not approved. DEV PAGE ALONE."
    m = facts["measured"]

    def encoder(path, size, rate):
        return subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{size[0]}x{size[1]}", "-r", str(rate), "-i", "-",
                                 "-c:v", "libx264", "-preset", "medium", "-crf", str(CRF), "-pix_fmt", "yuv420p", "-movflags", "+faststart", path], stdin=subprocess.PIPE)

    def head(d, lines, fonts, broad):
        y = 6
        for text, fnt in zip(lines, fonts):
            for line in wrap(text, fnt, broad):
                d.text((PAD, y), line, font=fnt, fill=INK)
                y += fnt.size + 6
        return y + 4

    def head_height(lines, fonts, broad):
        return 10 + sum(len(wrap(t, f, broad)) * (f.size + 6) for t, f in zip(lines, fonts))

    def tag(d, x, y, text, fnt, fill=INK):
        d.rectangle((x, y, x + fnt.getlength(text) + 12, y + fnt.size + 8), fill=PAPER)
        d.text((x + 6, y + 3), text, font=fnt, fill=fill)

    written = []

    # THE LONG FILM.
    rate = hz // every
    f_head, f_small, f_tag, f_foot = font(26, True), font(19), font(20, True), font(24, True)
    FW = even(2 * cw + 3 * PAD)
    lines = [
        f"Dusk Knight: status rows over 12 moving hounds, cast ({roman}): {words}. LEFT as drawn now, RIGHT " + (f"the same rows AT THE CHIP'S SIZE ({mark_small:.0f} px)." if small else "the rows of a huddle as ONE row (offer b)."),
        f"{viewer} {moved}",
        f"The {name} {W}x{H}, a cut of {cw}x{ch} px at true size; a mark {mark:.0f} px. {rate} pictures a second: every {every}th step of the game's clock ({hz} a second), true speed. {drawn}",
    ]
    fonts = [f_head, f_small, f_small]
    HEAD = head_height(lines, fonts, FW - 2 * PAD)
    FOOT = 44
    FH = even(HEAD + ch + FOOT + 1)

    def long_frame(s):
        im = Image.new("RGB", (FW, FH), PAPER)
        d = ImageDraw.Draw(im)
        head(d, lines, fonts, FW - 2 * PAD)
        for j, way in enumerate(pair):
            x = PAD + j * (cw + PAD)
            im.paste(Image.fromarray(pic("long", s, way)), (x, HEAD))
            tag(d, x, HEAD, f"{WAYS[way]}   rows {len(rec[('long', s, way)]['rows'])}", f_tag)
        d.text((PAD, HEAD + ch + 8), f"second {s / hz:5.2f}   step {s} of {steps}", font=f_foot, fill=INK)
        return im

    films = not q.strips_only
    long_name = f"Dusk Knight - status rows in motion, cast {roman} ({cast}), {name}, as now beside {"the chip's size" if small else 'one row'}, no weapon fires and words by hand, {rate} pictures a second - {FW}x{FH}.mp4"
    if films:
        enc = encoder(os.path.join(q.film_dir, long_name), (FW, FH), rate)
        for s in long_steps:
            enc.stdin.write(long_frame(s).tobytes())
        enc.stdin.close()
        if enc.wait() != 0:
            sys.exit("status chase film: ffmpeg failed on the long film")
        written.append(os.path.join(q.film_dir, long_name))

    # THE HOP FILM: a panel about the place of the greatest move, from the rows of the hop's own two steps.
    h = hop["step"]
    before = {i: r for r in rec[("hop", h - 1, "joined")]["rows"] for i in r["ids"]} if ("hop", h - 1, "joined") in rec else {}
    after = {i: r for r in rec[("hop", h, "joined")]["rows"] for i in r["ids"]} if ("hop", h, "joined") in rec else {}
    best = None
    for i, r in after.items():
        b = before.get(i)
        if b is None:
            continue
        far = float(np.hypot(r["x"] - b["x"], r["foot"] - b["foot"]))
        if best is None or far > best[0]:
            best = (far, i, b, r)
    if best is None:
        rows = rec[("hop", h, "joined")]["rows"] if ("hop", h, "joined") in rec else []
        cx = float(np.mean([r["x"] for r in rows])) if rows else cw / 2
        cy = float(np.mean([r["foot"] for r in rows])) if rows else ch / 2
        hop_far, hop_body = 0.0, -1
    else:
        hop_far, hop_body = best[0], best[1]
        cx, cy = (best[2]["x"] + best[3]["x"]) / 2, (best[2]["foot"] + best[3]["foot"]) / 2

    def box(size, mx, my):
        w, hh = min(size[0], cw), min(size[1], ch)
        x = int(min(max(0, round(mx - w / 2)), cw - w))
        y = int(min(max(0, round(my - hh / 2)), ch - hh))
        return x, y, w, hh

    if not small:
        px, py, pw, ph = box(HOP_PANEL, cx, cy)
        ways3 = ("now", "joined", "eased")
        FW2 = even(3 * pw + 4 * PAD)
        f_head2, f_small2, f_tag2 = font(22, True), font(16), font(15, True)
        lines2 = [
            f"Dusk Knight: status rows over 12 moving hounds, cast ({roman}), the ONE SECOND round the greatest move of a joined row in one step, drawn at EVERY step of the game's clock.",
            f"{viewer} {moved}",
            f"The {name} {W}x{H}, a cut of {pw}x{ph} px at true size; a mark {mark:.0f} px. Steps {hop_steps[0]} to {hop_steps[-1]} ({hop['by']}). At step {h} the row that holds hound {hop_body}'s words goes {hop_far:.0f} px on the screen in one step; a hound's own greatest move in a step is {m['now']['measure']['body']['ground']:.1f} px over the ground. {drawn}",
        ]
        fonts2 = [f_head2, f_small2, f_small2]
        HEAD2 = head_height(lines2, fonts2, FW2 - 2 * PAD)
        FH2 = even(HEAD2 + ph + FOOT + 1)
        short = {"now": "AS DRAWN NOW", "joined": "ONE ROW (b)", "eased": "ONE ROW, eased (the least cure)"}

        def hop_frame(s, word):
            im = Image.new("RGB", (FW2, FH2), PAPER)
            d = ImageDraw.Draw(im)
            head(d, lines2, fonts2, FW2 - 2 * PAD)
            for j, way in enumerate(ways3):
                x = PAD + j * (pw + PAD)
                im.paste(Image.fromarray(pic("hop", s, way)[py:py + ph, px:px + pw]), (x, HEAD2))
                tag(d, x, HEAD2, f"{short[way]}   rows {len(rec[('hop', s, way)]['rows'])}", f_tag2)
            d.text((PAD, HEAD2 + ph + 8), f"{word}   step {s}", font=f_foot, fill=INK)
            if s == h:
                d.text((FW2 - PAD - f_foot.getlength("THE GREATEST MOVE IS IN THIS STEP"), HEAD2 + ph + 8), "THE GREATEST MOVE IS IN THIS STEP", font=f_foot, fill=MARKED)
            return im.tobytes()

        slow_rate = hz // QUARTER
        hop_name = f"Dusk Knight - status rows in motion, cast {roman} ({cast}), {name}, the hop second at every step, now and one row and eased, {hz} pictures a second three times then a quarter speed ({slow_rate} a second) - {FW2}x{FH2}.mp4"
        if films:
            enc = encoder(os.path.join(q.film_dir, hop_name), (FW2, FH2), hz)
            true = [hop_frame(s, f"TRUE SPEED, {hz} pictures a second") for s in hop_steps]
            for _ in range(TRUE_RUNS):
                for _ in range(HOLD):
                    enc.stdin.write(true[0])
                for raw in true:
                    enc.stdin.write(raw)
                for _ in range(REST):
                    enc.stdin.write(true[-1])
            del true
            slow = [hop_frame(s, f"A QUARTER OF THE SPEED, {slow_rate} pictures a second") for s in hop_steps]
            for _ in range(HOLD):
                enc.stdin.write(slow[0])
            for raw in slow:
                for _ in range(QUARTER):
                    enc.stdin.write(raw)
            for _ in range(REST):
                enc.stdin.write(slow[-1])
            del slow
            enc.stdin.close()
            if enc.wait() != 0:
                sys.exit("status chase film: ffmpeg failed on the hop film")
            written.append(os.path.join(q.film_dir, hop_name))

    # THE STRIPS, at true size.
    if q.proof_dir:
        os.makedirs(q.proof_dir, exist_ok=True)
        f_h, f_s, f_t = font(20, True), font(14), font(13, True)
        LINE = 17
        LABEL = 2 * LINE + 4

        def strip(title, notes, col_lists, rows_, cut_size, centre, what, least):
            size = list(cut_size)
            pick = 0
            while True:
                cols = col_lists[pick]
                bw = PAD + len(cols) * (size[0] + PAD)
                texts = [title] + notes
                fnts = [f_h] + [f_s] * len(notes)
                hd = head_height(texts, fnts, bw - 2 * PAD)
                bh = hd + len(rows_) * (size[1] + LABEL + PAD)
                im = Image.new("RGB", (bw, bh), PAPER)
                d = ImageDraw.Draw(im)
                head(d, texts, fnts, bw - 2 * PAD)
                for i, (kind, way) in enumerate(rows_):
                    for j, s in enumerate(cols):
                        mx, my = centre(s)
                        x0, y0, w, hh = box(size, mx, my)
                        x, y = PAD + j * (size[0] + PAD), hd + i * (size[1] + LABEL + PAD)
                        label = (strip_tag[way], f"step {s} ({s / hz:.2f} s)  rows {len(rec[(kind, s, way)]['rows'])}")
                        for n, line in enumerate(label):
                            if f_t.getlength(line) > size[0]:
                                sys.exit(f"status chase film: a strip's label is broader than its still ({line})")
                            d.text((x, y + 2 + n * LINE), line, font=f_t, fill=MARKED if s == h and kind == "hop" else INK)
                        im.paste(Image.fromarray(pic(kind, s, way)[y0:y0 + hh, x0:x0 + w]), (x, y + LABEL))
                path = os.path.join(q.proof_dir, f"Dusk Knight - status rows in motion, cast {roman} ({cast}), {name}, {what} - {bw}x{bh}.png")
                if len(os.path.basename(path).encode()) > 250:
                    sys.exit("status chase film: a strip's name is over 250 bytes")
                im.save(path, optimize=True)
                if os.path.getsize(path) <= MOST:
                    return path
                os.remove(path)
                if size[1] - 20 >= least:
                    size[1] -= 20
                elif pick + 1 < len(col_lists):
                    pick += 1
                    size = list(cut_size)
                else:
                    sys.exit("status chase film: a strip does not fit under its weight")

        strip_tag = {"now": "NOW", "joined": "ONE ROW (b)", "eased": "ONE ROW, EASED", "small": "AT THE CHIP'S SIZE"}
        if not small:
            # The hop strip's still holds both ends of the hop and room about them.
            hop_w = HOP_CUT[0] if best is None else max(HOP_CUT[0], int(abs(best[3]["x"] - best[2]["x"]) + HOP_ROOM * mark))
            hop_h = HOP_CUT[1] if best is None else max(HOP_CUT[1], int(abs(best[3]["foot"] - best[2]["foot"]) + HOP_ROOM * mark))
            col_lists = [[h + k for k in ks if (h + k) in hop_steps] for ks in HOP_COLS]
            written.append(strip(
                f"Dusk Knight: status rows in motion, cast ({roman}), the {name}: the hop second, the step before the greatest move, its own step ({h}, in red) and later ones, at true size. NOT HELD, DEV PAGE ALONE.",
                [f"{viewer} {moved}",
                 f"Cast ({roman}): {words}. Step {h} holds the greatest move of a joined row in one step: {hop_far:.0f} px on the screen, beside a hound's own {m['now']['measure']['body']['ground']:.1f} px over the ground. A mark {mark:.0f} px. {drawn}",
                 proved],
                col_lists, [("hop", w) for w in ways3], (hop_w, hop_h), lambda s: (cx, cy - mark / 2), "the hop second, strip", hop_h))
        # The long film's strip: the step with the fewest joined rows, the step with the most after the first quarter, and the drawn step nearest the hop.
        # (Of the pair small no still of the joined rows is made: the rows the code counted in pass one, step by step.)
        rows_of = {s: (facts["series"]["joined"]["rows"][s] if small else len(rec[("long", s, "joined")]["rows"])) for s in long_steps}
        late = [s for s in long_steps if s >= steps // 4]
        closed = min(late, key=lambda s: (rows_of[s], s))
        parted = max(late, key=lambda s: (rows_of[s], -s))
        near = min(long_steps, key=lambda s: abs(s - h))
        col_lists = [sorted({closed, parted, near})]

        def pack(s):
            rows = rec[("long", s, "now")]["rows"]
            return (float(np.mean([r["x"] for r in rows])), float(np.mean([r["foot"] for r in rows])) + mark) if rows else (cw / 2, ch / 2)

        written.append(strip(
            f"Dusk Knight: status rows in motion, cast ({roman}), the {name}: stills of the long film at true size. NOT HELD, DEV PAGE ALONE.",
            [f"{viewer} {moved}",
             (f"Cast ({roman}): {words}. Above as drawn now (a mark {mark:.0f} px), below the same rows at the chip's size ({mark_small:.0f} px; the working rule for a plain foe). The steps: the pack closest together, the pack most parted, and the drawn step nearest step {h} (where a joined row would move farthest; nothing is joined here). {drawn}" if small else
              f"Cast ({roman}): {words}. Above as drawn now, below the rows of a huddle as one row (offer b). The steps: the fewest joined rows, the most, and the drawn step nearest the hop. A mark {mark:.0f} px. {drawn}")] + ([proved] if small else []),
            col_lists, [("long", w) for w in pair], LONG_CUT, pack, ("stills of the film at the chip's size, strip" if small else "stills of the long film, strip"), 200))
    for path in written:
        print(f"status chase film: wrote {os.path.relpath(path, ROOT) if path.startswith(ROOT) else path} ({os.path.getsize(path)} bytes)")


if __name__ == "__main__":
    main()
