// The table rows of ASSETS.md that stand more than once, byte for byte.
//   node pipeline/assets-rows.mjs            lists them and ends with 1 when there is one
//   node pipeline/assets-rows.mjs --write    keeps the FIRST copy of each and takes the later ones out
// WHY (the lead's ruling of Dec 4, 2026, 10:14 PM MT): `.gitattributes` merges ASSETS.md by union, so a row
// that two branches both carry stands twice after a join. A row is the same row only when every byte of the
// line is the same; two rows of one picture that differ in a word are left as they are. Nothing but whole
// lines is taken out, and a table's heading line is never one of them.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const LEDGER = 'ASSETS.md';
const isRow = (line) => line.startsWith('| ');
const isRule = (line) => /^\|[-: |]+\|?\s*$/.test(line);

/** @returns {{ rows: number, groups: { first: number, later: number[], text: string }[], kept: string[], removed: number[] }} */
export function doubledRows(text) {
  const lines = text.split('\n');
  const first = new Map(), groups = new Map(), removed = [];
  let rows = 0;
  lines.forEach((line, i) => {
    if (!isRow(line) || isRule(line)) return;
    // the heading line of a table: the line above its rule
    if (isRule(lines[i + 1] ?? '')) return;
    rows++;
    if (!first.has(line)) { first.set(line, i + 1); return; }
    if (!groups.has(line)) groups.set(line, { first: first.get(line), later: [], text: line });
    groups.get(line).later.push(i + 1);
    removed.push(i + 1);
  });
  const gone = new Set(removed);
  return { rows, groups: [...groups.values()], kept: lines.filter((_, i) => !gone.has(i + 1)), removed };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
  const file = path.join(root, LEDGER);
  const text = fs.readFileSync(file, 'utf8');
  const r = doubledRows(text);
  for (const g of r.groups) console.log(`${LEDGER}: line ${g.first} stands again at ${g.later.join(', ')}: ${g.text.slice(0, 100)}`);
  console.log(`${LEDGER}: ${r.rows} table rows; ${r.groups.length} stand more than once, ${r.removed.length} lines too many`);
  if (process.argv.includes('--write') && r.removed.length) {
    fs.writeFileSync(file, r.kept.join('\n'));
    console.log(`${LEDGER}: written without the ${r.removed.length} later copies`);
  } else if (r.removed.length) process.exitCode = 1;
}
