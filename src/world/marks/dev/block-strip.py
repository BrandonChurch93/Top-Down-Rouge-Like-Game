"""The falling block's shadow over its tell, one strip (the lead's ruling of Dec 5, 2026, 8:55 AM MT on sheet
6: "if you build the rim of (3), one strip of it in your report"; the rim: "the shades rim soft at the lock
and firmer at the tells last frames").

    python3 src/world/marks/dev/block-strip.py --dir out/work/marks/block --land LA1 --window wide --out <png>

Reads the stills of dev/block-still.mjs and its FACTS.json. THE STRIP: a column a moment (the lock, a quarter,
half, three quarters, the last frames of the tell, the strike); above, the ring at the page's own size (100
percent); under it the ring's middle at 300 percent, each pixel three across. No letter is drawn on a picture.

WHAT IT READS FROM THE DRAWN STILLS (a tool's figures off stills: STATED until a test holds them), each moment
against the same moment with no word on the ring:
  - the shadow's heart: the contrast of the pixels within HEART_L of the ring's middle against the same
    pixels with no word (where a body stands on the middle, it says so and gives no figure);
  - how broad it is, and how soft its rim: along the rings about the middle, the mean share of the heart's
    darkening; the rim is from the radius where that share falls under HIGH to where it falls under LOW.
It REFUSES a strip where two of its stills are one and the same (differ.py), where no shadow is read, or
where the shadow does not grow from moment to moment. Reads PIL and numpy.
"""
import json
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from differ import refuse_equal  # noqa: E402
from rows import rows  # noqa: E402

# The tool's own, none a number of the game.
MOMENTS = [("t00", "today00", "the lock"), ("t25", "today25", "a quarter run"), ("t50", "today50", "half run"),
           ("t75", "today75", "three quarters"), ("t95", "today95", "the last frames"), ("live", "today-live", "the strike")]
HEART_L = 0.08     # the heart: this far about the ring's middle
RING_L = 2.0       # the 100 percent cut reaches this far from the middle
CLOSE_L = 0.75     # the 300 percent cut
BIG = 3
HIGH, LOW = 0.9, 0.1
STEP_L = 0.0125    # the rings the rim is read on are this far apart
NEAR = 3           # two pixels differ by this much of 255 in a channel


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def lum(px):
    c = px.astype(np.float64) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return lin @ np.array([0.2126, 0.7152, 0.0722])


def main(argv):
    folder, land, window, out = arg(argv, "--dir"), arg(argv, "--land"), arg(argv, "--window"), arg(argv, "--out")
    if not (folder and land and window and out):
        raise SystemExit(__doc__)
    who = f"block strip: {land} {window}"
    facts = {s["shot"]: s for s in json.load(open(os.path.join(folder, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window}
    names = [n for m in MOMENTS for n in m[:2]]
    for n in names:
        if n not in facts:
            raise SystemExit(f"{who}: there is no still \"{n}\"")
    still = {n: np.array(Image.open(facts[n]["file"]).convert("RGB")) for n in names}
    for line in refuse_equal([(n, still[n]) for n in names], who):
        print(line)
    h, w = still["t50"].shape[:2]
    ppl = facts["t50"]["pxPerL"]
    mid = np.array([facts["t50"]["middle"]["x"], facts["t50"]["middle"]["y"]])
    yy, xx = np.mgrid[0:h, 0:w]
    from_mid = np.hypot(xx - mid[0], yy - mid[1]) / ppl
    said = []
    for n, bare, what in MOMENTS:
        a, b = lum(still[n]), lum(still[bare])
        differs = np.any(np.abs(still[n].astype(np.int16) - still[bare].astype(np.int16)) >= NEAR, axis=-1) & (from_mid <= RING_L)
        if not differs.any():
            raise SystemExit(f"{who}: REFUSED: no shadow is read from \"{n}\" against \"{bare}\"")
        # How much of the floor's light each ring about the middle keeps; a pixel a body changed is left out
        # where the still with no word shows the same body (the two stills hold the same bodies).
        dark = 1 - (a + 0.05) / (b + 0.05)
        heart = from_mid <= HEART_L
        full = float(np.median(dark[heart]))
        radii = np.arange(0, 1.0, STEP_L)
        share = np.array([float(np.median(dark[(from_mid >= r) & (from_mid < r + STEP_L)])) / full if full > 0.02 else 0.0 for r in radii])
        inner = next((r for r, s in zip(radii, share) if s < HIGH), 0.0)
        outer = next((r for r, s in zip(radii, share) if s < LOW), 0.0)
        ratio = (float(b[heart].mean()) + 0.05) / (float(a[heart].mean()) + 0.05)
        said.append({"n": n, "what": what, "ratio": ratio, "full": full, "inner": inner, "outer": outer, "hid": not outer > 0})
        if not outer > 0:
            print(f"{who}: READ \"{n}\" ({what}) against \"{bare}\": a body stands on the ring's middle: no figure of the shadow is read from this still")
            continue
        print(f"{who}: READ \"{n}\" ({what}) against \"{bare}\": its heart ({HEART_L} L about the middle) {ratio:.2f}:1; it keeps {HIGH:.0%} of the heart's darkening to {inner:.2f} L from the middle and {LOW:.0%} to {outer:.2f} L: "
              f"{2 * outer:.2f} L across, the rim {outer - inner:.2f} L broad ({(outer - inner) * ppl:.1f} px)")
    tell = said[:-1]
    if sum(1 for s in said if s["hid"]) > 1:
        raise SystemExit(f"{who}: REFUSED: a body hides the shadow in more than the lock's still")
    for p, q in zip(tell, tell[1:]):
        if not q["outer"] > p["outer"]:
            raise SystemExit(f"{who}: REFUSED: the shadow does not grow from \"{p['n']}\" to \"{q['n']}\"")
    print(f"{who}: READ the rim over the tell: " + ", ".join("{} {:.2f} L".format(s["what"], s["outer"] - s["inner"]) for s in said if not s["hid"]))

    def cut(im, half):
        x0, y0 = int(round(mid[0] - half * ppl)), int(round(mid[1] - half * ppl))
        side = int(round(2 * half * ppl))
        return Image.fromarray(im[max(0, y0):y0 + side, max(0, x0):x0 + side])

    top = [(cut(still[n], RING_L), f"{what}: the rider on it" if s["hid"] else f"{what}: heart {s['ratio']:.2f}:1") for (n, _, what), s in zip(MOMENTS, said)]
    close = []
    for (n, _, what), s in zip(MOMENTS, said):
        c = cut(still[n], CLOSE_L)
        close.append((c.resize((c.width * BIG, c.height * BIG), Image.NEAREST), "300%: under the rider, not read" if s["hid"] else f"300%: {2 * s['outer']:.2f} L across, rim {s['outer'] - s['inner']:.2f} L"))
    rows([top, close], out, f"THE FALLING BLOCK'S SHADOW OVER ITS TELL, {land} {window}, {ppl:.1f} px to one L: the deeper shade (the lead's ruling, 8:55 AM MT Dec 5) and the rim soft at the lock, firmer at the last frames. Figures read from the stills by the tool (STATED).")
    size = os.path.getsize(out)
    if size >= 3_000_000:
        os.remove(out)
        raise SystemExit(f"{who}: REFUSED: the strip weighs {size} B")
    print(f"{who}: {out}: {size} B")


if __name__ == "__main__":
    main(sys.argv[1:])
