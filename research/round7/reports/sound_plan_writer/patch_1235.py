#!/usr/bin/env python3
"""patch_1235.py: the eight points of sound_numbers_checker of 12:20 PM. Run once; kept for the record."""
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)
patch('budget.py', [
("        if c is None:\n            nocue += n_items\n            continue\n        used_cues.add(c['id'])\n        cost545 += n_items * c['one'] * full_takes[c['id']]\n        takes545 += n_items * full_takes[c['id']]\n",
 "        if c is None:\n            nocue += n_items\n            continue\n        # an item row can use more than one cue (coverage.tsv, cue_ids): every one of them is counted\n        for cc in [c] + [SFXID[i] for i in COVIDS.get('ELB:' + e['row'], []) if i != c['id'] and i in SFXID]:\n            used_cues.add(cc['id'])\n            cost545 += n_items * cc['one'] * full_takes[cc['id']]\n            takes545 += n_items * full_takes[cc['id']]\n"),
("    cuerow = {}\n    for r in sfx:\n",
 "    SFXID = {r['id']: r for r in sfx}\n    COVIDS = {r['reader_row']: [x.strip() for x in r['cue_ids'].split(';') if x.strip()]\n              for r in read_tsv(os.path.join(HERE, 'coverage.tsv')) if r['kind'] == 'event'}\n    cuerow = {}\n    for r in sfx:\n"),
])
patch('SOUND.frame.md', [
("ElevenLabs states `about 900 per minute`, [ElevenLabs, music terms](https://elevenlabs.io/music-terms), read Dec 2, 2026):",
 "ElevenLabs states `about 900 per minute`, [ElevenLabs, pricing](https://elevenlabs.io/pricing), read Dec 2, 2026):"),
("the peak `should not be higher than -1 dB` (", "the peak `should not not be higher than -1 dB` (the page's own letters, a slip of the page; "),
("`## Source split` and the totals table, lines 154 to 158): that list had 193 cue IDs, of which 49 were paid candidates to be generated (67.0 seconds) and 144 were `free-library cues or local recipes`;",
 "`## Source split`, line 31, and the totals table, lines 154 to 158): that list had 193 cue IDs, of which 49 were paid candidates to be generated (67.0 seconds) and 144 were `free-library cues or local recipes` (line 31);"),
("So the cap holds even if a script is wrong. The limit is on the key",
 "So the cap holds even if a script is wrong. By the page's words the limit is a monthly one: it starts again each month, so for a buy that runs over a month's end the script's own running total (below) is the cap for the whole, and the key's limit is set anew. The limit is on the key"),
])
open('src/words.txt', 'a', encoding='utf-8').write(
 "W051 | sl | rim sings one soft even note | rim gives one soft even ringing note | the numbers checker, 12:20 PM, point 5: sings can be read as a voice\n"
 "B016 | sl | short and dull; made to repeat as single steps. | short and dull, a single step. | the numbers checker, 12:20 PM, point 6: a one-shot; the game plays it again for each step\n")
