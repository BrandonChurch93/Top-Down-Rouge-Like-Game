// The one maker of a record the Phase 2 gate may hold a line by (tools/lib/gate-record.mjs; tools/GATE-2.md,
// "A gate by records"; the lead's ruling of Dec 5, 2026, 1:08 AM MT).
//
//   node tools/gate-record.mjs tests  --maker <your agent name> [--out FILE]   npm test, with its report by name
//   node tools/gate-record.mjs replay --maker <name>                           the stored rides played again, twice
//   node tools/gate-record.mjs levels --maker <name>                           the ride of every level
//   node tools/gate-record.mjs held   --maker <name>                           the riders' second table
//   node tools/gate-record.mjs programs --maker <name>                         no program made inside a ride, every judged window
//
//   node tools/gate-record.mjs equal <whole-length gate's phase-2.json> <the gate by records' phase-2.json>
//       the proof a gate by records owes once before it may close a phase: the two gates of one tree, line
//       for line (the same lines, the same PASS and FAIL, the same words but for the clock). Exit 0 when equal.
//
// It rides the run exactly as the gate would (the words come from the gate's own table, tools/gate.mjs
// `recordRuns`), ALONE on its machine (that is the maker's to keep, and to say), on a clean tree, and writes
// one file, out/work/gate/record-<kind>.json: the commit, the tree, that the tree was clean, the data set's
// hash, each command word for word with its exit code and its last line, the clock and node, and the run's
// own files. It prints the file's sha256: mail the file and that sum.
//
// It refuses a tree with uncommitted changes (the gate fails such a record). A run that ends red still
// writes its record, exits 1 and says so: the gate reads FAIL of it, and nothing is passed by hand.
// For `tests` and `programs` it builds first (`npm run build`), as the gate does before them; a build that
// fails makes no record.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { args, at, config, mt } from './lib.mjs';
import { dataHashOf, forTheTreeWords, gitReadsOf, gitReadsWords, holdForRides, holdForRidesWords, lastLineOf, ofTheCloneWords, PHASE2, printFile, recordNeeds, recordRuns, RECORDS_OF_THE_BUILT_PAGE, wordsOf } from './gate.mjs';
import { notRunForTheTree, redsOfTheClone } from './lib/git-hold.mjs';
import { equalGates, makeRecord, RECORD_KINDS, RIDDEN_WITH, riddenWithWords, rideEnvOf } from './lib/gate-record.mjs';

/** Where a record is written when no --out names another place. @param {string} kind */
export const recordPath = (kind) => `out/work/gate/record-${kind}.json`;

const plain = (text) => String(text ?? '').replace(/\u001b\[[0-9;]*m/g, '');

async function main() {
  const a = args();
  const kind = String(a._[0] ?? '');
  const say = (text) => console.log(`gate-record: ${text}`);
  if (kind === 'equal') {
    const [whole, by] = [a._[1], a._[2]].map((p) => { try { return JSON.parse(readFileSync(at(String(p)), 'utf8')); } catch { return null; } });
    if (!whole || !by) { say('FAIL  equal takes two records of the gate: <the whole-length gate\'s phase-2.json> <the gate by records\' phase-2.json>'); return 2; }
    const treeOf = (commit) => { const r = spawnSync('git', ['rev-parse', `${commit}^{tree}`], { cwd: at('.'), encoding: 'utf8', env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } }); return r.status === 0 ? r.stdout.trim() : null; };
    const read = equalGates(whole.lines, by.lines, { whole: { tree: treeOf(whole.commit), dirty: whole.dirty ?? null }, by: { tree: treeOf(by.commit), dirty: by.dirty ?? null } });
    for (const d of read.differences) say(`differs  ${d}`);
    const sum = (p) => createHash('sha256').update(readFileSync(at(String(p)))).digest('hex');
    say(`${read.equal ? 'PASS' : 'FAIL'}  the gate by records (${a._[2]}, made ${by.made ?? 'no hour'}, sha256 ${sum(a._[2])}) against the whole-length gate (${a._[1]}, made ${whole.made ?? 'no hour'}, sha256 ${sum(a._[1])}): ${read.lines} lines, ${read.held} held by a record, ${read.differences.length} differences`);
    return read.equal ? 0 : 1;
  }
  if (!RECORD_KINDS.includes(kind)) { say(`FAIL  name the run: ${RECORD_KINDS.join(', ')}, or equal (asked: ${kind || 'nothing'})`); return 2; }
  const maker = typeof a.maker === 'string' ? a.maker.trim() : '';
  if (!maker) { say('FAIL  --maker <your agent name> is needed: a line held by a record names who made it'); return 2; }
  const out = typeof a.out === 'string' ? a.out : recordPath(kind);
  const git = (...words) => { const r = spawnSync('git', words, { cwd: at('.'), encoding: 'utf8', env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } }); return r.status === 0 ? r.stdout.trim() : ''; };
  const commit = git('rev-parse', 'HEAD');
  const tree = git('rev-parse', 'HEAD^{tree}');
  const dirtyPaths = git('status', '--porcelain').split('\n').filter(Boolean);
  if (!commit || !tree) { say('FAIL  this is no clone git can read'); return 2; }
  if (dirtyPaths.length) { say(`FAIL  the tree holds ${dirtyPaths.length} uncommitted path${dirtyPaths.length === 1 ? '' : 's'} (${dirtyPaths.slice(0, 3).join(', ')}): a record is made on a clean tree`); return 2; }
  const cfg = config();
  const dataHash = dataHashOf(at('.'), cfg.paths.data);
  const scripts = JSON.parse(readFileSync(at('package.json'), 'utf8')).scripts ?? null;
  const runs = recordRuns(kind, { scripts, exists: (p) => existsSync(at(p)) });
  if (!runs) { say(`FAIL  this tree has no run of the kind ${kind} yet`); return 2; }
  // A record's runs are ridden as the gate's own are: with what the gate holds of the commit before a ride
  // (holdForRides) held here too, and then with git fetching nothing by the way (RIDDEN_WITH).
  const env = rideEnvOf(process.env);
  say(`${kind}, at commit ${commit}, tree ${tree}, data ${dataHash ?? 'not read'}, ${mt()}; this run must be alone on its machine`);
  const holds = await holdForRides(at('.'), cfg);
  for (const line of holdForRidesWords(holds)) say(`held before the run, as in the gate's first minutes: ${line}`);
  say(`every run is ridden with ${riddenWithWords(RIDDEN_WITH)}, as the gate's own are: git fetches nothing by the way`);
  // The check of the list, as in the gate: git's own trace of every call the runs make (a file of out/), read
  // at the end for a blob asked for by name that no row of the list held. A run that is green because this
  // clone happens to hold such a blob names it here, before a clone that lacks it is red by it.
  const trace = `out/work/gate/record-${kind}-git-trace.jsonl`;
  mkdirSync(dirname(at(trace)), { recursive: true });
  rmSync(at(trace), { force: true });
  env.GIT_TRACE2_EVENT = at(trace);
  env.GIT_TRACE2_EVENT_BRIEF = '1';
  if (RECORDS_OF_THE_BUILT_PAGE.includes(kind)) {
    const build = spawnSync('npm', ['run', 'build'], { cwd: at('.'), encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, env });
    say(`npm run build exit code ${build.status}`);
    if (build.status !== 0) { say('FAIL  the build failed: no record is made'); return 1; }
  }
  const commands = [];
  const files = [];
  runs.forEach((run, i) => {
    for (const f of run.files) rmSync(at(f), { force: true });
    const began = mt();
    const t0 = process.hrtime.bigint();
    const r = spawnSync(run.argv[0], run.argv.slice(1), { cwd: at('.'), encoding: 'utf8', maxBuffer: 1024 * 1024 * 1024, env: rideEnvOf(env, run.env) });
    const seconds = Number(process.hrtime.bigint() - t0) / 1e9;
    const stdout = plain(r.stdout);
    const stderr = plain(r.stderr);
    commands.push({ words: wordsOf(run), code: r.status, lastLine: lastLineOf(stdout, stderr), seconds: Math.round(seconds * 10) / 10, began, ended: mt() });
    files.push({ path: printFile(i), bytes: Buffer.from(stdout + stderr, 'utf8') });
    for (const f of run.files) if (existsSync(at(f))) files.push({ path: f, bytes: readFileSync(at(f)) });
    say(`${wordsOf(run)}: exit code ${r.status}, ${seconds.toFixed(1)} s`);
    // A red of the tests by a file this clone did not write out is named as such: the red stands.
    if (run.files.includes(PHASE2.testReport) && existsSync(at(PHASE2.testReport))) {
      try {
        const words = ofTheCloneWords(redsOfTheClone({ report: JSON.parse(readFileSync(at(PHASE2.testReport), 'utf8')), root: at('.'), holds: (path) => git('ls-tree', '--name-only', 'HEAD', '--', path) === path, written: (path) => existsSync(at(path)) }));
        if (words) say(words);
      } catch (e) { say(`OF THE CLONE: NOT READ: ${String(e?.message ?? e).split('\n')[0]}`); }
      // And a test that did not run, in a file that asks for what this clone did not write out (row O3510).
      try {
        const left = forTheTreeWords(notRunForTheTree({ report: JSON.parse(readFileSync(at(PHASE2.testReport), 'utf8')), root: at('.'), absent: holds.named?.absent }));
        if (left) say(left);
      } catch (e) { say(`NOT RUN FOR THE TREE: NOT READ: ${String(e?.message ?? e).split('\n')[0]}`); }
    }
  });
  // A note may not cost the record: whatever goes wrong in reading the trace is said.
  try {
    const held = new Set([...(holds.m7?.shas ?? []), ...(holds.marks?.entries ?? []).map((e) => e.sha), ...holds.reads.flatMap((r) => (r.held?.entries ?? []).map((e) => e.sha))]);
    say(`git reads: ${gitReadsWords(gitReadsOf({ root: at('.'), trace: at(trace), held }), trace, 'the runs of this record')}`);
  } catch (e) { say(`git reads: NOT READ: ${String(e?.message ?? e).split('\n')[0]}`); }
  // The tree must be as clean at the end as at the start: a run that moved a tracked file is no record of this tree.
  const after = git('status', '--porcelain').split('\n').filter(Boolean);
  const record = makeRecord({ kind, maker, commit, tree, dirty: after.length > 0, dataHash, node: process.version, root: at('.'), made: mt(), riddenWith: RIDDEN_WITH, commands, files });
  const text = `${JSON.stringify(record)}\n`;
  mkdirSync(dirname(at(out)), { recursive: true });
  writeFileSync(at(out), text);
  const missing = recordNeeds(kind, runs).filter((p) => !files.some((f) => f.path === p));
  const red = [
    ...commands.filter((c) => c.code !== 0).map((c) => `"${c.words}" exit code ${c.code ?? 'none'}`),
    ...missing.map((p) => `the run wrote no ${p}`),
    ...(after.length ? [`the run left ${after.length} uncommitted path${after.length === 1 ? '' : 's'} (${after.slice(0, 3).join(', ')})`] : []),
  ];
  say(`${red.length ? 'FAIL' : 'PASS'}  ${kind} by ${maker}${red.length ? `: ${red.join('; ')}` : ''}; record ${out}, ${Buffer.byteLength(text)} bytes, sha256 ${createHash('sha256').update(text).digest('hex')}; hand it to the gate as --${kind}-record <file>`);
  return red.length ? 1 : 0;
}

if (process.argv[1] && at(process.argv[1]) === at('tools/gate-record.mjs')) process.exit(await main());
