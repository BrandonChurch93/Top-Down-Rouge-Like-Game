# The Phase 2 gate: what each line reads, and from whom

`npm run gate -- --phase 2` (`tools/gate.mjs`; the readers are `tools/lib/gate2.mjs`, their tests
`tests/tools/gate2.test.ts`). The lines are the lead's ruling of Dec 3, 2026, 12:27 AM MT, on
`kit/08-BUILD-ORDER.md` l.120 and the table of `kit/07-QUALITY-BAR.md` l.33 to l.47.

A line reads one of:

| Word | Meaning | Red |
|---|---|---|
| PASS | proven on this build | no |
| FAIL | the proof exists and says no | yes |
| NOT GREEN | the proof is built and was not made on this build: the line names the command to run | yes |
| NOT RUN | PLAY alone: the proof is another's to make (one maker, the capture agent) and was not made on this main; the line opens with the cause in quotes, names the commit the record was made on and the maker's command, and the gate rides nothing of it | yes |
| NOT CHECKED | M1 alone: this clone could not check the approved pictures | yes |
| NOT BUILT | the proof does not exist yet; the line opens with `not built` and names its owner | yes |
| NOT DUE | a later phase owns the proof (one line today: the seam of the stores' captures, Phase 6) | no |

The exit code is 0 only when no line is red. The last line counts the red lines and names each by its kind.
The log is `out/work/gate/phase-2.log`, the record `out/work/gate/phase-2.json`.

No number of the game is typed in the gate: the caps, the levels, the lands, the cues, the seams, the names of
the packs' tests, the windows and the units are read from `src/data/`, `game-plan/` and `config/showcase.json`
when the gate runs.

## The gate's first minutes: what it asks of the remote and of the host

A gate of this phase runs for hours, and a clone that holds no blob it did not check out (sparse, blobless)
cannot count on the remote in its last one (Dec 5, 2026, 12:46 AM MT, the gate of d45fe8dc: every call was
answered 407 in the fifth hour, and M7 and MARKS read FAIL by the clone alone). So everything the gate asks
of the remote or of the host is asked before the build, and said in notes that open
`gate: (first minutes, <clock>)`. A note is no line: the lines are the plan's.

| Note | What is done | Which line reads it |
|---|---|---|
| the copy of the plan's check of record | the blobs of the five named paths and of the plan's kept report are listed from the commit's trees; those the clone lacks are fetched by name in one call (`git fetch origin --stdin`), asked again for what is still missing where the remote cut it (`tools/lib/git-hold.mjs`, `fetchByName`: the count of tries is `HOST_TRIES` of `tools/lib/host-listing.mjs`); the copy is laid under `out/work/gate/m7/` | M7 lays the copy anew from what the clone holds and runs the check; it asks nothing of the remote. A fault of the first minutes is M7's fault, word for word |
| what `npm run marks` reads from the commit | the blobs of the files of `ASSETS.md`, `assets-src/`, `references/working/`, `public/` and `src/` that are tracked and not checked out are fetched by name | MARKS (`npm run marks` reads them from the commit) |
| what M3 reads from the plan's commit by name | the sources of the data that are of the plan's commit (`sources` of `src/data/MANIFEST.json`, which the build itself writes) and that this clone did not check out: their blobs at `plan.commit` are fetched by name | M3 (`npm run data`: `pipeline/lib/build.mjs` and `pipeline/tests/helpers.mjs` read them by `git show <plan.commit>:<file>`) |
| what M2 reads from HEAD by name | the four files `pipeline/parts.mjs` names itself (`METHOD_FILE`, `KIT_PARTS_FILE`, `STAND_INS_FILE`, `SCENE_STAND_INS_FILE`), those not checked out | M2 (`npm run parts -- --check` reads them by `git show HEAD:<file>`) |
| what LEVELS and HELD read from HEAD by name | the riders' committed tables (`bots/out/levels.md`, `bots/out/held.md`), where not checked out | LEVELS, HELD (the gate itself) |
| what M1 reads from the commit by name | what three readers of `npm test` read from the commit where their clone did not write it out: the planning's index of the items, by the path the items' recipe names (`index.path` of the recipe `ITEMS.recipe` of `pipeline/art/items.mjs` names); the compose tool's text, by the blob each ramp's row of the kit names (`gloss_from.blob` of `kit.json` under `SRC` of `pipeline/art/ui_kit.mjs`); the planning's layouts, the folder `SOURCE` of `src/ui/carry-screen.mjs` | M1 (`npm test`: `tests/world/sheets/items.test.ts`, `tests/world/kit/ui_kit.ramp.test.ts`, `tests/ui/carry-screen.test.ts` and `tests/ui/carry.test.ts`) |
| what the code names by a whole path | every file of the commit that a file of code under `tests/`, `src/`, `pipeline/`, `tools/` or `bots/` names by its whole path in a quoted word: those this clone has NOT WRITTEN OUT are said by name, with who names them. Nothing is fetched and nothing is written: a gate writes no tracked file into its launcher's tree | no line: a note. A test that reads such a file from the working tree is red by the clone; M1 then names that red `OF THE CLONE` (below) |
| the host's listing of the tree | `gh api` of the commit's tree, walked down where a listing is cut short; with `--no-remote`, or when every tracked file is checked out, it is not asked | M15 |
| the text files not checked out | the tracked files this clone did not check out are sorted by the two rules the checked-out files are searched under (not binary by name; no larger than 8 MiB, by the host's listing), and the blobs of the text files are fetched by name in one call, asked again where the remote cut it (`tools/lib/gate-keys.mjs`, its tests `tests/tools/gate-keys.test.ts` and `tests/tools/fetch-again.test.ts`). With `--no-remote`, or where the listing gave no size, nothing is fetched. MEASURED Dec 6, 2026 on the tree of 09b5b484: 37,433 of 53,928 files, 24,183 blobs, 596.9 MiB; the 20,182 blobs the clone lacked came in 5.3 s and took 96 MB of the clone | M15 (its search for a key or a password) |

No call of these fetches anything by the way (`GIT_NO_LAZY_FETCH=1`; `tools/lib/git-hold.mjs`, its tests
`tests/tools/git-hold.test.ts`). `git archive` is not used: in such a clone it asks the remote for every blob
of the tree (7,066 MB that night).

After the first minutes EVERY STEP OF THE GATE RIDES WITH `GIT_NO_LAZY_FETCH=1`, set by the gate itself whatever
its caller exports (`RIDDEN_WITH` and `rideEnvOf` of `tools/lib/gate-record.mjs`; a note of the first minutes
says so and what the caller's environment said). The maker of a record does the same before its runs: it holds
the same lists (`holdForRides` of `tools/gate.mjs`, one function for both) and rides with the word, and the
record says what its runs were ridden with (`riddenWith`); a record that does not say the word does not stand.
Why: the closing gate on main 5c604899 (Dec 5, 2026, 7:22 AM MT), launched with the word exported, read M1 FAIL
by nine tests of `tests/tools/git-hold.test.ts` that every whole run without the word had passed. A test whose
own preparing step must fetch takes the word out of that step's environment, as that file does now.

### How the list is made, and how it is checked

No path of the list is typed in the gate: each row takes its paths from the file its reader takes them from
(`gitReadList` of `tools/lib/git-hold.mjs`), so a path a reader adds is on the list with the same commit.
The case: the rehearsal of the gate on main `739c642a` (Dec 5, 2026, 4:05 AM MT) read M3 FAIL by the clone
alone, because `pipeline/lib/build.mjs` reads `research/round7/compose/SCHEMA.md` by `git show` of the
plan's commit and no row held that blob.

And every gate checks its list. From the first minutes on, the gate's steps run with git's own trace on
(`GIT_TRACE2_EVENT`, written to `out/work/gate/phase-2-git-trace.jsonl`). At its end the gate reads from the
trace which objects `git show` and `git cat-file` were asked for by name, and says in one note,
`gate: (git reads, <clock>)`, how many calls there were and, under the words `OFF THE LIST`, each blob read
by name that no row held and that is not a file this clone checked out, with the call and the blob's name
(the same is in `gitReads` of `out/work/gate/phase-2.json`). The note is no line and fails nothing: in a
clone that fetches by the way such a read is green, and it is named there so that the list holds it before a
clone that fetches nothing is red by it. What the trace does not see: a run held by a record (it was ridden
elsewhere), a call made with an environment of its own, and a blob read by the way by another call of git
(`git diff`, `git grep` and the like are counted by name in the note, not read).

### The walk: the list is held against the code before a run

The trace names a read after it was made, and only in a clone where it was made by git. The case: the whole
run on main `c2535c66` (Dec 5, 2026, 1:54 to 3:29 PM MT, by the maker of a record, in a clone that fetches
nothing by the way) read 1 failed of 22,484: `tests/world/sheets/items.test.ts` reads the planning's index
"from the tree where it is written out, else from the commit", and every gate before it had ridden in a
clone that wrote the file out. So the code itself is read, by a test of `npm test`
(`tests/tools/git-reads.test.ts`, "THE WALK"):

- every file of code under `tests/`, `src/`, `pipeline/`, `tools/` and `bots/` is read for a call of git that
  asks for an object by name (`git show`, `git cat-file`; `gitCallsIn` of `tools/lib/git-hold.mjs`);
- each such file must stand in the register `GIT_READERS` of `tools/lib/git-hold.mjs`, and say either which
  rows of the list hold what it reads, with the number of its calls, or in words why it reads no blob a clone
  can lack (a script run by hand, a repo of the test's own making, a commit and no blob);
- a file that calls and has no row is a red of that test, by name and with its lines; so is a row whose file
  calls no more, and a file whose calls are more or fewer than its row counts.

A builder who adds such a call asks the gate's builder (T1) for the row, with what is read and when: the row
takes its paths from the file the reader takes them from, as every row does.

A quoted `show` or `cat-file` in a file that names git is taken for a call, but for one proof (O1994, Dec 9,
2026): where it is the first word given to a name that stands alone (`say('show', 0)`) and the file itself
proves that name no hand of git (set in ONE line by `const`, `let` or `var`; no word of git or of a process
in that line and no call of a name; standing nowhere else but where it is called), the word is passed over.
Every case that is not so proven stands as a call, as before.

What the walk does not see, said as it is: a word passed over by that proof is given to an object's own call
inside the proven line (`page.evaluate(...)`), and the walk does not follow it;
a path the code joins from parts or reads out of a file is on the
list only by the row its reader was given; whether a file "is started by no test and no step" is the reading
of the day the row was written (STATED in the row), and git's trace of every gate, and now of every record's
maker (`gate-record: git reads: ...`, the trace `out/work/gate/record-<kind>-git-trace.jsonl`), names the
read that proves it false.

### A file read from the working tree that a clone has not written out

The other kind (Dec 5, 2026: `tests/world/kit/ui_kit.portraits.test.ts`, red in three builders' clones by
`ENOENT ... references/approved/MANIFEST.sha256`): a test reads a tracked file by the file system, by no call
of git, and the clone did not write it out. Two notes, and no FAIL of their own (the lead's yes of 3:38 PM MT):

- before the run, in the first minutes and in the maker's print: the files of the commit that the code names
  by a whole path and this clone has not written out (the row of the table above). The clone is judged by no
  list of patterns: it is asked what it holds;
- after `npm test`, where it is red: `gate: (M1, <clock>) OF THE CLONE, not of the game, <n>: ...` names each
  failed test, and each file that could not be loaded, whose words say a file could not be opened (`ENOENT`)
  that the commit holds and this clone has not written out. The line M1 reads what it read: a red is a red
  until a run in a clone that holds the file is green. A run held by a record was made in its maker's clone:
  the maker's print says the same there.

What these do not see: a path joined from parts where the test is green in the gate's clone (nothing was red
to read), and a file a test reads by a folder's listing. The cure of such a red is not the gate's: its
launcher writes the file out (`git sparse-checkout add <path>`), or the test's owner reads it from the commit
where the tree lacks it, and the list then holds the blob by a row.

## The host and the kind of a red

Three standing rules of the lead were held by hand alone until Dec 6, 2026, and each had cost a gate: a whole
run is alone on its machine; the disk keeps 3 GB free before a long run and `gc.auto` is 0 in the clone; a red
by a time limit alone is named as such and run again alone, and a red with a full disk in its words is not its
builder's. The gate now says what it can read of each, in NOTES (`tools/lib/gate-host.mjs`, its tests
`tests/tools/gate-host.test.ts`). A note is no line: it changes no PASS and no FAIL, it is never read by
`node tools/gate-record.mjs equal`, and whatever goes wrong in making one is said and costs the gate nothing.

ONE BOUND (the lead, Dec 6, 2026, 3:48 AM MT: "an unfit host never turns a step green. A step the host cannot
measure truthfully is printed NOT MEASURED ON THIS HOST and counts as not passed in a closing gate; nothing is
skipped silently; the host notes stand in the record's last lines"):

- THE STEP IT NAMES TODAY: M1, and DEEP by the same reading. A test that does not run where the clone does
  not hold what it reads is `skipped` in the report, the run's exit code stays 0, and the line read PASS: both
  gates of 06f459f6 passed M1 over two tests of `tests/ui/carry.test.ts`, "(skipped where research/ is not
  checked out)". Now a PASS of M1 or DEEP over a skipped test whose own words say so ("skipped where ...",
  "skipped without ...", "not checked out") reads `NOT MEASURED ON THIS HOST`, by name. It is red in every
  phase's last line, named apart (`not measured on this host: M1`), and the exit code is 1.
- NOTHING SILENT: M1's line says how many tests did not run (skipped, todo) whatever its state; the log names
  each. The gate cannot read why a test was skipped where the test does not say: a test that skips for the
  host and names no reason is counted and not found.
- THE RECORD'S LAST LINES: `host` is the last key of `phase-N.json`, and its `words` are the three notes of
  the first minutes, the kind of each red run, the disk at the end and the bound's own line (the lines that
  read NOT MEASURED ON THIS HOST, or that none does). The same words are the last lines of `phase-N.log`.
- The other notes (a disk under the rule, `gc.auto`, work beside the gate, the kind of a red) can only make a
  step red, never green (STATED, read in the code: a full disk and a slow host fail a run or pass its time
  limit; no reader takes a record that was not written for a pass). They stay notes.

| Note | When | What it says |
|---|---|---|
| `gate: (first minutes, <clock>) the host: ...`, three of them | before the build, in every phase | the free disk at the repo's folder, loud (`UNDER`) below 3,072 MB; `gc.auto`, loud when it is not 0; the work that rides beside the gate (`NOT ALONE`, with pid, share of a core, age and words), and the load of the last minute |
| `gate: (a red's kind, <clock>) ...` | under M1 when `npm test` is red; under DEEP for each deep ride that is red | the reds of the run's report by kind, by name: by a time limit alone (with the milliseconds), with a full disk in their words (`ENOSPC`, `No space left on device`), otherwise, with no words; what the run's print holds of the two; the free disk then; and which rule of the lead holds for it |
| `gate: (the end, <clock>) the host at the end: ...` | before the record is written | the free disk now, in the first minutes, and the least seen after a step, with that step |

What "beside" is: a process of node, npm, npx, vitest, vite, tsc, esbuild, git or a browser that is neither
the gate, nor above it (the shell and the npm that launched it), nor under it (what it rides itself). A shell
that waits is no work. A sibling of the gate counts, even under the same npm. The only listing is
`ps -e -o pid=,ppid=,pcpu=,etimes=,comm=`. No command lines or environments are requested, even on failure.
The gate, pre-push, after-push and page checks get only pid, CPU share, age and a fixed tool or browser
label in the old `args` slot. They never get the name as read. The old argument parser is for fixtures only.

Names can be shortened or changed; this sample cannot prove isolation. A failed or malformed listing,
a missing gate or an incomplete or cyclic family tree reads NOT READ. Unrecognized names outside the
family also mean NOT READ unless known work already proves NOT ALONE. Neither note changes a verdict.

What a red by a time limit ALONE is: every red of the run's report is a test whose every error is vitest's
"Test timed out in N ms" and nothing else. One red of another kind beside them and the note says
`NOT ALL BY A TIME LIMIT`. A hook over its limit leaves no words in the report (its tests are skipped and its
file is red): it stands as "with no words in the report", and the print's count names it.

The same is written into the gate's record, `out/work/gate/phase-N.json`, under `host` (`first`, `least`,
`end`, `reds`). In a gate by records the kinds are read from the record's report and print as from a run; the
host is the host of the gate, not of the record's maker. The bound is read from the report all the same: a
record of the tests made in a clone that skipped a test for want of a folder carries that skip, and M1 held by
it reads NOT MEASURED ON THIS HOST as it would in the maker's clone.

Not read: a file that was not written and says no more than that; the disk while a step runs (only after
it); what rode beside the gate after its first minutes.

## A gate by records

The whole gate rides for hours (4 h 52 min on `d45fe8dc`, Dec 4 to 5, 2026). Five of its runs may be made
elsewhere, ALONE on a machine, on the same tree, and handed to the gate as a record; the gate then rides a
probe of each and nothing more of it (the lead's ruling of Dec 5, 2026, 1:08 AM MT; `tools/lib/gate-record.mjs`,
`tests/tools/gate-record.test.ts`).

| Option | The run, word for word | Lines it stands for | The gate's own probe |
|---|---|---|---|
| `--tests-record` | `npm test -- --reporter=default --reporter=json --outputFile.json=out/work/gate/phase-2-tests.json`, then each deep step the tree holds, one after the other: `SOUND_DEEP=1 npx vitest run tests/sound/deaf.test.ts --reporter=default --reporter=json --outputFile.json=out/work/gate/phase-2-deep.json`, `LORD_RIDE=all npx vitest run tests/sim/boss/lords/lord-ride-by-play.test.ts --reporter=default --reporter=json --outputFile.json=out/work/gate/phase-2-deep-lords.json` | M1's tests, DEEP, M7 to M9, M11, M13, and the seams of M12 whose proof is a test of `npm test` | none (the gate still builds, and rides M2, M3, M5, M6 and the rest) |
| `--replay-record` | `npm run replay`, then `node tools/determinism.mjs --replays-only` | M4, the seam of M12 that reads the line M4, and what JUDGED reads of it | the first committed ride played again, every result held against the record's |
| `--levels-record` | `npm run levels -- --out out/work/bots/levels.md` | LEVELS, M10, and what M6 reads of it | the first level of each land in the record's first window, each ride held against the record's |
| `--held-record` | `npm run levels -- --holds status --out out/work/bots/held.md` | HELD | the first weapon on the first level in the first window |
| `--programs-record` | `node tests/ui/programs-page-check.mjs --window=all` | PROGRAMS | the same command with `--steps=1000` in the first window: the same exit code and last line |

The one maker of a record is `node tools/gate-record.mjs <tests|replay|levels|held|programs> --maker <agent name>`.
It refuses a tree with uncommitted changes, rides the run with the gate's own words (one table for both:
`recordRuns` of `tools/gate.mjs`), and writes `out/work/gate/record-<kind>.json`, printing its sha256. For
`tests` and `programs` it builds first, as the gate does. A red run still writes its record and exits 1.

A record carries ten things: its commit, its tree, that the tree was clean, the folder of its maker's clone
(a report of the tests names each file from it), the data set's hash
(`dataSetHash` of `src/data/MANIFEST.json`), each command word for word, each command's exit code, each
command's last line, the clock and node, and the run's own files (with what each command printed), each with
its bytes and sha256.

- A record is held BY ITS TREE, not its commit: another commit of the same tree stands.
- A record of another tree, of another data set, of a dirty tree, by another command, with an exit other
  than 0, or with a file that is not the one it was made with makes every line it stands for FAIL, never
  NOT RUN, and the gate rides nothing in its place. The line says why first.
- A probe that differs from its record makes the same lines FAIL, and names each difference.
- A seam of M12 is held by the records its own proof read and no other: one proved by a command, a picture or
  a file is the gate's own line. A record that does not stand, or whose probe differs, still fails every
  seam.
- A record not handed means the gate rides that run itself. M5 is always the gate's own.
- Each held line says after its own words `HELD BY A RECORD (<kind>): made by <maker>, <hour>, sha256 <sum>`,
  and the gate's last line counts the lines it rode or read itself and the lines it held by a record. PLAY,
  which no gate rides, is counted with the held ones where `--play-record` was given.
- A GATE BY RECORDS CLOSES NO PHASE until it has once been proved equal to a whole-length gate of the same
  tree, line for line: `node tools/gate-record.mjs equal <the whole gate's phase-2.json> <the records gate's
  phase-2.json>` (the same lines, the same PASS and FAIL, the same words but for the time a command took and
  the hour; exit 0 when equal). Keep the whole gate's `out/work/gate/phase-2.json` under another name before
  the second gate writes over it.
- THE PROOF OF DEC 5, 2026, on main 1fe21cdc (T47's gate): NOT equal by the letter. 40 lines, 26 held by a
  record, every state equal (38 the same PASS or NOT DUE, MARKS and PROGRAMS red on both sides by the same
  words: equal and red, not a pass), 39 lines equal in their words, one difference: M9 held the same seven
  sentences in two orders. The gate laid the lines a measure's tests print (`M9: ...`) in the order the test
  files printed them, and that order is of the run (which worker of npm test ends first), not of the tree.
  Since then `printedBy` (`tools/lib/gate2.mjs`) lays them in the order of their letters. A proof is owed
  again on a tree where that gate stands: until it reads equal, the rule above closes no phase by records.

## What an owner does to turn a line green

Every seam below is a PICK of the tools agent (the kit names the measure and its evidence, not the way a tool
finds it). Each is marked `PICK` with its plan line at its reader in `tools/lib/gate2.mjs`. An owner who wants
another seam says so by mail; the reader is a few lines.

| Line | Owner | What the gate runs or reads | What the owner brings |
|---|---|---|---|
| M1 | everyone | `npm run build`, then `npm test` with vitest's JSON report beside the usual print (`out/work/gate/phase-2-tests.json`) | green tests. The report is where M7, M8, M9, M11, M12 and M13 find their tests by name; the tests that did not run are named in the log |
| DEEP | the sound's builder; the lords' builder (L1) | after `npm test`, each deep step whose file is in the tree, one after the other and never two at once, each with vitest's JSON report: `SOUND_DEEP=1 npx vitest run tests/sound/deaf.test.ts` (`out/work/gate/phase-2-deep.json`; the lead's order of Dec 5, 2026, 3:19 AM MT: `npm test` rides the first level of each land only, and the gate must still ride the levels beyond; about 19 minutes alone on four cores, the sound's builder's measure, STATED) and `LORD_RIDE=all npx vitest run tests/sim/boss/lords/lord-ride-by-play.test.ts` (`out/work/gate/phase-2-deep-lords.json`; the lead's order of 4:14 AM MT: the lords' whole rides by play; 696 s alone, the lords' builder's measure, STATED) | every step: exit code 0, a report, at least one test, no failed test. A test that did not run is counted and named and fails nothing. A step whose file is not in the tree is named with its owner and fails nothing, and the line then reads NOT BUILT, never PASS. FAIL beats NOT BUILT. Until the sound's rev that reads `SOUND_DEEP` is on main the variable changes nothing and the step rides what `npm test` rode |
| M2 | the parts register (R1) | runs `npm run parts -- --check` (while `package.json` has no script: `node pipeline/parts.mjs --check`); reads `parts/PARTS.json` (`paths.parts`) and `out/work/parts/check.json` | the register as a list or `{ parts }`, each part with `id`, `kind`, `unit`, `state` and the field `hash` (a part that names a `file` carries its hash); the record `{ register: { total, byKind }, data: { total, byKind }, missing, extra, gone, badState }`. PASS: exit 0, the register counted here equals `data` in total and by kind, the lists `missing`, `extra` and `badState` empty, no part twice. A part is its kind and its id. A line with `gone: true` is kept by the register's rule 2 (nothing is removed), is counted apart and fails nothing; the record's list `gone` is as long as the lines so marked. The states are counted and shown and fail nothing: a part built by then is built, and passes (the manager, Dec 3, 2026, 1:16 AM MT, BUILD-19, D) |
| M3 | the lead | as at Phase 0 and 1 | nothing new |
| M4 | the capture (I), the riders (H1) for the replays | runs `npm run replay` (`--twice --all-rates`) and `npm run determinism`, as at Phase 1 | every committed replay made on the data set of `src/data/MANIFEST.json`; the three rates in the replay record |
| M5 | the riders (H) | as at Phase 1: one level, LA1.1 (kit/07 l.37: every level is Phase 5) | nothing new |
| M6 | the scene (F) for the test scene; the riders (H2) for the rows | the test scene as before, and the field `caps` of every riders' record of this run (`out/work/bots/<level>/run.json`, `out/work/bots/levels.json`) | `caps: [{ row, kind, highest, laid, laidLevel, cap, level }]` with `row` one of `computer`, `ipad`, `phone` and `kind` `ordinary` or `event`; `highest` is all bodies alive, `laid` the bodies the director lays (the manager's BUILD-41B, 2 (b)). The line prints both counts; the director's alone is judged. PASS: each of the six measured, `cap` equal to the setting `cap_<row>` or `cap_event_<row>` of `src/data/settings.json`, `laid` at or under it and never over `highest`. All bodies over the cap fail nothing (`kit/addenda/017-the-bodies-a-cap-counts.md`, rule 4): the line says by how many and, where the record gives `ofBoss` and `parts` of its highest count, prints the two, for a person to hold against rules 2 and 3; the reader judges nothing by them. The same count under its older name `director` (with `directorLevel`) is read where a row has no `laid`, until the riders' rev that names it `laid` lands. NOT BUILT while no record carries `laid` (owed by the riders); a row and kind without it once one record carries it is red |
| M7 | the screens (G1); the lead's machine for `uharfbuzz` | the tests of `npm test` with a title that begins `M7:` (the test's own or a describe above it), and the lines they print that begin `M7: `. Then the plan's check of record, `python3 -m dk.tests.check_text_real`, on a copy laid from the commit under `out/work/gate/m7/` (what the check's head says it needs: `research/round7/compose/dk`, `styles.json`, the two fonts, `game-plan/`; the blobs this clone lacks are fetched by name in the gate's first minutes, see below, and no other blob of the tree): nothing is written in `research/`, which is not the build's to edit | tests so titled, and one printed line with the counts the kit asks (keys drawn, not in the text file, do not fit). Green tests with no count line read FAIL: the gate derives no count itself. The check must exit 0 (python needs `uharfbuzz`). The line then says two things, and neither fails it: the fresh report against the build's kept one, `work/gate/m7-check_text_real_output.txt`; and how the plan's kept one (`research/round7/compose/list/check_text_real_output.txt` of the commit) differs from the fresh one. The gate writes no tracked folder: the build's kept report is renewed by the copy the line names (`cp out/work/gate/m7/research/round7/compose/list/check_text_real_output.txt work/gate/m7-check_text_real_output.txt`) and a commit. The check's second file, `check_text_diff.md`, carries a clock and a machine's path and is kept by nobody |
| M8 | the screens (G1) | the same with `M8:` | the same: the count of touch things tested in each shape and the count that miss |
| M9 | the enemies (D1), with the bosses (J); the data (DV) for the list | the same with `M9:`, and `pipeline/GROUND-MARKS.tsv`: the count of its rows (a row a card) whose cell `mark` is not the one word `none`, and of those where it is | tests so titled, and a printed line an owner: it begins `M9: ` and gives the two counts of the cards that owner's tests play by two phrases, each followed by a whole number: `with a ground mark <n>` and `without <n>` (as `M9: enemies' hands: with a ground mark 17 (the plan's 17), without 13 (the plan's 13); ...`). The gate sums the lines; the two sums must be the list's two counts, no more and no less; the list in the tree. No list, a printed line that holds one of the phrases and no such pair, or sums that are not the list's read FAIL. A printed line that holds neither phrase counts no card (as the bosses' line of the marks laid in pieces): it is printed in the gate's line as named and not read, and fails nothing. A test holds the six counted lines of today in their tests, each with both phrases (tests/tools/gate2.test.ts): one taken out, or one that loses a phrase, is red there, and at the gate the sum is then not the list's. The gate's line shows the list by its column `set` |
| M10 | the sound events (S1), the riders (H2) | the fields `cues` and `cuesOutside` of `out/work/bots/levels.json` (the record of `npm run levels`, run by the gate) against `cueOrder` of `src/data/sound.json` | `cues: { <cue id>: <count> }` across the rides of the levels, `cuesOutside: [<id>]`. PASS: at least one cue of the list fired and none fired that the list does not name. The cues not reached are named in the log and fail nothing; a missing sound file holds nothing (kit/08 l.117) |
| M11 | the saves and the export code (V1) | the tests of `npm test` with a title that begins `M11:` | tests so titled (no count line asked) |
| M12.1 to M12.n | see `tools/store-seams.tsv` | one line a seam of `game-plan/STORES.md`, section 4, in the plan's order. A seam's proofs are the tests of `npm test` titled `M12.<n>:` and every row of its number in `tools/store-seams.tsv` that names a proof: a file that must exist, a command that must exit 0 (`hostcheck`, or the words `node <file> ...`, each run once on the fresh `dist/`), another line of the gate, or a picture (seam 14, the icon: a PNG of the size the plan's own line asks, `<n> px square`, with no alpha channel, every pixel opaque and sRGB named by the chunk `sRGB` or a profile so named). Each must hold. No proof reads `none`, NOT BUILT; so does a command whose file is not in the tree, and a picture that is not in the tree | a test titled `M12.<n>: ...`, or a mail to the tools agent with the proof's path or command for the ledger. A row whose `opens` no longer matches the plan's line fails its seam |
| M13 | the store seams and the packs (K1), tools for the command | the names of the tests `game-plan/PACKS.md`, section 12, gives in its table. The one section 2 gives to the showcase build is looked for in `npm test`; every other in the record `out/work/packs/packs.json` of `npm run packs` (`tools/packs.mjs`) | tests under `tests/packs/` whose title holds the plan's name as a whole word (a renamed test keeps the plan's name beside its own). `npm run packs` spawns the owner's builder (`node src/packs/build/build.mjs --packs on --out out/work/packs/dist`) and runs `tests/packs/` with `DK_PACKS=on` and `DK_PACKS_DIST` set; in `npm test` the part of a test that reads the proof build skips itself |
| M15 | everyone | as at Phase 0 and 1; the host's listing of the tree, which sizes the files this clone did not check out, is read in the gate's first minutes (see above). Where files are not checked out and the listing could not be read the line is FAIL, unless `--no-remote` was given, which the line then says (the lead's ruling of Dec 5, 2026, 2:05 AM MT). The search for a key or a password reads the text files this clone did not check out as well, from the clone's objects, which the first minutes held by name (until Dec 6, 2026 the line said of them "NOT SEARCHED here" under a PASS: `work/OWED.md` O1179). A key found in one of them is a key found. Where some of them could not be searched the line says how many and why in capitals, and is FAIL, unless `--no-remote` was given. A thing the search found that was read and is no secret is taken out of the count by a row of `tools/KEYS-READ.json` (the file, the name of its blob, the line, the kind, who read it, when and why): the row holds for that blob alone, the line says every row it used, a row that names nothing found now is said, and taking the row out makes the line red by the thing again (`tools/lib/gate-keys.mjs`, `keysReadOf`, a pick marked there). The lead's four rules of Dec 6, 2026, 3:20 AM MT: (a) a row is only for a thing that is plainly no credential by its own words; a thing with the shape of a live credential (a vendor's prefix, a long random run, a private key block) is never listed and goes to the lead at once: a row for any kind but a name set to a quoted value is not whole, and a row whose value found does not read as plain words (`plainWords`, a pick marked there) is REFUSED and the thing stands; (b) the reader of a row is the lead: a row read by anyone else is not whole, and a list with a row that is not whole is FAIL; (c) the line prints every row used, in full, every time; (d) the lead says every row once to the owner of the repository. A gate run with `--no-remote` ends its last line with NOT A WHOLE GATE and why, and is never a phase's gate | nothing new |
| LEVELS | the riders (H2) | runs `npm run levels -- --out out/work/bots/levels.md` (the riders' `bots/levels.mjs`; the table of the run goes to `out/work/`, never onto the committed one); reads `out/work/bots/levels.json` and the committed table `bots/out/levels.md` (`git show HEAD:`) | the record `{ commit, levels: [{ level, end, ownEnd, named, throws, error, others }], cues, cuesOutside, caps, rides }`, one line a level; the table with the columns `Level` and `The end`, one row a level, the cell beginning `the level's own`, `another end` or `not built`. PASS: the record of this commit; every level of `src/data/levels.json` in the record and in the committed table; each ridden to the level's own end, or ended another way and named (counted and named in the line, not red); the committed line of each level of the same kind as this run's. Red: a level missing, a ride that throws (`not built`), an end with no name, a committed table that is not this tree's. The riders' exit 1 for a named other end is not this line's red |
| HELD | the riders (H) | runs `npm run levels -- --holds status --out out/work/bots/held.md` (the riders' `bots/levels.mjs` with the words of their second table, a rider who holds a weapon that lays a status; built where `bots/held.ts` stands; the table of the run goes to `out/work/`, never onto the committed one); reads `out/work/bots/held.json` | the record `{ commit, pass, ridesCount, weapons, levels, windows, notWell: [{ weapon, level, window, seed, why }], rides: [{ weapon, level, window, seed, end, noEnd, thrown, well }] }`. PASS: the record of this commit; every ride `well` (it held its weapon and reached the level's own end); a ride for every weapon, level and window of the record's own lists; the count the rides'. Red: no record, another commit, no ride, a ride not well (named with the record's `why`), a weapon and level with no ride, a record that does not say pass, the command's exit other than 0. NOT BUILT while the tree has no second table. The committed table `bots/out/held.md` (made by path by the capture) is said as there or not committed, and is not red either way (the tools agent's pick, marked in `readHeld`) |
| WALK | the capture (I1) | reads `out/work/walk/walk.json`; never opens a browser itself | `node tools/walk.mjs` writing `{ dist: { files, bytes, sha256 }, stills: [{ screen, window, still }] }` (one still or more a screen and window; a still's path is the repo's or stands under the record's folder): every folder of `src/ui/layouts/` in every window of the config for whose family the folder holds a layout (a file that ends `_<family>.json` or `_<family>_t<pct>.json`, the family as the record's `windows` names it). A screen and window with no such layout is not owed only by its row in `tools/walk-not-owed.tsv` (screen, window, how long the row stands, its ground; the manager's BUILD-33A, 6 (d)): it is named in the line by how long it stands and counted apart. A pair with no layout and no row with a ground reads FAIL, named: the rule alone excuses nothing, and the manager is told when the list grows. A row whose pair holds a layout now is named as past and excuses nothing, on the built site (`dist` as `tools/lib/dist-sum.mjs` sums it). A record of another build reads NOT GREEN |
| PLAY | the capture (I) | reads `out/work/playproof/phase-2.json`, as at Phase 1; a call never answered fails it. With `--play-record <file>` it reads that file in its place, a record played on another machine: the record's dist sum must equal the fresh build's all the same, and its stills are said as kept where it was played and not looked for here; a record of the play proof's gate of another phase is said in the line (the same pairs by the same play). A pair that did not pass is said with the record's own faults of it (`pairs[].faults`), each in quotes as the record has it, cut to 400 signs a pair with the count of the rest named; every pair that fell stands in the line. The proof of play is made by one maker, the capture agent, by both routes; the gate never rides it. Where there is no record, or the record is of another build (its dist sum is not the fresh build's), the line reads NOT RUN, never PASS and never FAIL: it opens with the cause in quotes (the record's path, its dist sum and the commit it was made on, with whether this tree holds that commit, beside the fresh build's sum) and names the maker's command. A record of this build that ran past its time (`notGreen: true`, or a pair that did not pass with `pastTime: true`) reads NOT GREEN with the record's own command, never FAIL: a ride that was stopped and a pair never begun are owed again and are no fault. A record that lacks a route the gate is owed (the play proof's own rule, `routesOf`: the returning route in every pair and the first launch once a window, 12 rides today) reads NOT GREEN with the command, never PASS: the pair that lacks it is not passed, and the line says the rides of the record by route beside the rides owed. The line says the play proof's own time as the record has it (`wallMs`, in whole seconds) and fails nothing by it: the limit of the play proof is its own, in the capture's file | `node tools/playproof.mjs --gate 2` |
| LANDS | not named by a file; the tools agent's pick is the capture's play proof with the saves (V1) | reads `out/work/playproof/lands.json` | `node tools/playproof.mjs --lands` writing `{ dist, lands: [{ land, level, end, passed }] }`: one whole ride in each land of the data, from the save that opens everything |
| JUDGED | the lead (the list), the builders of each unit (the views), the riders and the capture (the proofs) | `## Judged list` of `kit/PROGRESS.md`, and `units.<id>.views` and `units.<id>.builtInPhase` of `config/showcase.json` for every unit but `film`; for each view of a screen that is set, runs `node tools/views.mjs <unit> --only <view>` (the capture's) on the built page and reads `out/work/views/<unit>/views.json` | The lead's rule of Dec 4, 2026, 3:27 PM and 3:33 PM MT (Decision 266), for the gate of phase N. (a) WRITTEN: the section does not read `none` and a row begins with the name `unit.view` (in code marks or bare) of every view; a view not named is a fault, and so is a row's name that is no view of the config. (b) DUE: every view of a unit whose `builtInPhase` is N or less is set and proved (at N = 2 no unit is due). (c) SET EARLY IS HELD ALL THE SAME: a view that is set has its proof at every gate. A view of a ride is set by a whole `seed`, a `level` of the data, a `second` of zero or more and a `window` of the config; its proof is its replay (its own `replay`, else the committed replay of its seed and level) among the committed replays (`committedReplays` of `tools/lib/replay-run.mjs`: `replays/` and `judged/`) and passing M4. A view of a screen is set by no seed and a `window`, a `screen` and a `moment`; its proof is exit 0 of the views line, its record of this commit saying `pass` with the same screen and moment. A view that names a seed or a screen and lacks another word is set in part: a fault (the tools agent's pick). (d) NOT DUE YET: a view of a later phase that is not set is no fault; the line counts them by the phase that sets them and names the first of each, and the log holds every one with its `waitsOn`. The line prints: named of the views; views, set (of a ride, of a screen), with their proof; due at this gate, of them set, of them proved |
| MARKS | the painter of the part a faulted file lies in; the packs' keeper (Q1) for a file that ships | runs `npm run marks` and reads its exit code, its last line and `out/work/marks/marks.json` | `tools/marks.mjs`: rules 1 to 4 of its head; a fault is named with its file |
| FLOOR | the marks' painter (Q6) | while `src/world/marks/dev/screens.json` exists: runs `npm run mark-floor -- --check` and reads `out/work/mark-floor/check.json` | `tools/mark-floor.mjs`: the plan's contrast screen (`game-plan/GAME-PLAN-settings.md`, `Paint dimensions and checks`) on a pair of stills a land, `{ "screens": [ { "land", "marked", "bare", "over"?, "palette"?, "edge"?, "made"? } ] }`. A row that names `over` (a still of the same tick with the thing over the mark, or a list of such stills; the lead, Dec 6, 2026, 8:36 AM MT) is also counted, a still a count, by `readThroughOf` of the marks' painter's `src/world/marks/dev/read-through.mjs` (borrowed: on = the still of `over`, off = `marked`, offBare = `bare`; the floor and the run are the reader's own) and says a line more a still; a row with no `over` is judged as before. NOT BUILT: no list. NOT GREEN: a still is not there, a still of `over` among them (the line names the words that make it). FAIL: a pair under the plan's numbers, a land twice, a pair that cannot be read, a still of `over` with a fault of the count or one the reader cannot count, an `over` that names no still, a row that names `over` on a tree that does not hold the reader (the still was not counted). PASS: every pair of the list measured and passed, and every land the plan asks the screen on is in the list. While one is not, and nothing else is red, the line reads NOT BUILT for that land by name (the lead, Dec 3, 2026, 4:49 AM MT) |
| PROGRAMS | the screens' third helper (the guard), with whoever makes a program inside a ride | while `tests/ui/programs-page-check.mjs` is in the tree: runs `node tests/ui/programs-page-check.mjs --window=all` on the built page (a browser; about 39 minutes) and reads its exit code and its last line alone | the guard ending `programs: PASS` with exit code 0. NOT BUILT: the file is not in the tree. FAIL: `programs: FAIL`, or an exit code and a last line that do not agree. Red closes no phase (the lead's mails of Dec 5, 2026, 1:36 and 1:43 AM MT) |

## Beside the gate

- `npm run packs` is `node tools/packs.mjs` (no script in `package.json` yet). It says `packs: NOT BUILT` and
  exits 1 while `src/packs/build/build.mjs` or `tests/packs/*.test.ts` is missing.
- `pipeline/KNOWN-ITEMS.tsv` is laid by `node tools/known-items.mjs` from `research/round7/compose/KNOWN.tsv`,
  one line a row, each `logged` with the reason `open`; `--check` holds the two against each other. M14 is
  Phase 4 and is no line of this gate.
- `tests/tools/replays-dataset.test.ts` fails in `npm test` when a committed replay was made on another data
  set than `src/data/MANIFEST.json`, so M4 cannot go red unseen.
- The helper commands (kit/08 l.96): `probe` (the measurement page for real phones, kit/05 l.136), `compare`,
  `measure`, `crops`, `sheet`, `seq`, `pack` (the reviewers' pack) under `tools/`; `art` is the painters' sheet
  packer (`pipeline/art/pack.mjs`), `levels` the riders' ride of every level. `audiomap`, `cut` and `mix` are
  the film's and wait for its phase.
- `npm run marks` (`tools/marks.mjs`) reads the content credentials of the kept originals (PNG, JPEG, WebP),
  asks each block whether it is whole, is its file's and is signed under the certificate it carries
  (`tools/lib/c2pa-proof.mjs`; no root is held, so who holds the certificate is not checked), and traces every
  file under `public/assets/` to its marked original (a typeface a part keeps is asked for no block, and is
  held to its row, its pack's sha256 and its why-line); a picture that ships from `public/` outside
  `public/assets/` or from `src/` fails by name. It is the gate's line MARKS since the first pack landed on
  main (d8ad8b5b; the lead, Dec 3, 2026, 2:13 AM MT).
  A block that names no model fails, but for one case (R133, the lead, Dec 5, 2026, 12:51 AM MT): a kept
  picture whose block is signed and holds, names its maker and no model, and whose row names a model the
  terms table of `ASSETS.md` gives that maker. There the row's model stands for the file, and the picture's
  line says so with the maker's word and the row's model.
