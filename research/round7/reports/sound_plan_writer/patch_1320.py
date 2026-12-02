#!/usr/bin/env python3
"""patch_1320.py: ruling SND-17 of Project Planner (1:07 PM), points 2 and 3. Run once after patch_1315.py.
2. The task sheet of Project Planner is cited by its place in the repo, with the words of its point 7.
SND-18 (1:19 PM): the words of section 2 and the count of 11.2 point 9, as Project Planner gives them.
3. The plan was read in a trial copy; the plan as pushed is commit 5cf695e2. Every line number of the plan is
   mended: in SOUND.md by hand below (each checked by script against the new copy), in the map (coverage.tsv,
   column plan_ref) by build.py from src/plan_lines.tsv, which planmap.py makes from the two copies."""
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)

patch('render.py', [
("os.environ.get('PLAN_MD', '/tmp/lead_cite/tree/PLAN.md')", "os.environ.get('PLAN_MD', '/tmp/plan_5cf695e2/PLAN.md')"),
])

# build.py: the line numbers of the plan in the map
patch('build.py', [
("    write_tsv(os.path.join(HERE, 'coverage.tsv'),\n",
 "    mend_plan_lines(cov, lint)\n    write_tsv(os.path.join(HERE, 'coverage.tsv'),\n"),
("\n\ndef write_group_b_items():",
 '''

def mend_plan_lines(cov, lint):
    """The readers read the plan in a trial copy; the plan as pushed is commit 5cf695e2 (Project Planner, SND-17).
    src/plan_lines.tsv (made by planmap.py) says where each line of a file that differs stands now. Every line
    number in plan_ref that belongs to such a file is mended here; the readers' own sheets are not touched.
    A line number belongs to the file named last before it in the cell. The log is PLAN-LINES.tsv."""
    p = os.path.join(HERE, 'src', 'plan_lines.tsv')
    if not os.path.exists(p):
        return
    table = {}
    for r in read_tsv(p):
        table.setdefault(os.path.basename(r['file']) if not r['file'].endswith('README.md') else r['file'], {})[int(r['old_line'])] = (int(r['new_line']), r['what'])
    log = []
    tok = re.compile(r'([A-Za-z0-9_./-]*[A-Za-z0-9_-]+\\.(?:md|txt|json|py|tsv))|(\\blines? )(\\d+(?:(?:, | to | and | or |-)\\d+)*)')
    for c in cov:
        if '5cf695e2' in c['note']:
            continue    # put on the map from the plan as pushed: its lines are the new ones already
        cur = [None]
        def sub(m):
            if m.group(1):
                f = m.group(1)
                cur[0] = f if f.endswith('README.md') else os.path.basename(f)
                return m.group(0)
            t = table.get(cur[0])
            if not t:
                return m.group(0)
            def one(n):
                old = int(n.group(0))
                if old not in t:
                    return n.group(0)
                new, what = t[old]
                log.append({'thing': c['thing'][:80], 'reader_row': c['reader_row'], 'file': cur[0], 'old_line': old, 'new_line': new, 'what': what})
                return str(new)
            return m.group(2) + re.sub(r'\\d+', one, m.group(3))
        c['plan_ref'] = tok.sub(sub, c['plan_ref'])
    write_tsv(os.path.join(HERE, 'PLAN-LINES.tsv'), ['thing', 'reader_row', 'file', 'old_line', 'new_line', 'what'], log)
    for x in log:
        if x['what'] == 'gone or rewritten':
            lint.append('PLAN  %s: %s line %d is gone or rewritten at 5cf695e2 (%s)' % (x['reader_row'], x['file'], x['old_line'], x['thing']))


def write_group_b_items():'''),
])

# the frame
patch('SOUND.frame.md', [
# point 2
("- PROPOSAL of Project Planner (Dec 2, his task sheet for the two checkers, point 7): every loop is generated",
 "- PROPOSAL of Project Planner (Dec 2, 2026; `research/round7/lead/sound/CHECK-TASK.md`, point 7: `every loop is marked as a loop and is at least 4 s long`): every loop is generated"),
# point 3: the commit, said once
("The record of how this list was built is in `research/round7/reports/sound_plan_writer/`.",
 "The record of how this list was built is in `research/round7/reports/sound_plan_writer/`. The words and the line numbers of the plan in this file were checked against the plan at commit 5cf695e2."),
# lines that moved
("(`rulings/LR513.md`, line 93; `STORES.md`, lines 161 and 348)", "(`rulings/LR513.md`, line 103; `STORES.md`, lines 171 and 359)"),
("(`GAME-PLAN-systems.md`, line 758, row D49)", "(`GAME-PLAN-systems.md`, line 777, row D49)"),
("(`GAME-PLAN-text.md`, lines 612 and 613;", "(`GAME-PLAN-text.md`, lines 642 and 643;"),
# words that are gone
("The plan's own line on what is needed before the build kit is written (STATED, `PLAN.md`): `The ElevenLabs credit budget as a number, after he has read the documented sound list, or none.` This file is that list.",
 "The plan's own line under `Needed before the build kit is written:` (STATED, `PLAN.md` at commit 5cf695e2): `The ElevenLabs credit budget as a number.` and `The number is his to state after he has read it; until then no credit is spent, not even for a test.` This file is that list and that proposal."),
# the count of 11.2 point 9, now of the plan as pushed (SND-18 point 2); plan_points.py makes it
("MEASURED: 10 files of the plan point to that file name, so the name is the plan's to change, not this list's.",
 "MEASURED: 5 files of the plan at commit 5cf695e2 (`PLAN.md`, `README.md` and the folder `game-plan/`) point to that file name, so the name is the plan's to change, not this list's."),
])
