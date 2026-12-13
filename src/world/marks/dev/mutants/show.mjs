// The mutants of a file that lived, by line, with the line of the file. Usage: node show.mjs <file.ts>
import { existsSync, readFileSync } from 'node:fs';
import { A, REAL } from './ast.mjs';
const f = process.argv[2];
const code = readFileSync(`${REAL}/src/world/marks/${f}`, 'utf8').split('\n');
const rows = readFileSync(`${A}/${process.env.RES ?? 'results'}/${f}.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const kill = existsSync(`${A}/${process.env.RES ?? 'results'}/${f}.kill.jsonl`) ? new Map(readFileSync(`${A}/results/${f}.kill.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((k) => [k.n, k.now])) : new Map();
const c = {};
for (const r of rows) c[r.status] = (c[r.status] || 0) + 1;
console.log(f, rows.length, JSON.stringify(c));
const lived = rows.filter((r) => r.status !== 'killed' && r.status !== 'timeout' && kill.get(r.n) !== 'killed').sort((a, b) => a.line - b.line || a.n - b.n);
let last = -1;
for (const r of lived) {
  if (r.line !== last) console.log(`l.${r.line}: ${code[r.line - 1].trim().slice(0, 210)}`);
  last = r.line;
  console.log(`    n${r.n} ${r.status === 'unreached' ? 'UNREACHED ' : ''}${r.op} ${JSON.stringify(r.was.slice(0, 70))}${r.heavy && r.heavy.length ? ' [heavy not run: ' + r.heavy.length + ']' : ''}`);
}
