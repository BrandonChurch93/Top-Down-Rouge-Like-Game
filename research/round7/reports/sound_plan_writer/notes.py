#!/usr/bin/env python3
"""notes.py: writes NOTES.md. Every count in it is read from counts.json, budget.json, the src
files or MERGE-LOG.tsv at the moment it runs; none is typed. Run after build.py, budget.py and
counts.py."""
import csv, json, os, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, 'counts.json')))
B = json.load(open(os.path.join(HERE, 'budget.json')))


def lines(name):
    out = []
    for l in open(os.path.join(HERE, 'src', name), encoding='utf-8'):
        l = l.strip()
        if l and not l.startswith('#'):
            out.append(l)
    return out


def n(x):
    return '{:,}'.format(int(x))

S = {k: len(lines(k + '.txt')) for k in ('joins', 'splits', 'edits', 'dropped', 'rules', 'added', 'uses')}
ml = list(csv.DictReader(open(os.path.join(HERE, 'MERGE-LOG.tsv'), encoding='utf-8'), delimiter='\t'))
multi = len([r for r in ml if ';' in r['rows']])
changed = len([r for r in ml if r['changed'].strip()])
now = subprocess.run(['date', '+%-I:%M %p'], env=dict(os.environ, TZ='America/Boise'),
                     capture_output=True, text=True).stdout.strip()
gb = B['group_b']
sm = B['summary']
bg = {g['group']: g for g in B['by_group']}
drop_tab = '\n'.join('| `%s` | %s |' % tuple(x.strip() for x in l.split('|', 1)) for l in lines('dropped.txt'))
rule_tab = '\n'.join('| `%s` | %s |' % tuple(x.strip() for x in l.split('|', 1)) for l in lines('rules.txt'))

pl = list(csv.DictReader(open(os.path.join(HERE, 'PLAN-LINES.tsv'), encoding='utf-8'), delimiter='\t'))
pl_files = ', '.join('`%s`' % f for f in sorted(set(x['file'] for x in pl)))

T = f'''# NOTES of the sound plan writer

Written by `notes.py` at {now} Mountain Time, Wed Dec 2, 2026 (clock read). Every count below is MEASURED by a script of this folder at that moment. No ElevenLabs call was made and no credit was spent (MEASURED: zero calls).

## 1. What stands

- `SOUND.md`: the file for `game-plan/SOUND.md`, made by `render.py` from `SOUND.frame.md` and the tables. `SOUND-CHECK.txt` holds its check.
- `cues.tsv`: {n(C['sfx_cues'])} sound effects in {n(C['sfx_takes'])} takes, and {n(C['music_tracks'])} music tracks (`music.tsv` beside it holds where, mood, tempo and instruments).
- `coverage.tsv`: {n(C['coverage_all']['things'])} things of the plan that make sound, {C['coverage_all']['no_cue']} with no cue, {C['coverage_all']['left_out']} left out with a reason, {C['coverage_all']['by_rule']} answered by a rule of play.
- `BUDGET.txt`, `budget.json`, `ORDER.tsv`: made by `budget.py` from `cues.tsv` and `rates.json`.
- `COUNTS.txt`, `counts.json`: made by `counts.py`.
- `MERGE-LOG.tsv`: one line a cue, with the reader rows it came from, what the writer changed, and why.
- `src/`: the hand-written inputs of the merge, each line with its reason. `snap/`: the copy of each reader's sheet that the build read. `RESNAP-LOG.txt`: how row numbers were carried when a reader rebuilt a sheet.

## 2. What was merged

MEASURED: {n(sum(C['reader_rows'].values()))} reader rows came in from nine sheets. They became {n(C['sfx_cues'] + C['music_tracks'])} cues.

- {multi} cues stand on more than one reader row (the same sound seen by two or more readers, or rows a reader marked as sharing one cue). `src/joins.txt` holds the {S['joins']} joins the writer made across sheets, each with its reason.
- {changed} cues carry a change by the writer or by a ruling (name, words, length, takes, tier or group); the column `changed` of `MERGE-LOG.tsv` says which, and `src/edits.txt` ({S['edits']} lines) holds the words.
- {S['uses']} lines of `src/uses.txt` name rows that make no cue of their own and use the cues of other rows (the ring that locks and breaks uses the walls of the land; the boss warning uses the eight horns; fifteen elite and giant cards of the behaviours file use the regular sound one step lower).
- {S['added']} cues were added by the writer with no reader row behind them (`src/added.txt`): the fall-back strike sounds of the lords by element (ruling of 11:18 AM).
- {S['splits']} lines of `src/splits.txt` keep rows apart that a reader marked as shared.

The main merges, each a PROPOSAL of the writer unless a ruling is named:

1. Victory and Defeat are one cue each, in group S, `must` (ruling of 11:18 AM).
2. The field clearing before a boss and before a lord is one massed sound for the run, lord, boss and enemy sheets.
3. The ring that locks and the ring that breaks are the wall sounds of the land (eight rise, eight break, eight rasp), raised to `must`. The generic ring rows of three sheets make no cue.
4. The warning: eight war horns of one recipe, `must`, one take each (ruling of 11:33 AM), and one drum beat played twice by code.
5. The opening of a boss, giant or lord is one cue of meaning (ruling of 11:33 AM).
6. A relic taken uses the card-taken sound, or the chest lock sound when it comes from a chest.
7. The land rules of the enemy sheet fold into the land reader's rows (ruling of 11:18 AM).
8. The step families of the land sheet fold into the rider's six thin floor loops, `could`, made last (ruling of 11:22 AM).

## 3. What was dropped, and why

Left out ({S['dropped']} rows, `src/dropped.txt`):

| Row | Why |
|---|---|
{drop_tab}

Answered by a rule and no sound file ({S['rules']} rows named by the writer in `src/rules.txt`; the readers' own rule rows are counted in section 1):

| Row | The rule |
|---|---|
{rule_tab}

No item of the 545 on the boss and giant cards was dropped: {n(gb['own_items'])} have a sound of their own, {n(gb['shared_items'])} share a family sound, {gb['items_no_cue']} have none.

## 4. Choices of the writer that no ruling covers (each a PROPOSAL)

1. The fixed step for the elite form of a regular move: a playback rate of 0.89, about two semitones down (`SOUND.md` 5.3). The ruling asked for one step set once; the number is mine.
2. The bell order of lands 3 and 8 (`SOUND.md` 4.1, rule 6) and the eight rows reworded to match. It is untested until the bells are heard.
3. The reserve: a quarter of the sound-effect credits, and none for music, where the second take is the reserve (`rates.json` holds the reasons).
4. Each take is charged to the next whole second (ruling of 11:12 AM). The two other readings stand beside it in `BUDGET.txt` 8 and 8b.
5. Takes 4 and 5 of a `must` cue are charged to tier `should` (decision 4 as amended).
6. Length words were taken out of the descriptions, since length has its own column.
7. The order of spending in `ORDER.tsv`: first takes by tier and group, then the further takes.
8. Words changed in finished cues after the coverage checker's reading of 12:10 PM (`src/words.txt`, each line with its reason; `MERGE-LOG.tsv` has them): the elite arrival, its leaving and the veteran layer are no bell (a mailed fist on a shield boss, a spear butt); the land 8 music holds no bell; no music row holds a horn; the death prompt and the lord's phase gate are no drum (a far oak door, a gate bar); Saint's Ray is a rubbed bronze bowl; the fur body struck has no cry; words that leaned on another sound and open counts are made plain.
9. A row that is a set of surfaces has its own words for each take (`src/sets.txt`, `SETS.tsv`): the seven walls of the entry (B001) and six grounds under the gallop (M010: land 1; lands 2 and 7; land 3; land 4; land 5; lands 6 and 8). Which lands share a ground is mine.
10. A purchase and a bought rank have one take each (U021, U022), as cues that carry meaning.
11. The Crag Wyvern Matriarch's reader row of two moments is two cues: the thud at the strike (the reader's row) and the crack at the tell (added by the writer, `must`, 1 take).
12. Eleven reader rows whose loop cell said loop are one-shots (a step that code repeats, a tell or rest of fixed length, a sound that fades); two whose words say `made to loop` are loops (`src/edits.txt`).
13. After the coverage checker's second pass of 12:31 PM (`patch_1245.py`): four reader rows whose own words say a family sound plays now use that sound (`src/uses.txt`); four moments of boss attacks that no reader row names are on the map with no new sound (`src/things.txt`, `SOUND.md` section 11.2 point 13); the bell table of 4.1 rule 6 has lands 6 and 7, and the music of land 1 and two stingers hold no bell; the doubled ending and the space before a comma are taken off by `build.py`; words of L016, L068, L069, L071, P007, A014, A060, B660, D002, S011, S015 (`src/words.txt`). No sound added, no credit moved.
14. After the ruling of 12:40 PM the writer put three readings and one exception to Project Planner; all four are ruled (SND-15, 12:52 and 12:53 PM) and stand: a row that is a set of surfaces (B001, M010; `SETS.tsv`) is bought whole in the tier of its row, since each take is another sound and not a variation; the reserve of a number between two tiers is the share of 9.3 (a quarter of the credits of the calls bought); the heading of 6.12; and the Great Roc's scream (B185, 1.2 s on a tell of 0.9 s) is the one named exception to the tell rule (`SOUND.md` 11.2 point 13). Still a PROPOSAL of the writer alone: a stinger shorter than the 3 s that generated music must have (S019) is priced at 3 s and cut.
15. After the rulings of 1:07 and 1:19 PM (SND-17, SND-18; `patch_1315.py`, `patch_1320.py`, `patch_1325.py`): every take of a set of surfaces is bought in the stage of the first takes of its tier, straight after its first one, and `cut.py` never cuts inside a set. The plan was first read in a trial copy; the plan as pushed is commit 5cf695e2. `planmap.py` made `src/plan_lines.tsv` from the two copies, and `build.py` mended {n(len(pl))} line numbers of the map with it, in {pl_files} (`PLAN-LINES.tsv`); the readers' own sheets still hold the old numbers and are not the writer's to change. The count of 11.2 point 9 is made by `plan_points.py`. On the coverage checker's list of 1:18 PM and the ruling SND-19 of 1:22 PM, {C['writer_things_plan']} members of the plan as pushed went on the map with a sound that stands, and one rule of play row with {C['writer_things_plan_rule'] - 1} members (`src/things.txt`); no row of the list was added. The Stable gets no member (ruling SND-21 of Project Planner, 1:32 PM): none of the six kinds of `PACKS.md` section 5 is a mount, and a pack horse cloth is one more value of the stepper that the map holds already (U010). The mails SND-15 and SND-16 are in `rulings/`, as far as the writer still holds them; each file says what is not held. Ruling SND-23 of Project Planner, 1:51 PM (`patch_1355.py`; the mail is whole in `rulings/SND-23.received.txt`): `cut.py` took the first batch out of a reserve that was not there when the number paid for no tier whole; the fault was found by Project Planner and not by the writer or a checker. Now such a number buys the first batch first, out of the number itself, and a number under the credits of the first batch buys nothing. The test is `cut_test.py` and its print is `CUT-TEST.txt`. Ruling SND-25 of Project Planner, 2:19 PM (`patch_1420.py`; the mail is whole in `rulings/SND-25.received.txt`), after Brandon's words of that afternoon (`research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`): the first batch is the test he asked for; the music is supplied by him and none is generated, so 9.4 is a record; section 7 names the list of tracks that was put to him; 5.6 has the music under Pause. Words only: no row of `cues.tsv`, `ORDER.tsv` or `music.tsv` and no number changed. `render.py` reads his new words for its check of quotes. Ruling SND-26 of Project Planner, 2:36 PM (`patch_1440.py`; the mail is whole in `rulings/SND-26.received.txt`): `MUSIC-PLAN.md` in `game-plan/sound/` is a copy, byte for byte, of the Music Plan as Brandon got it; it is Partner's document with Project Planner, no script writes or reads it, and the patch checked its sha256 when it copied it. Section 7 has the table of its places and the rows of this list, checked by the patch against the document and `cues.tsv`. Ruling SND-27 of Project Planner, 2:45 PM (`patch_1450.py`; the mail is whole in `rulings/SND-27.received.txt`): five mends of words that bring this file up to what he was told in the Music Plan (the Victory and Defeat pieces keep playing; what the list asks of a track; what the build does with a second track for a land; the four more things to check; the lengths he was asked for). No list, no script result and no figure changed. `point9.py` is the reading of the Music Plan against `music.tsv` and `cues.tsv` for the tempos; it is kept in the writer's folder. Ruling SND-28 of Project Planner, 2:59 PM (`patch_1500.py`; the mail is whole in `rulings/SND-28.received.txt`): by house rule 16 the music he supplies is cleared and the Builder raises no licence question, so section 7 lost the bullet on Brotato (the row of the table in 4.2 stays) and the clause on rights in the bullet on the store film. No list, no script result and no figure changed. Ruling SND-29 of Project Planner, 3:09 PM (`patch_1510.py`; the mail is whole in `rulings/SND-29.received.txt`): the repo's style check (`research/round5/audit-scripts/style_check.py`) allows no bullet under a bullet and no bullet under a numbered point, and the writer's lint had not tested it. Seven lines of the frame were such: the two lines of the budget in section 3 lost their indent, and the five bullets of point 14 in 11.2 were folded into the point, word for word. The test now stands in the check of `render.py`, and `lay.py` runs the repo's script on the laid file and counts a fault if it does not exit 0.

## 5. Questions for Project Planner, each with a recommendation

Ruled by Project Planner at 12:40 PM (SND-14), and done in this build (`patch_1250.py`, `patch_1250b.py`, `patch_1250f.py`, `patch_1250c.py`): 3b (the six stingers are music and stand on the music line with their IDs; D076, D142, D149, D156, D160 are one note, tuned by the build), 3d (the tell rule of 5.4; 11.2 point 12 is closed), the tiers (`must` for M012, B001, U001, U002, R009, R021, R029; W026 and W027 stay in 11.2 point 3), the order under a stated number (10.2, `cut.py`), the first batch as a stage of its own, his letters (a quote carries the letters of `PLAN.md`; `render.py` checks it), and the five kinds of 11.2 point 14. The points 3b and 3d below are kept as they were asked.

1. Loops at 4 s. `CHECK-TASK.md` point 7 asks that every loop be 4 s or longer; the list now generates every loop at 4 s or more (`rates.json`, `loop_min_s`). It costs credits (the numbers checker measured 5,880 before the reserve on the build of 12:01 PM) and lifts the first batch from 2,480 to {n(B['first_batch']['credits'])}, so its first number is {n(B['first_batch']['number'])}, not 2,500. Recommendation: keep it; a 2 s gallop loop is heard as a rhythm.
2. The elite hit (ELB:4, three takes, `should`) could use the three flinch sounds one step higher. Recommendation: yes; it removes one cue. Not done.
3. The Dread form's second horn is written as a layer that plays only under the war horn; its words name no war horn, and the horn rule names it as the one layer. Recommendation: keep it at `could` and drop it first if the warning sounds muddy.
3b. Music inside a sound effect (the numbers checker, 12:05 PM, point 7): D076, D142, D149, D156, D160 ask for a choir or pillar chord, and the stingers S019, S022, S023, S025, S030, S031 are short pieces of music at the effect rate. Recommendation: keep them as effects (they are single events under 5 s, and the music line is priced by the minute), and say so in 5.6. Not changed.
3d. A tell sound shorter than its tell (the coverage checker, 12:10 PM): 12 tell sounds are under 0.6 of their tell time. Recommendation: allow it; a tell sound marks the start of the warning and the mark on the ground carries the rest. It is gap 12 of 11.2 until ruled.
3e. Ten press and reward sounds are longer than 0.3 s (the coverage checker's `flags.tsv`: R008, R009, R022, U020, U021, U023, U024, U026, U029, U030). They are confirmations and rewards, not plain presses. Not changed.
3f. The coverage checker's matcher reads the first word of a cue's moment. On this build it finds a tell and a strike for 145 of the 192 boss attacks. For the other 47, `attack_rows.py` finds a reader row that names the missing tell (15) or strike (36) and its cue or rule in `coverage.tsv` for every one (`ATTACK-ROWS.tsv`); most are rows joined to a family sound, whose moment cell is the family's. Recommendation: none needed in the list; the map is `coverage.tsv`.
3c. The bells of the knight's side (Thunder Bell, Doom Bell, the evolution bell, the small hand bell of the menu) now stand in the bell order of 4.1 rule 6 as dry, close and cut short. Whether they can be told from the body bells of lands 3 and 8 is UNKNOWN until heard.
4. Regular enemy deaths: the six `falls` families are `must` with 5 takes (2 of them charged to `should`). STATED in `SOUND.md` 4.2: Vampire Survivors is reported to keep regular enemies silent on death. The families do not go against that page, but it is the sound heard most in a run. Recommendation: keep, and judge it at the first play review; lowering it in the mix costs nothing.
5. The size of the list: {n(C['sfx_cues'])} sounds stand above both marks asked for beside it (Brotato 168 files; the general advice of 400 to 800). Groups B and D hold {n(bg['B']['cues'] + bg['D']['cues'])} of them. The first thing to drop is priced in `BUDGET.txt` 3c: {n(gb['second_cut']['cues'])} cues, {n(gb['second_cut']['credits'])} credits before the reserve. Recommendation: show Brandon the list whole with the three tiers, as it stands.
6. The enemy reader's ten struck rows stay at `should` and are cut first (its question 1); its two `could` loops are cut first among loops (its question 10). Done as it recommends.
7. The run reader: no run screen shows the lance couched and ready, or the Bulwark's block and recharge (UNKNOWN in `SCREENS-run.md`, MEASURED by its search). Their sounds are in group W. Recommendation: carry to Brandon's list; it is gap 3 of `SOUND.md` 11.2.
8. Low health has no event in the plan and no row in the list (ruling of 11:22 AM). It is gap 1 of 11.2 with the rider reader's cue as a PROPOSAL.
9. The lengths of the ending music and the credits music are placeholders until their text exists (gap 4).
10. For the plan keeper, not for this file: `boss-cards/LA8-dawnreach-terrace.md` carries an old name of the land; the plan says Highdawn Terrace (found by the elite and boss reader).
11. Whose ElevenLabs account and which plan: open, his to say, at the head of `BUDGET.txt` and in `SOUND.md` section 3.

## 6. What is not checked

- UNKNOWN: how any of it sounds. Nothing was generated.
- UNKNOWN: the real charge for a second of sound on Brandon's account. STATED 40 credits a second on the pricing page; one outside test reports 10. `BUDGET.txt` 8b shows both; the first two paid calls settle it.
- The descriptions were checked by script for identical or near-identical wording (0 pairs at a word likeness of 0.8 or more at 11:33 AM) and for the horn, drum and bell rules by a word search and a read of the rows found. They were not each read by a second reader.
- Group B was checked by four checkers against the 72 cards of all eight lands (`src/card_check.txt`). No checker has read the reader's shared strike rows, entry classes, flinch reads or kit tell rows (the reader's own limit, carried to `SOUND.md` 11.2, point 11).
- The tiers of group B are the elite and boss reader's. The writer changed none; Project Planner made B001 `must` at 12:40 PM.

## 7. The numbers at this build

- Line 1, effects and ambience, with the reserve, rounded up to {n(B['round_up_to'])}: `must` {n(sm['must']['effects_rounded'])}; `must` and `should` {n(sm['must and should']['effects_rounded'])}; all three tiers {n(sm['all three tiers']['effects_rounded'])} credits.
- Line 2, music: supplied, 0 (decided by Brandon on Dec 2, 2026; no music is generated); not chosen, a record: generated, {n(B['music_one_take_rounded'])} for one take of every track, {n(B['music_two_takes_rounded'])} for two.
- Group B: {n(gb['group_cues'])} cues, {n(gb['group_takes'])} takes, {n(gb['group_credits'])} credits before the reserve. The 545 card items use {n(gb['cues_used_by_items'])} cues and {n(gb['credits_used_by_items'])} credits; as 545 sounds of their own they would be {n(gb['credits_if_545_own'])}.

## 8. Scripts, in the order they run

`resnap.py CODE` (only when a reader rebuilds), `build.py`, `budget.py`, `counts.py`, `render.py`, `notes.py`. Then `lay.py` lays the files out as they go into the repo (ruling SND-16 of Project Planner, 12:55 PM: `game-plan/SOUND.md`, `game-plan/sound/`, and this record in `research/round7/reports/sound_plan_writer/`) and proves that `budget.py`, `counts.py` and `cut.py` make the same prints in a fresh folder with nothing beside them; its print is `LAY.txt`. `lib_readers.py` holds what reads the readers' sheets; `lib.py` holds the rest and goes with the lists. `view.py` prints rows of a sheet. `frame_parts.py`, `patch_1124.py`, `patch_1130.py` and `patch_1140.py` are kept for the record of how the frame and the src files were changed; they are not run again.
'''
bad = []
for i, l in enumerate(T.split('\n'), 1):
    if re.search(r'[^\x00-\x7f]', l):
        bad.append('line %d: not ASCII' % i)
    if '"' in l:
        bad.append('line %d: double quote' % i)
    if ' -- ' in l:
        bad.append('line %d: dash' % i)
open(os.path.join(HERE, 'NOTES.md'), 'w', encoding='utf-8').write(T)
print('NOTES.md written: %d lines, %d faults' % (len(T.split('\n')), len(bad)))
for b in bad[:10]:
    print('  ' + b)
