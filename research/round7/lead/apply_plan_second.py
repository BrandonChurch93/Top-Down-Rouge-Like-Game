#!/usr/bin/env python3
from pathlib import Path
def sub(text, old, new, count=1, where=''):
    assert text.count(old) == count, f'{where}: found {text.count(old)} of {old[:70]!r}'
    return text.replace(old, new)

p = Path('PLAN.md'); s = p.read_text()

# the report section: add the tenth landing, and that his words came after
s = sub(s, "No new words of Brandon's. His last message is the one of about 5:41 PM MT, Nov 29, above.\n\nWhat was reported (the reference chat's mail to Project Planner, and its ninth landing, commit `fe0717e`, 11:57 PM MT):\n\n- 717 of 842 entries landed (STATED, its commit message). 1,041 pictures are shown: 878 as passes and 163 with a fault written on them (MEASURED by Project Planner from `references/drafts/round-6/LANDED.json`).\n- Seven questions to Project Planner, and the statement that after Round 6 lands the run waits on Project Planner's direction.\n",
 "This section holds no words of Brandon's. His next message came at about 12:30 AM MT, Nov 30, and is the section below.\n\nWhat was reported (the reference chat's mail to Project Planner, its ninth landing, commit `fe0717e`, 11:57 PM MT, and its tenth, commit `f53341f`, 12:25 AM MT, Nov 30):\n\n- At the ninth landing 717 of 842 entries had landed; at the tenth all 842 (STATED, its commit messages). At the tenth, 1,129 pictures are shown: 932 as passes and 197 with a fault written on them (MEASURED by Project Planner from `references/drafts/round-6/LANDED.json`).\n- Seven questions to Project Planner, and the statement that after Round 6 lands the run waits on Project Planner's direction.\n", where='report-head')
s = sub(s, "- Had each of the 135 pictures that stood as faults at the eighth landing opened and diagnosed by a helper",
           "- Had each of the 135 pictures that stood as faults at the eighth landing opened and diagnosed by a helper; all 135 still stand as faults at the tenth, and the 62 faults that are new since (55 screens and 7 attack pictures) are being diagnosed the same way. The 135 were diagnosed", where='report-135')
s = sub(s, "opened and diagnosed by a helper; all 135 still stand as faults at the tenth, and the 62 faults that are new since (55 screens and 7 attack pictures) are being diagnosed the same way. The 135 were diagnosed (`research/round7/reports/`, the folders `faults_*`).",
           "opened and diagnosed by a helper (`research/round7/reports/`, the folders `faults_*`). All 135 still stand as faults at the tenth landing, and the 62 faults that are new since (55 screens and 7 attack pictures) are being diagnosed the same way.", where='report-135b')

words = """## Brandon's words of about 12:30 AM MT, Nov 30, 2026

To Project Planner. His message, whole:

- "Just a heads up I am going to sleep. Keep working with the rogue light game chat any decisions that come up? Let’s go with your best recommendation. Just make sure you actually think it through and make the right decision. Remember the easiest fastest option isn’t always the best. We really need to think what’s going to give the user the funnest best experience and the highest quality." [rogue light = roguelite]
- "Keep working until this project is finished!"

Settled by these words, read as below:

- While he sleeps, Project Planner keeps working with the reference chat, and the work does not stop to wait for him.
- A decision that comes up is made on Project Planner's best recommendation. It is thought through, and the measure is what gives the player the most fun, the best experience and the highest quality; the easiest or fastest way is not the measure.

Readings (Project Planner's, not his words):

- "the rogue light game chat" is read as the reference chat.
- "any decisions that come up" is read as every decision the reference and plan work needs in order to go on. Project Planner makes each one, writes it in `game-plan/LEAD-RULINGS.md` with its reason and what the competitors do, and marks it as made under these words. Each stays Project Planner's and his to change. It is not read as his approval of any picture: his words of about 4:43 PM MT, Nov 27 stand ("we have to get reference photos on the visuals before we approve them"), so what is decided is drawn and shown to him.
- "this project" and "finished" are read as the reference and plan work: every screen, land, enemy, mount, cosmetic, weapon and attack brought to a final view (his words of about 5:20 PM MT, Nov 28: "so we get finalize views of whatever everything is actually going to look like"). It is not read as a start of the build. His correction of about 6:13 PM MT, Nov 27 stands: no kit is written and no build chat is started until he says so.
- The words set no date, no length, no number of rounds and no budget. No ElevenLabs credit is spent under them.
- Not decided under these words, because each needs his own word or reaches outside the reference work: the name of the GitHub repo, the reference chat's title, the quality clock, the final resolution, the ElevenLabs number, the review stops, what is cut, the store release, what the first build contains, the ending's words and the names in the credits.

What Project Planner does with it:

- Tells the reference chat that he is asleep, that questions go to Project Planner, and that it does not stop on a question: it mails the question and goes on with other work.
- Decides, one by one and with the pictures open, the points the work needs: the ground view, the White Hart's picture, the typeface, how the screens are made final, and what the second pass on Round 6 draws. Each is written as a ruling from LR231 on.
- Leaves him one summary of what was decided, with the pictures that need his eye.

"""
s = sub(s, "## Open, for Brandon\n\nBrought up to date on Nov 30, 2026, after the reference chat's report on Round 6 and rulings LR222 to LR230 (the section above).",
           words + "## Open, for Brandon\n\nBrought up to date on Nov 30, 2026, after the reference chat's report on Round 6, rulings LR222 to LR230 and his words of about 12:30 AM MT (the two sections above).", where='open-head2')

s = sub(s, "What only he can decide:\n\n- Round 6, once he has seen it.",
           "What only he can decide. Under his words of about 12:30 AM MT, Nov 30, a point on this list that the reference work needs is decided by Project Planner on its best recommendation, written as a ruling and shown to him; the line then says so. It stays his to change:\n\n- Round 6, once he has seen it.", where='open-lead')
s = sub(s, "He has never been shown the two side by side: the reference chat makes one pair, the same moment of a run flat and tilted, and no floor is drawn for the game until he has answered.",
           "He has never been shown the two side by side: the reference chat makes one pair, the same moment of a run flat and tilted. Project Planner decides with the pair open (his words of about 12:30 AM MT, Nov 30), and he is shown the pair.", where='open-ground')
s = sub(s, "Until he picks, `MO15-1` stays the picture in the plan.", "Project Planner decides with both open (his words of about 12:30 AM MT, Nov 30), and he is shown both; until that ruling, `MO15-1` stays the picture in the plan.", where='open-hart')
s = sub(s, "runner-up Noto Serif Bold with Noto Sans. He has not seen the boards.", "runner-up Noto Serif Bold with Noto Sans. He has not seen the boards. Project Planner decides after one composed screen in each pair is set beside the painted one (his words of about 12:30 AM MT, Nov 30), and he is shown the boards.", where='open-type')
s = sub(s, "It holds on Nov 30, 2026: he has sent no message since, and nothing in rulings LR222 to LR230 is a limit of his.",
           "It holds on Nov 30, 2026: his words of about 12:30 AM MT state none, and nothing in rulings LR222 to LR230 is a limit of his.", where='limits2')
p.write_text(s)

p = Path('game-plan/LEAD-RULINGS.md'); s = p.read_text()
s = sub(s, "Its ninth landing (commit `fe0717e`, 11:57 PM MT) holds 717 of 842 entries (STATED, its commit message) and shows 1,041 pictures, 878 as passes and 163 with a fault written on them (MEASURED by Project Planner from `references/drafts/round-6/LANDED.json`).",
           "Its ninth landing (commit `fe0717e`, 11:57 PM MT) held 717 of 842 entries and its tenth (commit `f53341f`, 12:25 AM MT, Nov 30) all 842 (STATED, its commit messages). The tenth shows 1,129 pictures, 932 as passes and 197 with a fault written on them (MEASURED by Project Planner from `references/drafts/round-6/LANDED.json`).", where='lr-intro')
s = sub(s, "Brandon has not seen these rulings. Every one is a PROPOSAL of Project Planner's and his to change; none is a limit of his.",
           "Brandon has not seen these rulings. Every one is a PROPOSAL of Project Planner's and his to change; none is a limit of his. They were written before his words of about 12:30 AM MT, Nov 30 (`PLAN.md`); rulings made under those words start at LR231 and say so.", where='lr-intro2')
p.write_text(s)
print('ok')
