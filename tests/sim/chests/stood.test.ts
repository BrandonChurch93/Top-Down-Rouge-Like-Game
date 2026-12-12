// THE RULE LINES OF THE CHESTS THAT NO TEST HELD (the lead's cch183 of Dec 10, 2026, 10:08 PM MT: "in a scratch
// copy change one rule line at a time, see whether a test goes red, and write tests for the changes that
// stood; tests alone"). The sweep of Dec 10, 2026 changed one line at a time in src/sim/chests/ (after.ts,
// index.ts, told.ts) and rode the tests of tests/sim/cards/ and tests/sim/chests/ after each change. Each test
// below names the line whose change stood and the rule that line carries; each was red under that change and is
// green on the file as it is written.
//
// No number of the game is typed: every expected number is the data's setting, the data's own list or the
// rules' own answer on a state laid by hand. ONE and NONE count things of the test.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, levels, settingNumber, settings, warChestOdds } from '../../../src/data/index';
import { levelId } from '../../../src/sim/contract/index';
import type { ChestOverlay, DataId, GroundChest, InputEvent } from '../../../src/sim/contract/index';
import { RELIC_IDS, WEAPON_IDS, baseOf, partnerRelic } from '../../../src/sim/cards/pool';
import { dreadRunner, warOdds } from '../../../src/sim/chests/index';
import { answer, arm, cap, carry, chestOf, firstRank, openQueued, rig } from '../cards/helpers';
import type { Rig } from '../cards/helpers';
import { CARRIED_FILE_MS } from '../cards/helpers';

/** Every test of this file reads the data's carried tables: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

const ONE = 1;
const NONE = 0;
const RUNNER = 'Runner';
const odds = Object.entries(settings.chest_odds.value as Record<string, number>).map(([count, points]) => ({ count: Number(count), points })).sort((a, b) => a.count - b.count);
const COUNTS = odds.map((o) => o.count);
const ORIGIN = { x: NONE, y: NONE };
const later = { start: { firstRun: false } };
const [relicA, relicB] = RELIC_IDS as [DataId, DataId];
const REDRAWS = settingNumber('chest_redraw_charges');

const rolled = (r: Rig, id: number) => (r.state.draws.chestDrop.find((d) => d.object === id)!.outcome as { count: number }).count;
/** Drop elite chests until one rolled the count (the draws are the run's own, by the chest's id). */
function dropRolled(r: Rig, count: number): GroundChest {
  expect(COUNTS).toContain(count);
  for (let i = NONE; i < odds.reduce((sum, o) => sum + o.points, NONE) * COUNTS.length; i++) {
    const chest = r.ctx.modules.chests.drop(r.state, r.ctx, ORIGIN, 'elite');
    if (rolled(r, chest.id) === count) return chest;
  }
  throw new Error(`No chest rolled ${count}`);
}
/** Touch a chest, open it and skip its reveal: it stands at its first decision. */
function open(r: Rig, chest: GroundChest): ChestOverlay {
  r.state.field.touchedChests.push(chest.id);
  r.ctx.modules.chests.open(r.state, r.ctx, chest.id);
  answer(r, { type: 'skip' });
  expect(chestOf(r.state).stage).not.toBe('reveal');
  return chestOf(r.state);
}
/** A press sent to the chests whatever is open, after the guard of what is open. */
function toChests(r: Rig, input: Record<string, unknown>): void {
  arm(r.state);
  r.ctx.modules.chests.overlayInput(r.state, r.ctx, { ...input, tick: r.state.clock.tick } as unknown as InputEvent);
}
const PRESSES = [{ type: 'skip' }, { type: 'confirm' }, { type: 'prompt', prompt: 'chestChoice', choice: null }, { type: 'prompt', prompt: 'chestRedraw' }, { type: 'prompt', prompt: 'chestCollect' }];
/** A Redraw pressed on the open chest that must be dim: nothing drawn, nothing spent, the places as they stood. */
function dimRedraw(r: Rig): void {
  const places = structuredClone(chestOf(r.state).places);
  const charges = r.state.charges.redraw;
  expect(charges).toBeGreaterThan(NONE);
  answer(r, { type: 'prompt', prompt: 'chestRedraw' });
  expect(chestOf(r.state).places).toEqual(places);
  expect(chestOf(r.state).redraws).toBe(NONE);
  expect(r.state.charges.redraw).toBe(charges);
  expect(r.state.draws.redraw).toEqual([]);
}

describe('the stronger Runner (index.ts l.81, dreadRunner; exact-rules D1: "The stronger Runner always uses `runner.dread_chest`")', () => {
  it('is read from the Runner\'s own fight: a level whose Runner is plain beside another fight in its stronger form rolls war_chest_odds', () => {
    const beside = levels.flatMap((land) => land.levels
      .filter((level) => level.fights.some((fight) => fight.role === RUNNER) && !level.fights.some((fight) => fight.role === RUNNER && fight.strongerForm)
        && level.fights.some((fight) => fight.role !== RUNNER && fight.strongerForm))
      .map((level) => levelId({ land: land.number, level: level.level })));
    expect(beside.length).toBeGreaterThan(NONE);
    for (const level of beside) {
      const r = rig({ start: { level } });
      expect(dreadRunner(r.state), level).toBe(false);
      expect(warOdds(r.state).map((o) => [o.count, o.points]), level).toEqual(warChestOdds().map((o) => [o.items, o.share]));
    }
  });
});

describe('a press sent to the chests with no chest open (index.ts l.123, chestOf)', () => {
  it('with nothing open: does nothing and throws nothing', () => {
    const r = rig(later);
    carry(r.state, relicA, firstRank());
    r.ctx.modules.chests.drop(r.state, r.ctx, ORIGIN, 'elite');
    r.ctx.takeEvents();
    const before = JSON.stringify(r.state);
    for (const press of PRESSES) toChests(r, press);
    expect(JSON.stringify(r.state)).toBe(before);
    expect(r.ctx.takeEvents()).toEqual([]);
  });

  it('with a hand open: the hand stands as it was', () => {
    const r = rig(later);
    carry(r.state, r.state.meta.start.loadout.starter, firstRank());
    openQueued(r);
    arm(r.state);
    r.ctx.takeEvents();
    const before = JSON.stringify(r.state);
    for (const press of PRESSES) toChests(r, press);
    expect(JSON.stringify(r.state)).toBe(before);
    expect(r.ctx.takeEvents()).toEqual([]);
  });
});

describe('the order of the rank targets (index.ts l.141, targets; exact-rules D5: "stable item ID order")', () => {
  it('is the ids\' own: the same chest of the same seed holds the same places whichever of two relics was taken first', () => {
    const count = COUNTS[COUNTS.length - ONE]!;
    const placesOf = (order: DataId[]) => {
      const r = rig(later);
      for (const item of order) carry(r.state, item, firstRank());
      expect(r.ctx.modules.cards.legalRanks(r.state, r.ctx)).toEqual(order);
      return structuredClone(open(r, dropRolled(r, count)).places);
    };
    const one = placesOf([relicA, relicB]);
    const other = placesOf([relicB, relicA]);
    expect(one.length).toBe(count);
    expect(one.every((place) => place.kind === 'rank')).toBe(true);
    expect(other).toEqual(one);
  });
});

describe('a Redraw with no other allocation (index.ts l.204, l.206, l.207, hasAlternative; exact-rules D6)', () => {
  it('is dim on a chest whose every place is a transformation, though two targets have room', () => {
    const count = COUNTS[0]!;
    const r = rig(later);
    const weapon = r.state.meta.start.loadout.starter;
    const evolved = WEAPON_IDS.map((id) => catalogue['Armoury and build IDs']!.items[id]!['Evolved ID']!.raw).find((id) => baseOf(id) === weapon)!;
    carry(r.state, weapon, cap());
    carry(r.state, relicA, firstRank());
    carry(r.state, relicB, firstRank());
    expect(r.ctx.modules.cards.legalRanks(r.state, r.ctx)).toEqual([relicA, relicB]);
    r.ready.push({ into: evolved, kind: 'evolve', from: [weapon, partnerRelic(weapon)] });
    r.state.charges.redraw = REDRAWS;
    const overlay = open(r, dropRolled(r, count));
    expect(overlay.stage).toBe('choice');
    answer(r, { type: 'prompt', prompt: 'chestChoice', choice: evolved });
    expect(chestOf(r.state).stage).toBe('summary');
    expect(chestOf(r.state).places.map((place) => place.kind)).toEqual(Array.from({ length: count }, () => 'evolve'));
    dimRedraw(r);
  });

  /** Two targets with `spare` ranks more than the chest's places left under rank_cap between them. */
  function twoWithRoom(spare: number) {
    const count = COUNTS.find((c) => c > ONE)!;
    const r = rig(later);
    // The first target lacks one rank; the second lacks the rest of the count, and the spare.
    carry(r.state, relicA, cap() - ONE);
    carry(r.state, relicB, cap() - (count - ONE) - spare);
    expect(r.state.build.relics[ONE]!.rank).toBeGreaterThanOrEqual(firstRank());
    r.state.charges.redraw = REDRAWS;
    const overlay = open(r, dropRolled(r, count));
    expect(overlay.stage).toBe('summary');
    expect(overlay.places.length).toBe(count);
    return { r, overlay };
  }

  it('is dim when the two targets have exactly as many ranks left as the chest has places: every place is forced', () => {
    const { r, overlay } = twoWithRoom(NONE);
    expect(overlay.places.every((place) => place.kind === 'rank')).toBe(true);
    dimRedraw(r);
  });

  it('is lit with one rank more left than the chest has places', () => {
    const { r, overlay } = twoWithRoom(ONE);
    answer(r, { type: 'prompt', prompt: 'chestRedraw' });
    expect(overlay.redraws).toBe(ONE);
    expect(r.state.charges.redraw).toBe(REDRAWS - ONE);
  });
});

describe('the opening of a chest (index.ts l.240, l.249, open)', () => {
  it('of an id no chest of the field has: does nothing and throws nothing', () => {
    const r = rig(later);
    carry(r.state, relicA, firstRank());
    const chest = r.ctx.modules.chests.drop(r.state, r.ctx, ORIGIN, 'elite');
    r.ctx.takeEvents();
    r.ctx.modules.chests.open(r.state, r.ctx, chest.id + ONE);
    expect(r.state.run.overlay).toBeNull();
    expect(r.state.stats.chests).toBe(NONE);
    expect(chest.opened).toBe(false);
    expect(r.ctx.takeEvents()).toEqual([]);
  });

  it('of a chest already opened: does nothing', () => {
    const r = rig(later);
    carry(r.state, relicA, firstRank());
    const chest = r.ctx.modules.chests.drop(r.state, r.ctx, ORIGIN, 'elite');
    open(r, chest);
    answer(r, { type: 'prompt', prompt: 'chestCollect' });
    expect(r.state.run.overlay).toBeNull();
    expect(chest.opened).toBe(true);
    r.ctx.takeEvents();
    const draws = r.state.draws.rankAssign.length;
    r.ctx.modules.chests.open(r.state, r.ctx, chest.id);
    expect(r.state.run.overlay).toBeNull();
    expect(r.state.stats.chests).toBe(ONE);
    expect(r.state.draws.rankAssign.length).toBe(draws);
    expect(r.ctx.takeEvents()).toEqual([]);
  });

  it('writes the tick of the first chest, and a later chest leaves it (the contract\'s stats.firstChestTick)', () => {
    const r = rig(later);
    carry(r.state, relicA, firstRank());
    expect(r.state.stats.firstChestTick).toBeLessThan(NONE);
    const wait = r.ctx.ticks(settingNumber('card_input_delay_s'));
    expect(wait).toBeGreaterThan(NONE);
    r.state.clock.tick = wait;
    open(r, r.ctx.modules.chests.drop(r.state, r.ctx, ORIGIN, 'elite'));
    expect(r.state.stats.firstChestTick).toBe(wait);
    answer(r, { type: 'prompt', prompt: 'chestCollect' });
    r.state.clock.tick = wait + wait;
    open(r, r.ctx.modules.chests.drop(r.state, r.ctx, ORIGIN, 'elite'));
    expect(r.state.stats.chests).toBe(ONE + ONE);
    expect(r.state.stats.firstChestTick).toBe(wait);
  });
});

describe('the chests never opened, at the final clear (index.ts l.377, l.379, payUnopened; exact-rules D9: "pays its stored base chest gold", "Pay it only once")', () => {
  it('a chest touched and not yet opened is paid as the others, and no touch is left on it or on the field', () => {
    const r = rig(later);
    const lying = r.ctx.modules.chests.drop(r.state, r.ctx, ORIGIN, 'elite');
    const touched = r.ctx.modules.chests.drop(r.state, r.ctx, ORIGIN, 'elite');
    touched.touched = true;
    r.state.field.touchedChests.push(touched.id);
    expect(r.ctx.modules.chests.payUnopened(r.state, r.ctx)).toBe(lying.baseGold + touched.baseGold);
    expect(r.state.field.chests.map((chest) => [chest.opened, chest.touched])).toEqual([[true, false], [true, false]]);
    expect(r.state.field.touchedChests).toEqual([]);
    expect(r.ctx.modules.chests.payUnopened(r.state, r.ctx)).toBe(NONE);
  });
});
