#!/usr/bin/env python3
"""patch_1230.py: faults 13 to 18 of sound_coverage_checker (12:18 PM). Run once; kept for the record."""
L = open('SOUND.frame.md', encoding='utf-8').read().split('\n')
def rep(prefix, new):
    hit = [i for i, x in enumerate(L) if x.startswith(prefix)]
    assert len(hit) == 1, (prefix, len(hit))
    L[hit[0]:hit[0] + 1] = new
rep('- PROPOSAL (Project Planner): a sound heard many times a second has up to 5 takes;', [
 "- PROPOSAL (Project Planner): a sound heard many times a second has up to 5 takes; the fourth and fifth are bought in tier `should`. A sound heard about once a second has up to 3. A rare sound has 1. The two rows with more takes are sets of surfaces (below). MEASURED among the {{= n(C['sfx_cues']) }} sound effects (the {{= len(music) }} music tracks, one take each, are rows of `cues.tsv` too and are not counted here): {{= '; '.join('%s with %d' % (n(tk(k)), k) for k in [1, 2, 3, 4, 5, 6, 7, 8] if tk(k)) }} (sounds with takes)."])
rep('- PROPOSAL: this file adds no setting. Ambience beds follow Effects volume. Stingers follow Music volume.', [
 "- PROPOSAL: this file adds no setting. Ambience beds follow Effects volume. Only the looping music tracks follow Music volume. Every one-shot of group S follows Effects volume: the eight war horns (S009 to S016), the warning drum (S017) and the stingers ({{= ', '.join(c['id'] for c in cues if c['group'] == 'S' and c['id'] not in music and c['id'] > 'S017') }}). The reason: a player with Music at 0 and Effects on must still hear the boss warning, which is a sound effect (5.6) and a cue that carries meaning (5.9). STATED (`PRACTICE.md`, line 207, a player of a game of this kind): `Background music off, sound effects on.` PROPOSAL of the coverage checker (12:18 PM), taken by the writer; Project Planner rules."])
open('SOUND.frame.md', 'w', encoding='utf-8').write('\n'.join(L))
CK = 'the coverage checker, 12:18 PM'
W = []
W.append("W048 | when | * | When the smoke circle is laid, and once for the whole circle when it burns, however many foes are inside; no play for each foe and none for each tick of damage (5.4); Smite from rank 3. | %s, fault 15: 5.4 has no sound for a tick of damage" % CK)
W.append("W048 | name | a tick of the smoke burns the foes inside | the smoke burns | %s, fault 15" % CK)
for i in range(9, 17):
    W.append("S%03d | when | (and before the lord, see note) | | %s, fault 16: 5.6, before a lord there is no horn (`ENEMIES-lords.md` line 26 names an entrance sound and no horn)" % (i, CK))
for i in [9, 10] + list(range(12, 22)) + [23, 25, 26, 27]:
    W.append("A%03d | when | * | While the drawn prop is in view, at gaps set by the build | %s, fault 18: 5.9, every sound doubles something that is drawn" % (i, CK))
open('src/words.txt', 'a', encoding='utf-8').write('\n'.join(W) + '\n')
print(len(W))
