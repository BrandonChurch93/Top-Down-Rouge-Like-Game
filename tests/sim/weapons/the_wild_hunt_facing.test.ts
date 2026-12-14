// The Wild Hunt where the foe stands on the knight himself: "the arrow leaves on the facing"
// (src/sim/weapons/the_wild_hunt.ts, `loose`, the heading of an arrow whose target is at no distance), and the
// facing is the direction last ridden, kept at a standstill (game-plan/GAME-PLAN-systems.md l.92: "Facing is
// the last direction ridden; he keeps it while standing still. Forward weapons use it. Each run starts facing
// right"; ADDENDUM 036). The weapons builder's row for the helper, Dec 5, 2026, 10:58 PM MT, beside the
// Longbow's rows of tests/sim/weapons/facing_turned.test.ts and tests/sim/weapons/rime_glaive_facing.test.ts
// (the same case of the same rule: a weapon aimed at a foe has no way to a foe on the knight but the facing).
// THE RULE HELD HERE: the knight stands, having last ridden along a direction, and one body stands on him.
// Every arrow of the Hunt is seen, on every tick, on the line through the knight along that direction, ahead
// of him and never behind him or off the line, and flies its range out along it (the body is hit on the
// arrow's first stretch, after which the arrow homes on nothing and flies straight on: the_wild_hunt.ts,
// `fly`). The body on him is hit.
// RED on main's src/sim/weapons (054cb0ea), where the heading was the side his picture shows: every row but
// the start's and the one ridden to the right.
// The bed is weaponFixture's: the view of 1 by name (BED_VIEW, helper.ts); the one body stands on the knight,
// so no test here is about the view. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import { fusionRow, ridden, run, still, weaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: none
// stands on vitest's own). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

/** What the rounding may leave, of a length in L: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
/** The field is watched for this many of the volley's cooldowns: a volley's wind-up and its arrows' whole flight lie inside them. */
const COOLDOWNS = 2;

const ID = 'the_wild_hunt';
const r = fusionRow(ID);
const volleyS = settingNumber('f_wildhunt_arrow_cooldown_s');
const range = settingNumber('w_longbow_range_L');
// Row O3675: the Hunt's own pierce count; with it at 1 or more each arrow's hit says `pierces`, a dive's none.
const pierce = settingNumber('f_wildhunt_pierce');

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

/** "Each run starts facing right" (SYS l.92): the way forward where nothing was ridden yet. */
const START = unit(1, 0);

interface Seen {
  /** The farthest an arrow's end was seen ahead of the knight along the direction, and behind him, in L. */
  ahead: number;
  behind: number;
  /** The farthest an arrow's end was seen off the line through the knight along the direction, in L. */
  off: number;
  /** The arrows' stretches seen. */
  shown: number;
  /** The hits the body on the knight took. */
  hits: number;
  /** Of those, the hits that pierce: the arrows' (the_wild_hunt.ts, `fly`); a falcon's dive says none. */
  pierced: number;
}

/** The knight stands, having last ridden along `d`, one body on him: where the Hunt's arrows were seen. */
function loosed(d: Vec | null): Seen {
  const fx = weaponFixture(ID, r.rank, r.form);
  if (d !== null) ridden(fx, d.x, d.y);
  // At a run's start, where nothing was ridden, the way forward is to the right (SYS l.92).
  const way = d ?? START;
  const knight = { ...fx.state.rider.pos };
  const foe = still(fx, 0, 0);
  const seen: Seen = { ahead: 0, behind: 0, off: 0, shown: 0, hits: 0, pierced: 0 };
  const ticks = fx.ctx.ticks(volleyS) * COOLDOWNS;
  for (let i = 0; i < ticks; i++) {
    run(fx, 1);
    for (const s of fx.state.shapes) {
      // An arrow in flight is said as the stretch it flew on the tick (the_wild_hunt.ts, `fly`): a capsule.
      if (s.weapon !== ID || s.flight !== true || s.shape.kind !== 'capsule') continue;
      seen.shown += 1;
      for (const end of [{ x: s.shape.x0, y: s.shape.y0 }, { x: s.shape.x1, y: s.shape.y1 }]) {
        const x = end.x - knight.x;
        const y = end.y - knight.y;
        const along = x * way.x + y * way.y;
        seen.ahead = Math.max(seen.ahead, along);
        seen.behind = Math.max(seen.behind, -along);
        seen.off = Math.max(seen.off, Math.abs(x * way.y - y * way.x));
      }
    }
  }
  seen.hits = fx.hits.filter((h) => h.enemyId === foe.id).length;
  seen.pierced = fx.hits.filter((h) => h.enemyId === foe.id && h.pierces === true).length;
  return seen;
}

describe('the Wild Hunt, a foe on the knight himself: the arrows leave on the direction last ridden', () => {
  it('the bed of the rows below: the data holds a range for the arrow and a cooldown for the volley', () => {
    expect(range).toBeGreaterThan(0);
    expect(volleyS).toBeGreaterThan(0);
  });

  for (const way of WAYS) {
    it(`ridden ${way.name}: every arrow flies out ahead of him on that line, its range long, and is never seen off it or behind him`, () => {
      const seen = loosed(way.d);
      expect(seen.shown).toBeGreaterThan(0);
      expect(seen.off).toBeLessThan(ROUND * Math.max(1, range));
      expect(seen.behind).toBeLessThan(ROUND * Math.max(1, range));
      expect(Math.abs(seen.ahead - range)).toBeLessThan(ROUND * Math.max(1, range));
      expect(seen.hits).toBeGreaterThan(0);
    });

    // Row O3675: the count above holds the falcons' dives too, so it cannot tell an arrow that passes the body
    // on the knight from one that hits it. Here only the hits that pierce are counted: the arrows' own.
    it(`ridden ${way.name}: an arrow of the volley hits the body on him`, () => {
      expect(pierce).toBeGreaterThan(0);
      expect(loosed(way.d).pierced).toBeGreaterThan(0);
    });
  }
});
