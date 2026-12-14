// The two lines of the mount that take the facing (src/sim/weapons/mutation.ts), each held on a direction
// last ridden along the field's height and aslant (game-plan/GAME-PLAN-systems.md l.92: "Facing is the last
// direction ridden; he keeps it while standing still. Forward weapons use it"). The weapons builder's row for
// the helper, Dec 5, 2026, 10:14 PM MT, beside his tests/sim/weapons/facing_turned.test.ts.
//   - THE FROST LINE'S BREATH (mutation.ts, `frost`: the sector's `dir` is facingAngle; game-plan/
//     BALANCE-build.md, the Frost line's stages): the cone opens on the direction last ridden. Its shape points
//     that way; a body ahead of him on that direction takes the stage's Chill, a body behind him takes none.
//   - THE STORM LINE'S GALLOP (mutation.ts, `storm`: forward travel is along wayForward): a gallop along the
//     direction last ridden arms the Static Charge on any direction, along the height and aslant as along the
//     width: the bodies in the spark radius take Shock. A knight who stands lays none.
// RED on main's src (the two files of the facing, frame.ts and mutation.ts, as main 054cb0ea holds them): there
// the breath opened along the field's width and forward travel was counted along it, whatever he last rode.
// The directions are chosen so that each row is red there: along the height both ways, and aslant with a
// part against the side the fixture's picture shows.
// The bed is weaponFixture's: the view of 1 by name (BED_VIEW, helper.ts); every body stands within a line's
// own reach of the knight, so no test here is about the view. Every expected number is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, settingNumber, settings } from '../../../src/data/index';
import { stepSeconds, stubRider } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, RiderModule, Vec } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId, power } from '../../../src/sim/weapons/mutation';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { ridden, run, still, weaponFixture } from './helper';
import type { Form, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: none
// stands on vitest's own). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

/** What the rounding may leave, of an angle: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;

const cap = settingNumber('rank_cap');
const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
const weaponOfLine = (name: string) => pool.find((id) => factsOf(id)!.element.toLowerCase() === name)!;
const tuple = (name: string): number[] => {
  const v = (settings as Record<string, { value: unknown }>)[name]!.value;
  return Array.isArray(v) ? (v as number[]) : [v as number];
};

/** A rider module whose heal restores health, as the plan's: the stub heals nothing (mutation.test.ts, the same). */
const healing: RiderModule = {
  ...stubRider,
  heal(state, _ctx, amount) {
    const healed = Math.max(0, Math.min(amount, state.rider.maxHp - state.rider.hp));
    state.rider.hp += healed;
    return healed;
  },
};

/** The stages by their order: 1 carried at rank 1, 2 at the middle rank, 3 evolved (mutation.test.ts, the same). */
const AT: [number, Form][] = [[1, 'base'], [Math.ceil(cap / 2), 'base'], [cap, 'evolved']];
const STAGES = AT.map((_, i) => i + 1);

/** A run that carries the line's weapon at the rank and form of a stage: the build shows that line alone (mutation.test.ts, `line`). */
function line(name: string, stage: number): WeaponFixture {
  const [rank, form] = AT[stage - 1]!;
  const fx = weaponFixture(weaponOfLine(name), rank, form, { modules: { rider: healing } });
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.critChancePct = 0;
  expect(Object.entries(fx.state.build.mutation).map(([k, v]) => [k.toLowerCase(), v])).toEqual([[name, stage]]);
  return fx;
}

/** The directions ridden, each of length 1, as the rider keeps one. */
const unit = (x: number, y: number): Vec => ({ x: x / Math.hypot(x, y), y: y / Math.hypot(x, y) });
const WAYS: { name: string; d: Vec }[] = [
  { name: 'along the height, one way', d: unit(0, 1) },
  { name: 'along the height, the other way', d: unit(0, -1) },
  { name: 'aslant', d: unit(-1, 1) },
  { name: 'aslant, the other way', d: unit(-1, -1) },
];

/** The knight rides along `d` at the build's mount speed, and every body rides with him (helper.ts, rideStraight, on any direction). */
const rideAlong = (d: Vec) => (fx: Fixture): void => {
  const r = fx.state.rider;
  const step = fx.state.build.derived.mountSpeed * stepSeconds();
  r.prev = { ...r.pos };
  r.pos.x += d.x * step;
  r.pos.y += d.y * step;
  fx.state.view.x += d.x * step;
  fx.state.view.y += d.y * step;
  for (const e of fx.state.enemies) {
    e.prev = { ...e.pos };
    e.pos.x += d.x * step;
    e.pos.y += d.y * step;
  }
};

describe('the Frost line\'s breath opens on the direction last ridden', () => {
  const names = ['mutation_frost_frost_breath', 'mutation_frost_rime_horns', 'mutation_frost_winter_crown'];
  const chill = (e: Enemy): number => ((e.status['chill'] ?? []) as number[]).length;

  it('the bed: the data holds a tuple for every stage of the line', () => {
    expect(names.length).toBe(STAGES.length);
    for (const name of names) expect(tuple(name).length).toBeGreaterThan(0);
  });

  for (const stage of STAGES) {
    for (const way of WAYS) {
      it(`stage ${stage}, ridden ${way.name}: the cone points that way; a body ahead of him on it takes the stage's Chill, a body behind him none, and no damage`, () => {
        const [period, length, , stacks] = tuple(names[stage - 1]!);
        const fx = line('frost', stage);
        ridden(fx, way.d.x, way.d.y);
        const reach = length! * power(fx.state).G;
        // Elites, as the line's own test stands them: no body the stage's Freeze takes outright.
        const ahead = still(fx, (way.d.x * reach) / 2, (way.d.y * reach) / 2, 'elite');
        const behind = still(fx, (-way.d.x * reach) / 2, (-way.d.y * reach) / 2, 'elite');
        // What the line's own weapon lays is lifted before each tick: the breath's tick shows the breath's alone.
        const lift = (): void => { for (const e of fx.state.enemies) { delete e.status['chill']; delete e.status['frozenUntil']; delete e.status['freezeImmuneUntil']; } };
        let cone: { dir: number } | null = null;
        // The breath comes once a period: no longer than two of them is waited (a bound of the loop).
        const most = fx.ctx.ticks(period!) * (1 + 1);
        for (let i = 0; i < most && cone === null; i++) {
          lift();
          run(fx, 1);
          for (const s of fx.state.shapes) if (s.weapon === mutationId('frost') && s.shape.kind === 'sector') cone = { dir: s.shape.dir };
        }
        expect(cone).not.toBeNull();
        // The cone's way is the direction last ridden: the same angle round the circle.
        const turn = cone!.dir - Math.atan2(way.d.y, way.d.x);
        expect(Math.abs(Math.sin(turn / (1 + 1)))).toBeLessThan(ROUND);
        expect(chill(behind)).toBe(0);
        expect(behind.status['freezeImmuneUntil']).toBeUndefined();
        expect(fx.hits.filter((h) => h.weapon === mutationId('frost')).length).toBe(0);
        // Fewer stacks than a Freeze needs stand as stacks; as many are consumed by the Freeze. Which of the two the
        // stage's breath does is the data's to say (the tuple's stacks against status_chill_stacks_to_freeze), and
        // the Freeze is asked whichever it is: no arm waits on a move of the data (row O3743).
        const takes = stacks! >= settingNumber('status_chill_stacks_to_freeze');
        expect(ahead.status['freezeImmuneUntil'] !== undefined).toBe(takes);
        if (!takes) expect(chill(ahead)).toBeGreaterThanOrEqual(stacks!);
      });
    }

    // A MADE CASE (row O3743): as the data stands no stage's tuple holds as many stacks as a Freeze needs, so the
    // breath alone crosses the threshold on no stage. Here each body bears, before the breath's tick, the stacks the
    // stage lacks to a Freeze (the two figures of the data, by name): the one the breath reaches is taken by the
    // Freeze, the one it does not reach keeps what it bore.
    it(`stage ${stage}: a body ahead that bears the stacks the stage lacks to a Freeze is taken by the Freeze at the breath; a body behind that bears the same is not`, () => {
      const [period, length, , stacks] = tuple(names[stage - 1]!);
      const way = WAYS[0]!;
      const lacking = Math.max(0, settingNumber('status_chill_stacks_to_freeze') - stacks!);
      const fx = line('frost', stage);
      ridden(fx, way.d.x, way.d.y);
      const reach = length! * power(fx.state).G;
      const ahead = still(fx, (way.d.x * reach) / 2, (way.d.y * reach) / 2, 'elite');
      const behind = still(fx, (-way.d.x * reach) / 2, (-way.d.y * reach) / 2, 'elite');
      // Before each tick every body bears the lacking stacks alone, each live past the test's end (the greatest
      // whole number, no number of the game): what the line's own weapon lays is lifted with the rest.
      const bear = (): void => {
        for (const e of fx.state.enemies) {
          delete e.status['chillShare']; delete e.status['frozenUntil']; delete e.status['freezeImmuneUntil'];
          e.status['chill'] = Array.from({ length: lacking }, () => Number.MAX_SAFE_INTEGER);
        }
      };
      let breathed = false;
      // The breath comes once a period: no longer than two of them is waited (a bound of the loop).
      const most = fx.ctx.ticks(period!) * (1 + 1);
      for (let i = 0; i < most && !breathed; i++) {
        bear();
        run(fx, 1);
        breathed = fx.state.shapes.some((s) => s.weapon === mutationId('frost') && s.shape.kind === 'sector');
      }
      expect(breathed).toBe(true);
      // Ahead: the breath's stacks crossed the threshold, and all were consumed by the Freeze.
      expect(ahead.status['freezeImmuneUntil']).toBeDefined();
      expect(chill(ahead)).toBe(0);
      // Behind: no breath reached it; what it bore stands and no Freeze took it.
      expect(chill(behind)).toBe(lacking);
      expect(behind.status['freezeImmuneUntil']).toBeUndefined();
    });
  }
});

describe('the Storm line\'s gallop is forward travel along the direction last ridden', () => {
  const [, gallopS, sparkRadius] = tuple('mutation_storm_static_charge');

  for (const way of WAYS) {
    it(`stage 1, a gallop ${way.name}: the Static Charge is armed and a body in the spark radius takes Shock, with no damage; the same knight standing lays none`, () => {
      const fx = line('storm', 1);
      ridden(fx, way.d.x, way.d.y);
      // Beside his way, half the spark radius off: it rides with him.
      const beside = (f: WeaponFixture): Enemy => still(f, (-way.d.y * sparkRadius! * power(f.state).G) / 2, (way.d.x * sparkRadius! * power(f.state).G) / 2);
      const foe = beside(fx);
      run(fx, fx.ctx.ticks(gallopS!) + (1 + 1), rideAlong(way.d));
      expect(foe.status['shock']).toBeDefined();
      expect(fx.hits.filter((h) => h.weapon === mutationId('storm')).length).toBe(0);
      const standing = line('storm', 1);
      ridden(standing, way.d.x, way.d.y);
      const other = beside(standing);
      run(standing, standing.ctx.ticks(gallopS!) + (1 + 1));
      expect(other.status['shock']).toBeUndefined();
    });
  }
});
