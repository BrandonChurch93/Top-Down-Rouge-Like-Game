# PCD19: Independent MW label check

MEASURED 2026-11-30 16:36:32 MST. Gate and evidence rows: {'passed': 223}. A count is not an approval. No site or game edits, no Git, no browser. Checked proposed data as submitted, without running the maker script.

All 42 appends match the 111 List B rows still requiring repaint. On Round 5 the appended copy may be clipped on the tile face; the opened view shows it in full.

Picture sample rule fixed before viewing: sort distinct labelled tile codes lexically within each round and take positions 1, floor((n+1)/2) and n (one-based). Inspect all labelled moments/plates of those tiles, without substitution. R5: 1/12/24; R6: 1/9/18.

- input, data5.js: passed. MEASURED 3222650 B; SHA256 e73f35c3670535bf04e1fa6473cf833fb16b317c44cec796283ee68444d7703e.
- input, data5.mwl.proposed.js: passed. MEASURED 3225501 B; SHA256 931abfa9f74eee1cf14f05618bafe518c9085ff15823217c918a841d883a4e6a.
- input, data6.m0b.r2.proposed.js: passed. MEASURED 9396088 B; SHA256 831614ef15d861f1656a03e889211cc3f1bf15fbffc374b9cb2b1a9d6ec1f987.
- input, data6.mwl.proposed.js: passed. MEASURED 8999132 B; SHA256 a2f22150d93652474a8ee0366863031501e25395806b344c7319e26776276f0a.
- input, MW-LABELS-STILLS.tsv: passed. MEASURED 27143 B; SHA256 1ad72ffe1e1fc5f8ac98dfb2f6e46a7914f1e4b29b3db38f3702484aa6555c78.
- 2, Round 5 page data: passed. MEASURED 24/835 tiles changed; only appended note text (or replaced null by the new label); reversing just the appends makes the whole parsed object deep-equal including every array order and every other key. Field problems: none. Complete changed notes span 120–413 characters.
- 1, Round 6 page data: passed. MEASURED 18/536 tiles changed; only one appended faceLines label per changed tile, with old lines identical in order; tellKeys unchanged; reversing just the appends makes the whole parsed object deep-equal including every array order and every other key. Field problems: none. No non-whitespace difference beyond these appends.
- 2, Round 5 tile and opened view: passed. MEASURED by source: app.js:379 lines4 adds t.note; :674–675 lines5 calls it; :752 tile and :765 opened view both call lines5. style.css:188 clamps the tile’s note to three lines and hides overflow; .lines4 .ln at :194 in the opened view has no clamp. A long note can lose label text on the tile, but it is available in full in the opened view. Not a browser test.
- 4, List B subtraction: passed. MEASURED 141 minus 18 done ({'AT94-4': 1, 'AT95-1': 1, 'AT114-3': 1, 'AT115-1': 1, 'AT183-1': 9, 'AT184-1': 5}) minus 12 preview ({'preview r5': 5, 'preview r6': 5, 'preview tk': 2}) = 111 still rows; TSV has 111. Missing: none; extra: none; duplicates: none.
- 3, bidirectional tile coverage: passed. MEASURED 42 labelled tiles, 42 TSV tile groups. Label without row: none; row without label: none.
- 5, excluded classes and pure keep/unknown tiles: passed. MEASURED 360 excluded still-tile records across class bins {'boss': 91, 'lord': 59, 'elite': 92, 'regular': 25, 'giant': 32, 'fixture (no enemy author)': 41, 'UNKNOWN': 20}; intersections with labels: none. On composite parents, only affected IDs qualified, not the retained land acts.
- 5, PCD14 overlap and coverage: passed. MEASURED {'paint-back class': 111}. Every labelled ID matches the independent PCD14 paint-back class file; it may list additional retained effects or proposal clauses next to the required MW point. The separate CODED-NO-MARK.tsv also identifies all six AT97-1 coded IDs as still needing paint-back; it has no separate card/class column. Class/card comparisons use by-tile, List B and the PCD14 class cross-check as available. No PCD14 match: none.
- 5, named regular keep hazards: passed. MEASURED no labels on these by-tile instances: {'Crow Sweep': [('5', 'AT2-2'), ('6', 'AT94-2')], 'Dive': [('5', 'AT7-3')], 'Erupt': [('5', 'AT7-5'), ('6', 'AT99-3')], 'Fairy-ring Raise': [('5', 'AT6-3'), ('6', 'AT98-2')], 'Lit Fuse': [('5', 'AT4-4'), ('6', 'AT96-4')], 'Ram': [('5', 'AT3-3'), ('6', 'AT95-3')]}. Standalone kept land effects also pass the keep-tile intersection above.
- 6, wording summary: passed. MEASURED {'show': 28, 'shows': 14}; scan applies only to the new label strings, not existing text retained unchanged.
- 7, sample summary: passed. MEASURED 13/13 labelled pictures carry the regular parent mark. Seven are pre-release/warning, one is at release, and five are strike or later; the latter six are not examples of a pre-release frame. Both land effects and parent marks were distinguished where co-present.
- 7, R5 AT1-1 m1: passed. MEASURED rr5-deploy/r5/m/AT1-1_m1.jpg: yes, distinct pink ground cone in front of Boar Raider’s shield and low weapon; W1 tell before release.
- 7, R5 AT1-1 m2: passed. MEASURED rr5-deploy/r5/m/AT1-1_m2.jpg: yes, the cone’s outline and internal progress arc show while the weapon is held back; W2 before release.
- 7, R5 AT1-1 m3: passed. MEASURED rr5-deploy/r5/m/AT1-1_m3.jpg: yes, full filled cone and bright leading edge under raised weapon. The page names W3 at release, not strictly before.
- 7, R5 AT1-1 m4: passed. MEASURED rr5-deploy/r5/m/AT1-1_m4.jpg: yes, the ground cone remains under the forward sweep, distinct from the weapon arc; S1 strike, not before.
- 7, R5 AT1-1 m5: passed. MEASURED rr5-deploy/r5/m/AT1-1_m5.jpg: yes, fading cone remains around the forward thrust; S2 strike, not before.
- 7, R5 AT1-1 m6: passed. MEASURED rr5-deploy/r5/m/AT1-1_m6.jpg: yes, a very faint right-facing ground arc and tint remain as the weapon retracts; S3 strike, not before.
- 7, R5 AT22-5 m1: passed. MEASURED rr5-deploy/r5/m/AT22-5_m1.jpg: yes, a long pink ground Bolt line points into the snowy field while the javelin is still held overhead. The line is a parent tell, not Shatter Shards.
- 7, R5 UI54-4 m6: passed. MEASURED rr5-deploy/r5/m/UI54-4_m6.jpg: yes, a short pink chevron lane leads from the real Gloam Hound. The offset cyan copy is distinct; by-tile assigns the lane to the Cut-in warning after the Glamour step.
- 7, R6 AT113-1 m1: passed. MEASURED rr6-deploy/assets6/older/AT21-1_m1.jpg: yes, a straight pink line ahead of the Thorn Archer’s drawn bow; pre-release Single Bolt. No Briar Snags ring is being counted.
- 7, R6 AT93-3 m1: passed. MEASURED rr6-deploy/assets6/older/AT1-3_m1.jpg: yes, filled pink Hook cone ahead of the Briar Thrall. Caption names Hook S1, the strike itself, not before.
- 7, R6 AT93-3 m2: passed. MEASURED rr6-deploy/assets6/older/AT1-3_m2.jpg: yes, fading pink parent cone in front of the extended claw; the amber Briar Snags ring is separate and stays. Root 1 is after Hook release, not before.
- 7, R6 UI86-4 m6: passed. MEASURED rr6-deploy/assets6/shown/UI86-4_m6_t2.jpg: yes, pink chevron lane forward of the real Gloam Hound. By-tile and the comparison panel identify it as the Cut-in warning after the Glamour step; not the copy.
- 7, R6 UI86-4 comparison plate 1: passed. MEASURED rr6-deploy/assets6/shown/UI86-4_plate1_t2.jpg: yes, right panel only (Real hound, Full warning), the pink lane with chevrons. The left shadowless-copy and middle physical-step panels have no such lane; those Glamour elements stay.

All individual row checks are in the TSV.
