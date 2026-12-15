// THE SWEEP OF src/sim/weapons/rune_stones.ts (the keeper's LOT SG of Dec 12, 2026, 1:22 AM MT, under the
// weapons' builder's LOT PV; a head over e6621f0f): WHAT THE SWEEP FOUND HELD BY NO TEST, HELD HERE. Tests
// alone: no line of src is changed. The file was changed by hand one line at a time (269 changes of l.44 to
// l.389) and each change ridden against the test files that run the file's own functions; a change every one
// of them let by is held here where an outcome moves by it. tests/sim/weapons/rune_stones.test.ts,
// rune_stones_clauses, rune_stones_box, rune_stones_since_turn, rune_stones_way and
// tests/sim/weapons-sweep/rune-stones-edges.test.ts hold the plan's clauses of the file and are not said again.
//
// WHAT IS HELD, each a reading or a PICK of rune_stones.ts as built, none of them a number:
//   (1) THE STONES OF A CAST LEAVE FROM THE KNIGHT'S RIGHT TO HIS LEFT (rune_stones.ts l.63 to l.72, as built:
//       "positive to the knight's left", the row's stones "evenly across the fan" from the least angle up).
//       The tests read the stones' ways as a set. Here the slot's list of a cast of more than one stone is
//       read in its order: each stone lies farther to the knight's left than the one before it, and bears the
//       later name (frame.ts, nameOf), so the order of a cast's hits on one tick and of its shapes is this.
//   (2) A STONE HITS WHAT ITS WHOLE STEP PASSES, NOT ONLY WHAT IT STANDS ON AFTER IT (rune_stones.ts l.213:
//       the stretch from the place before the step to the place after it, the stone's radius wide; frame.ts,
//       inCapsule). On every bed the tests had, a body the step passed was also touched where the stone stood
//       before or after it. Here a body is laid beside the stone's line, abreast of the middle of one step and
//       so far off the line that the stone touches it in the middle of that step alone: it is hit on that
//       step, from the place the stone stood before it.
//   (3) A STONE THAT QUIVER ADDED, PAST THE CAP ON ONE FOE, FLIES ON TO THE NEXT IN ITS PATH (game-plan/
//       BALANCE-build.md l.24; rune_stones.ts l.220 to l.222, "a stone past the cap flies on"). The tests had
//       one body in such a stone's path. Here two bodies stand on one place in the first step of every stone
//       of a cast: the older takes the row's stone and Quiver's up to the cap; the stone past the cap hits the
//       younger on that same tick.
//   (4) A STONE THAT TURNS STRAIGHT BACK HAS TURNED (src/sim/contract/types.ts, WeaponShape.sinceTurn, "Nought
//       on a tick it stands on its turn"; rune_stones.ts l.244 to l.250: the way is another where EITHER of its
//       two parts is another). The tests' turns changed both parts of the way. Here a stone flies along one
//       axis and its next foe lies straight behind it on that axis, so one part of its way is unchanged: the
//       place of its turn is the place it stands on, and its shape says nought on that tick.
//   (5) THE RETURNS ARE A SHARE OF WHAT THE STONE'S HIT SENT (game-plan/BALANCE-weapons.md l.102, l.103;
//       rune_stones.ts l.261 to l.263, "the lone share of what this stone's hit sent to it"). On the tests'
//       beds the hit sent the row's own amount. Here the build's Damage is doubled by the test's hand before
//       the cast: each return is the lone share of the hit that landed, over the bounces left.
//   AND THE PREMISES that say why changes of the sweep at l.50 and l.72 move nothing: the list of the fan's
//   half-angles is as long as the most stones a row throws (so l.50's `Math.min` cuts nothing), and its
//   first, one stone's, is no angle (so l.72's `own > 1 ? ... : 0` says what the sum would).
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW). The knight stands still in
// every bed. Every loop is a count of ticks or of a list. No number of the game is typed: every time, length
// and count is read from the data, from the build the game made, or from the stone as the weapon keeps it.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber, settingNumbers } from '../../../src/data/index';
import type { Enemy, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { LEFT, PERCENT } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, forward, rowSetting, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** A share of a length. The test's own. */
const HALF = 1 / 2;
/** How many times the build's Damage is laid by the test's hand. The test's own. */
const TWICE = 2;
/** The share of an amount two amounts may differ by and be one amount. The test's own. */
const TINY = 1e-9;
/** The whole steps a stone flies before the step that passes the body of test (2). The test's own count. */
const AHEAD = 2;
/** The steps behind the stone its last turn is laid at in test (4). The test's own count. */
const BEHIND = 1;
/** The ticks a ride is watched past a thing's reckoned tick. The test's own. */
const SPARE = 2;
/** No length, no angle: the word for nothing. No number of the game. */
const NOUGHT = 0;

const ID = 'rune_stones';
const rows = checkRows(ID);
const first = rows[0]!;
const count = (r: CheckRow) => rowSetting('w_runestones_count', r);
const damage = (r: CheckRow) => rowSetting('w_runestones_damage', r);
const bounces = (r: CheckRow) => rowSetting('w_runestones_bounces', r);
const cooldown = (r: CheckRow) => rowSetting('w_runestones_cooldown_s', r);
const reach = settingNumber('w_runestones_bounce_reach_L');
const life = settingNumber('w_runestones_life_s');
const loneShare = settingNumber('w_runestones_lone_return_total_share');
const fan = settingNumbers('w_runestones_fan_deg');
const gap = proseNumber('rune_stone_jump_gap_s');
const quiverCap = settingNumber('extra_projectile_cap');
const sameCap = settingNumber('quiver_extra_same_target_cap');
const quiverShare = settingNumbers('quiver_extra_hit_share')[0]! / PERCENT;

/** A stone as the weapon keeps it (rune_stones.ts, Stone): what the tests read of it. */
interface Stone {
  x: number; y: number; dx: number; dy: number; step: number; radius: number; extra: boolean; back: number; n: number; tx: number; ty: number;
}
const stones = (fx: WeaponFixture) => (fx.slot.own['stones'] ?? []) as unknown as Stone[];
const hitsOn = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id);
const same = (a: number, b: number) => Math.abs(a - b) <= Math.abs(b) * TINY;

/** One tick of step 7 alone (helper.ts, `run`): the tick it was, and the weapon's shapes that stand after it. */
function tick(fx: WeaponFixture): { tick: number; shapes: WeaponShape[] } {
  weapons.fire(fx.state, fx.ctx);
  const at = fx.state.clock.tick;
  const shapes = fx.state.shapes.filter((s) => s.weapon === ID).map((s) => ({ ...s }));
  fx.state.clock.tick += 1;
  return { tick: at, shapes };
}

/**
 * One cast, thrown by the weapon (rune_stones_clauses.test.ts, `thrown`): step 7 until its stones lie in the
 * slot, at most a cooldown's ticks; then the next cast is put off for good (frame.ts, cycle: the slot's own
 * `nextAt`). The bed and the tick the stones left on.
 */
function thrown(r: CheckRow, lay?: (fx: WeaponFixture) => void): { fx: WeaponFixture; at: number } {
  const fx = weaponFixture(ID, r.rank, r.form);
  lay?.(fx);
  let at = -1;
  for (let i = fx.ctx.ticks(cooldown(r)); i > 0 && stones(fx).length === 0; i--) at = tick(fx).tick;
  if (stones(fx).length === 0) throw new Error('no stone was thrown inside a cooldown');
  fx.slot.own['nextAt'] = Number.MAX_SAFE_INTEGER;
  return { fx, at };
}

/** A body at a place of the field that cannot die in a test (helper.ts, `still`). */
function body(fx: WeaponFixture, at: Vec): Enemy {
  return fx.modules.enemies.spawn(fx.state, fx.ctx, { body: 'still_target', form: 'regular', pos: { x: at.x, y: at.y }, hpMult: 1, hp: Number.MAX_SAFE_INTEGER, slot: -1 });
}

describe('rune_stones.ts, the sweep: the stones of a cast leave from the knight\'s right to his left (rune_stones.ts l.63 to l.72, as built)', () => {
  const many = rows.filter((r) => count(r) > 1);

  it('the premise: a row of the table throws more than one stone', () => {
    expect(many.length).toBeGreaterThan(0);
  });

  it.each(many)('$label: on the tick of the cast each stone of the slot\'s list lies farther to the knight\'s left than the one before it, the first on his right, the last on his left, and bears the later name', (r) => {
    const { fx } = thrown(r);
    const way = forward(fx);
    const list = stones(fx);
    expect(list.length).toBe(count(r));
    // How far to the knight's left a stone's way lies: the sine of its turn from the facing, by the sign the
    // weapons call left (frame.ts, LEFT).
    const toLeft = list.map((s) => LEFT * (way.x * s.dy - way.y * s.dx));
    for (let i = 1; i < list.length; i++) {
      expect(toLeft[i]!).toBeGreaterThan(toLeft[i - 1]!);
      expect(list[i]!.n).toBeGreaterThan(list[i - 1]!.n);
    }
    expect(toLeft[0]!).toBeLessThan(NOUGHT);
    expect(toLeft.at(-1)!).toBeGreaterThan(NOUGHT);
  });

  it('l.50, the premise that says why a change of the fan\'s lookup moves nothing: the list of half-angles is as long as the most stones a row throws, and holds the two stones\' that one stone\'s spacing is read from', () => {
    expect(fan.length).toBeGreaterThanOrEqual(Math.max(...rows.map(count)));
    expect(fan.length).toBeGreaterThan(Math.min(...rows.map(count)));
  });

  it('l.72, the premise that says why a change of one stone\'s angle moves nothing: the half-angle of one stone is no angle', () => {
    expect(fan[0]).toBe(NOUGHT);
  });
});

describe('rune_stones.ts, the sweep: a stone hits what its whole step passes (rune_stones.ts l.213; frame.ts, inCapsule)', () => {
  it(`l.213: a body beside the stone's line, abreast of the middle of its step ${AHEAD + 1} after the cast and touched in the middle of that step alone: it is hit on that step, from the place the stone stood before it`, () => {
    const { fx, at } = thrown(first);
    const s = stones(fx)[0]!;
    const start: Vec = { x: s.x, y: s.y };
    const way: Vec = { x: s.dx, y: s.dy };
    const e = body(fx, fx.state.rider.pos);
    const touch = s.radius + e.hurtRadius;
    // The premise: half a step is shorter than the touch, so there is a place beside the line that the two
    // ends of a step do not touch and its middle does.
    expect(s.step * HALF).toBeLessThan(touch);
    const least = Math.sqrt(touch * touch - s.step * HALF * (s.step * HALF));
    const beside = (least + touch) * HALF;
    const along = (AHEAD + HALF) * s.step;
    // Laid by the test's hand: abreast of the step's middle, `beside` off the line to the stone's side.
    e.pos.x = start.x + way.x * along - way.y * beside;
    e.pos.y = start.y + way.y * along + way.x * beside;
    for (let i = 0; i < AHEAD; i++) tick(fx);
    // The steps before it touch nothing.
    expect(hitsOn(fx, e)).toEqual([]);
    const on = tick(fx).tick;
    expect(on).toBe(at + AHEAD + 1);
    const got = hitsOn(fx, e);
    expect(got.length).toBe(1);
    expect(got[0]!.tick).toBe(on);
    expect(got[0]!.from!.x).toBeCloseTo(start.x + way.x * AHEAD * s.step);
    expect(got[0]!.from!.y).toBeCloseTo(start.y + way.y * AHEAD * s.step);
  });
});

describe('rune_stones.ts, the sweep: a stone that Quiver added, past the cap on one foe, flies on to the next in its path (BALANCE-build.md l.24; rune_stones.ts l.220 to l.222)', () => {
  it('the premise: one stone more than the cap on one foe is inside Quiver\'s cap', () => {
    expect(sameCap + 1).toBeLessThanOrEqual(quiverCap);
  });

  it('l.222: two bodies on one place in the first step of every stone, Quiver adding one stone more than `quiver_extra_same_target_cap`: on the tick of the cast the older takes the row\'s stone and Quiver\'s up to the cap, and the stone past the cap hits the younger', () => {
    let older: Enemy | undefined;
    let younger: Enemy | undefined;
    const { fx, at } = thrown(first, (bed) => {
      // Laid by the test's hand: Quiver's stones and their share of the hit.
      bed.state.build.derived.extraCount = sameCap + 1;
      bed.state.build.derived.more['quiverHitShare'] = quiverShare;
      older = body(bed, bed.state.rider.pos);
      younger = body(bed, bed.state.rider.pos);
    });
    const list = stones(fx);
    expect(list.length).toBe(count(first) + sameCap + 1);
    expect(list.filter((s) => s.extra).length).toBe(sameCap + 1);
    const cast = fx.hits.filter((h) => h.tick === at);
    // In the order the stones left: the row's on the older, Quiver's on the older up to the cap, then the
    // stone past the cap on the younger.
    expect(cast.map((h) => h.enemyId)).toEqual([...new Array<number>(count(first) + sameCap).fill(older!.id), younger!.id]);
    // The premise: Quiver's hit is not the row's own.
    expect(same(cast[0]!.amount * quiverShare, cast[0]!.amount)).toBe(false);
    expect(same(cast.at(-1)!.amount, cast[0]!.amount * quiverShare)).toBe(true);
  });
});

describe('rune_stones.ts, the sweep: a stone that turns straight back has turned (types.ts, WeaponShape.sinceTurn; rune_stones.ts l.244 to l.250)', () => {
  /** A unit way along each axis of the field. No number of the game. */
  const AXES: [string, Vec][] = [
    ['the first axis', { x: 1, y: 0 }],
    ['the second axis', { x: 0, y: 1 }],
  ];

  it.each(AXES)('l.247: a stone laid by hand to fly along %s, a body one step ahead of it and its next foe straight behind on that axis: the place of its turn is the place it stands on, and its shape says nought on that tick', (_name, way) => {
    const { fx } = thrown(first);
    const s = stones(fx)[0]!;
    const at = fx.state.rider.pos;
    // Laid by the test's hand: the stone on the knight's place, its way along the axis, its last turn behind it.
    Object.assign(s, { x: at.x, y: at.y, dx: way.x, dy: way.y, tx: at.x - way.x * s.step * BEHIND, ty: at.y - way.y * s.step * BEHIND });
    const ahead = body(fx, { x: at.x + way.x * s.step, y: at.y + way.y * s.step });
    const back = reach * HALF;
    const behind = body(fx, { x: ahead.pos.x - way.x * back, y: ahead.pos.y - way.y * back });
    // The premise: the body behind is past the stone's touch of this step, so the step hits the one ahead alone.
    expect(back - s.step).toBeGreaterThan(s.radius + behind.hurtRadius);
    const seen = tick(fx);
    expect(fx.hits.filter((h) => h.tick === seen.tick).map((h) => h.enemyId)).toEqual([ahead.id]);
    // It flies back along the axis: one part of its way is as it was, the other is turned.
    expect({ x: s.dx + way.x, y: s.dy + way.y }).toEqual({ x: NOUGHT, y: NOUGHT });
    expect({ x: s.tx, y: s.ty }).toEqual({ x: s.x, y: s.y });
    const shape = seen.shapes.filter((w) => w.flight === true);
    expect(shape.length).toBe(1);
    expect(shape[0]!.sinceTurn).toBe(NOUGHT);
  });
});

describe('rune_stones.ts, the sweep: the returns are a share of what the stone\'s hit sent (BALANCE-weapons.md l.102, l.103; rune_stones.ts l.261 to l.263)', () => {
  it('l.263: the build\'s Damage doubled by hand before the cast, a lone body in the stone\'s way: each return is the lone share of the hit that landed, over the bounces left', () => {
    let lone: Enemy | undefined;
    let was = NOUGHT;
    const { fx } = thrown(first, (bed) => {
      // Laid by the test's hand.
      was = bed.state.build.derived.damageMult;
      bed.state.build.derived.damageMult *= TWICE;
      const way = forward(bed);
      const far = reach * HALF;
      lone = body(bed, { x: bed.state.rider.pos.x + way.x * far, y: bed.state.rider.pos.y + way.y * far });
    });
    const left = bounces(first);
    for (let i = fx.ctx.ticks(life) + left * fx.ctx.ticks(gap) + SPARE; i > 0; i--) tick(fx);
    const got = hitsOn(fx, lone!);
    // The stone's hit, then one return a bounce left.
    expect(got.length).toBe(1 + left);
    // The premise: the hit that landed is not the row's own amount.
    expect(same(got[0]!.amount, damage(first) * was * TWICE)).toBe(true);
    expect(same(got[0]!.amount, damage(first) * was)).toBe(false);
    for (const h of got.slice(1)) expect(same(h.amount, (got[0]!.amount * loneShare) / left)).toBe(true);
  });
});
