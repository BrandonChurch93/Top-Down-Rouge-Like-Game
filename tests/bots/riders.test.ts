// The three riders' starts. The counts are read from the model's own output and the data.
import { describe, expect, it } from 'vitest';
import { firstRideStart, viewOf } from '../../src/sim/contract/index';
import { expectedRanks, riderStart, upgradeKinds, upgradeRanks } from '../../bots/riders';
import { readModelOutput } from '../../bots/plan';
import { LEVEL_ID, data, level, modelOutputText } from './files';
import { PACK_MS } from './limits';

const view = viewOf(2, data);
const start = (rider: 'none' | 'expected' | 'all', modelWay = false) => riderStart(rider, { level: LEVEL_ID, view, modelWay, data });
const model = readModelOutput(modelOutputText, level);
const ranksCell = (rider: 'none' | 'expected' | 'all') => Number(model.cells[rider].cells['Ranks']);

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
    expect(() => expectedRanks(1 / data.number('upgrade_spend_share'), data)).toThrow(/not built in Phase 1/);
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
    const a = start('all');
    a.view.w += 1;
    a.permanentRanks[upgradeKinds()[0]!] = 0;
    expect(start('all').view).toEqual(view);
    expect(start('all').permanentRanks[upgradeKinds()[0]!]).toBe(upgradeRanks());
  }, PACK_MS);
});
