#!/usr/bin/env python3
"""Bring references/SHEETS-PLAN.md in line with the lead's rulings LR333 to LR477 of Nov 30, 2026.

Usage:
    python3 apply.py --root <copy of the repo>
    python3 apply.py --root <copy of the repo> --check-only
    python3 apply.py --root <untouched copy> --check-only --edits-md   (also writes EDITS.md beside this script)

Rules it keeps:
- An edit applies only if its `old` is found exactly once in its file. If any edit fails that,
  nothing is changed in any file, the edit is printed and the exit code is 1.
- An insertion takes a short unique string as `old` and repeats it in `new`.
- All edits of a file are checked first, then applied together. No two `old`s overlap.
- A second run finds every `new` in place, changes nothing, says so and exits 0.
- One line is printed per file: edits applied, lines before and after.
- `edits.json` is written beside this script on every run.

Standard library only.
"""
import argparse
import json
import sys
from pathlib import Path

F = 'references/SHEETS-PLAN.md'

EDITS = [
    {
        'id': 'S10-UI17-title',
        'ruling': 'LR459 (1), (2), (3)',
        'file': F,
        'old': "- Kit: `UI17-1` on every screen. Title word `DUSK KNIGHT` in place of `ROUGELITE` everywhere it shows.",
        'new': "- Kit: `UI17-1` on every screen. Title word `DUSK KNIGHT` in place of `ROUGELITE` everywhere it shows."
               " Read with LR459 of Nov 30, 2026: nothing in this line is superseded; it is the rule already written (LR459 (1))."
               " `UI17-1` stays the kit's look picture, old word and all (LR459 (2))."
               " Wherever a picture painted before the name is shown to Brandon, in a sheet, a status, a page or a packet,"
               " its caption says: `Painted before the name. The word ROUGELITE on it is the old placeholder; the game's title is Dusk Knight.`"
               " The caption is laid by code beside the picture; the picture is not changed (LR459 (3), a PROPOSAL of Project Planner).",
        'note': "Section 10, group 1, the rules shared by every screen. The file has no line on captions of old pictures;"
                " this is the line LR459 (1) names (line 875). Appended, nothing removed.",
    },
    {
        'id': 'S10-codes-AT-tile',
        'ruling': 'LR467 (1) points 3, 4',
        'file': F,
        'old': "`EN` stays for how an enemy looks standing.",
        'new': "`EN` stays for how an enemy looks standing."
               " Read with LR467 of Nov 30, 2026: the strip carries a danger mark where the attack has one; a regular enemy's close strike has none, and a regular enemy's shot has none before release (LR467 (1) points 3 and 4).",
        'note': "Section 10, the line that says what an `AT` tile is (line 607). Ordered by the lead's answer A18, point 6, in its words. Appended at the end of the line.",
    },
    {
        'id': 'S10-codes-short-strip',
        'ruling': 'LR467 (1)',
        'file': F,
        'old': "A boss signature strip of group 4 has a fourth moment, the boss's own reaction (LR92).",
        'new': "A boss signature strip of group 4 has a fourth moment, the boss's own reaction (LR92)."
               " Read with LR467 of Nov 30, 2026: `with the mark` holds where the attack has one (LR467 (1)).",
        'note': "Section 10, the line that says what a short strip is (line 616). Ordered by the lead's answer A18, point 6, in its words. Appended at the end of the line.",
    },
    {
        'id': 'S10-UI54-glamour',
        'ruling': 'LR474 (1), (3); LR467 (1) points 2, 3, 4, 5, (4), (7)',
        'file': F,
        'old': "Added by the closing check of the run screens: the run screens file gives the land rules their own row, on all four shapes.",
        'new': "Added by the closing check of the run screens: the run screens file gives the land rules their own row, on all four shapes."
               "\n\n"
               "Read with LR474 and LR467 of Nov 30, 2026: for Fae Glamour, `the rule's mark on the ground` in the first line below is superseded where the carrier is a regular."
               " The picture shows the beat after the carrier's 0.22 s physical step: the copy body is gone and the real hound, on its own shadow at its new feet, is in the first key of its full 0.72 s wind-up."
               " A regular carrier has no ground lane (LR467 (1) point 3); an elite, giant or named carrier shows its mark from this beat and never before the step."
               " A frame with the copy still standing is the wrong beat (LR314)."
               " Step, timing and caption are unchanged (LR474 (1), a PROPOSAL of Project Planner)."
               " Of the other six, two change: Briar Snags, where the carrier's Hook shows no cone and the slow patch keeps its neutral circle (LR467 (1) points 3 and 5; LR474 (3)), and Geometric Formation, where the Cantor's bolt shows no line before release while the file's bracket and the Lancer's lane stay (LR467 (1) points 4, 5 and 2)."
               " Lingering Bile and Cinder Fall keep their rings, Sand Ridges its bracket and Shatter Shards their three thin lines (LR467 (1) points 2 and 5; LR467 (4))."
               " Crowd scenes and run screens show marks only as LR467 (1) allows (LR467 (7))."
               " No line below is edited by hand; the lines stand as Round 5 wrote them.",
        'note': "Section 10, the part that orders UI54 (the land rules at first meeting). Head note before the five lines; inserted after the part's opening sentence.",
    },
    {
        'id': 'S10-G3-who',
        'ruling': 'LR467 (1) points 1, 2, 3, 4, (2), (3), (4), (7), (8); LR473; LR474 (3), (5)',
        'file': F,
        'old': "- Land 1 in full, later lands by difference (scope decision 4).",
        'new': "Read with LR467 and LR473 of Nov 30, 2026 (LR467, on Brandon's words of Nov 30, 2026):"
               " the Mark column of the tables below is superseded for the regular enemies' close strikes and shots, and with it every line of this group that puts a mark under such a strip: the group's first line, and test (3) of the five pilot tests, which for them reads that no ground mark is painted (LR467 (7))."
               " A regular enemy's close strike has no ground mark: Hook, Shield Shove, Shell Snap, Back Kick, Cut-in."
               " A regular enemy's shot has no ground mark before release: Single Bolt, Acid Glob, the LA8 Cantor's cardinal bolt (LR467 (1) points 3 and 4)."
               " For these the wind-up is the warning (LR467 (2)), and only the paint changes: tell length, hit shape, damage class and the frames to draw stand (LR467 (3))."
               " A panel, strip or scene that shows one of these cards used by a regular carries no ground mark, and its caption says in words `no ground mark in the game`."
               " A panel already made that shows a mark on one of them is repainted without it before Brandon sees it again (LR467 (7))."
               " The mark families themselves (cone, lane, box, bolt line) are still needed as references, shown on an elite, a giant, a boss or a lord (LR473)."
               " Every attack of an elite (scheduled or named), a giant, a boss or a lord keeps the mark its card names (LR467 (1) point 1)."
               " Where a row reads `the parent mark`, the parent has a mark only where LR467 (1) gives one (LR467 (8))."
               " The Shatter Shards keep their three thin lines (LR467 (4)), and the pool of Acid Glob keeps its ring (LR467 (1) point 2)."
               " On `AT1-3` only the cone goes; the amber roots are a harmless cue and stay (LR474 (3))."
               " A tougher regular is a regular (LR474 (5))."
               " That Cut-in has no mark and that the Shatter Shards keep their lines (LR467 (4)), LR473 and LR474 are a PROPOSAL of Project Planner."
               " How the marks that stay are painted is in the note under `Rules of the round` in section 11."
               " No row below is edited by hand; the tables stand as Round 5 wrote them."
               "\n\n"
               "- Land 1 in full, later lands by difference (scope decision 4).",
        'note': "Section 10, `Group 3 in detail: what the attacks look like`. Head note between Brandon's words and the first line of the part."
                " It covers every row that names a regular's Hook, Cut-in, Shield Shove, Shell Snap, Back Kick, Single Bolt, Acid Glob or the Cantor beside a mark. No row is edited.",
    },
    {
        'id': 'S11-rules-paint',
        'ruling': 'LR333 points 2, 3, 5, 6, 7, 8, 9, 10; LR464 (1), (4), (7), (9); LR465 (1); LR466 (2) a; LR467 (1) points 3, 4; LR477 (1), (3), (4)',
        'file': F,
        'old': "### Rules of the round",
        'new': "### Rules of the round"
               "\n\n"
               "Read with LR333, LR464, LR465 and LR477 of Nov 30, 2026: where the rules below, the plates or the moving preview lay a danger mark `at the card's numbers` or `from the card's numbers`, the size of the paint is superseded."
               " The hit rule does not change, and no card's own sizes change (LR333 point 2; LR465)."
               " Every floor mark that can hurt the rider is painted as the card's shape grown outward by `mark_paint_outset_L` = 0.47 L on every side, a true offset with round corners."
               " The dark outer line and the pale inner line are painted inward from that outline. Holes and safe wedges shrink by the same amount. Clipping at walls comes after growing (LR333 point 3; LR465 (1))."
               " Fronts are drawn on the footprint, to its rim; no card-size shape is left inside (LR333 point 5)."
               " Bolt lines: the footprint is the path swept by the shot's disk, grown (a 0.22 L line becomes a band 1.16 L across)."
               " The card's narrow beam stays inside it as the shot's track, in the paint's pale colour."
               " The whole track is shown from the first frame of the tell, the stretch not yet lit drawn faint, and lit at full strength from the shooter to the travelling tip (LR333 point 6; LR464 (1))."
               " The faint stretch's strength is the setting `bolt_track_ghost_strength`, one start value per land (LR464 (9))."
               " The lit stretch carries a dark surround in the palette's rim colour, on both sides and round the tip, `bolt_lit_surround_L` wide (0.025 L; 2 px at 80 px per L); the faint stretch has no dark edge (LR464 (7); LR477 (1))."
               " A track that ends at a wall has no surround round a tip the wall cuts off (LR477 (4))."
               " Where marks overlap, every mark is painted whole, exactly as it is painted alone, one over another, the one that lands soonest last, on top."
               " The wash stacks once: floor under two marks carries it twice, floor under three or more also twice (LR464 (4))."
               " The one exception: the surround of a Bolt's lit stretch is not laid on the lit stretch of a track that lands on the same frame (LR477 (3))."
               " Areas that slow and do not hurt, and harmless cues, are painted at the card's size (LR333 point 9)."
               " A shot in flight is drawn lifted `shot_flight_height_L` = 0.38 L above its ground shadow (LR333 point 7)."
               " In any picture, preview or lesson, a hit moment shows the ground pivot at least 0.15 L inside the painted footprint; a dodge moment shows it at least 0.40 L outside (LR333 point 10)."
               " Tests of what the game does use the card's shape; tests of what the player must be able to see use the painted footprint (LR333 point 8)."
               " No shown take carries a danger mark painted by the picture model; a kept Round 5 moment has its floor painted back (LR226) and its marks laid by code under LR465 (1) (LR466 (2) a)."
               " Which attacks carry a mark at all is ruled in LR467: a regular enemy's close strike has no ground mark, and a regular enemy's shot has no ground mark before release (LR467 (1) points 3 and 4)."
               " LR333, LR464, LR465, LR466 and LR477 are a PROPOSAL of Project Planner."
               " No rule below is edited by hand; the rules stand as Round 6 wrote them.",
        'note': "Section 11, `Rules of the round`. Head note under the heading, before the first rule. The rules it speaks to are the lines that cite LR95, LR96 and LR272."
                " Values of `bolt_track_ghost_strength` are left to the settings file, so no number of LR464 (9) is copied here.",
    },
    {
        'id': 'S11-rules-bolt-width',
        'ruling': 'LR333 point 6; LR467 (1) point 4, (4)',
        'file': F,
        'old': "It is laid by code.",
        'new': "It is laid by code."
               " Read with LR333 and LR467 of Nov 30, 2026: the width given here is now the width of the shot's track, which stays inside the paint; a 0.22 L line becomes a band 1.16 L across (LR333 point 6)."
               " A regular enemy's shot has no ground mark before release: Single Bolt, Acid Glob, the LA8 Cantor's cardinal bolt (LR467 (1) point 4). Elite and boss shots keep their lines, the Fan Shot among them (LR467 (4), a PROPOSAL of Project Planner).",
        'note': "Section 11, `Rules of the round`, the line `Bolt lines (LR96)` (line 2750). The one line of the file that states a standing rule now untrue in two ways: the width of the paint, and a line for the regular Single Bolt and Acid Glob. Appended inside the line, Round 6's words kept.",
    },
    {
        'id': 'S11-codes-AT183',
        'ruling': 'LR329',
        'file': F,
        'old': "(checked by `research/round6/tools/count11.py`).",
        'new': "(checked by `research/round6/tools/count11.py`)."
               " Read with LR329 of Nov 30, 2026: three more sheets follow, `AT183` to `AT185`, the tell keys of three short strips (`references/ROUND6-tell-keys.md`); they are not among the entries counted in this section.",
        'note': "Section 11, `Codes`, the line that says where the Round 6 codes end (line 2763). Ordered by the lead's answer A18, point 5, in its words. Appended at the end of the line.",
    },
    {
        'id': 'S11-glance-records',
        'ruling': 'LR466 (2) b, d; LR465 (5); LR473; LR467 (1) points 3, 4; LR474 (1), (4), (8); LR333 point 7',
        'file': F,
        'old': "How and Why count entries.",
        'new': "How and Why count entries."
               "\n\n"
               "Read with LR466 of Nov 30, 2026: `FX3`, `FX6` and `FX8` are records for the look of marks. Nothing on them is painted and nothing is laid."
               " `FX6` replaced the five marks of `FX3` in Round 4 (section 9), and `FX11` and `FX12`, by code, replaced `FX6` and `FX8` in Round 6 (their two rows below; LR160 to LR164)."
               " The look of a mark is shown by `FX11` and `FX12` as laid again by code (LR465 (5))."
               " For every record that keeps a painted mark, one line goes in the index of each round and in each sheet's read-me:"
               " `Danger marks in this picture were painted by the picture model before Nov 30, 2026. They show the look of a warning, not its size or its edge. The game's floor shows each card's shape grown by 0.47 L (LR333).`"
               " This line is for records only; it never excuses a shown take (LR466 (2))."
               "\n\n"
               "Read with LR473 of Nov 30, 2026: the rule of who gets a mark (LR467) changes no sheet with no enemy on it (`FX8`, `FX11`, `FX12`), and none is laid again for it;"
               " `FX11` and `FX12` are laid again only for the size of the paint (LR465 (5), above)."
               " Each gets one line of words, not a new picture: `These are the shapes of the marks. Who gets one is in LR467: a regular's close strike and a regular's shot before release get none.` (LR473; LR474 (4))."
               "\n\n"
               "Read with LR474 of Nov 30, 2026: `FX6-1` stays as the painted first picture of the shot in flight (the missile and where its shadow sits)."
               " It was painted pink outside black; that order is not the game's."
               " Round every enemy missile that can hurt while it flies, two lines are laid by code, never painted: outside, a dark rim; just inside it, a bright line."
               " A shot in flight is drawn lifted above its ground shadow by `shot_flight_height_L`, start value 0.38 L (LR333 point 7)."
               " The clip made by code is the picture of record for the lines (LR474 (8))."
               " `FX11-1` (Released Bolt, by code) shows its missile as a flat pill on the ground; once the shot's start values are confirmed it is laid again with the missile drawn by them (LR474 (8); PROPOSAL of Project Planner, Nov 30, 2026)."
               "\n\n"
               "Read with LR474 of Nov 30, 2026: on `UI86`, moment 6 (Fae Glamour, carried by a regular) shows no lane on all four shapes."
               " It shows the beat after the carrier's 0.22 s physical step: the copy body is gone and the real hound, on its own shadow at its new feet, is in the first key of its full 0.72 s wind-up."
               " A frame with the copy still standing is the wrong beat (LR314). Step, timing and caption are unchanged (LR474 (1))."
               "\n\n"
               "LR465, LR466, LR473 and LR474 are a PROPOSAL of Project Planner."
               " The counts of this section are Round 6's as it was ordered; what the rulings of Nov 30, 2026 add or lay again is listed in section 12."
               " No row below is edited by hand; the table stands as Round 6 wrote it.",
        'note': "Section 11, `The Round 6 sheets at a glance`. Four notes under the opening lines, before the table, each on sheets the table names (FX11 and FX12 after FX6 and FX8; UI86)."
                " One edit because the part has one place for a note; each paragraph can be dropped alone."
                " Widened by the lead's answer A18 (points 2, 5 and 8): the line of words letter for letter in the form of the lead's small ruling of 7:04 PM MT, the word on `FX11-1`, and the sentence on the counts.",
    },
    {
        'id': 'S11-plates',
        'ruling': 'LR333 point 3; LR466 (2) a; LR467 (7)',
        'file': F,
        'old': "to be made by code (LR272).",
        'new': "to be made by code (LR272)."
               "\n\n"
               "Read with LR333, LR466 and LR467 of Nov 30, 2026: a plate lays a danger mark as the note under `Rules of the round` says: the card's shape grown outward by `mark_paint_outset_L` = 0.47 L on every side (LR333 point 3)."
               " So `at the card's numbers` above gives the card's shape, not the edge of the paint."
               " Where a moment's frame cuts the painted footprint, the tile gets a by-code plate if it has none (LR164). No caption stands in for it (LR272; LR466 (2) a)."
               " A plate that shows a regular enemy's close strike, or a regular enemy's shot before release, carries no ground mark, and its caption says in words `no ground mark in the game` (LR467 (7))."
               " LR333 and LR466 are a PROPOSAL of Project Planner.",
        'note': "Section 11, `Plates`. Head note placed after the part's two paragraphs (the second holds `at the card's numbers`); the part has no lines after them.",
    },
    {
        'id': 'S11-preview-who',
        'ruling': 'LR467 (1) points 3, 4, (3), (7); LR473; LR466 (4)',
        'file': F,
        'old': "what follows is its outline.",
        'new': "what follows is its outline."
               "\n\n"
               "Read with LR467, LR473 and LR466 of Nov 30, 2026 (LR467, on Brandon's words of Nov 30, 2026):"
               " what follows is superseded where it lays a ground mark under a regular enemy's close strike or shot."
               " A regular enemy's close strike has no ground mark: Hook, Shield Shove, Shell Snap, Back Kick, Cut-in."
               " A regular enemy's shot has no ground mark before release: Single Bolt, Acid Glob, the LA8 Cantor's cardinal bolt (LR467 (1) points 3 and 4)."
               " A panel, strip or scene that shows one of these cards used by a regular carries no ground mark, and its caption says in words `no ground mark in the game`."
               " A panel already made that shows a mark on one of them is repainted without it before Brandon sees it again (LR467 (7))."
               " In the moving preview, on `AT2-3`, `AT3-1` and `AT22-5` (before release; its three Shatter Shard lines stay) the paint is left out by code, as it already is on `AT1-1` and `AT1-3`."
               " Hit shape, tell, damage, frames and the rider's place are unchanged (LR473)."
               " In the row of `AT1-1` below, `Cone` is what Round 6 ordered; the clip paints no cone now, and its times stand (LR467 (3))."
               " The mark families themselves (cone, lane, box, bolt line) are still needed as references, shown on an elite, a giant, a boss or a lord."
               " Moving today: the lane on `AT8-4` (giant), `AT28-5` (named elite), `AT1-2` (boss) and `AT1-4` (lord); the cone on `AT18-4` (the lord Vane); three Bolt lines on `AT22-5`'s shards (LR473)."
               " Three more clips are ordered, cut from strips that exist (section 12): the Bolt line on the Fan Shot of the elite Brigand Crossbowman, the clamp box on the Elite Shell Snap of the elite Bramble Pod, and the cone on the Braced Shove of the elite Ogre-Knight (LR473)."
               " The preview's marks are by code (LR212), so it takes the painter's rule whole: the grown footprint, fronts on the footprint, the Bolt's track, marks one over another (LR466 (4); the note under `Rules of the round`)."
               " LR473 and LR466 are a PROPOSAL of Project Planner."
               " No line below is edited by hand; the steps, the table and the lines stand as Round 6 wrote them.",
        'note': "Section 11, `Attack strips in three steps, and the moving preview`. Head note after the part's opening paragraph, before Step 1."
                " It covers Step 3 (the family previews `AT2-3`, `AT3-1`, `AT22-5`), the rows of `AT1-1` and `AT1-3`, and the line `By code (LR212)`.",
    },
]

KEYS = ('id', 'ruling', 'file', 'old', 'new', 'note')


def show(e, why):
    print(f"EDIT FAILS: {e['id']} ({e['ruling']}) in {e['file']}: {why}")
    print('  old: ' + e['old'][:300].replace('\n', ' / '))
    print('  new: ' + e['new'][:300].replace('\n', ' / '))


def static_check():
    """Faults of the list itself, found without opening any file."""
    bad = 0
    ids = [e['id'] for e in EDITS]
    for e in EDITS:
        if tuple(e.keys()) != KEYS:
            show(e, 'keys are not id, ruling, file, old, new, note'); bad += 1
        if ids.count(e['id']) != 1:
            show(e, 'id used twice'); bad += 1
        if not e['old'] or e['old'] == e['new']:
            show(e, 'old is empty or equals new'); bad += 1
        if e['new'].count(e['old']) != 1:
            show(e, 'old must stand exactly once inside new (every edit here is an insertion)'); bad += 1
        for o in EDITS:
            if o is not e and o['file'] == e['file'] and (o['old'] in e['new'] or o['old'] in e['old']):
                show(e, f"holds the old of {o['id']}; the two would overlap"); bad += 1
    return bad


def plan_file(root, name, edits):
    """Check every edit of one file. Returns (text, todo, done, faults)."""
    path = root / name
    if not path.is_file():
        for e in edits:
            show(e, 'file not found')
        return None, [], [], len(edits)
    text = path.read_text(encoding='utf-8')
    todo, done, faults, spans = [], [], 0, []
    for e in edits:
        n_new, n_old = text.count(e['new']), text.count(e['old'])
        if n_new == 1 and n_old == 1:
            done.append(e)                       # already in place: old stands once, inside new
        elif n_new == 0 and n_old == 1:
            at = text.index(e['old'])
            spans.append((at, at + len(e['old']), e))
            todo.append(e)
        else:
            show(e, f'old found {n_old} times and new found {n_new} times; wanted old exactly once')
            faults += 1
    spans.sort(key=lambda s: s[0])
    for a, b in zip(spans, spans[1:]):
        if a[1] > b[0]:
            show(b[2], f"its old overlaps the old of {a[2]['id']}")
            faults += 1
    return text, todo, done, faults


def base_line(text, e):
    """Line number of the first line of `old` in a text where the edit is not yet applied."""
    return text.count('\n', 0, text.index(e['old'])) + 1


def write_edits_md(here, root):
    rows = ['# Edits of sheets_plan_integrator', '',
            'Made by `apply.py --edits-md` from its own list, against the untouched copy. '
            'Line numbers are those of the base file. A line break inside `old` or `new` is shown as ` / `.', '',
            '| id | ruling | file and base line | old (first 160 letters) | new (first 240 letters) |',
            '|---|---|---|---|---|']
    for e in EDITS:
        text = (root / e['file']).read_text(encoding='utf-8')
        if text.count(e['new']) or text.count(e['old']) != 1:
            print('EDITS.md needs the untouched copy as --root; not written.')
            return 1
        cell = lambda s, n: s[:n].replace('\n', ' / ').replace('|', '\\|')
        rows.append(f"| {e['id']} | {e['ruling']} | `{e['file']}` line {base_line(text, e)} | "
                    f"{cell(e['old'], 160)} | {cell(e['new'], 240)} |")
    (here / 'EDITS.md').write_text('\n'.join(rows) + '\n', encoding='utf-8')
    print(f'EDITS.md written: {len(EDITS)} rows.')
    return 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True, help='root of the copy of the repo')
    ap.add_argument('--check-only', action='store_true', help='check, write nothing in the copy')
    ap.add_argument('--edits-md', action='store_true', help='write EDITS.md beside this script (needs the untouched copy)')
    a = ap.parse_args()
    root, here = Path(a.root), Path(__file__).resolve().parent

    (here / 'edits.json').write_text(json.dumps(EDITS, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')

    if static_check():
        print('Nothing changed in any file.')
        return 1

    files = []
    for e in EDITS:
        if e['file'] not in files:
            files.append(e['file'])
    plans, faults = {}, 0
    for name in files:
        plans[name] = plan_file(root, name, [e for e in EDITS if e['file'] == name])
        faults += plans[name][3]
    if faults:
        print(f'{faults} edit(s) failed. Nothing changed in any file.')
        return 1

    if a.edits_md:
        if write_edits_md(here, root):
            return 1

    total_todo = 0
    for name in files:
        text, todo, done, _ = plans[name]
        before = text.count('\n')
        new_text = text
        for e in todo:
            new_text = new_text.replace(e['old'], e['new'], 1)
        for e in todo + done:                      # proof before writing
            if new_text.count(e['new']) != 1 or new_text.count(e['old']) != 1:
                show(e, 'after applying, new or old would not stand exactly once')
                print('Nothing changed in any file.')
                return 1
        after = new_text.count('\n')
        total_todo += len(todo)
        if a.check_only:
            print(f'{name}: check only: {len(todo)} edit(s) would apply, {len(done)} already in place; '
                  f'lines {before}, would be {after}.')
        elif todo:
            plans[name] = (new_text, todo, done, 0)
            print(f'{name}: {len(todo)} edit(s) applied, {len(done)} already in place; lines before {before}, after {after}.')
        else:
            print(f'{name}: 0 edits applied, all {len(done)} already in place; lines before {before}, after {after}. Nothing changed.')
    if not a.check_only:
        for name in files:                         # write only after every file has passed
            text, todo, _, _ = plans[name]
            if todo:
                (root / name).write_text(text, encoding='utf-8')
        if total_todo == 0:
            print('Every edit is already in place. Nothing changed.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
