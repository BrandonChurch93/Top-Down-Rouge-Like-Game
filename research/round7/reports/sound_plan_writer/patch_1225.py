#!/usr/bin/env python3
"""patch_1225.py: NOTES.md brought up to the build on the reader's sheet of 12:12 PM. Run once; kept for the record."""
L = open('notes.py', encoding='utf-8').read().split('\n')
def rep(prefix, new):
    hit = [i for i, x in enumerate(L) if x.startswith(prefix)]
    assert len(hit) == 1, (prefix, len(hit))
    L[hit[0]:hit[0] + 1] = new
rep('7. The order of spending in `ORDER.tsv`', [
 "7. The order of spending in `ORDER.tsv`: first takes by tier and group, then the further takes.",
 "8. Words changed in finished cues after the coverage checker's reading of 12:10 PM (`src/words.txt`, each line with its reason; `MERGE-LOG.tsv` has them): the elite arrival, its leaving and the veteran layer are no bell (a mailed fist on a shield boss, a spear butt); the land 8 music holds no bell; no music row holds a horn; the death prompt and the lord's phase gate are no drum (a far oak door, a gate bar); Saint's Ray is a rubbed bronze bowl; the fur body struck has no cry; words that leaned on another sound and open counts are made plain.",
 "9. A row that is a set of surfaces has its own words for each take (`src/sets.txt`, `SETS.tsv`): the seven walls of the entry (B001) and six grounds under the gallop (M010: land 1; lands 2 and 7; land 3; land 4; land 5; lands 6 and 8). Which lands share a ground is mine.",
 "10. A purchase and a bought rank have one take each (U021, U022), as cues that carry meaning.",
 "11. The Crag Wyvern Matriarch's reader row of two moments is two cues: the thud at the strike (the reader's row) and the crack at the tell (added by the writer, `must`, 1 take).",
 "12. Eleven reader rows whose loop cell said loop are one-shots (a step that code repeats, a tell or rest of fixed length, a sound that fades); two whose words say `made to loop` are loops (`src/edits.txt`)."])
rep('1. Two single deep drum strokes are not attacks', [
 "1. Loops at 4 s. `CHECK-TASK.md` point 7 asks that every loop be 4 s or longer; the list now generates every loop at 4 s or more (`rates.json`, `loop_min_s`). It costs credits (the numbers checker measured 5,880 before the reserve on the build of 12:01 PM) and lifts the first batch from 2,480 to {n(B['first_batch']['credits'])}, so its first number is {n(B['first_batch']['number'])}, not 2,500. Recommendation: keep it; a 2 s gallop loop is heard as a rhythm."])
rep('3b. The entry of a boss or giant (B001)', [
 "3b. Music inside a sound effect (the numbers checker, 12:05 PM, point 7): D076, D142, D149, D156, D160 ask for a choir or pillar chord, and the stingers S019, S022, S023, S025, S030, S031 are short pieces of music at the effect rate. Recommendation: keep them as effects (they are single events under 5 s, and the music line is priced by the minute), and say so in 5.6. Not changed.",
 "3d. A tell sound shorter than its tell (the coverage checker, 12:10 PM): 12 tell sounds are under 0.6 of their tell time. Recommendation: allow it; a tell sound marks the start of the warning and the mark on the ground carries the rest. It is gap 12 of 11.2 until ruled.",
 "3e. Ten press and reward sounds are longer than 0.3 s (the coverage checker's `flags.tsv`: R008, R009, R022, U020, U021, U023, U024, U026, U029, U030). They are confirmations and rewards, not plain presses. Not changed.",
 "3f. The coverage checker's matcher reads the first word of a cue's moment. On this build it finds a tell and a strike for 145 of the 192 boss attacks. For the other 47, `attack_rows.py` finds a reader row that names the missing tell (15) or strike (36) and its cue or rule in `coverage.tsv` for every one (`ATTACK-ROWS.tsv`); most are rows joined to a family sound, whose moment cell is the family's. Recommendation: none needed in the list; the map is `coverage.tsv`."])
rep('3c. The first batch takes D001 (the phase gate)', [
 "3c. The bells of the knight's side (Thunder Bell, Doom Bell, the evolution bell, the small hand bell of the menu) now stand in the bell order of 4.1 rule 6 as dry, close and cut short. Whether they can be told from the body bells of lands 3 and 8 is UNKNOWN until heard."])
rep('- Group B is being checked by four checkers against the 72 cards.', [
 "- Group B was checked by four checkers against the 72 cards of all eight lands (`src/card_check.txt`). No checker has read the reader's shared strike rows, entry classes, flinch reads or kit tell rows (the reader's own limit, carried to `SOUND.md` 11.2, point 11)."])
open('notes.py', 'w', encoding='utf-8').write('\n'.join(L))
