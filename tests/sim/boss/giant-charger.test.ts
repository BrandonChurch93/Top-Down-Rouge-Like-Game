// The giant made of the Telegraphed Charger (ENEMIES-bosses.md l.612, l.614 and card G3, l.646 to l.653; the
// card "Giant Ram" of ENEMIES-behaviours.md l.225 to l.234; the manager's addendum 005): its loop in ticks, the
// lane of its Ram, and the Wall Breaker's lane with its end ring. Every expected number is read from the data
// by its name; the two the data does not name yet are read off the plan's own lines here, apart from the
// module's read.
import { describe, expect, it, vi } from 'vitest';
import { enemyCardNumber, inheritedAttackNumber, kitCard, kitCardDurationS, kitCardNumber, kitNumber, levels, proseNumber } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { STEER_GRID } from '../../../src/sim/contract/index';
import { chests } from '../../../src/sim/chests/index';
import { field } from '../../../src/sim/field/index';
import { kitOf } from '../../../src/sim/boss/kit';
import type { LungeTold } from '../../../src/sim/boss/index';
import type { Hazard, LevelId, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, events, hit, inside, own, rideTo, tick, tickWithHits, tickWithWall, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const RAM = 'Giant Ram, inherited giant Telegraphed Charger move';
const ram = (field: string, name: string): number => enemyCardNumber(RAM, field, name);
const g3 = (field: string, name: string): number => kitCardNumber('G3', field, name);

/** The number that stands before a unit in the words of a field of card G3, where the pattern's one group is. */
function g3Words(field: string, pattern: RegExp): number {
  const m = kitCard('G3').fields[field]!.raw.match(pattern);
  if (!m) throw new Error(`the card G3 does not write ${pattern} in ${field}`);
  return Number(m[1]);
}

/** "the rider is 3 L or more away" (ENEMIES-bosses.md l.647). */
const breakerFrom = (): number => g3Words('When', /([\d.]+) L or more away/);
/** "the end ring hurts, Heavy, 0.15 s" (l.650). */
const ringS = (): number => g3Words('Strike', /the end ring hurts, Heavy, ([\d.]+) s/);
/** The lane of the Ram is card G3's (l.650 "the inherited Giant Ram's length and time"). */
const long = (): number => g3('Tell', 'long_L');

/** The first fight of a level's list that is a giant made of the Charger, for every level that holds one. */
function chargerFights(): { level: LevelId; fight: number; land: number }[] {
  const all: { level: LevelId; fight: number; land: number }[] = [];
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => x.giantOf?.[0] === 'Charger');
      if (fight >= 0) all.push({ level: `LA${land.number}.${lv.level}` as LevelId, fight, land: land.number });
    }
  }
  return all;
}

/** The Giant Battering Rammer of the Keep in its ring. */
function rammer(rider = false): BossFixture {
  const where = chargerFights().find((x) => x.land === 1)!;
  const f = bossFixture({ level: where.level, rider });
  enter(f, where.fight);
  expect(own(f).kind).toBe('giant');
  expect(own(f).giant).toBe('Charger');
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

/** A distance at which the Ram's When and the Wall Breaker's both hold. */
function bothRange(): number {
  const d = (breakerFrom() + ram('When', 'to_L')) / 2;
  expect(d).toBeGreaterThan(ram('When', 'from_L'));
  expect(d).toBeGreaterThan(breakerFrom());
  return d;
}

/** The phases of the loop with the rider kept at a distance from the giant between two attacks. */
function loopLog(f: BossFixture, away: number, stop: () => boolean): [string, string, number][] {
  const log: [string, string, number][] = [];
  let last = '';
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && !stop(); i++) {
    const o = own(f);
    if (o.phase !== 'tell' && o.phase !== 'strike' && o.phase !== 'slam') keep(f, away);
    const key = `${o.phase}/${o.attack}/${o.step}/${o.loop}`;
    if (key === last) log[log.length - 1]![2] += 1;
    else log.push([o.phase, o.attack, 1]);
    last = key;
    tick(f);
  }
  return log;
}

function hazardById(f: BossFixture, id: number): Hazard {
  const h = f.state.hazards.find((x) => x.id === id);
  if (!h) throw new Error(`no hazard ${id}`);
  return h;
}

const laneHazard = (f: BossFixture, l: LungeTold): Hazard => hazardById(f, l.hazard);

/** Run to the last tick before a place of the giant's loop begins, the rider on the giant: nearer than every range. */
function beforePlace(f: BossFixture, step: number): void {
  until(f, () => {
    keep(f, 0);
    const o = own(f);
    const before = step === 0 ? o.phase === 'entry' : o.phase === 'rest' && o.step === step - 1;
    return before && o.until - f.state.clock.tick <= 1;
  }, `the last tick before place ${step}`);
}

/** The Wall Breaker told from a place of the test's, at a rider at a place of the test's. */
function tellBreaker(f: BossFixture, giantAt: Vec, riderAt: Vec): { l: LungeTold; lane: Hazard; ring: Hazard } {
  beforePlace(f, 2);
  place(f, giantAt);
  rideTo(f, riderAt);
  // The tell locks at the top of the tick: the two are where the test put them.
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('wallbreaker');
  expect(bossBody(f).pos).toEqual(giantAt);
  const l = own(f).chain[0]!;
  return { l, lane: laneHazard(f, l), ring: hazardById(f, own(f).endRing) };
}

it('Keep Wall Breaker: a solid near the rim shortens the charge, not the shared tell or the route to treasure', () => {
  const where = chargerFights().filter(x => x.land === 1).at(-1)!;
  const f = bossFixture({ level: where.level, rider: true, field: true });
  const b = enter(f, where.fight);
  beforePlace(f, 2);
  const { state, ctx } = f;
  const rim = state.boss!.ring!;
  const rock = state.field.solids!.find(s => s.class === 'medium')!.shape;
  rim.x = rock.x - rim.r + rock.r;
  rim.y = rock.y;
  const from = { x: rock.x - 4 - b.radius - rock.r, y: rim.y };
  ctx.modules.field.solidsWindow?.(state, ctx);
  place(f, from);
  rideTo(f, { x: from.x + 3.2, y: rim.y });
  tick(f);
  expect(own(f).attack).toBe('wallbreaker');
  const l = own(f).chain[0]!;
  expect(l.travel).toBeCloseTo(4);
  const lane = laneHazard(f, l), end = hazardById(f, own(f).endRing);
  const model = new SceneModel();
  const marks = () => {
    model.tick(state, []);
    const items = model.list(state, 0);
    return [lane, end].map(h => items.find(i => i.kind === 'hazard' && i.id === h.id && !i.line && !i.edges)!);
  };
  state.rider.steer = { x: 0, y: STEER_GRID };
  const mid = Math.floor((lane.tellAt! + lane.liveAt) / 2);
  while (state.clock.tick < mid) tickWithWall(f);
  const [warning, landing] = marks();
  expect(landing!.t).toBeCloseTo(warning!.t);
  while (state.clock.tick < lane.liveAt) tickWithWall(f);
  state.rider.steer = { x: 0, y: 0 };
  const [front, target] = marks();
  expect(target!.t).toBe(1);
  expect(target!.liveAt).toBe(lane.endAt);
  expect(target!.form).toBe('tell');
  expect(front!.liveCapsule ?? front!.liveBox).toEqual(lane.shape);
  expect(inside(end.shape, state.rider.pos)).toBe(false);
  const box = lane.mark!.shape;
  if (box.kind !== 'box') throw new Error('Expected the marked charge lane');
  expect(inside(box, state.rider.pos)).toBe(false);
  while (state.clock.tick < lane.endAt - 1) tickWithWall(f);
  ctx.modules.chests = chests;
  expect(hit(f, b.maxHp * 2).killed).toBe(true);
  expect(state.hazards.some(h => h.ownerId === b.id && h.phase === 'live')).toBe(false);
  const chest = state.field.chests.find(c => c.source === 'boss')!;
  for (let i = 0; i < ctx.ticks(4) && !chest.touched; ++i) {
    const angle = Math.atan2(chest.pos.y - state.rider.pos.y, chest.pos.x - state.rider.pos.x);
    state.rider.steer = { x: Math.round(STEER_GRID * Math.cos(angle)), y: Math.round(STEER_GRID * Math.sin(angle)) };
    tickWithWall(f);
    field.collect(state, ctx);
  }
  expect(chest.touched).toBe(true);
  chests.open(state, ctx, chest.id);
  expect(state.run.overlay).toMatchObject({ kind: 'chest', chestId: chest.id });
});

describe('the data of the Giant Charger', () => {
  it('the names the data gives card G3 and the Ram (DV20) hold what the plan writes, and the Ram is as long as card G3\'s lane', () => {
    expect(kitCard('G3').fields['When']!.measures.map((m) => m.value)).toContain(breakerFrom());
    expect(kitCard('G3').fields['Strike']!.measures.map((m) => m.value)).toContain(ringS());
    expect(ringS()).not.toBe(g3('Strike', 'in_s'));
    // The kit reads these four by the data's names; the card's own words say the same.
    expect(kitNumber('G3', 'When', 'from_L')).toBe(breakerFrom());
    expect(kitNumber('G3', 'Strike', 'ring_s')).toBe(ringS());
    expect(inheritedAttackNumber(RAM, 'laneLength_L')).toBe(long());
    expect(inheritedAttackNumber(RAM, 'frontDepth_L')).toBe(ram('Strike', 'wide_L'));
    // The plan writes the Ram's lane and the Wall Breaker's by the same numbers (ENEMIES-behaviours.md l.229;
    // ENEMIES-bosses.md l.648, l.650).
    expect(g3('Tell', 'wide_L')).toBe(ram('Strike', 'wide_L'));
    expect(g3('Strike', 'in_s')).toBe(ram('Strike', 'in_s'));
  });
});

describe('the loop of the Giant Battering Rammer', () => {
  it('plays Ram, rest, Ram, rest, Wall Breaker with its slam, opening, each for the ticks of its card; the first loop tells longer', () => {
    const f = rammer();
    const T = (s: number) => f.ctx.ticks(s);
    const n = f.data.number;
    const extra = n('boss_first_loop_extra_tell_s');
    const rest = T(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
    const ramOf = (more: number): [string, string, number][] => [
      ['tell', 'ram', T(ram('Tell', 'time_s') + more)],
      ['strike', 'ram', T(ram('Strike', 'in_s'))],
      ['recovery', 'ram', T(ram('Recovery', 'duration_s'))],
    ];
    const loop = (more: number): [string, string, number][] => [
      ...ramOf(more),
      ['rest', 'ram', rest],
      ...ramOf(more),
      ['rest', 'ram', rest],
      ['tell', 'wallbreaker', T(g3('Tell', 'over_s') + more)],
      ['strike', 'wallbreaker', T(g3('Strike', 'in_s'))],
      ['slam', 'wallbreaker', T(ringS())],
      ['recovery', 'wallbreaker', T(kitCardDurationS('G3', 'Recovery'))],
      ['opening', 'wallbreaker', T(n('boss_opening_s'))],
    ];
    const expected: [string, string, number][] = [['entry', '', T(proseNumber('giant_entry_s'))], ...loop(extra), ...loop(0)];
    expect(loopLog(f, bothRange(), () => own(f).loop === 2)).toEqual(expected);
    expect(extra).toBeGreaterThan(0);
    // The wind-up of the card is its tell (card G3: "both fill together over 1.1 s"; "Wind-up, 1.1 s").
    expect(g3('Tell', 'over_s')).toBe(kitCardDurationS('G3', 'Wind-up'));
  });

  it('is open through the Wall Breaker\'s recovery and through the opening, and through no recovery of a Ram and no slam', () => {
    const f = rammer();
    const seen: Record<string, boolean[]> = {};
    loopLog(f, bothRange(), () => {
      const o = own(f);
      if (f.state.boss!.stage === 'fight' && (o.phase === 'recovery' || o.phase === 'opening' || o.phase === 'slam')) (seen[`${o.phase} ${o.attack}`] ??= []).push(f.state.boss!.open);
      return o.loop === 1;
    });
    expect(Object.keys(seen).sort()).toEqual(['opening wallbreaker', 'recovery ram', 'recovery wallbreaker', 'slam wallbreaker']);
    expect(seen['recovery ram']!.every((open) => !open)).toBe(true);
    expect(seen['slam wallbreaker']!.every((open) => !open)).toBe(true);
    // The first tick of a phase is seen before the loop has run it: open from the second on.
    expect(seen['recovery wallbreaker']!.slice(1).every((open) => open)).toBe(true);
    expect(seen['opening wallbreaker']!.slice(1).every((open) => open)).toBe(true);
  });
});

describe('the Giant Ram', () => {
  // The manager's addendum 010 (kit/addenda/010-a-giant-against-its-body.md), rule 1: "At giant size the
  // inherited rush has no near end. The When of ... the Giant Ram hold[s] from the row's far end down to the
  // touch and nearer."
  it('is tried from its far range down to the touch and nearer, and at no distance beyond its far range', () => {
    const n = bossFixture().data.number;
    const touch = n('enemy_giant_body_radius_L') + n('rider_body_radius_L');
    expect(touch).toBeLessThan(ram('When', 'from_L'));
    for (const [away, tells] of [
      [ram('When', 'to_L') + NEAR, false], [ram('When', 'to_L') - NEAR, true],
      [ram('When', 'from_L') + NEAR, true], [ram('When', 'from_L') - NEAR, true],
      [touch, true], [touch / 2, true],
    ] as const) {
      const f = rammer();
      until(f, () => {
        keep(f, away);
        return own(f).phase !== 'entry';
      }, 'the first place');
      expect(own(f).phase, `at ${away} L`).toBe(tells ? 'tell' : 'approach');
      expect(own(f).attack).toBe('ram');
      expect(f.state.hazards.length).toBe(tells ? 1 : 0);
    }
  });

  it('reads its range by the data\'s own names of it at giant size (DV21): the row\'s far end and no near end; the near end the kit holds is the one the rule reads', () => {
    const f0 = rammer();
    const n = f0.data.number;
    const touch = n('enemy_giant_body_radius_L') + n('rider_body_radius_L');
    const range = kitOf(f0.data, f0.state.meta.level.land).giant.ram;
    expect(range.fromL).toBe(proseNumber('giant_ram_from_L'));
    expect(range.toL).toBe(proseNumber('giant_ram_to_L'));
    // The far end is the row's. The near end is the manager's override of the row's (addendum 010, rules 1
    // and 3): under the regular's, and no distance between two middles is under it.
    expect(proseNumber('giant_ram_to_L')).toBe(ram('When', 'to_L'));
    expect(proseNumber('giant_ram_from_L')).toBeLessThan(ram('When', 'from_L'));
    expect(proseNumber('giant_ram_from_L')).toBeLessThanOrEqual(0);
    // The control: a near end handed to the kit of a fixture of its own (the touch) is held by the rule, so
    // the read is no dead line: a hair beyond it the Ram is tried, a hair nearer and nearer still it is not.
    for (const [away, tells] of [[touch + NEAR, true], [touch - NEAR, false], [touch / 2, false]] as const) {
      const f = rammer();
      const handed = kitOf(f.data, f.state.meta.level.land).giant.ram;
      expect(handed).not.toBe(range);
      handed.fromL = touch;
      until(f, () => {
        keep(f, away);
        return own(f).phase !== 'entry';
      }, 'the first place');
      expect(own(f).phase, `at ${away} L`).toBe(tells ? 'tell' : 'approach');
      expect(f.state.hazards.length).toBe(tells ? 1 : 0);
    }
    // The kit of another fixture is not moved by it.
    expect(range.fromL).toBe(proseNumber('giant_ram_from_L'));
  });

  it('tells a lane from its front edge at the rider, as long and as wide as its card, locked at the tell; Heavy, once', () => {
    const f = rammer();
    const b = bossBody(f);
    const d = bothRange();
    const across = (): number => inward(f) + Math.PI / 2;
    until(f, () => {
      keep(f, d);
      // He rides across the giant's line: the Ram leads nobody.
      f.state.rider.vel = { x: Math.cos(across()) * f.data.number('knight_ride_speed_L_s'), y: Math.sin(across()) * f.data.number('knight_ride_speed_L_s') };
      return own(f).phase === 'tell';
    }, 'the tell');
    const aim = inward(f);
    const l = own(f).chain[0]!;
    const h = laneHazard(f, l);
    const half = ram('Strike', 'wide_L') / 2;
    expect(own(f).chain.length).toBe(1);
    expect(own(f).hazard).toBe(h.id);
    expect(own(f).endRing).toBe(-1);
    expect(f.state.hazards.length).toBe(1);
    expect([l.x, l.y]).toEqual([b.pos.x, b.pos.y]);
    expect(l.aim).toBeCloseTo(aim);
    expect(l.travel).toBe(long());
    expect(h.class).toBe('Heavy');
    expect(h.card).toBe(RAM);
    expect(h.phase).toBe('tell');
    expect(h.once).toBe(true);
    expect(h.tellAt).toBe(f.state.clock.tick);
    expect(h.liveAt - h.tellAt!).toBe(f.ctx.ticks(ram('Tell', 'time_s') + f.data.number('boss_first_loop_extra_tell_s')));
    expect(h.endAt - h.liveAt).toBe(f.ctx.ticks(ram('Strike', 'in_s')));
    const mark = h.mark!;
    expect(mark.kind).toBe('lane');
    const side = aim + Math.PI / 2;
    // The lane from the body's front edge to where its front stops (ENEMIES-bosses.md l.153; the ruling of
    // row O3219). The body's own start stays its feet (above).
    const edge = at(b.pos, aim, b.hurtRadius);
    for (const shape of [mark.shape, h.shape]) {
      expect(inside(shape, at(edge, aim, NEAR))).toBe(true);
      expect(inside(shape, at(edge, aim, long() - NEAR))).toBe(true);
      expect(inside(shape, at(edge, aim, -NEAR))).toBe(false);
      expect(inside(shape, at(edge, aim, long() + NEAR))).toBe(false);
      expect(inside(shape, at(at(edge, aim, long() / 2), side, half - NEAR))).toBe(true);
      expect(inside(shape, at(at(edge, aim, long() / 2), side, half + NEAR))).toBe(false);
    }
    // The mark never follows the rider after it appears.
    const locked = structuredClone(h.shape);
    rideTo(f, at(b.pos, side, d));
    until(f, () => f.state.clock.tick === h.liveAt - 1, 'the last tick of the tell');
    expect(h.shape).toEqual(locked);
    expect(bossBody(f).pos).toEqual({ x: l.x, y: l.y });
  });

  it('runs the lane\'s length in the ticks of its strike and stands at its end; what hurts keeps inside the told lane; no opening follows', () => {
    const f = rammer();
    until(f, () => {
      keep(f, bothRange());
      return own(f).phase === 'tell';
    }, 'the tell');
    const l = own(f).chain[0]!;
    const h = laneHazard(f, l);
    const told = structuredClone(h.shape);
    const strike = f.ctx.ticks(ram('Strike', 'in_s'));
    const deep = ram('Strike', 'wide_L');
    untilPhase(f, 'strike', 'ram');
    const b = bossBody(f);
    for (let i = 1; i <= strike; i++) {
      // The first tick of the strike has run when the phase is seen.
      if (i > 1) tick(f);
      expect(h.phase).toBe('live');
      const gone = (long() * i) / strike;
      expect(Math.hypot(b.pos.x - l.x, b.pos.y - l.y)).toBeCloseTo(gone);
      expect(Math.hypot(b.vel.x, b.vel.y)).toBeCloseTo(long() / ram('Strike', 'in_s'));
      // The leading body is the giant's leading part: its foremost point the body's front edge (the ruling
      // of row O3219: the lane starts at the front edge; the body's own travel, above, is not changed).
      // It hurts only where the front has come (the lead's ruling of Dec 11, 2026, 8:21 PM MT, the same row):
      // until the front has gone the depth it is as deep as the front has gone.
      const half = Math.min(deep, gone) / 2;
      const middle = b.hurtRadius + gone - half;
      expect(inside(h.shape, at(l, l.aim, middle + half - NEAR))).toBe(true);
      expect(inside(h.shape, at(l, l.aim, middle + half + NEAR))).toBe(false);
      for (const turn of [0, 1, 2, 3]) {
        const edge = at(at(l, l.aim, middle), l.aim + (turn * Math.PI) / 2, half + NEAR);
        if (!inside(told, edge)) expect(inside(h.shape, edge)).toBe(false);
      }
    }
    tick(f);
    expect(h.phase).toBe('spent');
    expect(own(f).phase).toBe('recovery');
    expect(f.state.boss!.open).toBe(false);
    expect(Math.hypot(b.pos.x - l.x, b.pos.y - l.y)).toBeCloseTo(long());
    until(f, () => own(f).phase !== 'recovery', 'the end of the recovery');
    expect(own(f).phase).toBe('rest');
    expect(f.ctx.events.some((e) => e.type === 'bossOpen')).toBe(false);
  });

  it('stops where its front meets the ring wall: a shorter lane, a shorter run, no Wall Stun', () => {
    const f = rammer();
    const ring = f.state.boss!.ring!;
    const hurt = f.data.number('enemy_giant_hurt_radius_L');
    const room = long() / 2;
    expect(room).toBeGreaterThan(ram('When', 'from_L'));
    beforePlace(f, 0);
    place(f, { x: ring.x + ring.r - hurt - room, y: ring.y });
    rideTo(f, { x: bossBody(f).pos.x + (ram('When', 'from_L') + room) / 2, y: ring.y });
    tick(f);
    expect(own(f).phase).toBe('tell');
    const l = own(f).chain[0]!;
    const h = laneHazard(f, l);
    expect(l.travel).toBeCloseTo(room);
    expect(h.endAt - h.liveAt).toBe(f.ctx.ticks((ram('Strike', 'in_s') * room) / long()));
    untilPhase(f, 'recovery', 'ram');
    expect(bossBody(f).pos.x + hurt).toBeCloseTo(ring.x + ring.r);
    expect(f.state.boss!.open).toBe(false);
  });
});

describe('the Wall Breaker (card G3)', () => {
  it('tells the Ram\'s lane and a ring at its end together; the ring is whole with the lane and hurts when the run is over, Heavy', () => {
    const f = rammer();
    const ring = f.state.boss!.ring!;
    const T = (s: number) => f.ctx.ticks(s);
    const from = { x: ring.x - long() / 2, y: ring.y };
    const { l, lane, ring: end } = tellBreaker(f, from, { x: from.x + bothRange(), y: ring.y });
    const now = f.state.clock.tick;
    expect(f.state.hazards.filter((h) => h.phase !== 'spent').length).toBe(2);
    expect(own(f).chain.length).toBe(1);
    expect(own(f).hazard).toBe(lane.id);
    expect(l.aim).toBeCloseTo(0);
    expect(l.travel).toBe(long());
    // The lane.
    expect(lane.card).toBe('G3');
    expect(lane.class).toBe('Heavy');
    expect(lane.once).toBe(true);
    expect(lane.tellAt).toBe(now);
    // The first loop tells longer.
    expect(own(f).loop).toBe(0);
    expect(lane.liveAt - now).toBe(T(g3('Tell', 'over_s') + f.data.number('boss_first_loop_extra_tell_s')));
    expect(lane.endAt - lane.liveAt).toBe(T(g3('Strike', 'in_s')));
    expect(lane.mark!.kind).toBe('lane');
    const half = g3('Tell', 'wide_L') / 2;
    expect(inside(lane.mark!.shape, at(at(from, 0, long() / 2), Math.PI / 2, half - NEAR))).toBe(true);
    expect(inside(lane.mark!.shape, at(at(from, 0, long() / 2), Math.PI / 2, half + NEAR))).toBe(false);
    // The end ring: round the lane's end, of the card's radius. The lane's end is where the body's front
    // stops, its hurt radius beyond where its middle stops (the lead's ruling of Dec 11, 2026, 7:44 PM MT,
    // the keeper's row O3219: "Its middle is THE LANES END ... not the place where the body stops").
    const stop = at(from, 0, long());
    const centre = at(stop, 0, bossBody(f).hurtRadius);
    expect(end.card).toBe('G3');
    expect(end.class).toBe('Heavy');
    expect(end.phase).toBe('tell');
    expect(end.tellAt).toBe(now);
    expect(end.liveAt).toBe(lane.endAt);
    expect(end.endAt - end.liveAt).toBe(T(ringS()));
    expect((end.own as { fullAt?: number }).fullAt).toBe(lane.liveAt);
    expect(end.mark!.kind).toBe('ring');
    expect(end.mark!.from).toBe(now);
    for (const shape of [end.shape, end.mark!.shape]) {
      for (const turn of [0, 1, 2, 3]) {
        expect(inside(shape, at(centre, (turn * Math.PI) / 2, g3('Tell', 'radius_L') - NEAR))).toBe(true);
        expect(inside(shape, at(centre, (turn * Math.PI) / 2, g3('Tell', 'radius_L') + NEAR))).toBe(false);
      }
    }
    // Both are locked: the rider rides off and neither follows.
    const locked = [structuredClone(lane.shape), structuredClone(end.shape)];
    rideTo(f, at(from, Math.PI / 2, bothRange()));
    until(f, () => f.state.clock.tick === lane.liveAt - 1, 'the last tick of the tell');
    expect([lane.shape, end.shape]).toEqual(locked);
    expect([lane.phase, end.phase]).toEqual(['tell', 'tell']);
    // The run: the lane hurts, the ring not yet.
    untilPhase(f, 'strike', 'wallbreaker');
    until(f, () => {
      if (own(f).phase === 'strike') expect([lane.phase, end.phase]).toEqual(['live', 'tell']);
      return own(f).phase !== 'strike';
    }, 'the end of the run');
    // The slam: it stands at the lane's end, the lane is spent and the ring hurts for its time.
    expect(own(f).phase).toBe('slam');
    expect(f.state.clock.tick).toBe(end.liveAt);
    expect(own(f).hazard).toBe(end.id);
    expect([lane.phase, end.phase]).toEqual(['spent', 'live']);
    expect(end.shape).toEqual(locked[1]);
    const b = bossBody(f);
    expect(b.pos.x).toBeCloseTo(stop.x);
    expect(b.pos.y).toBeCloseTo(stop.y);
    until(f, () => {
      if (own(f).phase === 'slam') {
        expect(end.phase).toBe('live');
        expect(f.state.boss!.open).toBe(false);
        expect(Math.hypot(b.vel.x, b.vel.y)).toBe(0);
      }
      return own(f).phase !== 'slam';
    }, 'the end of the slam');
    expect(f.state.clock.tick).toBe(end.endAt);
    expect(end.phase).toBe('spent');
    expect(own(f).phase).toBe('recovery');
    expect(own(f).until - f.state.clock.tick).toBe(T(kitCardDurationS('G3', 'Recovery')));
    tick(f);
    expect(f.state.boss!.open).toBe(true);
    until(f, () => own(f).phase !== 'recovery', 'the end of the recovery');
    expect(own(f).phase).toBe('opening');
  });

  it('a lane the ring wall cuts short ends in the ring all the same: round the lane\'s end, where the giant\'s front stops at the wall', () => {
    const f = rammer();
    const ring = f.state.boss!.ring!;
    const hurt = f.data.number('enemy_giant_hurt_radius_L');
    const room = breakerFrom() + (long() - breakerFrom()) / 2;
    expect(room).toBeLessThan(long());
    const from = { x: ring.x + ring.r - hurt - room, y: ring.y };
    // The rider across the ring's middle from the lane's end has his way out behind him.
    const { l, lane, ring: end } = tellBreaker(f, from, { x: from.x + breakerFrom() + NEAR, y: ring.y });
    expect(l.travel).toBeCloseTo(room);
    expect(lane.endAt - lane.liveAt).toBe(f.ctx.ticks((g3('Strike', 'in_s') * room) / long()));
    expect(end.liveAt).toBe(lane.endAt);
    // The lane's end: where the body's front stops, on the ring's wall (the lead's ruling of Dec 11, 2026,
    // 7:44 PM MT, the keeper's row O3219: "Its middle is THE LANES END").
    const centre = at(from, 0, hurt + room);
    expect(centre.x).toBeCloseTo(ring.x + ring.r);
    expect(inside(end.shape, at(centre, Math.PI, g3('Tell', 'radius_L') - NEAR))).toBe(true);
    expect(inside(end.shape, at(centre, Math.PI, g3('Tell', 'radius_L') + NEAR))).toBe(false);
    untilPhase(f, 'slam', 'wallbreaker');
    expect(bossBody(f).pos.x + hurt).toBeCloseTo(ring.x + ring.r);
    untilPhase(f, 'recovery', 'wallbreaker');
    tick(f);
    expect(f.state.boss!.open).toBe(true);
    // No Wall Stun: the recovery is the card's own.
    expect(own(f).phase).toBe('recovery');
  });

  it('shows what it does: the slam is its own pose, read as a strike, and the card is G3', () => {
    const f = rammer();
    const ring = f.state.boss!.ring!;
    const from = { x: ring.x - long() / 2, y: ring.y };
    tellBreaker(f, from, { x: from.x + bothRange(), y: ring.y });
    const seen: string[] = [];
    until(f, () => {
      const b = bossBody(f);
      const word = `${f.state.boss!.pose}:${b.act?.state}:${b.act?.card}`;
      if (seen[seen.length - 1] !== word) seen.push(word);
      return own(f).phase === 'opening';
    }, 'the opening');
    expect(seen).toEqual(['tell:tell:G3', 'strike:strike:G3', 'slam:strike:G3', 'recovery:recover:G3', 'opening:move:']);
  });

  it('a mark that leaves no way out is not told: the giant plays its plain attack, checked in its turn, and rests in its place', () => {
    const f = rammer();
    const ring = f.state.boss!.ring!;
    beforePlace(f, 2);
    const whole = ring.r;
    ring.r = f.data.number('way_out_clear_L') / 2 - NEAR;
    place(f, { x: ring.x - breakerFrom() - NEAR, y: ring.y });
    rideTo(f, { x: ring.x, y: ring.y });
    tick(f);
    ring.r = whole;
    expect(own(f).phase).toBe('rest');
    expect(own(f).attack).toBe('');
    expect(f.state.hazards.filter((h) => h.phase !== 'spent')).toEqual([]);
    until(f, () => own(f).phase !== 'rest', 'the end of the rest');
    expect(own(f).phase).toBe('opening');
  });

  it('a Rise again in its tell spends the lane and the ring and starts the loop again from the Ram', () => {
    const f = rammer();
    const ring = f.state.boss!.ring!;
    const from = { x: ring.x - long() / 2, y: ring.y };
    const { lane, ring: end } = tellBreaker(f, from, { x: from.x + bothRange(), y: ring.y });
    tick(f);
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect([lane.phase, end.phase]).toEqual(['spent', 'spent']);
    expect(own(f).phase).toBe('rest');
    expect(own(f).endRing).toBe(-1);
    expect(own(f).chain).toEqual([]);
    until(f, () => {
      keep(f, bothRange());
      return own(f).phase !== 'rest';
    }, 'the end of the rest');
    expect([own(f).phase, own(f).attack]).toEqual(['tell', 'ram']);
  });

  it('a freeze in it holds nothing: the run starts on the lane\'s tick and the ring hurts on its own', () => {
    const f = rammer();
    const ring = f.state.boss!.ring!;
    const from = { x: ring.x - long() / 2, y: ring.y };
    const { lane, ring: end } = tellBreaker(f, from, { x: from.x + bothRange(), y: ring.y });
    const b = bossBody(f);
    until(f, () => {
      b.stunUntil = f.state.clock.tick + 2;
      if (own(f).phase === 'strike') expect(f.state.clock.tick).toBeGreaterThanOrEqual(lane.liveAt);
      if (own(f).phase === 'slam') expect(f.state.clock.tick).toBeGreaterThanOrEqual(end.liveAt);
      return own(f).phase === 'recovery';
    }, 'the recovery');
    expect(f.state.clock.tick).toBe(end.endAt);
  });
});

// The manager's addendum 010 (kit/addenda/010-a-giant-against-its-body.md), rule 4: "On the first tick of that
// place the added attack starts if its card's When holds. If it does not, the giant's inherited move is told in
// that place, with its own full tell, and the opening follows as written ... The place is not passed."
describe('the Wall Breaker\'s place in the loop', () => {
  it('starts the Wall Breaker on its first tick where the rider is as far as its When; nearer, the Ram is told in it', () => {
    expect(breakerFrom()).toBeLessThan(ram('When', 'to_L'));
    for (const [away, attack] of [[breakerFrom() + NEAR, 'wallbreaker'], [breakerFrom() - NEAR, 'ram']] as const) {
      const f = rammer();
      const ring = f.state.boss!.ring!;
      beforePlace(f, 2);
      place(f, { x: ring.x - away / 2, y: ring.y });
      rideTo(f, { x: ring.x + away / 2, y: ring.y });
      tick(f);
      expect(own(f).attack, `at ${away} L`).toBe(attack);
      expect(own(f).phase, `at ${away} L`).toBe('tell');
      expect(own(f).step).toBe(2);
      // The tell locks where the test put the giant: no tick of the place was a walk before it.
      expect(bossBody(f).pos).toEqual({ x: ring.x - away / 2, y: ring.y });
      // A Ram in the place lays no ring at its lane's end.
      expect(own(f).endRing === -1).toBe(attack === 'ram');
      // The opening follows what stood in the place, and no other attack is told before it.
      const told = new Set<string>();
      until(f, () => {
        if (own(f).phase === 'tell') told.add(own(f).attack);
        return own(f).phase === 'opening';
      }, 'the opening');
      expect([...told], `at ${away} L`).toEqual([attack]);
      expect(own(f).loop).toBe(0);
    }
  });

  it('is not passed by a rider who stands on the giant: the Ram is told with its own full tell, strikes and recovers, and the opening follows', () => {
    const f = rammer();
    const T = (s: number) => f.ctx.ticks(s);
    const n = f.data.number;
    beforePlace(f, 2);
    const log: [string, string, number][] = [];
    let was = '';
    until(f, () => {
      keep(f, 0);
      const o = own(f);
      const key = `${o.phase}/${o.attack}`;
      if (key === was) log[log.length - 1]![2] += 1;
      else log.push([o.phase, o.attack, 1]);
      was = key;
      return o.loop === 1;
    }, 'the next loop');
    expect(log.slice(1, 3)).toEqual([
      ['tell', 'ram', T(ram('Tell', 'time_s') + n('boss_first_loop_extra_tell_s'))],
      ['strike', 'ram', log[2]![2]],
    ]);
    // The run is the lane's, cut by the wall where it is (LungeTold.travel): never longer than the card's.
    expect(log[2]![2]).toBeGreaterThan(0);
    expect(log[2]![2]).toBeLessThanOrEqual(T(ram('Strike', 'in_s')));
    expect(log[3]!.slice(0, 2)).toEqual(['recovery', 'ram']);
    expect(log[log.length - 2]).toEqual(['opening', 'ram', T(n('boss_opening_s'))]);
    // The last line of the log is the first tick of the next loop.
    expect(log.slice(0, -1).some((p) => p[0] === 'approach' || p[1] === 'wallbreaker')).toBe(false);
  });
});

describe('the giants made of the Charger', () => {
  it('stand in the levels the data names, enter under their own body and play the loop to its opening', () => {
    const fights = chargerFights();
    expect(fights.length).toBeGreaterThan(1);
    for (const where of fights) {
      const f = bossFixture({ level: where.level });
      const b = enter(f, where.fight);
      expect(own(f).giant, where.level).toBe('Charger');
      expect(b.form).toBe('giant');
      expect(b.role).toBe('Charger');
      expect(f.state.boss!.role).toBe('giant');
      const log = loopLog(f, bothRange(), () => own(f).loop === 1);
      expect(log.filter((p) => p[0] === 'tell').map((p) => p[1]), where.level).toEqual(['ram', 'ram', 'wallbreaker']);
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

/** He rides at the giant and stays against its body: nearer than the near end of both of its ranges. */
const hugs: Steer = (f) => {
  const n = f.data.number;
  const b = bossBody(f).pos;
  const r = f.state.rider.pos;
  const touch = n('enemy_giant_body_radius_L') + n('rider_body_radius_L');
  const stride = n('knight_ride_speed_L_s') / f.data.stepHz;
  return Math.hypot(b.x - r.x, b.y - r.y) > touch + stride ? unit(b.x - r.x, b.y - r.y) : { x: 0, y: 0 };
};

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

/** The place of the added attack in a giant's loop, counted from nothing (ENEMIES-bosses.md l.614: the third attack). */
const ADDED_PLACE = 2;

/** Ride the span; what the giant did in it. */
function reading(steer: Steer): { loops: number; openings: number; rams: number; breakers: number; passed: number; rests: number; hits: number; byAdded: number; byInherited: number; byRest: number; twice: number } {
  const f = rammer(true);
  const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  const got = { loops: 0, openings: 0, rams: 0, breakers: 0, passed: 0, rests: 0, hits: 0, byAdded: 0, byInherited: 0, byRest: 0, twice: 0 };
  // What stood in the place of the added attack, loop by loop (addendum 010, rule 4): the added attack, the
  // inherited move told there, or the land's rest. A loop with none of the three did nothing in that place.
  const ends = new Map<number, 'added' | 'inherited' | 'rest'>();
  const end = (loop: number, by: 'added' | 'inherited' | 'rest'): void => {
    if (ends.has(loop)) got.twice += 1;
    ends.set(loop, by);
  };
  let before = '';
  for (let i = 0, span = f.ctx.ticks(ADDENDUM_SPAN_S); i < span; i++) {
    const way = steer(f);
    const r = f.state.rider.pos;
    rideTo(f, { x: r.x + way.x * stride, y: r.y + way.y * stride });
    tickWithHits(f);
    const o = own(f);
    const now = `${o.phase}/${o.attack}/${o.step}/${o.loop}`;
    if (now !== before) {
      if (o.phase === 'tell' && o.attack === 'wallbreaker') end(o.loop, 'added');
      if (o.phase === 'tell' && o.attack === 'ram' && o.step === ADDED_PLACE) end(o.loop, 'inherited');
      if (o.phase === 'rest' && o.attack === '' && o.step === ADDED_PLACE) end(o.loop, 'rest');
      if (o.phase === 'tell' && o.attack === 'ram') got.rams += 1;
      if (o.phase === 'tell' && o.attack === 'wallbreaker') got.breakers += 1;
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
    else got.byRest += 1;
  }
  got.hits = events(f, 'riderHit').length;
  return got;
}

// The measures of addendum 010, rule 8 (kit/addenda/010-a-giant-against-its-body.md): "on the Giant Charger with
// this addendum built, the rider who stays against the body for 300 s: loops, openings, inherited moves told,
// added attacks told, and hits landed on him. Second ... the rider who only rides away, who should read as he
// does in the measures above". The hits are the real rider's (step 10, rider.takeHits), kept alive by the test.
describe('addendum 010, rule 8: 300 s against the Giant Charger', () => {
  it('he who only rides away meets the loop: a Wall Breaker and an opening in every loop', () => {
    const got = reading(kites);
    expect(got.loops).toBeGreaterThan(0);
    expect(got.openings).toBeGreaterThanOrEqual(got.loops);
    expect(got.openings).toBeLessThanOrEqual(got.loops + 1);
    // The place of the Wall Breaker is never passed (rule 4).
    expect(got.passed).toBe(0);
    // Every loop of the ride is answered for: its last place held the added attack, the inherited move or
    // the land's rest, one of the three and once. A loop that did nothing there is red.
    expect(got.byAdded + got.byInherited + got.byRest).toBe(got.loops);
    expect(got.twice).toBe(0);
    expect(got.breakers).toBeGreaterThan(0);
    console.log(`READING G3 kiter ${ADDENDUM_SPAN_S} s: ${JSON.stringify(got)}`);
  });

  it('he who stays against its body is struck at: Rams are told at him in every loop, no place of the Wall Breaker is passed, and the opening comes in every loop', () => {
    const n = bossFixture().data.number;
    expect(n('enemy_giant_body_radius_L') + n('rider_body_radius_L')).toBeLessThan(ram('When', 'from_L'));
    expect(ram('When', 'from_L')).toBeLessThan(breakerFrom());
    const got = reading(hugs);
    expect(got.loops).toBeGreaterThan(0);
    expect(got.openings).toBeGreaterThanOrEqual(got.loops);
    expect(got.openings).toBeLessThanOrEqual(got.loops + 1);
    expect(got.passed).toBe(0);
    // Every loop of the ride is answered for: its last place held the added attack, the inherited move or
    // the land's rest, one of the three and once. A loop that did nothing there is red.
    expect(got.byAdded + got.byInherited + got.byRest).toBe(got.loops);
    expect(got.twice).toBe(0);
    expect(got.rams).toBeGreaterThan(got.loops);
    // He who does not leave the lane is struck: the rush lands.
    expect(got.hits).toBeGreaterThan(got.loops);
    console.log(`READING G3 hugger ${ADDENDUM_SPAN_S} s: ${JSON.stringify(got)}`);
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
    console.log(`READING G3 sidestepper ${ADDENDUM_SPAN_S} s: ${JSON.stringify(got)}`);
  });
});
