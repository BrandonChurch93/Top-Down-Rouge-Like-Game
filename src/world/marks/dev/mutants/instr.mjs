// Writes into a SHADOW (never the real tree) a copy of each file of src/world/marks that counts which
// test file reaches which statement. Usage: node instr.mjs <shadow dir> <cov file>
import { readdirSync, writeFileSync } from 'node:fs';
import { A, parse, points, REAL, lineOf } from './ast.mjs';
const [shadow, cov] = process.argv.slice(2);
if (!shadow.startsWith(`${A}/`)) throw new Error('not a shadow');
const files = readdirSync(`${REAL}/src/world/marks`).filter((f) => f.endsWith('.ts')).sort();
const map = {};
for (const f of files) {
  const rel = `src/world/marks/${f}`;
  const { code, ast } = parse(rel);
  const pts = points(ast);
  const ins = [];
  for (const p of pts) {
    if (p.kind === 'stmt') ins.push([p.start, `__c(${p.id});`]);
    else { ins.push([p.start, `(__c(${p.id}), (`]); ins.push([p.end, `))`]); }
  }
  ins.sort((a, b) => b[0] - a[0]);
  let out = code;
  // Later places first; at one place the closing of an inner arrow before the opening of anything else.
  for (const [at, text] of ins) out = out.slice(0, at) + text + out.slice(at);
  const head = `import { appendFileSync as __afs } from 'node:fs';\nimport { expect as __ex } from 'vitest';\nconst __h = new Uint8Array(${pts.length + 1}); let __t: string | undefined;\nfunction __c(id: number): void { if (__h[id]) return; __h[id] = 1; __t ??= (__ex.getState().testPath ?? 'unknown'); __afs(${JSON.stringify(cov)}, __t + '\\t${f}\\t' + id + '\\n'); }\n`;
  writeFileSync(`${shadow}/${rel}`, head + out);
  map[f] = pts.map((p) => ({ id: p.id, kind: p.kind, start: p.start, end: p.end, line: lineOf(code, p.start) }));
}
writeFileSync(`${A}/points.json`, JSON.stringify(map));
console.log(Object.entries(map).map(([f, p]) => `${f} ${p.length}`).join(', '));
