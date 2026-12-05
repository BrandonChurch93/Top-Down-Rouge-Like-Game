"""Which pixels of a body's frame hide what lies under them: the masks the rides' measure reads.

    python3 src/world/marks/dev/frame-masks.py --packs common,la1 [--assets public/assets] [--opaque 128] --out out/work/marks/masks

For each pack that `npm run art` made (public/assets/<pack>/pack.json and its sheets) it cuts every frame
whose part is a body's (`body-...`) out of its sheet and writes, a pack a pair of files: `<pack>.bin`, the
frames' pixels row by row from the top left, a bit a pixel (numpy's packbits, each frame begun on a whole
byte), 1 where the pixel's alpha is OPAQUE or more; and `<pack>.json`: the pack's name, the sha256 of each
sheet as the pack's own json says it and as read, OPAQUE, and for each frame where its bits begin and its
width and height in pixels. dev/rides-cover.mjs reads them (dev/cover.ts, Mask).

OPAQUE is the measure's own (half of 255): a pixel laid at less than half its strength lets more of the mark
through than it hides. `--opaque` cuts at another strength, for holding the measure against drawn stills
(a soft rim of 128 to 254 thins the mark and does not hide it whole). No number of the game. It ends with a fault where a sheet is not the one the pack's
json names. Reads PIL and numpy.
"""
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image

OPAQUE = 128
BODY = "body-"


def arg(name, default=None):
    if name not in sys.argv:
        if default is None:
            raise SystemExit(__doc__)
        return default
    return sys.argv[sys.argv.index(name) + 1]


def main():
    packs = arg("--packs").split(",")
    assets = arg("--assets", "public/assets")
    out = arg("--out")
    opaque = int(arg("--opaque", str(OPAQUE)))
    os.makedirs(out, exist_ok=True)
    for pack in packs:
        folder = os.path.join(assets, pack)
        book = json.load(open(os.path.join(folder, "pack.json")))
        sheets = []
        shas = []
        for s in book["sheets"]:
            path = os.path.join(folder, s["file"])
            sha = hashlib.sha256(open(path, "rb").read()).hexdigest()
            if sha != s["sha256"]:
                raise SystemExit(f"frame masks: REFUSED: {path} is not the sheet {pack}/pack.json names (sha256 {sha[:16]}, named {s['sha256'][:16]})")
            shas.append(sha)
            sheets.append(np.array(Image.open(path).convert("RGBA"))[:, :, 3])
        frames = {}
        chunks = []
        at = 0
        hiding = total = 0
        for name, f in book["frames"].items():
            if not name.startswith(BODY):
                continue
            cut = sheets[f["sheet"]][f["y"]:f["y"] + f["h"], f["x"]:f["x"] + f["w"]]
            if cut.shape != (f["h"], f["w"]):
                raise SystemExit(f"frame masks: REFUSED: the frame {name} leaves its sheet")
            bits = cut >= opaque
            packed = np.packbits(bits.reshape(-1))
            frames[name] = [at, f["w"], f["h"]]
            chunks.append(packed)
            at += len(packed)
            hiding += int(bits.sum())
            total += bits.size
        with open(os.path.join(out, f"{pack}.bin"), "wb") as fh:
            for c in chunks:
                fh.write(c.tobytes())
        json.dump({"pack": pack, "sheets": shas, "opaque": opaque, "frames": frames}, open(os.path.join(out, f"{pack}.json"), "w"))
        share = f"{hiding / total:.1%}" if total else "none"
        print(f"frame masks: {pack}: {len(frames)} frames of bodies, {total} px, of which {hiding} ({share}) hide what lies under them (alpha {opaque} or more of 255); {at} B")


if __name__ == "__main__":
    main()
