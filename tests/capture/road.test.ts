// A PLAYER'S ROAD THROUGH THE APP FROM A FIRST LAUNCH: A RIDE WON, WHAT ITS GOLD BUYS, THE NEXT LEVEL, A RIDE
// LOST, RETRY, AND THE SAVE MET AGAIN (row O1715 of the keeper's list: "a player's hands from the Victory of
// level 1 to level 8 of land 1 in the app", ridden once on Dec 6, 2026 by a probe that no test held and whose
// files are gone).
// What stood before: tests/app/ holds each screen's presses by its own reducer, tests/app/mount-road.test.ts
// the road after a lord's Victory on a quiet field, the play proof (tools/playproof.mjs) one ride of a page
// from its Title to its results. No test rides the REAL field of a level in the app's own core, with the save,
// and then goes on by the screens a player goes on by: nothing held that the gold a ride banks is the gold the
// Upgrades show, that a rank bought there is in the start of the next ride, or that NEXT LEVEL and RETRY lead
// to the level they name.
// THE ROAD, in the first window of the config, on the app's core (src/app/core.ts) over a save that holds
// nothing (src/app/save, a door in memory), every press the app's own press of a control by its id (Core.act,
// as a pointer, a key and a controller's button reach it):
//   1. Title of a first launch > RIDE: the first ride's level, the config's seed. Ridden whole by the riders'
//      rider (bots/policy.ts: decide and makeMind with RIDES_WITH, as the play proof's page is ridden), his
//      steer given to Core.steer, his cards and chests pressed by their controls.
//   2. Its results > UPGRADES: the purse is the save's before the ride and what the ride banked. BUY is dead on
//      a row the purse does not pay. The first BUY is answered with Cancel, which buys nothing; then down the
//      list, BUY and the yes wherever the purse pays, until it pays for nothing: each takes its price as the
//      app's own binder names it and gives one rank. Back returns to the results.
//   3. NEXT LEVEL > Loadout > RIDE OUT: the land's next level, a seed no ride before had, the ranks bought in
//      its start. This ride the knight is steered nowhere and takes the first card of each hand: he falls.
//   4. Defeat: no NEXT LEVEL there. UPGRADES (the purse again by the sum), Back, RETRY > Loadout > RIDE OUT:
//      the same level again, another seed, the ranks in its start. Ridden whole by the rider, to whichever end.
//   5. MAIN MENU; and a second core over what the first save's door holds stands on the Title of a returning
//      player with that purse and those ranks.
//   Each ride's recording, played by the rules alone (tools/lib/replay-run.mjs, checkFile), meets every
//   checkpoint and the end.
// The built page's half (the mouse and the keys, or a finger, in the machine's Chromium, to the land's eighth
// level or its lord, with the pictures of each screen) is tests/capture/road-page-check.mjs, run by hand; here
// is no browser.
// No number of the game is typed: the level is the first ride's, the land's order the data's
// (src/data/levels.json), the seed and the window the config's, the prices the binder's, the rider's length
// and guard the riders' own.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { NOT_JUDGED_WHY } from './not-judged.setup';
import { SEAM } from '../../tools/playproof.mjs';
import { checkFile, differenceWords } from '../../tools/lib/replay-run.mjs';
import { configWindows } from '../../tools/lib/views-read.mjs';
import * as bots from '../../bots/index';
import { BACK, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import * as dataIndex from '../../src/data/index';
import * as sim from '../../src/sim/index';
import type { InputBody, ReplayFile, State } from '../../src/sim/contract/index';
import * as confirm from '../../src/ui/binders/buy_confirm';
import * as loadout from '../../src/ui/binders/loadout';
import * as mainMenu from '../../src/ui/binders/main_menu';
import * as results from '../../src/ui/binders/results';
import * as upgrades from '../../src/ui/binders/upgrades';
import type { ForgeView } from '../../src/ui/binders/upgrades';
import { LIVE_SCREENS } from '../../src/ui/flow';
import * as hudTop from '../../src/ui/hud-top';
import * as windowRule from '../../src/ui/window-rule';

/**
 * The time one ride of this file may take, in milliseconds, and the rides of its road: numbers of this file's
 * own and no numbers of the game (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that
 * rides the real loop). The road is ridden once, before the tests, and each test reads what it left: its
 * limit is one ride's for each of its rides, written as a plain whole number, as the folder's own rule reads
 * a limit (tests/capture/time-limits.test.ts), and held to that product by a test below.
 */
const RIDE_LIMIT_MS = 240_000;
const RIDES = 3;
const ROAD_LIMIT_MS = 720_000;
vi.setConfig({ testTimeout: RIDE_LIMIT_MS, hookTimeout: ROAD_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const text = (file: string): string => readFileSync(join(ROOT, file), 'utf8');
type Config = { seed: number; windows: Record<string, { width: number; height: number }> };
const cfg = JSON.parse(text('config/showcase.json')) as Config;
const windows = configWindows(cfg) as Record<string, { width: number; height: number }>;
const WINDOW = Object.keys(windows)[0]!;
const data = sim.buildData();
const modules: Record<string, object> = { 'src/ui/window-rule.ts': windowRule, 'src/ui/hud-top.ts': hudTop, 'src/data/index.ts': dataIndex, 'bots/index.ts': bots };
const rules = { sim, data, load: async (file: string) => modules[file]! };

/** The first ride's level, and the level after it in its land, by the data's own order of the land. */
const FIRST = sim.firstRideStart(data).level;
type LandsFile = { lands: { number: number; levels: { level: number }[] }[] };
const LAND = (JSON.parse(text('src/data/levels.json')) as LandsFile).lands
  .map((land) => land.levels.map((l) => sim.levelId({ land: land.number, level: l.level } as Parameters<typeof sim.levelId>[0])))
  .find((ids) => ids.includes(FIRST))!;
const SECOND = LAND[LAND.indexOf(FIRST) + 1]!;

/** The rider's reading of the plan, as the play proof reads it for the page's rider. */
const score = bots.readCardScore(text(bots.MODEL_FILE)).value;
const recipes = bots.readRecipes(text(bots.SYSTEMS_FILE), text(bots.BUILD_FILE), bots.weaponIdsByName(data)).value;

const RESULTS = SEAM.screens.results as string[];
const VICTORY = RESULTS.find((id) => /victory/.test(id))!;
const DEFEAT = RESULTS.find((id) => /defeat/.test(id))!;
const HAND_SCREEN = SEAM.screens.hand as string;
const card = (position: number): string => SEAM.controls.card(position) as string;
/** The buttons of a results screen that are the app's own words and no binder's (src/app/core.ts). */
const RESULT_UPGRADES = 'run.result.upgrades';
const RESULT_RETRY = 'run.result.retry';
const RESULT_MAIN = 'run.result.main_menu';

const said = (core: Core): string => `${core.screen().id}/${core.screen().moment ?? ''}`;
/** The ranks above none, as words two lists of them are laid side by side by. */
const ranksWords = (ranks: Record<string, number> | undefined): string => JSON.stringify(Object.entries(ranks ?? {}).filter(([, n]) => n > 0).sort(([x], [y]) => (x < y ? -1 : 1)));

/** The control that is a player's press for an answer of the rider; null where the rider's word is a steer. */
function controlOf(input: InputBody, state: State): string | null {
  if (input.type === 'steer') return null;
  if (input.type === 'pick') return card(input.position);
  if (input.type === 'prompt' && input.prompt === 'chestCollect') return SEAM.controls.collect as string;
  if (input.type === 'prompt' && input.prompt === 'chestChoice') {
    // A chest's choice is pressed by its place among the choices on show (tools/playproof.mjs, liveRiderEntry).
    const overlay = state.run.overlay;
    const at = input.choice === null || overlay === null || overlay.kind !== 'chest' ? -1 : overlay.choices.findIndex((c) => JSON.stringify(c) === JSON.stringify(input.choice));
    return at >= 0 ? card(at) : (SEAM.controls.notNow as string);
  }
  throw new Error(`the rider answers with ${JSON.stringify(input)}, which this road names no control for (no Pause is opened, no card banished and no Revive bought on it)`);
}

/** The steps still to pass before the open hand takes an answer. */
const guardLeft = (state: State): number => {
  const overlay = state.run.overlay;
  return overlay !== null && 'inputFrom' in overlay ? Math.max(0, overlay.inputFrom - state.run.gateTick) : 0;
};

interface Ridden {
  level: string;
  seed: number;
  ranks: Record<string, number>;
  route: string | null;
  banked: number;
  steps: number;
  /** The presses the ride took: cards, chests' own (Skip of a reveal, Continue of a change), and those the app refused. */
  presses: { taken: number; own: number; refused: number };
  stands: { id: string; moment: string | null };
  replay: ReplayFile;
  check: { equal: boolean; words: string; checkpoints: number; matched: number };
}

/**
 * The ride that has begun, to its results screen. `how`: by the riders' rider, or by a knight steered nowhere
 * who takes the first card of each hand (the standing knight of tests/capture/fall-press.test.ts).
 */
function ride(core: Core, how: 'rider' | 'stands'): Ridden {
  const state = (): State => core.state()!;
  const begun = core.replay()!;
  const level = begun.start.level;
  const facts = bots.levelFactsOf(level, data);
  const guard = bots.STEP_GUARD * Math.round(facts.lengthS * data.stepHz);
  const mind = bots.makeMind({ ...bots.RIDES_WITH, data, seed: begun.seed, score, recipes, modelWay: false, lord: facts.lord });
  const presses = { taken: 0, own: 0, refused: 0 };
  const at = (): string => `${level}, step ${state().run.gateTick}, ${said(core)}`;
  for (let calls = 0; state().run.end === null; calls++) {
    if (calls > guard) throw new Error(`the ride met no end in ${guard} calls of the loop, the riders' guard (${at()})`);
    if (how === 'rider') {
      for (const input of bots.decide(state(), mind)) {
        if (input.type === 'steer') { core.steer(input.x, input.y); continue; }
        let taken = core.act(controlOf(input, state())!);
        if (taken === 'none' && input.type === 'prompt') {
          // A chest still being shown has no Collect yet: its Skip, or the Continue of a reveal at rest (the play proof's chestOwnPress).
          for (const own of [SEAM.controls.chestSkip, SEAM.controls.revealContinue] as string[]) {
            taken = core.act(own);
            if (taken !== 'none') { presses.own += 1; break; }
          }
        } else if (taken !== 'none') presses.taken += 1;
        if (taken === 'none') presses.refused += 1;
      }
    } else if (core.screen().id === HAND_SCREEN) {
      if (guardLeft(state()) === 0 && core.act(card(0)) !== 'none') presses.taken += 1;
    } else if (!LIVE_SCREENS.includes(core.screen().id)) {
      throw new Error(`the standing knight met a screen this ride answers nothing to (${at()})`);
    }
    core.step();
  }
  const steps = state().run.gateTick;
  // The moment after the end (a death's): the app's own calls, until a results screen stands.
  for (let calls = 0; !RESULTS.includes(core.screen().id); calls++) {
    if (calls > guard) throw new Error(`no results screen stands ${guard} calls after the end (${at()})`);
    core.step();
  }
  const replay = core.replay()!;
  const check = checkFile(rules, replay) as { equal: boolean; checkpoints: number; matched: number };
  const end = state().run.end!;
  return {
    level, seed: replay.seed, ranks: { ...replay.start.permanentRanks }, route: end.route, banked: end.bankedGold, steps, presses,
    stands: { id: core.screen().id, moment: core.screen().moment ?? null }, replay,
    check: { equal: check.equal, words: differenceWords(check) as string, checkpoints: check.checkpoints, matched: check.matched },
  };
}

interface Bought { id: string; price: number; goldBefore: number; goldAfter: number; rankBefore: number; rankAfter: number; owned: boolean; stands: string; saved: number }
interface Forge {
  /** The screen the Upgrades were opened from, the purse they showed and the save held then, what was bought, and where Back led. */
  from: string;
  opened: string;
  gold: number;
  saved: number;
  /** BUY pressed on each row the purse did not pay for, before anything was bought: what the app said of it. */
  dead: { id: string; taken: string }[];
  cancel: { id: string; asked: string; back: string; gold: number; ranks: string } | null;
  bought: Bought[];
  after: { gold: number; ranks: Record<string, number>; singles: string[] };
  back: string;
}

/** The Upgrades from the results that stand: opened, bought down the list while the purse pays, and left by Back. */
async function forge(core: Core, saves: Saves, cancelFirst: boolean): Promise<Forge> {
  const from = said(core);
  expect(core.act(RESULT_UPGRADES)).toBe('screen');
  const view = (): ForgeView => core.view() as ForgeView;
  const rows = [...upgrades.KINDS.map((k) => k.id), ...upgrades.SINGLES];
  const got: Forge = { from, opened: said(core), gold: view().gold as number, saved: saves.account().gold, dead: [], cancel: null, bought: [], after: null as unknown as Forge['after'], back: '' };
  // The rows the purse does not pay for: BUY is dead on each.
  for (const id of rows) {
    core.act(upgrades.rowControl(id));
    if (!upgrades.pays(view(), upgrades.priceOf(view(), id))) got.dead.push({ id, taken: core.act(upgrades.BUY) });
  }
  // The most purchases a purse could make: every rank of every kind and every single; a guard of the loop, not a number of the game.
  const most = upgrades.KINDS.length * upgrades.rankCap() + upgrades.SINGLES.length;
  for (let lit = 1; lit > 0;) {
    lit = 0;
    for (const id of rows) {
      core.act(upgrades.rowControl(id));
      const before = view();
      const price = upgrades.priceOf(before, id);
      if (price === null || !upgrades.pays(before, price)) continue;
      if (got.bought.length >= most) throw new Error(`the Upgrades still sell after ${most} purchases, more than there are ranks and singles`);
      const stood = core.screen().id;
      if (cancelFirst && got.cancel === null) {
        core.act(upgrades.BUY);
        const asked = said(core);
        core.act(confirm.CANCEL);
        await saves.retry();
        got.cancel = { id, asked, back: said(core), gold: view().gold as number, ranks: ranksWords(view().ranks) };
        expect(got.cancel.gold).toBe(before.gold);
        expect(got.cancel.ranks).toBe(ranksWords(before.ranks));
      }
      core.act(upgrades.BUY);
      if (core.screen().id !== stood) core.act(confirm.CONFIRM);
      await saves.retry();
      const after = view();
      got.bought.push({
        id, price, goldBefore: before.gold as number, goldAfter: after.gold as number, rankBefore: upgrades.rankOf(before, id), rankAfter: upgrades.rankOf(after, id),
        owned: after.singles.includes(id), stands: core.screen().id, saved: saves.account().gold,
      });
      lit += 1;
    }
  }
  got.after = { gold: view().gold as number, ranks: { ...view().ranks }, singles: [...view().singles] };
  expect(core.act(BACK)).toBe('screen');
  got.back = said(core);
  return got;
}

interface Road {
  opened: { id: string; moment: string | null };
  purse0: number;
  rides: Ridden[];
  forges: Forge[];
  /** What the presses between the rides said, and the screen each led to. */
  ways: { pressed: string; taken: string; opened: string }[];
  nextOnDefeat: string;
  main: string;
  met: { id: string; moment: string | null; gold: number; ranks: string };
  saved: { gold: number; ranks: string };
}

let road: Road;

beforeAll(async () => {
  // On data that is not the MANIFEST's the road is not ridden: its rides would be refused when played again
  // (row O2013), and every case of this file is skipped with that reason (tests/capture/not-judged.setup.ts).
  if (NOT_JUDGED_WHY !== null) return;
  const kept = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(kept) });
  await saves.open();
  const core = createCore({ window: windowRule.referenceWindow(WINDOW, windows[WINDOW]!), seed: cfg.seed, saves });
  const got: Road = { opened: { id: core.screen().id, moment: core.screen().moment ?? null }, purse0: saves.account().gold, rides: [], forges: [], ways: [], nextOnDefeat: '', main: '', met: null as unknown as Road['met'], saved: null as unknown as Road['saved'] };
  const way = (pressed: string): void => { const taken = core.act(pressed); got.ways.push({ pressed, taken, opened: said(core) }); };

  // 1. The Title of a first launch, and the first ride whole by the rider.
  way(SEAM.lead(core.screen()) as string);
  got.rides.push(ride(core, 'rider'));
  await saves.retry();
  // 2. What its gold buys.
  got.forges.push(await forge(core, saves, true));
  // 3. NEXT LEVEL, the Loadout, RIDE OUT: the knight steered nowhere.
  way(results.NEXT);
  way(loadout.RIDE_OUT);
  got.rides.push(ride(core, 'stands'));
  await saves.retry();
  // 4. The Defeat: no NEXT LEVEL; the Upgrades; RETRY, the Loadout, RIDE OUT: the rider again.
  got.nextOnDefeat = core.act(results.NEXT);
  got.forges.push(await forge(core, saves, false));
  way(RESULT_RETRY);
  way(loadout.RIDE_OUT);
  got.rides.push(ride(core, 'rider'));
  await saves.retry();
  got.forges.push(await forge(core, saves, false));
  // 5. MAIN MENU; and the save met again by a second core over what the door holds.
  way(RESULT_MAIN);
  got.main = core.screen().id;
  await saves.retry();
  got.saved = { gold: saves.account().gold, ranks: ranksWords(saves.account().ranks) };
  const again = createSaves({ door: memoryDoor(new Map(kept)) });
  await again.open();
  const second = createCore({ window: windowRule.referenceWindow(WINDOW, windows[WINDOW]!), seed: cfg.seed, saves: again });
  got.met = { id: second.screen().id, moment: second.screen().moment ?? null, gold: again.account().gold, ranks: ranksWords(again.account().ranks) };
  road = got;
  const words = got.rides.map((r, i) => `ride ${i + 1} ${r.level} seed ${r.seed}: ${r.route} at step ${r.steps}, banked ${r.banked}, ${r.stands.id}, replay ${r.check.matched} of ${r.check.checkpoints}`).join('; ');
  console.log(`road: ${WINDOW}: ${words}; bought ${got.forges.map((f) => f.bought.map((b) => b.id).join(',') || 'nothing').join(' | ')}; the purse at the end ${got.saved.gold}`);
}, ROAD_LIMIT_MS);

describe('a player\'s road from a first launch: a ride won, what its gold buys, the next level, a ride lost, Retry', () => {
  it('the road is the land\'s first two levels, and its rides are as many as this file names', () => {
    expect(SECOND).toBeDefined();
    expect(SECOND).not.toBe(FIRST);
    expect(road.rides.length).toBe(RIDES);
    expect(ROAD_LIMIT_MS).toBe(RIDE_LIMIT_MS * RIDES);
  });

  it('a save that holds nothing opens on the Title of a first ride, and RIDE begins the first ride\'s level on the config\'s seed with nothing bought', () => {
    expect(road.opened).toEqual({ id: SEAM.routes.first.screen, moment: SEAM.routes.first.moment });
    expect(road.ways[0]!.taken).not.toBe('none');
    const first = road.rides[0]!;
    expect(first.level).toBe(FIRST);
    expect(first.seed).toBe(cfg.seed);
    expect(ranksWords(first.ranks)).toBe(ranksWords({}));
  });

  it('the rider wins the first ride: Victory stands, and its recording played by the rules alone meets every checkpoint and the end', () => {
    const first = road.rides[0]!;
    expect(first.route).toBe('clear');
    expect(first.stands.id).toBe(VICTORY);
    expect(first.presses.taken).toBeGreaterThan(0);
    expect(first.check.words).toBe('');
    expect(first.check.equal).toBe(true);
  });

  it('every ride\'s recording plays to the same end by the rules alone, and each ride after the first has a seed no ride before had', () => {
    road.rides.forEach((r, i) => {
      expect(r.check.words).toBe('');
      expect(r.check.equal).toBe(true);
      expect(r.replay.steps).toBe(r.steps);
      expect(road.rides.slice(0, i).map((b) => b.seed)).not.toContain(r.seed);
    });
  });

  it('the Upgrades after each ride show the purse of before the ride and what the ride banked, and the save holds the same', () => {
    let purse = road.purse0;
    road.forges.forEach((f, i) => {
      expect(upgrades.screens as readonly string[]).toContain(f.opened.split('/')[0]);
      expect(f.gold).toBe(purse + road.rides[i]!.banked);
      expect(f.saved).toBe(f.gold);
      purse = f.after.gold;
    });
    expect(road.rides[0]!.banked).toBeGreaterThan(0);
    expect(road.saved.gold).toBe(purse);
  });

  it('BUY is dead on a row the purse does not pay for; the first BUY asks, and Cancel buys nothing and returns', () => {
    for (const f of road.forges) for (const d of f.dead) expect(d.taken).toBe('none');
    const cancel = road.forges[0]!.cancel;
    expect(cancel).not.toBeNull();
    expect(confirm.screens as readonly string[]).toContain(cancel!.asked.split('/')[0]);
    expect(upgrades.screens as readonly string[]).toContain(cancel!.back.split('/')[0]);
    expect(cancel!.gold).toBe(road.forges[0]!.gold);
  });

  it('each purchase takes the price the binder names and gives one rank, the save holds the purse after it, and the first purse buys something', () => {
    expect(road.forges[0]!.bought.length).toBeGreaterThan(0);
    for (const f of road.forges) {
      for (const b of f.bought) {
        expect(b.goldAfter).toBe(b.goldBefore - b.price);
        expect(b.saved).toBe(b.goldAfter);
        expect(upgrades.screens as readonly string[]).toContain(b.stands);
        if (upgrades.isSingle(b.id)) expect(b.owned).toBe(true);
        else expect(b.rankAfter).toBe(b.rankBefore + 1);
      }
      // When the list is left the purse pays for no row more.
      const left = { gold: f.after.gold, ranks: f.after.ranks, singles: f.after.singles, selected: '' } as ForgeView;
      for (const id of [...upgrades.KINDS.map((k) => k.id), ...upgrades.SINGLES]) expect(upgrades.pays(left, upgrades.priceOf(left, id))).toBe(false);
    }
  });

  it('Back from the Upgrades returns to the results they were opened from', () => {
    for (const f of road.forges) expect(f.back).toBe(f.from);
  });

  it('NEXT LEVEL of the Victory opens the Loadout, and RIDE OUT begins the land\'s next level with the ranks bought in its start', () => {
    const [next, out] = [road.ways[1]!, road.ways[2]!];
    expect(next).toMatchObject({ pressed: results.NEXT, taken: 'screen' });
    expect(loadout.screens as readonly string[]).toContain(next.opened.split('/')[0]);
    expect(out.pressed).toBe(loadout.RIDE_OUT);
    expect(out.taken).not.toBe('none');
    const second = road.rides[1]!;
    expect(second.level).toBe(SECOND);
    expect(ranksWords(second.ranks)).toBe(ranksWords(road.forges[0]!.after.ranks));
    expect(ranksWords(second.ranks)).not.toBe(ranksWords({}));
  });

  it('the knight steered nowhere falls: Defeat stands, it shows no NEXT LEVEL, and its gold is banked', () => {
    const second = road.rides[1]!;
    expect(second.route).toBe('death');
    expect(second.stands.id).toBe(DEFEAT);
    expect(road.nextOnDefeat).toBe('none');
    expect(second.banked).toBeGreaterThanOrEqual(0);
  });

  it('RETRY of the Defeat opens the Loadout, and RIDE OUT begins the same level again with the ranks bought by then', () => {
    const [retry, out] = [road.ways[3]!, road.ways[4]!];
    expect(retry).toMatchObject({ pressed: RESULT_RETRY, taken: 'screen' });
    expect(loadout.screens as readonly string[]).toContain(retry.opened.split('/')[0]);
    expect(out.pressed).toBe(loadout.RIDE_OUT);
    expect(out.taken).not.toBe('none');
    const third = road.rides[2]!;
    expect(third.level).toBe(SECOND);
    expect(ranksWords(third.ranks)).toBe(ranksWords(road.forges[1]!.after.ranks));
    expect(RESULTS).toContain(third.stands.id);
  });

  it('MAIN MENU of the last results opens Main, and a second core over what the save\'s door holds meets a returning player with that purse and those ranks', () => {
    expect(road.ways[5]).toMatchObject({ pressed: RESULT_MAIN, taken: 'screen' });
    expect(mainMenu.screens as readonly string[]).toContain(road.main);
    expect({ id: road.met.id, moment: road.met.moment }).toEqual({ id: SEAM.routes.returning.screen, moment: SEAM.routes.returning.moment });
    expect(road.met.gold).toBe(road.saved.gold);
    expect(road.met.ranks).toBe(road.saved.ranks);
    expect(road.met.ranks).toBe(ranksWords(road.forges[RIDES - 1]!.after.ranks));
  });
});
