// The field's own fill of Contract 3 (src/sim/contract/README.md, "What each owner fills", the rider's and
// the field's row): state.field.bounds (S3), cards.atClear in beginClear (C1), the events propBroken,
// itemDropped and freezeEnded (R7) and the size of a gem on pickupCollected (R8). Every expected number is
// read from the data, computed from it, or made by the test itself; none of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { courtyardPillars, levels, planTable, settingNumber } from '../../../src/data/index';
import { levelId, planPoint, stubModules, ticksOf } from '../../../src/sim/contract/index';
import type { Bounds, SimEvent } from '../../../src/sim/contract/index';
import { LINE, PICKUP, PROP, field } from '../../../src/sim/field/index';
import { BRIDGE, WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { OPEN_FIELD } from '../../../src/sim/field/solids';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TOUCH = settingNumber('pickup_collect_radius_L');
const TWO = 1 + 1;
const FREEZE = ticksOf(settingNumber('phial_freeze_s'));

/** The plan's map shape of each level's number (GAME-PLAN-systems.md, How the ten levels differ). */
const SHAPE_OF: ReadonlyMap<number, string> = (() => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return new Map(table.rows.map((row) => [Number(row[table.header.indexOf('Level')]), row[table.header.indexOf('Map shape')] as string]));
})();

/** The events of one type sent since the last look, each without the tick it was sent on. */
const ofType = (f: FieldFixture, type: SimEvent['type']): object[] => bare(f.ctx.takeEvents().filter((e) => e.type === type));
const bare = (events: SimEvent[]): object[] => events.map((e) => {
  const { tick: _tick, ...rest } = e as SimEvent & { tick?: number };
  return rest;
});
const phial = (f: FieldFixture): void => field.place(f.state, f.ctx, { kind: 'pickup', pos: { ...f.state.rider.pos }, pickup: PICKUP.phial, amount: 0 });
const own = (f: FieldFixture): Record<string, unknown> => f.state.field.own as Record<string, unknown>;

describe('state.field.bounds (Contract 3, S3): the legal ground of a walled map, written at init', () => {
  it('every level of every land: absent on an Open Field, the square on a Walled Courtyard, open along x on a Bridge', () => {
    const court = settingNumber('courtyard_size_L') / TWO;
    const bridge = settingNumber('bridge_width_L') / TWO;
    const seen = new Set<string>();
    for (const land of levels) {
      for (const l of land.levels) {
        const f = fieldFixture({ level: levelId({ land: land.number, level: l.level }) });
        const shape = SHAPE_OF.get(l.level)!;
        seen.add(shape);
        if (shape === OPEN_FIELD) {
          expect('bounds' in f.state.field).toBe(false);
          expect(field.bounds(f.state, f.ctx)).toBeNull();
          continue;
        }
        const want: Bounds = shape === WALLED_COURTYARD
          ? { x0: -court, y0: -court, x1: court, y1: court }
          : { x0: null, y0: -bridge, x1: null, y1: bridge };
        expect(f.state.field.bounds).toEqual(want);
        // What a reader before the field's init is given is what the init writes.
        expect(field.bounds(f.state, f.ctx)).toEqual(want);
      }
    }
    expect([...seen].sort()).toEqual([BRIDGE, OPEN_FIELD, WALLED_COURTYARD].sort());
  });
});

describe('cards.atClear (Contract 3, C1; exact-rules F4): once in beginClear, after the phase is set and before a gem is settled', () => {
  it('is called once, with the phase settling and no gem yet paid; a second beginClear calls nothing', () => {
    const calls: { phase: string; paid: number; gemsTold: number }[] = [];
    const told: SimEvent[] = [];
    let paid = 0;
    const f = fieldFixture({}, {
      cards: {
        ...stubModules().cards,
        gainXp: () => { paid += 1; },
        atClear: (state) => {
          told.push(...f.ctx.takeEvents());
          calls.push({ phase: state.run.phase, paid, gemsTold: told.filter((e) => e.type === 'pickupCollected').length });
        },
      },
    });
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: f.state.view.w, y: 0 }, xp: settingNumber('xp_fodder') });
    f.ctx.takeEvents();
    f.state.clock.tick += 1;
    field.beginClear(f.state, f.ctx);
    expect(calls).toEqual([{ phase: 'settling', paid: 0, gemsTold: 0 }]);
    // The gem was settled after the call.
    expect(paid).toBe(1);
    field.beginClear(f.state, f.ctx);
    expect(calls.length).toBe(1);
  });

  it('a cards module with no atClear clears as before', () => {
    const { atClear: _none, ...cards } = stubModules().cards;
    const f = fieldFixture({}, { cards });
    expect(f.modules.cards.atClear).toBeUndefined();
    f.state.clock.tick += 1;
    field.beginClear(f.state, f.ctx);
    expect(f.state.run.phase).toBe('settling');
  });
});

describe('propBroken and itemDropped (Contract 3, R7; SOUND.md P013, P014)', () => {
  /** A fixture whose first prop of a kind stands, by the plan's own clock of it. */
  const withProp = (every: 'breakable_every_s' | 'food_every_s', kind: string): { f: FieldFixture; prop: { id: number; pos: { x: number; y: number } } } => {
    const f = fieldFixture();
    f.state.clock.wave = ticksOf(settingNumber(every)) - 1;
    tick(f);
    const prop = f.state.field.props.find((p) => p.kind === kind)!;
    f.ctx.takeEvents();
    return { f, prop: { id: prop.id, pos: { ...prop.pos } } };
  };

  it('a prop that breaks tells propBroken once, where it stood; a hit on a prop that does not stand tells nothing', () => {
    const { f, prop } = withProp('breakable_every_s', PROP.standard);
    const by = f.state.meta.start.loadout.starter;
    expect(field.hitProp!(f.state, f.ctx, prop.id, by)).toBe(true);
    expect(ofType(f, 'propBroken')).toEqual([{ type: 'propBroken', pos: prop.pos }]);
    expect(field.hitProp!(f.state, f.ctx, prop.id, by)).toBe(false);
    expect(ofType(f, 'propBroken')).toEqual([]);
  });

  it('a food prop: propBroken first, then itemDropped with the kind and the place the food lies', () => {
    const { f, prop } = withProp('food_every_s', PROP.food);
    field.hitProp!(f.state, f.ctx, prop.id, f.state.meta.start.loadout.starter);
    const food = f.state.field.pickups.find((p) => p.kind === PICKUP.food)!;
    const told = bare(f.ctx.takeEvents().filter((e) => e.type === 'propBroken' || e.type === 'itemDropped'));
    expect(told).toEqual([
      { type: 'propBroken', pos: prop.pos },
      { type: 'itemDropped', kind: PICKUP.food, pos: food.pos },
    ]);
  });

  it('every pickup the field lays tells itemDropped once, with its kind and place; a gem and a coin tell none', () => {
    const f = fieldFixture();
    const far = { x: f.state.view.w, y: 0 };
    for (const kind of [PICKUP.food, PICKUP.horn, PICKUP.keg, PICKUP.phial]) {
      const before = f.state.field.pickups.length;
      field.place(f.state, f.ctx, { kind: 'pickup', pos: { ...far }, pickup: kind, amount: 0 });
      expect(f.state.field.pickups.length).toBe(before + 1);
      const laid = f.state.field.pickups[f.state.field.pickups.length - 1]!;
      expect(ofType(f, 'itemDropped')).toEqual([{ type: 'itemDropped', kind, pos: laid.pos }]);
    }
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...far }, xp: settingNumber('xp_fodder') });
    field.place(f.state, f.ctx, { kind: 'coin', pos: { ...far }, gold: settingNumber('coin'), line: LINE.coin });
    expect(ofType(f, 'itemDropped')).toEqual([]);
  });

  it('a pickup the field does not lay (food over its cap on the ground) tells nothing', () => {
    const f = fieldFixture();
    const far = { x: f.state.view.w, y: 0 };
    let laid = 0;
    let told = 0;
    // Lay food until one is refused: each one laid told once, the refused one not at all.
    for (;;) {
      const before = f.state.field.pickups.length;
      field.place(f.state, f.ctx, { kind: 'pickup', pos: { ...far }, pickup: PICKUP.food, amount: settingNumber('food_heal') });
      const events = ofType(f, 'itemDropped').length;
      if (f.state.field.pickups.length === before) {
        expect(events).toBe(0);
        break;
      }
      laid += 1;
      told += events;
      // The loop is bounded by the plan's own cap of loose food: it fails by name and never hangs.
      expect(laid, 'the food laid before one is refused').toBeLessThanOrEqual(settingNumber('food_field_cap'));
    }
    expect(laid).toBeGreaterThan(0);
    expect(told).toBe(laid);
  });

  // Row O4331: the cases above ask a free place, where the place asked and the place the item came to lie
  // are one and the same; here the place asked is a pillar's own, so the two differ and the event must tell
  // the second (src/sim/field/index.ts, placePickup: "where it came to lie").
  it('an item asked where a pillar stands tells itemDropped where it came to lie, not where it was asked', () => {
    const land = levels[0]!;
    const yard = land.levels.find((l) => SHAPE_OF.get(l.level) === WALLED_COURTYARD)!;
    const f = fieldFixture({ level: levelId({ land: land.number, level: yard.level }) });
    // The place asked: the centre of the first pillar the plan pins in the Courtyard.
    const pillar = courtyardPillars()[0]!;
    const asked = planPoint(pillar.x_L, pillar.y_L);
    f.ctx.takeEvents();
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { ...asked }, pickup: PICKUP.horn, amount: 0 });
    const laid = f.state.field.pickups[f.state.field.pickups.length - 1]!;
    // The case's own premise: the place asked is not free, so the item came to lie at another.
    expect(laid.pos).not.toEqual(asked);
    expect(ofType(f, 'itemDropped')).toEqual([{ type: 'itemDropped', kind: PICKUP.horn, pos: laid.pos }]);
  });
});

describe('freezeEnded (Contract 3, R7; SOUND.md P011): one event, phial_freeze_s after the touch', () => {
  it('no Phial: no event, and the field keeps no time of a thaw', () => {
    const f = fieldFixture();
    tick(f, FREEZE + 1);
    expect(ofType(f, 'freezeEnded')).toEqual([]);
    expect('thawAt' in own(f)).toBe(false);
  });

  it('is told once, on the tick phial_freeze_s after the touch and on none before or after; the time is then gone', () => {
    const f = fieldFixture();
    phial(f);
    tick(f);
    const events = f.ctx.takeEvents();
    expect(events.some((e) => e.type === 'pickupCollected' && e.kind === PICKUP.phial)).toBe(true);
    expect(events.some((e) => e.type === 'freezeEnded')).toBe(false);
    expect(own(f).thawAt).toBe(f.state.clock.tick + FREEZE);
    tick(f, FREEZE - 1);
    expect(ofType(f, 'freezeEnded')).toEqual([]);
    tick(f);
    expect(ofType(f, 'freezeEnded')).toEqual([{ type: 'freezeEnded' }]);
    expect('thawAt' in own(f)).toBe(false);
    tick(f, FREEZE + 1);
    expect(ofType(f, 'freezeEnded')).toEqual([]);
  });

  it('it is told with no weapons.freeze in the build too', () => {
    const { freeze: _none, ...weapons } = stubModules().weapons;
    const f = fieldFixture({}, { weapons });
    expect(f.modules.weapons.freeze).toBeUndefined();
    phial(f);
    tick(f, 1 + FREEZE);
    expect(ofType(f, 'freezeEnded').length).toBe(1);
  });

  it('a second Phial touched within the first one\'s freeze: one event, phial_freeze_s after the later touch', () => {
    const f = fieldFixture();
    phial(f);
    tick(f);
    const early = Math.floor(FREEZE / TWO);
    expect(early).toBeGreaterThan(0);
    tick(f, early - 1);
    phial(f);
    tick(f);
    // The first one's time passes with no event.
    tick(f, FREEZE - early);
    expect(ofType(f, 'freezeEnded')).toEqual([]);
    tick(f, early - 1);
    expect(ofType(f, 'freezeEnded')).toEqual([]);
    tick(f);
    expect(ofType(f, 'freezeEnded')).toEqual([{ type: 'freezeEnded' }]);
  });

  it('a level cleared or a run ended within the freeze tells nothing, and the time is dropped at once', () => {
    const cleared = fieldFixture();
    phial(cleared);
    tick(cleared);
    field.beginClear(cleared.state, cleared.ctx);
    expect(cleared.state.run.phase).toBe('settling');
    expect('thawAt' in own(cleared)).toBe(false);
    tick(cleared, FREEZE + 1);
    expect(ofType(cleared, 'freezeEnded')).toEqual([]);

    const ended = fieldFixture();
    phial(ended);
    tick(ended);
    field.endRun(ended.state, ended.ctx, 'death');
    expect(ended.state.run.phase).not.toBe('live');
    expect('thawAt' in own(ended)).toBe(false);
    tick(ended, FREEZE + 1);
    expect(ofType(ended, 'freezeEnded')).toEqual([]);
  });
});

describe('pickupCollected.size (Contract 3, R8; SOUND.md P002): a gem\'s tier by gem_tier_breaks; absent on a thing that is no gem', () => {
  const breaks = fieldFixture().ctx.data.numbers('gem_tier_breaks');
  /** One gem at each break and one over the last: the small one, each middle one, the large one. */
  const sizes = [breaks[0]!, ...breaks.slice(1), breaks[breaks.length - 1]! + breaks[0]!];

  it('a gem taken in live play carries its tier, 0 the small one', () => {
    sizes.forEach((xp, tier) => {
      const f = fieldFixture();
      field.place(f.state, f.ctx, { kind: 'gem', pos: { x: TOUCH, y: 0 }, xp });
      tick(f);
      expect(ofType(f, 'pickupCollected')).toMatchObject([{ kind: 'gem', amount: xp, size: tier }]);
    });
  });

  it('a gem settled at Clear carries its tier too', () => {
    sizes.forEach((xp, tier) => {
      const f = fieldFixture();
      field.place(f.state, f.ctx, { kind: 'gem', pos: { x: f.state.view.w, y: 0 }, xp });
      f.state.clock.tick += 1;
      field.beginClear(f.state, f.ctx);
      expect(ofType(f, 'pickupCollected')).toMatchObject([{ kind: 'gem', amount: xp, size: tier }]);
    });
  });

  it('a coin and a pickup carry no size', () => {
    const f = fieldFixture();
    field.place(f.state, f.ctx, { kind: 'coin', pos: { x: TOUCH, y: 0 }, gold: settingNumber('coin'), line: LINE.coin });
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: 0, y: TOUCH }, pickup: PICKUP.horn, amount: 0 });
    tick(f);
    const taken = ofType(f, 'pickupCollected');
    expect(taken.length).toBe(TWO);
    for (const e of taken) expect('size' in e).toBe(false);
  });
});
