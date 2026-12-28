// npm run gate -- --phase N: one pass or fail line for each machine check of the phase's gate, with the
// evidence the table of kit/07-QUALITY-BAR.md names.
//
//   --phase 0   M1, M3, M6 (the test scene) and M15 (kit/08-BUILD-ORDER.md, Phase 0, Gate).
//   --phase 1   the same four by the same code, and (kit/08-BUILD-ORDER.md, Phase 1, Gate; the lead's ruling of
//               Dec 2, 2026, 9:34 PM MT):
//               M4    replays/ holds a replay, and `npm run replay` and `node tools/determinism.mjs
//                     --replays-only` both exit 0;
//               M5    `npm run bots -- --check` exits 0, and every replay of that run plays again exactly;
//               PLAY  the record of `node tools/playproof.mjs --gate 1` is of this commit's built site and holds
//                     the pairs (nine at Phase 1; every window of the capture's with every input since),
//                     each passed with its replay equal and a still kept. The gate never runs the pairs itself: it reads NOT GREEN, with the command, when the record is missing
//                     or of another build.
//   --phase 2   the same lines as phase 1 (the play proof's record is phase-2.json, and a call never answered
//               fails it), and the lines of kit/08-BUILD-ORDER.md l.120 as the lead ruled them on Dec 3, 2026,
//               12:27 AM MT: M2, M7 to M13, the blockout proof (LEVELS, WALK, PLAY, LANDS) and the judged list
//               (JUDGED); and HELD, the riders' second table, beside LEVELS (the riders' mails of Dec 4, 2026,
//               8:59 AM and 1:38 PM MT). What each reads, and from whom, is tools/GATE-2.md; the readers are tools/lib/gate2.mjs.
//               A line whose proof does not exist yet reads NOT BUILT: red, never skipped.
//   --frames 120   the frames looked at in each window for M6      --gpu      --no-remote
//   --play-record FILE   PLAY reads this record of the play proof in place of the clone's own: a record played
//               on another machine, handed over as a file. Its dist sum must equal the fresh build's; its
//               stills are said as kept where it was played and are not looked for here.
//   --tests-record FILE  --replay-record FILE  --levels-record FILE  --held-record FILE  --programs-record FILE
//               (phase 2) the gate holds the lines of that run by a record made elsewhere on the same tree by
//               `node tools/gate-record.mjs <kind> --maker <name>`, and rides only a probe of it. A record of
//               another tree, another data set, a dirty tree, another command or an exit other than 0 makes
//               its lines FAIL and nothing is ridden in its place; a record not handed means the gate rides
//               that run itself. M5 is always the gate's own. The last line counts the lines ridden here and
//               the lines held by a record. tools/lib/gate-record.mjs; tools/GATE-2.md, "A gate by records".
//               A gate by records closes no phase until it has once been proved equal to a whole-length gate
//               of the same tree: `node tools/gate-record.mjs equal <whole phase-2.json> <by records phase-2.json>`.
//
// A line reads PASS, FAIL, NOT CHECKED (M1: this clone could not check the approved pictures), NOT MEASURED ON
// THIS HOST (M1, DEEP: a test says this host does not hold what it reads; red, tools/lib/gate-host.mjs), NOT GREEN
// (nothing is proven yet: no committed replay, no record of this build), and in phase 2 also NOT BUILT (the
// proof does not exist yet) or NOT DUE (a later phase owns it; not red). The exit code is 0 only when no line
// is red. The log and the record go to out/work/gate/phase-N.log and phase-N.json.
//
// No number of the game is typed here. The names of the pairs are the capture's own lists (WINDOWS and
// INPUTS of tools/playproof.mjs); the level the riders ride is read from the record their run wrote.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, readSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { args, at, config, mt } from './lib.mjs';
import { record } from './browser.mjs';
import { measureScene } from './measure-scene.mjs';
import { loadConfig } from './config-env.mjs';
import { approvedNotChecked, m1State } from '../src/core/config.mjs';
import { committedReplays } from './lib/replay-run.mjs';
import { distSum, sameDist } from './lib/dist-sum.mjs';
import { entriesOf, gitReadList, holdBlobs, holdShas, layBlobs, namedNotWritten, notRunForTheTree, offTheList, redsOfTheClone, tracedReads } from './lib/git-hold.mjs';
import { boundOf, endWords, freeMbOf, hostOf, hostWords, NOT_MEASURED, printCounts, printWords, redWords, tailOf } from './lib/gate-host.mjs';
import { RECORD_KINDS, RIDDEN_WITH, countsWords, heldWords, markLine, probeLast, probeReplay, probeRides, readHanded, riddenWithWords, rideEnvOf } from './lib/gate-record.mjs';
import { againWords, listingOf } from './lib/host-listing.mjs';
import { MARKS } from './marks.mjs';
import { pictureFacts } from './lib/png.mjs';
import { BINARY_NAME, KEYS_READ, TEXT_LIMIT_BYTES, blobText, gitBlobOf, holdUnheld, keysReadOf, notWholeWords, readWords, searchUnheld, standingOf, trackedOf, unheldWords, valueAt } from './lib/gate-keys.mjs';
import { GATE_PHASES as PLAY_PHASES, INPUTS, OUT as PLAYPROOF_OUT, WINDOWS, firstLaunchInput, routesOf, windowSpecs } from './playproof.mjs';
import {
  CAP_KINDS, CAP_ROWS, TEXT_CHECK, capsOfData, capsSeen, groundMarks, keysIn, levelsOfData, packTests, printedBy, readGroundMarks, readHeld, readJudged, readLands, screenViews,
  readDeep, readLevels, readM10, readM12, readM13, readM2, readM6, readMarkFloor, readMarks, readPrograms, readTests, readTextCheck, readWalk, seamsLedger, showcasePackTest, storeSeams, summary2, walkList,
  testsOf, testsOfMeasure, withMore,
} from './lib/gate2.mjs';

export const PHASES = ['0', '1', '2'];
/** The folder the riders' command writes a run into: out/work/bots/<level>/ (bots/README.md). */
export const BOTS_OUT = 'out/work/bots';
/** The record of the pairs and the command that makes it. */
export const PLAY_RECORD = `${PLAYPROOF_OUT}/phase-1.json`;
export const PLAY_COMMAND = 'node tools/playproof.mjs --gate 1';
/** The same two for a phase: the play proof names its record by the phase (gateRecord of tools/playproof.mjs). */
export const playRecord = (phase) => `${PLAYPROOF_OUT}/phase-${phase}.json`;
export const playCommand = (phase) => `node tools/playproof.mjs --gate ${phase}`;
/**
 * What the Phase 2 gate reads beside the kit's own commands: each a PICK, said with its plan line at its
 * reader in tools/lib/gate2.mjs and written out for the owners in tools/GATE-2.md.
 */
export const PHASE2 = {
  testReport: 'out/work/gate/phase-2-tests.json',
  // The records of the stored rides played again (tools/replay.mjs) and played twice (tools/determinism.mjs).
  replay: { record: 'out/work/replay/replay.json', twice: 'out/work/determinism/replays.json' },
  parts: { script: 'parts', words: ['node', 'pipeline/parts.mjs'], tool: 'pipeline/parts.mjs', record: 'out/work/parts/check.json' },
  // The readers of npm test that read from the commit what their clone did not write out (tools/lib/git-hold.mjs,
  // the rows of M1): each file names, in a constant of its own, where what it reads is said. `rows`: the file of
  // the kit's rows under the folder the kit's builder names (the ramps' test reads it by the same two names).
  // `mutations`: the mutation pictures' script, whose READS names the files of the planning it reads.
  reads: { items: 'pipeline/art/items.mjs', kit: 'pipeline/art/ui_kit.mjs', rows: 'kit.json', screens: 'src/ui/carry-screen.mjs', mutations: 'pipeline/mutation-pictures.mjs' },
  // The riders' ride of every level: `npm run levels`, bots/levels.mjs (the manager's answer of Dec 3, 2026, 1:16 AM MT, BUILD-19, 2: the ride
  // has a name of its own, since `probe` is the measurement page of kit/05-ARCHITECTURE.md l.136; the riders' mail of 1:46 AM MT). Its table is
  // committed at `table`; the gate has the run write its own to `out`, so that no tracked file is written here (kit/05-ARCHITECTURE.md l.139).
  ride: { script: 'levels', own: 'bots/levels.mjs', record: `${BOTS_OUT}/levels.json`, table: 'bots/out/levels.md', out: `${BOTS_OUT}/levels.md` },
  // The riders' second table, a rider who holds a weapon that lays a status (bots/README.md, "The second table";
  // the riders' mails of Dec 4, 2026, 8:59 AM and 1:38 PM MT): the same file with the words `--holds status`,
  // built where `maker` stands in the tree. Its table too goes to `out`, never onto the committed one.
  held: { script: 'levels', own: 'bots/levels.mjs', maker: 'bots/held.ts', words: ['--holds', 'status'], record: `${BOTS_OUT}/held.json`, table: 'bots/out/held.md', out: `${BOTS_OUT}/held.md` },
  // The list of ground marks, card by card, laid by the data (the manager's answer of the same hour, E).
  groundMarks: 'pipeline/GROUND-MARKS.tsv',
  walk: { tool: 'tools/walk.mjs', command: 'node tools/walk.mjs', record: 'out/work/walk/walk.json', screens: 'src/ui/layouts', list: 'tools/walk-not-owed.tsv' },
  lands: { option: '--lands', tool: 'tools/playproof.mjs', command: 'node tools/playproof.mjs --lands', record: `${PLAYPROOF_OUT}/lands.json` },
  packs: { script: 'packs', words: ['node', 'tools/packs.mjs'], tool: 'tools/packs.mjs', record: 'out/work/packs/packs.json' },
  seams: { plan: 'game-plan/STORES.md', ledger: 'tools/store-seams.tsv' },
  packsPlan: 'game-plan/PACKS.md',
  cues: 'src/data/sound.json',
  levels: 'src/data/levels.json',
  settings: 'src/data/settings.json',
  film: 'film',
  // The proof of a view of a screen (the lead's mail of Dec 4, 2026, 3:33 PM MT, (1); the capture's tools/views.mjs):
  // `node tools/views.mjs <unit> --only <view>` on the built page, its record out/work/views/<unit>/views.json.
  views: { tool: 'tools/views.mjs', out: 'out/work/views', record: 'views.json' },
  marks: { script: 'marks', command: 'npm run marks', record: 'out/work/marks/marks.json' },
  // The danger marks against their floors: the plan's contrast screen on the stills of the marks' painter's list (R37).
  // The third screens helper's guard (tests/ui/programs-page-check.mjs): no program made inside a ride, on the
  // built page, every judged window. The probe is the same command over the ride's first steps in the first
  // window. PICK (the lead's mail of Dec 5, 2026, 1:36 AM MT: "`--steps=1000` 14 s"; no file names a probe):
  // the count of steps is the one the mail names, a number of the command's and none of the game's.
  programs: { tool: 'tests/ui/programs-page-check.mjs', words: ['node', 'tests/ui/programs-page-check.mjs', '--window=all'], command: 'node tests/ui/programs-page-check.mjs --window=all', probe: ['node', 'tests/ui/programs-page-check.mjs', '--steps=1000'] },
  // The deep rides: what `npm test` no longer rides whole, each a step of the gate's own after it, with a
  // report of every test by name, held by the record of the tests where one is handed.
  // The sound's (the lead's order of Dec 5, 2026, 3:19 AM MT: "the gate's rides run `SOUND_DEEP=1 npx vitest
  // run tests/sound/deaf.test.ts` as a step of their own ... npm test riding the first level of each land
  // only ... the gate must still ride them"); the lords' (the lead's order of Dec 5, 2026, 4:14 AM MT: "the
  // gate's deep step runs LORD_RIDE=all beside SOUND_DEEP=1 (the lords' builder's four whole rides of LA1.10
  // by play, tests/sim/boss/lords/lord-ride-by-play.test.ts ...)").
  // PICK (the order of 4:14 AM MT: "beside"; it names no command line): each is a run of vitest of its own,
  // one after the other and never two at once, under the one line DEEP: each was measured alone by its
  // builder, and a time limit of a ride holds for a ride that is alone. One run of both files is one line to
  // change here.
  deep: /** @type {{ id: string, of: string, owner: string, file: string, env: Record<string, string>, words: string[], command: string, report: string }[]} */ ([
    { id: 'sound', of: 'the sound\'s rides of the levels beyond the first of each land', owner: 'the sound\'s builder', file: 'tests/sound/deaf.test.ts', env: { SOUND_DEEP: '1' }, words: ['npx', 'vitest', 'run', 'tests/sound/deaf.test.ts'], command: 'SOUND_DEEP=1 npx vitest run tests/sound/deaf.test.ts', report: 'out/work/gate/phase-2-deep.json' },
    { id: 'lords', of: 'the lords\' whole rides by play', owner: 'the lords\' builder (L1)', file: 'tests/sim/boss/lords/lord-ride-by-play.test.ts', env: { LORD_RIDE: 'all' }, words: ['npx', 'vitest', 'run', 'tests/sim/boss/lords/lord-ride-by-play.test.ts'], command: 'LORD_RIDE=all npx vitest run tests/sim/boss/lords/lord-ride-by-play.test.ts', report: 'out/work/gate/phase-2-deep-lords.json' },
  ]),
  markFloor: { words: ['npm', 'run', 'mark-floor', '--', '--check'], command: 'npm run mark-floor -- --check', record: 'out/work/mark-floor/check.json', list: 'src/world/marks/dev/screens.json' },
  /** The measures proved by tests of npm test alone: what each proves, who owns it, whether its evidence is a count. */
  tests: [
    { id: 'M7', needsCounts: true, owner: 'the screens (G1)', what: 'Every string of every composed screen fits its room in the four windows at every value of text_size_pct, every word comes from the text file by its key: the tests print the count of keys drawn, the count not in the text file and the count that do not fit (kit/07-QUALITY-BAR.md l.39)' },
    { id: 'M8', needsCounts: true, owner: 'the screens (G1)', what: 'Every touch thing of every composed screen has its hit rectangle and lies in the safe box on the three touch shapes with the insets forced: the tests print the count of touch things tested in each shape and the count that miss (kit/07-QUALITY-BAR.md l.40)' },
    { id: 'M9', needsCounts: true, owner: 'the enemies (D1), with the bosses (J)', what: 'Every attack card of the data played headless: a card whose plan line names a ground mark lays it before the hit, and no other card lays one: the tests print the count of cards with a mark and without, each beside the plan\'s (kit/07-QUALITY-BAR.md l.41)' },
    { id: 'M11', needsCounts: false, owner: 'the saves and the export code (V1)', what: 'A run saved, the page ended and opened, resumes; the export code goes out and comes back equal; an older and a newer version marker are handled as H8 and H9 say; the fixtures of game-plan/model/check_settings.py (kit/07-QUALITY-BAR.md l.43)' },
  ],
};
/** The commands of M4 and M5 as the lead ruled them, run by these words while package.json has no such script. */
export const RULED = {
  replay: ['node', 'tools/replay.mjs', '--twice', '--all-rates'],
  bots: ['node', 'bots/run.mjs'],
};

// ===================================================================================================
// The gate's own reading of each record. Pure: what they are given is all they know (tests/tools/gate.test.ts).
// ===================================================================================================

/**
 * The command to run for a script of package.json: `npm run <name>` when the script is there, else the
 * words the lead ruled for it. Gives the words to run and the words to show.
 * PICK: while package.json holds no such script the ruled words are run directly and the line says so,
 * so the gate reads the same before and after the lead adds the lines (the lead's ruling of Dec 2, 2026, 9:34 PM MT, (a)).
 * @param {Record<string, string> | undefined} scripts @param {string} name @param {string[]} ruled @param {string[]} [extra]
 */
export function commandFor(scripts, name, ruled, extra = []) {
  if (scripts && typeof scripts[name] === 'string') {
    return { argv: ['npm', 'run', name, ...(extra.length ? ['--', ...extra] : [])], shown: `npm run ${name}${extra.length ? ` -- ${extra.join(' ')}` : ''}`, script: true };
  }
  const argv = [...ruled, ...extra];
  return { argv, shown: `${argv.join(' ')} (package.json has no script "${name}" yet: these are the words the lead ruled for it)`, script: false };
}

/**
 * The words that ride every level, or null while the riders have built no such ride: `npm run levels` where
 * that script is the riders' file, else the file by node. The table goes to out/work/, never to its committed place.
 * @param {{ scripts: Record<string, string> | null, own: boolean }} m
 */
export function levelsCommand(m) {
  return rideCommand(PHASE2.ride, [], m);
}

/**
 * The words that ride the riders' second table, or null while the riders have built none: the levels' own
 * command with the second table's words. The table goes to out/work/, never to its committed place.
 * @param {{ scripts: Record<string, string> | null, own: boolean }} m `own`: the riders' file and the second table's maker are both in the tree
 */
export function heldCommand(m) {
  return rideCommand(PHASE2.held, PHASE2.held.words, m);
}

/**
 * The words that open one view of a screen on the built page, and the record they write (the capture's
 * tools/views.mjs; the lead's mail of Dec 4, 2026, 3:33 PM MT, (1)).
 * @param {string} unit @param {string} view
 */
export function viewCommand(unit, view) {
  const V = PHASE2.views;
  return { argv: ['node', V.tool, unit, '--only', view], shown: `node ${V.tool} ${unit} --only ${view}`, record: `${V.out}/${unit}/${V.record}` };
}

/** The words of a ride of the riders' file `R.own`: by the script where the script is that file, else the file by node. */
function rideCommand(R, words, m) {
  if (!m.own) return null;
  const script = m.scripts?.[R.script];
  const tail = [...words, '--out', R.out];
  if (typeof script === 'string' && script.includes(R.own)) return { argv: ['npm', 'run', R.script, '--', ...tail], shown: `npm run ${R.script} -- ${tail.join(' ')}`, script: true };
  return { argv: ['node', R.own, ...tail], shown: `node ${R.own} ${tail.join(' ')}`, script: false };
}

/**
 * The four runs a record may stand for (tools/lib/gate-record.mjs), each as the gate itself rides it: the
 * words to run, the words to show, and the files the run writes that the gate then reads. One source for the
 * gate and for the maker of a record (tools/gate-record.mjs), so that a record's command is the gate's word
 * for word. Null where the tree has no such run yet.
 * @param {string} kind @param {{ scripts: Record<string, string> | null, exists: (path: string) => boolean }} m
 * @returns {{ argv: string[], shown: string, files: string[], env?: Record<string, string> }[] | null}
 */
export function recordRuns(kind, m) {
  if (kind === 'tests') {
    const report = (path) => ['--reporter=default', '--reporter=json', `--outputFile.json=${path}`];
    const whole = { argv: ['npm', 'test', '--', ...report(PHASE2.testReport)], shown: 'npm test, with a report of every test by name', files: [PHASE2.testReport] };
    // The deep rides are steps of their own after the whole run, each where the tree holds its file.
    const deep = PHASE2.deep.filter((D) => m.exists(D.file)).map((D) => ({ argv: [...D.words, ...report(D.report)], env: D.env, shown: `${D.command}, with a report of every test by name`, files: [D.report] }));
    return [whole, ...deep];
  }
  if (kind === 'replay') {
    const c = commandFor(m.scripts ?? undefined, 'replay', RULED.replay);
    const words = ['node', 'tools/determinism.mjs', '--replays-only'];
    return [{ argv: c.argv, shown: c.shown, files: [PHASE2.replay.record] }, { argv: words, shown: words.join(' '), files: [PHASE2.replay.twice] }];
  }
  if (kind === 'levels' || kind === 'held') {
    const R = kind === 'levels' ? PHASE2.ride : PHASE2.held;
    const own = kind === 'levels' ? m.exists(R.own) : m.exists(R.own) && m.exists(PHASE2.held.maker);
    const c = kind === 'levels' ? levelsCommand({ scripts: m.scripts, own }) : heldCommand({ scripts: m.scripts, own });
    return c ? [{ argv: c.argv, shown: c.shown, files: [R.record, R.out] }] : null;
  }
  if (kind === 'programs') return m.exists(PHASE2.programs.tool) ? [{ argv: PHASE2.programs.words, shown: PHASE2.programs.command, files: [] }] : null;
  return null;
}

/**
 * A run's words as a record carries them and the gate holds them: what the run is run with (a variable set
 * for it alone) and its command, so that a record made without the variable is a record by another command.
 * @param {{ argv: string[], env?: Record<string, string> }} run
 */
export const wordsOf = (run) => `${Object.entries(run.env ?? {}).map(([k, v]) => `${k}=${v} `).join('')}${run.argv.join(' ')}`;

/** The name, in a record, of what a command printed (both streams, colours removed). @param {number} i */
export const printFile = (i) => `print/${i}.txt`;

/** The files of a record the gate cannot do without: the run's records, and for the tests what they printed. */
export function recordNeeds(kind, runs) {
  const first = runs.flatMap((r) => r.files.slice(0, 1));
  return kind === 'tests' || kind === 'programs' ? [...first, printFile(0)] : first;
}

/** The kinds of record whose run reads the built page: their maker builds first, as the gate does. */
export const RECORDS_OF_THE_BUILT_PAGE = ['tests', 'programs'];

/** Where the gate's own probe of a record writes. @param {string} kind */
export const probeOut = (kind) => `out/work/gate/probe-${kind}.${kind === 'replay' ? 'json' : 'md'}`;

/**
 * The gate's own probe of a handed record, at the place of the ride: a small part of the same run, ridden
 * here and held against the record (tools/lib/gate-record.mjs: probeReplay, probeRides, probeLast). Null for
 * the tests, which no part of stands for (the gate's M1 still builds, and M2, M3, M5, M6 and the rest ride).
 * PICK (the lead's ruling of Dec 5, 2026, 1:08 AM MT: "a probe of each ridden record"; it names no size):
 * the stored rides: the first committed one, with the gate's own words; the levels: the first level of each
 * land in the record's first window; the second table: its first weapon on its first level in its first
 * window; the programs: the command's short ride. Each is minutes, where the whole is hours.
 * @param {string} kind
 * @param {{ scripts: Record<string, string> | null, record: any, replays?: string[], firstLevels?: string[] }} m
 *   record: the run's own record out of the handed one (levels.json, held.json); replays: the committed
 *   replays; firstLevels: the first level of each land of the data
 * @returns {{ argv: string[], shown: string, reads: string | null } | null}
 */
export function probeCommand(kind, m) {
  const plain = (argv, reads) => ({ argv, shown: argv.join(' '), reads });
  if (kind === 'replay') {
    const file = m.replays?.[0];
    if (!file) return null;
    const c = commandFor(m.scripts ?? undefined, 'replay', RULED.replay, ['--json', probeOut(kind), file]);
    return { argv: c.argv, shown: c.shown, reads: probeOut(kind) };
  }
  if (kind === 'levels') {
    const window = m.record?.rides?.[0]?.window;
    if (!window || !m.firstLevels?.length) return null;
    return plain(['node', PHASE2.ride.own, '--levels', m.firstLevels.join(','), '--windows', window, '--out', probeOut(kind)], PHASE2.ride.record.replace(/\.json$/, '-part.json'));
  }
  if (kind === 'held') {
    const [weapon, level, window] = [m.record?.weapons?.[0], m.record?.levels?.[0], m.record?.windows?.[0]];
    if (!weapon || !level || !window) return null;
    return plain(['node', PHASE2.held.own, '--holds', weapon, '--levels', level, '--windows', window, '--out', probeOut(kind)], PHASE2.held.record.replace(/\.json$/, '-part.json'));
  }
  if (kind === 'programs') return plain(PHASE2.programs.probe, null);
  return null;
}

/**
 * M15's state. The sizes of the files a sparse clone does not hold are read from the host's listing: where
 * that listing could not be read the line is FAIL, since the largest file was then not looked for among
 * them, unless the gate was told not to ask (--no-remote), which the line says in its own words (the lead's
 * ruling of Dec 5, 2026, 2:05 AM MT: "FAIL where the host's listing could not be read, unless --no-remote
 * was given").
 * The text files among them are searched for a key from the clone's objects (tools/lib/gate-keys.mjs): where
 * some could not be searched the line is FAIL by the same reading, since a key was then not looked for in a
 * tracked file, unless the gate was told not to ask the remote.
 * A row of the list of the things read and named no secret (tools/KEYS-READ.json) that is not whole, as one
 * whose reader is not the lead, is FAIL whatever was found (the lead's ruling of Dec 6, 2026, 3:20 AM MT, (b)).
 * @param {{ limitOk: boolean, over: number, hits: number, present: number, absent: number, noRemote: boolean, listingFault: string | null, unsearched?: number, listFaults?: number }} m
 */
export function m15State(m) {
  if (!m.limitOk || m.over > 0 || m.hits > 0 || m.present <= 0) return 'FAIL';
  if (m.absent > 0 && !m.noRemote && m.listingFault) return 'FAIL';
  if (m.absent > 0 && !m.noRemote && m.unsearched > 0) return 'FAIL';
  if (m.listFaults > 0) return 'FAIL';
  return 'PASS';
}

/** The data set's hash of a tree, from its manifest (the hash every record of a ride carries as dataHash). */
export function dataHashOf(root = at('.'), dataDir = 'src/data') {
  try { return JSON.parse(readFileSync(`${root}/${dataDir}/MANIFEST.json`, 'utf8')).dataSetHash ?? null; } catch { return null; }
}

/**
 * The copy the plan's check of record runs on (M7), laid from the commit under out/work/: what the check
 * needs is listed from the commit's trees, the blobs this clone lacks are fetched by name and no other
 * (tools/lib/git-hold.mjs: a clone that did not check research/ out lays it too, and never asks the remote
 * for the rest of the tree, as `git archive` did), and the copy is laid from what the clone then holds. The
 * plan's kept report is held with them and not laid: the check writes its own in that place.
 * The gate calls this in its first minutes, so that M7, hours later, asks nothing of the remote.
 * @param {string} [root] the repo
 * @param {boolean} [fetch] false: nothing is asked of the remote, and what the clone lacks is the fault
 * @returns {{ shown: string, fault: string | null, files: number, bytes: number, missing: number, fetched: number, planFault: string | null, shas: string[] }}
 *   shas: the blobs held here, for the check of the list at the gate's end
 */
export function textCheckLay(root = at('.'), fetch = true) {
  const C = TEXT_CHECK;
  const copy = `${root}/${C.copy}`;
  rmSync(copy, { recursive: true, force: true });
  mkdirSync(copy, { recursive: true });
  const out = { shown: '', fault: null, files: 0, bytes: 0, missing: 0, fetched: 0, planFault: null, shas: /** @type {string[]} */ ([]) };
  const held = holdBlobs({ root, paths: C.needs, fetch });
  out.shas = held.entries.map((e) => e.sha);
  out.missing = held.missing;
  out.fetched = held.fetched;
  const said = () => `the copy of the plan's check of record under ${C.copy}: ${out.files} files, ${out.bytes} bytes of ${C.needs.length} named paths of the commit; ${out.missing} of their ${held.asked} blobs were not in this clone, ${out.fetched} fetched by name${held.again ?? ''}${out.fault ? `; NOT LAID: ${out.fault}` : ''}`;
  if (held.fault !== null) { out.fault = held.fault; out.shown = said(); return out; }
  const laid = layBlobs({ root, entries: held.entries, copy });
  out.files = laid.files;
  out.bytes = laid.bytes;
  out.fault = laid.fault;
  // The plan's kept report: held, not laid. A report the commit does not hold is no fault here (M7 says so).
  const plan = holdBlobs({ root, paths: [C.report], fetch });
  if (plan.entries.length && plan.fault !== null) out.planFault = plan.fault;
  out.shas.push(...plan.entries.map((e) => e.sha));
  out.shown = said();
  return out;
}

/**
 * The plan's check of record, run on a copy (M7): the copy is laid (textCheckLay), the check is run there
 * with the copy as its repo, and its fresh report is read beside the build's kept one (work/gate/) and the
 * plan's kept one of the commit (research/). Nothing is written in research/, in game-plan/ or in work/.
 * @param {string} [root] the repo
 * @param {ReturnType<typeof textCheckLay> | null} [first] what the gate's first minutes laid: given, the
 *   remote is not asked again (the copy is laid anew from what the clone holds), and a fault of the first
 *   minutes stands; not given, the copy is laid now, fetching by name what the clone lacks
 * @returns {{ shown: string, fault: string | null, code: number | null, seconds: number, stdout: string, stderr: string, fresh: string | null, kept: string | null, plan: string | null, planFault: string | null }}
 */
export function textCheckRun(root = at('.'), first = null) {
  const C = TEXT_CHECK;
  const copy = `${root}/${C.copy}`;
  const shown = `${C.words.join(' ')} in ${C.copy}/${C.folder}/`;
  const out = { shown, fault: null, code: null, seconds: 0, stdout: '', stderr: '', fresh: null, kept: null, plan: null, planFault: null };
  if (first && first.fault !== null) return { ...out, fault: first.fault };
  const laid = textCheckLay(root, first === null);
  if (laid.fault !== null) return { ...out, fault: laid.fault };
  const t0 = process.hrtime.bigint();
  // DK_REPO: the plan the check reads is the copy's. DK_CHECK_OUT unset: its two reports go to the copy's list/.
  const env = { ...process.env, DK_REPO: copy };
  delete env.DK_CHECK_OUT;
  const run = spawnSync(C.words[0], C.words.slice(1), { cwd: `${copy}/${C.folder}`, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env });
  out.seconds = Number(process.hrtime.bigint() - t0) / 1e9;
  out.code = run.status;
  out.stdout = run.stdout ?? '';
  out.stderr = run.error ? `${run.error.message}\n${run.stderr ?? ''}` : run.stderr ?? '';
  const fresh = `${copy}/${C.report}`;
  if (existsSync(fresh)) out.fresh = readFileSync(fresh, 'utf8');
  if (existsSync(`${root}/${C.kept}`)) out.kept = readFileSync(`${root}/${C.kept}`, 'utf8');
  const plan = spawnSync('git', ['show', `HEAD:${C.report}`], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } });
  if (plan.status === 0) out.plan = plan.stdout;
  else out.planFault = laid.planFault ?? first?.planFault ?? null;
  return out;
}

/**
 * The commands the seams' ledger names beside `hostcheck`: the words of each (`node <file> ...`) and the file
 * it runs, which must be in the tree. A proof that is no such command is left to its reader.
 * @param {Record<string, string>[]} ledger @returns {{ proof: string, argv: string[], file: string }[]}
 */
export function ledgerCommands(ledger) {
  const out = new Map();
  for (const r of ledger) {
    if (r.how !== 'command' || !r.proof) continue;
    const argv = r.proof.split(/\s+/).filter(Boolean);
    if (argv[0] === 'node' && typeof argv[1] === 'string') out.set(r.proof, { proof: r.proof, argv, file: argv[1] });
  }
  return [...out.values()];
}

/** The pictures the seams' ledger names as proofs (how `picture`): their paths, each once. */
export function ledgerPictures(ledger) {
  return [...new Set(ledger.filter((r) => r.how === 'picture' && r.proof && r.proof !== 'none').map((r) => r.proof))];
}

/** What the gate reads of a picture of the ledger: not in the tree, not read (with the cause), or its own facts (pictureFacts). */
export function pictureOf(file) {
  if (!existsSync(file)) return { missing: true };
  try { return pictureFacts(readFileSync(file)); } catch (e) { return { fault: String(e?.message ?? e).split('\n')[0] }; }
}

const short = (hash) => (typeof hash === 'string' && hash.length > 12 ? hash.slice(0, 12) : String(hash));
const list = (items, most = 6) => (items.length > most ? `${items.slice(0, most).join(', ')} and ${items.length - most} more` : items.join(', '));

/**
 * M4. PASS only if replays/ holds at least one replay and both commands exit 0; then each committed replay
 * must stand in both records, passed, with the two plays' hashes equal.
 * PICKS (kit/07-QUALITY-BAR.md l.36, row M4; the lead's ruling of Dec 2, 2026, 9:34 PM MT, (d), M4): no committed replay reads NOT GREEN, not
 * FAIL (nothing was played, so nothing failed and nothing is proven); a command that exits other than 0
 * reads FAIL; so does a committed replay that stands in neither record, and an end hash of the replay
 * command that is not the two plays' hash (the ruling asks for the exits and names the hashes as evidence).
 * @param {{ files: string[], replay: { shown: string, code: number | null, record: any } | null, determinism: { shown: string, code: number | null, record: any } | null }} m
 */
export function readM4(m) {
  const n = m.files.length;
  if (n === 0) {
    return { state: 'NOT GREEN', text: 'replays/ holds no committed replay (0 files replays/*.json): no replay was played, so nothing is proven. A replay is committed with the riders\' table (node bots/run.mjs --record replays, replays/README.md)' };
  }
  const faults = [];
  const hashes = [];
  const replayResults = new Map((m.replay?.record?.results ?? []).map((r) => [r.file, r]));
  const twice = new Map((m.determinism?.record?.replays ?? []).map((r) => [r.file, r]));
  if (m.replay?.code !== 0) faults.push(`${m.replay?.shown ?? 'npm run replay'} exit code ${m.replay?.code ?? 'none'}`);
  if (m.determinism?.code !== 0) faults.push(`${m.determinism?.shown ?? 'determinism'} exit code ${m.determinism?.code ?? 'none'}`);
  for (const file of m.files) {
    const r = replayResults.get(file);
    const t = twice.get(file);
    if (!r) faults.push(`${file} is not in the record of the replay command`);
    else if (r.pass !== true) faults.push(`${file} did not pass the replay command${r.refused ? ` (refused: ${r.refused})` : ''}`);
    if (!t) faults.push(`${file} is not in the record of the two plays`);
    else if (t.refused && typeof t.hashFirst !== 'string') faults.push(`${file} was refused and not played twice (${t.refused})`);
    else if (t.equal !== true || typeof t.hashFirst !== 'string' || t.hashFirst !== t.hashSecond) faults.push(`${file}: the two plays differ (${short(t.hashFirst)} against ${short(t.hashSecond)})${t.refused ? ` (refused: ${t.refused})` : ''}`);
    else {
      if (r && r.pass === true && r.hash !== t.hashFirst) faults.push(`${file}: the replay command ends in ${short(r.hash)} where the two plays end in ${short(t.hashFirst)}`);
      hashes.push(`${file} ${t.hashFirst} = ${t.hashSecond}`);
    }
  }
  const rates = m.replay?.record?.rates ?? [];
  const commands = `${m.replay?.shown ?? 'npm run replay'} exit code ${m.replay?.code ?? 'none'}; ${m.determinism?.shown ?? 'determinism'} exit code ${m.determinism?.code ?? 'none'}`;
  const text = `${n} committed replay${n === 1 ? '' : 's'}; ${commands}` +
    `${rates.length ? `; the same end at ${rates.join(', ')} pictures a second` : ''}` +
    `; the end hashes of two plays of each, on rules loaded afresh: ${hashes.length ? hashes.join('; ') : 'none equal'}` +
    `${faults.length ? `; ${faults.length} fault${faults.length === 1 ? '' : 's'}: ${list(faults)}` : ''}`;
  return { state: faults.length ? 'FAIL' : 'PASS', text };
}

/** The words of a ride's end: a text as it is, an object by its route. Null when the ride has none. */
export function endWord(end) {
  if (end === null || end === undefined || end === '') return null;
  if (typeof end === 'string') return end;
  if (typeof end === 'object' && typeof end.route === 'string') return end.route;
  return JSON.stringify(end);
}

/** The replay file of a ride of a run: out/work/bots/<level>/<rider>/seed-<n>.json (bots/README.md). */
export function rideFile(level, ride) {
  return `${BOTS_OUT}/${level}/${ride.rider}/seed-${ride.seed}.json`;
}

/**
 * The rows of a riders' table that read "not met" (LR93), by name: the row's first cell and its rider, with
 * the lever the table names. Every table of the text that has a column headed "Reading" is read, at the
 * first such column (the riders' own reading; the model's and the plan's readings stand in later columns).
 * A table whose first column is the rider has no cell that names the row: the heading above it names it.
 * @param {string} text
 */
export function rowsNotMet(text) {
  const out = [];
  let head = null;
  let heading = null;
  for (const line of String(text).split('\n')) {
    const title = /^#+\s+(.*\S)\s*$/.exec(line);
    if (title) heading = title[1];
    if (!line.trim().startsWith('|')) { head = null; continue; }
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    if (head === null) { head = cells; continue; }
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
    const reading = head.findIndex((h) => /^Reading\b/.test(h));
    if (reading < 0 || cells[reading] !== 'not met') continue;
    const rider = head.findIndex((h) => /^Rider\b/.test(h));
    const lever = head.findIndex((h) => /^Levers?\b/.test(h));
    const row = rider === 0 ? (heading ?? 'a table with no heading') : cells[0];
    out.push({ row, rider: rider < 0 ? null : cells[rider], lever: lever < 0 ? null : cells[lever], name: `${row}${rider < 0 ? '' : `, rider ${cells[rider]}`}` });
  }
  return out;
}

/**
 * The list of what the steps read from git by name (tools/lib/git-hold.mjs, gitReadList), made from the files
 * its readers take their paths from, and held: each row's files that this clone did not check out are
 * fetched by name where the clone lacks their blobs.
 * @param {string} root the repo @param {any} cfg the config
 * @param {boolean} [fetch] false: nothing is asked of the remote
 * @returns {Promise<{ row: ReturnType<typeof gitReadList>[number], held: ReturnType<typeof holdBlobs> | null }[]>}
 *   held: null where the row itself could not be listed (its fault says why)
 */
export async function holdGitReads(root, cfg, fetch = true) {
  let parts = null;
  try { parts = await import(pathToFileURL(`${root}/${PHASE2.parts.tool}`).href); } catch { parts = null; }
  let sources = null;
  try { sources = JSON.parse(readFileSync(`${root}/${cfg.paths.data.replace(/\/$/, '')}/MANIFEST.json`, 'utf8')).sources ?? null; } catch { sources = null; }
  let checks = null;
  try {
    const dir = String(cfg.plan.model).replace(/\/$/, '');
    checks = readdirSync(`${root}/${dir}`).filter((f) => f.endsWith('.py')).sort().map((f) => ({ file: `${dir}/${f}`, text: readFileSync(`${root}/${dir}/${f}`, 'utf8') }));
  } catch { checks = null; }
  const out = [];
  for (const listed of gitReadList({ planCommit: cfg.plan?.commit ?? null, sources, parts, checks, tables: { LEVELS: PHASE2.ride.table, HELD: PHASE2.held.table }, tests: testReadsOf(root) })) {
    // What a text names is a file only where the commit holds it by that very path: the rest is no path.
    const row = listed.named && !listed.fault ? { ...listed, paths: entriesOf(root, listed.rev, listed.paths).entries.map((e) => e.path).filter((p) => listed.paths.includes(p)) } : listed;
    const held = row.fault ? null
      : row.blobs ? holdShas({ root, shas: row.blobs, fetch })
        : row.paths.length === 0 ? { entries: [], asked: 0, missing: 0, fetched: 0, fault: null } : holdBlobs({ root, rev: row.rev, paths: row.paths, only: (path) => !existsSync(`${root}/${path}`), fetch });
    out.push({ row, held });
  }
  return out;
}

/**
 * What four readers of npm test name of the commit (the rows of M1 of gitReadList), each read from the file
 * its reader takes it from. The readers' files are read as texts and are not loaded: the gate's first minutes
 * run no code of the game. Each is null where its file or its word could not be read.
 * @param {string} root
 * @returns {{ itemsIndex: string | null, rampBlobs: string[] | null, layouts: string | null, mutations: string[] | null }}
 */
export function testReadsOf(root) {
  const R = PHASE2.reads;
  const textOf = (path) => { try { return readFileSync(`${root}/${path}`, 'utf8'); } catch { return null; } };
  const jsonOf = (path) => { try { return JSON.parse(readFileSync(`${root}/${path}`, 'utf8')); } catch { return null; } };
  /** `export const NAME = '<word>'` of a text. */
  const constOf = (text, name) => new RegExp(`^export const ${name} = (['"])([^'"\\n]+)\\1`, 'm').exec(text ?? '')?.[2] ?? null;
  // The items: `ITEMS.recipe` names the recipe, and the recipe names the planning's index (`index.path`).
  const recipe = /^export const ITEMS = \{[^}\n]*\brecipe: (['"])([^'"\n]+)\1/m.exec(textOf(R.items) ?? '')?.[2] ?? null;
  const index = recipe ? jsonOf(recipe)?.index?.path : null;
  // The kit: `SRC` names the folder of the kit's rows, and a ramp's row names a blob (`gloss_from.blob`).
  const src = constOf(textOf(R.kit), 'SRC');
  const rows = src ? jsonOf(`${src}/${R.rows}`)?.rows : null;
  const blobs = rows && typeof rows === 'object' ? [...new Set(Object.values(rows).map((r) => r?.gloss_from?.blob).filter((b) => typeof b === 'string' && /^[0-9a-f]{40,64}$/.test(b)))] : null;
  // The mutation pictures: `READS` of the script names each file of the planning by a `path` (its index, the
  // composing's script, the cache's writer); its test reads the first of them by the recipe the script makes.
  const reads = /^const READS = \{\n([\s\S]*?)\n\};/m.exec(textOf(R.mutations) ?? '')?.[1] ?? null;
  const planning = reads === null ? [] : [...new Set([...reads.matchAll(/\bpath: (['"])([^'"\n]+)\1/g)].map((m) => m[2]))];
  return { itemsIndex: typeof index === 'string' && index ? index : null, rampBlobs: blobs, layouts: constOf(textOf(R.screens), 'SOURCE'), mutations: planning.length > 0 ? planning : null };
}

/**
 * What is held of the commit before a ride, by name, of the files this clone did not check out: the three
 * lists of the gate's first minutes (the copy of M7's check of record, what the marks' check reads, and the
 * rows of gitReadList). One function for the gate and for the maker of a record (tools/gate-record.mjs), so
 * that a run made elsewhere reads the clone the gate's own run would read. A fault of the listing is said and
 * thrown nowhere: the steps then read what the clone holds.
 * @param {string} root @param {any} cfg @param {boolean} [fetch] false: say what is missing and fetch nothing
 */
export async function holdForRides(root, cfg, fetch = true) {
  const m7 = textCheckLay(root, fetch);
  const marks = holdBlobs({ root, paths: [MARKS.ledger, ...MARKS.roots], only: (path) => !existsSync(`${root}/${path}`), fetch });
  /** @type {Awaited<ReturnType<typeof holdGitReads>>} */
  let reads = [];
  /** @type {string | null} */
  let fault = null;
  try { reads = await holdGitReads(root, cfg, fetch); } catch (e) { fault = String(e?.message ?? e).split('\n')[0]; }
  // The other kind: what the code names by a whole path, files of the commit, that this clone has not written
  // out. Nothing is fetched and nothing is written: it is said (tools/lib/git-hold.mjs, namedNotWritten).
  /** @type {ReturnType<typeof namedNotWritten>} */
  let named;
  try { named = namedNotWritten({ root }); } catch (e) { named = { named: 0, absent: [], fault: String(e?.message ?? e).split('\n')[0] }; }
  return { m7, marks, reads, fault, named };
}

/**
 * The words of what the code names and this clone has not written out: a note, and no fault of the gate's.
 * @param {ReturnType<typeof namedNotWritten> | null | undefined} n
 */
export function namedWords(n) {
  const head = 'what the code names by a whole path, of the files of the commit';
  if (!n || n.fault) return `${head}: NOT READ: ${n?.fault ?? 'no reading'}`;
  if (n.absent.length === 0) return `${head}: ${n.named} files, and this clone has written every one out`;
  const one = (a) => `${a.path} (named by ${a.by.slice(0, 2).join(', ')}${a.by.length > 2 ? ', ...' : ''})`;
  return `${head}: ${n.named} files; NOT WRITTEN OUT in this clone, ${n.absent.length}: ${n.absent.slice(0, NAMED_AT_MOST).map(one).join('; ')}${n.absent.length > NAMED_AT_MOST ? '; ...' : ''}. ` +
    'A test that reads one of them from the working tree is red by this clone and not by the game; nothing was fetched and nothing was written (git sparse-checkout add <path> writes one out)';
}

/**
 * The words of the reds of a run of tests that are of the clone (tools/lib/git-hold.mjs, redsOfTheClone).
 * Null where there is none: the note is then not said.
 * @param {ReturnType<typeof redsOfTheClone>} reds
 */
export function ofTheCloneWords(reds) {
  if (reds.length === 0) return null;
  const one = (r) => `${r.file}${r.test ? ` > ${r.test}` : ' (the file could not be loaded)'}: ${r.path}`;
  return `OF THE CLONE, not of the game, ${reds.length}: a red whose words say a file could not be opened, a file the commit holds and this clone has not written out: ` +
    `${reds.slice(0, NAMED_AT_MOST).map(one).join('; ')}${reds.length > NAMED_AT_MOST ? '; ...' : ''}. The line stands as it reads: a red is a red until a run in a clone that holds the file is green`;
}

/**
 * The words of the tests that did not run for the tree (tools/lib/git-hold.mjs, notRunForTheTree; row O3510).
 * Null where there is none: the note is then not said.
 * @param {ReturnType<typeof notRunForTheTree>} rows
 */
export function forTheTreeWords(rows) {
  if (rows.length === 0) return null;
  const tests = rows.reduce((n, r) => n + r.tests.length, 0);
  const one = (r) => `${r.file}, ${r.tests.length} (${r.tests[0]}${r.tests.length > 1 ? '; ...' : ''}): it names ${r.paths.slice(0, 2).join(', ')}${r.paths.length > 2 ? ', ...' : ''}`;
  return `NOT RUN FOR THE TREE, ${tests} in ${rows.length} file${rows.length === 1 ? '' : 's'}: a test that did not run, in a file that names a file the commit holds and this clone has not written out: ` +
    `${rows.slice(0, NAMED_AT_MOST).map(one).join('; ')}${rows.length > NAMED_AT_MOST ? '; ...' : ''}. This run is no measure of what such a test holds: a run in a clone that has the file written out is`;
}

/** What holdForRides held, a line a list, as the gate's first minutes say it. @param {Awaited<ReturnType<typeof holdForRides>>} held */
export function holdForRidesWords(held) {
  const out = [held.m7.shown];
  out.push(`what ${PHASE2.marks.command} reads from the commit and this clone did not check out: ${held.marks.entries.length} files; ${held.marks.missing} of their ${held.marks.asked} blobs were not in this clone, ${held.marks.fetched} fetched by name${held.marks.again ?? ''}${held.marks.fault ? `; NOT HELD: ${held.marks.fault}` : ''}`);
  if (held.fault) out.push(`what the steps read from git by name: NOT LISTED: ${held.fault}`);
  for (const { row, held: h } of held.reads) {
    const names = h && h.entries.length ? ` (${h.entries.slice(0, NAMED_AT_MOST).map((e) => e.path).join(', ')}${h.entries.length > NAMED_AT_MOST ? ', ...' : ''})` : '';
    const notIn = h?.fault && / not in the commit$/.test(h.fault) ? h.fault : null;
    out.push(row.blobs
      ? `what ${row.step} reads from git by a blob's own name (${row.reader}): ` +
        (row.fault || !h ? `NOT LISTED: ${row.fault}` : `${h.asked} ${h.asked === 1 ? 'blob' : 'blobs'}; ${h.missing} were not in this clone, ${h.fetched} fetched by name${h.again ?? ''}${h.fault ? `; NOT HELD: ${h.fault}` : ''}`)
      : `what ${row.step} reads from commit ${row.rev} by name and this clone did not check out (${row.reader}): ` +
        (row.fault || !h ? `NOT LISTED: ${row.fault}` : `${h.entries.length > row.paths.length ? `${h.entries.length} files under ${row.paths.length} named ${row.paths.length === 1 ? 'path' : 'paths'}` : `${h.entries.length} of ${row.paths.length} files`}${names}; ${h.missing} of their ${h.asked} blobs were not in this clone, ${h.fetched} fetched by name${h.again ?? ''}${notIn ? `; ${notIn}` : h.fault ? `; NOT HELD: ${h.fault}` : ''}`));
  }
  out.push(namedWords(held.named));
  return out;
}

/**
 * The check of the list of the first minutes against a trace of git's calls: which blobs were asked for by
 * name that the list did not hold and the clone did not check out (tools/lib/git-hold.mjs: tracedReads,
 * offTheList). Git is asked for names and kinds only, and fetches nothing.
 * @param {{ root: string, trace: string, held: Set<string> }} m
 * @returns {{ fault: string | null, calls: number, reads: number, byStdin: number, others: Record<string, number>, heldInTheFirstMinutes: number, offTheList: ReturnType<typeof offTheList> }}
 */
export function gitReadsOf(m) {
  const starts = startLinesOf(m.trace);
  if (starts === null) return { fault: 'git wrote no trace of its calls', calls: 0, reads: 0, byStdin: 0, others: {}, heldInTheFirstMinutes: m.held.size, offTheList: [] };
  const t = tracedReads(starts);
  const env = { ...process.env, GIT_NO_LAZY_FETCH: '1' };
  delete env.GIT_TRACE2_EVENT;
  const one = (...p) => { const r = spawnSync('git', p, { cwd: m.root, encoding: 'utf8', env }); return r.status === 0 ? r.stdout.trim() : null; };
  const off = offTheList({
    reads: t.reads,
    shaOf: (object) => one('rev-parse', '--verify', '--quiet', object),
    held: m.held,
    // A file this clone checked out, read at the commit it is checked out at: every clone that has the file has its blob.
    checkedOut: (sha, object) => { const path = object.includes(':') ? object.slice(object.indexOf(':') + 1) : null; return path !== null && existsSync(`${m.root}/${path}`) && one('rev-parse', '--verify', '--quiet', `HEAD:${path}`) === sha; },
    isBlob: (sha) => { const kind = one('cat-file', '-t', sha); return kind === null ? null : kind === 'blob'; },
  });
  return { fault: null, calls: t.calls, reads: t.reads.length, byStdin: t.byStdin, others: t.others, heldInTheFirstMinutes: m.held.size, offTheList: off };
}

/**
 * The words of the note of the gate's end on what its steps read from git (gitReadsOf).
 * @param {ReturnType<typeof gitReadsOf>} r @param {string} trace the trace's path, as shown
 * @param {string} [who] whose calls the trace holds: the gate's own steps, or the runs of a record's maker
 */
export function gitReadsWords(r, trace, who = 'the steps this gate rode itself') {
  if (r.fault) return `NOT READ: ${r.fault} (${trace})`;
  const others = Object.entries(r.others).map(([k, n]) => `${k} ${n}`).join(', ');
  const one = (o) => `${o.object} (git ${o.sub}${o.by ? ` by ${o.by}` : ''}, ${o.calls} ${o.calls === 1 ? 'call' : 'calls'}, blob ${o.sha}${o.missing ? ', NOT IN THIS CLONE' : ''})`;
  return `${who} called git ${r.calls} times; ${r.reads} asked git show or git cat-file for an object by name` +
    `${r.byStdin ? `, ${r.byStdin} gave their objects by stdin` : ''}${others ? `; other calls that can read a blob by the way: ${others}` : ''}; ` +
    (r.offTheList.length === 0 ? `no blob was read by name that the first minutes did not hold (${r.heldInTheFirstMinutes} blobs) or this clone did not check out`
      : `OFF THE LIST, ${r.offTheList.length}: ${r.offTheList.slice(0, NAMED_AT_MOST).map(one).join('; ')}${r.offTheList.length > NAMED_AT_MOST ? '; ...' : ''}. ` +
        'No row of the list of the first minutes holds them (tools/lib/git-hold.mjs, gitReadList): a clone that fetches nothing by the way is red at the step that reads them. ' +
        `The whole list is in the log and in the record; the trace: ${trace}. Owner: the gate's builder (T1)`);
}

/** How many names a note of the gate's says before it says `...`: the whole list is in the log and the record. A count of words, none of the game's. */
const NAMED_AT_MOST = 8;

/**
 * The first event of every call of git in a trace (GIT_TRACE2_EVENT), a line a call, and the event that says
 * who called it: read piece by piece, for a trace of a gate of hours may be large, and only these lines are
 * kept. Null where there is no trace.
 * @param {string} file @returns {string | null}
 */
export function startLinesOf(file) {
  let fd;
  try { fd = openSync(file, 'r'); } catch { return null; }
  const kept = [];
  const piece = Buffer.alloc(1 << 20);
  let rest = '';
  try {
    for (;;) {
      const n = readSync(fd, piece, 0, piece.length, null);
      if (n <= 0) break;
      const lines = (rest + piece.toString('latin1', 0, n)).split('\n');
      rest = lines.pop() ?? '';
      for (const l of lines) if (l.includes('"event":"start"') || l.includes('"event":"cmd_ancestry"')) kept.push(l);
    }
  } finally { closeSync(fd); }
  if (rest.includes('"event":"start"') || rest.includes('"event":"cmd_ancestry"')) kept.push(rest);
  // The pieces were read byte for byte (latin1), so that a piece's edge splits no letter: now as UTF-8.
  return Buffer.from(kept.join('\n'), 'latin1').toString('utf8');
}

/**
 * The last line a command said: the last line of what it printed (stdout). The riders print their wall time
 * and their faults on the other stream (stderr) and "bots: PASS" or "bots: FAIL" last on stdout, so the two
 * streams joined end on a line of stderr: the verdict is read from stdout, and from stderr only when stdout
 * holds no line (a command that died before it printed).
 * @param {string} stdout
 * @param {string} [stderr]
 */
export function lastLineOf(stdout, stderr = '') {
  const last = (t) => String(t ?? '').split('\n').map((l) => l.trim()).filter(Boolean).pop() ?? '';
  return last(stdout) || last(stderr);
}

/**
 * The replay files of a run by what they hold: each distinct file is played once, the first of its kind in
 * the order given, and every later file that holds the same is a copy of it and takes its result (two
 * riders whose starts are equal ride the same runs, so the riders write the same replay under both names).
 * PICK (the lead's order of Dec 2, 2026, 10:47 PM MT: "play each distinct replay once and say how many
 * were copies"): two files are the same replay when their bytes are equal, told by their sha256; a replay
 * is played from its file alone, so equal bytes give the same play.
 * @param {{ file: string, sum: string }[]} sums  each file that is there, with the sum of its bytes
 * @returns {{ play: string[], copies: Record<string, string> }}  `copies`: a copy's file → the file played for it
 */
export function distinctReplays(sums) {
  const first = new Map();
  const play = [];
  /** @type {Record<string, string>} */
  const copies = {};
  for (const { file, sum } of sums) {
    if (first.has(sum)) copies[file] = first.get(sum);
    else { first.set(sum, file); play.push(file); }
  }
  return { play, copies };
}

/**
 * M5. PASS only if the riders' command with --check exits 0, its run wrote a record, every ride of it
 * reached an end with no error, and every replay of the run plays again exactly. A row that reads not met
 * is no failed check: it is named.
 * PICKS (kit/07-QUALITY-BAR.md l.37, row M5; the lead's ruling of Dec 2, 2026, 9:34 PM MT, (b) and (d), M5): the command's exit 0 is not
 * enough, its last line must begin "bots: PASS"; the records of this run are told from older ones by the
 * time they were written (since the command began); only the files the run's rides name are played again,
 * the other replay files of the folders are counted and said; a ride with no end counts as a fault beside
 * a ride with an error.
 * @param {{
 *   bots: { shown: string, code: number | null, lastLine: string },
 *   runs: { level: string, path: string, record: any, tableText: string | null }[],
 *   missing: string[], others: number, copies?: Record<string, string>,
 *   replay: { shown: string, code: number | null, record: any } | null,
 * }} m  `runs`: the records the run wrote; `missing`: rides' replay files that are not there;
 *       `others`: replay files under the folders that no ride of the run names (of another run, not played);
 *       `copies`: a file that holds what another holds → the file played for it (distinctReplays).
 */
export function readM5(m) {
  const faults = [];
  if (m.bots.code !== 0) faults.push(`${m.bots.shown} exit code ${m.bots.code ?? 'none'}${m.bots.lastLine ? ` (its last line: ${m.bots.lastLine})` : ''}`);
  else if (!/^bots: PASS\b/.test(m.bots.lastLine)) faults.push(`the last line of ${m.bots.shown} does not begin "bots: PASS": ${m.bots.lastLine || 'no line'}`);
  if (m.runs.length === 0) {
    faults.push(`the run wrote no record ${BOTS_OUT}/<level>/run.json`);
    return { state: 'FAIL', text: `${faults.join('; ')}; rides 0, ends 0, replays equal 0` };
  }
  let rides = 0;
  let ended = 0;
  const ends = new Map();
  const files = new Set();
  const notMet = [];
  const of = [];
  for (const run of m.runs) {
    const list0 = Array.isArray(run.record?.rides) ? run.record.rides : [];
    if (list0.length === 0) faults.push(`${run.path} names no ride`);
    for (const ride of list0) {
      rides++;
      const word = endWord(ride.end);
      const error = ride.error === null || ride.error === undefined || ride.error === '' || ride.error === false ? null : String(ride.error);
      if (error) faults.push(`level ${run.level}, rider ${ride.rider}, seed ${ride.seed} ended in an error: ${error.split('\n')[0]}`);
      else if (word === null) faults.push(`level ${run.level}, rider ${ride.rider}, seed ${ride.seed} reached no end`);
      else { ended++; ends.set(word, (ends.get(word) ?? 0) + 1); }
      files.add(rideFile(run.level, ride));
    }
    if (run.tableText === null) faults.push(`the table ${run.record?.table ?? `of level ${run.level}`} is not there`);
    else for (const r of rowsNotMet(run.tableText)) notMet.push(run.record?.table && m.runs.length > 1 ? `${r.name} (${run.level})` : r.name);
    of.push(`level ${run.level}: ${list0.length} rides at commit ${run.record?.commit ?? 'not said'}, data ${short(run.record?.dataHash)}, table ${run.record?.table ?? 'not said'}`);
  }
  for (const f of m.missing) faults.push(`${f} is not there`);
  const results = new Map((m.replay?.record?.results ?? []).map((r) => [r.file, r]));
  let equal = 0;
  let played = 0;
  let copied = 0;
  if (files.size > 0 && m.missing.length < files.size) {
    if (m.replay?.code !== 0) faults.push(`${m.replay?.shown ?? 'the replay of the run'} exit code ${m.replay?.code ?? 'none'}`);
    for (const f of files) {
      if (m.missing.includes(f)) continue;
      const original = m.copies?.[f] ?? null;
      if (original === null) played++;
      else copied++;
      const r = results.get(original ?? f);
      const named = original === null ? f : `${f} (a copy of ${original})`;
      if (r && r.pass === true) equal++;
      else faults.push(`${named} ${r ? `does not play again exactly${r.refused ? ` (refused: ${r.refused})` : ''}` : 'is not in the record of the replay'}`);
    }
  }
  const endsText = [...ends].map(([word, count]) => `${count} ${word}`).join(', ');
  const text = `${m.bots.shown} exit code ${m.bots.code ?? 'none'}; ${of.join('; ')}` +
    `; rides ${rides}; reached an end with no error ${ended}${endsText ? ` (${endsText})` : ''}` +
    `; replays of the run that play again exactly ${equal} of ${files.size}${rides !== files.size ? ` files (${rides} rides: riders whose starts are equal share a file's run)` : ''}` +
    `${copied ? ` (${played} distinct file${played === 1 ? '' : 's'} played once; ${copied} ${copied === 1 ? 'is a copy' : 'are copies'}, byte for byte, of a file played and ${copied === 1 ? 'takes' : 'take'} its result)` : ''}` +
    `${m.others ? `; ${m.others} other replay file${m.others === 1 ? '' : 's'} under the folder ${m.others === 1 ? 'is' : 'are'} of no ride of this run and ${m.others === 1 ? 'was' : 'were'} not played` : ''}` +
    `; rows that read not met (no failed check: each is logged with its lever and shown at the play review): ${notMet.length ? `${notMet.length}: ${notMet.join('; ')}` : 'none'}` +
    `${faults.length ? `; ${faults.length} fault${faults.length === 1 ? '' : 's'}: ${list(faults)}` : ''}`;
  return { state: faults.length ? 'FAIL' : 'PASS', text };
}

/** The pairs, by the capture's own names: <window>-<input> (nine at Phase 1; twelve with the sideways phone). */
export function expectedPairs(windows = WINDOWS, inputs = INPUTS) {
  return windows.flatMap((w) => inputs.map((i) => `${w}-${i}`));
}

/**
 * The routes the gate is owed of each pair, by the play proof's own rule (routesOf and firstLaunchInput of
 * tools/playproof.mjs, the manager's ruling O2: the returning route in every pair and the first launch once a
 * window, by the window's own input). Nothing of it is named here: the play proof rides by the same two calls.
 * @returns {Record<string, string[]>} the pair's name, as expectedPairs names it, to its routes
 */
export function owedRoutes(windows = windowSpecs(), inputs = INPUTS) {
  return Object.fromEntries(windows.flatMap((w) => inputs.map((i) => [`${w.name}-${i}`, routesOf(i, [firstLaunchInput(w, inputs)])])));
}

/** A count of rides by route, said in the routes' order of first sight: "returning 9, first 3 (12 rides)". */
function ridesWord(counts) {
  const all = [...counts.values()].reduce((a, b) => a + b, 0);
  return counts.size ? `${[...counts].map(([route, n]) => `${route} ${n}`).join(', ')} (${all} ride${all === 1 ? '' : 's'})` : 'none';
}

/** The path of a still of a record: a text, or an object that names its file. */
function stillPath(still) {
  if (typeof still === 'string') return still;
  if (still && typeof still === 'object') return still.file ?? still.path ?? null;
  return null;
}

/** The folder every path of a list lies in. */
export function commonFolder(paths) {
  if (paths.length === 0) return null;
  let parts = paths[0].split('/').slice(0, -1);
  for (const p of paths.slice(1)) {
    const q = p.split('/').slice(0, -1);
    let i = 0;
    while (i < parts.length && i < q.length && parts[i] === q[i]) i++;
    parts = parts.slice(0, i);
  }
  return `${parts.join('/')}/`;
}

/**
 * The phase from which the play proof fails on a page's answer that the rider never gave (the lead's
 * mail of Dec 2, 2026, 11:30 PM MT, to tools: "the gate's count to fail on is answers.never of the
 * capture's record, from Phase 2"). Before it the count is said in the line and fails nothing.
 */
export const NEVER_FAILS_FROM_PHASE = 2;
export const neverFailsIn = (phase) => Number(phase) >= NEVER_FAILS_FROM_PHASE;

/**
 * The count of one route of the play record: the page's inputs of an open reward that the rider never
 * gave (pairs[].routes[].answers.never, tools/playproof.mjs). Null where the record does not measure it:
 * a record of the tool before the field, or a route not played by the rider that reads the state.
 */
export function neverOf(route) {
  const n = route?.answers?.never;
  return Number.isInteger(n) && n >= 0 ? n : null;
}

/**
 * The room one pair's own faults take in the line PLAY, in signs: the gate's line is read whole in a mail, and
 * nine pairs that all fell must all stand in it. No number of the game.
 */
export const PLAY_FAULTS_ROOM = 400;

/**
 * The faults the record holds of one pair (pairs[].faults, tools/playproof.mjs: the words of what stopped the
 * pair), as the record has them, each in quotes, in the record's order. They are cut to the room: the faults
 * that fit stand whole, the first one that does not fit is cut with three dots where it is the only one shown,
 * and the count of the rest is named. A pair that did not pass and holds no fault says so: the cause is then
 * not in the record.
 * @param {unknown} faults @param {number} [room]
 */
export function pairFaults(faults, room = PLAY_FAULTS_ROOM) {
  const words = (Array.isArray(faults) ? faults : []).map((f) => String(f).replace(/\s+/g, ' ').trim()).filter((f) => f !== '');
  if (words.length === 0) return 'the record names no fault of it (pairs[].faults holds none)';
  const shown = [];
  let used = 0;
  for (const w of words) {
    if (used + w.length > room) break;
    shown.push(`"${w}"`);
    used += w.length;
  }
  if (shown.length === 0) shown.push(`"${words[0].slice(0, room)}..."`);
  const rest = words.length - shown.length;
  return `${shown.join('; ')}${rest > 0 ? ` and ${rest} more fault${rest === 1 ? '' : 's'} of the pair in the record` : ''}`;
}

/**
 * The time the play proof took, as its record says it (wallMs, tools/playproof.mjs: the time of the runs that
 * made the record, added up), in whole seconds. It is said in the line PLAY and fails nothing: the limit of the
 * play proof is the play proof's own, in the capture's file (the lead's ruling of Dec 3, 2026, 5:58 PM MT: "the
 * gate says the record's wallMs"). A record that does not say it is said so.
 * @param {unknown} wallMs
 */
const MS_IN_S = 1000;
export function playTime(wallMs) {
  return typeof wallMs === 'number' && Number.isFinite(wallMs) && wallMs >= 0 ? `${Math.round(wallMs / MS_IN_S)} s (the record's wallMs)` : 'not said in the record (no wallMs)';
}

/**
 * The word of a line whose proof was not made on this main: PLAY, whose proof is another's to make (the lead's
 * ruling of Dec 3, 2026, 10:33 PM MT: "the proof of play is made by ONE maker, the capture agent, by both
 * routes ...; the gate reads its record by path and by the sha of the main it was made on, and reads NOT RUN,
 * with the cause quoted, when the record is of another main. The gate does not ride 24 minutes of its own").
 */
export const PLAY_NOT_RUN = 'NOT RUN';

/**
 * PLAY. PASS only if the record is of this commit's built site (its dist sum equals the fresh build's) and
 * holds the expected pairs, each passed, each of its routes with its replay equal, and a still kept.
 * NOT GREEN, with the command to run, when the record is missing or of another build; FAIL when the record is
 * of this build and a pair is missing or did not pass.
 * PICKS (kit/08-BUILD-ORDER.md l.90, the gate of Phase 1; the lead's ruling of Dec 2, 2026, 9:34 PM MT, (c) and (d), PLAY): a record that is
 * not there, cannot be read, is of another build, or cannot be compared (no fresh build) reads NOT GREEN
 * with the command; a record of this build with a pair missing, not passed, a route's replay not equal, no
 * still, a still's file gone, or dist/ moved during the proof reads FAIL; a record whose commit is not HEAD
 * while its site is equal is said in the line and not failed (the ruling compares the site, by the one sum).
 * PICKS (the lead's mail of Dec 2, 2026, 11:30 PM MT, to tools; the capture's mail of 11:26 PM MT: "read a
 * missing answers as not measured, not as 0"): with `neverFails` a route whose count is above 0 reads FAIL,
 * and a route whose count is not measured reads NOT GREEN with the command (nothing is proven of it);
 * without `neverFails` both are said in the line and fail nothing.
 * PICK (the lead's mail of Dec 3, 2026, 9:41 AM MT: "--play-record <file>; the record's dist sum must equal
 * your fresh build's; the stills are said as kept where it was played ... and not looked for on yours"): with
 * `elsewhere` the record was played on another machine: its dist sum is held against the fresh build's as
 * ever, a pair that names no still still fails, and the stills' files are not looked for here, which the
 * line says. `phase`, when the record names another phase's gate of the play proof than this gate's, is said
 * in the line and fails nothing: the pairs are the same play in both (tools/playproof.mjs, `--gate`), and
 * what this phase asks more, the answers never given, is read from the record all the same.
 * PICKS (the lead's mail of Dec 3, 2026, 7:43 PM MT, PLAYPROOF 4: "stops a ride past its time ... and writes
 * notGreen: true, pastTime and a command into the record. Your gate's PLAY row reads such a record as NOT GREEN
 * with its command ..., never FAIL"): a record of this build that says `notGreen: true`, or holds a pair that
 * did not pass with `pastTime: true`, reads NOT GREEN with the record's own command (the gate's command where
 * the record names none). A pair stopped in its ride is no fault and is not asked for a route or a still; in a
 * record that says notGreen a pair that is not there was never begun and is owed, not a fault. PICK (the same
 * mail names no rule for it): where such a record also holds a pair that fell for a cause of its own, the line
 * still reads NOT GREEN, as the play proof's own word does (gateVerdict, tools/playproof.mjs), and that pair
 * stands in the line with its faults: nothing is hidden, and the proof is owed again in any case.
 * A pair that did not pass is said with the record's own faults of it (pairs[].faults, `pairFaults`), where the
 * cause stands (the lead's order of Dec 3, 2026, 4:57 PM MT); these stand first among the faults and every one
 * of them is shown, whatever the count of the other faults.
 * PICKS (the lead's order of Dec 3, 2026, 9:17 PM MT, (2): "the gate's PLAY row reads a record that lacks a
 * route the gate is owed as NOT GREEN (never PASS), and prints how many rides of each route the record holds";
 * his ruling of 4:24 PM MT: the gate rides the returning route of every pair and the first launch once a
 * window): with `owed` (owedRoutes) a pair that holds no ride of a route it is owed is not passed and is owed
 * again: the line reads NOT GREEN with the command, and never PASS. The line says the rides of the record by
 * route beside the rides owed. PICK (the order names no rule for either): a pair that lacks a route and did not
 * pass stands among the owed with the record's faults of it, and is no FAIL by that alone, since the play proof
 * itself fails a pair for a route not ridden; a fault the gate reads by itself (a pair missing, a replay not
 * equal, a still, an answer never given, a pair that holds its routes and did not pass) reads FAIL all the
 * same, with the owed routes named beside it.
 * PICKS (the lead's ruling of Dec 3, 2026, 10:33 PM MT, above): a record that is not there, or is of another
 * build (its dist sum is not the fresh build's), reads NOT RUN: the line opens with the cause in quotes, names
 * the commit the record was made on as the record has it, and, with `held`, whether this tree holds that
 * commit; it names the maker and the maker's command and asks no run of this machine. A record that cannot be
 * read and a gate with no fresh build stay NOT GREEN: they are this gate's own lack, not the maker's.
 * @param {{
 *   record: any, path: string, fresh: { files: number, bytes: number, sha256: string } | null, freshNote?: string,
 *   expected: string[], exists: (path: string) => boolean, command: string, head?: string, neverFails?: boolean,
 *   elsewhere?: boolean, phase?: string, owed?: Record<string, string[]>, held?: boolean | null,
 * }} m
 */
export function readPlay(m) {
  const run = `Run: ${m.command}`;
  // Not run on this main: the cause in quotes, then whose the proof is. The gate rides nothing of it.
  const notRun = (cause) => ({ state: PLAY_NOT_RUN, text: `not run on this main: "${cause}". The proof of play is made by one maker, the capture agent, by both routes, and handed to the gate as its record (--play-record <file>): the gate does not ride it. The maker's command: ${m.command}` });
  if (m.record === null || m.record === undefined) return notRun(`there is no record ${m.path}: the ${m.expected.length} pairs were not played on this build`);
  if (m.record.fault) return { state: 'NOT GREEN', text: `${m.path} cannot be read (${m.record.fault}). ${run}` };
  if (!m.fresh) return { state: 'NOT GREEN', text: `there is no fresh build to hold ${m.path} against${m.freshNote ? ` (${m.freshNote})` : ''}, so the record is of no known build. ${run}` };
  const d = m.record.dist;
  const sum = `the sum of dist/ (tools/lib/dist-sum.mjs) of the fresh build: ${m.fresh.files} files, ${m.fresh.bytes} bytes, sha256 ${m.fresh.sha256}`;
  if (!sameDist(d, m.fresh)) {
    const held = m.held === true ? ', which this tree holds' : m.held === false ? ', which this tree does not hold' : '';
    return notRun(`${m.path} is of another build: its dist is ${d && typeof d.sha256 === 'string' ? `${d.files} files, ${d.bytes} bytes, sha256 ${d.sha256}` : 'not said'} (made on commit ${m.record.commit ?? 'not said'}${held}); ${sum}`);
  }
  const pairs = Array.isArray(m.record.pairs) ? m.record.pairs : [];
  const byName = new Map();
  const faults = [];
  for (const p of pairs) {
    if (byName.has(p.pair)) faults.push(`the pair ${p.pair} stands twice`);
    byName.set(p.pair, p);
  }
  if (m.record.distMovedDuringTheProof === true) faults.push('dist/ moved while the pairs were played (the record says so)');
  const stills = [];
  const passed = [];
  // The pairs that did not pass, each with its own faults of the record: said first and never cut by the count
  // of the list, so that every pair that fell stands in the line with its cause.
  const notPassed = [];
  // Past its time (PLAYPROOF 4): the pairs whose ride was stopped, and, in a record that says notGreen, the
  // pairs that were never begun. They are owed a run again and are no fault.
  const said = m.record.notGreen === true;
  const late = [];
  const notBegun = [];
  const never = { measured: 0, total: 0, above: [], unmeasured: [] };
  // The routes: the rides the record holds of the expected pairs, by route, and the pairs that lack a route
  // the gate is owed.
  const ridden = new Map();
  const owedRides = new Map();
  const lacking = [];
  for (const name of m.expected) {
    for (const route of m.owed?.[name] ?? []) owedRides.set(route, (owedRides.get(route) ?? 0) + 1);
    for (const r of Array.isArray(byName.get(name)?.routes) ? byName.get(name).routes : []) {
      const route = r.route ?? 'a route with no name';
      ridden.set(route, (ridden.get(route) ?? 0) + 1);
    }
  }
  for (const name of m.expected) {
    const p = byName.get(name);
    if (!p) {
      if (said) notBegun.push(name);
      else faults.push(`the pair ${name} is not in the record`);
      continue;
    }
    if (p.pass !== true && p.pastTime === true) { late.push(`${name} (${pairFaults(p.faults)})`); continue; }
    const routes = Array.isArray(p.routes) ? p.routes : [];
    const kept = routes.flatMap((r) => (Array.isArray(r.stills) ? r.stills : [])).map(stillPath);
    const gone = kept.filter((s) => s === null || (!m.elsewhere && !m.exists(s)));
    const unequal = routes.filter((r) => r.equal !== true).map((r) => r.route ?? 'a route with no name');
    const lacks = (m.owed?.[name] ?? []).filter((route) => !routes.some((r) => r.route === route));
    const before = faults.length + notPassed.length + lacking.length;
    if (lacks.length) lacking.push(`${name} lacks the ${lacks.join(' and the ')} route (it holds ${routes.length ? routes.map((r) => r.route ?? 'a route with no name').join(', ') : 'none'})${p.pass !== true ? `, and did not pass: ${pairFaults(p.faults)}` : ''}`);
    else if (p.pass !== true) notPassed.push(`the pair ${name} did not pass: ${pairFaults(p.faults)}`);
    if (routes.length === 0 && !lacks.length) faults.push(`the pair ${name} has no route`);
    if (unequal.length) faults.push(`the pair ${name}: the headless replay is not equal on ${unequal.join(', ')}`);
    if (routes.length && kept.length === 0) faults.push(`the pair ${name} kept no still`);
    if (gone.length) faults.push(`the pair ${name}: ${gone.length} of its ${kept.length} stills ${gone.length === 1 ? 'is' : 'are'} not there (${gone[0] ?? 'a still with no path'})`);
    for (const r of routes) {
      const n = neverOf(r);
      const route = r.route ?? 'a route with no name';
      if (n === null) { never.unmeasured.push(`${name} ${route}`); continue; }
      never.measured++;
      never.total += n;
      if (n === 0) continue;
      const kinds = Object.entries(r.answers?.neverGiven ?? {}).filter(([, count]) => count > 0).map(([kind, count]) => `${kind} ${count}`).join(', ');
      never.above.push(`${name} ${route} ${n}${kinds ? ` (${kinds})` : ''}`);
      if (m.neverFails) faults.push(`the pair ${name}: on ${route} the page took ${n} answer${n === 1 ? '' : 's'} of an open reward that the rider never gave${kinds ? ` (${kinds})` : ''}`);
    }
    if (faults.length + notPassed.length + lacking.length === before) passed.push(`${name} (${routes.length} route${routes.length === 1 ? '' : 's'}: ${routes.map((r) => `${r.route} ${endWord(r.end) ?? 'no end'}`).join(', ')}; ${kept.length} still${kept.length === 1 ? '' : 's'})`);
    stills.push(...kept.filter((s) => s !== null));
  }
  const extra = [...byName.keys()].filter((n) => !m.expected.includes(n));
  const all = notPassed.length + faults.length;
  const of = `the record ${m.path} is of this build (commit ${m.record.commit ?? 'not said'}${m.head && m.record.commit && !String(m.head).startsWith(String(m.record.commit)) && !String(m.record.commit).startsWith(String(m.head)) ? `, not this commit ${m.head}, with an equal site` : ''}${m.record.dirty ? ', made with uncommitted paths in the working tree' : ''}${m.phase !== undefined && m.record.phase !== undefined && String(m.record.phase) !== String(m.phase) ? `; it is the play proof's record of the gate of phase ${m.record.phase}, read here for phase ${m.phase}: the same pairs by the same play` : ''}): ${sum}`;
  const text = `${of}; ${passed.length} of ${m.expected.length} pairs passed from Main to the results with the headless replay equal and a still kept` +
    `${passed.length ? `: ${passed.join('; ')}` : ''}` +
    `; the rides of the record by route: ${ridesWord(ridden)}${m.owed ? `; owed to the gate: ${ridesWord(owedRides)}` : ''}` +
    `${lacking.length ? `; ${lacking.length} pair${lacking.length === 1 ? '' : 's'} with a route owed and not ridden: ${lacking.join('; ')}` : ''}` +
    `; the play proof's own time: ${playTime(m.record.wallMs)}` +
    `; the stills: ${stills.length ? `${stills.length} under ${commonFolder(stills)}${m.elsewhere ? ' of the machine that played it (the record was handed to this gate by --play-record: the stills are kept where it was played and not looked for here)' : ''}` : 'none'}` +
    `; the page's answers of an open reward that the rider never gave (answers.never): ` +
    `${never.measured === 0 ? 'not measured (no route of the record holds the count)' : never.total === 0 ? `0 on ${never.measured} route${never.measured === 1 ? '' : 's'}` : `${never.total} on ${never.measured} route${never.measured === 1 ? '' : 's'}: ${list(never.above, 9)}`}` +
    `${never.measured && never.unmeasured.length ? `; not measured on ${never.unmeasured.length}: ${list(never.unmeasured, 9)}` : ''}` +
    `${m.neverFails ? '' : `${never.total > 0 || never.unmeasured.length ? ' (no failed check in this phase)' : ''}; the count fails the play proof from Phase ${NEVER_FAILS_FROM_PHASE}`}` +
    `${extra.length ? `; ${extra.length} more pair${extra.length === 1 ? '' : 's'} in the record, not asked by this gate: ${list(extra)}` : ''}` +
    `${all ? `; ${all} fault${all === 1 ? '' : 's'}: ${[...notPassed, ...(faults.length ? [list(faults, 9)] : [])].join('; ')}` : ''}`;
  if (said || late.length) {
    const words = (Array.isArray(m.record.pastTime) ? m.record.pastTime : []).map((w) => String(w).trim()).filter((w) => w !== '');
    const again = typeof m.record.command === 'string' && m.record.command.trim() !== '' ? m.record.command.trim() : m.command;
    return {
      state: 'NOT GREEN',
      text: `${text}; the play proof ran past its time and proves nothing of what it left${said ? ' (the record says notGreen)' : ' (a pair of the record says pastTime)'}: ` +
        `${words.length ? words.join('; ') : 'the record gives no word of it (pastTime holds none)'}` +
        `${late.length ? `; stopped in its ride and owed again: ${late.join('; ')}` : ''}` +
        `${notBegun.length ? `; never begun and owed: ${notBegun.join(', ')}` : ''}` +
        `${all ? '; the faults above stand beside it' : ''}. Run: ${again}`,
    };
  }
  if (all) return { state: 'FAIL', text };
  if (lacking.length) return { state: 'NOT GREEN', text: `${text}; a route the gate is owed was not ridden, so the pairs are not proven by it. ${run}` };
  if (m.neverFails && never.unmeasured.length) return { state: 'NOT GREEN', text: `${text}; the count is not measured on ${never.unmeasured.length} route${never.unmeasured.length === 1 ? '' : 's'}, so it is not proven to be 0. ${run}` };
  return { state: 'PASS', text };
}

/** What each phase's gate checks here and what it leaves to kit/PROGRESS.md. */
export const PHASE_WORDS = {
  2: { checks: 'the machine checks (M1 to M13, M15), the blockout proof (LEVELS, HELD, WALK, PLAY, LANDS), the judged list (JUDGED), the marks of the pictures (MARKS), the deep rides of the sound and of the lords (DEEP), the danger marks against their floors (FLOOR) and the programs made inside a ride (PROGRAMS)', rest: 'the other lines of the Phase 2 gate (the blockout at the deployed address, or the logged question to Brandon) are read in kit/PROGRESS.md, not here' },
  0: { checks: 'the machine checks (M1, M3, M6, M15)', rest: 'the other lines of the Phase 0 gate (the push, the records, the delivery test, the PSNR, the address) are read in kit/PROGRESS.md, not here' },
  1: { checks: 'the machine checks (M1, M3, M4, M5, M6, M15) and the play proof (PLAY)', rest: 'the other lines of the Phase 1 gate (the first playable run at the live address or the logged question, Play review 1 delivered) are read in kit/PROGRESS.md, not here' },
};

/**
 * The last line of the gate and its exit code: 0 only when every line reads PASS.
 * PICK: a line that reads NOT GREEN makes the exit 1 like a FAIL and is listed apart ("not green"), in
 * phase 1 alone; phase 0's last line keeps its words (the lead's ruling of Dec 2, 2026, 9:34 PM MT, (d): "it says NOT GREEN").
 * @param {string} phase @param {{ id: string, state: string }[]} lines
 */
export function summary(phase, lines) {
  const ids = (state) => lines.filter((l) => l.state === state).map((l) => l.id);
  const failed = ids('FAIL');
  const unchecked = ids('NOT CHECKED');
  const notGreen = ids('NOT GREEN');
  const notRun = ids(PLAY_NOT_RUN);
  // A line this host could not measure truthfully: red, and named apart (tools/lib/gate-host.mjs).
  const unfit = ids(NOT_MEASURED);
  const green = ids('PASS');
  const words = PHASE_WORDS[phase];
  const line = `gate: phase ${phase}, ${words.checks}: ${failed.length ? `FAIL (${failed.join(', ')})` : unchecked.length || notGreen.length || notRun.length || unfit.length ? 'NOT GREEN' : 'PASS'}` +
    `; pass: ${green.join(', ') || 'none'}; fail: ${failed.join(', ') || 'none'}; not checked: ${unchecked.join(', ') || 'none'}` +
    `${unfit.length ? `; not measured on this host: ${unfit.join(', ')}` : ''}` +
    `${phase === '0' ? '' : `; not green: ${notGreen.join(', ') || 'none'}`}` +
    `${notRun.length ? `; not run: ${notRun.join(', ')}` : ''}` +
    `; ${words.rest}`;
  return { line, code: failed.length || unchecked.length || notGreen.length || notRun.length || unfit.length ? 1 : 0 };
}

// ===================================================================================================
// The run.
// ===================================================================================================

async function main() {
const a = args();
const phase = String(a.phase ?? '');
if (!PHASES.includes(phase)) {
  console.error(`gate: FAIL. Only Phases ${PHASES.join(', ')} are built here: ${PHASES.map((p) => `npm run gate -- --phase ${p}`).join(', ')} (asked: ${phase === '' ? 'no phase' : `phase ${phase}`}).`);
  return 1;
}
const cfg = config();
const lines = [];
const log = [];
// The records handed to this gate, by kind (phase 2; tools/lib/gate-record.mjs): a line a record stands for
// says so after its own words, and reads FAIL where the record does not stand or the gate's probe differs.
const handed = {};
const say = (id, state, text, only) => {
  const m = markLine({ id, state, text }, handed, only);
  // PLAY is never ridden by a gate: where its record was handed, the line is counted with the held ones.
  if (id === 'PLAY' && typeof a['play-record'] === 'string') m.held = ['play'];
  lines.push(m.held.length ? m : { id: m.id, state: m.state, text: m.text });
  console.log(`gate: ${id.padEnd(phase === '0' ? 3 : phase === '1' ? 4 : 6)} ${m.state.padEnd(14)} ${m.text}`);
};
const two = phase === '2';
const riding = phase === '1' || two;
// What a later line of phase 2 reads of an earlier one.
const p2 = { tests: [], testOut: '', m4: null, passes: null, seen: [], ride: null, scripts: null };
const git = (...p) => spawnSync('git', p, { cwd: at('.'), encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } });

// ---- The records handed to this gate (phase 2): each is read now, held by its tree, and said in a note.
const scriptsNow = JSON.parse(readFileSync(at('package.json'), 'utf8')).scripts ?? null;
const runsOf = (kind) => recordRuns(kind, { scripts: scriptsNow, exists: (p) => existsSync(at(p)) });
for (const kind of RECORD_KINDS) {
  const flag = a[`${kind}-record`];
  if (flag === undefined) continue;
  if (!two) { console.error(`gate: FAIL. --${kind}-record is the Phase 2 gate's: phase ${phase} holds no line by a record.`); return 1; }
  const none = { record: null, held: null, files: new Map(), probe: null };
  const runs = runsOf(kind);
  if (flag === true) handed[kind] = { ...none, faults: [`--${kind}-record names no file: it takes the path of a record made by node tools/gate-record.mjs ${kind}`] };
  else if (!runs) handed[kind] = { ...none, held: { kind, path: String(flag), maker: '', made: '', sha256: '' }, faults: [`this tree has no run of the kind "${kind}" for a record to stand for`] };
  else {
    const text = existsSync(at(String(flag))) ? readFileSync(at(String(flag)), 'utf8') : null;
    handed[kind] = { ...readHanded({ kind, path: String(flag), text, tree: git('rev-parse', 'HEAD^{tree}').stdout.trim(), dataHash: dataHashOf(at('.'), cfg.paths.data), commands: runs.map(wordsOf), files: recordNeeds(kind, runs) }), probe: null };
  }
  const h = handed[kind];
  const note = `(records, ${mt()}) --${kind}-record ${flag === true ? '' : flag}: ${h.faults.length ? `DOES NOT STAND: ${h.faults.join('; ')}. The lines it was handed for read FAIL, and the gate rides nothing in its place` : `stands for this tree. ${heldWords(h.held)}`}`;
  console.log(`gate: ${note}`);
  log.push(`===== ${note}`);
}

// What the first minutes held for M15's search for a key: the text files this clone did not check out
// (tools/lib/gate-keys.mjs). Null where every tracked file is checked out, or where they could not be listed.
let firstKeys = /** @type {ReturnType<typeof holdUnheld> | null} */ (null);

// ---- The gate's first minutes: everything it asks of the remote and of the host, asked now.
// A gate of phase 2 runs for hours and cannot count on the remote in its last one (Dec 5, 2026, 12:46 AM
// MT: every call answered 407 in the fifth hour, and M7 and MARKS read FAIL by the clone alone). So, before
// the build: the copy of M7 is laid; the files MARKS reads from the commit, those this clone did not check
// out, are fetched by name; and the host's listing of the tree is read for M15. Each is said in a note
// before the lines (no line of its own: the gate's lines are the plan's), and each line then reads what was
// got here. (The lead's ruling of Dec 5, 2026, 1:06 AM MT, (a).)
const first = { m7: null, marks: null, listing: null, reads: /** @type {any[]} */ ([]) };
// The host, in notes (tools/lib/gate-host.mjs; the lead's standing rules (2) and (3) and his rule of the
// disk, held by hand alone before Dec 6, 2026): the free disk, gc.auto and the work that rides beside this
// gate, said in the first minutes; the free disk after every step, of which the least is kept; the kind of
// every red run of tests (a time limit alone, a full disk, otherwise). A note judges nothing and changes no
// line, and whatever goes wrong in making one is said and costs the gate nothing.
// ONE BOUND (the lead, Dec 6, 2026, 3:48 AM MT): an unfit host never turns a step green: boundOf under M1 and
// DEEP, and the notes again as the record's last lines (tailOf).
const hostNotes = { first: /** @type {ReturnType<typeof hostOf> | null} */ (null), least: /** @type {{ mb: number, after: string } | null} */ (null), end: /** @type {number | null} */ (null), reds: /** @type {string[]} */ ([]) };
const redNote = (of, code, report, root, out) => {
  let text;
  try { text = redWords({ of, code, report, root, out, freeMb: freeMbOf(at('.')) }); } catch (e) { text = `${of}: the kind of its reds was NOT READ: ${String(e?.message ?? e).split('\n')[0]}`; }
  hostNotes.reds.push(text);
  console.log(`gate: (a red's kind, ${mt()}) ${text}`);
  log.push(`===== a red's kind, ${mt()}: ${text}`);
};
{
  const note = (text) => { console.log(`gate: (first minutes, ${mt()}) ${text}`); log.push(`===== first minutes, ${mt()}: ${text}`); };
  try {
    hostNotes.first = hostOf(at('.'));
    for (const line of hostWords(hostNotes.first)) note(line);
  } catch (e) {
    note(`the host: NOT READ: ${String(e?.message ?? e).split('\n')[0]}`);
  }
  if (two) {
    // What a step reads from git by name (holdForRides: the copy of M7, the marks' roots, and the rows of
    // tools/lib/git-hold.mjs, gitReadList): each list's files that this clone did not check out, held now. A
    // file that is not in the commit is said and is no fault here: the step that reads it says its own. A fault
    // of the listing itself is said and costs the gate nothing: the steps then read what the clone holds.
    const held = await holdForRides(at('.'), cfg);
    first.m7 = held.m7;
    first.marks = held.marks;
    for (const { row, held: h } of held.reads) first.reads.push({ ...row, held: h });
    for (const line of holdForRidesWords(held)) note(line);
    note(`from here on every step of this gate rides with ${riddenWithWords(RIDDEN_WITH)}, set by the gate itself (its caller's environment says: ${riddenWithWords(Object.fromEntries(Object.keys(RIDDEN_WITH).filter((k) => process.env[k] !== undefined).map((k) => [k, process.env[k]])))}): git fetches nothing by the way`);
  }
  const absent = git('ls-files', '-z').stdout.split('\0').filter(Boolean).filter((path) => !existsSync(at(path))).length;
  if (absent && !a['no-remote']) {
    try { first.listing = remoteSizes(); } catch (e) { first.listing = { fault: String(e.message ?? e).split('\n')[0] }; }
    note(`the host's listing of the tree, for M15: ${first.listing.fault ? `NOT READ: ${first.listing.fault}` : `${first.listing.sizes.size} files of commit ${first.listing.commit}${againWords(first.listing)}`} (${absent} tracked files are not checked out in this clone)`);
  }
  // The text files this clone did not check out, for M15's search for a key: their blobs are held now, by
  // name (tools/lib/gate-keys.mjs). With --no-remote, or where the listing gave no sizes, nothing is fetched,
  // and M15 searches what the clone happens to hold and says the rest.
  if (absent) {
    const tracked = trackedOf(at('.'));
    const sizes = first.listing && !first.listing.fault ? first.listing.sizes : null;
    firstKeys = tracked.fault ? null : holdUnheld({ root: at('.'), entries: tracked.entries, checkedOut: (path) => existsSync(at(path)), sizes, fetch: !a['no-remote'] && sizes !== null });
    note(`the text files not checked out, for M15's search: ${firstKeys === null ? `NOT LISTED: ${tracked.fault}` : (sizes === null ? `the host's listing was not read, so no size is known: ${firstKeys.unsized.length} of ${firstKeys.absent} are text by name and are not fetched`
      : `${firstKeys.text.length} of ${firstKeys.absent} are text by name and no larger than ${TEXT_LIMIT_BYTES / 1024 / 1024} MiB by the host's listing${firstKeys.unsized.length ? ` (${firstKeys.unsized.length} more have no size there and are not fetched)` : ''}`) + `; ${firstKeys.missing} of their ${firstKeys.asked} blobs were not in this clone, ${firstKeys.fetched} fetched by name${firstKeys.again ?? ''}` +
      `${a['no-remote'] ? ' (--no-remote: nothing is asked of the remote)' : ''}${firstKeys.fault ? `; NOT HELD: ${firstKeys.fault}` : ''}`}`);
  }
}

// ---- The check of that list: git's own trace of every call the gate's steps make from here on (a file of
// out/, a line an event). At the gate's end the blobs asked for by name are read from it (GIT_READS).
const gitTrace = at(`out/work/gate/phase-${phase}-git-trace.jsonl`);
if (two) {
  mkdirSync(dirname(gitTrace), { recursive: true });
  rmSync(gitTrace, { force: true });
  process.env.GIT_TRACE2_EVENT = gitTrace;
  process.env.GIT_TRACE2_EVENT_BRIEF = '1';
}

// ---- M1: the game builds and every test passes.
function runWords(shown, argv, env = {}) {
  const t0 = process.hrtime.bigint();
  const r = spawnSync(argv[0], argv.slice(1), { cwd: at('.'), encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, env: two ? rideEnvOf(process.env, env) : { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0', ...env } });
  const seconds = Number(process.hrtime.bigint() - t0) / 1e9;
  log.push(`===== ${shown}: exit code ${r.status}, ${seconds.toFixed(2)} s, ${mt()}`, r.stdout ?? '', r.stderr ?? '');
  // The free disk after the step: the least of them is said at the gate's end.
  const mb = freeMbOf(at('.'));
  if (mb !== null && (!hostNotes.least || mb < hostNotes.least.mb)) hostNotes.least = { mb, after: shown };
  return { code: r.status, seconds, out: ((r.stdout ?? '') + (r.stderr ?? '')).replace(/\u001b\[[0-9;]*m/g, ''), stdout: (r.stdout ?? '').replace(/\u001b\[[0-9;]*m/g, ''), stderr: (r.stderr ?? '').replace(/\u001b\[[0-9;]*m/g, '') };
}
const run = (script) => runWords(`npm run ${script}`, ['npm', 'run', script]);
/**
 * One of the runs a record may stand for: ridden here, as ever, where no record was handed; else laid from
 * its record (the run's files to their own places, each command's exit code, time and print as the record
 * holds them) and nothing ridden. A record that does not stand lays nothing and rides nothing: the readers
 * then find no record of the run, and the line says first why.
 */
function rideOrHold(kind, runs) {
  for (const f of runs.flatMap((r) => r.files)) rmSync(at(f), { force: true });
  const h = handed[kind];
  if (!h) return runs.map((r) => { const ran = runWords(r.shown, r.argv, r.env); return { ...ran, lastLine: lastLineOf(ran.stdout, ran.stderr) }; });
  if (h.faults.length) {
    log.push(`===== ${runs.map((r) => r.shown).join('; ')}: NOT RIDDEN, ${mt()}: the record handed for it does not stand`);
    return runs.map(() => ({ code: null, seconds: 0, out: '', stdout: '', stderr: '', lastLine: '' }));
  }
  for (const f of runs.flatMap((r) => r.files)) {
    const bytes = h.files.get(f);
    if (!bytes) continue;
    mkdirSync(dirname(at(f)), { recursive: true });
    writeFileSync(at(f), bytes);
  }
  return runs.map((r, i) => {
    const c = h.record.commands[i];
    // The maker writes a print with no colours; one that carries them is read as the gate's own run is.
    const out = (h.files.get(printFile(i))?.toString('utf8') ?? '').replace(/\u001b\[[0-9;]*m/g, '');
    log.push(`===== ${r.shown}: HELD BY A RECORD, not ridden here: exit code ${c.code}, ${Number(c.seconds).toFixed(2)} s, ${c.began} to ${c.ended}, by ${h.held.maker}`, out);
    return { code: c.code, seconds: Number(c.seconds), out, stdout: out, stderr: '', lastLine: String(c.lastLine ?? '') };
  });
}
/** The gate's own probe of a record that stands, ridden at the place of the run it stands for. */
function probe(kind, m, differ) {
  const h = handed[kind];
  if (!h || h.faults.length) return;
  const c = probeCommand(kind, { scripts: scriptsNow, ...m });
  if (!c) {
    // The tests have no probe; of every other kind a record that names nothing to ride again is no record of the run.
    if (kind !== 'tests') h.probe = { shown: 'no probe', faults: ['the record names nothing the gate could ride again'], text: '' };
    return;
  }
  if (c.reads) rmSync(at(c.reads), { force: true });
  const r = runWords(`the probe of the record: ${c.shown}`, c.argv);
  const faults = differ(r, c.reads ? readRecord(c.reads) : null);
  if (r.code !== 0 && faults.length === 0) faults.push(`the probe ended with exit code ${r.code ?? 'none'}`);
  h.probe = { shown: c.shown, faults, text: `${c.shown}, exit code ${r.code} (${r.seconds.toFixed(1)} s), equal to the record in all it rode again` };
  // Said at once, in a note: the lines the record stands for may be hours away.
  const note = `(records, ${mt()}) the probe of --${kind}-record (${c.shown}), exit code ${r.code}, ${r.seconds.toFixed(1)} s: ${faults.length ? `DIFFERS from the record: ${faults.join('; ')}` : 'equal to the record in all it rode again'}`;
  console.log(`gate: ${note}`);
  log.push(`===== ${note}`);
}
/** Whether this tree holds a commit (it is HEAD or behind it); null where the clone does not know the commit. */
function holdsCommit(commit) {
  if (typeof commit !== 'string' || !/^[0-9a-f]{7,40}$/.test(commit)) return null;
  const r = git('merge-base', '--is-ancestor', commit, 'HEAD');
  return r.status === 0 ? true : r.status === 1 ? false : null;
}
const readRecord = (path) => {
  if (!existsSync(at(path))) return null;
  try { return JSON.parse(readFileSync(at(path), 'utf8')); } catch (e) { return { fault: `no JSON: ${String(e.message ?? e).split('\n')[0]}` }; }
};
let fresh = null;
let freshNote = '';
{
  const head = git('rev-parse', '--short', 'HEAD').stdout.trim();
  const dirty = git('status', '--porcelain').stdout.split('\n').filter(Boolean).length;
  const build = run('build');
  // The sum of the site this build made: the play proof's record is held against it (phase 1).
  if (build.code === 0) { try { fresh = distSum(); } catch (e) { freshNote = String(e.message ?? e); } } else freshNote = `npm run build exit code ${build.code}`;
  // In phase 2 the same `npm test` also writes vitest's JSON report, from which the measures proved by tests
  // are read by name (M7 to M13). The default reporter still prints what it prints.
  // Where a record of the tests was handed (--tests-record) and stands, its report and its print are read here.
  const testRuns = two ? runsOf('tests') : null;
  const rode = testRuns ? rideOrHold('tests', testRuns) : null;
  const test = rode ? rode[0] : run('test');
  // What the note of a red run reads: the report of the tests by name and the folder its files are named from.
  let testReport = null;
  let testRoot = at('.');
  if (two) {
    const report = readRecord(PHASE2.testReport);
    // A report held by a record names its files from the maker's folder, which the record carries.
    const held = handed.tests && handed.tests.faults.length === 0 ? handed.tests.record : null;
    testReport = report;
    if (typeof held?.root === 'string') testRoot = held.root;
    p2.tests = report && !report.fault ? testsOf(report, typeof held?.root === 'string' ? held.root : at('.')) : [];
    p2.testOut = test.out;
    const notRun = p2.tests.filter((t) => t.status !== 'passed' && t.status !== 'failed');
    log.push(`===== the tests of npm test by name: ${p2.tests.length} read from ${PHASE2.testReport}${report?.fault ? ` (${report.fault})` : report ? '' : ' (no report was written)'}; ${notRun.length} did not run, by name:`, ...notRun.map((t) => `  ${t.status}  ${t.file} > ${t.titles.join(' > ')}`));
    // A red by a file this clone did not write out is named as such, in a note: the line reads what it reads.
    // (A run held by a record was made in its maker's clone: the maker's print says its own.)
    if (report && !report.fault && !held) {
      let words = null;
      try {
        const holds = (path) => git('ls-tree', '--name-only', 'HEAD', '--', path).stdout.trim() === path;
        words = ofTheCloneWords(redsOfTheClone({ report, root: at('.'), holds, written: (path) => existsSync(at(path)) }));
      } catch (e) { words = `OF THE CLONE: NOT READ: ${String(e?.message ?? e).split('\n')[0]}`; }
      if (words) { console.log(`gate: (M1, ${mt()}) ${words}`); log.push(`===== M1, of the clone, ${mt()}: ${words}`); }
      // A test that did not run, in a file that asks for what this clone did not write out, is no red: it is
      // said beside the reds of the clone, so that a green line is not read as a measure of it (row O3510).
      let left = null;
      try { left = forTheTreeWords(notRunForTheTree({ report, root: at('.'), absent: namedNotWritten({ root: at('.') }).absent })); } catch (e) { left = `NOT RUN FOR THE TREE: NOT READ: ${String(e?.message ?? e).split('\n')[0]}`; }
      if (left) { console.log(`gate: (M1, ${mt()}) ${left}`); log.push(`===== M1, not run for the tree, ${mt()}: ${left}`); }
    }
  }
  // The approved pictures against their manifest: a clone that could not check them is not green.
  let configFault = null;
  let notChecked = null;
  let approvedNote = '';
  try {
    const { result } = loadConfig();
    notChecked = approvedNotChecked(result);
    approvedNote = notChecked ?? result.notes.find((n) => n.startsWith('the approved pictures')) ?? 'the approved pictures: no line';
  } catch (e) {
    configFault = String(e.message ?? e).split('\n').filter(Boolean).join(' ');
  }
  log.push(`===== the config and the approved pictures, ${mt()}`, configFault ?? approvedNote);
  // The bound of the host's notes (tools/lib/gate-host.mjs): a PASS over a test that says this host could
  // not ride it is NOT MEASURED ON THIS HOST; what did not run is said in the line whatever its state.
  const bound = boundOf(m1State({ buildCode: build.code, testCode: test.code, configFault, approvedNotChecked: notChecked }), two && testReport && !testReport.fault ? p2.tests : null);
  // Where no report by name was read (phases 0 and 1 write none), the count of the run's own print.
  const counted = two && testReport && !testReport.fault ? null : printCounts(test.out);
  say('M1', bound.state,
    // The counts of the run's print, the failed as marked apart from the passed (tools/lib/gate-host.mjs, printWords).
    `npm run build exit code ${build.code} (${build.seconds.toFixed(1)} s); npm test exit code ${test.code} (${test.seconds.toFixed(1)} s${printWords(test.out)}); at commit ${head}` +
    `${dirty ? `, with ${dirty} uncommitted paths in the working tree (not a clean clone)` : ', working tree clean'}; ` +
    `${configFault ? `the config is not valid: ${configFault}` : approvedNote}; ${bound.words}${counted ? `; the run's print counts ${counted.skipped} skipped and ${counted.todo} todo` : ''}; log out/work/gate/phase-${phase}.log`);
  // A red run of the tests, by the kind of its reds: a note under the line, which stands as it reads. A run
  // that was not ridden (a record that does not stand) has no exit code and no note.
  if (typeof test.code === 'number' && test.code !== 0) redNote('npm test', test.code, testReport, testRoot, test.out);
  // The deep rides, the steps after `npm test`: one line of their own, said as soon as it is known.
  if (two) {
    const held = handed.tests && handed.tests.faults.length === 0 ? handed.tests.record : null;
    const built = PHASE2.deep.filter((D) => existsSync(at(D.file)));
    const steps = PHASE2.deep.map((D) => {
      const n = built.indexOf(D);
      // The runs of the tests are the whole run and then the steps this tree holds, in the list's order.
      const ran = n < 0 ? null : rode[1 + n] ?? null;
      const report = ran ? readRecord(D.report) : null;
      const tests = report && !report.fault ? testsOf(report, typeof held?.root === 'string' ? held.root : at('.')) : [];
      return { built: n >= 0, file: D.file, of: D.of, owner: D.owner, command: D.command, code: ran?.code ?? null, seconds: ran?.seconds ?? null, report: D.report, tests, fault: !ran ? null : report?.fault ?? (report ? null : 'no report was written') };
    });
    const read = readDeep({ steps });
    // The same bound: a deep ride that reads PASS over a test that says this host could not ride it.
    const bound = boundOf(read.state, steps.flatMap((s) => s.tests));
    say('DEEP', bound.state, bound.state === read.state ? read.text : `${read.text}; ${bound.words}`);
    // Each deep ride that is red, by the kind of its reds: a note of its own under the line.
    PHASE2.deep.forEach((D) => {
      const n = built.indexOf(D);
      const ran = n < 0 ? null : rode[1 + n] ?? null;
      if (ran && typeof ran.code === 'number' && ran.code !== 0) redNote(D.command, ran.code, readRecord(D.report), typeof held?.root === 'string' ? held.root : at('.'), ran.out);
    });
  }
}

// ---- M2 (phase 2): every thing the data names is a part of the register; the register's count equals the data's.
if (two) {
  p2.scripts = JSON.parse(readFileSync(at('package.json'), 'utf8')).scripts;
  const P = PHASE2.parts;
  const built = existsSync(at(cfg.paths.parts)) || existsSync(at(P.tool)) || typeof p2.scripts[P.script] === 'string';
  let command = null;
  if (existsSync(at(P.tool)) || typeof p2.scripts[P.script] === 'string') {
    rmSync(at(P.record), { force: true });
    const c = commandFor(p2.scripts, P.script, P.words, ['--check']);
    const r = runWords(c.shown, c.argv);
    command = { shown: c.shown, code: r.code };
  }
  // At this gate every part is a stand-in (kit/08-BUILD-ORDER.md l.109): the first of the three states of kit/05-ARCHITECTURE.md l.106.
  const read = readM2({ built, command, path: cfg.paths.parts, register: readRecord(cfg.paths.parts), recordPath: P.record, record: readRecord(P.record) });
  say('M2', read.state, read.text);
}

// ---- M3: the plan's numbers equal the built data: data equals plan plus the overrides (npm run data).
{
  const data = run('data');
  const num = (re) => { const m = data.out.match(re); return m ? Number(m[1]) : null; };
  const read = num(/settings read: (\d+)/);
  const differ = num(/settings that differ from the plan plus the overrides: (\d+)/);
  const rows = num(/rows of [^:\n]+: (\d+)/);
  const passed = num(/# pass (\d+)/);
  const failedTests = num(/# fail (\d+)/);
  // The run writes src/data/ anew: what is committed must be what the run made.
  const moved = git('status', '--porcelain', '--', cfg.paths.data).stdout.split('\n').filter(Boolean);
  const ok = data.code === 0 && read !== null && read > 0 && differ === 0 && rows !== null && failedTests === 0 && passed !== null && passed > 0 && moved.length === 0;
  const say0 = (v) => (v === null ? 'not printed' : String(v));
  say('M3', ok ? 'PASS' : 'FAIL',
    `npm run data exit code ${data.code} (${data.seconds.toFixed(1)} s); settings read ${say0(read)}; settings that differ from the plan plus the overrides ${say0(differ)}` +
    `; rows of ${cfg.plan.overrides} ${say0(rows)}; the first tests (the plan's five check scripts and the data against them) ${say0(passed)} passed, ${say0(failedTests)} failed; ` +
    `${moved.length ? `${moved.length} path(s) of ${cfg.paths.data} differ from what is committed after the run: ${moved.slice(0, 5).join(', ')}` : `${cfg.paths.data} as committed equals what the run made`}`);
}

if (riding) {
  const scripts = JSON.parse(readFileSync(at('package.json'), 'utf8')).scripts;

  // ---- M4: a run plays again exactly, and ends the same at each picture rate of the plan.
  {
    const files = committedReplays();
    let replay = null;
    let determinism = null;
    if (files.length) {
      // The records are read only as these two runs wrote them: an older one is removed first (rideOrHold).
      const runs = recordRuns('replay', { scripts, exists: (p) => existsSync(at(p)) });
      const [r, d] = rideOrHold('replay', runs);
      replay = { shown: runs[0].shown, code: r.code, record: readRecord(PHASE2.replay.record) };
      determinism = { shown: runs[1].shown, code: d.code, record: readRecord(PHASE2.replay.twice) };
      probe('replay', { replays: files }, (_, again) => probeReplay(replay.record, again, files[0]));
    }
    const read = readM4({ files, replay, determinism });
    p2.m4 = read.state;
    // A committed replay passes M4 when it passed the replay command and its two plays are equal.
    const twice = new Map((determinism?.record?.replays ?? []).map((r) => [r.file, r]));
    p2.passes = new Map((replay?.record?.results ?? []).map((r) => [r.file, read.state === 'PASS' && r.pass === true && twice.get(r.file)?.equal === true]));
    log.push(`===== M4, ${mt()}`, JSON.stringify({ files, replay: replay && { shown: replay.shown, code: replay.code }, determinism: determinism && { shown: determinism.shown, code: determinism.code } }, null, 2));
    say('M4', read.state, read.text);
  }

  // ---- The ride of every level (phase 2) is ridden here, before the lines that read its record (M5, M6, M10); its own line stands with the blockout proof.
  // PICK (bots/run.mjs, l.104 to l.121: `npm run bots -- --check` rides the levels itself, first, when the
  // record of the ride is not of this tree's src/; no file orders the gate's commands): the ride stands before
  // M5, so that M5's command finds the record of this tree and the levels are ridden once in a gate, not
  // twice. No line reads another thing for it. Easy to undo: this block stood after M5.
  if (two) {
    const R = PHASE2.ride;
    const runs = recordRuns('levels', { scripts, exists: (p) => existsSync(at(p)) });
    const built = runs !== null;
    let command = null;
    if (runs) {
      const [r] = rideOrHold('levels', runs);
      command = { shown: runs[0].shown, code: r.code };
    }
    const rec = built ? readRecord(R.record) : null;
    if (built) {
      const lands = readRecord(PHASE2.levels)?.lands;
      const firstLevels = (Array.isArray(lands) ? lands : []).filter((l) => Array.isArray(l?.levels) && l.levels.length).map((l) => `${l.code}.${l.levels[0].level}`);
      probe('levels', { record: rec, firstLevels }, (_, again) => probeRides(rec?.rides, again?.rides));
    }
    p2.ride = { built, command, record: rec };
    if (rec && !rec.fault) p2.seen.push(...capsSeen(rec, R.record));
  }

  // ---- The riders' second table (phase 2) is ridden here, beside the ride of the levels; its line stands with the blockout proof.
  if (two) {
    const H = PHASE2.held;
    const runs = recordRuns('held', { scripts, exists: (p) => existsSync(at(p)) });
    let command = null;
    if (runs) {
      const [r] = rideOrHold('held', runs);
      command = { shown: runs[0].shown, code: r.code };
    }
    p2.held = { built: runs !== null, command, record: runs ? readRecord(H.record) : null };
    if (runs) probe('held', { record: p2.held.record }, (_, again) => probeRides(p2.held.record?.rides, again?.rides));
  }

  // ---- M5: the riders rode what the phase names to an end, the table equals the committed one, each replay plays again.
  {
    const c = commandFor(scripts, 'bots', RULED.bots, ['--check']);
    const began = Date.now();
    const b = runWords(c.shown, c.argv);
    // The records this run wrote: out/work/bots/<level>/run.json, written since the command began.
    const runs = [];
    const files = new Set();
    let others = 0;
    const root = at(BOTS_OUT);
    for (const level of existsSync(root) ? readdirSync(root).sort() : []) {
      const path = `${BOTS_OUT}/${level}/run.json`;
      if (!existsSync(at(path)) || statSync(at(path)).mtimeMs < began - 1000) continue;
      const rec = readRecord(path);
      const table = typeof rec?.table === 'string' ? rec.table : null;
      runs.push({ level, path, record: rec, tableText: table && existsSync(at(table)) ? readFileSync(at(table), 'utf8') : null });
      p2.seen.push(...capsSeen(rec, path));
      for (const ride of Array.isArray(rec?.rides) ? rec.rides : []) files.add(rideFile(level, ride));
      for (const rider of readdirSync(at(BOTS_OUT, level), { withFileTypes: true }).filter((e) => e.isDirectory())) {
        for (const name of readdirSync(at(BOTS_OUT, level, rider.name))) {
          if (/^seed-\d+\.json$/.test(name) && !files.has(`${BOTS_OUT}/${level}/${rider.name}/${name}`)) others++;
        }
      }
    }
    const missing = [...files].filter((f) => !existsSync(at(f)));
    const there = [...files].filter((f) => existsSync(at(f)));
    // Each distinct file is played once: a file that holds, byte for byte, what one before it holds is a copy.
    const { play, copies } = distinctReplays(there.map((f) => ({ file: f, sum: createHash('sha256').update(readFileSync(at(f))).digest('hex') })));
    let replay = null;
    if (play.length) {
      const out = `out/work/gate/phase-${phase}-bots-replay.json`;
      rmSync(at(out), { force: true });
      const words = ['node', 'tools/replay.mjs', '--json', out, ...play];
      const shown = `node tools/replay.mjs over the ${play.length} distinct replay file${play.length === 1 ? '' : 's'} of the run`;
      const r = runWords(shown, words);
      replay = { shown, code: r.code, record: readRecord(out) };
    }
    const read = readM5({ bots: { shown: c.shown, code: b.code, lastLine: lastLineOf(b.stdout, b.stderr) }, runs, missing, others, copies, replay });
    log.push(`===== M5, ${mt()}`, JSON.stringify({ runs: runs.map((r) => ({ level: r.level, path: r.path, commit: r.record?.commit, tree: r.record?.tree, dataHash: r.record?.dataHash, rides: r.record?.rides, table: r.record?.table, notMet: r.tableText === null ? null : rowsNotMet(r.tableText) })), missing, others, played: play, copies }, null, 2));
    say('M5', read.state, read.text);
  }

}

// ---- M6: the caps by device hold in the densest scene (here: the test scene).
try {
  const frames = a.frames ? Number(a.frames) : 120;
  const r = await measureScene({ frames, warm: 0, captured: 0, gpu: Boolean(a.gpu) });
  const parts = [];
  let ok = true;
  for (const [name, w] of Object.entries(r.windows)) {
    if (!(w.highestAlive <= w.cap) || w.cap <= 0) ok = false;
    parts.push(`${name} ${w.width}x${w.height} ${w.highestAlive} of ${w.cap} (row ${w.capRow}, event cap; ordinary ${w.capOrdinary})`);
  }
  log.push(`===== M6, ${mt()}`, JSON.stringify(r, null, 2));
  const scene = `the test scene, frames 0 to ${frames - 1}, highest count of enemies alive beside the cap: ${parts.join('; ')}`;
  if (two) {
    // Phase 2: the riders' highest count beside the cap, a row and a kind, read from this run's records.
    const read = readM6({ scene: { ok, text: scene }, caps: capsOfData(readRecord(PHASE2.settings), CAP_ROWS, CAP_KINDS), seen: p2.seen });
    log.push(`===== M6, the riders' counts by row, ${mt()}`, JSON.stringify(p2.seen, null, 2));
    say('M6', read.state, read.text);
  } else say('M6', ok ? 'PASS' : 'FAIL', scene);
} catch (e) {
  log.push(`===== M6 fault: ${e.stack ?? e}`);
  say('M6', 'FAIL', `the test scene could not be measured: ${e.message ?? e}`);
}

// ---- M7 to M13 (phase 2).
if (two) {
  const P = PHASE2;
  const tracked = (path) => existsSync(at(path));
  const t = (id) => PHASE2.tests.find((x) => x.id === id);
  const byTests = (id) => { const m = t(id); const read = readTests({ ...m, tests: testsOfMeasure(p2.tests, id), printed: printedBy(p2.testOut, id) }); say(id, read.state, read.text); };
  // M7: the tests, and the plan's check of record run on a copy under out/work/ (it writes two files of the planning record where it runs).
  {
    const m = t('M7');
    const tests = readTests({ ...m, tests: testsOfMeasure(p2.tests, 'M7'), printed: printedBy(p2.testOut, 'M7') });
    const run = textCheckRun(at('.'), first.m7);
    log.push(`===== ${run.shown} exit code ${run.code ?? 'none'} (${run.seconds.toFixed(1)} s), ${mt()}`, run.stdout, run.stderr);
    const more = readTextCheck({ ...run, lastLine: lastLineOf(run.stdout, run.stderr), copy: TEXT_CHECK.copy, freshPath: `${TEXT_CHECK.copy}/${TEXT_CHECK.report}`, keptPath: TEXT_CHECK.kept, planPath: TEXT_CHECK.report });
    const read = withMore(tests, more);
    say('M7', read.state, read.text);
  }
  byTests('M8');
  // M9: the tests, and the two counts of the list of ground marks made card by card.
  {
    const m = t('M9');
    const printed = printedBy(p2.testOut, 'M9');
    const tests = readTests({ ...m, tests: testsOfMeasure(p2.tests, 'M9'), printed });
    const there = existsSync(at(P.groundMarks));
    const read = withMore(tests, readGroundMarks({ path: P.groundMarks, exists: there, list: there ? groundMarks(readFileSync(at(P.groundMarks), 'utf8')) : null, printed }));
    say('M9', read.state, read.text);
  }
  // M10: the cues fired across the rides of the levels, against the list of the data.
  {
    const sound = readRecord(P.cues);
    const cueList = Array.isArray(sound?.cueOrder) ? sound.cueOrder : sound?.cues && typeof sound.cues === 'object' ? Object.keys(sound.cues) : [];
    const rec = p2.ride?.record && !p2.ride.record.fault ? p2.ride.record : null;
    const read = readM10({ list: cueList, fired: rec?.cues ?? null, outside: rec?.cuesOutside ?? null, from: P.ride.record, rides: Array.isArray(rec?.rides) ? rec.rides.length : Number.isInteger(rec?.rides) ? rec.rides : null });
    log.push(`===== M10, ${mt()}: the cues of ${P.cues} not reached (${read.notReached.length}):`, read.notReached.join(' '), `fired and not named by the list (${read.notNamed.length}):`, read.notNamed.join(' '));
    say('M10', read.state, read.text);
  }
  byTests('M11');
  // M12: one line a seam; the two commands the kit names for it are npm test (run above) and npm run hostcheck.
  {
    // On dist/ as M1's build left it (--no-build): the site the other lines measure is the site searched.
    const host = commandFor(p2.scripts, 'hostcheck', ['node', 'tools/hostcheck.mjs'], ['--no-build']);
    const h = runWords(host.shown, host.argv);
    const seams = storeSeams(readFileSync(at(P.seams.plan), 'utf8'));
    const ledger = existsSync(at(P.seams.ledger)) ? seamsLedger(readFileSync(at(P.seams.ledger), 'utf8')) : [];
    // The commands the ledger names, each run once on the fresh dist/; one whose file is not in the tree is not run.
    /** @type {Record<string, { shown: string, code: number | null, missing?: string }>} */
    const commands = { hostcheck: { shown: host.shown, code: h.code } };
    for (const c of ledgerCommands(ledger)) {
      if (!existsSync(at(c.file))) { commands[c.proof] = { shown: c.proof, code: null, missing: c.file }; continue; }
      commands[c.proof] = { shown: c.proof, code: runWords(c.proof, c.argv).code };
    }
    // The pictures the ledger names (seam 14, the icon): each read here, once.
    const pictures = Object.fromEntries(ledgerPictures(ledger).map((path) => [path, pictureOf(at(path))]));
    for (const l of readM12({ seams, ledger, file: P.seams.plan, tests: p2.tests, exists: tracked, commands, pictures, lines: { M4: p2.m4 }, phase: Number(phase) })) {
      // A seam is held by the records its own proof read: the tests' where a test of npm test is its proof, the
      // stored rides' where it reads the line M4; a seam proved by a command, a picture or a file is the gate's own.
      const R = l.reads ?? { tests: false, lines: [] };
      say(l.id, l.state, l.text, [...(R.tests ? ['tests'] : []), ...(R.lines.includes('M4') ? ['replay'] : [])]);
    }
  }
  // M13: the packs' tests by name, on the showcase build (npm test) and on the proof build (npm run packs).
  {
    const K = P.packs;
    const built = existsSync(at(K.tool)) || typeof p2.scripts[K.script] === 'string';
    const c = commandFor(p2.scripts, K.script, K.words);
    let code = null;
    if (built) { rmSync(at(K.record), { force: true }); code = runWords(c.shown, c.argv).code; }
    const rec = built ? readRecord(K.record) : null;
    const plan = readFileSync(at(P.packsPlan), 'utf8');
    const read = readM13({ names: packTests(plan), showcaseName: showcasePackTest(plan), showcase: p2.tests, packs: { built: built && rec?.built !== false, shown: c.shown, code, recordPath: K.record, record: rec } });
    say('M13', read.state, read.text);
  }
}

// ---- M15: no tracked file as large as repo.maxFileMb; no key or password tracked.
{
  const limitMb = cfg.repo?.maxFileMb;
  const tracked = git('ls-files', '-z').stdout.split('\0').filter(Boolean);
  let largest = { path: null, bytes: -1 };
  let present = 0;
  let absent = 0;
  let searched = 0;
  let skippedBinary = 0;
  const over = [];
  const hits = [];
  // The names of the data's settings: a quoted value that is one of them is no secret (tools/lib/gate2.mjs, keysIn).
  const names = existsSync(at(PHASE2.settings)) ? new Set(Object.keys(JSON.parse(readFileSync(at(PHASE2.settings), 'utf8')))) : null;
  // The two rules of the search (tools/lib/gate-keys.mjs): not binary by name, no larger than the limit.
  const binary = BINARY_NAME;
  for (const path of tracked) {
    const file = at(path);
    if (!existsSync(file)) { absent++; continue; }
    const st = statSync(file);
    if (!st.isFile()) continue;
    present++;
    if (st.size > largest.bytes) largest = { path, bytes: st.size };
    if (limitMb && st.size >= limitMb * 1024 * 1024) over.push(path);
    if (binary.test(path) || st.size > TEXT_LIMIT_BYTES) { skippedBinary++; continue; }
    const text = readFileSync(file, 'latin1');
    searched++;
    for (const h of keysIn(text, names)) hits.push({ path, line: h.line, what: h.what });
  }
  // The files a sparse clone does not hold: their sizes are asked of the host (GitHub's tree listing,
  // through the gh command), never fetched. With --no-remote, or with no gh, they stay NOT MEASURED.
  // The listing was read in the gate's first minutes (above): the host is not asked again here.
  let remote = null;
  if (absent && !a['no-remote']) {
    remote = first.listing ?? { fault: 'the listing was not asked for in the first minutes: no tracked file was missing then' };
    if (remote && !remote.fault) {
      for (const [path, bytes] of remote.sizes) {
        if (bytes > largest.bytes) largest = { path, bytes };
        if (limitMb && bytes >= limitMb * 1024 * 1024 && !over.includes(path)) over.push(path);
      }
    }
  }
  // The text files that are not checked out: searched from the clone's objects, which the first minutes
  // held by name. Nothing is fetched here. What could not be searched is said, and is red unless --no-remote.
  let unheld = null;
  if (absent) {
    const want = firstKeys?.want ?? null;
    const found = want === null ? null : searchUnheld({ root: at('.'), want, names });
    unheld = { held: firstKeys, found, fault: want === null ? 'the tracked files were not listed in the gate\'s first minutes' : null };
    if (found) for (const h of found.hits) hits.push(h);
  }
  const unsearched = unheld === null ? 0 : unheld.found === null ? absent : unheld.found.notHeld;
  // The things found that were read and are named no secret (tools/KEYS-READ.json; tools/lib/gate-keys.mjs,
  // keysReadOf): a row takes a thing out of the count where the file's blob is the one that was read, and
  // the line says each row it used.
  const list = keysReadOf(existsSync(at(KEYS_READ)) ? readFileSync(at(KEYS_READ), 'utf8') : null);
  const found = [...hits];
  let index = null;
  const blobOf = (path) => {
    if (existsSync(at(path))) return gitBlobOf(readFileSync(at(path)));
    index ??= new Map(trackedOf(at('.')).entries.map((e) => [e.path, e.sha]));
    return index.get(path) ?? null;
  };
  // The value found, for rule (a) of the list (judged, never printed): from the file, or from the clone's objects.
  const valueOf = (hit) => {
    const text = existsSync(at(hit.path)) ? readFileSync(at(hit.path), 'latin1') : blobText(at('.'), blobOf(hit.path) ?? '');
    return text === null ? null : valueAt(text, hit.line, names);
  };
  const standing = standingOf({ hits: found, rows: list.rows, blobOf, valueOf });
  hits.length = 0;
  hits.push(...standing.stand);
  const mb = (b) => (b / 1024 / 1024).toFixed(3);
  const state15 = m15State({ limitOk: Number.isFinite(limitMb), over: over.length, hits: hits.length, present, absent, noRemote: Boolean(a['no-remote']), listingFault: remote?.fault ?? null, unsearched, listFaults: list.faults.length });
  log.push(`===== M15, ${mt()}`, JSON.stringify({ limitMb, tracked: tracked.length, present, absent, searched, skippedBinary, largest, over, hits, remote: remote ? (remote.fault ? remote : { commit: remote.commit, files: remote.sizes.size, missing: remote.missing }) : null,
    keysRead: { file: KEYS_READ, rows: list.rows.length, faults: list.faults, found: found.length, read: standing.read, stale: standing.stale, refused: standing.refused },
    unheld: unheld === null ? null : { fault: unheld.fault, held: unheld.held && { absent: unheld.held.absent, text: unheld.held.text.length, binary: unheld.held.binary, large: unheld.held.large, unsized: unheld.held.unsized.length, asked: unheld.held.asked, missing: unheld.held.missing, fetched: unheld.held.fetched, fault: unheld.held.fault }, found: unheld.found && { ...unheld.found, hits: unheld.found.hits.length } } }, null, 2));
  say('M15', state15,
    `largest tracked file ${largest.path} at ${mb(largest.bytes)} MiB against repo.maxFileMb ${limitMb}${over.length ? `; ${over.length} at or over the limit: ${over.slice(0, 5).join(', ')}` : ''}` +
    `; ${present} of ${tracked.length} tracked files are checked out and were sized` +
    `${absent ? ` (${absent} are not checked out in this sparse clone: ${remote && !remote.fault ? `the sizes of ${remote.sizes.size} files of commit ${remote.commit} were read from the host's tree listing, ${remote.missing} of the tracked files are not in it` : `their sizes are NOT MEASURED here${remote?.fault ? ` (the host's listing could not be read: ${remote.fault}; that is red here: with --no-remote the gate does not ask and says so)` : a['no-remote'] ? ' (--no-remote was given: the host was not asked)' : ''}`})` : ''}` +
    `; search for keys and passwords in ${searched} text files (${skippedBinary} pictures, sounds and other binary files not searched${unheld === null ? '' : `; ${unheld.found && unheld.held ? unheldWords({ held: unheld.held, found: unheld.found, noRemote: Boolean(a['no-remote']) }) : `the ${absent} files not checked out are NOT SEARCHED: ${unheld.fault}`}`}): ${hits.length} found` +
    `${hits.length ? `: ${hits.slice(0, 8).map((h) => `${h.path}:${h.line} (${h.what})`).join(', ')}` : ''}` +
    readWords({ read: standing.read, stale: standing.stale, refused: standing.refused, faults: list.faults }));
}

// Sizes of every file of HEAD's tree from the host, walking down where a listing is cut short.
function remoteSizes() {
  const url = git('remote', 'get-url', 'origin').stdout.trim();
  const m = url.match(/github\.com[:/]([^/]+)\/(.+?)(?:\.git)?$/);
  if (!m) throw new Error(`origin is not a GitHub address`);
  const commit = git('rev-parse', '--short', 'HEAD').stdout.trim();
  const pushed = git('branch', '-r', '--contains', 'HEAD').stdout.trim();
  if (!pushed) throw new Error(`commit ${commit} is not pushed, so the host cannot list it`);
  const api = (sha, recursive) => {
    const r = spawnSync('gh', ['api', `repos/${m[1]}/${m[2]}/git/trees/${sha}${recursive ? '?recursive=1' : ''}`], { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });
    if (r.error || r.status !== 0) throw new Error(r.error ? 'the gh command is not on this machine' : (r.stderr || 'gh api failed').trim());
    return JSON.parse(r.stdout);
  };
  // A call whose answer comes cut is asked again, a named count of times, and a tree whose whole answer comes
  // at no try is listed by its folders (tools/lib/host-listing.mjs).
  const { sizes, calls, again, byFolder, tries } = listingOf({ api, tree: git('rev-parse', 'HEAD^{tree}').stdout.trim() });
  const tracked = git('ls-files', '-z').stdout.split('\0').filter(Boolean);
  return { commit, sizes, calls, again, byFolder, tries, missing: tracked.filter((p) => !sizes.has(p)).length };
}

// ---- PLAY: the level plays from Main to its results in the three windows with each of the three inputs.
if (phase === '1') {
  const rec = readRecord(PLAY_RECORD);
  const read = readPlay({ record: rec, path: PLAY_RECORD, fresh, freshNote, expected: expectedPairs(), exists: (p) => existsSync(at(p)), command: PLAY_COMMAND, neverFails: neverFailsIn(phase), head: git('rev-parse', 'HEAD').stdout.trim(), owed: owedRoutes(), held: holdsCommit(rec?.commit) });
  log.push(`===== PLAY, ${mt()}`, JSON.stringify({ fresh: fresh && { files: fresh.files, bytes: fresh.bytes, sha256: fresh.sha256, lines: fresh.lines }, record: rec }, null, 2));
  say('PLAY', read.state, read.text);
}

// ---- The blockout proof and the judged list (phase 2).
if (two) {
  const P = PHASE2;
  const head = git('rev-parse', 'HEAD').stdout.trim();
  const exists = (p) => existsSync(at(p));
  const data = levelsOfData(readRecord(P.levels));
  // A record that stands is held by its tree: its rides are of this tree, whichever commit of that tree made them.
  const headOf = (kind) => (handed[kind] && handed[kind].faults.length === 0 && typeof handed[kind].record?.commit === 'string' ? handed[kind].record.commit : head);
  // (a) The ride of the levels: every level of the data to its own end, by the record of this run and the committed table.
  {
    const R = P.ride;
    const shown = git('show', `HEAD:${R.table}`);
    const read = readLevels({ built: p2.ride?.built === true, command: p2.ride?.command ?? null, path: R.record, record: p2.ride?.record ?? null, levels: data.levels, head: headOf('levels'), tablePath: R.table, table: shown.status === 0 ? shown.stdout : null });
    log.push(`===== LEVELS, ${mt()}`, JSON.stringify(p2.ride?.record ?? null, null, 1));
    say('LEVELS', read.state, read.text);
  }
  // (a2) The riders' second table: every ride of a held weapon well, by the record of this run.
  {
    const H = P.held;
    const shown = git('cat-file', '-e', `HEAD:${H.table}`);
    const read = readHeld({ built: p2.held?.built === true, command: p2.held?.command ?? null, path: H.record, record: p2.held?.record ?? null, head: headOf('held'), tablePath: H.table, table: shown.status === 0 ? H.table : null });
    log.push(`===== HELD, ${mt()}`, JSON.stringify(p2.held?.record ? { ...p2.held.record, states: undefined, rides: (p2.held.record.rides ?? []).map((r) => ({ ...r, held: undefined })) } : null, null, 1));
    say('HELD', read.state, read.text);
  }
  // (b) In the headless browser, on the built site: the walk, the pairs, a ride a land. Read, never run here.
  {
    const screens = existsSync(at(P.walk.screens)) ? readdirSync(at(P.walk.screens), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : [];
    const windows = Object.keys(cfg.windows).filter((k) => cfg.windows[k] !== null && typeof cfg.windows[k] === 'object');
    const rec = readRecord(P.walk.record);
    const layouts = (screen) => { try { return readdirSync(at(P.walk.screens, screen)); } catch { return []; } };
    // The list of what is not owed, by name (the manager's BUILD-33A, 6 (d)): no file is no row, and the rule alone excuses nothing.
    const notOwed = existsSync(at(P.walk.list)) ? walkList(readFileSync(at(P.walk.list), 'utf8')) : [];
    const read = readWalk({ built: exists(P.walk.tool), path: P.walk.record, record: rec, command: P.walk.command, screens, windows, exists, fresh, freshNote, layouts, notOwed, listPath: P.walk.list });
    log.push(`===== WALK, ${mt()}`, JSON.stringify({ screens, windows, notOwed, record: rec }, null, 1));
    say('WALK', read.state, read.text);
  }
  {
    // PICK (the lead's ruling of Dec 3, 2026, 12:27 AM MT, (2)(b), "the nine pairs on LA1.1 as at Phase 1"; the
    // capture's ruling 3 on the calls never answered): the pairs of phase 2 are the play proof's `--gate 2`,
    // with a call never answered failing the line; while the play proof knows no gate of phase 2 the line
    // reads NOT BUILT.
    const handed = typeof a['play-record'] === 'string' ? a['play-record'] : null;
    const path = handed ?? playRecord(phase);
    const command = playCommand(phase);
    if (a['play-record'] === true) {
      say('PLAY', 'FAIL', '--play-record names no file: it takes the path of a record of the play proof');
    } else if (!PLAY_PHASES.includes(phase)) {
      say('PLAY', 'NOT BUILT', `not built: the play proof makes no record of phase ${phase} yet (${command}, which writes ${path}; its phases today: ${PLAY_PHASES.join(', ')}). Owner: the capture (I)`);
    } else {
      const rec = readRecord(path);
      const read = readPlay({ record: rec, path, fresh, freshNote, expected: expectedPairs(), exists, command, neverFails: neverFailsIn(phase), head, elsewhere: handed !== null, phase, owed: owedRoutes(), held: holdsCommit(rec?.commit) });
      log.push(`===== PLAY, ${mt()}`, JSON.stringify({ fresh: fresh && { files: fresh.files, bytes: fresh.bytes, sha256: fresh.sha256, lines: fresh.lines }, record: rec }, null, 2));
      say('PLAY', read.state, read.text);
    }
  }
  {
    const built = exists(P.lands.tool) && readFileSync(at(P.lands.tool), 'utf8').includes(P.lands.option);
    const rec = built ? readRecord(P.lands.record) : null;
    const read = readLands({ built, path: P.lands.record, record: rec, command: P.lands.command, lands: data.lands, fresh, freshNote });
    log.push(`===== LANDS, ${mt()}`, JSON.stringify(rec, null, 1));
    say('LANDS', read.state, read.text);
  }
  // The judged list present.
  {
    const replays = committedReplays().map((file) => { const r = readRecord(file); return { file, seed: r?.seed, level: r?.start?.level }; });
    const windows = Object.keys(cfg.windows).filter((k) => cfg.windows[k] !== null && typeof cfg.windows[k] === 'object');
    // The views of a screen that are set are opened here, each by the capture's own line; a view of a ride needs no browser.
    const screens = {};
    if (exists(P.views.tool)) {
      for (const sv of screenViews({ units: cfg.units, film: P.film, windows })) {
        const c = viewCommand(sv.unit, sv.view);
        rmSync(at(c.record), { force: true });
        const r = runWords(c.shown, c.argv);
        screens[`${sv.unit}.${sv.view}`] = { command: { shown: c.shown, code: r.code }, path: c.record, record: readRecord(c.record) };
      }
    }
    const read = readJudged({ progress: readFileSync(at(cfg.paths.progress), 'utf8'), units: cfg.units, film: P.film, windows, levels: data.levels, replays, passes: p2.passes, phase: Number(phase), head, screens });
    log.push(`===== JUDGED, ${mt()}`, `the views not set and not due yet, a view a line:`, ...read.notDue.map((n) => `${n.name}: set in Phase ${n.phase}; waits on: ${n.waitsOn ?? 'nothing named'}`),
      JSON.stringify(Object.fromEntries(Object.entries(screens).map(([k, v]) => [k, { command: v.command, record: v.record }])), null, 1));
    say('JUDGED', read.state, read.text);
  }
  // The pictures' marks: what each picture's own file says of its making, and what ships traced to it.
  {
    rmSync(at(P.marks.record), { force: true });
    const ran = run(P.marks.script);
    const read = readMarks({ code: ran.code, lastLine: ran.stdout.trim().split('\n').pop() ?? '', path: P.marks.record, record: readRecord(P.marks.record), command: P.marks.command });
    say('MARKS', read.state, read.text);
  }
  // The danger marks against their floors: the plan's contrast screen, a land a pair of stills.
  {
    const F = P.markFloor;
    rmSync(at(F.record), { force: true });
    const built = existsSync(at(F.list));
    const ran = built ? runWords(F.command, F.words) : null;
    const read = readMarkFloor({ built, list: F.list, code: ran?.code ?? null, path: F.record, record: built ? readRecord(F.record) : null, command: F.command });
    say('FLOOR', read.state, read.text);
  }
  // No program made inside a ride: the third screens helper's guard, on the built page, every judged window.
  {
    const G = P.programs;
    const runs = recordRuns('programs', { scripts: scriptsNow, exists });
    const ran = runs ? rideOrHold('programs', runs)[0] : null;
    const lastLine = ran?.lastLine ?? '';
    if (runs) probe('programs', {}, (again) => probeLast({ code: ran.code, lastLine }, { code: again.code, lastLine: lastLineOf(again.stdout, again.stderr) }));
    const read = readPrograms({ built: runs !== null, tool: G.tool, command: G.command, code: ran?.code ?? null, lastLine, seconds: ran?.seconds ?? null });
    say('PROGRAMS', read.state, read.text);
  }
}

// ---- The check of the list of the first minutes, by git's own trace of the steps this gate rode itself: a
// note, no line (a read off the list is green in a clone that fetches by the way; it is named here so that
// the list holds it before a clone that fetches nothing is red by it).
let gitReads = null;
if (two) {
  delete process.env.GIT_TRACE2_EVENT;
  delete process.env.GIT_TRACE2_EVENT_BRIEF;
  let text;
  // A note may not cost the gate its lines: whatever goes wrong in reading the trace is said, and the gate ends.
  try {
    const held = new Set([...(first.m7?.shas ?? []), ...(first.marks?.entries ?? []).map((e) => e.sha), ...first.reads.flatMap((r) => (r.held?.entries ?? []).map((e) => e.sha))]);
    gitReads = gitReadsOf({ root: at('.'), trace: gitTrace, held });
    text = gitReadsWords(gitReads, `out/work/gate/phase-${phase}-git-trace.jsonl`);
  } catch (e) {
    gitReads = { fault: String(e?.message ?? e).split('\n')[0] };
    text = `NOT READ: ${gitReads.fault}`;
  }
  console.log(`gate: (git reads, ${mt()}) ${text}`);
  log.push(`===== git reads, ${mt()}: ${text}`, JSON.stringify(gitReads, null, 1));
}

// ---- The host at the end: the free disk now, in the first minutes, and the least seen after a step. A note.
{
  hostNotes.end = freeMbOf(at('.'));
  const text = endWords({ first: hostNotes.first?.freeMb ?? null, least: hostNotes.least, end: hostNotes.end });
  console.log(`gate: (the end, ${mt()}) ${text}`);
  log.push(`===== the end, ${mt()}: ${text}`);
}

// ---- The host's notes again, as the record's last lines, with the lines this host could not measure (the
// lead's ruling of Dec 6, 2026, 3:48 AM MT: "the host notes stand in the record's last lines").
const tail = tailOf(hostNotes, lines);
console.log(`gate: (the host, ${mt()}) ${tail[tail.length - 1]}`);

mkdirSync(at('out/work/gate'), { recursive: true });
writeFileSync(at(`out/work/gate/phase-${phase}.log`), [`gate, phase ${phase}, ${mt()}`, ...lines.map((l) => `gate: ${l.id} ${l.state} ${l.text}`), '', ...log, '', '===== the host\'s notes, the record\'s last lines:', ...tail].join('\n') + '\n');
writeFileSync(at(`out/work/gate/phase-${phase}.json`), JSON.stringify(record({ made: mt(), phase: Number(phase), ...(phase === '0' ? {} : { dist: fresh && { files: fresh.files, bytes: fresh.bytes, sha256: fresh.sha256 } }), lines, ...(gitReads ? { gitReads } : {}), host: { ...hostNotes, words: tail } }), null, 2) + '\n');
const end = two ? summary2(lines, PHASE_WORDS[phase]) : summary(phase, lines);
// The last line of phase 2 counts the lines the gate rode or read itself and the lines it held by a record.
if (two) end.line = `${end.line}; ${countsWords(lines)}`;
// A gate that was told not to ask the remote says in its last line that it is no whole gate (tools/lib/gate-keys.mjs).
end.line = `${end.line}${notWholeWords({ noRemote: Boolean(a['no-remote']) })}`;
console.log(end.line);
return end.code;
}

if (process.argv[1] && at(process.argv[1]) === at('tools/gate.mjs')) {
  main().then((code) => process.exit(code), (e) => {
    console.error(`gate: ${e.stack ?? e}`);
    process.exit(1);
  });
}
