#!/usr/bin/env python3
"""knight_builder_b, Round 6: pass-in resolver and body prompt builder.
ref names: r5:<PIC>[@x0,y0,x1,y1[+x0,y0,x1,y1...]] (several boxes: crops side by side)
            latest take of a Round 5 clean original in game/ (alpha kept)
           r6:<PIC_tN>[@box]        a Round 6 take of mine (r6/gen)
           cut3:<tile>[@box]        Round 3 cut-out (r5/refs/cut3)
           LA1..LA8[@box]           land floor (LA1-6 Brandon's picks r3/refs, LA7-8 Round 4 clean)
           KN1                      r4/refs/cut/KN1-1.png
Every resolved file is written as PNG under r6/tmp/pass/ and its absolute path returned."""
import os, re, glob, json
from PIL import Image
W = "/home/user/workspace"
R5 = W + "/game/references/drafts/round-5/clean/"
PASS = W + "/r6/tmp/pass/"

def r5file(pic):
    fs = [f for f in os.listdir(R5) if f.startswith(f"Rouge lite Game - Round 5 {pic} ") and " - Clean - " in f]
    assert fs, f"no Round 5 clean original for {pic}"
    def tk(f):
        m = re.search(r" take (\d+) - Clean", f); return int(m.group(1)) if m else 1
    fs.sort(key=tk); return R5 + fs[-1], tk(fs[-1])

def src(name):
    base, box = (name.split("@") + [None])[:2]
    if base.startswith("r5:"): p, _ = r5file(base[3:])
    elif base.startswith("r6:"): p = f"{W}/r6/gen/{base[3:]}.png"
    elif base.startswith("cut3:"): p = f"{W}/r5/refs/cut3/{base[5:]}.png"
    elif base == "KN1": p = f"{W}/r4/refs/cut/KN1-1.png"
    elif re.fullmatch(r"LA[1-6]", base): p = f"{W}/r3/refs/{base}_pick.jpg"
    elif re.fullmatch(r"LA[78]", base): p = glob.glob(f"{W}/game/references/drafts/round-4/clean/Rouge lite Game - Round 4 {base} - Clean*")[0]
    else: p = base if os.path.isabs(base) else f"{W}/{base}"
    return p, ([tuple(int(v) for v in b.split(",")) for b in box.split("+")] if box else None)

def ref(name):
    p, box = src(name)
    out = PASS + re.sub(r"[^A-Za-z0-9_.-]+", "_", name) + ".png"
    if not os.path.exists(out):
        im = Image.open(p); im = im.convert("RGBA") if im.mode in ("RGBA", "LA", "P") else im.convert("RGB")
        if box:
            parts = [im.crop(b) for b in box]          # several boxes: the crops side by side, 24 px clear gap
            if len(parts) == 1: im = parts[0]
            else:
                g = 24; c = Image.new("RGBA", (sum(q.width for q in parts) + g * (len(parts) - 1), max(q.height for q in parts)), (0, 0, 0, 0)); x = 0
                for q in parts: c.paste(q.convert("RGBA"), (x, 0)); x += q.width + g
                im = c
        im.save(out)
    return out

def aspect(path):
    w, h = Image.open(path).size; r = w / h
    opts = {"1:1": 1, "3:4": .75, "4:3": 4 / 3, "9:16": 9 / 16, "16:9": 16 / 9}
    return min(opts, key=lambda k: abs(opts[k] - r))

CUT = ("CUT-OUT RULES: one figure only, the entire figure (weapon, wings, cloak, floating parts included) inside the picture with clear transparent space all round, "
       "at least a twentieth of the picture's width on every side, nothing cut off or touching an edge. Fully transparent background. No ground, no floor, no cast shadow, "
       "no scenery, no text, no labels, no numbers, no border, no frame.")
NOPINK = "COLOUR RULE: no magenta, pink, rose or crimson-pink anywhere on the figure; warm glows are amber, orange or gold."

def prompt(d):
    """d: what (one-line subject), roles [str per image], change, keep, extra (list of str), nopink (bool), edit (bool)"""
    L = []
    if d.get("edit", True):
        L.append(f"An edit of one game-art cut-out for a 2D top-down action video game: {d['what']}. One figure only, on a fully transparent background.")
    else:
        L.append(f"A single game-art cut-out for a 2D top-down action video game: {d['what']}. One figure only, whole and centred, on a fully transparent background.")
    L += ["", "WHAT EACH PASSED-IN PICTURE IS FOR:"] + [f"IMAGE {i+1} {r}" for i, r in enumerate(d["roles"])]
    L += ["", ("CHANGE ONLY THIS: " if d.get("edit", True) else "DRAW: ") + d["change"]]
    if d.get("keep"): L += ["", "KEEP: " + d["keep"]]
    for x in d.get("extra", []): L += ["", x]
    L += ["", "STYLE: exactly the style of IMAGE 1: bold crisp black ink outlines, strong colour, fine painted detail, the same line weight and size of detail."]
    if d.get("nopink", True): L += ["", NOPINK]
    L += ["", CUT]
    return "\n".join(L)

def write(pic, take, d, imgs, aspect_ratio=None, bg="transparent"):
    paths = [ref(n) for n in imgs]
    assert len(paths) <= 5
    pf = f"r6/prompts/{pic}_t{take}.txt"
    assert not os.path.exists(f"{W}/{pf}"), pf
    open(f"{W}/{pf}", "w").write(prompt(d) + "\n")
    return {"pic": pic, "take": take, "prompt_file": pf, "filename": f"r6/gen/{pic}_t{take}",
            "aspect_ratio": aspect_ratio or aspect(paths[0]), "images": paths, "background": bg, "passedIn": imgs}
