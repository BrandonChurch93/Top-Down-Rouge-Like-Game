// THE COUNT OF A RAISE IS THE DATA'S (the stand-in of summoner.ts, castCount: "A stand-in until the data
// names the count on the body"; the data's builder's line of Dec 6, 2026, 9:55 PM MT: the data names it,
// `rosterRaise(body)` of src/data/index, by the body's name as the rosters write it, null for a body that
// raises none). game-plan/ENEMIES-behaviours.md l.366: "up to two ... unless the roster names three".
// The rule read the roster's line for the count's word before the swarm body's name; it now reads the view.
// Not a test of the view of the field: the bed is laid at a view of 1 by name. No number of the game is
// typed here.
import { describe, expect, it } from 'vitest';
import { rosterRaise, summonerRaiseCount, views } from '../../../src/data/index';
import type { Ctx } from '../../../src/sim/contract/index';
import { castCount, summoner, summonerCard } from '../../../src/sim/enemies/summoner';
import { VIEW_OF_ONE } from './driver';
import { RIDE_LIMIT_MS, makeHandBed } from './handbed';

const RAISE = 'Raise, Summoner';
const ROLE = 'Summoner';

/** Every body of the rosters with the Summoner's role: its land's code and its name. */
function summoners(ctx: Ctx): { land: string; name: string }[] {
  return ctx.data.tables.rosters.flatMap((l) => l.bodies.filter((b) => b.fields['Behaviour']?.raw === ROLE).map((b) => ({ land: l.code, name: b.name })));
}

/** The same rules over a data set whose roster lines hold no words: what a rule reads from them, it reads nothing. */
function wordless(ctx: Ctx): Ctx {
  const rosters = ctx.data.tables.rosters.map((l) => ({ ...l, bodies: l.bodies.map((b) => ({ ...b, lines: {} })) }));
  const data = Object.assign(Object.create(ctx.data) as Ctx['data'], { tables: { ...ctx.data.tables, rosters } });
  return Object.assign(Object.create(ctx) as Ctx, { data });
}

describe('the bodies of one Raise are counted by the data\'s view of the rosters (ENEMIES-behaviours.md l.366)', () => {
  it('every Summoner of the rosters that plays Raise casts the count the view names for it, the lesser count where it names none; both counts are met', () => {
    const bed = makeHandBed([summoner], undefined, VIEW_OF_ONE);
    const met = new Set<number>();
    let played = 0;
    for (const body of summoners(bed.ctx)) {
      const e = bed.put(body.land, body.name, 'regular', { x: 0, y: 0 });
      if (summonerCard(bed.ctx, e) !== RAISE) continue;
      const count = rosterRaise(body.name)?.count ?? summonerRaiseCount(false);
      expect(castCount(bed.ctx, e, RAISE), body.name).toBe(count);
      met.add(count);
      played += 1;
    }
    expect(played).toBeGreaterThan(0);
    expect([...met].sort((a, b) => a - b)).toEqual([summonerRaiseCount(false), summonerRaiseCount(true)]);
  }, RIDE_LIMIT_MS);

  it('the count is the view\'s and not the words of the roster\'s line: with every line emptied, each body the view gives the greater count still casts it', () => {
    const bed = makeHandBed([summoner], undefined, VIEW_OF_ONE);
    const bare = wordless(bed.ctx);
    const greater = views.rosterRaises.order.filter((name) => views.rosterRaises.bodies[name].named);
    let asked = 0;
    for (const body of summoners(bed.ctx).filter((b) => (greater as readonly string[]).includes(b.name))) {
      const e = bed.put(body.land, body.name, 'regular', { x: 0, y: 0 });
      if (summonerCard(bed.ctx, e) !== RAISE) continue;
      expect(rosterRaise(body.name)!.count, body.name).toBe(summonerRaiseCount(true));
      expect(castCount(bare, e, RAISE), body.name).toBe(summonerRaiseCount(true));
      asked += 1;
    }
    expect(asked).toBeGreaterThan(0);
  }, RIDE_LIMIT_MS);
});
