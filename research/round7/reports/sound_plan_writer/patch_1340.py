#!/usr/bin/env python3
"""patch_1340.py: ruling SND-21 of Project Planner (1:32 PM). Run once after patch_1335.py.
1. Struck: the member `An owned pack thing is chosen in the Stable` (U026). No kind of pack thing is a mount; a pack
   horse cloth is stepped to in the Stable, and the stepper is on the map already (U010). 11.2 point 16 says so.
2. The mails SND-15 and SND-16 as the writer still holds them go into the record: rulings/SND-15.received.txt and
   rulings/SND-16.received.txt (written by hand beside this patch; lay.py carries them).
No cue row, no tier and no credit figure moves."""
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)

L = open('src/things.txt', encoding='utf-8').read().split('\n')
k = [i for i, l in enumerate(L) if l.startswith('An owned pack thing is chosen in the Stable |')]
assert len(k) == 1
del L[k[0]]
open('src/things.txt', 'w', encoding='utf-8').write('\n'.join(L))

s = open('SOUND.frame.md', encoding='utf-8').read()
a = "an owned pack thing worn or chosen in the Outfitter, the Loadout and the Stable (U024, U025, U026);"
assert s.count(a) == 1
s = s.replace(a, "an owned pack thing worn in the Outfitter and chosen in the Loadout (U024, U025);")
a = "since a state of a page is read, not announced, and the store's sheets are the phone's. No sound is added and no credit."
assert s.count(a) == 1
s = s.replace(a, "since a state of a page is read, not announced, and the store's sheets are the phone's. "
                 "In the Stable a horse cloth is stepped to, the stepper is on the map (U010), and no kind of pack thing is a mount (ruling of Project Planner, Dec 2, 1:32 PM; STATED, `PACKS.md`, line 128, the six kinds; `GAME-PLAN-systems.md`, line 400). "
                 "No sound is added and no credit.")
open('SOUND.frame.md', 'w', encoding='utf-8').write(s)

patch('notes.py', [
("The member for the Stable waits for a pack that puts a thing there: none of the six kinds of `PACKS.md` section 5 is a mount (MEASURED by the writer's read of that section).",
 "The Stable gets no member (ruling SND-21 of Project Planner, 1:32 PM): none of the six kinds of `PACKS.md` section 5 is a mount, and a pack horse cloth is one more value of the stepper that the map holds already (U010). "
 "The mails SND-15 and SND-16 are in `rulings/`, as far as the writer still holds them; each file says what is not held."),
])
patch('lay.py', [
("'planmap.py', 'plan_points.py', 'PLAN-LINES.tsv']", "'planmap.py', 'plan_points.py', 'PLAN-LINES.tsv',\n           'rulings/SND-15.received.txt', 'rulings/SND-16.received.txt']"),
("os.makedirs(os.path.join(rec, 'src'))\n", "os.makedirs(os.path.join(rec, 'src'))\nos.makedirs(os.path.join(rec, 'rulings'))\n"),
])

# 3. Ruling SND-22 of Project Planner (1:33 PM), found by the coverage checker: rule 6 of 5.8 says what the map's
#    rule row for the store's own sheet says (STO:7). The first sentence no longer names the purchase sheet.
s = open('SOUND.frame.md', encoding='utf-8').read()
a = "6. Under a full-screen ad or the store's purchase sheet the game makes no sound."
assert s.count(a) == 1
s = s.replace(a, "6. Under a full-screen ad the game makes no sound.")
a = ("No sound plays while an ad is awaited. A state of a pack's page that the game reads with no press,")
assert s.count(a) == 1
s = s.replace(a, "No sound plays while an ad is awaited. STATED (`STORES.md`, line 176): the gate `silences and restores the game's sound round anything that covers the whole screen`. "
                 "Under the store's purchase sheet the game adds no sound of its own: the menu's music and air carry on unchanged; if the phone takes the sound away they fade out in about 0.2 seconds and come back the same way when the sheet is gone "
                 "(ruling of Project Planner, Dec 2, 1:33 PM; these are the words of the rule row of the map, STO:7). "
                 "UNKNOWN: whether a store's purchase sheet takes the game's sound on an iPhone or on an Android phone. No page was read on it. It is measured on a device with the store build, where the packs are on; the showcase build holds no purchase code. "
                 "A state of a pack's page that the game reads with no press,")
open('SOUND.frame.md', 'w', encoding='utf-8').write(s)
