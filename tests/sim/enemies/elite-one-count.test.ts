// ONE COUNT: an elite's card of the three own behaviours stands under its regular card's cap TOGETHER with
// the regulars (the PICK of src/sim/enemies/index.ts, capCard, on game-plan/ENEMIES-behaviours.md l.92, Raking
// Pair: "clear feet and same cap"; l.141, Crossing Pair: "assigned half and cap"; l.179, Braced Shove: "Same
// cap as Shield Shove"). The weapons' helper's tests/sim/enemies/elite-same-cap.test.ts holds the cap for
// bodies of one form alone; this file holds the two forms in one ride: as many regulars as the card's cap
// and one elite beside them, each ready on a bearing of its own, and never more of the two cards under way
// at once than the cap. Each role rides the first land that has a place more than the cap, so that the
// land's WarningBudget is not what binds.
// No number of the game is typed: the caps are the data's (the Shove's its card's own sentence), the bodies
// the rosters' by their behaviour.
import { describe, expect, it } from 'vitest';
import { levels, proseNumber, proseNumbers } from '../../../src/data/index';
import { levelId } from '../../../src/sim/contract/index';
import type { DataId, Enemy, State } from '../../../src/sim/contract/index';
import { bodyId, warningBudget } from '../../../src/sim/enemies/index';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, cardOf, makeBed, nearOf, toItsSide } from './driver';

/** The count words of the plan's sentences: a reading aid, no number of the game. */
const COUNTS = ['zero', 'one', 'two', 'three'];
const TURN = 2 * Math.PI;

/** The Hook's cap on a land (l.80): [the count, the land it holds from] over the first. */
function hookCapOf(land: number): number {
  const [count, fromLand] = proseNumbers('swarmer_hooks_in_progress_max_from_land');
  return land >= fromLand! ? count! : proseNumber('swarmer_hooks_in_progress_max');
}
/** The Shove's cap under its later land (l.167, "one active, with a second allowed from LA6 onward"), and that land. */
const SHOVE = /(\w+) active, with a \w+ allowed from LA(\d+) onward/.exec(cardOf('Shield Shove').fields['When']!.raw);
const shoveCapOf = (land: number): number | null => (land < Number(SHOVE?.[2]) ? COUNTS.indexOf(SHOVE?.[1] ?? '') : null);

const ROLES = [
  { role: 'Swarmer', regular: 'Hook', elite: 'Raking Pair', cap: (land: number): number | null => hookCapOf(land) },
  { role: 'Pack Flanker', regular: 'Cut-in', elite: 'Crossing Pair', cap: (): number | null => proseNumbers('cut_ins_active_max')[0]! },
  // The Shove from its later land on asks the approach as well (shove-cap.test.ts): held here under that land alone.
  { role: 'Heavy Shieldbearer', regular: 'Shield Shove', elite: 'Braced Shove', cap: (land: number): number | null => shoveCapOf(land) },
] as const;

const probe = makeBed();

/** The first land with a place more than the role's cap and a body of the role: the land, the cap, the body. */
function landOf(r: (typeof ROLES)[number]): { land: number; cap: number; body: DataId } {
  for (const l of probe.data.tables.rosters) {
    const cap = r.cap(l.number);
    const b = l.bodies.find((x) => x.fields['Behaviour']?.raw === r.role);
    if (cap !== null && cap > 0 && b && warningBudget(l.number) > cap) return { land: l.number, cap, body: bodyId(probe.data, l.code, b.name) };
  }
  throw new Error(`no land has a place more than the cap of ${r.regular}`);
}

/** The bodies under way: a card in its tell or its strike, or a hazard of the body's that can still hurt (as budget.test.ts reads them). */
function underWay(state: State, of: readonly Enemy[]): number {
  const hurting = new Set<number>();
  for (const h of state.hazards) {
    if (h.owner !== 'enemies' || (h.phase !== 'tell' && h.phase !== 'live')) continue;
    if (h.effect === undefined && h.own['effect'] !== 'none') hurting.add(h.ownerId);
  }
  return of.filter((e) => !e.gone && (e.ai['st'] === 'tell' || e.ai['st'] === 'strike' || hurting.has(e.id))).length;
}

describe('an elite\'s card and its regular\'s card stand under ONE count (ENEMIES-behaviours.md l.92, l.141, l.179: "same cap")', () => {
  it.each(ROLES)('$elite beside $regular: as many regulars as the cap and one elite, never more of the two under way at once than the cap; every body has its turn', (r) => {
    const { land, cap, body } = landOf(r);
    const row = levels.find((l) => l.number === land)!.levels[0]!;
    const bed = makeBed(undefined, VIEW_OF_ONE, levelId({ land, level: row.level }));
    const rider = bed.state.rider.pos;
    const n = cap + 1;
    const bodies: Enemy[] = [];
    for (let i = 0; i < n; i++) {
      const elite = i === cap;
      const d = nearOf(cardOf(elite ? r.elite : r.regular));
      const a = (TURN * i) / n;
      const e = toItsSide(bed, bed.put(body, elite ? 'elite' : 'regular', { x: rider.x + Math.cos(a) * d, y: rider.y + Math.sin(a) * d }));
      e.slowMult = 0;
      bodies.push(e);
    }
    let most = 0;
    // Bound: the level's length.
    let left = bed.ctx.ticks(bed.data.level(bed.state.meta.start.level).lengthS);
    while (left-- > 0) {
      bed.step();
      const way = underWay(bed.state, bodies);
      most = Math.max(most, way);
      if (way === 0 && bodies.every((e) => e.ai['began'] !== undefined)) break;
    }
    expect(bodies.filter((e) => e.ai['began'] !== undefined).length, 'bodies that began').toBe(n);
    expect(most, `${r.regular}s and ${r.elite}s under way at once on land ${land}`).toBe(cap);
  }, RIDE_LIMIT_MS);
});
