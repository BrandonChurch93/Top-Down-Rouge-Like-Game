// THE EDGES OF THE BLIGHT CURSE THAT NO FAST TEST HELD (the lead's wh32 of Dec 10, 2026, 8:51 PM MT: the sweep
// of small changes on the next four files the weapons' builder names; his word of 8:55 PM: blight_curse.ts).
//
// HOW THEY WERE FOUND: 40 small changes of src/sim/weapons/blight_curse.ts, drawn by the seed 20261210 from
// the 58 places where one sign may be turned, each ridden alone against 108 files of tests/sim/weapons
// (every file that rides no long loop bed, and iron_snares_ring.test.ts). A change that stood is held here
// by a clause that is red on the change and green on the rule as it stands. Each clause names its place
// (the line of blight_curse.ts at main caf5e0f3) and the sign that stood.
//
// NAMED AS READ, no clause:
//  - l.103, l.109 and l.112, `t.last < 0` turned to `<=`: `t.last` is -1 or the id of a body, and the ids of
//    bodies begin at 1 (src/sim/contract/state.ts, `nextId`), so nought is never met.
//  - l.139, `left.tick < m.until` turned to `<=`: a death of the tick `until` is read a tick later, and by
//    then the mark is dropped (l.140, on the tick `until`): no mark stands to read it.
//  - l.193, `t.left > 0` turned to `>= 0`: a thread is laid with one strike and more, and one with nothing
//    left is dropped on the tick it is spent (l.195): none with nought is met.
//
// No number of the game is typed: every amount, time and length is read from the data or from the bed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { noteDeparture } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, rowSetting, run, still, weaponFixture } from '../weapons/helper';
import type { CheckRow, WeaponFixture } from '../weapons/helper';

const CURSE = 'blight_curse';
const rows = checkRows(CURSE);
const cooldown = (r: CheckRow): number => rowSetting('w_curse_cooldown_s', r);
const jumps = (r: CheckRow): number => rowSetting('w_curse_jumps', r);
const reach = settingNumber('aim_reach_nearest_L');
const half = (n: number): number => n / [n, n].length;
const windup = (fx: WeaponFixture): number => fx.ctx.ticks(settingNumber('w_curse_windup_s'));
const gap = (fx: WeaponFixture): number => fx.ctx.ticks(settingNumber('w_curse_jump_gap_s'));
const range = settingNumber('w_curse_jump_range_L');
/** Pestilence: the evolved row, the one whose cursed foes burst. */
const PEST = rows.at(-1)!;
const pestJumps = settingNumber('w_curse_pest_jumps_evolved');

/** `n` still foes in a line away from the knight, each half a jump range from the last (blight_curse.test.ts, `line`). */
function line(fx: WeaponFixture, n: number): Enemy[] {
  return Array.from({ length: n }, (_, i) => still(fx, half(half(reach)) + i * half(range), 0));
}
/** The death of a body by another hand on the tick just ridden, noted as the real enemies note it (blight_curse.test.ts, `slay`). */
function slay(fx: WeaponFixture, e: Enemy): void {
  e.hp = 0;
  e.gone = true;
  noteDeparture(fx.state, e, true, null).tick = fx.state.clock.tick - 1;
}
type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
/** Step 7 alone for `ticks` ticks, as helper.ts's `run`, with every weaponFired kept (fire_beat.test.ts, `watch`). */
function watch(fx: WeaponFixture, ticks: number): Fired[] {
  const fired: Fired[] = [];
  for (let i = 0; i < ticks; i++) {
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired') fired.push(e);
    fx.state.clock.tick += 1;
  }
  return fired;
}

describe('a target that stands (blight_curse.ts, `standing`, l.41)', () => {
  it.each(rows)('l.41, `e.hp > 0` turned to `>= 0`, $label: a lone target whose health is spent to nought, not yet off the field, takes no return of the thread', (r) => {
    const fx = weaponFixture(CURSE, r.rank, r.form);
    const lone = still(fx, half(reach), 0);
    run(fx, windup(fx) + 1);
    expect(fx.hits.length).toBe(1);
    // The scene, laid by this test's hand: its health is nought and it is not yet gone.
    lone.hp = 0;
    expect(lone.gone).toBe(false);
    run(fx, fx.ctx.ticks(cooldown(r)) - windup(fx) - 1);
    expect(jumps(r)).toBeGreaterThan(0);
    expect(fx.hits.length).toBe(1);
  });
});

describe('what a burst\'s thread says as it goes (blight_curse.ts, `advance`, l.109)', () => {
  it('l.109, `t.left === 1 + row(f, \'pest_jumps\')` turned to `!==`: a burst says `burst` where the cursed foe died and no `jump` for its first strike; each jump after it says `jump` at the body it strikes', () => {
    const fx = weaponFixture(CURSE, PEST.rank, PEST.form);
    const foes = line(fx, jumps(PEST) + 1);
    const chain = windup(fx) + jumps(PEST) * gap(fx) + 1;
    run(fx, chain);
    expect(fx.hits.length).toBe(jumps(PEST) + 1);
    const struck = fx.hits.length;
    // The premise: the burst's whole thread is over before the next cast begins.
    const whole = (pestJumps + 1) * gap(fx) + 1;
    expect(chain + whole).toBeLessThan(fx.ctx.ticks(cooldown(PEST)));
    expect(foes.length).toBeGreaterThan(pestJumps + 1);
    slay(fx, foes[0]!);
    const said = watch(fx, whole);
    expect(fx.hits.slice(struck).map((h) => h.enemyId)).toEqual(foes.slice(1, pestJumps + 1 + 1).map((e) => e.id));
    expect(said.filter((e) => e.beat === 'burst').map((e) => e.pos)).toEqual([foes[0]!.pos]);
    expect(said.filter((e) => e.beat === 'jump').map((e) => e.pos)).toEqual(foes.slice(1 + 1, pestJumps + 1 + 1).map((e) => e.pos));
  });
});

describe('where a cast\'s thread begins (blight_curse.ts, `advance`, l.112)', () => {
  it.each(rows)('l.112, `t.last < 0 && !t.pest` turned to `t.pest`, $label: the first strike\'s thread is drawn from where the knight stands as it lands, not from where he stood as the cast began', (r) => {
    const fx = weaponFixture(CURSE, r.rank, r.form);
    const foe = still(fx, half(reach), 0);
    run(fx, windup(fx));
    expect(fx.hits.length).toBe(0);
    // The knight is carried off during the wind-up, by this test's hand: a quarter of the reach further from the foe.
    const stood = { ...fx.state.rider.pos };
    fx.state.rider.pos.x -= half(half(reach));
    fx.state.view.x -= half(half(reach));
    run(fx, 1);
    expect(fx.hits.map((h) => h.enemyId)).toEqual([foe.id]);
    const threads = fx.state.shapes.filter((s) => s.weapon === CURSE).map((s) => s.shape);
    expect(threads.length).toBe(1);
    const thread = threads[0]!;
    if (thread.kind !== 'capsule') throw new Error('a thread is a capsule');
    expect({ x: thread.x0, y: thread.y0 }).toEqual(fx.state.rider.pos);
    expect({ x: thread.x0, y: thread.y0 }).not.toEqual(stood);
    expect({ x: thread.x1, y: thread.y1 }).toEqual(foe.pos);
  });
});

describe('the last tick a cursed boss bursts on (blight_curse.ts, `bursts`, l.140)', () => {
  const share = settingNumber('boss_kill_proc_every_share');
  const damage = rowSetting('w_curse_damage', PEST);
  const rot = (fx: WeaponFixture): number => fx.ctx.ticks(rowSetting('w_curse_rot_s', PEST));

  /** A cursed boss loses a whole step of its health by another hand just before the tick `early` ticks short of its Rot time's end; the hits a burst of it lands after. */
  function lostStep(early: number): number {
    const fx = weaponFixture(CURSE, PEST.rank, PEST.form);
    const at = fx.state.rider.pos;
    // A boss the strike alone takes no whole step from: a step of it is the strike as many times over as there are ranks.
    const hp = (damage * settingNumber('rank_cap')) / share;
    const boss = fx.modules.enemies.spawn(fx.state, fx.ctx, { body: 'still_target', form: 'boss', pos: { x: at.x + half(half(reach)), y: at.y }, hpMult: 1, hp, slot: -1 });
    still(fx, half(half(reach)) + half(range), 0);
    const chain = windup(fx) + jumps(PEST) * gap(fx) + 1;
    run(fx, chain);
    const until = windup(fx) + rot(fx);
    const marks = fx.slot.own['marks'] as { id: number; until: number }[];
    expect(marks.find((m) => m.id === boss.id)!.until).toBe(until);
    // The knight rides out of reach: the curse holds and strikes no more (blight_curse.test.ts, "a foe whose Rot time has run out").
    fx.state.rider.pos.x -= reach + reach;
    fx.state.view.x -= reach + reach;
    run(fx, until - early - fx.state.clock.tick);
    expect(fx.state.clock.tick).toBe(until - early);
    const before = fx.hits.length;
    boss.hp -= boss.maxHp * share;
    expect(boss.hp).toBeGreaterThan(0);
    run(fx, gap(fx) + early + 1);
    return fx.hits.length - before;
  }

  it('the premise: the cast is over and the knight away long before the Rot time ends', () => {
    const fx = weaponFixture(CURSE, PEST.rank, PEST.form);
    expect(windup(fx) + jumps(PEST) * gap(fx) + 1).toBeLessThan(windup(fx) + rot(fx) - 1);
  });

  it('a step lost on the last tick inside the Rot time bursts', () => {
    expect(lostStep(1)).toBeGreaterThan(0);
  });

  it('l.140, `m.until <= f.now` turned to `<`: a step lost as the Rot time ends bursts into nothing: the foe is cursed no more', () => {
    expect(lostStep(0)).toBe(0);
  });
});

describe('the wind-up of a cast that is hurried (blight_curse.ts, `tick`, l.189)', () => {
  it.each(rows)('l.189, `num(\'w_curse_windup_s\') * scale` turned to `/`, $label: at the shortest cooldown the wind-up shrinks by the cast\'s scale, period over the cast\'s whole time', (r) => {
    const fx = weaponFixture(CURSE, r.rank, r.form);
    // PICK of this test: a rate no build reaches, laid by hand, so the period is the game's shortest cooldown.
    const period = settingNumber('cooldown_min_s');
    fx.state.build.derived.attackRateMult = cooldown(r) / period;
    const scale = period / settingNumber('w_curse_anim_s');
    // The premise: the shortest cooldown is shorter than the cast's whole time, so the cast is scaled.
    expect(scale).toBeLessThan(1);
    const short = fx.ctx.ticks(settingNumber('w_curse_windup_s') * scale);
    expect(short).toBeLessThan(fx.ctx.ticks(settingNumber('w_curse_windup_s') / scale));
    const foe = still(fx, half(reach), 0);
    run(fx, short + 1);
    expect(fx.hits.map((h) => [h.enemyId, h.tick])).toEqual([[foe.id, short]]);
  });
});
