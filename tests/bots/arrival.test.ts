// The gold the expected rider comes into a land with (game-plan/BALANCE.md l.39: "the model plays the 80 levels
// in order and, before every attempt, spends 75% of all gold earned so far on upgrades"; row O2356 of
// work/OWED.md: the campaign of the riders started a land past the first with no gold banked, so the rider
// expected of Lands 2 to 8 rode with no rank). Every expected number is read from the model's files or from
// the data: the lands are the data's, the gold and the ranks the model's campaign table's. The rides are made up.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import { levelId, viewOf } from '../../src/sim/contract/index';
import type { CapRowName, LevelId, RunStart, SimData } from '../../src/sim/contract/index';
import { campaignSetup, campaignText, parseCampaignArgs, rideCampaign, attemptSeeds } from '../../bots/campaign-ride';
import type { AttemptAsk, AttemptRide } from '../../bots/campaign-ride';
import { levelFactsOf, parseArgs, runCommand } from '../../bots/command';
import type { CommandIo, SimApi } from '../../bots/command';
import { CORRECTED_OUTPUT_FILE, readBuyOrder, readCampaignRule, readLandArrival, readModelCampaign } from '../../bots/plan';
import { campaign, ownsRevive, ranksBought, riderStart } from '../../bots/riders';
import { NOT_THE_PLANS_EXPECTED, show } from '../../bots/table';
import { DoubleSim, appRule } from './doubles';
import type { DoubleScript } from './doubles';
import { correctedOutputText, data, modelText, read } from './files';
import { LOOP_MS, PACK_MS } from './limits';

const LANDS = data.tables.levels.map((l) => l.number);
const LATER = LANDS.slice(1);
const order = readBuyOrder(modelText).value;
const rule = readCampaignRule(modelText).value;
const share = data.number('upgrade_spend_share');
const row = (land: number) => readModelCampaign(correctedOutputText, CORRECTED_OUTPUT_FILE, land);
const arrival = (land: number) => readLandArrival(correctedOutputText, CORRECTED_OUTPUT_FILE, LANDS, land);
const levelsOf = (land: number): LevelId[] => data.tables.levels.find((l) => l.number === land)!.levels.map((l) => levelId({ land, level: l.level }));
const countOf = (ranks: Record<string, number>): number => Object.values(ranks).reduce((a, n) => a + n, 0);

const io: CommandIo = { read, write: () => undefined };
const sim = simIndex as unknown as SimApi;
const script = (id: LevelId): DoubleScript => ({ ticks: levelFactsOf(id, data).lengthS * data.stepHz + data.stepHz, route: 'clear' });
/** The command ridden on doubles, with the starts its sims were made with. */
const ridden = (id: LevelId, rider: string) => {
  const starts: RunStart[] = [];
  const api: SimApi = {
    buildData: simIndex.buildData, buildModules: simIndex.buildModules, viewOf: simIndex.viewOf, EVENT_TYPES: simIndex.EVENT_TYPES,
    stubModules: simIndex.stubModules, MODULE_NAMES: simIndex.MODULE_NAMES,
    createSim: (start: RunStart, seed: number, capRow: CapRowName, _modules: unknown, options?: { data?: SimData }) => {
      starts.push(start);
      return new DoubleSim(start, seed, capRow, script(id), options?.data);
    },
  } as SimApi;
  const result = runCommand(parseArgs(['--level', id, '--seeds', '1', '--rider', rider]), api, io, 'abc1234', '', appRule());
  return { starts, result };
};

describe('the gold the expected rider comes into a land with', () => {
  it('is nothing at the first land and, at each land after it, the gold the model\'s campaign banked by the end of the land before', () => {
    expect(LATER.length).toBeGreaterThan(0);
    expect(arrival(LANDS[0]!)).toMatchObject({ banked: 0, after: null });
    LATER.forEach((land, i) => {
      const before = row(LANDS[i]!);
      expect(arrival(land)).toEqual({ banked: before.value.goldByLandEnd, after: LANDS[i], file: CORRECTED_OUTPUT_FILE, line: before.line });
    });
    expect(() => readLandArrival(correctedOutputText, CORRECTED_OUTPUT_FILE, LANDS, LANDS.length + LANDS[LANDS.length - 1]!)).toThrow(/no land/);
  }, PACK_MS);

  it('buys him the ranks the model\'s own table says he arrives with, at every land', () => {
    for (const land of LANDS) {
      const banked = arrival(land).banked;
      expect(ranksBought(banked * share, order).count, `land ${land}`).toBe(row(land).value.ranksOnArrival);
      const start = riderStart('expected', { level: levelsOf(land)[0]!, view: viewOf(1, data), modelWay: false, data, banked, buyOrder: order, rodeBefore: arrival(land).after !== null });
      expect(countOf(start.permanentRanks), `land ${land}`).toBe(row(land).value.ranksOnArrival);
      expect(start.purchases.revive, `land ${land}`).toBe(ownsRevive(banked, data));
    }
    // The model's gold grows from land to land, so its rider is not the rider of no upgrades past the first land.
    for (const land of LATER) expect(row(land).value.ranksOnArrival).toBeGreaterThan(0);
  }, PACK_MS);
});

describe('a level ridden alone by the expected rider', () => {
  it('starts him, on the first level of a land past the first, with the ranks of the model\'s arrival, and says the gold in the head', () => {
    const land = LATER[0]!;
    const first = levelsOf(land)[0]!;
    const { starts, result } = ridden(first, 'expected');
    expect(result.failures).toEqual([]);
    expect(starts.length).toBeGreaterThan(0);
    for (const start of starts) {
      expect(countOf(start.permanentRanks)).toBe(row(land).value.ranksOnArrival);
      expect(start.firstRun).toBe(false);
    }
    const a = arrival(land);
    expect(result.text).toContain(`${show(a.banked)} gold banked`);
    expect(result.text).toContain(`${a.file} l.${a.line}`);
    expect(result.text).not.toContain(NOT_THE_PLANS_EXPECTED);
    // The rider of no upgrades of the same level holds none: the two are no more the same runs.
    for (const start of ridden(first, 'none').starts) expect(countOf(start.permanentRanks)).toBe(0);
  }, LOOP_MS);

  it('starts him, on a later level of that land, with the same gold, and says he is not the plan\'s there', () => {
    const land = LATER[0]!;
    const later = levelsOf(land)[1]!;
    const { starts, result } = ridden(later, 'expected');
    expect(result.failures).toEqual([]);
    for (const start of starts) expect(countOf(start.permanentRanks)).toBe(row(land).value.ranksOnArrival);
    expect(result.text).toContain(NOT_THE_PLANS_EXPECTED);
    expect(result.text).toContain(`${show(arrival(land).banked)} gold banked`);
  }, LOOP_MS);

  it('is on a new save in the first land, as before', () => {
    const levels = levelsOf(LANDS[0]!);
    for (const start of ridden(levels[0]!, 'expected').starts) expect([countOf(start.permanentRanks), start.firstRun]).toEqual([0, true]);
    const { starts, result } = ridden(levels[1]!, 'expected');
    for (const start of starts) expect(countOf(start.permanentRanks)).toBe(0);
    expect(result.text).toContain(NOT_THE_PLANS_EXPECTED);
  }, LOOP_MS);
});

describe('the campaign of a land past the first', () => {
  it('counts the gold from where it is told to start', async () => {
    const levels = levelsOf(LATER[0]!).slice(0, 2);
    const from = arrival(LATER[0]!).banked;
    const gold = rule.maxAttempts;
    const out = await campaign(levels, rule, () => [{ goldBanked: gold, cleared: true }], from);
    expect(out.levels.map((l) => l.bankedOnArrival)).toEqual([from, from + gold]);
    expect(out.banked).toBe(from + levels.length * gold);
    // With no start told it starts at nothing, as before.
    expect((await campaign(levels, rule, () => [{ goldBanked: gold, cleared: true }])).levels[0]!.bankedOnArrival).toBe(0);
  }, PACK_MS);

  it('is ridden by the command from the model\'s gold of the land before, on a save that rode before, and its table says so', async () => {
    const land = LATER[0]!;
    const rides = 2;
    const setup = campaignSetup(parseCampaignArgs(['--land', String(land), '--to', levelsOf(land)[1]!, '--seeds', String(rides)]), sim, io, 'test', appRule());
    const asked: AttemptAsk[] = [];
    const result = await rideCampaign(setup, (ask) => {
      asked.push(ask);
      return attemptSeeds(setup, ask.attempt).map((seed): AttemptRide => ({ seed, cleared: true, goldBanked: 0, route: 'clear', steps: 0, waveS: 0, runLevel: 1, kills: 0, fights: [] }));
    });
    const a = arrival(land);
    expect(asked[0]).toEqual({ level: levelsOf(land)[0], attempt: 0, banked: a.banked, rodeBefore: true });
    expect(result.campaign.levels[0]!.bankedOnArrival).toBe(a.banked);
    const text = campaignText(setup, result, '');
    const rowOf = text.split('\n').find((l) => l.startsWith(`| ${levelsOf(land)[0]} |`))!.split('|').map((c) => c.trim());
    expect(rowOf[2]).toBe(show(a.banked));
    expect(rowOf[3]!.startsWith(String(row(land).value.ranksOnArrival))).toBe(true);
    expect(text).toContain(`the end of land ${a.after} (${a.file} l.${a.line})`);
  }, PACK_MS);

  it('starts the first land with nothing, on a first run', async () => {
    const setup = campaignSetup(parseCampaignArgs(['--to', levelsOf(LANDS[0]!)[0]!, '--seeds', '1']), sim, io, 'test', appRule());
    const asked: AttemptAsk[] = [];
    await rideCampaign(setup, (ask) => {
      asked.push(ask);
      return attemptSeeds(setup, ask.attempt).map((seed): AttemptRide => ({ seed, cleared: true, goldBanked: 0, route: 'clear', steps: 0, waveS: 0, runLevel: 1, kills: 0, fights: [] }));
    });
    expect(asked[0]).toMatchObject({ banked: 0, rodeBefore: false });
  }, PACK_MS);
});
