// THE SWEEP OF src/sim/weapons/rime_glaive.ts (the keeper's LOT SG of Dec 12, 2026, 1:22 AM MT, under the
// weapons' builder's LOT PV; a head over e6621f0f): WHAT THE SWEEP FOUND HELD BY NO TEST, HELD HERE. Tests
// alone: no line of src is changed. The file was changed by hand one line at a time (177 changes of l.42 to
// l.197) and each change ridden against the test files that run the file's own functions; a change every one
// of them let by is held here where an outcome moves by it. tests/sim/weapons/rime_glaive.test.ts,
// rime_glaive_clauses, rime_glaive_facing, rime_glaive_since_turn, rime_glaive_wall and stops_shots hold the
// plan's clauses of the file and are not said again.
//
// WHAT IS HELD, each a reading or a PICK of rime_glaive.ts as built, none of them a number:
//   (1) A GLAIVE ONE WHOLE STEP FROM THE HAND IS CAUGHT ON THAT TICK (rime_glaive.ts l.104 to l.111: it is
//       home where the way home is no longer than what is left of the tick's flight). On the tests' beds the
//       way home was never a whole step to the last bit. Here the step is laid by hand as the way home itself.
//   (2) A GLAIVE THAT STANDS ON THE KNIGHT'S VERY PLACE, ON ITS WAY BACK, IS CAUGHT THERE AND HITS WHAT IT
//       TOUCHES THERE (l.106 to l.111: no way is reckoned from a way home of no length, so no place of the
//       glaive turns to no number). Laid by the test's hand: no flight of a test came to that place.
//   (3) A BARRIER THAT STOPS SHOTS ENDS A GLAIVE AT ITS NEAR EDGE ON BOTH AXES (l.124 to l.130; frame.ts,
//       shotStop). The tests' throws flew along one axis, so the place of the beat `end` across it was the
//       knight's own. Here the throw is askew of both axes.
//   (4) OF THE GLAIVES A BARRIER ENDS ON ONE TICK, THE LAST ALONE SAYS `last` (l.188 to l.190; frame.ts, beat,
//       "true when none of that weapon's things is open on the field after it"). The tests ended one glaive a
//       tick. Here Quiver's spare glaive flies beside the row's own (rime_glaive.ts l.58 to l.61, PICK) and
//       both end on one tick.
//   (5) A BARRIER BETWEEN A GLAIVE AND THE HAND, IN THE STRETCH THAT WOULD BRING IT HOME, ENDS IT: IT IS NOT
//       CAUGHT (l.124 to l.130, "the glaive is such a shot on both its legs"; `home = false`). Laid by the
//       test's hand: a glaive on its way back half a step from the knight, a barrier touched midway.
//   (6) THE TICK A GLAIVE TURNS BACK AT A MAP'S WALL IT FLIES ITS WHOLE STEP: TO THE FACE, AND BACK WITH THE
//       STRETCH IT DID NOT FLY (l.131 to l.142, the lead's ruling of Dec 6, 2026, 9:58 AM MT: "the turn below
//       sends it home on this tick with the stretch it did not fly"). The wall's tests read that it comes to
//       the face and never past it. Here a face is laid by the test's hand on the throw, where no row's step
//       ends on it, and the glaive's place is read on every tick to the turn and past it.
//   (7) A GLAIVE THAT QUIVER ADDED, PAST THE CAP ON ONE FOE, HITS THE NEXT IN ITS PATH (game-plan/
//       BALANCE-build.md l.24; rime_glaive.ts l.146 to l.150). The tests had no foe past a capped one in such a
//       glaive's stretch.
//   (8) A GLAIVE A BARRIER ENDS IN THE VERY STRETCH ITS THROW RUNS OUT IN IS GONE ON THAT TICK (l.97: the
//       tick's flight is over where the glaive is stopped). The tests' barriers stood before the throw's last
//       stretch. Laid by the test's hand: half a step of the throw left, a barrier met a quarter of a step on.
//       With `&& !stopped` out of l.97 the tick does not end: that change shows as a ride that never returns.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW). The knight stands still in
// every bed. Every loop is a count of ticks or of a list. No number of the game is typed: every time, length
// and count is read from the data, from the build the game made, or from the glaive as the weapon keeps it.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { solidCircle, stepSeconds } from '../../../src/sim/contract/index';
import type { BarrierAsk, Enemy, SimEvent, SolidShape, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, forward, rowSetting, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** Shares of a length. The test's own. */
const HALF = 1 / 2;
const QUARTER = 1 / 4;
/** The share of an amount, or the part of an L, two reckonings may differ by and be one. The test's own. */
const TINY = 1e-9;
/** The ticks a ride is watched past a thing's reckoned tick. The test's own. */
const SPARE = 2;
/** No length: the word for nothing. No number of the game. */
const NOUGHT = 0;
/** The glaives of Quiver the test's hand adds where it wants one beside the row's own. The test's own count. */
const ONE_MORE = 1;

const ID = 'rime_glaive';
const rows = checkRows(ID);
const first = rows[0]!;
const throwL = (r: CheckRow) => rowSetting('w_glaive_throw_L', r);
const cooldown = (r: CheckRow) => rowSetting('w_glaive_cooldown_s', r);
/** The glaive's flight of one tick on the bed (the row's speed; the bed's build has no flight speed of its own). */
const stride = (r: CheckRow) => rowSetting('w_glaive_speed_L_s', r) * stepSeconds();
const radius = settingNumber('w_glaive_radius_L');
const bodyR = settingNumber('rider_body_radius_L');
/** A gate's width: the length the wall's own tests stand off a face by (wall_bed.ts, GATE). */
const gate = settingNumber('escape_gate_width_L');
const quiverCap = settingNumber('extra_projectile_cap');
const sameCap = settingNumber('quiver_extra_same_target_cap');
const quiverShare = settingNumbers('quiver_extra_hit_share')[0]! / PERCENT;

/** A glaive as the weapon keeps it (rime_glaive.ts, Glaive): what the tests read and lay of it. */
interface Glaive {
  x: number; y: number; dx: number; dy: number; left: number; back: boolean; taken: number[]; step: number; radius: number; extra: boolean;
}
type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
interface Seen { tick: number; fired: Fired[]; shapes: WeaponShape[] }

const glaives = (fx: WeaponFixture) => (fx.slot.own['glaives'] ?? []) as unknown as Glaive[];
const hitsOn = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id && h.kind !== 'status');
const same = (a: number, b: number) => Math.abs(a - b) <= Math.abs(b) * TINY;
const said = (seen: Seen, beat: Fired['beat']) => seen.fired.filter((b) => b.beat === beat);
/** The glaives in flight a tick's shapes say, by their middles. */
const flying = (seen: Seen): Vec[] => seen.shapes.flatMap((s) => (s.flight === true && s.shape.kind === 'circle' ? [{ x: s.shape.x, y: s.shape.y }] : []));

/** One tick of step 7 alone (helper.ts, `run`): the tick it was, the weapon's beats and its shapes after it. */
function tick(fx: WeaponFixture): Seen {
  fx.ctx.takeEvents();
  weapons.fire(fx.state, fx.ctx);
  const at = fx.state.clock.tick;
  const fired: Fired[] = [];
  for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID) fired.push(e);
  const shapes = fx.state.shapes.filter((s) => s.weapon === ID).map((s) => ({ ...s, shape: { ...s.shape } }));
  fx.state.clock.tick += 1;
  return { tick: at, fired, shapes };
}

/**
 * One throw, thrown by the weapon (rime_glaive_clauses.test.ts, the like): step 7 until its glaives lie in the
 * slot, at most a cooldown's ticks; then the next throw is put off for good (frame.ts, cycle: the slot's own
 * `nextAt`). The bed and what was seen on the tick the glaives left.
 */
function thrown(r: CheckRow, lay: (fx: WeaponFixture) => void): { fx: WeaponFixture; cast: Seen } {
  const fx = weaponFixture(ID, r.rank, r.form);
  lay(fx);
  let cast: Seen | undefined;
  for (let i = fx.ctx.ticks(cooldown(r)); i > 0 && glaives(fx).length === 0; i--) cast = tick(fx);
  if (cast === undefined || glaives(fx).length === 0) throw new Error('no glaive was thrown inside a cooldown');
  fx.slot.own['nextAt'] = Number.MAX_SAFE_INTEGER;
  return { fx, cast };
}

/** A body at a place of the field that cannot die in a test (helper.ts, `still`). */
function body(fx: WeaponFixture, at: Vec): Enemy {
  return fx.modules.enemies.spawn(fx.state, fx.ctx, { body: 'still_target', form: 'regular', pos: { x: at.x, y: at.y }, hpMult: 1, hp: Number.MAX_SAFE_INTEGER, slot: -1 });
}

/** A barrier that stops shots, for a throw's whole flight and more (a cooldown of the row). */
function raise(fx: WeaponFixture, r: CheckRow, shape: SolidShape): void {
  const ask: BarrierAsk = { shape, until: fx.state.clock.tick + fx.ctx.ticks(cooldown(r)), owner: 'enemies', stopsShots: true };
  fx.modules.field.raise!(fx.state, fx.ctx, ask);
}

/** The place `far` L from a place along a way. */
const along = (at: Vec, way: Vec, far: number): Vec => ({ x: at.x + way.x * far, y: at.y + way.y * far });
/** The knight's way forward turned an eighth of a turn: a way askew of both axes on a bed that faces along one. */
function askew(fx: WeaponFixture): Vec {
  const f = forward(fx);
  const len = hypot(f.x - f.y, f.y + f.x);
  return { x: (f.x - f.y) / len, y: (f.y + f.x) / len };
}
/** The ticks a glaive of a row flies a length in, rounded up, and the spare ones. */
const ticksOf = (r: CheckRow, far: number) => Math.ceil(far / stride(r)) + SPARE;

describe('rime_glaive.ts, the sweep: the way home (rime_glaive.ts l.104 to l.111)', () => {
  it('l.111: a glaive on its way back whose way home is one whole step, to the last bit: it is caught on that tick, and none flies after it', () => {
    const { fx } = thrown(first, (bed) => body(bed, along(bed.state.rider.pos, forward(bed), throwL(first))));
    const at = fx.state.rider.pos;
    const g = glaives(fx)[0]!;
    // Laid by the test's hand: the glaive turned back where it stands after its first step, and its step is
    // the way home itself, reckoned as the weapon reckons it.
    const home = hypot(at.x - g.x, at.y - g.y);
    expect(home).toBeGreaterThan(NOUGHT);
    Object.assign(g, { back: true, taken: [], step: home });
    const seen = tick(fx);
    expect(said(seen, 'catch').length).toBe(1);
    expect(glaives(fx)).toEqual([]);
    expect(flying(seen)).toEqual([]);
  });

  it('l.107: a glaive on its way back that stands on the knight\'s very place, a body there: it is caught on that tick at his place and hits the body once', () => {
    const { fx } = thrown(first, (bed) => body(bed, along(bed.state.rider.pos, forward(bed), throwL(first))));
    const at = fx.state.rider.pos;
    const g = glaives(fx)[0]!;
    // Laid by the test's hand: the glaive on the knight's place, turned back, and a body on that place.
    Object.assign(g, { x: at.x, y: at.y, back: true, taken: [] });
    const on = body(fx, at);
    const seen = tick(fx);
    expect(said(seen, 'catch').map((b) => b.pos)).toEqual([{ x: at.x, y: at.y }]);
    expect(hitsOn(fx, on).map((h) => h.tick)).toEqual([seen.tick]);
    expect(glaives(fx)).toEqual([]);
  });
});

describe('rime_glaive.ts, the sweep: a barrier that stops shots (rime_glaive.ts l.124 to l.130, l.188 to l.190; frame.ts, shotStop)', () => {
  it('the premise: one glaive of Quiver is inside Quiver\'s cap', () => {
    expect(ONE_MORE).toBeLessThanOrEqual(quiverCap);
  });

  it('l.127, l.190: the row\'s glaive and one of Quiver thrown askew of both axes at one body, a round barrier half a throw off on their way: both end on one tick at the barrier\'s near edge, on the line of the throw on both axes, and the last alone says `last`', () => {
    const way = { x: NOUGHT, y: NOUGHT };
    const { fx, cast } = thrown(first, (bed) => {
      // Laid by the test's hand: one glaive of Quiver. With one foe in reach it flies at the nearest again.
      bed.state.build.derived.extraCount = ONE_MORE;
      Object.assign(way, askew(bed));
      const at = bed.state.rider.pos;
      body(bed, along(at, way, throwL(first) * (HALF + QUARTER)));
      const mid = along(at, way, throwL(first) * HALF);
      raise(bed, first, solidCircle(mid.x, mid.y, bodyR));
    });
    const at = fx.state.rider.pos;
    const count = rowSetting('w_glaive_count', first) + ONE_MORE;
    expect(glaives(fx).length).toBe(count);
    // Where a glaive's middle stands as its rim first touches the barrier, along the throw.
    const edge = throwL(first) * HALF - bodyR - radius;
    // The premise: the step that meets the barrier is cut short by it, by more than a reckoning's difference
    // on either axis; so a place that is the stretch's far end and not the edge is another place.
    const over = Math.ceil(edge / stride(first)) * stride(first) - edge;
    expect(Math.min(Math.abs(way.x), Math.abs(way.y)) * over).toBeGreaterThan(TINY);
    // The beats `end` of each tick, from the tick of the throw on.
    const byTick: Fired[][] = [said(cast, 'end')];
    for (let i = ticksOf(first, edge); i > 0 && glaives(fx).length > 0; i--) byTick.push(said(tick(fx), 'end'));
    expect(glaives(fx)).toEqual([]);
    // Both on one tick: one tick alone has a beat `end`, and it has one a glaive.
    const ending = byTick.filter((e) => e.length > 0);
    expect(ending.length).toBe(1);
    const ends = ending[0]!;
    expect(ends.length).toBe(count);
    const want = along(at, way, edge);
    for (const b of ends) {
      expect(Math.abs(b.pos.x - want.x)).toBeLessThan(TINY);
      expect(Math.abs(b.pos.y - want.y)).toBeLessThan(TINY);
    }
    expect(ends.map((b) => b.last)).toEqual([...ends.slice(1).map(() => false), true]);
  });

  it('l.129: a glaive on its way back half a step from the knight, a barrier touched midway of that stretch: it says `end` there and is not caught', () => {
    const { fx } = thrown(first, (bed) => body(bed, along(bed.state.rider.pos, forward(bed), throwL(first))));
    const at = fx.state.rider.pos;
    const g = glaives(fx)[0]!;
    const way: Vec = { x: g.dx, y: g.dy };
    const far = g.step * HALF;
    // Laid by the test's hand: the glaive turned back, half a step from the hand on the way it flew out; and a
    // round barrier past the knight on that line, so far that the glaive's rim meets it midway of the stretch.
    const start = along(at, way, far);
    Object.assign(g, { x: start.x, y: start.y, back: true, taken: [] });
    const touch = g.radius + bodyR;
    const mid = along(at, way, far * HALF - touch);
    raise(fx, first, solidCircle(mid.x, mid.y, bodyR));
    // The premise: where the stretch begins the glaive does not touch the barrier, and at the knight it would.
    expect(hypot(start.x - mid.x, start.y - mid.y)).toBeGreaterThan(touch);
    expect(hypot(at.x - mid.x, at.y - mid.y)).toBeLessThan(touch);
    const seen = tick(fx);
    expect(said(seen, 'catch')).toEqual([]);
    expect(said(seen, 'end').length).toBe(1);
    const want = along(at, way, far * HALF);
    expect(Math.abs(said(seen, 'end')[0]!.pos.x - want.x)).toBeLessThan(TINY);
    expect(Math.abs(said(seen, 'end')[0]!.pos.y - want.y)).toBeLessThan(TINY);
    expect(glaives(fx)).toEqual([]);
  });
});

describe('rime_glaive.ts, the sweep: a barrier in the stretch a throw runs out in (rime_glaive.ts l.97, l.124 to l.130)', () => {
  it('l.97: half a step of a glaive\'s throw is left, a barrier met a quarter of a step on: the tick ends, it says `end` at the barrier\'s near edge and none flies after it', () => {
    const { fx } = thrown(first, (bed) => body(bed, along(bed.state.rider.pos, forward(bed), throwL(first))));
    const g = glaives(fx)[0]!;
    const from: Vec = { x: g.x, y: g.y };
    const way: Vec = { x: g.dx, y: g.dy };
    // Laid by the test's hand: half a step of its throw is left; and a round barrier on its line so far that
    // the glaive's rim meets it a quarter of a step on.
    const left = g.step * HALF;
    const met = g.step * QUARTER;
    Object.assign(g, { left });
    const touch = g.radius + bodyR;
    const mid = along(from, way, met + touch);
    raise(fx, first, solidCircle(mid.x, mid.y, bodyR));
    // The premise: where the stretch begins the glaive does not touch the barrier, and at the throw's end it would.
    const end = along(from, way, left);
    expect(hypot(from.x - mid.x, from.y - mid.y)).toBeGreaterThan(touch);
    expect(hypot(end.x - mid.x, end.y - mid.y)).toBeLessThan(touch);
    const seen = tick(fx);
    expect(said(seen, 'catch')).toEqual([]);
    expect(said(seen, 'end').length).toBe(1);
    const want = along(from, way, met);
    expect(Math.abs(said(seen, 'end')[0]!.pos.x - want.x)).toBeLessThan(TINY);
    expect(Math.abs(said(seen, 'end')[0]!.pos.y - want.y)).toBeLessThan(TINY);
    expect(glaives(fx)).toEqual([]);
    expect(flying(seen)).toEqual([]);
  });
});

describe('rime_glaive.ts, the sweep: the tick a glaive turns back at a map\'s wall (rime_glaive.ts l.131 to l.142; frame.ts, wallStop)', () => {
  it.each(rows)('$label: a face laid by hand before him, a gate\'s width short of the throw\'s end, a body on it: on every tick to the turn and past it the glaive has flown one whole step more, out to the face and back from it', (r) => {
    const off = throwL(r) - gate;
    // The premise: the face stands before him, and the throw passes it.
    expect(off).toBeGreaterThan(NOUGHT);
    const way = { x: NOUGHT, y: NOUGHT };
    const { fx, cast } = thrown(r, (bed) => {
      const at = bed.state.rider.pos;
      const f = forward(bed);
      // The premise: the bed faces along the first axis, so a face across it is a face of the field's word.
      expect(Math.abs(f.y)).toBe(NOUGHT);
      Object.assign(way, f);
      // Laid by the test's hand: one face of a map, across the throw, and a body on it.
      const face = at.x + f.x * off;
      bed.state.field.bounds = { x0: f.x < NOUGHT ? face : null, y0: null, x1: f.x > NOUGHT ? face : null, y1: null };
      body(bed, along(at, f, off));
    });
    const at = fx.state.rider.pos;
    const step = stride(r);
    // The tick of the turn, counted from the throw's own (the first): the first whose whole steps pass the face.
    const turn = Math.ceil(off / step);
    // The premise: that step is cut by the face, by more than a reckoning's difference, and not at its end.
    expect(turn * step - off).toBeGreaterThan(TINY);
    expect(step - (turn * step - off)).toBeGreaterThan(TINY);
    const seen = [cast];
    for (let i = 1; i < turn + SPARE; i++) seen.push(tick(fx));
    for (const [i, t] of seen.entries()) {
      const flown = (i + 1) * step;
      // The row's first glaive: the one on the knight's way forward (a row's second flies the other way).
      const ahead = flying(t).map((p) => (p.x - at.x) * way.x + (p.y - at.y) * way.y).filter((d) => d > NOUGHT);
      expect(ahead.length).toBe(1);
      expect(Math.abs(ahead[0]! - (flown <= off ? flown : off + off - flown))).toBeLessThan(TINY);
    }
  });
});

describe('rime_glaive.ts, the sweep: a glaive that Quiver added, past the cap on one foe, hits the next in its path (BALANCE-build.md l.24; rime_glaive.ts l.146 to l.150)', () => {
  it('the premise: one glaive more than the cap on one foe is inside Quiver\'s cap', () => {
    expect(sameCap + ONE_MORE).toBeLessThanOrEqual(quiverCap);
  });

  it('l.148: a body on the knight, a second near him behind, a third abreast of him just past a glaive\'s touch of his place; Quiver adds one glaive more than `quiver_extra_same_target_cap`: on the tick of the throw the last of Quiver\'s, thrown at the third, passes the two that are capped and hits the third', () => {
    let near: Enemy | undefined;
    let third: Enemy | undefined;
    const { fx, cast } = thrown(first, (bed) => {
      // Laid by the test's hand: Quiver's glaives and their share of the hit.
      bed.state.build.derived.extraCount = sameCap + ONE_MORE;
      bed.state.build.derived.more['quiverHitShare'] = quiverShare;
      const at = bed.state.rider.pos;
      const f = forward(bed);
      // The nearest, on the knight himself: every glaive touches it where it leaves the hand.
      near = body(bed, at);
      const touch = radius + near.hurtRadius;
      // The third in the order of the aim: abreast of the knight, past the touch of a glaive that stands on
      // his place and inside the first step of a glaive thrown at it. The second: behind him, nearer.
      const far = touch + stride(first) * HALF;
      body(bed, along(at, f, -far * HALF));
      third = body(bed, along(at, { x: -f.y, y: f.x }, far));
    });
    const list = glaives(fx);
    expect(list.filter((g) => g.extra).length).toBe(sameCap + ONE_MORE);
    // The premises: the glaives fly as the test reckoned (the row's step and radius, no gain of the build).
    expect(list.every((g) => same(g.step, stride(first)) && same(g.radius, radius))).toBe(true);
    const got = hitsOn(fx, third!).filter((h) => h.tick === cast.tick);
    const own = hitsOn(fx, near!).filter((h) => h.tick === cast.tick);
    // The nearest took the row's glaive and Quiver's up to the cap.
    expect(own.length).toBe(rowSetting('w_glaive_count', first) + sameCap);
    // The premise: Quiver's hit is not the row's own.
    expect(same(own[0]!.amount * quiverShare, own[0]!.amount)).toBe(false);
    expect(got.length).toBe(1);
    expect(same(got[0]!.amount, own[0]!.amount * quiverShare)).toBe(true);
  });
});
