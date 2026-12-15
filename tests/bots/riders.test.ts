// The three riders' starts. The counts are read from the model's own output and the data.
import { describe, expect, it } from 'vitest';
import { firstRideStart, levelId, viewOf } from '../../src/sim/contract/index';
import { REVEAL_SCHEDULE, loanAt } from '../../src/sim/cards/pool';
import { withUnlocks } from '../../bots/command';
import { expectedRanks, riderStart, upgradeKinds, upgradeRanks } from '../../bots/riders';
import { RIDER_NAMES, readModelOutput } from '../../bots/plan';
import { LEVEL_ID, data, level, modelOutputText } from './files';
import { PACK_MS } from './limits';

const view = viewOf(2, data);
const start = (rider: 'none' | 'expected' | 'all', modelWay = false) => riderStart(rider, { level: LEVEL_ID, view, modelWay, data });
const model = readModelOutput(modelOutputText, level);
const ranksCell = (rider: 'none' | 'expected' | 'all') => Number(model.cells![rider].cells['Ranks']);

describe('the three riders', () => {
  it('rides a new save\'s first Ride with no upgrades, the model\'s way off', () => {
    const none = start('none');
    expect(none).toEqual({ ...firstRideStart(data), level: LEVEL_ID, view });
    expect(none.modelWay).toBe(false);
    expect(Object.keys(none.permanentRanks).length).toBe(ranksCell('none'));
  }, PACK_MS);

  it('gives the expected rider of a new save nothing to spend: he equals the no-upgrades rider (ruling O15)', () => {
    expect(start('expected')).toEqual(start('none'));
    expect(ranksCell('expected')).toBe(ranksCell('none'));
    expect(expectedRanks(0, data)).toEqual({});
    expect(data.number('upgrade_spend_share')).toBeGreaterThan(0);
    expect(() => expectedRanks(1 / data.number('upgrade_spend_share'), data)).toThrow(/buy order/);
  }, PACK_MS);

  it('gives the all-upgrades rider every rank of every kind and the Revive, as the model does', () => {
    const all = start('all');
    const kinds = upgradeKinds();
    const said = /every rank of all (\d+) kinds plus the revive/.exec(modelOutputText)!;
    expect(kinds.length).toBe(Number(said[1]));
    expect(Object.keys(all.permanentRanks).sort()).toEqual(kinds);
    for (const kind of kinds) expect(all.permanentRanks[kind]).toBe(upgradeRanks());
    expect(kinds.length * upgradeRanks()).toBe(ranksCell('all'));
    expect(all.purchases.revive).toBe(true);
    const none = start('none');
    expect({ ...all, permanentRanks: none.permanentRanks, purchases: none.purchases }).toEqual(none);
    for (const [name, bought] of Object.entries(all.purchases)) if (name !== 'revive') expect(bought, name).toBe(none.purchases[name as keyof typeof none.purchases]);
  }, PACK_MS);

  it('holds the model\'s way as a named switch of the start, off unless asked', () => {
    expect(start('none', true).modelWay).toBe(true);
    expect(start('all', true)).toEqual({ ...start('all'), modelWay: true });
  }, PACK_MS);

  it('does not share its view or its ranks with another start', () => {
    // The view as it was asked, kept apart before a start is written into: a start that hands on the asked view
    // itself is widened with it, and held to the asked object alone it would be held to itself (row O4095).
    const asked = structuredClone(view);
    const a = start('all');
    a.view.w += 1;
    a.permanentRanks[upgradeKinds()[0]!] = 0;
    expect(start('all').view).toEqual(asked);
    expect(start('all').permanentRanks[upgradeKinds()[0]!]).toBe(upgradeRanks());
  }, PACK_MS);
});

// The find a level lends (game-plan/GAME-PLAN-exact-rules.md l.67, E1: "If not bought at Ride, add only that
// level's loan"; l.75, E5: "Before purchase, every later Ride on this reveal level lends it again; no other
// level lends it"). The app lays it at Ride (src/app/core.ts, start.loan = loanAt(start.level,
// start.poolUnlocks)); a rider of the tables starts the level as a player of the app does. The lords' builder's
// failing test for Land 5 (tests/lands/la5/find.test.ts at b9dffb18 on agent/land-5) asks the same of one land.
describe('the find a level lends', () => {
  const everyLevel = data.tables.levels.flatMap((land) => land.levels.map((row) => levelId({ land: land.number, level: row.level })));
  const at = (rider: (typeof RIDER_NAMES)[number], level: (typeof everyLevel)[number]) => riderStart(rider, { level, view, modelWay: false, data });

  it('is laid in each rider\'s start as the app lays it at Ride, on every level of the data', () => {
    expect(REVEAL_SCHEDULE.length).toBeGreaterThan(0);
    let lent = 0;
    for (const id of everyLevel) {
      for (const rider of RIDER_NAMES) {
        const begun = at(rider, id);
        expect(begun.loan, `${rider} on ${id}`).toBe(loanAt(id, begun.poolUnlocks));
        if (begun.loan !== null) lent += 1;
      }
    }
    // No rider has bought a find, so every level of the reveal schedule lends its own to each of them.
    for (const { level: id, weapon } of REVEAL_SCHEDULE) for (const rider of RIDER_NAMES) expect(at(rider, id).loan, `${rider} on ${id}`).toBe(weapon);
    expect(lent).toBe(REVEAL_SCHEDULE.length * RIDER_NAMES.length);
  }, PACK_MS);

  it('is not lent to a start of --unlock that holds the weapon bought, and stays under every other unlock', () => {
    const { level: id, weapon } = REVEAL_SCHEDULE[0]!;
    const other = REVEAL_SCHEDULE.find((row) => row.weapon !== weapon)!.weapon;
    for (const rider of RIDER_NAMES) {
      const begun = at(rider, id);
      const bought = withUnlocks(begun, [weapon]);
      expect(bought.poolUnlocks).toContain(weapon);
      expect(bought.loan, rider).toBeNull();
      expect(bought.loan, rider).toBe(loanAt(id, bought.poolUnlocks));
      expect(withUnlocks(begun, [other]).loan, rider).toBe(weapon);
      expect(withUnlocks(begun, undefined)).toBe(begun);
    }
  }, PACK_MS);
});
