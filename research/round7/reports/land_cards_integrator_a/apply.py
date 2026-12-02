#!/usr/bin/env python3
"""Land cards of lands 1 to 4: bring them in line with LR458, LR467 and LR471.

By /root/land_cards_integrator_a for Project Planner, Nov 30, 2026 (Mountain Time).

Usage:
    python3 apply.py --root <copy of the repo>
    python3 apply.py --root <copy of the repo> --check-only

Rules (COMMON.md):
- An edit is applied only if its `old` stands exactly once in the file as it is.
  If any `old` stands 0 times or more than once, nothing is changed in any file,
  the edit is printed and the script ends with exit code 1.
- All edits of one file are checked against the file as it is, then applied.
  No `old` may overlap another.
- On a second run every `new` is in place and every `old` is gone (but for the
  copy an insert keeps inside its own `new`): nothing is changed, exit code 0.
- One line is printed per file: edits applied, lines before and after.
- `edits.json` is written beside this script.

Python 3 standard library only.
"""
import argparse
import json
import os
import sys

D = 'game-plan/boss-cards/'
LA1 = D + 'LA1-borderland-keep.md'
LA2 = D + 'LA2-blackwood-weald.md'
LA3 = D + 'LA3-blighted-mire.md'
LA4 = D + 'LA4-scorched-wastes.md'

AISLE_OLD = "one clear aisle 2 L wide (the gap's path)"
AISLE_NEW = "one clear aisle 2.1 L wide (the gap's path, LR471 (5))"
AISLE_NOTE = ("W4 row, mark cell: the aisle is 2.1 L wide. RULING-WIDTHS.md WD5, "
              "'Other words that move with it', first bullet.")

EDITS = [
    # ---------------- LA1 Borderland Keep ----------------
    {
        'id': 'A1', 'ruling': 'LR471 (3) point 5', 'file': LA1,
        'old': "- Can do: ride through a gap in the fan as the bolts pass, straight at the shooter, and arrive inside 2.5 L before the clatter stops. That turns the chase into a dash through the gap.",
        'new': "- Can do: ride out past the edge of the fan and in at the shooter while the bolts fly, and arrive inside 2.5 L before the clatter stops. That turns the chase into a dash past the fan (LR471 (3) point 5).",
        'note': "Crank Wind, Can do: the route goes past the fan, not through it. RULING-WIDTHS.md WD3 point 5, first bullet (LA1 67), the ruling's words.",
    },
    {
        'id': 'A2', 'ruling': 'LR471 (5)', 'file': LA1,
        'old': AISLE_OLD, 'new': AISLE_NEW, 'note': AISLE_NOTE + " (LA1 145)",
    },
    {
        'id': 'A3', 'ruling': 'LR471 (3) point 5', 'file': LA1,
        'old': "a dash through the fan earns an opening",
        'new': "a dash in past the fan earns an opening (LR471 (3) point 5)",
        'note': "Decision record K1, Choice cell. RULING-WIDTHS.md WD3 point 5, second bullet (LA1 240), the ruling's words.",
    },
    {
        'id': 'A4', 'ruling': 'LR471 (3) point 5', 'file': LA1,
        'old': "The rider learns to go through a fan, not around it, and is paid for courage with a window he can see coming",
        'new': "The rider learns to ride at a shooter past the edge of his fan, not away from it, and is paid for courage with a window he can see coming (LR471 (3) point 5)",
        'note': "Decision record K1, last cell. RULING-WIDTHS.md WD3 point 5, second bullet (LA1 240), the ruling's words.",
    },
    # ---------------- LA2 Blackwood Weald ----------------
    {
        'id': 'B1', 'ruling': 'LR471 (4)', 'file': LA2,
        'old': "with two kit slots empty",
        'new': "with two neighbouring kit slots left empty as the one gap (LR471 (4))",
        'note': "M4 row, mark cell: one gap of two neighbouring slots. RULING-WIDTHS.md WD4, 'Other words that move with it', last bullet (LA2 56); the line's own form kept (READING b).",
    },
    {
        'id': 'B2', 'ruling': 'LR471 (7) point 1', 'file': LA2,
        'old': "Six FX6-1 Bolt lines open to the sides with a clear approach from one flank.",
        'new': "Six FX6-1 Bolt lines open to the sides, three from each wing at 67, 90 and 113 degrees from the way it faces (`owl.feather.bank_step_deg` = 23), with a clear approach from the front, a wedge 134 degrees wide toward the ring's centre (LR471 (7) point 1).",
        'note': "Bare-Wing Volley, Sees: the quills' bearings and the front wedge. RULING-WIDTHS.md WD7 point 1, 'Words' (LA2 113), the ruling's words.",
    },
    {
        'id': 'B3', 'ruling': 'LR471 (7) point 1', 'file': LA2,
        'old': "Approach through the clear flank wedge and tag the stripped wing just after the volley while it leans on one bark guard.",
        'new': "Approach through the clear front wedge and tag the stripped wing just after the volley while it leans on one bark guard (LR471 (7) point 1).",
        'note': "Bare-Wing Volley, Can do: the clear way is the front wedge. RULING-WIDTHS.md WD7 point 1, 'Words' (LA2 115), the ruling's words.",
    },
    {
        'id': 'B4', 'ruling': 'LR471 (7) point 1', 'file': LA2,
        'old': "First teach with the strip side on screen.",
        'new': "First teach with the strip side on screen. The stripped wing is the one on the rider's side of the Owl's facing line when the quills fly; if he is on that line, the left (LR471 (7) point 1).",
        'note': "Bare-Wing Volley, Can do: which wing is stripped, added at the end of the line. RULING-WIDTHS.md WD7 point 1, 'Words' (LA2 115), the ruling's words.",
    },
    {
        'id': 'B5', 'ruling': 'LR471 (5)', 'file': LA2,
        'old': AISLE_OLD, 'new': AISLE_NEW, 'note': AISLE_NOTE + " (LA2 137)",
    },
    {
        'id': 'B6', 'ruling': 'LR471 (7) point 2', 'file': LA2,
        'old': "Keep a gap on the inside of the Hart's bend",
        'new': "Keep a gap on the inside of the Hart's bend (`EscapeGap`: `way_out_clear_L` = 1.16 L or more clear of any other solid, `way_out_solid_L` = 1.63 L or more clear of any danger mark, LR471 (7) point 2)",
        'note': "Bramble Cutoff, Happens: the size of the gap round the wall's inside end. RULING-WIDTHS.md WD7 point 2, 'Words' (LA2 168), with the two setting names added by the lead's answer, LEAD-ANSWERS.md A1 point 3.",
    },
    # B7 to B11: added after the lead's answers of 6:05 PM MT (LEAD-ANSWERS.md, block A1); the lead's words.
    {
        'id': 'B7', 'ruling': 'LR471 (7) point 2', 'file': LA2,
        'old': "The linked discs are solid to both riders while live,",
        'new': "The linked discs are R1's five rings, touching rim to rim, a wall 6.0 L long with no way between them (LR471 (7) point 2); they are solid to both riders while live,",
        'note': "Bramble Cutoff, Happens: what the wall is. RULING-WIDTHS.md WD7 point 2 (LA2 168); the lead's words, LEAD-ANSWERS.md A1 point 3.",
    },
    {
        'id': 'B8', 'ruling': 'LR471 (7) point 2', 'file': LA2,
        'old': "it continues its normal outside chase line.",
        'new': "it continues its normal outside chase line. A link is legal only when that gap is within the rider's reach in the 0.9 s tell (2.4 L) or he is already on the Hart's side of the wall, and no disc lies under the knight or within 0.58 L of his body's edge when the tell starts (LR471 (7) point 2).",
        'note': "Bramble Cutoff, Happens: the other two conditions of a legal link, as a new sentence. RULING-WIDTHS.md WD7 point 2 (LA2 168); the lead's words, LEAD-ANSWERS.md A1 point 3.",
    },
    {
        'id': 'B9', 'ruling': 'LR471 (7) point 2', 'file': LA2,
        'old': "Never places a solid disc under the knight or in the only exit.",
        'new': "Never places a solid disc under the knight, within 0.58 L of his body's edge when the tell starts, or in the only exit (LR471 (7) point 2).",
        'note': "Bramble Cutoff, Never: the 0.58 L round the knight. RULING-WIDTHS.md WD7 point 2 (LA2 170); the lead's words, LEAD-ANSWERS.md A1 point 3.",
    },
    {
        'id': 'B10', 'ruling': 'LR471 (6) point 3', 'file': LA2,
        'old': "Four Landing rings FX6-7; no harmful centre",
        'new': "Four Landing rings FX6-7; the centre is the boss's own, not the rider's way out (LR471 (6) point 3)",
        'note': "Sporemother, Bo3 row, mark cell: the floor at the centre is not the rider's. RULING-WIDTHS.md WD6 point 3 (its list missed LA2 82); the lead's words, LEAD-ANSWERS.md A1 point 2.",
    },
    {
        'id': 'B11', 'ruling': 'LR467 (6)', 'file': LA2,
        'old': "Each damaging beat gets its own full mark; helpers pay no experience",
        'new': "Each damaging beat gets its own full mark; a helper acting on its own plain card follows the regular rule, with no ground mark for a close strike or a shot (LR467 (6)); helpers pay no experience",
        'note': "Land rules, LR29 line: the sentence stands and a clause on helpers follows it. RULING-MARKS-WHO.md MW6 (LA2 7); the lead's words, LEAD-ANSWERS.md A1 point 4.",
    },
    # ---------------- LA3 Blighted Mire ----------------
    {
        'id': 'C1', 'ruling': 'LR471 (4)', 'file': LA3,
        'old': "two empty slots, neutral beat identifiers",
        'new': "two neighbouring slots left empty as the one gap (LR471 (4)), neutral beat identifiers",
        'note': "M4 row, mark cell: one gap of two neighbouring slots. RULING-WIDTHS.md WD4, 'Other words that move with it', last bullet (LA3 55), the ruling's words.",
    },
    {
        'id': 'C2', 'ruling': 'LR471 (3) point 4', 'file': LA3,
        'old': "Dodge across M1, approach",
        'new': "Ride wide of the M1 fan (LR471 (3) point 4), approach",
        'note': "Second Acid Mouth, Can do: the gaps of the M1 fan do not count. RULING-WIDTHS.md WD3 point 4 (LA3 line 60), the ruling's words.",
    },
    {
        'id': 'C3', 'ruling': 'LR471 (4)', 'file': LA3,
        'old': "with a gap reachable and open for both",
        'new': "with the one gap reachable and open for both (LR471 (4))",
        'note': "Stronger form line: M4 has one gap. RULING-WIDTHS.md WD4, 'Other words that move with it', last bullet (LA3 62); the line's own form kept (READING b).",
    },
    {
        'id': 'C4', 'ruling': 'LR471 (6) point 3', 'file': LA3,
        'old': "Four Landing rings FX6-7, clear centre",
        'new': "Four Landing rings FX6-7; the centre is the boss's own, not the rider's way out (LR471 (6) point 3)",
        'note': "Bo3 row, mark cell: the floor at the centre is not the rider's. RULING-WIDTHS.md WD6 point 3, third bullet (LA3 81), the ruling's words; the comma before them made a semicolon.",
    },
    {
        'id': 'C5', 'ruling': 'LR471 (8) point 3', 'file': LA3,
        'old': "stand inside the ring from entry",
        'new': "stand inside the ring from entry at the corners of a triangle round the ring's centre, each centre `ferryman.pocket_ring_L` = 2.9 L from it and 120 degrees apart, the set turned at random each fight (LR471 (8) point 3)",
        'note': "False Moorings, Sees: where the three spots stand. RULING-WIDTHS.md WD8 point 3 (LA3 85), the ruling's words; setting name of WD14 point 4.",
    },
    {
        'id': 'C6', 'ruling': 'LR471 (5)', 'file': LA3,
        'old': AISLE_OLD, 'new': AISLE_NEW, 'note': AISLE_NOTE + " (LA3 137)",
    },
    {
        'id': 'C7', 'ruling': 'LR467 (6)', 'file': LA3,
        'old': "their marked normal attacks resume only when the signature ends",
        'new': "their normal attacks follow the regular rule on their own plain cards, with no ground mark for a close strike (LR467 (6)), and resume only when the signature ends",
        'note': "Empty-Bank Clapper, Happens: the guards are regular helpers on their own plain cards. RULING-MARKS-WHO.md MW6 (and MW1 point 3); worded by me from the ruling's words (READING b).",
    },
    {
        'id': 'C8', 'ruling': 'LR467 (6)', 'file': LA3,
        'old': "Marked guard attacks and boss tells do not overlap the transfer.",
        'new': "Guard attacks, which follow the regular rule (LR467 (6)), and boss tells do not overlap the transfer.",
        'note': "Bell-Captain, Loop on this body: the guards' attacks are no longer all marked. RULING-MARKS-WHO.md MW6; worded by me from the ruling's words (READING b).",
    },
    # C9: added after the lead's answers of 6:05 PM MT (LEAD-ANSWERS.md, block A1); the lead's words.
    {
        'id': 'C9', 'ruling': 'LR467 (6)', 'file': LA3,
        'old': "Each damaging beat gets its full separate mark; helpers pay no experience",
        'new': "Each damaging beat gets its full separate mark; a helper acting on its own plain card follows the regular rule, with no ground mark for a close strike or a shot (LR467 (6)); helpers pay no experience",
        'note': "Land rules, LR29 line: the sentence stands and a clause on helpers follows it. RULING-MARKS-WHO.md MW6 (LA3 7); the lead's words, LEAD-ANSWERS.md A1 point 4.",
    },
    # ---------------- LA4 Scorched Wastes ----------------
    {
        'id': 'D1', 'ruling': 'LR471 (8) point 1', 'file': LA4,
        'old': "radiate outward from the stinger tip and fill over",
        'new': "radiate outward from the stinger tip, turned so that the Scorpion's body lies in the middle of one wedge, the two nearest lines 22.5 degrees to each side of the line from the tip to the body's centre (LR471 (8) point 1), and fill over",
        'note': "Venom Spray, Sees: how the eight lines are turned. RULING-WIDTHS.md WD8 point 1, third bullet (LA4 41), the ruling's words.",
    },
    {
        'id': 'D2', 'ruling': 'LR471 (8) point 1', 'file': LA4,
        'old': "At 2.5 L from the stinger tip, each 45-degree wedge between lines is 1.71 L clear, exceeding `boss_safe_gap_L` = 1.5 L.",
        'new': "From 3.1 L out from the stinger tip, each 45-degree wedge between lines is at least 2.12 L clear, meeting `boss_safe_gap_L` = 2.1 L; nearer the tip the wedges are tighter and do not count as the way out (LR471 (8) point 1).",
        'note': "Venom Spray, Happens: where the wedges count (LR458's example line). RULING-WIDTHS.md WD8 point 1, first bullet (LA4 42), the ruling's words.",
    },
    {
        'id': 'D3', 'ruling': 'LR471 (8) point 1', 'file': LA4,
        'old': "ride inward into one of the eight safe wedges within 2.5 L of the Scorpion's flank while Venom Spray fills and fires.",
        'new': "ride inward into one of the eight safe wedges, at least 3.1 L from the stinger tip and within 2.5 L of the Scorpion's flank, while Venom Spray fills and fires (LR471 (8) point 1).",
        'note': "Venom Spray, Can do: the place in the wedge. RULING-WIDTHS.md WD8 point 1, second bullet (LA4 43), the ruling's words.",
    },
    {
        'id': 'D4', 'ruling': 'LR471 (8) point 1', 'file': LA4,
        'old': "Retreating outside 4 L lets the Scorpion unpin cleanly in B2's plain 1.2 s recovery with no extended opening.",
        'new': "Staying farther than 2.5 L from its flank lets the Scorpion unpin cleanly in B2's plain 1.2 s recovery with no extended opening (LR471 (8) point 1).",
        'note': "Venom Spray, Can do: one test decides the opening. RULING-WIDTHS.md WD8 point 1, second bullet (LA4 43), the ruling's words.",
    },
    {
        'id': 'D5', 'ruling': 'LR471 (8) point 1', 'file': LA4,
        'old': "without a 1.5 L reachable wedge (LR29)",
        'new': "without a 2.1 L reachable wedge (LR29, LR471 (8) point 1)",
        'note': "Venom Spray, Never: the width. RULING-WIDTHS.md WD8 point 1, fourth bullet (LA4 44), the ruling's words.",
    },
    {
        'id': 'D6', 'ruling': 'LR471 (4)', 'file': LA4,
        'old': "(two slots left empty as reachable gaps)",
        'new': "(two neighbouring slots left empty as the one reachable gap, LR471 (4))",
        'note': "M4 row, strike cell: one gap of two neighbouring slots. RULING-WIDTHS.md WD4, 'Other words that move with it', last bullet (LA4 67); the line's own form kept (READING b).",
    },
    {
        'id': 'D7', 'ruling': 'LR471 (4)', 'file': LA4,
        'old': "(12 even slots over 120 degrees centred on the rider, two left empty as gaps)",
        'new': "(12 even slots over 120 degrees, two neighbouring slots left empty as the one gap, LR471 (4))",
        'note': "M4 row, mark cell: one gap of two neighbouring slots; 'centred on the rider' struck because WD4 point 2 aims the line in slot 6 at the rider and the kit's new words drop it. RULING-WIDTHS.md WD4 point 2 and 'Other words that move with it' (LA4 67) (READING b and c).",
    },
    {
        'id': 'D8', 'ruling': 'LR471 (8) point 2', 'file': LA4,
        'old': "so each keeps at least 2.0 L clear of the ring wall.",
        'new': "so each keeps at least 2.0 L clear of the ring wall. The mirrors are solid to the knight and to helpers on the ground; the way-out check counts them as solids (LR471 (8) point 2).",
        'note': "Sun-Mirror Flank, Sees: the mirrors are solids. RULING-WIDTHS.md WD8 point 2 (LA4 70), the ruling's words, set after the sentence that holds the bracket the ruling names (READING c).",
    },
    {
        'id': 'D9', 'ruling': 'LR471 (8) point 2', 'file': LA4,
        'old': "never places a mirror where it blocks a 1.5 L reachable path (LR29)",
        'new': "never places a mirror where it blocks the only reachable way out (LR29, LR471 (8) point 2)",
        'note': "Sun-Mirror Flank, Never. RULING-WIDTHS.md WD8 point 2 (LA4 73), the ruling's words.",
    },
    {
        'id': 'D10', 'ruling': 'LR471 (6) point 3', 'file': LA4,
        'old': "spinning fuse fills for 2.0 s; centre safe",
        'new': "spinning fuse fills for 2.0 s; the centre is the boss's own, not the rider's way out (LR471 (6) point 3)",
        'note': "Bo3 row, mark cell: the floor at the centre is not the rider's. RULING-WIDTHS.md WD6 point 3, third bullet (LA4 95), the ruling's words.",
    },
    {
        'id': 'D11', 'ruling': 'LR471 (5)', 'file': LA4,
        'old': "with one 2.0 L reachable gap)",
        'new': "with one 2.1 L reachable gap, LR471 (5))",
        'note': "W4 row, strike cell: the gap is 2.1 L wide. RULING-WIDTHS.md WD5, 'Other words that move with it', first bullet (LA4 154), the ruling's words.",
    },
    {
        'id': 'D12', 'ruling': 'LR471 (5)', 'file': LA4,
        'old': AISLE_OLD, 'new': AISLE_NEW, 'note': AISLE_NOTE + " (LA4 154)",
    },
    {
        'id': 'D13', 'ruling': 'LR471 (8) point 1', 'file': LA4,
        'old': "with 1.71 L wedges at 2.5 L",
        'new': "with 2.12 L wedges from 3.1 L out (LR471 (8) point 1)",
        'note': "Decision record LA4-D1. RULING-WIDTHS.md WD8 point 1, fourth bullet (LA4 294), the ruling's words.",
    },
]


def spans(text, s):
    """Start offsets of every (possibly overlapping) occurrence of s in text."""
    out, i = [], text.find(s)
    while i != -1:
        out.append(i)
        i = text.find(s, i + 1)
    return out


def show(e, why):
    print('EDIT FAILS: %s (%s) in %s: %s' % (e['id'], e['ruling'], e['file'], why))
    print('  old: %s' % e['old'])
    print('  new: %s' % e['new'])


def state(text, e):
    """'pending', 'applied' or a string that says what is wrong."""
    n_old = len(spans(text, e['old']))
    n_new = len(spans(text, e['new']))
    inside = len(spans(e['new'], e['old']))  # an insert repeats old inside new
    if n_new == 1 and n_old - inside == 0:
        return 'applied'
    if n_new == 0 and n_old == 1:
        return 'pending'
    return 'old stands %d times, new stands %d times (old must stand once and new not at all, or new once and old gone)' % (n_old, n_new)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True)
    ap.add_argument('--check-only', action='store_true')
    a = ap.parse_args()

    here = os.path.dirname(os.path.abspath(__file__))
    try:
        with open(os.path.join(here, 'edits.json'), 'w', encoding='utf-8') as f:
            json.dump(EDITS, f, indent=1, ensure_ascii=False)
            f.write('\n')
    except OSError as x:
        print('note: edits.json not written (%s)' % x)

    ids = [e['id'] for e in EDITS]
    if len(set(ids)) != len(ids):
        print('EDIT LIST FAILS: an id is used twice')
        return 1

    files = []
    for e in EDITS:
        if e['file'] not in files:
            files.append(e['file'])

    bad = 0
    plan = {}  # file -> (text, new text, edits applied now, edits found in place)
    for fn in files:
        path = os.path.join(a.root, fn)
        if not os.path.isfile(path):
            print('FILE MISSING: %s' % path)
            bad += 1
            continue
        with open(path, encoding='utf-8', newline='') as f:
            text = f.read()
        mine = [e for e in EDITS if e['file'] == fn]
        st = {}
        for e in mine:
            st[e['id']] = state(text, e)
            if st[e['id']] not in ('pending', 'applied'):
                show(e, st[e['id']])
                bad += 1
        if any(v not in ('pending', 'applied') for v in st.values()):
            continue
        pend = [e for e in mine if st[e['id']] == 'pending']
        done = [e for e in mine if st[e['id']] == 'applied']
        if pend and done:
            for e in done:
                show(e, 'already in place while other edits of this file are not: the file is half changed')
            bad += 1
            continue
        # no old may overlap another, in the file as it is
        placed = sorted((text.find(e['old']), text.find(e['old']) + len(e['old']), e) for e in pend)
        for (s1, e1, x1), (s2, e2, x2) in zip(placed, placed[1:]):
            if s2 < e1:
                show(x2, 'its old overlaps the old of %s' % x1['id'])
                bad += 1
        new_text = text
        for s, t, e in reversed(placed):
            new_text = new_text[:s] + e['new'] + new_text[t:]
        # after the change every edit must read as applied
        if pend:
            for e in mine:
                if state(new_text, e) != 'applied':
                    show(e, 'would not read as applied after the change: ' + state(new_text, e))
                    bad += 1
        plan[fn] = (text, new_text, len(pend), len(done))

    if bad:
        print('NOTHING CHANGED: %d problem(s) above.' % bad)
        return 1

    changed = 0
    for fn in files:
        text, new_text, n_pend, n_done = plan[fn]
        before = text.count('\n')
        after = new_text.count('\n')
        if n_pend and not a.check_only:
            with open(os.path.join(a.root, fn), 'w', encoding='utf-8', newline='') as f:
                f.write(new_text)
            changed += 1
        verb = 'would apply' if a.check_only else 'applied'
        print('%s: %d edits %s, %d already in place, lines before %d, after %d'
              % (fn, n_pend, verb, n_done, before, after))
    total = sum(p[2] for p in plan.values())
    if total == 0:
        print('Nothing to do: all %d edits are already in place (every new found once, every old gone). No file changed.' % len(EDITS))
    elif a.check_only:
        print('Check only: %d edits in %d files would apply. No file changed.' % (total, len(files)))
    else:
        print('Done: %d edits applied in %d files.' % (total, changed))
    return 0


if __name__ == '__main__':
    sys.exit(main())
