// The campaign carries the attacks its rides met (row O3436 of work/OWED.md; the keeper's order of Dec 13, 2026,
// 2:31 AM MT: "the campaign drops the count the ride makes ...: a failing test first, then the campaign carries
// the attacks met and the share avoided by kind, so that your ONE measure can be read off a campaign").
//
// Every ride counts the attacks it met by kind (bots/play.ts, `attacks`: met, reacted, landed); before the cure
// the campaign's ride kept of it nothing (bots/campaign-ride.ts, playAttempt) and its table had no line of it.
// The rides of all but the last test are made up: their counts and their wave clocks are the test's own, laid
// from the place of a ride in its attempt, and every expected cell is computed here from those counts and from
// the model's own file. The last test rides the real loop once and holds no figure of that ride.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import { levelId } from '../../src/sim/contract/index';
import type { LevelId } from '../../src/sim/contract/index';
import { attemptSeeds, campaignRecordOf, campaignSetup, campaignText, parseCampaignArgs, playAttempt, rideCampaign } from '../../bots/campaign-ride';
import type { AttemptAsk, AttemptRide } from '../../bots/campaign-ride';
import { levelFactsOf } from '../../bots/command';
import type { CommandIo, SimApi } from '../../bots/command';
import { S_PER_MIN, readModelOutput } from '../../bots/plan';
import type { AttackCount } from '../../bots/play';
import { ATTACK_KINDS } from '../../bots/policy';
import type { AttackKind } from '../../bots/policy';
import { rateInterval } from '../../bots/stats';
import { show } from '../../bots/table';
import { appRule } from './doubles';
import { correctedOutputText, data, read } from './files';
import { LOOP_MS, PACK_MS } from './limits';

const PERCENT = 100;
const sim = simIndex as unknown as SimApi;
const io: CommandIo = { read, write: () => {} };
const land = data.tables.levels[0]!;
const LEVELS = land.levels.map((l) => levelId({ land: land.number, level: l.level }));
/** The rides of an attempt in the made-up campaigns: the test's own count. */
const RIDES = 4;
/** The name the table gives its rows of all the levels together. */
const ALL = 'All levels ridden';
type Attacks = Record<AttackKind, AttackCount>;
/** A ride as the campaign keeps it once it carries the count (the field is read so before and after the cure). */
type Counted = AttemptRide & { attacks?: Attacks };
const setupOf = (words: string[] = []) => campaignSetup(parseCampaignArgs(['--seeds', String(RIDES), ...words]), sim, io, 'test', appRule());

/** The made-up count of the i-th ride of an attempt, of the k-th kind: the test's own figures, each ride and kind another. */
const countOf = (i: number, k: number): AttackCount => ({ met: (i + 1) * (k + 2) * RIDES, reacted: (i + 1) * (k + 1) * RIDES, landed: i + k });
const attacksOf = (i: number): Attacks => Object.fromEntries(ATTACK_KINDS.map((kind, k) => [kind, countOf(i, k)])) as Attacks;
/** The made-up wave clock of the i-th ride of an attempt: i + 1 whole minutes. */
const waveOf = (i: number): number => (i + 1) * S_PER_MIN;
/** A made-up attempt that clears: each ride with its count, but the rides `bare` names, which carry none. */
const attempt = (setup: Parameters<typeof attemptSeeds>[0], ask: AttemptAsk, bare: readonly number[] = []): AttemptRide[] => attemptSeeds(setup, ask.attempt).map((seed, i): AttemptRide => {
  const plain: AttemptRide = { seed, cleared: true, goldBanked: 0, route: 'clear', steps: 0, waveS: waveOf(i), runLevel: 1, kills: 0, fights: [] };
  return bare.includes(i) ? plain : { ...plain, ...{ attacks: attacksOf(i) } };
});

/** The model's dodge shares, read from its own file (the corrected copy). */
const share = readModelOutput(correctedOutputText, levelFactsOf(LEVELS[0]!, data)).dodge.value;
const modelCell = (kind: AttackKind, lord: boolean): string => (kind === 'boss' && lord ? `${share.boss} (a lord: ${share.lord})` : String(share[kind]));
/** The row the table owes for a name and a kind: `places` are the places in an attempt of the rides counted, `levels` how many levels are counted together, `of` how many rides were ridden. */
function rowOwed(name: string, kind: AttackKind, places: readonly number[], levels: number, of: number, lord: boolean): string {
  const k = ATTACK_KINDS.indexOf(kind);
  const sum = (f: (i: number) => number): number => levels * places.reduce((total, i) => total + f(i), 0);
  const met = sum((i) => countOf(i, k).met);
  const reacted = sum((i) => countOf(i, k).reacted);
  const landed = sum((i) => countOf(i, k).landed);
  const minutes = sum((i) => waveOf(i)) / S_PER_MIN;
  const interval = rateInterval(met - landed, met)!;
  return `| ${[
    name, kind, `${levels * places.length} of ${of}`, show(minutes), met, show(met / minutes), `${reacted} (${show((reacted / met) * PERCENT, '%')})`, landed,
    `${show(((met - landed) / met) * PERCENT, '%')} (${show(interval.lo * PERCENT)} to ${show(interval.hi * PERCENT)})`, modelCell(kind, lord),
  ].join(' | ')} |`;
}
const EVERY = Array.from({ length: RIDES }, (_, i) => i);

describe('the attacks a campaign\'s rides met, in its table (row O3436)', () => {
  it('says for the first attempt of each level, by kind: the attacks met, how many a minute of the wave clock, those reacted to, the hits landed and the share really avoided, beside the model\'s share', async () => {
    const setup = setupOf();
    const result = await rideCampaign(setup, (ask) => attempt(setup, ask));
    const lines = campaignText(setup, result, '').split('\n');
    // More attacks met than hits landed for every kind, so every cell is a figure: held of the rides the campaign KEPT (its result), not of the made-up counts against each other, which no turn of src could fall (row O4104).
    for (const id of LEVELS) for (const ride of result.rides[id]![0]! as Counted[]) for (const kind of ATTACK_KINDS) expect(ride.attacks![kind].met, `${id}, ${kind}`).toBeGreaterThan(ride.attacks![kind].landed);
    // The land holds a lord's level and levels of no lord: the lord's share stands beside the boss's on his alone.
    expect(LEVELS.some((id) => levelFactsOf(id, data).lord)).toBe(true);
    expect(LEVELS.some((id) => !levelFactsOf(id, data).lord)).toBe(true);
    for (const id of LEVELS) for (const kind of ATTACK_KINDS) expect(lines, `${id}, ${kind}`).toContain(rowOwed(id, kind, EVERY, 1, RIDES, levelFactsOf(id, data).lord));
  }, PACK_MS);

  it('says the same of all the levels ridden together, their rides added', async () => {
    const setup = setupOf();
    const result = await rideCampaign(setup, (ask) => attempt(setup, ask));
    const lines = campaignText(setup, result, '').split('\n');
    for (const kind of ATTACK_KINDS) expect(lines, kind).toContain(rowOwed(ALL, kind, EVERY, LEVELS.length, LEVELS.length * RIDES, true));
  }, PACK_MS);

  it('counts a ride that carries no count out of its level\'s rows, and says how many it counted of how many', async () => {
    const setup = setupOf(['--to', LEVELS[0]!]);
    // The first ride of the attempt carries no count.
    const result = await rideCampaign(setup, (ask) => attempt(setup, ask, [0]));
    const lines = campaignText(setup, result, '').split('\n');
    const lord = levelFactsOf(LEVELS[0]!, data).lord;
    for (const kind of ATTACK_KINDS) expect(lines, kind).toContain(rowOwed(LEVELS[0]!, kind, EVERY.slice(1), 1, RIDES, lord));
  }, PACK_MS);
});

describe('the attacks a campaign\'s rides met, in its rides and its record (row O3436)', () => {
  it('keeps of a ride through the real loop the count the ride itself made, by kind, and writes it into the record', async () => {
    const setup = campaignSetup(parseCampaignArgs(['--seeds', '2', '--to', LEVELS[0]!]), sim, io, 'test', appRule());
    // One share of two: the one ride whose place in the attempt falls to it.
    const rides: Counted[] = playAttempt(setup, { level: LEVELS[0]!, attempt: 0, banked: 0, rodeBefore: false }, { index: 1, of: 2 });
    expect(rides).toHaveLength(1);
    const kept = rides[0]!.attacks;
    // No figure of this one ride is held here: only that every kind has its count, each a whole number that is no less than nothing, and no more reacted to than met.
    expect(kept).toBeDefined();
    expect(Object.keys(kept!).sort()).toEqual([...ATTACK_KINDS].sort());
    for (const kind of ATTACK_KINDS) {
      const count = kept![kind];
      for (const n of [count.met, count.reacted, count.landed]) {
        expect(Number.isInteger(n), kind).toBe(true);
        expect(n, kind).toBeGreaterThanOrEqual(0);
      }
      expect(count.reacted, kind).toBeLessThanOrEqual(count.met);
    }
    // The record is the rides as they are: what the ride kept is in it, under its level and its attempt.
    const level: LevelId = LEVELS[0]!;
    const result = await rideCampaign(setup, (ask) => attemptSeeds(setup, ask.attempt).map((seed): AttemptRide => ({ ...rides[0]!, seed, cleared: true })));
    const record = JSON.parse(campaignRecordOf(setup, result, { commit: '', tree: '', table: null })) as { rides: Record<string, Counted[][]> };
    for (const ride of record.rides[level]![0]!) expect(ride.attacks).toEqual(kept);
  }, LOOP_MS);
});
