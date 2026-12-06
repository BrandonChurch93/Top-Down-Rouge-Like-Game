"""The aura's colour word against each land's floor: MEASURED floors, STATED contrast.

    python3 src/world/marks/dev/aura-floors.py --dir <stills of pack-still.mjs --floors --lands all>
        --band <low>,<high> --out <facts.json> [--window wide] [--ref <a commit whose data holds the pick>]

`<dir>` holds the page's bare floors, `<land>-<window>-none-none.png`, and its FACTS-floors.json. For each
land it reads the light of the DRAWN floor (relative luminance, sRGB; the tenth part, the median, the
ninetieth) and says, BY ARITHMETIC and not off a drawn mark, how two colour words of the data would read on
it, (lighter + 0.05) / (darker + 0.05): the aura's own (`neutral_aura_inner_rgb`, a pick of
src/data/views.json; with --ref, of that commit's views.json, read by `git show` with no fetch) and the
cue's off-white (`neutral_cue_inner_rgb` of src/data/settings.json): against the median floor, and the share
of the floor's pixels on which the word would sit inside the band. The band is the command line's
(game-plan/LEAD-RULINGS.md LR290 (3)); no colour and no size of the game is typed here.
A floor that is the scene's stand-in (a flat colour and its lines) says what that stand-in says and no more:
the file's size is printed beside each land so that a flat floor is seen for what it is.
Reads numpy and PIL.
"""
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image

WHO = "aura floors"
AURA = "neutral_aura_inner_rgb"
CUE = "neutral_cue_inner_rgb"


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def light(a):
    c = a.astype(np.float64) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return lin[..., 0] * 0.2126 + lin[..., 1] * 0.7152 + lin[..., 2] * 0.0722


def of_word(word):
    return float(light(np.array([[int(word[k:k + 2], 16) for k in (1, 3, 5)]], dtype=np.uint8))[0])


def ratio(a, b):
    return (np.maximum(a, b) + 0.05) / (np.minimum(a, b) + 0.05)


def main(argv):
    folder, out = arg(argv, "--dir"), arg(argv, "--out")
    if not folder or not out or "--band" not in argv:
        raise SystemExit(__doc__)
    window = arg(argv, "--window", "wide")
    band = tuple(float(x) for x in arg(argv, "--band").split(","))
    ref = arg(argv, "--ref")
    if ref:
        text = subprocess.run(["git", "show", f"{ref}:src/data/views.json"], check=True, capture_output=True, env={**os.environ, "GIT_NO_LAZY_FETCH": "1"}).stdout
        views, where = json.loads(text), f"src/data/views.json of {ref}"
    else:
        views, where = json.load(open("src/data/views.json")), "src/data/views.json"
    held = views.get("picks", {}).get("values", {}).get(AURA)
    if held is None:
        raise SystemExit(f"{WHO}: REFUSED: {where} holds no pick {AURA} (name a commit that does with --ref)")
    words = {AURA: held["value"], CUE: json.load(open("src/data/settings.json"))[CUE]["value"]}
    print(f"{WHO}: {AURA} {words[AURA]} ({where}), light {of_word(words[AURA]):.4f}; {CUE} {words[CUE]} (src/data/settings.json), light {of_word(words[CUE]):.4f}; the band {band[0]}:1 to {band[1]}:1")
    stills = [s for s in json.load(open(f"{folder}/FACTS-floors.json"))["stills"] if s["window"] == window]
    facts = {"words": words, "from": where, "band": list(band), "window": window, "lands": []}
    for s in stills:
        path = f"{folder}/{s['land']}-{window}-none-none.png"
        floor = light(np.asarray(Image.open(path).convert("RGB"))).ravel()
        q = np.percentile(floor, [10, 50, 90])
        row = {"land": s["land"], "bytes": os.path.getsize(path), "floor": {"p10": round(float(q[0]), 4), "median": round(float(q[1]), 4), "p90": round(float(q[2]), 4)}}
        says = f"{WHO}: {s['land']} ({row['bytes']} B): floor light {q[0]:.3f} / {q[1]:.3f} / {q[2]:.3f} (tenth part, median, ninetieth)"
        for name, word in words.items():
            w = of_word(word)
            each = ratio(w, floor)
            inside = float(((each >= band[0]) & (each <= band[1])).mean())
            row[name] = {"againstMedian": round(float(ratio(w, q[1])), 3), "shareInsideBand": round(inside, 4)}
            says += f"; {word} against the median {float(ratio(w, q[1])):.2f}:1, inside the band on {inside * 100:.0f}% of the floor"
        facts["lands"].append(row)
        print(says)
    json.dump(facts, open(out, "w"), indent=1)


if __name__ == "__main__":
    main(sys.argv[1:])
