// The judged rider `expected` comes into a land as the riders' own command brings him (found Dec 10, 2026, MT,
// by the Land 7 team; the lead's ruling cap45 of 1:51 AM MT: "hand the lands arrival to riderStart as
// bots/command.ts does"). tools/lib/judged-ride.mjs started every rider with the level, the view, the model's
// way and the data alone, so `expected` was handed no gold, held no rank and no Revive in any land
// (bots/riders.ts, riderStart) and rode as the rider `none` under another name: MEASURED Dec 10, 2026, MT, on
// B2's data, the trial of land-7's set, 7 rides of 7 on LA7.1 and 32 of 32 on LA7.5 ended in death, and no
// seed of 20 held the unit. The riders' command hands him the gold the model's campaign has banked by the end
// of the land before, the model's buy order, and that he rode before (bots/command.ts, runCommand;
// bots/plan.ts, readLandArrival and the PICK there). The recorder hands the same, read from the same files.
// By doubles: what the recorder asks of riderStart and what start the run is made on; no ride is ridden.
// No number is typed: the lands and their levels are the data's, the gold the model's output's.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { recordRide } from '../../tools/lib/judged-ride.mjs';
import * as bots from '../../bots/index';
import * as dataIndex from '../../src/data/index';
import * as sim from '../../src/sim/index';
import type { RunStart, ViewSize } from '../../src/sim/contract/index';
import * as hudTop from '../../src/ui/hud-top';
import * as windowRule from '../../src/ui/window-rule';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: none of this folder's files stands on the runner's own limit (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT; tests/capture/time-limits.test.ts), and this one reads the plan's files for every land.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { seed: number };
const data = sim.buildData();
const io = { read: (file: string) => readFileSync(join(ROOT, file), 'utf8') };

/** The lands of the data in their order, and the first level of each. */
const lands = data.tables.levels.map((l) => l.number);
const firstLevelOf = (land: number): ReturnType<typeof bots.everyLevel>[number] => {
  const ofLand = bots.everyLevel(data).map((id) => ({ id, facts: bots.levelFactsOf(id, data) })).filter((l) => l.facts.land === land).sort((a, b) => a.facts.level - b.facts.level);
  if (ofLand.length === 0) throw new Error(`the data holds no level of land ${land}`);
  return ofLand[0]!.id;
};

/** A made-up window's view: the rules' own of the first row, so a run can be made on it. */
const madeStart: ViewSize = { w: sim.viewOf(1, data, 0).w, h: sim.viewOf(1, data, 0).h };
const viewOfKind = (): ViewSize => madeStart;

/**
 * The riders' module and the rules with three calls doubled: what riderStart is asked, on what start the run
 * is made, and a play that ends at once. Everything else is the real module.
 */
function doubled() {
  const asked: { rider: string; options: Record<string, unknown> }[] = [];
  const starts: RunStart[] = [];
  const double = {
    ...bots,
    barViewOf: () => ({ start: madeStart, teller: () => undefined }),
    riderStart: (rider: bots.RiderName, options: bots.RiderStartOptions) => { asked.push({ rider, options: { ...options } }); return bots.riderStart(rider, options); },
    playRun: () => ({ replay: { end: { route: 'clear' } } }),
  };
  const modules: Record<string, object> = { 'src/ui/window-rule.ts': windowRule, 'src/ui/hud-top.ts': hudTop, 'src/data/index.ts': dataIndex, 'bots/index.ts': double };
  const madeSim = { ...sim, createSim: (start: RunStart, ...rest: unknown[]) => { starts.push(structuredClone(start)); return (sim.createSim as (...given: unknown[]) => unknown)(start, ...rest); } };
  return { asked, starts, rules: { sim: madeSim, data, load: async (file: string) => modules[file]! } };
}

const askOf = (level: string, rider: string) => ({ level, rider, seed: cfg.seed, start: { view: madeStart, capRow: bots.CAP_ROW, viewOfKind, hudTop } });

/** What the riders' own command hands the rider `expected` in a land (bots/command.ts, runCommand): the same two files, the same two readers. */
function commandGold(land: number): { banked?: number; buyOrder?: readonly string[]; rodeBefore?: boolean } {
  const arrival = bots.readLandArrival(io.read(bots.CORRECTED_OUTPUT_FILE), bots.CORRECTED_OUTPUT_FILE, lands, land);
  return arrival.after === null ? {} : { banked: arrival.banked, buyOrder: bots.readBuyOrder(io.read(bots.MODEL_FILE)).value, rodeBefore: true };
}

const ranksOf = (start: RunStart): number => Object.values(start.permanentRanks ?? {}).reduce((sum, n) => sum + n, 0);

describe('the judged rider `expected`, as the recorder starts him', () => {
  it('the data holds more than one land, and the model\'s campaign has banked gold before every land after the first', () => {
    expect(lands.length).toBeGreaterThan(1);
    expect(commandGold(lands[0]!)).toEqual({});
    for (const land of lands.slice(1)) expect(commandGold(land).banked, `land ${land}`).toBeGreaterThan(0);
  });

  it('is handed the gold of the land before, the model\'s buy order and that he rode before, in every land: what the riders\' command hands him', async () => {
    for (const land of lands) {
      const d = doubled();
      await recordRide(d.rules, io, askOf(firstLevelOf(land), 'expected'));
      expect(d.asked.length, `land ${land}`).toBe(1);
      const { banked, buyOrder, rodeBefore } = d.asked[0]!.options;
      const gold = commandGold(land);
      expect({ ...(banked === undefined ? {} : { banked }), ...(buyOrder === undefined ? {} : { buyOrder }), ...(rodeBefore === undefined ? {} : { rodeBefore }) }, `land ${land}`).toEqual(gold);
    }
  });

  it('starts his run on the start the riders\' command starts him on: his ranks and his Revive in a later land, a first Ride in the first', async () => {
    for (const land of lands) {
      const level = firstLevelOf(land);
      const d = doubled();
      await recordRide(d.rules, io, askOf(level, 'expected'));
      const want = bots.riderStart('expected', { level, view: madeStart, modelWay: false, data, ...commandGold(land) });
      expect(d.starts, `land ${land}`).toEqual([want]);
      const none = bots.riderStart('none', { level, view: madeStart, modelWay: false, data });
      if (land === lands[0]) expect(ranksOf(d.starts[0]!)).toBe(ranksOf(none));
      else {
        // He is no longer the rider `none` under another name: he holds ranks, and the Revive where his gold buys it.
        expect(ranksOf(d.starts[0]!), `land ${land}`).toBeGreaterThan(ranksOf(none));
        expect(d.starts[0]!.purchases?.revive === true, `land ${land}`).toBe(bots.ownsRevive(commandGold(land).banked!, data));
        expect(d.starts[0]!.firstRun, `land ${land}`).toBe(false);
      }
    }
  });

  it('holds in every land the ranks the model\'s campaign arrives with (the corrected output\'s row of the land, "Ranks on arrival")', async () => {
    for (const land of lands) {
      const d = doubled();
      await recordRide(d.rules, io, askOf(firstLevelOf(land), 'expected'));
      const model = bots.readModelCampaign(io.read(bots.CORRECTED_OUTPUT_FILE), bots.CORRECTED_OUTPUT_FILE, land);
      expect(ranksOf(d.starts[0]!), `land ${land} (${model.file} l.${model.line})`).toBe(model.value.ranksOnArrival);
    }
  });

  it('refuses to mark as a save\'s first run a ride whose rider rode before: the mark would undo his start', async () => {
    // The riders builder's finding of Dec 10, 2026, 2:09 AM MT: the recorder set `firstRun` over the start the
    // riders made, so a later land's `expected` asked with it would ride as a new save holding ranks.
    for (const land of lands.slice(1)) {
      const d = doubled();
      await expect(recordRide(d.rules, io, { ...askOf(firstLevelOf(land), 'expected'), firstRun: true }), `land ${land}`).rejects.toThrow(/rode before/);
      expect(d.starts, `land ${land}`).toEqual([]);
    }
    // Where the riders' start is a first run or says nothing of it, the mark stands as it did.
    for (const rider of bots.RIDER_NAMES) {
      const level = firstLevelOf(lands[0]!);
      const d = doubled();
      await recordRide(d.rules, io, { ...askOf(level, rider), firstRun: true });
      expect(d.starts, rider).toEqual([{ ...bots.riderStart(rider, { level, view: madeStart, modelWay: false, data }), firstRun: true }]);
    }
  });

  it('hands the other riders no gold: their starts are as they were, so no stored ride of theirs moves', async () => {
    for (const rider of bots.RIDER_NAMES.filter((name) => name !== 'expected')) {
      for (const land of lands) {
        const level = firstLevelOf(land);
        const d = doubled();
        await recordRide(d.rules, io, askOf(level, rider));
        expect(Object.keys(d.asked[0]!.options).sort(), `${rider}, land ${land}`).toEqual(['data', 'level', 'modelWay', 'view']);
        expect(d.starts, `${rider}, land ${land}`).toEqual([bots.riderStart(rider, { level, view: madeStart, modelWay: false, data })]);
      }
    }
  });
});
