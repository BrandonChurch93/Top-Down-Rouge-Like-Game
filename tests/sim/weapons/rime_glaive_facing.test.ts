// The Rime Glaive where the foe stands on the knight himself: "the glaive leaves on the facing"
// (src/sim/weapons/rime_glaive.ts, `loose`), and the facing is the direction last ridden, kept at a standstill
// (game-plan/GAME-PLAN-systems.md l.92: "Facing is the last direction ridden; he keeps it while standing
// still. Forward weapons use it. Each run starts facing right"). The weapons builder's row for the helper,
// Dec 5, 2026, 10:14 PM MT, beside his tests/sim/weapons/facing_turned.test.ts (the Longbow's rows there are
// the same case of the same rule: a weapon aimed at the nearest has no way to a foe on the knight but the
// facing).
// THE RULE HELD HERE: the knight stands, having last ridden along a direction, and one body stands on him.
// Every glaive of the attack is seen, on every tick, on the line through the knight along that direction and
// nowhere off it; the row's one glaive ahead of him alone, its out leg as long as the row's throw; evolved,
// the second glaive behind him, its out leg as long as its own throw (BALANCE-weapons.md l.537). The body on
// him is hit.
// RED FIRST on the src that read the side his picture shows (rider.facing): there the glaive left along the
// field's width whatever he last rode.
// The bed is weaponFixture's: the view of 1 by name (BED_VIEW, helper.ts); the one body stands on the knight,
// so no test here is about the view. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { checkRows, forward, ridden, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: none
// stands on vitest's own). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

/** What the rounding may leave, of a length in L: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
/** The field is watched for this many cooldowns of the row: the attack's wind-up, its out leg and its back leg lie inside them. */
const COOLDOWNS = 2;

const ID = 'rime_glaive';
const rows = checkRows(ID);
const first = rows[0]!;
const evolved = rows.at(-1)!;
const throwOf = (r: CheckRow): number => rowSetting('w_glaive_throw_L', r);
const secondThrow = settingNumber('w_glaive_second_throw_L_evolved');
/** How far a glaive of the row flies in one tick: the most its farthest seen place may fall short of its throw. */
const stepOf = (r: CheckRow): number => rowSetting('w_glaive_speed_L_s', r) * stepSeconds();

/** The directions ridden, each of length 1, as the rider keeps one. Null: a run's start, no direction laid. */
const unit = (x: number, y: number): Vec => ({ x: x / Math.hypot(x, y), y: y / Math.hypot(x, y) });
const WAYS: { name: string; d: Vec | null }[] = [
  { name: 'a run\'s start', d: null },
  { name: 'to the right', d: unit(1, 0) },
  { name: 'to the left', d: unit(-1, 0) },
  { name: 'along the height, one way', d: unit(0, 1) },
  { name: 'along the height, the other way', d: unit(0, -1) },
  { name: 'aslant', d: unit(1, 1) },
  { name: 'aslant, the other way', d: unit(-1, -1) },
];

interface Seen {
  /** The farthest a glaive was seen ahead of the knight along the direction, and behind him, in L. */
  ahead: number;
  behind: number;
  /** The farthest a glaive was seen off the line through the knight along the direction, in L. */
  off: number;
  /** The ticks a glaive was seen on. */
  shown: number;
  /** The hits the body on the knight took. */
  hits: number;
}

/** The knight stands, having last ridden along `d`, one body on him: where the glaives were seen. */
function thrown(r: CheckRow, d: Vec | null): Seen {
  const fx = weaponFixture(ID, r.rank, r.form);
  // A run starts facing right (SYS l.92): his way forward as the fixture lays it (helper.ts, `forward`), read
  // before he has ridden. The side his picture shows is the picture's and is not read.
  const way = d ?? { ...forward(fx) };
  if (d !== null) ridden(fx, d.x, d.y);
  const knight = { ...fx.state.rider.pos };
  const foe = still(fx, 0, 0);
  const seen: Seen = { ahead: 0, behind: 0, off: 0, shown: 0, hits: 0 };
  const ticks = fx.ctx.ticks(rowSetting('w_glaive_cooldown_s', r)) * COOLDOWNS;
  for (let i = 0; i < ticks; i++) {
    run(fx, 1);
    let any = false;
    for (const s of fx.state.shapes) {
      if (s.shape.kind !== 'circle') continue;
      any = true;
      const x = s.shape.x - knight.x;
      const y = s.shape.y - knight.y;
      const along = x * way.x + y * way.y;
      seen.ahead = Math.max(seen.ahead, along);
      seen.behind = Math.max(seen.behind, -along);
      seen.off = Math.max(seen.off, Math.abs(x * way.y - y * way.x));
    }
    if (any) seen.shown += 1;
  }
  seen.hits = fx.hits.filter((h) => h.enemyId === foe.id).length;
  return seen;
}

describe('the Rime Glaive, a foe on the knight himself: the glaive leaves on the direction last ridden', () => {
  it('the knight of the fixture has moved nowhere and its glaive is shown as a circle (the bed of the rows below)', () => {
    const seen = thrown(first, null);
    expect(seen.shown).toBeGreaterThan(0);
    expect(seen.hits).toBeGreaterThan(0);
    expect(stepOf(first)).toBeGreaterThan(0);
    expect(throwOf(first)).toBeGreaterThan(stepOf(first));
  });

  for (const way of WAYS) {
    it(`${first.label}, ridden ${way.name}: the one glaive flies out ahead of him on that line, its throw long, and is never seen off it or behind him`, () => {
      const seen = thrown(first, way.d);
      expect(seen.shown).toBeGreaterThan(0);
      expect(seen.off).toBeLessThan(ROUND * Math.max(1, throwOf(first)));
      expect(seen.behind).toBeLessThan(ROUND * Math.max(1, throwOf(first)));
      expect(seen.ahead).toBeGreaterThan(throwOf(first) - stepOf(first) - ROUND);
      expect(seen.ahead).toBeLessThan(throwOf(first) + ROUND * Math.max(1, throwOf(first)));
      expect(seen.hits).toBeGreaterThan(0);
    });

    it(`${evolved.label}, ridden ${way.name}: the first glaive ahead of him on that line, the second behind him on it, each its own throw long, none off the line`, () => {
      const seen = thrown(evolved, way.d);
      expect(seen.shown).toBeGreaterThan(0);
      expect(seen.off).toBeLessThan(ROUND * Math.max(1, throwOf(evolved), secondThrow));
      expect(seen.ahead).toBeGreaterThan(throwOf(evolved) - stepOf(evolved) - ROUND);
      expect(seen.ahead).toBeLessThan(throwOf(evolved) + ROUND * Math.max(1, throwOf(evolved)));
      expect(seen.behind).toBeGreaterThan(secondThrow - stepOf(evolved) - ROUND);
      expect(seen.behind).toBeLessThan(secondThrow + ROUND * Math.max(1, secondThrow));
      expect(seen.hits).toBeGreaterThan(0);
    });
  }
});
