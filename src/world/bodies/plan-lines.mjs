#!/usr/bin/env node
// The numbers of the plan that the bodies draw by and that src/data/ does not hold by name yet: the rule of a
// tell's keys and of a hold (game-plan/ENEMIES-animation.md, sections 4 and 5) and the outline pair and the
// contact shadow (game-plan/BALANCE-feel.md, Mounted rider edge and contact shadow; LR323), and the elite rim
// (game-plan/LEAD-RULINGS.md, LR175, which words LR70's rim as LR202 draws it) and the veteran ring (LR202), and the colour of
// ice on a body (game-plan/GAME-PLAN-settings.md, the body test). Nothing here is
// typed: every value is matched on its one line of game-plan/ and kept with the file and the line it stood on.
//   node src/world/bodies/plan-lines.mjs           writes src/world/bodies/plan-lines.json
//   node src/world/bodies/plan-lines.mjs --check   exit 1 when the kept file differs from the plan
// tests/world/bodies/plan-lines.test.ts runs the same reading. When src/data/ names these (asked of the lead
// for kit/REQUESTS.md), this file and its JSON go.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const OUT = 'src/world/bodies/plan-lines.json';
const ANIMATION = 'game-plan/ENEMIES-animation.md';
const FEEL = 'game-plan/BALANCE-feel.md';
const RULINGS = 'game-plan/LEAD-RULINGS.md';
const SETTINGS = 'game-plan/GAME-PLAN-settings.md';
const LORDS = 'game-plan/ENEMIES-lords.md';
const BEHAVIOURS = 'game-plan/ENEMIES-behaviours.md';
/** The Crow Sweep's own count of keys (its card's `Frames to draw`: the clip table's columns name no event's flock). */
const SWEEP_KEYS = /\*\*Frames to draw\*\*: (\d+) \/ (\d+) \/ (\d+) flock key poses/;
/** LR175's sentence of the elite rim: its two lines, and the two proofs it was drawn on, each the px of a body of the Elite's length. */
const RIM = /use the LR70 elite rim as LR202 draws it by code: a (\d+) px gold `(#[0-9A-Fa-f]{6})` line round the body with a (\d+) px dark `(#[0-9A-Fa-f]{6})` line outside it\. The two proofs measure (\d+) desktop and (\d+) upright phone px before the rim/;

/** LR202's sentence of the veteran ring: its two lines, in device px on the upright phone, and that phone's width in px. */
const RING = /a second ring drawn by code: (\d+) px bone-white (#[0-9A-Fa-f]{6}) plus (\d+) px dark (#[0-9A-Fa-f]{6}), in device px on the upright phone \(.*on other screens multiply by screen width over (\d+) and round up to a whole device px/;

/** name, file, the pattern of its one line, the unit; a text value where `text` is true; which group of the pattern (the first where none is named). */
const READS = [
  ['tell_keys_min', ANIMATION, /Number of keys n = max\((\d+), ceil\(T \/ [\d.]+\)\)/, 'keys'],
  ['tell_key_every_s', ANIMATION, /Number of keys n = max\(\d+, ceil\(T \/ ([\d.]+)\)\)/, 's'],
  ['tell_last_key_share', ANIMATION, /is reached at ([\d.]+) T and held to T/, 'share'],
  ['hold_still_max_s', ANIMATION, /No painted picture stands still longer than ([\d.]+) s/, 's'],
  ['hold_shift_min_px', ANIMATION, /No painted picture stands still longer than .* shifts by (\d+) device px or more/, 'px'],
  ['edge_dark_rgb', FEEL, /\*\*Dark edge:\*\* neutral sRGB `(#[0-9A-Fa-f]{6})`/, 'rgb', true],
  ['edge_dark_L', FEEL, /\*\*Dark edge:\*\* neutral sRGB `#[0-9A-Fa-f]{6}`, nominal `([\d.]+) L` across/, 'L'],
  ['edge_dark_inside_L', FEEL, /\*\*Dark edge:\*\* .* one strip `([\d.]+) L` inside the 50%-alpha contour/, 'L'],
  ['edge_dark_outside_max_L', FEEL, /\*\*Dark edge:\*\* .* no more than `([\d.]+) L` outside/, 'L'],
  ['edge_contour_alpha_pct', FEEL, /\*\*Dark edge:\*\* .* inside the (\d+)%-alpha contour/, '%'],
  ['edge_ivory_rgb', FEEL, /neutral ivory companion `(#[0-9A-Fa-f]{6})`, `[\d.]+ L` \(1 px\) just inward of the dark edge/, 'rgb', true],
  ['edge_ivory_L', FEEL, /neutral ivory companion `#[0-9A-Fa-f]{6}`, `([\d.]+) L` \(1 px\) just inward of the dark edge/, 'L'],
  ['contact_shadow_rgb', FEEL, /\*\*Contact shadow:\*\* neutral sRGB `(#[0-9A-Fa-f]{6})`/, 'rgb', true],
  ['contact_shadow_w_L', FEEL, /\*\*Contact shadow:\*\* .* ellipse `([\d.]+) L × [\d.]+ L`/, 'L'],
  ['contact_shadow_h_L', FEEL, /\*\*Contact shadow:\*\* .* ellipse `[\d.]+ L × ([\d.]+) L`/, 'L'],
  ['contact_shadow_alpha_pct', FEEL, /\*\*Contact shadow:\*\* .* opacity up to (\d+)%/, '%'],
  ['contact_shadow_feather_L', FEEL, /\*\*Contact shadow:\*\* .* feathering to zero over `([\d.]+) L` on the short axis/, 'L'],
  ['elite_rim_gold_px', RULINGS, RIM, 'px', false, 1],
  ['elite_rim_gold_rgb', RULINGS, RIM, 'rgb', true, 2],
  ['elite_rim_dark_px', RULINGS, RIM, 'px', false, 3],
  ['elite_rim_dark_rgb', RULINGS, RIM, 'rgb', true, 4],
  ['elite_rim_proof_desktop_px', RULINGS, RIM, 'px', false, 5],
  ['elite_rim_proof_phone_px', RULINGS, RIM, 'px', false, 6],
  ['veteran_ring_light_px', RULINGS, RING, 'px', false, 1],
  ['veteran_ring_light_rgb', RULINGS, RING, 'rgb', true, 2],
  ['veteran_ring_dark_px', RULINGS, RING, 'px', false, 3],
  ['veteran_ring_dark_rgb', RULINGS, RING, 'rgb', true, 4],
  ['veteran_ring_phone_width_px', RULINGS, RING, 'px', false, 5],
  // the level a veteran is from is the data's own setting `elite_veteran_from_level` (O173): plan.ts reads it there
  // the one colour the plan itself names for ice on a body (the body test's sentence of the alternate palettes)
  ['ice_rgb', SETTINGS, /their bright motion colours \(`(#[0-9A-Fa-f]{6})`, `#[0-9A-Fa-f]{6}`\) sit on ice and sand bodies by design/, 'rgb', true],
  // a lord's keys in time (ENEMIES-lords.md, Phases; End states; Card settings and key poses): lord.ts
  ['lord_gate_key_every_s', LORDS, /Use the three per-gate keys below at 0\.00, ([\d.]+) and [\d.]+ s/, 's'],
  ['lord_death_key_every_s', LORDS, /play its six death keys at 0\.00, ([\d.]+), /, 's'],
  ['lord_recovery_key_2_pct', LORDS, /For plain use keys at 0%, (\d+)% and \d+% of its duration/, '%'],
  ['lord_recovery_key_3_pct', LORDS, /For plain use keys at 0%, \d+% and (\d+)% of its duration/, '%'],
  ['lord_open_key_2_pct', LORDS, /breathe through its second key at (\d+)%, and pick up toward guard at \d+%/, '%'],
  ['lord_open_guard_pct', LORDS, /breathe through its second key at \d+%, and pick up toward guard at (\d+)%/, '%'],
  ['enemy_contact_shadow_w_L', FEEL, /apply the same neutral dark edge .* soft contact shadow \(([\d.]+) L × [\d.]+ L, up to \d+%, [\d.]+ L feather\) in code/, 'L'],
  // the keys of a sweep's flock (ENEMIES-behaviours.md, Crow Sweep, Frames to draw): clip.ts, sweepClipsOf
  ['crow_sweep_tell_keys', BEHAVIOURS, SWEEP_KEYS, 'keys', false, 1],
  ['crow_sweep_strike_keys', BEHAVIOURS, SWEEP_KEYS, 'keys', false, 2],
  ['crow_sweep_recovery_keys', BEHAVIOURS, SWEEP_KEYS, 'keys', false, 3],
];

export function read(root = ROOT) {
  const files = new Map();
  const values = {};
  for (const [name, file, re, unit, text, group = 1] of READS) {
    if (!files.has(file)) files.set(file, readFileSync(join(root, file), 'utf8').split('\n'));
    const hits = [];
    files.get(file).forEach((line, i) => { const m = re.exec(line); if (m) hits.push({ m, line: i + 1 }); });
    if (hits.length !== 1) throw new Error(`plan-lines: ${name}: one line of ${file} must match, ${hits.length} do`);
    const raw = hits[0].m[group];
    const value = text ? raw : Number(raw);
    if (!text && !Number.isFinite(value)) throw new Error(`plan-lines: ${name}: "${raw}" is no number`);
    values[name] = { value, unit, file, line: hits[0].line };
  }
  return { note: 'MADE BY src/world/bodies/plan-lines.mjs from game-plan/. Never edit by hand.', values };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const made = JSON.stringify(read(), null, 1) + '\n';
  if (process.argv.includes('--check')) {
    const kept = readFileSync(join(ROOT, OUT), 'utf8');
    if (kept !== made) { console.error(`plan-lines --check: ${OUT} is not what the plan says now; run node src/world/bodies/plan-lines.mjs`); process.exit(1); }
    console.log(`plan-lines --check: ${OUT} is the plan's (${READS.length} values)`);
  } else { writeFileSync(join(ROOT, OUT), made); console.log(`plan-lines: ${OUT} written (${READS.length} values)`); }
}
