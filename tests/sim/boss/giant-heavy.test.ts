// The giant made of the Heavy Shieldbearer (ENEMIES-bosses.md l.613, l.614 and card G4, l.655 to l.662; the
// card "Giant Shield Shove" of ENEMIES-behaviours.md l.188 to l.197; the manager's addendum 005): its loop in
// ticks, the fan of its Shove, and the Bulwark Slam's band with the gap behind the giant and the recovery that
// is open from behind only. Every expected number is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { enemyCardNumber, kitCardDurationS, kitCardNumber, levels, proseNumber } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import type { EnemyHit, Hazard, HazardShape, LevelId, Shape, Vec } from '../../../src/sim/contract/index';
import { NEAR, TEST_WEAPON, at, bossBody, bossFixture, enter, events, hazard, inside, own, radians, rideTo, tick, tickWithHits, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const SHOVE = 'Giant Shield Shove, inherited giant Heavy Shieldbearer move';
const shove = (field: string, name: string): number => enemyCardNumber(SHOVE, field, name);
const g4 = (field: string, name: string): number => kitCardNumber('G4', field, name);

/** The first fight of a level's list that is a giant made of the Heavy, for every level that holds one. */
function heavyFights(): { level: LevelId; fight: number; land: number }[] {
  const all: { level: LevelId; fight: number; land: number }[] = [];
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => x.giantOf?.[0] === 'Heavy');
      if (fight >= 0) all.push({ level: `LA${land.number}.${lv.level}` as LevelId, fight, land: land.number });
    }
  }
  return all;
}

/** The first giant made of the Heavy the data holds, in its ring. */
function heavy(rider = false): BossFixture {
  const where = heavyFights()[0]!;
  const f = bossFixture({ level: where.level, rider });
  enter(f, where.fight);
  expect(own(f).kind).toBe('giant');
  expect(own(f).giant).toBe('Heavy');
  return f;
}

/** The way from the giant to the ring's middle; along x where it stands on it. */
function inward(f: BossFixture): number {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  return Math.hypot(ring.x - b.x, ring.y - b.y) > NEAR ? Math.atan2(ring.y - b.y, ring.x - b.x) : 0;
}

/** The rider at a distance from the giant on the ring's middle side (the stub of the rider moves nobody). */
function keep(f: BossFixture, away: number): void {
  rideTo(f, at(bossBody(f).pos, inward(f), away));
}

function place(f: BossFixture, pos: Vec): void {
  const b = bossBody(f);
  b.pos = { ...pos };
  b.prev = { ...pos };
}

/** A distance at which the Shove's When and the Bulwark Slam's both hold. */
function bothRange(): number {
  const d = shove('When', 'within_L') - NEAR;
  expect(d).toBeLessThan(g4('When', 'within_L'));
  return d;
}

/** The phases of the loop with the rider kept at a distance from the giant between two attacks. */
function loopLog(f: BossFixture, away: number, stop: () => boolean): [string, string, number][] {
  const log: [string, string, number][] = [];
  let last = '';
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && !stop(); i++) {
    const o = own(f);
    if (o.phase !== 'tell' && o.phase !== 'strike') keep(f, away);
    const key = `${o.phase}/${o.attack}/${o.step}/${o.loop}`;
    if (key === last) log[log.length - 1]![2] += 1;
    else log.push([o.phase, o.attack, 1]);
    last = key;
    tick(f);
  }
  return log;
}

/** Run to the last tick before a place of the giant's loop begins, the rider far off: beyond every range. */
function beforePlace(f: BossFixture, step: number): void {
  until(f, () => {
    const o = own(f);
    if (o.phase === 'approach') keep(f, 0);
    const before = step === 0 ? o.phase === 'entry' : o.phase === 'rest' && o.step === step - 1;
    return before && o.until - f.state.clock.tick <= 1;
  }, `the last tick before place ${step}`);
}

/** The ticks the Bulwark Slam lasts at its plain values: its tell, its strike and its recovery (card G4). */
function slamSlot(f: BossFixture): number {
  return f.ctx.ticks(g4('Tell', 'filling_s')) + f.ctx.ticks(g4('Strike', 'duration_s')) + f.ctx.ticks(kitCardDurationS('G4', 'Recovery'));
}

/** The Bulwark Slam told from a place of the test's, at a rider at a place of the test's. */
function tellSlam(f: BossFixture, giantAt: Vec, riderAt: Vec): Hazard {
  beforePlace(f, 2);
  place(f, giantAt);
  rideTo(f, riderAt);
  // The tell locks at the top of the tick: the two are where the test put them.
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('bulwark');
  expect(bossBody(f).pos).toEqual(giantAt);
  return hazard(f);
}

/** The hazards that are not spent (the test's fixture runs no module that clears a spent one). */
function unspent(f: BossFixture): Hazard[] {
  return f.state.hazards.filter((h) => h.phase !== 'spent');
}

/** The hazard's shape as the sector it is asked to be: any other shape, one with a hole among them, is refused, never filled. */
function sector(s: HazardShape): Shape & { kind: 'sector' } {
  if (s.kind !== 'sector') throw new Error(`a ${s.kind} where a sector is asked`);
  return s;
}

describe('the data of the Giant Heavy', () => {
  it('the card\'s own words of its way out are the check\'s measures: the gap counts from where it is the safe gap wide, and the reach is the tell less the margin', () => {
    const n = bossFixture().data.number;
    // "the gap behind the giant counts from 1.49 L from its centre (LR471 (6) point 2)".
    const from = n('boss_safe_gap_L') / 2 / Math.sin(radians(g4('Tell', 'wide_deg')) / 2);
    expect(Math.abs(from - g4('Tell', 'fromItsCentre_L'))).toBeLessThan(1 / 100);
    // "riding out past 4 L is the way out the check finds (2.8 L in 0.7 s)".
    expect(g4('Tell', 'filling_s') - n('boss_reach_margin_s')).toBeCloseTo(g4('Tell', 'in_s'));
    expect(g4('Tell', 'filling_s')).toBe(kitCardDurationS('G4', 'Wind-up'));
    expect([g4('Tell', 'inside_L'), g4('Tell', 'to_L')]).toEqual([g4('Strike', 'from_L'), g4('Strike', 'to_L')]);
  });
});

describe('the loop of the Giant Heavy', () => {
  it('plays Shove, rest, Shove, rest, Bulwark Slam, opening, each for the ticks of its card; the first loop tells longer', () => {
    const f = heavy();
    const T = (s: number) => f.ctx.ticks(s);
    const n = f.data.number;
    const extra = n('boss_first_loop_extra_tell_s');
    const rest = T(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
    const shoveOf = (more: number): [string, string, number][] => [
      ['tell', 'shove', T(shove('Tell', 'duration_s') + more)],
      ['strike', 'shove', T(shove('Strike', 'duration_s'))],
      ['recovery', 'shove', T(shove('Recovery', 'duration_s'))],
    ];
    const loop = (more: number): [string, string, number][] => [
      ...shoveOf(more),
      ['rest', 'shove', rest],
      ...shoveOf(more),
      ['rest', 'shove', rest],
      ['tell', 'bulwark', T(g4('Tell', 'filling_s') + more)],
      ['strike', 'bulwark', T(g4('Strike', 'duration_s'))],
      ['recovery', 'bulwark', T(kitCardDurationS('G4', 'Recovery'))],
      ['opening', 'bulwark', T(n('boss_opening_s'))],
    ];
    const expected: [string, string, number][] = [['entry', '', T(proseNumber('giant_entry_s'))], ...loop(extra), ...loop(0)];
    expect(loopLog(f, bothRange(), () => own(f).loop === 2)).toEqual(expected);
    expect(extra).toBeGreaterThan(0);
  });

  it('is open through the Bulwark Slam\'s recovery and through the opening, and through no recovery of a Shove', () => {
    const f = heavy();
    const seen: Record<string, boolean[]> = {};
    loopLog(f, bothRange(), () => {
      const o = own(f);
      if (f.state.boss!.stage === 'fight' && (o.phase === 'recovery' || o.phase === 'opening')) (seen[`${o.phase} ${o.attack}`] ??= []).push(f.state.boss!.open);
      return o.loop === 1;
    });
    expect(Object.keys(seen).sort()).toEqual(['opening bulwark', 'recovery bulwark', 'recovery shove']);
    expect(seen['recovery shove']!.every((open) => !open)).toBe(true);
    // The first tick of a phase is seen before the loop has run it: open from the second on.
    expect(seen['recovery bulwark']!.slice(1).every((open) => open)).toBe(true);
    expect(seen['opening bulwark']!.slice(1).every((open) => open)).toBe(true);
  });
});

describe('the Giant Shield Shove', () => {
  it('is tried with the rider within its range, and not beyond it', () => {
    for (const [away, tells] of [[shove('When', 'within_L') - NEAR, true], [shove('When', 'within_L') + NEAR, false]] as const) {
      const f = heavy();
      until(f, () => {
        keep(f, away);
        return own(f).phase !== 'entry';
      }, 'the first place');
      expect(own(f).phase, `at ${away} L`).toBe(tells ? 'tell' : 'approach');
      expect(own(f).attack).toBe('shove');
    }
  });

  it('tells a fan from the body\'s feet, as long and as wide as its card, locked at the rider; it strikes for the card\'s time, a Hit, and its recovery is not open', () => {
    const f = heavy();
    const T = (s: number) => f.ctx.ticks(s);
    until(f, () => {
      keep(f, bothRange());
      return own(f).phase !== 'entry';
    }, 'the first place');
    expect([own(f).phase, own(f).attack]).toEqual(['tell', 'shove']);
    const h = hazard(f);
    const b = bossBody(f);
    const aim = inward(f);
    const fan = sector(h.shape);
    // "70-degree stationary Cone at the body's feet" (ENEMIES-behaviours.md l.193).
    expect({ x: fan.x, y: fan.y }).toEqual(b.pos);
    expect(fan.rInner).toBe(0);
    expect(fan.rOuter).toBe(shove('Strike', 'long_L'));
    expect(fan.dir).toBeCloseTo(aim);
    expect(fan.halfAngle).toBeCloseTo(radians(shove('Strike', 'angle_deg')) / 2);
    expect([h.class, h.card, h.phase]).toEqual(['Hit', SHOVE, 'tell']);
    expect(f.state.hazards.length).toBe(1);
    // Locked: the rider rides round it and the fan does not turn; the body stands (l.193 "stationary").
    const locked = structuredClone(h.shape);
    const stood = { ...b.pos };
    rideTo(f, at(b.pos, aim + Math.PI / 2, bothRange()));
    untilPhase(f, 'strike', 'shove');
    expect(h.shape).toEqual(locked);
    expect(h.phase).toBe('live');
    expect(h.endAt - h.liveAt).toBe(T(shove('Strike', 'duration_s')));
    untilPhase(f, 'recovery', 'shove');
    expect(h.phase).toBe('spent');
    expect(b.pos).toEqual(stood);
    until(f, () => {
      if (own(f).phase === 'recovery') expect(f.state.boss!.open).toBe(false);
      return own(f).phase !== 'recovery';
    }, 'the end of the recovery');
    expect(own(f).phase).toBe('rest');
  });
});

describe('the Bulwark Slam (card G4)', () => {
  // Addendum 011 (kit/addenda/011-a-mend-to-010.md), rules 3 and 4: the Slam starts on the first tick of its
  // place where its When holds. Beyond its far end the place is a slot, as long as the Slam itself lasts at
  // its plain values: the giant walks at the rider and tries on every tick, the Slam starts on the first tick
  // the When holds and plays whole, and a slot that closes with nothing started is passed.
  it('starts on the first tick of its place with the rider within its range; beyond it the place is a slot: the giant walks at him, tries on every tick, and the Slam starts on the first tick he is within it and plays whole', () => {
    expect(shove('When', 'within_L')).toBeLessThan(g4('When', 'within_L'));
    for (const [away, tells] of [[g4('When', 'within_L') - NEAR, true], [g4('When', 'within_L') + NEAR, false]] as const) {
      const f = heavy();
      const T = (s: number) => f.ctx.ticks(s);
      const ring = f.state.boss!.ring!;
      beforePlace(f, 2);
      place(f, { x: ring.x - away / 2, y: ring.y });
      rideTo(f, { x: ring.x + away / 2, y: ring.y });
      tick(f);
      expect(own(f).attack, `at ${away} L`).toBe('bulwark');
      expect(own(f).phase, `at ${away} L`).toBe(tells ? 'tell' : 'approach');
      expect(own(f).step).toBe(2);
      if (tells) continue;
      expect(unspent(f)).toEqual([]);
      // The slot is open. He keeps a hair beyond the far end: on every tick the giant tries, starts
      // nothing, and walks at him.
      const walked = T(shove('Tell', 'duration_s'));
      expect(walked).toBeLessThan(slamSlot(f) - 1);
      for (let i = 0; i < walked; i++) {
        const x = bossBody(f).pos.x;
        rideTo(f, at(bossBody(f).pos, 0, g4('When', 'within_L') + NEAR));
        tick(f);
        expect(own(f).phase, `tick ${i} of the slot`).toBe('approach');
        expect(bossBody(f).pos.x, `tick ${i} of the slot`).toBeGreaterThan(x);
        expect(unspent(f)).toEqual([]);
      }
      // The first tick the When holds: the Slam is told on it, and it plays whole, the opening after it.
      const log: [string, string, number][] = [];
      let was = '';
      until(f, () => {
        if (own(f).phase === 'approach') rideTo(f, at(bossBody(f).pos, 0, g4('When', 'within_L') - NEAR));
        const o = own(f);
        const key = `${o.phase}/${o.attack}`;
        if (key === was) log[log.length - 1]![2] += 1;
        else log.push([o.phase, o.attack, 1]);
        was = key;
        return o.loop === 1;
      }, 'the next loop');
      // The slot's one tick more is the tick he rode in on, read before the giant tried.
      expect(log.slice(0, 5)).toEqual([
        ['approach', 'bulwark', 1],
        ['tell', 'bulwark', T(g4('Tell', 'filling_s') + f.data.number('boss_first_loop_extra_tell_s'))],
        ['strike', 'bulwark', T(g4('Strike', 'duration_s'))],
        ['recovery', 'bulwark', T(kitCardDurationS('G4', 'Recovery'))],
        ['opening', 'bulwark', T(f.data.number('boss_opening_s'))],
      ]);
    }
  });

  it('tells the whole band round the giant from its inner edge to its outer, with a gap of the card\'s width behind it, locked; Heavy', () => {
    const f = heavy();
    const T = (s: number) => f.ctx.ticks(s);
    const ring = f.state.boss!.ring!;
    const from = { x: ring.x, y: ring.y };
    const h = tellSlam(f, from, at(from, 0, bothRange()));
    const told = f.state.clock.tick;
    // The giant has played a loop's two Shoves: the tell is the first loop's.
    expect(own(f).loop).toBe(0);
    expect(h.liveAt - told).toBe(T(g4('Tell', 'filling_s') + f.data.number('boss_first_loop_extra_tell_s')));
    expect(h.endAt - h.liveAt).toBe(T(g4('Strike', 'duration_s')));
    expect([h.class, h.card, h.phase]).toEqual(['Heavy', 'G4', 'tell']);
    expect(unspent(f)).toEqual([h]);
    const inner = g4('Tell', 'inside_L');
    const outer = g4('Tell', 'to_L');
    const half = radians(g4('Tell', 'wide_deg')) / 2;
    const turn = radians(1);
    // In front, at the sides and just outside the gap: struck from the inner edge to the outer.
    for (const a of [0, Math.PI / 2, -Math.PI / 2, Math.PI - half - turn, -(Math.PI - half - turn)]) {
      expect(inside(h.shape, at(from, a, inner + NEAR)), `at ${a}`).toBe(true);
      expect(inside(h.shape, at(from, a, outer - NEAR)), `at ${a}`).toBe(true);
      // "The ground inside 1 L and beyond 4 L is not struck."
      expect(inside(h.shape, at(from, a, inner - NEAR)), `at ${a}`).toBe(false);
      expect(inside(h.shape, at(from, a, outer + NEAR)), `at ${a}`).toBe(false);
    }
    // Behind the giant, the shield facing the rider: the gap, at every distance.
    for (const a of [Math.PI, Math.PI - half + turn, -(Math.PI - half + turn)]) {
      for (const r of [inner + NEAR, (inner + outer) / 2, outer - NEAR]) expect(inside(h.shape, at(from, a, r)), `at ${a}, ${r} L`).toBe(false);
    }
    // Locked: the rider rides round behind it and neither the band nor the gap turns.
    const locked = structuredClone(h.shape);
    rideTo(f, at(from, Math.PI, bothRange()));
    until(f, () => f.state.clock.tick === h.liveAt - 1, 'the last tick of the tell');
    expect(h.shape).toEqual(locked);
    expect(h.phase).toBe('tell');
  });

  it('strikes with a band of the card\'s thickness that grows from the inner edge to the outer over the strike, the gap kept; the giant stands', () => {
    const f = heavy();
    const ring = f.state.boss!.ring!;
    const from = { x: ring.x, y: ring.y };
    const h = tellSlam(f, from, at(from, 0, bothRange()));
    const gap = { dir: sector(h.shape).dir, halfAngle: sector(h.shape).halfAngle };
    untilPhase(f, 'strike', 'bulwark');
    const inner = g4('Strike', 'from_L');
    const outer = g4('Strike', 'to_L');
    const edges: number[] = [];
    until(f, () => {
      if (own(f).phase !== 'strike') return true;
      if (f.state.clock.tick > h.liveAt) {
        const s = sector(h.shape);
        edges.push(s.rOuter);
        expect(h.phase).toBe('live');
        expect(s.rInner).toBeCloseTo(Math.max(inner, s.rOuter - g4('Tell', 'thick_L')));
        expect({ dir: s.dir, halfAngle: s.halfAngle }).toEqual(gap);
        expect(bossBody(f).pos).toEqual(from);
      }
      return false;
    }, 'the end of the strike');
    expect(edges.length).toBe(f.ctx.ticks(g4('Strike', 'duration_s')) - 1);
    for (let i = 1; i < edges.length; i++) expect(edges[i]!).toBeGreaterThan(edges[i - 1]!);
    expect(edges[0]!).toBeGreaterThan(inner);
    expect(edges[0]!).toBeLessThan(inner + g4('Tell', 'thick_L'));
    expect(sector(h.shape).rOuter).toBeCloseTo(outer);
    expect(h.phase).toBe('spent');
    expect(own(f).phase).toBe('recovery');
  });

  it('its recovery is open from behind only: a hit from the half behind the giant takes the giant\'s opening bonus, a hit from the front lands at normal damage', () => {
    const f = heavy();
    const ring = f.state.boss!.ring!;
    const from = { x: ring.x, y: ring.y };
    tellSlam(f, from, at(from, 0, bothRange()));
    untilPhase(f, 'recovery', 'bulwark');
    tick(f);
    expect(f.state.boss!.open).toBe(true);
    const b = bossBody(f);
    const bonus = f.data.number('open_bonus_giant');
    expect(bonus).toBeGreaterThan(0);
    const amount = b.hp / 100;
    const dealt = (hit: Partial<EnemyHit>): number => boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount, weapon: TEST_WEAPON, crit: false, ...hit }).dealt;
    const turn = radians(1);
    // The shield faced the rider as the tell locked: the front is the half on his side then.
    for (const a of [0, Math.PI / 2 - turn, -(Math.PI / 2 - turn)]) expect(dealt({ kind: 'direct', from: at(from, a, bothRange()) }), `from ${a}`).toBeCloseTo(amount);
    for (const a of [Math.PI, Math.PI / 2 + turn, -(Math.PI / 2 + turn)]) expect(dealt({ kind: 'direct', from: at(from, a, bothRange()) }), `from ${a}`).toBeCloseTo(amount * (1 + bonus));
    // A place straight abeam, on the line across the giant's centre, is in front, on either side, however
    // the cosine of a quarter turn is rounded.
    const aim = own(f).aim;
    for (const side of [Math.PI / 2, -Math.PI / 2]) {
      expect(dealt({ kind: 'direct', from: at(b.pos, aim + side, bothRange()) }), `abeam ${side}`).toBeCloseTo(amount);
      expect(dealt({ kind: 'direct', from: { x: b.pos.x - Math.sin(aim) * Math.sign(side) * bothRange(), y: b.pos.y + Math.cos(aim) * Math.sign(side) * bothRange() } }), `abeam ${side}, exact`).toBeCloseTo(amount);
    }
    // An area hit is read by its place as a direct one is.
    expect(dealt({ kind: 'area', from: at(from, 0, bothRange()) })).toBeCloseTo(amount);
    expect(dealt({ kind: 'area', from: at(from, Math.PI, bothRange()) })).toBeCloseTo(amount * (1 + bonus));
    // A hit that names no place and no kind comes from where the knight stands (hits.ts): he rides round behind it.
    rideTo(f, at(from, 0, bothRange()));
    expect(dealt({})).toBeCloseTo(amount);
    rideTo(f, at(from, Math.PI, bothRange()));
    expect(dealt({})).toBeCloseTo(amount * (1 + bonus));
    // A strike with no place on the ground has no side: it does not land on the shield.
    expect(dealt({ kind: 'direct' })).toBeCloseTo(amount * (1 + bonus));
    // The opening that follows is open from every side.
    untilPhase(f, 'opening', 'bulwark');
    tick(f);
    expect(f.state.boss!.open).toBe(true);
    for (const a of [0, Math.PI]) expect(dealt({ kind: 'direct', from: at(from, a, bothRange()) }), `from ${a}`).toBeCloseTo(amount * (1 + bonus));
  });

  it('in the Slam\'s tell nothing is open: a hit from behind lands at normal damage, and a direct hit from the front lands on the guard, cut to its share (ENEMIES-behaviours.md l.163; giant-guard.test.ts holds the guard)', () => {
    const f = heavy();
    const ring = f.state.boss!.ring!;
    const from = { x: ring.x, y: ring.y };
    tellSlam(f, from, at(from, 0, bothRange()));
    const b = bossBody(f);
    const amount = b.hp / 100;
    const dealt = (a: number): number => boss.damage(f.state, f.ctx, b, { enemyId: b.id, amount, weapon: TEST_WEAPON, crit: false, kind: 'direct', from: at(from, a, bothRange()) }).dealt;
    expect(f.state.boss!.open).toBe(false);
    expect(dealt(Math.PI)).toBeCloseTo(amount);
    expect(dealt(0)).toBeCloseTo(amount * proseNumber('GuardMultiplier'));
  });

  it('the way out the check finds for a rider in front is the ground beyond the band, the safe distance outside its far edge or more', () => {
    const f = heavy();
    const ring = f.state.boss!.ring!;
    const from = { x: ring.x, y: ring.y };
    tellSlam(f, from, at(from, 0, bothRange()));
    const way = own(f).way!;
    expect(way.clear).toBeNull();
    // The check keeps the first place that counts and is in reach, not the nearest: it is on his side, past the band.
    const far = Math.hypot(way.place.x - from.x, way.place.y - from.y);
    expect(far).toBeGreaterThanOrEqual(g4('Tell', 'to_L') + f.data.number('boss_safe_gap_L') / 2 - NEAR);
    expect(way.place.y).toBeCloseTo(from.y);
    expect(way.place.x).toBeGreaterThan(from.x);
  });

  it('shows what it does: the card is G4 through its tell, its strike and its recovery', () => {
    const f = heavy();
    const ring = f.state.boss!.ring!;
    const from = { x: ring.x, y: ring.y };
    tellSlam(f, from, at(from, 0, bothRange()));
    const seen: string[] = [];
    until(f, () => {
      const b = bossBody(f);
      const word = `${f.state.boss!.pose}:${b.act?.state}:${b.act?.card}`;
      if (seen[seen.length - 1] !== word) seen.push(word);
      return own(f).phase === 'opening';
    }, 'the opening');
    expect(seen).toEqual(['tell:tell:G4', 'strike:strike:G4', 'recovery:recover:G4', 'opening:move:']);
  });

  it('a band that leaves no way out is not told: the giant plays its plain attack, checked in its turn, and rests in its place', () => {
    const f = heavy();
    const ring = f.state.boss!.ring!;
    beforePlace(f, 2);
    const whole = ring.r;
    ring.r = f.data.number('way_out_clear_L') / 2 - NEAR;
    place(f, { x: ring.x - bothRange(), y: ring.y });
    rideTo(f, { x: ring.x, y: ring.y });
    tick(f);
    ring.r = whole;
    expect(own(f).phase).toBe('rest');
    expect(own(f).attack).toBe('');
    expect(unspent(f)).toEqual([]);
    until(f, () => own(f).phase !== 'rest', 'the end of the rest');
    expect(own(f).phase).toBe('opening');
  });

  it('a Rise again in its tell spends the band and starts the loop again from the Shove', () => {
    const f = heavy();
    const ring = f.state.boss!.ring!;
    const from = { x: ring.x, y: ring.y };
    const h = tellSlam(f, from, at(from, 0, bothRange()));
    tick(f);
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(h.phase).toBe('spent');
    expect(own(f).phase).toBe('rest');
    until(f, () => {
      keep(f, bothRange());
      return own(f).phase !== 'rest';
    }, 'the end of the rest');
    expect([own(f).phase, own(f).attack]).toEqual(['tell', 'shove']);
  });

  // The manager's addendum 010 (kit/addenda/010-a-giant-against-its-body.md), rule 4: "On the first tick of
  // that place the added attack starts if its card's When holds. If it does not, the giant's inherited move is
  // told in that place ... Where the inherited move cannot start on that tick either ... the land's rest stands
  // in the place, and then the opening." The Shove's range is the nearer of the two (the test says so), so a
  // rider beyond the Slam's is beyond both.
  it('a rider who stays beyond the Slam\'s range for the whole slot: the place is passed when the slot closes, as long as the Slam lasts at its plain values; no rest is laid in it, no Shove is told there, and the opening follows', () => {
    const f = heavy();
    const T = (s: number) => f.ctx.ticks(s);
    expect(shove('When', 'within_L')).toBeLessThan(g4('When', 'within_L'));
    beforePlace(f, 2);
    const laid = f.state.hazards.length;
    const log: [string, string, number][] = [];
    let was = '';
    let nearest = Infinity;
    until(f, () => {
      keep(f, g4('When', 'within_L') + f.data.number('knight_ride_speed_L_s'));
      const o = own(f);
      const key = `${o.phase}/${o.attack}`;
      if (key === was) log[log.length - 1]![2] += 1;
      else log.push([o.phase, o.attack, 1]);
      was = key;
      if (o.phase === 'approach' && o.step === 2) nearest = Math.min(nearest, Math.hypot(f.state.rider.pos.x - bossBody(f).pos.x, f.state.rider.pos.y - bossBody(f).pos.y));
      return o.loop === 1;
    }, 'the next loop');
    // The slot's length is the Slam's own, tell, strike and recovery at their plain values (addendum 011,
    // rule 3): the loop's first tell is longer and the slot is not.
    expect(f.data.number('boss_first_loop_extra_tell_s')).toBeGreaterThan(0);
    expect(log.slice(1, 3)).toEqual([['approach', 'bulwark', slamSlot(f)], ['opening', 'bulwark', T(f.data.number('boss_opening_s'))]]);
    expect(nearest).toBeGreaterThan(g4('When', 'within_L'));
    expect(unspent(f)).toEqual([]);
    // Nothing was told from the place's first tick to the next loop: no hazard was laid at all.
    expect(f.state.hazards.length).toBe(laid);
    // "the manager's sum for the Slam is 1.0 + 0.8 + 1.0 s" (the lead's order of Dec 3, 2026, 8:33 AM MT): read
    // beside the card's three by name, typed by nobody here.
    console.log(`READING G4 slot: tell ${g4('Tell', 'filling_s')} s, strike ${g4('Strike', 'duration_s')} s, recovery ${kitCardDurationS('G4', 'Recovery')} s, ${slamSlot(f)} ticks`);
  });
});

describe('the giants made of the Heavy', () => {
  it('stand in the levels the data names, enter under their own body and play the loop to its opening', () => {
    const fights = heavyFights();
    expect(fights.length).toBeGreaterThan(1);
    for (const where of fights) {
      const f = bossFixture({ level: where.level });
      const b = enter(f, where.fight);
      expect(own(f).giant, where.level).toBe('Heavy');
      expect(b.form).toBe('giant');
      expect(b.role).toBe('Heavy');
      expect(f.state.boss!.role).toBe('giant');
      const log = loopLog(f, bothRange(), () => own(f).loop === 1);
      expect(log.filter((p) => p[0] === 'tell').map((p) => p[1]), where.level).toEqual(['shove', 'shove', 'bulwark']);
      expect(log[log.length - 1]![0]).toBe('opening');
    }
  });
});

/** The span addendum 005 names for its measure (kit/addenda/005-a-giants-loop.md, rules 6 and 7): a length of a test, no number of the game. */
const ADDENDUM_SPAN_S = 300;

type Steer = (f: BossFixture) => Vec;

function unit(x: number, y: number): Vec {
  const l = Math.hypot(x, y);
  return l > 0 ? { x: x / l, y: y / l } : { x: 0, y: 0 };
}

/** He only rides away, at full speed: out to the ring wall on the side away from the giant, then round it. */
const kites: Steer = (f) => {
  const n = f.data.number;
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  const r = f.state.rider.pos;
  const out = unit(r.x - ring.x, r.y - ring.y);
  if (out.x === 0 && out.y === 0) return unit(r.x - b.x, r.y - b.y);
  const stride = n('knight_ride_speed_L_s') / f.data.stepHz;
  if (Math.hypot(r.x - ring.x, r.y - ring.y) < ring.r - n('rider_body_radius_L') - stride) return out;
  return unit(out.x - out.y, out.y + out.x);
};

/** He rides at the giant and stays against its body: within both of its ranges. */
const hugs: Steer = (f) => {
  const n = f.data.number;
  const b = bossBody(f).pos;
  const r = f.state.rider.pos;
  const touch = n('enemy_giant_body_radius_L') + n('rider_body_radius_L');
  const stride = n('knight_ride_speed_L_s') / f.data.stepHz;
  return Math.hypot(b.x - r.x, b.y - r.y) > touch + stride ? unit(b.x - r.x, b.y - r.y) : { x: 0, y: 0 };
};

/** The place of the added attack in a giant's loop, counted from nothing (l.614: the third attack). */
const SLAM_PLACE = 2;

/**
 * He stays against its body as `hugs`, and leaves each told mark by the way the way-out check counted for it
 * (BossOwn.way, the latest check's place): at full speed to that place, and on it until the strike is over.
 */
const sidesteps: Steer = (f) => {
  const o = own(f);
  if ((o.phase !== 'tell' && o.phase !== 'strike') || !o.way) return hugs(f);
  const r = f.state.rider.pos;
  const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  const to = o.way.place;
  return Math.hypot(to.x - r.x, to.y - r.y) > stride ? unit(to.x - r.x, to.y - r.y) : { x: 0, y: 0 };
};

/** Ride the span; what the giant did in it. */
function reading(steer: Steer): { loops: number; openings: number; shoves: number; slams: number; swapped: number; passed: number; rests: number; hits: number; byAdded: number; byInherited: number; byRest: number; byPassed: number; idle: number; twice: number } {
  const f = heavy(true);
  const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  const got = { loops: 0, openings: 0, shoves: 0, slams: 0, swapped: 0, passed: 0, rests: 0, hits: 0, byAdded: 0, byInherited: 0, byRest: 0, byPassed: 0, idle: 0, twice: 0 };
  // What stood in the place of the added attack, loop by loop (addendum 010, rule 4, as addendum 011 mends
  // it): the added attack, the inherited move told there, the land's rest, or a far slot that closed with
  // nothing started and was passed. A loop with none of the four did nothing in that place.
  const ends = new Map<number, 'added' | 'inherited' | 'rest' | 'passed'>();
  const end = (loop: number, by: 'added' | 'inherited' | 'rest' | 'passed'): void => {
    if (ends.has(loop)) got.twice += 1;
    ends.set(loop, by);
  };
  let before = '';
  for (let i = 0, span = f.ctx.ticks(ADDENDUM_SPAN_S); i < span; i++) {
    const way = steer(f);
    const r = f.state.rider.pos;
    rideTo(f, { x: r.x + way.x * stride, y: r.y + way.y * stride });
    // A tick of the far slot on which the added attack's When holds: the giant tries on it, so the slot must
    // be over after it (addendum 011, rule 3). One on which it is still open is a tick the giant did nothing.
    const slot = own(f).phase === 'approach' && own(f).step === SLAM_PLACE;
    const away = Math.hypot(f.state.rider.pos.x - bossBody(f).pos.x, f.state.rider.pos.y - bossBody(f).pos.y);
    const holds = away <= g4('When', 'within_L');
    tickWithHits(f);
    const o = own(f);
    if (slot && holds && o.phase === 'approach') got.idle += 1;
    const now = `${o.phase}/${o.attack}/${o.step}/${o.loop}`;
    if (now !== before) {
      if (o.phase === 'tell' && o.attack === 'bulwark') end(o.loop, 'added');
      if (o.phase === 'tell' && o.attack === 'shove' && o.step === SLAM_PLACE) end(o.loop, 'inherited');
      if (o.phase === 'rest' && o.attack === '' && o.step === SLAM_PLACE) end(o.loop, 'rest');
      // A Shove in the loop's last place is the plain attack played for a Slam that left no way out (LR29).
      if (o.phase === 'tell' && o.attack === 'shove' && o.step === SLAM_PLACE) got.swapped += 1;
      else if (o.phase === 'tell' && o.attack === 'shove') got.shoves += 1;
      if (o.phase === 'tell' && o.attack === 'bulwark') got.slams += 1;
      if (o.phase === 'opening' && before.startsWith('approach/')) end(o.loop, 'passed');
      if (o.phase === 'opening' && before.startsWith('approach/')) got.passed += 1;
      if (o.phase === 'opening' && before.startsWith('rest/')) got.rests += 1;
      if (o.phase === 'opening') got.openings += 1;
    }
    before = now;
  }
  got.loops = own(f).loop;
  // Only the loops that are over are counted: the one under way has not reached its last place yet, or has.
  for (const [loop, by] of ends) {
    if (loop >= got.loops) continue;
    if (by === 'added') got.byAdded += 1;
    else if (by === 'inherited') got.byInherited += 1;
    else if (by === 'rest') got.byRest += 1;
    else got.byPassed += 1;
  }
  got.hits = events(f, 'riderHit').length;
  return got;
}

// Addendum 010, rule 8 (kit/addenda/010-a-giant-against-its-body.md), the third measure: "on the Giant Heavy as
// it is built today, the hits landed in 300 s on the rider who stays against its front." The hits are the real
// rider's (step 10, rider.takeHits), kept alive by the test. The rider who only rides away is read beside him:
// addendum 011, rule 6, asks his loops, Shoves, Slams and places passed with the far slot built.
describe('addendum 010, rule 8: 300 s against the Giant Heavy', () => {
  it('he who only rides away meets the loop: an opening in every loop, and the Slam\'s place holds the Slam or a far slot that closed', () => {
    const got = reading(kites);
    expect(got.loops).toBeGreaterThan(0);
    expect(got.openings).toBeGreaterThanOrEqual(got.loops);
    expect(got.openings).toBeLessThanOrEqual(got.loops + 1);
    // Every loop of the ride is answered for: its last place held the added attack, the inherited move, the
    // land's rest, or a far slot that closed with nothing started (addendum 011, rule 4), one of the four and
    // once. A loop that did nothing there is red, and so is a tick of the slot on which the Slam's When held
    // and nothing started.
    expect(got.byAdded + got.byInherited + got.byRest + got.byPassed).toBe(got.loops);
    expect(got.twice).toBe(0);
    expect(got.idle).toBe(0);
    // Beyond the Slam's range the Shove's does not hold either: nothing but the Slam stands in the place of
    // one who keeps away, and no rest is laid in it (addendum 011, rule 4).
    expect(got.byInherited + got.byRest).toBe(0);
    expect(got.slams + got.passed).toBeGreaterThanOrEqual(got.loops);
    expect(got.slams).toBeGreaterThan(0);
    console.log(`READING G4 kiter ${ADDENDUM_SPAN_S} s: ${JSON.stringify(got)}`);
  });

  it('he who stays against its body is within both ranges: an opening in every loop', () => {
    const n = bossFixture().data.number;
    expect(n('enemy_giant_body_radius_L') + n('rider_body_radius_L')).toBeLessThan(shove('When', 'within_L'));
    const got = reading(hugs);
    expect(got.loops).toBeGreaterThan(0);
    expect(got.openings).toBeGreaterThanOrEqual(got.loops);
    expect(got.openings).toBeLessThanOrEqual(got.loops + 1);
    expect(got.passed).toBe(0);
    // Every loop of the ride is answered for: its last place held the added attack, the inherited move or
    // the land's rest, one of the three and once. A loop that did nothing there is red.
    expect(got.byAdded + got.byInherited + got.byRest).toBe(got.loops);
    expect(got.twice).toBe(0);
    expect(got.slams + got.swapped + got.rests).toBeGreaterThanOrEqual(got.loops);
    console.log(`READING G4 hugger ${ADDENDUM_SPAN_S} s: ${JSON.stringify(got)}`);
  });

  it('he who stays against its body and leaves each told mark by the check\'s way: the marks are told at him all the same, and the opening comes in every loop', () => {
    const got = reading(sidesteps);
    expect(got.loops).toBeGreaterThan(0);
    expect(got.openings).toBeGreaterThanOrEqual(got.loops);
    expect(got.openings).toBeLessThanOrEqual(got.loops + 1);
    expect(got.passed).toBe(0);
    // Every loop of the ride is answered for: its last place held the added attack, the inherited move or
    // the land's rest, one of the three and once. A loop that did nothing there is red.
    expect(got.byAdded + got.byInherited + got.byRest).toBe(got.loops);
    expect(got.twice).toBe(0);
    // No mark lands on him: the way the check counted is ridden in the tell's time.
    expect(got.hits).toBe(0);
    console.log(`READING G4 sidestepper ${ADDENDUM_SPAN_S} s: ${JSON.stringify(got)}`);
  });
});
