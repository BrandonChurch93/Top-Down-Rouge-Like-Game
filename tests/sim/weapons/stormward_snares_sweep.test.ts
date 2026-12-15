// THE SWEEP OF src/sim/weapons/stormward_snares.ts (the keeper's LOT SG of Dec 12, 2026, 1:22 AM MT, under the
// weapons' builder's LOT PV; main e6621f0f): WHAT THE SWEEP FOUND HELD BY NO TEST, HELD HERE. Tests alone: no
// line of src is changed. The file was changed by hand one line at a time (119 changes of l.38 to l.162) and
// each change ridden against the test files that run the file's own functions; a change every one of them let
// by is held here where an outcome moves by it. tests/sim/weapons/stormward_snares.test.ts,
// stormward_snares_wall, stormward_snares_ring and tests/sim/weapons-sweep/stormward-snares-edges.test.ts hold
// the plan's clauses of the file and are not said again.
//
// WHAT IS HELD, each a reading or a PICK of stormward_snares.ts as built, none of them a number:
//   (1) THE SNARED SPOT IS A BODY THAT TOUCHES THE TRIGGER (stormward_snares.ts l.42 to l.47, its PICK; l.53:
//       "the place of the foe that sprang the snare, the nearest to it of those that touch its trigger
//       circle"; game-plan/BALANCE-weapons.md l.618, "a foe whose hurt circle touches this circle springs the
//       snare"). The beds' bodies have no size (helper.ts, still), so the nearest body was always one that
//       touched. Here one body is given a size by hand and touches the trigger with its centre farther off
//       than a second body's, which has no size and touches nothing: the bolt falls on the one that touches.
//   (2) A BOLT TAKES THE BUILD'S DAMAGE WHEN IT IS CALLED (game-plan/BALANCE-build.md l.30, "Active projectile
//       hit, speed and shape values snapshot at launch"; stormward_snares.ts l.59, l.73, its NOTE at the
//       file's end; the keeper's row O2532). launch_values_landed.test.ts lays its hand after the bolt has
//       struck, on a bed whose Damage was 1 when the bolt was called, and reads the jumps. Here (a) the
//       build's Damage is doubled by hand BEFORE the snare springs: the bolt's hit and its jump are twice the
//       row's; (b) it is doubled AFTER the bolt is called, and a body then steps into the strike circle while
//       it is live: the hit it takes of the bolt is the row's, not twice it.
//   (3) WITH THE BODY LAST HIT GONE, A JUMP IS MEASURED FROM WHERE THE BOLT STRUCK (stormward_snares.ts l.107,
//       l.108, as built; BALANCE-weapons.md l.101). The tests took a body off before its RETURNS alone. Here
//       the bolt's body is taken off before the first jump, and a second stands inside the jump's range of
//       the bolt's place and past it from the knight: it takes the jump, sent from the bolt's place.
//   (4) A CHAIN WITH NOWHERE TO GO AND NO BODY TO RETURN TO IS OVER, AND ITS RECORD LEAVES THE SLOT ON THAT TICK
//       (stormward_snares.ts l.126 to l.129, l.157). Here the bolt's body is taken off and no other stands in
//       reach: on the tick of the first jump the slot holds no bolt, and a body laid in reach after it takes
//       nothing.
//   (5) THE BEAT `jump` OF A JUMP IS SAID AT THE BODY THE JUMP LANDS ON (game-plan/SOUND.md l.311, "Stormward
//       Snares: each bolt jumps twice"; stormward_snares.ts l.112). beats_each_line.test.ts (F) holds the
//       beat of a RETURN (l.97), where the body left and the body hit are one. Here a row of bodies takes
//       the jumps: one `jump` a jump, on its tick, at the place of the body it lands on.
//   (6) EACH BOLT'S CIRCLE IS A SHAPE OF ITS OWN (frame.ts, show: "`name` is the shape's own within its weapon
//       for its whole life"; stormward_snares.ts l.152). The tests' rides had one bolt live at a time. Here
//       two snares of one drop spring on one tick: two circles say `bolt`, each at its body's place, under
//       two ids, and both stand on the next tick under the same ids.
//   AND THE PREMISES that say why changes of the sweep at l.75, l.103 to l.105, l.155 and l.157 move nothing:
//   no body bears an id below 1, the row's jumps are above none, and a bolt's first jump falls no sooner
//   than the last tick of its strike circle.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); no test here reads the view.
// The knight stands still in every bed. Every loop is a count of ticks or of a list. No number of the game is
// typed: every time, length and count is read from the data or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { Enemy, Fixture, SimEvent, Vec } from '../../../src/sim/contract/index';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { planWord } from '../../../src/sim/weapons/plan_words';
import { forward, fusionRow, run, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The gain a test lays by hand: a doubling, exact in the machine's numbers. The test's own. */
const TWICE = 2;
/** A share of a length at which a test lays a body. The test's own. */
const HALF = 1 / 2;

const ID = 'stormward_snares';
const r = fusionRow(ID);
type Stat = 'snap_damage' | 'bolt_damage' | 'snap_radius_L' | 'jumps' | 'jump_share' | 'jump_range_L';
const own = (stat: Stat) => settingNumber(`f_stormward_${stat}`);
const snap = own('snap_damage');
const bolt = own('bolt_damage');
const snapL = own('snap_radius_L');
const jumps = own('jumps');
const jump = bolt * own('jump_share');
const range = own('jump_range_L');
const trigger = settingNumber('w_snares_trigger_radius_L');
const strike = settingNumber('w_bell_strike_radius_L');
const first = planWord('w_snares_line_first_L');
const gap = planWord('w_snares_line_gap_L');

const storm = () => weaponFixture(ID, r.rank, r.form);
const blows = (fx: WeaponFixture) => fx.hits.filter((h) => h.kind !== 'status');
const of = (fx: WeaponFixture, e: Enemy) => blows(fx).filter((h) => h.enemyId === e.id);
/** The tick the snares of the first drop are armed, and a body on one springs it (stormward_snares.test.ts, armAt). */
const armAt = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_snares_windup_s')) + fx.ctx.ticks(planWord('w_snares_armed_after_s'));
const jumpGap = (fx: Fixture) => fx.ctx.ticks(proseNumber('bell_chain_jump_gap_s'));
const hitSpan = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_bell_hit_s'));
const bolts = (fx: WeaponFixture) => (fx.slot.own['bolts'] ?? []) as { x: number; y: number }[];
const place = (p: Vec): Vec => ({ x: p.x, y: p.y });
const near = (a: number, b: number) => Math.abs(a - b) <= Number.EPSILON * Math.max(a, b) * PERCENT;

/**
 * Where a body by snare `i` of the first drop stands, as an offset from the knight: on the snare's place
 * behind him (iron_snares.ts, drop: the line straight behind), `side` L to the left of the line.
 */
function off(fx: Fixture, i: number, side: number): Vec {
  const way = forward(fx);
  const back = first + i * gap;
  return { x: -way.x * back - way.y * side, y: -way.y * back + way.x * side };
}
/** A still body there. */
function lay(fx: Fixture, i: number, side = 0): Enemy {
  const at = off(fx, i, side);
  return still(fx, at.x, at.y);
}
/** A body of the bed set there by hand. */
function move(fx: Fixture, e: Enemy, i: number, side: number): void {
  const at = off(fx, i, side);
  e.pos = { x: fx.state.rider.pos.x + at.x, y: fx.state.rider.pos.y + at.y };
}

describe('Stormward Snares, the sweep: the snared spot (stormward_snares.ts l.53)', () => {
  it('(1) of a body with a size that touches the trigger and a nearer body with none that does not, the one that touches is the snared spot', () => {
    const fx = storm();
    // A SIZE LAID BY HAND (the bed's bodies have none: helper.ts, still): as wide as the trigger, the test's
    // choice of a length; no number of the game.
    const size = trigger;
    const touching = trigger + size * HALF;
    const nearer = (trigger + touching) * HALF;
    // The premises: the nearer centre touches nothing; the sized body touches the first snare and no other;
    // a bolt on either leaves the other out of its strike circle.
    expect(nearer).toBeGreaterThan(trigger);
    expect(nearer).toBeLessThan(touching);
    expect(Math.hypot(gap, touching)).toBeGreaterThan(trigger + size);
    expect(touching + nearer).toBeGreaterThan(strike + size);
    const big = lay(fx, 0, touching);
    big.hurtRadius = size;
    const small = lay(fx, 0, -nearer);
    run(fx, armAt(fx) + 1);
    expect(bolts(fx).map((b) => [b.x, b.y])).toEqual([[big.pos.x, big.pos.y]]);
    expect(of(fx, big).map((h) => [h.amount, h.tick])).toEqual([[snap, armAt(fx)], [bolt, armAt(fx)]]);
    // Inside the snap, outside the bolt.
    expect(of(fx, small).map((h) => [h.amount, h.tick])).toEqual([[snap, armAt(fx)]]);
  });
});

describe('Stormward Snares, the sweep: a bolt takes the build\'s Damage when it is called (BALANCE-build.md l.30; stormward_snares.ts l.59, l.73)', () => {
  /** Nearer than the jump's range, outside the snap and outside every snare's trigger (stormward_snares.test.ts, step). */
  const step = (snapL + range) * HALF;

  it('(2a) the build\'s Damage doubled by hand before the snare springs: the bolt\'s hit and its jump are twice the row\'s', () => {
    const fx = storm();
    const was = fx.state.build.derived.damageMult;
    fx.state.build.derived.damageMult *= TWICE;
    const gain = fx.state.build.derived.damageMult;
    expect(gain).toBeGreaterThan(was);
    const on = lay(fx, 0);
    const next = lay(fx, 0, step);
    run(fx, armAt(fx) + jumpGap(fx) + 1);
    // The bolt is a direct hit, the snap an area hit (stormward_snares.test.ts, "for a guard").
    const direct = of(fx, on).filter((h) => h.kind === 'direct');
    expect(direct.map((h) => h.tick)).toEqual([armAt(fx)]);
    expect(near(direct[0]!.amount, bolt * gain)).toBe(true);
    const jumped = of(fx, next);
    expect(jumped.map((h) => h.tick)).toEqual([armAt(fx) + jumpGap(fx)]);
    expect(near(jumped[0]!.amount, jump * gain)).toBe(true);
    // The premise of the reading: twice the row's is told from the row's.
    expect(near(bolt * gain, bolt * was)).toBe(false);
  });

  it('(2b) doubled by hand after the bolt is called: a body that steps into the live strike circle takes the row\'s bolt, not twice it', () => {
    const fx = storm();
    // The premise: the strike circle is live on the tick after the bolt is called.
    expect(hitSpan(fx)).toBeGreaterThan(1);
    const on = lay(fx, 0);
    // Out of the snap, out of the bolt and out of the jump's range.
    const late = lay(fx, 0, range + snapL);
    run(fx, armAt(fx) + 1);
    expect(of(fx, on).map((h) => h.amount)).toEqual([snap, bolt]);
    expect(of(fx, late).length).toBe(0);
    const was = fx.state.build.derived.damageMult;
    fx.state.build.derived.damageMult *= TWICE;
    move(fx, late, 0, strike * HALF);
    run(fx, 1);
    const direct = of(fx, late).filter((h) => h.kind === 'direct');
    expect(direct.map((h) => h.tick)).toEqual([armAt(fx) + 1]);
    expect(near(direct[0]!.amount, bolt * was)).toBe(true);
    expect(near(bolt * was, bolt * fx.state.build.derived.damageMult)).toBe(false);
  });
});

describe('Stormward Snares, the sweep: a chain whose body is gone (stormward_snares.ts l.107, l.108, l.126 to l.129, l.157)', () => {
  it('(3) the bolt\'s body gone before the first jump: a body inside the range of the bolt\'s place and past it from the knight takes the jump, sent from the bolt\'s place', () => {
    const fx = storm();
    const on = lay(fx, 0);
    // To the side of the snare: inside the range of the bolt's place, past the range of the knight, who
    // stands the line's first length ahead of the snare; outside the snap.
    const side = range - (Math.hypot(first, range) - range) * HALF;
    expect(side).toBeLessThan(range);
    expect(Math.hypot(first, side)).toBeGreaterThan(range);
    expect(side).toBeGreaterThan(snapL);
    const far = lay(fx, 0, side);
    run(fx, armAt(fx) + 1);
    expect(of(fx, on).map((h) => h.amount)).toEqual([snap, bolt]);
    const spot = place(on.pos);
    expect(Math.hypot(far.pos.x - fx.state.rider.pos.x, far.pos.y - fx.state.rider.pos.y)).toBeGreaterThan(range);
    on.gone = true;
    run(fx, jumpGap(fx));
    expect(of(fx, far).map((h) => [h.amount, h.tick, h.kind, h.from])).toEqual([[jump, armAt(fx) + jumpGap(fx), 'direct', spot]]);
    expect(of(fx, on).length).toBe(1 + 1);
  });

  it('(4) the bolt\'s body gone and no other in reach: on the tick of the first jump the slot holds no bolt, and a body laid in reach after it takes nothing', () => {
    const fx = storm();
    const on = lay(fx, 0);
    run(fx, armAt(fx) + 1);
    expect(bolts(fx).length).toBe(1);
    on.gone = true;
    run(fx, jumpGap(fx) - 1);
    // The tick before the jump: the bolt waits.
    expect(bolts(fx).length).toBe(1);
    run(fx, 1);
    expect(bolts(fx).length).toBe(0);
    const late = lay(fx, 0, (snapL + range) * HALF);
    run(fx, jumpGap(fx) * (jumps + 1));
    expect(of(fx, late).length).toBe(0);
    expect(of(fx, on).length).toBe(1 + 1);
    expect(bolts(fx).length).toBe(0);
  });
});

describe('Stormward Snares, the sweep: the beat `jump` of a jump (SOUND.md l.311; stormward_snares.ts l.112)', () => {
  type Fired = Extract<SimEvent, { type: 'weaponFired' }>;

  it('(5) a row of bodies a jump apart: each jump says one `jump` on its tick at the place of the body it lands on', () => {
    const fx = storm();
    const step = (snapL + range) * HALF;
    const line = Array.from({ length: jumps + 1 }, (_, i) => lay(fx, 0, i * step));
    fx.ctx.takeEvents();
    const seen: Fired[] = [];
    const ticks = armAt(fx) + jumps * jumpGap(fx) + 1;
    for (let i = 0; i < ticks; i++) {
      run(fx, 1);
      for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID && e.beat === 'jump') seen.push(e);
    }
    // The jumps themselves, as the row has them: one a body after the first, a jump gap apart.
    for (let i = 0; i < jumps; i++) expect(of(fx, line[i + 1]!).map((h) => [h.amount, h.tick])).toEqual([[jump, armAt(fx) + (i + 1) * jumpGap(fx)]]);
    expect(seen.map((b) => [b.tick, b.pos])).toEqual(Array.from({ length: jumps }, (_, i) => [armAt(fx) + (i + 1) * jumpGap(fx), place(line[i + 1]!.pos)]));
    // The premise: the body a jump leaves and the body it lands on stand apart.
    expect(step).toBeGreaterThan(0);
  });
});

describe('Stormward Snares, the sweep: each bolt\'s circle is a shape of its own (frame.ts, show; stormward_snares.ts l.152)', () => {
  it('(6) two snares of one drop sprung on one tick: two circles say `bolt`, each at its body\'s place, under two ids, and both stand on the next tick', () => {
    const fx = storm();
    // The premises: a strike circle is live for more than a tick, and a bolt on one snare's body does not
    // reach the next snare's.
    expect(hitSpan(fx)).toBeGreaterThan(1);
    expect(gap).toBeGreaterThan(strike);
    const bodies = [lay(fx, 0), lay(fx, 1)];
    const circles = () => fx.state.shapes
      .filter((s) => s.weapon === ID && s.what === 'bolt')
      .map((s) => ({ id: s.id, at: s.shape.kind === 'circle' ? [s.shape.x, s.shape.y] : [] }));
    run(fx, armAt(fx) + 1);
    expect(bolts(fx).length).toBe(bodies.length);
    const now = circles();
    expect(now.map((c) => c.at)).toEqual(bodies.map((b) => [b.pos.x, b.pos.y]));
    expect(new Set(now.map((c) => c.id)).size).toBe(bodies.length);
    run(fx, 1);
    expect(circles()).toEqual(now);
  });
});

describe('Stormward Snares, the sweep: the premises of the changes that move nothing', () => {
  it('no body bears an id below 1: `b.last < 0` (l.75) tells "none yet" from every body', () => {
    const fx = storm();
    expect(lay(fx, 0).id).toBeGreaterThan(0);
  });

  it('the row\'s jumps are above none: a bolt is never called with no jump left (l.103 to l.105)', () => {
    expect(jumps).toBeGreaterThan(0);
  });

  it('a bolt\'s first jump falls no sooner than the last tick of its strike circle: no bolt stands in the slot with its chain over (l.155, l.157)', () => {
    const fx = storm();
    expect(jumpGap(fx) + 1).toBeGreaterThanOrEqual(hitSpan(fx));
  });
});
