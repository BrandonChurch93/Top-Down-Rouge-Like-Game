#!/usr/bin/env python3
"""Reproduce the standing-pieces sheets from original cutter archive members."""
import argparse
import csv
import hashlib
import io
import json
import os
import re
import tarfile
from collections import Counter
from contextlib import ExitStack
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
KIT = ROOT / "r6/kit"
IN = KIT / "inbox"
OUT = HERE.parent
W = 1648
COLORS = {"PASSES": "#94e5aa", "FAULT": "#ffac91", "UNSCORED": "#a7deff", "UNKNOWN": "#e6b5ff"}
GROUND = "#717171"
APPROVAL = "Kept means root's working pick. Nothing on this sheet is approved by Brandon yet."
K28_SHA = "f9980227a4dbe2ae194d72a0892e9e3c63ca4bd86be4d16cbb2b4c2bcce04ae9"
V1_TSV_SHA = "e356a34cc57b7144fd021e81806704842caaada9b358b9f3a31056d0b4ae05ca"
TIERS = {"PASSES": 36, "FAULT": 39, "UNSCORED": 11}
FAMILIES = ("Panels and Frames", "Plates Buttons and Tabs", "Tracks Bars and Fields",
            "Badges Pips and Small Parts", "Floors")
REVISED = {"Panels and Frames 1 of 2": ("card.frame.gold:frame", 3644),
           "Tracks Bars and Fields 1 of 2": ("field.text:field", 3644),
           "Floors": ("fill.goldleaf:field", 1564)}

# Standing take comes from the tracker summary unless superseded by a named pick.
# The cut path is a whole piece, never a proof, lay, or one of its slices.
SPECIAL = {
    "panel.frame:frame": ("x_kba_r5_replay", "Takes/K01 t3/Changed R5 Parts/panel.frame.frame.webp"),
    "floor.iron:floor": ("rev4/pilot/K04_t1/floor.iron.webp", ""),
    "floor.parchment:floor": ("rev4/pilot/K05_t1/floor.parchment.webp", ""),
    "slot:slot": ("x_kba_r5_replay", "Takes/K08 t1/Changed R5 Parts/slot.slot.webp"),
    "bubble.count:bubble": ("x_kba_r5_replay", "Takes/K09 t1/Changed R5 Parts/bubble.count.bubble.webp"),
    "button.gold:normal": ("x_kba_r5_replay", "Takes/K13a t3/Changed R5 Parts/button.gold.normal.webp"),
    "button.iron:normal": ("x_kba_r5_replay", "Takes/K13b t3/Changed R5 Parts/button.iron.normal.webp"),
    "tab:selected": ("x_kba_r5_replay", "Takes/K15 t3/Changed R5 Parts/tab.selected.webp"),
    "panel.crest:crest": ("x_kba_K24_t4_cuts", "Edge Recovery Crest Only/panel.crest.webp"),
    # These numbered frame files were swapped by the cutter's matcher (the take's Desk Note).
    "card.frame.cosmetic:frame_3": ("x_kba_K22_t2_read", "R5 Cut NOT ART/card.frame.cosmetic.frame_4.webp"),
    "card.frame.cosmetic:frame_4": ("x_kba_K22_t2_read", "R5 Cut NOT ART/card.frame.cosmetic.frame_3.webp"),
    "card.frame.cosmetic:frame_5": ("x_kba_K23_t2_read", "R5 Cut NOT ART/card.frame.cosmetic.frame_6.webp"),
    "fill.goldleaf:field": ("x_kba_K28_t2_cut/fill.goldleaf.webp", ""),
    "badge:iron": ("x_kba_r5_replay", "Takes/K30A t2 guide/Changed R5 Parts/badge.iron.webp"),
    "badge:gold": ("x_kba_r5_replay", "Takes/K30A t2 guide/Changed R5 Parts/badge.gold.webp"),
    "pill.dark:pill": ("x_kba_r5_replay", "Takes/K30A t2 guide/Changed R5 Parts/pill.dark.pill.webp"),
}
PILOT15 = ("tab:unselected", "pips:square_filled", "pips:square_empty")
for piece in PILOT15:
    SPECIAL[piece] = ("x_kba_r5_replay", "Takes/K15 t1/Changed R5 Parts/" + piece.replace(":", ".") + ".webp")
for piece in ("node:cleared", "node:current", "node:open", "node:locked"):
    # Recovery exporter preserves the matcher names; tracker 256 restores painted positions.
    printed = {"node:cleared": "node.locked", "node:open": "node.cleared",
               "node:locked": "node.open"}.get(piece, piece.replace(":", "."))
    SPECIAL[piece] = ("x_kba_job5_edge", "Recovery K24/" + printed + ".webp")
for piece in ("cap.round", "cap.bumper", "cap.trigger", "cap.small", "cap.stick", "cap.dpad", "key.square", "frame.ready"):
    printed = {"cap.dpad": "cap.trigger", "cap.trigger": "cap.dpad"}.get(piece, piece)
    SPECIAL[piece + (":frame" if piece == "frame.ready" else ":cap")] = (
        "x_kba_job5_edge", f"Recovery K26/{printed}.webp")
for piece in ("diamond_filled", "diamond_empty", "star_filled", "star_empty", "dot_filled", "dot_empty"):
    SPECIAL[f"pips:{piece}"] = ("x_kba_K30B_t2_alpha_path", f"pips.{piece} NOT ART.png")
for piece in ("selected", "unselected"):
    SPECIAL[f"chip:{piece}"] = ("x_kba_K09_t2_read", f"Separate R5 Replay NOT ART/chip.{piece}.webp")

FAULTS = {
    "panel.frame:frame": "The joins failed the phone-size test.",
    "divider:divider": "The centre diamond interrupts the plain run.",
    "tooltip:plate": "Corner shapes and joins have not been scored.",
    "tooltip:pointer": "The pointer outline tripped the letter check.",
    "section.strip:iron": "End artwork prevents a standard phone-join score.",
    "panel.parchment.frame:frame": "The left inside edge shifts too much.",
    "card.frame.default:frame": "Corner shape and the joins are not scored.",
    "card.frame.dark:frame": "Corner shape and the joins are not scored.",
    "card.frame.gold:frame": "Laid long, painted specks repeat along its top rail.",
    "bar.boss.track:track": "Tone varies along the bar; the joins fail.",
    "bar.xp.track:track": "Tone varies along the bar; the joins fail.",
    "scroll:track": "The two ends differ too much in tone.",
    "scroll:thumb": "The ends differ in tone and show extra marks.",
    "plate.stat:plate": "One dark speck remains at the cut edge.",
    "chip:unselected": "One dark speck remains at the cut edge.",
    "button.gold:normal": "The key varies at corners; three dark edge specks.",
    "button.iron:normal": "It is one pixel below the height minimum.",
    "button.small.gold:normal": "Joins fail the comparison test; rim stayed grey.",
    "field.text:field": "The top edge shifts too much.",
    "tab:unselected": "Phone joins fail; one dark edge speck remains.",
    "tab:selected": "The joins failed the phone-size test.",
    "bar.boss.dread:band": "Tone varies along the painted middle.",
    "bar.escape.track:track": "The standard cut does not score tone drift or joins here.",
    "plate.row:row": "The standard cut has no corner or phone-join score.",
    "ribbon.caption:ribbon": "Two right corners lack depth; joins cannot be scored.",
    "card.frame.evolved:frame": "Lower corners cannot be measured; joins are unscored.",
    "card.frame.cosmetic:frame_1": "One dark speck remains at the cut edge.",
    "card.frame.cosmetic:frame_2": "Bottom and right lack even length; one dark speck.",
    "card.frame.cosmetic:frame_3": "All four sides lack enough even length.",
    "card.frame.cosmetic:frame_4": "All sides lack even length; one dark speck.",
    "card.frame.cosmetic:frame_5": "All four sides lack enough even length.",
    "card.frame.cosmetic:frame_6": "All four sides lack enough even length.",
    "node:cleared": "The returned sheet had one stray pixel.",
    "node:current": "A stray pixel on the sheet; one letter-check flag.",
    "node:open": "The returned sheet had one stray pixel.",
    "node:locked": "The returned sheet had one stray pixel.",
    "panel.crest:crest": "Three leaf folds tripped the letter check.",
    "cap.dpad:cap": "The cross outline tripped the letter check.",
    "plaque.land:plaque": "One dark speck remains at the cut edge.",
    "bar.health.track:track": "Tested sizes pass; no full size range to score.",
    "bar.groove.track:track": "Tested sizes pass; no full size range to score.",
    "badge:iron": "The ends differ too much in colour.",
    "badge:gold": "The ends differ in colour; one pixel too short.",
    "pill.dark:pill": "No phone-size layouts have been scored yet.",
}
for key in SPECIAL:
    if key.startswith("pips:") and key not in PILOT15:
        FAULTS[key] = "No key colour; the standard cut found stray islands."
FAULTS["pips:dot_empty"] = "No key colour; the outline tripped the letter check."

PICK_UPDATES = {
    "bar.escape.track:track": ("K17C", 2, "UNSCORED", "ROOT-PICKS-R7.md picks 55, 59"),
    "panel.parchment.frame:frame": ("K06", 2, "FAULT", "ROOT-PICKS-R7.md pick 62"),
    "card.frame.gold:frame": ("K07", 2, "FAULT", "ROOT-PICKS-R7.md picks 61, 65"),
    "card.frame.cosmetic:frame_6": ("K23", 1, "FAULT", "ROOT-PICKS-R7.md pick 16"),
}

# Read only matching regular-file archive members; never unpack an archive tree.
class ArchiveReader:
    def __init__(self, stack):
        self.stack, self.cache = stack, {}

    def read(self, directory, member):
        path = IN / directory
        if not member:
            return path.read_bytes(), str(path.relative_to(ROOT))
        if path not in self.cache:
            files = sorted(p for p in path.iterdir() if p.name.endswith((".tar", ".tar.gz")))
            assert len(files) == 1, (path, files)
            a = self.stack.enter_context(tarfile.open(files[0], "r:*"))
            self.cache[path] = files[0], a, {m.name.removeprefix("./"): m for m in a.getmembers() if m.isfile()}
        archive, a, options = self.cache[path]
        m = options[member]
        with a.extractfile(m) as f:
            return f.read(), str(archive.relative_to(ROOT)) + "::" + m.name


def decisions():
    tracker = (KIT / "KIT-TRACKER.md").read_text().splitlines()
    word = None
    records = {}
    for n, line in enumerate(tracker, 1):
        if line.startswith("### Pieces that pass"): word = "PASSES"
        elif line.startswith("### Pieces shown"): word = "FAULT"
        elif line.startswith("### Pieces being"): break
        if not word or not re.match(r"- K\d\d ", line):
            continue
        base = line.split()[1]
        keys = re.findall(r"`([a-z0-9._]+:[a-z0-9._]+)`", line)
        p = line.partition("(")[2]
        hit = re.search(r"(?:(K\d\d[A-Za-z]?) )?t(\d)", p)
        assert hit and keys, line
        status = "UNSCORED" if "UNSCORED ROW" in line else word
        code = hit[1] or base
        if "gold edit t1" in p:
            code = "K14 Gold Edit"
        for key in keys:
            assert key not in records, key
            records[key] = (code, int(hit[2]), status, f"KIT-TRACKER.md:{n}")
    records.update(PICK_UPDATES)
    return records


def cut_source(key, code, take):
    if key in SPECIAL:
        return SPECIAL[key]
    primary, secondary = key.split(":")
    filename = primary + ".webp"
    if primary in {"tooltip", "scroll", "toggle.track", "card.frame.cosmetic"}:
        filename = primary + "." + secondary + ".webp"
    if code == "K17C":
        return "x_kba_K17C_t2_stock", "R5 Cut NOT ART/" + filename
    if code == "K14 Gold Edit":
        return "x_kba_K14_gold_edit_t1_read", "R5 Cut NOT ART/" + filename
    return f"x_kba_{code}_t{take}_read", "R5 Cut NOT ART/" + filename


def group(key):
    if key.startswith(("panel.", "card.frame", "tooltip:plate", "plate.row")):
        return "Panels and Frames"
    if key.startswith(("plate.", "header.plate", "plaque.", "stepper.", "button.", "tab:", "chip:", "tooltip:pointer")):
        return "Plates Buttons and Tabs"
    if key.startswith(("floor.", "fill.goldleaf")):
        return "Floors"
    if key.startswith(("bar.", "field.", "header.bar", "section.", "scroll:", "toggle.", "ribbon.", "banner.", "divider:")):
        return "Tracks Bars and Fields"
    return "Badges Pips and Small Parts"


def gather(reader):
    keys = [p.split()[0] for pic in json.loads((ROOT / "game/references/kit/kit_parts.json").read_text())["pictures"]
            for p in pic["pieces"]]
    decisions_by_key = decisions()
    assert len(keys) == len(set(keys)) == 86 and set(keys) == set(decisions_by_key)
    assert Counter(row[2] for row in decisions_by_key.values()) == TIERS
    out = []
    for key in keys:
        code, take, word, evidence = decisions_by_key[key]
        if key in {"node:cleared", "node:open", "node:locked"}:
            evidence += "; KIT-TRACKER.md:256 (file is named for a different position)"
        elif key in {"cap.dpad:cap", "cap.trigger:cap"}:
            evidence += "; KIT-TRACKER.md:271 (file is named for the other shape)"
        elif key in {"card.frame.cosmetic:frame_3", "card.frame.cosmetic:frame_4", "card.frame.cosmetic:frame_5"}:
            evidence += "; cutter Desk Note.md (filename crosswalk bound by painted position)"
        elif key == "field.text:field":
            evidence += "; ROOT-PICKS-R7.md picks 17, 65"
        elif key == "fill.goldleaf:field":
            evidence += "; K28 Take 2 Whole Field Checks.json gives size and PASSES; cutter supplied the whole cut at Job 6"
        folder, member = cut_source(key, code, take)
        caption = FAULTS[key] if word != "PASSES" else ""
        buf, locator = reader.read(folder, member)
        with Image.open(io.BytesIO(buf)) as pic:
            pic.load()
            assert pic.format in {"PNG", "WEBP"}
            size = f"{pic.width}x{pic.height}"
        sha = hashlib.sha256(buf).hexdigest()
        if key == "fill.goldleaf:field":
            assert (sha, size) == (K28_SHA, "1523x990")
        out.append((key, code, take, word, caption, locator, sha, size, evidence, buf))
    return out


FONT = Path("/usr/share/fonts/truetype/dejavu")
def font(size, bold=False):
    return ImageFont.truetype(str(FONT / ("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf")), size)


def centred(im, data, rect):
    if data is None:
        return
    with Image.open(io.BytesIO(data)) as src:
        p = src.convert("RGBA")
    x, y, w, h = rect
    original = p.size
    p.thumbnail((w, h), Image.Resampling.LANCZOS)
    assert p.width <= original[0] and p.height <= original[1]
    im.paste(p, (x + (w-p.width)//2, y + (h-p.height)//2), p)


def text_at(d, pos, s, f, color, right, bottom):
    x, y = pos
    left, top, r, b = d.textbbox(pos, s, font=f, anchor="lt")
    assert x-3 <= left and top >= y and r <= right and b <= bottom, (s, (left, top, r, b), right, bottom)
    d.text(pos, s, font=f, fill=color, anchor="lt")


def wrap(d, s, f, width):
    lines = []
    line = ""
    for token in s.split():
        cand = " ".join(filter(None, (line, token)))
        if line and d.textlength(cand, font=f) > width:
            lines.append(line)
            line = token
        else:
            line = cand
    return lines + ([line] if line else [])


def sink(im, path):
    with path.open("xb") as f:
        im.save(f, "JPEG", quality=90, subsampling=0)
    with Image.open(path) as check:
        check.load()
        assert check.size == im.size


def sheet(rows, title, output, revision=2):
    margin, gap, columns = 32, 24, 2
    cw = (W - 2*margin - gap)//columns
    box_h = 329 if title == "Floors" else 237
    step = box_h + 329
    start = 232
    height = start + ((len(rows)+columns-1)//columns)*step + 16
    im = Image.new("RGB", (W, height), "#1a1d22")
    d = ImageDraw.Draw(im)
    namef, metf, captionf = font(41, True), font(42, True), font(44)
    white = "#f4f4f4"
    text_at(d, (margin, 22), "Dusk Knight | Kit as it stands", font(62, True), white, W-margin, 84)
    text_at(d, (margin, 95), title, font(52, True), white, W-margin, 149)
    text_at(d, (margin, 153), APPROVAL, font(31), white, W-margin, 190)
    counts = Counter(r[3] for r in rows)
    total = f"{len(rows)} pieces  |  " + "   ".join(f"{counts[w]} {w}" for w in COLORS)
    text_at(d, (margin, 194), total + "  |  Flat medium grey ground", font(31), white, W-margin, start-7)
    for i, (key, code, take, word, cap, *_, blob) in enumerate(rows):
        x, y = margin + (i % columns)*(cw+gap), start + (i//columns)*step
        d.rounded_rectangle((x, y, x+cw, y+step-13), 12, fill="#25292e")
        d.rectangle((x+12, y+12, x+cw-12, y+box_h), fill=GROUND)
        centred(im, blob, (x+24, y+19, cw-48, box_h-27))
        r = x+cw-17
        text_at(d, (x+18, y+box_h+12), key, namef, white, r, y+box_h+63)
        take_label = f"{code} Take {take}"
        text_at(d, (x+18, y+box_h+68), take_label, metf, white, r, y+box_h+113)
        text_at(d, (x+18, y+box_h+119), word, metf, COLORS[word], r, y+box_h+163)
        lines = wrap(d, cap, captionf, cw-40)
        assert len(lines) <= 3, (key, lines)
        for j, line in enumerate(lines):
            yy = y+box_h+172+48*j
            text_at(d, (x+18, yy), line, captionf, white, r, yy+44)
        assert y+box_h+172+48*max(0, len(lines)-1)+44 < y+step-13
    if title == "Floors":
        x, y = margin + cw + gap, start + step + 30
        note_font = font(37)
        text_at(d, (x+18, y), "Floor B ii | separate check", font(41, True), white, x+cw-17, y+52)
        note = ("MEASURED by the cutter: every floor row passes on the frozen cutter and revision 5. "
                "The letter check passes with 0 confirmed hits. Floor B ii is not one of the 86 pieces.")
        for j, line in enumerate(wrap(d, note, note_font, cw-40)):
            yy = y+65+45*j
            text_at(d, (x+18, yy), line, note_font, white, x+cw-17, yy+42)
    filename = sheet_name(title, height, revision)
    path = output / filename
    sink(im, path)
    return path, counts


def sheet_name(title, height, revision=1):
    rev = "" if revision == 1 else f" Revision {revision}"
    return f"Rouge lite Game - Round 7 Kit As It Stands {title} Sheet{rev} Nov 30 - {W}x{height}.jpg"


def extra(reader, output):
    source = (
        ("K17C Take 1", "REPLACED",
         "Take 2 is kept. This take has no diamond stud in either arrow point.",
         "K17C_t1/Rouge lite Game - Round 7 Kit K17C Take 1 Raw - 1672x941.png"),
        ("K17C Take 2", "STANDS WITH FAULT",
         "The standard cut does not score tone drift or joins. The studs are smaller and their gaps wider than ordered; each has a dim band beside it.",
         "Rouge lite Game - Round 7 Kit K17C Take 2 Raw - 1672x941.png"),
    )
    height = 962
    im = Image.new("RGB", (W, height), "#171b23")
    d = ImageDraw.Draw(im)
    text_at(d, (32, 22), "Dusk Knight | K17C escape track", font(66, True), "#f4f4f4", W-32, 91)
    text_at(d, (32, 105), APPROVAL, font(31), "#f4f4f4", W-32, 149)
    text_at(d, (32, 153), "2 takes  |  1 REPLACED  |  1 STANDS WITH FAULT", font(34), "#f4f4f4", W-32, 199)
    for i, (title, word, note, member) in enumerate(source, 1):
        buf, _ = reader.read(f"x_lda_K17C_t{i}", member)
        x = 32 + (i-1)*804
        d.rounded_rectangle((x, 208, x+780, 931), 12, fill="#242a33")
        text_at(d, (x+16, 227), title, font(49, True), "#f4f4f4", x+764, 282)
        centred(im, buf, (x+16, 295, 748, 429))
        text_at(d, (x+16, 728), word, font(37, True),
                "#cad2df" if i == 1 else "#ffdd87", x+764, 769)
        for j, line in enumerate(wrap(d, note, font(34), 744)):
            yy = 773+37*j
            text_at(d, (x+16, yy), line, font(34), "#f4f4f4", x+764, 923)
    path = output / f"Rouge lite Game - Round 7 Kit K17C Takes With Verdicts Sheet Nov 30 - {W}x{height}.jpg"
    sink(im, path)
    return path


def short_name(key):
    a, b = key.split(":")
    fixed = {
        "panel.frame": "Panel frame", "tooltip": {"plate": "Tooltip plate", "pointer": "Tooltip pointer"},
        "bar.boss.notch": "Boss notch", "bar.boss.track": "Boss track", "bar.xp.track": "XP track",
        "bar.boss.dread": "Dread band", "bar.boss.twin": "Twin divider", "bar.escape.track": "Escape track",
        "bar.groove.track": "Groove track", "bar.health.track": "Health track", "well.art": "Art well",
        "panel.parchment.frame": "Thin frame", "button.small.iron": "Small iron button",
        "button.small.gold": "Small gold button", "button.iconbox": "Icon box", "path.dash": "Travelled dash",
        "pips": b.replace("_", " ").capitalize(), "card.frame.cosmetic": "Cosmetic " + b[-1],
        "bubble.count": "Count bubble", "pill.dark": "Dark pill", "fill.goldleaf": "Goldleaf field",
    }
    if a in fixed:
        val = fixed[a]
        return val[b] if isinstance(val, dict) else val
    tokens = a.split(".")
    if a in {"section.strip", "chip", "tab", "toggle.track", "node", "badge"}:
        return (b + " " + tokens[0]).capitalize()
    if a == "scroll":
        return ("scroll " + b).capitalize()
    if len(tokens) == 1:
        return a.capitalize()
    if a.startswith("card.frame."):
        return (tokens[-1] + " frame").capitalize()
    return " ".join(reversed(tokens)).capitalize()


def overview(rows, output):
    margin, columns, gap, tile_h, head = 24, 9, 8, 118, 40
    tile_w = (W - 2*margin - gap*(columns-1))//columns
    groups = [(f, [r for r in rows if group(r[0]) == f]) for f in FAMILIES]
    grouped = [r[0] for _, batch in groups for r in batch]
    assert len(grouped) == len(set(grouped)) == len({short_name(k) for k in grouped}) == 86
    start = 266
    h = start + sum(head + ((len(batch)+columns-1)//columns)*(tile_h+gap) + 10
                    for _, batch in groups)
    im = Image.new("RGB", (W, h), "#1a1d22")
    d = ImageDraw.Draw(im)
    white = "#f4f4f4"
    text_at(d, (margin, 18), "Dusk Knight | Kit as it stands", font(62, True), white, W-margin, 84)
    text_at(d, (margin, 91), APPROVAL, font(31), white, W-margin, 128)
    legend = (("PASSES", "All applicable cutter checks pass."),
              ("FAULT", "A fault is recorded; the piece is still kept."),
              ("UNSCORED", "At least one applicable check has no score."))
    for j, (word, desc) in enumerate(legend):
        y = 131 + 30*j
        text_at(d, (margin, y), word, font(25, True), COLORS[word], 194, y+28)
        text_at(d, (207, y), desc, font(25), white, W-margin, y+28)
    counts = Counter(r[3] for r in rows)
    assert counts == TIERS
    total = "86 pieces  |  " + "   ".join(f"{n} {word}" for word, n in TIERS.items())
    text_at(d, (margin, 224), total + "  |  Flat medium grey ground", font(28), white, W-margin, 255)
    names = {row[0]: short_name(row[0]) for row in rows}
    for family, batch in groups:
        text_at(d, (margin, start), family, font(30, True), white, W-margin, start+34)
        start += head
        for i, row in enumerate(batch):
            key, _, _, word = row[:4]
            x = margin + (i % columns)*(tile_w+gap)
            y = start + (i//columns)*(tile_h+gap)
            d.rounded_rectangle((x, y, x+tile_w, y+tile_h), 6, fill="#25292e")
            d.rectangle((x+4, y+4, x+tile_w-4, y+69), fill=GROUND)
            centred(im, row[-1], (x+7, y+7, tile_w-14, 59))
            label = names[key]
            for size in (19, 18, 17, 16, 15):
                lf = font(size, True)
                if d.textbbox((0, 0), label, font=lf, anchor="lt")[2] <= tile_w-12:
                    break
            text_at(d, (x+6, y+74), label, lf, white, x+tile_w-5, y+94)
            text_at(d, (x+6, y+96), word, font(18, True), COLORS[word], x+tile_w-5, y+115)
        start += ((len(batch)+columns-1)//columns)*(tile_h+gap) + 10
    assert start == h
    path = output / sheet_name("Overview 86 Pieces", h)
    sink(im, path)
    return path, counts


def build(output):
    with ExitStack() as stack:
        reader = ArchiveReader(stack)
        rows = gather(reader)
        with (output / "AS-IT-STANDS.tsv").open("x", newline="") as f:
            writer = csv.writer(f, delimiter="\t", lineterminator="\n")
            writer.writerow(("piece", "picture", "take", "word", "fault line", "file of the cut piece",
                             "sha256", "size", "evidence"))
            writer.writerows(r[:-1] for r in rows)
        revised = set()
        for g in FAMILIES:
            batch = [r for r in rows if group(r[0]) == g]
            pages = (len(batch)+11)//12
            for start in range(0, len(batch), 12):
                title = g if pages == 1 else f"{g} {start//12+1} of {pages}"
                if title in REVISED:
                    page = batch[start:start+12]
                    assert REVISED[title][0] in {r[0] for r in page}
                    path, counts = sheet(page, title, output)
                    assert path.name == sheet_name(title, REVISED[title][1], revision=2)
                    print(path.name, sum(counts.values()), dict(counts))
                    revised.add(title)
        assert revised == set(REVISED)
        path, counts = overview(rows, output)
        print(path.name, sum(counts.values()), dict(counts))


def manifest(path):
    with path.open(newline="") as f:
        return list(csv.reader(f, delimiter="\t"))


def publish(checked):
    paths = sorted(checked.glob("Rouge lite Game - Round 7 Kit *.jpg"))
    assert len(paths) == 4 and (checked / "AS-IT-STANDS.tsv").is_file()
    names = {p.name for p in paths}
    assert names.issuperset(sheet_name(t, h, revision=2) for t, (_, h) in REVISED.items())
    assert sum("Overview 86 Pieces Sheet" in n for n in names) == 1
    for top in (ROOT / "game", OUT):
        for path, dirs, files in os.walk(top):
            dirs[:] = [d for d in dirs if d != ".git"]
            hit = names.intersection(files)
            if hit:
                raise FileExistsError((path, hit))
    old_rows, new_rows = (HERE / "AS-IT-STANDS.tsv"), (checked / "AS-IT-STANDS.tsv")
    assert hashlib.sha256(old_rows.read_bytes()).hexdigest() == V1_TSV_SHA
    a, b = manifest(old_rows), manifest(new_rows)
    assert len(a) == len(b) == 87 and a[0] == b[0]
    assert all(x[:4] == y[:4] and y[6] for x, y in zip(a[1:], b[1:]))
    assert {x[0] for x, y in zip(a, b) if x != y} == {key for key, _ in REVISED.values()}
    moves = [(OUT / sheet_name(t, h), OUT / "drafts_not_sent" / sheet_name(t, h))
             for t, (_, h) in REVISED.items()]
    assert all(src.is_file() and not dst.exists() for src, dst in moves)
    pending = old_rows.with_name(".AS-IT-STANDS.tsv.pending")
    assert not pending.exists()
    staged = []
    archived = []
    try:
        for src, dst in moves:
            os.link(src, dst)
            archived.append((src, dst))
            src.unlink()
        for src in paths + [new_rows]:
            dst = pending if src == new_rows else OUT / src.name
            with dst.open("xb") as f:
                staged.append(dst)
                f.write(src.read_bytes())
            assert src.read_bytes() == dst.read_bytes()
        os.replace(pending, old_rows)
    except Exception:
        for dst in staged:
            if dst.exists():
                dst.unlink()
        for src, dst in archived:
            if not src.exists():
                os.link(dst, src)
            dst.unlink()
        raise


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("directory", type=Path)
    p.add_argument("--publish", action="store_true")
    a = p.parse_args()
    publish(a.directory) if a.publish else build(a.directory)
