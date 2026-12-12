// THE BLIGHT CURSE, CLAUSE BY CLAUSE (src/sim/weapons/blight_curse.ts; game-plan/BALANCE-weapons.md l.888 to
// l.935, the shared rules of a chain l.96 to l.112; game-plan/SOUND.md l.329, l.330).
//
// WHY THIS FILE (Dec 11, 2026; the weapons builder's word of 11:50 AM MT, "after rune_stones.ts take the next
// of them in that order"): 123 hand-written changes of blight_curse.ts, one at a time, were run against the 10
// quick files of tests/sim that name the weapon (MEASURED: 78 turned a test red, 45 left all 543 green). Each
// case below holds a clause that one of the 45 took away. What the file does not hold, and why, stands in
// work/reports/weapons_helper.md.
//
// HOW A CASE IS LAID: one cast is begun by the weapon itself on its first tick and its next cast is put off.
// Where a clause speaks of two curses at once, the second is a COPY of the cast's own thread laid beside it
// in the slot by hand; where it speaks of a death by another hand, the death is noted in state.departed as
// the enemies note it; a body that walks is moved by hand. Each is a made state: what the Curse does from
// there is the weapon's own.
//
// No number of the game is typed here: every one is read from the data, from the slot or from what the
// weapon said. The test's own numbers (a half, a quarter, twice, eightfold) are named and are no number of
// the game.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingFlag, settingNumber } from '../../../src/data/index';
import { noteDeparture } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, WeaponShape } from '../../../src/sim/contract/index';
import { bossSteps } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, closerViews, rowSetting, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'blight_curse';
const rows = checkRows(ID);
/** The first row of the plan's check, and its evolved row (Pestilence). */
const first = rows[0]!;
const evolved = rows.at(-1)!;
const damage = (r: CheckRow) => rowSetting('w_curse_damage', r);
const jumps = (r: CheckRow) => rowSetting('w_curse_jumps', r);
const cooldown = (r: CheckRow) => rowSetting('w_curse_cooldown_s', r);
const reach = settingNumber('aim_reach_nearest_L');
const range = settingNumber('w_curse_jump_range_L');
const margin = settingNumber('aim_view_margin_L');
const pestShare = settingNumber('w_curse_pestilence_share_evolved');
const pestJumps = settingNumber('w_curse_pest_jumps_evolved');
const maxThreads = settingNumber('w_curse_max_threads');
const stepShare = settingNumber('boss_kill_proc_every_share');
const windupS = settingNumber('w_curse_windup_s');
const animS = settingNumber('w_curse_anim_s');
const gapS = settingNumber('w_curse_jump_gap_s');

/** The test's own: a half, a quarter, twice, eightfold. No number of the game. */
const HALF = 2;
const QUARTER = 4;
const TWICE = 2;
const AMPLE = 8;

/** A curse as the weapon keeps it (blight_curse.ts, Thread), and a cursed body (Mark). */
interface Thread {
  taken: number[]; amount: number; last: number; x: number; y: number; left: number; nextAt: number;
  share: number; pest: boolean; back: number;
}
interface Mark { id: number; until: number; x: number; y: number; steps: number; all: number }
const threads = (fx: WeaponFixture) => (fx.slot.own['threads'] ?? []) as unknown as Thread[];
const marks = (fx: WeaponFixture) => (fx.slot.own['marks'] ?? []) as unknown as Mark[];

type Fired = Extract<SimEvent, { type: 'weaponFired' }> & { tick: number };
/** What the weapon said and showed on one tick. */
interface Seen { tick: number; fired: Fired[]; shapes: WeaponShape[] }

/** Step 7 alone for `ticks` ticks (helper.ts, `run`), with each tick's beats and the shapes that stand after it. */
function watch(fx: WeaponFixture, ticks: number): Seen[] {
  const seen: Seen[] = [];
  for (let i = 0; i < ticks; i++) {
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    const tick = fx.state.clock.tick;
    const fired: Fired[] = [];
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID) fired.push({ ...e, tick });
    seen.push({ tick, fired, shapes: fx.state.shapes.filter((s) => s.weapon === ID).map((s) => ({ ...s })) });
    fx.state.clock.tick += 1;
  }
  return seen;
}
/** Step 7 for every tick before `tick`: the next tick fired is `tick` itself. */
const until = (fx: WeaponFixture, tick: number) => watch(fx, tick - fx.state.clock.tick);
const said = (seen: Seen[], beat: Fired['beat']) => seen.flatMap((t) => t.fired).filter((b) => b.beat === beat);

const W = (fx: WeaponFixture) => fx.ctx.ticks(windupS);
const G = (fx: WeaponFixture) => fx.ctx.ticks(gapS);
/** The last tick a cast begun at `at` can strike or return on. */
const chainEnd = (fx: WeaponFixture, r: CheckRow, at: number) => at + W(fx) + jumps(r) * G(fx);

/** A body at an offset from the knight; `hp` unnamed, one that cannot die in a test (helper.ts, `still`). */
function body(fx: WeaponFixture, dx: number, dy: number, hp = Number.MAX_SAFE_INTEGER, form: Enemy['form'] = 'regular'): Enemy {
  const at = fx.state.rider.pos;
  return fx.modules.enemies.spawn(fx.state, fx.ctx, { body: 'still_target', form, pos: { x: at.x + dx, y: at.y + dy }, hpMult: 1, hp, slot: -1 });
}
const hitsOn = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id);
const place = (e: Enemy) => ({ x: e.pos.x, y: e.pos.y });

/**
 * One cast, begun by the weapon on the fixture's first tick (frame.ts, cycle: "a weapon's first attack starts
 * on the first tick it is carried"), with the bodies `lay` puts down; then the next cast is put off for good
 * (the slot's own `nextAt`). `at`: the tick the cast began on.
 */
function cast(r: CheckRow, lay: (fx: WeaponFixture) => void, options: Parameters<typeof weaponFixture>[3] = {}): { fx: WeaponFixture; at: number } {
  const fx = weaponFixture(ID, r.rank, r.form, options);
  lay(fx);
  const at = fx.state.clock.tick;
  watch(fx, 1);
  if (threads(fx).length !== 1) throw new Error('no cast began on the first tick');
  fx.slot.own['nextAt'] = Number.MAX_SAFE_INTEGER;
  return { fx, at };
}

/**
 * The death of a body by another hand, noted in state.departed as the enemies note it (the contract's
 * revision 1). `tick` unnamed: the tick just ridden, the one the Curse reads at its next look.
 */
function slay(fx: WeaponFixture, e: Enemy, tick = fx.state.clock.tick - 1): void {
  e.hp = 0;
  e.gone = true;
  noteDeparture(fx.state, e, true, null).tick = tick;
}

/** A boss loses a step and a half of its whole health by another hand. */
function hurt(e: Enemy): void {
  e.hp = e.maxHp * (1 - stepShare - stepShare / HALF);
}

describe('blight_curse.ts, advance: the strike, the jumps, the returns', () => {
  it('l.41: the returns left are dropped for a body whose health is spent, though it is not yet off the field', () => {
    let foe!: Enemy;
    const { fx, at } = cast(first, (f) => { foe = body(f, reach / HALF, 0); });
    expect(jumps(first)).toBeGreaterThan(1);
    until(fx, at + W(fx) + G(fx) + 1);
    // The strike and the first return.
    expect(hitsOn(fx, foe)).toHaveLength(TWICE);
    foe.hp = 0;
    until(fx, chainEnd(fx, first, at) + 1);
    expect(hitsOn(fx, foe)).toHaveLength(TWICE);
    expect(threads(fx)).toEqual([]);
  });

  it('l.63, l.64: a jump from a body that died of the strike is measured from where it stood, across the field as along it', () => {
    let dying!: Enemy;
    let next!: Enemy;
    const far = reach / HALF + range - range / QUARTER;
    const { fx, at } = cast(first, (f) => {
      dying = body(f, 0, reach / HALF, damage(first));
      next = body(f, 0, far);
    });
    // In the jump range of the dead body's place, and out of the jump range of the knight's.
    expect(far).toBeGreaterThan(range);
    until(fx, chainEnd(fx, first, at) + 1);
    expect(dying.gone).toBe(true);
    expect(fx.hits.slice(0, TWICE).map((h) => h.enemyId)).toEqual([dying.id, next.id]);
  });

  it('l.101: a jump is measured from where the body last hit stands NOW, not from where it was struck', () => {
    let struck!: Enemy;
    let beside!: Enemy;
    const { fx, at } = cast(first, (f) => {
      struck = body(f, reach / HALF, 0);
      beside = body(f, reach / HALF + range / HALF, 0);
    });
    until(fx, at + W(fx) + 1);
    expect(fx.hits.map((h) => h.enemyId)).toEqual([struck.id]);
    // It walks out of the jump range of the body beside it before the first jump.
    struck.pos.y += range;
    expect(hypot(struck.pos.x - beside.pos.x, struck.pos.y - beside.pos.y)).toBeGreaterThan(range);
    until(fx, chainEnd(fx, first, at) + 1);
    expect(hitsOn(fx, beside)).toHaveLength(0);
    expect(hitsOn(fx, struck)).toHaveLength(1 + jumps(first));
  });

  it('l.112: a cast\'s first thread leaves the knight where he stands on the tick of the strike', () => {
    let foe!: Enemy;
    const { fx, at } = cast(first, (f) => { foe = body(f, reach / HALF, 0); });
    until(fx, at + W(fx));
    // He rides on during the wind-up.
    fx.state.rider.pos.y += range / QUARTER;
    const [strike] = watch(fx, 1);
    expect(hitsOn(fx, foe)).toHaveLength(1);
    expect(strike!.shapes).toHaveLength(1);
    const thread = strike!.shapes[0]!.shape;
    if (thread.kind !== 'capsule') throw new Error(`a thread is a capsule, not a ${thread.kind}`);
    expect([thread.x0, thread.y0, thread.x1, thread.y1]).toEqual([fx.state.rider.pos.x, fx.state.rider.pos.y, foe.pos.x, foe.pos.y]);
  });

  it('l.184, l.189: an attack\'s period shorter than the attack\'s own length scales the wind-up with it (weapon_anim_scale_rule)', () => {
    const fx = weaponFixture(ID, first.rank, first.form);
    body(fx, reach / HALF, 0);
    // A made build: the period is half the attack's own length, and no shorter than the least cooldown.
    const least = settingNumber('cooldown_min_s');
    expect(animS / HALF).toBeGreaterThanOrEqual(least);
    fx.state.build.derived.attackRateMult = cooldown(first) / (animS / HALF);
    const period = Math.max(least, cooldown(first) / fx.state.build.derived.attackRateMult);
    expect(period).toBeLessThan(animS);
    const scaled = fx.ctx.ticks(windupS * (period / animS));
    expect(scaled).toBeLessThan(W(fx));
    const from = fx.state.clock.tick;
    watch(fx, 1);
    fx.slot.own['nextAt'] = Number.MAX_SAFE_INTEGER;
    // To the tick the unscaled wind-up would end on: the strike has fallen, at the scaled wind-up's end.
    until(fx, from + W(fx) + 1);
    expect(fx.hits.length).toBeGreaterThan(0);
    expect(fx.hits[0]!.tick - from).toBe(scaled);
  });
});

describe('blight_curse.ts, the aim: a body beyond the view and its margin is no aim (frame.ts, aimable)', () => {
  /** The closest view a ride may start at. */
  const closest = () => Math.min(...closerViews());
  const close = () => ({ start: { fieldZoomStart: closest() } });
  /**
   * The view is laid ahead of the knight (up the field) by the most the camera may lead him at this view
   * (src/sim/rider/index.ts, the lead: camera_lead_max_L by the view's own zoom): a made state, the place the
   * rider's step puts the view at on a ride at speed. The fixture's own view stands on him. Returns how far
   * BEHIND the knight a body stands that is inside the aim's reach and beyond the view and its margin.
   */
  function beyondView(fx: WeaponFixture): number {
    const v = fx.state.view;
    v.y -= settingNumber('camera_lead_max_L') * v.zoom;
    const edge = v.y + v.h / HALF + margin - fx.state.rider.pos.y;
    expect(edge).toBeGreaterThan(0);
    expect(edge).toBeLessThan(reach);
    return edge + (reach - edge) / HALF;
  }

  it('l.182: with no body but one in reach and beyond the view, the Curse holds: no cast begins', () => {
    expect(closerViews().length).toBeGreaterThan(0);
    const fx = weaponFixture(ID, first.rank, first.form, close());
    const out = body(fx, 0, beyondView(fx));
    expect(hypot(out.pos.x - fx.state.rider.pos.x, out.pos.y - fx.state.rider.pos.y)).toBeLessThan(reach);
    watch(fx, fx.ctx.ticks(cooldown(first)));
    expect(fx.slot.own['attackNo']).toBeUndefined();
    expect(threads(fx)).toEqual([]);
    expect(fx.hits).toEqual([]);
  });

  it('l.104: the first strike takes the nearest body IN the view, though one beyond the view stands nearer', () => {
    let out!: Enemy;
    let inView!: Enemy;
    const { fx, at } = cast(first, (f) => {
      const off = beyondView(f);
      out = body(f, 0, off);
      inView = body(f, off + (reach - off) / HALF, 0);
    }, close());
    const v = fx.state.view;
    expect(Math.abs(inView.pos.x - v.x)).toBeLessThanOrEqual(v.w / HALF + margin);
    expect(Math.abs(inView.pos.y - v.y)).toBeLessThanOrEqual(v.h / HALF + margin);
    expect(Math.abs(out.pos.y - v.y)).toBeGreaterThan(v.h / HALF + margin);
    expect(hypot(out.pos.x - fx.state.rider.pos.x, out.pos.y - fx.state.rider.pos.y))
      .toBeLessThan(hypot(inView.pos.x - fx.state.rider.pos.x, inView.pos.y - fx.state.rider.pos.y));
    expect(hypot(inView.pos.x - fx.state.rider.pos.x, inView.pos.y - fx.state.rider.pos.y)).toBeLessThan(reach);
    until(fx, chainEnd(fx, first, at) + 1);
    expect(fx.hits[0]!.enemyId).toBe(inView.id);
    expect(hitsOn(fx, out)).toHaveLength(0);
  });
});

describe('blight_curse.ts, thread: what the scene is shown (contract 3, W1)', () => {
  it('l.56, l.193: two curses that strike on one tick are two threads on that tick', () => {
    let foe!: Enemy;
    const { fx, at } = cast(first, (f) => { foe = body(f, reach / HALF, 0); });
    // A second curse, live beside the cast's: its copy, laid by hand.
    threads(fx).push({ ...threads(fx)[0]!, taken: [] });
    until(fx, at + W(fx));
    const [strike] = watch(fx, 1);
    expect(hitsOn(fx, foe)).toHaveLength(TWICE);
    expect(strike!.shapes).toHaveLength(TWICE);
    expect(new Set(strike!.shapes.map((s) => s.id)).size).toBe(TWICE);
  });

  it('l.56: a thread is its own tick\'s alone: two curses that strike on following ticks from one place in the list are two shapes', () => {
    const { fx, at } = cast(first, (f) => { body(f, reach / HALF, 0); });
    // The cast's curse ends with its strike; a second, its copy, strikes on the tick after and is then the list's first.
    const mine = threads(fx)[0]!;
    mine.left = 1;
    threads(fx).push({ ...mine, taken: [], nextAt: mine.nextAt + 1 });
    until(fx, at + W(fx));
    const seen = watch(fx, TWICE);
    for (const t of seen) {
      expect(t.shapes).toHaveLength(1);
      expect([t.shapes[0]!.from, t.shapes[0]!.until]).toEqual([t.tick, t.tick]);
    }
    expect(seen[1]!.shapes[0]!.id).not.toBe(seen[0]!.shapes[0]!.id);
  });
});

describe('blight_curse.ts, Pestilence: the marks and the bursts', () => {
  it('l.71: a Curse with no Pestilence keeps no mark of the bodies it strikes', () => {
    const { fx, at } = cast(first, (f) => { body(f, reach / HALF, 0); });
    until(fx, chainEnd(fx, first, at) + 1);
    expect(fx.hits.length).toBeGreaterThan(0);
    expect(marks(fx)).toEqual([]);
  });

  it('l.109: a burst says `burst` where the dead body stood; its first strike says nothing more, each strike after it says `jump` at the body struck (SOUND.md l.329, l.330)', () => {
    let foes: Enemy[] = [];
    const { fx, at } = cast(evolved, (f) => {
      foes = Array.from({ length: pestJumps + TWICE }, (_, i) => body(f, reach / QUARTER + (i * range) / HALF, 0));
    });
    until(fx, chainEnd(fx, evolved, at) + 1);
    expect(threads(fx)).toEqual([]);
    slay(fx, foes[0]!);
    const seen = watch(fx, (pestJumps + 1) * G(fx) + 1);
    const from = seen[0]!.tick;
    expect(said(seen, 'burst').map((b) => [b.tick, b.pos])).toEqual([[from, place(foes[0]!)]]);
    // The burst's strikes: the body next to the dead one, then one jump a body.
    const struck = foes.slice(1);
    expect(fx.hits.filter((h) => h.tick > from).map((h) => [h.tick - from, h.enemyId])).toEqual(struck.map((e, i) => [(i + 1) * G(fx), e.id]));
    expect(said(seen, 'jump').map((b) => [b.tick - from, b.pos])).toEqual(struck.slice(1).map((e, i) => [(i + TWICE) * G(fx), place(e)]));
  });

  for (const form of ['regular', 'boss'] as const) {
    it(`l.134, l.144, a cursed ${form}: a death noted on this very tick is read at the NEXT look${form === 'boss' ? '; l.139: its death is the last of its steps, one burst for each step of its health left, to the most threads' : ', one burst'}`, () => {
      let cursed!: Enemy;
      const { fx, at } = cast(evolved, (f) => { cursed = body(f, reach / QUARTER, 0, undefined, form); });
      until(fx, chainEnd(fx, evolved, at) + 1);
      expect(threads(fx)).toEqual([]);
      const due = form === 'boss' ? Math.min(bossSteps(cursed, 0) - bossSteps(cursed), maxThreads) : 1;
      if (form === 'boss') expect(due).toBeGreaterThan(1);
      // It died earlier on this tick, before the weapons' step.
      slay(fx, cursed, fx.state.clock.tick);
      const [same, next] = watch(fx, TWICE);
      expect(said([same!], 'burst')).toHaveLength(0);
      expect(said([next!], 'burst')).toHaveLength(due);
    });
  }

  it('l.140: a boss whose Rot time has run out is cursed no more: a step of its health lost on the tick its Rot ends bursts into nothing, a tick sooner it bursts', () => {
    /** The bursts said on the tick a cursed boss is seen a step poorer, `early` ticks before its Rot ends. */
    const bursts = (early: number): number => {
      let boss!: Enemy;
      const { fx, at } = cast(evolved, (f) => { boss = body(f, reach / QUARTER, 0, undefined, 'boss'); });
      until(fx, at + W(fx) + 1);
      const mark = marks(fx).find((m) => m.id === boss.id)!;
      expect(mark.until).toBe(at + W(fx) + fx.ctx.ticks(rowSetting('w_curse_rot_s', evolved)));
      until(fx, mark.until - early);
      expect(bossSteps(boss)).toBe(mark.steps);
      hurt(boss);
      expect(bossSteps(boss)).toBeGreaterThan(mark.steps);
      const [look] = watch(fx, 1);
      return said([look!], 'burst').length;
    };
    expect(bursts(1)).toBeGreaterThan(0);
    expect(bursts(0)).toBe(0);
  });

  it('l.156, l.157: a burst leaves the place its body stood at the last look, not the place it was struck at', () => {
    let cursed!: Enemy;
    const { fx, at } = cast(evolved, (f) => { cursed = body(f, reach / QUARTER, 0); });
    until(fx, chainEnd(fx, evolved, at) + 1);
    const old = place(cursed);
    // It walks off, along the field and across it, to stand by another body.
    cursed.pos.x += range + range;
    cursed.pos.y += range + range;
    const at2 = fx.state.rider.pos;
    const near = body(fx, cursed.pos.x - at2.x + range / QUARTER, cursed.pos.y - at2.y + range / QUARTER);
    expect(hypot(near.pos.x - cursed.pos.x, near.pos.y - cursed.pos.y)).toBeLessThan(range);
    expect(hypot(near.pos.x - old.x, near.pos.y - cursed.pos.y)).toBeGreaterThan(range);
    expect(hypot(near.pos.x - cursed.pos.x, near.pos.y - old.y)).toBeGreaterThan(range);
    watch(fx, 1);
    slay(fx, cursed);
    const seen = watch(fx, G(fx) + 1);
    expect(said(seen, 'burst').map((b) => b.pos)).toEqual([place(cursed)]);
    expect(hitsOn(fx, near)).toHaveLength(1);
  });

  it('l.150, l.151: a boss\'s burst is said where the boss stands at the look that sees its step, not where it was struck', () => {
    let boss!: Enemy;
    const { fx, at } = cast(evolved, (f) => { boss = body(f, reach / QUARTER, 0, undefined, 'boss'); });
    until(fx, chainEnd(fx, evolved, at) + 1);
    boss.pos.x += range + range;
    boss.pos.y += range + range;
    hurt(boss);
    const [look] = watch(fx, 1);
    expect(said([look!], 'burst').map((b) => b.pos)).toEqual([place(boss)]);
  });

  it('l.169, l.101: the burst of a living boss jumps from where the boss stands NOW, not from where its step was seen', () => {
    let boss!: Enemy;
    const { fx, at } = cast(evolved, (f) => { boss = body(f, reach / QUARTER, 0, undefined, 'boss'); });
    until(fx, chainEnd(fx, evolved, at) + 1);
    hurt(boss);
    const [look] = watch(fx, 1);
    expect(said([look!], 'burst')).toHaveLength(1);
    const seenAt = place(boss);
    // It walks on before the burst's first strike, to stand by another body.
    boss.pos.x += range + range;
    const knight = fx.state.rider.pos;
    const near = body(fx, boss.pos.x - knight.x + range / HALF, boss.pos.y - knight.y);
    expect(hypot(near.pos.x - boss.pos.x, near.pos.y - boss.pos.y)).toBeLessThan(range);
    expect(hypot(near.pos.x - seenAt.x, near.pos.y - seenAt.y)).toBeGreaterThan(range);
    watch(fx, G(fx) + 1);
    expect(hitsOn(fx, near)).toHaveLength(1);
  });

  it('l.65: a boss already hurt when the Curse first strikes it bursts for the steps the strike took, not for the steps it had lost before', () => {
    let boss!: Enemy;
    // One strike is a step and a half of its whole health; it has lost two steps and a quarter before.
    const whole = damage(evolved) / stepShare / (1 + 1 / HALF);
    const { fx, at } = cast(evolved, (f) => {
      boss = body(f, reach / QUARTER, 0, whole, 'boss');
      boss.hp = boss.maxHp * (1 - stepShare * (TWICE + 1 / QUARTER));
    });
    const before = bossSteps(boss);
    expect(before).toBeGreaterThan(0);
    until(fx, at + W(fx) + 1);
    const after = bossSteps(boss);
    expect(after).toBeGreaterThan(before);
    expect(after - before + 1).toBeLessThanOrEqual(maxThreads);
    const [look] = watch(fx, 1);
    expect(said([look!], 'burst')).toHaveLength(after - before);
  });

  it('l.81: the steps one curse took of a boss are not lost when a second curse strikes it on the same tick', () => {
    let boss!: Enemy;
    // One strike is a step and a quarter of its whole health.
    const whole = damage(evolved) / stepShare / (1 + 1 / QUARTER);
    const { fx, at } = cast(evolved, (f) => { boss = body(f, reach / QUARTER, 0, whole, 'boss'); });
    threads(fx).push({ ...threads(fx)[0]!, taken: [] });
    until(fx, at + W(fx) + 1);
    const struck = hitsOn(fx, boss);
    expect(struck).toHaveLength(TWICE);
    const byFirst = bossSteps(boss, boss.maxHp - struck[0]!.amount);
    const byBoth = bossSteps(boss);
    expect(byFirst).toBeGreaterThan(0);
    expect(byBoth + TWICE).toBeLessThanOrEqual(maxThreads);
    const [look] = watch(fx, 1);
    expect(said([look!], 'burst')).toHaveLength(byBoth);
  });

  it(`l.81, w_curse_pest_cascade is ${settingFlag('w_curse_pest_cascade') ? 'yes' : 'no'}: a step of a boss's health that a Pestilence curse took ${settingFlag('w_curse_pest_cascade') ? 'bursts again' : 'bursts into nothing'}`, () => {
    let small!: Enemy;
    let boss!: Enemy;
    // A boss whose step is so large that a whole cast takes none of it.
    const { fx, at } = cast(evolved, (f) => {
      small = body(f, reach / QUARTER, 0);
      boss = body(f, reach / QUARTER + range / HALF, 0, (damage(evolved) / stepShare) * AMPLE, 'boss');
    });
    until(fx, chainEnd(fx, evolved, at) + 1);
    expect(hitsOn(fx, boss).length).toBeGreaterThan(0);
    const before = bossSteps(boss);
    // By another hand it comes to stand half a burst's strike above its next step: no step is taken by that.
    boss.hp = boss.maxHp * (1 - stepShare * (before + 1)) + (damage(evolved) * pestShare) / HALF;
    expect(bossSteps(boss)).toBe(before);
    slay(fx, small);
    const seen = watch(fx, (pestJumps + TWICE) * G(fx) + TWICE);
    // The burst of the small body struck the boss and took the step.
    expect(bossSteps(boss)).toBe(before + 1);
    expect(said(seen, 'burst')).toHaveLength(settingFlag('w_curse_pest_cascade') ? TWICE : 1);
  });
});
