#!/usr/bin/env python3
from pathlib import Path
import shutil
def sub(text, old, new, count=1, where=''):
    assert text.count(old) == count, f'{where}: found {text.count(old)} of {old[:70]!r}'
    return text.replace(old, new)

p = Path('PLAN.md'); s = p.read_text()

section = """## The reference chat's report on Round 6, Nov 29, 2026, 11:50 PM MT

No new words of Brandon's. His last message is the one of about 5:41 PM MT, Nov 29, above.

What was reported (the reference chat's mail to Project Planner, and its ninth landing, commit `fe0717e`, 11:57 PM MT):

- 717 of 842 entries landed (STATED, its commit message). 1,041 pictures are shown: 878 as passes and 163 with a fault written on them (MEASURED by Project Planner from `references/drafts/round-6/LANDED.json`).
- Seven questions to Project Planner, and the statement that after Round 6 lands the run waits on Project Planner's direction.

What Project Planner did with it, on Nov 30, 2026 (every point a PROPOSAL of Project Planner's; Brandon has seen none of it and chose none of it):

- Had each of the 135 pictures that stood as faults at the eighth landing opened and diagnosed by a helper (`research/round7/reports/`, the folders `faults_*`). Of the 135, 72 were faults of the tests and the entries, which Project Planner wrote: 36 where the test was wrong, 21 a miss by a hair that reads right at game size, 15 where the entry asked for something the plan contradicts. 62 were wrong pictures made by a way that could not do the job. 1 would likely pass on a further take (MEASURED by Project Planner from the eight `faults.jsonl` files).
- Answered the seven questions as rulings LR222 to LR228, and wrote LR229 (tests are proved before use and carry a tolerance; no third try the same way) and LR230 (the ground view), in `game-plan/LEAD-RULINGS.md`, `Rulings of Nov 30, 2026, on the Round 6 run`.
- Corrected three tools: `research/round6/tools/stag_coat.py`, `mount_proof.py`, and the new `six_place.py`.
- Put the reference chat back to work at once on what needs no picture generator, as his words of about 5:41 PM MT, Nov 29 ask; a second pass on the pictures still at fault follows.

"""
anchor = "## Open, for Brandon\n\nBrought up to date on Nov 29, 2026, after his four messages of that day (the sections above) and after rulings LR95 to LR221 were written. Before that it was brought up to date at about 9:11 PM MT, Nov 28, 2026, after the game plan was written."
s = sub(s, anchor, section + "## Open, for Brandon\n\nBrought up to date on Nov 30, 2026, after the reference chat's report on Round 6 and rulings LR222 to LR230 (the section above). Before that it was brought up to date on Nov 29, 2026, after his four messages of that day and after rulings LR95 to LR221 were written, and at about 9:11 PM MT, Nov 28, 2026, after the game plan was written.", where='open-head')

old = "- Round 6, once he has seen it. Every detail of it is Project Planner's (LR95 to LR221) and his to change.\n"
new = old + (
"- The ground view: flat or tilted. The plan's numbers and both mark tools are flat to the screen, and so are Vampire Survivors and Survivor.io (MEASURED on store screenshots, Nov 30, 2026; LR230). The land paintings LA1 to LA8 and the first run screens show the paving tilted, and of those screens he said at about 12:50 PM MT, Nov 28: \"The first views look really good\". The working rule of Project Planner is flat (LR230). He has never been shown the two side by side: the reference chat makes one pair, the same moment of a run flat and tilted, and no floor is drawn for the game until he has answered.\n"
"- The White Hart's picture: the first take `MO15-1` or the second take `MO16-1`. Both meet the six mutation places as now worded, and the second take's outline score is a tie with its line (LR225). Until he picks, `MO15-1` stays the picture in the plan.\n"
"- The typeface. The lettering on the painted kit `UI17-1` was made by the picture generator; the game needs real font files. A helper measured the painted lettering and set four pairs of open-licence faces beside it (`research/round7/reports/typeface_judge/notes.md`). PROPOSAL of Project Planner: Vollkorn Bold for headings, buttons and numbers, with Noto Sans for small text; runner-up Noto Serif Bold with Noto Sans. He has not seen the boards.\n")
s = sub(s, old, new, where='open-items')

s = sub(s, "- The ninth mount: the White Hart, `MO15-1`, with one second take (LR111 to LR117).",
        "- The ninth mount: the White Hart, `MO15-1`, with one second take (LR111 to LR117). The second take is drawn (`MO16-1`); which of the two is the picture is open, in the list above (LR225).", where='ninth')
s = sub(s, "That holds on Nov 29, 2026: his four messages of that day state none, and nothing in rulings LR95 to LR221 or in Round 6 is a limit of his.",
        "That holds on Nov 29, 2026: his four messages of that day state none, and nothing in rulings LR95 to LR221 or in Round 6 is a limit of his. It holds on Nov 30, 2026: he has sent no message since, and nothing in rulings LR222 to LR230 is a limit of his.", where='limits')
p.write_text(s)

# ---------- research/round7/reports: the helpers' notes and data, text only ----------
src = Path('/home/user/workspace/dk_decisions/round7'); dst = Path('research/round7/reports'); dst.mkdir(parents=True, exist_ok=True)
folders = ['danger_inherit_judge','kept_controls_judge','stag_coat_judge','white_hart_judge','floor_join_judge','mark_edge_judge','ui86_judge','ground_view_judge','typeface_judge',
           'faults_bodies_a','faults_bodies_b','faults_bodies_c','faults_plates','faults_screens_a','faults_screens_b','faults_strips_a','faults_strips_b',
           'undrawn_inventory_a','undrawn_inventory_b','plan_gaps_reader_a','plan_gaps_reader_b','working_picks_reader_a','working_picks_reader_b']
ext = {'.md','.jsonl','.json','.txt','.py','.csv'}
n = 0; size = 0
for f in folders:
    for q in sorted((src/f).rglob('*')):
        if not q.is_file() or q.suffix not in ext: continue
        rel = q.relative_to(src)
        if 'fonts' in rel.parts or '__pycache__' in rel.parts: continue
        if q.stat().st_size > 420_000: continue
        if q.name.endswith('-OFL.txt') or q.name == 'SHA256.txt': continue
        out = dst/rel; out.parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(q, out); n += 1; size += q.stat().st_size
for name in ['BRIEF.md','TRIAGE.md']:
    shutil.copyfile(src/name, Path('research/round7')/name); n += 1
(Path('research/round7')/'slices').mkdir(exist_ok=True)
for q in sorted((src/'slices').glob('*.txt')):
    shutil.copyfile(q, Path('research/round7/slices')/q.name); n += 1
print(n, 'files copied,', size, 'bytes in reports')
