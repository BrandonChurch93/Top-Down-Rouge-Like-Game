#!/usr/bin/env python3
"""Edits to game-plan/ENEMIES-lords.md for the rulings LR333, LR458, LR467, LR471 and LR473.

Run from anywhere:
    python3 apply.py --root <copy of the repo>            apply
    python3 apply.py --root <copy of the repo> --check-only   change nothing, print what it would do

Rules (COMMON.md of the second integration):
- an edit is applied only if its `old` occurs exactly once in the file as it is;
- if any `old` occurs 0 times or more than once, NOTHING is changed in any file,
  the edit is printed and the script ends with exit code 1;
- all edits of one file are checked first, then applied; no `old` may overlap another;
- run a second time, it sees every `new` in place and every `old` gone, changes nothing,
  says so and ends with exit code 0.

It also writes edits.json (always) and EDITS.md (when it sees the file before the edits,
because EDITS.md gives the line of each `old` in the base copy) beside itself.
Python 3 standard library only.
"""
import argparse
import json
import os
import sys

F = 'game-plan/ENEMIES-lords.md'
REPORT = '`research/round7/reports/gap_recheck_lords/REPORT.md`'

EDITS = [
    {
        'id': 'LD01',
        'ruling': 'LR471 (10) point 4; LR458; LR471 (1) point 1',
        'file': F,
        'old': 'Preserve a full 1.5 L clear floor route, including the rider footprint, from the actual point at lock to safety at normal starting speed.',
        'new': 'Preserve a clear floor route, including the rider footprint, from the actual point at lock to safety at normal starting speed. It must be at least 2.1 L wide between two damage shapes, 1.63 L between a damage shape and a solid, and 1.16 L between two solids (`way_out_clear_L` = 1.16 L of unpainted floor, LR458). A narrower gap or pocket may be shown and ridden, but never satisfies this check (LR471 (10) point 4). A place counts when a clear disk 1.16 L across fits there (LR471 (1) point 1).',
        'note': 'Room to answer, the lords checker\'s sentence: the ruling gives old and new words (RULING-WIDTHS.md, WD10 point 4). Only the citation is added. This is also where LR333\'s "point 12\'s figures" land, as overtaken by LR458. The last sentence is the disk test, B 144\'s own sentence, added on the lead\'s answer A3 point 5 (LEAD-ANSWERS.md).',
    },
    {
        'id': 'LD02',
        'ruling': 'LR333 point 8 (and point 3 for what the painted footprint is)',
        'file': F,
        'old': 'It must fit in the printed warning minus 0.30 s of read time at starting speed (LR29).',
        'new': 'The route must fit in the printed warning minus 0.30 s of read time at starting speed (LR29). This check, like every test of what the game does (hits, triggers, ranges), uses the card\'s shape and the circles, as written; tests of what the player must be able to see (the whole shape on screen and clear of the HUD before a tell starts, marks that may not overlap or hide one another, the 12 px between marks that must read apart) use the painted footprint, the card\'s shape grown outward by `mark_paint_outset_L` (LR333 points 3 and 8).',
        'note': 'The file did not say which shape a test uses. One sentence built from point 8\'s words, beside line 30 (RULING.md, point 8 and its edit list). "It" becomes "The route" because LD01 puts two sentences between it and its noun.',
    },
    {
        'id': 'LD03',
        'ruling': 'LR467 (1) point 1, (2) and (6)',
        'file': F,
        'old': 'and no attack beyond 1 L can hit without a mark.',
        'new': 'and no attack named on a lord\'s card can hit beyond 1 L without a mark, even when helpers carry it out; a regular helper that acts on its own plain card follows the regular rule, so its close strike or its shot has no ground mark and its wind-up is the warning (LR467 (1) point 1, (2) and (6)).',
        'note': 'Danger marks: a helper wolf\'s or hound\'s Cut-in reaches 1.50 L and has no ground mark for a regular (MW1 point 3), so "no attack beyond 1 L can hit without a mark" was no longer true of helpers (RULING-MARKS-WHO.md, MW6).',
    },
    {
        'id': 'LD04',
        'ruling': 'LR471 (11) point 1',
        'file': F,
        'old': 'leaving a 2.0 L gap at the center.',
        'new': 'leaving a 2.1 L gap at the center (LR471 (11) point 1).',
        'note': 'V3 Pike Wall: the gap 2.0 to 2.1 L, exact words (RULING-WIDTHS.md, WD11 point 1).',
    },
    {
        'id': 'LD05',
        'ruling': 'LR467 (1) point 3, (2) and (6)',
        'file': F,
        'old': 'Give the first-born eligible wolf the first marked Cut-in;',
        'new': 'Give the first-born eligible wolf the first Cut-in (LR467 (1) point 3, (2) and (6): no ground mark for a regular, the wind-up is the warning);',
        'note': 'Warden helpers: a regular\'s Cut-in has no ground mark, so "marked" goes (RULING-MARKS-WHO.md, MW1 point 3, MW2, MW6).',
    },
    {
        'id': 'LD06',
        'ruling': 'LR471 (11) point 6',
        'file': F,
        'old': 'In the last 1.25 L the strip becomes two 0.45 L tips with a 1.5 L notch between them.',
        'new': 'In the last 1.25 L the strip flares into a fork 2.4 L across: two 0.45 L tips with a 1.5 L notch between them (LR471 (11) point 6).',
        'note': 'W1 Antler Rush, Tell: the fork flares to 2.4 L, exact words (RULING-WIDTHS.md, WD11 point 6).',
    },
    {
        'id': 'LD07',
        'ruling': 'LR471 (11) point 6',
        'file': F,
        'old': 'If already in the marked terminal notch, ride on through while the raised tips pass outside it; never chase',
        'new': 'If already in the marked terminal notch, ride on through while the raised tips pass outside it; it is a tight gap, not the counted way out, so never plan on it (LR471 (11) point 6); never chase',
        'note': 'W1 Antler Rush, Rider answer: exact words (RULING-WIDTHS.md, WD11 point 6).',
    },
    {
        'id': 'LD08',
        'ruling': 'LR471 (11) point 7',
        'file': F,
        'old': 'or ride inside the hook radius if already close and the body leaves a legal route. The inner pocket stays harmless.',
        'new': 'or, if already close, ride in under the hook and on past the lord if the body leaves a legal route. The inner pocket stays harmless, but it is a tight gap and not the counted way out (LR471 (11) point 7).',
        'note': 'W2 Crooked Axe, Rider answer: the checker\'s sentence, exact words (RULING-WIDTHS.md, WD11 point 7).',
    },
    {
        'id': 'LD09',
        'ruling': 'LR471 (11) point 8',
        'file': F,
        'old': 'From 3.1 L outward the notch between the branches provides more than 1.5 L of clear width;',
        'new': 'From 3.8 L outward the notch between the branches provides at least 2.1 L of clear width (LR471 (11) point 8);',
        'note': 'W6 Crown in the Oak: exact words (RULING-WIDTHS.md, WD11 point 8).',
    },
    {
        'id': 'LD10',
        'ruling': 'LR471 (11) point 9',
        'file': F,
        'old': 'Leave a reachable crescent-shaped dry pocket between the arcs or a legal exterior route.',
        'new': 'The two arcs turn away from each other. Leave a legal exterior route, or a reachable part of the dry pocket between the arcs that is at least 2.1 L wide (from 4.8 L past the flukes; LR471 (11) point 9).',
        'note': 'B4 Undertow Mooring, When: exact words; the citation is set inside the ruling\'s own brackets (RULING-WIDTHS.md, WD11 point 9).',
    },
    {
        'id': 'LD11',
        'ruling': 'LR471 (11) point 9',
        'file': F,
        'old': 'Step into the crescent pocket beyond the shared start or cut outside the nearer curve.',
        'new': 'Cut outside the nearer curve, or step into the crescent pocket where it has opened wide, from 4.8 L past the shared start (LR471 (11) point 9).',
        'note': 'B4 Undertow Mooring, Rider answer: exact words (RULING-WIDTHS.md, WD11 point 9).',
    },
    {
        'id': 'LD12',
        'ruling': 'LR471 (11) point 10',
        'file': F,
        'old': 'selecting the nearest legal axis.',
        'new': 'selecting the nearest legal axis; the notch counts as the way out only from 1.75 L from the seal outward (LR471 (11) point 10).',
        'note': 'B5 The Toll Returns: exact words (RULING-WIDTHS.md, WD11 point 10).',
    },
    {
        'id': 'LD13',
        'ruling': 'LR471 (11) point 13',
        'file': F,
        'old': 'a 1.0 L crossbar spans up to 3 L on either side of its far end, perpendicular to the stem.',
        'new': 'a 1.0 L crossbar, centred on the stem\'s far end, spans up to 3 L on either side of it, perpendicular to the stem (LR471 (11) point 13).',
        'note': 'B6 Empty Basin: the crossbar is read as centred on the stem\'s far end, as the checker took it (RULING-WIDTHS.md, WD11 point 13). The ruling gives the sense; the words are mine.',
    },
    {
        'id': 'LD14',
        'ruling': 'LR471 (14) point 8',
        'file': F,
        'old': 'Use the unfilled side of the stem or behind the seal as the verified escape.',
        'new': 'Use the unfilled side of the stem or behind the seal as the verified escape. Round the crossbar\'s end the way out has 0.105 L to spare (MEASURED by the lords checker, ' + REPORT + '); a change to this card is checked against the widths again (LR471 (14) point 8).',
        'note': 'B6 Empty Basin: the margin nobody may shave, one sentence at the end of When (RULING-WIDTHS.md, WD14 point 8; the report\'s place in the repo is from WD14 point 1).',
    },
    {
        'id': 'LD15',
        'ruling': 'LR471 (11) point 2',
        'file': F,
        'old': 'Keep 1.8 L unfilled between inner edges.',
        'new': 'Keep 2.1 L unfilled between inner edges (LR471 (11) point 2).',
        'note': 'D1 Twin Pillar Sight: the seam 1.8 to 2.1 L, exact words (RULING-WIDTHS.md, WD11 point 2).',
    },
    {
        'id': 'LD16',
        'ruling': 'LR471 (11) point 13',
        'file': F,
        'old': 'Each 1.0 L band extends across the arena at a different diagonal, 90 degrees apart.',
        'new': 'Each 1.0 L band extends across the arena at a different diagonal, 90 degrees apart. A wedge counts as the way out only from 2.2 L from the crossing outward (LR471 (11) point 13).',
        'note': 'D5 Crossed Horizons: stated for the build, no change of size (RULING-WIDTHS.md, WD11 point 13). Worded after point 10\'s sentence for B5.',
    },
    {
        'id': 'LD17',
        'ruling': 'LR471 (11) point 4',
        'file': F,
        'old': 'Mark two 1 L radius disks across the rider\'s travel line at offsets of 2.4 L.',
        'new': 'Mark two 1 L radius disks on a line across the rider\'s travel line, one each side, each centre 2.4 L from the locked point (LR471 (11) point 4).',
        'note': 'D6 The Two Sand Glasses: the checker\'s wording, exact words (RULING-WIDTHS.md, WD11 point 4).',
    },
    {
        'id': 'LD18',
        'ruling': 'LR471 (14) point 8',
        'file': F,
        'old': 'choose only a layout with a reachable shared intersection or a validated route during the harmless pivot.',
        'new': 'choose only a layout with a reachable shared intersection or a validated route during the harmless pivot. The corridor and the intersection are exactly 2.1 L, with no margin (MEASURED by the lords checker, ' + REPORT + '); a change to this card is checked against the widths again (LR471 (14) point 8).',
        'note': 'D7 Pillars of the Last Door: the margin nobody may shave, one sentence at the end of When (RULING-WIDTHS.md, WD14 point 8).',
    },
    {
        'id': 'LD19',
        'ruling': 'LR471 (11) point 13',
        'file': F,
        'old': 'The near points stand 1.8 L apart.',
        'new': 'The near points stand 1.8 L apart, centre to centre; the space between the cuts counts as the way out only from about 2.3 L along them outward (LR471 (11) point 13).',
        'note': 'F4 Low Diamonds: "centre to centre" is the ruling\'s exact change; the second sentence states where the counted floor starts (RULING-WIDTHS.md, WD11 point 13, second and last items). The lead picked the card\'s own reading, the first cut straight, and gave the sentence (LEAD-ANSWERS.md, A3 point 2).',
    },
    {
        'id': 'LD20',
        'ruling': 'LR471 (14) point 8',
        'file': F,
        'old': 'split at radius 4.05 L and extending to the 6.25 L rim.',
        'new': 'split at radius 4.05 L and extending to the 6.25 L rim. The wedge has 0.09 L to spare (MEASURED by the lords checker, ' + REPORT + '); a change to this card is checked against the widths again (LR471 (14) point 8).',
        'note': 'F7 Crown of Rime: the margin nobody may shave, one sentence at the end of When (RULING-WIDTHS.md, WD14 point 8).',
    },
    {
        'id': 'LD21',
        'ruling': 'LR471 (11) point 3',
        'file': F,
        'old': 'one 2.3 L along their travel line. Second group is two matching rings 2.3 L at right angles to that line, one each side of the locked point.',
        'new': 'one 2.85 L along their travel line. Second group is two matching rings 2.85 L at right angles to that line, one each side of the locked point (LR471 (11) point 3: both offsets).',
        'note': 'A5 Ember Litany: both "2.3 L" become "2.85 L" (RULING-WIDTHS.md, WD11 point 3). One citation for the two sentences.',
    },
    {
        'id': 'LD22',
        'ruling': 'LR471 (11) point 5',
        'file': F,
        'old': 'radius 2.4 L and band width 0.65 L.',
        'new': 'centre-line radius 2.4 L and band width 0.65 L (LR471 (11) point 5).',
        'note': 'G3 Bad Ground for Dancing: exact words (RULING-WIDTHS.md, WD11 point 5).',
    },
    {
        'id': 'LD23',
        'ruling': 'LR471 (11) point 11',
        'file': F,
        'old': 'Rotate to keep a reachable clear seam through both.',
        'new': 'Rotate to keep a reachable clear seam through both; the 35-degree seam counts only from 3.5 L from the rosette outward, the 105-degree seam along its whole length (LR471 (11) point 11).',
        'note': 'G8 Last Court: exact words (RULING-WIDTHS.md, WD11 point 11).',
    },
    {
        'id': 'LD24',
        'ruling': 'LR471 (11) point 13',
        'file': F,
        'old': 'In Phase III rotate the full cross 45 degrees around the same center; never rotate after the tell starts.',
        'new': 'In Phase III rotate the full cross 45 degrees around the same center; never rotate after the tell starts. A blank quadrant counts as the way out only from 2.1 L from the centre outward (LR471 (11) point 13).',
        'note': 'R2 Divide the Terrace: stated for the build, no change of size (RULING-WIDTHS.md, WD11 point 13). Worded after point 10\'s sentence for B5. This 2.1 L is a distance from the centre, not a gap.',
    },
    {
        'id': 'LD25',
        'ruling': 'LR471 (2) points 2, 3 and 4',
        'file': F,
        'old': 'Mark the first opposite pair and outline the later opposite pair with separate dashes.',
        'new': 'Mark the first opposite pair and outline the later opposite pair with separate dashes. The later pair is a preview (`mark_state` = `preview`) until the first pair has struck: its outline alone, at the footprint it will have when live, with no wash, no solid edge and no front, so it does not close floor on the first beat (LR471 (2) point 2). The first gaps, the floor under that preview, are the way out of the first beat, and they count from the refuge edge outward (LR471 (2) points 3 and 4).',
        'note': 'R6 First Light, When: what a preview is and that the card names the previewed floor as the way out (RULING-WIDTHS.md, WD2 points 2 to 4 and the new setting name). No dash size and no dash setting is named here (task file).',
    },
    {
        'id': 'LD26',
        'ruling': 'LR471 (2); LR471 (14) point 7',
        'file': F,
        'old': 'The second pair starts filling only after the first has resolved.',
        'new': 'The second pair starts filling only after the first has resolved. UNKNOWN until it is drawn: whether dashes at the grown footprint, lying 0.94 L inside the first pair\'s wash along each edge, read cleanly; it is judged on R6\'s own sheet before the build (LR471 (2)).',
        'note': 'R6 First Light, Tell: the UNKNOWN the ruling itself states, in its words (RULING-WIDTHS.md, WD2 "Why", and WD14 point 7 last item).',
    },
    {
        'id': 'LD27',
        'ruling': 'LR333 point 3',
        'file': F,
        'old': 'Mark the same world-space footprint that the active area will traverse.',
        'new': 'Mark the world-space footprint that the active area will traverse, painted grown outward by `mark_paint_outset_L` on every side (LR333 point 3).',
        'note': 'Targeting, line 28: the paint lies outside the hit shape. The lead\'s exact words (LEAD-ANSWERS.md, A3 point 3; RULING.md, point 3).',
    },
    {
        'id': 'LD28',
        'ruling': 'LR333 point 3',
        'file': F,
        'old': 'all inside the footprint;',
        'new': 'all inside the painted footprint (LR333 point 3);',
        'note': 'Danger marks, line 31: which footprint the edges and fill lie inside. The lead\'s exact words (LEAD-ANSWERS.md, A3 point 3; RULING.md, point 3).',
    },
    {
        'id': 'LD29',
        'ruling': 'LR333 points 3 and 4',
        'file': F,
        'old': 'the mark matches the hit boundary,',
        'new': 'the painted mark lies `mark_paint_outset_L` outside the hit boundary all round, so a hit lands only with the rider\'s ground point inside the paint (LR333 points 3 and 4),',
        'note': 'Play review, line 867: what the reviewer confirms about mark and hit. The lead\'s exact words (LEAD-ANSWERS.md, A3 point 3; RULING.md, points 3 and 4).',
    },
    {
        'id': 'LD30',
        'ruling': 'LR471 (1) point 4',
        'file': F,
        'old': 'nothing bubbles in the safe pocket.',
        'new': 'nothing bubbles in the dry pocket.',
        'note': 'B4 Undertow Mooring, Tell, line 253: a pocket that counts only from 4.8 L may not be called safe. The lead\'s exact words, which carry no citation (LEAD-ANSWERS.md, A3 point 4; RULING-WIDTHS.md, WD1 point 4).',
    },
]


def find_all(text, sub):
    out, i = [], text.find(sub)
    while i != -1:
        out.append(i)
        i = text.find(sub, i + 1)
    return out


def show(e, why):
    print('PROBLEM %s (%s) in %s: %s' % (e['id'], e['ruling'], e['file'], why))
    print('  old: ' + e['old'])
    print('  new: ' + e['new'])


def state_of_file(text, edits):
    """Return ('done', None), ('pending', spans) or ('bad', None) after printing the edits at fault."""
    # After the edits: every new stands exactly once and no old stands outside a new.
    new_spans, all_new = [], True
    for e in edits:
        p = find_all(text, e['new'])
        if len(p) != 1:
            all_new = False
        new_spans += [(i, i + len(e['new'])) for i in p]
    if all_new:
        left = [e for e in edits
                if any(not any(s <= i and i + len(e['old']) <= t for s, t in new_spans)
                       for i in find_all(text, e['old']))]
        if not left:
            return 'done', None
        for e in left:
            show(e, 'every new is in place, but this old still stands outside it')
        return 'bad', None
    # Before the edits: every old stands exactly once and none overlaps another.
    ok, spans = True, []
    for e in edits:
        p = find_all(text, e['old'])
        if len(p) != 1:
            show(e, 'old occurs %d times (must be exactly 1)' % len(p))
            ok = False
        else:
            spans.append((p[0], p[0] + len(e['old']), e))
    spans.sort(key=lambda x: x[0])
    for x, y in zip(spans, spans[1:]):
        if x[1] > y[0]:
            show(y[2], 'its old overlaps the old of %s' % x[2]['id'])
            ok = False
    return ('pending', spans) if ok else ('bad', None)


def md_cell(s, n):
    s = s[:n] + (' ...' if len(s) > n else '')
    return s.replace('|', '\\|').replace('\n', ' ')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True, help='copy of the repo')
    ap.add_argument('--check-only', action='store_true', help='change nothing, print what it would do')
    a = ap.parse_args()
    here = os.path.dirname(os.path.abspath(__file__))

    ids = [e['id'] for e in EDITS]
    assert len(ids) == len(set(ids)), 'edit ids must differ'
    for e in EDITS:
        assert e['old'] != e['new'] and e['old'] and e['note'] and e['ruling'], e['id']

    with open(os.path.join(here, 'edits.json'), 'w', encoding='utf-8') as f:
        json.dump(EDITS, f, indent=1, ensure_ascii=False)
        f.write('\n')

    files = []
    for e in EDITS:
        if e['file'] not in files:
            files.append(e['file'])

    plan = {}
    bad = False
    for rel in files:
        path = os.path.join(a.root, rel)
        if not os.path.isfile(path):
            print('PROBLEM: no file %s' % path)
            bad = True
            continue
        with open(path, encoding='utf-8', newline='') as f:
            text = f.read()
        edits = [e for e in EDITS if e['file'] == rel]
        st, spans = state_of_file(text, edits)
        if st == 'bad':
            bad = True
        plan[rel] = (path, text, edits, st, spans)

    if bad:
        print('NOTHING CHANGED in any file. Exit 1.')
        return 1
    states = set(v[3] for v in plan.values())
    if len(states) > 1:
        print('PROBLEM: some files are before the edits and some after: ' +
              ', '.join('%s is %s' % (k, v[3]) for k, v in plan.items()))
        print('NOTHING CHANGED in any file. Exit 1.')
        return 1

    if states == {'done'}:
        for rel, (path, text, edits, st, spans) in plan.items():
            n = text.count('\n')
            print('%s: 0 edits applied; all %d new strings in place, all old strings gone; lines %d before, %d after'
                  % (rel, len(edits), n, n))
        print('Second run: nothing to do, nothing changed. Exit 0.')
        return 0

    rows = []
    for rel, (path, text, edits, st, spans) in plan.items():
        out, last = [], 0
        for s, t, e in spans:
            out.append(text[last:s])
            out.append(e['new'])
            last = t
            rows.append((e, text.count('\n', 0, s) + 1))
        out.append(text[last:])
        new_text = ''.join(out)
        before, after = text.count('\n'), new_text.count('\n')
        if a.check_only:
            print('%s: %d edits would be applied (each old found exactly once, none overlapping); lines %d before, %d after'
                  % (rel, len(edits), before, after))
        else:
            with open(path, 'w', encoding='utf-8', newline='') as f:
                f.write(new_text)
            print('%s: %d edits applied; lines %d before, %d after' % (rel, len(edits), before, after))

    rows.sort(key=lambda r: r[0]['id'])
    with open(os.path.join(here, 'EDITS.md'), 'w', encoding='utf-8') as f:
        f.write('# Edits of lords_integrator (%d edits, %d file)\n\n' % (len(EDITS), len(files)))
        f.write('Written by `apply.py`. Line = the line of `old` in the base copy (origin/main). '
                'Old is cut at 160 letters and new at 240; the whole strings are in `edits.json`.\n\n')
        f.write('| id | ruling | file and line | old | new |\n|---|---|---|---|---|\n')
        for e, line in rows:
            f.write('| %s | %s | `%s` %d | %s | %s |\n'
                    % (e['id'], e['ruling'], e['file'], line, md_cell(e['old'], 160), md_cell(e['new'], 240)))
    if a.check_only:
        print('Check only: nothing changed. Exit 0.')
    else:
        print('Applied %d edits in %d file. Exit 0.' % (len(EDITS), len(files)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
