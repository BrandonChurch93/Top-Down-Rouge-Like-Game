#!/usr/bin/env python3
"""Prepare small, stamped delivery sheets and group contacts for reviewed work."""
import argparse
import math
import re
from collections import defaultdict
from pathlib import Path
from PIL import Image, ImageDraw

from common6 import GROUPS, PREFIX, RUN, SITE, digest, read, statkey, write
from art5 import BG, PAPER, LZ, fonts, jpg, lines, source
from page6 import js_read
from reader6 import LEGEND

MAX_SHEET = 2 * 1024 * 1024
MAX_GROUP = 3 * 1024 * 1024
PALE = "#fff7e4"
GOLD = "#f4d58c"
MUTED = "#dad5ca"
DELIVERED_GROUPS = {1, 2, 3}


def label(d, x, y, text, width, font, fill=PALE):
    step = round(font.size * 1.26)
    for line in lines(text, width, font):
        d.text((x, y), line, font=font, fill=fill, anchor="lt")
        y += step
    return y


def fit(im, bounds):
    im.thumbnail(bounds, LZ)
    return im


def tile_art(t, site, width, plate=False):
    moments = [m for m in t["moments"] if m["image"]]
    extras = [m for m in t["extra"] if m["image"]]
    data = moments + extras
    if not data and t["before"]["image"]:
        data = [{"image": t["before"]["image"], "name": "Earlier picture, kept", "code": t["before"]["code"]}]
    pad = 15
    bold, regular = fonts(19)
    _, small = fonts(15)
    columns = min(6, len(data)) or 1
    cell = (width - 2 * pad) // columns
    art_height = min(900, max(460, round(cell * .9))) if plate else min(220, max(105, round(cell * .55)))
    wh = (cell - 12, art_height)
    bands = [(f'{t["id"]}  {t["name"]}', bold, GOLD),
             (f'Follows {t["before"]["code"]}. {t["change"]}', regular, PALE)]
    for e in t["entries"]:
        status = ("kept control measured" if not e["line"] else None) if e["result"] == "kept-measured" else e["result"]
        summary = ". ".join(x for x in (status, e["line"] if e["result"] != "fault" or not t.get("faultBands") else None) if x)
        bands.append((f'{e["n"]}. {e["way"]}: {summary}', small, MUTED))
    for tag in t["label"]:
        bands.append((tag, small, MUTED))
    for w in t["workingPicks"]:
        bands.append((f"Rests on a working pick: {w}", small, MUTED))
    for fault in t.get("faultBands", []):
        bands.append((f'Shown with fault: {fault["moments"]}. {fault["text"]}', small, "#ffabb4"))
    for e in t["entries"]:
        for x in e["code"]:
            if x.get("kept") and x.get("pass") is False:
                bands.append((f'Kept measure, not a fault: {x["what"]}, {x["value"]} (floor {x["limit"]}).', small, "#c4d9ab"))
    txt_height = sum(len(lines(line, width - 2 * pad, font)) * round(font.size * 1.26)
                     for line, font, _ in bands)
    row_texts = []
    for i in range(0, len(data), columns):
        text = []
        for m in data[i:i+columns]:
            name = (f'm{m["k"]}: ' if m.get("k") and m["k"] != "0" else "") + (m.get("name") or m.get("code") or "")
            text.append([name, *[m[k] for k in ("time", "captionExtra") if m.get(k)]])
        row_texts.append(text)
    row_heights = [wh[1] + 14 + max(sum(len(lines(line, cell-12, small))*19 for line in cap) for cap in row) for row in row_texts]
    note = t.get("captionExtra") or t.get("stripCaption") or ""
    note_h = len(lines(note, width - 2 * pad, small))*19 + 6 if note else 0
    im = Image.new("RGB", (width, pad*2 + txt_height + 12 + sum(row_heights) + note_h), PAPER)
    d = ImageDraw.Draw(im)
    y = pad
    for line, f, color in bands:
        y = label(d, pad, y, line, width - 2 * pad, f, color)
    y += 9
    for index, row in enumerate(row_texts):
        for col, cap in enumerate(row):
            m = data[index * columns + col]
            x = pad + col * cell
            d.rectangle((x, y, x + wh[0], y + wh[1]), fill=BG)
            art = source(site / m["image"], wh)
            im.paste(art, (x + (wh[0] - art.width) // 2, y + (wh[1] - art.height) // 2))
            tx = y+wh[1]+5
            for i, line in enumerate(cap):
                tx = label(d, x, tx, line, cell-12, small, GOLD if i else PALE)
        y += row_heights[index]
    if note:
        label(d, pad, y, note, width-2*pad, small, MUTED)
    return im


def saved_jpeg(folder, label_text, im, cap):
    path = folder / f"{PREFIX} {label_text} - {im.width}x{im.height}.jpg"
    jpg(path, im, quality=87, byte_cap=cap)
    return path


def sheet(code, tiles, site, plate=False):
    width = 1500
    parts = [tile_art(t, site, width, plate=plate) for t in tiles]
    title, _ = fonts(35)
    _, normal = fonts(18)
    h = 100 + sum(p.height+5 for p in parts)
    im = Image.new("RGB", (width, h), "#171819")
    d = ImageDraw.Draw(im)
    label(d, 15, 18, f"{PREFIX}  {code}", width - 30, title)
    label(d, 15, 62, "Stamped reference sheet · Working references reviewed for Round 6", width - 30, normal, MUTED)
    y = 100
    for p in parts:
        im.paste(p, (0, y))
        y += p.height + 5
    return fit(im, (1500, 4400))


def contact(n, name, sources):
    cols = min(12, max(1, math.ceil(math.sqrt(len(sources) * 1.15))))
    cell = 191
    ystep = 141
    width = max(620, cols * cell)
    im = Image.new("RGB", (width, 78 + math.ceil(len(sources) / cols)*ystep), "#171819")
    d = ImageDraw.Draw(im)
    bold, regular = fonts(23)
    label(d, 14, 14, f"{PREFIX} Group {n}  {name}", width-28, bold)
    label(d, 14, 46, f"{len(sources)} reviewed sheets or uncoded plates", width-28, regular, MUTED)
    _, caption = fonts(16)
    for k, (code, path) in enumerate(sources):
        x, y = (k % cols) * cell, 78 + (k // cols) * ystep
        d.rectangle((x+5,y,x+cell-6,y+111), fill=PAPER)
        art = source(path, (cell-13, 110))
        im.paste(art, (x + (cell-art.width)//2, y + (110-art.height)//2))
        label(d, x+5, y+115, code, cell-10, caption)
    return im


def legend_image():
    width, height = 1440, 920
    im = Image.new("RGB", (width, height), "#171819")
    d = ImageDraw.Draw(im)
    title, _ = fonts(53)
    bold, regular = fonts(26)
    label(d, 60, 52, "Rouge lite Game: How to Read a Sheet", width-120, title, GOLD)
    label(d, 60, 130, "Earlier reference and tested change at the top. Read the numbered entry bands, then the moment captions and comparison plates underneath.", width-120, regular)
    y = 230
    for word, meaning in LEGEND:
        d.rounded_rectangle((55, y-14, width-55, y+84), radius=12, fill=PAPER)
        color = "#ffabb4" if word == "Shown with fault" else "#c4d9ab" if word in ("Kept measure", "Outline tie") else GOLD
        label(d, 78, y+4, word, 250, bold, color)
        label(d, 347, y+6, meaning, width-440, regular, PALE)
        y += 109
    return im


def delivery(run, site, folder, force_groups=(), revise_groups=(), make_legend=False):
    d = js_read(site / "data6.js")
    folder.mkdir(parents=True, exist_ok=True)
    built, representatives, plates, sheets = defaultdict(list), defaultdict(list), defaultdict(list), defaultdict(list)
    plate_sheets = defaultdict(list)
    cache = read(run / "state/deliver6.json", {})
    plan_path = folder / "DELIVERY-PLAN.json"
    previous_plan = {g["n"]: g for g in read(plan_path, {}).get("groups", [])}
    sealed = {
        n: {**g, "plateSheets": g.get("plateSheets", [])} for n, g in previous_plan.items()
        if n in DELIVERED_GROUPS and n not in revise_groups and g["complete"]
    }
    if any(len(g["plateSheets"]) != len(g["uncodedPlatesReady"]) for g in sealed.values()):
        raise ValueError("A delivered Round 6 plate list is incomplete; restore the delivered plan before rebuilding.")
    protected = {name for g in sealed.values() for name in [*g["sheets"], *g["plateSheets"], g["contact"]] if name}
    if any(Path(name).name != name or not (folder / name).is_file() for name in protected):
        raise ValueError("A delivered Round 6 sheet or contact is missing; restore it rather than regenerating it.")
    new = {k: v for k, v in cache.items() if v["file"] in protected}
    for t in d["tiles"]:
        # Uncropped inputs are linked on the tile, not repeated in its stamped sheet.
        t = {**t, "extra": [m for m in t["extra"] if not (m.get("evidenceOnly") or m.get("comparisonOnly"))]}
        k = t["group"]
        if t["sheet"]:
            sheets[k, t["sheet"]].append(t)
        elif t["status"] == "in":
            a = next((m["image"] for m in [*t["moments"], *t["extra"]] if m["image"]), t["before"]["image"])
            if a:
                plates[k].append((t["id"], site / a, t))
    def update(key, fingerprint, build, group):
        previous = cache.get(key, {})
        old = folder / previous.get("file", "_absent")
        if group not in force_groups and previous.get("fingerprint") == fingerprint and old.is_file():
            path = old
        else:
            path = build()
        new[key] = {"file": path.name, "fingerprint": fingerprint}
        return path
    for (n, code), tiles in sheets.items():
        if n in sealed or not all(t["status"] == "in" for t in tiles):
            continue
        files = [m["image"] for t in tiles for m in [*t["moments"], *t["extra"], t["before"]] if m["image"]]
        fingerprint = digest([1, tiles, [statkey(site / a) for a in files]])
        path = update(code, fingerprint, lambda: saved_jpeg(folder, f"{code} Sheet", sheet(code, tiles, site), MAX_SHEET), n)
        built[n].append((code, path))
        representative = next((m["image"] for t in tiles for m in [*t["moments"], *t["extra"]]
                               if m["image"] and not m["code"].startswith("r5:")), None)
        if not representative:
            representative = next((t["before"]["image"] for t in tiles if t["before"]["image"]), None)
        representatives[n].append((code, site / representative if representative else path))
    for n, items in plates.items():
        if n in sealed:
            continue
        for tile_id, _, t in items:
            follows = t["entries"][0]["follows"] if t["entries"] else ""
            if not re.fullmatch(r"[A-Z]+\d+(?:-\d+)?(?: take \d+)?", follows):
                raise ValueError(f"{tile_id}: expected the uncoded plate's exact predecessor code, got {follows!r}")
            title = f"Plate after {follows}"
            files = [m["image"] for m in [*t["moments"], *t["extra"], t["before"]] if m["image"]]
            fingerprint = digest([1, t, [statkey(site / a) for a in files]])
            path = update(f"plate:{tile_id}", fingerprint,
                          lambda: saved_jpeg(folder, f"{title} Sheet", sheet(title, [t], site, plate=True), MAX_SHEET), n)
            plate_sheets[n].append(path.name)
    plan = {"groups": []}
    for n, name in GROUPS.items():
        if n in sealed:
            plan["groups"].append(sealed[n])
            continue
        src = representatives[n] + [(code, path) for code, path, _ in plates[n]]
        total = sum(k == n for k, _ in sheets)
        codes = {c for c, _ in built[n]}
        g = {"n": n, "name": name, "complete": len(codes) == total and
             d["groups"][n-1]["done"] == d["groups"][n-1]["listed"],
             "sheets": [p.name for _, p in built[n]],
             "plateSheets": plate_sheets[n],
             "sheetCodes": [c for c in codes],
             "pendingSheets": [c for k, c in sheets if k == n and c not in codes],
             "uncodedPlatesReady": [c for c, _, _ in plates[n]], "contact": None}
        g["sheetCodes"] = sorted(g["sheetCodes"])
        if src:
            prior = previous_plan.get(n, {})
            prior_contact = prior.get("contact")
            if prior.get("complete") and prior_contact:
                if Path(prior_contact).name != prior_contact or not (folder / prior_contact).is_file():
                    raise ValueError(f"Group {n}'s finished contact is missing; restore it rather than re-rendering it.")
                g["contact"] = prior_contact
                protected.add(prior_contact)
                if f"g{n}" in cache:
                    new[f"g{n}"] = cache[f"g{n}"]
            else:
                fingerprint = digest([1, [(code, statkey(p)) for code, p in src]])
                p = update(f"g{n}", fingerprint, lambda: saved_jpeg(folder, f"Group {n} {name} Contact Sheet",
                                                                     contact(n,name,src), MAX_GROUP), n)
                g["contact"] = p.name
        plan["groups"].append(g)
    planned = [name for g in plan["groups"] for name in [*g["sheets"], *g["plateSheets"], g["contact"]] if name]
    if len(set(planned)) != len(planned):
        raise ValueError("Two requested Round 6 delivery sheets share a file name.")
    current = {v["file"] for v in new.values()} | protected
    for v in cache.values():
        if v["file"] not in current:
            (folder / v["file"]).unlink(missing_ok=True)
    write(plan_path, plan)
    write(run / "state/deliver6.json", new)
    if make_legend:
        saved_jpeg(folder, "How to Read a Sheet", legend_image(), MAX_SHEET)
    print(f"MEASURED: {sum(len(g['sheets']) for g in plan['groups'])}/185 coded stamped sheets, "
          f"{sum(len(g['plateSheets']) for g in plan['groups'])} plate sheets, "
          f"{sum(g['contact'] is not None for g in plan['groups'])}/4 contact sheets, "
          f"{sum(f.stat().st_size for f in folder.iterdir() if f.is_file())/2**20:.2f} MiB delivery")
    return plan


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--run", type=Path, default=RUN)
    ap.add_argument("--site", type=Path, default=SITE)
    ap.add_argument("--folder", type=Path, default=RUN / "deliver")
    a = ap.parse_args()
    delivery(a.run, a.site, a.folder)


if __name__ == "__main__":
    main()
