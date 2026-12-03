// The stand-in for a value that src/data/ does not hold: the step by which the Quake's gap turns (card B3's
// Tell) and the helper cap of card G1, with the check outputs of the Quake's line that the tests read. Granted
// as a stand-in by the lead Dec 2, 2026, 6:28 PM MT. Nothing is typed here: each value is matched on its own
// line of game-plan/, the way tools/plan-values.mjs does, and written to src/sim/boss/kit-from-plan.json with
// its file and line. The kit cards' other numbers and the entry times of LR108, which this file read at
// first, come from the data's views now (kitCardNumber, kitCardDurationS, proseNumber).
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

  // Card B3, the Tell: the step by which the Quake's gap turns toward the rider (LR29).
  const bosses = 'game-plan/ENEMIES-bosses.md';
  take(whole(bosses, fileLines(bosses)), `the gap turns toward the rider in ${NUM} degree steps until it is in reach`, [
    ['breaker.quake.gap_turn_step_deg', 'deg'],
  ]);
  // Card G1, the When: the cap of the helpers a Giant Swarmer calls (the manager's ruling of Dec 2, 7:29 PM MT).
  take(whole(bosses, fileLines(bosses)), `^- When: any range; once per loop\\. Helpers: calls up to ${NUM} of its own regular kind \\(cap ${NUM}\\)`, [
    ['giant.warcry.helper_calls', 'bodies'],
    ['giant.warcry.helper_cap', 'bodies'],
  ]);
  // The same line's own check outputs, read by the tests only: where the gap counts from, and the reach.
  take(whole(bosses, fileLines(bosses)), `The gap counts as the way out from ${NUM} L from the Ogre's centre`, [
    ['breaker.quake.gap_from_L', 'L'],
  ]);
  take(whole(bosses, fileLines(bosses)), `out of reach \\(${NUM} L in ${NUM} s for this`, [
    ['breaker.quake.reach_L', 'L'],
    ['breaker.quake.reach_s', 's'],
  ]);

  return {
    note: 'Made by tests/sim/boss/plan-kit.ts from the lines of game-plan/ named here. Not typed by hand; a stand-in until src/data/ names the turn step of the Quake gap and the helper cap of card G1.',
    values,
  };
}

/** The file as it is written: keys in sorted order, so that the same plan gives the same bytes. */
export function kitFileText(kit: KitFromPlan): string {
  const sorted: Record<string, PlanValue> = {};
  for (const name of Object.keys(kit.values).sort()) sorted[name] = kit.values[name]!;
  return `${JSON.stringify({ note: kit.note, values: sorted }, null, 2)}\n`;
}
