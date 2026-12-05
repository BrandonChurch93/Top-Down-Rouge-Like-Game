"""The aura's own colour against the floor under it, MEASURED on drawn stills (the lead's mail of Dec 4,
2026, 10:32 PM MT, answer 3: the War Banner cue's colour, a word of the aura's own in the data, at full
strength; game-plan/LEAD-RULINGS.md LR290 (3): a harmless cue's contrast against its own floor is meant to
sit between 1.5:1 and 2.5:1).

    python3 src/world/marks/dev/aura-band.py --dir <stills> --steps <n,n,...> --stem <word still's stem>
        --band <low>,<high> --out <facts.json> [--sheet <out.png> --title "<words>"] [--window wide]

`<stills>` holds still.mjs's files of each step: `marks-s<step>-<window>-bare-plain.png` (the floor and the bodies,
no mark) and `marks-s<step>-<window>-<stem>.png` (the same step with the aura, `--word aura`).
What it does at each step, on the DRAWN pictures and on nothing else:
  - PROVES the two stills differ (it stops where they do not) and counts the pixels that do;
  - finds the aura's pale inside: the pixels the mark changed that wear, to the bit, the data's word of the
    aura (src/data/views.json, the pick `neutral_aura_inner_rgb`; where the data holds none, the cue's
    off-white `neutral_cue_inner_rgb` of src/data/settings.json), and its graphite (`neutral_cue_outer_rgb`);
    it stops where no pixel wears the word: the colour is read off the picture, not off the state;
  - the light (relative luminance, sRGB) of the bare still under each of those pixels, and the contrast of
    the word against it, (lighter + 0.05) / (darker + 0.05): against the median floor, and pixel by pixel
    (the least, the tenth part, the median, the ninetieth part, the most, and the share inside the band);
  - the same for the graphite against the floor under it.
The band is the command line's (the ruling's two numbers); no colour and no size of the game is typed here.
With --sheet: one row a step, the aura cut about what the mark changed, at the page's own size and three
times (each pixel three across), with a line of words over each row. Reads numpy and PIL.
"""
import json
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

WHO = "aura band"
ROOM = 24
GUTTER = 14
BIG = 3
GROUND = (38, 38, 42)
INK = (236, 236, 236)
ROW_WORDS = 30
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def word_of(name):
    """The data's colour word under a name: a pick of views.json, else a setting."""
    views = json.load(open("src/data/views.json"))
    held = views.get("picks", {}).get("values", {}).get(name)
    if held is not None:
        return held["value"], "src/data/views.json, the pick"
    setting = json.load(open("src/data/settings.json")).get(name)
    if setting is None:
        return None, ""
    return setting["value"], "src/data/settings.json"


def rgb(word):
    return tuple(int(word[k:k + 2], 16) for k in (1, 3, 5))


def light(a):
    """Relative luminance of sRGB bytes (..., 3)."""
    c = a.astype(np.float64) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return lin[..., 0] * 0.2126 + lin[..., 1] * 0.7152 + lin[..., 2] * 0.0722


def ratio(a, b):
    hi = np.maximum(a, b)
    lo = np.minimum(a, b)
    return (hi + 0.05) / (lo + 0.05)


def spread(v, band):
    q = np.percentile(v, [0, 10, 50, 90, 100])
    inside = float(((v >= band[0]) & (v <= band[1])).mean())
    return {"least": round(float(q[0]), 3), "p10": round(float(q[1]), 3), "median": round(float(q[2]), 3), "p90": round(float(q[3]), 3), "most": round(float(q[4]), 3), "shareInsideBand": round(inside, 4)}


def main(argv):
    folder = arg(argv, "--dir")
    steps = [int(s) for s in arg(argv, "--steps").split(",")]
    stem = arg(argv, "--stem")
    window = arg(argv, "--window", "wide")
    band = tuple(float(x) for x in arg(argv, "--band").split(","))
    out = arg(argv, "--out")
    sheet = arg(argv, "--sheet")
    title = arg(argv, "--title", "")
    aura_word, aura_from = word_of("neutral_aura_inner_rgb")
    named = "neutral_aura_inner_rgb"
    if aura_word is None:
        aura_word, aura_from = word_of("neutral_cue_inner_rgb")
        named = "neutral_cue_inner_rgb"
    dark_word, _ = word_of("neutral_cue_outer_rgb")
    pale, dark = np.array(rgb(aura_word)), np.array(rgb(dark_word))
    facts = {"word": aura_word, "name": named, "from": aura_from, "graphite": dark_word, "band": list(band), "steps": []}
    rows = []
    for step in steps:
        bare = np.asarray(Image.open(f"{folder}/marks-s{step}-{window}-bare-plain.png").convert("RGB"))
        still = np.asarray(Image.open(f"{folder}/marks-s{step}-{window}-{stem}.png").convert("RGB"))
        if bare.shape != still.shape:
            raise SystemExit(f"{WHO}: REFUSED: step {step}: the two stills are not of one size")
        changed = np.any(bare != still, axis=-1)
        if not changed.any():
            raise SystemExit(f"{WHO}: REFUSED: step {step}: the still with the aura and the bare still do not differ")
        is_pale = changed & np.all(still == pale, axis=-1)
        is_dark = changed & np.all(still == dark, axis=-1)
        if not is_pale.any():
            raise SystemExit(f"{WHO}: REFUSED: step {step}: no pixel the mark changed wears the word {aura_word} ({named})")
        floor = light(bare)
        under = floor[is_pale]
        own = float(light(pale[None, :])[0])
        each = ratio(np.full(under.shape, own), under)
        got = {
            "step": step, "size": [int(still.shape[1]), int(still.shape[0])], "changedPx": int(changed.sum()), "wordPx": int(is_pale.sum()), "graphitePx": int(is_dark.sum()),
            "floorLightUnderWord": {"median": round(float(np.median(under)), 4), "p10": round(float(np.percentile(under, 10)), 4), "p90": round(float(np.percentile(under, 90)), 4)},
            "wordAgainstMedianFloor": round(float(ratio(np.array(own), np.median(under))), 3),
            "wordAgainstFloorEachPixel": spread(each, band),
        }
        if is_dark.any():
            under_dark = floor[is_dark]
            got["floorAgainstGraphiteMedian"] = round(float(ratio(np.array(float(light(dark[None, :])[0])), np.median(under_dark))), 3)
        facts["steps"].append(got)
        e = got["wordAgainstFloorEachPixel"]
        print(f"{WHO}: step {step}: the stills differ in {got['changedPx']} px; {got['wordPx']} px wear {aura_word} ({named}), {got['graphitePx']} px the graphite {dark_word}; "
              f"floor under the word: median light {got['floorLightUnderWord']['median']} (tenth part {got['floorLightUnderWord']['p10']}, ninetieth {got['floorLightUnderWord']['p90']}); "
              f"the word against the median floor {got['wordAgainstMedianFloor']}:1; pixel by pixel {e['least']} / {e['p10']} / {e['median']} / {e['p90']} / {e['most']} (least, tenth part, median, ninetieth, most), "
              f"{e['shareInsideBand'] * 100:.1f}% inside {band[0]}:1 to {band[1]}:1" + (f"; the floor against the graphite {got['floorAgainstGraphiteMedian']}:1" if 'floorAgainstGraphiteMedian' in got else ""))
        ys, xs = np.nonzero(changed)
        rows.append((step, Image.fromarray(still), (max(0, int(xs.min()) - ROOM), max(0, int(ys.min()) - ROOM), min(still.shape[1], int(xs.max()) + ROOM), min(still.shape[0], int(ys.max()) + ROOM)), got))
    if out:
        json.dump(facts, open(out, "w"), indent=1)
        open(out, "a").write("\n")
    if sheet:
        font = ImageFont.truetype(FONT, 17)
        head = ImageFont.truetype(FONT, 20)
        cuts = []
        for step, still, box, got in rows:
            cut = still.crop(box)
            # three times about the top of the aura: the widest piece of its rim that fits beside the whole
            w, h = cut.size
            part = cut.crop((w // 2 - min(w, 300) // 2, 0, w // 2 + min(w, 300) // 2, min(h, 150)))
            big = part.resize((part.width * BIG, part.height * BIG), Image.NEAREST)
            e = got["wordAgainstFloorEachPixel"]
            words = (f"step {step}: {got['wordPx']} px wear {facts['word']}; floor under it median light {got['floorLightUnderWord']['median']}; against it {got['wordAgainstMedianFloor']}:1; "
                     f"pixel by pixel {e['p10']} to {e['p90']}:1 (tenth to ninetieth part), {e['shareInsideBand'] * 100:.0f}% inside the band")
            cuts.append((cut, big, words))
        width = max(c.width + GUTTER + b.width for c, b, _ in cuts) + GUTTER * 2
        probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
        width = max(width, max(int(probe.textlength(w, font=font)) for _, _, w in cuts) + GUTTER * 2, int(probe.textlength(title, font=head)) + GUTTER * 2)
        height = GUTTER + (ROW_WORDS + 8 if title else 0) + sum(ROW_WORDS + max(c.height, b.height) + GUTTER for c, b, _ in cuts)
        page = Image.new("RGB", (width, height), GROUND)
        draw = ImageDraw.Draw(page)
        y = GUTTER
        if title:
            draw.text((GUTTER, y), title, font=head, fill=INK)
            y += ROW_WORDS + 8
        for cut, big, words in cuts:
            draw.text((GUTTER, y + 4), words, font=font, fill=INK)
            y += ROW_WORDS
            page.paste(cut, (GUTTER, y))
            page.paste(big, (GUTTER + cut.width + GUTTER, y))
            y += max(cut.height, big.height) + GUTTER
        page.save(sheet)
        print(f"{WHO}: sheet {sheet} {page.width}x{page.height}")


if __name__ == "__main__":
    main(sys.argv[1:])
