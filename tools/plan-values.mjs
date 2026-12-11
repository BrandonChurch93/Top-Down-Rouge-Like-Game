// Reads the few values of the plan that the Phase 0 scaffold needs, each with the plan file and the
// line it came from. Nothing here is typed: every value is matched on its line of game-plan/.
// src/data/ (made by `npm run data`, pipeline/) now holds every named setting, and the test scene
// reads its named settings from there (src/scenes/test/plan.ts, typed access). This file stays as the
// second reading of the same plan lines: both commands below fail when a named setting read here
// differs from src/data/settings.json, or when the two were made from different plan commits.
// A value of the plan's prose (no named setting; src/data/views.json holds it under the data's name) is
// read here the same way, under `prose`, and both commands fail when it differs from the data's.
//
//   node tools/plan-values.mjs           writes src/scenes/test/plan-values.json
//   node tools/plan-values.mjs --check   fails if the committed file differs from the plan
import { readFileSync, writeFileSync } from 'node:fs';
import { at, args, config } from './lib.mjs';

const OUT = 'src/scenes/test/plan-values.json';

function fileLines(rel) {
  return readFileSync(at(rel), 'utf8').split('\n');
}
function fail(msg) {
  console.error(`plan-values: ${msg}`);
  process.exit(1);
}
// The one line of a file that matches; fails loudly on none or on more than one.
function one(rel, lines, re, what, from = 0, to = lines.length) {
  const hits = [];
  for (let i = from; i < to; i++) {
    const m = lines[i].match(re);
    if (m) hits.push({ m, line: i + 1 });
  }
  if (hits.length !== 1) fail(`${what}: expected one line in ${rel}, found ${hits.length}`);
  return hits[0];
}
function num(text, what) {
  const n = Number(text);
  if (!Number.isFinite(n)) fail(`${what}: "${text}" is not a number`);
  return n;
}
function section(rel, lines, heading) {
  const start = lines.findIndex((l) => l.trim() === heading);
  if (start < 0) fail(`heading "${heading}" not found in ${rel}`);
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^#{1,6} /.test(lines[i])) { end = i; break; }
  }
  return { start, end };
}

export function readPlan() {
  const cfg = config();
  const values = {};
  const put = (name, value, file, line, unit) => {
    values[name] = { value, file, line, ...(unit ? { unit } : {}) };
  };

  // --- game-plan/BALANCE.md, section 6, On-screen caps -------------------------------------
  const balance = 'game-plan/BALANCE.md';
  const b = fileLines(balance);
  const caps = section(balance, b, '### On-screen caps');
  const rowName = { Phone: 'phone', iPad: 'ipad', Computer: 'computer' };
  for (const [label, key] of Object.entries(rowName)) {
    const hit = one(balance, b, new RegExp(`^\\|\\s*${label}\\s*\\|\\s*(\\d+)\\s*\\|\\s*(\\d+)\\s*\\|\\s*$`), `cap row ${label}`, caps.start, caps.end);
    put(`cap_${key}`, num(hit.m[1], `cap_${key}`), balance, hit.line);
    put(`cap_event_${key}`, num(hit.m[2], `cap_event_${key}`), balance, hit.line);
  }
  // The header must still name the settings the kit names (kit/05, Windows and text sizes).
  one(balance, b, /^\|\s*Device\s*\|.*`cap_phone`, `cap_ipad`, `cap_computer`.*\|.*`cap_event_\*`.*\|\s*$/, 'caps table header', caps.start, caps.end);
  // The row rule (LR515, point (i)), as this section words it.
  const rule = one(balance, b, /no touch, Computer; a touch window whose shorter side is (\d+) pt or more, iPad; any other, Phone\./, 'cap row rule', caps.start, caps.end);
  put('cap_row_ipad_min_short_side_pt', num(rule.m[1], 'cap row rule'), balance, rule.line, 'pt');
  values.cap_row_ipad_min_short_side_pt.note = 'Not a named setting of the plan: the number of the row rule (LR515, point (i)). The name is the scaffold\'s.';

  const settings11 = section(balance, b, '## 11. Every setting');
  const speed = one(balance, b, /^\|\s*`knight_ride_speed_L_s`\s*\|\s*([\d.]+)\s*\|/, 'knight_ride_speed_L_s', settings11.start, b.length);
  put('knight_ride_speed_L_s', num(speed.m[1], 'knight_ride_speed_L_s'), balance, speed.line, 'L/s');

  // --- game-plan/BALANCE-feel.md -----------------------------------------------------------
  const feel = 'game-plan/BALANCE-feel.md';
  const f = fileLines(feel);
  const s8 = section(feel, f, '## 8. Every setting in this file');
  for (const name of ['view_area_L2', 'view_min_aspect', 'view_max_aspect', 'sim_step_hz', 'frame_cap']) {
    const hit = one(feel, f, new RegExp(`^\\|\\s*\`${name}\`\\s*\\|\\s*([\\d.]+)\\s*\\|\\s*([^|]*?)\\s*\\|`), name, s8.start, s8.end);
    put(name, num(hit.m[1], name), feel, hit.line, hit.m[2]);
  }

  // The values of the plan's prose, under the data's names (pipeline/views.where.tsv), apart from `values`:
  // none is a named setting. The outer saturation of a controller's stick (row O3153, fault 49; the lead's
  // order of Dec 11, 2026, 11:57 AM MT): the number in code marks after "outer saturation", on the line
  // "Controller" that names the dead zone and says both sticks.
  const prose = {};
  const stick = one(feel, f, /^- \*\*Controller\*\*: radial scaled dead zone `gamepad_deadzone = [\d.]+` \(outer saturation `([\d.]+)`\) on both sticks;/, 'gamepad_outer_saturation');
  prose.gamepad_outer_saturation = { value: num(stick.m[1], 'gamepad_outer_saturation'), file: feel, line: stick.line };

  // The four reference shapes (section 1, the zoom rule's table): the size in px, the device
  // scale, and the knight's full sprite. A window of config/showcase.json is matched by its size.
  const zoom = section(feel, f, '### Dusk Knight zoom rule and start values (PROPOSAL, MEASURED in check_feel.py)');
  const shapes = [];
  for (let i = zoom.start; i < zoom.end; i++) {
    const m = f[i].match(/^\|\s*([^|(]+?)\s*\(`(\d+)x(\d+)`\s*@(\d+)x[^)]*\)\s*\|(.*)\|\s*$/);
    if (!m) continue;
    const cells = m[5].split('|').map((c) => c.trim());
    if (cells.length !== 8) fail(`${feel}:${i + 1}: the shape row has ${cells.length} cells, expected 8`);
    const vis = cells[1].match(/^([\d.]+) x ([\d.]+)$/);
    const knight = cells[7].match(/^(\d+) x (\d+)$/);
    if (!vis || !knight) fail(`${feel}:${i + 1}: the shape row is not in the expected form`);
    shapes.push({
      shape: m[1],
      widthPx: num(m[2]), heightPx: num(m[3]), deviceScale: num(m[4]),
      aspect: num(cells[0]), visibleWidthL: num(vis[1]), visibleHeightL: num(vis[2]),
      pxPerL: num(cells[4]), knightSpritePx: [num(knight[1]), num(knight[2])],
      // LR515, point (b): the computer's family is the only one with no touch.
      touch: !/^Computer\b/.test(m[1]),
      file: feel, line: i + 1,
    });
  }
  if (shapes.length !== 4) fail(`${feel}: expected four reference shapes in the zoom table, found ${shapes.length}`);
  const windows = {};
  for (const [key, w] of Object.entries(cfg.windows)) {
    if (key === 'note') continue;
    const s = shapes.find((x) => x.widthPx === w.width && x.heightPx === w.height);
    if (!s) fail(`window "${key}" (${w.width}x${w.height}) of config/showcase.json has no row in the zoom table of ${feel}`);
    windows[key] = s;
  }

  // Enemy classes (section 4): drawn length and body radius, for the size of the stand-in bodies.
  const bodies = section(feel, f, '### Enemy body and hurt circles per class (PROPOSAL, agreed with the behaviours designer and the boss designer)');
  const classes = {};
  for (let i = bodies.start; i < bodies.end; i++) {
    const m = f[i].match(/^\|\s*(Fodder|Light|Medium|Heavy|Elite)\s*\|\s*[\d.]+x\s*\|\s*([\d.]+)\s*\|\s*([\d.]+)\s*\|\s*([\d.]+)\s*\|/);
    if (m) classes[m[1]] = { drawnLengthL: num(m[2]), bodyRadiusL: num(m[3]), hurtRadiusL: num(m[4]), file: feel, line: i + 1 };
  }
  if (Object.keys(classes).length !== 5) fail(`${feel}: expected five regular enemy classes, found ${Object.keys(classes).length}`);

  return {
    note: 'Made by tools/plan-values.mjs from game-plan/. Not typed by hand. The lead swaps it for src/data/ when the pipeline lands.',
    planCommit: cfg.plan.commit,
    values,
    prose,
    windows,
    enemyClasses: classes,
  };
}

/** Whether a name of `values` is a named setting of the plan (the row rule's number is not one). */
export const isNamedSetting = (name) => !name.startsWith('cap_row_');

/**
 * Every way the values read here differ from src/data/: a named setting that src/data/settings.json
 * does not hold as one number, or holds with another number, a value of the prose that src/data/views.json
 * does not hold as one number under the same name, or holds with another number, and a plan commit that is
 * not the same.
 * @param {{ planCommit: string, values: Record<string, { value: number, file: string, line: number }>, prose?: Record<string, { value: number, file: string, line: number }> }} plan
 * @param {Record<string, { kind: string, value: unknown }>} settings src/data/settings.json
 * @param {{ planCommit: string }} manifest src/data/MANIFEST.json
 * @param {{ prose?: Record<string, { value?: unknown }> }} [views] src/data/views.json; a value of the prose with no views given is a fault
 */
export function againstData(plan, settings, manifest, views) {
  const faults = [];
  if (manifest.planCommit !== plan.planCommit) faults.push(`the plan commit is ${plan.planCommit} here and ${manifest.planCommit} in src/data/MANIFEST.json`);
  for (const [name, v] of Object.entries(plan.values)) {
    if (!isNamedSetting(name)) continue;
    const s = settings[name];
    if (!s) faults.push(`${name}: not a setting of src/data/settings.json (${v.file}:${v.line} gives ${v.value})`);
    else if (s.kind !== 'number' || typeof s.value !== 'number') faults.push(`${name}: not one number in src/data/settings.json (${v.file}:${v.line} gives ${v.value})`);
    else if (s.value !== v.value) faults.push(`${name}: ${v.value} at ${v.file}:${v.line}, ${s.value} in src/data/settings.json`);
  }
  for (const [name, v] of Object.entries(plan.prose ?? {})) {
    const p = views?.prose?.[name];
    if (!p) faults.push(`${name}: not a value of the prose of src/data/views.json (${v.file}:${v.line} gives ${v.value})`);
    else if (typeof p.value !== 'number') faults.push(`${name}: not one number in the prose of src/data/views.json (${v.file}:${v.line} gives ${v.value})`);
    else if (p.value !== v.value) faults.push(`${name}: ${v.value} at ${v.file}:${v.line}, ${p.value} in the prose of src/data/views.json`);
  }
  return faults;
}

const isMain = process.argv[1] && process.argv[1].endsWith('plan-values.mjs');
if (isMain) {
  const a = args();
  const plan = readPlan();
  const text = JSON.stringify(plan, null, 2) + '\n';
  let settings = null;
  let manifest = null;
  let views = null;
  try {
    settings = JSON.parse(readFileSync(at('src/data/settings.json'), 'utf8'));
    manifest = JSON.parse(readFileSync(at('src/data/MANIFEST.json'), 'utf8'));
    views = JSON.parse(readFileSync(at('src/data/views.json'), 'utf8'));
  } catch { fail('src/data/settings.json, src/data/views.json or src/data/MANIFEST.json cannot be read. Run: npm run data'); }
  const differ = againstData(plan, settings, manifest, views);
  if (differ.length) fail(`the plan lines and src/data/ differ:\n  ${differ.join('\n  ')}`);
  const named = Object.keys(plan.values).filter(isNamedSetting).length;
  if (a.check) {
    let committed = '';
    try { committed = readFileSync(at(OUT), 'utf8'); } catch { /* missing */ }
    if (committed !== text) fail(`${OUT} differs from the plan. Run: npm run plan`);
    const n = Object.keys(JSON.parse(text).values).length;
    console.log(`plan-values: ${OUT} equals the plan (${n} settings, 4 windows, 5 enemy classes, each with file and line)`);
    console.log(`plan-values: the ${named} named settings equal src/data/settings.json, and the plan commit equals src/data/MANIFEST.json`);
    const said = Object.keys(plan.prose);
    console.log(`plan-values: the ${said.length} value${said.length === 1 ? '' : 's'} of the prose (${said.join(', ')}) equal${said.length === 1 ? 's' : ''} src/data/views.json`);
  } else {
    writeFileSync(at(OUT), text);
    console.log(`plan-values: wrote ${OUT}`);
  }
}
