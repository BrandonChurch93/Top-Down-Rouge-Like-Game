#!/usr/bin/env python3
"""Builds APPROVED.tsv, keys.json and MANIFEST.sha256 from the repo at 5cf695e2.

Reads the repo only with `git show` and `git ls-tree` (no file is written
outside this folder, no picture is written to disk). Every quote is checked to
be an exact part of the PLAN.md line it is said to come from.
"""
import csv, hashlib, io, json, os, re, subprocess, sys
from PIL import Image

REPO = "/tmp/dk_integrate"
REV = "5cf695e2"
HERE = os.path.dirname(os.path.abspath(__file__))
Image.MAX_IMAGE_PIXELS = None


def git(*args):
    return subprocess.run(["git", "-C", REPO, *args], check=True, stdout=subprocess.PIPE).stdout


PLAN = git("show", f"{REV}:PLAN.md").decode("utf-8")
PLAN_LINES = PLAN.split("\n")


def heading_date(line_no):
    """Date as the nearest PLAN.md heading above the line gives it."""
    for i in range(line_no - 1, -1, -1):
        m = re.match(r"^## Brandon's (?:words|answers?) of (.*)$", PLAN_LINES[i])
        if m:
            return m.group(1)
    raise SystemExit(f"no dated heading above line {line_no}")


# --- tree listings -----------------------------------------------------------
TREE = {}
for folder in ("references/drafts/round-3/clean", "references/drafts/round-4/clean",
               "research/motion-test/results"):
    for ln in git("ls-tree", "-r", "-l", REV, "--", folder).decode().splitlines():
        meta, path = ln.split("\t", 1)
        _mode, _type, blob, size = meta.split()
        TREE[path] = (blob, int(size))

# Shown takes, from the two round READMEs (see NOTES.md).
SHOWN_TAKE = {
    (3, "EN1"): 2, (3, "EN10"): 2, (3, "EN6"): 2, (3, "EN26"): 2,
    (4, "UI12-1"): 2, (4, "UI13-1_m4"): 2,
    (4, "MU6-4"): 2, (4, "MU6-5"): 2, (4, "MU6-6"): 2,
    (4, "MU8-3"): 2, (4, "MU8-4"): 2, (4, "MU9-1"): 2,
}
CANDIDATES = {}


def clean_path(rnd, pic):
    pat = re.compile(r"^references/drafts/round-%d/clean/Rouge lite Game - Round %d %s( take (\d+))? - Clean - \d+x\d+\.png$"
                     % (rnd, rnd, re.escape(pic)))
    cands = {}
    for p in TREE:
        m = pat.match(p)
        if m:
            cands[int(m.group(2) or 1)] = p
    if not cands:
        raise SystemExit(f"no clean file for round {rnd} {pic}")
    want = SHOWN_TAKE.get((rnd, pic), 1)
    if want not in cands:
        raise SystemExit(f"take {want} missing for round {rnd} {pic}: {cands}")
    CANDIDATES[(rnd, pic)] = (cands, want)
    return cands[want]


# --- his words (line number in PLAN.md, exact text) --------------------------
Q = {
    "KN": (282, "For the night, my favorite is KN1-1"),
    "MO": (283, "For the mounts MO1, mO4-1, mO5-3, mO7-1 mo1-6 (but red?), MO9-3, mO2-2, mO12-3"),
    "EN": (284, "All the enemies look really good, as well as the land areas"),
    "CO": (298, "For the armor cosmetics that you picked out all of these look great I love if we could actually double the amount of armor that you have here they came out so good, I really like the dice too nice touch."),
    "UI2": (303, "For the hood, my favorite is definitely UI2-1"),
    "UI3": (304, "For the level up screen, I like UI3-1"),
    "UI5": (305, "For the base menu the first option UI5-1 definitely looks the best, but it doesn't give you everything that we need here."),
    "UI6": (308, "The load out screen looks great. I don't really have any complaints there."),
    "UI8": (309, "Stable cosmetics, and outfitter look really good."),
    "SC": (313, "The first views look really good"),
    "UI9": (357, "UI9-4 is my pick for the icon"),
    "PICK4": (429, "UI17-1, m014-2 can we do LA7 and LA8?"),
    "LA78": (429, "can we do LA7 and LA8? of course we would have to make some new enemies/bosse for those areas"),
    "FXMU": (433, "All the new effects, mutations look great to me!"),
    "UI12": (437, "For the world map ideas UI12-1 world map idea a is my favorite. I like that the levels you haven't unlocked yet are in fog"),
    "UI1314": (441, "The new treasure screens look great and the evolve cards"),
    "UI18": (449, "Both the heights look good to me"),
}
# His stated changes (line, exact text), used in the changes column.
C = {
    "menu": (305, "I like the resume button, but instead of New run I think we should have it say like level select or something, and then below that we should have upgrades, we can also just toss the setting since the setting icon is already in the top right hand corner. It would be nice if we replaced that with like a gold counter kinda like how the second UI is set up"),
    "title": (677, "I noticed that he's still looking at UI menus with the wrong game title on them. That's OK with me as long as he's aware that the game title has changed and he's accounting for that."),
    "bossbar": (449, "on iPhone it's a bit weird that the bosses health bar isn't centered in that open space it's kind of just pushed all the way to the left touching the weapons. I think it should be centered right there in that space or just use all the available space right there."),
    "deeds": (309, "Deeds is a clever name for achievements, but I really think achievements is probably more straightforward for users."),
    "rename": (433, "But we gotta rename those mutations. Everything is just something step and they don't all apply to the feet anymore."),
    "marks": (725, "I just wanna make sure we're not doing that for all enemies right? Cause if so, it would be an absolute mess on screen. We should only do that for like elite and bosses or attacks aren't just a swing in front of them when it actually go across the map and aren't projectiles either things that happen fast you can't really predict"),
    "red": (283, "mo1-6 (but red?)"),
}
for name, (ln, text) in list(Q.items()) + list(C.items()):
    if text not in PLAN_LINES[ln - 1]:
        raise SystemExit(f"quote {name} is not on PLAN.md line {ln}")


def change(*names):
    out = []
    for n in names:
        ln, text = C[n]
        out.append('"%s" (%s, PLAN.md line %d)' % (text, heading_date(ln), ln))
    return " ; ".join(out)


ROWS = []


def add(key, tier, what, q, path, changes=""):
    ROWS.append(dict(key=key, tier=tier, what=what, q=q, path=path, changes=changes))


def r3(pic):
    return clean_path(3, pic)


def r4(pic):
    return clean_path(4, pic)


# 1. Knight and mounts ---------------------------------------------------------
add("KN1-1", "named", "Knight on the horse, game view, left figure of three on sheet KN1", "KN", r3("KN1"))
add("MO1-1", "named", "Destrier, top left of six on sheet MO1, reading to confirm", "MO", r3("MO1"))
add("MO4-1", "named", "Dire Wolf, option 1 of 3 on sheet MO4", "MO", r3("MO4"))
add("MO5-3", "named", "War Bear ivory white, option 3 of 3 on sheet MO5", "MO", r3("MO5"))
add("MO7-1", "named", "Giant Boar, option 1 of 3 on sheet MO7", "MO", r3("MO7"))
add("MO14-2", "named", "Wingless Drake, ember red", "PICK4", r4("MO14-2"))
add("MO9-3", "named", "Sabre Cat spotted, option 3 of 3 on sheet MO9", "MO", r3("MO9"))
add("MO2-2", "named", "Aurochs, top middle of five on sheet MO2", "MO", r3("MO2"))
add("MO12-3", "named", "Gryphon pale grey, option 3 of 3 on sheet MO12", "MO", r3("MO12"))

# 2. Enemies ------------------------------------------------------------------
EN = {
    1: "Borderland Keep regular enemies 1 to 5", 2: "Borderland Keep regular enemies 6 to 10",
    3: "Borderland Keep elites and giants", 4: "Borderland Keep bosses A", 5: "Borderland Keep bosses B",
    6: "Borderland Keep lord Castellan Vane, three phases",
    7: "Stronger tier of Borderland Keep regulars 1 to 5", 8: "Stronger tier of Borderland Keep regulars 6 to 10",
    9: "Stronger forms of bosses A", 10: "Stronger forms of bosses B",
    11: "Elite-version rule on four regulars",
    12: "Blackwood Weald regular enemies 1 to 5", 13: "Blackwood Weald regular enemies 6 to 10",
    14: "Blighted Mire regular enemies 1 to 5", 15: "Blighted Mire regular enemies 6 to 10",
    16: "Scorched Wastes regular enemies 1 to 5", 17: "Scorched Wastes regular enemies 6 to 10",
    18: "Frostpeak Pass regular enemies 1 to 5", 19: "Frostpeak Pass regular enemies 6 to 10",
    20: "Ashen Citadel regular enemies 1 to 5", 21: "Ashen Citadel regular enemies 6 to 10",
    22: "Blackwood Weald elites, mid-boss and lord", 23: "Blighted Mire elites, mid-boss and lord",
    24: "Scorched Wastes elites, mid-boss and lord", 25: "Frostpeak Pass elites, mid-boss and lord",
    26: "Ashen Citadel elites, mid-boss and lord", 27: "Elite-version rule on the other four regulars",
}
for n in range(1, 28):
    add(f"EN{n}", "set", EN[n], "EN", r3(f"EN{n}"))

# 3. Lands, finished views ----------------------------------------------------
LA = {1: "Borderland Keep", 2: "Blackwood Weald", 3: "Blighted Mire", 4: "Scorched Wastes",
      5: "Frostpeak Pass", 6: "Ashen Citadel"}
for n in range(1, 7):
    add(f"LA{n}", "set", f"Land {n}, {LA[n]}", "EN", r3(f"LA{n}"))
add("LA7", "named", "Land 7, the fae land", "LA78", r4("LA7"))
add("LA8", "named", "Land 8, the heavenly land", "LA78", r4("LA8"))
for n in range(1, 7):
    add(f"SC{n}", "set", f"Finished game view, {LA[n]}", "SC", r3(f"SC{n}"))

# 4. Armour looks and dyes ----------------------------------------------------
add("CO1", "set", "Six landscape armour sets", "CO", r3("CO1"))
add("CO2", "set", "Three prestige armour sets, with two rider studies", "CO", r3("CO2"))
add("CO3", "set", "Six element armour dyes", "CO", r3("CO3"))
add("CO4", "set", "Four finish armour dyes", "CO", r3("CO4"))

# 5. Effects (Round 4) --------------------------------------------------------
MARKS = change("marks")


def strip(code, what, n, q, changes=""):
    for m in range(1, n + 1):
        add(f"{code}_m{m}", "set", f"{what}, moment {m} of {n}", q, r4(f"{code}_m{m}"), changes)


add("FX4-1", "set", "Steel attack", "FXMU", r4("FX4-1"))
strip("FX4-2", "Steel death with blood off", 3, "FXMU")
strip("FX4-3", "Steel death with blood on", 3, "FXMU")
add("FX4-4", "set", "Fire attack", "FXMU", r4("FX4-4"))
strip("FX4-5", "Fire death", 3, "FXMU")
add("FX4-6", "set", "Frost attack", "FXMU", r4("FX4-6"))
strip("FX4-7", "Frost death", 3, "FXMU")
add("FX5-1", "set", "Storm attack", "FXMU", r4("FX5-1"))
strip("FX5-2", "Storm death", 3, "FXMU")
add("FX5-3", "set", "Holy attack", "FXMU", r4("FX5-3"))
strip("FX5-4", "Holy death", 3, "FXMU")
add("FX5-5", "set", "Blight attack", "FXMU", r4("FX5-5"))
strip("FX5-6", "Blight death", 3, "FXMU")
FX6 = {1: "Danger mark, the bolt", 2: "Danger mark, charge line way A", 3: "Danger mark, charge line way B",
       4: "Danger mark, stampede lane way A", 5: "Danger mark, stampede lane way B",
       6: "Danger mark, airdrop ring way A", 7: "Danger mark, airdrop ring way B",
       8: "Danger mark, boss shockwave way A", 9: "Danger mark, boss shockwave way B"}
for n in range(1, 10):
    strip(f"FX6-{n}", FX6[n], 3, "FXMU", MARKS)
add("FX7-1", "set", "Crowded test view, Borderland Keep", "FXMU", r4("FX7-1"), MARKS)
add("FX7-2", "set", "Crowded test view, Ashen Citadel", "FXMU", r4("FX7-2"), MARKS)

# 6. Mutations (Round 4) ------------------------------------------------------
RENAME = change("rename")
MU_LINES = {5: ("Steel", "Fire"), 6: ("Frost", "Holy"), 7: ("Blight", "Storm")}
for s_, (a_, b_) in MU_LINES.items():
    for t in range(1, 7):
        line = a_ if t <= 3 else b_
        step = t if t <= 3 else t - 3
        add(f"MU{s_}-{t}", "set", f"Mutation on the horse, {line} step {step}", "FXMU", r4(f"MU{s_}-{t}"), RENAME)
MU8 = {1: "Stacked mutations, Fire 2 with Storm 2", 2: "Stacked mutations, four lines at mixed steps",
       3: "Stacked mutations, all six lines at step 1", 4: "Stacked mutations, all six lines at step 3"}
for t in range(1, 5):
    add(f"MU8-{t}", "set", MU8[t], "FXMU", r4(f"MU8-{t}"), RENAME)
MU9 = {1: "War Bear", 2: "Wingless Drake", 3: "Gryphon", 4: "Giant Boar"}
for t in range(1, 5):
    add(f"MU9-{t}", "set", f"All six mutation lines at step 3 on the {MU9[t]}", "FXMU", r4(f"MU9-{t}"), RENAME)
for t in range(1, 7):
    line = "Frost" if t <= 3 else "Holy"
    step = t if t <= 3 else t - 3
    add(f"MU10-{t}", "set", f"Mutation on the horse, second idea for {line} step {step}", "FXMU",
        r4(f"MU10-{t}"), RENAME)

# 7. Screens ------------------------------------------------------------------
TITLE = change("title")
add("UI2-1", "named", "HUD in a run, wide screen", "UI2", r3("UI2-1"))
add("UI18-1", "set", "HUD in a run on an iPad", "UI18", r4("UI18-1"))
add("UI18-2", "set", "HUD in a run on an upright phone", "UI18", r4("UI18-2"), change("bossbar"))
add("UI3-1", "named", "Level up screen", "UI3", r3("UI3-1"))
add("UI5-1", "named", "Main menu", "UI5", r3("UI5-1"), change("menu", "title"))
add("UI6-2", "set", "Loadout screen", "UI6", r3("UI6-2"))
add("UI8-1", "set", "Stable screen", "UI8", r3("UI8-1"))
add("UI8-2", "set", "Outfitter screen", "UI8", r3("UI8-2"), change("deeds"))
add("UI12-1", "named", "World map idea A, wide view of the realm", "UI12", r4("UI12-1"))
strip("UI13-1", "Chest opening", 5, "UI1314")
add("UI13-2", "set", "Chest opening peak for one item", "UI1314", r4("UI13-2"))
add("UI13-3", "set", "Chest opening peak for three items", "UI1314", r4("UI13-3"))
add("UI13-4", "set", "Chest opening peak for five items", "UI1314", r4("UI13-4"))
strip("UI14-1", "Evolution, weapon and relic join", 4, "UI1314")
strip("UI14-2", "Fusion, two weapons join", 4, "UI1314")
strip("UI14-3", "Evolved card moving frame", 3, "UI1314")

# 8. Icon and interface kit ---------------------------------------------------
add("UI9-4", "named", "App icon", "UI9", r3("UI9-4"))
add("UI17-1", "named", "Interface kit with the crimson wax seal", "PICK4", r4("UI17-1"), TITLE)

# 9. The look in motion -------------------------------------------------------
# The look in motion: no row. Ruling APPROVED-1 of the lead, Dec 2, 2026: PLAN.md line 244 says he has named
# no still picture, so the ACE2 still is a working picture and is not in this list.


def sha_and_size(path):
    data = git("show", f"{REV}:{path}")
    im = Image.open(io.BytesIO(data))
    w, h = im.size
    return hashlib.sha256(data).hexdigest(), len(data), w, h, im.format


def main():
    out = []
    names = set()
    for r in ROWS:
        ln, text = Q[r["q"]]
        blob, size = TREE[r["path"]]
        sha, nbytes, w, h, fmt = sha_and_size(r["path"])
        assert nbytes == size, r["path"]
        assert fmt == "PNG", (r["path"], fmt)
        what = r["what"]
        assert all(ord(c) < 128 for c in what) and "/" not in what and '"' not in what, what
        # the file name does not carry the mark, so no file is renamed when he confirms
        name_what = re.sub(r"[,:;]", "", what.replace(", reading to confirm", ""))
        new_name = f"Dusk Knight - Approved - {r['key']} - {name_what} - {w}x{h}.png"
        assert new_name not in names, new_name
        assert len(new_name) < 200
        names.add(new_name)
        out.append([r["key"], r["tier"], what, text, heading_date(ln), str(ln), r["path"], blob, sha,
                    str(nbytes), str(w), str(h), new_name, r["changes"]])
        print(f"{r['key']:12} {w}x{h} {nbytes:>9} {new_name}", file=sys.stderr)
    cols = ["key", "tier", "what", "his_words", "date", "plan_line", "source_path", "blob", "sha256", "bytes",
            "width", "height", "new_name", "changes"]
    for row in out:
        for f in row:
            assert "\t" not in f and "\n" not in f
    with open(os.path.join(HERE, "APPROVED.tsv"), "w", encoding="utf-8", newline="") as f:
        f.write("\t".join(cols) + "\n")
        for row in out:
            f.write("\t".join(row) + "\n")
    keys = [dict(key=row[0], file="references/approved/" + row[12], what=row[2], tier=row[1]) for row in out]
    with open(os.path.join(HERE, "keys.json"), "w", encoding="utf-8") as f:
        json.dump(keys, f, indent=1, ensure_ascii=True)
        f.write("\n")
    with open(os.path.join(HERE, "MANIFEST.sha256"), "w", encoding="utf-8") as f:
        for row in sorted(out, key=lambda r: r[12]):
            f.write(f"{row[8]}  {row[12]}\n")
    with open(os.path.join(HERE, "work", "candidates.json"), "w") as f:
        json.dump({f"R{k[0]} {k[1]}": dict(candidates=v[0], taken=v[1]) for k, v in CANDIDATES.items()
                   if len(v[0]) > 1 or v[1] != 1}, f, indent=1)
    print("rows", len(out), "named", sum(1 for r in out if r[1] == "named"),
          "set", sum(1 for r in out if r[1] == "set"), "bytes", sum(int(r[9]) for r in out))


if __name__ == "__main__":
    main()
