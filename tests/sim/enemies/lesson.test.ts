// The lesson tell's reserved place (the lead's order of Dec 3, 2026, 6:22 AM MT, Q2; ENEMIES-behaviours.md
// l.38, "Give the first clear lesson tell its reserved place; otherwise prioritize an announced elite, then
// earliest ready ordinary enemy"; l.646, "The 18 s `lesson_beat_s` reserves the new role's first display and
// at most one active warning of that new role ... A timed elite still arrives but cannot steal that first
// tell place"). The bed has no director: the test writes the beat into the director's bag as the director
// does (tests/sim/director/lesson.test.ts shows that it does). Every expected number is read from the data.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { Enemy, State, Vec } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { bodyId, warningBudget } from '../../../src/sim/enemies/index';
import { has, num } from '../../../src/sim/enemies/reads';
import { mine } from '../director/driver';
import { cardOf, makeBed, nearOf, toItsSide } from './driver';
import type { Bed } from './driver';

/** Eight ways round the rider: the test's own geometry. */
const D = Math.SQRT1_2;
const WAYS: Vec[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }, { x: D, y: D }, { x: -D, y: D }, { x: -D, y: -D }, { x: D, y: -D }];

const HOOK = 'Hook, Swarmer';
const CUT = 'Cut-in, Pack Flanker';
const SHOVE = 'Shield Shove, Heavy Shieldbearer';
const BOLT = 'Single Bolt, Skirmisher';
const RAM = 'Ram, Telegraphed Charger';
const FAN = 'Fan Shot, elite Skirmisher';

const nameOf = (heading: string): string => heading.split(',')[0]!.trim();
const placeOf = (e: Enemy): number | undefined => e.ai['place'] as number | undefined;
const holders = (state: State): Enemy[] => mine(state).filter((e) => placeOf(e) !== undefined && e.ai['off'] !== 1);

/** A distance at which a card's "When" holds: the module's own as its tests place it, a hand's by its band. */
function near(heading: string, own: boolean): number {
  if (own) return nearOf(cardOf(nameOf(heading)));
  const band = has(heading, 'range_L') ? heading : BOLT;
  return has(band, 'rangeFrom_L') ? (num(band, 'rangeFrom_L') + num(band, 'range_L')) / 2 : num(band, 'range_L') / 2;
}

/** A body set down on one of the eight ways, at the distance of its card, where it stands. */
function set(bed: Bed, name: string, form: 'regular' | 'elite', way: number, d: number): Enemy {
  const rider = bed.state.rider.pos;
  const w = WAYS[way % WAYS.length]!;
  const e = toItsSide(bed, bed.put(bodyId(bed.data, 'LA1', name), form, { x: rider.x + w.x * d, y: rider.y + w.y * d }));
  e.slowMult = 0;
  return e;
}

const budgetOf = (bed: Bed): number => warningBudget(bed.state.meta.level.land);
const graceOf = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s'));
const beatOf = (bed: Bed): number => bed.ctx.ticks(proseNumber('lesson_beat_s'));

/** The role of the level's Pack Flanker, as the roster names it. */
const flankers = (bed: Bed): string => taughtBodies(bed.data, bed.data.level(bed.state.meta.start.level)).find((b) => b.name === 'Gargoyle Hound')!.role;

/** The beat of a role begins on this tick, as the director writes it. */
function beginBeat(bed: Bed, role: string): void {
  const own = bed.state.director.own;
  own['lessonUntil'] = bed.state.clock.tick + beatOf(bed);
  own['lessonRole'] = role;
  delete own['lessonTold'];
}

/** The director's note of the role's first tell. */
function tell(bed: Bed): void {
  bed.state.director.own['lessonTold'] = bed.state.clock.tick;
}

/** More ready bodies of other behaviours than the land has places, none of the Pack Flanker's role. */
function others(bed: Bed): Enemy[] {
  const out = [
    set(bed, 'Boar Raider', 'regular', 0, near(HOOK, true)),
    set(bed, 'Ogre-Knight', 'regular', 2, near(SHOVE, true)),
    set(bed, 'Battering Rammer', 'regular', 4, near(RAM, false)),
    set(bed, 'Brigand Crossbowman', 'regular', 6, near(BOLT, false)),
  ];
  expect(out.length).toBeGreaterThan(budgetOf(bed));
  return out;
}

/** The most counted places held at once over `n` ticks, of all bodies or of those that pass `of`. */
function most(bed: Bed, n: number, of: (e: Enemy) => boolean = () => true): number {
  let top = 0;
  bed.step(n, () => {
    top = Math.max(top, holders(bed.state).filter(of).length);
  });
  return top;
}

describe('the lesson tell\'s reserved place', () => {
  it('before the new role\'s first tell one place of the land is kept from every other body', () => {
    const bed = makeBed();
    others(bed);
    beginBeat(bed, flankers(bed));
    // Through the whole beat: more ready bodies than places, and one place is never theirs.
    expect(most(bed, beatOf(bed) - 1)).toBe(budgetOf(bed) - 1);
    // The beat over, the plain count: they fill the land's places.
    expect(most(bed, beatOf(bed))).toBe(budgetOf(bed));
  });

  it('with no beat the same bodies fill the land\'s places (the set-up of the test above bites)', () => {
    const bed = makeBed();
    others(bed);
    expect(most(bed, beatOf(bed) - 1)).toBe(budgetOf(bed));
  });

  it('a body of the new role takes the kept place on its first ready tick, before the claims that wait', () => {
    const bed = makeBed();
    const crowd = others(bed);
    const hound = set(bed, 'Gargoyle Hound', 'regular', 1, near(CUT, true));
    // The hound is held past the others' grace: they are refused and wait before it asks.
    const late = bed.state.clock.tick + graceOf(bed) + beatOf(bed) / 2;
    beginBeat(bed, hound.role);
    let waited = 0;
    const watch = (): void => {
      expect(holders(bed.state).length).toBeLessThanOrEqual(budgetOf(bed) - 1);
      waited = Math.max(waited, crowd.filter((e) => e.ai['ask'] === bed.state.clock.tick).length);
    };
    // The hold begins as the hound's own grace ends: a hold inside the grace would stop the grace with the
    // body (BUILD-57 10 (c); BALANCE-build.md l.94, LR80), and the hound would not be ready at the thaw.
    bed.step(graceOf(bed), watch);
    expect(bed.state.clock.tick + 1).toBe(hound.onScreenTick + graceOf(bed));
    expect(late).toBeGreaterThan(bed.state.clock.tick + 1);
    hound.stunUntil = late;
    while (bed.state.clock.tick < late - 1) {
      bed.step();
      watch();
    }
    expect(waited).toBeGreaterThan(0);
    bed.step();
    expect(placeOf(hound)).toBe(bed.state.clock.tick);
    expect(hound.ai['st']).toBe('tell');
    expect(hound.ai['since']).toBeUndefined();
  });

  it('on the tick the new role takes the kept place another ready body takes the place beside it', () => {
    const bed = makeBed();
    const hound = set(bed, 'Gargoyle Hound', 'regular', 1, near(CUT, true));
    const boar = set(bed, 'Boar Raider', 'regular', 4, near(HOOK, true));
    // The hound thinks first; both are ready on one tick, the tick their grace ends: they were set down on
    // one tick and stand (no hold is laid: a hold inside the grace would stop it, BUILD-57 10 (c)).
    expect(hound.id).toBeLessThan(boar.id);
    const at = bed.state.clock.tick + graceOf(bed) + 1;
    beginBeat(bed, hound.role);
    while (bed.state.clock.tick < at) bed.step();
    expect(budgetOf(bed)).toBeGreaterThan(1);
    expect(placeOf(hound)).toBe(at);
    expect(placeOf(boar)).toBe(at);
  });

  it('an elite within range is kept from it too: it has the next free place of the others, never the kept one', () => {
    const bed = makeBed();
    others(bed);
    const elite = set(bed, 'Brigand Crossbowman', 'elite', 5, near(FAN, false));
    beginBeat(bed, flankers(bed));
    const half = Math.floor(beatOf(bed) / 2);
    let turns = 0;
    expect(most(bed, half, (e) => { if (e === elite && placeOf(e) === bed.state.clock.tick) turns += 1; return true; })).toBe(budgetOf(bed) - 1);
    // Where the land has a place beside the kept one the elite had it; the kept one it never had.
    expect(turns > 0).toBe(budgetOf(bed) > 1);
    // The first tell seen (the director's note): the plain count, and the land fills.
    tell(bed);
    expect(most(bed, half - 1)).toBe(budgetOf(bed));
  });

  it('an elite of the new role\'s own body is no body of the lesson: the place is kept from it', () => {
    const bed = makeBed();
    others(bed);
    const elite = set(bed, 'Gargoyle Hound', 'elite', 1, near(CUT, true));
    expect(elite.role).toBe(flankers(bed));
    beginBeat(bed, elite.role);
    expect(most(bed, beatOf(bed) - 1)).toBe(budgetOf(bed) - 1);
  });

  it('a place in use when the beat begins is never taken back', () => {
    const bed = makeBed();
    others(bed);
    // Before any beat the others fill the land.
    let full = false;
    for (let i = 0; i < beatOf(bed) && !full; i++) {
      bed.step();
      full = holders(bed.state).length === budgetOf(bed);
    }
    expect(full).toBe(true);
    const held = holders(bed.state);
    const began = held.map((e) => placeOf(e));
    beginBeat(bed, flankers(bed));
    bed.step();
    expect(holders(bed.state)).toEqual(held);
    expect(held.map((e) => placeOf(e))).toEqual(began);
  });
});

describe('at most one active warning of the new role in the beat', () => {
  /**
   * Two bodies of one role, both ready: a role whose card lets two stand at once outside a beat. Not the Pack
   * Flanker's (its Cut-in has a lesson cap of its own) and not the Heavy Shieldbearer's (its Shove is "one
   * active" by its own card under LA6, ENEMIES-behaviours.md l.167; the lead's en33 of Dec 10, 2026).
   */
  function pair(bed: Bed): Enemy[] {
    return [set(bed, 'Boar Raider', 'regular', 0, near(HOOK, true)), set(bed, 'Boar Raider', 'regular', 2, near(HOOK, true))];
  }

  it('with no beat two of them hold places at once (the set-up bites)', () => {
    const bed = makeBed();
    const two = pair(bed);
    expect(budgetOf(bed)).toBeGreaterThanOrEqual(two.length);
    expect(most(bed, beatOf(bed) - 1, (e) => two.includes(e))).toBe(two.length);
  });

  it('in their role\'s beat never two at once, before the first tell was seen and after it; both have their turn', () => {
    const bed = makeBed();
    const two = pair(bed);
    beginBeat(bed, two[0]!.role);
    const began = new Set<number>();
    const half = Math.floor(beatOf(bed) / 2);
    const each = (): void => {
      for (const e of two) if (placeOf(e) === bed.state.clock.tick) began.add(e.id);
    };
    expect(most(bed, half, (e) => { each(); return two.includes(e); })).toBe(1);
    tell(bed);
    expect(most(bed, half - 1, (e) => { each(); return two.includes(e); })).toBe(1);
    expect(began.size).toBe(two.length);
  });

  it('a body of another role is not held by it: beside the new role\'s one warning it takes the other place', () => {
    const bed = makeBed();
    const two = pair(bed);
    const other = set(bed, 'Ogre-Knight', 'regular', 4, near(SHOVE, true));
    beginBeat(bed, two[0]!.role);
    let both = false;
    bed.step(beatOf(bed) - 1, () => {
      const held = holders(bed.state);
      expect(held.filter((e) => two.includes(e)).length).toBeLessThanOrEqual(1);
      if (held.includes(other) && held.some((e) => two.includes(e))) both = true;
    });
    expect(both).toBe(budgetOf(bed) > 1);
  });
});
