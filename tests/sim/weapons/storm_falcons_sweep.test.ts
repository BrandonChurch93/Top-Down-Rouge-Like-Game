// THE SWEEP OF src/sim/weapons/storm_falcons.ts (the keeper's LOT SG of Dec 12, 2026, 1:22 AM MT, under the
// weapons' builder's LOT PV; main e6621f0f): WHAT THE SWEEP FOUND HELD BY NO TEST, HELD HERE. Tests alone: no
// line of src is changed. The file was changed by hand one line at a time (211 changes of l.67 to l.291) and
// each change ridden against the test files that run the file's own functions; a change every one of them let
// by is held here where an outcome moves by it. tests/sim/weapons/storm_falcons.test.ts,
// tests/sim/weapons-sweep/storm-falcons-edges.test.ts, falcon_dive_since_turn and the_wild_hunt_mark hold the
// plan's clauses of the file and are not said again.
//
// WHAT IS HELD, each a reading or a PICK of storm_falcons.ts as built, none of them a number:
//   (1) A DIVE GOES ON TO WHERE ITS TARGET LAST STOOD (storm_falcons.ts l.113, l.114, its PICK; l.67, l.116;
//       the tell at the foe, l.263 to l.270). The tests' target was ended where it stood. Here it is ended
//       (Enemy.gone) or taken out of aim (Enemy.targetable) while the falcon rises and is then carried off by
//       the test's hand, still on the field's list: the tell stays, and the dive lands, where it last stood.
//   (2) THE FALCONS AIM AT WHAT IS IN AIM ALONE (game-plan/BALANCE-weapons.md l.69 to l.75; frame.ts, aimable;
//       storm_falcons.ts l.76). On every bed the tests had, every body in reach stood inside the view. Here the
//       view is laid off the knight by the test's hand: a lone body in reach past the view starts no dive.
//   (3) A FALCON WITH NO FOE LEFT TO TAKE IT GOES AT THE STRONGEST AGAIN (storm_falcons.ts l.81 to l.83, its
//       PICK). The tests had one body, or as few falcons as the bodies take. Here Quiver adds falcons until
//       the round has one more than two ordinary bodies take: the last goes at the stronger.
//   (4) A DIVE FOLLOWS ITS TARGET ALONG BOTH AXES (BALANCE-weapons.md l.137, "flies to the target";
//       storm_falcons.ts l.117, l.118). The tests' target moved along the second axis alone. Here it moves
//       along both: the dive lands on the place it stands on that tick.
//   (5) A DIVE THAT IS ONE STEP FROM ITS TARGET LANDS ON THAT TICK (storm_falcons.ts l.121, as built: "far >
//       d.step" flies on). Here the target is laid, while the falcon rises, one step of the dive from its
//       perch to the machine's last digit: the dive lands on the tick its flight begins.
//   (6) A DIVE'S HIT COMES FROM THE PLACE THE FALCON CAME IN FROM (storm_falcons.ts l.141 to l.144, its PICK;
//       l.126, l.127, l.157; frame.ts, HitOptions.from). No test read the word. Here the target stands off
//       both axes from the perch: the hit's `from` is the falcon's place of the tick before, which is not
//       the knight's place and not the place it struck.
//   (7) THE WILD HUNT'S DIVE MARKS A TARGET THAT STILL STANDS, AND NO OTHER (the_wild_hunt.ts l.163 to l.165,
//       its PICK: "A dive whose target is gone before it lands marks nothing"; storm_falcons.ts l.134). The
//       tests took no target off before a dive landed. Here it is ended, or taken out of aim, while the
//       falcon rises, still on the field's list: the dive lands and no mark is laid.
//   (8) THE ORDER OF A STRIKE'S HITS AND OF THE LIGHTNING'S (game-plan/GAME-PLAN-systems.md l.99, the order of
//       the ties; storm_falcons.ts l.146 to l.149, l.167): after its target, the nearer to the strike's
//       centre first. The tests' bodies were laid the nearer first, so the field's own order was that order.
//       Here they are laid the farther first.
//   (9) QUIVER'S HITS ON ONE FOE ARE COUNTED A ROUND AND A FOE (game-plan/BALANCE-build.md l.24;
//       storm_falcons.ts l.152 to l.154). The tests had a lone body and counted the hits of whole rounds.
//       Here two bodies stand in one strike circle: each takes `quiver_extra_same_target_cap` of Quiver's
//       hits a round, and it is the round's FIRST added falcon that deals them, round after round.
//  (10) A FLOCK THAT HAS GROWN SMALLER STARTS ITS NEXT ROUND (storm_falcons.ts l.205, l.206, as built). The
//       tests' flocks grew and never shrank. Here Quiver's falcons are taken off by the test's hand after the
//       round's first dive: the next dive is the row's first falcon's, a dive cooldown after its last.
//  (11) THE SLOT'S LISTS ARE A ROUND'S (storm_falcons.ts l.207, l.239, l.274, l.275: `aimed` holds the pairs of
//       this round, `quiver` those of this round and the one before). No test read the two words. Here they
//       are read at the end of every tick: neither holds a pair of an older round, so neither grows with the
//       run.
//  (12) THE ROUND'S CLOCK IS HELD WITH A DIVE THAT IS HELD (BALANCE-weapons.md l.75, aim_hold_when_empty;
//       storm_falcons.ts l.212 to l.214, l.230 to l.232). The tests' first body stood in reach from the first
//       tick. Here the falcon holds some ticks with nothing in reach: its dives are a dive cooldown apart
//       counted from the tick it first dives, and the slot's word of the attack's start is that of its last.
//  (13) A FALCON IN THE AIR STARTS NO SECOND DIVE (storm_falcons.ts l.209, l.210, l.212, "or while the falcon
//       was still in its last dive"). In the tests every dive had landed before its falcon's next was due.
//       Here the test's hand carries the target from side to side of the knight, in reach, so that the dive
//       never comes up with it over some rounds: one dive stands in the slot and no other starts; the body
//       left to stand, the dive lands, the falcon's next begins after it and the one after that a dive
//       cooldown later.
//   AND THE PREMISES that say why changes of the sweep at l.77 and l.226 move nothing: the two reaches of the
//   aim (aim_reach_strongest_L, aim_reach_nearest_L) hold one length in the data, so the name read at l.77 is
//   held by no ride until the data parts them; the build the game makes always names Quiver's share.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); test (2) lays the view's
// place by hand and reads the view's size from the bed. The knight stands still in every bed. Every loop is
// a count of ticks or of a list, or stands under the helper's bound. No number of the game is typed: every
// time, length and count is read from the data or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { hypot } from '../../../src/core/math';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, Vec } from '../../../src/sim/contract/index';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { bound, checkRows, forward, fusionRow, liftMarks, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** A share of a length. The test's own. */
const HALF = 1 / 2;
/** A share of the margin a body is laid past the view's edge by. The test's own. */
const HAIR = 1 / 1000;
/** The share of an amount two hits may differ by and be one amount. The test's own. */
const TINY = 1e-9;
/** The ticks a ride is watched past a thing's reckoned tick. The test's own. */
const SPARE = 2;
/** The rounds a test watches. The test's own count. */
const WATCH = 3;
/** The two ordinary bodies of test (3). The test's own count. */
const PAIR = 2;

const ID = 'storm_falcons';
const HUNT = 'the_wild_hunt';
const rows = checkRows(ID);
const first = rows[0]!;
const evolved = rows.at(-1)!;
const period = (r: CheckRow) => rowSetting('w_falcons_dive_s', r);
const damage = (r: CheckRow) => rowSetting('w_falcons_damage', r);
const count = (r: CheckRow) => rowSetting('w_falcons_count', r);
const boltShare = settingNumber('w_falcons_bolt_share_evolved');
const boltRadius = settingNumber('w_falcons_bolt_radius_L_evolved');
const orbit = settingNumber('w_falcons_orbit_L');
const strike = settingNumber('w_falcons_strike_radius_L');
const most = settingNumber('w_falcons_max_per_target');
const windup = settingNumber('w_falcons_windup_s');
const speed = settingNumber('w_falcons_dive_speed_L_s');
const reach = settingNumber('aim_reach_strongest_L');
const margin = settingNumber('aim_view_margin_L');
const quiverCap = settingNumber('extra_projectile_cap');
const sameCap = settingNumber('quiver_extra_same_target_cap');
const quiverShare = settingNumbers('quiver_extra_hit_share')[0]! / PERCENT;

type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
/** What a test reads of a dive's record in the slot (storm_falcons.ts, Dive). */
interface DiveWords { falcon: number; x: number; y: number; target: number; round: number; flyAt: number; until: number; born: number }

const falcons = (r: CheckRow) => weaponFixture(ID, r.rank, r.form);
const dives = (fx: WeaponFixture) => (fx.slot.own['dives'] ?? []) as unknown as DiveWords[];
const started = (fx: WeaponFixture) => (fx.slot.own['attackNo'] as number | undefined) ?? 0;
const of = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id);
const place = (p: Vec): Vec => ({ x: p.x, y: p.y });
const same = (a: number, b: number) => Math.abs(a - b) <= b * TINY;
/** An offset from the knight: `far` L along his way forward (helper.ts, `forward`), `side` L across it. */
const off = (fx: WeaponFixture, far: number, side = 0): [number, number] => {
  const way = forward(fx);
  return [way.x * far - way.y * side, way.y * far + way.x * side];
};
/** A still body inside the falcons' circle, `side` L off the line of the knight's way (storm_falcons.test.ts, close). */
const close = (fx: WeaponFixture, side = 0, form: Enemy['form'] = 'regular') => still(fx, ...off(fx, orbit * HALF, side), form);
/** The beats `land` of the weapon said since the test last took the events. */
const landed = (fx: WeaponFixture, weapon = ID): Fired[] =>
  fx.ctx.takeEvents().filter((e): e is Fired => e.type === 'weaponFired' && e.weapon === weapon && e.beat === 'land');
/** The circles the weapon shows on this tick, as places. */
const shown = (fx: WeaponFixture): Vec[] =>
  fx.state.shapes.filter((s) => s.weapon === ID && s.shape.kind === 'circle').map((s) => ({ x: (s.shape as { x: number }).x, y: (s.shape as { y: number }).y }));
/** Rides a tick at a time, under the helper's bound, until a dive of the weapon lands: its beats `land`. */
function toLanding(fx: WeaponFixture, weapon = ID, each?: () => void): Fired[] {
  const within = bound(fx);
  let lands: Fired[] = [];
  while (lands.length === 0 && within()) {
    each?.();
    run(fx, 1, liftMarks);
    lands = landed(fx, weapon);
  }
  return lands;
}
/** The two ways a body is no target any more while it is still on the field's list. */
const LOST: [string, (e: Enemy) => void][] = [
  ['ended by its own module and not yet taken off the field (Enemy.gone)', (e) => { e.gone = true; }],
  ['taken out of aim (Enemy.targetable)', (e) => { e.targetable = false; }],
];

describe('storm_falcons.ts, the sweep: a dive goes on to where its target last stood (storm_falcons.ts l.67, l.113 to l.116, l.263 to l.270)', () => {
  for (const [word, lose] of LOST) {
    it(`l.67, l.116: a target ${word} while the falcon rises, then carried a reach away by the test's hand: the tell stays and the dive lands where it last stood`, () => {
      const fx = falcons(first);
      const target = close(fx);
      const beside = close(fx, strike * HALF);
      beside.hp = target.hp * HALF;
      const stood = place(target.pos);
      fx.ctx.takeEvents();
      run(fx, 1, liftMarks);
      expect(dives(fx).map((d) => d.target)).toEqual([target.id]);
      lose(target);
      const way = forward(fx);
      target.pos = { x: stood.x + way.x * reach, y: stood.y + way.y * reach };
      const carried = place(target.pos);
      // The premise: the place it is carried to is outside the strike circle of the place it stood on.
      expect(reach).toBeGreaterThan(strike);
      const at = (p: Vec) => shown(fx).filter((s) => s.x === p.x && s.y === p.y).length;
      const lands = toLanding(fx, ID, () => {
        // The tell at the foe (l.267 to l.270), on every tick before the strike opens.
        if (fx.state.shapes.length > 0) expect([at(stood), at(carried)]).toEqual([1, 0]);
      });
      expect(lands.map((b) => b.pos)).toEqual([stood]);
      expect(of(fx, beside).map((h) => h.amount)).toEqual([damage(first)]);
      expect(of(fx, target)).toEqual([]);
    });
  }
});

describe('storm_falcons.ts, the sweep: the falcons aim at what is in aim alone (BALANCE-weapons.md l.69 to l.75; storm_falcons.ts l.76), the view laid off the knight by hand', () => {
  /** The contract's question of aim (frame.ts, aimable), asked by the test of the bed's own view. */
  const inAim = (fx: WeaponFixture, e: Enemy): boolean => {
    const v = fx.state.view;
    return Math.abs(e.pos.x - v.x) <= v.w * HALF + margin && Math.abs(e.pos.y - v.y) <= v.h * HALF + margin;
  };

  it('l.76: a lone body in reach whose centre is past the view plus the margin starts no dive, over a dive cooldown; the view laid back, a falcon dives on that tick', () => {
    const fx = falcons(first);
    const home = fx.state.view.x;
    const lone = still(fx, ...off(fx, -reach * HALF));
    // The view laid off the knight along his way forward, so that the body stands a hair past the view plus
    // the margin, behind the view's back edge. The weapons' step alone is run on these beds (helper.ts, run),
    // so the view stays where it is laid.
    fx.state.view.x = lone.pos.x + forward(fx).x * (fx.state.view.w * HALF + margin + margin * HAIR);
    expect(inAim(fx, lone)).toBe(false);
    run(fx, fx.ctx.ticks(period(first)) + SPARE, liftMarks);
    expect(started(fx)).toBe(0);
    expect(dives(fx)).toEqual([]);
    expect(fx.hits).toEqual([]);
    fx.state.view.x = home;
    expect(inAim(fx, lone)).toBe(true);
    run(fx, 1, liftMarks);
    expect(started(fx)).toBe(1);
    expect(dives(fx).map((d) => d.target)).toEqual([lone.id]);
  });

  it('l.77, the premise that says why a change of the reach\'s name moves nothing: the data gives the Strongest aim and the Nearest aim one reach', () => {
    expect(settingNumber('aim_reach_nearest_L')).toBe(reach);
  });
});

describe('storm_falcons.ts, the sweep: a falcon with no foe left to take it goes at the strongest again (storm_falcons.ts l.81 to l.83)', () => {
  // The rows whose round Quiver can bring to one falcon more than two ordinary bodies take.
  const full = PAIR * most + 1;
  const able = rows.filter((r) => full - count(r) >= 0 && full - count(r) <= quiverCap);

  it('the premise: a row of the table can be brought to that round inside Quiver\'s cap', () => {
    expect(able.length).toBeGreaterThan(0);
  });

  for (const r of able) {
    it(`${r.label}: ${full} falcons a round with Quiver's, two ordinary bodies in reach: \`w_falcons_max_per_target\` at the stronger, as many at the other, and the last at the stronger again`, () => {
      const fx = falcons(r);
      fx.state.build.derived.extraCount = full - count(r);
      fx.state.build.derived.more['quiverHitShare'] = quiverShare;
      const strong = close(fx);
      // The other stands as near on the knight's other side (storm_falcons.test.ts, the falcons a round).
      const other = still(fx, ...off(fx, -orbit * HALF));
      other.hp = strong.hp * HALF;
      const aimedAt = new Map<number, number>();
      const ticks = fx.ctx.ticks(period(r));
      for (let i = 0; i < ticks; i++) {
        run(fx, 1, liftMarks);
        for (const d of dives(fx)) if (d.round === 0 && !aimedAt.has(d.falcon)) aimedAt.set(d.falcon, d.target);
      }
      const want = [...Array.from({ length: most }, () => strong.id), ...Array.from({ length: most }, () => other.id), strong.id];
      expect(Array.from({ length: full }, (_, k) => aimedAt.get(k))).toEqual(want);
    });
  }
});

describe('storm_falcons.ts, the sweep: a dive follows its target along both axes (BALANCE-weapons.md l.137; storm_falcons.ts l.117, l.118)', () => {
  it('l.117: a target that goes along the knight\'s way and across it at the mount\'s speed: the dive lands on the place it stands on that tick, and hits it', () => {
    const fx = falcons(first);
    const runner = still(fx, ...off(fx, reach * HALF));
    const stood = place(runner.pos);
    const stride = fx.state.build.derived.mountSpeed * stepSeconds();
    // The premise: the dive is the faster, so it comes up with the body.
    expect(speed * stepSeconds()).toBeGreaterThan(hypot(stride, stride));
    fx.ctx.takeEvents();
    const lands = toLanding(fx, ID, () => {
      const [dx, dy] = off(fx, stride, stride);
      runner.pos = { x: runner.pos.x + dx, y: runner.pos.y + dy };
    });
    expect(lands.map((b) => b.pos)).toEqual([place(runner.pos)]);
    expect(of(fx, runner).map((h) => h.amount)).toEqual([damage(first)]);
    // It was hit well away, along each axis, from where it stood when the dive began.
    const way = forward(fx);
    const along = (runner.pos.x - stood.x) * way.x + (runner.pos.y - stood.y) * way.y;
    const across = -(runner.pos.x - stood.x) * way.y + (runner.pos.y - stood.y) * way.x;
    expect(along).toBeGreaterThan(strike + strike);
    expect(across).toBeGreaterThan(strike + strike);
  });
});

describe('storm_falcons.ts, the sweep: a dive one step from its target lands on that tick (storm_falcons.ts l.120 to l.125)', () => {
  it('l.121: the target laid, while the falcon rises, one step of the dive from its perch to the last digit: the dive lands on the tick its flight begins', () => {
    const fx = falcons(first);
    const target = close(fx);
    fx.ctx.takeEvents();
    run(fx, 1, liftMarks);
    const [dive] = dives(fx);
    expect(dive!.target).toBe(target.id);
    const perch = { x: dive!.x, y: dive!.y };
    const step = speed * stepSeconds();
    // The four places one step from the perch along the field's axes; the test takes the first whose length
    // from the perch is the step itself in the machine's numbers, by the file's own measure (core/math, hypot).
    const sides: Vec[] = [{ x: perch.x + step, y: perch.y }, { x: perch.x - step, y: perch.y }, { x: perch.x, y: perch.y + step }, { x: perch.x, y: perch.y - step }];
    const exact = sides.find((p) => hypot(p.x - perch.x, p.y - perch.y) === step);
    expect(exact).toBeDefined();
    target.pos = place(exact!);
    const lands: number[] = [];
    const ticks = fx.ctx.ticks(windup) + SPARE;
    for (let i = 0; i < ticks; i++) {
      run(fx, 1, liftMarks);
      if (landed(fx).length > 0) lands.push(fx.state.clock.tick - 1);
    }
    expect(lands).toEqual([dive!.flyAt]);
    expect(of(fx, target).map((h) => [h.amount, h.tick])).toEqual([[damage(first), dive!.flyAt]]);
  });
});

describe('storm_falcons.ts, the sweep: a dive\'s hit comes from the place the falcon came in from (storm_falcons.ts l.126, l.127, l.141 to l.144, l.157)', () => {
  it('l.144: a target off both axes from the perch: the hit\'s `from` is the falcon\'s place of the tick before, not the knight\'s place and not the place it struck', () => {
    const fx = falcons(first);
    const target = still(fx, ...off(fx, reach * HALF, reach * HALF));
    let before: Vec | undefined;
    const within = bound(fx);
    while (fx.hits.length === 0 && within()) {
      const [d] = dives(fx);
      before = d ? { x: d.x, y: d.y } : undefined;
      run(fx, 1, liftMarks);
    }
    const [hit] = of(fx, target);
    expect(hit!.amount).toBe(damage(first));
    expect(before).toBeDefined();
    expect(hit!.from).toEqual(before);
    // The premises: that place is off the knight's and off the target's along each axis, and off the field's corner.
    const knight = fx.state.rider.pos;
    for (const other of [knight, target.pos, { x: 0, y: 0 }]) {
      expect(before!.x).not.toBe(other.x);
      expect(before!.y).not.toBe(other.y);
    }
  });
});

describe('storm_falcons.ts, the sweep: The Wild Hunt\'s dive marks a target that still stands, and no other (the_wild_hunt.ts l.163 to l.165; storm_falcons.ts l.134)', () => {
  const hunt = fusionRow(HUNT);
  const marks = (fx: WeaponFixture) => (fx.slot.own['marks'] ?? []) as [number, number][];

  it('the premise: a dive that lands on a target that stands marks it', () => {
    const fx = weaponFixture(HUNT, hunt.rank, hunt.form);
    const target = close(fx, 0, 'elite');
    fx.ctx.takeEvents();
    expect(toLanding(fx, HUNT).map((b) => b.pos)).toEqual([place(target.pos)]);
    expect(marks(fx).map((m) => m[0])).toEqual([target.id]);
  });

  for (const [word, lose] of LOST) {
    it(`l.134: a target ${word} while the falcon rises, still on the field's list: the dive lands where it stood and lays no mark`, () => {
      const fx = weaponFixture(HUNT, hunt.rank, hunt.form);
      const target = close(fx, 0, 'elite');
      fx.ctx.takeEvents();
      run(fx, 1, liftMarks);
      lose(target);
      expect(fx.state.enemies).toContain(target);
      expect(toLanding(fx, HUNT).map((b) => b.pos)).toEqual([place(target.pos)]);
      expect(marks(fx)).toEqual([]);
    });
  }
});

describe('storm_falcons.ts, the sweep: the order of a strike\'s hits and of the lightning\'s (GAME-PLAN-systems.md l.99; storm_falcons.ts l.146 to l.149, l.167)', () => {
  it('l.149: two bodies in the strike circle beside the target, the farther laid first: the dive hits its target, then the nearer, then the farther', () => {
    const fx = falcons(first);
    const farther = close(fx, strike * HALF);
    const nearer = close(fx, -strike * HALF * HALF);
    const target = close(fx);
    farther.hp = target.hp * HALF;
    nearer.hp = target.hp * HALF;
    expect(farther.id).toBeLessThan(nearer.id);
    const within = bound(fx);
    while (fx.hits.length === 0 && within()) run(fx, 1, liftMarks);
    const tick = fx.hits[0]!.tick;
    expect(fx.hits.filter((h) => h.tick === tick).map((h) => [h.enemyId, h.amount])).toEqual([target, nearer, farther].map((e) => [e.id, damage(first)]));
  });

  it('l.167: the Storm Eagles, two bodies outside the strike circle and inside the lightning\'s, the farther laid first: the lightning hits the target, then the nearer, then the farther', () => {
    const fx = falcons(evolved);
    // The premise: there is ground between the strike circle and the lightning's.
    expect(boltRadius).toBeGreaterThan(strike);
    const farther = close(fx, boltRadius);
    const nearer = close(fx, -(strike + boltRadius) * HALF);
    const target = close(fx);
    farther.hp = target.hp * HALF;
    nearer.hp = target.hp * HALF;
    expect(farther.id).toBeLessThan(nearer.id);
    const within = bound(fx);
    while (fx.hits.length === 0 && within()) run(fx, 1, liftMarks);
    const tick = fx.hits[0]!.tick;
    const now = fx.hits.filter((h) => h.tick === tick);
    expect(now.map((h) => h.enemyId)).toEqual([target, target, nearer, farther].map((e) => e.id));
    expect(now[0]!.amount).toBe(damage(evolved));
    for (const h of now.slice(1)) expect(same(h.amount, damage(evolved) * boltShare)).toBe(true);
  });
});

describe('storm_falcons.ts, the sweep: Quiver\'s hits on one foe are counted a round and a foe (BALANCE-build.md l.24; storm_falcons.ts l.152 to l.154)', () => {
  it(`l.153: Quiver at its cap, two bodies in one strike circle, ${WATCH} rounds: each body takes \`quiver_extra_same_target_cap\` of Quiver's hits a round, a dive cooldown apart`, () => {
    const fx = falcons(first);
    fx.state.build.derived.extraCount = quiverCap;
    fx.state.build.derived.more['quiverHitShare'] = quiverShare;
    const target = close(fx);
    const beside = close(fx, strike * HALF);
    beside.hp = target.hp * HALF;
    const p = fx.ctx.ticks(period(first));
    run(fx, p * WATCH + fx.ctx.ticks(windup) + SPARE, liftMarks);
    // The premises: Quiver's hit is not the row's own, and more than one falcon of a round is Quiver's.
    expect(quiverShare).toBeLessThan(1);
    expect(quiverCap).toBeGreaterThan(sameCap);
    for (const e of [target, beside]) {
      const ticks = of(fx, e).filter((h) => same(h.amount, damage(first) * quiverShare)).map((h) => h.tick).slice(0, WATCH * sameCap);
      expect(ticks).toHaveLength(WATCH * sameCap);
      expect(ticks.map((t) => t - ticks[0]!)).toEqual(Array.from({ length: WATCH * sameCap }, (_, i) => Math.floor(i / sameCap) * p));
    }
  });
});

describe('storm_falcons.ts, the sweep: a flock that has grown smaller starts its next round (storm_falcons.ts l.205, l.206)', () => {
  /** The ticks on which a dive started (storm_falcons.test.ts, starts), and the falcon of each. */
  function starts(fx: WeaponFixture, ticks: number): [number, number][] {
    const list: [number, number][] = [];
    let seen = started(fx);
    for (let i = 0; i < ticks; i++) {
      run(fx, 1, liftMarks);
      if (started(fx) > seen) list.push([fx.state.clock.tick - 1, dives(fx).at(-1)!.falcon]);
      seen = started(fx);
    }
    return list;
  }

  it('l.206: Quiver\'s falcons taken off by the test\'s hand after the round\'s first dive: the next dive is the row\'s first falcon\'s, a dive cooldown after its last, and no falcon the flock has lost dives', () => {
    const fx = falcons(first);
    fx.state.build.derived.extraCount = quiverCap;
    fx.state.build.derived.more['quiverHitShare'] = quiverShare;
    const foe = close(fx);
    expect(starts(fx, 1)).toEqual([[0, 0]]);
    expect(fx.slot.own['next']).toBe(1);
    // The premise: the place the flock had come to is past the flock it is now.
    expect(fx.slot.own['next'] as number).toBeGreaterThanOrEqual(count(first));
    fx.state.build.derived.extraCount = 0;
    const p = fx.ctx.ticks(period(first));
    const rest = starts(fx, p * WATCH);
    expect(rest).toEqual(Array.from({ length: WATCH }, (_, i) => [(i + 1) * p, 0]));
    // Every hit is the row's own, whole.
    expect(of(fx, foe).map((h) => h.amount)).toEqual(Array.from({ length: of(fx, foe).length }, () => damage(first)));
  });
});

describe('storm_falcons.ts, the sweep: the pairs of round and foe in the slot are a round\'s alone (storm_falcons.ts l.207, l.275)', () => {
  it(`l.207: a lone body, ${WATCH} rounds of the last row: at the end of every tick the slot's word \`aimed\` holds pairs of one round alone, no more of them than the flock has falcons`, () => {
    const r = rows.at(-1)!;
    const fx = falcons(r);
    close(fx);
    const ticks = fx.ctx.ticks(period(r)) * WATCH;
    let most = 0;
    for (let i = 0; i < ticks; i++) {
      run(fx, 1, liftMarks);
      const aimed = (fx.slot.own['aimed'] ?? []) as [number, number][];
      expect(new Set(aimed.map((a) => a[0])).size).toBeLessThanOrEqual(1);
      expect(aimed.length).toBeLessThanOrEqual(count(r));
      most = Math.max(most, aimed.length);
    }
    // The premise: the word was written, a pair a dive.
    expect(most).toBe(count(r));
    expect(started(fx)).toBe(count(r) * WATCH);
  });

  it(`l.239: Quiver at its cap, two bodies in one strike circle, ${WATCH} rounds: at the end of every tick the slot's word \`quiver\` holds pairs of this round and the one before alone`, () => {
    const fx = falcons(first);
    fx.state.build.derived.extraCount = quiverCap;
    fx.state.build.derived.more['quiverHitShare'] = quiverShare;
    const target = close(fx);
    const beside = close(fx, strike * HALF);
    beside.hp = target.hp * HALF;
    const ticks = fx.ctx.ticks(period(first)) * WATCH + fx.ctx.ticks(windup) + SPARE;
    let seen = 0;
    for (let i = 0; i < ticks; i++) {
      run(fx, 1, liftMarks);
      const round = fx.slot.own['round'] as number;
      const pairs = (fx.slot.own['quiver'] ?? []) as [number, number][];
      for (const q of pairs) expect(q[0]).toBeGreaterThanOrEqual(round - 1);
      seen = Math.max(seen, pairs.length);
    }
    // The premises: the word was written, and the watch went past the first round and the one after it.
    expect(seen).toBeGreaterThan(0);
    expect(fx.slot.own['round'] as number).toBeGreaterThan(1);
  });

  it('l.226, the premise that says why a change of the share\'s fallback moves nothing: the build the game makes always names Quiver\'s share as a number', () => {
    expect(typeof falcons(first).state.build.derived.more['quiverHitShare']).toBe('number');
    expect(typeof falcons(evolved).state.build.derived.more['quiverHitShare']).toBe('number');
  });
});

describe('storm_falcons.ts, the sweep: the round\'s clock is held with a dive that is held (BALANCE-weapons.md l.75, aim_hold_when_empty; storm_falcons.ts l.209 to l.214)', () => {
  /** The ticks on which a dive started (storm_falcons.test.ts, starts). */
  function starts(fx: WeaponFixture, ticks: number, each?: () => void): number[] {
    const list: number[] = [];
    let seen = started(fx);
    for (let i = 0; i < ticks; i++) {
      each?.();
      run(fx, 1, liftMarks);
      if (started(fx) > seen) list.push(fx.state.clock.tick - 1);
      seen = started(fx);
    }
    return list;
  }
  // The rows of one falcon: its dives are a dive cooldown apart, and nothing else flies.
  const lone = rows.filter((r) => count(r) === 1);

  it('the premise: a row of the table has one falcon', () => {
    expect(lone.length).toBeGreaterThan(0);
  });

  for (const r of lone) {
    it(`${r.label}, l.214: nothing in reach for the wind-up's ticks, then a lone body: the falcon dives on the tick the body is laid and a dive cooldown after each dive, counted from that tick`, () => {
      const fx = falcons(r);
      const held = fx.ctx.ticks(windup);
      const p = fx.ctx.ticks(period(r));
      // The premise: the hold is shorter than a dive cooldown, so a clock not held would bring the next dive sooner.
      expect(held).toBeGreaterThan(0);
      expect(held).toBeLessThan(p);
      expect(starts(fx, held)).toEqual([]);
      close(fx);
      const began = starts(fx, p * WATCH);
      expect(began).toEqual(Array.from({ length: WATCH }, (_, i) => held + i * p));
      // l.232, "counted and timed as the frame's cycle counts one": the slot's word of the attack's start is
      // the tick of the last dive's start.
      expect(fx.slot.own['startAt']).toBe(began.at(-1));
    });

    it(`${r.label}, l.209, l.210: a target the test's hand carries from side to side of the knight, in reach, so that the dive never comes up with it: the falcon starts no second dive while its first is in the air; the body left to stand, it lands, and the dive after the next is a dive cooldown after it`, () => {
      const fx = falcons(r);
      const p = fx.ctx.ticks(period(r));
      const sides: Vec[] = [off(fx, reach * HALF), off(fx, -reach * HALF)].map(([dx, dy]) => ({ x: fx.state.rider.pos.x + dx, y: fx.state.rider.pos.y + dy }));
      const span = hypot(sides[0]!.x - sides[1]!.x, sides[0]!.y - sides[1]!.y);
      let side = 0;
      const target = still(fx, ...off(fx, reach * HALF));
      // The premise: the dive needs more than one tick to cross half the way between the two places.
      expect(span * HALF).toBeGreaterThan(speed * stepSeconds());
      const carry = () => {
        const [d] = dives(fx);
        if (d && hypot(d.x - target.pos.x, d.y - target.pos.y) < span * HALF) {
          side = 1 - side;
          target.pos = place(sides[side]!);
        }
      };
      fx.ctx.takeEvents();
      const early = starts(fx, p * WATCH, carry);
      expect(early).toEqual([0]);
      expect(dives(fx)).toHaveLength(1);
      expect(landed(fx)).toEqual([]);
      expect(fx.hits).toEqual([]);
      // The body is left to stand: the dive lands, and the falcon's next dive begins after it.
      const lands = toLanding(fx);
      expect(lands).toHaveLength(1);
      const later = starts(fx, p + p);
      expect(later.length).toBeGreaterThanOrEqual(PAIR);
      expect(later[0]!).toBeGreaterThan(lands[0]!.tick);
      expect(later[1]! - later[0]!).toBe(p);
    });
  }
});
