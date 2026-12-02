#!/usr/bin/env python3
"""Edits to game-plan/ENEMIES-bosses.md under LR333, LR458, LR467 and LR471.

Run:  python3 apply.py --root <copy of the repo>
      python3 apply.py --root <copy of the repo> --check-only

Rules it keeps (COMMON.md of the second integration):
- An edit is applied only if its `old` stands exactly once in the file as it is.
  If any `old` stands 0 times or more than once, NOTHING is changed in any file,
  the edit is printed and the script exits 1.
- All edits of one file are found first in the file as it is, then applied
  together. No two `old` strings may overlap.
- Run again on a copy that already has the edits, it sees every `new` in place
  and every `old` gone, changes nothing, says so and exits 0.
- It prints one line per file: edits applied, lines before and after.
- It writes edits.json beside itself (the same list). With --emit-md <path> on a
  copy that has not been edited yet it also writes the table EDITS.md.

Python 3 standard library only.
"""
import argparse
import json
import os
import sys

B = 'game-plan/ENEMIES-bosses.md'

EDITS = [
    {
        'id': 'BK01',
        'ruling': 'LR471 (10) point 1; LR458; LR333 point 8',
        'file': B,
        'old': "Every tell leaves a way out at least 1.5 L wide (the same width the lords file uses, `boss_safe_gap_L` = 1.5 L).",
        'new': "Every tell leaves a way out the player can see (LR458): at least `boss_safe_gap_L` = 2.1 L wide between two danger marks, `way_out_solid_L` = 1.63 L between a danger mark and a solid, `way_out_clear_L` = 1.16 L between two solids, the same widths the lords file and the regulars use (LR471 (10) point 1). A place counts when a clear disk 1.16 L across fits there. Which shape a test uses (LR333 point 8): tests of what the game does (hits, the way-out check, `EscapeGap`, `boss_safe_gap_L`, triggers, ranges) use the card's shape and the circles, as written; tests of what the player must be able to see (the whole shape on screen and clear of the HUD before a tell starts, marks that may not overlap or hide one another, the 12 px between marks that must read apart) use the painted footprint.",
        'note': "Section 1, the way-out bullet. The first two sentences are WD10 point 1's words, with the citation added before the first full stop. The third sentence is mine, built from LR333 point 8's two sentences joined by a semicolon, because WD10's words do not say which shape a test uses (task file).",
    },
    {
        'id': 'BK02',
        'ruling': 'LR471 (10) point 1',
        'file': B,
        'old': "must be able to reach a safe place",
        'new': "must be able to reach such a place",
        'note': "Same bullet as BK01. WD10 point 1: 'In the same line \"must be able to reach a safe place\" -> \"must be able to reach such a place\".' The bullet's citation stands in BK01.",
    },
    {
        'id': 'BK03',
        'ruling': 'LR471 (6) point 1',
        'file': B,
        'old': "If the way-out check finds the gap's near edge out of reach (2.8 L in 0.7 s for this 1.0 s tell), the gap turns",
        'new': "The gap counts as the way out from 1.83 L from the Ogre's centre, where it is 2.1 L wide (LR471 (6) point 1). If the way-out check finds that part of the gap off the floor or out of reach (2.8 L in 0.7 s for this 1.0 s tell), the gap turns",
        'note': "Card B3 Quake Stomp, Tell. WD6 point 1, first Old and New, letter for letter; it also carries WD1 point 3 (what 'the gap's near edge' means).",
    },
    {
        'id': 'BK04',
        'ruling': 'LR471 (6) point 1',
        'file': B,
        'old': "The ground inside 1 L of the Ogre and beyond the ring wall's band is not hit, so standing against the Ogre is also safe.",
        'new': "The ground inside 1 L of the Ogre and beyond the ring wall's band is not struck, but there is no room against the Ogre for a rider to stand clear of the band; the gap is the way out (LR471 (6) point 1).",
        'note': "Card B3 Quake Stomp, Tell. WD6 point 1, second Old and New: the strip against the Ogre is not called safe.",
    },
    {
        'id': 'BK05',
        'ruling': 'LR471 (3) point 1',
        'file': B,
        'old': "ride across the lines through one of the gaps, or ride wide of the whole fan.",
        'new': "ride out of the fan to the side before the bolts fly; the fan is narrowest near the bow. The gaps between the lines are too tight to count as a way out (LR471 (3) point 1).",
        'note': "Card M1 Fan Volley, What the rider does. WD3 point 1, letter for letter.",
    },
    {
        'id': 'BK06',
        'ruling': 'LR471 (4)',
        'file': B,
        'old': "The fan spans 120 degrees centred on the rider and has 12 evenly spaced slots (`marksman.wall.fan_deg` = 120, `marksman.wall.slots` = 12); two slots are left empty as the gaps, so ten lines show. Each gap is at least 1.6 L wide at the rider's distance (`marksman.wall.gap_L` = 1.6); the gaps are the two empty slots nearest the rider that pass the way-out check (2.8 L in 0.9 s for this 1.2 s tell).",
        'new': "The fan spans 120 degrees and has 12 evenly spaced slots (`marksman.wall.fan_deg` = 120, `marksman.wall.slots` = 12). Two neighbouring slots are left empty as the one gap, so ten lines show. Counting from the end of the fan away from the gap, the line in slot 6 is aimed at the rider, slots 7 and 8 are filled, slots 9 and 10 are the gap and slots 11 and 12 are filled: the gap lies two lines over from the rider (`marksman.wall.gap_lines_over` = 2), to his left as the bow sees him in odd loops and to his right in even ones. The gap is at least 2.1 L clear at the rider's distance (`marksman.wall.gap_L` = 2.1): two slots give that from 4.17 L from the bow, and when the rider is nearer the two lines beyond the gap swing outward until it is, no farther than the fit for a rider at 2.5 L (`marksman.wall.gap_fit_min_range_L` = 2.5). If the way-out check finds no counted part of the gap in reach (3.6 L in 0.9 s for this 1.2 s tell), the gap is tried on the other side, then one line over on each side, and if none passes the attack is swapped (section 1; LR471 (4)).",
        'note': "Card M4 Bolt Wall, Tell. WD4, 'New words for B 349 (Tell), replacing from \"The fan spans\" to \"for this 1.2 s tell).\"', letter for letter; the citation is added inside the ruling's last bracket.",
    },
    {
        'id': 'BK07',
        'ruling': 'LR471 (4)',
        'file': B,
        'old': "if the gaps never move",
        'new': "if the gap never moves",
        'note': "Card M4 Bolt Wall, Tell, same bullet as BK06 (its citation stands there). WD4, 'Other words that move with it'.",
    },
    {
        'id': 'BK08',
        'ruling': 'LR471 (4)',
        'file': B,
        'old': "ride to a gap.",
        'new': "ride to the gap (LR471 (4)).",
        'note': "Card M4 Bolt Wall, What the rider does. WD4, 'Other words that move with it'.",
    },
    {
        'id': 'BK09',
        'ruling': 'LR471 (6) point 3',
        'file': B,
        'old': "The middle, at the Bombardier's feet, is safe.",
        'new': "The middle is the Bombardier's own: it cowers there clear of its four blasts. There is no room beside it that a rider can count on (LR471 (6) point 3).",
        'note': "Card Bo3 Powder Ring, Tell. WD6 point 3, 'B 397 old ... New', letter for letter.",
    },
    {
        'id': 'BK10',
        'ruling': 'LR471 (6) point 3',
        'file': B,
        'old': "either ride out of the square, or ride in to the safe middle and strike the Bombardier while it cowers.",
        'new': "ride out of the square before the fuses end. A bold rider rides in first, strikes the Bombardier while it cowers, and leaves in time: from its feet the way out along a diagonal is 2.2 L, a little over half a second, and the spinning fuses show the time left (LR471 (6) point 3).",
        'note': "Card Bo3 Powder Ring, What the rider does. WD6 point 3, 'B 401 old ... New', letter for letter.",
    },
    {
        'id': 'BK11',
        'ruling': 'LR471 (6) point 4; LR471 (2) point 2',
        'file': B,
        'old': "Both are outlined from the first moment and locked there.",
        'new': "Both are outlined from the first moment and locked there. The second lane is a preview until its own fill starts (`mark_state` = `preview`): its outline alone, drawn in separate dashes, with no wash, no solid edge and no front (LR471 (6) point 4; LR471 (2) point 2).",
        'note': "Card S4 Cross Swoop, Tell. An added sentence, mine: WD6 point 4 says the second lane 'is a preview in WD2's sense (`mark_state` = `preview`) until its own fill starts' and gives no words for the card; the look is WD2 point 2's words.",
    },
    {
        'id': 'BK12',
        'ruling': 'LR471 (6) point 4',
        'file': B,
        'old': "the safe floor is the four wedges between the arms of the X.",
        'new': "the safe floor is the four wedges between the arms of the X, from about 2.8 L from the crossing (LR471 (6) point 4).",
        'note': "Card S4 Cross Swoop, What the rider does. WD6 point 4, letter for letter.",
    },
    {
        'id': 'BK13',
        'ruling': 'LR471 (5)',
        'file': B,
        'old': "and has one gap 2 L wide placed on the rider's own line of march or the nearest place that passes the way-out check. The mark is the ring's floor from that wall to the far wall on both sides of one clear aisle 2 L wide, the gap's path;",
        'new': "and has one gap 2.1 L wide. Where the gap goes (LR29): its centre lies 2.5 L along the row from the rider's ground point (`warlord.muster.gap_offset_L` = 2.5), to the left of the march in odd loops and to the right in even ones. If the way-out check finds no counted part of the aisle in reach (3.6 L in 0.9 s for this 1.2 s tell), the aisle is tried on the other side, then brought toward the rider in steps of 0.5 L, at the last through his own ground point (LR471 (5)). The mark is the ring's floor from that wall to the far wall on both sides of one clear aisle 2.1 L wide, the gap's path;",
        'note': "Card W4 Muster Line, Tell. WD5, 'New words for B 522', letter for letter; the citation is added before the full stop of the placement rule.",
    },
    {
        'id': 'BK14',
        'ruling': 'LR471 (7) point 3',
        'file': B,
        'old': "five Landing rings of radius 0.6 L in a line behind it, filling in 0.9 s.",
        'new': "five Landing rings of radius 0.6 L in a line behind it, touching rim to rim (`runner.caltrop.spacing_L` = 1.2, centre to centre), a line 6.0 L long (LR471 (7) point 3), filling in 0.9 s.",
        'note': "Card R1 Caltrop Spill, Tell. WD7 point 3, letter for letter.",
    },
    {
        'id': 'BK15',
        'ruling': 'LR471 (3) point 2',
        'file': B,
        'old': "three Bolt lines in a fan of 30 degrees backward at the rider, 0.9 s.",
        'new': "three Bolt lines in a fan of 30 degrees backward at the rider, each 0.25 L wide (LR471 (3) point 2), 0.9 s.",
        'note': "Card R2 Knife Flick, Tell. WD3 point 2: 'The card gives no line width; it takes M1's: \"each 0.25 L wide\".' The place in the sentence is mine, after the fan's angle as card M1 has it.",
    },
    {
        'id': 'BK16',
        'ruling': 'LR471 (3) point 2',
        'file': B,
        'old': "weave across the lines while keeping up the chase.",
        'new': "swing wide of the three lines while keeping up the chase; the gaps between them are too tight to count as a way out (LR471 (3) point 2).",
        'note': "Card R2 Knife Flick, What the rider does. WD3 point 2, 'B 572 old ... New', letter for letter.",
    },
    {
        'id': 'BK17',
        'ruling': 'LR471 (6) point 2',
        'file': B,
        'old': "The ground inside 1 L and beyond 4 L is also safe; for a rider in front",
        'new': "The ground inside 1 L and beyond 4 L is not struck. Inside 1 L there is no room against the giant for a rider to stand clear of the band; beyond 4 L counts, and the gap behind the giant counts from 1.49 L from its centre (LR471 (6) point 2); for a rider in front",
        'note': "Card G4 Bulwark Slam, Tell. WD6 point 2, letter for letter; 'The rest of the sentence stands.'",
    },
    {
        'id': 'BK18',
        'ruling': 'LR471 (3) point 5',
        'file': B,
        'old': "Crank Wind: a dash through the fan as the bolts pass jams the crank (PROPOSAL, card sets it)",
        'new': "Crank Wind: a dash in past the fan as the bolts pass jams the crank (PROPOSAL, card sets it; LR471 (3) point 5)",
        'note': "Section 4.1 table, the Quarrelmaster's row. WD3 point 5: '\"dash through fan\" becomes \"dash in past the fan\" (the integrator reads the two lines and keeps their form)'.",
    },
    {
        'id': 'BK19',
        'ruling': 'LR471 (3) point 5',
        'file': B,
        'old': "| 1 | Brigand Quarrelmaster | Crank Wind | dash through fan, jam the crank | Keeps |",
        'new': "| 1 | Brigand Quarrelmaster | Crank Wind | dash in past the fan, jam the crank | Keeps (reworded under LR471 (3) point 5) |",
        'note': "Section 4.9 table, the Quarrelmaster's row. WD3 point 5, as BK18. The Status cell follows the form of its neighbours ('Keeps (rewritten under LR51)'). The play is now eight words; the rows of that table run from five to eight.",
    },
    {
        'id': 'BK20',
        'ruling': 'LR471 (4)',
        'file': B,
        'old': "with the gaps fixed (`hydra.wall.first_globs`",
        'new': "with the gap fixed (LR471 (4); `hydra.wall.first_globs`",
        'note': "Section 4.3, the Fen Hydra-Spawn's kit override. WD4, 'Other words that move with it'.",
    },
    {
        'id': 'BK21',
        'ruling': 'LR471 (4)',
        'file': B,
        'old': "Bolt Wall: ten lines with two gaps",
        'new': "Bolt Wall: ten lines with one gap (LR471 (4))",
        'note': "Attack sheets table, the Marksman's row. WD4, 'Other words that move with it'.",
    },
    {
        'id': 'BK22',
        'ruling': 'LR471 (4)',
        'file': B,
        'old': "keep the gaps fixed",
        'new': "keep the gap fixed (LR471 (4))",
        'note': "Review findings closed, row 12. WD4, 'Other words that move with it'.",
    },
    {
        'id': 'BK23',
        'ruling': 'LR467 (6)',
        'file': B,
        'old': "- Helpers use their regular moves and tells, never shorter.",
        'new': "- Helpers use their regular moves and tells, never shorter; a helper acting on its own plain card gets a ground mark only where the regular rule gives one (LR467 (6)).",
        'note': "Section 1, the helper bullet. The lead's words, letter for letter, from LEAD-ANSWERS.md block A2 point 3 (6:06 PM MT, Nov 30).",
    },
    {
        'id': 'BK24',
        'ruling': 'LR471 (9) point 3',
        'file': B,
        'old': "Walking into a resting boss gives a soft shove, no damage.",
        'new': "Walking into a resting boss gives a soft shove, no damage. One case gives no shove: the Herald of LA7 while its stilts are planted wide (its card; LR471 (9) point 3).",
        'note': "Section 1, the contact bullet. The sentence added is the lead's, letter for letter, from LEAD-ANSWERS.md block A2 point 2 (6:06 PM MT, Nov 30). The old words stay and stand at the head of the new words.",
    },
]


def show(e, why):
    print('PROBLEM %s (%s) in %s: %s' % (e['id'], e['ruling'], e['file'], why))
    print('  old: %r' % e['old'])
    print('  new: %r' % e['new'])


def self_check():
    """The list itself: ids in order and unique, nothing empty, no long dash."""
    bad = 0
    seen = set()
    for e in EDITS:
        for k in ('id', 'ruling', 'file', 'old', 'new', 'note'):
            if not e.get(k):
                print('LIST ERROR: %s has no %s' % (e.get('id'), k))
                bad += 1
        if e['id'] in seen:
            print('LIST ERROR: id %s twice' % e['id'])
            bad += 1
        seen.add(e['id'])
        if e['old'] == e['new']:
            print('LIST ERROR: %s changes nothing' % e['id'])
            bad += 1
        if '\u2014' in e['new'] or '\u2013' in e['new']:
            print('LIST ERROR: %s has a long dash in new' % e['id'])
            bad += 1
    return bad


def plan(text, edits):
    """Decide what state one file is in.

    Each edit is 'pending' (old stands exactly once, new nowhere), 'in place'
    (new stands exactly once and no old is left outside the new words of this
    file's edits) or wrong. Returns ('fresh', spans) when all are pending and
    no two olds overlap, ('done', None) when all are in place, and
    ('bad', problems) otherwise.
    """
    masked = text
    for e in sorted(edits, key=lambda e: -len(e['new'])):
        masked = masked.replace(e['new'], '\u0000\u0000\u0000')
    status = []
    for e in edits:
        co = text.count(e['old'])
        cn = text.count(e['new'])
        lo = masked.count(e['old'])
        if cn == 1 and lo == 0:
            status.append(('in place', co, cn))
        elif co == 1 and cn == 0:
            status.append(('pending', co, cn))
        else:
            status.append(('wrong', co, cn))
    if all(s[0] == 'in place' for s in status):
        return 'done', None
    problems = []
    if all(s[0] == 'pending' for s in status):
        spans = []
        for e in edits:
            a = text.find(e['old'])
            spans.append((a, a + len(e['old']), e))
        spans.sort(key=lambda s: s[0])
        for (a1, b1, e1), (a2, b2, e2) in zip(spans, spans[1:]):
            if a2 < b1:
                problems.append((e2, 'its old overlaps the old of %s' % e1['id']))
        if problems:
            return 'bad', problems
        return 'fresh', spans
    some_in_place = any(s[0] == 'in place' for s in status)
    for e, (kind, co, cn) in zip(edits, status):
        if kind == 'in place':
            continue
        if kind == 'pending' and some_in_place:
            problems.append((e, 'old stands once, but other edits of this file are already in place (a half-edited file)'))
        elif kind == 'wrong':
            problems.append((e, 'old stands %d times and new %d times (old must stand exactly once, or new once with old gone)' % (co, cn)))
    return 'bad', problems


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--root', required=True, help='root of a copy of the repo')
    ap.add_argument('--check-only', action='store_true', help='change nothing, print what would be done')
    ap.add_argument('--emit-md', metavar='PATH', help='also write the table EDITS.md (needs a copy not yet edited)')
    args = ap.parse_args()

    if self_check():
        return 1

    here = os.path.dirname(os.path.abspath(__file__))
    try:
        with open(os.path.join(here, 'edits.json'), 'w', encoding='utf-8') as f:
            json.dump(EDITS, f, indent=1, ensure_ascii=False)
            f.write('\n')
    except OSError as err:
        print('note: edits.json not written (%s)' % err)

    files = []
    for e in EDITS:
        if e['file'] not in files:
            files.append(e['file'])

    # 1. read and check every file before anything is written
    state = {}
    failed = False
    for rel in files:
        path = os.path.join(args.root, rel)
        edits = [e for e in EDITS if e['file'] == rel]
        try:
            with open(path, encoding='utf-8', newline='') as f:
                text = f.read()
        except OSError as err:
            print('PROBLEM: cannot read %s (%s)' % (path, err))
            failed = True
            continue
        kind, info = plan(text, edits)
        state[rel] = (kind, info, text, edits)
        if kind == 'bad':
            failed = True
            for e, why in info:
                show(e, why)
    if failed:
        print('NOTHING CHANGED in any file. Exit 1.')
        return 1

    # 2. apply, or report
    rows = []
    changed = 0
    for rel in files:
        kind, spans, text, edits = state[rel]
        before = text.count('\n')
        if kind == 'done':
            print('%s: 0 edits applied, all %d already in place (every new found once, every old gone); lines %d before, %d after'
                  % (rel, len(edits), before, before))
            continue
        out = text
        for a, b, e in sorted(spans, key=lambda s: -s[0]):
            out = out[:a] + e['new'] + out[b:]
        for a, b, e in spans:
            rows.append((e, text.count('\n', 0, a) + 1))
        after = out.count('\n')
        if args.check_only:
            print('%s: %d edits WOULD be applied (check only, nothing written); lines %d before, %d after'
                  % (rel, len(edits), before, after))
        else:
            with open(os.path.join(args.root, rel), 'w', encoding='utf-8', newline='') as f:
                f.write(out)
            changed += 1
            print('%s: %d edits applied; lines %d before, %d after' % (rel, len(edits), before, after))

    if args.emit_md:
        if len(rows) != len(EDITS):
            print('EDITS.md not written: it needs a copy that has not been edited yet.')
        else:
            def cell(s, n):
                s = s.replace('|', '\\|').replace('\n', ' ')
                return s if len(s) <= n else s[:n] + ' ...'
            rows.sort(key=lambda r: r[0]['id'])
            with open(args.emit_md, 'w', encoding='utf-8') as f:
                f.write('# The edits of the boss kit integrator\n\n')
                f.write('Written by `apply.py --emit-md`. %d edits in %d file. Line numbers are those of the base copy (origin/main as archived). '
                        'Old is cut at 160 letters and new at 240; the whole strings are in `edits.json`.\n\n' % (len(EDITS), len(files)))
                f.write('| id | Ruling | File and line | Old (first 160 letters) | New (first 240 letters) |\n|---|---|---|---|---|\n')
                for e, line in rows:
                    f.write('| %s | %s | `%s` line %d | %s | %s |\n' % (e['id'], e['ruling'], e['file'], line, cell(e['old'], 160), cell(e['new'], 240)))
            print('EDITS.md written: %s' % args.emit_md)

    if args.check_only:
        print('Check only: nothing written.')
    elif changed == 0:
        print('Nothing to do: every edit is already in place. No file changed.')
    else:
        print('Done: %d edits in %d file(s).' % (len(EDITS), changed))
    return 0


if __name__ == '__main__':
    sys.exit(main())
