// ROW O1949: A KNIGHT WHO MISSES NOTHING LEAVES THE ROAST HAUNCH LYING.
//
// The plan: game-plan/GAME-PLAN-systems.md l.132, "Pickups stay on the ground until taken; they never time
// out, so a heal can be saved for later (D12)"; game-plan/BALANCE-build.md l.122, "Roast Haunch | `food_heal`
// ... HP of missing health, not a percent".
// The ruling, the lead's and not a pick (his word to the keeper of Dec 11, 2026, 8:00 AM MT, as the keeper's
// list holds it at rev 298, row O1949): "RULED YES on the plans own line ...: a knight who misses nothing
// leaves the Roast Haunch lying; the field builders, a failing test first; a MOVER".
// As built before it, the haunch was taken at his touch whatever his health, and a whole knight's haunch was
// gone for nothing (the data's builder's find, tests/data/food-in-play.test.ts).
//
// No number of the game is typed here: the heal, the limit and the touch are the data's; his health is the
// fixture's knight's own.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent } from '../../../src/sim/contract/index';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { LINE, PICKUP, field } from '../../../src/sim/field/index';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const NONE = 0;
const TWO = 2;
const HEAL = settingNumber('food_heal');
const CAP = settingNumber('food_field_cap');
const TOUCH = settingNumber('pickup_collect_radius_L');
/** As long as the plan's wait between two foods: a haunch left lies at least till the next is due. */
const WAIT = ticksOf(settingNumber('food_every_s'));

/** A haunch laid at a step from his feet, inside his touch: `part` of the touch along x. */
function haunch(f: FieldFixture, part = NONE): void {
  const here = f.state.rider.pos;
  field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: here.x + TOUCH * part, y: here.y }, pickup: PICKUP.food, amount: HEAL });
}
const foods = (f: FieldFixture) => f.state.field.pickups.filter((p) => p.kind === PICKUP.food);
/** He misses so much health: set on the knight as a hit would leave him. */
function misses(f: FieldFixture, missing: number): void {
  f.state.rider.hp = f.state.rider.maxHp - missing;
}
/** The events of the food since the last asking: what a screen and a sound hear of it. */
function told(f: FieldFixture): { taken: SimEvent[]; healed: number[] } {
  const events = f.ctx.takeEvents();
  return {
    taken: events.filter((e) => e.type === 'pickupCollected' && e.kind === PICKUP.food),
    healed: events.flatMap((e) => (e.type === 'riderHealed' && e.source === PICKUP.food ? [e.amount] : [])),
  };
}

describe('a knight who misses nothing leaves the Roast Haunch lying (GAME-PLAN-systems.md l.132; BALANCE-build.md l.122; row O1949)', () => {
  it('(1) whole, he stands on a haunch for the wait between two foods: it lies where it lay, the same thing, and nothing is told taken or healed', () => {
    const f = fieldFixture();
    haunch(f);
    f.ctx.takeEvents();
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp);
    const before = JSON.stringify(f.state.field.pickups);
    expect(foods(f)).toHaveLength(1);
    tick(f, WAIT);
    expect(JSON.stringify(f.state.field.pickups)).toBe(before);
    expect(told(f)).toEqual({ taken: [], healed: [] });
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp);
  });

  it('(2) the haunch he left is his on the tick he misses health: taken once, told once, with food_heal given back', () => {
    const f = fieldFixture();
    haunch(f);
    tick(f, WAIT);
    f.ctx.takeEvents();
    misses(f, HEAL + HEAL);
    const hp = f.state.rider.hp;
    tick(f);
    expect(foods(f)).toEqual([]);
    expect(told(f)).toMatchObject({ taken: [{ kind: PICKUP.food, amount: HEAL }], healed: [HEAL] });
    expect(f.state.rider.hp).toBe(hp + HEAL);
  });

  it('(3) one who misses less than food_heal takes it and is whole: it gives what he misses and no more', () => {
    const f = fieldFixture();
    haunch(f);
    const missing = HEAL / TWO;
    misses(f, missing);
    f.ctx.takeEvents();
    tick(f);
    expect(foods(f)).toEqual([]);
    expect(told(f).healed).toEqual([missing]);
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp);
  });

  it('(4) two haunches in his touch and less than food_heal missing: the older is his, the newer lies, on that tick and after', () => {
    const f = fieldFixture();
    haunch(f);
    haunch(f, 1 / TWO);
    const [older, newer] = foods(f);
    expect(older!.id).toBeLessThan(newer!.id);
    misses(f, HEAL / TWO);
    f.ctx.takeEvents();
    tick(f);
    expect(foods(f)).toEqual([newer]);
    expect(told(f)).toMatchObject({ taken: [{ kind: PICKUP.food }], healed: [HEAL / TWO] });
    tick(f, WAIT);
    expect(foods(f)).toEqual([newer]);
    expect(told(f)).toEqual({ taken: [], healed: [] });
  });

  it('(5) two haunches in his touch and more than food_heal missing: both are his on the one tick', () => {
    const f = fieldFixture();
    haunch(f);
    haunch(f, 1 / TWO);
    misses(f, HEAL + HEAL / TWO);
    f.ctx.takeEvents();
    tick(f);
    expect(foods(f)).toEqual([]);
    expect(told(f).healed).toEqual([HEAL, HEAL / TWO]);
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp);
  });

  it('(6) whole, he takes all else in his touch as before: a gem, a coin, the Horn, the Keg and the Phial are his, the haunch alone lies', () => {
    const f = fieldFixture();
    const here = f.state.rider.pos;
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: here.x, y: here.y }, xp: settingNumber('xp_fodder') });
    field.place(f.state, f.ctx, { kind: 'coin', pos: { x: here.x, y: here.y }, gold: settingNumber('coin'), line: LINE.coin });
    for (const kind of [PICKUP.horn, PICKUP.food, PICKUP.keg, PICKUP.phial]) field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: here.x, y: here.y }, pickup: kind, amount: kind === PICKUP.food ? HEAL : NONE });
    const lay = foods(f);
    f.ctx.takeEvents();
    tick(f);
    expect(f.state.field.pickups).toEqual(lay);
    expect(f.state.field.gems).toEqual([]);
    expect(f.state.field.coins).toEqual([]);
    expect(f.xp).toEqual([{ amount: settingNumber('xp_fodder'), source: 'gem' }]);
    expect(f.state.gold.lines[LINE.coin]).toBeGreaterThan(NONE);
    const kinds = f.ctx.takeEvents().flatMap((e) => (e.type === 'pickupCollected' ? [e.kind] : []));
    expect([...kinds].sort()).toEqual(['gem', LINE.coin, PICKUP.horn, PICKUP.keg, PICKUP.phial].sort());
  });

  it('(7) the haunches he left keep their order in the list and their place under food_field_cap: the limit stays full and one more is not laid', () => {
    const f = fieldFixture();
    for (let i = NONE; i < CAP; i++) haunch(f, i / CAP);
    const lay = JSON.stringify(f.state.field.pickups);
    expect(foods(f)).toHaveLength(CAP);
    tick(f, WAIT);
    expect(JSON.stringify(f.state.field.pickups)).toBe(lay);
    haunch(f);
    expect(JSON.stringify(f.state.field.pickups)).toBe(lay);
  });

  it('(8) a save between leaving it and taking it keeps the haunch: the copy\'s knight, hurt, takes it as the first would', () => {
    const f = fieldFixture();
    haunch(f);
    tick(f, WAIT);
    const kept = JSON.stringify(f.state);
    const g = fieldFixture();
    Object.assign(g.state, JSON.parse(kept));
    for (const one of [f, g]) {
      misses(one, HEAL);
      one.ctx.takeEvents();
      tick(one);
      expect(foods(one)).toEqual([]);
      expect(told(one).healed).toEqual([HEAL]);
      expect(one.state.rider.hp).toBe(one.state.rider.maxHp);
    }
    expect(JSON.stringify(g.state)).toBe(JSON.stringify(f.state));
  });

  it('(9) one who misses less than one point of health misses something: the haunch is his and gives him that', () => {
    const f = fieldFixture();
    haunch(f);
    const missing = 1 / TWO;
    misses(f, missing);
    f.ctx.takeEvents();
    tick(f);
    expect(foods(f)).toEqual([]);
    expect(told(f)).toMatchObject({ taken: [{ kind: PICKUP.food }], healed: [missing] });
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp);
  });

  it.each([['newer than every haunch', false], ['older than every haunch', true]] as const)('(10) whole, on a full limit of haunches and a Keg %s: the haunches hold their places under food_field_cap through the Keg\'s work, and a carrier of food it fells lays none', (_said, kegFirst) => {
    const f = fieldFixture({}, { enemies });
    const { x: cx, y: cy, w } = f.state.view;
    // A regular in the view and far from his touch, marked to carry food as the field marks one (its own
    // bag, read as tests/sim/field/first-ten.test.ts reads it).
    const body = enemies.spawn(f.state, f.ctx, { body: bodyId(f.ctx.data, 'LA1', 'Brigand Crossbowman'), form: 'regular', pos: { x: cx + w / TWO / TWO, y: cy }, hpMult: 1, hp: null, slot: -1 });
    const carriers = (f.state.field.own as unknown as { foodCarriers: number[] }).foodCarriers;
    const keg = (): void => { field.place(f.state, f.ctx, { kind: 'pickup', pos: { ...f.state.rider.pos }, pickup: PICKUP.keg, amount: NONE }); };
    if (kegFirst) keg();
    for (let i = NONE; i < CAP; i++) haunch(f, i / CAP);
    if (!kegFirst) keg();
    carriers.push(body.id);
    const lay = foods(f);
    expect(lay).toHaveLength(CAP);
    f.ctx.takeEvents();
    tick(f);
    const events = f.ctx.takeEvents();
    expect(events.filter((e) => e.type === 'enemyKilled').map((e) => e.id)).toEqual([body.id]);
    expect(carriers).toEqual([]);
    expect(events.filter((e) => e.type === 'pickupCollected').map((e) => e.kind)).toEqual([PICKUP.keg]);
    expect(f.state.field.pickups).toEqual(lay);
    expect(events.some((e) => e.type === 'itemDropped')).toBe(false);
  });
});
