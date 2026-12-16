// LOT SG (under O3162; the lead's fr9xx of Dec 15, 2026, 3:27 PM MT), the sweep of src/sim/weapons/blight_curse.ts
// by hand: the changes no test caught that an outcome of the game moves with, held here by that outcome. No
// number of the game is typed: every length, time, share and count is read from the data; the factors named
// below are this test's own and name no value of the game.
//
// Held here (blight_curse.ts by its line on the head this file is committed over; the words are the file's own
// rules and the plan's, named at each case):
//   l.56, l.112, l.193  a thread's name carries its place among the live ones: two strikes of one tick are two
//                       shapes (frame.ts, writeShapes: said twice on a tick under one name, the first stands).
//   l.56                a thread's name carries its tick: a show is never said again (frame.ts, flash; the
//                       contract's guard shapeShowStrays).
//   l.64, l.101         a jump is measured from the body last hit where it stands now, and where it is gone
//                       from where it stood (BALANCE-weapons.md l.101).
//   l.104               a cast's first strike is the nearest IN THE VIEW (frame.ts, aimable) of where the
//                       knight is on the tick it strikes (the PICK at l.185 to l.186).
//   l.73, l.77          a burst's strike takes no other body's mark, and a body it struck that lives is cursed.
//   l.150 to l.157      a mark follows its body: a burst leaves from where the body was at the last look.
//   l.169               a burst of a boss that lives leaves from where the boss stands.
//   l.65, l.81          a boss is marked with the steps it had lost before the hit; a burst's own strike on a
//                       boss marks the steps after it (w_curse_pest_cascade is no).
//   l.139               a cursed boss that dies bursts for the steps it had left (BALANCE-weapons.md l.112).
//   l.144               a boss gone on this very tick is read by its record at the next look (the contract's
//                       revision 1).
//   l.182               with no foe in the view the cast holds: it is not spent.
// Each case bears the lines it holds in its name (l.104a, l.104b: two cases of one line).
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { noteDeparture, shapeShowStrays } from '../../../src/sim/contract/index';
import type { Enemy, WeaponShape } from '../../../src/sim/contract/index';
import { bossSteps } from '../../../src/sim/weapons/frame';
import { checkRows, liftMarks, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

const ID = 'blight_curse';
const rows = checkRows(ID);
const first = rows[0]!;
const evolved = rows.at(-1)!;

/** The test's own factors: they place bodies and size a boss, and name no value of the game. */
const HALF = 1 / 2;
const THIRD = 1 / 3;
const QUARTER = 1 / 4;
const TWICE = 2;

const damage = (r: CheckRow) => rowSetting('w_curse_damage', r);
const jumps = (r: CheckRow) => rowSetting('w_curse_jumps', r);
const reach = settingNumber('aim_reach_nearest_L');
const range = settingNumber('w_curse_jump_range_L');
const pestShare = settingNumber('w_curse_pestilence_share_evolved');
const pestJumps = settingNumber('w_curse_pest_jumps_evolved');
const maxThreads = settingNumber('w_curse_max_threads');
const every = settingNumber('boss_kill_proc_every_share');

const windup = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('w_curse_windup_s'));
const gap = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('w_curse_jump_gap_s'));
const period = (fx: WeaponFixture, r: CheckRow) => fx.ctx.ticks(rowSetting('w_curse_cooldown_s', r));
/** The ticks from a cast's start to the end of its chain, and one more. */
const chain = (fx: WeaponFixture, r: CheckRow) => windup(fx) + jumps(r) * gap(fx) + 1;
/** The ticks a whole burst takes from the look that sees the death, and a gap more. */
const burstSpan = (fx: WeaponFixture) => (pestJumps + TWICE) * gap(fx);

/** `n` still foes in a line away from the knight, each half a jump range from the last. */
function line(fx: WeaponFixture, n: number): Enemy[] {
  return Array.from({ length: n }, (_, i) => still(fx, reach * QUARTER + i * range * HALF, 0));
}

/** A body of a given health at an offset from the knight. */
function body(fx: WeaponFixture, dx: number, dy: number, hp: number, form: Enemy['form']): Enemy {
  const at = fx.state.rider.pos;
  return fx.modules.enemies.spawn(fx.state, fx.ctx, {
    body: 'still_target', form, pos: { x: at.x + dx, y: at.y + dy }, hpMult: 1, hp, slot: -1,
  });
}

/** The death of a body by another hand on the tick just ridden (the contract's revision 1). */
function slay(fx: WeaponFixture, e: Enemy): void {
  e.hp = 0;
  e.gone = true;
  noteDeparture(fx.state, e, true, null).tick = fx.state.clock.tick - 1;
}

/** The knight and the view are taken far behind the bodies: no cast finds a foe in reach from there. */
function leave(fx: WeaponFixture): void {
  const off = reach * settingNumber('rank_cap');
  fx.state.rider.pos.x -= off;
  fx.state.view.x -= off;
}

/** The threads shown on the tick just ridden. */
const shown = (fx: WeaponFixture): WeaponShape[] => fx.state.shapes.filter((s) => s.weapon === ID && s.show === true);
/** The tick just ridden. */
const tickRidden = (fx: WeaponFixture) => fx.state.clock.tick - 1;
/**
 * The hits landed from `from` on, by the body they landed on. Where the knight has left, every one of them is a
 * burst's (no cast finds a foe); they are not told by their amount, for a second burst on a body in one tick
 * lands on the first one's Rot.
 */
const hitsOn = (fx: WeaponFixture, from: number) => fx.hits.slice(from).map((h) => h.enemyId);

describe('the Blight Curse, the sweep: the threads shown', () => {
  const r = evolved;

  it('blight_curse.ts l.56 l.112 l.193: two cursed foes that die on one tick: each strike of their two bursts is a thread of its own on its tick', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foes = line(fx, jumps(r) + 1);
    run(fx, chain(fx, r), liftMarks);
    slay(fx, foes[0]!);
    slay(fx, foes.at(-1)!);
    const twice: number[] = [];
    for (let i = 0; i < burstSpan(fx); i++) {
      run(fx, 1, liftMarks);
      const struck = fx.hits.filter((h) => h.tick === tickRidden(fx)).length;
      expect(shown(fx).length).toBe(struck);
      if (struck > 1) twice.push(tickRidden(fx));
    }
    expect(twice.length).toBe(1 + pestJumps);
  });

  it('blight_curse.ts l.56: two cursed foes that die a tick apart: a thread shown on a tick is never the thread of the tick before', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foes = line(fx, jumps(r) + 1);
    run(fx, chain(fx, r), liftMarks);
    slay(fx, foes[0]!);
    let was: WeaponShape[] = [];
    const ticks: number[] = [];
    for (let i = 0; i <= burstSpan(fx); i++) {
      run(fx, 1, liftMarks);
      if (i === 0) slay(fx, foes.at(-1)!);
      expect(shapeShowStrays(was, fx.state.shapes)).toBe(false);
      if (shown(fx).length > 0) ticks.push(tickRidden(fx));
      was = fx.state.shapes;
    }
    // Every strike of the first burst is followed, a tick later, by a strike of the second.
    expect(ticks.filter((t) => ticks.includes(t + 1)).length).toBe(1 + pestJumps);
  });
});

describe('the Blight Curse, the sweep: where a jump is measured from, and whom the cast strikes first', () => {
  const r = first;

  it('blight_curse.ts l.64: the body last hit is gone: the jump is measured from where it stood, off the knight\'s own line', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const struck = still(fx, reach * QUARTER, reach * QUARTER);
    const beside = still(fx, reach * QUARTER, reach * QUARTER + range * HALF);
    run(fx, windup(fx) + 1);
    expect(fx.hits.map((h) => h.enemyId)).toEqual([struck.id]);
    slay(fx, struck);
    run(fx, gap(fx));
    expect(fx.hits.map((h) => h.enemyId)).toEqual([struck.id, beside.id]);
  });

  it('blight_curse.ts l.101: the body last hit has moved and stands: the jump is measured from where it stands now', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const struck = still(fx, reach * QUARTER, 0);
    const far = still(fx, reach * QUARTER + range * TWICE, 0);
    run(fx, windup(fx) + 1);
    expect(fx.hits.map((h) => h.enemyId)).toEqual([struck.id]);
    struck.pos.x = far.pos.x - range * HALF;
    run(fx, gap(fx));
    expect(fx.hits.map((h) => h.enemyId)).toEqual([struck.id, far.id]);
  });

  it('blight_curse.ts l.104a: the knight moves in the wind-up: the first strike is the nearest of where he is on the tick it strikes', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    still(fx, reach * QUARTER, 0);
    const behind = still(fx, -reach * (HALF + QUARTER), 0);
    run(fx, 1);
    fx.state.rider.pos.x -= reach * HALF;
    fx.state.view.x -= reach * HALF;
    run(fx, windup(fx));
    expect(fx.hits.map((h) => h.enemyId)).toEqual([behind.id]);
  });

  it('blight_curse.ts l.104b: a nearer foe in reach but out of the view: the first strike is the nearest in the view', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const seen = still(fx, reach * (HALF + QUARTER), 0);
    still(fx, -reach * HALF, 0);
    // The view is taken ahead until its near edge, the aim's margin with it, lies between the knight and the nearer foe.
    fx.state.view.x += fx.state.view.w / TWICE + settingNumber('aim_view_margin_L') - reach * QUARTER;
    run(fx, windup(fx) + 1);
    expect(fx.hits.map((h) => h.enemyId)).toEqual([seen.id]);
  });

  it('blight_curse.ts l.182: a foe in reach but out of the view: the cast holds, it is not spent, and it starts on the tick the foe is seen', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    still(fx, reach * QUARTER, 0);
    const off = fx.state.view.w;
    fx.state.view.x -= off;
    run(fx, period(fx, r) + windup(fx) + 1);
    expect(fx.slot.own['attackNo']).toBeUndefined();
    expect(fx.hits.length).toBe(0);
    fx.state.view.x += off;
    const at = fx.state.clock.tick;
    run(fx, windup(fx) + 1);
    expect(fx.hits.map((h) => h.tick)).toEqual([at + windup(fx)]);
  });
});

describe('the Blight Curse, the sweep: Pestilence, the marks', () => {
  const r = evolved;

  it('blight_curse.ts l.73 l.77: after a burst\'s strikes a cursed foe it did not strike still bursts, and so does a foe it struck that lives', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foes = line(fx, jumps(r) + 1);
    run(fx, chain(fx, r), liftMarks);
    leave(fx);
    let from = fx.hits.length;
    slay(fx, foes[0]!);
    run(fx, burstSpan(fx), liftMarks);
    const inner = foes.slice(1, -1).map((e) => e.id);
    expect(inner.length).toBe(1 + pestJumps);
    expect(hitsOn(fx, from)).toEqual(inner);
    // The last of the line: no burst struck it.
    from = fx.hits.length;
    slay(fx, foes.at(-1)!);
    run(fx, burstSpan(fx), liftMarks);
    expect(hitsOn(fx, from)).toEqual(inner.slice().reverse());
    // The second of the line: both bursts struck it, and it lives.
    from = fx.hits.length;
    slay(fx, foes[1]!);
    run(fx, burstSpan(fx), liftMarks);
    expect(hitsOn(fx, from)).toEqual(inner.slice(1));
  });

  it('blight_curse.ts l.155 l.156 l.157: a cursed foe that moves and then dies: its burst leaves from where it was, along and across', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const cursed = still(fx, reach * QUARTER, 0);
    const to = { x: cursed.pos.x + range * TWICE, y: cursed.pos.y + range * TWICE };
    const near = still(fx, reach * QUARTER + range * TWICE + range * HALF, range * TWICE + range * HALF);
    run(fx, chain(fx, r), liftMarks);
    expect(fx.hits.some((h) => h.enemyId === near.id)).toBe(false);
    leave(fx);
    cursed.pos.x = to.x;
    cursed.pos.y = to.y;
    run(fx, 1, liftMarks);
    const from = fx.hits.length;
    slay(fx, cursed);
    run(fx, burstSpan(fx), liftMarks);
    expect(hitsOn(fx, from)).toEqual([near.id]);
  });
});

describe('the Blight Curse, the sweep: Pestilence on a boss', () => {
  const r = evolved;
  /** A boss a cast's strike takes half a step of: the strike alone makes no burst. */
  const boss = (fx: WeaponFixture) => body(fx, reach * QUARTER, 0, damage(r) / every / HALF, 'boss');

  it('blight_curse.ts l.150 l.151: a cursed boss that moves, loses a step and dies before the strike: the burst leaves from where it was at the look', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const b = boss(fx);
    const to = { x: b.pos.x + range * TWICE, y: b.pos.y + range * TWICE };
    const near = still(fx, reach * QUARTER + range * TWICE + range * HALF, range * TWICE + range * HALF);
    run(fx, chain(fx, r), liftMarks);
    expect(fx.hits.every((h) => h.enemyId === b.id)).toBe(true);
    leave(fx);
    b.pos.x = to.x;
    b.pos.y = to.y;
    b.hp -= b.maxHp * every;
    run(fx, 1, liftMarks);
    expect((fx.slot.own['threads'] as unknown[]).length).toBe(1);
    const from = fx.hits.length;
    slay(fx, b);
    run(fx, burstSpan(fx), liftMarks);
    const after = hitsOn(fx, from);
    expect(after.length).toBeGreaterThan(0);
    expect(after.every((id) => id === near.id)).toBe(true);
  });

  it('blight_curse.ts l.169: a cursed boss that loses a step and moves before the strike: the burst leaves from where it stands', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const b = boss(fx);
    const near = still(fx, reach * QUARTER + range * TWICE + range * HALF, 0);
    run(fx, chain(fx, r), liftMarks);
    expect(fx.hits.every((h) => h.enemyId === b.id)).toBe(true);
    leave(fx);
    b.hp -= b.maxHp * every;
    run(fx, 1, liftMarks);
    expect((fx.slot.own['threads'] as unknown[]).length).toBe(1);
    const from = fx.hits.length;
    b.pos.x += range * TWICE;
    run(fx, burstSpan(fx), liftMarks);
    expect(hitsOn(fx, from)).toEqual([near.id]);
  });

  it('blight_curse.ts l.65: a boss first cursed after it lost steps of its health does not burst for those', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const b = boss(fx);
    still(fx, reach * QUARTER + range * HALF, 0);
    b.hp -= b.maxHp * THIRD;
    const lost = bossSteps(b);
    expect(lost).toBeGreaterThan(0);
    run(fx, chain(fx, r) + burstSpan(fx), liftMarks);
    expect(fx.hits.some((h) => h.enemyId === b.id)).toBe(true);
    expect(bossSteps(b)).toBe(lost);
    // The cast alone: its strike, its jump to the foe beside, its returns.
    expect(fx.hits.length).toBe(1 + jumps(r));
  });

  it('blight_curse.ts l.81: a boss a burst strikes does not burst for the steps that strike took', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const cursed = still(fx, reach * QUARTER, 0);
    // A boss far from the cast, of which one burst strike takes a step and a half; a foe beyond it.
    const at = reach * QUARTER + range * TWICE * TWICE;
    const b = body(fx, at, 0, (damage(r) * pestShare) / every / (1 + HALF), 'boss');
    const beyond = still(fx, at + range * (HALF + QUARTER), 0);
    run(fx, chain(fx, r), liftMarks);
    expect(fx.hits.every((h) => h.enemyId === cursed.id)).toBe(true);
    leave(fx);
    cursed.pos.x = b.pos.x - range * HALF;
    run(fx, 1, liftMarks);
    const from = fx.hits.length;
    slay(fx, cursed);
    run(fx, burstSpan(fx) + burstSpan(fx), liftMarks);
    expect(bossSteps(b)).toBeGreaterThan(0);
    expect(hitsOn(fx, from)).toEqual([b.id, beyond.id]);
  });

  it('blight_curse.ts l.139: a cursed boss that dies bursts for the steps it had left, as many as the threads allow, a jump gap after the look', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const b = boss(fx);
    const beside = still(fx, reach * QUARTER + range * HALF, 0);
    run(fx, chain(fx, r), liftMarks);
    leave(fx);
    const left = bossSteps(b, 0) - bossSteps(b);
    expect(left).toBeGreaterThan(1);
    const from = fx.hits.length;
    const at = fx.state.clock.tick;
    slay(fx, b);
    run(fx, burstSpan(fx), liftMarks);
    const after = fx.hits.slice(from);
    expect(after.length).toBe(Math.min(left, maxThreads));
    expect(after.every((h) => h.enemyId === beside.id && h.tick === at + gap(fx))).toBe(true);
  });

  it('blight_curse.ts l.144: a cursed boss gone on this very tick: its record is read at the next look, and its bursts strike a jump gap after that', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const b = boss(fx);
    const beside = still(fx, reach * QUARTER + range * HALF, 0);
    run(fx, chain(fx, r), liftMarks);
    leave(fx);
    const from = fx.hits.length;
    const at = fx.state.clock.tick;
    b.hp = 0;
    b.gone = true;
    expect(noteDeparture(fx.state, b, true, null).tick).toBe(at);
    run(fx, burstSpan(fx), liftMarks);
    const after = fx.hits.slice(from);
    expect(after.length).toBeGreaterThan(0);
    expect(after.every((h) => h.enemyId === beside.id && h.tick === at + 1 + gap(fx))).toBe(true);
  });
});
