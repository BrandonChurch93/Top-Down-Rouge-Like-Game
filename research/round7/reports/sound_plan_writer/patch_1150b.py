#!/usr/bin/env python3
"""patch_1150b.py: Project Planner's changes of 11:42 AM in SOUND.frame.md and src/edits.txt.
Run once; kept for the record."""
p = 'SOUND.frame.md'; s = open(p, encoding='utf-8').read()
def sub(a, b):
    global s
    assert a in s, a[:70]
    s = s.replace(a, b, 1)
def between(a, b, new):
    global s
    i = s.index(a); j = s.index(b, i)
    s = s[:i] + new + s[j:]

# 1. the arithmetic sentence
sub("One take of every sound is {{= n(B['sfx_first_takes']) }} credits; the second and third takes of the sounds heard most often are {{= n(B['sfx_more_takes']) }} more;",
    "One take of every sound is {{= n(B['sfx_first_takes']) }} credits; the further takes of the sounds heard most often (the second up to take {{= B['max_takes'] }}) are {{= n(B['sfx_more_takes']) }} more;")
sub("- After every sound has its first take, the sounds heard most often get their second and third takes. These are different takes that are all kept, not second tries.",
    "- After every sound has its first take, the sounds heard most often get their further takes, the second first. These are different takes that are all kept, not second tries.")
# 3. the cues with more than five takes, by name
sub("- A row with more than 5 takes in the list is a set of different surfaces under one name, not a sound heard more often; its name says so.",
    "- A row with more than 5 takes in the list is a set of different surfaces under one name, not a sound heard more often; its name says so. MEASURED: {{= len([c for c in cues if c['id'] not in music and int(c['takes']) > 5]) }} such: {{= '; '.join(c['id'] + ', ' + c['takes'] + ' takes, ' + c['name'] for c in cues if c['id'] not in music and int(c['takes']) > 5) }}.")
# 4. the horn rule, amended
between("4. The horn rule.", "5. The drum rule",
"""4. The horn rule. STATED (`ENEMIES-bosses.md`, `### The 3 second warning`, line 59): `The horn is the boss cue; no attack uses it.` STATED (`ENEMIES-behaviours.md`, line 38): `None reuses the distinctive boss arrival horn`. STATED (`ENEMIES-bosses.md`, line 490, the Warlord's tell): `Sound: three short horn blasts.` STATED (`ENEMIES-behaviours.md`, lines 415 and 426, the regulars' Rally): `low horn`. PROPOSAL, a reading of Project Planner that joins line 59 and line 490: the war horn of the land is the largest and lowest horn of the game, one steady note of about 2.5 s with a slow swell, followed by the two drum beats, and it is the boss warning's alone. Every other horn is a small horn and differs from it in length and shape first, since that is what a phone's speaker keeps (rule 2): a note of under one second, or several short notes, or a note that wavers or rises (the Herald's), with a breath or a rough start where the plan gives one. Its pitch is above the war horn's note; it is low for a hand horn where the plan says `low horn`. No description but the eight war horns says war horn, long and low together. This holds for the Warlord's blasts, the Sand-Khan's entry, the Herald's two calls, the Rally and Marching Rally of the regular enemies, the Rallying Horn pickup and the Frost Horn weapon. One layer, the second horn of a Dread form (`could`), is made to sit under the war horn in the warning and never plays alone.
""")
# 7. the listening stops
between("PROPOSAL, three listening stops:", "## 11. What is cut, and what is still his",
"""PROPOSAL, three listening stops, tied to the three review stops of the build (a PROPOSAL of Project Planner that Brandon has not yet answered: the first playable run on stand-in art; the first finished land with its art, effects and sound; the whole game before the film is recorded):

1. The first minute of play. The first batch is every sound a player hears in the first minute of a run in land 1 (the gallop, the Greatsword and its hit, the land 1 bodies struck and falling, the gem, the level up and the hand, the hurt sound, the land's bed, its war horn and the drum, the buttons of the Title and of the pause) and one sound from each group that has none among them. MEASURED (computed by `budget.py`; the calls are marked in `ORDER.tsv` as the first batch): {{= B['first_batch']['calls'] }} calls, {{= n(B['first_batch']['credits']) }} credits. He hears them on a page and in the first playable run. Nothing else is generated until he has said that the character is right; if it is not, the descriptions are changed first.
2. The first finished land: every `must` sound, and all the sounds of land 1.
3. The whole game before the film: the whole first pass.

He is not asked to mark every sound. He plays, and names what sounds wrong. The page lets him hear any sound by its ID, with the loops played three times through so that the join can be heard. A sound he does not name is kept. Only a sound he rejects gets a second try.

""")
# 3 and 9.5: the list of Nov 27 beside this one
nov = "The list of Nov 27 beside this one. STATED (`research/round2/sound_asset_list.md`, `## Source split` and the totals table, lines 154 to 158): that list had 193 cue IDs, of which 49 were paid candidates to be generated (67.0 seconds) and 144 were `free-library cues or local recipes`; its totals with a reserve of one fifth were 3,216 credits at the set-length rate and 11,760 at 200 a call. This list generates every sound, {{= n(C['sfx_cues']) }} of them, because one source gives the game one character, a model cannot pick a library sample by ear, and the rights are then one licence (5.1). That is why the number is larger. The tiers are there so that a smaller number can be said: `must` is what the game cannot be played without, `should` is what makes it feel finished, `could` is polish."
sub("- Where line 1 goes:", "- " + nov + "\n- Where line 1 goes:")
sub("Rounded up means to the next", nov + "\n\nRounded up means to the next")
# 3: listening, the first batch, the check
sub("- What no one can tell you yet: how any of it sounds. A model cannot hear. You listen at three stops (section 10.4), the first after one sound from each group, before the rest is spent.",
    "- What no one can tell you yet: how any of it sounds. A model cannot hear. The first batch is the first minute of play in land 1: {{= B['first_batch']['calls'] }} calls, {{= n(B['first_batch']['credits']) }} credits (MEASURED: computed). Nothing else is generated until you have said that the character is right. You are not asked to mark every sound: you play, and name what sounds wrong; a page lets you hear any sound by its ID; a sound you do not name is kept, and only a sound you reject gets a second try (section 10.4).\n- {{= chk }}")
# 9: three more gaps
sub("7. The 24 regular enemies of lands 7 and 8 are not drawn yet",
    "7. Touch feedback on a phone. STATED: the plan names `haptics` once, in the list of what the phone's doorway does (`rulings/LR513.md`, line 93), and `gamepad_vibration` is the controller's (`GAME-PLAN-settings.md`, line 53). It has no setting and no list of events for touch feedback on a phone (MEASURED by a search of the plan for the words haptic and vibration). It is not a sound and has no row here (5.8).\n8. The labels of the two sliders. STATED: `SCREENS-menus.md` line 541 has `Music` and `Effects`; the text keys have `Music volume` and `Effects volume` (`GAME-PLAN-text.md`, lines 612 and 613; `GAME-PLAN-settings.md`, lines 29 and 30). The text keys hold; this file uses them.\n9. The file `boss-cards/LA8-dawnreach-terrace.md` carries an older name of the land that the plan calls Highdawn Terrace. MEASURED: 10 files of the plan point to that file name, so the name is the plan's to change, not this list's.\n10. The 24 regular enemies of lands 7 and 8 are not drawn yet")
sub("For scale only (STATED: credits a month on each plan,", "For scale only (STATED: the price and the credits a month of each plan,")
open(p, 'w', encoding='utf-8').write(s)

# render.py: the line on the check of group B, from a file the writer fills when the checkers are done
r = open('render.py', encoding='utf-8').read()
a = "    env = {'bg': bg,"
b = """    chk = 'The check of the list against the 72 boss and giant cards read whole is still running as this file is made; its counts stand here when it is done.'
    cp = os.path.join(HERE, 'src', 'card_check.txt')
    if os.path.exists(cp):
        chk = open(cp, encoding='utf-8').read().strip()
    env = {'chk': chk, 'bg': bg,"""
assert a in r
open('render.py', 'w', encoding='utf-8').write(r.replace(a, b, 1))

e = open('src/edits.txt', encoding='utf-8').read().split('\n')
e = [l for l in e if not l.startswith('ELB:106 |')]
e.append("ELB:106 | sl=A second large horn that joins under another horn already sounding and holds with it, slow and heavy, a step below it; made alone, as a layer. No voice, no music. | tier=could | why=lead, 11:33 AM: a layer, could; lead, 11:42 AM: no description but the eight war horns says war horn, long and low together")
open('src/edits.txt', 'w', encoding='utf-8').write('\n'.join(l for l in e if l) + '\n')
print('patched')
