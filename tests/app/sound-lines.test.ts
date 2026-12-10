// The lines of the sound the screens must send are sent by the real core (work/OWED.md O73 and O202; src/sound/
// lines.ts: "every line of linesFrom('app') ... is sent, unsent() is empty"; game-plan/SOUND.md section 7, the
// triggers of the screens). The unit tests of the map (tests/app/sound-signals.test.ts) hold what a press, a
// deed and a screen become; this file holds that the core tells the map: one count of the sound is handed to
// every core made here (CoreOptions.sounds) and keeps what it was sent. The roads: the menus walked on a rich
// profile, a first page, a ride to its Defeat, a first level won from a lord, a page whose storage refuses and
// a page that reads only. What stays unsent is a list by name, each line with why. Nothing is played: no
// engine is made here. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, landCode, memoryDoor } from '../../src/app/save/index';
import type { SaveStatus, Saves } from '../../src/app/save/index';
import { NOT_SENT_YET, SENT_BY_THE_CORE, lineName } from '../../src/app/sound-signals';
import { settingNumber, weapons } from '../../src/data/index';
import { partnerRelic } from '../../src/sim/cards/pool';
import { buildModules, firstRideStart, ticksOf } from '../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, State } from '../../src/sim/index';
import { unsent } from '../../src/sound/lines';
import { SoundSession } from '../../src/sound/session';
import type { Moves } from '../../src/sound/count';
import type { Signal } from '../../src/sound/triggers';
import { STARTERS } from '../../src/ui/binders/loadout';
import { SKIP } from '../../src/ui/binders/fusion';
import { EARNED } from '../../src/ui/binders/main_menu';
import { CONTINUE as MOUNT_CONTINUE, WON } from '../../src/ui/binders/mount_won';
import { CONTINUE } from '../../src/ui/binders/results';
import { FOUND_TAB, ITEMS } from '../../src/ui/binders/store';
import { LANDS } from '../../src/ui/binders/world_map';
import { loadLayout } from '../../src/ui/layouts';
import { composed, handLimit, quietField, SEED, toDefeat, windowOf } from './helpers';
import { browser, shutDoor } from './stand-ins';

/** The time one road may take, in ms: a test's patience (the least of a test that rides the real loop), not a number of the game. */
const ROAD_MS = 240_000;
/** More gold than any price: a purse a test can buy from, not a number of the game. */
const RICH = Number.MAX_SAFE_INTEGER;
const WINDOW = 'wide';
const RIDE = 'menu.title.ride';
const PAUSE = 'pause';
const RESUME = 'run.pause.resume';
const CARD = 'card:0';
/** Gold laid in the purse of a ride: any sum a fall takes its share of; a test's, not a number of the game. */
const PURSE = 1_000;
const FIRST = 1;
/** The settings of the moments of a change that pass by themselves (kit/addenda/012-sizes-and-lengths.md, rule 9), as tests/app/reveal.test.ts names them. */
const LENGTHS = ['transformation.moment_1_s', 'transformation.moment_2_s', 'transformation.moment_3_s'] as const;
/** A line's name, as lineName gives it: the trigger, a space, the key. */
const line = (trigger: string, key = ''): string => lineName({ trigger, key });
/** The ends of a slider's groove, as shares of it: a slider is pressed along it. */
const ALONG = [undefined, 0, 1] as const;

/** A count of the sound that keeps what it was sent. */
class Kept extends SoundSession {
  readonly sent: Signal[] = [];
  override signal(signal: Signal): Moves {
    this.sent.push(signal);
    return super.signal(signal);
  }
}

const kept = new Kept();
/** A road ridden once, whichever test asks first: what it sent, by the lines' names, each once. The roads run one after another, as the tests ask. */
function once(road: () => Promise<void>): () => Promise<string[]> {
  let ridden: Promise<string[]> | null = null;
  return () => {
    ridden ??= (async () => {
      const from = kept.sent.length;
      await road();
      return [...new Set(kept.sent.slice(from).map(lineName))].sort();
    })();
    return ridden;
  };
}
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const at = (core: Core): string => `${core.screen().id}/${core.screen().moment}`;
const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];
const dead = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => !c.enabled).map((c) => c.id))];

/** A page on a copy of a store, its save standing as asked, heard by the one count. */
async function page(store: Map<string, string>, standing: SaveStatus): Promise<{ saves: Saves; core: Core }> {
  const map = new Map(store);
  let saves: Saves;
  if (standing === 'elsewhere') {
    const web = browser();
    const writer = createSaves({ door: memoryDoor(map), tabs: web.tab() });
    await writer.open();
    saves = createSaves({ door: memoryDoor(map), tabs: web.tab() });
    await saves.open();
  } else if (standing === 'cannotSave') {
    const box = shutDoor(map);
    box.shut = false;
    saves = createSaves({ door: box.door });
    await saves.open();
    box.shut = true;
    await saves.changeAccount((draft) => { Object.assign(draft, { gold: RICH }); });
    await settled(saves);
  } else {
    saves = createSaves({ door: memoryDoor(map) });
    await saves.open();
  }
  expect(saves.status()).toBe(standing);
  return { saves, core: createCore({ window: windowOf(WINDOW), seed: SEED, saves, sounds: kept }) };
}

/**
 * A press as the page makes it: the layout of the screen that stands is held first, as the page holds the one
 * it draws (src/app/forms.ts; the core reads a control's role off the held file), and the page's loop steps after.
 */
async function press(core: Core, id: string, along?: number): Promise<string> {
  const on = core.screen();
  if (on.moment !== null) await loadLayout(on.id, on.moment, core.layout().family, core.store.textSizePct()).catch(() => null);
  const took = core.act(id, along);
  core.step();
  return took;
}

/**
 * Walk the menus from the Title on copies of a store: every control drawn at every place reached is pressed,
 * each from the place as it first stood; a slider at its groove's ends too. A press that starts a run leaves
 * the road. The walk ends: a place is walked once, and the places are the layouts' moments.
 */
async function walk(store: Map<string, string>): Promise<{ places: number; presses: number }> {
  const reach = async (path: readonly (readonly [string, number | undefined])[]): Promise<Core> => {
    const { core } = await page(store, 'saved');
    for (const [id, along] of path) await press(core, id, along);
    return core;
  };
  const paths = new Map<string, (readonly [string, number | undefined])[]>([[at(await reach([])), []]]);
  const queue = [...paths.keys()];
  let presses = 0;
  while (queue.length > 0) {
    const place = queue.shift()!;
    const path = paths.get(place)!;
    const here = await reach(path);
    for (const id of dead(here)) { await press(await reach(path), id); presses += 1; }
    for (const id of live(here)) {
      for (const along of ALONG) {
        const core = await reach(path);
        const took = await press(core, id, along);
        presses += 1;
        if (took === 'none') continue;
        if (core.state() === null && !paths.has(at(core))) { paths.set(at(core), [...path, [id, along]]); queue.push(at(core)); }
        break;
      }
    }
  }
  return { places: paths.size, presses };
}

/** A store that holds a profile that has ridden once and ended its ride, with gold and Main's earned doors. */
async function richStore(): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves });
  core.act(RIDE);
  for (let n = 0; n < handLimit() && core.screen().id !== 'hud'; n += 1) core.step();
  core.step();
  toDefeat(core);
  expect(core.state()!.run.end).not.toBeNull();
  await saves.changeAccount((draft) => { Object.assign(draft, { gold: RICH, doors: [...EARNED] }); });
  await settled(saves);
  return map;
}

/** That store, owning the mounts a lord gives, the starters and the looks besides. */
async function owningStore(): Promise<Map<string, string>> {
  const map = await richStore();
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  await saves.changeAccount((draft) => {
    draft.unlocks.mounts = [...WON];
    draft.unlocks.weapons = [...STARTERS];
    draft.unlocks.cosmetics = ITEMS.filter((item) => item.tab !== FOUND_TAB).map((item) => item.id);
  });
  await settled(saves);
  return map;
}

/** The first level ridden whole on a quiet field, a lord's victory laid in the state as his module lays it (tests/app/mount-road.test.ts): his mount is shown and the land after is opened. */
async function winMount(mount: string): Promise<void> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves, modules: quietField, sounds: kept });
  await press(core, RIDE);
  const state = core.state()!;
  const land = landCode(state.meta.level.land)!;
  const next = LANDS[LANDS.findIndex((l) => l.code === land) + 1]!;
  state.stats.lordKilled = { card: 'a lord of a test', mount, opensLand: next.number };
  const others = LANDS.find((l) => l.code === land)!.levels.map((l) => l.level).filter((l) => l !== state.meta.level.level);
  await saves.changeAccount((draft) => { draft.clears[land] = others; });
  const limit = core.data.level(firstRideStart().level).lengthS * core.data.stepHz * 2;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.screen().id).toBe('victory');
  await settled(saves);
  expect(await press(core, CONTINUE)).toBe('screen');
  expect(core.screen().id).toBe('mount_won');
  expect(await press(core, MOUNT_CONTINUE)).toBe('screen');
  expect(core.screen().id).toBe('world_map');
  await settled(saves);
}

/** The rules of the game with one evolution ready and an elite's chest dropped under the rider at the first tick (tests/app/reveal.test.ts, modulesOf). */
function evolving(): () => Modules {
  const parent = Object.keys(weapons).find((id) => weapons[id]!.armoury['Evolved ID'] !== undefined) as DataId;
  const recipe: Recipe = { into: weapons[parent]!.armoury['Evolved ID']!, kind: 'evolve', from: [parent, partnerRelic(parent)] };
  const cap = settingNumber('rank_cap');
  return () => {
    const base = buildModules();
    return {
      ...base,
      weapons: { ...base.weapons, readyRecipes: () => [structuredClone(recipe)] },
      enemies: {
        ...base.enemies,
        init() {},
        move(state: State, ctx: Ctx) {
          if (state.clock.tick !== FIRST) return;
          for (let r = state.build.weapons.find((s) => s.item === parent)?.rank ?? 0; r < cap; r += 1) ctx.modules.cards.grant(state, ctx, parent);
          ctx.modules.cards.grant(state, ctx, partnerRelic(parent));
          ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
        },
      },
    };
  };
}

const roads = {
  rich: once(async () => { const walked = await walk(await richStore()); console.log(`sound-lines: a rich profile: ${walked.places} places, ${walked.presses} presses`); }),
  owning: once(async () => { const walked = await walk(await owningStore()); console.log(`sound-lines: a profile that owns: ${walked.places} places, ${walked.presses} presses`); }),
  ride: once(async () => {
    const { core } = await page(new Map(), 'saved');
    expect(await press(core, RIDE)).not.toBe('none');
    for (let n = 0; n < handLimit() && core.screen().id !== 'hud'; n += 1) core.step();
    core.step();
    expect(await press(core, PAUSE)).toBe('input');
    expect(core.screen().id).toBe('pause');
    expect(await press(core, RESUME)).toBe('input');
    core.state()!.gold.collected += PURSE;
    toDefeat(core);
    expect(core.screen().id).toBe('defeat');
    // The results stand: more steps of the page tell nothing again.
    for (let n = 0; n < handLimit(); n += 1) core.step();
  }),
  won: once(async () => { for (const mount of WON) await winMount(mount); }),
  change: once(async () => {
    const core = createCore({ window: windowOf(WINDOW), seed: SEED, modules: evolving(), sounds: kept });
    if (core.options().quickChests) core.setQuickChests(false);
    await press(core, RIDE);
    for (let n = 0; n < handLimit() && core.screen().id !== 'evolve_fuse_choice'; n += 1) {
      if (core.screen().id === 'chest') core.act(SKIP);
      core.step();
    }
    expect(core.screen().id).toBe('evolve_fuse_choice');
    for (let n = 0; n < handLimit(); n += 1) {
      const overlay = core.state()!.run.overlay;
      if (overlay === null || core.state()!.run.gateTick >= overlay.inputFrom) break;
      core.step();
    }
    expect(core.act(CARD)).toBe('input');
    const whole = LENGTHS.map((name) => ticksOf(core.data.number(name))).reduce((a, b) => a + b, 0);
    for (let n = 0; n < whole + FIRST; n += 1) core.step();
    expect(core.screen().id).toBe('evolution');
  }),
  trouble: once(async () => {
    const store = await richStore();
    for (const standing of ['cannotSave', 'elsewhere'] as const) {
      const { core } = await page(store, standing);
      core.step();
    }
  }),
};

/**
 * The lines none of these roads sends, each with why. The chest's show sends its own cues by the core's own
 * word (SENT_BY_THE_CORE; tests/app/chest-show/wiring.test.ts holds each): they are not asked of these roads.
 */
const NOT_HERE: Readonly<Record<string, string>> = {
  ...NOT_SENT_YET,
  [line('app.focusMove')]: 'The ring of the focus is the page\'s (src/app/game.ts, focus.on): the page sends the line; a core moves no focus.',
  [line('app.resultsLine', 'won')]: 'The results\' binder names the things won from the composed file alone: the core has no count of them to tell (src/app/core.ts, the watch\'s results: won is none).',
  [line('app.screen', 'ending')]: 'No road of the core opens the campaign\'s ending (src/app/settle.ts lays `ending: false` on every Victory owed).',
};
const CHEST_SHOW = SENT_BY_THE_CORE.filter((name) => ['app.chestShow', 'app.goldCount'].some((trigger) => name.startsWith(`${trigger} `)));

describe('the lines of the sound the screens send, through the real core', () => {
  it('the menus walked on a rich profile: the screens, the kinds of press, a panel, the buys and the refund, the Codex, the map\'s picks, the stalls, a save deleted, the keys set back', async () => {
    const sent = await roads.rich();
    const owed = [
      ...['title', 'main', 'upgrades', 'stable', 'map', 'store', 'credits'].map((key) => line('app.screen', key)),
      ...['gold', 'iron', 'tab', 'toggleOn', 'toggleOff', 'slider', 'back', 'locked', 'plinth'].map((key) => line('app.press', key)),
      ...['buy', 'upgrade', 'refund'].map((key) => line('app.purchase', key)),
      ...['open', 'entry'].map((key) => line('app.codex', key)),
      ...['land', 'level'].map((key) => line('app.select', key)),
      line('app.panelOpens'), line('app.destructiveConfirm'), line('app.taskDone'),
    ];
    expect(sent).toEqual(expect.arrayContaining(owed));
    // Every mount's stall is picked, the start's too.
    expect(sent.filter((name) => name.startsWith('app.stablePick ')).length).toBeGreaterThan(WON.length);
  }, ROAD_MS);

  it('the menus walked on a profile that owns the mounts, the starters and the looks: a look, a starter and a mount are put on', async () => {
    expect(await roads.owning()).toEqual(expect.arrayContaining(['look', 'starter', 'mount'].map((key) => line('app.equip', key))));
  }, ROAD_MS);

  it('a ride to its Defeat: the Pause and the Resume, the Defeat\'s screen, and the results told once: the stats and the gold lost', async () => {
    const sent = await roads.ride();
    expect(sent).toEqual(expect.arrayContaining([line('app.pause'), line('app.resume'), line('app.screen', 'defeat'), line('app.resultsLine', 'stat'), line('app.resultsLine', 'goldLost')]));
    const lines = kept.sent.filter((signal) => signal.trigger === 'app.resultsLine' && signal.key === 'goldLost');
    // One ride fell with gold in these roads: its lost gold is told once, however long the results stand.
    expect(lines.length).toBe(FIRST);
  }, ROAD_MS);

  it('a first level won from a lord, once for each mount a lord gives: the Victory\'s screen, the mount by its name, the land that opens', async () => {
    const sent = await roads.won();
    expect(sent).toEqual(expect.arrayContaining([line('app.screen', 'victory'), line('app.landOpens'), line('app.screen', 'map'), ...WON.map((mount) => line('app.mountWon', mount))]));
  }, ROAD_MS);

  it('an evolution chosen in a chest: the beam on its second moment and the card when it springs out', async () => {
    expect(await roads.change()).toEqual(expect.arrayContaining(['beam', 'card'].map((key) => line('app.evolveShow', key))));
  }, ROAD_MS);

  it('a page whose storage refuses and a page that reads only: the banner of each is told', async () => {
    expect(await roads.trouble()).toEqual(expect.arrayContaining([line('app.saveFailed'), line('app.notice')]));
  }, ROAD_MS);

  it('what the roads leave unsent is the list named here, each line with why, and the cues of the chest\'s show', async () => {
    for (const road of Object.values(roads)) await road();
    const left = unsent('app', kept.sent).map(lineName).filter((name) => !CHEST_SHOW.includes(name));
    expect(left.sort()).toEqual(Object.keys(NOT_HERE).sort());
    for (const why of Object.values(NOT_HERE)) expect(why.length).toBeGreaterThan(0);
    console.log(`sound-lines: ${kept.sent.length} signals; unsent and named: ${left.join(', ')}`);
  }, ROAD_MS);
});
