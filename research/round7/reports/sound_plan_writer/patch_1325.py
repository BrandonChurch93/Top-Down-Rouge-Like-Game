#!/usr/bin/env python3
"""patch_1325.py: the coverage checker's list of 1:18 PM (SND-17 point 3) and the ruling SND-19 of Project Planner
(1:22 PM) on it: what the plan as pushed (commit 5cf695e2) holds that the readers' sheets do not name.
No new row of the list, no figure of the budget moves.
- 6 members go on the map with a sound that stands (SND-19 point 6), and 2 members of R025 (point 5): src/things.txt.
- One rule of play row with 6 members for the silent things of PACKS.md (point 7): src/things.txt, fourth field
  `rule`, a thing that starts with `event: ` is the row itself; build.py learns both.
- R025 plays also when Skip lands on the card at rest (SCREENS-run.md lines 633 and 677, LR495; point 5).
- 11.2 gets point 15 (a pack thing heard in a run, point 8) and point 16 (what the map gained).
Run once after patch_1320.py."""
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)

patch('build.py', [
("            got = []\n            for t in parse_rows(a[3]):\n                for c in used.get(t, []):\n                    if c not in got:\n                        got.append(c)\n            if not got:\n",
 "            if a[3] == 'rule':\n"
 "                # a thing that is silent by a rule of play: no cue, and the why is the rule\n"
 "                ev = a[0].startswith('event: ')\n"
 "                cov.append({'thing': a[0][7:] if ev else a[0], 'kind': 'event' if ev else 'member', 'group': readers[a[2]]['group'], 'plan_ref': a[1],\n"
 "                            'reader_row': a[2], 'cue_ids': '', 'note': 'no sound file, a rule of play, added by the writer: ' + a[4]})\n"
 "                continue\n"
 "            got = []\n            for t in parse_rows(a[3]):\n                for c in used.get(t, []):\n                    if c not in got:\n                        got.append(c)\n            if not got:\n"),
])
patch('counts.py', [
("    for c in cov:\n        if c['kind'] == 'event':\n            by.setdefault(c['reader_row'].split(':')[0], 0)\n",
 "    for c in cov:\n        if c['kind'] == 'event' and 'added by the writer' not in c['note']:    # the writer's rule row is no reader's row\n            by.setdefault(c['reader_row'].split(':')[0], 0)\n"),
("    js['writer_things'] = len([c for c in cov if c['note'].startswith('added by the writer')])\n",
 "    # the moments of boss attacks the writer put on the map, and apart from them the things of the plan as pushed\n"
 "    js['writer_things'] = len([c for c in cov if c['note'].startswith('added by the writer') and '5cf695e2' not in c['note']])\n"
 "    js['writer_things_plan'] = len([c for c in cov if 'added by the writer' in c['note'] and '5cf695e2' in c['note'] and c['cue_ids'].strip()])\n"
 "    js['writer_things_plan_rule'] = len([c for c in cov if 'added by the writer' in c['note'] and '5cf695e2' in c['note'] and not c['cue_ids'].strip()])\n"),
])
W = "the plan at commit 5cf695e2 (the coverage checker, 1:18 PM; ruling SND-19 of Project Planner, 1:22 PM)"
RULE = ("No sound of its own. The game makes no sound for it: a state of a page is read, not announced, and the store's sheets are the phone's. "
        "Ruling of Project Planner (Dec 2, 1:22 PM) on a PROPOSAL of the coverage checker; the plan at commit 5cf695e2")
OWN = "PACKS.md section 8, line 196 (`Owned: each thing stands with its kind, after the base things.`)"
T = [
 "Screen 4 dimmed `Skip` (run.card.tool_dim_skip, `No item to skip`) | GAME-PLAN-text.md line 171 (LR493) | RUN:5 | RUN:5 | `Skip` is dimmed on a hand of supplies alone; the press on it sounds as the press on dimmed `Reroll`, `Hold` and `Banish`; " + W,
 "The list of pack cards scrolls | PACKS.md section 4 (The list); line 251 (`a list that scrolls`) | MNU:10 | MNU:10 | the scroll rows of the readers name no pack page; the answer is theirs; " + W,
 "The tiles of a pack's page scroll | PACKS.md section 5 (A pack's page), line 128; line 251 (`Twelve things, two of each kind`) | MNU:10 | MNU:10 | the scroll rows of the readers name no pack page; the answer is theirs; " + W,
 "An owned pack thing is worn in the Outfitter | " + OWN + " | MNU:26 | MNU:26 | a pack thing sounds as the base things of its kind; " + W,
 "An owned pack thing is chosen in the Loadout | " + OWN + " | MNU:27 | MNU:27 | a pack thing sounds as the base things of its kind; " + W,
 "An owned pack thing is chosen in the Stable | " + OWN + "; line 195 names the Stable among the places of pack things | MNU:28 | MNU:28 | a pack thing sounds as the base things of its kind; none of the six kinds of PACKS.md section 5 is a mount, so this member waits for a pack that puts a thing in the Stable; " + W,
 "Screen 9: `Skip` on Moments 1 to 3 lands on the card at rest | SCREENS-run.md line 633 (LR495) | RUN:44 | RUN:44 | the card's sound plays also when the card is reached by `Skip`, as the chest's summary sound does; " + W,
 "Screen 10: `Skip` on Moments 1 to 3 lands on the card at rest | SCREENS-run.md line 677 (LR495) | RUN:44 | RUN:44 | the card's sound plays also when the card is reached by `Skip`, as the chest's summary sound does; " + W,
 "event: A state of a pack is read with no press, or the store's own sign-in sheet shows | PACKS.md section 6 states 2, 9, 10, 11 and 12 (lines 151 and 158 to 161); section 7 (line 185) | STO:7 | rule | " + RULE,
 "`Cannot reach the store.` shows as a pack page opens, with no press | PACKS.md section 6 state 2, line 151 | STO:7 | rule | " + RULE,
 "`Owned` is read with no press: already owned by the account | PACKS.md section 6 state 9, line 158 | STO:7 | rule | " + RULE,
 "`Owned` is read with no press: a new phone or a reinstall | PACKS.md section 6 state 11, line 160 | STO:7 | rule | " + RULE,
 "`Owned` still reads with no network | PACKS.md section 6 state 12, line 161 | STO:7 | rule | " + RULE,
 "The things of a refunded pack leave and what was worn falls back to the base thing | PACKS.md section 6 state 10, line 159 | STO:7 | rule | " + RULE + ". The one notice of the state has its sound (U003)",
 "The store's own sign-in sheet that a restore may raise | PACKS.md section 7, line 185 | STO:7 | rule | " + RULE,
]
s = open('src/things.txt', encoding='utf-8').read().rstrip('\n')
open('src/things.txt', 'w', encoding='utf-8').write(s + '\n' + '\n'.join(T) + '\n')
s = open('src/words.txt', encoding='utf-8').read().rstrip('\n')
s += ("\nR025 | when | before `CONTINUE` | before `CONTINUE`. It plays also when `Skip` on Moments 1 to 3 lands on the card at rest; the sounds of the Moments skipped fade out in about 80 ms and are not cut"
      " | ruling SND-19 of Project Planner, 1:22 PM, point 5: the plan at commit 5cf695e2 has `Skip` land on the card at rest (SCREENS-run.md lines 633 and 677, LR495); as R021 plays when the chest's summary is reached by Skip\n")
open('src/words.txt', 'w', encoding='utf-8').write(s)

P15 = ("15. A pack thing that is heard in a run (a gap of the plan, for Brandon; no row and no figure). PROPOSAL (ruling of Project Planner, Dec 2, 1:22 PM, on a PROPOSAL of the coverage checker): a pack thing that is heard in a run, the kind `WEAPON` first, brings its own rows of this list when the pack is designed, and they are paid from a number he states then. "
       "STATED: `PACKS.md`, section 14, `How a pack is added later`, names no step for sound (MEASURED by the coverage checker: the words sound and audio stand on 0 lines of that file). No pack is designed, so no row is added here.")
P16 = ("16. What the plan as pushed holds that the readers' sheets do not name (the coverage checker, 1:18 PM; ruling of Project Planner, Dec 2, 1:22 PM). MEASURED by the coverage checker: nothing of it asks for a new row of the list. "
       "MEASURED from `coverage.tsv` (the lines are in `src/things.txt`): {{= C['writer_things_plan'] }} members are on the map with a sound that stands: `Skip` dimmed on a hand of supplies (U017); the scroll of the list of pack cards and of the tiles of a pack's page (U008); an owned pack thing worn or chosen in the Outfitter, the Loadout and the Stable (U024, U025, U026); and `Skip` landing on the card at rest on the reveal of an evolution and of a fusion (R025; STATED, `SCREENS-run.md`, lines 633 and 677, LR495: `lands on the card at rest (Moment 4)`). "
       "One rule of play stands on the map for {{= C['writer_things_plan_rule'] - 1 }} silent things of `PACKS.md` (section 6, states 2, 9, 10, 11 and 12, and the store's own sign-in sheet of section 7): the game makes no sound for them, since a state of a page is read, not announced, and the store's sheets are the phone's. No sound is added and no credit.")
L = open('SOUND.frame.md', encoding='utf-8').read().split('\n')
k = [i for i, l in enumerate(L) if l.startswith('14. Kinds of sound that a game of this sort often has')]
assert len(k) == 1
i = k[0] + 1
while L[i].startswith('    ') or L[i].startswith('\t'):
    i += 1
L.insert(i, P16)
L.insert(i, P15)
open('SOUND.frame.md', 'w', encoding='utf-8').write('\n'.join(L))

# rates.json names the task sheet of Project Planner by its place in the repo (SND-17 point 2)
patch('rates.json', [
("PROPOSAL of Project Planner (CHECK-TASK.md, point 7): every loop is at least 4 s long.",
 "PROPOSAL of Project Planner (Dec 2, 2026; research/round7/lead/sound/CHECK-TASK.md, point 7): every loop is at least 4 s long."),
])

# NOTES.md: point 15 of section 4
s = open('notes.py', encoding='utf-8').read()
a = "\nT = f'''# NOTES of the sound plan writer\n"
assert s.count(a) == 1
s = s.replace(a, "\npl = list(csv.DictReader(open(os.path.join(HERE, 'PLAN-LINES.tsv'), encoding='utf-8'), delimiter='\\t'))\n"
                 "pl_files = ', '.join('`%s`' % f for f in sorted(set(x['file'] for x in pl)))\n" + a)
k = [l for l in s.split('\n') if l.startswith('14. After the ruling of 12:40 PM the writer put')]
assert len(k) == 1
P = ("15. After the rulings of 1:07 and 1:19 PM (SND-17, SND-18; `patch_1315.py`, `patch_1320.py`, `patch_1325.py`): every take of a set of surfaces is bought in the stage of the first takes of its tier, straight after its first one, and `cut.py` never cuts inside a set. "
     "The plan was first read in a trial copy; the plan as pushed is commit 5cf695e2. `planmap.py` made `src/plan_lines.tsv` from the two copies, and `build.py` mended {n(len(pl))} line numbers of the map with it, in {pl_files} (`PLAN-LINES.tsv`); the readers' own sheets still hold the old numbers and are not the writer's to change. "
     "The count of 11.2 point 9 is made by `plan_points.py`. On the coverage checker's list of 1:18 PM and the ruling SND-19 of 1:22 PM, {C['writer_things_plan']} members of the plan as pushed went on the map with a sound that stands, and one rule of play row with {C['writer_things_plan_rule'] - 1} members (`src/things.txt`); no row of the list was added. "
     "The member for the Stable waits for a pack that puts a thing there: none of the six kinds of `PACKS.md` section 5 is a mount (MEASURED by the writer's read of that section).")
s = s.replace(k[0], k[0] + '\n' + P)
open('notes.py', 'w', encoding='utf-8').write(s)

# 5.8 rule 6 says the rule of play of the pack pages too (COUNTS.txt: a rule of play stands in SOUND.md section 5)
L = open('SOUND.frame.md', encoding='utf-8').read().split('\n')
k = [i for i, l in enumerate(L) if l.startswith("6. Under a full-screen ad or the store's purchase sheet the game makes no sound.")]
assert len(k) == 1
L[k[0]] = L[k[0]].rstrip() + (" A state of a pack's page that the game reads with no press, and the store's own sign-in sheet, have no sound either: "
                              "a state of a page is read, not announced, and the store's sheets are the phone's (ruling of Project Planner, Dec 2, 1:22 PM; 11.2, point 16).")
open('SOUND.frame.md', 'w', encoding='utf-8').write('\n'.join(L))
