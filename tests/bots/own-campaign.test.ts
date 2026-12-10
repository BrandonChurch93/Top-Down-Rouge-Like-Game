// The riders' own campaign from land to land (row O2416 of work/OWED.md: "THE RIDERS' OWN CAMPAIGN OF LANDS 1
// TO 5 IS NOT MADE"; game-plan/BALANCE.md l.39: "the model plays the 80 levels in order and, before every
// attempt, spends 75% of all gold earned so far on upgrades"). With `--after RECORD` a land past the first is
// come to with the gold the riders themselves banked by the end of the land before, read from the record of
// that land's campaign, and not with the model's gold. Every expected number is read from the data, the
// model's files or the record the test itself makes: the rides are made up.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import { levelId } from '../../src/sim/contract/index';
import type { LevelId } from '../../src/sim/contract/index';
import { CAMPAIGN_USAGE, attemptSeeds, campaignRecordOf, campaignSetup, campaignText, ownArrivalOf, parseCampaignArgs, rideCampaign } from '../../bots/campaign-ride';
import type { AttemptAsk, AttemptRide, CampaignSetup } from '../../bots/campaign-ride';
import type { CommandIo, SimApi } from '../../bots/command';
import { CORRECTED_OUTPUT_FILE, readBuyOrder, readLandArrival } from '../../bots/plan';
import { ranksBought } from '../../bots/riders';
import { show } from '../../bots/table';
import { appRule } from './doubles';
import { correctedOutputText, data, modelText, read } from './files';
import { PACK_MS } from './limits';

const LANDS = data.tables.levels.map((l) => l.number);
const [FIRST, SECOND, THIRD] = LANDS as [number, number, number];
const order = readBuyOrder(modelText).value;
const share = data.number('upgrade_spend_share');
const sim = simIndex as unknown as SimApi;
const levelsOf = (land: number): LevelId[] => data.tables.levels.find((l) => l.number === land)!.levels.map((l) => levelId({ land, level: l.level }));
const modelArrival = (land: number) => readLandArrival(correctedOutputText, CORRECTED_OUTPUT_FILE, LANDS, land);
/** The rides of an attempt in the made-up campaigns: the test's own count. */
const RIDES = 2;
/** The records the made-up campaigns wrote, by the name the test gives each. */
const records = new Map<string, string>();
const io: CommandIo = { read: (file) => records.get(file) ?? read(file), write: () => undefined };
const recordName = (land: number) => `out/test/own-campaign-la${land}.json`;
const setupOf = (land: number, words: string[] = []): CampaignSetup => campaignSetup(parseCampaignArgs(['--land', String(land), '--seeds', String(RIDES), ...words]), sim, io, 'test', appRule());
/** A land's campaign ridden by made-up rides that all clear and bank `gold` each; the asks of its attempts are kept. */
const riddenOf = async (setup: CampaignSetup, gold: number) => {
  const asked: AttemptAsk[] = [];
  const result = await rideCampaign(setup, (ask) => {
    asked.push(ask);
    return attemptSeeds(setup, ask.attempt).map((seed): AttemptRide => ({ seed, cleared: true, goldBanked: gold, route: 'clear', steps: 0, waveS: 0, runLevel: 1, kills: 0, fights: [] }));
  });
  return { asked, result };
};
/** The record of a land's made-up campaign, kept under the test's name of it. */
const keep = async (land: number, gold: number, words: string[] = []) => {
  const setup = setupOf(land, words);
  const { result } = await riddenOf(setup, gold);
  const text = campaignRecordOf(setup, result, { commit: 'c'.repeat(RIDES), tree: 't'.repeat(RIDES), table: null });
  records.set(recordName(land), text);
  return { setup, result, text };
};
/** The gold a made-up ride banks: a whole share of what the model's first land banks, less than a level's share, so that the riders' gold is no gold of the model's table and the sums are whole. */
const GOLD = Math.floor(modelArrival(SECOND).banked / (levelsOf(FIRST).length + 1));

describe('the word --after of the campaign command', () => {
  it('names the record of the riders\' own campaign of the land before, and is not owed', () => {
    expect(parseCampaignArgs([]).after).toBeNull();
    expect(parseCampaignArgs(['--land', String(SECOND), '--after', recordName(FIRST)]).after).toBe(recordName(FIRST));
    expect(() => parseCampaignArgs(['--after'])).toThrow(CAMPAIGN_USAGE);
    expect(CAMPAIGN_USAGE).toContain('--after RECORD');
  }, PACK_MS);

  it('is refused at the first land, which is come to with nothing', async () => {
    await keep(FIRST, GOLD);
    expect(() => setupOf(FIRST, ['--after', recordName(FIRST)])).toThrow(/first land/);
  }, PACK_MS);
});

describe('the gold a land is come to with, from the riders\' own record of the land before', () => {
  it('is the gold that record banked by its last level, and is not the model\'s', async () => {
    const before = await keep(FIRST, GOLD);
    const own = ownArrivalOf(before.text, recordName(FIRST), data, SECOND);
    expect(own.banked).toBe(before.result.campaign.banked);
    expect(own.banked).toBe(levelsOf(FIRST).length * GOLD);
    expect(own.banked).not.toBe(modelArrival(SECOND).banked);
    expect(own).toMatchObject({ after: FIRST, file: recordName(FIRST), own: { seeds: RIDES, commit: 'c'.repeat(RIDES) } });
    // Without the word the land is come to as before, with the model's gold, and says no record.
    expect(setupOf(SECOND).arrival).toEqual({ ...modelArrival(SECOND), own: null });
  }, PACK_MS);

  it('refuses a record of another land, of another data set, and of a land not ridden to its end', async () => {
    const before = await keep(FIRST, GOLD);
    expect(() => ownArrivalOf(before.text, recordName(FIRST), data, THIRD)).toThrow(new RegExp(`land ${FIRST}.*land ${SECOND}`));
    expect(() => ownArrivalOf(before.text.replace(data.hash, data.hash.split('').reverse().join('')), recordName(FIRST), data, SECOND)).toThrow(/data set/);
    const short = await keep(FIRST, GOLD, ['--to', levelsOf(FIRST)[1]!]);
    expect(() => ownArrivalOf(short.text, recordName(FIRST), data, SECOND)).toThrow(/not ridden to its end/);
    expect(() => ownArrivalOf('{', recordName(FIRST), data, SECOND)).toThrow(recordName(FIRST));
  }, PACK_MS);

  it('refuses a record of a later land that was itself come to with the model\'s gold: the chain is the riders\' own from the first land', async () => {
    await keep(FIRST, GOLD);
    const byModel = await keep(SECOND, GOLD);
    expect(() => ownArrivalOf(byModel.text, recordName(SECOND), data, THIRD)).toThrow(/model/);
    const byRiders = await keep(SECOND, GOLD, ['--after', recordName(FIRST)]);
    const own = ownArrivalOf(byRiders.text, recordName(SECOND), data, THIRD);
    expect(own.banked).toBe((levelsOf(FIRST).length + levelsOf(SECOND).length) * GOLD);
    expect(own.after).toBe(SECOND);
  }, PACK_MS);
});

describe('the campaign of a land past the first, ridden after the riders\' own record', () => {
  it('starts from the riders\' gold on a save that rode before, says so in its head beside the model\'s gold, and writes where it came from into its record', async () => {
    const before = await keep(FIRST, GOLD);
    const setup = setupOf(SECOND, ['--to', levelsOf(SECOND)[1]!, '--after', recordName(FIRST)]);
    const { asked, result } = await riddenOf(setup, GOLD);
    const banked = before.result.campaign.banked;
    expect(asked[0]).toEqual({ level: levelsOf(SECOND)[0], attempt: 0, banked, rodeBefore: true });
    expect(result.campaign.levels[0]!.bankedOnArrival).toBe(banked);
    const text = campaignText(setup, result, '');
    const cells = text.split('\n').find((l) => l.startsWith(`| ${levelsOf(SECOND)[0]} |`))!.split('|').map((c) => c.trim());
    expect(cells[2]).toBe(show(banked));
    expect(cells[3]!.startsWith(`${ranksBought(banked * share, order).count} `)).toBe(true);
    const head = text.split('\n').find((l) => l.startsWith('The land is come to with'))!;
    expect(head).toContain(`${show(banked)} gold banked`);
    expect(head).toContain("the riders' own campaign");
    expect(head).toContain(recordName(FIRST));
    // The model's gold of the same arrival stands beside it, with its file and line.
    const model = modelArrival(SECOND);
    expect(head).toContain(`${show(model.banked)}`);
    expect(head).toContain(`${model.file} l.${model.line}`);
    const record = JSON.parse(campaignRecordOf(setup, result, { commit: '', tree: '', table: null })) as { arrival: unknown };
    expect(record.arrival).toEqual(setup.arrival);
    expect(setup.arrival.own).not.toBeNull();
  }, PACK_MS);
});
