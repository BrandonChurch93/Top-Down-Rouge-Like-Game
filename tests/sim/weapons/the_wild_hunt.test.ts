// C3 of work/PHASE-2-MAP.md, 3.1, for the fusion The Wild Hunt, Storm Falcons + Longbow
// (game-plan/BALANCE-weapons.md l.1038 to l.1054, l.1119 to l.1124): the `One target`, `Crowd` and `Boss in
// reach` columns of the plan's check (check_weapons.py, ev_fusion); the hold, the flock's dives, the mark a
// dive lays and its time, the volleys at marked foes or else the nearest, the homing and its turn rate, the
// pierce, Chill and Shock; Quiver, Fletching, Area and Attack speed. Every expected number is read from the
// data.
import { describe, expect, it } from 'vitest';
import { fusions, settingNumber, settingNumbers } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { DEG, PERCENT, TURN, wrap } from '../../../src/sim/weapons/frame';
import { bound, checkTolerance, crowdReads, dps, forward, fusionRow, liftMarks, run, runWhile, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

const ID = 'the_wild_hunt';
const r = fusionRow(ID);
type Stat = 'falcons' | 'falcon_damage' | 'dive_s' | 'arrows' | 'arrow_damage' | 'arrow_cooldown_s' | 'pierce' | 'mark_s' | 'arrow_speed_L_s' | 'chill_stacks' | 'turn_deg_s';
const own = (stat: Stat) => settingNumber(`f_wildhunt_${stat}`);
const falcons = own('falcons');
const dive = own('falcon_damage');
const diveS = own('dive_s');
const arrows = own('arrows');
const arrow = own('arrow_damage');
const volleyS = own('arrow_cooldown_s');
const pierce = own('pierce');
const markS = own('mark_s');
const speed = own('arrow_speed_L_s');
const chill = own('chill_stacks');
const turn = own('turn_deg_s') * DEG * stepSeconds();
const reach = settingNumber('aim_reach_strongest_L');
const orbit = settingNumber('w_falcons_orbit_L');
const strike = settingNumber('w_falcons_strike_radius_L');
const range = settingNumber('w_longbow_range_L');
const arrowRadius = settingNumber('w_longbow_arrow_radius_L');
const shock = 1 + settingNumber('status_shock_bonus');
const rounds = settingNumber('rank_cap');

const bossInReach = (): number => {
  const table = Object.values(fusions).flatMap((x) => x.tables ?? []).find((t) => t.header.includes('Boss in reach'))!;
  return Number(table.rows.find((x) => x['Fusion']!.raw === r.label)!['Boss in reach']!.raw);
};

interface FlyingArrow { x: number; y: number; heading: number; target: number; shot: number; hits: number; step: number; extra: boolean }
const hunt = () => weaponFixture(ID, r.rank, r.form);
const of = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id);
const flying = (fx: WeaponFixture) => (fx.slot.own['arrows'] ?? []) as unknown as FlyingArrow[];
const marks = (fx: WeaponFixture) => (fx.slot.own['marks'] ?? []) as [number, number][];
const flockOf = (fx: WeaponFixture) => (fx.slot.own['flock'] ?? {}) as { attackNo?: number; dives?: { target: number }[] };
const dives = (fx: WeaponFixture) => flockOf(fx).attackNo ?? 0;
const volleys = (fx: WeaponFixture) => (fx.slot.own['attackNo'] as number | undefined) ?? 0;
/** The tick a volley's arrows leave: the Longbow's wind-up, scaled when the volley's cooldown is shorter than its attack. */
const looseAt = (fx: WeaponFixture, period = volleyS) =>
  fx.ctx.ticks(settingNumber('w_longbow_windup_s') * Math.min(1, period / settingNumber('w_longbow_anim_s')));
/**
 * Where a body stands `far` L ahead of the knight on his way forward (helper.ts, `forward`: the direction last
 * ridden, to the right at a run's start; GAME-PLAN-systems.md l.92) and `side` L across it: an offset from him.
 * The side his picture shows (rider.facing) is not read: no weapon reads it.
 */
const off = (fx: WeaponFixture, far: number, side = 0): [number, number] => {
  const way = forward(fx);
  return [way.x * far - way.y * side, way.y * far + way.x * side];
};
/** A still body on the facing's line, `far` L from the knight. */
const ahead = (fx: WeaponFixture, far: number, form: Enemy['form'] = 'regular') => still(fx, ...off(fx, far), form);
/** The foes each volley was loosed at, by volley, over `ticks` ticks; and the tick each volley was loosed. */
function loosed(fx: WeaponFixture, ticks: number, each?: () => void): Map<number, { tick: number; targets: number[] }> {
  const seen = new Map<number, { tick: number; targets: number[] }>();
  for (let i = 0; i < ticks; i++) {
    each?.();
    run(fx, 1, liftMarks);
    for (const a of flying(fx)) if (!seen.has(a.shot)) seen.set(a.shot, { tick: fx.state.clock.tick - 1, targets: flying(fx).filter((b) => b.shot === a.shot).map((b) => b.target) });
  }
  return seen;
}

/**
 * The damage a second on `n` still bodies in one line from the knight, each inside the strike circle of the
 * next: whole dive cooldowns and whole volley cooldowns, counted once the first of each has landed.
 */
function measure(n: number, form: Enemy['form'] = 'regular'): number {
  const fx = hunt();
  for (let i = 0; i < n; i++) ahead(fx, orbit / 2 + (i * strike) / 2, form);
  const span = fx.ctx.ticks(diveS) * fx.ctx.ticks(volleyS);
  // The check's columns count no Shock (BALANCE-weapons.md l.57): the marks are lifted before each tick.
  run(fx, span, liftMarks);
  return dps(fx, span, liftMarks);
}

describe('The Wild Hunt against the plan\'s check (check_weapons.py)', () => {
  it(`a still target takes the One target column, ${r.one}`, () => {
    expect(Math.abs(measure(1) - r.one)).toBeLessThanOrEqual(r.unit);
  });

  it(`a boss in reach takes the Boss in reach column, ${bossInReach()}`, () => {
    expect(Math.abs(measure(1, 'boss') - bossInReach())).toBeLessThanOrEqual(r.unit);
  });

  it(`a crowd takes the Crowd column, ${r.crowd}`, () => {
    expect(crowdReads(r, (n) => measure(n)).off).toBeLessThanOrEqual(checkTolerance());
  });
});

describe('The Wild Hunt: the hold, the flock, the volley', () => {
  it('holds with nothing in reach: no dive and no volley; both start on the first tick a foe is in reach', () => {
    const fx = hunt();
    const far = ahead(fx, reach + strike + strike);
    run(fx, fx.ctx.ticks(diveS));
    expect(dives(fx)).toBe(0);
    expect(volleys(fx)).toBe(0);
    expect(of(fx, far).length).toBe(0);
    ahead(fx, orbit / 2);
    run(fx, 1);
    expect(dives(fx)).toBe(1);
    expect(volleys(fx)).toBe(1);
  });

  it(`${falcons} falcons, each diving once every ${diveS} s, the dives spread evenly across it, for ${dive} a dive`, () => {
    const fx = hunt();
    const foe = ahead(fx, orbit / 2);
    const p = fx.ctx.ticks(diveS);
    const at: number[] = [];
    for (let i = 0; i < p * rounds; i++) {
      const before = dives(fx);
      run(fx, 1, liftMarks);
      if (dives(fx) > before) at.push(fx.state.clock.tick - 1);
    }
    const want: number[] = [];
    for (let round = 0; round < rounds; round++) for (let k = 0; k < falcons; k++) want.push(round * p + Math.floor((k * p) / falcons));
    expect(at).toEqual(want);
    const landed = of(fx, foe).filter((h) => h.amount === dive);
    expect(landed.length).toBe(rounds * falcons);
    // A flying body's hit: from the falcon's place, with no pierce.
    expect(landed[0]!.from).toBeDefined();
    expect(landed[0]!.pierces ?? false).toBe(false);
  });

  it(`a volley every ${volleyS} s: ${arrows} arrows leave at the Longbow's wind-up, one at each of the nearest in turn while no foe is marked`, () => {
    const fx = hunt();
    const near = ahead(fx, orbit);
    const next = ahead(fx, orbit + orbit);
    ahead(fx, orbit + orbit + orbit);
    const p = fx.ctx.ticks(volleyS);
    run(fx, looseAt(fx));
    expect(flying(fx).length).toBe(0);
    run(fx, 1);
    expect(flying(fx).map((a) => a.target)).toEqual(Array.from({ length: arrows }, (_, i) => [near.id, next.id][i] ?? near.id));
    for (const a of flying(fx)) expect(a.step).toBe(speed * stepSeconds());
    // Start to start.
    const at: number[] = [0];
    for (let i = looseAt(fx) + 1; i < p * rounds; i++) {
      const before = volleys(fx);
      run(fx, 1, liftMarks);
      if (volleys(fx) > before) at.push(fx.state.clock.tick - 1);
    }
    expect(at).toEqual(Array.from({ length: rounds }, (_, i) => i * p));
  });

  it(`an arrow hits for ${arrow}, pierces ${pierce} foes and hits no more than ${1 + pierce}; it is a direct hit from its own place that pierces`, () => {
    const fx = hunt();
    const line: Enemy[] = [];
    for (let i = 0; i < pierce + 1 + 1; i++) line.push(ahead(fx, orbit + (i * strike) / 2));
    // The first volley alone: until the tick before the second starts.
    run(fx, fx.ctx.ticks(volleyS) - 1, liftMarks);
    const struck = (e: Enemy) => of(fx, e).filter((h) => h.amount === arrow);
    for (const e of line.slice(0, pierce + 1)) expect(struck(e).length).toBe(arrows);
    expect(struck(line.at(-1)!).length).toBe(0);
    const first = struck(line[0]!)[0]!;
    expect(first.kind).toBe('direct');
    expect(first.pierces).toBe(true);
    expect(first.from).toBeDefined();
    // From the side it flew in from: between the knight and the body.
    expect(Math.abs(first.from!.x - fx.state.rider.pos.x)).toBeLessThan(orbit);
  });

  it('an arrow lays the row\'s Chill; a dive lays Shock, and the next hit on that body spends it', () => {
    const fx = hunt();
    const foe = ahead(fx, orbit / 2);
    runWhile(fx, () => fx.hits.length === 0);
    // The first volley lands before the first dive: its arrows' stacks stand, below a Freeze or as one.
    expect(fx.hits.map((h) => h.amount)).toEqual(Array.from({ length: arrows }, () => arrow));
    const laid = arrows * chill;
    if (laid < settingNumber('status_chill_stacks_to_freeze')) expect((foe.status['chill'] as unknown[]).length).toBe(laid);
    else expect(foe.status['frozenUntil']).toBeDefined();
    expect(foe.status['shock']).toBeUndefined();
    runWhile(fx, () => !fx.hits.some((h) => h.amount === dive));
    expect(foe.status['shock']).toBeDefined();
    const at = fx.hits.findIndex((h) => h.amount === dive);
    runWhile(fx, () => fx.hits.length === at + 1);
    const after = fx.hits[at + 1]!;
    expect([arrow * shock, dive * shock].some((x) => Math.abs(after.amount - x) <= x / PERCENT / PERCENT)).toBe(true);
  });
});

describe('The Wild Hunt: the mark', () => {
  /** An ordinary foe near the knight, and an elite farther off on his other side: the falcons dive at the elite. */
  function field(): { fx: WeaponFixture; near: Enemy; elite: Enemy } {
    const fx = hunt();
    const near = ahead(fx, orbit);
    const elite = ahead(fx, -reach / 2, 'elite');
    return { fx, near, elite };
  }

  it(`a dive marks its target for ${markS} s on the tick it strikes; a later dive at it starts the time again`, () => {
    const { fx, near, elite } = field();
    const within = bound(fx);
    while (of(fx, elite).filter((h) => h.amount === dive).length === 0 && within()) {
      expect(marks(fx)).toEqual([]);
      run(fx, 1, liftMarks);
    }
    const first = of(fx, elite).find((h) => h.amount === dive)!.tick;
    expect(marks(fx)).toEqual([[elite.id, first + fx.ctx.ticks(markS)]]);
    runWhile(fx, () => of(fx, elite).filter((h) => h.amount === dive && h.tick > first + fx.ctx.ticks(settingNumber('w_falcons_hit_s'))).length === 0, liftMarks);
    const second = of(fx, elite).filter((h) => h.amount === dive).at(-1)!.tick;
    expect(second).toBeGreaterThan(first);
    expect(marks(fx)).toEqual([[elite.id, second + fx.ctx.ticks(markS)]]);
    // The ordinary foe is never dived at, and never marked.
    expect(of(fx, near).some((h) => h.amount === dive)).toBe(false);
  });

  it('before the mark the volleys go at the nearest; once a foe is marked every arrow homes on it, though another is nearer', () => {
    const { fx, near, elite } = field();
    const seen = loosed(fx, fx.ctx.ticks(diveS) + fx.ctx.ticks(diveS));
    const marked = of(fx, elite).find((h) => h.amount === dive)!.tick;
    const before = [...seen.values()].filter((v) => v.tick < marked);
    const after = [...seen.values()].filter((v) => v.tick >= marked);
    expect(before.length).toBeGreaterThan(0);
    expect(after.length).toBeGreaterThan(0);
    // No mark: one at each of the nearest in turn.
    for (const v of before) expect(v.targets).toEqual(Array.from({ length: arrows }, (_, i) => [near.id, elite.id][i] ?? near.id));
    // One marked foe: every arrow of the volley, the spare ones too.
    for (const v of after) expect(v.targets).toEqual(Array.from({ length: arrows }, () => elite.id));
    expect(of(fx, elite).filter((h) => h.amount === arrow).length).toBeGreaterThanOrEqual(arrows * after.length - arrows);
  });

  it('several marked foes take the arrows in turn, the nearest first', () => {
    const fx = hunt();
    const far = ahead(fx, -reach / 2, 'elite');
    const close = ahead(fx, orbit, 'elite');
    const ordinary = ahead(fx, orbit / 2);
    // Both elites are dived at before any ordinary foe: the nearer is the stronger until it is marked, the
    // farther after.
    const stronger = () => {
      if (marks(fx).some((m) => m[0] === close.id)) close.hp = far.hp / 2;
      else far.hp = close.hp / 2;
    };
    const within = bound(fx);
    while (marks(fx).length <= 1 && within()) {
      stronger();
      run(fx, 1, liftMarks);
    }
    expect(marks(fx).map((m) => m[0]).sort()).toEqual([far.id, close.id].sort());
    // The volleys that start while both marks stand: the dive cooldown is shorter than the mark's time.
    expect(diveS).toBeLessThan(markS);
    const started = volleys(fx);
    const seen = loosed(fx, fx.ctx.ticks(diveS), stronger);
    const last = [...seen.entries()].filter(([shot]) => shot > started).map(([, v]) => v);
    expect(last.length).toBeGreaterThan(0);
    for (const v of last) expect(v.targets).toEqual(Array.from({ length: arrows }, (_, i) => [close.id, far.id][i] ?? close.id));
    expect(of(fx, ordinary).some((h) => h.amount === dive)).toBe(false);
  });

  it('a mark ends at its time when no dive renews it, and with its foe; a marked foe out of reach is not aimed at', () => {
    const { fx, near, elite } = field();
    runWhile(fx, () => marks(fx).length === 0, liftMarks);
    // The elite leaves reach: the falcons and the arrows turn to the foe that is left. The dives already on
    // the wing follow it and mark it again as they land.
    const [dx, dy] = off(fx, reach + reach);
    elite.pos.x -= dx;
    elite.pos.y -= dy;
    runWhile(fx, () => (flockOf(fx).dives ?? []).some((d) => d.target === elite.id), liftMarks);
    const until = marks(fx).find((m) => m[0] === elite.id)![1];
    const seen = loosed(fx, until - fx.state.clock.tick);
    expect(marks(fx).some((m) => m[0] === elite.id && m[1] === until)).toBe(true);
    const late = [...seen.values()].filter((v) => v.tick > fx.state.clock.tick - fx.ctx.ticks(volleyS) * rounds);
    expect(late.length).toBeGreaterThan(0);
    for (const v of late) expect(v.targets).toEqual(Array.from({ length: arrows }, () => near.id));
    run(fx, 1, liftMarks);
    expect(marks(fx).some((m) => m[0] === elite.id)).toBe(false);

    const gone = field();
    runWhile(gone.fx, () => marks(gone.fx).length === 0, liftMarks);
    gone.elite.gone = true;
    gone.fx.state.enemies = gone.fx.state.enemies.filter((e) => e !== gone.elite);
    run(gone.fx, 1, liftMarks);
    expect(marks(gone.fx).some((m) => m[0] === gone.elite.id)).toBe(false);
  });
});

describe('The Wild Hunt: the homing', () => {
  it(`an arrow turns toward its foe by no more than ${own('turn_deg_s')} deg a second, and hits a foe that has left the line it was loosed on`, () => {
    const fx = hunt();
    const runner = ahead(fx, reach - strike);
    const stood = runner.pos.y;
    run(fx, looseAt(fx) + 1, liftMarks);
    expect(flying(fx).length).toBe(arrows);
    const turned: number[] = [];
    // The first volley's arrows, until they are spent: the foe rides off across their line.
    const within = bound(fx);
    while (flying(fx).some((a) => a.shot === 1) && within()) {
      const before = flying(fx).filter((a) => a.shot === 1).map((a) => a.heading);
      runner.pos.y += fx.state.build.derived.mountSpeed * stepSeconds();
      run(fx, 1, liftMarks);
      flying(fx).filter((a) => a.shot === 1).forEach((a, i) => turned.push(Math.abs(wrap(a.heading - before[i]!))));
    }
    expect(turned.some((t) => t > 0)).toBe(true);
    for (const t of turned) expect(t).toBeLessThanOrEqual(turn + Number.EPSILON * TURN);
    // Hit where it is now, farther off the first line than an arrow is wide.
    expect(runner.pos.y - stood).toBeGreaterThan(arrowRadius + arrowRadius);
    expect(of(fx, runner).filter((h) => h.amount === arrow).length).toBe(arrows);
  });

  it('a foe that leaps aside farther than the turn rate follows is turned toward at the turn rate, tick after tick', () => {
    const fx = hunt();
    const foe = ahead(fx, reach - strike);
    run(fx, looseAt(fx) + 1, liftMarks);
    const before = flying(fx).filter((a) => a.shot === 1).map((a) => a.heading);
    // A quarter turn off the arrow's way, at once.
    foe.pos.x = fx.state.rider.pos.x;
    foe.pos.y = fx.state.rider.pos.y + (reach - strike);
    run(fx, 1, liftMarks);
    const after = flying(fx).filter((a) => a.shot === 1).map((a) => a.heading);
    expect(after.length).toBe(arrows);
    after.forEach((h, i) => expect(Math.abs(wrap(h - before[i]!))).toBeCloseTo(turn));
  });

  it('once it has hit its foe an arrow flies straight on, and is spent at the Longbow\'s range', () => {
    const fx = hunt();
    const foe = ahead(fx, orbit);
    run(fx, looseAt(fx) + 1, liftMarks);
    runWhile(fx, () => of(fx, foe).filter((h) => h.amount === arrow).length === 0, liftMarks);
    const headings = flying(fx).filter((a) => a.shot === 1).map((a) => a.heading);
    expect(headings.length).toBe(arrows);
    // The foe steps aside: the arrows that have hit it do not turn after it.
    foe.pos.y += orbit;
    run(fx, 1, liftMarks);
    expect(flying(fx).filter((a) => a.shot === 1).map((a) => a.heading)).toEqual(headings);
    run(fx, Math.ceil(range / speed / stepSeconds()), liftMarks);
    expect(flying(fx).some((a) => a.shot === 1)).toBe(false);
  });
});

describe('The Wild Hunt and the build', () => {
  it('Quiver adds falcons to the round and arrows to the volley, at Quiver\'s share, capped a foe', () => {
    const fx = hunt();
    const extra = settingNumber('extra_projectile_cap');
    const share = settingNumbers('quiver_extra_hit_share')[0]! / PERCENT;
    const cap = settingNumber('quiver_extra_same_target_cap');
    fx.state.build.derived.extraCount = extra;
    fx.state.build.derived.more['quiverHitShare'] = share;
    const foe = ahead(fx, orbit / 2);
    run(fx, looseAt(fx) + 1, liftMarks);
    expect(flying(fx).length).toBe(arrows + extra);
    expect(flying(fx).filter((a) => a.extra).length).toBe(extra);
    const p = fx.ctx.ticks(diveS);
    run(fx, p * rounds - looseAt(fx) - 1, liftMarks);
    expect(dives(fx)).toBe(rounds * (falcons + extra));
    const mine = of(fx, foe);
    const near = (x: number) => (h: { amount: number }) => Math.abs(h.amount - x) <= x / PERCENT / PERCENT;
    expect(mine.filter(near(dive)).length).toBe(rounds * falcons);
    expect(mine.filter(near(dive * share)).length).toBe(rounds * cap);
    // The first volley alone: its own arrows whole, Quiver's at the share, no more than the cap on one foe.
    const firstVolley = mine.filter((h) => h.tick < fx.ctx.ticks(volleyS));
    expect(firstVolley.filter(near(arrow)).length).toBe(arrows);
    expect(firstVolley.filter(near(arrow * share)).length).toBe(Math.min(extra, cap));
  });

  it('Fletching speeds the arrows and adds to their pierce; it does nothing for the falcons', () => {
    const fx = hunt();
    const fast = settingNumber('projectile_speed_mult_cap');
    const more = settingNumber('extra_pierce_cap');
    fx.state.build.derived.flightSpeedMult = fast;
    fx.state.build.derived.extraPierce = more;
    const line: Enemy[] = [];
    for (let i = 0; i < pierce + more + 1 + 1; i++) line.push(ahead(fx, orbit + (i * strike) / 2));
    run(fx, looseAt(fx) + 1, liftMarks);
    for (const a of flying(fx)) expect(a.step).toBe(speed * fast * stepSeconds());
    run(fx, fx.ctx.ticks(volleyS) - looseAt(fx) - 1 - 1, liftMarks);
    const struck = (e: Enemy) => of(fx, e).filter((h) => h.amount === arrow).length;
    for (const e of line.slice(0, pierce + more + 1)) expect(struck(e)).toBe(arrows);
    expect(struck(line.at(-1)!)).toBe(0);
  });

  it('Area sizes the arrow and the falcons\' strike circle', () => {
    const area = settingNumber('area_mult_cap');
    const beside = (mult: number, side: number, amount: number) => {
      const fx = hunt();
      fx.state.build.derived.areaMult = mult;
      const target = ahead(fx, orbit);
      const foe = still(fx, ...off(fx, orbit, side));
      // A nearer body behind the knight takes the volley's other arrow: the body beside the target is aimed
      // at by none. The target is the strongest, every dive of the run.
      const decoy = ahead(fx, -orbit / 2);
      expect(arrows).toBe([decoy, target].length);
      run(fx, fx.ctx.ticks(diveS) / falcons - 1, () => {
        liftMarks(fx);
        foe.hp = target.hp / 2;
        decoy.hp = target.hp / 2 / 2;
      });
      return of(fx, foe).filter((h) => h.amount === amount).length;
    };
    const pastArrow = (arrowRadius * (1 + area)) / 2;
    expect(beside(1, pastArrow, arrow)).toBe(0);
    expect(beside(area, pastArrow, arrow)).toBeGreaterThan(0);
    const pastStrike = (strike * (1 + area)) / 2;
    expect(beside(1, pastStrike, dive)).toBe(0);
    expect(beside(area, pastStrike, dive)).toBeGreaterThan(0);
  });

  it('Attack speed shortens the dive cooldown and the volley cooldown', () => {
    const fx = hunt();
    const rate = 1 + settingNumber('up_attack_speed');
    fx.state.build.derived.attackRateMult = rate;
    ahead(fx, orbit / 2);
    const p = fx.ctx.ticks(diveS / rate);
    const v = fx.ctx.ticks(volleyS / rate);
    expect(p).toBeLessThan(fx.ctx.ticks(diveS));
    expect(v).toBeLessThan(fx.ctx.ticks(volleyS));
    run(fx, p * v, liftMarks);
    expect(dives(fx)).toBe(v * falcons);
    expect(volleys(fx)).toBe(p);
  });
});
