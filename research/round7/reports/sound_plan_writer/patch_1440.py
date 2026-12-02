#!/usr/bin/env python3
"""patch_1440.py: ruling SND-26 of Project Planner (2:36 PM). Run once after patch_1420.py.
The Music Plan went to Brandon as version 2 (STATED by Partner to Project Planner: sent Dec 2, 2026, 2:30 PM MT).
1. MUSIC-PLAN.md: a copy, byte for byte, of the document as he got it (lead/music/MUSIC-PLAN.partner-v2.md); it goes into
   game-plan/sound/. No script writes or reads it; this patch copies it once and checks its sha256.
2 to 8. Words of SOUND.md: section 1 names the file; section 7 says how it went to him, the route of his files, the table
   of places and rows, the best file and the layers; 5.8 points 2 and 3 say how a supplied track is kept and held.
No row of cues.tsv, music.tsv or coverage.tsv changes, and no count and no credit figure."""
import csv, hashlib, os, shutil
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'lead', 'music', 'MUSIC-PLAN.partner-v2.md')
SHA = 'faf22cb3b3ab24c64c31593a1a66f61b5a1609f1f0877ea20266f955d5ed968d'
shutil.copyfile(SRC, os.path.join(HERE, 'MUSIC-PLAN.md'))
assert hashlib.sha256(open(os.path.join(HERE, 'MUSIC-PLAN.md'), 'rb').read()).hexdigest() == SHA
MP = open(os.path.join(HERE, 'MUSIC-PLAN.md'), encoding='utf-8').read()

# the table of point 5, checked against the Music Plan's two lists and against cues.tsv before it is written
cue = {r['id']: r['name'] for r in csv.DictReader(open(os.path.join(HERE, 'cues.tsv'), encoding='utf-8'), delimiter='\t')}
ROWS = [  # place, the words that open its entry in the Music Plan, its name there, row here, words the row's name must hold
    ('1', '1. **Menu.**', 'Menu', 'S027', 'Title and menus'),
    ('2', '2. **Borderland Keep**', 'Borderland Keep', 'S001', 'Borderland Keep'),
    ('3', '3. **Boss.**', 'Boss', 'S018', 'Boss fight music'),
    ('4', '4. **Lord.**', 'Lord', 'S020', 'Lord fight music'),
    ('5', '5. **Win.**', 'Win', 'S024', 'Victory screen music'),
    ('6', '6. **Loss.**', 'Loss', 'S026', 'Defeat screen music'),
    ('7', '7. **Blackwood Weald**', 'Blackwood Weald', 'S002', 'Blackwood Weald'),
    ('8', '8. **Blighted Mire**', 'Blighted Mire', 'S003', 'Blighted Mire'),
    ('9', '9. **Scorched Wastes**', 'Scorched Wastes', 'S004', 'Scorched Wastes'),
    ('10', '10. **Frostpeak Pass**', 'Frostpeak Pass', 'S005', 'Frostpeak Pass'),
    ('11', '11. **Ashen Citadel**', 'Ashen Citadel', 'S006', 'Ashen Citadel'),
    ('12', '12. **Gloaming Glade**', 'Gloaming Glade', 'S007', 'Gloaming Glade'),
    ('13', '13. **Highdawn Terrace**', 'Highdawn Terrace', 'S008', 'Highdawn Terrace'),
    ('extra 1', '1. A track of its own for the Dawn Archon', 'A track of its own for the Dawn Archon', 'S021', 'Dawn Archon'),
    ('extra 2', '2. A second track for each land that takes over from level 6', 'A second track for each land that takes over from level 6', None, None),
    ('extra 3', '3. The ending of the campaign', 'The ending of the campaign', 'S032', 'campaign ending'),
    ('extra 4', '4. The credits', 'The credits', 'S033', 'credits'),
    ('extra 5', '5. The world map', 'The world map', 'S028', 'World Map'),
    ('extra 6', '6. The store', 'The store', 'S029', 'Store'),
]
table = ['| Place in the Music Plan | Its name there | Row here |', '|---|---|---|']
for place, opens, name, cid, must in ROWS:
    assert MP.count('\n' + opens) == 1, opens
    if cid:
        assert must in cue[cid], (cid, cue[cid])
    table.append('| %s | `%s` | %s |' % (place, name, cid or 'no row (eight rows are added if he picks them)'))
EXAMPLE = 'Dusk Knight - Music - Land 1 Borderland Keep'
for q in (EXAMPLE, 'The Builder makes the small web copies.', '2 minutes at least for a land, longer is better', '## How to hand them over', '# Dusk Knight - Music Plan', '## The 13 tracks'):
    assert q in MP, q

def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)

WENT = ("it went to him on Dec 2, 2026, at 2:30 PM MT as version 2, the document `Dusk Knight - Music Plan` in Partner's chat (STATED by Partner to Project Planner), and the copy is `MUSIC-PLAN.md`")
patch('SOUND.frame.md', [
# point 2, section 1
("and `src/things.txt` (the things the writer put on the map). The scripts:",
 "and `src/things.txt` (the things the writer put on the map). "
 "`MUSIC-PLAN.md` is the Music Plan as Brandon got it on Dec 2, 2026, at 2:30 PM MT (version 2, by Partner with Project Planner, the document `Dusk Knight - Music Plan` in Partner's chat; STATED by Partner to Project Planner), copied word for word; "
 "it is a PROPOSAL and no script reads it; where it and this file differ in wording, section 7 of this file says what the build does, and his own picks stand above both. The scripts:"),
# point 3, section 7, second bullet
("by Partner with Project Planner (the Music Plan): 13 places,", "by Partner with Project Planner (the Music Plan; " + WENT + "): 13 places,"),
# point 4 and point 5, section 7, third bullet and the new bullet with its table
("- PROPOSAL of Project Planner: his files are named to the build by an addendum of Project Planner and stand in `sound.musicFiles` of the config. This list keeps its",
 "- PROPOSAL of Partner with Project Planner (the Music Plan, `How to hand them over`): before the build chat exists he gives the files to Project Planner, who lays them in the repo and names them in `sound.musicFiles` of the config; "
 "from the start of the build chat on he gives them to the build chat, and the Builder takes each in by the kit's rule (`kit/06-ASSETS.md`, `Music and sounds`) and names it in `sound.musicFiles`. No addendum is needed for a music file. This list keeps its"),
("the tiers of the table are for the generated line and are not changed.\n",
 "the tiers of the table are for the generated line and are not changed.\n"
 "- The places of the Music Plan and the rows of this list, so that a file he names by its place finds its row (MEASURED: `MUSIC-PLAN.md`, its table `The 13 tracks` and its list of extras, read against `cues.tsv` by the writer's script):\n"
 "\n" + '\n'.join(table) + "\n"
 "\n"
 "He was told to name each file by its place; the document's example: `" + EXAMPLE + "`.\n"
 "\n"),
# point 6, section 7, what he was told to look for
("or a shorter one that can repeat; one composer or one pack where he can.\n",
 "or a shorter one that can repeat; one composer or one pack where he can; the best file he can get (WAV where the site offers it, else the highest quality MP3); the separate layers of a track (stems) where a site offers them. "
 "PROPOSAL of Project Planner: nothing in this plan uses the layers; if he supplies them they are kept with the original and logged.\n"),
# point 7, 5.8 point 2
("and MP3 plays in every browser ([MDN, audio codecs](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs), read Dec 2, 2026).\n",
 "and MP3 plays in every browser ([MDN, audio codecs](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs), read Dec 2, 2026). "
 "PROPOSAL of Project Planner (Dec 2, 2026): a supplied music track is kept in the repo as it came; the file the game loads is an MP3 copy that a build script makes from it (he was told, in the Music Plan's words: `The Builder makes the small web copies.`).\n"),
# point 8, 5.8 point 3
("Only the playing music track is held decoded.\n",
 "Only the playing music track is held decoded. "
 "PROPOSAL of Project Planner (Dec 2, 2026): a supplied track is used at its own length (section 7) and can be long. The Music Plan asks for `2 minutes at least for a land, longer is better`, "
 "and the stage tracks of Halls of Torment run 5:56 to 8:05 (STATED, section 4.2). MEASURED: computed: held decoded, a stereo track of 7 minutes at 44,100 samples a second in 32-bit samples is "
 "420 x 44,100 x 2 x 4 = {{= n(420 * 44100 * 2 * 4) }} bytes, about {{= n(round(420 * 44100 * 2 * 4 / 1000000)) }} MB. "
 "So how a long track is held on a phone (whole, at a lower rate, in mono, or in parts) is the Builder's to decide and to measure on a phone; UNKNOWN today. "
 "And the boss track must be ready at ring lock: the warning before a boss gives 3.0 s (5.6).\n"),
])

patch('lay.py', [
("SOUND = ['cues.tsv', 'music.tsv', 'coverage.tsv',", "SOUND = ['cues.tsv', 'music.tsv', 'MUSIC-PLAN.md', 'coverage.tsv',"),
("'rulings/SND-25.received.txt',", "'rulings/SND-25.received.txt', 'rulings/SND-26.received.txt',"),
])
patch('notes.py', [
("`render.py` reads his new words for its check of quotes.",
 "`render.py` reads his new words for its check of quotes. "
 "Ruling SND-26 of Project Planner, 2:36 PM (`patch_1440.py`; the mail is whole in `rulings/SND-26.received.txt`): `MUSIC-PLAN.md` in `game-plan/sound/` is a copy, byte for byte, of the Music Plan as Brandon got it; "
 "it is Partner's document with Project Planner, no script writes or reads it, and the patch checked its sha256 when it copied it. Section 7 has the table of its places and the rows of this list, checked by the patch against the document and `cues.tsv`."),
])
