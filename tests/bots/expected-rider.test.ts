// The expected rider with gold to spend (game-plan/BALANCE.md l.39: "before every attempt, spends 75% of all
// gold earned so far on upgrades. Its ranks are whatever that gold buys"). Every expected number is read from
// the plan's own check output (game-plan/model/balance_model_output.txt: the checked story of one player's
// lands 1 and 2, its three snapshots and its line of ranks held), from the model's file or from the data.
import { describe, expect, it } from 'vitest';
import { viewOf, levelId } from '../../src/sim/contract/index';
import { campaign, expectedRanks, ownsRevive, rankPrice, ranksBought, riderStart, upgradeKinds, upgradeRanks } from '../../bots/riders';
import type { CampaignRide } from '../../bots/riders';
import { MODEL_OUTPUT_FILE, readBuyOrder, readCampaignRule } from '../../bots/plan';
import { balanceTables, data, modelOutputText, modelText } from './files';
import { PACK_MS } from './limits';

const whole = (text: string): number => Number(text.replace(/,/g, ''));
const order = readBuyOrder(modelText).value;
const rule = readCampaignRule(modelText).value;

/** The attempts of the plan's checked story, in its order: the ranks held at each and the gold banked after it. */
const story = modelOutputText
  .split('\n')
  .map((line) => /^- Land (\d+) level (\d+), seed \d+, (\d+) ranks: (clear|defeat) at [\d:]+, banked [\d,]+, total banked ([\d,]+)$/.exec(line))
  .filter((m): m is RegExpExecArray => m !== null)
  .map((m) => ({ land: Number(m[1]), level: Number(m[2]), ranks: Number(m[3]), after: whole(m[5]!) }));
/** The three snapshots of the story: the gold banked, the count of ranks and the gold spent on them. */
const snapshots = modelOutputText
  .split('\n')
  .map((line) => /^Snapshot ([A-Z]) .*?: total banked ([\d,]+); ranks (\d+) \(([\d,]+) spent\)/.exec(line))
  .filter((m): m is RegExpExecArray => m !== null)
  .map((m) => ({ name: m[1]!, banked: whole(m[2]!), ranks: Number(m[3]), spent: whole(m[4]!) }));
/** The ranks held at each snapshot, kind by kind, from the story's last line. */
const held = (() => {
  const line = /^Ranks held, in the buy order \(rank of each kind\): (.+)$/m.exec(modelOutputText);
  if (!line) throw new Error(`${MODEL_OUTPUT_FILE}: no line of the ranks held`);
  return Object.fromEntries(
    line[1]!.split('; ').map((part) => {
      const [name, ...rest] = part.split(' ');
      const pairs = rest.join(' ').split(', ').map((pair) => pair.split(' '));
      return [name!, Object.fromEntries(pairs.map(([kind, rank]) => [`up_${kind}`, Number(rank)]))];
    }),
  ) as Record<string, Record<string, number>>;
})();
const count = (ranks: Record<string, number>): number => Object.values(ranks).reduce((a, b) => a + b, 0);
const share = data.number('upgrade_spend_share');

describe('the expected rider with gold to spend', () => {
  it('reads the buy order from the model: every kind of the data once', () => {
    expect([...order].sort()).toEqual(upgradeKinds());
  }, PACK_MS);

  it('prices a rank as the plan\'s table of permanent upgrades does', () => {
    const table = balanceTables.find((t) => t.header.includes('Rank 1 to 5 prices'));
    expect(table).toBeDefined();
    const prices = table!.header.indexOf('Rank 1 to 5 prices');
    let read = 0;
    for (const row of table!.rows) {
      const kind = /`(up_\w+)`/.exec(row[0]!)?.[1];
      if (!kind) continue;
      const said = row[prices]!.split(' / ').map(whole);
      expect(said.length).toBe(upgradeRanks());
      said.forEach((price, i) => expect(rankPrice(kind, i + 1), `${kind} rank ${i + 1}`).toBe(price));
      read++;
    }
    expect(read).toBe(upgradeKinds().length);
  }, PACK_MS);

  it('holds, before every attempt of the plan\'s checked story, the ranks the story says', () => {
    expect(story.length).toBeGreaterThan(upgradeKinds().length);
    let banked = 0;
    for (const attempt of story) {
      expect(count(expectedRanks(banked, data, order)), `land ${attempt.land} level ${attempt.level}, ${banked} banked`).toBe(attempt.ranks);
      banked = attempt.after;
    }
  }, PACK_MS);

  it('spends at each snapshot of the story what the story says, kind by kind', () => {
    expect(snapshots.map((s) => s.name)).toEqual(Object.keys(held));
    for (const snap of snapshots) {
      const bought = ranksBought(snap.banked * share, order);
      expect(bought.count, snap.name).toBe(snap.ranks);
      expect(bought.spent, snap.name).toBe(snap.spent);
      const said = Object.fromEntries(Object.entries(held[snap.name]!).filter(([, rank]) => rank > 0));
      expect(expectedRanks(snap.banked, data, order), snap.name).toEqual(said);
      expect(bought.spent).toBeLessThanOrEqual(snap.banked * share);
    }
  }, PACK_MS);

  it('never holds more than every rank of every kind, however much is banked', () => {
    const all = snapshots.reduce((a, s) => Math.max(a, s.banked), 0) * upgradeKinds().length * upgradeRanks();
    const ranks = expectedRanks(all, data, order);
    expect(count(ranks)).toBe(upgradeKinds().length * upgradeRanks());
    for (const kind of upgradeKinds()) expect(ranks[kind]).toBe(upgradeRanks());
  }, PACK_MS);

  it('owns the Revive from the gold whose kept share reaches its price (BALANCE.md l.39), and not a coin before', () => {
    const price = data.number('single_revive');
    const at = price / (1 - share);
    expect(ownsRevive(at, data)).toBe(true);
    expect(ownsRevive(at - 1, data)).toBe(false);
    expect(ownsRevive(0, data)).toBe(false);
  }, PACK_MS);

  it('starts a later level with the campaign\'s ranks: no longer the rider none, and no first run of a save', () => {
    const land = data.tables.levels[0]!;
    const second = levelId({ land: land.number, level: land.levels[1]!.level });
    const view = viewOf(1, data);
    const first = story[0]!;
    const next = story[1]!;
    const none = riderStart('none', { level: second, view, modelWay: false, data });
    const expected = riderStart('expected', { level: second, view, modelWay: false, data, banked: first.after, buyOrder: order });
    expect(count(expected.permanentRanks)).toBe(next.ranks);
    expect(next.ranks).toBeGreaterThan(0);
    expect(expected.firstRun).toBe(false);
    expect(expected).not.toEqual(none);
    expect({ ...expected, permanentRanks: none.permanentRanks, firstRun: none.firstRun }).toEqual(none);
    // With nothing banked he is the rider none still (ruling O15), and gold without the order is refused.
    expect(riderStart('expected', { level: second, view, modelWay: false, data, banked: 0, buyOrder: order })).toEqual(none);
    expect(() => riderStart('expected', { level: second, view, modelWay: false, data, banked: first.after })).toThrow(/buy order/);
  }, PACK_MS);
});

describe('the campaign that banks the expected rider\'s gold', () => {
  const land = data.tables.levels[0]!;
  const levels = land.levels.slice(0, 3).map((l) => levelId({ land: land.number, level: l.level }));
  // The rides of a double: the gold a ride banks is no number of the game here, only a mark to follow.
  const GOLD = 7;
  const rides = (cleared: readonly boolean[]): CampaignRide[] => cleared.map((c) => ({ goldBanked: GOLD, cleared: c }));

  it('reads the two bounds of the model\'s campaign from the model', () => {
    expect(rule.stuckShare).toBeGreaterThan(0);
    expect(rule.stuckShare).toBeLessThan(1);
    expect(Number.isInteger(rule.maxAttempts)).toBe(true);
    expect(rule.maxAttempts).toBeGreaterThan(1);
  }, PACK_MS);

  it('rides a level once where every ride clears, and arrives at the next with the mean banked', async () => {
    const asked: { level: string; attempt: number; banked: number }[] = [];
    const out = await campaign(levels, rule, (level, attempt, banked) => {
      asked.push({ level, attempt, banked });
      return rides([true, true]);
    });
    expect(asked).toEqual(levels.map((level, i) => ({ level, attempt: 0, banked: i * GOLD })));
    expect(out.levels.map((l) => l.bankedOnArrival)).toEqual(levels.map((_, i) => i * GOLD));
    expect(out.banked).toBe(levels.length * GOLD);
    for (const l of out.levels) expect(l.stuck).toBe(0);
  }, PACK_MS);

  it('rides a level no ride clears as often as the model allows, each attempt with the gold of those before', async () => {
    const out = await campaign(levels.slice(0, 1), rule, () => rides([false, false]));
    expect(out.levels[0]!.attempts.length).toBe(rule.maxAttempts);
    expect(out.levels[0]!.attempts.map((a) => a.bankedBefore)).toEqual(Array.from({ length: rule.maxAttempts }, (_, k) => k * GOLD));
    expect(out.levels[0]!.stuck).toBe(1);
    expect(out.banked).toBe(rule.maxAttempts * GOLD);
  }, PACK_MS);

  it('sends back only the share still stuck: half clear, and half of the half rides again', async () => {
    const out = await campaign(levels.slice(0, 1), rule, () => rides([true, false]));
    const attempts = out.levels[0]!.attempts;
    let mass = 1;
    let banked = 0;
    let k = 0;
    while (mass > rule.stuckShare && k < rule.maxAttempts) {
      expect(attempts[k]!.share).toBe(mass);
      expect(attempts[k]!.bankedBefore).toBe(banked);
      banked += mass * GOLD;
      mass /= 2;
      k++;
    }
    expect(attempts.length).toBe(k);
    expect(out.banked).toBe(banked);
    expect(out.levels[0]!.stuck).toBe(mass);
  }, PACK_MS);

  it('refuses an attempt that gives no ride', async () => {
    await expect(campaign(levels.slice(0, 1), rule, () => [])).rejects.toThrow(/no ride/);
  }, PACK_MS);
});
