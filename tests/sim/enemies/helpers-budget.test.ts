// A BOSS'S HELPERS UNDER THE LAND'S COUNT OF WARNINGS (row O748 of work/OWED.md; the enemies' builder's YES of
// Dec 10, 2026, 6:36 AM MT: "tests alone, ONE new file lent by name: tests/sim/enemies/helpers-budget.test.ts,
// on my driver unchanged, base main 57b00891").
//
// THE ASK (the manager's BUILD-32, 1 (f), as the row holds it): "what is built for a boss's helpers, who play
// their own cards (ENEMIES-bosses.md l.110 `Helpers use their regular moves and tells`): do their attacks take
// places." THE ANSWER, the enemies' builder's (ENEMIES 22, as the row holds it): "MEASURED by a scratch ride
// (not kept) on this code: four helpers (form `helper`, Boar Raider) beside the rider held at most 2 places at
// once with LA1's WarningBudget of 2"; "So a boss's helpers' attacks DO take places of the land's ceiling
// today". The ride was not kept: this file keeps it. The count itself, of the waves' bodies, of the second
// hand's and of an event's, is tests/sim/enemies/budget.test.ts's; what stands here is asked of bodies of the
// form `helper` alone and of helpers beside the waves' bodies.
//
// A HELPER IS MADE AS THE BOSS MAKES IT (src/sim/boss/index.ts, `helperOn`, the one door of the giant's Warcry
// and of every role's and lord's call): `enemies.spawn` with the form `helper`, no health of its own named and
// no slot, of the land's body whose `Behaviour` in the roster is the word the fight asks. The bed's `put` is
// that call. PICK (the place of the count reads no health): the strength a helper is born with is the bed's
// own, where the boss gives the growth of the clock, the level and the land.
// WHICH BODIES: the regulars the land's giants are made of, by the fights' rows of the land's levels (`giantOf`,
// its first word, a behaviour of the roster by that word). The first of them is the kind the giant of the
// bed's own level calls at its Warcry (ENEMIES-bosses.md l.105 to l.108; src/sim/boss/index.ts `callHelpers`),
// the enemies' builder's own measure; the others are asked so that the count stands for more behaviours than
// one. Which fight calls which behaviour is the bosses' (their kits) and is not read here: this file stands on
// the enemies' module alone, which is told the form and no caller.
//
// No number of the game is typed here: the land's places, the Swarmers' cap, the distances and the level's
// length are read by the data's readers; the bodies and their cards are found in the data by the fights' rows.
import { describe, expect, it } from 'vitest';
import { enemyCards } from '../../../src/data/index';
import type { EnemyCard } from '../../../src/data/index';
import type { DataId, Enemy, State, Vec } from '../../../src/sim/contract/index';
import { bodyId, hookCap, warningBudget } from '../../../src/sim/enemies/index';
import { elites } from '../../../src/sim/enemies/elites/index';
import { handOf } from '../../../src/sim/enemies/hands';
import { mine } from '../director/driver';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, makeBed, nearOf, toItsSide } from './driver';
import type { Bed } from './driver';

/** This file's own time limit: each test rides the enemies' two steps on the real module, tick by tick. */
const HELPERS_LIMIT_MS = RIDE_LIMIT_MS;

/** Eight ways round the rider: the test's own geometry, no number of the game. */
const D = Math.SQRT1_2;
const WAYS: Vec[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }, { x: D, y: D }, { x: -D, y: D }, { x: -D, y: -D }, { x: D, y: -D }];

// The three readers below are tests/sim/enemies/budget.test.ts's own, word for word (that file exports none):
// a place is read from the body's bag, an attack under way from the state alone and by no word of the count.
const placeOf = (e: Enemy): number | undefined => e.ai['place'] as number | undefined;
const byStage = (e: Enemy): boolean => elites.places !== true && handOf(e) === elites;
/** The bodies that hold a counted place of the land. */
const holders = (state: State): Enemy[] => mine(state).filter((e) => (placeOf(e) !== undefined && e.ai['off'] !== 1) || (byStage(e) && e.ai['st'] !== 'move'));
/** The attacks under way: a body whose card stands in its tell or its strike, or that owns a hazard that can still hurt. */
function underWay(state: State): Enemy[] {
  const hurting = new Set<number>();
  for (const h of state.hazards) {
    if (h.owner !== 'enemies' || (h.phase !== 'tell' && h.phase !== 'live')) continue;
    if (h.effect === undefined && h.own['effect'] !== 'none') hurting.add(h.ownerId);
  }
  return mine(state).filter((e) => e.ai['lane'] !== 1 && (e.ai['st'] === 'tell' || e.ai['st'] === 'strike' || hurting.has(e.id)));
}

const budgetOf = (bed: Bed): number => warningBudget(bed.state.meta.level.land);
const levelTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.level(bed.state.meta.start.level).lengthS);

/** A kind of helper a giant of the bed's land calls: the land's body of the behaviour, and that behaviour's own card. */
interface Kind { behaviour: string; name: string; body: DataId; card: EnemyCard }

/**
 * The kinds of helpers this file rides, by the data: every fight of every level of the bed's land whose row
 * names what it is the giant of, the first word of that row, the roster's body whose `Behaviour` is that word
 * (as `helperOn` finds a helper's body) and the card whose heading names the behaviour alone after its comma
 * (the regular's card: an elite's and a giant's name more). `other`: a row's first word that is no behaviour
 * of the roster by that spelling (the bosses pair such a word with the roster's for their own use,
 * src/sim/boss/kit.ts); no helper is asked by it here.
 */
function kindsOf(bed: Bed): { kinds: Kind[]; other: string[] } {
  const land = bed.state.meta.level.land;
  const tables = bed.data.tables;
  const roster = tables.rosters.find((l) => l.number === land)!;
  const code = bed.data.level(bed.state.meta.start.level).landCode;
  const kinds: Kind[] = [];
  const other: string[] = [];
  for (const level of tables.levels.find((l) => l.number === land)!.levels) {
    for (const fight of bed.data.level(`${code}.${level.level}` as typeof bed.state.meta.start.level).fights) {
      const behaviour = fight.row.giantOf?.[0];
      if (behaviour === undefined || kinds.some((k) => k.behaviour === behaviour) || other.includes(behaviour)) continue;
      const body = roster.bodies.find((b) => b.fields['Behaviour']?.raw === behaviour);
      const card = enemyCards.find((c) => c.heading.split(',')[1]?.trim() === behaviour);
      if (body === undefined || card === undefined) { other.push(behaviour); continue; }
      kinds.push({ behaviour, name: body.name, body: bodyId(bed.data, code, body.name), card });
    }
  }
  return { kinds, other };
}

/** A helper of a kind set down on one of the eight ways, at the distance of its card, where it stands. */
function helper(bed: Bed, kind: Kind, way: number): Enemy {
  const rider = bed.state.rider.pos;
  const w = WAYS[way % WAYS.length]!;
  const d = nearOf(kind.card);
  const e = toItsSide(bed, bed.put(kind.body, 'helper', { x: rider.x + w.x * d, y: rider.y + w.y * d }));
  e.slowMult = 0;
  return e;
}

/** A body of the waves of the same kind, set down as the helper is. */
function regular(bed: Bed, kind: Kind, way: number): Enemy {
  const rider = bed.state.rider.pos;
  const w = WAYS[way % WAYS.length]!;
  const d = nearOf(kind.card);
  const e = toItsSide(bed, bed.put(kind.body, 'regular', { x: rider.x + w.x * d, y: rider.y + w.y * d }));
  e.slowMult = 0;
  return e;
}

/** The kinds of the bed's land, read once: the names of the tests below. */
const FOUND = kindsOf(makeBed(undefined, VIEW_OF_ONE));

describe('the helpers this file rides, by the data', () => {
  it('the kind the giant of the bed\'s own level calls at its Warcry is the first of them, and each is made in the form the boss gives', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const { kinds, other } = kindsOf(bed);
    console.log(`[helpers-budget] land ${bed.state.meta.level.land}: places ${budgetOf(bed)}; helpers ridden: ${kinds.map((k) => `${k.name} (${k.behaviour}; "${k.card.heading}")`).join(', ')}; a row's first word that is no behaviour of the roster by that spelling, not ridden: ${other.length === 0 ? 'none' : other.join(', ')}`);
    const giant = bed.data.level(bed.state.meta.start.level).fights.find((f) => f.row.giantOf !== undefined);
    expect(giant, 'the bed\'s own level holds a giant').toBeDefined();
    expect(kinds[0]?.behaviour).toBe(giant!.row.giantOf![0]);
    // The body is made in the form the boss gives it, is the enemies' own and plays its behaviour's cards.
    for (const kind of kinds) {
      const e = helper(bed, kind, 0);
      expect([e.form, e.owner, e.role]).toEqual(['helper', 'enemies', kind.behaviour]);
    }
  }, HELPERS_LIMIT_MS);
});

describe('a boss\'s helpers take places of the land\'s count of warnings', () => {
  it.each(FOUND.kinds.map((k) => [k.name, k] as const))('more helpers ready than the land has places (%s): never more attacks under way than the places, each under way holds one, and every helper has its turn', (_name, kind) => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const budget = budgetOf(bed);
    const helpers: Enemy[] = [];
    // As many again as the land has places: the enemies' builder's own measure (four for the first land's two).
    for (let i = 0; i < budget + budget; i++) helpers.push(helper(bed, kind, i));
    expect(helpers.length).toBeGreaterThan(budget);
    for (const e of helpers) expect(e.form).toBe('helper');
    let most = 0;
    let left = levelTicks(bed);
    while (left-- > 0 && !helpers.every((e) => e.ai['began'] !== undefined)) {
      bed.step();
      const held = holders(bed.state);
      const way = underWay(bed.state);
      expect(held.length, `places held at tick ${bed.state.clock.tick}`).toBeLessThanOrEqual(budget);
      expect(way.length, `attacks under way at tick ${bed.state.clock.tick}`).toBeLessThanOrEqual(budget);
      // A helper's attack under way holds a place: it is inside the count, not beside it.
      for (const e of way) expect(held, `helper ${e.id} at tick ${bed.state.clock.tick}`).toContain(e);
      // The Swarmers' own cap stands beside the land's count for a helper as for a body of the waves.
      expect(way.filter((e) => e.role === 'Swarmer').length).toBeLessThanOrEqual(hookCap(bed.state.meta.level.land));
      most = Math.max(most, held.length);
    }
    console.log(`[helpers-budget] ${helpers.length} helpers (${kind.name}), places ${budget}: most held at once ${most}; all began by tick ${bed.state.clock.tick}`);
    // Every helper had its turn and the places were all in use: they went round.
    expect(helpers.filter((e) => e.ai['began'] === undefined)).toEqual([]);
    expect(most).toBe(budget);
  }, HELPERS_LIMIT_MS);

  it.each(FOUND.kinds.map((k) => [k.name, k] as const))('helpers beside the waves\' bodies (%s): one count for both, a helper\'s place is a place fewer for the waves', (_name, kind) => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const budget = budgetOf(bed);
    // As many helpers as the land has places, and as many bodies of the waves, each of the helpers' own kinds in turn.
    const helpers: Enemy[] = [];
    const waves: Enemy[] = [];
    for (let i = 0; i < budget; i++) helpers.push(helper(bed, kind, i + i));
    for (let i = 0; i < budget; i++) waves.push(regular(bed, FOUND.kinds[i % FOUND.kinds.length]!, i + i + 1));
    const all = [...helpers, ...waves];
    let most = 0;
    let shared = 0;
    let left = levelTicks(bed);
    while (left-- > 0 && !all.every((e) => e.ai['began'] !== undefined)) {
      bed.step();
      const held = holders(bed.state);
      const way = underWay(bed.state);
      expect(held.length, `places held at tick ${bed.state.clock.tick}`).toBeLessThanOrEqual(budget);
      expect(way.length, `attacks under way at tick ${bed.state.clock.tick}`).toBeLessThanOrEqual(budget);
      for (const e of way) expect(held, `body ${e.id} (${e.form}) at tick ${bed.state.clock.tick}`).toContain(e);
      most = Math.max(most, held.length);
      // A tick on which the places are all in use and a helper holds one of them: a body of the waves that is
      // ready has none, though it would have had it without the helper.
      if (held.length === budget && held.some((e) => e.form === 'helper') && held.some((e) => e.form === 'regular')) shared += 1;
    }
    console.log(`[helpers-budget] ${helpers.length} helpers (${kind.name}) beside ${waves.length} of the waves, places ${budget}: most held at once ${most}; ticks with the places full between a helper and a body of the waves ${shared}; all began by tick ${bed.state.clock.tick}`);
    expect(all.filter((e) => e.ai['began'] === undefined)).toEqual([]);
    expect(most).toBe(budget);
    // Where the land has more places than one, a helper and a body of the waves shared them.
    if (budget > 1) expect(shared).toBeGreaterThan(0);
  }, HELPERS_LIMIT_MS);
});
