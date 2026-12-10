// "Same cap": an elite's card of the three own behaviours takes its regular card's cap (the enemies' builder's
// lend of Dec 10, 2026, 9:58 AM MT: "the elites' cards say 'same cap' ... and capOf in src/sim/enemies/index.ts
// gives an elite the land's WarningBudget alone ... a test file only").
//   game-plan/ENEMIES-behaviours.md l.92, Raking Pair, elite Swarmer: "Hook's front-facing range at most
//     0.85 L, clear feet and same cap", the Hook's being l.80: "At most two Swarmer Hooks in progress; at most
//     three from LA6 onward, subject to `WarningBudget`".
//   l.141, Crossing Pair, elite Pack Flanker: "Cut-in's 0.70 to 1.60 L range, assigned half and cap", the
//     Cut-in's being l.129: "two active Cut-ins, one if this is the first lesson beat".
//   l.179, Braced Shove, elite Heavy Shieldbearer: "Same cap as Shield Shove", the Shield Shove's being l.167:
//     "one active, with a second allowed from LA6 onward only on a different rider approach angle".
//   l.38: "Each behaviour has a cap in its section. Also use `WarningBudget` by land below."
// What is held, on every land the data gives a WarningBudget: with one body more than the land has places
// stood ready round the rider, each on a bearing of its own, never more of the elite's card under way at once
// than of the regular's card in the same places; and, where the data holds the regular's cap as a number (the
// Hook's, the Cut-in's), never more than that number. The Shield Shove's cap is no number of the data on main
// 57b00891 (its "one active" is a word): the Braced Shove is held to the Shield Shove as the module plays it.
// The beds hold no director: no lesson beat runs (lessonOf is null), the Cut-in's cap is its first.
// Not held here, the plan not settling it: whether an elite's card and its regular's share ONE count (a Hook
// and a Raking Pair under way together); each ride here holds bodies of one form alone, where both readings
// ask the same.
// Every expected number is read from the data.
import { describe, expect, it } from 'vitest';
import { levels, proseNumber, proseNumbers } from '../../../src/data/index';
import type { Enemy, LevelId, State, Vec } from '../../../src/sim/contract/index';
import { bodyId, warningBudget } from '../../../src/sim/enemies/index';
import { mine } from '../director/driver';
import { RIDE_LIMIT_MS, cardOf, makeBed, nearOf, toItsSide } from './driver';
import type { Bed } from './driver';

/** Eight bearings round the rider, each its own: the test's own geometry. */
const D = Math.SQRT1_2;
const WAYS: readonly Vec[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }, { x: D, y: D }, { x: -D, y: D }, { x: -D, y: -D }, { x: D, y: -D }];

/** The first level of every land the data holds, as its id. */
const FIRST_LEVELS: readonly { land: number; id: LevelId }[] = levels.map((l) => ({ land: l.number, id: `LA${l.number}.${l.levels[0]!.level}` as LevelId }));

/** The Hook's cap on a land (l.80), from the data's two views of it: [the count, the land it holds from] over the first. */
function hookCapOf(land: number): number {
  const [count, fromLand] = proseNumbers('swarmer_hooks_in_progress_max_from_land');
  return land >= fromLand! ? count! : proseNumber('swarmer_hooks_in_progress_max');
}
/** The Cut-in's cap outside a lesson beat (l.129): the first of the view's two. */
const cutInCapOf = (): number => proseNumbers('cut_ins_active_max')[0]!;

/**
 * The attacks under way, from the state alone and by no word of the count (as tests/sim/enemies/budget.test.ts
 * reads them): a body whose card stands in its tell or its strike, or that owns a hazard that can still hurt.
 */
function underWay(state: State): Enemy[] {
  const hurting = new Set<number>();
  for (const h of state.hazards) {
    if (h.owner !== 'enemies' || (h.phase !== 'tell' && h.phase !== 'live')) continue;
    if (h.effect === undefined && h.own['effect'] !== 'none') hurting.add(h.ownerId);
  }
  return mine(state).filter((e) => e.ai['lane'] !== 1 && (e.ai['st'] === 'tell' || e.ai['st'] === 'strike' || hurting.has(e.id)));
}

/** One body more than the land has places, each on a bearing of its own at the distance its card starts from, where it stands. */
function ready(bed: Bed, name: string, form: 'regular' | 'elite', card: string): Enemy[] {
  const n = warningBudget(bed.state.meta.level.land) + 1;
  expect(n, 'a bearing for each body').toBeLessThanOrEqual(WAYS.length);
  const d = nearOf(cardOf(card));
  const rider = bed.state.rider.pos;
  const out: Enemy[] = [];
  for (let i = 0; i < n; i++) {
    const w = WAYS[i]!;
    const e = toItsSide(bed, bed.put(bodyId(bed.data, 'LA1', name), form, { x: rider.x + w.x * d, y: rider.y + w.y * d }));
    e.slowMult = 0;
    out.push(e);
  }
  return out;
}

/** The most attacks under way at once on a ride of one form's bodies, to the tick every body has begun its card and none is under way; bound: the level's length. */
function mostAtOnce(level: LevelId, name: string, form: 'regular' | 'elite', card: string): { most: number; began: number; bodies: number } {
  const bed = makeBed(undefined, undefined, level);
  const bodies = ready(bed, name, form, card);
  let most = 0;
  let left = bed.ctx.ticks(bed.data.level(level).lengthS);
  while (left-- > 0) {
    bed.step();
    const way = underWay(bed.state).length;
    most = Math.max(most, way);
    if (way === 0 && bodies.every((e) => e.ai['began'] !== undefined)) break;
  }
  return { most, began: bodies.filter((e) => e.ai['began'] !== undefined).length, bodies: bodies.length };
}

const CARDS = [
  { name: 'Boar Raider', regular: 'Hook', elite: 'Raking Pair', cap: (land: number): number | null => hookCapOf(land) },
  { name: 'Gargoyle Hound', regular: 'Cut-in', elite: 'Crossing Pair', cap: (): number | null => cutInCapOf() },
  { name: 'Ogre-Knight', regular: 'Shield Shove', elite: 'Braced Shove', cap: (): number | null => null },
] as const;

describe('an elite\'s card takes its regular card\'s cap (ENEMIES-behaviours.md l.92, l.141, l.179)', () => {
  it('the data gives a land whose WarningBudget is over the Hook\'s cap and one over the Cut-in\'s: the places where the two caps part', () => {
    expect(FIRST_LEVELS.filter((l) => warningBudget(l.land) > hookCapOf(l.land)).length).toBeGreaterThan(0);
    expect(FIRST_LEVELS.filter((l) => warningBudget(l.land) > cutInCapOf()).length).toBeGreaterThan(0);
  });

  describe.each(CARDS)('$elite, the elite of $regular ($name)', ({ name, regular, elite, cap }) => {
    it.each(FIRST_LEVELS)('land $land ($id): never more of the elite\'s card under way at once than of the regular\'s, nor than the regular\'s cap', ({ land, id }) => {
      const r = mostAtOnce(id, name, 'regular', regular);
      const e = mostAtOnce(id, name, 'elite', elite);
      // Every body of both rides had its turn: no ride is short of bodies that start.
      expect(r.began, 'regulars that began').toBe(r.bodies);
      expect(e.began, 'elites that began').toBe(e.bodies);
      expect(e.most, 'elites under way at once').toBeGreaterThan(0);
      const most = cap(land);
      if (most !== null) {
        // The regular's ride reaches its cap and no more: the scene is one in which the cap binds.
        expect(r.most, `${regular}s under way at once on land ${land}`).toBe(Math.min(most, warningBudget(land)));
        expect(e.most, `${elite}s under way at once on land ${land}, the regular's cap ${most}`).toBeLessThanOrEqual(most);
      }
      expect(e.most, `${elite}s under way at once on land ${land}, ${regular}s ${r.most}`).toBeLessThanOrEqual(r.most);
    }, RIDE_LIMIT_MS);
  });
});
