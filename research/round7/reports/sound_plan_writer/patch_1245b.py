#!/usr/bin/env python3
"""patch_1245b.py: NOTES.md says what patch_1245.py did. Run once after patch_1245.py; kept for the record."""
p = 'notes.py'
L = open(p, encoding='utf-8').read().split('\n')
i = [k for k, x in enumerate(L) if x.startswith('11. The Crag Wyvern Matriarch')][0]
j = i + 1
while j < len(L) and L[j][:3] in ('12.', '13.', '14.'):
    j += 1
num = int(L[j - 1].split('.')[0]) + 1
L.insert(j, "%d. After the coverage checker's second pass of 12:31 PM (`patch_1245.py`): four reader rows whose own words say a family sound plays now use that sound (`src/uses.txt`); four moments of boss attacks that no reader row names are on the map with no new sound (`src/things.txt`, `SOUND.md` section 11.2 point 13); the bell table of 4.1 rule 6 has lands 6 and 7, and the music of land 1 and two stingers hold no bell; the doubled ending and the space before a comma are taken off by `build.py`; words of L016, L068, L069, L071, P007, A014, A060, B660, D002, S011, S015 (`src/words.txt`). No sound added, no credit moved." % num)
open(p, 'w', encoding='utf-8').write('\n'.join(L))
