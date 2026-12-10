// The sheet's cure of the pennants in a knot (src/world/effects/dev/banner.ts, pennantWith; the lead's order
// of Dec 5, 2026, 2:05 AM MT: "offer one cure on a sheet, nothing built") is the game's own pennant under
// other words: at the game's words it lays the game's parts, part for part, at rest, in the pulse, facing
// either way, on a body the rider cannot hit and under the mark's floor on the screen. So a sheet's "now"
// and "cure" differ by the words alone, and nothing of the cure is in the game.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { pennantWith } from '../../../src/world/effects/dev/banner';
import { PENNANT, RALLIED_LOOK, STATUS_KIND, rallyPennant } from '../../../src/world/effects/status';
import type { PennantFacts } from '../../../src/world/effects/status';
import type { WorldPainter } from '../../../src/contracts/world';

type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
/** Numbers of the test's own, in L and ticks: none of the game. */
const FACTS: PennantFacts = { iconL: 0.5, iconMinPt: 10, beatTicks: 30, waveRadiusL: 1, untargetableShare: 0.4, bigRadiusL: 0, pulseTicks: 12 };

function run(painter: WorldPainter, over: Partial<WorldItem>, now: number, pointL?: number): Part[] {
  const parts: Part[] = [];
  const sink = {
    now, pointL,
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number) => { parts.push({ shape, x, y, sx, sy, rot, colour, alpha }); },
    picture: () => { throw new Error('the pennant lays no picture of a pack'); },
  };
  painter({ kind: STATUS_KIND, id: 7, x: 3, y: -2, x2: 0, y2: 0, size: 0.4, size2: 0, angle: 0, arc: 0, facing: 1, look: RALLIED_LOOK, form: '', t: 0, value: 0, flags: 0, ...over } as unknown as WorldItem, sink as unknown as WorldSink);
  return parts;
}

const CASES: { name: string; over: Partial<WorldItem>; now: number; pointL?: number }[] = [
  { name: 'at rest', over: {}, now: 0 },
  { name: 'at rest, a beat on, another body', over: { id: 12 }, now: 41 },
  { name: 'facing the other way', over: { facing: -1 }, now: 17 },
  { name: 'in the pulse, early', over: { stateSince: 100 }, now: 102 },
  { name: 'in the pulse, late', over: { stateSince: 100, facing: -1 }, now: 110 },
  { name: 'on a body the rider cannot hit', over: { flags: 8 }, now: 5 },
  { name: 'under the mark\'s floor on the screen', over: {}, now: 5, pointL: 0.09 },
  { name: 'a body of no size', over: { size: 0 }, now: 5 },
];

describe('the sheet\'s pennant under words', () => {
  it.each(CASES)('at the game\'s words lays the game\'s parts, part for part: $name', ({ over, now, pointL }) => {
    const game = run(rallyPennant(FACTS), over, now, pointL);
    const sheet = run(pennantWith(PENNANT, FACTS), over, now, pointL);
    expect(sheet).toEqual(game);
    if (over.size !== 0) expect(game.length).toBeGreaterThan(0);
  });
  it('under other words lays another pennant: a shorter staff and a slimmer cloth are a shorter staff and a slimmer cloth', () => {
    const game = run(rallyPennant(FACTS), {}, 0);
    const cure = run(pennantWith({ ...PENNANT, staff: PENNANT.staff / 2, high: PENNANT.high / 2 }, FACTS), {}, 0);
    expect(cure).not.toEqual(game);
    const staff = (ps: Part[]): Part => ps.find((p) => p.shape === 'box')!;
    const tall = (ps: Part[]): number => Math.max(...ps.filter((p) => p.shape === 'tri').map((p) => p.sy));
    expect(staff(cure).sy).toBeLessThan(staff(game).sy);
    expect(tall(cure)).toBeCloseTo(tall(game) / 2, 9);
  });
});
