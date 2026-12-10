// The way a rush's lane is told: the plan's way A, travelling chevrons, or not. The one read of this folder
// that is by a card's WORDS and not by a view of the data: no view names a lane's FX code, and the code is no
// number of the game. ./reads.ts keeps to the views (tests/sim/enemies/elites/reads.test.ts holds it there).
import { enemyCards, planTable } from '../../../data/index';

/** The header of the plan's table of the two FX6 ways, and the words of way A in it (ENEMIES-behaviours.md l.46, l.48). */
const WAY_HEADER = 'FX6 way';
const WAY_A = 'travelling chevrons';
let wayA: readonly string[] | null = null;

/**
 * The FX codes the plan gives way A of a lane (ENEMIES-behaviours.md l.48: "Charge or Stampede lane | A:
 * travelling chevrons, FX6-2/4"): the codes of the row whose way names the travelling chevrons, "FX6-2/4" read
 * as FX6-2 and FX6-4. The module reads the same row the same way for a regular's lane (../bodies.ts,
 * `wayACodes`), which a hand may not import (../frame.ts).
 */
function wayACodes(): readonly string[] {
  if (wayA) return wayA;
  const table = planTable('ENEMIES-behaviours').tables.find((t) => t.header.includes(WAY_HEADER));
  const col = table ? table.header.indexOf(WAY_HEADER) : -1;
  const cell = table?.rows.find((r) => r[col]?.includes(WAY_A))?.[col];
  const found = cell === undefined ? null : /(FX\d+)-(\d+(?:\/\d+)*)/.exec(cell);
  if (!found) throw new Error(`The plan's table of the FX6 ways names no code for "${WAY_A}"`);
  return (wayA = found[2]!.split('/').map((n) => `${found[1]}-${n}`));
}

/**
 * True when the line that gives a card its lane gives it a code of the plan's way A, travelling chevrons (the
 * lead's order of Dec 6, 2026, 3:04 AM MT: "where the plan's line gives the card FX6-2 it prints 'chevrons' as
 * the Houndmaster's lash does"; the contract's T50, ../../contract/types.ts, DANGER_MARK_KINDS: "Its maker
 * writes it in place of 'lane', on the lanes the plan gives way A alone"). `field`: the card's Tell for the
 * lanes the card itself lays (l.109 "Three separate Charge lanes FX6-2", l.440 "Single long crimson Charge
 * lane FX6-2"), its Changes for the lane its veteran trim adds (l.115 "a fourth 2.40 L by 0.65 L FX6-2
 * lunge"; l.247 "a fresh 0.90 s FX6-3 lane": way B, no chevrons).
 * PICK (no view of the data names a lane's FX code; ENEMIES-behaviours.md l.48 names way A by its codes): the
 * code is found among the words of the card's field, as the module finds a regular's (../bodies.ts,
 * `laneWay`), so no card's name is typed here. To undo: return false, and every rush prints 'lane'.
 */
export function eliteLaneChevrons(heading: string, field: 'Tell' | 'Changes' = 'Tell'): boolean {
  const card = enemyCards.find((c) => c.heading === heading);
  if (!card) throw new Error(`The data holds no card "${heading}"`);
  const named = (card.fields[field]?.raw ?? '').split(/[^A-Za-z0-9-]+/);
  return wayACodes().some((code) => named.includes(code));
}
