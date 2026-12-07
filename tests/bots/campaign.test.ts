// The campaign of the expected rider, as the command rides and words it (bots/campaign-ride.ts; the lead's mails of
// Dec 6, 2026, 1:50 AM and 2:27 AM MT: "nothing rides the plan's middle player with the campaign's ranks, and
// the command refuses levels 2 to 4 and 6 to 9").
//
// The rides of all but the last test are made up: a ride clears or does not as the test says and banks a sum
// computed from the data's prices, so that the gold a level is come to with buys a known rank. The last test
// rides the real loop once, in the app's own view of the wide window (tests/bots/doubles.ts, appRule: the
// app's rule of the view, which reads the start from the data; no figure of a view is typed here). Every
// expected number is read from the data, from the model's files or computed from the test's own counts.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import { levelId } from '../../src/sim/contract/index';
import type { LevelId } from '../../src/sim/contract/index';
import { CAMPAIGN_USAGE, KEPT_FOLDER, attemptSeeds, attemptStart, campaignSetup, campaignText, clearRowOf, keptRecordOf, ofLandMean, parseCampaignArgs, playAttempt, rideCampaign, shareWords } from '../../bots/campaign-ride';
import type { AttemptAsk, AttemptRide, CampaignArgs } from '../../bots/campaign-ride';
import { sightFights } from '../../bots/campaign-ride';
import type { FightSight } from '../../bots/campaign-ride';
import { makeFixture } from '../../src/sim/contract/index';
import { GATE_SEEDS, levelFactsOf } from '../../bots/command';
import type { CommandIo, SimApi } from '../../bots/command';
import { CORRECTED_OUTPUT_FILE, MODEL_OUTPUT_FILE, modelLevelColumn, readBuyOrder, readCampaignRule, readModelCampaign, readModelSeeds } from '../../bots/plan';
import { expectedRanks, ownsRevive, rankPrice } from '../../bots/riders';
import { rateInterval, readLr93 } from '../../bots/stats';
import { harmNotes, show } from '../../bots/table';
import { appRule } from './doubles';
import { balanceText, correctedOutputText, data, modelOutputText, modelText, read } from './files';
import { LOOP_MS, PACK_MS } from './limits';

const PERCENT = 100;
const sim = simIndex as unknown as SimApi;
const io: CommandIo = { read, write: () => {} };
const order = readBuyOrder(modelText).value;
const rule = readCampaignRule(modelText).value;
const share = data.number('upgrade_spend_share');
const land = data.tables.levels[0]!;
const LEVELS = land.levels.map((l) => levelId({ land: land.number, level: l.level }));
/** The rides of an attempt in the made-up campaigns: the test's own count. */
const RIDES = 4;
const setupOf = (words: string[] = []) => campaignSetup(parseCampaignArgs(['--seeds', String(RIDES), ...words]), sim, io, 'test', appRule());
/** A made-up ride. */
const ride = (seed: number, cleared: boolean, goldBanked: number): AttemptRide => ({ seed, cleared, goldBanked, route: cleared ? 'clear' : 'death', steps: 0, waveS: 0, runLevel: 1, kills: 0, fights: [] });
/** A made-up attempt: the first `clears` rides clear, and each ride banks `gold`. */
const attempt = (setup: { args: CampaignArgs; seedsFrom: number }, ask: AttemptAsk, clears: number, gold: number): AttemptRide[] => attemptSeeds(setup, ask.attempt).map((seed, i) => ride(seed, i < clears, gold));
/** The gold that, banked once, buys the first rank of the first kind of the buy order and no more. */
const ONE_RANK = rankPrice(order[0]!, 1) / share;
/** The row of a level in a table. */
const rowOf = (text: string, level: LevelId): string => text.split('\n').find((line) => line.startsWith(`| ${level} |`))!;

describe('the words of the campaign command', () => {
  it('rides the first land with the gate\'s count of seeds when no word is given', () => {
    expect(parseCampaignArgs([])).toMatchObject({ land: null, to: null, seeds: GATE_SEEDS, out: null, jobs: null, keep: null, play: null, part: null });
  }, PACK_MS);

  it('keeps the record under bots/records/ only when a day is named, by the land, the data set and that day', () => {
    const day = '2026-12-07';
    expect(parseCampaignArgs(['--keep', day]).keep).toBe(day);
    expect(() => parseCampaignArgs(['--keep', 'today'])).toThrow(/--keep takes a day/);
    const name = keptRecordOf(setupOf().land, data.hash, day);
    expect(name.startsWith(`${KEPT_FOLDER}/campaign-la${setupOf().land}-`)).toBe(true);
    expect(name.endsWith(`-${day}.json`)).toBe(true);
    const dataWord = name.slice(`${KEPT_FOLDER}/campaign-la${setupOf().land}-`.length, -`-${day}.json`.length);
    expect(dataWord.length).toBeGreaterThan(0);
    expect(data.hash.startsWith(dataWord)).toBe(true);
    expect(name).toBe(name.toLowerCase());
  }, PACK_MS);

  it('refuses a word it does not know, and a share of an attempt named by halves', () => {
    expect(() => parseCampaignArgs(['--level', LEVELS[0]!])).toThrow(CAMPAIGN_USAGE);
    expect(() => parseCampaignArgs(['--play', LEVELS[0]!])).toThrow(/--attempt, --banked and --part/);
    expect(() => parseCampaignArgs(['--part', '0/2'])).toThrow(/go with --play/);
    expect(() => parseCampaignArgs(['--to', 'first'])).toThrow(/level id/);
    expect(parseCampaignArgs(['--play', LEVELS[1]!, '--attempt', '1', '--banked', String(ONE_RANK), '--rode-before', '--part', '0/2'])).toMatchObject({ play: { level: LEVELS[1], attempt: 1, banked: ONE_RANK, rodeBefore: true }, part: { index: 0, of: 2 } });
  }, PACK_MS);

  it('rides every level of the land in order, or as far as --to names, and refuses a level of no land of it', () => {
    expect(setupOf().levels).toEqual(LEVELS);
    expect(setupOf(['--to', LEVELS[3]!]).levels).toEqual(LEVELS.slice(0, 4));
    expect(() => setupOf(['--to', levelId({ land: land.number + 1, level: land.levels[0]!.level })])).toThrow(/no level of land/);
  }, PACK_MS);
});

describe('the seeds of an attempt', () => {
  it('rides the first attempt on the seeds the level\'s own table rides, and no seed twice in a level', () => {
    const setup = setupOf();
    const from = readModelSeeds(modelText).value.from;
    expect(attemptSeeds(setup, 0)).toEqual(Array.from({ length: RIDES }, (_, i) => from + i));
    const all = Array.from({ length: rule.maxAttempts }, (_, k) => attemptSeeds(setup, k)).flat();
    expect(new Set(all).size).toBe(rule.maxAttempts * RIDES);
  }, PACK_MS);
});

describe('the model\'s campaign row', () => {
  for (const [file, text] of [[CORRECTED_OUTPUT_FILE, correctedOutputText], [MODEL_OUTPUT_FILE, modelOutputText]] as const) {
    it(`is read from ${file}: a first-attempt rate for every level of the land, the lord's under its own head`, () => {
      const row = readModelCampaign(text, file, land.number);
      // The seeds of an attempt are the model's own word of its campaign.
      expect(row.value.seeds).toBe(Number(/^def campaign\(n=(\d+)/m.exec(modelText)![1]));
      for (const id of LEVELS) {
        const pct = row.value.firstAttemptPct[modelLevelColumn(levelFactsOf(id, data))];
        expect(pct, id).toBeGreaterThanOrEqual(0);
        expect(pct, id).toBeLessThanOrEqual(PERCENT);
      }
      expect(Object.keys(row.value.firstAttemptPct)).toHaveLength(LEVELS.length);
      expect(modelLevelColumn(levelFactsOf(LEVELS[LEVELS.length - 1]!, data))).toBe('Lord');
      expect(text.split('\n')[row.line - 1]!.replace(/,/g, '')).toContain(`| ${row.value.goldByLandEnd} |`);
      expect(() => readModelCampaign(text, file, data.tables.levels.length + 1)).toThrow(/no row for land/);
    }, PACK_MS);
  }
});

describe('the table of a campaign', () => {
  it('words a share of rides with the 95% interval of its count beside it', () => {
    for (const hits of [0, RIDES - 1, RIDES]) {
      const i = rateInterval(hits, RIDES)!;
      expect(shareWords(hits, RIDES)).toBe(`${show((hits / RIDES) * PERCENT, '%')} (${hits} of ${RIDES} rides, 95% ${show(i.lo * PERCENT)} to ${show(i.hi * PERCENT)})`);
    }
  }, PACK_MS);

  it('says what the gold banked buys at each level, and reads each level against the plan\'s line of the expected rider', async () => {
    const setup = setupOf();
    const asked: AttemptAsk[] = [];
    const result = await rideCampaign(setup, (ask) => {
      asked.push(ask);
      return attempt(setup, ask, RIDES, ONE_RANK);
    });
    // Every ride clears: each level is ridden once, and the first comes with nothing and as a first run.
    expect(asked.map((a) => a.level)).toEqual(LEVELS);
    expect(asked[0]).toEqual({ level: LEVELS[0], attempt: 0, banked: 0, rodeBefore: false });
    expect(asked.slice(1).every((a) => a.rodeBefore)).toBe(true);
    const text = campaignText(setup, result, '');
    // The table counts deaths: it says what its rider is blind to, and the harm of his steering in each fight of the land that holds it (bots/table.ts, harmNotes).
    const notes = harmNotes(LEVELS.map((id) => ({ id, fights: data.level(id).fights })));
    expect(notes.length).toBeGreaterThan(1);
    for (const line of notes) expect(text.split('\n')).toContain(line);
    const corrected = readModelCampaign(correctedOutputText, CORRECTED_OUTPUT_FILE, land.number).value;
    const plan = readModelCampaign(modelOutputText, MODEL_OUTPUT_FILE, land.number).value;
    LEVELS.forEach((id, i) => {
      const facts = levelFactsOf(id, data);
      const row = rowOf(text, id);
      // The gold of the levels before, added a level at a time as the campaign adds it.
      const banked = LEVELS.slice(0, i).reduce((sum) => sum + ONE_RANK, 0);
      const ranks = expectedRanks(banked, data, order);
      const count = Object.values(ranks).reduce((a, b) => a + b, 0);
      expect(row, id).toContain(`| ${show(banked)} | ${count} (`);
      // The first level of a land is come to with no rank, the second with the one rank its gold buys.
      if (i === 0) expect(count).toBe(0);
      if (i === 1) expect(ranks).toEqual({ ...ranks, [order[0]!]: 1 });
      expect(row, id).toContain(`| ${shareWords(RIDES, RIDES)} |`);
      // The model's rate of the corrected copy, and the plan's file beside it where the two differ.
      const column = modelLevelColumn(facts);
      expect(row, id).toContain(`| ${show(corrected.firstAttemptPct[column]!, '%')}${plan.firstAttemptPct[column] === corrected.firstAttemptPct[column] ? '' : `; the plan's file: ${show(plan.firstAttemptPct[column]!, '%')}`} |`);
      const target = clearRowOf(balanceText, facts);
      expect(target, id).not.toBeNull();
      expect(row, id).toContain(`| ${target!.bands.expected.text} (l.${target!.line}) |`);
      const interval = rateInterval(RIDES, RIDES)!;
      const word = ofLandMean(target!) ? 'reported beside the land mean' : readLr93(PERCENT, { lo: interval.lo * PERCENT, hi: interval.hi * PERCENT }, target!.bands.expected);
      expect(row, id).toContain(`| ${word} |`);
    });
    expect(text).toContain(`Gold banked after ${LEVELS[LEVELS.length - 1]}: ${show(LEVELS.reduce((sum) => sum + ONE_RANK, 0))}.`);
  }, PACK_MS);

  it('judges the levels the plan words by their land mean together, with the interval of all their rides', async () => {
    const setup = setupOf();
    const meanLevels = LEVELS.filter((id) => {
      const row = clearRowOf(balanceText, levelFactsOf(id, data));
      return row !== null && ofLandMean(row);
    });
    // The plan words a band of a land mean for some levels of the land (game-plan/BALANCE.md, the targets table).
    expect(meanLevels.length).toBeGreaterThan(1);
    // On each of them one ride of the first attempt falls; the rest clear, and so does every later attempt.
    const result = await rideCampaign(setup, (ask) => attempt(setup, ask, meanLevels.includes(ask.level) && ask.attempt === 0 ? RIDES - 1 : RIDES, 0));
    const text = campaignText(setup, result, '');
    const row = clearRowOf(balanceText, levelFactsOf(meanLevels[0]!, data))!;
    const hits = meanLevels.length * (RIDES - 1);
    const n = meanLevels.length * RIDES;
    const interval = rateInterval(hits, n)!;
    const word = readLr93((hits / n) * PERCENT, { lo: interval.lo * PERCENT, hi: interval.hi * PERCENT }, row.bands.expected);
    const line = text.split('\n').find((l) => l.startsWith(`${row.name} (`))!;
    expect(line).toContain(`(${meanLevels.join(', ')})`);
    expect(line).toContain(`${shareWords(hits, n)}; the plan: ${row.bands.expected.text}: ${word}.`);
    // A level of them is ridden again by the share that fell, and its row says both attempts.
    expect(result.campaign.levels.find((l) => l.level === meanLevels[0])!.attempts).toHaveLength(2);
    expect(rowOf(text, meanLevels[0]!)).toContain(`2: share ${show(PERCENT / RIDES, '%')}`);
  }, PACK_MS);

  it('says the Revive is owned from the level the kept gold reaches its price at', async () => {
    const setup = setupOf(['--to', LEVELS[1]!]);
    const price = data.number('single_revive');
    const result = await rideCampaign(setup, (ask) => attempt(setup, ask, RIDES, price / (1 - share)));
    const text = campaignText(setup, result, '');
    expect(rowOf(text, LEVELS[0]!).split(' | ')[3]).toBe('no');
    expect(rowOf(text, LEVELS[1]!).split(' | ')[3]).toBe('owned');
  }, PACK_MS);

  it('refuses an attempt that brings back another count of rides than it asked', async () => {
    const setup = setupOf(['--to', LEVELS[0]!]);
    await expect(rideCampaign(setup, (ask) => attempt(setup, ask, RIDES, 0).slice(1))).rejects.toThrow(/rides came back/);
  }, PACK_MS);
});

describe('an attempt of the campaign through the real loop', () => {
  it('starts the rider with the ranks his gold buys', () => {
    const setup = setupOf();
    const banked = 2 * ONE_RANK;
    const { start } = attemptStart(setup, LEVELS[1]!, banked, true);
    expect(start.permanentRanks).toEqual(expectedRanks(banked, data, order));
    expect(start.purchases.revive).toBe(ownsRevive(banked, data));
    expect(start.level).toBe(LEVELS[1]);
    expect(start.firstRun).toBe(false);
    expect(attemptStart(setup, LEVELS[0]!, 0, false).start.firstRun).toBe(true);
  }, PACK_MS);

  it('says of each fight begun since he last said so what he holds now, once', () => {
    // A laid state, so that what a sight holds is tested whether or not a live ride comes to a fight.
    const state = makeFixture({}).state;
    // The laid state holds no weapon until the weapons module lays his starter: it is laid here, at a rank the state itself holds (a sight copies the rank; which rank is no matter).
    state.build.weapons.push({ item: state.meta.start.loadout.starter, rank: state.xp.level, form: 'base', since: state.clock.tick, own: {} });
    const held = () => ({ level: state.xp.level, kills: state.stats.kills, weapons: state.build.weapons.map((w) => ({ item: w.item, rank: w.rank })) });
    const sights: FightSight[] = [];
    sightFights(sights, state);
    expect(sights).toEqual([]);
    state.stats.bossStartTicks.push(state.clock.tick);
    const first = held();
    expect(first.weapons.length).toBeGreaterThan(0);
    sightFights(sights, state);
    expect(sights).toEqual([first]);
    // What he gains after a fight began is not written back into its sight, and a fight is said once.
    state.stats.kills += state.build.weapons.length;
    state.xp.level += state.build.weapons.length;
    sightFights(sights, state);
    expect(sights).toEqual([first]);
    state.stats.bossStartTicks.push(state.clock.tick);
    sightFights(sights, state);
    expect(sights).toEqual([first, held()]);
    expect(sights[1]!.kills).toBeGreaterThan(first.kills);
  }, PACK_MS);

  it('rides a share of an attempt and says what the rider held when each fight began', () => {
    const setup = campaignSetup(parseCampaignArgs(['--seeds', '2', '--to', LEVELS[0]!]), sim, io, 'test', appRule());
    // One share of two: the one ride whose place in the attempt falls to it.
    const rides = playAttempt(setup, { level: LEVELS[0]!, attempt: 0, banked: ONE_RANK, rodeBefore: true }, { index: 1, of: 2 });
    expect(rides.map((r) => r.seed)).toEqual([attemptSeeds(setup, 0)[1]]);
    const one = rides[0]!;
    const fights = levelFactsOf(LEVELS[0]!, data).fights;
    expect(one.fights.length).toBeLessThanOrEqual(fights);
    if (one.cleared) expect(one.fights).toHaveLength(fights);
    // How many fights he says is read from the ride's own wave clock, not held as a figure of one live ride
    // (the round T56 moved this ride: he falls in the wave before the first fight; the lead's order of Dec 7,
    // 2026, 2:26 AM MT). The wave clock is held at a fight's time from its warning to its end: a fight whose
    // time the clock passed began, one whose time it never reached did not, and one it stands at may have.
    const times = data.level(LEVELS[0]!).fights.map((f) => f.atS);
    expect(one.fights.length).toBeGreaterThanOrEqual(times.filter((at) => at < one.waveS).length);
    expect(one.fights.length).toBeLessThanOrEqual(times.filter((at) => at <= one.waveS).length);
    one.fights.forEach((sight, i) => {
      expect(sight.weapons.length).toBeGreaterThan(0);
      expect(sight.kills).toBeGreaterThanOrEqual(i === 0 ? 0 : one.fights[i - 1]!.kills);
      expect(sight.kills).toBeLessThanOrEqual(one.kills);
      expect(sight.level).toBeLessThanOrEqual(one.runLevel);
    });
    expect(one.goldBanked).toBeGreaterThanOrEqual(0);
  }, LOOP_MS);
});
