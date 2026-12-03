// Reads the values of the plan that src/data/ does not hold yet and the director needs, each with the plan
// file and the line it came from. Nothing here is typed: every value is matched on its line of game-plan/.
// The pipeline swaps this for a typed view of src/data/; the module reads it through plan.ts only.
//
//   node src/sim/director/plan-read.mjs           writes src/sim/director/from-plan.json
//   node src/sim/director/plan-read.mjs --check   fails if the committed file differs from the plan
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..', '..');
const OUT = resolve(HERE, 'from-plan.json');

/** Count words of the plan's prose as numbers: English, no number of the game. */
const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, half: 1 / 2 };

function fail(msg) {
  throw new Error(`director plan-read: ${msg}`);
}
function lines(rel) {
  return readFileSync(resolve(ROOT, rel), 'utf8').split('\n');
}
/** The one line of a span that matches; fails loudly on none or on more than one. */
function one(rel, ls, re, what, from = 0, to = ls.length) {
  const hits = [];
  for (let i = from; i < to; i++) {
    const m = ls[i].match(re);
    if (m) hits.push({ m, line: i + 1 });
  }
  if (hits.length !== 1) fail(`${what}: expected one line in ${rel}, found ${hits.length}`);
  return hits[0];
}
/** The lines under a heading, to the next heading of the same depth or a shallower one. */
function section(rel, ls, heading) {
  const start = ls.findIndex((l) => l.trim() === heading);
  if (start < 0) fail(`heading "${heading}" not found in ${rel}`);
  const depth = heading.match(/^#+/)[0].length;
  let end = ls.length;
  for (let i = start + 1; i < ls.length; i++) {
    const m = ls[i].match(/^(#+) /);
    if (m && m[1].length <= depth) { end = i; break; }
  }
  return { start, end };
}
function num(text, what) {
  const n = Number(text);
  if (!Number.isFinite(n)) fail(`${what}: "${text}" is not a number`);
  return n;
}
function word(text, what) {
  const n = WORDS[text.toLowerCase()];
  if (n === undefined) fail(`${what}: "${text}" is no count word this script knows`);
  return n;
}

export function readPlan() {
  const values = {};
  const put = (name, value, file, line, unit) => {
    values[name] = { value, file, line, ...(unit ? { unit } : {}) };
  };

  // The stampede lane's width (the Size cell of the events table).
  const bal = 'game-plan/BALANCE.md';
  const a = lines(bal);
  const ev = section(bal, a, '### Formations and events');
  const lane = one(bal, a, /^\| Stampede lane .*\blane ([0-9.]+) L wide/, 'ev_stampede_lane_width_L', ev.start, ev.end);
  put('ev_stampede_lane_width_L', num(lane.m[1], 'ev_stampede_lane_width_L'), bal, lane.line, 'L');

  // The body of each elite slot (D37): the slot letters of each level, and the bodies of the letters by land.
  const beh = 'game-plan/ENEMIES-behaviours.md';
  const b = lines(beh);
  const cells = (l) => l.split('|').slice(1, -1).map((c) => c.trim());
  const table = (headRe, what) => {
    const head = one(beh, b, headRe, what);
    const rows = [];
    for (let i = head.line + 1; i < b.length && b[i].startsWith('|'); i++) rows.push({ cells: cells(b[i]), line: i + 1 });
    if (rows.length === 0) fail(what + ': the table has no row');
    return { header: cells(b[head.line - 1]), rows };
  };
  const slots = table(/^\| Level \| Slot 1 \|/, 'elite_slot_letters');
  put('elite_slot_letters', slots.rows.map((r) => ({ levels: r.cells[0], letters: r.cells.slice(1), line: r.line })), beh, slots.rows[0].line);
  const bodies = table(/^\| Land \| E1, named \|/, 'elite_slot_bodies');
  const letters = bodies.header.slice(1).map((h) => h.split(',')[0].trim());
  put('elite_slot_bodies', bodies.rows.map((r) => ({ land: r.cells[0], bodies: Object.fromEntries(letters.map((k, i) => [k, r.cells[i + 1]])), line: r.line })), beh, bodies.rows[0].line);

  return values;
}

function main() {
  const text = JSON.stringify(readPlan(), null, 2) + '\n';
  if (process.argv.includes('--check')) {
    if (readFileSync(OUT, 'utf8') !== text) fail(`${OUT} differs from the plan: run node src/sim/director/plan-read.mjs`);
    console.log('director plan-read: from-plan.json equals the plan');
  } else {
    writeFileSync(OUT, text);
    console.log(`director plan-read: wrote ${OUT}`);
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
