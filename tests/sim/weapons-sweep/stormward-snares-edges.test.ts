// THE EDGES OF THE STORMWARD SNARES THAT NO FAST TEST HELD (the lead's wh33 of Dec 10, 2026, 10:39 PM MT: the
// sweep goes on, four weapon files a lot; the weapons' builder's word of 10:42 PM: stormward_snares.ts).
//
// HOW THEY WERE FOUND: every one of the 32 places of src/sim/weapons/stormward_snares.ts where one sign may
// be turned (the seed 20261210 draws 40 where a file has more), each ridden alone against 109 files of
// tests/sim/weapons (every file that rides no long loop bed, iron_snares_ring.test.ts and
// stormward_snares_ring.test.ts). A change that stood is held here by a clause that is red on the change and
// green on the rule as it stands. Each clause names its place (the line of stormward_snares.ts at main
// caf5e0f3) and the sign that stood.
//
// NAMED AS READ, no clause:
//  - l.75, `b.last < 0` turned to `<=`: `b.last` is -1 or the id of a body, and the ids of bodies begin at 1
//    (src/sim/contract/state.ts, `nextId`), so nought is never met.
//  - l.103, `b.jumps <= 0` turned to `<`: a bolt is called with the row's jumps, more than none; its chain is
//    over (`nextAt` -1) on the tick its last jump is spent (l.120), and where its jumps are turned to returns
//    (l.130 to l.132) the returns are drawn first (l.90): a chain with no jump and no return left is never
//    asked for its next.
//  - l.155, `b.nextAt >= 0` turned to `>`: `nextAt` is -1 or a tick a jump gap after the tick a bolt is called,
//    and a bolt is called no sooner than a snare is armed, after the wind-up: nought is never met.
//
// AS BUILT, held as built: a bolt whose chain is over and whose strike circle is over is kept no longer in
// the weapon's own list (l.157); the builder's own tests read that list empty some ticks later.
//
// No number of the game is typed: every amount, time and length is read from the data or from the bed.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { planWord } from '../../../src/sim/weapons/plan_words';
import { forward, fusionRow, run, still, weaponFixture } from '../weapons/helper';
import type { WeaponFixture } from '../weapons/helper';

const ID = 'stormward_snares';
const r = fusionRow(ID);
const snap = settingNumber('f_stormward_snap_damage');
const bolt = settingNumber('f_stormward_bolt_damage');
const jumps = settingNumber('f_stormward_jumps');
const lone = settingNumber('f_stormward_lone_return_total_share');
const range = settingNumber('f_stormward_jump_range_L');
const snapL = settingNumber('f_stormward_snap_radius_L');
const strike = settingNumber('w_bell_strike_radius_L');
const first = planWord('w_snares_line_first_L');
const half = (n: number): number => n / [n, n].length;

const storm = (): WeaponFixture => weaponFixture(ID, r.rank, r.form);
/** The tick the first line's snares are armed (stormward_snares.test.ts, `armAt`). */
const armAt = (fx: WeaponFixture): number => fx.ctx.ticks(settingNumber('w_snares_windup_s')) + fx.ctx.ticks(planWord('w_snares_armed_after_s'));
const jumpGap = (fx: WeaponFixture): number => fx.ctx.ticks(proseNumber('bell_chain_jump_gap_s'));
/** Where the first snare of a line lies, behind the knight (stormward_snares.test.ts, `behind`). */
const snareX = (fx: WeaponFixture): number => -first * forward(fx).x;
const of = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.kind !== 'status' && h.enemyId === e.id);
const bolts = (fx: WeaponFixture): unknown[] => (fx.slot.own['bolts'] ?? []) as unknown[];

describe('a body that is dead and not yet gone (stormward_snares.ts, `standing`, l.38)', () => {
  it('l.38, `e.hp > 0` turned to `>= 0`: if the body is dead before its returns are drawn, though the field has not yet taken it away, the returns left are dropped', () => {
    const fx = storm();
    const on = still(fx, snareX(fx), [].length);
    // The premise: a lone body draws more returns than one, so one is left to drop.
    expect(jumps).toBeGreaterThan(1);
    run(fx, armAt(fx) + jumpGap(fx) + 1);
    const dealt = of(fx, on).length;
    expect(dealt).toBe([on, on, on].length);
    // Dead by another hand, and still in the field's list.
    on.hp = [].length;
    expect(on.gone).toBe(false);
    run(fx, jumpGap(fx) * (jumps + 1));
    expect(of(fx, on).length).toBe(dealt);
    expect(bolts(fx).length).toBe([].length);
  });
});

describe('the order a bolt strikes the bodies in its circle (stormward_snares.ts, `strike`, l.68)', () => {
  /** The three bodies of the bed by the order they are laid in: the one on the snare, one nearer to it and one farther, both inside the strike circle. */
  const PLACES = { target: [].length, near: half(half(strike)), far: -half(strike) };
  type Name = keyof typeof PLACES;
  const ORDERS: { laid: Name[] }[] = [
    { laid: ['target', 'near', 'far'] }, { laid: ['target', 'far', 'near'] }, { laid: ['near', 'target', 'far'] },
    { laid: ['near', 'far', 'target'] }, { laid: ['far', 'target', 'near'] }, { laid: ['far', 'near', 'target'] },
  ];
  it.each(ORDERS)('l.68, `q.id === b.target` and `p.id === b.target` each turned to `!==`, and `||` turned to `&&`: laid in the order $laid, the foe that sprang the snare is struck first, then the nearer to the bolt, then the farther', ({ laid }) => {
    const fx = storm();
    const bodies = {} as Record<Name, Enemy>;
    for (const name of laid) bodies[name] = still(fx, snareX(fx), PLACES[name]);
    run(fx, armAt(fx) + 1);
    const struck = fx.hits.filter((h) => h.kind === 'direct' && h.amount === bolt).map((h) => h.enemyId);
    expect(struck).toEqual([bodies.target.id, bodies.near.id, bodies.far.id]);
  });
});

describe('a bolt whose snared foe died of the snap (stormward_snares.ts, `strike`, l.75)', () => {
  it('l.75, `e.id === b.target || b.last < 0` turned to `&&`: with its target not struck, the chain leaves from the first body the bolt struck: alone, that body draws the unused jumps as returns', () => {
    const fx = storm();
    // The foe on the snare dies of the snap; the other stands inside the strike circle laid on its place.
    const target = fx.modules.enemies.spawn(fx.state, fx.ctx, { body: 'still_target', form: 'regular', pos: { x: snareX(fx), y: [].length }, hpMult: 1, hp: snap, slot: -1 });
    const other = still(fx, snareX(fx), half(strike));
    run(fx, armAt(fx) + jumps * jumpGap(fx) + 1);
    // The premise: the snared foe took the snap alone and is gone; no bolt struck it.
    expect(target.gone).toBe(true);
    expect(of(fx, target).map((h) => h.amount)).toEqual([snap]);
    const each = (bolt * lone) / jumps;
    expect(of(fx, other).map((h) => [h.amount, h.tick])).toEqual([
      [snap, armAt(fx)], [bolt, armAt(fx)],
      ...Array.from({ length: jumps }, (_, i) => [each, armAt(fx) + (i + 1) * jumpGap(fx)]),
    ]);
  });
});

describe('a bolt whose chain is over is kept no longer (stormward_snares.ts, `chain`, l.100 and l.120)', () => {
  /** The ticks from a bolt's call to the last of its jumps or returns. */
  const chainTicks = (fx: WeaponFixture): number => jumps * jumpGap(fx);

  it('l.100, `b.back > 0` turned to `>= 0`: on the tick its last return is drawn the bolt\'s chain is over, and the weapon keeps it no longer', () => {
    const fx = storm();
    const on = still(fx, snareX(fx), [].length);
    // The premise: the strike circle is over before the last return.
    expect(fx.ctx.ticks(settingNumber('w_bell_hit_s'))).toBeLessThanOrEqual(chainTicks(fx));
    run(fx, armAt(fx) + chainTicks(fx));
    expect(bolts(fx).length).toBe(1);
    run(fx, 1);
    expect(of(fx, on).filter((h) => h.tick === armAt(fx) + chainTicks(fx)).length).toBe(1);
    expect(bolts(fx).length).toBe([].length);
  });

  it('l.120, `b.jumps > 0` turned to `>= 0`: on the tick its last jump is spent the bolt\'s chain is over, and the weapon keeps it no longer', () => {
    const fx = storm();
    // A foe on the first snare and the row's jumps of others, each nearer than the jump's range and outside the snap (stormward_snares.test.ts, `row`).
    const step = half(snapL + range);
    const line = Array.from({ length: jumps + 1 }, (_, i) => still(fx, snareX(fx), i * step));
    expect(fx.ctx.ticks(settingNumber('w_bell_hit_s'))).toBeLessThanOrEqual(chainTicks(fx));
    run(fx, armAt(fx) + chainTicks(fx));
    expect(bolts(fx).length).toBe(1);
    run(fx, 1);
    expect(of(fx, line.at(-1)!).map((h) => h.tick)).toEqual([armAt(fx) + chainTicks(fx)]);
    expect(bolts(fx).length).toBe([].length);
  });
});

describe('the bolt\'s circle that is shown (stormward_snares.ts, `tick`, l.152)', () => {
  it('l.152, `until: b.until - 1` turned to `+ 1`: the bolt\'s circle is shown on the snared foe for the Bell\'s hit time, and on each of those ticks it says the last of them as its end', () => {
    const fx = storm();
    const on = still(fx, snareX(fx), [].length);
    const live = fx.ctx.ticks(settingNumber('w_bell_hit_s'));
    expect(live).toBeGreaterThan(1);
    run(fx, armAt(fx));
    const said = () => fx.state.shapes.filter((s) => s.weapon === ID && s.what === 'bolt').map((s) => [s.from, s.until, s.phase, s.shape]);
    expect(said()).toEqual([]);
    for (let i = 0; i < live; i++) {
      run(fx, 1);
      expect(said()).toEqual([[armAt(fx), armAt(fx) + live - 1, 'live', { kind: 'circle', x: on.pos.x, y: on.pos.y, r: strike }]]);
    }
    run(fx, 1);
    expect(said()).toEqual([]);
  });
});
