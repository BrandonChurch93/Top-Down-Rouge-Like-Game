#!/usr/bin/env python3
"""patch_1250c.py: small things after patch_1250f.py (the ruling SND-14): labels in render.py, 11.3 point 2.
Run once; kept for the record."""
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)
patch('render.py', [
("            out.append('%s (%s):' % (GROUP_NAME[g], g))\n            out.append('')\n            out.append('| Sound | Used by | How many |')",
 "            out.append('%s (%s):' % ('The boss warning, the music and the stingers' if g == 'S' else GROUP_NAME[g], g))\n            out.append('')\n            out.append('| Sound | Used by | How many |')"),
("        out.append('| Music tracks, listed apart | %d | | | | | |' % C['music_tracks'])\n",
 "        out.append('| Music tracks, listed apart | %d | | | | | |' % C['music_tracks'])\n        out.append('| Stingers, listed with the music | %d | | | | | |' % C['stingers'])\n"),
])
patch('SOUND.frame.md', [
("2. The music: supplied or generated; if generated, one take or two.",
 "2. The music: supplied or generated; if generated, one take or two. With it, where the stingers come from: supplied with the tracks, cut from them, or generated."),
])
