"""Plain review copy shared by the Round 6 page and stamped sheets."""
import re

LEGEND = (
    ("Pass", "The selected picture meets the entry’s tested change. The earlier picture is shown for comparison."),
    ("Shown with fault", "The selected moment is the better available take, but a named test still falls short. The reading and its limit are written beside the moment."),
    ("Kept measure", "A control carried over unchanged was measured below its floor. It is not a fault of this entry and gives no retake."),
    ("Class 3", "The moment is a pose reference, not the final mark. Read the note under the picture and use the companion plate for the measured shape when present."),
    ("Outline tie", "A small outline difference falls within the test’s tolerance. It is a tie, not a fault or permission for another take."),
    ("Working pick", "A provisional choice made to keep the round moving, not an individual approval by Brandon."),
)

IDENT = r"(?:PL-)?[A-Z]{2,4}\d+(?:-\d+)?"
PIC = re.compile(rf"(?<![\w-])(?:r[56]:)?({IDENT})_(m\d+[a-z]?|plate\d*|arena)(?:_[a-z0-9]+)*\b", re.I)
PATH = re.compile(r"(?<![\w/])(?:[\w.-]+/)+[\w.-]+\.(?:py|jsonl?|md|webp|png|jpe?g|mjs|sh|np[yz])\b", re.I)
FILE = re.compile(r"\b[\w.-]+\.(?:py|jsonl?|md|webp|png|jpe?g|mjs|sh|np[yz])\b", re.I)
HANDLE = re.compile(r"\b(?:painter_[a-z]+|(?:horse|knight)_builder_[ab]|look_developer_[ab])\b", re.I)
DEBUG = re.compile(r"\b(?:md5|sha(?:-?256)?)(?:\s+hash)?\s*[:=]?\s*[a-f\d]{6,}\b|\b[a-f\d]{32,64}\b|--[a-z][\w-]*(?:=(?:\S+))?", re.I)
REPLACE = [
    (r"\b(?:MEASURED|STATED|UNKNOWN)\s*:\s*", ""),
    (r"\b(?:MEASURED|STATED)\b\s*", ""),
    (r"\b(?:root(?:'s|’s) (?:working pick|ruling)|root patch)\b", "review decision"),
    (r"\b(?:in-memory|native|image|lossless live native) replay\b", "independent image check"),
    (r"\b(?:q92|review copy) (?:decodes?|re-encoding|WebP)\b", "review copy"),
    (r"#CD2449\b", "crimson"),
    (r"\b(?:R5|R6)\b", lambda m: "Round " + m[0][-1]),
    (r"\b[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)+_(?:s|L)\b", "card setting"),
    (r"\b(?:mean absolute (?:difference|error)|MAD|MAE)\b", "average pixel difference"),
    (r"\bfloorjoin\b|\bfloor-only join\b", "floor repair"),
    (r"\bp10\b", "lowest tenth of readings"),
    (r"\bq92\b", "review copy"),
    (r"\bsquash(?:ed)?\b", "vertical scale"),
    (r"\bpaired\b", "two"),
    (r"\bpass_local\s*=\s*(True|False)\b", lambda m: "local check passed" if m[1] == "True" else "local check failed"),
    (r"\b(?:fails-test|wrong-word|strip-drift|look-broken)\s*:\s*", ""),
    (r"\blord_death_s\b", "defeat animation"),
    (r"\bboss_arena_radius_L\b", "arena radius"),
    (r"\b(?:lay6|ground6)\b(?:\s+rev(?:ision)?\.?\s*\d+)?", "mark-laying tool"),
    (r"\bplace6\b", "floor comparison"),
    (r"\bPILOT-CODE\b\s*:?\s*", ""),
    (r"\bno-file protected audit\b", "test repair outside the protected area"),
    (r"\bouter-8\b", "outer eight pixels"),
    (r"\blossless diff(?:erence)?\s*0\b", "no pixels changed"),
    (r"\b(?:exact|lossless) (?:replay|decode)\b", "independent image check"),
    (r"\bguard pixels?\b", "protected pixels"),
    (r"\bpx\b", "pixels"),
    (r"\bmm(?=\d)", "m"),
    (r"\b(Strike|Tell|Recovery|Opening|Defeat)\s*:+", r"\1:"),
    (r"\bt([1-9]\d*)\b", r"take \1"),
]


def key_label(key):
    key = str(key or "").removeprefix("m")
    return f"Moment {key}" if key and key != "0" else "Selected picture"


def plain(value, tile=None):
    if not isinstance(value, str):
        return value
    value = PATH.sub("review evidence", value)
    value = FILE.sub("review evidence", value)
    value = DEBUG.sub("", HANDLE.sub("the review desk", value))
    def pic(m):
        code, part = m.groups()
        label = key_label(part[1:]).lower() if part.startswith("m") else "comparison plate"
        return label if code == tile else f"{code}, {label}"
    value = PIC.sub(pic, value)
    for rx, replacement in REPLACE:
        value = re.sub(rx, replacement, value, flags=re.I)
    value = re.sub(r"\b[a-zA-Z][\w]*_[\w]+\b", "review check", value)
    value = re.sub(r"\b(?:by code|take)\s+take\s+(\d+)", r"take \1", value, flags=re.I)
    value = re.sub(r"\(\s*\)|\[\s*\]", "", value.replace("`", ""))
    value = re.sub(r"\s+([.,:;)])", r"\1", value)
    return re.sub(r"\s+", " ", value).strip(" ,;")


def notes_for_tile(tile, shared, own):
    """Keep inherited notes only when explicitly scoped to this tile."""
    selected = []
    head = re.compile(rf"^({IDENT})(?=[\s,:]|$)")
    for note in shared:
        if not isinstance(note, str):
            continue
        match = head.match(note)
        if match and match[1] == tile:
            other = {x for x in re.findall(rf"\b{IDENT}\b", note) if x.split("-")[0] == tile.split("-")[0]} - {tile}
            if not other:
                selected.append(note.removeprefix(tile).lstrip(" :"))
    return [x for x in dict.fromkeys([*selected, *own]) if x]


def picture_name(pic, proposed, tile, old=None, key=None, index=1):
    if proposed and not PIC.fullmatch(proposed.strip()) and not FILE.fullmatch(proposed.strip()):
        return plain(proposed, tile)
    if key:
        return key_label(key)
    match = PIC.fullmatch(pic)
    if match and match[2].startswith("m"):
        return f"{key_label(match[2][1:])}: alternate view"
    suffix = re.search(r"_(?:plate(\d*)|arena)$", pic)
    n = (suffix[1] or "") if suffix else ""
    label = "Comparison plate" + (f" {n}" if n else f" {index}" if index > 1 else "")
    return f"{label} for {tile}" + (f", compared with {old}" if old else "")


def fault_text(records, tile=None):
    return list(dict.fromkeys(s for f in records
        if (s := plain(f if isinstance(f, str) else ": ".join(str(f[k]) for k in ("where", "what") if f.get(k)), tile))))


def fault_bands(tile):
    bands = {}
    for m in [*tile["moments"], *tile["extra"]]:
        code = m.get("code", "")
        extra_moment = re.search(r"_m(\d+[a-z]?)(?:_c)?$", code)
        plate = re.search(r"_plate(\d*)$", code)
        if m.get("k"):
            label = key_label(m["k"])
        elif extra_moment:
            label = key_label(extra_moment[1]) + " comparison"
        elif plate:
            label = "Comparison plate" + (f" {plate[1]}" if plate[1] else "")
        else:
            label = m["name"]
        for text in fault_text(m.get("faults", []), tile["id"]):
            labels = bands.setdefault(text, [])
            if label not in labels:
                labels.append(label)
    return [{"moments": " / ".join(labels), "text": s} for s, labels in bands.items()]


MOMENT_NAMES = {
    ("AT108-2", "11a"): "Opening: Shoulders the great barrel",
    ("AT132-1", "2"): "Strike: Rally goes out",
    ("AT149-1", "3"): "Recovery, with an optional held-arms branch",
    ("AT159-1", "2a"): "Mid-hold: Both wings stay low",
    ("AT162-2", "3"): "Recovery: Necks lower",
    ("AT172-1", "2a"): "Second charge: Strike",
    ("AT173-1", "2a"): "Second dive: Strike",
}
MOMENT_TIMES = {
    ("AT108-2", "11a"): "End of opening; no separate duration specified",
    ("AT159-1", "2a"): "Strike: Midpoint of the 1.45 s hold",
    ("AT172-1", "2a"): "Strike: Second run, at most 1.0 s",
    ("AT173-1", "2a"): "Strike: Second dive, at most 1.2 s",
}
MOMENT_NOTES = {
    ("AT114-2", "3"): "mark not to scale, see plate",
    ("AT131-1", "1"): "The 90° cone continues past this frame; full radius 3.00 L.",
}
STRIP_NOTES = {
    "AT114-2": "Three lines, each 2.30 L long (more than three wolf lengths), from the place the wolf stopped in moment 2.",
}
PLATE_NAMES = {
    "AT114-2_plate1": "Snow Stalker bolt plate: three full 2.30 L lines, with the side lines 35° from the centre line.",
    "AT125-2_m3": "Unmarked comparison for moment 3; compare with the same pose above, with the ring.",
    "AT147-1_plate1": "Warning, 1.60 s: one stripe marks the first pair and two stripes mark the second, with a 2.10 L clear middle.",
    "AT147-1_plate2": "First pair goes live at 0.00 s: both 1.25 L lanes stop at the rim.",
    "AT147-1_plate3": "Harmless pivot: no beams are active from 0.45 to 1.10 s.",
    "AT147-1_plate4": "Second beam pair at 1.10 s: perpendicular to the first pair, two stripes per lane.",
    "AT157-2_plate1": "Cross plate: Phase III rotates the same cross by 45 degrees without relock.",
    "AT157-3_plate1": "Opposing chords with a clear central aisle: Phase II diagonal option.",
    "AT161-3_m1": "Unmarked comparison for moment 1; compare with the same pose with the gate marks.",
    "AT161-3_plate1": "Floor-only comparison plate; compare the gate geometry with the retained strike pose above.",
}
