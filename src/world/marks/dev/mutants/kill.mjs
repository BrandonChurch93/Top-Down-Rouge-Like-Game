// Asks the mutants that lived of new test files, in the shadow s4 (the real tree is never written).
// Usage: node kill.mjs <file.ts> <test file> [<test file> ...]  -> results/<file>.kill.jsonl (written anew)
import { spawnSync } from 'node:child_process';
import { copyFileSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { A, REAL } from './ast.mjs';
const S = `${A}/${process.env.S ?? 's4'}`;
const [f, ...tests] = process.argv.slice(2);
const rel = `src/world/marks/${f}`;
const code = readFileSync(`${REAL}/${rel}`, 'utf8');
const mutants = JSON.parse(readFileSync(`${A}/mutants/${f}.json`, 'utf8'));
const lived = process.env.HEAVY ? readFileSync(`${A}/results/${f}.heavy.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((r) => r.status === 'survived' && (!process.env.ONLY || process.env.ONLY.split(',').includes(String(r.n)))).map((r) => ({ n: r.n, status: 'lived the heavy' })) : process.env.ALL ? mutants.map((m) => ({ n: m.n, status: 'not asked' })) : process.env.AGAIN ? readFileSync(`${A}/results/${f}.all.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((r) => r.now === 'lives').map((r) => ({ n: r.n, status: 'lived the first' })) : readFileSync(`${A}/results/${f}.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((r) => r.status !== 'killed' && r.status !== 'timeout' && (!process.env.ONLY || process.env.ONLY.split(',').includes(String(r.n))));
for (const t of tests) copyFileSync(`${REAL}/${t}`, `${S}/${t}`);
const run = () => {
  const json = `${S}/out/k.json`;
  rmSync(json, { force: true });
  const r = spawnSync('node', ['node_modules/vitest/vitest.mjs', 'run', ...tests, '--no-cache', '--fsModuleCachePath', `${S}/out/vcache`, '--reporter', 'json', '--outputFile', json], { cwd: S, stdio: 'ignore', timeout: 180000 });
  let failed = [];
  try { failed = JSON.parse(readFileSync(json, 'utf8')).testResults.flatMap((t) => t.assertionResults.filter((a) => a.status === 'failed').map((a) => a.title.slice(0, 90))); } catch { /* a crash */ }
  return { ok: r.status === 0, failed };
};
writeFileSync(`${S}/${rel}`, code);
const ground = run();
if (!ground.ok) throw new Error(`the ground is red: ${ground.failed.join(' ;; ')}`);
const out = [];
for (const r of lived) {
  const m = mutants[r.n];
  writeFileSync(`${S}/${rel}`, code.slice(0, m.start) + m.text + code.slice(m.end));
  const res = run();
  out.push({ n: m.n, line: m.line, op: m.op, was: m.was.slice(0, 80), first: r.status, now: res.ok ? 'lives' : 'killed', by: res.failed.length, one: res.failed[0] ?? null });
  writeFileSync(`${S}/${rel}`, code);
}
if (readFileSync(`${S}/${rel}`, 'utf8') !== code) throw new Error('not put back');
writeFileSync(`${A}/results/${f}.${process.env.HEAVY ? 'hkill' : process.env.ALL ? 'all' : process.env.AGAIN ? 'again' : 'kill'}.jsonl`, out.map((o) => JSON.stringify(o)).join('\n') + '\n');
console.log(`${f}: ${lived.length} that lived; killed now ${out.filter((o) => o.now === 'killed').length}; live still ${out.filter((o) => o.now === 'lives').length}`);
for (const o of out.filter((x) => x.now === 'lives')) console.log(`  lives: n${o.n} l.${o.line} ${o.op} ${JSON.stringify(o.was)}`);
