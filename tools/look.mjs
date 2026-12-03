// npm run look: the look log. One row for every picture that someone looked at to judge or tune the work,
// so that a status can show what agents are looking at (AGENTS.md, Showing the work).
//
//   npm run look -- --unit sample --file out/work/x.png --who lead --note "the floor reads too dark"
//   npm run look                 prints the count by unit and the newest rows
//
// The log is kit/LOOKS.tsv. A row: time (MT), unit, who, sha256 (first 12), bytes, file, note.
import { createHash } from 'node:crypto';
import { readFileSync, appendFileSync, existsSync, writeFileSync, statSync } from 'node:fs';
import { at, mt, args, config } from './lib.mjs';

const FILE = at('kit/LOOKS.tsv');
const HEAD = 'time_mt\tunit\twho\tsha256_12\tbytes\tfile\tnote\n';
const a = args();
if (!existsSync(FILE)) writeFileSync(FILE, HEAD);

if (a.file) {
  const cfg = config();
  const unit = a.unit ?? 'none';
  if (unit !== 'none' && !cfg.units[unit]) throw new Error(`no unit ${unit} in config/showcase.json`);
  const file = String(a.file);
  const abs = at(file);
  if (!existsSync(abs)) throw new Error(`no file ${file}`);
  const sha = createHash('sha256').update(readFileSync(abs)).digest('hex').slice(0, 12);
  const clean = (s) => String(s ?? '').replace(/[\t\n\r]+/g, ' ').trim();
  appendFileSync(FILE, [mt(), unit, clean(a.who ?? 'lead'), sha, statSync(abs).size, clean(file), clean(a.note)].join('\t') + '\n');
}

const rows = readFileSync(FILE, 'utf8').split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));
const byUnit = {};
for (const r of rows) byUnit[r[1]] = (byUnit[r[1]] ?? 0) + 1;
console.log(`Looks logged: ${rows.length}`);
for (const [u, n] of Object.entries(byUnit)) console.log(`  ${u}: ${n}`);
for (const r of rows.slice(-8)) console.log(`  ${r[0]} | ${r[1]} | ${r[2]} | ${r[5]} | ${r[6]}`);
