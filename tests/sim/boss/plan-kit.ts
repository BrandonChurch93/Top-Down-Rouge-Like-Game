// The stand-in for a data view that src/data/ does not hold yet (asked of the lead Dec 2, 2026, 6:27 PM MT;
// granted as a stand-in 6:28 PM MT): the kit cards' own numbers of game-plan/ENEMIES-bosses.md and the entry
// times of LR108. Nothing is typed here: every value is matched on its own line of game-plan/, the way
// tools/plan-values.mjs does, and written to src/sim/boss/kit-from-plan.json with its file and line.
//
// tests/sim/boss/kit-from-plan.test.ts fails when the committed file differs from the plan.
// To make the file again:  BOSS_KIT_WRITE=1 npx vitest run tests/sim/boss/kit-from-plan.test.ts
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT = join(import.meta.dirname, '..', '..', '..');
export const KIT_FILE = join(ROOT, 'src', 'sim', 'boss', 'kit-from-plan.json');

export interface PlanValue {
  value: number;
  unit: string;
  file: string;
  line: number;
}

export interface KitFromPlan {
  note: string;
  values: Record<string, PlanValue>;
}

/** A number as the plan writes it. */
const NUM = '(\\d+(?:\\.\\d+)?)';

interface Block {
  rel: string;
  lines: string[];
  from: number;
  to: number;
}

function fileLines(rel: string): string[] {
  return readFileSync(join(ROOT, rel), 'utf8').split('\n');
}

/** The lines from the one line that starts with `start` to the next line that starts with `**Card ` or a heading. */
function card(rel: string, lines: string[], start: string): Block {
  const hits = lines.map((l, i) => (l.startsWith(start) ? i : -1)).filter((i) => i >= 0);
  if (hits.length !== 1) throw new Error(`${rel}: expected one line starting "${start}", found ${hits.length}`);
  const from = hits[0]!;
  let to = lines.length;
  for (let i = from + 1; i < lines.length; i++) {
    if (lines[i]!.startsWith('**Card ') || /^#{1,6} /.test(lines[i]!) || lines[i]!.startsWith('**Stronger form')) {
      to = i;
      break;
    }
  }
  return { rel, lines, from, to };
}

/** The whole of a file as one block. */
function whole(rel: string, lines: string[]): Block {
  return { rel, lines, from: 0, to: lines.length };
}

/** Read the kit's numbers off the plan. Each pattern must match one line of its block and no more. */
export function readKitFromPlan(): KitFromPlan {
  const values: Record<string, PlanValue> = {};
  const take = (block: Block, pattern: string, names: [string, string][]): void => {
    const re = new RegExp(pattern);
    const hits: { m: RegExpMatchArray; line: number }[] = [];
    for (let i = block.from; i < block.to; i++) {
      const m = block.lines[i]!.match(re);
      if (m) hits.push({ m, line: i + 1 });
    }
    if (hits.length !== 1) throw new Error(`${block.rel}: expected one line matching /${pattern}/ for ${names.map((n) => n[0]).join(', ')}, found ${hits.length}`);
    names.forEach(([name, unit], k) => {
      const value = Number(hits[0]!.m[k + 1]);
      if (!Number.isFinite(value)) throw new Error(`${block.rel} l.${hits[0]!.line}: "${hits[0]!.m[k + 1]}" is no number (${name})`);
      if (values[name]) throw new Error(`${name} is read twice`);
      values[name] = { value, unit, file: block.rel, line: hits[0]!.line };
    });
  };

  const bosses = 'game-plan/ENEMIES-bosses.md';
  const b = fileLines(bosses);

  // The warning: the moment the field clears.
  take(whole(bosses, b), `At ${NUM} s: the field clears`, [['warning.clear_at_s', 's']]);
  // The shared rule: the thickness of a travelling band.
  take(whole(bosses, b), `Travelling bands are ${NUM} L thick unless the card says otherwise`, [['shared.band_L', 'L']]);

  // Card B1, Breaker Charge.
  const b1 = card(bosses, b, '**Card B1: Breaker Charge**');
  take(b1, `^- Recovery, ${NUM} s, if it stops short of the wall`, [['breaker.charge.recovery_s', 's']]);

  // Card B2, Overhead Smash.
  const b2 = card(bosses, b, '**Card B2: Overhead Smash**');
  take(b2, `^- Tell: Landing ring .* of radius ${NUM} L centred ${NUM} L in front of the Ogre, measured from the front edge`, [
    ['breaker.smash.radius_L', 'L'],
    ['breaker.smash.offset_L', 'L'],
  ]);
  take(b2, `^- Strike, ${NUM} s:`, [['breaker.smash.strike_s', 's']]);
  take(b2, `^- Recovery, ${NUM} s:`, [['breaker.smash.recovery_s', 's']]);

  // Card B3, Quake Stomp.
  const b3 = card(bosses, b, '**Card B3: Quake Stomp**');
  take(b3, `^- Strike, ${NUM} s: the foot drops; a band ${NUM} L thick grows from ${NUM} L to ${NUM} L in`, [
    ['breaker.quake.strike_s', 's'],
    ['breaker.quake.band_L', 'L'],
    ['breaker.quake.inner_L', 'L'],
    ['breaker.quake.outer_L', 'L'],
  ]);
  take(b3, `^- Recovery, ${NUM} s:`, [['breaker.quake.recovery_s', 's']]);

  // Card G1, Warcry Rally.
  const g1 = card(bosses, b, '**Card G1: Warcry Rally**');
  take(g1, `^- Tell: Shockwave ring .* from the giant, 0 to ${NUM} L, its band shown, filling ${NUM} s`, [
    ['giant.warcry.radius_L', 'L'],
    ['giant.warcry.tell_s', 's'],
  ]);
  take(g1, `^- Strike, ${NUM} s:`, [['giant.warcry.strike_s', 's']]);
  take(g1, `^- Recovery, ${NUM} s:`, [['giant.warcry.recovery_s', 's']]);

  // LR108: the length of the entry of a boss and of a giant.
  const rulings = 'game-plan/LEAD-RULINGS.md';
  const r = fileLines(rulings);
  take(whole(rulings, r), `^\\| LR108 \\|.* so a boss's four keys take ${NUM} s and a giant's three take ${NUM} s`, [
    ['boss.entry_s', 's'],
    ['giant.entry_s', 's'],
  ]);

  return {
    note: 'Made by tests/sim/boss/plan-kit.ts from the lines of game-plan/ named here. Not typed by hand; a stand-in until src/data/ holds a view of the kit cards.',
    values,
  };
}

/** The file as it is written: keys in sorted order, so that the same plan gives the same bytes. */
export function kitFileText(kit: KitFromPlan): string {
  const sorted: Record<string, PlanValue> = {};
  for (const name of Object.keys(kit.values).sort()) sorted[name] = kit.values[name]!;
  return `${JSON.stringify({ note: kit.note, values: sorted }, null, 2)}\n`;
}
