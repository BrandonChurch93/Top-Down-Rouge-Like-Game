// THE COUNT OF A SPLIT IS THE DATA'S (the stand-in of splitter.ts, childCount: "A stand-in until the data
// names the count on the body"; the data names it: `rosterChild(body)` of src/data/index, the view
// `rosterChildren`, by the body's name as the rosters write it, null for a body that leaves no child).
// game-plan/ENEMIES-behaviours.md l.340: "Two children unless the roster names three."; game-plan/BALANCE.md
// l.192: "on death splits into 2 Fodder children ..., 3 where the roster names it (`splitter_children`)".
// The rule read the roster's line for the other count beside the word "children"; it now reads the view.
// The Summoner's twin of this test is ./summoner-count.test.ts. tests/data/splitter-children-every-land.test.ts
// (the data's builder's) counts the children in play in every land against the same view.
// Not a test of the view of the field: the bed is laid at a view of 1 by name. No number of the game is
// typed here.
import { describe, expect, it } from 'vitest';
import { rosterChild, splitterChildren, views } from '../../../src/data/index';
import type { Ctx, Hazard } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { childCount, splitter } from '../../../src/sim/enemies/splitter';
import { VIEW_OF_ONE } from './driver';
import { RIDE_LIMIT_MS, makeHandBed } from './handbed';
import type { HandBed } from './handbed';

const ROLE = 'Splitter';
/** The hand's own word on a birth circle (src/sim/enemies/splitter.ts). */
const BIRTH = 'splitter.birth';

/** Every body of the rosters: its land's code, its name and the role its roster gives it. */
function bodies(ctx: Ctx): { land: string; name: string; role: string | undefined }[] {
  return ctx.data.tables.rosters.flatMap((l) => l.bodies.map((b) => ({ land: l.code, name: b.name, role: b.fields['Behaviour']?.raw })));
}

/** The same rules over a data set whose roster lines hold no words: what a rule reads from them, it reads nothing. */
function wordless(ctx: Ctx): Ctx {
  const rosters = ctx.data.tables.rosters.map((l) => ({ ...l, bodies: l.bodies.map((b) => ({ ...b, lines: {} })) }));
  const data = Object.assign(Object.create(ctx.data) as Ctx['data'], { tables: { ...ctx.data.tables, rosters } });
  return Object.assign(Object.create(ctx) as Ctx, { data });
}

/** The names the view gives the greater count (the count "where the roster names it"). */
const greater = (): string[] => views.rosterChildren.order.filter((name) => views.rosterChildren.bodies[name].count === splitterChildren(true));

const births = (bed: HandBed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === BIRTH);

describe('the children of one Split are counted by the data\'s view of the rosters (ENEMIES-behaviours.md l.340)', () => {
  it('every Splitter of the rosters is given the count the view names for it; both counts are met', () => {
    const bed = makeHandBed([splitter], undefined, VIEW_OF_ONE);
    const met = new Set<number>();
    const all = bodies(bed.ctx).filter((b) => b.role === ROLE);
    expect(all.length).toBeGreaterThan(0);
    for (const body of all) {
      const named = rosterChild(body.name);
      expect(named, body.name).not.toBeNull();
      expect(childCount(bed.ctx, bodyId(bed.data, body.land, body.name)), body.name).toBe(named!.count);
      met.add(named!.count);
    }
    expect([...met].sort((a, b) => a - b)).toEqual([splitterChildren(false), splitterChildren(true)]);
  }, RIDE_LIMIT_MS);

  it('the count is the view\'s and not the words of the roster\'s line: with every line emptied, each body the view gives the greater count still has it', () => {
    const bed = makeHandBed([splitter], undefined, VIEW_OF_ONE);
    const bare = wordless(bed.ctx);
    const names = greater();
    let asked = 0;
    for (const body of bodies(bed.ctx).filter((b) => names.includes(b.name))) {
      expect(childCount(bare, bodyId(bed.data, body.land, body.name)), body.name).toBe(splitterChildren(true));
      asked += 1;
    }
    expect(asked).toBe(names.length);
    expect(asked).toBeGreaterThan(0);
  }, RIDE_LIMIT_MS);

  it('in play too: a Splitter the view gives the greater count, killed over the emptied lines, lays that many birth circles', () => {
    const names = greater();
    let killed = 0;
    for (const body of bodies(makeHandBed([splitter], undefined, VIEW_OF_ONE).ctx).filter((b) => names.includes(b.name))) {
      const bed = makeHandBed([splitter], undefined, VIEW_OF_ONE);
      // The rider far enough that every child has its place round the corpse (the bed's field is open).
      bed.rider({ x: bed.state.view.w, y: 0 });
      const e = bed.put(body.land, body.name, 'regular', { x: 0, y: 0 });
      expect(births(bed).length).toBe(0);
      splitter.died!(bed.state, wordless(bed.ctx), e, bed.host, null);
      expect(births(bed).length, body.name).toBe(splitterChildren(true));
      killed += 1;
    }
    expect(killed).toBe(names.length);
  }, RIDE_LIMIT_MS);

  it('a body the view names no child for is given the plan\'s lesser count', () => {
    const bed = makeHandBed([splitter], undefined, VIEW_OF_ONE);
    const other = bodies(bed.ctx).find((b) => b.role !== ROLE && rosterChild(b.name) === null);
    expect(other).toBeDefined();
    expect(childCount(bed.ctx, bodyId(bed.data, other!.land, other!.name))).toBe(splitterChildren(false));
  }, RIDE_LIMIT_MS);
});
