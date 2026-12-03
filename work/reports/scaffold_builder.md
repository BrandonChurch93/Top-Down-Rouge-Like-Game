# Reports of /root/scaffold_builder (newest on top)

## J3, SIGNS B: land 6, the Ashen Citadel, branch `agent/signs-b`, Dec 3, 2026

Written Dec 3, 2026, 2:38 AM MT. The branch is cut from `agent/boss-2` and holds its 8781c30 (the seams and
their tests), which holds main d3960359 (T21 LANDED). The counts of the whole tree are in the mail
`SIGNS B LA6 <rev>`. Card: `game-plan/boss-cards/LA6-ashen-citadel.md`.

| Signature | File and test | Seams it answers at | Its state (`fight.own[...]`) |
|---|---|---|---|
| Shatter the Hot Slab (Ember Wyrm, Skylord, l.105 to l.110) | `src/sim/boss/skylord-la6.ts`, `tests/sim/boss/skylord-la6.test.ts` (24 tests, 3 todo) | `begin`, `landed` (four Slab Shard lines as the role's ground), `struck` (a hit on the slab: breaks, and the smoke's opening) | `skylord.la6`: `{ slabs: [{ block, hits }] }` |
| Empty the Banner (Marshal of Ruin, Warlord, l.131 to l.136) | `src/sim/boss/warlord-la6.ts`, `tests/sim/boss/warlord-la6.test.ts` (24 tests, 3 todo) | `begin`, `tick` (the aura), `staggers` (the banner goes out), `called` (the Ember Rifts) | `warlord.la6`: `{ aura: 'warm' or 'ash' or 'off', empty, out }` |
| Molten Trail and Greed Turn (Ashen Tithe-Rider, Runner, l.157 to l.163) | `src/sim/boss/runner-la6.ts`, `tests/sim/boss/runner-la6.test.ts` (20 tests, 1 todo) | `begin`, `tick` (the sweep is watched), `patchLifeS` (`tithe_rider.r1_patch_life_s`), `cooled` (a puddle's coins, or slag at the cap), `shies` (the Greed Turn) | `runner.la6`: `{ puddles, heard, turned, seen }` |

`tests/sim/boss/signs-b-helpers.ts` is shared by the tests of lands 6, 7 and 8: a role's fixture on a
land's own fight with a data handed in, and the stand-ins (below). It is outside the two patterns of the
lead's list; nothing of `src/` reads it.

### The numbers with no name (rule 2)

Eight numbers the card writes with no name, asked of the data agent (its mail of 2:00 AM MT: laid as
spelled, for DV16): `ember_wyrm.shard_tell_s`, `ember_wyrm.shard_length_L`, `ember_wyrm.shard_width_L`,
`ember_wyrm.slab_break_hits`, `ember_wyrm.slab_vent_range_L` (l.106, l.107); `marshal.rift_radius_L`,
`marshal.isolate_min_guards` (l.132, l.133); `tithe_rider.greed_coins`, `tithe_rider.greed_window_s`
(l.159). Each is read through `namedOrNull`; while the data holds none of a name its rule is off (no shard,
no break, no smoke; no rift, the banner never out; no Greed Turn), and a test of each file proves that on
the real data. The rule behind each number is proved on a stand-in: another number of the data stands for
the name (never a typed number), and from the data set that holds the name on, the same tests run on the
plan's number with no edit. The value's own tests are `named(...)`: todo now, tests then (5 of the 7 todo).

### PICKS (each a PICK comment in the file, with the card's line)

- Skylord: the four shards fly along the floor's own axes, from the slab's edge (l.106 names no bearing).
- Skylord: a shard's live time is the kit's Bolt-line strike, card M1 `Strike` (ENEMIES-bosses.md l.316),
  and it is spent by its hit (l.106 writes the tell and no flight time). A QUESTION to the lead.
- Skylord: every hit of a weapon that dealt damage is one hit (l.107 names no least damage).
- Skylord: "hovering" is: not on the ground and no strike of its own under way; a Swoop's tell, where the
  role holds it out of the view, is the card's "next tell" (l.107); a diving Wyrm is never dropped (l.674).
- Warlord: the aura lies round the Marshal's body, not the banner's place; a guard is inside by its middle;
  the living guards are those of this fight's calls (l.132 to l.134).
- Warlord: a strike or an opening under way is played out first; in a tell, a recovery or a rest he kneels
  at once (l.133 names no phase; l.674). The count runs on into the next loop.
- Runner: a trail is the puddles of one spill; a second sweep in a loop earns nothing and is not kept; a
  coin swept on the tick it hardens counts; a clink heard as it leaves for the gate is lost (l.159).
- Runner: a sweep in an attack is played out, the skid comes on the first fleeing tick after (l.674).

### MEASURED

- `npx vitest run tests/sim/boss/{runner,skylord,warlord}-la6.test.ts`: 68 passed, 0 failed, 7 todo.
- The mutation check of point 9: 26 changes of `skylord-la6.ts`, 25 caught (the one left, the length's name
  not checked for null, cannot change an answer: a null length lays no line; one first missed, the tell's
  name alone lacking, has its test now); 23 of `warlord-la6.ts`, 23 caught; 6 of `runner-la6.ts` on this
  tree, 6 caught, and 21 of 21 at its first rev (154a5f8; its rule is not changed since).
- Through the role, not beside it: the shards and the rifts are hazards the role itself laid at the seams'
  word (their tell longer by `boss_first_loop_extra_tell_s` in the first loop, the role's rule); the slab
  breaks through the role's own door `hit`; the puddles cool on the role's own clock and their coins are
  placed by the role's capped spill; the kneel and the skid are the role's own stands.

### NOT DONE, and WAITS (named in each file's header)

- The slab as a body a weapon can hit: the frame lays none yet (J's frame calls `role.hit` at t22) and the
  slab's target size is the manager's to name (the lead's mail of 2:30 AM MT). No size is typed; the test
  hands in a body that stands in the slab.
- "never triggers Cinder Fall when any called guard dies" (l.135): the enemies' and the frame's, CONTRACT 3.
- The land table's other overrides of the kit's cards (l.100 to l.103, l.126 to l.129, l.152 to l.155): the
  role's kit by land, a view of the data (J2 asks the data agent). Only the puddles' life rides a seam.
- The Marshal walks only by `warlord.keep_L`, which the data does not name: in the tests he stands.

## SAVES 2: the account's holes the menu screens found, branch `agent/saves`, Dec 3, 2026

Written Dec 3, 2026, 2:22 AM MT. The holes are those of `work/reports/screens_helper_2.md` (agent/screens-2
4535f761, "HOLES of the save's account"). The branch holds main d3960359 (merge 6b0ae3f, no conflict). The
counts of the whole tree are in the mail `SAVES 2 <rev>`.

| Hole | What the save holds now | By the plan's line, or UNKNOWN |
|---|---|---|
| No saved ride in the account | Not a key of the account. `saves.hasRun(): boolean`: true from `beginRun` until `settle` or `discardRun`, in the page that rides and in the page opened again, and true for a ride this build refuses (it is kept whole until discarded). | exact-rules l.119 (H1: "one local profile and at most one active run"); GAME-PLAN-settings.md l.340 (the export holds the account only); l.135 (H9). PICK: a refused ride counts as saved. |
| No reveal flag of a found weapon | `account.revealed: string[]`, weapon ids, each once and each a weapon of the data. Apart from `unlocks.weapons` (what is bought). | exact-rules l.71 (E3: "write the reveal flag"). The name is G2's, taken by the lead. Who writes it: the app, at the first loan card's showing (`changeAccount`). |
| No list of things not yet seen (NEW) | `account.fresh: string[]`, ids, each once: a weapon, a mount, a cosmetic, a level, a Bestiary entry or a deed of the data. | LEAD-RULINGS.md LR430 (1) as LR511 (17)(ae) amends it. PICK: which kinds of id may stand in it (the ruling says "a thing"). Who shows a thing takes its id out. |
| No land last ridden | `account.last_land: string | null`, a land's code; `beginRun` writes it in the ride's own commit. | UNKNOWN in the plan: H1 has the profile store the "map", SCREENS-menus.md l.603 and LR412 speak of "the current land", and no line says which land is current. PICK: the land of the last ride begun. |
| `pending` has no shape | `account.pending: Pending[]`, oldest first: `{ run_id, mount, land, ending }`: the Victory's run (it must have a receipt), the mount whose reveal is unseen (or empty), the code of the land whose fog is to lift (or empty), whether the ending is unseen. An entry with nothing unseen, a run named twice, a run with no receipt: refused. | exact-rules l.89 (F6: "it points to that saved Victory", "show the oldest first") and l.127 (H5: "Save the result navigation when earned reveals or the ending remain unseen"). PICK: the four names; the plan names none. Who writes it: the app, in `settle`'s `also` (the receipt's own commit), and `changeAccount` as each part is seen. |

All four keys may be left out of a code (it is then empty): a code written before them is still an account
(`account_schema_version` is not moved; no save is in the wild). `landCode(number)` gives a land's code.

MEASURED, `npx vitest run tests/app/save`: 3 files, 76 passed, 0 failed (68 before). The mutation check: 12
changes of `account.ts` and `saves.ts` (each check off, `hasRun` wrong two ways, the land not written), 12
caught by a test of `tests/app/save`.

NOT DONE: nothing of `src/ui` or `src/app/game.ts` is touched; the app hands the screens
`{ ...saves.account(), run: saves.hasRun() ? true : null }` where G2's `Kept.run` is read.

## SAVES (V1 of work/PHASE-2-MAP.md l.200), branch `agent/saves`, Dec 3, 2026

Written Dec 3, 2026, 12:56 AM MT. Every claim is MEASURED (I ran it and read the answer), STATED (another
says so, named) or UNKNOWN. The numbers of the last section are of this branch's head when the mail
`SAVES <rev>` went out; the mail names the rev.

### 1. What the branch holds

New files only: `src/app/save/` (13 files, 1,531 lines), `tests/app/save/` (kit, three test files, one
headless command and its small page) and this file. Nothing else of the tree is touched.
`src/data/MANIFEST.json` is not moved. `src/app/store.ts` is not edited.

| File of `src/app/save/` | What it holds |
|---|---|
| `doorway.ts` | The one doorway (`SaveDoor`: `read`, `write`, `remove`, each a promise). `webDoor(store, prefix)` puts the browser's storage behind it, `memoryDoor(map)` a map; `pageStore()` finds the page's storage or says there is none. |
| `record.ts` | A thing kept in two places (`name.a`, `name.b`) as `<check>.<count>.<body>`; the newest whole one wins; a write goes to the other place and is read back before it counts (exact-rules H2). |
| `crc32c.ts` | CRC-32C from the plan's polynomial, `checkOf`, `isCheck`, UTF-8 in and out. |
| `base64url.ts` | Unpadded base64url, strict: length, alphabet, and the canonical re-encode. |
| `json.ts` | `canonical` (sorted keys, no spaces: the same letters as the plan's Python model writes), `parseJson`, `copy`. |
| `numbers.ts` | The one small reader of the save's settings, `readSaveRules(source)`: it throws, naming the setting, when a name is missing. `SAVE_SETTING_NAMES` is the list of names. |
| `setting-rules.ts` | The player's settings read from the plan's master table (range, step, choices, where saved): `initialSettings`, `settingsFault`. |
| `account.ts` | The account: its keys, `newAccount`, `accountFault`, `readAccount` (version, then migrators in order, then the check, then defaults for new keys), `previewOf`. |
| `export-code.ts` | `exportCode`, `readCode`: the code out and back, the faults in the order of LR85. |
| `run-save.ts` | The ride's record: the wrapper (`run_schema_version`, `run_id`, `data`, `why`, `state`), `runIdOf`, `readRun` (none, ready, newer, corrupt, otherData). |
| `saves.ts` | `createSaves({ door, rules })`: `open`, `status`, `local`, `account`, `changeAccount`, `setting`, `setSetting`, `run`, `rides`, `beginRun`, `checkpoint`, `discardRun`, `settle`, `exportCode`, `readableExport`, `previewCode`, `confirmImport`, `deleteAll`, `reset`, `retry`. |
| `page-hidden.ts` | `watchPageHidden`: on `visibilitychange` (when hidden) and `pagehide`, the app's pause, then the save. |
| `index.ts` | The folder's one entry. |

How a ride is kept. The rules make the checkpoints (`StepReport.checkpoints`, `sim.saved()`); the app hands
the saved state through `checkpoint(state, why)`; the page opened again gets `open().run`, and when its kind
is `ready` gives `run.state` to the rules' `resumeSim` as it stands. The account's record names the ride
under way (`active_run`); its write is the commit point: a ride's record whose id is not that name is never
offered. A ride's end goes through `settle`, which writes the receipt, the gold, the clear and the mount
with the account in one record and only then removes the ride (H5): told twice, it pays once.

### 2. Proof (MEASURED)

M11 by name (kit/07-QUALITY-BAR.md l.43), in `npm test`; the gate (`agent/gate`, tools/GATE-2.md l.43)
finds them by the title's first letters:

| Title | File | Tests |
|---|---|---|
| `M11: a run saved, the page ended and opened again, resumes as the rules say` | tests/app/save/saves.test.ts | 8 |
| `M11: an older or newer version marker is handled as the plan says` | the same | 10 |
| `M11: the export code goes out and comes back equal` | tests/app/save/export-code.test.ts | 4 |
| `M11: the fixtures of game-plan/model/check_settings.py, section 3` | the same | 17: every fixture of the model's section 3 under its own name, its vector read from `game-plan/model/check_settings_output.txt` |
| `M11: the order of the checks before an import's preview` | the same | 6 |
| `M12.3: one doorway for saving, and it waits for an answer` (STORES.md l.168) | saves.test.ts | 4: a slow fake store behind the doorway, the game still saves and loads |
| `M12.12: when the page is hidden the game pauses and saves` (STORES.md l.177) | saves.test.ts | 2: hidden in a run, ended, opened again |

- The plan's sample code (229 letters) is made letter for letter from the plan's sample account; the CRC
  of `123456789` is `e3069283`.
- A ride saved at step 600 of 900, its page ended, opened again and ridden on 600 steps has the hash of a
  ride that never stopped (vitest, and the real browser below).
- `node tests/app/save/page-check.mjs` (not in `npm test`; it builds `tests/app/save/page/` into
  `out/work/save-page/`, which is ignored): Chromium 159.0.8154.6, localStorage, real page loads, 14 lines,
  ALL PASS, exit 0: first launch; a ride saved; the page closed and opened, the ride at the checkpoint's own
  hash; ridden on, equal to a ride never stopped; the page put away, opened again, paused, saved for
  `background`; the code (1,025 letters) out of one browser profile, into another, out again equal, also
  after a reload; a cut code refused; a later build migrates; this build shown the later build's data says
  `newer`, offers no ride and leaves the storage letter for letter; Delete save, then a first launch; no
  fault of the page; nothing asked of another site.
  One limit: this headless browser did not report `document.hidden` for a minimised window, so the command
  took its second road, the window's own `pagehide`. The `visibilitychange` road is proved in vitest only
  (a stand-in document).
- Mutations, each put in and taken out again, the folder's tests run between:

| Mutation | Tests that fail |
|---|---|
| another polynomial in crc32c.ts | the export tests |
| the record's check not compared (record.ts) | 1 |
| the canonical re-encode skipped (base64url.ts) | 1 |
| held data written over (saves.ts) | 2 |
| the state altered on its way to the store | 7 |
| settle pays twice | 2 |
| a ride's record under another `active_run` offered | 0 at bd9b8ac (a gap); 1 since f749828, the test added for it |

### 3. PICKS (12 marks in 7 files; each stands in the code with the plan's line)

| Where | The pick | The plan's line |
|---|---|---|
| crc32c.ts l.3 | The polynomial is typed once: it is no setting of the plan, it is the name of the check. | GAME-PLAN-settings.md l.336 |
| numbers.ts l.18 | The wallet's bound is read by the name `wallet_gold_max` (the plan gives the number and no name). The data agent took the name (DV14). | GAME-PLAN-exact-rules.md l.137 (H10) |
| setting-rules.ts l.52 | A flag is kept as true or false. | game-plan/model/check_settings.py l.366 |
| setting-rules.ts l.57 | `key_bindings` is the word `defaults` or a map. | GAME-PLAN-settings.md l.55 |
| record.ts l.6 | Two places a thing, checked by the export code's own sum. | exact-rules l.121 (H2) |
| account.ts l.6 | The keys beyond the model's four (unlocks, look, loadout, records, ranks, purchases, receipts, pending, first_ride, rides). | GAME-PLAN-settings.md l.340; check_settings.py l.73 |
| account.ts l.206 | Gold past the wallet's bound is a fault of an account read in. | exact-rules l.137 (H10) |
| run-save.ts l.26 | The save mints the ride's id (`r<ride>-s<seed>`); the rules' state holds the seed and no id. | exact-rules l.119 (H1) |
| run-save.ts l.48 | A ride that cannot be read is refused and kept until the player discards it. | exact-rules l.135 (H9) over GAME-PLAN-settings.md l.339 |
| saves.ts l.12 | The order of a commit: the account's record, then the ride's. | exact-rules H2, H5 |
| saves.ts l.433 | Import's Confirm may replace local data this build cannot read. | exact-rules l.135 (H9) |
| saves.ts l.440 | Delete save keeps the settings that stay on the device. | exact-rules l.133 (H8); GAME-PLAN-settings.md l.22 |

### 4. NOT DONE

1. H6 in full: the writer's claim shared between tabs, Take over, the other tabs read-only. Built: a page
   that finds the store moved under it says `elsewhere` and writes nothing more.
2. H4's re-placement at the edge on resume: the rules' matter; `resumeSim` is used as it stands (asked of
   the mapper as L2 for CONTRACT 3).
3. The screens and banners of saving (G's): Resume panel, cannot-save banner, Import, Delete.
4. The wiring into `src/app/store.ts` (G's; the three calls were mailed 12:50 AM MT). The game's own
   `readSaveRules()` throws on main until DATA1's settings land (DV14 `0cfdf524` holds them, MEASURED by
   reading its `src/data/settings.json`: `account_schema_version` 1, `run_schema_version` 1,
   `wallet_gold_max` 9999999). The tests give the three from the plan's lines until then, and one test
   prints which names `src/data` lacks.
5. `ranks` and `purchases` are checked for form only; the ids of the upgrades are checked once DV14's
   `dataTable('upgrades')` is on main.
6. `extra_try_used` (STORES.md l.184, the gate's M12.17): the field and the raise routine are B's (map
   l.177, l.225). The save carries the rules' state whole; a test `M12.17:` of the save's half follows the
   field.
7. The lost graphics context survived, in `src/core/` with the packs owner: after T21 LANDED (M12.7).
8. `visibilitychange` in a real browser (see section 2).

### 5. Mails

| When (MT) | To | What |
|---|---|---|
| 12:34 AM | /root/phase1_mapper | CONTRACT 3: 7a keep, 7b keep, 7c change (`run_schema_version` in the save's wrapper, not in State); lacking L1 (a run id in the state; my pick: the save mints it), L2 (H4 on resume), L3 (RunEnd lacks the fight's identity and health, kills by Bestiary id, the mount awarded). |
| 12:35 AM | /root/pipeline_builder | The names read. Answered 12:52 AM: DV14 `0cfdf524` holds them under my names. |
| 12:50 AM | /root/screens_app_builder | The three calls of store.ts: `open` at launch; `changeAccount` / `setSetting` at every change of the account; `beginRun`, `checkpoint`, `settle` and `watchPageHidden` in a run. The seed from `saves.rides()`. |
| 12:54 AM | /root/tools_builder | The gate's names taken (M11:, M12.3:, M12.12:); M12.17's owner is B; M12.7 after T21 LANDED. |

### 6. Numbers at the head

MEASURED Dec 3, 2026, 12:58 AM to 1:02 AM MT, on the tree of the commit this file came in with (main
`89d4251` merged in):

- `npm test`: exit 0. Plan values check passes; `tsc --noEmit` clean; vitest 163 files, 2,256 passed,
  0 failed, 32 skipped (2,288), 192 s. The save's own: 3 files, 68 passed, 0 failed, 0 skipped.
- `npm run build`: exit 0. dist/ 698 files, 13.04 MiB; paths not relative 0; outside addresses 0.
- `node tests/app/save/page-check.mjs`: exit 0, 14 lines PASS.
- A note for anyone on a sparse clone: `tests/bots/` reads
  `research/round8/model/balance_model_corrected_output.txt`. Without that one file five files of
  `tests/bots/` fail to load (MEASURED on my first whole run: 5 failed, 158 passed). I added that one path to
  my clone's sparse set, as `references/approved/MANIFEST.sha256` was; `research/` is not checked out whole.
