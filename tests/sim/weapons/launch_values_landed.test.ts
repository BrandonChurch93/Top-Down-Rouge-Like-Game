// A THING A WEAPON HAS SENT KEEPS WHAT IT TOOK WHEN IT WAS SENT, ALSO WHERE IT IS NO SHAPE WITH `flight`
// (game-plan/BALANCE-build.md l.30: "A rank change updates derived stats immediately. Active projectile hit,
// speed and shape values snapshot at launch"; the keeper's row O2532: fireball.ts, thunder_bell.ts,
// storm_falcons.ts and stormward_snares.ts read the build or the row on a later tick; comet_flail.ts, which
// sends its ball through fireball.ts, stands with them).
//
// THE THINGS (THINGS, below): the records a file keeps in its slot from the tick a thing is sent to the tick
// its last hit is over: `blasts` of fireball.ts and comet_flail.ts (sent at the cast, hit at the landing),
// `bolts` of thunder_bell.ts (sent on the tick they land; live for the hit span; the last row's jump a gap
// later), `dives` of storm_falcons.ts (sent when the dive starts; hit at its end), `bolts` of
// stormward_snares.ts (sent at the snap; its jumps a gap later each); and the `dives` of the_wild_hunt.ts,
// which storm_falcons.ts's `flock` keeps in a list of the slot's own under `flock` (the_wild_hunt.ts l.153
// to l.156). the_wild_hunt.ts sends arrows too (held by launch_values.test.ts, F-b): its bed stands the
// arrows' bodies apart, and of that file the hits on the dive's body alone are read (the bed's note).
//
// THE RIDE: the bed's bodies stand still; the first tick the slot holds a record is waited for; a hand is
// then laid once (and the bed may add a body: thunder_bell.ts, a body in the live circle); THE WINDOW runs
// from there to the tick the slot holds no record made before the hand. Every hit of the window that is no
// status's is read, with every circle of those records, and each body's `status` after each tick, the push
// asked of it apart (frame.ts, push: the push stands in the body's `status` for its owner to apply; the bed's
// bodies have no owner that moves them); then the ride goes on to the first hit on the first body after the
// window.
//
// THE RULE HELD HERE, on each file's first row and last (a fusion: its one row):
//   (1) hit, the build's part: the build's Damage doubled by hand: the window's hits are those of a ride
//       where nothing was laid; the first hit after the window is twice that ride's;
//   (2) hit, the row's part (the files with more rows than one): the slot laid to the last row by hand under
//       the first: the window's hits are those of a ride under the first row; the first hit after the window
//       is that of a ride under the last row;
//   (3) speed (the files that read the build's Projectile speed): Projectile speed doubled by hand: the
//       window's hits land on the ticks of a ride where nothing was laid;
//   (4) shape: the build's Area doubled by hand: the records' circles are listed as wide, tick for tick, as in
//       a ride where nothing was laid;
//   (5) hit, what it leaves (the files of (2)): as (2): each body's `status` after each tick of the window is
//       that of a ride under the first row;
//   (6) hit, the push (fireball.ts): as (2): the push asked of each body after each tick of the window is
//       that of a ride under the first row.
//
// Every expected number is the number of another ride of the same bed, or that number doubled (TWICE: exact
// in the machine's numbers). No number of the game is typed. The beds stand on the view of 1 BY NAME
// (helper.ts, weaponFixture: BED_VIEW); no test here reads the view. Every loop stands under helper.ts's
// `bound`. Rot and Shock are lifted before every tick (helper.ts, liftMarks), so that no hit of a ride is
// read with a mark an earlier hit left.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { planWord } from '../../../src/sim/weapons/plan_words';
import { isWait } from './falcons_wait';
import { bound, checkRows, forward, fusionRow, liftMarks, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The gain a test lays by hand: a doubling, exact in the machine's numbers. The test's own. */
const TWICE = 2;
/** A share of a length. The test's own. */
const HALF = 1 / 2;

/** A bed: the bodies that stand from the first tick (the first is the one aimed at), and the bodies added with the hand. */
interface Bed { first: (fx: WeaponFixture) => Enemy[]; added?: (fx: WeaponFixture, first: Enemy[]) => Enemy[] }

/** One body ahead of the knight, half the reach of the file's aim away. */
const ahead = (reach: SettingName): Bed => ({
  first: (fx) => {
    const way = forward(fx);
    const far = settingNumber(reach) * HALF;
    return [still(fx, way.x * far, way.y * far)];
  },
});

/**
 * thunder_bell.ts: a body ahead, and a second beside it half the last row's chain range away (it takes a
 * bolt of its own and, under the last row, the first bolt's jump); with the hand a third body on the first
 * one's place, inside the circle of the bolt that landed there, which is live for the ticks of `w_bell_hit_s`.
 */
const bell: Bed = {
  first: (fx) => {
    const way = forward(fx);
    const far = settingNumber('aim_reach_nearest_L') * HALF;
    const side = settingNumber('w_bell_chain_range_L_evolved') * HALF;
    return [still(fx, way.x * far, way.y * far), still(fx, way.x * far - way.y * side, way.y * far + way.x * side)];
  },
  added: (fx, first) => {
    const at = fx.state.rider.pos;
    return [still(fx, first[0]!.pos.x - at.x, first[0]!.pos.y - at.y)];
  },
};

/**
 * stormward_snares.ts: a body on the place of the first snare of a drop (it springs it when it is armed), and
 * a second beside it half the jump range away (the bolt's first jump).
 */
const snare: Bed = {
  first: (fx) => {
    const way = forward(fx);
    const back = planWord('w_snares_line_first_L');
    const side = settingNumber('f_stormward_jump_range_L') * HALF;
    return [still(fx, -way.x * back, -way.y * back), still(fx, -way.x * back - way.y * side, -way.y * back + way.x * side)];
  },
};

/**
 * the_wild_hunt.ts: the dive's body behind the knight, half the reach of the flock's aim away, of the form
 * `elite` (BALANCE-weapons.md l.73: the flock's aim takes it first); and, apart from the bed's bodies, as many
 * plain bodies as the row has arrows ahead of the knight and nearer (the_wild_hunt.ts l.59: with no mark the
 * arrows aim at the nearest, one a body; they fly away from the dive's body). The first dive's strike marks
 * its body (l.1122), and the arrows loosed from then on aim at it: every one of them is loosed after the hand,
 * so the first hit on the body after the window is one sent after the hand, a dive's or an arrow's.
 * Should a round of the data bring such an arrow to the body before the first dive's record is gone, clause
 * (1) goes red on it and the bed is to be laid anew: it cannot go green by it.
 */
const hunt: Bed = {
  first: (fx) => {
    const way = forward(fx);
    const far = settingNumber('aim_reach_strongest_L') * HALF;
    const arrows = settingNumber('f_wildhunt_arrows');
    for (let i = 0; i < arrows; i++) still(fx, (way.x * far * (i + 1)) / (arrows + 1), (way.y * far * (i + 1)) / (arrows + 1));
    return [still(fx, -way.x * far, -way.y * far, 'elite')];
  },
};

interface Thing {
  id: string;
  /** Where the list is not the slot's own: the object of the slot that holds it. */
  under?: string;
  /** True where the file sends other things too: the hits on the bed's bodies alone are read. */
  aimed?: true;
  /** The list of the slot that holds the records; true where a record's circle stands on the record's own place for its whole life. */
  key: string; fixed: boolean;
  rows: CheckRow[]; bed: Bed;
  /** True where the file reads the build's Projectile speed. */
  speed: boolean;
}
const both = (id: string): CheckRow[] => [checkRows(id)[0]!, checkRows(id).at(-1)!];
const THINGS: Thing[] = [
  { id: 'fireball', key: 'blasts', fixed: true, rows: both('fireball'), bed: ahead('aim_reach_densest_L'), speed: true },
  { id: 'comet_flail', key: 'blasts', fixed: true, rows: [fusionRow('comet_flail')], bed: ahead('aim_reach_densest_L'), speed: true },
  { id: 'thunder_bell', key: 'bolts', fixed: true, rows: both('thunder_bell'), bed: bell, speed: false },
  { id: 'storm_falcons', key: 'dives', fixed: false, rows: both('storm_falcons'), bed: ahead('aim_reach_strongest_L'), speed: false },
  { id: 'stormward_snares', key: 'bolts', fixed: true, rows: [fusionRow('stormward_snares')], bed: snare, speed: false },
  { id: 'the_wild_hunt', under: 'flock', key: 'dives', fixed: false, rows: [fusionRow('the_wild_hunt')], bed: hunt, speed: false, aimed: true },
];
/** The file whose rows differ in their push. */
const PUSHES = 'fireball';

/** A record of a slot: the tick it was made (`born`, or `cast` in fireball.ts). */
type Kept = { born?: number; cast?: number; x: number; y: number };
/** The records of a thing: the slot's list, or the list of that name in the slot's own object `under`. */
function kept(fx: WeaponFixture, t: Thing): Kept[] {
  const held = t.under === undefined ? fx.slot.own : fx.slot.own[t.under];
  const own = typeof held === 'object' && held !== null && !Array.isArray(held) ? held : {};
  return (own[t.key] ?? []) as Kept[];
}
const madeAt = (k: Kept): number => k.born ?? k.cast ?? Number.NaN;

/** One ride. */
interface Ridden {
  /** The tick the hand was laid before, and the window's last tick. */
  laidAt: number; lastAt: number;
  /** The window's hits that are no status's: tick, the body's place in the bed, amount. */
  old: number[][];
  /** The first hit on the first body after the window: its amount. */
  later: number;
  /** The circles of the records made before the hand, on each tick of the window: tick, radius. */
  widths: number[][];
  /** After each tick of the window: each body's `status` without the push asked of it, and the push alone. */
  left: string[]; pushes: string[];
}

function ride(t: Thing, row: CheckRow, lay: (fx: WeaponFixture) => void): Ridden {
  const fx = weaponFixture(t.id, row.rank, row.form);
  const bodies = t.bed.first(fx);
  const within = bound(fx);
  while (kept(fx, t).length === 0 && within()) run(fx, 1, liftMarks);
  lay(fx);
  bodies.push(...(t.bed.added?.(fx, bodies) ?? []));
  const laidAt = fx.state.clock.tick;
  const blows = (from: number) => fx.hits.slice(from).filter((h) => h.kind !== 'status' && h.weapon === t.id && (t.aimed !== true || bodies.some((b) => b.id === h.enemyId)));
  const out: Ridden = { laidAt, lastAt: laidAt, old: [], later: Number.NaN, widths: [], left: [], pushes: [] };
  while (kept(fx, t).some((k) => madeAt(k) < laidAt) && within()) {
    const sent = fx.hits.length;
    const tick = fx.state.clock.tick;
    // The records made before the hand, as they stand before this tick: a circle is theirs when it starts on
    // the tick one of them was made and, where the record's place is fixed, stands on it.
    const olds = kept(fx, t).filter((k) => madeAt(k) < laidAt).map((k) => ({ at: madeAt(k), x: k.x, y: k.y }));
    run(fx, 1, liftMarks);
    for (const h of blows(sent)) out.old.push([h.tick, bodies.findIndex((b) => b.id === h.enemyId), h.amount]);
    for (const s of fx.state.shapes) {
      const c = s.shape;
      // A bird that waits is no thing the weapon has sent (row O2951; falcons_wait.ts): its circle is as wide
      // as a strike begun on this tick would be, held in falcons_perch_shape.test.ts, and is not read here.
      if (s.weapon !== t.id || c.kind !== 'circle' || isWait(s)) continue;
      if (olds.some((k) => k.at === s.from && (!t.fixed || (k.x === c.x && k.y === c.y)))) out.widths.push([tick, c.r]);
    }
    out.left.push(JSON.stringify(bodies.map((b) => ({ ...b.status, push: null }))));
    out.pushes.push(JSON.stringify(bodies.map((b) => b.status['push'] ?? null)));
    out.lastAt = tick;
  }
  while (Number.isNaN(out.later) && within()) {
    const sent = fx.hits.length;
    run(fx, 1, liftMarks);
    const hit = blows(sent).find((h) => h.enemyId === bodies[0]!.id);
    if (hit !== undefined) out.later = hit.amount;
  }
  // The premise of every clause: a thing sent before the hand hit a body after it.
  expect(out.old.length, `${t.id}, ${row.label}: hits inside the window`).toBeGreaterThan(0);
  return out;
}

const none = (): void => undefined;
const damage = (fx: WeaponFixture): void => { fx.state.build.derived.damageMult *= TWICE; };
const area = (fx: WeaponFixture): void => { fx.state.build.derived.areaMult *= TWICE; };
const speed = (fx: WeaponFixture): void => { fx.state.build.derived.flightSpeedMult *= TWICE; };
const toRow = (r: CheckRow) => (fx: WeaponFixture): void => {
  fx.slot.rank = r.rank;
  fx.slot.form = r.form;
};

describe('a thing a weapon has sent keeps the hit, the speed and the shape it took when it was sent (BALANCE-build.md l.30)', () => {
  for (const t of THINGS) {
    for (const row of t.rows) {
      const at = `${t.id}.ts, ${row.label}`;

      it(`${at}: (1) the build's Damage doubled by hand after the first thing is sent: the window's hits are those of a ride with nothing laid; the first hit after the window is twice that ride's`, () => {
        const plain = ride(t, row, none);
        const laid = ride(t, row, damage);
        expect(laid.old).toEqual(plain.old);
        expect(laid.later).toBe(plain.later * TWICE);
      });

      if (t.speed) {
        it(`${at}: (3) the build's Projectile speed doubled by hand after the first thing is sent: the window's hits land on the ticks of a ride with nothing laid`, () => {
          const plain = ride(t, row, none);
          const laid = ride(t, row, speed);
          expect(laid.old).toEqual(plain.old);
          expect(laid.lastAt).toBe(plain.lastAt);
        });
      }

      it(`${at}: (4) the build's Area doubled by hand after the first thing is sent: its circles are listed as wide, tick for tick, as in a ride with nothing laid`, () => {
        const plain = ride(t, row, none);
        const laid = ride(t, row, area);
        expect(plain.widths.length).toBeGreaterThan(0);
        expect(plain.widths.every((w) => w[1]! > 0)).toBe(true);
        expect(laid.widths).toEqual(plain.widths);
      });
    }

    if (t.rows.length > 1) {
      const [low, high] = [t.rows[0]!, t.rows.at(-1)!];
      const rows = `${t.id}.ts: the slot laid from ${low.label} to ${high.label} by hand after the first thing is sent`;

      it(`${rows}: (2) the window's hits are those of ${low.label}; the first hit after the window is that of ${high.label}`, () => {
        const under = ride(t, low, none);
        const over = ride(t, high, none);
        const laid = ride(t, low, toRow(high));
        // The premise: the two rows' hits differ.
        expect(under.old[0]![2] === over.old[0]![2]).toBe(false);
        expect(laid.old).toEqual(under.old);
        expect(laid.later).toBe(over.later);
      });

      it(`${rows}: (5) each body's status after each tick of the window is the one ${low.label} leaves`, () => {
        const under = ride(t, low, none);
        const over = ride(t, high, none);
        const laid = ride(t, low, toRow(high));
        // The premise: the last row leaves a status on some tick of its window that the first row leaves on none.
        expect(over.left.some((s) => !under.left.includes(s))).toBe(true);
        expect(laid.left).toEqual(under.left);
      });

      if (t.id === PUSHES) {
        it(`${rows}: (6) the push asked of each body after each tick of the window is the one ${low.label} asks`, () => {
          const under = ride(t, low, none);
          const over = ride(t, high, none);
          const laid = ride(t, low, toRow(high));
          // The premise: the last row asks a push on some tick of its window that the first row asks on none.
          expect(over.pushes.some((s) => !under.pushes.includes(s))).toBe(true);
          expect(laid.pushes).toEqual(under.pushes);
        });
      }
    }
  }
});
