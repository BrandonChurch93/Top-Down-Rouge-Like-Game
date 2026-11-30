"""Land immutable Round 6 clean takes and join each tile to its entry reviews."""
import re
import shutil
import errno
import os
from collections import defaultdict

from PIL import Image
from common6 import PREFIX, TAKE, atomic, group, read, statkey, write

FINAL = {"pass", "fault"}
ENTRY_FINAL = FINAL | {"kept-measured", "not-run", "outline tie"}


def selected(takes, retain=False):
    by = {t["take"]: t for t in takes}
    for t in reversed(takes):
        if t["verdict"] == "pass":
            better = by.get(t.get("better"))
            if better and better["verdict"] == "pass":
                return better["take"]
            return t["take"]
        if (t["verdict"] == "fault" and t.get("terminal") is True
                and {"inherited-under-floor", "terminal-class-3", "terminal-after-retake"}.intersection(t.get("flags") or ())):
            # An explicit ruling keeps the picture with its fault shown.
            return t["take"]
        if t["verdict"] == "fault" and t["take"] == 1 and retain:
            return 1  # MO16's sole Round 6 edit may be shown for inspection; MO15-1 remains the reference.
        if t["verdict"] == "fault" and t.get("better") in by and t["take"] >= 2:
            if by[t["better"]]["verdict"] in FINAL:
                return t["better"]
    return None


def copy(src, dest, *, immutable=True, hard=False):
    if dest.exists() and dest.stat().st_size == src.stat().st_size:
        if src.samefile(dest) or src.read_bytes() == dest.read_bytes():
            return
    if dest.exists() and immutable:
        raise ValueError(f"immutable archive conflict: {dest}")
    def transfer(tmp):
        if hard:
            tmp.unlink()
            try:
                os.link(src, tmp)
                return
            except OSError as exc:
                if exc.errno not in (errno.EXDEV, errno.EPERM, errno.EACCES, errno.EOPNOTSUPP, errno.EMLINK):
                    raise
        shutil.copyfile(src, tmp)
    atomic(dest, transfer, mode=None if hard else 0o644)


def shown(p):
    return next((v for v in p["takes"] if v["take"] == p["shown"]), None)


def archive_name(tile, pic, take, size):
    label = ("Plate after " + re.sub(r"-take-(\d+)$", r" take \1", pic.removeprefix("PL-"))) if tile["nocode_plate"] else pic
    label += f" take {take}" if take > 1 else ""
    return f"clean/{PREFIX} {label} - Clean - {size[0]}x{size[1]}.webp"


def index_records(raw):
    if not isinstance(raw, dict):
        return {}
    entries = raw.get("entries", [])
    if isinstance(entries, dict):
        entries = [dict(v, n=k) for k, v in entries.items() if isinstance(v, dict)]
    return {int(e["n"]): e for e in entries if isinstance(e, dict) and str(e.get("n")).isdigit()}


def extra_items(note):
    """`extra` is a list of {pic, what}. A bare picture id is read as {pic}; any other text is not a picture."""
    out = []
    for m in note.get("extra", []) or []:
        if isinstance(m, dict):
            out.append(m)
        elif isinstance(m, str) and re.fullmatch(r"(r5:)?[A-Z]+(-[A-Z]+)?[0-9]+(-[0-9]+)?(_[A-Za-z0-9]+)*", m.strip()):
            out.append({"pic": m.strip()})
    return out


def declared_pics(note):
    return [note_pic(m["show"]) for m in note.get("moments", []) if isinstance(m, dict) and m.get("show")] + [
        note_pic(m["pic"]) for m in extra_items(note) if m.get("pic")]


def note_pic(value):
    """Accept the author's take suffix without ever pinning a Round 6 verdict."""
    if value.startswith("Round 5 "):
        value = "r5:" + value.removeprefix("Round 5 ")
    if value.startswith("r5:"):
        return re.sub(r" take ([1-9]\d*)$", r"_t\1", value)
    value = value.removeprefix("r6:")
    m = TAKE.fullmatch(value)
    return m["pic"] if m else value


def result(raw):
    state = raw.get("result", raw.get("verdict", "pending"))
    return {"passed": "pass", "failed": "fault", "done": "pass"}.get(state, state)


def landed(run, repo, machine_entries=None):
    warnings = []

    def load(path, fallback):
        try:
            return read(path, fallback)
        except (OSError, ValueError) as exc:
            warnings.append(f"{path.name}: {exc}")
            return fallback

    spec = read(run / "spec/tiles.json")["tiles"]
    aliases = load(run / "state/name_aliases6.json", {})
    if len(set(aliases.values())) != len(aliases):
        raise ValueError("Round 6 picture aliases must be one-to-one")
    def canonical(p):
        p = note_pic(p)
        return aliases.get(p, p)
    notes = {}
    for path in sorted((run / "notes").glob("*.json")):
        record = load(path, {})
        if isinstance(record, dict):
            for tid, note in record.get("tiles", {}).items():
                if isinstance(note, dict):
                    notes[tid] = {**record, **note}
                    notes[tid].pop("tiles", None)
                    notes[tid]["sharedWorkingPicks"] = record.get("workingPicks")
                    notes[tid]["ownWorkingPicks"] = note.get("workingPicks")
                    for item in notes[tid].get("moments", []):
                        if isinstance(item, dict) and item.get("show"):
                            if item.get("pic") and TAKE.fullmatch(item["pic"]) and re.search(r"\s", item["show"]):
                                item.setdefault("captionExtra", item["show"])
                                item.setdefault("k", item.get("moment", "").removeprefix("m"))
                                item["show"] = item["pic"]
                            if item.get("from") == "Round 5 clean original" and not item["show"].startswith("r5:"):
                                item["show"] = "r5:" + item["show"]
                            item["show"] = canonical(item["show"])
                    for item in extra_items(notes[tid]):
                        if item.get("pic"):
                            item["pic"] = canonical(item["pic"])
    index = {}
    for tid, tile in spec.items():
        for pic in tile["draw"] + tile["code"] + declared_pics(notes.get(tid, {})):
            if not pic.startswith("r5:"):
                index[pic] = tid

    old = load(run / "state/landed.json", {}).get("tiles", {})
    cache = {v["file"]: v for tile in old.values()
             for p in tile["pictures"].values() for v in p["takes"]}
    received, archive_rows = defaultdict(lambda: defaultdict(list)), []
    archive = repo / "references/drafts/round-6"
    archive.mkdir(parents=True, exist_ok=True)
    for path in sorted((run / "clean").glob("*.webp")):
        m = TAKE.fullmatch(path.stem)
        if not m:
            warnings.append(f"{path.name}: invalid file code")
            continue
        delivered_pic, take = m["pic"], int(m["take"])
        pic = canonical(delivered_pic)
        tid = index.get(pic, pic.split("_", 1)[0])
        if tid not in spec:
            warnings.append(f"{path.name}: no matching tile")
            continue
        file = f"clean/{path.name}"
        key = statkey(path)
        try:
            if cache.get(file, {}).get("input") == key:
                size = cache[file]["size"]
            else:
                with Image.open(path) as im:
                    if im.format != "WEBP":
                        raise ValueError("not a WebP")
                    im.load()
                    size = list(im.size)
            review = load(run / "review" / f"{path.stem}.json", {})
            if review and (review.get("pic") not in (pic, delivered_pic, path.stem) or review.get("take") != take
                           or review.get("verdict") not in FINAL | {"unreviewed"}):
                warnings.append(f"{path.name}: inconsistent desk verdict")
                review = {}
            prompt = run / "prompts" / f"{path.stem}.txt"
            received[tid][pic].append({**review, "pic": pic, "take": take, "file": file,
                 "size": size, "input": key, "verdict": review.get("verdict", "unreviewed"),
                 "prompt": str(prompt.relative_to(run)) if prompt.is_file() else None})
        except (OSError, ValueError, SyntaxError) as exc:
            warnings.append(f"{path.name}: {exc}")

    tiles, retained = {}, {}
    for tid, tile in spec.items():
        note = notes.get(tid, {})
        display_kept = dict(note.get("keepEarlier", {}))
        kept = [m["show"][3:] for m in note.get("moments", []) if m.get("show", "").startswith("r5:")]
        if kept and not any(not m.get("show", "").startswith("r5:") for m in note.get("moments", [])):
            if tid == "MO16-1":
                retained[tid] = kept
        declared = list(dict.fromkeys(declared_pics(note)))
        shown_in_note = {note_pic(m["show"]) for m in note.get("moments", [])
                         if isinstance(m, dict) and m.get("show")}
        # Opt-in only: the full draw is the uncropped input for a declared
        # scored crop. Archive it as evidence, not another reviewed picture.
        against = {p: p + "_c" for p in note.get("archiveOnly", []) if isinstance(p, str)}
        against.update(note.get("archiveAgainst", {}))
        evidence = {p for p, final in against.items() if p not in shown_in_note and final in shown_in_note} | set(display_kept)
        guesses = list(dict.fromkeys(map(canonical, tile["draw"] + tile["code"])))
        # Notes determine presentation order; author test take lists resolve speculative
        # ids for added keys, crops and plates. Historical inputs still get archived.
        author = index_records(load(run / "tests" / f"{tid}.json", {}))
        desk = index_records(load(run / "review" / f"{tid}.tests.json", {}))
        tile_received = received.get(tid, {})
        pics = {}
        for pic in dict.fromkeys([*guesses, *tile_received, *(p for p in declared if not p.startswith("r5:"))]):
            takes = sorted(tile_received.get(pic, []), key=lambda t: t["take"])
            evidence_only = pic in evidence
            pick = None if evidence_only else selected(takes, tid in retained and pic == tid)
            pics[pic] = {"shown": pick, "takes": takes}
            if pick is None and not evidence_only:
                continue
            for v in takes:
                if v["verdict"] not in FINAL and not evidence_only:
                    continue
                if evidence_only:
                    v["evidenceOnly"] = True
                name = archive_name(tile, pic, v["take"], v["size"])
                copy(run / v["file"], archive / name, hard=True)
                if v["prompt"]:
                    copy(run / v["prompt"], archive / v["prompt"])
                else:
                    warnings.append(f"{pic}_t{v['take']}: prompt record missing")
                v["archive"] = name
                archive_rows.append({"tile": tid, "pic": pic, "take": v["take"],
                    "verdict": v["verdict"], "shown": v["take"] == pick, "file": name,
                    "reference": not (evidence_only or (tid in retained and pic == tid)),
                    **({"evidenceOnly": True} if evidence_only else {}),
                    "faults": v.get("faults", [])})
        entries = []
        for e in tile["entries"]:
            n = e["n"]
            test = desk.get(n, {})
            pipeline_test = (machine_entries or {}).get((tid, n), {})
            if pipeline_test and result(test) not in ENTRY_FINAL:
                test = pipeline_test
            target = []
            expected = note.get("entryPictureOverrides", {}).get(str(n))
            for p in (expected if expected is not None else
                      author.get(n, {}).get("pics", []) or test.get("pics", [])):
                target.append(canonical(p))
            if not target:
                target = list(map(canonical, e["draw"] + e["code"]))
                if e["kind"] in {"added", "plate"} and declared:
                    if e["kind"] == "added":
                        named = [p for p in declared if re.search(r"_m\d+[a-z](?:_c)?$", p)]
                    else:
                        named = [p for p in declared if p == tid or re.search(r"_(?:plate\d*|arena)$", p)]
                    if len(named) == len(target):
                        target = named
            # A semantic desk result cannot finish an entry until its picture
            # dependencies have also landed. Caption and label entries have none.
            def available(p):
                if p.startswith("r5:"):
                    return True
                if p in evidence:
                    return bool(pics.get(p, {}).get("takes")) and (p in display_kept or
                           pics.get(against[p], {}).get("shown") is not None)
                return pics.get(p, {}).get("shown") is not None
            present = all(map(available, target))
            done = result(test) in ENTRY_FINAL and present and (result(test) != "not-run" or bool(test.get("build")))
            entries.append({**e, "pics": target, "authorTest": author.get(n, {}),
                            "test": test, "result": result(test), "done": done})
        required = list(dict.fromkeys(p for p in [*declared, *(p for e in entries for p in e["pics"])]
                                      if not p.startswith("r5:") and p not in evidence))
        ready = (all(pics.get(p, {}).get("shown") is not None for p in required)
                 and all(pics.get(p, {}).get("takes") for p in evidence))
        complete = ready and all(e["done"] for e in entries)
        tiles[tid] = {**tile, "displayGroup": group(tile), "note": note, "entries": entries,
                      "pictures": pics, "required": required, "complete": complete,
                      "status": "in" if complete else "partial" if any(p["shown"] for p in pics.values())
                      or any(e["done"] for e in entries) else "missing"}
    write(archive / "LANDED.json", {"round": 6, "pictures": archive_rows, "retained": retained})
    data = {"tiles": tiles, "warnings": warnings}
    write(run / "state/landed.json", data)
    return data
