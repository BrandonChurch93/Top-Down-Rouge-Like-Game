// B1 of work/PHASE-2-MAP.md, 3.1: "a test a pickup". The pickups are the rows of the plan's own table
// (GAME-PLAN-systems.md l.120 to l.129); each row has one test here of what its row says, on the real field.
// The rules of each in full (the caps, the schedules, the merges) stay in ground.test.ts and
// tactical.test.ts. What B1 has still to build stands at the end, skipped by name with its reason; each
// of those was run once unskipped on a4665707 and was red there for the reason its name gives.
// No expected number is typed: each is a setting, or a row of the plan.
import { describe, expect, it } from 'vitest';
import { levels, planTable, settingNumber } from '../../../src/data/index';
import { levelId, stubModules } from '../../../src/sim/contract/index';
import type { ChestSource } from '../../../src/sim/contract/index';
import { LINE, PICKUP, field, gemTier, landGoldFactor } from '../../../src/sim/field/index';
import { rider } from '../../../src/sim/rider/index';
import { body } from '../rider/helpers';
import { fieldFixture, tick } from './helpers';

const TOUCH = settingNumber('pickup_collect_radius_L');

/** The pickups the plan names: the first cell of each row of its table (GAME-PLAN-systems.md l.122 to l.129). */
const PLAN_ROWS: string[] = (() => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header[0] === 'Pickup');
  if (!table) throw new Error('the plan has no table of the pickups (GAME-PLAN-systems.md l.120)');
  return table.rows.map((r) => r[0]!);
})();

/**
 * Each row of the plan's table and the test of this file that holds it, by the row's own words. A row the
 * plan adds, or one it renames, fails the first test below until it has a test of its own.
 */
const HELD = [
  'Experience gem, small, middle, large',
  'Gold coin, gold pouch',
  'Roast Haunch',
  'Rallying Horn',
  'Powder Keg',
  'Stillwater Phial',
  'Chest',
  'War chest',
] as const;
type Row = (typeof HELD)[number];
/** A test's name opens with its row, so the two lists cannot drift. */
const row = (name: Row, what: string): string => `${name}: ${what}`;

describe('the pickups of the plan, a test a pickup (GAME-PLAN-systems.md l.120 to l.129)', () => {
  it('every row of the plan\'s table has its test here, and no test is of a row the plan does not hold', () => {
    expect([...HELD]).toEqual(PLAN_ROWS);
  });

  it(row('Experience gem, small, middle, large', 'a gem in touch gives its experience to the cards, and its size is its tier by gem_tier_breaks'), () => {
    const f = fieldFixture();
    const breaks = f.ctx.data.numbers('gem_tier_breaks');
    // One gem at each break and one over the last: the small, the middle and the large.
    const sizes = [breaks[0]!, ...breaks.slice(1), breaks[breaks.length - 1]! + breaks[0]!];
    expect(sizes.map((xp) => gemTier(f.ctx, xp))).toEqual(sizes.map((_, i) => i));
    // The row names its sizes after the gem itself: as many sizes as it names.
    expect(sizes.length).toBe(PLAN_ROWS[0]!.split(',').length - 1);
    const xp = settingNumber('xp_fodder');
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: TOUCH, y: 0 }, xp });
    tick(f);
    expect(f.xp).toEqual([{ amount: xp, source: 'gem' }]);
    expect(f.state.field.gems).toEqual([]);
  });

  it(row('Gold coin, gold pouch', 'each in touch is credited as collected gold by the land\'s factor and the Gold gain'), () => {
    const f = fieldFixture();
    const worth = (name: 'coin' | 'pouch') => settingNumber(name) * landGoldFactor(f.state, f.ctx) * f.state.build.derived.goldMult;
    field.place(f.state, f.ctx, { kind: 'coin', pos: { x: TOUCH, y: 0 }, gold: settingNumber('coin'), line: LINE.coin });
    tick(f);
    expect(f.state.gold.collected).toBe(worth('coin'));
    field.place(f.state, f.ctx, { kind: 'coin', pos: { x: TOUCH, y: 0 }, gold: settingNumber('pouch'), line: LINE.pouch });
    tick(f);
    expect(f.state.gold.collected).toBe(worth('coin') + worth('pouch'));
    expect(f.state.field.coins).toEqual([]);
    expect(settingNumber('pouch')).toBeGreaterThan(settingNumber('coin'));
  });

  it(row('Roast Haunch', 'gives back food_heal of health at the touch'), () => {
    const f = fieldFixture();
    const heal = settingNumber('food_heal');
    f.state.clock.tick = 1;
    rider.hurt(f.state, f.ctx, { class: 'Heavy', raw: heal + heal, attack: 'test-attack', from: -1, contact: false });
    const hp = f.state.rider.hp;
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: TOUCH, y: 0 }, pickup: PICKUP.food, amount: heal });
    tick(f);
    expect(f.state.rider.hp).toBe(hp + heal);
    expect(f.state.field.pickups).toEqual([]);
  });

  it(row('Rallying Horn', 'pulls a gem on screen and out of his reach to the knight'), () => {
    const f = fieldFixture();
    const edge = f.state.view.w / 2 - TOUCH;
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: f.state.view.x + edge, y: f.state.view.y }, xp: settingNumber('xp_fodder') });
    const gem = f.state.field.gems[0]!;
    const before = { ...gem.pos };
    // With no Horn it lies still: it is out of the build's pickup radius.
    tick(f);
    expect(gem.pos).toEqual(before);
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: 0, y: 0 }, pickup: PICKUP.horn, amount: 0 });
    tick(f, 1 + 1);
    const far = (p: { x: number; y: number }) => Math.abs(p.x - f.state.rider.pos.x) + Math.abs(p.y - f.state.rider.pos.y);
    expect(far(gem.pos)).toBeLessThan(far(before));
    expect(f.state.field.pickups).toEqual([]);
  });

  it(row('Powder Keg', 'kills an ordinary enemy on screen; an elite takes a hit and is not killed by the field'), () => {
    const killed: number[] = [];
    const hit: number[] = [];
    const f = fieldFixture({}, {
      enemies: {
        ...stubModules().enemies,
        damage(_s, _c, h) { hit.push(h.enemyId); return { dealt: h.amount, killed: false }; },
        kill(_s, _c, id) { killed.push(id); },
      },
    });
    const { x: cx, y: cy } = f.state.view;
    const edge = f.state.view.w / 2 - TOUCH;
    const ordinary = body(f, cx + edge, cy);
    const elite = body(f, cx - edge, cy, { form: 'elite', hpClass: 'Elite' });
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: 0, y: 0 }, pickup: PICKUP.keg, amount: 0 });
    tick(f);
    expect(killed).toEqual([ordinary.id]);
    expect(hit).toEqual([elite.id]);
  });

  it(row('Stillwater Phial', 'asks the Freeze of phial_freeze_s for an enemy on screen'), () => {
    const asks: unknown[][] = [];
    const f = fieldFixture({}, { weapons: { ...stubModules().weapons, freeze: (_s, _c, ...ask) => { asks.push(ask); } } });
    const ordinary = body(f, f.state.view.x + f.state.view.w / 2 - TOUCH, f.state.view.y);
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: 0, y: 0 }, pickup: PICKUP.phial, amount: 0 });
    tick(f);
    expect(asks.map((a) => a.slice(0, 1 + 1))).toEqual([[ordinary.id, settingNumber('phial_freeze_s')]]);
  });

  /** A chest of a source lying in his touch: the field notes the touch, and the chest screen is the chests'. */
  const touched = (source: ChestSource): number[] => {
    const f = fieldFixture();
    f.state.field.chests.push({ id: 0, pos: { x: TOUCH, y: 0 }, source, baseGold: f.ctx.data.numbers('chest_gold')[0]!, opened: false, touched: false });
    tick(f);
    return f.state.field.touchedChests;
  };

  it(row('Chest', 'a chest in his touch is noted for the chest screen'), () => {
    expect(touched('elite')).toEqual([0]);
    expect(touched('boss')).toEqual([0]);
  });

  it(row('War chest', 'a war chest in his touch is noted as any chest is (who drops it is the Runner\'s fight, what it holds the chests\')'), () => {
    expect(touched('war')).toEqual([0]);
  });

  it('on the first level of every land a gem dropped on a solid is laid free of it (the map\'s row B1: "8 lands ride their level 1 with the field\'s solids")', () => {
    expect(levels.length).toBeGreaterThan(1);
    for (const land of levels) {
      const f = fieldFixture({ level: levelId({ land: land.number, level: land.levels[0]!.level }) });
      const solid = field.solidsNear!(f.state, f.ctx, f.state.rider.pos, f.state.view.w + f.state.view.h)[0];
      expect(solid, `the first level of land ${land.number} holds a solid near the start`).toBeDefined();
      field.place(f.state, f.ctx, { kind: 'gem', pos: { x: solid!.shape.x, y: solid!.shape.y }, xp: settingNumber('xp_fodder') });
      const gem = f.state.field.gems[0]!;
      expect(field.freePlace!(f.state, f.ctx, gem.pos, 0)).toEqual(gem.pos);
    }
  });
});

// ---------------------------------------------------------------------------------------------------
// What B1 has still to build. Each is skipped by name, with the reason; the body says what will be held.

describe('the pickups on the maps and the ground B1 builds', () => {
  it.skip('SKIPPED until the Courtyard\'s eight pillars are in the data (asked of the lead on Dec 3, 2026; the walls are held in walls.test.ts): on a Walled Courtyard every breakable is laid inside the walls and free of the eight pillars (BALANCE-feel.md l.303, l.304; BALANCE-build.md l.132 "Breakables exist only while legal on playable floor")', () => {
    // A level whose map shape is the Walled Courtyard (GAME-PLAN-systems.md l.441: levels 3, 6, 9).
    const shapes = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
    const walled = Number(shapes.rows.find((r) => r[1] === 'Walled Courtyard')![0]);
    const f = fieldFixture({ level: levelId({ land: levels[0]!.number, level: walled }) });
    const half = settingNumber('courtyard_size_L') / 2;
    // The knight in a corner of the yard, the camera on him: most bearings off the screen lead out of the walls.
    const corner = half - settingNumber('rider_body_radius_L');
    f.state.rider.pos = { x: corner, y: corner };
    f.state.rider.prev = { x: corner, y: corner };
    f.state.view.x = corner;
    f.state.view.y = corner;
    const every = f.ctx.ticks(settingNumber('breakable_every_s'));
    tick(f, every * settingNumber('courtyard_pillar_count'));
    expect(f.state.field.props.length).toBeGreaterThan(0);
    for (const p of f.state.field.props) {
      expect(Math.abs(p.pos.x) + p.radius).toBeLessThanOrEqual(half);
      expect(Math.abs(p.pos.y) + p.radius).toBeLessThanOrEqual(half);
      expect(field.freePlace!(f.state, f.ctx, p.pos, p.radius)).toEqual(p.pos);
    }
  });

  it.skip('SKIPPED until CONTRACT 3 carries a solid laid for a time (my ask 4b: a Sand Ridge, ENEMIES-behaviours.md l.510; the Great Roc\'s drum, boss-cards/LA4-scorched-wastes.md l.128): a gem, a coin and a pickup dropped on one are laid free of it', () => {
    const f = fieldFixture();
    // The barrier's list is the contract's to name; until it is cut this reads the name asked for.
    const barriers = ((f.state as unknown as { barriers?: unknown[] }).barriers ??= []);
    const r = settingNumber('prop_small_radius_L');
    const at = { x: f.state.view.w, y: 0 };
    barriers.push({ id: 0, shape: { kind: 'circle', x: at.x, y: at.y, r }, until: Number.MAX_SAFE_INTEGER, owner: 'enemies' });
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...at }, xp: settingNumber('xp_fodder') });
    field.place(f.state, f.ctx, { kind: 'coin', pos: { ...at }, gold: settingNumber('coin'), line: LINE.coin });
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { ...at }, pickup: PICKUP.food, amount: settingNumber('food_heal') });
    const off = (p: { x: number; y: number }) => Math.sqrt((p.x - at.x) * (p.x - at.x) + (p.y - at.y) * (p.y - at.y));
    for (const thing of [f.state.field.gems[0]!, f.state.field.coins[0]!, f.state.field.pickups[0]!]) expect(off(thing.pos)).toBeGreaterThan(r);
  });
});
