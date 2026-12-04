// The land's WarningBudget (the lead's order ENEMIES BUDGET of Dec 3, 2026, 5:32 AM MT, on the manager's
// BUILD-25; ENEMIES-behaviours.md l.38; BALANCE.md l.331; ENEMIES-elites.md l.17): one count of places across
// every card of the module and of every hand. Every expected number is read from the data.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { Enemy, State, Vec } from '../../../src/sim/contract/index';
import { SWITCHES, bodyId, hookCap, startGapS, warningBudget } from '../../../src/sim/enemies/index';
import { elites } from '../../../src/sim/enemies/elites/index';
import { handOf } from '../../../src/sim/enemies/hands';
import { has, num } from '../../../src/sim/enemies/reads';
import { makeBed as makeRide, mine } from '../director/driver';
import { cardOf, makeBed, nearOf, toItsSide } from './driver';
import type { Bed } from './driver';

/** The seed of the ride the lead names (its order of 5:32 AM MT): a seed is no number of the game. */
const RIDE_SEED = 20261202;

/** Eight ways round the rider: the test's own geometry. */
const D = Math.SQRT1_2;
const WAYS: Vec[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }, { x: D, y: D }, { x: -D, y: D }, { x: -D, y: -D }, { x: D, y: -D }];

const nameOf = (heading: string): string => heading.split(',')[0]!.trim();
const placeOf = (e: Enemy): number | undefined => e.ai['place'] as number | undefined;
/** True for a body of the second hand while that hand does not ask `Host.place` itself. */
const byStage = (e: Enemy): boolean => elites.places !== true && handOf(e) === elites;
/** The bodies that hold a counted place of the land. */
const holders = (state: State): Enemy[] => mine(state).filter((e) => (placeOf(e) !== undefined && e.ai['off'] !== 1) || (byStage(e) && e.ai['st'] !== 'move'));

/**
 * The attacks under way, from the state alone and by no word of the count: a body, not of an event's
 * stampede, whose card stands in its tell or its strike, or that owns a hazard that can still hurt (in its
 * tell or live, no effect in place of damage, no neutral mark).
 */
function underWay(state: State): Enemy[] {
  const hurting = new Set<number>();
  for (const h of state.hazards) {
    if (h.owner !== 'enemies' || (h.phase !== 'tell' && h.phase !== 'live')) continue;
    if (h.effect === undefined && h.own['effect'] !== 'none') hurting.add(h.ownerId);
  }
  return mine(state).filter((e) => e.ai['lane'] !== 1 && (e.ai['st'] === 'tell' || e.ai['st'] === 'strike' || hurting.has(e.id)));
}

/** A distance at which a card's "When" holds: the module's own as its tests place it, a hand's by its band (a Burrower's: the band it digs from). */
function near(heading: string, own: boolean): number {
  if (own) return nearOf(cardOf(nameOf(heading)));
  if (has(heading, 'digFrom_L')) return (num(heading, 'digFrom_L') + num(heading, 'digTo_L')) / 2;
  const band = has(heading, 'range_L') ? heading : 'Single Bolt, Skirmisher';
  return has(band, 'rangeFrom_L') ? (num(band, 'rangeFrom_L') + num(band, 'range_L')) / 2 : num(band, 'range_L') / 2;
}

const HOOK = 'Hook, Swarmer';
const CUT = 'Cut-in, Pack Flanker';
const SHOVE = 'Shield Shove, Heavy Shieldbearer';
const BOLT = 'Single Bolt, Skirmisher';

/** A body set down on one of the eight ways, at the distance of its card, where it stands. */
function set(bed: Bed, land: string, name: string, form: 'regular' | 'elite' | 'namedElite', way: number, d: number): Enemy {
  const rider = bed.state.rider.pos;
  const w = WAYS[way % WAYS.length]!;
  const e = toItsSide(bed, bed.put(bodyId(bed.data, land, name), form, { x: rider.x + w.x * d, y: rider.y + w.y * d }));
  e.slowMult = 0;
  return e;
}

const budgetOf = (bed: Bed): number => warningBudget(bed.state.meta.level.land);
const graceOf = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s'));
const levelTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.level(bed.state.meta.start.level).lengthS);

/** Three behaviours of the first land round the rider, more bodies of each than the land has places. */
function crowd(bed: Bed): Enemy[] {
  const n = budgetOf(bed) + 1;
  const out: Enemy[] = [];
  for (let i = 0; i < n; i++) out.push(set(bed, 'LA1', 'Boar Raider', 'regular', i, near(HOOK, true)));
  for (let i = 0; i < n; i++) out.push(set(bed, 'LA1', 'Gargoyle Hound', 'regular', n + i, near(CUT, true)));
  out.push(set(bed, 'LA1', 'Ogre-Knight', 'regular', n + n, near(SHOVE, true)));
  return out;
}

describe('the land\'s WarningBudget: one count of places across every card', () => {
  it('never more attacks under way than the land\'s places, with more ready bodies of three behaviours than places', () => {
    const bed = makeBed();
    const bodies = crowd(bed);
    const budget = budgetOf(bed);
    expect(bodies.length).toBeGreaterThan(budget);
    let most = 0;
    let mixed = 0;
    let left = levelTicks(bed);
    while (left-- > 0 && !bodies.every((e) => e.ai['began'] !== undefined)) {
      bed.step();
      const held = holders(bed.state);
      const way = underWay(bed.state);
      expect(held.length, `places held at tick ${bed.state.clock.tick}`).toBeLessThanOrEqual(budget);
      expect(way.length, `attacks under way at tick ${bed.state.clock.tick}`).toBeLessThanOrEqual(budget);
      // An attack under way holds a place.
      for (const e of way) expect(held, `body ${e.id} at tick ${bed.state.clock.tick}`).toContain(e);
      most = Math.max(most, held.length);
      if (new Set(held.map((e) => e.role)).size > 1) mixed += 1;
      // Each behaviour's own cap stands beside the land's count.
      expect(way.filter((e) => e.role === 'Swarmer').length).toBeLessThanOrEqual(hookCap(bed.state.meta.level.land));
    }
    // Every body had its turn, the places were all in use, and bodies of two behaviours shared them.
    expect(bodies.filter((e) => e.ai['began'] === undefined)).toEqual([]);
    expect(most).toBe(budget);
    expect(mixed).toBeGreaterThan(0);
  });

  it.each([
    ['LA1', 'Boar Raider', 'regular', HOOK, true],
    ['LA1', 'Brigand Crossbowman', 'regular', BOLT, false],
    ['LA3', 'Venom Toad', 'regular', 'Acid Glob and Puddle, LA3 Venom Toad', false],
    ['LA1', 'Battering Rammer', 'regular', 'Ram, Telegraphed Charger', false],
    ['LA1', 'Ogre-Knight', 'elite', 'Braced Shove, elite Heavy Shieldbearer', true],
  ] as const)('%s %s (%s): the place is its from the first tick of the tell to the last tick its attack can hurt', (land, name, form, heading, own) => {
    const bed = makeBed();
    const e = set(bed, land, name, form, 0, near(heading, own));
    const held: number[] = [];
    const way: number[] = [];
    let told = -1;
    let after = 0;
    let left = levelTicks(bed);
    // To the tick after the place is given back.
    while (left-- > 0 && after === 0) {
      bed.step();
      const tick = bed.state.clock.tick;
      if (told < 0 && e.act?.state === 'tell') told = tick;
      if (placeOf(e) !== undefined) held.push(tick);
      else if (held.length > 0) after = tick;
      if (underWay(bed.state).includes(e)) way.push(tick);
    }
    expect(told, 'it told').toBeGreaterThan(0);
    expect(placeOf(e) === undefined && after > 0, 'the place was given back').toBe(true);
    expect(held[0]).toBe(told);
    // The ticks it held the place are the ticks its attack was under way, each of them and no other.
    expect(held).toEqual(way);
    expect(held.length).toBe(held[held.length - 1]! - held[0]! + 1);
  });

  it.each([
    ['LA1', 'Boar Raider', 'Raking Pair, elite Swarmer', true, false],
    ['LA1', 'Battering Rammer', 'Turnback Ram, elite Telegraphed Charger', false, false],
    // The Flier lands where the rider stood: the rider is set back in the card's range as the first dive recovers.
    ['LA1', 'Rookery Gargoyle', 'Echo Dive, elite Flier', false, true],
    ['LA2', 'Root Creeper', 'Double Break, elite Burrower', false, false],
  ] as const)('%s %s, elite: one place for both attacks of %s, the recovery between them included', (land, name, heading, own, rides) => {
    const bed = makeBed();
    const d = near(heading, own);
    const e = set(bed, land, name, 'elite', 0, d);
    let rode = !rides;
    const held: number[] = [];
    const tells: number[] = [];
    let between = 0;
    let was: unknown = 'move';
    let after = 0;
    let left = levelTicks(bed);
    while (left-- > 0 && after === 0) {
      bed.step();
      const tick = bed.state.clock.tick;
      const st = e.ai['st'];
      if (!rode && st === 'recover') {
        rode = true;
        bed.state.rider.pos = { x: e.pos.x - d, y: e.pos.y };
      }
      if (st === 'tell' && was !== 'tell') tells.push(tick);
      was = st;
      if (placeOf(e) !== undefined) {
        held.push(tick);
        // A tick of the place on which nothing of the body can hurt: the link between the two attacks.
        if (tells.length > 0 && !underWay(bed.state).includes(e)) between += 1;
      } else if (held.length > 0) after = tick;
    }
    expect(after, 'the place was given back').toBeGreaterThan(0);
    // Two tells under one place, held on every tick from the first tell's first to the last hurt (a Burrower's
    // from its first tell as well, and not from its dig: ENEMIES-behaviours.md l.466, the manager's BUILD-31
    // item 7 (e)).
    expect(tells.map((_, i) => i)).toEqual([0, 1]);
    expect(held[0]).toBe(tells[0]);
    expect(held[held.length - 1]).toBeGreaterThan(tells[1]!);
    expect(held.length).toBe(held[held.length - 1]! - held[0]! + 1);
    expect(between).toBeGreaterThan(0);
  });

  it('a Rally counts while it is announced, and no longer: the place is the bearer\'s on the ticks of its tell alone', () => {
    const bed = makeBed();
    const heading = 'Rally, War Banner';
    const reach = num(heading, 'range_L');
    const bearer = set(bed, 'LA1', 'Warhorn Herald', 'regular', 0, reach + reach);
    // An ally in the aura, out of its own card's reach of the rider.
    const ally = bed.put(bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular', { x: bearer.pos.x + reach / 2, y: bearer.pos.y });
    ally.slowMult = 0;
    const held: number[] = [];
    const tells: number[] = [];
    let struck = 0;
    let left = levelTicks(bed);
    while (left-- > 0 && struck === 0) {
      bed.step();
      const tick = bed.state.clock.tick;
      if (placeOf(bearer) !== undefined) held.push(tick);
      if (bearer.ai['st'] === 'tell') tells.push(tick);
      if (bearer.ai['st'] === 'strike') struck = tick;
    }
    expect(struck, 'the Rally was struck').toBeGreaterThan(0);
    expect(tells.length).toBe(bed.ctx.ticks(num(heading, 'tell_s')));
    expect(held).toEqual(tells);
    expect(placeOf(ally)).toBeUndefined();
  });
});

/** Step to the first tick a body of the list holds a place, and say which do on that tick. */
function firstHolders(bed: Bed, of: Enemy[]): Enemy[] {
  let left = levelTicks(bed);
  while (left-- > 0) {
    bed.step();
    expect(holders(bed.state).length).toBeLessThanOrEqual(budgetOf(bed));
    const now = of.filter((e) => placeOf(e) !== undefined);
    if (now.length > 0) return now;
  }
  return [];
}

describe('who has the next free place', () => {
  /** As many ordinary bodies of different behaviours as the land has places: they take them all at once. */
  function fill(bed: Bed): Enemy[] {
    const first = [set(bed, 'LA1', 'Boar Raider', 'regular', 0, near(HOOK, true)), set(bed, 'LA1', 'Gargoyle Hound', 'regular', 1, near(CUT, true)), set(bed, 'LA1', 'Battering Rammer', 'regular', 2, near('Ram, Telegraphed Charger', false))];
    expect(first.length).toBeGreaterThanOrEqual(budgetOf(bed));
    return first.slice(0, budgetOf(bed));
  }

  it('an elite that asks later has it before an ordinary body that waited longer, and takes none in use', () => {
    const bed = makeBed();
    const first = fill(bed);
    const waiter = set(bed, 'LA1', 'Ogre-Knight', 'regular', 3, near(SHOVE, true));
    const elite = set(bed, 'LA1', 'Brigand Crossbowman', 'elite', 4, near('Fan Shot, elite Skirmisher', false));
    expect(waiter.id).toBeLessThan(elite.id);
    // The elite is held a tick longer than the others' grace: the ordinary body is refused before it asks.
    elite.stunUntil = bed.state.clock.tick + graceOf(bed) + first.length;
    expect(firstHolders(bed, first)).toEqual(first);
    const full = bed.state.clock.tick;
    const next = firstHolders(bed, [waiter, elite]);
    expect(next).toEqual([elite]);
    // Both had asked while the places were in use: the ordinary body first, the elite after it.
    expect(waiter.ai['since']).toBe(full);
    expect(placeOf(elite)).toBeGreaterThan(elite.stunUntil);
    // Never one in use: the first bodies kept theirs until their own attacks were over.
    for (const e of first) expect(e.ai['began']).toBe(full);
  });

  it('of two ordinary bodies the one refused first has it, though the other thinks before it', () => {
    const bed = makeBed();
    const first = fill(bed);
    const late = set(bed, 'LA1', 'Ogre-Knight', 'regular', 3, near(SHOVE, true));
    const early = set(bed, 'LA1', 'Brigand Crossbowman', 'regular', 4, near(BOLT, false));
    expect(late.id).toBeLessThan(early.id);
    late.stunUntil = bed.state.clock.tick + graceOf(bed) + first.length;
    expect(firstHolders(bed, first)).toEqual(first);
    expect(firstHolders(bed, [late, early])).toEqual([early]);
  });

  it('of two refused on the same tick the earlier arrival has it', () => {
    const bed = makeBed();
    const first = fill(bed);
    const a = set(bed, 'LA1', 'Ogre-Knight', 'regular', 3, near(SHOVE, true));
    const b = set(bed, 'LA1', 'Brigand Crossbowman', 'regular', 4, near(BOLT, false));
    expect(a.id).toBeLessThan(b.id);
    expect(firstHolders(bed, first)).toEqual(first);
    expect(firstHolders(bed, [a, b])).toEqual([a]);
    expect(b.ai['since']).toBe(first[0]!.ai['began']);
  });
});

describe('StartGap', () => {
  it('two bodies of one behaviour start the gap apart though two places are free; another behaviour does not wait', () => {
    const bed = makeBed();
    // The gap is the data's own, by its name (ENEMIES-behaviours.md l.38).
    expect(startGapS()).toBe(proseNumber('StartGap'));
    const gap = bed.ctx.ticks(startGapS());
    expect(gap).toBeGreaterThan(0);
    expect(budgetOf(bed)).toBeGreaterThan(1);
    expect(hookCap(bed.state.meta.level.land)).toBeGreaterThan(1);
    const a = set(bed, 'LA1', 'Boar Raider', 'regular', 0, near(HOOK, true));
    const b = set(bed, 'LA1', 'Boar Raider', 'regular', 2, near(HOOK, true));
    expect(firstHolders(bed, [a, b])).toEqual([a]);
    expect(firstHolders(bed, [b])).toEqual([b]);
    expect(placeOf(b)! - (a.ai['began'] as number)).toBe(gap);
    // Two behaviours: both on the same tick.
    const other = makeBed();
    const c = set(other, 'LA1', 'Boar Raider', 'regular', 0, near(HOOK, true));
    const d = set(other, 'LA1', 'Gargoyle Hound', 'regular', 2, near(CUT, true));
    expect(firstHolders(other, [c, d])).toEqual([c, d]);
  });
});

describe('THE SWITCH: whether an unmarked strike takes a place of the land', () => {
  it('it does, by default', () => {
    expect(SWITCHES.unmarkedStrikeTakesPlace).toBe(true);
  });

  it('switched off, unmarked strikes hold no counted place and pass the land\'s count; their caps and StartGap stand; a marked card still counts', () => {
    SWITCHES.unmarkedStrikeTakesPlace = false;
    try {
      const bed = makeBed();
      const bodies = crowd(bed);
      const budget = budgetOf(bed);
      const gap = bed.ctx.ticks(startGapS());
      const rammer = set(bed, 'LA1', 'Battering Rammer', 'regular', WAYS.length - 1, near('Ram, Telegraphed Charger', false));
      let most = 0;
      let counted = 0;
      const last = new Map<string, number>();
      let left = levelTicks(bed);
      while (left-- > 0 && !(bodies.every((e) => e.ai['began'] !== undefined) && rammer.ai['began'] !== undefined)) {
        bed.step();
        const tick = bed.state.clock.tick;
        const held = holders(bed.state);
        // None but the marked card's body is counted.
        for (const e of held) expect(e).toBe(rammer);
        counted = Math.max(counted, held.length);
        const way = underWay(bed.state);
        most = Math.max(most, way.length);
        expect(way.filter((e) => e.role === 'Swarmer').length).toBeLessThanOrEqual(hookCap(bed.state.meta.level.land));
        for (const e of bodies) {
          if (placeOf(e) !== tick) continue;
          const before = last.get(e.role);
          if (before !== undefined) expect(tick - before, `${e.role} at tick ${tick}`).toBeGreaterThanOrEqual(gap);
          last.set(e.role, tick);
        }
      }
      expect(most).toBeGreaterThan(budget);
      expect(counted).toBeGreaterThan(0);
    } finally {
      SWITCHES.unmarkedStrikeTakesPlace = true;
    }
  });
});

describe('outside the count', () => {
  it('an event\'s bodies ask for no place and are not counted', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const d = near(HOOK, true);
    const crossing: Enemy[] = [];
    for (let i = 0; i <= budgetOf(bed); i++) crossing.push(bed.put(bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular', { x: rider.x - d * (i + 1), y: rider.y + d }, undefined, { x: 1, y: 0 }));
    const bodies = crowd(bed);
    const began = (): number => bodies.filter((e) => e.ai['began'] !== undefined).length;
    let left = levelTicks(bed);
    // Until more of the ordinary bodies have had a place than the land has: the places went round.
    while (left-- > 0 && began() <= budgetOf(bed)) {
      bed.step();
      for (const e of crossing) expect([placeOf(e), e.ai['ask']]).toEqual([undefined, undefined]);
      expect(holders(bed.state).length).toBeLessThanOrEqual(budgetOf(bed));
    }
    expect(began()).toBeGreaterThan(budgetOf(bed));
  });
});

describe('the second hand\'s bodies under the same count', () => {
  it('a named elite among ready ordinary bodies: never more places in use than the land has, and it has its turn', () => {
    const bed = makeBed();
    const bodies = crowd(bed);
    const named = set(bed, 'LA1', 'Ironclad Captain', 'namedElite', WAYS.length - 1, near(SHOVE, true));
    expect(handOf(named)).toBe(elites);
    let turns = 0;
    let left = levelTicks(bed);
    while (left-- > 0 && !(turns > 0 && bodies.every((e) => e.ai['began'] !== undefined))) {
      bed.step();
      const held = holders(bed.state);
      expect(held.length, `places held at tick ${bed.state.clock.tick}`).toBeLessThanOrEqual(budgetOf(bed));
      if (held.includes(named)) turns += 1;
    }
    expect(turns).toBeGreaterThan(0);
  });
});

describe('a ride of the first level', () => {
  it('never more attacks under way than the land\'s places, and no two starts of one behaviour inside StartGap', () => {
    const bed = makeRide({ seed: RIDE_SEED });
    const level = bed.sim.data.level(bed.state.meta.start.level);
    const budget = warningBudget(bed.state.meta.level.land);
    const gap = bed.sim.ctx.ticks(startGapS());
    const last = new Map<string, number>();
    const over: string[] = [];
    let most = 0;
    let starts = 0;
    const each = (state: State): void => {
      const tick = state.clock.tick;
      const way = underWay(state);
      const held = holders(state);
      most = Math.max(most, way.length);
      if (way.length > budget || held.length > budget) over.push(`tick ${tick}: ${way.length} under way, ${held.length} places`);
      for (const e of mine(state)) {
        if (placeOf(e) !== tick) continue;
        starts += 1;
        const before = last.get(e.role);
        if (before !== undefined && tick - before < gap) over.push(`tick ${tick}: ${e.role} began ${tick - before} ticks after another`);
        last.set(e.role, tick);
      }
    };
    // To the first elite's time: the regulars of the level alone are on the field.
    bed.toWave(level.eliteTimesS[0]!, each);
    expect(over).toEqual([]);
    expect(most).toBe(budget);
    expect(starts).toBeGreaterThan(budget);
  });
});
