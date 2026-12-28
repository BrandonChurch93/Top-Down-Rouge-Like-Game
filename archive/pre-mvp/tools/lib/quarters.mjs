// The four checks of the stored rides, run in parts on several machines and brought together (tools/quarters.mjs).
//
// The lead's yes by mail, tl9, Dec 9, 2026, 6:26 PM MT: "THE RUNNER OF THE FOUR CHECKS: YES, on the parts word of
// the capture builder (--part k/n)". The four are the capture builder's (his mails of 5:30 PM and 6:07 PM): the
// stored rides played twice, the stored rides played at every picture rate, and the tests that read a stored
// ride, which he named in two halves; "each prints its command, the sha, exit and both clock times".
//
// What a part of a ride check IS belongs to the capture builder (tools/lib/replay-run.mjs: partsOf deals the
// rides, gatherParts refuses a ride no part or two parts played). This file adds what is the runner's alone: which
// commands a machine runs, what it says of each, and the bringing together of the machines' records.
//
// PICK. The tests that read a stored ride are dealt to the machines as ONE sorted list, the i-th file to machine
// i mod n, and not as his two halves cut again: the 19 heavy files of tests/capture stand side by side in the
// sorted list, so each machine takes a like share of them, and no time need be measured before the cut (his
// "measure before you cut it in two"). No plan line settles it. To undo: `dealt` alone.
// PICK. The bringing together writes no record that the gate reads (out/work/determinism/replays.json is the
// whole's, written by the capture builder's command alone): it says PASS or FAIL and writes its own file.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

/** The checks a machine runs, in their order. `tests` stands for the capture builder's two halves, dealt as one list. */
export const STEPS = /** @type {const} */ (['twice', 'rates', 'tests']);

/** What a step proves, said in the table. */
export const STEP_SAYS = { twice: 'the stored rides played twice', rates: 'the stored rides at every picture rate', tests: 'the tests that read a stored ride' };

/** Where the capture builder's commands write the whole's record; a part's lies beside it (partRecord). */
export const WHOLE_RECORDS = { twice: 'out/work/determinism/replays.json', rates: 'out/work/replay/replay.json' };

/** Where the runner writes: logs of the steps, the machine's record, the gathered table. Not committed. */
export const OUT = 'out/work/quarters';

/**
 * The tests that read a stored ride, as the capture builder finds them (his mail of 6:07 PM MT, Dec 9): a test
 * file that names one of the folders of stored rides, or one of the helpers that read them, and two files that
 * read his tools. Read anew from the tree each time: "on the joined tree of round B make it anew".
 */
const NAMES_A_RIDE = /replays\/|judged\/|bodies\/dev\/rides/;
/**
 * A folder of the stored rides named as a path's part of its own, with no slash after it: an argument of a
 * `join(` or a `resolve(` on one line (row O3126; the capture builder's find of Dec 11, 2026, 6:51 AM MT:
 * tests/ui/hand-pictures-played.test.ts plays every stored ride of the folder and names it so, and the list
 * left it out, so the fourth check did not ride it).
 * PICK (his mail of Dec 9 names the folders and the helpers, no form of a path): the two calls that put a path
 * together, and not the folder's name wherever it stands quoted, which a test may say for another reason (a
 * word it expects). MEASURED on main 567ee9a4: it adds that one file to the 90 listed. To undo: this pattern.
 */
const JOINS_A_RIDE = /\b(?:join|resolve)\((?:[^\n]*?,\s*)?['"`](?:replays|judged)['"`]\s*[,)]/;
const READS_A_RIDE = /stored-ride'|word-watch'|outside-rides\.list|field-zoom-level'|boss-row-rides|committedReplays|judged-list\.mjs|walk-list\.mjs|readReplay|playFile\(/;
const READ_HIS_TOOLS = ['tests/tools/review.test.ts', 'tests/world/rider/ride-view.test.ts'];

/**
 * @param {string} root the repo's top
 * @returns {string[]} the test files that read a stored ride, from the repo's top, sorted
 */
export function rideTests(root) {
  const found = new Set(READ_HIS_TOOLS.filter((file) => existsSync(join(root, file))));
  const walk = (/** @type {string} */ dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith('.test.ts')) {
        const text = readFileSync(path, 'utf8');
        if (NAMES_A_RIDE.test(text) || JOINS_A_RIDE.test(text) || READS_A_RIDE.test(text)) found.add(relative(root, path).split('\\').join('/'));
      }
    }
  };
  walk(join(root, 'tests'));
  return [...found].sort();
}

/**
 * The word --machine read: { part, of }, the k-th of n machines counted from 1.
 * @param {unknown} word
 * @returns {{ part: number, of: number }}
 */
export function machineAsked(word) {
  const m = typeof word === 'string' ? /^(\d+)\/(\d+)$/.exec(word) : null;
  const [part, of] = m ? [Number(m[1]), Number(m[2])] : [0, 0];
  if (m === null || of < 1 || part < 1 || part > of) throw new Error(`--machine is k/n, the k-th of n machines counted from 1 (--machine 2/4), got "${String(word)}".`);
  return { part, of };
}

/**
 * A list of files dealt to n machines: sorted, the i-th to machine i mod n. The same whatever order it comes in.
 * @param {readonly string[]} files
 * @param {number} n
 * @returns {string[][]}
 */
export function dealt(files, n) {
  const sorted = [...files].sort();
  for (let i = 1; i < sorted.length; i++) if (sorted[i] === sorted[i - 1]) throw new Error(`${sorted[i]} is named twice in the list: a file is run by one machine.`);
  return Array.from({ length: n }, (_none, k) => sorted.filter((_file, i) => i % n === k));
}

/**
 * What a machine runs: the capture builder's two commands with his --part k/n, then its own files of the tests.
 * A machine that is dealt no test file has no step `tests`: a run of the tests with no file named is all of them.
 * @param {{ part: number, of: number }} machine
 * @param {readonly string[]} files the tests that read a stored ride, all of them
 * @returns {{ id: string, command: string[], files?: string[] }[]}
 */
export function planOf(machine, files) {
  const part = `${machine.part}/${machine.of}`;
  const own = dealt(files, machine.of)[machine.part - 1] ?? [];
  const tests = `${OUT}/tests-${machine.part}-of-${machine.of}.json`;
  return [
    { id: 'twice', command: ['node', 'tools/determinism.mjs', '--replays-only', '--part', part] },
    { id: 'rates', command: ['node', 'tools/replay.mjs', '--twice', '--all-rates', '--part', part] },
    ...(own.length ? [{ id: 'tests', command: ['npx', 'vitest', 'run', ...own, '--reporter=default', '--reporter=json', `--outputFile.json=${tests}`], files: own, record: tests }] : []),
  ];
}

/**
 * A plan run, a step after the other, each alone at its time. Of each step it says the command, the sha, the
 * exit and both clock times. A red step does not stop the next: each check is its own.
 * @param {{ id: string, command: string[] }[]} plan
 * @param {{ sha: string, clock: () => { said: string, seconds: number }, start: (command: string[], step: any) => Promise<number | string>, say: (line: string) => void }} io
 *   `start` runs a command and gives its exit code (or the signal's name)
 */
export async function runPlan(plan, io) {
  const steps = [];
  for (const step of plan) {
    const command = step.command.join(' ');
    const from = io.clock();
    io.say(`quarters: START ${step.id} | ${io.sha} | ${command} | ${from.said}`);
    const exit = await io.start(step.command, step);
    const to = io.clock();
    const seconds = Math.round(to.seconds - from.seconds);
    io.say(`quarters: END ${step.id} | ${io.sha} | ${command} | exit ${exit} | ${from.said} | ${to.said} | ${seconds} s`);
    steps.push({ id: step.id, command, exit, start: from.said, end: to.said, seconds });
  }
  return { steps, exit: steps.every((s) => s.exit === 0) ? 0 : 1 };
}

/** gatherParts of tools/lib/replay-run.mjs, word for word in what it refuses; kept here so the test needs no rules. */
function ridesOf(files, parts) {
  const of = new Map();
  for (const results of parts) {
    for (const result of results) {
      if (!files.includes(result.file)) throw new Error(`${result.file} is no ride of the list: a part played another list than the whole's.`);
      if (of.has(result.file)) throw new Error(`two parts played ${result.file}: the parts were not dealt from one list.`);
      of.set(result.file, result);
    }
  }
  return files.map((file) => {
    const result = of.get(file);
    if (result === undefined) throw new Error(`no part played ${file}: its part's record does not name it.`);
    return result;
  });
}

/**
 * The machines' records brought together: one table, and every fault by name. Nothing passes that a machine did
 * not run: a machine with no record, a step not run or red, a ride or a test file no machine ran or two ran.
 * @param {readonly any[]} records what each machine wrote (machine-k-of-n.json)
 * @param {{ sha: string, files: readonly string[], rides: readonly string[], shown: readonly string[], gather?: typeof ridesOf }} tree
 *   of the tree that gathers: its sha, the tests that read a stored ride, the stored rides as the command
 *   `twice` names them and as the command `rates` names them; `gather`, the capture builder's gatherParts
 */
export function gathered(records, tree) {
  const faults = [];
  const lines = [];
  const gather = tree.gather ?? ridesOf;
  const ofs = [...new Set(records.map((r) => r.machine?.of))];
  if (records.length === 0) faults.push('no record was named: nothing is brought together, so nothing is proven');
  if (ofs.length > 1) faults.push(`the records are of ${ofs.map((n) => `machines of ${n}`).join(' and of ')}: they are not parts of one run`);
  const of = ofs[0] ?? 0;
  const name = (/** @type {any} */ r) => `machine ${r.machine?.part} of ${r.machine?.of}`;
  for (let part = 1; part <= of; part++) {
    const own = records.filter((r) => r.machine?.part === part && r.machine?.of === of);
    if (own.length === 0) faults.push(`machine ${part} of ${of} has no record among those named`);
    if (own.length > 1) faults.push(`machine ${part} of ${of} is named twice among the records`);
  }
  for (const r of records) {
    if (r.sha !== tree.sha) faults.push(`${name(r)} ran on the sha ${r.sha}, this tree is ${tree.sha}`);
    const dealtIt = (dealt(tree.files, r.machine?.of ?? 1)[(r.machine?.part ?? 1) - 1] ?? []).length > 0;
    for (const id of STEPS) {
      const step = (r.steps ?? []).find((s) => s.id === id);
      if (step === undefined) {
        if (id !== 'tests' || dealtIt) faults.push(`${name(r)}: ${id} (${STEP_SAYS[id]}) was not run`);
        continue;
      }
      lines.push(`${name(r)} | ${id} | exit ${step.exit} | ${step.start} | ${step.end} | ${step.seconds} s | ${step.command}`);
      if (step.exit !== 0) faults.push(`${name(r)}: ${id} ended with exit ${step.exit} (${STEP_SAYS[id]})`);
    }
  }
  let rides = 0;
  try {
    const twice = gather([...tree.rides], records.map((r) => r.determinism?.replays ?? []));
    rides = twice.length;
    for (const result of twice) if (!result.equal) faults.push(`${result.file} differs when played twice`);
  } catch (e) {
    faults.push(`played twice: ${e.message}`);
  }
  try {
    const rates = gather([...tree.shown], records.map((r) => r.replay?.results ?? []));
    for (const result of rates) if (!result.pass) faults.push(`${result.file} fails at the picture rates`);
    const hashes = [...new Set(records.filter((r) => (r.replay?.results ?? []).length).map((r) => r.replay.dataHash))];
    if (hashes.length > 1) faults.push(`the parts played on ${hashes.length} data sets (${hashes.join(', ')}): they are not parts of one run`);
  } catch (e) {
    faults.push(`at the picture rates: ${e.message}`);
  }
  const ran = new Map();
  const tests = { files: 0, passed: 0, failed: 0, skipped: 0 };
  for (const r of records) {
    tests.passed += r.tests?.passed ?? 0;
    tests.failed += r.tests?.failed ?? 0;
    tests.skipped += r.tests?.skipped ?? 0;
    for (const t of r.tests?.ran ?? []) {
      if (!tree.files.includes(t.file)) faults.push(`${t.file} is none of the list of the tests that read a stored ride on this tree (${name(r)} ran it)`);
      else if (ran.has(t.file)) faults.push(`two machines ran ${t.file}: the files were not dealt from one list`);
      else ran.set(t.file, t);
      if (t.status !== 'passed') faults.push(`${t.file} has ${t.status} (${name(r)})`);
    }
  }
  for (const file of tree.files) if (!ran.has(file)) faults.push(`no machine ran ${file}`);
  tests.files = ran.size;
  if (tests.failed) faults.push(`${tests.failed} tests failed on the machines together`);
  const pass = faults.length === 0;
  return { pass, faults, lines, rides, tests, of };
}
