// THE STORMWARD SNARES, CLAUSE BY CLAUSE (src/sim/weapons/stormward_snares.ts; game-plan/BALANCE-weapons.md
// l.1009 to l.1023, its row; l.1104 to l.1109, its rules; l.96 to l.110, the chains' rule LR78; l.1239, its
// stats).
//
// WHY THIS FILE (Dec 11, 2026; the weapons builder's word of 11:50 AM MT, "take the next of them in that
// order"): 133 hand-written changes of stormward_snares.ts, one at a time, were run against the weapon's three
// own tests (stormward_snares.test.ts, stormward_snares_ring.test.ts, stormward_snares_wall.test.ts), then
// against the 14 other quick files of tests/sim/weapons that run its tick, then against seven files outside
// this folder that name it, then against the long files props_beyond_reach.test.ts and props_edges.test.ts.
// Each case below holds a clause that every one of them left green. What the file does not hold, and why,
// stands in work/reports/weapons_helper.md.
//
// No number of the game is typed here: every one is read from the data, from the plan's words (plan_words.ts)
// or from what the weapon said. The test's own numbers (twice, a half) are named and are no numbers of the game.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { Enemy, Fixture, SimEvent, Vec } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { planWord } from '../../../src/sim/weapons/plan_words';
import { forward, fusionRow, run, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

const ID = 'stormward_snares';
const r = fusionRow(ID);
type Stat = 'snap_damage' | 'bolt_damage' | 'snap_radius_L' | 'jumps' | 'jump_share' | 'jump_range_L' | 'lone_return_total_share';
const own = (stat: Stat) => settingNumber(`f_stormward_${stat}`);
const snap = own('snap_damage');
const bolt = own('bolt_damage');
const snapL = own('snap_radius_L');
const jumps = own('jumps');
const jump = bolt * own('jump_share');
const range = own('jump_range_L');
const lone = own('lone_return_total_share');
const trigger = settingNumber('w_snares_trigger_radius_L');
const strike = settingNumber('w_bell_strike_radius_L');
const first = planWord('w_snares_line_first_L');
const gap = planWord('w_snares_line_gap_L');
const area = settingNumber('area_mult_cap');

/** The test's own: twice, a half. No numbers of the game. */
const TWICE = 2;
const HALF = 1 / TWICE;

const storm = () => weaponFixture(ID, r.rank, r.form);
const blows = (fx: WeaponFixture) => fx.hits.filter((h) => h.kind !== 'status');
const of = (fx: WeaponFixture, e: Enemy) => blows(fx).filter((h) => h.enemyId === e.id);
/** The tick a snare of the first drop arms: a foe that stands on it then springs it, and its bolt is called (stormward_snares.test.ts, `armAt`). */
const armAt = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_snares_windup_s')) + fx.ctx.ticks(planWord('w_snares_armed_after_s'));
const jumpGap = (fx: Fixture) => fx.ctx.ticks(proseNumber('bell_chain_jump_gap_s'));
/** The ticks a bolt's strike circle is live (l.1239, "bolts as Bell": w_bell_hit_s). */
const liveT = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_bell_hit_s'));
const bolts = (fx: WeaponFixture) => (fx.slot.own['bolts'] ?? []) as { x: number; y: number }[];
/** The place of snare `i` of a drop, as an offset from the knight at the drop. */
const behind = (fx: Fixture, i: number) => -(first + i * gap) * forward(fx).x;
const place = (p: Vec): Vec => ({ x: p.x, y: p.y });
/** Off the line of snares by this: nearer than the jump's range, outside the snap and outside every snare's trigger. */
const step = (snapL + range) * HALF;
const boltShapes = (fx: WeaponFixture) => fx.state.shapes.filter((s) => s.weapon === ID && s.what === 'bolt');

type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
/** Step 7 alone for `ticks` ticks (helper.ts, `run`), with the beats `jump` of the weapon. */
function jumpBeats(fx: WeaponFixture, ticks: number): Fired[] {
  const fired: Fired[] = [];
  for (let i = 0; i < ticks; i++) {
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID && e.beat === 'jump') fired.push(e);
    fx.state.clock.tick += 1;
  }
  return fired;
}

describe('Stormward Snares: the bolt a snap calls (l.1107)', () => {
  it('the snared spot is the place of the foe that sprang the snare: a body that is no target, nearer the snare, is not it', () => {
    const fx = storm();
    expect(strike).toBeLessThan(trigger);
    const hidden = still(fx, behind(fx, 0), 0);
    hidden.targetable = false;
    // Inside the trigger circle, outside a strike circle laid on the snare itself.
    const edge = still(fx, behind(fx, 0), (strike + trigger) * HALF);
    run(fx, armAt(fx) + 1);
    expect(of(fx, edge).map((h) => h.amount)).toEqual([snap, bolt]);
    expect(bolts(fx).map((b) => [b.x, b.y])).toEqual([[edge.pos.x, edge.pos.y]]);
    expect(of(fx, hidden).length).toBe(0);
  });

  it('a foe that comes into the strike circle on its last tick is struck; one that comes a tick later is not', () => {
    const come = (after: (fx: Fixture) => number) => {
      const fx = storm();
      still(fx, behind(fx, 0), 0);
      run(fx, after(fx));
      const late = still(fx, behind(fx, 0), strike * HALF);
      run(fx, jumps * jumpGap(fx) + liveT(fx));
      return of(fx, late).map((h) => [h.amount, h.kind, h.tick]);
    };
    // The circle is live from the tick the bolt is called for w_bell_hit_s: its last tick is one short of that.
    const fx = storm();
    const last = armAt(fx) + liveT(fx) - 1;
    expect(come(() => last)).toEqual([[snap, 'area', last], [bolt, 'direct', last]]);
    expect(come(() => last + 1)).toEqual([]);
  });

  it('the scene is told the strike circle at its size under Area, from the tick the bolt is called to its last tick and no tick more', () => {
    const fx = storm();
    fx.state.build.derived.areaMult = area;
    const on = still(fx, behind(fx, 0), 0);
    const called = armAt(fx);
    const last = called + liveT(fx) - 1;
    for (let tick = 0; tick <= last + liveT(fx); tick++) {
      run(fx, 1);
      const shapes = boltShapes(fx);
      if (tick < called || tick > last) {
        expect(shapes.length).toBe(0);
        continue;
      }
      expect(shapes.map((s) => [s.from, s.until, s.shape])).toEqual([[called, last, { kind: 'circle', x: on.pos.x, y: on.pos.y, r: strike * area }]]);
    }
  });

  it('two bolts live on one tick are two shapes, each its own from its first tick to its last', () => {
    const fx = storm();
    const on = [still(fx, behind(fx, 0), 0), still(fx, behind(fx, 1), 0)];
    run(fx, armAt(fx));
    const where = new Map<number, unknown>();
    for (let i = 0; i < liveT(fx); i++) {
      run(fx, 1);
      const shapes = boltShapes(fx);
      expect(shapes.length).toBe(on.length);
      expect(new Set(shapes.map((s) => s.id)).size).toBe(on.length);
      for (const s of shapes) {
        if (!where.has(s.id)) where.set(s.id, s.shape);
        expect(s.shape).toEqual(where.get(s.id));
      }
    }
    const spot = (p: { x: number; y: number }) => `${p.x},${p.y}`;
    expect([...where.values()].map((s) => spot(s as Vec)).sort()).toEqual(on.map((e) => spot(e.pos)).sort());
  });

  it('a bolt keeps the build\'s Damage of the tick it was called for every body it strikes (BALANCE-build.md l.30)', () => {
    const fx = storm();
    const was = fx.state.build.derived.damageMult;
    const most = settingNumber('damage_mult_cap');
    expect(most).toBeGreaterThan(was);
    fx.state.build.derived.damageMult = most;
    const on = still(fx, behind(fx, 0), 0);
    run(fx, armAt(fx) + 1);
    const struck = (e: Enemy) => of(fx, e).filter((h) => h.kind === 'direct').map((h) => h.amount);
    expect(struck(on)).toEqual([bolt * most]);
    // The build's Damage falls back while the circle is live: a foe that comes into it then takes the bolt as it was called.
    fx.state.build.derived.damageMult = was;
    const late = still(fx, behind(fx, 0), strike * HALF);
    run(fx, 1);
    expect(struck(late)).toEqual([bolt * most]);
  });
});

describe('Stormward Snares: where the chain leaves from, and where it ends (LR78, l.96 to l.110)', () => {
  it('when the snap kills the foe that sprang the snare, the chain leaves from the first body the bolt struck: its returns land there', () => {
    const fx = storm();
    const on = still(fx, behind(fx, 0), 0);
    // The snap is all the health it has.
    on.hp = snap;
    const other = still(fx, behind(fx, 0), strike * HALF);
    const called = armAt(fx);
    run(fx, called + jumps * jumpGap(fx) + 1);
    expect(on.gone).toBe(true);
    expect(of(fx, on).map((h) => h.amount)).toEqual([snap]);
    const each = (bolt * lone) / jumps;
    expect(of(fx, other).map((h) => [h.amount, h.tick])).toEqual([
      [snap, called], [bolt, called],
      ...Array.from({ length: jumps }, (_, i) => [each, called + (i + 1) * jumpGap(fx)]),
    ]);
  });

  it('continues from a lethal first jump to a foe beyond the original bolt’s reach', () => {
    const fx = storm();
    const x = behind(fx, 0);
    still(fx, x, 0);
    const relay = still(fx, x, step);
    relay.hp = jump;
    const end = still(fx, x, step * TWICE);
    const beats = jumpBeats(fx, armAt(fx) + jumps * jumpGap(fx) + 1);
    expect(relay.gone).toBe(true);
    expect(of(fx, end).map(h => [h.amount, h.from])).toEqual([[jump, relay.pos]]);
    expect(beats.at(-1)).toMatchObject({ from: relay.pos, pos: end.pos });
  });

  it('when the body last hit is gone, the jump is measured from where the bolt struck, not from the knight', () => {
    const fx = storm();
    const on = still(fx, behind(fx, 0), 0);
    const spot = place(on.pos);
    const next = still(fx, behind(fx, 0), step);
    const called = armAt(fx);
    run(fx, called + 1);
    on.gone = true;
    // The knight has gone on, twice the jump's range along his way: no jump from him reaches the foe.
    fx.state.rider.pos.x += forward(fx).x * range * TWICE;
    fx.state.rider.pos.y += forward(fx).y * range * TWICE;
    run(fx, jumpGap(fx));
    expect(of(fx, next).map((h) => [h.amount, h.tick, h.kind, h.from])).toEqual([[jump, called + jumpGap(fx), 'direct', spot]]);
  });

  it('a jump goes to no body that is no target: the nearest foe behind it takes the jump', () => {
    const fx = storm();
    still(fx, behind(fx, 0), 0);
    const hidden = still(fx, behind(fx, 0), step);
    hidden.targetable = false;
    // To the other side, farther than the hidden body and inside the range.
    const seen = still(fx, behind(fx, 0), -(step + range) * HALF);
    const called = armAt(fx);
    run(fx, called + jumpGap(fx) + 1);
    expect(of(fx, seen).map((h) => [h.amount, h.tick])).toEqual([[jump, called + jumpGap(fx)]]);
    expect(of(fx, hidden).length).toBe(0);
  });

  // AS BUILT (LR78 names the reach, f_stormward_jump_range_L, "centre to centre"; l.1239 gives the weapon the
  // Snares' stats and its bolts the Bell's; no line makes the reach a size Area scales): held as it stands.
  it('Area does not lengthen the jump: a foe between the range and the range times Area takes none, and the bolt returns', () => {
    const fx = storm();
    fx.state.build.derived.areaMult = area;
    const on = still(fx, behind(fx, 0), 0);
    const out = still(fx, behind(fx, 0), (range + range * area) * HALF);
    run(fx, armAt(fx) + jumps * jumpGap(fx) + 1);
    expect(of(fx, out).length).toBe(0);
    // The snap, the bolt and every unused jump as a return.
    expect(of(fx, on).length).toBe([snap, bolt].length + jumps);
  });

  it('each jump is said at the body it goes to and is a hit from the body it leaves', () => {
    const fx = storm();
    expect(step * jumps).toBeGreaterThan(range);
    const line = Array.from({ length: jumps + 1 }, (_, i) => still(fx, behind(fx, 0), i * step));
    const called = armAt(fx);
    const said = jumpBeats(fx, called + jumps * jumpGap(fx) + 1);
    expect(said.map((e) => [e.tick, place(e.pos)])).toEqual(Array.from({ length: jumps }, (_, i) => [called + (i + 1) * jumpGap(fx), place(line[i + 1]!.pos)]));
    for (let i = 0; i < jumps; i++) expect(of(fx, line[i + 1]!).map((h) => [h.amount, h.from])).toEqual([[jump, place(line[i]!.pos)]]);
  });

  it('with the body last hit gone and no foe in reach the chain is over: a foe that comes into reach after takes nothing', () => {
    const fx = storm();
    const on = still(fx, behind(fx, 0), 0);
    run(fx, armAt(fx) + 1);
    on.gone = true;
    run(fx, jumpGap(fx));
    const late = still(fx, behind(fx, 0), step);
    run(fx, jumps * jumpGap(fx) + liveT(fx));
    expect(of(fx, late).length).toBe(0);
    expect(bolts(fx).length).toBe(0);
  });

  it('a body with no health left takes no return, gone or not (l.105, "if the body dies or is gone first")', () => {
    const fx = storm();
    const on = still(fx, behind(fx, 0), 0);
    run(fx, armAt(fx) + 1);
    expect(of(fx, on).map((h) => h.amount)).toEqual([snap, bolt]);
    on.hp = 0;
    run(fx, jumps * jumpGap(fx) + liveT(fx));
    expect(of(fx, on).map((h) => h.amount)).toEqual([snap, bolt]);
  });
});
