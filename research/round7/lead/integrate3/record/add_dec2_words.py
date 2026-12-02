#!/usr/bin/env python3
"""add_dec2_words.py : bring the lead's unfilled list of the record's edits up to date for Brandon's words of
10:48 AM and 10:49 AM MT, Dec 2, 2026 (BRANDON-WORDS-DEC2-CLOCK-KIT-SOUND.md), and for the sound plan (game-plan/SOUND.md).

Reads edits.unfilled.before-dec2-words.json (the list as it stood, 32 edits; made by this script on its first run),
writes edits.unfilled.json. Changes nine edits in place (P15 P16 P23 S11 G13 S17 G18 R08 P25) and adds seven (P26 P27 S19 S20 S21 G20 G21): 39 edits. Every replaced string must stand exactly
once in the edit it is replaced in; the script stops otherwise. Run again: same result (it always starts from the copy).
"""
import json, os, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'edits.unfilled.before-dec2-words.json')
DST = os.path.join(HERE, 'edits.unfilled.json')
if not os.path.exists(SRC):
    shutil.copy2(DST, SRC)
E = json.load(open(SRC, encoding='utf-8'))
assert len(E) == 32, len(E)
by = {e['id']: e for e in E}


def rep(eid, old, new, field='new'):
    e = by[eid]
    assert e[field].count(old) == 1, (eid, e[field].count(old), old[:60])
    e[field] = e[field].replace(old, new)


SECTION = '''## Brandon's words of 10:48 AM and 10:49 AM MT, Dec 2, 2026

To Project Planner. His two messages, whole, with his spelling as `research/round7/lead/integrate3/BRANDON-WORDS-DEC2-CLOCK-KIT-SOUND.md` has it:

- "We can go for 36 hours on the quality clock. And yes, I've given you my go on the kid days ago and starting this afternoon sounds fine"
- "Yes, there will be an 11 labs budget on this that needs to be detailed in the plan the UI interactions, the actual sound of the game and various other things need to be accounted for enemies, attacks, affects, I mean really pretty much everything that a typical high-quality mobile game would have in it sound wise needs to be accounted for ours as well sorry I didn't make that clear. You need to analyze everything that we have here in the plan and put together a list of all the different sounds that will make and what those sound should sound like and propose a budget."

The first came at 10:48 AM MT and the second at 10:49 AM MT (the chat's own stamps). They answer the four things that the reply of 2:38 AM MT named (the section before this one).

Settled by these words, read as below:

- The quality clock is 36 hours.
- His go on the kit is given.
- A start of the build that afternoon is fine with him.
- There will be an ElevenLabs budget for this project, and it is detailed in the plan.
- The sound of the game is accounted for in full: the interface's interactions, the sound of the game itself, enemies, attacks and effects, everything a typical high-quality mobile game has in sound.
- Project Planner analyses everything in the plan, lists every sound the game makes and what each should sound like, and proposes a budget.

Readings (Project Planner's, not his words):

- "kid" is read as kit, "11 labs" as ElevenLabs, "affects" as effects, and "that will make" as that the game will make. Both messages were dictated.
- "I've given you my go on the kid days ago": which earlier words he means is UNKNOWN to Project Planner, whose record held his words of about 6:13 PM MT, Nov 27, 2026, as holding the kit until he said so. Nothing rests on it: these words are themselves the go, and the kit is written from 10:48 AM MT, Dec 2, 2026.
- "36 hours" is the quality clock of the kit. It is the first limit he has stated for this project.
- "starting this afternoon sounds fine" is read as his agreement that the build may start that afternoon. It is not a deadline and not a limit of his.
- "propose a budget" is read as: the number is his to state after he has read the list and the proposal. These words state no number. Until he states one, no ElevenLabs credit is spent, not even for a test (house rule 17 of the studio's rules).
- Neither message speaks of the review stops. They stay his to name.

What Project Planner answered a few minutes later, in substance (the reply itself is in the chat and is not copied here): the 36 hours and the go on the kit are recorded; the sound list is made again from the whole plan, with a proposed budget; no credit is spent until he states the number; and three review stops are proposed to him, to accept or to change.

What Project Planner does with it (each a PROPOSAL of Project Planner):

- The sound list and the proposed budget are `game-plan/SOUND.md`. It is made from the whole plan: nine readers each read one part of the plan and listed every moment a player would expect to hear; a researcher read ElevenLabs' own pages and what the competitors and the craft do; a writer made the one list, the map from the plan to the list, and the budget by script; helpers who did not write it check it before it is laid in the plan. It takes the place of the list of Nov 27 (`research/round2/sound_asset_list.md`, D56), which stays as the older record.
- Review stops, proposed to him in the same reply: three stops at which he plays the game in the browser. The first playable run, on stand-in art. The first finished land, with its art, effects and sound. The whole game, before the showcase film is recorded. The build keeps working at the first two; only the film waits at the third. He had not answered when this record was closed.
- The kit is written from the kit template of the studio's rules, with his words and their dates in its slots: the quality clock of 36 hours; the final resolution, asked before the final render (house rule 8); the ElevenLabs budget as he states it; the review stops as he names them.
- The build chat is started when he says so, after he has been shown the opening prompt in full.

'''

# (a) P15: the bullet of the 2:36 AM section, and the new section before the rulings' section.
rep('P15', '- No kit is written and no build chat is started. His words of about 6:13 PM MT, Nov 27, 2026 (the section of that time above) hold both until he says so.',
    '- No kit was written and no build chat was started at that time. His words of about 6:13 PM MT, Nov 27, 2026 (the section of that time above) held both until he said so; he said so at 10:48 AM MT, Dec 2, 2026 (the next section).')
rep('P15', '## Rulings LR478 to LR517, Nov 30, 2026, 5:33 PM MT, to Dec 2, 2026\n', SECTION + '## Rulings LR478 to LR517, Nov 30, 2026, 5:33 PM MT, to Dec 2, 2026\n')
rep('P15', 'Twelve new sections', 'Thirteen new sections', field='note')

# (b) P16: the times of his messages.
rep('P16', 'and of 1:28 AM and 2:36 AM MT, Dec 2, and rulings', 'and of 1:28 AM, 2:36 AM, 10:48 AM and 10:49 AM MT, Dec 2, and rulings')

# (c) P23: Not decided here, the end of the paragraph.
rep('P23', "The end of the drawing rounds after the fourth is Project Planner's own decision and not his.",
    "The end of the drawing rounds after the fourth is Project Planner's own decision and not his. It ends with his words of 10:48 AM MT, Dec 2, 2026, which set the quality clock at 36 hours. His words of 10:49 AM MT that day say that there will be an ElevenLabs budget and ask for a proposal; they state no number, and until he states one no credit is spent. He has stated no round limit and no deadline: \"starting this afternoon sounds fine\" is his agreement to a start and is not a limit.")

# (d) S11 and G13: one sentence before the last.
ADD = ("On Dec 2, 2026, at 10:48 AM and 10:49 AM MT, he set the quality clock at 36 hours, gave his go on the kit, and said that there will be an ElevenLabs budget; "
       "he asked for a list of every sound the game makes, what each should sound like, and a proposed budget, which is `SOUND.md`. The number is his to state, and so are the review stops. ")
for eid in ('S11', 'G13'):
    rep(eid, 'His words of the evening of Nov 30, of Dec 1 and of Dec 2 are whole in `PLAN.md`', ADD + 'His words of the evening of Nov 30, of Dec 1 and of Dec 2 are whole in `PLAN.md`')

# (e) S17: the go on the kit.
rep('S17', '- His go on the kit. His words of Nov 27, 2026 hold the kit and the build chat until he says so (`PLAN.md`, under the heading of about 6:13 PM MT of that day).\n',
    '- His go on the kit: given on Dec 2, 2026, at 10:48 AM MT (`PLAN.md`, under the heading of that time). His words of Nov 27, 2026 held the kit and the build chat until then.\n')

# (h) G18: the line on the go.
rep('G18', '- His go on the kit: his words of Nov 27, 2026 hold the kit and the build chat until he says so (`PLAN.md`).\n',
    '- The ElevenLabs number and the review stops. On Dec 2, 2026, at 10:48 AM and 10:49 AM MT, he set the quality clock at 36 hours, gave his go on the kit and said that there will be an ElevenLabs budget (`PLAN.md`, under the heading of that time). The number is his to state after he has read `SOUND.md`; three review stops are proposed to him, and he has not answered.\n')

# (j) R08: the root README.
rep('R08', 'that is a hope and not a limit of his. No kit is written and no build chat is started until he says so (his words of Nov 27, 2026). His words are whole in `PLAN.md`.\n',
    'that is a hope and not a limit of his. His words are whole in `PLAN.md`.\n'
    '- On Dec 2, 2026, at 10:48 AM and 10:49 AM MT, Brandon set the quality clock at 36 hours, gave his go on the build kit, and said that there will be an ElevenLabs budget. He asked for a list of every sound the game makes, what each should sound like, and a proposed budget: that is `game-plan/SOUND.md`. The number is his to state, and until he states it no credit is spent. The review stops are his to name. His words are whole in `PLAN.md`.\n')

# (l) P25: the two given things.
by['P25']['new'] = ('Needed before the build kit is written:\n\n'
                    '- His go on the kit. Given at 10:48 AM MT, Dec 2, 2026 (the section of that time above). His words of about 6:13 PM MT, Nov 27, 2026 (the section of that time above) held the kit and the build chat until then.\n'
                    '- The quality clock. Given at 10:48 AM MT, Dec 2, 2026: 36 hours.\n')
by['P25']['note'] = 'Needed before the build kit is written: a new first line, his go on the kit, and the quality clock, both given on Dec 2, 2026.'
by['P25']['ruling'] = by['P25']['ruling'] + '; his words of 10:48 AM MT, Dec 2, 2026'

W = 'His words of 10:48 AM and 10:49 AM MT, Dec 2, 2026'
NEW = [
    # (k) PLAN.md, Open: the ElevenLabs line and the review stops.
    {'id': 'P26', 'ruling': W, 'file': 'PLAN.md',
     'old': '- The ElevenLabs credit budget as a number, after he has read the documented sound list, or none.\n- The review stops. He expects several where he plays the game in the browser; he has not named them.\n',
     'new': '- The ElevenLabs credit budget as a number. His words of 10:49 AM MT, Dec 2, 2026, say that there will be one and ask for the list and a proposal (the section of that time above). The list and the proposed budget are `game-plan/SOUND.md`. The number is his to state after he has read it; until then no credit is spent, not even for a test.\n'
            '- The review stops. He expects several where he plays the game in the browser; he has not named them. Three are proposed to him (the section of 10:48 AM MT, Dec 2, 2026, above): the first playable run, on stand-in art; the first finished land, with its art, effects and sound; the whole game, before the showcase film is recorded.\n',
     'note': 'Needed before the build kit is written: the ElevenLabs line and the review stops as they stand after his words of Dec 2.'},
    # (m) PLAN.md, Not decided here: the opening.
    {'id': 'P27', 'ruling': W, 'file': 'PLAN.md',
     'old': 'Nothing in this file sets a time limit, a round limit or a budget. Brandon has stated none for this project yet. That holds on Nov 29, 2026:',
     'new': 'One limit of Brandon\'s is in this file: the quality clock of 36 hours, stated by him at 10:48 AM MT, Dec 2, 2026 (the section of that time above). Before that message nothing in this file set a time limit, a round limit or a budget, and he had stated none for this project. The rest of this section is the record of that. That holds on Nov 29, 2026:',
     'note': 'Not decided here: the opening names the one limit he has stated, the quality clock.'},
    # (f) systems section 14: the head of the list.
    {'id': 'S19', 'ruling': W, 'file': 'game-plan/GAME-PLAN-systems.md',
     'old': 'Before a kit is built:\n\n- The quality clock.\n- The film resolution.\n- The ElevenLabs number.\n- The review stops.\n',
     'new': 'Before a kit is built:\n\n- The quality clock: given on Dec 2, 2026, at 10:48 AM MT, 36 hours.\n- The film resolution: asked before the final render (house rule 8).\n'
            '- The ElevenLabs number. There will be a budget (his words of 10:49 AM MT, Dec 2, 2026); the sound list and the proposed budget are `SOUND.md`; the number is his to state, and until then no credit is spent.\n'
            '- The review stops. Three are proposed to him (`PLAN.md`, under the heading of 10:48 AM MT, Dec 2, 2026); he has not answered.\n',
     'note': 'Section 14, before a kit is built: the first four lines as they stand after his words of Dec 2.'},
    # (g) systems section 13: the first and the last bullet.
    {'id': 'S20', 'ruling': W, 'file': 'game-plan/GAME-PLAN-systems.md',
     'old': '- The sound list is research/round2/sound_asset_list.md (D56).\n',
     'new': '- The sound list is `SOUND.md` in this folder, made on Dec 2, 2026, from the whole plan: every sound the game makes, what each should sound like, the map from the plan to the list, the spending order and the proposed ElevenLabs budget. It takes the place of research/round2/sound_asset_list.md (D56), which stays as the older record.\n',
     'note': 'Section 13: where the sound list is.'},
    {'id': 'S21', 'ruling': W, 'file': 'game-plan/GAME-PLAN-systems.md',
     'old': '- No ElevenLabs number is stated here; Brandon has set none.\n',
     'new': '- No ElevenLabs number is stated here. Brandon\'s words of 10:49 AM MT, Dec 2, 2026, say that there will be a budget and ask for the proposal; the number is his to state after he has read `SOUND.md`, and until he states it no credit is spent, not even for a test.\n',
     'note': 'Section 13: the ElevenLabs line.'},
    # (i) game-plan/README.md: after the store writer's line.
    {'id': 'G20', 'ruling': W, 'file': 'game-plan/README.md',
     'old': 'The store release is in this project as its stage 2 (LR513; `STORES.md`).\n\n## Working picks he can overrule',
     'new': 'The store release is in this project as its stage 2 (LR513; `STORES.md`).\n\n'
            'Given since, by his words of 10:48 AM and 10:49 AM MT, Dec 2, 2026 (whole in `PLAN.md`): the quality clock, 36 hours, and his go on the kit. There will be an ElevenLabs budget; the sound list and the proposed budget are `SOUND.md`, and the number is his to state. Three review stops are proposed to him and not yet answered. The film\'s final resolution is asked before the final render.\n\n'
            '## Working picks he can overrule',
     'note': 'After the line Before a build kit is written (the store plan writer\'s, not changed): what his words of Dec 2 give.'},
    # (n) game-plan/README.md: the files table.
    {'id': 'G21', 'ruling': W, 'file': 'game-plan/README.md',
     'old': '| `GAME-PLAN-settings.md` | Every player setting with its default, Reduce Motion, the danger-mark colours, keys and buttons |\n',
     'new': '| `GAME-PLAN-settings.md` | Every player setting with its default, Reduce Motion, the danger-mark colours, keys and buttons |\n'
            '| `SOUND.md` | Every sound the game makes and what each should sound like, group by group, the map from the plan to the list, the spending order and the proposed ElevenLabs budget (Dec 2, 2026). The number is Brandon\'s to state |\n',
     'note': 'The files table: a row for the sound list.'},
]
E.extend(NEW)
ids = [e['id'] for e in E]
assert len(ids) == len(set(ids)) == 39, (len(ids), len(set(ids)))
for e in E:
    for k in ('old', 'new'):
        assert '\u2014' not in e[k] and '\u2013' not in e[k] or e['id'] in ('P15',), e['id']
open(DST, 'w', encoding='utf-8').write(json.dumps(E, ensure_ascii=False, indent=1) + '\n')
print('edits', len(E), 'changed in place: P15 P16 P23 S11 G13 S17 G18 R08 P25; added:', ' '.join(e['id'] for e in NEW))
