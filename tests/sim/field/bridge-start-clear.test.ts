// The clear start on the Bridge, over many seeds (game-plan/BALANCE-feel.md l.325: "Clear start radius:
// `prop_start_clear_L = 5.0 L` around the knight's spawn point contains zero solid props"; l.323, the
// Bridge's solids "placed near rails"). A solid of the Bridge stands at a rail, and of the three classes only
// a Long one that lies nearly across the bridge, in the cell of the start and near its middle, reaches into
// the clear start: a seed in a hundred or so. The few seeds of the bed (tests/sim/field/bridge.test.ts) hold
// none of them; found by the sweep of Dec 9, 2026: with the clear start not asked on the Bridge every test
// was green. No expected number is typed: each is a setting, a view of the data, or computed from them.
import { describe, expect, it, vi } from 'vitest';
import { levels, planTable, settingNumber } from '../../../src/data/index';
import { levelId, solidGap } from '../../../src/sim/contract/index';
import { BRIDGE } from '../../../src/sim/field/maps';
import { bridgeCell, cellId, longSize, solidsNear } from '../../../src/sim/field/solids';
import { fieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const WIDTH = settingNumber('bridge_width_L');
const GAP = settingNumber('prop_min_gap_L');
const START_CLEAR = settingNumber('prop_start_clear_L');
/** How many seeds are asked on each level: the test's own size, no number of the game. */
const SEEDS = 1 << (TWO * TWO * TWO + 1);

const SHAPES = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
const BRIDGE_LEVELS: number[] = SHAPES.rows.filter((r) => r[SHAPES.header.indexOf('Map shape')] === BRIDGE).map((r) => Number(r[SHAPES.header.indexOf('Level')]));

describe('the clear start on the Bridge, over many seeds (BALANCE-feel.md l.325, l.323)', () => {
  it('the bed: a Long solid that lies across the bridge at a rail reaches nearer the middle line than the clear start, so the clause can be asked; a round one never does', () => {
    const long = longSize();
    // Its edge the least gap from the rail's face, its whole length across: the inner end's distance from the middle line.
    expect(WIDTH / TWO - GAP - long.length).toBeLessThan(START_CLEAR);
    expect(WIDTH / TWO - GAP - TWO * settingNumber('prop_medium_radius_L')).toBeGreaterThanOrEqual(START_CLEAR);
    expect(BRIDGE_LEVELS.length).toBeGreaterThan(0);
  });

  it.each(BRIDGE_LEVELS)('level %d of the first land: on no seed does a solid stand with its edge within prop_start_clear_L of the start, and on some seed the cell of the start holds none for it', (level) => {
    let empty = 0;
    let held = 0;
    for (let seed = 1; seed <= SEEDS; seed++) {
      const f = fieldFixture({ level: levelId({ land: levels[0]!.number, level }) }, {}, seed);
      const len = bridgeCell(f.ctx);
      const near = solidsNear(f.state, f.ctx, { x: 0, y: 0 }, len + WIDTH);
      for (const s of near) {
        if (s.class === 'wall' || s.class === 'gate') continue;
        expect(solidGap(s.shape, 0, 0, 0)).toBeGreaterThanOrEqual(START_CLEAR);
      }
      if (near.some((s) => s.id === cellId(0, 0) && s.class !== 'wall' && s.class !== 'gate')) held += 1;
      else empty += 1;
    }
    // The bed holds: most seeds lay a solid in the cell of the start, and some lay none, which only the
    // clear start does (src/sim/field/solids.ts, solidOfBridgeCell).
    expect(held).toBeGreaterThan(empty);
    expect(empty).toBeGreaterThan(0);
  });
});
