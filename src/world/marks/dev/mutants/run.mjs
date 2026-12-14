// Rides the mutants of one file in SHADOWS of the tree (the real tree is never written).
// Usage: node run.mjs <file.ts> [heavy]   -> results/<file>.jsonl (one line a mutant; a second run goes on where the first stopped)
import { spawn } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { A, REAL } from './ast.mjs';
const f = process.argv[2];
const HEAVY = process.argv[3] === 'heavy';
const SHADOWS = (process.env.SHADOWS ?? 's1,s2,s3').split(',');
const FAST_MS = 5000;
const rel = `src/world/marks/${f}`;
const code = readFileSync(`${REAL}/${rel}`, 'utf8');
const mutants = JSON.parse(readFileSync(`${A}/mutants/${f}.json`, 'utf8'));
const durs = new Map(readFileSync(`${A}/durs.txt`, 'utf8').trim().split('\n').map((l) => { const [ms, file] = l.split(' '); return [file, Number(ms)]; }));
// Which test file reaches which counted statement.
const cov = new Map();
const all = new Set();
for (const l of readFileSync(`${A}/cov.tsv`, 'utf8').trim().split('\n')) {
  const [t, file, id] = l.split('\t');
  if (file !== f) continue;
  const test = t.replace(`${A}/s0/`, '');
  if (!cov.has(id)) cov.set(id, new Set());
  cov.get(id).add(test); all.add(test);
}
const testsOf = (m) => [...(m.point === null ? all : cov.get(String(m.point)) ?? [])].filter((t) => !out0.has(t) && (!HEAVY || !process.env.TESTS || process.env.TESTS.split(',').includes(t))).sort((a, b) => (durs.get(a) ?? 9e9) - (durs.get(b) ?? 9e9));
mkdirSync(`${A}/results`, { recursive: true });
const outFile = `${A}/results/${f}${HEAVY ? '.heavy' : ''}.jsonl`;
const done = new Set(existsSync(outFile) ? readFileSync(outFile, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l).n) : []);
let queue;
if (HEAVY) {
  const first = readFileSync(`${A}/results/${f}.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  queue = first.filter((r) => r.status === 'survived' && r.heavy.length > 0 && (!process.env.ONLY || process.env.ONLY.split(',').includes(String(r.n)))).map((r) => mutants[r.n]).filter((m) => !done.has(m.n));
} else queue = mutants.filter((m) => !done.has(m.n));
// The slow pass: the cheapest first (by the summed times of a change's slow tests), so the dear ones come last.
if (HEAVY) {
  const cost = (m) => [...(m.point === null ? all : cov.get(String(m.point)) ?? [])].filter((t) => (durs.get(t) ?? 9e9) >= FAST_MS).reduce((sum, t) => sum + (durs.get(t) ?? 0), 0);
  queue.sort((a, b) => cost(a) - cost(b));
}

function vitest(shadow, files, limitMs) {
  return new Promise((resolve) => {
    const json = `${A}/${shadow}/out/r.json`;
    rmSync(json, { force: true });
    const child = spawn('node', ['node_modules/vitest/vitest.mjs', 'run', ...files, '--bail', '1', '--no-cache', '--maxWorkers', '2', '--fsModuleCachePath', `${A}/${shadow}/out/vcache`, '--reporter', 'json', '--outputFile', json], { cwd: `${A}/${shadow}`, detached: true, stdio: 'ignore' });
    const started = process.hrtime.bigint();
    const timer = setTimeout(() => { try { process.kill(-child.pid, 'SIGKILL'); } catch { /* gone */ } }, limitMs);
    child.on('exit', (exitCode, signal) => {
      clearTimeout(timer);
      const ms = Math.round(Number(process.hrtime.bigint() - started) / 1e6);
      if (signal) return resolve({ status: 'timeout', ms });
      let failed = null; let failedTest = null; let timedOut = false;
      try {
        const r = JSON.parse(readFileSync(json, 'utf8'));
        const bad = r.testResults.find((t) => t.status === 'failed');
        if (bad) { failed = bad.name.replace(`${A}/${shadow}/`, ''); const a = bad.assertionResults.find((x) => x.status === 'failed'); failedTest = (a?.fullName ?? bad.message ?? '').slice(0, 160); timedOut = /timed out/i.test((a?.failureMessages ?? []).join(' ')); }
      } catch { /* no report: a crash before the tests */ }
      resolve({ status: exitCode === 0 ? 'survived' : 'killed', ms, failed, failedTest, timedOut });
    });
  });
}

async function worker(shadow) {
  const target = `${A}/${shadow}/${rel}`;
  for (;;) {
    // A rest between two cases: while a file `pause` stands in this folder no new case is begun (the prober's
    // yes of Dec 12, 3:52 AM: tsc rides alone). A case in flight ends first; pgrep of the children then reads 0.
    while (existsSync(`${A}/pause`)) await new Promise((r) => setTimeout(r, 1000));
    const m = queue.shift();
    if (!m) break;
    const tests = testsOf(m);
    const fast = tests.filter((t) => (durs.get(t) ?? 9e9) < FAST_MS);
    const heavy = tests.filter((t) => !fast.includes(t));
    const use = HEAVY ? heavy : fast;
    let res;
    if (tests.length === 0) res = { status: 'unreached', ms: 0 };
    else if (use.length === 0) res = { status: 'survived', ms: 0, note: 'no fast test reaches it' };
    else {
      writeFileSync(target, code.slice(0, m.start) + m.text + code.slice(m.end));
      const sum = use.reduce((s, t) => s + (durs.get(t) ?? 0), 0);
      res = await vitest(shadow, use, Math.max(60000, sum * 3 + 30000));
      writeFileSync(target, code);
    }
    appendFileSync(outFile, JSON.stringify({ n: m.n, line: m.line, op: m.op, was: m.was, ...res, fast: fast.length, heavy }) + '\n');
  }
}
const t0 = process.hrtime.bigint();
// The ground first: the unchanged file, every test of this pass, in one shadow. A test that fails there (a
// shadow has no .git and no out/) kills nothing and is left out, by name.
const only = process.env.TESTS ? new Set(process.env.TESTS.split(',')) : null;
const need = new Set(queue.flatMap((m) => [...(m.point === null ? all : cov.get(String(m.point)) ?? [])]));
const ground = [...all].filter((t) => ((durs.get(t) ?? 9e9) < FAST_MS) !== HEAVY && (!HEAVY || need.has(t)) && (!only || only.has(t)));
const out0 = new Set();
if (queue.length > 0 && ground.length > 0) {
  const json = `${A}/${SHADOWS[0]}/out/ground.json`;
  rmSync(json, { force: true });
  await new Promise((resolve) => spawn('node', ['node_modules/vitest/vitest.mjs', 'run', ...ground, '--no-cache', '--fsModuleCachePath', `${A}/${SHADOWS[0]}/out/vcache`, '--reporter', 'json', '--outputFile', json], { cwd: `${A}/${SHADOWS[0]}`, stdio: 'ignore' }).on('exit', resolve));
  const r = JSON.parse(readFileSync(json, 'utf8'));
  for (const t of r.testResults) if (t.status !== 'passed') out0.add(t.name.replace(`${A}/${SHADOWS[0]}/`, ''));
  console.log(`${f}: the ground: ${ground.length} test files, ${out0.size} left out: ${[...out0].join(' ')}; ${Math.round(Number(process.hrtime.bigint() - t0) / 1e9)} s`);
}
await Promise.all(SHADOWS.map(worker));
// Every shadow holds the true file again.
for (const s of SHADOWS) if (readFileSync(`${A}/${s}/${rel}`, 'utf8') !== code) throw new Error(`${s}: the file was not put back`);
const rows = readFileSync(outFile, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
const count = (s) => rows.filter((r) => r.status === s).length;
console.log(`${f}${HEAVY ? ' heavy' : ''}: ${rows.length} mutants; killed ${count('killed')}, timeout ${count('timeout')}, survived ${count('survived')}, unreached ${count('unreached')}; ${Math.round(Number(process.hrtime.bigint() - t0) / 1e9)} s`);
