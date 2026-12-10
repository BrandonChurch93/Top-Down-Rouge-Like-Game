// THE WIND-UP OF THE LONGBOW BY ITS TICK, AND THE TELLS OF TWO FUSIONS BY THEIR TICKS (the lead's order of
// Dec 8, 2026, 8:52 PM MT, (3) and (4), on the weapons builder's look of 8:40 PM: "a test that holds the
// longbows leave tick, read from the datas wind-up and not typed in; one measuring test of the Comet Flails
// tell (from which tick, how long, where); one measuring test of the Stormward Snares tell (from which tick,
// armed when)"). TESTS ALONE: no file under src moved for them; they measure the weapons as they stand.
//
// THE PLAN: game-plan/BALANCE-weapons.md l.127 (the Longbow: "Draw 0.15 s; the arrow leaves at 0.15 s straight
// at the target's position at release"); l.128 (the Fireball: "Cast 0.20 s, then the ball is in the air for
// 0.50 s and bursts where it was aimed"); l.134 (the Snares: "Snares are dropped at 0.10 s ... and become armed
// 0.30 s after they land"); l.1137 (the Comet Flail: "Each full circle it hurls one fireball at the densest
// group"); l.1239 ("Fusions take the stats of the parent part they come from: ... Comet Flail as Flail for the
// comet and Fireball for the blast, Stormward Snares as Snares"); l.79 (a short attack's timings are scaled).
// THE RULINGS (the lead's, Dec 8, 2026, 8:52 PM MT): (1) "NO TELL IS OWED FOR THE SIX ... The wind-up of each
// is KEPT AS BUILT"; (2) "THE WORD fires IN RULE 6 OF ADDENDUM 051 means the tick the first shape is born, NOT
// the event weaponFired".
//
// WHAT EACH PART HOLDS:
//   the Longbow: in a wind-up it says no shape; the row's arrows are born on the tick ticks(wind-up) after
//     the attack's start, at the knight; the beat `fire` is said that many ticks before them; an arrow flies at
//     the place its foe stands on when it leaves (the ground of ruling (1): no place is known before).
//   the Comet Flail: the tick a circle's ball is hurled is the tick the circle closes; from that tick the
//     blast's circle is a tell for the Fireball's wind-up and lob, live for the Fireball's hit span, then gone;
//     it lies still, holds the foe it was hurled at, and the blast lands on it.
//   the Stormward Snares: nothing is said before the drop; from the tick of the drop each snare is a tell, a
//     circle of the trigger radius on its place; a snare is armed the plan's time after the drop, under one id.
//   the Comet Flail's blast and the scale of a short attack (the order's (4); comet_flail.ts l.39 does not
//     multiply the Fireball's wind-up by the scale, fireball.ts l.128 to l.129 does; NAMED, NOT MENDED): the
//     data gives no circle shorter than the Fireball's end time, so the scale is 1 on every circle the data
//     can give. The day the data can give one this test is red and names the fault.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW): no test here is about the
// view. Every loop is a count of ticks. No number of the game is typed: every length is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { dataTableNumbers, settingColumns, settingNumber } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, Tick, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { PERCENT, TURN } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { planWord } from '../../../src/sim/weapons/plan_words';
import { checkRows, forward, fusionRow, liftMarks, rowSetting, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
/** One tick of a watched bed: what the weapons said on it. */
interface Seen { tick: Tick; shapes: WeaponShape[]; fired: Fired[] }

/** Step 7 alone for `ticks` ticks, as helper.ts's `run`, with every shape and every weaponFired of each tick kept. */
function watch(fx: WeaponFixture, ticks: number, each?: (fx: WeaponFixture) => void): Seen[] {
  const seen: Seen[] = [];
  for (let i = 0; i < ticks; i++) {
    each?.(fx);
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    const fired = fx.ctx.takeEvents().filter((e): e is Fired => e.type === 'weaponFired');
    seen.push({ tick: fx.state.clock.tick, shapes: fx.state.shapes.map((s) => ({ ...s })), fired });
    fx.state.clock.tick += 1;
  }
  return seen;
}

/** The ticks the beat `name` was said on, in order. */
const beats = (seen: Seen[], name: Fired['beat']): Tick[] => seen.flatMap((s) => s.fired.filter((b) => b.beat === name).map(() => s.tick));

/** The first tick each shape was said on, by its id. */
function born(seen: Seen[], which: (s: WeaponShape) => boolean): Map<number, Tick> {
  const first = new Map<number, Tick>();
  for (const at of seen) for (const s of at.shapes) if (which(s) && !first.has(s.id)) first.set(s.id, at.tick);
  return first;
}

/**
 * The scale of an attack's timings, written out from the plan's sentence apart from the hand's own word
 * (BALANCE-weapons.md l.79: "keeps its authored length unless the period is shorter than the end time; then
 * every timing of that attack is multiplied by period divided by the end time"); the period is never under
 * cooldown_min_s (BALANCE-build.md l.35).
 */
function scaleOf(periodS: number, endS: number): number {
  const period = Math.max(settingNumber('cooldown_min_s'), periodS);
  return period < endS ? period / endS : 1;
}

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const half = (n: number): number => n / 2;
const range = (from: Tick, to: Tick): Tick[] => Array.from({ length: to - from }, (_, i) => from + i);

describe('the Longbow: the arrow leaves at the wind-up\'s end (BALANCE-weapons.md l.127)', () => {
  const ID = 'longbow';
  const reach = settingNumber('aim_reach_nearest_L');
  const cooldown = (r: CheckRow) => rowSetting('w_longbow_cooldown_s', r);
  /** The attacks watched: the first, and the one a cooldown after it. */
  const ATTACKS = ['the first', 'the next'];
  const flies = (s: WeaponShape): boolean => s.flight === true;

  /** The Longbow at a row with one still foe ahead at half the reach, watched for the attacks above. */
  function shot(r: CheckRow): { fx: WeaponFixture; seen: Seen[]; starts: Tick[]; wait: number } {
    const fx = weaponFixture(ID, r.rank, r.form);
    const way = forward(fx);
    still(fx, way.x * half(reach), way.y * half(reach));
    const period = fx.ctx.ticks(cooldown(r));
    const wait = fx.ctx.ticks(settingNumber('w_longbow_windup_s') * scaleOf(cooldown(r), settingNumber('w_longbow_anim_s')));
    return { fx, seen: watch(fx, period * ATTACKS.length), starts: ATTACKS.map((_, i) => i * period), wait };
  }

  for (const r of checkRows(ID)) {
    it(`${r.label}: on no tick of a wind-up does the Longbow say a shape of that attack: none at all before the first arrow leaves`, () => {
      const { seen, wait } = shot(r);
      expect(wait).toBeGreaterThan(0);
      for (const at of seen.slice(0, wait)) expect(at.shapes, `tick ${at.tick}`).toEqual([]);
    });

    it(`${r.label}: the row's arrows are born on the tick ticks(w_longbow_windup_s) after their attack's start, at the knight, in flight`, () => {
      const { fx, seen, starts, wait } = shot(r);
      const first = born(seen, flies);
      // The ticks arrows were born on: the wind-up's end of each attack, and no other.
      expect([...new Set(first.values())].sort((a, b) => a - b)).toEqual(starts.map((s) => s + wait));
      for (const leave of starts.map((s) => s + wait)) {
        const left = seen[leave]!.shapes.filter((s) => first.get(s.id) === leave);
        expect(left.length, `arrows born at tick ${leave}`).toBe(rowSetting('w_longbow_count', r));
        for (const s of left) {
          expect({ from: s.from, phase: s.phase, kind: s.shape.kind }).toEqual({ from: leave, phase: 'live', kind: 'capsule' });
          if (s.shape.kind === 'capsule') expect({ x: s.shape.x0, y: s.shape.y0 }).toEqual(fx.state.rider.pos);
        }
      }
    });

    it(`${r.label}: the beat \`fire\` is said on the attack's first tick, ticks(w_longbow_windup_s) before its first shape is born (the event is not the firing of addendum 051, rule 6)`, () => {
      const { seen, starts, wait } = shot(r);
      expect(beats(seen, 'fire')).toEqual(starts);
      const leaves = [...new Set(born(seen, flies).values())].sort((a, b) => a - b);
      expect(leaves.map((leave, i) => leave - beats(seen, 'fire')[i]!)).toEqual(starts.map(() => wait));
    });
  }

  it('an arrow flies at the place its foe stands on the tick it leaves, not at a place he stood on in the wind-up', () => {
    const r = checkRows(ID)[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    const way = forward(fx);
    const foe: Enemy = still(fx, way.x * half(reach), way.y * half(reach));
    const wait = fx.ctx.ticks(settingNumber('w_longbow_windup_s') * scaleOf(cooldown(r), settingNumber('w_longbow_anim_s')));
    const stood: Vec[] = [];
    /** The foe runs across the knight's way at the mount's speed; where he stands as each tick's weapons fire is kept. */
    const runs = (): void => {
      const step = fx.state.build.derived.mountSpeed * stepSeconds();
      foe.prev = { ...foe.pos };
      foe.pos.x += -way.y * step;
      foe.pos.y += way.x * step;
      stood.push({ ...foe.pos });
    };
    // The wind-up, the tick the arrow leaves, and as many ticks again: places he stands on after it too.
    const seen = watch(fx, wait + 1 + wait, runs);
    const arrow = seen[wait]!.shapes.find((s) => s.flight === true);
    expect(arrow?.shape.kind).toBe('capsule');
    if (arrow?.shape.kind !== 'capsule') return;
    const from: Vec = { x: arrow.shape.x0, y: arrow.shape.y0 };
    const to: Vec = { x: arrow.shape.x1, y: arrow.shape.y1 };
    /** How far a place lies off the arrow's line, as a share of its own distance (the sine of the angle between). */
    const off = (p: Vec): number => Math.abs((to.x - from.x) * (p.y - from.y) - (to.y - from.y) * (p.x - from.x)) / (dist(from, to) * dist(from, p));
    const nearest = stood.map((p, tick) => ({ tick, off: off(p) })).sort((a, b) => a.off - b.off)[0]!;
    expect(nearest.tick).toBe(wait);
    // And the arrow flies toward him, not away: its end is nearer to that place than its start.
    expect(dist(to, stood[wait]!)).toBeLessThan(dist(from, stood[wait]!));
  });
});

describe('the Comet Flail: the tell of a circle\'s blast (BALANCE-weapons.md l.1137, l.1239, l.128)', () => {
  const ID = 'comet_flail';
  const r = fusionRow(ID);
  const period = settingNumber('f_comet_period_s');
  const reach = settingNumber('aim_reach_densest_L');
  const grid = settingNumber('aim_densest_grid_L');
  const radius = settingNumber('f_comet_blast_radius_L');
  /** The circles watched: the first, and the one after it. */
  const CIRCLES = ['the first', 'the next'];

  /**
   * The ticks the circles close on, from the plan's words and the settings: the ball turns one turn a period
   * (l.126), a tick's share of it on every tick from the tick the fusion is made, and what is over a whole
   * turn is kept for the next circle (l.1137, "each full circle").
   */
  function closes(fx: WeaponFixture): Tick[] {
    const out: Tick[] = [];
    let turned = 0;
    for (let tick = 0; tick < fx.ctx.ticks(period) * (CIRCLES.length + 1) && out.length < CIRCLES.length; tick++) {
      turned += (TURN * stepSeconds()) / period;
      if (turned < TURN) continue;
      turned -= TURN;
      out.push(tick);
    }
    return out;
  }

  /** The Comet Flail with one still foe off the chain and in the aim's reach (fusions.test.ts), watched until the last circle's blast is over. */
  function hurled(): { fx: WeaponFixture; foe: Enemy; seen: Seen[]; casts: Tick[]; air: number; live: number } {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foe = still(fx, 0, reach - grid);
    const air = fx.ctx.ticks(settingNumber('w_fireball_windup_s')) + fx.ctx.ticks(settingNumber('w_fireball_lob_s') / fx.state.build.derived.flightSpeedMult);
    const live = fx.ctx.ticks(settingNumber('w_fireball_hit_s'));
    const casts = closes(fx);
    return { fx, foe, seen: watch(fx, casts.at(-1)! + air + live + 1, liftMarks), casts, air, live };
  }

  /** The blast's shapes: every circle of the weapon but the comet on its chain, which stands from the tick the fusion was made. */
  const blast = (fx: WeaponFixture) => (s: WeaponShape): boolean => s.shape.kind === 'circle' && s.from !== fx.slot.since;
  const place = (s: WeaponShape): Vec => (s.shape.kind === 'circle' ? { x: s.shape.x, y: s.shape.y } : { x: NaN, y: NaN });
  /** The blasts of the circles watched, by id, with the tick each was first said on: the first born, as many as the circles. */
  const blasts = (fx: WeaponFixture, seen: Seen[], casts: Tick[]): Map<number, Tick> => new Map([...born(seen, blast(fx))].slice(0, casts.length));

  it('FROM WHICH TICK: the ball of a circle is hurled on the tick the circle closes (the beat `fire`), a period after the one before, and the blast\'s circle is born on that tick as a tell', () => {
    const { fx, seen, casts } = hurled();
    expect(casts.length).toBe(CIRCLES.length);
    expect(beats(seen, 'fire').slice(0, casts.length)).toEqual(casts);
    // A circle is one period: the circles close a period apart. The first closes on the tick a period after
    // the making or on the tick before it: the last of a period's ticks by a whole count, the tick after where
    // the sum of a period's shares of a turn falls a hair short of the turn (MEASURED as the data stands: the
    // tick after; named in the weapons builder's report, not mended).
    // THE SLIP AND ITS RULING (the lead, Dec 8, 2026, 9:43 PM MT): the first ball leaves one step later than
    // the whole count where the circle is a whole count of steps (comet_flail.ts, `turned`: a sum of shares a
    // hair short of TURN), "a slip of the kind LR86 names (a rounding slip adds a step), ONE STEP, ONCE A
    // FUSION. NOT CURED NOW ... the count goes on whole numbers the day a piece opens comet_flail.ts for
    // another cause, and the line of your test that holds step 60 changes with it": the line below, which
    // then takes the last of a period's ticks alone, and `closes` above with it.
    expect(casts.slice(1).map((c, i) => c - casts[i]!)).toEqual(casts.slice(1).map(() => fx.ctx.ticks(period)));
    expect([fx.ctx.ticks(period) - 1, fx.ctx.ticks(period)]).toContain(casts[0]);
    const first = blasts(fx, seen, casts);
    expect([...first.values()]).toEqual(casts);
    for (const [id, cast] of first) {
      const s = seen[cast]!.shapes.find((x) => x.id === id)!;
      expect({ from: s.from, phase: s.phase }).toEqual({ from: cast, phase: 'tell' });
    }
    // Before the first circle closes the weapon says the comet alone.
    for (const at of seen.slice(0, casts[0]!)) expect(at.shapes.filter(blast(fx)), `tick ${at.tick}`).toEqual([]);
  });

  it('HOW LONG: the circle is a tell for the Fireball\'s wind-up and its lob, live for the Fireball\'s hit span under the same id, and gone on the tick after; it says its last tick from its first', () => {
    const { fx, seen, casts, air, live } = hurled();
    expect(air).toBeGreaterThan(0);
    expect(live).toBeGreaterThan(0);
    const first = blasts(fx, seen, casts);
    expect(first.size).toBe(casts.length);
    for (const [id, cast] of first) {
      const phases = seen.map((at) => at.shapes.find((s) => s.id === id)?.phase ?? null);
      expect(range(cast, cast + air).map((t) => phases[t]), `the tell of the blast hurled at tick ${cast}`).toEqual(range(cast, cast + air).map(() => 'tell'));
      expect(range(cast + air, cast + air + live).map((t) => phases[t]), `the blast hurled at tick ${cast}, live`).toEqual(range(cast + air, cast + air + live).map(() => 'live'));
      expect(phases[cast + air + live]).toBeNull();
      for (const at of seen) for (const s of at.shapes) if (s.id === id) expect({ from: s.from, until: s.until }).toEqual({ from: cast, until: cast + air + live - 1 });
    }
  });

  it('WHERE: the circle has the row\'s blast radius, lies on one place for its whole life, in the aim\'s reach of the knight, and holds the foe it was hurled at; the blast lands on it (the beat `land`) and its hit on the tick the tell ends', () => {
    const { fx, foe, seen, casts, air } = hurled();
    const first = blasts(fx, seen, casts);
    expect(first.size).toBe(casts.length);
    for (const [id, cast] of first) {
      const said = seen.flatMap((at) => at.shapes.filter((s) => s.id === id));
      const at = place(said[0]!);
      for (const s of said) expect({ at: place(s), r: s.shape.kind === 'circle' ? s.shape.r : NaN }).toEqual({ at, r: radius * fx.state.build.derived.areaMult });
      expect(dist(at, fx.state.rider.pos)).toBeLessThanOrEqual(reach);
      expect(dist(at, foe.pos)).toBeLessThanOrEqual(radius);
      // The landing: the beat `land` at the circle's middle on the tick the tell ends.
      expect(seen[cast + air]!.fired.filter((b) => b.beat === 'land').map((b) => b.pos)).toEqual([at]);
    }
    // And the blast's hit on the foe on that tick: the blasts land in the order they were hurled.
    const blows = fx.hits.filter((h) => h.amount === settingNumber('f_comet_blast_damage')).slice(0, casts.length);
    expect(blows.map((h) => ({ tick: h.tick, foe: h.enemyId }))).toEqual(casts.map((cast) => ({ tick: cast + air, foe: foe.id })));
  });
});

describe('the Stormward Snares: the tell of a snare (BALANCE-weapons.md l.134, l.1239)', () => {
  const ID = 'stormward_snares';
  const r = fusionRow(ID);
  const cooldown = settingNumber('f_stormward_cooldown_s');
  const count = settingNumber('f_stormward_count');
  const trigger = settingNumber('w_snares_trigger_radius_L');

  /** The Stormward Snares with no foe on the field, watched for one cooldown: the first drop, its arming, and the wait after. */
  function dropped(): { fx: WeaponFixture; seen: Seen[]; dropAt: Tick; armAt: Tick } {
    const fx = weaponFixture(ID, r.rank, r.form);
    const dropAt = fx.ctx.ticks(settingNumber('w_snares_windup_s') * scaleOf(cooldown, settingNumber('w_snares_anim_s')));
    const armAt = dropAt + fx.ctx.ticks(planWord('w_snares_armed_after_s'));
    return { fx, seen: watch(fx, fx.ctx.ticks(cooldown)), dropAt, armAt };
  }
  const lain = (fx: WeaponFixture) => (fx.slot.own['snares'] ?? []) as { x: number; y: number }[];

  it('nothing is said before the drop: on no tick of the wind-up does the weapon say a shape', () => {
    const { seen, dropAt } = dropped();
    expect(dropAt).toBeGreaterThan(0);
    for (const at of seen.slice(0, dropAt)) expect(at.shapes, `tick ${at.tick}`).toEqual([]);
  });

  it('FROM WHICH TICK: on the tick of the drop, ticks(w_snares_windup_s) after the attack\'s start, each of the row\'s snares is born as a tell: a circle of the trigger radius on the snare\'s place, and a tell on every tick until it arms', () => {
    const { fx, seen, dropAt, armAt } = dropped();
    expect(beats(seen, 'fire')[0]).toBe(seen[0]!.tick);
    expect(armAt).toBeGreaterThan(dropAt);
    const first = born(seen, () => true);
    expect([...first.values()]).toEqual(Array.from({ length: count }, () => dropAt));
    expect(seen[dropAt]!.shapes.map((s) => (s.shape.kind === 'circle' ? { x: s.shape.x, y: s.shape.y, r: s.shape.r } : null))).toEqual(lain(fx).map((s) => ({ x: s.x, y: s.y, r: trigger })));
    for (const at of seen.slice(dropAt, armAt)) {
      expect(at.shapes.map((s) => s.id), `tick ${at.tick}`).toEqual([...first.keys()]);
      for (const s of at.shapes) expect({ from: s.from, phase: s.phase }, `tick ${at.tick}`).toEqual({ from: dropAt, phase: 'tell' });
    }
  });

  it('ARMED WHEN: on the tick the plan\'s arming time after the drop (w_snares_armed_after_s) each snare is armed, under the id of its tell, and stays so while no foe springs it; it says the last tick of its armed life from its first', () => {
    const { fx, seen, dropAt, armAt } = dropped();
    const first = born(seen, () => true);
    expect(seen.length).toBeGreaterThan(armAt);
    for (const at of seen.slice(armAt)) {
      expect(at.shapes.map((s) => s.id), `tick ${at.tick}`).toEqual([...first.keys()]);
      for (const s of at.shapes) expect({ from: s.from, phase: s.phase }, `tick ${at.tick}`).toEqual({ from: dropAt, phase: 'armed' });
    }
    const life = fx.ctx.ticks(settingNumber('w_snares_armed_s') * fx.state.build.derived.durationMult);
    for (const at of seen.slice(dropAt)) for (const s of at.shapes) expect(s.until).toBe(armAt + life - 1);
  });
});

describe('the Comet Flail\'s blast and the scale of a short attack (BALANCE-weapons.md l.79; comet_flail.ts l.39, named and not mended)', () => {
  it('the data gives no circle shorter than the Fireball\'s end time: at the most attack speed a build can hold the scale of the blast\'s wind-up is 1', () => {
    const r = fusionRow('comet_flail');
    const fx = weaponFixture('comet_flail', r.rank, r.form);
    // The most a build can hold (BALANCE-build.md l.35, "1 + p_attack_speed + Hourglass"): every rank the forge
    // sells of the permanent upgrade (the table's prices, one a rank) and the Hourglass at its last rank.
    const ranks = dataTableNumbers('upgrades', 'up_attack_speed', 'Rank 1 to 5 prices').length;
    const hourglass = settingNumber('rank_cap');
    fx.state.meta.start.permanentRanks = { ...fx.state.meta.start.permanentRanks, up_attack_speed: ranks };
    fx.state.build.relics = [{ item: 'relic_hourglass', rank: hourglass, form: 'base' as const, since: fx.state.clock.tick, own: {} }];
    weapons.rebuild(fx.state, fx.ctx);
    const most = fx.state.build.derived.attackRateMult;
    // The build holds what the plan's rule says of those ranks, and more than none.
    const top = settingColumns('relic_hourglass')[`Rank ${hourglass}`] as number;
    expect(most).toBeCloseTo(1 + ranks * settingNumber('up_attack_speed') + top / PERCENT);
    expect(most).toBeGreaterThan(1);
    const shortest = Math.max(settingNumber('cooldown_min_s'), settingNumber('f_comet_period_s') / most);
    expect(shortest).toBeGreaterThanOrEqual(settingNumber('w_fireball_anim_s'));
    expect(scaleOf(settingNumber('f_comet_period_s') / most, settingNumber('w_fireball_anim_s'))).toBe(1);
  });
});
