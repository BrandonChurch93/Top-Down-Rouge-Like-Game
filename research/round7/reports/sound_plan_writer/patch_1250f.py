#!/usr/bin/env python3
"""patch_1250f.py: the frame of SOUND.md after the ruling SND-14 of Project Planner, 12:40 PM.
Run once after patch_1250.py; kept for the record."""
p = 'SOUND.frame.md'
L = open(p, encoding='utf-8').read().split('\n')
def idx(prefix):
    k = [i for i, x in enumerate(L) if x.startswith(prefix)]
    assert len(k) == 1, (prefix, len(k))
    return k[0]
def sub(prefix, a, b):
    i = idx(prefix)
    assert L[i].count(a) == 1, (prefix, a[:50], L[i].count(a))
    L[i] = L[i].replace(a, b)
def after(prefix, new):
    L.insert(idx(prefix) + 1, new)
SIDS = "{{= ', '.join(B['stingers']['ids']) }}"

# point 6: his letters. The sentence about ASCII goes; a quote carries the letters of PLAN.md.
i = idx('His words stand letter for letter. One thing differs')
del L[i]
if L[i] == '' and L[i - 1] == '':
    del L[i]
import re
plan = open('/tmp/lead_cite/tree/PLAN.md', encoding='utf-8').read()
plan_s = plan.replace(chr(8217), "'")
assert len(plan) == len(plan_s)
changed = 0
for i, line in enumerate(L):
    for q in re.findall(r'"([^"]*)"', line):
        if q not in plan and q in plan_s:
            k = plan_s.find(q)
            L[i] = L[i].replace('"' + q + '"', '"' + plan[k:k + len(q)] + '"')
            changed += 1
print('his quotes given the letters of PLAN.md:', changed)

# words
sub('Words used here.', 'A stinger is a short musical phrase that marks a moment.', 'A stinger is a short musical phrase that marks a moment; it stands with the music (section 7).')
# section 3
sub('- The list (MEASURED by script):', "and {{= C['music_tracks'] }} music tracks.", "and {{= C['music_tracks'] }} music tracks with {{= C['stingers'] }} stingers (short musical marks, on the music line).")
sub('  - Line 2, music:', "for two.", "for two. The {{= C['stingers'] }} stingers come with the music or are cut from the tracks at no credit; generated, they are {{= n(B['stingers']['credits']) }} credits more (9.4).")
sub('- A first number for the first batch alone', "and nothing else.", "and nothing else. The first batch is a stage of its own, the listening gate.")

# 5.4 the tell rule
after('- PROPOSAL (ruling of Project Planner, Dec 2): a tell sound whose attack is cleared',
 "- PROPOSAL (ruling of Project Planner, Dec 2, 12:40 PM), the tell rule: a tell sound starts on the first frame of its tell, or on the pose its row names. It need not fill the tell, and it is never longer than its tell; the picture carries the rest, and the strike sound lands on the strike. The reason: a cue at the start gives the player the longest time to act. MEASURED: {{= C['tell_marks'] }} rows whose sound is much shorter than its tell say in their own moment that the rest of the tell is silent on purpose.")

# 5.6
sub('- PROPOSAL: Victory and Defeat are one sound each',
    'Victory and Defeat are one sound each: the screen\'s sound and the stinger are the same sound, listed once in group S.',
    'Victory and Defeat are one stinger each: the screen\'s sound and the stinger are the same piece, listed once, with the music (section 7).')
after('- PROPOSAL: Victory and Defeat are one stinger each',
 "- PROPOSAL of Project Planner (Dec 2, 12:40 PM): the " + "{{= C['stingers'] }}" + " stingers (" + SIDS + ") are music, not effects, and stand on the music line (sections 7 and 9.4). Their source is the source of the music: supplied with the tracks, or cut on the machine from the head or the end of a track at no credit, or generated with the music if Brandon chooses that. The reason: a stinger is a piece of music and has to be in the key and the instruments of the track around it; an effect made apart from the music cannot promise that. Every moment of a stinger keeps a sound effect of its own (the table in section 7), so a player with Music at 0 still hears the moment.")
after('- PROPOSAL of Project Planner (Dec 2, 12:40 PM): the {{= C[',
 "- PROPOSAL of Project Planner (Dec 2, 12:40 PM): a sound effect holds no chord. The wordless voices of the lord of land 8 (D142, D149, D156, D160) are many voices on one held note; where a row steps up it is the same note, higher. The pillars of D076 are one low sustained tone. The build tunes these voice sounds to the key of the lord track on the machine (a shift of pitch, no credit).")

# 5.7
i = idx('- PROPOSAL: this file adds no setting.')
L[i] = ("- PROPOSAL (ruling of Project Planner, Dec 2, 12:40 PM): this file adds no setting. The ambience beds, the eight war horns (S009 to S016) and the warning drum (S017) follow Effects volume. "
        "The reason: a player with Music at 0 and Effects on must still hear the boss warning, which is a sound effect (5.6) and a cue that carries meaning (5.9). "
        "The looping tracks and the " + "{{= C['stingers'] }}" + " stingers (" + SIDS + ") follow Music volume; the moment of each stinger keeps a sound on Effects volume (the table in section 7). "
        "STATED (`PRACTICE.md`, line 207, a player of a game of this kind): `Background music off, sound effects on.`")

# 6.12
i = idx('### 6.12 Stingers (S)')
L[i] = '### 6.12 The boss warning: war horns and drum (S)'
L.insert(i + 1, '')
L.insert(i + 2, 'The music tracks and the stingers carry S numbers too; they are music and stand in section 7.')

# 7
i = idx('- The stingers (short musical marks: Victory, Defeat, a land cleared, a mount won) are sound effects')
L[i] = ("- The stingers (short musical marks: a boss beaten, a land cleared, Victory, Defeat, a mount won, a new land) stand here with the music and not in line 1 of the budget (PROPOSAL of Project Planner, Dec 2; the reason is in 5.6). "
        "They are supplied with the tracks, cut from them on the machine, or generated with them (9.4), and they follow Music volume. The last column of their table names the sound effect that plays at the same moment on Effects volume.")
i = idx('{{MUSIC_TABLE}}')
L[i + 1:i + 1] = ['', 'The stingers (MEASURED: ' + "{{= C['stingers'] }}" + ' rows; the IDs are the ones they had as effects):', '', '{{STINGER_TABLE}}']

# 9.4
after('- Generated, one take of every track:',
 "- The " + "{{= C['stingers'] }}" + " stingers (" + SIDS + "): {{= s(B['stingers']['seconds']) }} seconds together. Supplied with the tracks, or cut from them on the machine: 0 credits. "
 "Generated with the music at the same rate, one take each: {{= n(B['stingers']['credits']) }} credits; two takes each: {{= n(2 * B['stingers']['credits']) }} (MEASURED: computed by `budget.py`; not in the track figures above). "
 "As sound effects they stood in line 1 at {{= n(B['stingers']['sfx_credits_were']) }} credits before the reserve; line 1 no longer holds them. "
 "STATED: a generated piece of music `Must be between 3000ms and 600000ms` ([ElevenLabs, compose music](https://elevenlabs.io/docs/api-reference/music/compose), read Dec 2, 2026), so a stinger under 3 seconds ({{= ', '.join(B['stingers']['short']) or 'none' }}) is generated at 3 seconds and cut, and is priced so here ({{= s(B['stingers']['gen_seconds']) }} seconds generated).")

# 9.5 the first batch
sub('A first number for the first batch alone (PROPOSAL of Project Planner; his to take or leave):', "and nothing else.",
    "and nothing else. The first batch is a stage of its own, the listening gate. Under a number that pays for `must` only, {{= B['first_batch']['scopes'][0]['batch_calls_outside'] }} of its calls are `should` sounds ({{= n(B['first_batch']['scopes'][0]['batch_credits_outside']) }} credits, MEASURED: computed) and come out of the reserve.")

# 10.2
i = idx('### 10.2 The order')
L[i + 1:i + 1] = ['', "A stated number is spent like this (ruling of Project Planner, Dec 2, 12:40 PM): the list is first cut to the tiers the number pays for, and inside that cut every sound gets its first take before any sound gets a further take. The reason: further takes are bought after Brandon has heard first takes."]
after('- A number below the whole list is not spent by running down this order',
 "- A number between two tiers (ruling of Project Planner, Dec 2, 12:40 PM): what is left after the whole tiers buys first takes of the next tier, in the order of the list, with their reserve at the same share of a quarter (9.3). The generating script computes the cut from the stated number and prints it before the first call; `cut.py` beside this file is that arithmetic and makes no call. MEASURED (computed by `cut.py` on `ORDER.tsv`), an example only and not a proposed number: {{= B['cut_example']['words'] }}.")
sub('- The first batch stands before all of it (10.4).', 'The first batch stands before all of it (10.4).', 'The first batch stands before all of it (10.4), as a stage of its own, the listening gate.')

# 11.2
i = idx('12. A tell sound that is shorter than its tell.')
L[i] = ("12. A tell sound that is shorter than its tell: closed by the tell rule of 5.4 (ruling of Project Planner, Dec 2, 12:40 PM). MEASURED by the coverage checker (12:10 PM, its `flags.tsv`): 12 tell sounds are under 0.6 of the tell time their own moment gives. "
        "MEASURED: {{= C['tell_marks'] }} of them say in their own moment that the sound marks the start of the tell, or the pose named, and that the rest of the tell is silent on purpose; the other one (B308) fills its tell in three plays. The lengths stay the readers' lengths.")
sub('13. Moments of boss attacks that no reader row names.', "UNKNOWN whether the Great Roc's band should have a sound of its own;",
    "This scream (1.2 s on a tell of 0.9 s) is longer than its tell, against the tell rule of 5.4, because the card puts the scream pose at the start of the band; put to Project Planner. UNKNOWN whether the Great Roc's band should have a sound of its own;")
after('13. Moments of boss attacks that no reader row names.',
 "14. Kinds of sound that a game of this sort often has and the plan has no event for (STATED by the coverage checker, its `CHECK.md`, lines 207 and 209; Project Planner puts them to Brandon). No sound is added for any of them and no credit:\n"
 "    - Low health: point 1 above.\n"
 "    - A mark on the clock or the wave: STATED by the coverage checker: the plan parks the clock at a boss and marks no other minute.\n"
 "    - Weather: STATED by the coverage checker: the plan has none.\n"
 "    - Daily or milestone rewards: STATED (`GAME-PLAN-systems.md`, line 57): `No ads, energy, daily rewards, mail, events or second currency`. The plan rules this one out.\n"
 "    - Touch feedback on a phone: point 7 above; it is not a sound.")
open(p, 'w', encoding='utf-8').write('\n'.join(L))
