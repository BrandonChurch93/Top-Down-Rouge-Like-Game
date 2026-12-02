#!/usr/bin/env python3
"""patch_1500.py: ruling SND-28 of Project Planner (2:59 PM). Run once after patch_1450.py.
Section 7 is read by the Builder; by house rule 16 (kit/shared/HOUSE-RULES.md) the music he supplies is cleared and no
licence question is raised. Two lines of section 7 read as a caution: the Brotato bullet goes whole, and the store film
bullet loses its clause on rights. The table of 4.2 and section 9.4 stay. No list, no script result, no figure changes."""
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)

patch('SOUND.frame.md', [
("- STATED for the caution: Brotato shipped on six stock tracks and then paid for five composed ones so that streamers got no claims (section 4.2).\n", ""),
("[Google Play, preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)), and Apple asks for marketing rights to its music: `ensure you have the appropriate licensing rights for your marketing use in all territories.`\n",
 "[Google Play, preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)). So the store film has to read with the sound off (PROPOSAL of Project Planner).\n"),
])
patch('lay.py', [("'rulings/SND-27.received.txt',", "'rulings/SND-27.received.txt', 'rulings/SND-28.received.txt',")])
patch('notes.py', [
("it is kept in the writer's folder.",
 "it is kept in the writer's folder. "
 "Ruling SND-28 of Project Planner, 2:59 PM (`patch_1500.py`; the mail is whole in `rulings/SND-28.received.txt`): by house rule 16 the music he supplies is cleared and the Builder raises no licence question, "
 "so section 7 lost the bullet on Brotato (the row of the table in 4.2 stays) and the clause on rights in the bullet on the store film. No list, no script result and no figure changed."),
])
