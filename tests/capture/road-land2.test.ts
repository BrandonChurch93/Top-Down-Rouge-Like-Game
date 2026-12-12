// A PLAYER'S OWN SAVE REACHES A RUN'S START IN THE SECOND LAND BY HIS OWN ROAD (the last open thing of row O456
// of the keeper's list, "--lands from a real save", lent by the capture's builder on Dec 10, 2026, 9:05 AM MT:
// "from a save that has cleared LA1.8, by the page's own buttons and keys: LA1.9, your lord at LA1.10, his
// Victory, then World Map / Land view / Level Select of Land 2, Loadout, RIDE OUT, LA2.1 begun").
// What stood before: tests/capture/road.test.ts rides the first two levels from a first launch and meets the
// save again; tests/app/mount-road.test.ts holds the road after a lord's Victory on a QUIET field with the
// lord's fall laid in the state by hand, and stops at the World Map. Nothing rode the land's own levels to its
// lord on the real field with what a player's gold buys, let the lord fall by the rules, and went on by the
// screens into the next land.
// THE ROAD, in the first window of the config, on the app's core (src/app/core.ts), every press the app's own
// press of a control by its id (Core.act):
//   1. A save that holds nothing: Title of a first launch > RIDE, and then level after level of the first
//      ride's land as tests/capture/road-page-check.mjs goes: each ride whole by the riders' rider; on its
//      results UPGRADES, BUY down the list wherever the purse pays, Back; on a Victory NEXT LEVEL, on a Defeat
//      RETRY; the Loadout; RIDE OUT. To the Victory of the level the row names (SAVED_AFTER).
//   2. THE SAVE: MAIN MENU of that Victory, and what the save's door holds then is copied. A SECOND core over
//      the copy is the player who comes back: Title of a returning player > Main > LEVEL SELECT > the World Map
//      > ENTER > the Land view on the level to win next > START > the Loadout > RIDE OUT.
//   3. The land's levels after it to its last, the lord's, as in 1.
//   4. The lord's Victory: no NEXT LEVEL there; CONTINUE > the mount won > CONTINUE > the World Map with the fog
//      lifting over the land after; that land's plaque; ENTER > its Land view on its first level > START > the
//      Loadout > RIDE OUT: a ride of the first level of the land after has begun and takes a step.
//   The recording of the ride the lord fell in, played by the rules alone (tools/lib/replay-run.mjs,
//   checkFile), meets every checkpoint and the end.
// PICK (the row names no purchases and no patience): the purchases are road-page-check.mjs's own pick (down
// the list from its top until a whole pass buys nothing); a level lost TRIES times running ends the road, and
// the tests of what lies past it are red: that is a thing a player would meet. To undo: `buys`, `TRIES`.
// The hands of a ride and of the Upgrades are those of tests/capture/road.test.ts, carried here because a test
// file gives no word to another (asked of its owner as a module; to swap when he exports them).
// The built page's half (a device in the machine's Chromium, the page's own save) is
// tests/capture/road-land2-page-check.mjs, run by hand; here is no browser.
// No number of the game is typed: the levels and the lands are the data's (src/data/levels.json), the seed and
// the window the config's, the prices the binder's, the rider's length and guard the riders' own; SAVED_AFTER
// is the row's own name of a level and is held to be a level of the first ride's land before its last.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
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
import * as landView from '../../src/ui/binders/land_view';
import type { LandView } from '../../src/ui/binders/land_view';
import * as loadout from '../../src/ui/binders/loadout';
import * as mainMenu from '../../src/ui/binders/main_menu';
import * as mountWon from '../../src/ui/binders/mount_won';
import * as results from '../../src/ui/binders/results';
import * as upgrades from '../../src/ui/binders/upgrades';
import type { ForgeView } from '../../src/ui/binders/upgrades';
import * as worldMap from '../../src/ui/binders/world_map';
import type { MapView } from '../../src/ui/binders/world_map';
import * as hudTop from '../../src/ui/hud-top';
import * as windowRule from '../../src/ui/window-rule';

/**
 * The whole road by the rider is ridden only when asked: `ROAD_LAND2=ride npx vitest run tests/capture/road-land2.test.ts`
 * (as many whole rides as the land has levels and the rider has falls: more than half an hour). Without the
 * switch this file rides THE DOOR alone: one level on a quiet field, the lord's fall laid in its state, and
 * the screens from his Victory into the land after.
 */
const RIDE = process.env['ROAD_LAND2'] === 'ride';
/** The level the row names: the save is copied at its Victory and met again by a second core. */
const SAVED_AFTER = 'LA1.8';
/** PICK: how often a player of this road tries a level again before the road is said to end there (road-page-check.mjs's own patience). */
const TRIES = 8;
/**
 * The time one ride may take, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000
 * for a test that rides the real loop), and the most rides the road can hold: numbers of this file's own and
 * no numbers of the game. The road is ridden once, before the tests, and each test reads what it left.
 */
const RIDE_LIMIT_MS = 240_000;

const ROOT = join(import.meta.dirname, '..', '..');
const text = (file: string): string => readFileSync(join(ROOT, file), 'utf8');
type Config = { seed: number; windows: Record<string, { width: number; height: number }> };
const cfg = JSON.parse(text('config/showcase.json')) as Config;
const windows = configWindows(cfg) as Record<string, { width: number; height: number }>;
const WINDOW = Object.keys(windows)[0]!;
const data = sim.buildData();
const modules: Record<string, object> = { 'src/ui/window-rule.ts': windowRule, 'src/ui/hud-top.ts': hudTop, 'src/data/index.ts': dataIndex, 'bots/index.ts': bots };
const rules = { sim, data, load: async (file: string) => modules[file]! };

/** The lands in the data's order, each with its levels as the rules name them. */
type LandsFile = { lands: { number: number; levels: { level: number }[] }[] };
const LANDS = (JSON.parse(text('src/data/levels.json')) as LandsFile).lands
  .map((land) => ({ number: land.number, levels: land.levels.map((l) => sim.levelId({ land: land.number, level: l.level } as Parameters<typeof sim.levelId>[0])) }));
const FIRST = sim.firstRideStart(data).level;
const HOME = LANDS.find((land) => land.levels.includes(FIRST))!;
const AFTER = LANDS[LANDS.indexOf(HOME) + 1]!;
const ROAD = HOME.levels.slice(HOME.levels.indexOf(FIRST));
const LORDS = ROAD[ROAD.length - 1]!;
/**
 * The time the whole road may take, in milliseconds: every level of the road lost and won TRIES times at the
 * ride's limit. Written out, because the folder's rule (tests/capture/time-limits.test.ts) reads a limit as a
 * plain whole number; a test of the door below holds it to that product of the data's road.
 */
const ROAD_LIMIT_MS = 19_200_000;
vi.setConfig({ testTimeout: RIDE_LIMIT_MS, hookTimeout: ROAD_LIMIT_MS });

/** The rider's reading of the plan, as the play proof reads it for the page's rider. */
const score = bots.readCardScore(text(bots.MODEL_FILE)).value;
const recipes = bots.readRecipes(text(bots.SYSTEMS_FILE), text(bots.BUILD_FILE), bots.weaponIdsByName(data)).value;

const RESULTS = SEAM.screens.results as string[];
const VICTORY = RESULTS.find((id) => /victory/.test(id))!;
const card = (position: number): string => SEAM.controls.card(position) as string;
/** The buttons of a results screen that are the app's own words and no binder's (src/app/core.ts). */
const RESULT_UPGRADES = 'run.result.upgrades';
const RESULT_RETRY = 'run.result.retry';
const RESULT_MAIN = 'run.result.main_menu';

const said = (core: Core): string => `${core.screen().id}/${core.screen().moment ?? ''}`;
/** The ranks above none, as words two lists of them are laid side by side by. */
const ranksWords = (ranks: Record<string, number> | undefined): string => JSON.stringify(Object.entries(ranks ?? {}).filter(([, n]) => n > 0).sort(([x], [y]) => (x < y ? -1 : 1)));

/** The control that is a player's press for an answer of the rider; null where the rider's word is a steer (tests/capture/road.test.ts). */
function controlOf(input: InputBody, state: State): string | null {
  if (input.type === 'steer') return null;
  if (input.type === 'pick') return card(input.position);
  if (input.type === 'prompt' && input.prompt === 'chestCollect') return SEAM.controls.collect as string;
  if (input.type === 'prompt' && input.prompt === 'chestChoice') {
    const overlay = state.run.overlay;
    const at = input.choice === null || overlay === null || overlay.kind !== 'chest' ? -1 : overlay.choices.findIndex((c) => JSON.stringify(c) === JSON.stringify(input.choice));
    return at >= 0 ? card(at) : (SEAM.controls.notNow as string);
  }
  throw new Error(`the rider answers with ${JSON.stringify(input)}, which this road names no control for`);
}

interface Ridden {
  level: string;
  seed: number;
  ranks: string;
  route: string | null;
  banked: number;
  steps: number;
  stands: string;
  /** The lord whose fall the ride's state holds (contract 3, B4: stats.lordKilled); null where none fell. */
  lord: { card: string; mount: string | null; opensLand: number | null } | null;
  replay: ReplayFile;
}

/** The ride that has begun, whole by the riders' rider, to its results screen (tests/capture/road.test.ts, `ride`). */
function ride(core: Core): Ridden {
  const state = (): State => core.state()!;
  const begun = core.replay()!;
  const level = begun.start.level;
  const facts = bots.levelFactsOf(level, data);
  const guard = bots.STEP_GUARD * Math.round(facts.lengthS * data.stepHz);
  const mind = bots.makeMind({ ...bots.RIDES_WITH, data, seed: begun.seed, score, recipes, modelWay: false, lord: facts.lord });
  const at = (): string => `${level}, step ${state().run.gateTick}, ${said(core)}`;
  for (let calls = 0; state().run.end === null; calls++) {
    if (calls > guard) throw new Error(`the ride met no end in ${guard} calls of the loop, the riders' guard (${at()})`);
    for (const input of bots.decide(state(), mind)) {
      if (input.type === 'steer') { core.steer(input.x, input.y); continue; }
      let taken = core.act(controlOf(input, state())!);
      // A chest still being shown has no Collect yet: its Skip, or the Continue of a reveal at rest (the play proof's chestOwnPress).
      if (taken === 'none' && input.type === 'prompt') for (const own of [SEAM.controls.chestSkip, SEAM.controls.revealContinue] as string[]) { taken = core.act(own); if (taken !== 'none') break; }
    }
    core.step();
  }
  const steps = state().run.gateTick;
  for (let calls = 0; !RESULTS.includes(core.screen().id); calls++) {
    if (calls > guard) throw new Error(`no results screen stands ${guard} calls after the end (${at()})`);
    core.step();
  }
  const end = state().run.end!;
  const fell = state().stats.lordKilled ?? null;
  return {
    level, seed: begun.seed, ranks: ranksWords(begun.start.permanentRanks), route: end.route, banked: end.bankedGold, steps, stands: core.screen().id,
    lord: fell === null ? null : { card: fell.card, mount: fell.mount ?? null, opensLand: fell.opensLand ?? null }, replay: core.replay()!,
  };
}

/** The Upgrades from the results that stand: bought down the list while the purse pays, and left by Back (road-page-check.mjs's pick). Gives what was bought and the ranks after. */
async function buys(core: Core, saves: Saves): Promise<{ bought: string[]; gold: number; ranks: string; back: string; from: string }> {
  const from = said(core);
  if (core.act(RESULT_UPGRADES) !== 'screen') throw new Error(`${from} opens no Upgrades by ${RESULT_UPGRADES}`);
  const view = (): ForgeView => core.view() as ForgeView;
  const rows = [...upgrades.KINDS.map((k) => k.id), ...upgrades.SINGLES];
  // The most purchases a purse could make: a guard of the loop, not a number of the game.
  const most = upgrades.KINDS.length * upgrades.rankCap() + upgrades.SINGLES.length;
  const bought: string[] = [];
  for (let lit = 1; lit > 0;) {
    lit = 0;
    for (const id of rows) {
      core.act(upgrades.rowControl(id));
      const price = upgrades.priceOf(view(), id);
      if (price === null || !upgrades.pays(view(), price)) continue;
      if (bought.length >= most) throw new Error(`the Upgrades still sell after ${most} purchases, more than there are ranks and singles`);
      const stood = core.screen().id;
      core.act(upgrades.BUY);
      if (core.screen().id !== stood) core.act(confirm.CONFIRM);
      await saves.retry();
      bought.push(id);
      lit += 1;
    }
  }
  const got = { bought, gold: view().gold as number, ranks: ranksWords(view().ranks), back: '', from };
  core.act(BACK);
  got.back = said(core);
  return got;
}

interface Step { pressed: string; taken: string; opened: string; view: unknown }
interface Road {
  rides: Ridden[];
  bought: { after: string; bought: string[]; gold: number; ranks: string }[];
  /** Where the road ended before its end, in words; '' where it went its whole way. */
  ended: string;
  /** The save as it was copied: the purse, the ranks, the levels of the home land cleared. */
  save: { names: number; gold: number; ranks: string } | null;
  /** The presses of the second core from its Title to the ride of the level after SAVED_AFTER. */
  back: Step[];
  met: { id: string; moment: string | null } | null;
  /** The presses from the lord's Victory to the ride in the land after. */
  on: Step[];
  nextOnLords: string | null;
  lordCheck: { equal: boolean; words: string; checkpoints: number; matched: number } | null;
  begun: { level: string; seed: number; ranks: string; stepped: boolean; tick: number; screen: string } | null;
  owed: { before: number; after: number } | null;
}

let road: Road;

/** The whole road, ridden once before the tests of it. */
async function rideRoad(): Promise<void> {
  const got: Road = { rides: [], bought: [], ended: '', save: null, back: [], met: null, on: [], nextOnLords: null, lordCheck: null, begun: null, owed: null };
  road = got;
  const window = windowRule.referenceWindow(WINDOW, windows[WINDOW]!);
  const kept = new Map<string, string>();
  let saves = createSaves({ door: memoryDoor(kept) });
  await saves.open();
  let core = createCore({ window, seed: cfg.seed, saves });
  const step = (list: Step[], pressed: string): boolean => {
    const taken = core.act(pressed);
    let view: unknown = null;
    // The view of the screen opened, as the core gives it to its binder; a screen of a ride gives none that is kept here.
    try { view = taken === 'none' ? null : JSON.parse(JSON.stringify(core.view() ?? null)); } catch { view = null; }
    list.push({ pressed, taken, opened: said(core), view });
    return taken !== 'none';
  };
  const told = (): void => {
    const words = got.rides.map((r, i) => `${i + 1} ${r.level} ${r.route} at ${r.steps}, banked ${r.banked}`).join('; ');
    console.log(`road-land2: ${WINDOW}: ${got.rides.length} rides (${got.rides.filter((r) => r.stands !== VICTORY).length} lost): ${words}; the save copied with a purse of ${got.save?.gold ?? 'none'} and ranks ${got.save?.ranks ?? 'none'}; ${got.ended || `the road went its whole way: ${got.begun?.level ?? 'no ride'} begun on seed ${got.begun?.seed ?? 'none'}`}`);
  };

  // 1. The Title of a first launch, and the land's levels to the one the row names.
  if (core.act(SEAM.lead(core.screen()) as string) === 'none') throw new Error(`${said(core)} takes no press of the way on from the Title`);
  let lost = 0;
  for (;;) {
    const rode = ride(core);
    got.rides.push(rode);
    await saves.retry();
    const won = rode.stands === VICTORY;
    const forge = await buys(core, saves);
    got.bought.push({ after: rode.level, bought: forge.bought, gold: forge.gold, ranks: forge.ranks });
    if (forge.back !== forge.from) throw new Error(`Back from the Upgrades leads to ${forge.back}, not to ${forge.from} they were opened from`);
    console.log(`road-land2: ride ${got.rides.length} ${rode.level} seed ${rode.seed}: ${rode.route} at step ${rode.steps}, banked ${rode.banked}; bought ${forge.bought.join(',') || 'nothing'}; the purse ${forge.gold}`);
    lost = won ? 0 : lost + 1;
    if (lost >= TRIES) { got.ended = `${rode.level} was lost ${lost} times running with the ranks ${forge.ranks}: the road ends there`; told(); return; }
    if (won && rode.level === LORDS) break;
    if (won && rode.level === SAVED_AFTER) {
      // 2. The save, copied as the door holds it, and met again by a second core.
      if (core.act(RESULT_MAIN) !== 'screen') throw new Error(`${said(core)} opens no Main by ${RESULT_MAIN}`);
      await saves.retry();
      got.save = { names: kept.size, gold: saves.account().gold, ranks: ranksWords(saves.account().ranks) };
      saves = createSaves({ door: memoryDoor(new Map(kept)) });
      await saves.open();
      core = createCore({ window, seed: cfg.seed, saves });
      got.met = { id: core.screen().id, moment: core.screen().moment ?? null };
      for (const pressed of [SEAM.lead(core.screen()) as string, mainMenu.LEVEL_SELECT, worldMap.ENTER, landView.START, loadout.RIDE_OUT]) {
        if (!step(got.back, pressed)) { got.ended = `${said(core)} of the save met again takes no press of ${pressed}`; told(); return; }
      }
      continue;
    }
    for (const pressed of [won ? results.NEXT : RESULT_RETRY, loadout.RIDE_OUT]) {
      if (core.act(pressed) === 'none') { got.ended = `${said(core)} after ${rode.level} takes no press of ${pressed}`; told(); return; }
    }
  }

  // 4. The lord's Victory, and the road into the land after.
  const fell = got.rides[got.rides.length - 1]!;
  const check = checkFile(rules, fell.replay) as { equal: boolean; checkpoints: number; matched: number };
  got.lordCheck = { equal: check.equal, words: differenceWords(check) as string, checkpoints: check.checkpoints, matched: check.matched };
  got.nextOnLords = core.act(results.NEXT);
  got.owed = { before: saves.account().pending.length, after: -1 };
  const plaque = worldMap.landControl(worldMap.LANDS.find((l) => l.number === AFTER.number)!.code);
  for (const pressed of [results.CONTINUE, mountWon.CONTINUE, plaque, worldMap.ENTER, landView.START, loadout.RIDE_OUT]) {
    if (!step(got.on, pressed)) { got.ended = `${said(core)} after the lord's Victory takes no press of ${pressed}`; told(); return; }
  }
  await saves.retry();
  got.owed.after = saves.account().pending.length;
  const begun = core.replay();
  if (begun === null || core.state() === null) { got.ended = `no ride stands after RIDE OUT of the land after; ${said(core)} stands`; told(); return; }
  const tick = core.state()!.run.gateTick;
  const stepped = core.step();
  got.begun = { level: begun.start.level, seed: begun.seed, ranks: ranksWords(begun.start.permanentRanks), stepped, tick: core.state()!.run.gateTick - tick, screen: core.screen().id };
  told();
}

describe.runIf(RIDE)('a player\'s own save reaches a run\'s start in the land after the first by his own road', () => {
  beforeAll(rideRoad, ROAD_LIMIT_MS);

  it('the player reaches the Victory of the level the row names within his patience, each level in the land\'s order, each ride with the ranks bought before it', () => {
    const upTo = road.rides.findIndex((r) => r.level === SAVED_AFTER && r.stands === VICTORY);
    expect(road.ended === '' || upTo >= 0, road.ended).toBe(true);
    expect(upTo).toBeGreaterThanOrEqual(0);
    // Each ride is of the level after the last one won, or of the same level again after a loss.
    let wanted = FIRST as string;
    road.rides.forEach((r, i) => {
      expect(r.level).toBe(wanted);
      if (i > 0) expect(r.ranks).toBe(road.bought[i - 1]!.ranks);
      expect(road.rides.slice(0, i).map((b) => b.seed)).not.toContain(r.seed);
      if (r.stands === VICTORY) wanted = ROAD[(ROAD as string[]).indexOf(r.level) + 1] ?? r.level;
    });
  });

  it('the save copied after that Victory, met again by a second core, stands on the Title of a returning player with its purse and ranks', () => {
    expect(road.save).not.toBeNull();
    expect(road.save!.names).toBeGreaterThan(0);
    expect(road.met).toEqual({ id: SEAM.routes.returning.screen, moment: SEAM.routes.returning.moment });
    const at = road.rides.findIndex((r) => r.level === SAVED_AFTER && r.stands === VICTORY);
    expect(road.save!.gold).toBe(road.bought[at]!.gold);
    expect(road.save!.ranks).toBe(road.bought[at]!.ranks);
  });

  it('from that Title: Main, LEVEL SELECT, the World Map, ENTER, the Land view on the level to win next, START, the Loadout, RIDE OUT: the ride of the level after the row\'s begins with the save\'s ranks', () => {
    const [title, select, enter, start, out] = road.back;
    expect(road.back.map((s) => s.taken)).not.toContain('none');
    expect(mainMenu.screens as readonly string[]).toContain(title!.opened.split('/')[0]);
    expect(worldMap.screens as readonly string[]).toContain(select!.opened.split('/')[0]);
    expect(landView.screens as readonly string[]).toContain(enter!.opened.split('/')[0]);
    const land = enter!.view as LandView;
    const next = ROAD[ROAD.indexOf(SAVED_AFTER) + 1]!;
    expect(sim.levelId({ land: HOME.number, level: land.level } as Parameters<typeof sim.levelId>[0])).toBe(next);
    expect(loadout.screens as readonly string[]).toContain(start!.opened.split('/')[0]);
    expect(out!.pressed).toBe(loadout.RIDE_OUT);
    const at = road.rides.findIndex((r) => r.level === SAVED_AFTER && r.stands === VICTORY);
    const ridden = road.rides[at + 1]!;
    expect(ridden.level).toBe(next);
    expect(ridden.ranks).toBe(road.save!.ranks);
  });

  it('the lord of the land falls to the player within his patience: Victory stands on the lord\'s level, and the ride\'s state names the lord, his mount and the land he opens', () => {
    const last = road.rides[road.rides.length - 1]!;
    expect(last.level, road.ended).toBe(LORDS);
    expect(last.stands, road.ended).toBe(VICTORY);
    expect(last.route).toBe('clear');
    expect(last.lord).not.toBeNull();
    expect(last.lord!.opensLand).toBe(AFTER.number);
    expect(mountWon.WON).toContain(last.lord!.mount);
  });

  it('the recording of the ride the lord fell in, played by the rules alone, meets every checkpoint and the end', () => {
    expect(road.lordCheck, road.ended).not.toBeNull();
    expect(road.lordCheck!.words).toBe('');
    expect(road.lordCheck!.equal).toBe(true);
  });

  it('the lord\'s Victory shows no NEXT LEVEL; CONTINUE shows the mount won, and its CONTINUE opens the World Map with the fog lifting over the land after, which is open', () => {
    expect(road.nextOnLords, road.ended).toBe('none');
    const [mount, map] = road.on;
    expect(mount).toMatchObject({ pressed: results.CONTINUE, taken: 'screen' });
    expect(mountWon.screens as readonly string[]).toContain(mount!.opened.split('/')[0]);
    expect((mount!.view as { mount: string }).mount).toBe(road.rides[road.rides.length - 1]!.lord!.mount);
    expect(map).toMatchObject({ pressed: mountWon.CONTINUE, taken: 'screen' });
    expect(worldMap.screens as readonly string[]).toContain(map!.opened.split('/')[0]);
    const view = map!.view as MapView;
    expect(view.lifting).toBe(AFTER.number);
    expect(worldMap.isOpen(view, AFTER.number)).toBe(true);
    expect(worldMap.clearedIn(view, HOME.number)).toBe(HOME.levels.length);
    // The Victory was owed while its mount was unseen, and is owed no more once the map stands.
    expect(road.owed).toEqual({ before: 1, after: 0 });
  });

  it('the plaque of the land after picks it; ENTER opens its Land view on its first level, open; START opens the Loadout', () => {
    const [, , plaque, enter, start] = road.on;
    expect(plaque!.taken, road.ended).not.toBe('none');
    expect((plaque!.view as MapView).picked).toBe(AFTER.number);
    expect(enter).toMatchObject({ pressed: worldMap.ENTER, taken: 'screen' });
    expect(landView.screens as readonly string[]).toContain(enter!.opened.split('/')[0]);
    const land = enter!.view as LandView;
    expect(land.land).toBe(worldMap.LANDS.find((l) => l.number === AFTER.number)!.code);
    expect(sim.levelId({ land: AFTER.number, level: land.level } as Parameters<typeof sim.levelId>[0])).toBe(AFTER.levels[0]);
    expect(landView.isOpenLevel(land, land.level)).toBe(true);
    expect(start).toMatchObject({ pressed: landView.START, taken: 'screen' });
    expect(loadout.screens as readonly string[]).toContain(start!.opened.split('/')[0]);
  });

  it('RIDE OUT begins a ride of the first level of the land after, on a seed no ride before had, with every rank the player bought, and the ride takes a step', () => {
    expect(road.begun, road.ended).not.toBeNull();
    expect(road.on[road.on.length - 1]!.pressed).toBe(loadout.RIDE_OUT);
    expect(road.begun!.level).toBe(AFTER.levels[0]);
    expect(road.rides.map((r) => r.seed)).not.toContain(road.begun!.seed);
    expect(road.begun!.ranks).toBe(road.bought[road.bought.length - 1]!.ranks);
    expect(road.begun!.stepped).toBe(true);
    expect(road.begun!.tick).toBeGreaterThan(0);
    expect(SEAM.screens.run as string[]).toContain(road.begun!.screen);
  });
});

// ---------------------------------------------------------------------------------------------------------
// THE DOOR, ridden always: the screens from a lord's Victory into the land after, on a quiet field.

/** The registry with no foe on the field (tests/app/helpers.ts, quietField): the one way a test rides a whole level to its Clear in seconds. */
const quiet = (): sim.Modules => ({ ...sim.buildModules(), enemies: sim.stubEnemies, director: sim.stubDirector, boss: sim.stubBoss });

interface Door {
  mount: string;
  victory: string;
  next: string;
  steps: Step[];
  begun: { level: string; stepped: boolean; tick: number; screen: string } | null;
}

/**
 * A save that holds nothing; its first ride on a quiet field stands for the lord's: the land's other levels
 * are laid as cleared in the save and the lord's fall is laid in the ride's state as the lord's module lays it
 * (tests/app/mount-road.test.ts, wonPage). Then the presses a player goes on by, each with the view it opened.
 */
async function door(): Promise<Door> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowRule.referenceWindow(WINDOW, windows[WINDOW]!), seed: cfg.seed, saves, modules: quiet });
  core.act(SEAM.lead(core.screen()) as string);
  const state = core.state()!;
  const code = worldMap.LANDS.find((l) => l.number === HOME.number)!.code;
  const mount = mountWon.WON.find((m) => mountWon.landOfMount(m) === code) ?? mountWon.WON[0]!;
  state.stats.lordKilled = { card: 'a lord of a test', mount, opensLand: AFTER.number };
  const others = worldMap.LANDS.find((l) => l.number === HOME.number)!.levels.map((l) => l.level).filter((l) => l !== state.meta.level.level);
  await saves.changeAccount((draft) => { draft.clears[code] = others; });
  const limit = bots.STEP_GUARD * Math.round(bots.levelFactsOf(FIRST, data).lengthS * data.stepHz);
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  for (let n = 0; !RESULTS.includes(core.screen().id) && n < limit; n += 1) core.step();
  await saves.retry();
  const got: Door = { mount, victory: core.screen().id, next: core.act(results.NEXT), steps: [], begun: null };
  const plaque = worldMap.landControl(worldMap.LANDS.find((l) => l.number === AFTER.number)!.code);
  for (const pressed of [results.CONTINUE, mountWon.CONTINUE, plaque, worldMap.ENTER, landView.START, loadout.RIDE_OUT]) {
    const taken = core.act(pressed);
    let view: unknown = null;
    try { view = taken === 'none' ? null : JSON.parse(JSON.stringify(core.view() ?? null)); } catch { view = null; }
    got.steps.push({ pressed, taken, opened: said(core), view });
    if (taken === 'none') return got;
  }
  const begun = core.replay();
  if (begun === null || core.state() === null) return got;
  const tick = core.state()!.run.gateTick;
  const stepped = core.step();
  got.begun = { level: begun.start.level, stepped, tick: core.state()!.run.gateTick - tick, screen: core.screen().id };
  return got;
}

describe('the door into the land after the first: from a lord\'s Victory by the screens to a ride of its first level', () => {
  let went: Door;
  beforeAll(async () => { went = await door(); }, RIDE_LIMIT_MS);

  it('the road is the first ride\'s land from its first level to its lord\'s, the row\'s level is one of it before its last, and a land stands after it', () => {
    expect(ROAD[0]).toBe(FIRST);
    expect(bots.levelFactsOf(LORDS, data).lord).toBe(true);
    expect(ROAD.slice(0, -1)).toContain(SAVED_AFTER);
    expect(AFTER).toBeDefined();
    expect(AFTER.levels.length).toBeGreaterThan(0);
  });

  it('the whole road\'s time limit, written out for the folder\'s rule, is the ride\'s limit for every level of the road TRIES times', () => {
    expect(ROAD_LIMIT_MS).toBe(RIDE_LIMIT_MS * ROAD.length * TRIES);
  });

  it('the Victory of a level whose lord fell shows no NEXT LEVEL; CONTINUE shows the mount won, and its CONTINUE opens the World Map with the fog lifting over the land after, which is open', () => {
    expect(went.victory).toBe(VICTORY);
    expect(went.next).toBe('none');
    const [mount, map] = went.steps;
    expect(mount).toMatchObject({ pressed: results.CONTINUE, taken: 'screen' });
    expect(mountWon.screens as readonly string[]).toContain(mount!.opened.split('/')[0]);
    expect((mount!.view as { mount: string }).mount).toBe(went.mount);
    expect(map).toMatchObject({ pressed: mountWon.CONTINUE, taken: 'screen' });
    expect(worldMap.screens as readonly string[]).toContain(map!.opened.split('/')[0]);
    const view = map!.view as MapView;
    expect(view.lifting).toBe(AFTER.number);
    expect(worldMap.isOpen(view, AFTER.number)).toBe(true);
    // The pick stands on the land last ridden: ENTER there would open that land's view, not the land after's.
    expect(view.picked).toBe(HOME.number);
  });

  it('the plaque of the land after picks it; ENTER opens its Land view on its first level, open; START opens the Loadout', () => {
    const [, , plaque, enter, start] = went.steps;
    expect(plaque!.taken).not.toBe('none');
    expect((plaque!.view as MapView).picked).toBe(AFTER.number);
    expect(enter).toMatchObject({ pressed: worldMap.ENTER, taken: 'screen' });
    expect(landView.screens as readonly string[]).toContain(enter!.opened.split('/')[0]);
    const land = enter!.view as LandView;
    expect(land.land).toBe(worldMap.LANDS.find((l) => l.number === AFTER.number)!.code);
    expect(sim.levelId({ land: AFTER.number, level: land.level } as Parameters<typeof sim.levelId>[0])).toBe(AFTER.levels[0]);
    expect(landView.isOpenLevel(land, land.level)).toBe(true);
    expect(start).toMatchObject({ pressed: landView.START, taken: 'screen' });
    expect(loadout.screens as readonly string[]).toContain(start!.opened.split('/')[0]);
  });

  it('RIDE OUT begins a ride of the first level of the land after, and the ride takes a step on a screen of live play', () => {
    expect(went.steps[went.steps.length - 1]).toMatchObject({ pressed: loadout.RIDE_OUT });
    expect(went.steps[went.steps.length - 1]!.taken).not.toBe('none');
    expect(went.begun).not.toBeNull();
    expect(went.begun!.level).toBe(AFTER.levels[0]);
    expect(went.begun!.stepped).toBe(true);
    expect(went.begun!.tick).toBeGreaterThan(0);
    expect(SEAM.screens.run as string[]).toContain(went.begun!.screen);
  });
});
