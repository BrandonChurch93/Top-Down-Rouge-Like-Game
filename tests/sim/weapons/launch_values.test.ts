// A SHOT IN FLIGHT KEEPS WHAT IT TOOK AT ITS LAUNCH (game-plan/BALANCE-build.md l.30: "A rank change updates
// derived stats immediately. Active projectile hit, speed and shape values snapshot at launch"; the lead's
// ruling of Dec 9, 2026, 6:26 PM MT on the weapons builder's finding F-b: "hit, speed and form of a shot in
// flight are taken at the launch").
//
// THE RULE HELD HERE, for every weapon that lists a shape with the contract's `flight` (SHOTS: WeaponShape.flight,
// "a shot in flight"), at its first row and its last:
//   (1) hit, the build's part: the build's Damage doubled by hand while the first shot flies; that shot's hit is
//       the hit of a ride where nothing was laid, and the hit of a shot that left after is the doubled one;
//   (2) hit, the row's part: the slot laid to another row by hand while the first shot flies; that shot's hit is
//       the hit of the row it left under, and the hit of a shot that left after is the other row's;
//   (3) speed: the build's Projectile speed doubled by hand while the first shot flies; the shot is listed at the
//       same places, tick for tick, as in a ride where nothing was laid;
//   (4) shape: the build's Area doubled by hand while the first shot flies; the shot is listed as wide, tick for
//       tick, as in a ride where nothing was laid;
//   (5) hit, what it leaves: the slot laid to another row while the first shot flies; the body's `status` after
//       that shot's hit is the one the row it left under leaves (ROW_STATUS: the files whose rows differ in it);
//   (6) hit, the row's bonus on a big body (longbow.ts, `big_bonus`): as (2), the body of a big form;
//   (7) hit, the burst of a shot (cinder_hatchets.ts, `burst`): the slot laid from a row with no burst to the
//       row with one while the first shots fly; the area hits on the body, while a shot that left before the
//       hand is listed, are those of the row they left under;
//   (8) the burst's hit under the build's Damage doubled and (9) its circle under the build's Area doubled,
//       the first shots in flight: as in a ride where nothing was laid.
//
// WHOSE A HIT IS: EnemyHit.from of a shot's hit is the shot's place as its stretch of that tick began
// (src/sim/contract/modules.ts, `from`: "that body's place at the hit"; longbow.ts, cinder_hatchets.ts,
// rime_glaive.ts, rune_stones.ts, the_wild_hunt.ts: `from`), which is the end of the shape it listed the tick
// before. A hit is a shot's when its `from` is that place; a hit of a return, a dive or a burst is no shot's.
//
// Every expected number is the number of another ride of the same bed (a ride where nothing is laid, or a ride
// under the other row), or that number doubled (TWICE: exact in the machine's numbers). No number of the game
// is typed. The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); no test here reads
// the view. Every loop stands under helper.ts's `bound`.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { AnyShape, Enemy, WeaponShape } from '../../../src/sim/contract/index';
import { bound, checkRows, forward, fusionRow, liftMarks, run, still, weaponFixture } from './helper';
import type { CheckRow, Landed, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The gain a test lays by hand: a doubling, exact in the machine's numbers. The test's own. */
const TWICE = 2;
/** A share of a length. The test's own. */
const HALF = 1 / 2;
/** A big form of a body (frame.ts, isBig) and a form that is none. */
const BIG: Enemy['form'] = 'elite';
const SMALL: Enemy['form'] = 'regular';

interface Shot { id: string; rows: CheckRow[] }
/** The weapons that list a shape with `flight`, each at its first row and its last; a fusion at its one row. */
const SHOTS: Shot[] = [
  ...['longbow', 'cinder_hatchets', 'rime_glaive', 'rune_stones'].map((id) => ({ id, rows: [checkRows(id)[0]!, checkRows(id).at(-1)!] })),
  { id: 'the_wild_hunt', rows: [fusionRow('the_wild_hunt')] },
];
/** The files whose first row and last leave another `status` on a body (each test holds that premise itself). */
const ROW_STATUS = ['longbow', 'cinder_hatchets'];
/** The file whose last row holds a bonus on a big body, and the file whose last row alone holds a burst. */
const BIG_BONUS = 'longbow';
const BURSTS = 'cinder_hatchets';

/** The shapes in flight of a weapon on the tick just run. */
const flights = (fx: WeaponFixture, id: string): WeaponShape[] => fx.state.shapes.filter((s) => s.weapon === id && s.flight === true);
/** Where a listed shot stands at its tick's end. */
const end = (s: AnyShape): { x: number; y: number } => (s.kind === 'capsule' ? { x: s.x1, y: s.y1 } : s.kind === 'circle' ? { x: s.x, y: s.y } : { x: Number.NaN, y: Number.NaN });

/** One ride. */
interface Flown {
  /** The tick the hand was laid before. */
  laidAt: number;
  /** The first shot's hit on the body, and the first hit on it of a shot that left after the hand. */
  first: Landed; later: Landed;
  /** The first shot as listed, from the tick before the hand to its hit. */
  path: AnyShape[];
  /** The body's `status` after the tick of the first shot's hit. */
  left: string;
  /** While a shot that left before the hand is listed: the area hits on the body (tick, amount), and the radii of the weapon's circles that are no shot. */
  bursts: number[][]; rings: number[];
}

/**
 * A wide still body ahead of the knight, half the reach of an aim away and half that wide, so that a shot of
 * any way of a fan meets it. The first shot's first tick in flight is waited for; `lay` is then called once;
 * the ride goes on until a shot that left after the hand has hit the body and no shot that left before it is
 * listed.
 */
function ride(id: string, row: CheckRow, lay: (fx: WeaponFixture) => void, form: Enemy['form'] = SMALL): Flown {
  const fx = weaponFixture(id, row.rank, row.form);
  const far = settingNumber('aim_reach_nearest_L') * HALF;
  const way = forward(fx);
  const body: Enemy = still(fx, way.x * far, way.y * far, form);
  body.hurtRadius = far * HALF;
  const within = bound(fx);
  while (flights(fx, id).length === 0 && within()) run(fx, 1, liftMarks);
  const shot = flights(fx, id)[0]!.id;
  expect(fx.hits.filter((h) => h.enemyId === body.id).length, `${id}: no hit before the hand is laid`).toBe(0);
  lay(fx);
  const laidAt = fx.state.clock.tick;
  const out: Partial<Flown> & Pick<Flown, 'path' | 'bursts' | 'rings'> = { laidAt, path: [flights(fx, id)[0]!.shape], bursts: [], rings: [] };
  let old = true;
  while ((old || out.later === undefined) && within()) {
    const was = flights(fx, id).map((s) => ({ id: s.id, from: s.from, ...end(s.shape) }));
    const sent = fx.hits.length;
    run(fx, 1, liftMarks);
    const now = flights(fx, id);
    old = now.some((s) => s.from < laidAt);
    const mine = now.find((s) => s.id === shot);
    if (out.first === undefined && mine !== undefined) out.path.push(mine.shape);
    for (const h of fx.hits.slice(sent)) {
      if (h.enemyId !== body.id || h.weapon !== id) continue;
      const by = was.find((s) => h.from !== undefined && s.x === h.from.x && s.y === h.from.y);
      if (by !== undefined && by.id === shot && out.first === undefined) out.first = h;
      if (by !== undefined && by.from >= laidAt && out.later === undefined) out.later = h;
      if (h.kind === 'area' && old) out.bursts.push([h.tick, h.amount]);
    }
    if (out.first !== undefined && out.left === undefined) out.left = JSON.stringify(body.status);
    if (old) for (const s of fx.state.shapes) if (s.weapon === id && s.flight !== true && s.shape.kind === 'circle') out.rings.push(s.shape.r);
  }
  expect([out.first !== undefined, out.later !== undefined], `${id}: the first shot and a later one both hit the body`).toEqual([true, true]);
  return out as Flown;
}

const none = (): void => undefined;
const widths = (path: AnyShape[]): number[] => path.map((s) => (s.kind === 'circle' || s.kind === 'capsule' ? s.r : Number.NaN));
const places = (path: AnyShape[]): number[][] => path.map((s) => (s.kind === 'capsule' ? [s.x0, s.y0, s.x1, s.y1] : s.kind === 'circle' ? [s.x, s.y] : []));
const damage = (fx: WeaponFixture): void => { fx.state.build.derived.damageMult *= TWICE; };
const area = (fx: WeaponFixture): void => { fx.state.build.derived.areaMult *= TWICE; };
const speed = (fx: WeaponFixture): void => { fx.state.build.derived.flightSpeedMult *= TWICE; };
const toRow = (r: CheckRow) => (fx: WeaponFixture): void => {
  fx.slot.rank = r.rank;
  fx.slot.form = r.form;
};

describe('a shot in flight keeps the hit, the speed and the shape it took at its launch (BALANCE-build.md l.30)', () => {
  for (const shot of SHOTS) {
    for (const row of shot.rows) {
      const at = `${shot.id}, ${row.label}`;

      it(`${at}: (1) the build's Damage doubled by hand while the first shot flies: its hit is the hit of a ride with nothing laid; a shot that left after hits twice that`, () => {
        const plain = ride(shot.id, row, none);
        const laid = ride(shot.id, row, damage);
        // The premise: the hit lands after the hand was laid, on the same tick in both rides.
        expect([laid.first.tick >= laid.laidAt, laid.first.tick]).toEqual([true, plain.first.tick]);
        expect(laid.first.amount).toBe(plain.first.amount);
        expect(laid.later.amount).toBe(plain.later.amount * TWICE);
      });

      it(`${at}: (3) the build's Projectile speed doubled by hand while the first shot flies: it is listed at the same places, tick for tick, as in a ride with nothing laid`, () => {
        const plain = ride(shot.id, row, none);
        const laid = ride(shot.id, row, speed);
        expect(plain.path.length).toBeGreaterThan(1);
        expect(places(laid.path)).toEqual(places(plain.path));
      });

      it(`${at}: (4) the build's Area doubled by hand while the first shot flies: it is listed as wide, tick for tick, as in a ride with nothing laid`, () => {
        const plain = ride(shot.id, row, none);
        const laid = ride(shot.id, row, area);
        expect(plain.path.length).toBeGreaterThan(1);
        expect(widths(plain.path).every((w) => w > 0)).toBe(true);
        expect(widths(laid.path)).toEqual(widths(plain.path));
      });
    }

    if (shot.rows.length > 1) {
      const [low, high] = [shot.rows[0]!, shot.rows.at(-1)!];
      const rows = `the slot laid from ${low.label} to ${high.label} by hand while the first shot flies`;

      it(`${shot.id}: (2) ${rows}: its hit is the hit of ${low.label}; a shot that left after hits as ${high.label} does`, () => {
        const under = ride(shot.id, low, none);
        const over = ride(shot.id, high, none);
        const laid = ride(shot.id, low, toRow(high));
        // The premise: the two rows' hits differ.
        expect(under.first.amount === over.first.amount).toBe(false);
        expect(laid.first.amount).toBe(under.first.amount);
        expect(laid.later.amount).toBe(over.later.amount);
      });

      if (ROW_STATUS.includes(shot.id)) {
        it(`${shot.id}: (5) ${rows}: the body's status after its hit is the one ${low.label} leaves`, () => {
          const under = ride(shot.id, low, none);
          const over = ride(shot.id, high, none);
          const laid = ride(shot.id, low, toRow(high));
          // The premise: the two rows leave another status.
          expect(under.left === over.left).toBe(false);
          expect(laid.left).toBe(under.left);
        });
      }

      if (shot.id === BIG_BONUS) {
        it(`${shot.id}: (6) ${rows}, the body of a big form: its hit is the hit of ${low.label} on that body`, () => {
          const under = ride(shot.id, low, none, BIG);
          const laid = ride(shot.id, low, toRow(high), BIG);
          // The premise: the row laid holds a bonus on this body, the row left under holds none.
          expect([ride(shot.id, high, none, BIG).first.amount > ride(shot.id, high, none).first.amount, under.first.amount]).toEqual([true, ride(shot.id, low, none).first.amount]);
          expect(laid.first.amount).toBe(under.first.amount);
        });
      }

      if (shot.id === BURSTS) {
        it(`${shot.id}: (7) ${rows}: the area hits on the body while a shot of ${low.label} is listed are those of ${low.label}`, () => {
          const under = ride(shot.id, low, none);
          const laid = ride(shot.id, low, toRow(high));
          // The premise: the row laid bursts on this body.
          expect(ride(shot.id, high, none).bursts.length).toBeGreaterThan(0);
          expect(laid.bursts).toEqual(under.bursts);
        });

        it(`${shot.id}, ${high.label}: (8) the build's Damage doubled by hand while the first shots fly: their bursts hit as in a ride with nothing laid`, () => {
          const plain = ride(shot.id, high, none);
          const laid = ride(shot.id, high, damage);
          expect(plain.bursts.length).toBeGreaterThan(0);
          expect(laid.bursts).toEqual(plain.bursts);
        });

        it(`${shot.id}, ${high.label}: (9) the build's Area doubled by hand while the first shots fly: their bursts are listed as wide as in a ride with nothing laid`, () => {
          const plain = ride(shot.id, high, none);
          const laid = ride(shot.id, high, area);
          expect(plain.rings.length).toBeGreaterThan(0);
          expect(laid.rings).toEqual(plain.rings);
        });
      }
    }
  }
});
