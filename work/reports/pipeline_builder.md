# Report of the data agent (/root/pipeline_builder), newest on top

Labels: MEASURED = I ran it here; STATED = a file or a mail says so; UNKNOWN = not measured, with the reason.

## DV16, written Dec 3, 2026, 2:44 AM MT

Branch agent/data-views, on a tree that holds main d396035 (t21; merged, never rebased: the merge is 6079b13, the DV15 the lead took at 2:21 AM MT). src/data/MANIFEST.json MOVED: data set sha256 7196b21c4cdee2091fe1486f545ec9edcd79d53d4b07e3ed65d2fa26762d5361 (DV15: eaac330b8a2ded0d26824c09d7083e4152a250d3490a742b972fc90282d85327). One move; pushed no sooner than an hour after DV15's of 1:53 AM MT.

### MEASURED (this clone, node v20, one chain on the tree of this rev, exit 0)

- `npm run data`: exit 0. settings read: 1165 (765 from setting tables, 349 from sentences, 51 from the plan's words by a row of pipeline/settings.prose.tsv); settings parsed: 1141, kept as the plan's text: 24. Settings that differ from the plan plus the overrides: 0. Settings that differ between two places of the plan: 0.
- `npm run data:check`: --check: src/data/ equals a fresh build, 99 files.
- Pipeline tests (`node --test pipeline/tests/`): 104 pass, 0 fail.
- `npm test`: 196 files, 2,632 passed, 0 failed, 35 skipped. `npx tsc --noEmit`: exit 0, no error line. `npm run build`: exit 0, dist/ holds 698 files. `npm run hostcheck`: PASS (no outside address, every loaded path relative and in the site, no size line failed).
- Additive: `git diff 6079b13 --numstat -- src/data` takes lines from five files only, each a count, a line number or the end of a list that grew: sound-triggers.json (`"lines": 2174` is now 2183), sound-triggers.ts (the last name of `SoundTriggerName`, which now ends lower), provenance/views.json (the two counts of the elites' numbers, 302 and 195, now 314 and 207), provenance/sound-triggers.json (the lines of the where file, which moved down by the new rows) and MANIFEST.json. MEASURED by a script over the two revs: of the 1,120 settings of DV15 none changed (1,165 now); every view of DV15 but `eliteAttacks` is equal (two views are new, `behaviourAttacks` and `kitNumbers`; kit-cards.json, attack-cards.json, enemy-cards.json, enemy-card-measures.json and tables.json are equal to DV15's); in `eliteAttacks` 12 numbers were added, none changed, the order of its 30 cards is equal and its `names` grew from 58 to 60 (`boxWide_L`, `boxDeep_L`, asked by its owner); of the 94 triggers each stands equal among the 102; 9 cues changed their lines (S001 to S008, S027, each one line more, asked by the sound owner) and no cue is gone.
- One list grew that no one asked for by name: `src/data/first-run.json` lists the settings the first run's cards name in code marks, and `burrower_soil_travel_s` and `flier_orbit_L` are settings now, so they joined it (+2 lines).
- Tests of mine that are new or changed: pipeline/tests/behaviournumbers.test.mjs, soundends.test.mjs, kitnumbers.test.mjs (new); owntables.test.mjs, views.test.mjs (changed); tests/data/behaviour-numbers.test.ts, sound-ends.test.ts, kit-numbers.test.ts (new); tests/data/tables.test.ts (the settings of the plan's words: a colour and a number in a word are held to their own shape). The first chain of this rev was red on that last test alone (it asked every such setting for figures); it was mended and the whole chain run again, which is the one counted above.
- NOT MEASURED: a fresh clone on another machine (the lead's trial does that).

### What this rev holds

1. The behaviours' numbers in a view of their own (asked by the behaviours owner, D, 1:59 AM MT): `views.behaviourAttacks` (`order` 24 cards, `names` 86, `cards`), each card `{file, heading, numbers, strikeClass}` as in `views.eliteAttacks`, read by `behaviourAttack(card)`, `behaviourAttackHas(card, key)`, `behaviourAttackNumber(card, key)` (types `BehaviourAttackCard`, `BehaviourAttackMeasure`, `BehaviourAttack`). 267 numbers: 181 by place, 51 by the plan's words as a pattern, 35 as the number another card holds. The names are D's own, all 86 as spelled in `standInTable()` of agent/enemies cdd5316: no name of mine differs. MEASURED: of the 267 rows of D's stand-in table (made here by bundling D's src/sim/enemies of cdd5316 over this data), 0 differ in value from the view. The six cards of `views.enemyAttacks` stand as they were, and none of the 24 is among them or among the elites' 30 (a test holds it). The where file is `pipeline/behaviour-numbers.where.tsv` (card, key, read), read by the reader of the elites' numbers (`pipeline/lib/elitenumbers.mjs`, also exported as `readCardNumbers`), which learned two reads: `Field/pattern/` (the plan's own words as a pattern with one group; the group holds figures or a count in a word; a pattern that holds a figure is refused, so no number can be typed into it) and `Other heading|=key` (the number another card of the same file holds under a key, read when the other rows are read; a ring of such reads stops the build). The provenance of every number names game-plan/ENEMIES-behaviours.md, the line of the field, the read and the line of the where file.
2. D's three settings, by rows of `pipeline/settings.prose.tsv`: `flier_orbit_L` = 3.00 L (game-plan/ENEMIES-behaviours.md l.436) and `burrower_soil_travel_s` = 1.20 s (l.462, "is at most 1.20 s") under the plan's own names in code marks; `summoner_retreat_inside_L` = 2.40 L (l.362, "retreat at Walk inside 2.40 L"), a PICK of the name: the plan gives that distance none. A row whose name is the plan's own gives no PICK; the reader then demands that the plan's line holds the name in code marks, and the provenance says `nameIsThePlans`.
3. The sixteen settings of the signatures of lands six to eight (SIGNS B, three mails of 1:58 AM MT), each under the name its owner reads, by rows of `pipeline/settings.prose.tsv` over game-plan/boss-cards/LA6-ashen-citadel.md, LA7-gloaming-glade.md and LA8-dawnreach-terrace.md: `ember_wyrm.shard_tell_s` 0.9, `ember_wyrm.shard_length_L` 4, `ember_wyrm.shard_width_L` 0.22, `ember_wyrm.slab_break_hits` 3, `ember_wyrm.slab_vent_range_L` 4, `marshal.rift_radius_L` 0.9, `marshal.isolate_min_guards` 2 (the plan writes "two"), `tithe_rider.greed_coins` 3 ("three"), `tithe_rider.greed_window_s` 2, `horsethief.shadow_head_L` 1, `chariot.rail_outer_L` 6.5, `chariot.rail_inner_L` 3, `chariot.glint_s` 1 ("One"), `hierarch.align_s` 1, `hierarch.reform_s` 0.6, `hierarch.post_clear_L` 2. MEASURED: all 16 equal the values of the owner's mails. A number the plan writes as a word is read by `<w>` in the row; its raw text keeps the plan's word and the provenance says `numberInAWord`.
4. The eighteen values of the painted bodies (Q3, /root/bodies_builder, 2:20 AM MT), under the owner's working names, each a PICK of the name, by rows of `pipeline/settings.prose.tsv`: game-plan/ENEMIES-animation.md l.46 `tell_keys_min` 3, `tell_key_every_s` 0.35; l.47 `tell_last_key_share` 0.8; l.70 `hold_still_max_s` 0.25 s, `hold_shift_min_px` 1; game-plan/BALANCE-feel.md l.214 `edge_dark_rgb` #141516, `edge_dark_L` 0.0207 L, `edge_dark_inside_L` 0.0104 L, `edge_dark_outside_max_L` 0.0104 L, `edge_contour_alpha_pct` 50; l.215 `edge_ivory_rgb` #E7E6E1, `edge_ivory_L` 0.0104 L; l.216 `contact_shadow_rgb` #101112, `contact_shadow_w_L` 0.75 L, `contact_shadow_h_L` 0.24 L, `contact_shadow_alpha_pct` 35, `contact_shadow_feather_L` 0.052 L; l.222 `enemy_contact_shadow_w_L` 0.75 L. MEASURED: all 18 equal the values of the owner's mail. The three colours are settings of the kind `colour` (as `gem_edge_rgb`), read by `<c>`; `<any>` in a row stands for another number of the same words that the row does not read, so none is typed to get past it. NOT DONE of that mail: a name for the drawn size of a class (BALANCE-feel.md l.236) and for the clip table of a regular (ENEMIES-behaviours.md l.624 on); both are read by table today.
5. The elites' 12 rows (their owner's mail of 2:00 AM MT): `boxWide_L` and `boxDeep_L` on six rush cards, in `pipeline/elite-numbers.where.tsv`; 314 numbers on 30 cards now (207 by a named measure, 82 by place, 25 by the plan's words).
6. The sound owner's changes of 2:06 AM MT, ported from agent/sound 5b4d97f: 8 triggers (`levelGoesOn.land`, `lastGone.body`, `lastGone.form`, `weaponLaidDown`, `bossBeatEnded`, `weaponFired.last`, `ringFell`, `scene.propOutOfView`; 102 now, in the order of src/sound/triggers.ts), the second line of S001 to S008 (`levelGoesOn.land` with the land's code) and of S027 (`app.screen` main). MEASURED against `git show origin/agent/sound:src/sound/pairing.json`: 0 of 1,356 cues differ; the 102 names stand in the same order as the keys of TRIGGERS.
7. What ends each loop (the sound owner's ask of 2:06 AM MT): `src/data/sound-ends.json` and the module `src/data/sound-ends.ts` (given again by index.ts): `soundEnds` (`loops`, `ends`, `counts`), `soundEndLines(cue)`, `soundCueIsLoop(cue)`. 83 loops, 233 lines of trigger and key. The rules are the sound owner's (tests/sound/gen/ends-gen.ts), in `pipeline/lib/soundends.mjs`; the twelve loops no rule can tell stand in `pipeline/sound-ends.where.tsv`, each with the plan's name of the cue and the line of game-plan/SOUND.md the reading rests on (the build stops when the name moved or that line is no row of the sound list). MEASURED against `git show origin/agent/sound:src/sound/ends.json`: 0 of 83 loops differ. The order of `loops` is the order of the plan's list.
8. The kit cards' numbers the cards name no measure for (the owner of the bosses' roles, J2, 12:42 AM and 1:22 AM MT), in a view of their own: `views.kitNumbers` (`order` 9 cards, `names` 11 keys, `cards`), read by `kitNumber(code, field, name)` and `kitNumberHas(code, field, name)` (types `KitNumberCard`, `KitNumberKey`, `KitNumbers`). kit-cards.json and `kitCardNumber` stand as they were; a key that a card names itself already stops the build, so no number has two homes. 15 numbers over game-plan/ENEMIES-bosses.md, each by the plan's words (7 as the first number after words, 8 by a pattern, 5 of them a count in a word), where file `pipeline/kit-numbers.where.tsv`, reader `pipeline/lib/kitnumbers.mjs` over the reads of elitenumbers.mjs: S1 `Recovery.inside_L` 1 (l.435), `Strike.leading_L` 1.8 (l.434); S2 `Strike.across_L` 1 (l.444); S3 `Strike.count` 3 ("three", l.455); W1 `Tell.count` 4 ("four", l.490), `Tell.clear_L` 2, `Strike.count` 4 ("four", l.492); W3 `Tell.cone_deg` 130 (l.510), `Recovery.back_L` 1.5 (l.513); W4 `Tell.gap_L` 2.1, `Tell.step_L` 0.5 (l.522); R1 `Tell.count` 5 ("five", l.557); R2 `Tell.count` 3 ("three"), `Tell.fan_deg` 30 (l.568); R4 `Tell.cone_deg` 120 (l.590). The keys are J2's names. Five settings of J2's by rows of `pipeline/settings.prose.tsv`, each a PICK of the name: `warlord.keep_L` 5 L (l.477), `warlord.banner_radius_L` 3 L (l.477), `warlord.guard_keep_L` 2 L (l.485), `warlord.guards_per_kind` 2 ("two", l.477, read at the first of the Keep's three kinds), `runner.gates` 2 ("two", l.540). `boss_opening_s`, `runner.burst_s` and `runner.helpers_at_s` are settings since DV15. "At most once a second" (l.158) holds no figure and no count word of a setting: not read.
9. Three settings of the Hart's card (SIGNS A, agent E, 2:31 AM MT), game-plan/boss-cards/LA2-blackwood-weald.md, each a PICK of the name, under the names asked: `hart.bramble.reach_L` 2.4 L (l.168), `hart.bramble.clear_L` 0.58 L (l.168; l.170 says the same again), `hart.unreachable_max_s` 0 (l.172, the plan writes "zero"; the reader of the plan's words takes that word now).

### PICKS (the word PICK opens the sentence)

- `pipeline/settings.prose.tsv`: 49 rows name a PICK in their last column (6 of DV15; the 16 of SIGNS B; `summoner_retreat_inside_L`; the 18 of the painted bodies; the 5 of the bosses' roles; the 3 of the Hart). 2 rows give the plan's own name and no PICK.
- One new PICK comment in code: `pipeline/lib/kitnumbers.mjs` l.10 (the keys of the kit cards' numbers are the names their reader asks for). The comments of DV15 stand (attackcards.mjs 8, soundtriggers.mjs 3, windowpromise.mjs 1, elitenumbers.mjs 1). The readings of the sound triggers and the sound ends are the sound owner's picks, said so in the files.

### The 79 bodies without words (the lead's question of 2:21 AM MT, from the third screens helper)

The plan holds them. STATED by game-plan/GAME-PLAN-text.md l.1044 to l.1049: the 72 giants and bosses have their two sentences in the table of that file's section 16 (l.1053 to l.1124, keys `bestiary.<Bestiary id>.lore`); the 8 lords' are "the first two sentences under each lord heading in `ENEMIES-lords.md`" (l.1047; the headings are l.48, l.127, l.205, l.283 and on). The class words are by one rule, l.85 of the same file: "HEALTH is its health class; DAMAGE is the class of its strongest strike; SPEED is its fastest gait between attacks. For the eight lords that gives `LORD`, `CRUSHING`, `WALK`". MEASURED: src/data/text.json holds 72 keys that open with `bestiary.` (the 72 of section 16), so `text('bestiary.<id>.lore')` gives the giants' and bosses' sentences today. NOT DONE: the lords' two sentences and the class words of the 72 and of the lords as a table (after this rev).

### NOT DONE

- J2's `runnerLand(land)` and the lengths of R2's lines; the lords' A and B lists and the by-land view of `lord_hit_land_mult`; the elites' veteran trims by name and a name for "Veteran trim from Level 6"; the Bestiary words of the lords and the class words (above); the signatures of lands 1 to 5 (no mail yet); G2's parsed locks, mount land, value kind and charge setting; the lesson-showing rules (SCREENS-run.md l.883 to l.907); the events of the 129 loose cues; Q3's two names by table.
- No fresh-clone run here.

## DV15 (DATA2), written Dec 3, 2026, 1:53 AM MT

Branch agent/data-views, on a tree that holds main 3da2954 (merged at 1:49 AM MT while the chain ran its pipeline tests, before `npm test` began; the merge brought kit/CLOCK.json and kit/PROGRESS.md only) (merged, never rebased). src/data/MANIFEST.json MOVED: data set sha256 eaac330b8a2ded0d26824c09d7083e4152a250d3490a742b972fc90282d85327 (DV14: a75898090c60cc97ed81c3e070c5619c870f7763670a5ad55a7d424e435076e1).

### MEASURED (this clone, node v20, after the merge of main 3da2954 (merged at 1:49 AM MT while the chain ran its pipeline tests, before `npm test` began; the merge brought kit/CLOCK.json and kit/PROGRESS.md only))

- `npm run data`: exit 0. settings read: 1120 (765 from setting tables, 349 from sentences, 6 from the plan's words by a row of pipeline/settings.prose.tsv). Attack cards: 156 (behaviours 41, elites 32, lords 55, kit 28), 131 name a danger mark on the ground, 25 name none; boss and giant cards 72 with 240 attacks. Sound triggers: 1,356 cues (24 of them the music lines) with 2,174 lines of trigger and key, 129 cues keyed by their own words; the plan's map 4,248 rows, 2,650 member rows, 153 with no cue, 0 members that name no id. Pipeline tests 96 pass, 0 fail.
- `npm run data:check`: --check: src/data/ equals a fresh build, 96 files.
- `npm test`: Test Files 170 passed (170); Tests 2230 passed | 33 skipped (2263). `npx tsc --noEmit`: exit 0, no error line. `npm run build`: exit 0, "build: dist/ holds 698 files, 13666738 bytes (13.03 MiB)", "outside addresses in dist/: 0 that could be loaded". `npm run hostcheck`: hostcheck: PASS: no outside address, every loaded path relative and in the site, no size line failed..
- Additive but for the packs (ORDERED): `git diff 0cfdf524 --numstat -- src/data` gives, among the files DV14 held, lines added and none taken in index.ts (2: `export * from './attack-cards';`, `export * from './sound-triggers';`), settings.json (14: the two new settings), settings.ts (2 names), provenance/settings.json (24), ui/rules.json (4: three names under `window_rule` and one note), provenance/ui.json (30), views.json (608: the view `eliteAttacks`), views.ts (104), provenance/views.json (3,519); lines taken in text.json (3: `placeholders.pack`), plan-tables.ts (22 added, 25 taken: PACKS out, the list set again) and MANIFEST.json (164 added, 19 taken: hashes, counts, `onlyThePacksRead`). New files: attack-cards.json and .ts, sound-triggers.json and .ts, packs.ts, packs-text.json, provenance/attack-cards.json, provenance/sound-triggers.json. No export of index.ts renamed; no entry of settings.json changed in shape or kind; `views.enemyAttacks` as it was.
- NOT MEASURED: a fresh clone on another machine (the lead's trial does that).

### The lead's four things of 1:28 AM MT (this rev)

1. The packs leave the bundle's files (ORDERED; the one change of this rev that is not additive). `src/data/plan-tables.ts` no longer imports `plan-tables/PACKS.json` and `PlanTableName` no longer holds `"PACKS"`; `src/data/text.json` no longer holds `placeholders.pack`. They stand in files that only `src/packs/` is to read: `src/data/packs.ts` (exports `packsPlanTable`, `packsPlaceholders`; `src/data/index.ts` does not name it), `src/data/plan-tables/PACKS.json` (where it was), `src/data/packs-text.json` (the placeholders whose `filledFrom` names the pack list). `src/data/MANIFEST.json` names the seam under `onlyThePacksRead` (module, files, why). Held by `pipeline/tests/packs.test.mjs` (2): none of the names the plan's test seeks (game-plan/PACKS.md l.57 to l.68; the two plugin names of l.68, the three sample names of the table l.247 to l.251, the longest value) stands in a file of `src/data/` that the bundle imports; the names are read from the plan and the made files, none is typed. MEASURED after `npm run build` on this tree: none of `@capgo/native-purchases`, `@revenuecat/purchases-capacitor`, `Sample Pack A`, `Sample Pack B`, `Sample pack of 25 letters`, nor the shorter words `Sample Pack`, `Sample pack`, `native-purchases`, `purchases-capacitor`, stands in any of the 698 files of dist/ (grep -rlF: 0 files each). NOT MEASURED: the prober's own test `packs_off_build_holds_no_purchase_code` on a packs-off build of agent/packs over this rev (src/packs/ is not on this branch).
2. `pipeline/GROUND-MARKS.tsv`, laid by `pipeline/lib/groundmarks.mjs` on every `npm run data` and compared by `npm run data:check`: 229 lines, a header and 228 cards, one line a card, 11 columns (kind, set, card, form, mark, for_a_regular, attacks, attacks_with_mark, plan_file, card_line, mark_lines). MEASURED by the script: 228 cards, 203 with a ground mark, 25 without. Enemy cards 128 (behaviours 41, elites 32, lords 55): 105 with, 23 without. Boss and giant cards 72, read from game-plan/boss-cards/ (48 bosses, 24 giants): 72 with, 0 without; their 240 attacks: 224 lay a mark, 16 lay none. Kit cards 28: 26 with, 2 without (W1, W2). The counts by the map (128, 72, 28) and mine are equal. Held by `pipeline/tests/groundmarks.test.mjs` (the committed file is what the attack cards make; the counts are the lines counted).
3. The parts (answered to the mapper, nothing added): the statuses are `dataTable('statuses')` of `src/data/tables.json` (6 ids: bleed, burn, chill, shock, smite, rot; DV14, not on main until DV14 lands, which is why agent/parts 20bbc10 found no table); the chests on the field are two rows of `dataTable('pickups')` (8 ids; `chest`, `war_chest`); the armour looks and the dyes are the catalogue groups "Store and Outfitter / Armour" (19) and "Store and Outfitter / Dyes" (24); the icons are `src/data/ui/icons.json` `glyphs` (31 names drawn by code, 11 aliases) and the 14 icon classes of `src/data/ui/kit_parts.json` `icons` (the copy of references/kit/kit_parts.json); a weapon's effect has no id of its own in the plan: it is the weapon's id (`src/data/weapons.json` `weapons` 18, each with its evolved id, `fusions` 6); the knight has no id in the plan (MEASURED: the names in code marks that begin with knight are the settings `knight_health`, `knight_regen_per_s`, `knight_lance`): he is drawn as his armour look and dye. The heard things are the 1,356 ids of `src/data/sound.json` `cueOrder`, the 24 music lines among them.
4. Owed: LR515 (g)'s numbers (above); the named elites' numbers (below); `lord_hit_land_mult` and the Runner's two times (below).

- The named elites' numbers: a view of their own, `views.eliteAttacks` (`order` 30 cards, `names`, `cards`), each card `{file, heading, numbers, strikeClass}` as a card of `views.enemyAttacks`, read by `eliteAttack(card)`, `eliteAttackHas(card, key)`, `eliteAttackNumber(card, key)` (types `EliteAttackCard`, `EliteAttackMeasure`, `EliteAttack`). 302 numbers, one row each of `pipeline/elite-numbers.where.tsv` (card, key, read): 195 by a named measure of the card's field (`Field.name`), 82 by place among the field's measures of one unit (`Field#unit<i>`), 25 by the plan's words before the number (`Field~words`). The keys are the elites owner's own (its READS at agent/elites cbe01c0, 107 stand-ins among them). `strikeClass` is the card's class of the attack cards (the first where the Strike names two; the second stands in `attackCard('elites', card).strikeClasses`). The build stops by name (`EliteNumberError`) when a card, a field, a measure, a place or the words are gone. Why not inside `views.enemyAttacks`, as asked: MEASURED, with the 30 cards in that view `tests/sim/enemies/cards.test.ts` of main went red (it holds the view's list of cards equal to the six the enemies' machine reads) and three tests of `tests/data/` with it; a list that grows is a list that changed, so the view of the enemy attacks stands as it was (six cards) and the build stops if a card stands in both. Tests: `pipeline/tests/elitenumbers.test.mjs` (2), `tests/data/elite-numbers.test.ts` (1).
- `lord_hit_land_mult` for lands 1 to 3: the plan's table has no cell. game-plan/BALANCE.md l.263 is the row `| lord_hit_land_mult | 1.30 | 1.22 | 1.17 | 1.30 | 1.04 | ... (land 1: 1.08, LR58) |` under the header `| Setting | Land 4 | Land 5 | Land 6 | Land 7 | Land 8 | What it multiplies |` (l.256), and l.254 says "Lands 1 to 3 are 1 in every row". So: land 1 is 1.08 by the row's own note (LR58), lands 2 and 3 are 1 by l.254; the setting `lord_hit_land_mult` holds the five cells (Land 4 to Land 8) and no more. NOT DONE: a view that gives the eight by land (land 1 from the note, 2 and 3 from l.254).
- `teach_ride_caption_s` (asked by the screens helper at 1:37 AM MT): it is a setting already; DV14 0cfdf524 holds it (MEASURED; the rev that first held it is not measured) (`setting('teach_ride_caption_s')` = 5 s, raw "5.0 s"; provenance names game-plan/SCREENS-run.md l.69, l.889, l.907, l.1264). MEASURED: `git show 0cfdf524:src/data/settings.ts` holds the name. Nothing added.

### Changed and not additive (by the lead's order of 1:28 AM MT, item 1)

- `src/data/plan-tables.ts`: the import of `plan-tables/PACKS.json` and the name `"PACKS"` of `PlanTableName` are gone: `planTable('PACKS')` no longer compiles. Read `packsPlanTable` of `src/data/packs.ts`.
- `src/data/text.json`: `placeholders.pack` is gone. Read `packsPlaceholders` of `src/data/packs.ts`.
- `tests/data/modules.test.ts` (mine): it held that the door names every module; it now holds that the door names every module but the one the manifest sets apart (`onlyThePacksRead.module`), and that it does not name that one.

### PICKS added by the four things

- `pipeline/lib/elitenumbers.mjs` (1): the three kinds of read, and the key names are the elites owner's (game-plan/ENEMIES-elites.md, each card's fields).
- The view's name `eliteAttacks` and its three readers (no comment opens with PICK for it: said here).
- No pick in the packs' seam: it is the lead's order. What leaves is the plan table of PACKS.md and every placeholder whose `filledFrom` names the pack list (game-plan/PACKS.md l.57 to l.68).

### What it holds

- `src/data/attack-cards.json` + `attack-cards.ts` (made by `pipeline/lib/attackcards.mjs`), provenance in `src/data/provenance/attack-cards.json` (a card: file, line of the heading, line of the mark, the plan's words of each measure). Exports of `src/data/index.ts`: types `AttackCardSet`, `AttackMarkTerm`, `AttackMarkShape`, `AttackCardForm`, `AttackMark`, `AttackGroundMark`, `AttackCardUnclear`, `AttackCard`, `BossAttack`, `BossAttackCard`, `AttackCardCount`, `AttackCards`; values `attackCards`, `attackCardsOf(set)`, `attackCardHas(set, card)`, `attackCard(set, card)` (throws by name), `attackCardForm(set, card)`, `attackCardLaysMark(set, card, forRegular?)`, `bossAttackCards(land?)`, `groundMarkCounts()`.
- A card: `set` (behaviours, elites, lords, kit), `card` (the plan's heading), `form` (a name of its set's list, `attackCards.forms[set]`), `groundMark { lays, regularNone, laysForRegular?, marks[{term, shape, words}], eliteMarks?, neutral[] }`, the common measures where the plan's field gives one reading (`tell_s`, `strike_s`, `recovery_s`, `cooldown_s`, `strikeClass` or `strikeClasses`, `noDamage`), and `unclear[{measure, words}]` with the plan's words where it gives none (28 cards, 34 entries). Nothing is guessed.
- Forms by set (MEASURED, `attackCards.forms`): behaviours 22 (backCone, box, cone, copy, deadFuse, deathPulse, dive, erupt, fuse, grid, lane, patchHurt, patchSlow, raise, raiseRing, rally, ridge, shards, shot, shotPool, split, sweep: D's list); elites 11 (arc, cone, disk, donut, lash, rally, rush, shockwave, shots, strip, summon: the elites owner's list); lords 10 (beam, charge, cone, disk, fissure, lane, other, ring, segments, spawn_marks: the lords owner's list); kit 7 (boltLine, cone, entryMark, gust, landingRing, lane, shockwaveRing). One row a card in `pipeline/attack-cards.where.tsv` (set, card, form, mark); the build stops by name when a row's mark is not what the plan's line says, when a card has no row, when a row has no card.
- Common measures read (MEASURED): behaviours tell_s 34, strike_s 34, recovery_s 37, cooldown_s 21, strikeClass 31, strikeClasses 1 (Deep Fuse: Heavy, Hit), noDamage 3, none of the three 6 (Backlog Brood, Raise, Rank Raise, Briar Snags, Sand Ridges, Fae Glamour); elites tell_s 20, strike_s 31, recovery_s 32, strikeClass 22, strikeClasses 1 (Glacial Cleave: Heavy, Graze), noDamage 9; lords tell_s 55, strike_s 54, recovery_s 55, strikeClass 51, noDamage 3, none V6; kit tell_s 19, strike_s 14, recovery_s 20, strikeClass 25, strikeClasses 1 (Bo2: Hit, Heavy), none W1, W2.
- `src/data/sound-triggers.json` + `sound-triggers.ts` (made by `pipeline/lib/soundtriggers.mjs`), provenance in `src/data/provenance/sound-triggers.json` (a cue: cues.tsv file and line, the field read, how, the rows of the where file, the lines of the plan's map). Exports: types `SoundTriggerName`, `SoundTriggerSource`, `SoundTrigger`, `SoundTriggerLine`, `SoundTriggers`; values `soundTriggers`, `soundTriggerLines(cue)`, `soundTrigger(name)`, `soundCueIsLoose(cue)`, `SOUND_KEY_ANY`, `SOUND_KEY_JOIN`.
- The file: `triggers` 94 (name, source, event where a CONTRACT 3 event stands behind it, what the key is), `cues` (every one of the 1,356 ids: its lines of trigger and key), `loose` (129 cues keyed by their own id until CONTRACT 3 names their moment: B 121, L 5, D 2, E 1), `counts`. Cues by the source of their trigger (`counts.bySource`): contract3 922, rules 344, app 61, scene 20, app+rules 9. The most used: attackBeat 620, bossBeat 121, weaponFired 81, bossKilled 75, bossOpen 62.
- The reading is the sound owner's own (a port of `tests/sound/gen/pairing-gen.ts` of agent/sound a1c7eca) with its by-hand tables moved into `pipeline/sound-triggers.where.tsv` (94 trigger rows, 3 word rows, 144 hand rows, 64 weaponBeat, 3 weaponCarried, 6 status); each cue row carries the plan's cue name and the build stops by name (`SoundTriggerError`) when the plan's row no longer bears it, when a trigger is unlisted, when a cue pairs with nothing, when the map names an unknown cue or loses a column. MEASURED: 0 of 1,356 cues differ in their lines of trigger and key from `src/sound/pairing.json` of agent/sound a1c7eca.
- Two settings by the plan's words (rows of `pipeline/settings.prose.tsv`, asked by the boss roles owner at 1:22 AM MT): `runner.burst_s` = 1.0 s (game-plan/ENEMIES-bosses.md l.541, "it bursts to Sprint for 1.0 s"), `runner.helpers_at_s` = 15 s (l.546, "let loose at 15 s"; the ask said 10 s, the plan's line says 15). `pipeline/lib/prosesettings.mjs` now takes a dotted name.
- Three numbers of the plan's ruling under `window_rule` of `src/data/ui/rules.json` (asked by the screens owner at 1:26 AM MT on the lead's ruling of 1:09 AM MT (b)): `window_rule.phone_from` = 0.916, `window_rule.promised_text_pt` = 11, `window_rule.promised_hit_side_pt` = 44, with the note `_window_rule_promised`, all read from one sentence of game-plan/rulings/LR515.md l.19 ((g), "Promised on every touch window whose family is the iPad family or a phone family at 0.916 or more: smallest text 11 pt or more and every hit side 44 pt or more") by `pipeline/lib/windowpromise.mjs`; the build stops by name (`WindowPromiseError`) when the sentence does not stand once or when the composed rules gain one of the names themselves. Nothing the composed rules hold is changed (MEASURED by pipeline/tests/windowpromise.test.mjs: every other key deep-equal to research/round7/compose/rules.json). The note stands under a key of its own, not in `_window_rule`, so that no entry already there changes. Provenance: `src/data/provenance/ui.json`, `rules.added`.
- Tests: `pipeline/tests/attackcards.test.mjs` (5), `pipeline/tests/soundtriggers.test.mjs` (3), `tests/data/attack-cards.test.ts` (3), `tests/data/sound-triggers.test.ts` (2), `pipeline/tests/windowpromise.test.mjs` (3), `tests/data/window-promise.test.ts` (2).

### PICKS (each a comment that opens with PICK, with its plan line)

`pipeline/lib/attackcards.mjs` (8):
- A neutral cue is no ground mark (game-plan/ENEMIES-behaviours.md l.36): elites 23 with a mark, 9 without.
- A card of the plan's list `ground_mark_for_regular = none` counts as a card with a mark, with `regularNone` and `laysForRegular` beside (ENEMIES-behaviours.md l.40).
- A lord card with only the neutral treatment lays none (ENEMIES-lords.md l.32): V6, W4, G4, F3.
- A boss's attack lays what its kit card lays, its own Mark cell kept beside; a giant has its inherited move and its added card (ENEMIES-bosses.md l.605).
- The Bell-Arc is a mark of the shape cone, the card's form arc (ENEMIES-elites.md l.541).
- The form of a card is a name of its owner's list (kit/07-QUALITY-BAR.md l.41 asks for the cards; the plan gives no word for a form).
- tell_s, strike_s, recovery_s, cooldown_s, strikeClass: the one reading of the field or `unclear` (ENEMIES-behaviours.md l.80 on).
- `strikeClasses` where the Strike names two classes; `noDamage` where it opens with the plan's words of no damage.

`pipeline/lib/soundtriggers.mjs` (3, the sound owner's picks kept) and the hand rows of `pipeline/sound-triggers.where.tsv`:
- A fusion's fall takes its first parent's finish (game-plan/SOUND.md l.408 on).
- A boss card's own moment is keyed by its cue id until CONTRACT 3 names it (SOUND.md 6.6, l.580 on).
- A prop in view is keyed by its cue id (SOUND.md l.1564 on).
- By hand: L003 the elite's return (l.500), P003 (l.1462), P004 (l.1463), S023 (l.1706).

`pipeline/settings.prose.tsv` (2): the names `runner.burst_s`, `runner.helpers_at_s` (ENEMIES-bosses.md l.541, l.546).

`pipeline/lib/windowpromise.mjs` (1): the names `phone_from`, `promised_text_pt`, `promised_hit_side_pt` (game-plan/rulings/LR515.md l.19); the plan gives them none.

### NOT DONE

- The measures of a form beyond the common ones (D's per-form names and the backtick settings of a card; the 12 kit-card measure names of the boss roles owner, with the counts and degrees of R1, R2, R4 asked at 1:22 AM MT; the lords' A and B lists).
- The elites' veteran trims (the Changes field of a card) named apart; a second class beside `strikeClass` in the elites' view (it stands in the attack cards).
- A view `runnerLand(land)` (asked at 1:22 AM MT) and a name for "at most once a second" (ENEMIES-bosses.md l.158 here, l.157 in the ask: the line holds no numeral, so a row of settings.prose.tsv cannot read it).
- The screens helper's parsed locks, mount land, value kind, charge setting; the lesson-showing rules (SCREENS-run.md l.883 to 907).
- The events of the 129 loose cues: they wait on CONTRACT 3 names.
- D's names of 1:47 AM MT (23 cards, 264 names of agent/enemies 776f373, `standInTable()`): not laid; the next data rev lays them by rows, as the elites' were laid (a view of their own or new cards' names, never a change of the six cards without D's word). D's three settings asked (burrower_soil_travel_s, flier_orbit_L, the Summoner's retreat distance; game-plan/ENEMIES-behaviours.md l.462, l.436, l.362): not read.
- A view of `lord_hit_land_mult` by all eight lands (the setting holds Land 4 to Land 8; land 1 stands in the row's note, lands 2 and 3 in BALANCE.md l.254).
- The Warchief's standard as a target (asked by the boss roles owner at 1:47 AM MT): MEASURED, game-plan/boss-cards/LA1-borderland-keep.md l.148 and l.153 give it no size; no other file searched for one.
- Nothing added for the parts: the plan gives the knight and a weapon's effect no id (said above).
- No headless play of a card: M9's test is the owners'; this rev gives the list it must equal.

## DV14 (DATA1), written Dec 3, 2026, 12:51 AM MT

Branch agent/data-views, on a tree that holds main b43b11d (merged, never rebased). src/data/MANIFEST.json MOVED.

### MEASURED (this clone, node v20, after the merge of main b43b11d)

- `npm run data`: exit 0. 1,118 settings (765 from setting tables, 349 from sentences, 4 from the plan's words by a row of pipeline/settings.prose.tsv); 1,094 parsed, 24 kept as the plan's text; 0 differ from the plan; pipeline tests 80 pass, 0 fail.
- Data set sha256: a75898090c60cc97ed81c3e070c5619c870f7763670a5ad55a7d424e435076e1.
- `npm run data:check`: exit 0, src/data/ equals a fresh build, 88 files (was 85).
- `npm test`: 161 files passed, 2,197 passed, 0 failed, 32 skipped (2,229). `npx tsc --noEmit`: exit 0. `npm run build`: exit 0, dist/ 698 files, 13,674,029 bytes.
- Additive proof against the snapshot taken before the work: of the 1,103 settings already there, 0 changed in kind, shape or value and 0 are gone; 15 are new. No export of src/data/index.ts is renamed or gone; the old views are unchanged. The provenance of two old settings (gold_kept_on_death, weapon_evolved_mult) gained `also` places, nothing else.
- `npm run hostcheck`: PASS; total size passed against build_total_size_under_MB, sheet side against sprite_sheet_side_max_px, picture memory "not measured" beside picture_memory_danger_MB.
- NOT MEASURED: a run in a fresh clone (the lead's trial does that).

### What DATA1 holds

Tables of their own: src/data/tables.json, src/data/provenance/tables.json, src/data/tables.ts; where each is read is one row of pipeline/tables.where.tsv; the reader is pipeline/lib/owntables.mjs. 11 tables, 156 rows, 21 rows of a second table joined, 18 stages, 79 text keys held; every row is held against its plan line by `npm run data`.

| Table | Rows | Plan file and line | Notes |
|---|---|---|---|
| statuses | 6 | game-plan/BALANCE-build.md l.83; part `systems`: GAME-PLAN-systems.md l.171 | settings of each row listed |
| pickups | 8 | GAME-PLAN-systems.md l.120 | |
| mutations | 6 lines, 3 stages each | GAME-PLAN-systems.md l.327; part `places` l.340 | stage ids equal the text keys card.mutation.<id>.name / .line; section settings and bullets kept |
| mounts | 9 | GAME-PLAN-catalogue.md l.140 (Stable); part `systems` l.380 | |
| upgrades | 10, and the row "All 50 ranks" apart | BALANCE.md l.99 | base price, five rank prices, the up_* setting, text keys |
| upgradeSingles | 3 | BALANCE.md l.115 | settings named in the row listed |
| store | 81 in 6 groups | GAME-PLAN-catalogue.md "Store and Outfitter" | `groups` is the tab order of the plan; 9 rows carry no price (rewards of achievements) |
| achievements | 9 | GAME-PLAN-catalogue.md l.158 | |
| lessons | 8 | GAME-PLAN-text.md l.114 to 121 (run.teach.*) | |
| landLessons | 8 | ENEMIES-behaviours.md l.506 | ids LA1 to LA8 |
| landPages | 8 | SCREENS-menus.md l.248 | ids are slugs of the land names |

Exports added to src/data/index.ts: DataTableName, DataTableIds, DataTableId, DataTableStage, DataTableRow, DataTable, dataTables, dataTableNames, dataTable, dataTableIds, dataTableHas, dataTableRow (throws on an id the plan does not hold), dataTableNumber, dataTableNumbers.

New settings (15), each with its plan file and line in src/data/provenance/settings.json:

| Setting | Value | Plan line | How read |
|---|---|---|---|
| account_schema_version | 1 | GAME-PLAN-settings.md l.333 | sentence |
| run_schema_version | 1 | GAME-PLAN-settings.md l.333 | sentence |
| CURRENT_ACCOUNT_SCHEMA_VERSION | 1 | GAME-PLAN-settings.md l.370 | name and value in one pair of code marks |
| CURRENT_RUN_SCHEMA_VERSION | 1 | GAME-PLAN-settings.md l.370 | same |
| build_total_size_under_MB | 200 MB | STORES.md l.169 | prose row (name is a PICK) |
| sprite_sheet_side_max_px | 4096 px | STORES.md l.175 | prose row (PICK) |
| picture_memory_danger_MB | 300 MB | STORES.md l.175 | prose row (PICK) |
| wallet_gold_max | 9,999,999 | GAME-PLAN-exact-rules.md l.137 | prose row (name asked by the saves agent) |
| teach_ride_caption_s | 5.0 s | SCREENS-run.md l.12 | one pair of code marks |
| land_rule_caption_s | 4.5 s | SCREENS-run.md l.11 | same |
| found_weapon_banner_s | 4.0 s | SCREENS-run.md l.13 | same |
| mark_overlap_wash_cap | 2 | GAME-PLAN-settings.md l.167 | same |
| sim_max_steps_per_frame | 6 | BALANCE-feel.md l.412 | same |
| ClearancePad | 0.15 L | BALANCE-feel.md l.191 | same |
| BriarSpeedShare | 0.85 | SCREENS-run.md l.1012 | same |

Side effect, additive: the `settings` lists of enemy-cards.json (4 places) and first-run.json (1 place) gained ClearancePad or BriarSpeedShare, because those rows name them.

export_code_format: untouched (kind text, parsed false, read by `raw`), as the hard rule and the saves agent ask.

The 24 settings not parsed, printed by name by `npm run data` with file, line and the view that reads each:
boss_times_s (bossTimes), card_weights (cardWeights), elite_times_s (eliteTimes), ev_gold_runner_times_s (goldRunnerTimes), gamblers_bones_chest_shift (gamblersBonesChestShift), land_rule_damage_share (landRuleDamageShare), price_armour_sets (armourSetPrices), price_per_rank (pricePerRank), quarter_bonus_marks (quarterBonusMarks), splitter_children (splitterChildren), summoner_raise_count (summonerRaiseCount), test_upgrade_set (testUpgradeSet), war_chest_odds (warChestOdds), wk_burst, wk_chain, wk_field, wk_line, wk_orbit, wk_single, wk_sweep (all weaponKindBudgets); and four with no view: export_code_format (BALANCE.md l.1061, a format in words), mark_state (l.1063, "live or preview"), tier2_hp (l.958), w_curse_pest_window_s (BALANCE-weapons.md l.1325, "the Rot timer").

Prose views for the weapons agent (views.json; the old ones unchanged): w_pyre_ring_from_L, w_pyre_second_ring_after_s (BALANCE-weapons.md l.130), w_snares_armed_after_s, w_snares_line_first_L, w_snares_line_gap_L, w_snares_ring_L_evolved, w_snares_ring_deg_evolved (list of four degrees; l.134), w_snares_pull_s_evolved (l.1304), w_mire_place_gap_radii (l.1329).

### PICKS (7)

1. Edited my own pipeline files (pipeline/data.mjs, pipeline/lib/build.mjs, indexts.mjs, settings.mjs, verify.mjs, pipeline/views.where.tsv, pipeline/tests/views.test.mjs) though Wave rule 2 says new files only: the mail names the settings and the data set, which cannot gain an entry otherwise; no other agent writes these files.
2. Four names the plan does not give: build_total_size_under_MB, sprite_sheet_side_max_px, picture_memory_danger_MB (STORES.md l.169, l.175), wallet_gold_max (exact-rules l.137). Each is a row of pipeline/settings.prose.tsv with its reason; the build stops with a named fault when the line no longer reads so.
3. export_code_format left as the plan's text (BALANCE.md l.1061).
4. A new sentence form: a name and its value in one pair of code marks is a setting only when the name holds an underscore, a dot or a capital and the plan states it in no other way (pipeline/lib/settings.mjs). It adds nine names and changes none.
5. Ids of tables whose rows carry no plan ID: statuses, pickups, mutation lines by the first word in small letters; landPages by a slug of the land name; stage ids mutation_<line>_<slug of the stage name>, tested equal to the text keys (GAME-PLAN-text.md).
6. Three size settings where the mail says two: hostcheck prints three lines (STORES.md l.169 and l.175).
7. landPages is a table of its own, not a part of landLessons: its rows carry land names, not LA codes (SCREENS-menus.md l.248).

### NOT DONE

- DATA2 whole (form, named measures and ground mark of the 228 attack cards; the event of each sound cue). The asks of D, J2, elites, lords and sound are saved and wait for it.
- Lords' list A (prose settings of ENEMIES-lords.md l.26 to 43, l.765 to 778); D's settings in code marks beyond BriarSpeedShare and ClearancePad.
- G2 (/root/screens_helper_2): a parsed lock on each store and stable row ("Opened by" is the plan's string today), the land of each mount as a field. Tab order is `dataTable('store').groups`; base price, rank prices and settings of the upgrades are in.
- K1 (packs): keeping PACKS.md tables out of the page bundle.
- The rules of showing the lessons (SCREENS-run.md l.883 to 907) are prose, not a table.
