#!/usr/bin/env node
// The four checks of the stored rides in parts: a machine runs its part, one machine brings the parts together.
// (The lead's yes, tl9, Dec 9, 2026, 6:26 PM MT; the checks and the word --part k/n are the capture builder's.)
//
//   node tools/quarters.mjs --machine k/n            run the k-th of n machines' part of each check, one after
//                                                    the other, on this tree: the stored rides played twice
//                                                    (determinism --replays-only --part k/n), the stored rides at
//                                                    every picture rate (replay --twice --all-rates --part k/n),
//                                                    and this machine's files of the tests that read a stored ride
//     --sha <the full sha>                           refuse to run on another head than this one
//     --only twice|rates|tests                       that one step alone
//     --list                                         say the commands and the files, and run nothing
//   node tools/quarters.mjs --gather <record> ...    bring the machines' records together on this tree: one table,
//                                                    PASS only where every machine ran every step green and every
//                                                    ride and every test file was run by one machine and no other
//
// Of each step a machine says its command, the sha, its exit and both clock times (START and END lines); what the
// step itself said goes to out/work/quarters/<step>-k-of-n.log. The machine's record is ONE file,
// out/work/quarters/machine-k-of-n.json, that holds all the bringing together needs: send that file.
// Run a machine's part ALONE on its machine. The tree must be clean: a record names a sha, not a state of files.
// Exit code: 0 all green, 1 a step red or a fault of the bringing together, 2 the command refused.
import { execFileSync, spawn } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { relative } from 'node:path';
import { args, at, mt } from './lib.mjs';
import { OUT, STEPS, STEP_SAYS, WHOLE_RECORDS, gathered, machineAsked, planOf, rideTests, runPlan } from './lib/quarters.mjs';

const say = (/** @type {string} */ line) => console.log(line);
const git = (/** @type {string[]} */ words) => execFileSync('git', words, { cwd: at('.'), encoding: 'utf8' }).trim();
const readJson = (/** @type {string} */ file) => JSON.parse(readFileSync(file, 'utf8'));

/** The head and whether a kept file differs from it. The parts' records and logs lie under out/, which is not kept. */
function head() {
  return { sha: git(['rev-parse', 'HEAD']), dirty: git(['status', '--porcelain', '--untracked-files=no']).split('\n').filter(Boolean) };
}

async function machine(a) {
  const who = machineAsked(a.machine);
  const { sha, dirty } = head();
  if (typeof a.sha === 'string' && a.sha !== sha) throw new Error(`This tree stands at ${sha}, not at the sha asked, ${a.sha}.`);
  const files = rideTests(at('.'));
  let plan = planOf(who, files);
  const own = plan.find((s) => s.id === 'tests')?.files?.length ?? 0;
  if (a.only !== undefined) {
    if (!STEPS.includes(a.only)) throw new Error(`--only is one of ${STEPS.join(', ')}, got "${String(a.only)}".`);
    plan = plan.filter((step) => step.id === a.only);
  }
  say(`quarters: machine ${who.part} of ${who.of} | ${sha} | node ${process.version} | ${files.length} test files read a stored ride, ${own} of them are this machine's`);
  if (a.list) {
    for (const step of plan) say(`quarters: ${step.id} (${STEP_SAYS[step.id]}): ${step.command.join(' ')}`);
    return 0;
  }
  if (dirty.length) throw new Error(`The tree is not clean (${dirty.length} kept files differ from the head, the first: ${dirty[0]}): a record names a sha, not a state of files.`);
  const { partRecord } = await import('./lib/replay-run.mjs');
  mkdirSync(at(OUT), { recursive: true });
  const records = { twice: at(partRecord(WHOLE_RECORDS.twice, who)), rates: at(partRecord(WHOLE_RECORDS.rates, who)), tests: at(`${OUT}/tests-${who.part}-of-${who.of}.json`) };
  const run = await runPlan(plan, {
    sha,
    say,
    clock: () => ({ said: mt(), seconds: Date.now() / 1000 }),
    start: (command, step) => new Promise((done) => {
      rmSync(records[step.id], { force: true });          // a record of an older run is not read as this one's
      const log = openSync(at(`${OUT}/${step.id}-${who.part}-of-${who.of}.log`), 'w');
      const child = spawn(command[0], command.slice(1), { cwd: at('.'), stdio: ['ignore', log, log] });
      child.on('error', (e) => { closeSync(log); done(`not started: ${e.message}`); });
      child.on('close', (code, signal) => { closeSync(log); done(signal ? `signal ${signal}` : code); });
    }),
  });
  const read = (/** @type {string} */ id) => (existsSync(records[id]) ? readJson(records[id]) : null);
  const tests = read('tests');
  const record = {
    what: 'tools/quarters.mjs --machine: one machine\'s part of the four checks of the stored rides',
    made: mt(), sha, node: process.version, machine: who, only: a.only ?? null,
    steps: run.steps,
    determinism: read('twice'),
    replay: read('rates'),
    tests: tests === null ? null : {
      asked: plan.find((s) => s.id === 'tests')?.files ?? [],
      ran: tests.testResults.map((t) => ({ file: relative(at('.'), t.name).split('\\').join('/'), status: t.status })),
      passed: tests.numPassedTests, failed: tests.numFailedTests, skipped: tests.numPendingTests + (tests.numTodoTests ?? 0),
    },
  };
  const file = `${OUT}/machine-${who.part}-of-${who.of}.json`;
  writeFileSync(at(file), JSON.stringify(record, null, 2) + '\n');
  for (const step of run.steps) {
    const wrote = step.id === 'tests' ? record.tests : step.id === 'twice' ? record.determinism : record.replay;
    if (wrote === null) say(`quarters: ${step.id} wrote no record (${relative(at('.'), records[step.id])}): the bringing together will refuse it`);
  }
  say(`quarters: ${run.exit === 0 ? 'PASS' : 'FAIL'}  machine ${who.part} of ${who.of}: ${run.steps.filter((s) => s.exit === 0).length} of ${run.steps.length} steps green; record: ${file} (send this one file)`);
  return run.exit;
}

async function gather(a) {
  const named = [a.gather, ...a._].filter((x) => typeof x === 'string');
  const { sha } = head();
  const { committedReplays, gatherParts, shownName } = await import('./lib/replay-run.mjs');
  const rides = committedReplays();
  const got = gathered(named.map((file) => readJson(at(file))), { sha, files: rideTests(at('.')), rides, shown: rides.map(shownName), gather: gatherParts });
  say(`quarters: the records of ${named.length} machines brought together on ${sha}`);
  for (const line of got.lines) say(`quarters: ${line}`);
  for (const fault of got.faults) console.error(`quarters: FAULT  ${fault}`);
  mkdirSync(at(OUT), { recursive: true });
  writeFileSync(at(`${OUT}/gathered.json`), JSON.stringify({ what: 'tools/quarters.mjs --gather', made: mt(), sha, records: named, ...got }, null, 2) + '\n');
  say(`quarters: ${got.pass ? 'PASS' : 'FAIL'}  ${got.of} machines: ${got.rides} stored rides played twice and at every picture rate; ${got.tests.files} test files that read a stored ride, `
    + `${got.tests.passed} tests passed, ${got.tests.failed} failed, ${got.tests.skipped} skipped${got.pass ? '' : `; ${got.faults.length} faults`}; record: ${OUT}/gathered.json`);
  return got.pass ? 0 : 1;
}

try {
  const a = args();
  if (a.machine !== undefined && a.gather !== undefined) throw new Error('--machine and --gather do not go together.');
  if (a.machine === undefined && a.gather === undefined) throw new Error('Say --machine k/n (run this machine\'s part) or --gather <record> ... (bring the machines\' records together).');
  process.exit(a.machine !== undefined ? await machine(a) : await gather(a));
} catch (e) {
  console.error(`quarters: REFUSED  ${e.message}`);
  process.exit(2);
}
