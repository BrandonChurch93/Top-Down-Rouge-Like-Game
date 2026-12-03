// Reads the values of the plan that src/data/ does not hold yet and the enemies need, each with the plan
// file and the line it came from. Nothing here is typed: every value is matched on its line of game-plan/.
// The pipeline swaps this for a typed view of src/data/; the module reads it through plan.ts only.
//
//   node src/sim/enemies/plan-read.mjs           writes src/sim/enemies/from-plan.json
//   node src/sim/enemies/plan-read.mjs --check   fails if the committed file differs from the plan
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..', '..');
const OUT = resolve(HERE, 'from-plan.json');

/** Count words of the plan's prose as numbers: English, no number of the game. */
const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, half: 1 / 2 };

function fail(msg) {
  throw new Error(`enemies plan-read: ${msg}`);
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

  const beh = 'game-plan/ENEMIES-behaviours.md';
  const b = lines(beh);

  // The Pack Flanker's approach (the paragraph under its role heading).
  for (const [name, unit] of [['flank_near_L', 'L'], ['flanker_lead_time_s', 's'], ['flanker_lead_cap_L', 'L'], ['flanker_side_offset_L', 'L']]) {
    const hit = one(beh, b, new RegExp('`' + name + '` ([0-9.]+) ' + unit + '\\b'), name);
    put(name, num(hit.m[1], name), beh, hit.line, unit);
  }

  // The Hook's cap.
  const hook = section(beh, b, '#### Hook, Swarmer');
  const hookCap = one(beh, b, /At most (\w+) Swarmer Hooks in progress/, 'hook_active_cap', hook.start, hook.end);
  put('hook_active_cap', word(hookCap.m[1], 'hook_active_cap'), beh, hookCap.line);

  // The Cut-in's least range and its caps.
  const cut = section(beh, b, '#### Cut-in, Pack Flanker');
  const range = one(beh, b, /\*\*When\*\*: From ([0-9.]+) to ([0-9.]+) L/, 'cut_in_min_range_L', cut.start, cut.end);
  put('cut_in_min_range_L', num(range.m[1], 'cut_in_min_range_L'), beh, range.line, 'L');
  put('cut_in_max_range_L', num(range.m[2], 'cut_in_max_range_L'), beh, range.line, 'L');
  const cutCap = one(beh, b, /(\w+) active Cut-ins, (\w+) if this is the first lesson beat/, 'cut_in_active_cap', cut.start, cut.end);
  put('cut_in_active_cap', word(cutCap.m[1], 'cut_in_active_cap'), beh, cutCap.line);
  put('cut_in_active_cap_lesson', word(cutCap.m[2], 'cut_in_active_cap_lesson'), beh, cutCap.line);

  // The Ironclad Captain's guard and the Rally's targets.
  const eli = 'game-plan/ENEMIES-elites.md';
  const e = lines(eli);
  const capStart = e.findIndex((l) => /^#{2,4} .*Ironclad Captain/.test(l));
  if (capStart < 0) fail(`the Ironclad Captain's heading not found in ${eli}`);
  const rally = section(eli, e, '#### Shield-Wall Rally, Ironclad Captain');
  const guard = one(eli, e, /`GuardMultiplier` (\w+) direct frontal damage/, 'captain_guard_multiplier', capStart, rally.start);
  put('captain_guard_multiplier', word(guard.m[1], 'captain_guard_multiplier'), eli, guard.line);
  const targets = one(eli, e, /`CaptainRallyTargets` (\d+)/, 'captain_rally_targets', rally.start, rally.end);
  put('captain_rally_targets', num(targets.m[1], 'captain_rally_targets'), eli, targets.line);

  // The warning budget by land.
  const bal = 'game-plan/BALANCE.md';
  const a = lines(bal);
  const budget = one(bal, a, /`WarningBudget` \(([0-9, ]+) by land\)/, 'warning_budget_by_land');
  put('warning_budget_by_land', budget.m[1].split(',').map((x) => num(x.trim(), 'warning_budget_by_land')), bal, budget.line);

  return values;
}

function main() {
  const text = JSON.stringify(readPlan(), null, 2) + '\n';
  if (process.argv.includes('--check')) {
    if (readFileSync(OUT, 'utf8') !== text) fail(`${OUT} differs from the plan: run node src/sim/enemies/plan-read.mjs`);
    console.log('enemies plan-read: from-plan.json equals the plan');
  } else {
    writeFileSync(OUT, text);
    console.log(`enemies plan-read: wrote ${OUT}`);
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
