"""Build the standalone Round 6 review and its bounded, relative assets."""
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

from PIL import Image

from common6 import GROUPS, ROOT, TAKE, mt, read, statkey, write
from art5 import grid, jpg, source
from land6 import copy, extra_items, note_pic, shown
from reader6 import (LEGEND, MOMENT_NAMES, MOMENT_NOTES, MOMENT_TIMES, PLATE_NAMES, STRIP_NOTES,
                     fault_bands, fault_text, notes_for_tile, picture_name, plain)

R5 = "https://www.perplexity.ai/computer/a/rouge-lite-game-reference-revi-I7SEB6IaQP._BVxg81fKQA"
R34 = "https://www.perplexity.ai/computer/a/rougelite-game-reference-revie-L3grjoQnR9yApLo57HpNUw"
CAPTION_FILE = "research/round6/caption-times.md"
CAPTION = re.compile(r"^\|\s*(AT\d+-\d+)\s*\|\s*m(\d+)\s*\|[^|]*\|[^|]*\|([^|]*)\|([^|]*)\|")
REC = "Recommended by Project Planner; the nine recommendations approved as a whole by Brandon, Nov 29."
LAYOUT = "Layout fixture: values not modelled (LR102)"
HARD = 4800
NAMES = {"Dawnreach Terrace": "Highdawn Terrace", "Sun-Wheel": "Brazen Eye-Wheel",
         "Lady of the Ring": "Armillary Countess", "Gilded Hob-King": "Hob Horse-Thief",
         "Dusk Moth": "Gorget Moth", "Seraph of the Choir": "Chime Caller",
         "Colossus of the Gate": "Gold-Seam Titan", "Thurifer": "Smoke-Chain Bearer"}
NAME_RX = re.compile("|".join(map(re.escape, NAMES)), re.I)
NAME_MAP = {k.lower(): v for k, v in NAMES.items()}
LANDS = {"LA1": "Borderland Keep", "LA2": "Blackwood Weald", "LA3": "Blighted Mire",
         "LA4": "Scorched Wastes", "LA5": "Frostpeak Pass", "LA6": "Ashen Citadel",
         "LA7": "Gloaming Glade", "LA8": "Highdawn Terrace", "across": "Across lands"}
SHELL = ("index.html", "style.css", "app.js")


def rename(value):
    if not isinstance(value, str):
        return value
    return NAME_RX.sub(lambda m: NAME_MAP[m[0].lower()].upper() if m[0].isupper() else NAME_MAP[m[0].lower()], value)


def flattened(value):
    if isinstance(value, str):
        return [value]
    if isinstance(value, dict):
        return [s for v in value.values() for s in flattened(v)]
    if isinstance(value, (list, tuple)):
        return [s for v in value for s in flattened(v)]
    return []


def js_read(path):
    raw = path.read_text()
    return json.loads(raw[raw.index("{"):raw.rindex("}") + 1])


def url_file(run, name):
    p = run / "state" / name
    v = p.read_text().strip() if p.is_file() else ""
    if v and not re.fullmatch(r"https://(?:www\.)?perplexity\.ai/computer/a/[^\s]+", v):
        raise ValueError(f"Not a Perplexity app address: {p}")
    return v


def wait_list(repo):
    plan = (repo / "references/SHEETS-PLAN.md").read_text()
    text = plan.rsplit("### Not drawn in Round 6", 1)[1].splitlines()[2]
    waits = [{"tile": m[1], "oldBody": m[2], "newBody": m[3]} for m in
             re.finditer(r"`([A-Z]+\d+-\d+)` \((?:cut from )?`(EN\d+-\d+)`, now `(EN\d+-\d+)`\)", text)]
    # Section 11 describes the last two by land. Their original prompts and
    # SC7's documented body picks narrow them to the bodies called for by the scenes.
    waits.extend([
        {"tile": "SC7-1", "oldBody": "Gloaming Glade: Cap-Blight Toadstool (EN30-5, specified; Round 5 QA questioned the ring-centre match), Gloom Piper (EN31-3)",
         "newBody": "EN96-1 and EN97-1"},
        {"tile": "SC8-1", "oldBody": "Highdawn Terrace: Choir Cantor (EN36-4)",
         "newBody": "EN101-1"},
    ])
    return waits


class Earlier:
    def __init__(self, repo):
        self.root = ROOT / "rr5-deploy"
        d = js_read(self.root / "data5.js")
        self.repo = repo
        self.picks = d.get("picks", {})
        self.tile_lands = read(ROOT / "r5/spec/presentation.json", {}).get("tiles", {})
        self.tiles, self.sheets = {}, {}
        for g in d["groups"]:
            for s in g["sheets"]:
                members = [t for r in s["rows"] for t in r["tiles"]]
                self.sheets[s["code"]] = (s, members)
                for t in members:
                    self.tiles[t["id"]] = {**t, "land": t.get("land") or s.get("land")}
        self.by_pic = {}
        for pid, t in self.tiles.items():
            for m in t.get("moments") or []:
                self.by_pic[f"{pid}_m{m['k']}"] = m
            if not t.get("moments"):
                self.by_pic[pid] = t
        self.archive = {}
        self.boards = {}
        self.older_root = ROOT / "rr-pagea"
        for rnd in (3, 4, 5):
            d = repo / f"references/drafts/round-{rnd}"
            for p in (d / "clean").glob("*"):
                m = re.search(r" Round \d+ (\S+)(?: take (\d+))? - Clean - ", p.name)
                if m:
                    self.archive[(m[1], int(m[2] or 1))] = p
            for p in d.glob("*.jpg"):
                m = re.search(r" Round \d+ (\S+) - \d+x\d+\.jpg$", p.name)
                if m:
                    self.boards[m[1]] = (p, rnd)
        for pid in ("UI9-4", "EN13-5", *(f"FX6-{i}" for i in range(1, 10))):
            p = self.boards.get(pid)
            if p:
                self.tiles.setdefault(pid, {"id": pid, "name": "App icon" if pid == "UI9-4" else
                     "Relic Stag" if pid == "EN13-5" else "Round 4 mark", "round": p[1]})
        r3 = js_read(self.older_root / "data.js")
        relic = r3.get("tiles", {}).get("EN13-5")
        if relic:
            self.tiles.setdefault("EN13-5", {"id": "EN13-5", "name": relic["name"], "round": 3})
            self.boards.setdefault("EN13-5", (self.older_root / relic["thumb"], 3))
        self.picks.setdefault("UI9-4", {"label": "Picked by Brandon, Nov 28", "note": "Original app icon; his pick stands."})
        self.captions = defaultdict(dict)
        for line in (repo / CAPTION_FILE).read_text().splitlines():
            m = CAPTION.search(line)
            if m:
                self.captions[m[1]][m[2]] = (m[3].strip(), m[4].strip().replace("`", ""))
        # The table names m1/m3 only; the R5 metadata omitted m2 as well.
        # Take the strike from the shared kit, which the LA5 card calls out.
        g1 = (repo / "game-plan/ENEMIES-bosses.md").read_text()
        g1 = g1.split("**Card G1: Warcry Rally**", 1)[1].split("**Card G2:", 1)[0]
        strike = re.search(r"^- Strike, ([\d.]+) s:", g1, re.M)
        if strike:
            self.captions["AT41-1"].setdefault("2", (f"Strike {strike[1]} s",
                "game-plan/ENEMIES-bosses.md, Card G1: Warcry Rally (strike; the caption table does not list this key)"))

    def machine_entries(self, spec):
        out = {}
        for tid, t in spec.items():
            for e in t["entries"]:
                k, old = e["kind"], t["follows5"]
                if k == "label":
                    out[tid, e["n"]] = {"result": "pass", "line": LAYOUT, "source": "LR102",
                                         "by": "pipeline6"}
                elif k == "captions":
                    table = self.captions.get(old, {})
                    moments = self.tiles.get(old, {}).get("moments") or []
                    known = {str(m["k"]) for m in moments}
                    if table and known and table.keys() <= known and all(
                        str(m["k"]) in table or m.get("time") for m in moments
                    ):
                        addition = 1 if old == "AT41-1" and "2" in table and "the caption table does not list" in table["2"][1] else 0
                        line = f"Printed {len(table)-addition} timed keys from {CAPTION_FILE} (LR97, LR108)."
                        if addition:
                            line += " The G1 Warcry Rally card supplies the unlisted strike key."
                        out[tid, e["n"]] = {"result": "pass", "line": line,
                                             "source": CAPTION_FILE, "keys": table, "by": "pipeline6"}
        return out

    def image(self, pic, take=None):
        t = self.by_pic.get(pic, self.tiles.get(pic, {}))
        if take is None:
            take = t.get("take")
        rel = t.get("large")
        if rel and take == t.get("take") and (self.root / rel).is_file():
            return self.root / rel
        if take is not None and (p := self.root / "r5/l" / f"{pic}_t{take}.jpg").is_file():
            return p
        return self.archive.get((pic, take or 1))

    def full_board(self, code):
        t = self.tiles.get(code, {})
        if t.get("thumb") and (self.root / t["thumb"]).is_file():
            return self.root / t["thumb"], 5
        if code in self.boards:
            return self.boards[code]
        p = self.image(code)
        return (p, t.get("round", 5)) if p else (None, 5)

    def land(self, t, old, entry_docs):
        if t["group"] == "glade" or old in ("SC7-1", "MO15-1"):
            return "LA7"
        if t["group"] == "terrace" or old == "SC8-1":
            return "LA8"
        if old == "EN13-5":
            return "LA2"
        # Both veteran sheets and their added-beat sheets list paired elites
        # in land order in SHEETS-PLAN section 10; code keeps the numbering.
        v = re.fullmatch(r"(?:EN(92|93|94)|AT(90|91|92))-(\d)", old or "")
        if v:
            part = int(v[1]) - 92 if v[1] else int(v[2]) - 90
            return f"LA{part*3+(int(v[3])+1)//2}"
        value = self.tile_lands.get(old, {}).get("land") or self.tiles.get(old, {}).get("land")
        if value in LANDS and value != "across":
            return value
        checks = [x for e in entry_docs for x in e.get("pass_in", []) if isinstance(x, str)]
        exact = re.compile(r"\bLA[1-8]\b")
        for x in checks:
            if (m := exact.search(x)) and re.search(r"floor|arena|land", x, re.I):
                return m[0]
        return "across"


def forecast(spec):
    current = {p for t in spec.values() for p in t["draw"] + t["code"]}
    prior = {p for t in spec.values() for p in t["r5pics"]}
    # Checks embedded by code as pictures share the main allocation. Reserve box
    # overlays by tile as a forecast only; manifest budgeting handles actual counts.
    x = {"shell": 4, "round6Pictures": len(current), "round5MomentViews": len(prior),
         "smallComparisons": len(spec), "olderSourceViews": 11, "checkReserve": len(spec)}
    return {**x, "projected": sum(x.values()), "hard": HARD}


class Page:
    def __init__(self, run, repo, site, prior, data):
        self.run, self.repo, self.site, self.prior, self.data = run, repo, site, prior, data
        self.raw = read(repo / "references/ROUND6-ENTRIES.json", [])
        self.assets = {}
        self.checks = []
        self.manifest = {}

    def image(self, p, prefix, key, limit=None):
        if not p or not p.is_file():
            return None
        rel = f"assets6/{prefix}/{key}.jpg" if limit else f"assets6/{prefix}/{key}{p.suffix.lower()}"
        self.assets[rel] = (p, limit)
        return rel

    def raw_entry(self, e):
        i = e["idx"]
        if i < len(self.raw):
            x = self.raw[i]
            if e["follows"] == x.get("follows"):
                return x
        return {}

    def before(self, t):
        tid = t["follows5"]
        p, rnd = self.prior.full_board(tid)
        manifest = t["follows5"]
        if not p and tid in self.prior.sheets:
            _, members = self.prior.sheets[tid]
            picks = [self.prior.full_board(v["id"])[0] for v in members]
            picks = [p for p in picks if p]
            if picks:
                rel = f"assets6/before/{tid}.jpg"
                self.assets[rel] = (tuple(picks), (720, 800))
                manifest = rel
        elif p:
            manifest = self.image(p, "before", tid, None if p.is_relative_to(self.prior.root)
                                  or p.is_relative_to(self.prior.older_root) else (780, 780))
        else:
            manifest = None
        before = self.prior.tiles.get(tid, self.prior.sheets.get(tid, ({}, []))[0])
        return {"code": tid, "name": before.get("name") or before.get("title"), "round": rnd,
                "image": manifest, "pick": self.prior.picks.get(tid)}

    def entries(self, t):
        out = []
        seen_lines = set()
        for e in t["entries"]:
            raw = self.raw_entry(e)
            v = e["test"]
            code = [{**c, **{key: plain(c[key], t.get("tid")) for key in ("what", "value", "limit") if key in c}}
                    if isinstance(c, dict) else plain(c, t.get("tid")) for c in (v.get("code") or [])]
            readers = [{**r, **{key: plain(r[key], t.get("tid")) for key in ("item", "note") if key in r}}
                       if isinstance(r, dict) else plain(r, t.get("tid")) for r in (v.get("reviewer") or [])]
            line = plain(rename(v.get("line") or v.get("note") or ""), t.get("tid"))
            new_line = "" if line in seen_lines else line
            seen_lines.add(line)
            out.append({"n": e["n"], "way": e["way"], "kind": e["kind"], "done": e["done"],
                        "result": e["result"] if e["done"] else "pending",
                        "line": new_line,
                        "source": None,
                        "code": code, "reviewer": readers,
                        "build": [plain(x, t.get("tid")) for x in (v.get("build") or [])], "follows": e["follows"]})
        return out

    def before_moments(self, t):
        old = t["follows5"]
        return self.prior.tiles.get(old, {}).get("moments") or []

    def display_moments(self, t):
        note, old = t["note"], t["follows5"]
        tid = t["tid"]
        r5 = self.before_moments(t)
        r5keys = {str(m["k"]): m for m in r5}
        if note.get("moments"):
            moments = note["moments"]
        else:
            replacements = {}
            for pic in t["required"]:
                m = re.search(r"_m(\d+[a-z]?)(_c)?$", pic)
                if m and (m[2] or m[1] not in replacements):
                    replacements[m[1]] = pic
            moments = [{"k": str(m["k"]), "show": replacements.pop(str(m["k"]), f"r5:{old}_m{m['k']}")}
                       for m in r5]
            for k, p in replacements.items():
                moments.append({"k": k, "show": p})
            if all(re.fullmatch(r"\d+[a-z]?", str(m["k"])) for m in moments):
                moments.sort(key=lambda m: (int(re.match(r"\d+", str(m["k"]))[0]), str(m["k"])))
            if not moments and old in self.prior.tiles and not t["required"]:
                moments = [{"k": "0", "show": f"r5:{old}"}]
            elif not moments:
                moments = [{"k": "0", "show": p} for p in t["required"]
                           if not re.search(r"_(?:plate\d*|arena)$", p)]
        table = self.prior.captions.get(old, {})
        promised = {}
        for plate in extra_items(note):
            for key, text in (plate.get("captions") or {}).items():
                match = re.fullmatch(r"m(\d+[a-z]?)_gains", key)
                if match:
                    promised[match[1]] = text
        out = []
        for m in moments:
            k, pic = str(m.get("k", "")).removeprefix("m"), note_pic(m.get("show", ""))
            b = r5keys.get(k, {})
            prev_time = table.get(k)
            if pic.startswith("r5:"):
                ref = pic[3:]
                match = TAKE.fullmatch(ref)
                p = self.prior.image(match["pic"], int(match["take"])) if match else self.prior.image(ref)
                actual = re.fullmatch(r"([A-Z]+\d+-\d+)_m(\d+)", match["pic"] if match else ref)
                if actual:
                    prev_time = self.prior.captions.get(actual[1], {}).get(actual[2], prev_time)
                asset = self.image(p, "older", ref, None if not p or p.is_relative_to(self.prior.root) else (1250, 1700))
                v = {}
            else:
                v = shown(t["pictures"].get(pic, {"takes": [], "shown": None})) or {}
                asset = self.image(self.run / v["file"], "shown", f"{pic}_t{v['take']}", (1400, 1750)) if v else None
            changed_timing = bool(re.search(r"_m\d+[a-z](?:_c)?$", pic)) or (
                not pic.startswith("r5:") and pic in t["draw"] and not pic.endswith("_c"))
            if prev_time and (not changed_timing or not m.get("time")):
                when, evidence = prev_time
                time_source = f"{CAPTION_FILE}: {evidence}"
                from_table = True
            else:
                when = m.get("time") or b.get("time")
                from_table = False
                card = note.get("card") or self.prior.tiles.get(old, {}).get("card") or {}
                if isinstance(card, dict):
                    time_source = m.get("source") or (", ".join(card[k] for k in ("file", "heading") if card.get(k)) if when else None)
                else:
                    time_source = m.get("source") or card if when else None
            when = MOMENT_TIMES.get((tid, k), when)
            if not when and t["group"] == "strips":
                when = "Time not supplied"
            name = MOMENT_NAMES.get((tid, k)) or m.get("name") or b.get("name") or (
                   f"Moment {k}" if k != "0" else note.get("name") or t["name"])
            if re.fullmatch(r"[A-Z]+\d+-\d+ m\d+", name):
                name = b.get("name") or f"Moment {k}"
            name = picture_name(pic, rename(name), tid, old, k)
            # The caption table's Print line is authoritative, letter for letter.
            when = rename(when) if from_table else plain(rename(when), tid)
            meta = [m.get("captionExtra"), MOMENT_NOTES.get((tid, k)), promised.get(k)]
            if v.get("verdict") == "pass" and "terminal-class-3" in (v.get("flags") or ()):
                reading = re.search(r"(\d+(?:\.\d+)?)/255\s*>\s*([\d.]+)", v.get("notes", ""))
                meta.append(f"Class 3, not a fault: the floor difference is {reading[1]} of 255, above the {reading[2].rstrip('.')} limit."
                            if reading else "Class 3, not a fault: keep this picture as a pose reference.")
            if "mark not to scale, see plate" in (m.get("time") or "").lower():
                meta.append("mark not to scale, see plate")
            if "mark not to scale, see plate" in (when or "").lower():
                if not from_table:
                    when = re.sub(r";\s*mark not to scale, see plate\s*$", "", when, flags=re.I)
                meta.append("mark not to scale, see plate")
            caption_extra = " ".join(dict.fromkeys(plain(rename(x), tid) for x in meta if x))
            origin = m.get("from") or ("Kept from Round 5" if pic.startswith("r5:") else "")
            if not pic.startswith("r5:") and re.search(r"\bas on the Round 5 strip\b", origin, re.I):
                origin = "Redrawn from the Round 5 pose"
            out.append({"k": k, "name": name, "time": when if when != name else None,
                        "timeSource": "Round 6 caption table" if from_table else ("Attack card" if time_source else None),
                        "code": pic, "captionExtra": caption_extra or None, "from": plain(rename(origin), tid),
                        "image": asset, "faults": fault_text(v.get("faults", []), tid) if v.get("verdict") == "fault" else []})
        return out

    def tile(self, tid, t):
        t = {**t, "tid": tid}
        note, old = t["note"], t["follows5"]
        if not old and tid in ("FX15-1", "FX15-2"):
            old = {"FX15-1": "FX9-3", "FX15-2": "FX9-6"}[tid]
            t = dict(t, follows5=old)
        docs = [self.raw_entry(e) for e in t["entries"]]
        label = (["Outside the nine recommendations. Brandon has not seen this app icon export (LR159)."] if tid == "UI55-1"
                 else ["Outside the nine recommendations. Brandon has not seen these prop boards (LR204 to LR209)."]
                 if tid.startswith("PL-PR") else [REC])
        if any(e["kind"] == "label" for e in t["entries"]):
            label.append(LAYOUT)
        picks = self.prior.picks
        earlier = self.prior.tiles.get(old, {})
        belongs = flattened(note.get("passedIn")) + flattened(note.get("restsOn")) + flattened(earlier.get("restsOn"))
        belongs += flattened([doc.get("pass_in", []) for doc in docs])
        # Selected Round 6 body dependencies are review takes, not Brandon's picks.
        wp = notes_for_tile(tid, flattened(note.get("sharedWorkingPicks")),
                            flattened(note.get("ownWorkingPicks")))
        direct = [old, *(m for x in belongs if isinstance(x, str) for m in re.findall(r"\b[A-Z]+\d+-\d+\b", x))]
        originals = [{"code": p, **picks[p]} for p in dict.fromkeys(direct) if p in picks and p != old]
        if (old or "").startswith("UI") and t["file"] == "ROUND6-screens-run.md":
            originals.append({"code": "UI50-1", **picks["UI50-1"],
                              "note": "Recommended (324 square L), picked for Round 5. Project Planner carried it into Round 6."})
        moments = self.display_moments(t)
        extra = []
        named = {note_pic(m["pic"]): m.get("what") for m in extra_items(note) if m.get("pic")}
        seen = {m["code"] for m in moments}
        evidence_count = 0
        for pic, p in t["pictures"].items():
            for raw in p["takes"]:
                if not raw.get("evidenceOnly") or not raw.get("archive"):
                    continue
                key = f'{pic}_t{raw["take"]}'
                rel = self.image(self.run / raw["file"], "evidence", key)
                if rel:
                    evidence_label = note.get("evidenceLabels", {}).get(pic, note.get("evidenceLabel", "uncropped clean original"))
                    index = raw["take"]
                    role = re.search(r"_m(\d+[a-z]?)", pic)
                    moment = f"Moment {role[1]}, " if role else ""
                    extra.append({"image": rel, "name": f"{moment}take {index}: {evidence_label} (evidence, not scored)",
                                  "code": pic, "evidenceOnly": True})
                    evidence_count += 1
            v = shown(p)
            if not v:
                continue
            take = f"{pic}_t{v['take']}"
            if pic not in seen:
                b8_record = (self.run / "tests/boxes" / f"{take}_record.json"
                             if v["take"] == 2 and re.fullmatch(r"AT(?:14[2-9]|150)-\d+_plate[1-5]", pic) else None)
                b8 = read(b8_record, {}) if b8_record is not None else {}
                if b8 and not (b8.get("pic") == pic and b8.get("ppl") == 96.4
                               and b8.get("rim_radius_px") == 771.2 and b8.get("squeezed") is False):
                    raise ValueError(f"{take}: invalid B8 geometry record")
                # The B8 text and masks were tested at native resolution. Link the intact WebP.
                rel = self.image(self.run / v["file"], "shown", take, None if b8 else (1400, 1750))
                role = re.search(r"_m(\d+[a-z]?)(?:_c)?$", pic)
                alternatives = {f'{tid}_m{m["k"]}' for m in moments if m["code"].endswith("_c")}
                comparison = bool(role and pic in alternatives and not v.get("faults"))
                title = b8.get("caption") or PLATE_NAMES.get(pic) or named.get(pic)
                if not title and comparison:
                    title = f"Unmarked comparison for moment {role[1]}; compare with the marked picture above."
                extra.append({"image": rel, "name": picture_name(pic, rename(title), tid, old, index=len(extra)+1),
                              **({"captionExtra": "True arena circle: radius 8.00 L at 96.4 pixels per L."} if b8 else {}),
                              "code": pic, "comparisonOnly": comparison, "faults":
                              fault_text(v.get("faults", []), tid) if v.get("verdict") == "fault" else []})
            box = self.run / "tests/boxes" / f"{take}.jpg"
            if box.is_file():
                role = re.search(r"_m(\d+[a-z]?)", pic)
                title = f"Moment {role[1]}: shape, touch and text check" if role else "Shape, touch and text check"
                extra.append({"image": self.image(box, "check", take), "name": title, "code": pic})
        for i, ck in enumerate(note.get("checks", [])):
            path = ck.get("path") or ck.get("img") if isinstance(ck, dict) else None
            if not path:
                continue
            path = (ROOT / path if path.startswith("r6/") else self.run / path).resolve()
            if path.is_relative_to(self.run.resolve()) and path.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp"):
                rel = self.image(path, "check", f"{tid}-{i+1}", (1440, 2000))
                if rel:
                    extra.append({"image": rel, "name": rename(ck.get("label") or "Game-size check"), "code": tid})
        card = note.get("card") or earlier.get("card")
        if isinstance(card, dict):
            card = {k: plain(rename(v), tid) for k, v in card.items() if k != "file"}
            card = {k: re.sub(r"\breview evidence\s*(?:(?:and )?#*\s*)?", "", v).lstrip("# ").strip()
                    if isinstance(v, str) else v for k, v in card.items()}
            if card.get("name") == card.get("heading"):
                card.pop("heading", None)
        caption_parts = [note.get("captionExtra"), STRIP_NOTES.get(tid)]
        caption_parts += [(x.get("captions") or {}).get("under_strip") for x in extra_items(note)]
        caption_extra = " ".join(dict.fromkeys(plain(rename(x), tid) for x in caption_parts if x))
        strip_caption = caption_extra
        if evidence_count:
            evidence_labels = note.get("evidenceLabels", {})
            if note.get("evidenceLabel"):
                message = (f"The selected picture is shown above; {evidence_count} "
                           f"{note['evidenceLabel']} files are linked below as unscored evidence.")
            elif evidence_labels and tid.startswith("UI86-"):
                message = f"All {evidence_count} bracket removal trials are linked below as unscored evidence."
            elif evidence_labels:
                message = f"{evidence_count} alternate takes are linked below as unscored evidence."
            else:
                message = ("The scored pictures are cropped. The uncropped originals are linked below "
                           f"as unscored evidence ({evidence_count} takes).")
            caption_extra = " ".join(filter(None, (caption_extra, message)))
        change = plain(rename(note.get("change") or next((x["change"] for x in docs if x.get("change")), "Awaiting the comparison note.")), tid)
        change = re.sub(r"(.{24,}?\.)\s+(?:\1(?:\s+|$))+", r"\1 ", change).strip()
        body = {"id": tid, "name": plain(rename(note.get("name") or t["name"]), tid), "sheet": t["sheet"],
                "group": t["displayGroup"], "section": ("In a run" if t["file"] == "ROUND6-screens-run.md" else "Outside a run")
                    if t["displayGroup"] == 4 else self.prior.land(t, old, docs) if t["displayGroup"] in (2, 3) else
                    ("App icon" if tid == "UI55-1" else "Plates" if t["nocode_plate"] else "Marks and cues"),
                "strip": t["group"] == "strips" or len(moments) > 1, "status": t["status"],
                "device": t["device"], "before": self.before(t), "entries": self.entries(t),
                "label": label, "picks": originals,
                "workingPicks": list(dict.fromkeys(plain(rename(x), tid) for x in wp)),
                "workingTakes": list(dict.fromkeys(plain(rename(x), tid) for x in flattened(note.get("restsOn")))),
                "change": change,
                "card": card, "moments": moments, "extra": extra, "after": t.get("after", []),
                "captionExtra": caption_extra if isinstance(caption_extra, str) and caption_extra.strip() else None,
                "stripCaption": strip_caption or None}
        body["faultBands"] = fault_bands(body)
        return body

    def build(self):
        tiles = [self.tile(tid, t) for tid, t in self.data["tiles"].items()]
        waits = wait_list(self.repo)
        if len(waits) != 18:
            raise ValueError(f"Expected 18 not-drawn tiles; found {len(waits)}")
        tile_sections = {"1": ["Marks and cues", "Plates", "App icon"], "2": list(LANDS),
                         "3": list(LANDS), "4": ["In a run", "Outside a run"]}
        tiles.sort(key=lambda t: (t["group"], tile_sections[str(t["group"])].index(t["section"])))
        groups = []
        for n, name in GROUPS.items():
            tt = [t for t in tiles if t["group"] == n]
            pending = Counter(t["sheet"] or t["id"] for t in tt for e in t["entries"] if not e["done"])
            total = sum(len(t["entries"]) for t in tt)
            groups.append({"n": n, "name": name, "listed": total, "done": total-sum(pending.values()),
                           "pending": pending, "sections": [s for s in tile_sections[str(n)] if any(t["section"] == s for t in tt)]})
        others = [p for p in self.site.rglob("*") if p.is_file() and
                  p.relative_to(self.site).parts[0] != "assets6" and p.name not in {*SHELL, "data6.js"}]
        count = len(self.assets) + len(SHELL) + 1 + len(others)
        if count > HARD:
            raise ValueError(f"STOP: {count} assets exceeds {HARD}; split Round 6 by group before deploying.")
        data = {"title": "Rouge lite Game", "round": 6, "updated": None, "tiles": tiles,
                "legend": LEGEND,
                "groups": groups, "lands": LANDS, "waits": waits,
                "links": {"round5": R5, "round34": R34, "preview": url_file(self.run, "preview_url.txt")},
                "files": count}
        return data

    def emit(self, data):
        previous = read(self.run / "state/page6_assets.json", {})
        new = {}
        for rel, (src, limit) in sorted(self.assets.items()):
            dst = self.site / rel
            key = [limit, [statkey(p) for p in src]] if isinstance(src, tuple) else [limit, statkey(src)]
            key = json.loads(json.dumps(key))
            new[rel] = key
            if previous.get(rel) == key and dst.is_file():
                continue
            if isinstance(src, tuple):
                cols = min(3, len(src))
                entries = [(p, "", "") for p in src]
                im = grid(entries, cols, 240, 180, 13)
                jpg(dst, im, 84)
            elif limit:
                im = source(src, limit)
                jpg(dst, im, 82)
            else:
                copy(src, dst, immutable=False, hard=True)
        for name in SHELL:
            copy(ROOT / "rr-src/r6" / name, self.site / name, immutable=False)
        dfile = self.site / "data6.js"
        old = js_read(dfile) if dfile.is_file() else {}
        data["updated"] = old.get("updated") if {**old, "updated": None} == data and new == previous else mt()
        write(dfile, data, "window.RR6_DATA = ", ";\n")
        for p in (self.site / "assets6").rglob("*"):
            if p.is_file() and str(p.relative_to(self.site)) not in new:
                p.unlink()
        write(self.run / "state/page6_assets.json", new)
        return data["files"]
