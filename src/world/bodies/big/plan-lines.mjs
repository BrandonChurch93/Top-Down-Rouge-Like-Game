#!/usr/bin/env node
// The numbers of the plan that the big bodies draw by and that src/data/ does not hold by name yet: a boss's
// death (game-plan/ENEMIES-bosses.md, "Times for the states no card times", the line Death). Nothing here is
// typed: every value is matched on its one line of game-plan/ and kept with the file and the line it stood on.
//   node src/world/bodies/big/plan-lines.mjs           writes src/world/bodies/big/plan-lines.json
//   node src/world/bodies/big/plan-lines.mjs --check   exit 1 when the kept file differs from the plan
// tests/world/bodies/big/plan.test.ts runs the same reading. When src/data/ names these (asked of the lead for
// kit/REQUESTS.md), this file and its JSON go. The way is /root/bodies_builder's (src/world/bodies/plan-lines.mjs).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const OUT = 'src/world/bodies/big/plan-lines.json';
const BOSSES = 'game-plan/ENEMIES-bosses.md';

/** name, file, the pattern of its one line, the unit. */
const READS = [
  ['boss_death_hitstop_s', BOSSES, /^- Death: after the ([\d.]+) s hitstop the \w+ keys take [\d.]+ s each of the [\d.]+ s fall and fade\./, 's'],
  ['boss_death_key_s', BOSSES, /^- Death: after the [\d.]+ s hitstop the \w+ keys take ([\d.]+) s each of the [\d.]+ s fall and fade\./, 's'],
  ['boss_death_fall_s', BOSSES, /^- Death: after the [\d.]+ s hitstop the \w+ keys take [\d.]+ s each of the ([\d.]+) s fall and fade\./, 's'],
];

export function read(root = ROOT) {
  const files = new Map();
  const values = {};
  for (const [name, file, re, unit] of READS) {
    if (!files.has(file)) files.set(file, readFileSync(join(root, file), 'utf8').split('\n'));
    const hits = [];
    files.get(file).forEach((line, i) => { const m = re.exec(line); if (m) hits.push({ m, line: i + 1 }); });
    if (hits.length !== 1) throw new Error(`plan-lines: ${name}: one line of ${file} must match, ${hits.length} do`);
    const value = Number(hits[0].m[1]);
    if (!Number.isFinite(value)) throw new Error(`plan-lines: ${name}: "${hits[0].m[1]}" is no number`);
    values[name] = { value, unit, file, line: hits[0].line };
  }
  return { note: 'MADE BY src/world/bodies/big/plan-lines.mjs from game-plan/. Never edit by hand.', values };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const made = JSON.stringify(read(), null, 1) + '\n';
  if (process.argv.includes('--check')) {
    const kept = readFileSync(join(ROOT, OUT), 'utf8');
    if (kept !== made) { console.error(`plan-lines --check: ${OUT} is not what the plan says now; run node src/world/bodies/big/plan-lines.mjs`); process.exit(1); }
    console.log(`plan-lines --check: ${OUT} is the plan's (${READS.length} values)`);
  } else { writeFileSync(join(ROOT, OUT), made); console.log(`plan-lines: ${OUT} written (${READS.length} values)`); }
}
