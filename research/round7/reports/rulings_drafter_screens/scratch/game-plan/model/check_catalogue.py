#!/usr/bin/env python3
"""Generate the Bestiary and check the Store, reward joins and named entities."""

import argparse
from collections import Counter, defaultdict
from contextlib import redirect_stdout
from dataclasses import dataclass
import io
from pathlib import Path
import re

OUT = Path(__file__).resolve().parents[1]
ROUND = OUT  # SPINE.md and the rulings sit beside the parts in game-plan/
DOC = OUT / "GAME-PLAN-catalogue.md"
START = "[catalogue-generated-start]: #"
END = "[catalogue-generated-end]: #"
ART = re.compile(r"\bEN\d+(?:-\d+)?\b")
ROLES = "Breaker Marksman Bombardier Skylord Warlord Runner".split()
LAND_HEAD = r"^## Land (\d+): (.*?) \(LA\d+(?:, [^\n]*)?\)$"
CLASSES = dict(zip(("regular", "named elite", "giant", "boss", "lord"), (10, 2, 3, 6, 1)))
KEEP_ELITES = {
    "Ogre-Knight": "EN11-1", "Brigand Crossbowman": "EN11-2",
    "Siege Sapper": "EN11-3", "Battering Rammer": "EN11-4",
    "Boar Raider": "EN27-1", "Gargoyle Hound": "EN27-2",
    "Warhorn Herald": "EN27-3", "Rookery Gargoyle": "EN27-4",
}
KEEP_GIANTS = dict(zip(
    ("Giant Boar Raider", "Giant Gargoyle Hound", "Giant Battering Rammer"),
    ("EN3-3", "EN3-4", "EN3-5"),
))


def read(name, folder=OUT):
    return (folder / name).read_text()


def slug(name):
    return re.sub(r"[^a-z0-9]+", "_", name.lower().replace("'", "").replace("’", "")).strip("_")


def cells(line):
    return [x.strip().strip("`") for x in line.strip().strip("|").split("|")]


def heading_blocks(text, pattern):
    matches = list(re.finditer(pattern, text, re.M))
    for i, m in enumerate(matches):
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        yield m, text[m.end():end], text[:m.start()].count("\n") + 1


def prefixed_line(text, suffix):
    return next((x for x in text.splitlines() if re.match(suffix, x, re.I)), "")


def first_art(line, default="To draw"):
    if re.match(r"^- (?:\*\*)?Picture[:,][^\n:]*?(?:to be drawn|to draw)\b", line, re.I):
        return default
    found = ART.search(line)
    if not found:
        return default
    code = found.group()
    if re.search(r"\btake 2\b", line[max(0, found.start()-12):found.end()+14], re.I):
        code += " take 2"
    return code


@dataclass
class Body:
    land: int
    name: str
    kind: str
    role: str
    source: str
    base: str
    more: str
    origin: str
    line: int

    @property
    def id(self):
        return f"enemy_la{self.land}_{slug(self.name)}"

    def markdown(self):
        role = f": {self.role}" if self.role else ""
        return f"| {self.id} | {self.name} | LA{self.land} | {self.kind.capitalize()}{role} | {self.source} | {self.base} | {self.more} |"


def build_bodies():
    bodies, errors = [], []
    roster = read("ENEMIES-rosters.md")
    elite_map = {}
    for m, body, line in heading_blocks(read("ENEMIES-elites.md"), r"^### (\d+)\. (.*?) \(LA(\d+) Named Elite (\d+)\)$"):
        number, name, land, slot = m.groups()
        elite_map[int(land), int(slot)] = (number, name, line)
    assert len(elite_map) == 16, f"Named elite attack cards: {len(elite_map)}"
    for lm, land_block, _ in heading_blocks(roster, LAND_HEAD):
        land = int(lm[1])
        if land == 8:
            land_block = land_block.split("\n## ")[0]
        for m, body, rel in heading_blocks(land_block, r"^#### (\d+)\. (.+)$"):
            number, name = m.groups()
            line = roster[:lm.end()].count("\n") + rel
            elite = re.search(r" \(Named Elite (\d+)\)$", name)
            name = name[:elite.start()] if elite else name
            look = prefixed_line(body, r"^- Look(?: |:)")
            tier = prefixed_line(body, r"^- Tougher tier")
            assert look and tier, (land, name, look, tier)
            base = first_art(look) if "to be drawn" not in look.split("):")[0] else "To draw"
            more = first_art(tier) if "to be drawn" not in tier.split("):")[0] else "To draw"
            role = re.search(r"\| Behaviour: (.*?) \|", body).group(1)
            if elite:
                e_number, e_name, e_line = elite_map[land, int(elite[1])]
                if e_name != name:
                    errors.append(f"ENEMIES-elites.md:{e_line}: {e_name} vs ENEMIES-rosters.md:{line}: {name}")
                source, kind, more = f"R {number}; E {e_number}", "named elite", f"Veteran: {more}"
                role = ""
            else:
                source, kind, more = f"R {number}", "regular", f"Tougher: {more}"
                if land == 1 and name in KEEP_ELITES:
                    more += f"; rim form: {KEEP_ELITES[name]}"
            bodies.append(Body(land, name, kind, role, source, base, more, "ENEMIES-rosters.md", line))

    boss_map, giant_map, land_map = {}, {}, {}
    bosses = read("ENEMIES-bosses.md")
    for lm, block, _ in heading_blocks(bosses, r"^### 4\.([1-8]) .*?\(land [1-8]\)$"):
        land = int(lm[1])
        land_map[land] = re.sub(r"^### 4\.\d+ | \(land \d+\)$", "", lm[0])
        for rel, row in enumerate(block.splitlines(), 1):
            row = row.strip()
            if not row.startswith("|"):
                continue
            role, *cols = cells(row)
            if role in ROLES and len(cols) >= 4:
                name = cols[0].removesuffix(" (WN)")
                line = bosses[:lm.end()].count("\n") + rel
                assert (int(lm[1]), role) not in boss_map
                boss_map[int(lm[1]), role] = (name, first_art(cols[1]), line)
        g = re.search(r"^Giants: (Giant [^,.()]+), (Giant [^,.()]+), (Giant [^,.()]+)", block, re.M)
        assert g, (land, "Giant summary")
        giant_map[land] = set(n.strip() for n in g.groups())
    assert len(boss_map) == 48, len(boss_map)
    for path in sorted((OUT / "boss-cards").glob("LA[1-8]*.md")):
        land = int(path.name[2])
        card_file = path.relative_to(OUT)
        for m, block, line in heading_blocks(path.read_text(), r"^#{2,3} (.*?) \(([^)\n]+)\)$"):
            card_name, role = m.groups()
            if role not in ROLES and not role.startswith("giant of "):
                continue
            pic = prefixed_line(block, r"^- (?:\*\*)?Picture")
            assert pic, (card_file, card_name)
            if role in ROLES:
                name, base, origin_line = boss_map[land, role]
                if card_name != name:
                    errors.append(f"{card_file}:{line}: {card_name} vs ENEMIES-bosses.md:{origin_line}: {name}")
                seen = first_art(pic)
                if seen != "To draw" and base != "To draw" and seen.startswith(base):
                    base = seen
                elif seen != base and seen != "To draw":
                    errors.append(f"{card_file}:{line}: {name} base art {seen} vs ENEMIES-bosses.md:{origin_line}: {base}")
                stronger = prefixed_line(block, r"^- (?:\*\*)?Stronger form")
                assert stronger, (card_file, card_name)
                more, kind = f"Stronger: {first_art(stronger) if land == 1 else 'To draw'}", "boss"
                source = f"B 4.{land}; C; T"
            else:
                name, kind = card_name, "giant"
                if name not in giant_map[land]:
                    errors.append(f"{card_file}:{line}: {name} missing from ENEMIES-bosses.md 4.{land} giant list.")
                role = re.sub(r"^giant of (?:the )?", "", role).split(",")[0]
                role = {"Heavy": "Heavy Shieldbearer", "Charger": "Telegraphed Charger"}.get(role, role)
                assert name.startswith("Giant ")
                parent = next((x for x in bodies if x.land == land and x.name == name.removeprefix("Giant ")), None)
                assert parent, (card_file, name)
                if parent.role != role:
                    errors.append(f"{card_file}:{line}: {name}, role {role} vs {parent.origin}:{parent.line}: {parent.role}")
                base = KEEP_GIANTS.get(name, "To draw")
                if land != 1 and parent.base != "To draw":
                    base += f" (parent {parent.base})"
                more, source = "Opening pose: To draw", "B 3; C; T"
            bodies.append(Body(land, name, kind, role, source, base, more, str(card_file), line))

    for land, (m, block, line) in enumerate(
        heading_blocks(read("ENEMIES-lords.md"), r"^## (.+?): ((?:The )?[A-Z].*)$"), 1
    ):
        land_name, name = m.groups()
        if not re.search(r"^- \*\*Look and phases", block, re.M):
            continue
        if land_map[land] != land_name:
            errors.append(f"ENEMIES-lords.md:{line}: {land_name} vs ENEMIES-bosses.md 4.{land}: {land_map[land]}")
        # A lord sheet can contain multiple phases; only EN6 does in the current art.
        look = prefixed_line(block, r"^- \*\*Look and phases")
        art = "To draw" if "to be drawn" in look.split("**:")[0] else first_art(look)
        if art == "EN6 take 2":
            base = "EN6 take 2, left (Phase I)"
            more = "EN6 take 2, middle (Phase II), right (Phase III)"
        elif re.match(r"EN2[2-6]\b", art):
            base, more = re.sub(r"^(EN2[2-6])\b", r"\1-4", art) + ", Phase I", "Phases II and III: To draw"
        else:
            base, more = art, "Phases II and III: To draw"
        bodies.append(Body(land, name, "lord", "", "L", base, more, "ENEMIES-lords.md", line))
    for land in range(1, 9):
        assert Counter(x.kind for x in bodies if x.land == land) == CLASSES, (land, Counter(x.kind for x in bodies if x.land == land))
    order = list(CLASSES)
    bodies.sort(key=lambda b: (b.land, order.index(b.kind), ROLES.index(b.role) if b.kind == "boss" else b.line))
    assert len({b.id for b in bodies}) == len(bodies) == 176
    return bodies, errors


def categories(doc):
    store = doc.split("## Store and Outfitter\n", 1)[1].split("## Stable\n", 1)[0]
    for header, block, _ in heading_blocks(store, r"^### (.+)$"):
        yield header[1], [cells(row) for row in block.splitlines() if re.match(r"^\| [a-z0-9_]+ \|", row)]


def section_rows(doc, start, end):
    return [cells(row) for row in doc.split(start, 1)[1].split(end, 1)[0].splitlines() if re.match(r"^\| [a-z0-9_]+ \|", row)]


def check_inventory(doc, bodies):
    balance = read("BALANCE.md")
    def values(*names):
        # BALANCE groups settings that share one row, in the same order as its values.
        prefix = "| " + ", ".join(f"`{name}`" for name in names) + " | "
        row = prefixed_line(balance, re.escape(prefix))
        assert row, names
        return tuple(int(i.replace(",", "")) for i in re.findall(r"\d+(?:,\d{3})*", row[len(prefix):].split("|")[0]))
    start, = values("price_starter_weapon")
    found_base, found_step = values("price_found_weapon_base", "price_found_weapon_step")
    armour_min, armour_max, armour_step, armour_cap = values("price_armour_sets")
    plain, finish = values("price_dye", "price_finish_dye")
    banner, frame, cloth = values("price_banner", "price_card_frame", "price_horse_cloth")
    expected = {
        "Weapons": (12, 11, 6950), "Armour": (19, 12, 13500), "Dyes": (24, 20, 6500),
        "Banners": (13, 12, 2400), "Card Frames": (7, 6, 2400), "Horse Cloth": (6, 5, 1500),
    }
    tabs = list(categories(doc))
    assert [tab for tab, _ in tabs] == list(expected), ("Missing, duplicate or out-of-order Store tab", [tab for tab, _ in tabs])
    all_ids, reward_ids = [], {}
    counts, gold_by_tab = Counter(), {}
    for tab, rows in tabs:
        assert all(len(row) == 6 for row in rows)
        paid = sorted(int(row[-1].replace(",", "")) for row in rows if row[-1] not in ("None", "0"))
        assert (len(rows), len(paid), sum(paid)) == expected[tab], (tab, len(rows), len(paid), sum(paid))
        defaults = [row for row in rows if row[-1] == "0"]
        assert len(defaults) == 1 and defaults[0][4].startswith("Owned from start"), tab
        assert all("Owned from start" not in row[4] for row in rows if row[-1] != "0"), tab
        counts.update(rows=len(rows), defaults=len(defaults), paid=len(paid), deeds=sum(row[-1] == "None" for row in rows))
        gold_by_tab[tab] = sum(paid)
        if tab == "Armour":
            assert paid == list(range(armour_min, armour_max, armour_step)) + [armour_cap] * 3
        if tab == "Dyes":
            assert Counter(paid) == {plain: 10, finish: 10}
        if tab in {"Banners", "Card Frames", "Horse Cloth"}:
            assert set(paid) == {{"Banners": banner, "Card Frames": frame, "Horse Cloth": cloth}[tab]}
        if tab == "Weapons":
            revealed = [row for row in rows if row[4].startswith("Reveal")]
            assert [int(row[-1]) for row in rows if row[4] == "Start, starter"] == [start] * 3
            assert len(revealed) == 8
            for _, _, _, _, requirement, price in revealed:
                land = int(re.search("LA([1-8])", requirement)[1])
                assert int(price.replace(",", "")) == found_base + found_step * (land - 1)
        for id_, name, _, _, gate, price in rows:
            all_ids.append(id_)
            if price == "None":
                assert gate.startswith("achievement_")
                reward_ids[id_] = gate
        print(f"MEASURED {tab}: {len(rows)} rows, {len(paid)} gold offers, {sum(paid):,} gold.")
    achievements = section_rows(doc, "## Achievements\n", "## Armoury and build IDs\n")
    mounts = section_rows(doc, "## Stable\n", "## Achievements\n")
    assert all(len(row) == 5 for row in mounts)
    assert all(len(row) == 6 for row in achievements)
    assert len(mounts) == 9 and [row[0] for row in mounts if row[-1] == "Start"] == ["mount_destrier"]
    assert len(achievements) == len(reward_ids) == 9
    assert {x[-1]: x[0] for x in achievements} == reward_ids
    by_deed = {row[0]: row for row in achievements}
    for id_, setting in {
        "achievement_all_six_ablaze": "achievement_all_lines_count",
        "achievement_slayer_of_hosts": "achievement_kill_total",
    }.items():
        # cells strips the opening code mark; the closing one precedes the comma.
        target = by_deed[id_][3]
        match = re.fullmatch(rf"{setting}`, ([\d,]+) (?:lines|kills)", target)
        assert match and (int(match[1].replace(",", "")),) == values(setting), (id_, target)
    rider = by_deed["achievement_rider_of_every_beast"]
    assert rider[3] == f"{len(mounts)} ridden mount IDs from the Stable roster", rider
    assert "`mount_used_id`" in rider[2] and "Ignore `mount_awarded_id`." in rider[2], rider
    keeper = by_deed["achievement_keeper_of_the_bestiary"]
    assert keeper[3] == f"{len(bodies)} body IDs from the Bestiary roster (LR65)", keeper
    rewards_by_kind = Counter(id_.split("_", 1)[0] for id_ in reward_ids)
    assert rewards_by_kind == {"armour": 6, "dye": 3}, rewards_by_kind
    assert {x[-1].split()[2] for x in mounts if x[-1].startswith("First clear")} == {f"LA{i}" for i in range(1, 9)}
    assert [x[0] for x in mounts if x[1] == "White Hart"] == ["mount_ninth"]
    all_ids += [row[0] for row in achievements + mounts] + [x.id for x in bodies]
    check_unique_ids(all_ids)
    total = sum(gold_by_tab.values())
    looks = total - gold_by_tab["Weapons"]
    assert counts == dict(rows=81, defaults=6, paid=66, deeds=9), counts
    assert (total, looks) == (33250, 26300), (total, looks)
    print(f"MEASURED Store: {counts['rows']} rows, {counts['defaults']} defaults, {counts['paid']} gold offers, "
          f"{counts['deeds']} deed items; {total:,} gold with weapons, {looks:,} for looks.")
    print(f"MEASURED Stable: {len(mounts)} mounts; achievement rewards: {len(reward_ids)} distinct matching gated Store IDs "
          f"({rewards_by_kind['armour']} armour, {rewards_by_kind['dye']} dyes).")
    print("MEASURED Bestiary: " + bestiary_summary(bodies))
    to_draw = sum(x.base.startswith("To draw") for x in bodies)
    print(f"MEASURED Bestiary art labels: {to_draw} base portraits marked To draw; {len(bodies) - to_draw} carry picture references.")
    return mounts, all_ids


def check_unique_ids(ids):
    invalid = [id_ for id_ in ids if not re.fullmatch("[a-z][a-z0-9_]*", id_)]
    duplicates = [id_ for id_, n in Counter(ids).items() if n > 1]
    assert not invalid and not duplicates, ("Invalid IDs", invalid, "Duplicate IDs", duplicates)


def check_build_ids(doc, by_kind, inventory_ids):
    rows = section_rows(doc, "## Armoury and build IDs\n", "## Bestiary\n")
    base, fusion = [r for r in rows if len(r) == 4], [r for r in rows if len(r) == 3]
    assert [r[1] for r in base] == by_kind["weapon"]
    assert [r[3] for r in base] == by_kind["evolution"]
    assert [r[1] for r in fusion] == by_kind["fusion"]
    ids = {r[0]: r[1] for r in base}
    armoury_ids = [r[i] for r in base for i in (0, 2)] + [r[0] for r in fusion]
    check_unique_ids(armoury_ids)
    store = dict(categories(doc))["Weapons"]
    assert all(ids[r[0]] == r[1] for r in store)
    weapon_offers = {r[0] for r in store}
    check_unique_ids([id_ for id_ in inventory_ids if id_ not in weapon_offers] + armoury_ids)
    sys = read("GAME-PLAN-systems.md")
    fusion_part = sys.split("### The 6 fusions", 1)[1].split("## 5.", 1)[0]
    join = {c[0]: c[1] for row in fusion_part.splitlines() if len(c := cells(row)) == 4 and c[0] in by_kind["fusion"]}
    for _, name, parents in fusion:
        assert " + ".join(ids[x] for x in parents.split(", ")) == join[name], name
    print(f"MEASURED Armoury: {len(base)} base IDs, {len(base)} evolved IDs and {len(fusion)} fusion IDs; "
          "all weapon offers and fusion parents join.")


def bestiary_summary(bodies):
    kinds = Counter(b.kind for b in bodies)
    counts = ", ".join(f"{kinds[kind]} {kind}{'es' if kind == 'boss' else 's'}" for kind in CLASSES)
    per_land, = set(Counter(b.land for b in bodies).values())
    return f"{counts}: {len(bodies)} bodies, {per_land} per land."


def rendered_section(bodies):
    lines = ["", "MEASURED: " + bestiary_summary(bodies), ""]
    lands = [name for _, name in re.findall(LAND_HEAD, read("ENEMIES-rosters.md"), re.M)]
    for i, land in enumerate(lands, 1):
        lines.extend([
            f"### LA{i}: {land}", "",
            "| ID | Shown name | Land | Kind and role | Source and section | Base picture | Further pictures in the same entry |",
            "|---|---|---|---|---|---|---|",
        ])
        lines.extend(b.markdown() for b in bodies if b.land == i)
        lines.append("")
    return "\n".join(lines) + "\n"


def canonical_names(bodies, mounts):
    sys = read("GAME-PLAN-systems.md")
    spine = read("SPINE.md", ROUND)
    by_kind = defaultdict(list)
    for row in sys.split("## 4. Weapons\n", 1)[1].split("## 5.", 1)[0].splitlines():
        if re.match(r"^\| \d+ \|", row):
            c = cells(row)
            by_kind["weapon"].append(c[1])
            by_kind["evolution"].append(c[9].split(":", 1)[0])
    for section, end, category in [("The 12 relics", "The 6 fusions", "relic"), ("The 6 fusions", "## 5.", "fusion")]:
        part = sys.split(section, 1)[1].split(end, 1)[0]
        for row in part.splitlines():
            if row.startswith("| ") and len(cells(row)) == (3 if category == "relic" else 4):
                first = cells(row)[0]
                if first not in ("Relic", "Fusion"):
                    by_kind[category].append(first)
    for row in spine.splitlines():
        if re.match(r"^\| (Steel|Fire|Frost|Storm|Holy|Blight) \|", row):
            by_kind["mutation"].extend(cells(row)[1:])
    by_kind["mount"] = [re.sub(r" \(PROPOSAL.*\)$", "", r[1]) for r in mounts]
    by_kind["land"] = [name for _, name in re.findall(LAND_HEAD, read("ENEMIES-rosters.md"), re.M)]
    for body in bodies:
        by_kind[body.kind].append(body.name)
    for k, want in {"weapon":18, "evolution":18, "relic":12, "fusion":6, "mutation":18, "mount":9, "land":8}.items():
        assert len(by_kind[k]) == want, (k, by_kind[k])
    return by_kind


def names_check(by_kind, direct):
    # First compare definitions and look for exact/normalised collisions. Then
    # scan every plan line for punctuation/spacing variants and ruled-out names.
    entries = defaultdict(list)
    for kind, names in by_kind.items():
        for name in names:
            entries[slug(name).replace("_", "")].append((kind, name))
    for key, matches in entries.items():
        if len(matches) > 1:
            direct.append(f"Shared canonical name {key}: {matches}")

    # A punctuation-independent match catches emplaced hyphens, extra word
    # breaks and apostrophe changes. Normal prose lower case is not a key.
    def near(name):
        return r"(?<![\w'-])" + r"[\s'’\-]*".join(map(re.escape, re.findall(r"[A-Za-z0-9]+", name))) + r"(?![\w'-])"
    canonical = {name for names in by_kind.values() for name in names}
    near_match = {name: re.compile(near(name)) for name in canonical if " " in name or "-" in name or "'" in name}
    aliases = {
        "Dire Wolf (MO4-1)": "War Wolf",
        "Dire Wolf MO4-1": "War Wolf",
        "A ninth mount": "White Hart",
        "Bloodfen Mosquito-Queen": "Bloodfen Mosquito Queen",
        "Draugr Sled Robber": "Draugr Sled-Robber",
        "Death's Head Moth": "Death's-Head Moth",
        "Hob Horse Thief": "Hob Horse-Thief",
    }
    # Short weapon forms are ambiguous in prose, but not in item rows and
    # the explicitly itemised lists selected here.
    short = re.compile(r"(?<!Knight's )\bLance\b|(?<!Spiked )\bFlail\b")
    paths = sorted(set(OUT.rglob("*.md")))
    texts = [(str(path.relative_to(ROUND)), path.read_text()) for path in paths]
    # Outside game-plan/: the two files the reference chat draws from.
    repo = OUT.parent
    sheets = repo / "references" / "SHEETS-PLAN.md"
    if sheets.is_file():
        whole = sheets.read_text()
        at = whole.find("\n## 10. ")
        if at >= 0:
            # Blank the earlier sections and keep the file's line numbers.
            texts.append(("references/SHEETS-PLAN.md", "\n" * whole[:at + 1].count("\n") + whole[at + 1:]))
    prompt = repo / "prompts" / "07-round-5-the-plan-drawn.md"
    if prompt.is_file():
        texts.append(("prompts/07-round-5-the-plan-drawn.md", prompt.read_text()))
    print(f"MEASURED Names scan: {len(paths)} Markdown files in game-plan/ and {len(texts) - len(paths)} outside it (section 10 of the sheets plan, the Round 5 prompt); {sum(map(len, by_kind.values()))} canonical names across {len(by_kind)} kinds.")
    issues = set(direct)
    relics, stages = set(by_kind["relic"]), set(by_kind["mutation"])
    for n, line in enumerate(read("BALANCE-build.md").splitlines(), 1):
        if m := re.match(r"^\| `relic_[a-z_]+` / (.*?) \|", line):
            if m[1] not in relics:
                issues.add(f"BALANCE-build.md:{n}: Relic {m[1]} differs from Systems.")
        if m := re.match(r"^\| (?:Steel|Fire|Frost|Storm|Holy|Blight) [1-3]: (.*?) \|", line):
            if m[1] not in stages:
                issues.add(f"BALANCE-build.md:{n}: Mutation {m[1]} differs from Spine.")
    for rel, text in texts:
        for n, line in enumerate(text.splitlines(), 1):
            if rel == "LEAD-RULINGS.md":
                continue  # The rulings quote rejected names on purpose.
            found = set()
            for name, pat in near_match.items():
                for match in pat.finditer(line):
                    seen = match.group()
                    if seen == "Frost-Horn" and "Frost-Horn Muster" in line:
                        continue  # The Mammoth Bull's attack, not the weapon.
                    if seen != name and seen not in canonical:
                        found.add((seen, name))
            for bad, good in aliases.items():
                if bad in line:
                    found.add((bad, good))
            if re.search(r"starter weapons|bought as starters|starter, bought|price_starter_weapon", line, re.I):
                for match in short.finditer(line):
                    found.add((match.group(), {"Lance": "Knight's Lance", "Flail": "Spiked Flail"}[match.group()]))
            for seen, name in found:
                issues.add(f"{rel}:{n}: {seen} -> {name}")
    if issues:
        raise SystemExit("Unresolved catalogue names or source conflicts:\n" + "\n".join(sorted(issues)))
    print(f"MEASURED Names candidates: {len(issues)} unresolved notices.")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--update", action="store_true", help="regenerate the marked section of the catalogue")
    p.add_argument("--lore-ids", action="store_true", help="list only boss and giant IDs, ready to join to text")
    p.add_argument("--save-report", action="store_true", help="refresh the checked output beside this script")
    arg = p.parse_args()
    bodies, direct = build_bodies()
    if arg.lore_ids:
        for body in bodies:
            if body.kind in ("boss", "giant"):
                print(body.id, body.name)
        return
    doc = DOC.read_text()
    generated = START + "\n" + rendered_section(bodies) + END
    begin, remainder = doc.split(START, 1)
    _, end = remainder.split(END, 1)
    rebuilt = begin + generated + end
    if arg.update and rebuilt != doc:
        DOC.write_text(rebuilt)
        doc = rebuilt
    assert doc == rebuilt, "Bestiary is stale; rerun with --update"
    report = io.StringIO()
    with redirect_stdout(report):
        mounts, inventory_ids = check_inventory(doc, bodies)
        by_kind = canonical_names(bodies, mounts)
        check_build_ids(doc, by_kind, inventory_ids)
        names_check(by_kind, direct)
    result = report.getvalue()
    if arg.save_report:
        Path(__file__).with_name("check_catalogue_output.txt").write_text(result)
    print(result, end="")


if __name__ == "__main__":
    main()
