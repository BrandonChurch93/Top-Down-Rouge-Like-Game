// THE CLAUSES OF src/sim/weapons/the_wild_hunt.ts (l.56 to l.217: the volley's aim, the arrows it looses, an
// arrow's flight, the weapon's tick), EACH HELD HERE BY A TEST OF ITS OWN WHERE NO TEST OF tests/sim/weapons HELD
// IT. Tests alone: no line of src is changed. Found by changing the_wild_hunt.ts a place at a time (123 changes)
// and running, one file a call, the light files of tests/sim/weapons that name the weapon or ride every weapon:
// where a changed line stayed green, its clause had no test seen, and has one here.
// tests/sim/weapons/the_wild_hunt.test.ts holds the rest (the check's columns, the hold, the flock, the volley,
// the mark, the homing, Quiver, Fletching, Area, Attack speed) and is not said again. The plan by file and line
// (the words stand in the plan):
//   game-plan/BALANCE-weapons.md l.1038 to l.1054 (the fusion's row), l.1119 to l.1124 (its rules; l.1122 the
//     arrows that home).
//   l.69 `aim_reach_strongest_L`, `aim_reach_nearest_L`; l.71 `aim_view_margin_L`; l.75 `aim_hold_when_empty`;
//     l.79 `weapon_anim_scale_rule`.
//   game-plan/BALANCE-build.md l.24 (Quiver), l.35 (the period).
//   game-plan/ENEMIES-behaviours.md l.564 (a barrier that stops shots); game-plan/SOUND.md l.350 (W076).
//   src/sim/contract/modules.ts l.433 to l.436 (`hitProp`).
//
// AS BUILT, held as built and named where it is held (each a reading or a PICK of the_wild_hunt.ts or of frame.ts,
// none of them the plan's own words): a spare arrow goes at the nearest again (l.71, the PICK of l.49 to l.55); an
// arrow homes only while its foe stands (l.95, the PICK of l.90 to l.93); the order of an arrow's hits of one tick
// (l.132); a body at Quiver's cap is passed over and the bodies after it in the stretch are hit (l.136); an arrow
// ends where its own rim meets a barrier that stops shots (l.113, l.114; the PICK of frame.ts at `shotStop`); the
// slot's own word `quiver` (l.192).
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); the two tests about the view lay
// its sides by hand and say so, and the test of l.189 moves its middle with the knight and no side of it. Every
// loop is a count of ticks or of a list, or a wait under the helper's bound. No number of the game is typed:
// every time, length and count is read from the data or from the state the weapon keeps.
import { describe, expect, it, vi } from 'vitest';
import { atan2, hypot } from '../../../src/core/math';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { solidCircle, stepSeconds, stubField } from '../../../src/sim/contract/index';
import type { DataId, Enemy, FieldModule, Tick, Vec } from '../../../src/sim/contract/index';
import { DEG, PERCENT, wrap } from '../../../src/sim/weapons/frame';
import { forward, fusionRow, liftMarks, run, runWhile, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'the_wild_hunt';
const r = fusionRow(ID);
type Stat = 'arrows' | 'arrow_damage' | 'arrow_cooldown_s' | 'pierce' | 'arrow_speed_L_s' | 'turn_deg_s';
const own = (stat: Stat) => settingNumber(`f_wildhunt_${stat}`);
const arrows = own('arrows');
const arrow = own('arrow_damage');
const volleyS = own('arrow_cooldown_s');
const pierce = own('pierce');
/** The length an arrow flies in a tick, and the angle it may turn in one. */
const step = own('arrow_speed_L_s') * stepSeconds();
const turn = own('turn_deg_s') * DEG * stepSeconds();
const reach = settingNumber('aim_reach_nearest_L');
const range = settingNumber('w_longbow_range_L');
const arrowRadius = settingNumber('w_longbow_arrow_radius_L');
const orbit = settingNumber('w_falcons_orbit_L');
const margin = settingNumber('aim_view_margin_L');
const knight = settingNumber('rider_body_radius_L');

/** Shares of a length, where bodies stand, and a hair of one. The test's own. */
const NEAR = 1 / 4;
const HALF = 1 / 2;
const MID = 3 / 4;
const HAIR = 1 / 1024;
/** The decimal places two angles are held equal to. The test's own. */
const DIGITS = 9;
/** The counts of a list the tests name. No number of the game. */
const NONE = 0;
const ONE = 1;
/** The volleys a ride is watched for. The test's own count. */
const WATCH = 3;
/** Twice: how far past the least cooldown a rate is laid by hand. The test's own. */
const TWICE = 2;
/** The two sides of a way. The test's own. */
const SIDES = [ONE, -ONE] as const;
/** The life of a prop laid by a test: the bed's field breaks nothing, so it is read by no rule. The test's own. */
const PROP_HP = 1;

/** An arrow as the weapon keeps it (the_wild_hunt.ts, Arrow): what a test reads of it. */
interface Arrow {
  x: number; y: number; heading: number; left: number; hits: number; taken: number[]; target: number;
  step: number; radius: number; share: number; extra: boolean; shot: number; born: Tick; n: number;
}
const hunt = (): WeaponFixture => weaponFixture(ID, r.rank, r.form);
/** The arrows the weapon keeps after a tick, each a copy. */
const flying = (fx: WeaponFixture): Arrow[] => ((fx.slot.own['arrows'] ?? []) as unknown as Arrow[]).map((a) => ({ ...a, taken: [...a.taken] }));
const marksOf = (fx: WeaponFixture): [number, Tick][] => (fx.slot.own['marks'] ?? []) as [number, Tick][];
const volleys = (fx: WeaponFixture): number => (fx.slot.own['attackNo'] as number | undefined) ?? NONE;
/** The tick the last `run` of one tick fired on. */
const fired = (fx: WeaponFixture): Tick => fx.state.clock.tick - ONE;
const of = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id);
/** The ticks from a volley's start to the tick its arrows leave, at a period (BALANCE-weapons.md l.79). */
const looseAt = (fx: WeaponFixture, period = volleyS): number =>
  fx.ctx.ticks(settingNumber('w_longbow_windup_s') * Math.min(ONE, period / settingNumber('w_longbow_anim_s')));
/** A still body `far` L ahead of the knight on his way forward and `side` L across it. */
const ahead = (fx: WeaponFixture, far: number, side = NONE): Enemy => {
  const way = forward(fx);
  return still(fx, way.x * far - way.y * side, way.y * far + way.x * side);
};
/** The place `far` L from the knight a quarter turn off his way forward, to a side. */
const aside = (fx: WeaponFixture, far: number, side: number): Vec => {
  const way = forward(fx);
  return { x: fx.state.rider.pos.x - way.y * far * side, y: fx.state.rider.pos.y + way.x * far * side };
};
const far = (fx: WeaponFixture, p: Vec): number => hypot(p.x - fx.state.rider.pos.x, p.y - fx.state.rider.pos.y);
/**
 * BY HAND: the weapon at an attack rate past the rate that brings the volley's cooldown to `cooldown_min_s`
 * (BALANCE-build.md l.35), so the volley's period is `cooldown_min_s` itself. No build of the data is asked for it.
 */
function fastest(): WeaponFixture {
  const fx = hunt();
  fx.state.build.derived.attackRateMult = (volleyS / settingNumber('cooldown_min_s')) * TWICE;
  return fx;
}
/** BY HAND: `more` arrows of Quiver more (one where none is said), at Quiver's first share (BALANCE-build.md l.24). */
function quiver(fx: WeaponFixture, more = ONE): number {
  const share = settingNumbers('quiver_extra_hit_share')[NONE]! / PERCENT;
  // The premise: the build may carry that many (BALANCE-build.md l.24, `extra_projectile_cap`).
  expect(more).toBeLessThanOrEqual(settingNumber('extra_projectile_cap'));
  fx.state.build.derived.extraCount = more;
  fx.state.build.derived.more['quiverHitShare'] = share;
  return share;
}
/** The whole steps of an arrow that end nearest past `length` L, and that length: a body laid there is met at the end of a tick's stretch. */
const stepsTo = (length: number): number => Math.ceil(length / step) * step;

describe('the_wild_hunt.ts l.58, l.59 (BALANCE-weapons.md l.71, `aim_view_margin_L`): a volley aims only at a body in the view and its margin', () => {
  // THESE TWO TESTS ARE ABOUT THE VIEW and lay it by hand: a view as wide and as high as the aim's reach, so that
  // a body can stand in reach and outside the view and its margin. They stand on no start value of the data.
  /** The place past the view and its margin, across the knight's way forward. */
  const past = (fx: WeaponFixture): Vec => {
    fx.state.view.w = reach;
    fx.state.view.h = reach;
    // The premise: the view lies round the knight.
    expect([fx.state.view.x, fx.state.view.y]).toEqual([fx.state.rider.pos.x, fx.state.rider.pos.y]);
    const out = reach * HALF + margin * (ONE + HAIR);
    // The premise: outside the view and its margin on either axis, and inside both reaches.
    expect(out).toBeLessThan(reach);
    expect(out).toBeLessThan(settingNumber('aim_reach_strongest_L'));
    const p = aside(fx, out, ONE);
    const v = fx.state.view;
    expect(Math.abs(p.x - v.x) > v.w * HALF + margin || Math.abs(p.y - v.y) > v.h * HALF + margin).toBe(true);
    return p;
  };

  it('l.59: a lone body in aim_reach_nearest_L whose centre is outside the view and its margin: no volley starts and no arrow leaves', () => {
    const fx = hunt();
    const p = past(fx);
    const foe = still(fx, p.x - fx.state.rider.pos.x, p.y - fx.state.rider.pos.y);
    expect(far(fx, foe.pos)).toBeLessThan(reach);
    const ticks = fx.ctx.ticks(volleyS) * WATCH;
    for (let n = NONE; n < ticks; n++) {
      run(fx, ONE);
      expect(volleys(fx), `tick ${n}`).toBe(NONE);
      expect(flying(fx), `tick ${n}`).toEqual([]);
    }
  });

  it('l.58: a marked body moved outside the view and its margin, still in aim_reach_strongest_L and still marked: every arrow loosed after goes at the body in view', () => {
    const fx = hunt();
    const marked = ahead(fx, orbit);
    runWhile(fx, () => !marksOf(fx).some((m) => m[NONE] === marked.id), liftMarks);
    const p = past(fx);
    marked.prev = { ...marked.pos };
    marked.pos = p;
    const seen = ahead(fx, orbit);
    const moved = fired(fx);
    const loosed: Arrow[] = [];
    const ticks = fx.ctx.ticks(volleyS) * WATCH;
    for (let n = NONE; n < ticks; n++) {
      run(fx, ONE, liftMarks);
      for (const a of flying(fx)) if (a.born === fired(fx)) loosed.push(a);
      // The case bites: the body outside is marked on every tick of the watch.
      expect(marksOf(fx).some((m) => m[NONE] === marked.id), `tick ${n}`).toBe(true);
    }
    expect(loosed.length).toBeGreaterThanOrEqual(arrows * (WATCH - ONE));
    expect(loosed.every((a) => a.born > moved)).toBe(true);
    for (const a of loosed) expect(a.target, `arrow ${a.n}`).toBe(seen.id);
  });
});

describe('the_wild_hunt.ts l.71 (AS BUILT, the PICK of l.49 to l.55): a volley with more arrows than bodies to aim at', () => {
  it('two bodies and one arrow more (BY HAND, Quiver\'s): the arrows go at the nearest, the next, and the spare at the nearest again', () => {
    const fx = hunt();
    quiver(fx);
    const near = ahead(fx, reach * NEAR);
    const next = ahead(fx, reach * HALF);
    const targets = [near, next];
    // The case bites: the volley has a spare arrow, and more bodies than one to send it at.
    expect(arrows + ONE).toBeGreaterThan(targets.length);
    run(fx, looseAt(fx) + ONE, liftMarks);
    const want: number[] = [];
    for (let i = NONE; i < arrows + ONE; i++) want.push((targets[i] ?? targets[NONE]!).id);
    expect(flying(fx).map((a) => a.target)).toEqual(want);
    expect(want.at(-ONE)).toBe(near.id);
  });
});

describe('the_wild_hunt.ts l.95 to l.97 (BALANCE-weapons.md l.1122, `f_wildhunt_turn_deg_s`): the homing', () => {
  /** The first volley in flight at a body ahead; then the body a quarter turn off the arrows' way, to a side; the turn of each arrow on the next tick. */
  function leap(side: number, lose?: (e: Enemy) => void): number[] {
    const fx = hunt();
    const foe = ahead(fx, reach * MID);
    run(fx, looseAt(fx) + ONE, liftMarks);
    const before = flying(fx).map((a) => a.heading);
    expect(before.length).toBe(arrows);
    // The premise: the arrows fly on his way forward.
    const way = forward(fx);
    for (const h of before) expect(wrap(h - atan2(way.y, way.x))).toBeCloseTo(NONE, DIGITS);
    lose?.(foe);
    foe.prev = { ...foe.pos };
    foe.pos = aside(fx, reach * MID, side);
    run(fx, ONE, liftMarks);
    const after = flying(fx).map((a) => a.heading);
    expect(after.length).toBe(arrows);
    return after.map((h, i) => wrap(h - before[i]!));
  }

  for (const side of SIDES) {
    it(`l.97: a body that leaps a quarter turn aside (side ${side}): each arrow turns toward it by the turn rate of one tick and no more, to that side`, () => {
      // The case bites: a quarter turn is more than a tick's turn.
      expect(turn).toBeLessThan(Math.abs(wrap(atan2(ONE, NONE))));
      for (const t of leap(side)) expect(t).toBeCloseTo(side * turn, DIGITS);
    });
  }

  /** The two ways a listed body stops standing (l.95): it is gone, or it cannot be struck (a body under the ground). */
  const LOST: [string, (e: Enemy) => void][] = [
    ['gone', (e) => { e.gone = true; }],
    ['not targetable', (e) => { e.targetable = false; }],
  ];
  for (const [word, lose] of LOST) {
    it(`l.95 (AS BUILT, the PICK of l.90 to l.93): a body that is ${word}, still listed, and leaps aside: the arrows loosed at it turn no more`, () => {
      for (const side of SIDES) for (const t of leap(side, lose)) expect(t, `side ${side}`).toBe(NONE);
    });
  }
});

describe('the_wild_hunt.ts l.132 (AS BUILT): the order of an arrow\'s hits of one tick', () => {
  it('two bodies in the stretch an arrow flies in one tick, the older the farther along it: each arrow hits the nearer first', () => {
    const fx = hunt();
    const at = stepsTo(orbit * HALF);
    // The older stands the farther along the arrows' way, half an arrow's radius past the younger.
    const farther = ahead(fx, at + arrowRadius * HALF);
    const nearer = ahead(fx, at);
    expect(farther.id).toBeLessThan(nearer.id);
    runWhile(fx, () => fx.hits.length === NONE, liftMarks);
    // The case bites: no dive has landed yet, so every hit of the tick is an arrow's, whole.
    expect(fx.hits.every((h) => h.amount === arrow)).toBe(true);
    const want: number[] = [];
    for (let i = NONE; i < arrows; i++) want.push(nearer.id, farther.id);
    expect(fx.hits.map((h) => h.enemyId)).toEqual(want);
    expect(new Set(fx.hits.map((h) => h.tick)).size).toBe(ONE);
  });
});

describe('the_wild_hunt.ts l.136 (BALANCE-build.md l.24, `quiver_extra_same_target_cap`): Quiver\'s cap is of one body and of one volley', () => {
  it('the cap is of one body: Quiver\'s arrow hits the body it was loosed at and the body behind it, each at Quiver\'s share', () => {
    const fx = hunt();
    const share = quiver(fx);
    const at = stepsTo(orbit * HALF);
    const near = ahead(fx, at);
    const behind = ahead(fx, at + step);
    // The ticks to the tick the arrows' stretch ends at the body behind, and one more.
    run(fx, looseAt(fx) + Math.round((at + step) / step) + ONE, liftMarks);
    // The case bites: no dive has landed yet, so every hit so far is an arrow's (a dive's would be no share of an arrow's).
    for (const e of [near, behind]) {
      const mine = of(fx, e).map((h) => h.amount);
      expect(mine.filter((x) => x === arrow).length, `${e.id}`).toBe(arrows);
      expect(mine.filter((x) => x !== arrow).length, `${e.id}`).toBe(settingNumber('quiver_extra_same_target_cap'));
      for (const x of mine.filter((y) => y !== arrow)) expect(x, `${e.id}`).toBeCloseTo(arrow * share, DIGITS);
    }
  });

  it('the cap is of one volley: at the least cooldown (the rate laid by hand), while the arrows of the volley before still fly, Quiver\'s arrow of every volley hits the body', () => {
    const fx = fastest();
    quiver(fx);
    const at = stepsTo(orbit * HALF);
    const foe = ahead(fx, at);
    const period = fx.ctx.ticks(settingNumber('cooldown_min_s'));
    // The case bites: an arrow flies longer than the volleys are apart.
    expect(range / step).toBeGreaterThan(period);
    /** Quiver's arrows seen past the body, by their own number: whether each had hit it, and whether an older volley's arrow still flew. */
    const passed = new Map<number, { hit: boolean; beside: boolean }>();
    const ticks = period * WATCH * WATCH;
    for (let n = NONE; n < ticks; n++) {
      run(fx, ONE, liftMarks);
      const now = flying(fx);
      for (const a of now.filter((x) => x.extra && range - x.left > at + arrowRadius + step)) {
        if (!passed.has(a.n)) passed.set(a.n, { hit: a.taken.includes(foe.id), beside: now.some((b) => b.shot < a.shot) });
      }
    }
    const list = [...passed.values()];
    expect(list.length).toBeGreaterThan(ONE);
    expect(list.some((p) => p.beside)).toBe(true);
    expect(list.every((p) => p.hit)).toBe(true);
  });
});

describe('the_wild_hunt.ts l.146 (BALANCE-weapons.md l.1044, `f_wildhunt_pierce`): an arrow that has landed its last hit is spent', () => {
  it('one body more in a line than an arrow may hit: an arrow kept after a tick has a hit left, and it is kept no more from the tick of its last hit, its range not flown', () => {
    const fx = hunt();
    const most = ONE + pierce;
    const at = stepsTo(orbit * HALF);
    for (let i = NONE; i <= most; i++) ahead(fx, at + i * step);
    // The premise: the line ends well inside the range.
    expect(at + (most + ONE) * step).toBeLessThan(range * HALF);
    let last: Arrow[] = [];
    let gone = false;
    const ticks = fx.ctx.ticks(volleyS);
    for (let n = NONE; n < ticks && !gone; n++) {
      run(fx, ONE, liftMarks);
      const now = flying(fx);
      for (const a of now) expect(a.hits, `tick ${n}, arrow ${a.n}`).toBeGreaterThan(NONE);
      gone = last.length > NONE && now.length === NONE;
      if (!gone) last = now;
    }
    expect(gone).toBe(true);
    // The case bites: on the tick before, each arrow had its last hit left and more than a tick's flight of its range.
    expect(last.length).toBe(arrows);
    for (const a of last) {
      expect(a.hits, `arrow ${a.n}`).toBe(ONE);
      expect(a.left, `arrow ${a.n}`).toBeGreaterThan(a.step);
      expect(a.taken.length, `arrow ${a.n}`).toBe(pierce);
    }
  });
});

describe('the_wild_hunt.ts l.184, l.185 (BALANCE-weapons.md l.79, `weapon_anim_scale_rule`): a volley\'s cooldown shorter than the Longbow\'s attack scales its wind-up (the rate laid by hand)', () => {
  it('at the least cooldown every volley\'s arrows leave ticks(`w_longbow_windup_s` by the scale) after its start, the scale `cooldown_min_s` over `w_longbow_anim_s`', () => {
    const fx = fastest();
    ahead(fx, reach * HALF);
    const least = settingNumber('cooldown_min_s');
    const period = fx.ctx.ticks(least);
    const scaled = looseAt(fx, least);
    // The case bites: the least cooldown is shorter than the attack, and the scaled wind-up is not the row's own.
    expect(least).toBeLessThan(settingNumber('w_longbow_anim_s'));
    expect(scaled).toBeLessThan(looseAt(fx));
    expect(scaled).toBeLessThan(period);
    /** The tick each volley started, by its number. */
    const started = new Map<number, Tick>();
    /** The tick each volley's arrows left, by its number. */
    const left = new Map<number, Tick>();
    const ticks = period * WATCH * WATCH;
    for (let n = NONE; n < ticks; n++) {
      const before = volleys(fx);
      run(fx, ONE, liftMarks);
      if (volleys(fx) > before) started.set(volleys(fx), fired(fx));
      for (const a of flying(fx)) if (!left.has(a.shot)) left.set(a.shot, a.born);
    }
    expect(left.size).toBeGreaterThan(WATCH);
    for (const [shot, tick] of left) expect(tick, `volley ${shot}`).toBe(started.get(shot)! + scaled);
    // The volleys start a least cooldown apart.
    const starts = [...started.values()];
    for (let i = ONE; i < starts.length; i++) expect(starts[i]! - starts[i - ONE]!, `volley ${i + ONE}`).toBe(period);
  });
});

describe('the_wild_hunt.ts l.192 (AS BUILT, the slot\'s own word): `quiver` keeps the pairs of a volley only while an arrow of it may fly', () => {
  it('with an arrow of Quiver, over the volleys watched: the slot keeps no pair older than the last volley, so what a ride carries does not grow with its volleys', () => {
    const fx = hunt();
    quiver(fx);
    ahead(fx, stepsTo(orbit * HALF));
    // The premise: at the row's own rate a volley's arrows are spent before the next volley starts.
    expect(looseAt(fx) + Math.ceil(range / step)).toBeLessThan(fx.ctx.ticks(volleyS));
    let most = NONE;
    const ticks = fx.ctx.ticks(volleyS) * (WATCH + ONE);
    for (let n = NONE; n < ticks; n++) {
      run(fx, ONE, liftMarks);
      const pairs = (fx.slot.own['quiver'] ?? []) as [number, number][];
      most = Math.max(most, pairs.length);
      for (const q of pairs) expect(q[NONE], `tick ${n}`).toBeGreaterThanOrEqual(volleys(fx) - ONE);
    }
    // The case bites: pairs were kept, and more volleys than two were loosed.
    expect(most).toBeGreaterThan(NONE);
    expect(volleys(fx)).toBeGreaterThan(ONE + ONE);
  });
});

describe('the_wild_hunt.ts l.136 (BALANCE-build.md l.24, `quiver_extra_same_target_cap`): a body at its cap is passed over, and the bodies after it in the stretch are hit', () => {
  it('two arrows of Quiver (BY HAND) and one body more in one stretch than an arrow may hit: the second arrow of Quiver passes the bodies at their cap and hits the last, on that tick', () => {
    const fx = hunt();
    const share = quiver(fx, ONE + ONE);
    const most = ONE + pierce;
    // The bodies stand inside ONE stretch of a tick and inside no other: past the round end of the stretch
    // before, short of the round start of the stretch after, evenly.
    const end = stepsTo(orbit * HALF);
    const room = step - arrowRadius - arrowRadius;
    expect(room).toBeGreaterThan(NONE);
    const gap = room / (most + ONE + ONE);
    const line: Enemy[] = [];
    for (let i = NONE; i <= most; i++) line.push(ahead(fx, end - step + arrowRadius + gap * (i + ONE)));
    // The premise: a body of the bed has no size, so the room above is the whole of it.
    for (const e of line) expect(e.hurtRadius).toBe(NONE);
    const last = line.at(-ONE)!;
    run(fx, looseAt(fx) + Math.round(end / step), liftMarks);
    // The case bites: every hit so far is an arrow's, whole or at Quiver's share, and all of one tick.
    expect(new Set(fx.hits.map((h) => h.tick)).size).toBe(ONE);
    for (const e of line.slice(NONE, most)) {
      const mine = of(fx, e).map((h) => h.amount);
      expect(mine.filter((x) => x === arrow).length, `${e.id}`).toBe(arrows);
      expect(mine.length - arrows, `${e.id}`).toBe(settingNumber('quiver_extra_same_target_cap'));
    }
    // The last body: the row's arrows and Quiver's first are spent before it; Quiver's second reaches it.
    const mine = of(fx, last).map((h) => h.amount);
    expect(mine.length).toBe(ONE);
    expect(mine[NONE]).toBeCloseTo(arrow * share, DIGITS);
  });
});

describe('the_wild_hunt.ts l.113, l.114 (game-plan/ENEMIES-behaviours.md l.564): an arrow that flies across his way forward ends at the near edge of a barrier that stops shots', () => {
  for (const side of SIDES) {
    it(`a body a quarter turn off his way forward (side ${side}), a round barrier that stops shots between: an arrow's stretch ends where its rim meets the barrier, none inside it, and no arrow hits the body`, () => {
      const fx = hunt();
      const centre = aside(fx, reach * HALF, side);
      const p = aside(fx, reach * MID, side);
      const foe = still(fx, p.x - fx.state.rider.pos.x, p.y - fx.state.rider.pos.y);
      const ticks = fx.ctx.ticks(volleyS) * WATCH;
      fx.modules.field.raise!(fx.state, fx.ctx, { shape: solidCircle(centre.x, centre.y, knight), until: fx.state.clock.tick + ticks, owner: 'enemies', stopsShots: true });
      /** How far the end of every stretch of an arrow lies from the barrier's middle. */
      const gaps: number[] = [];
      for (let n = NONE; n < ticks; n++) {
        run(fx, ONE, liftMarks);
        for (const s of fx.state.shapes) {
          if (s.flight === true && s.shape.kind === 'capsule') gaps.push(hypot(s.shape.x1 - centre.x, s.shape.y1 - centre.y));
        }
      }
      expect(volleys(fx)).toBeGreaterThan(ONE);
      expect(gaps.length).toBeGreaterThan(NONE);
      expect(Math.min(...gaps)).toBeCloseTo(knight + arrowRadius, DIGITS);
      expect(of(fx, foe).filter((h) => h.amount === arrow)).toEqual([]);
    });
  }
});

describe('the_wild_hunt.ts l.131 (src/sim/contract/modules.ts l.433 to l.436, `hitProp`): a prop in an arrow\'s stretch is given to the field', () => {
  it('a prop, a point, in the middle of one stretch of the arrows\' way, far short of the body they fly at: each arrow gives it to the field once, under the_wild_hunt, on the tick of that stretch', () => {
    const given: { id: number; by: DataId; tick: Tick }[] = [];
    const field: FieldModule = {
      ...stubField,
      hitProp(state, _ctx, id, by) {
        given.push({ id, by, tick: state.clock.tick });
        return true;
      },
    };
    const fx = weaponFixture(ID, r.rank, r.form, { modules: { field } });
    ahead(fx, reach * MID);
    const end = stepsTo(orbit * HALF);
    const way = forward(fx);
    const at = fx.state.rider.pos;
    const id = fx.state.nextId.prop++;
    fx.state.field.props.push({ id, pos: { x: at.x + way.x * (end - step * HALF), y: at.y + way.y * (end - step * HALF) }, kind: 'standard', hp: PROP_HP, radius: NONE });
    // The premise: the point lies in one stretch alone, and well short of the body.
    expect(step * HALF).toBeGreaterThan(arrowRadius);
    expect(end).toBeLessThan(reach * HALF);
    run(fx, looseAt(fx) + ONE, liftMarks);
    const loosed = flying(fx);
    expect(loosed.length).toBe(arrows);
    expect(given).toEqual([]);
    run(fx, Math.round(end / step), liftMarks);
    const want: typeof given = [];
    for (const a of loosed) want.push({ id, by: ID, tick: a.born + Math.round(end / step) - ONE });
    expect(given).toEqual(want);
    // The case bites: nothing has hit a body yet, so no dive gave it.
    expect(fx.hits).toEqual([]);
  });
});

describe('the_wild_hunt.ts l.189 (game-plan/SOUND.md l.350, W076): the beat `volley` is said at the knight\'s place', () => {
  it('the knight laid off the middle of the field BY HAND, the view laid round him: every `volley` says the place he stands at', () => {
    const fx = hunt();
    const place: Vec = { x: reach, y: -reach * HALF };
    fx.state.rider.pos = { ...place };
    fx.state.rider.prev = { ...place };
    // The view goes with him as the camera lays it: this test is not about the view and changes none of its sides.
    fx.state.view.x = place.x;
    fx.state.view.y = place.y;
    ahead(fx, reach * HALF);
    fx.ctx.takeEvents();
    const said: Vec[] = [];
    const ticks = fx.ctx.ticks(volleyS) * WATCH;
    for (let n = NONE; n < ticks; n++) {
      run(fx, ONE, liftMarks);
      for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.beat === 'volley') said.push(e.pos);
    }
    expect(said.length).toBeGreaterThan(ONE);
    for (const p of said) expect(p).toEqual(place);
    // The case bites: his place is not the middle of the field.
    expect(place).not.toEqual({ x: NONE, y: NONE });
  });
});
