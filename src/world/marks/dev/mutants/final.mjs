// For a file: of all mutants, those that live after THE LIST's reach (round 1) AND the new test files (kill/all/again).
import { existsSync, readFileSync } from 'node:fs';
import { A } from './ast.mjs';
const rd = (p) => existsSync(p) ? readFileSync(p, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
for (const f of process.argv.slice(2)) {
  const first = rd(`${A}/results/${f}.jsonl`);
  const c = (s) => first.filter((r) => r.status === s).length;
  const after = new Map();
  for (const k of ['all', 'again', 'kill']) for (const r of rd(`${A}/results/${f}.${k}.jsonl`)) { if (r.now === 'killed') after.set(r.n, 'killed'); else if (!after.has(r.n)) after.set(r.n, 'lives'); }
  const live = first.filter((r) => r.status !== 'killed' && after.get(r.n) !== 'killed');
  const unasked = first.filter((r) => r.status !== 'killed' && !after.has(r.n));
  console.log(`${f}: ${first.length} copies; before: killed ${c('killed')}, timeout ${c('timeout')}, lived ${c('survived')}, unreached ${c('unreached')}; after the new file: live ${live.length} (${live.map((r) => 'n' + r.n).join(', ')}); not asked of the new file: ${unasked.length}`);
}
