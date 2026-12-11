// A SCREEN OF THE RIDE THAT STANDS AT THE RIDE'S TELLING (row O3070 of work/OWED.md: the NOT HELD of the cure of
// the fifth round, in its owner's words, src/ui/paint.ts over `quiet`: "NOT HELD by this rule: a screen of the
// ride that draws a picture the time BEFORE the telling had asked for and the list does not name asks for it at
// its next drawing, not in this one (it is counted then)."; the row: "the case is held by no test, by his
// line"). Tests alone, by floor reader 8, on the third screens' helper's yes of Dec 11, 2026, 1:02 PM MT; no
// line of src is changed. tests/ui/paint-ride-from-menu.test.ts holds the cure itself and is not said again.
//
// TWO PARTS.
//
// THE KIT (K), on a register and pictures made up here (no number of the game, no screen's name): the case as
// the comment words it, on the loader alone.
//   K1. HELD AS BUILT (the comment's own "not in this one"): a screen of the ride laid in the page's same turn
//       as the telling, that draws a picture the menu had and the list does not name, is drawn again at the
//       telling WITHOUT it, and that drawing's asking is not heard: nothing counted, nothing fetched. One line
//       of the plan asks neither way; a cure that hears it in that drawing turns this clause and no other.
//   K2. NEVER A HOLE (the comment's own "at its next drawing ... it is counted then"; src/ui/paint.ts
//       `Kit.ask`): at the screen's next drawing the picture is asked, counted ONCE by its address, fetched
//       ONCE and given; a drawing after that asks, counts and fetches nothing more; what else the menu had
//       stays let go.
//   K3. The same on the way back from a screen of the time over the ride (a screen behind the Pause shut): the
//       word turns to the ride there too (src/app/world.ts `holds`, "`run` after `over` with the same list"),
//       and the page lays the ride's screen in that turn.
//   K4. THE CONTROL: the same screen laid AFTER the telling has answered asks in its first drawing, as
//       tests/ui/paint-ride-from-menu.test.ts holds for a picture no menu had; so K1 is of the telling's
//       drawing alone.
//
// THE GAME (G), on the committed register, the carried layouts and the app's own core: WHETHER ANY SCREEN OF
// THE GAME MEETS THE CASE TODAY. The screens' own loader (`kitOf`) over a stand-in for the network, one painter,
// and each drawing done IN THE PAGE'S OWN ORDER (`drawn` below, the one seam; src/app/game.ts, the block that
// reads `timeOf` and `world.holds`): the kit is told the time of the screen that stands; a telling of the menus
// or of the time over a ride is waited for before the screen is laid (`WorldBoot.holding`); a telling of the
// ride is NOT, so the ride's screen is laid in the telling's own turn, which is the case's ground. The ride is
// told where it begins by the app's own line (`core.onRun`, as tests/ui/ride-list.test.ts tells it).
// THE ROADS, each a telling that TURNS to the ride with a screen of the ride standing:
//   G1. a ride begun from the Loadout (a ride ended, Ride again, Ride out), in each named window;
//   G2. a ride kept under its Pause and taken up from Main's card on a page opened again, in each named window;
//   G3. the way back to the Pause from Settings opened under it.
// WHAT IS HELD ON EACH: the control (the ride's screen WAS drawn again by that telling, which let pictures
// go); when the telling has answered the ride's screen lacks none of its pictures and each is of the ride's
// list (so no picture of the time before is asked back); the loader counted no late ask, then and after the
// screen's next drawing, and that drawing fetched nothing.
// So on this tree the case is met by no screen on these roads; K holds what the loader does if one ever is.
//
// NOT HELD HERE: the built page, a browser, a real network (whether the page's frame falls before or after
// the kit takes the telling up is the page's own; here the worst is laid, the same turn); Mount won over a
// ride that goes on (tests/ui/mount-won-land-picture.test.ts is its file); Remap keys and Credits behind the
// Pause; a ride begun by a tool's door; the Pause's Restart; the first screen of a ride whose teaching is done
// (the ride begun here stands on its teaching's captions); the rows of the register a ride's screen may ask
// (`Kit.unheld`, row O2001, on a head that is not main). No stored ride is read and none is recorded.
import './fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, PAUSE_SETTINGS, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { ridePictures } from '../../src/app/ride-list';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { noWorld, timeOf, WorldBoot, type TakesHold } from '../../src/app/world';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import type { Item } from '../../src/ui/compose';
import { COMMITTED, readRegister, type Hold } from '../../src/ui/kit-register';
import type { Kit, KitIo } from '../../src/ui/paint';
import { SEED, WINDOW_NAMES, composed, toDefeat, windowOf } from '../app/helpers';
import { RIDES_LOOP_MS } from './fit/patience';

/** This file's own time limit of a test: the game's part rides the app's real loop to a ride's end. */
const AT_TELLING_MS = RIDES_LOOP_MS;
const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const WIDE = 'wide';
const PAUSE = 'pause';
const RETRY = 'run.result.retry';
const [LOADOUT, DEFEAT, SETTINGS_SCREEN, MAIN, PANEL] = ['loadout', 'defeat', 'settings', 'main_menu', 'resume_panel'];

type Pixi = typeof import('pixi.js');
type Paint = typeof import('../../src/ui/paint');
let pixi: Pixi;
let paint: Paint;
let Painter: new (kit: Kit) => InstanceType<Paint['ScreenPainter']>;

beforeAll(async () => {
  // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  pixi = await import('pixi.js');
  paint = await import('../../src/ui/paint');
  // A filter asks the canvas how fine its sums are when the first one is made; node has no canvas, and none is asked for more.
  pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as unknown as ReturnType<ReturnType<typeof pixi.DOMAdapter.get>['createCanvas']> });
  // Node has no canvas to measure a word on: the word is made and laid unmeasured, under the painter's own label (tests/ui/ride-list.test.ts). A word asks no picture.
  Painter = class extends paint.ScreenPainter {
    protected override word(item: Item & { kind: 'text' }) {
      const made = new pixi.Text({ text: item.text });
      made.label = paint.wordLabel(item, paint.STAND_IN_FACE);
      Object.defineProperties(made, { width: { value: item.rect.width }, height: { value: item.rect.height } });
      return made;
    }
  };
}, AT_TELLING_MS);

/** The network's stand-in: every address has a picture; each asking and each letting go is noted. */
function network(): { io: KitIo; fetched: string[]; unloaded: string[] } {
  const fetched: string[] = [];
  const unloaded: string[] = [];
  const io: KitIo = {
    load: (address) => { fetched.push(address); return Promise.resolve(new pixi.Texture({ source: new pixi.TextureSource({ width: 8, height: 8 }) })); },
    unload: (address) => { unloaded.push(address); return Promise.resolve(); },
  };
  return { io, fetched, unloaded };
}

describe('row O3070, the kit: a screen of the ride that stands at the telling and draws a picture the time before had asked for and the list does not name', () => {
  const row = (file: string, hold: string): Record<string, unknown> => ({ file: `kit/${file}.webp`, size: [8, 8], kind: 'piece', hold });
  const { register: MADE_UP } = readRegister({
    version: 1,
    fonts: {},
    over_screens: ['made_up_one'],
    parts: { in_run: row('in_run', RUN), in_over: row('in_over', OVER), in_menus: row('in_menus', MENUS) },
  });
  const single = (name: string): string => `made_up/singles/${name}.webp`;
  // The ride's own list; the picture the time before AND the ride's screen draw, on no list; one the time before draws alone.
  const [LISTED, BOTH, ALONE] = [single('listed'), single('both'), single('alone')];
  const BEFORE = [BOTH, ALONE];
  const OF_THE_RIDE = [LISTED, BOTH];

  interface Stands { drawings: number; bare: number; draw(): void; leave(): void }
  /**
   * A screen that stands, as the painter is (src/ui/paint.ts `ScreenPainter`, `art`): drawn once now and again
   * whenever the kit says so, and at each drawing it asks the kit for every picture of its own it lacks.
   * `draw` is a drawing of the page's own (its next frame); `bare` counts the drawings that lacked a picture.
   */
  const stands = (kit: Kit, pictures: readonly string[]): Stands => {
    const screen: Stands = {
      drawings: 0,
      bare: 0,
      draw: (): void => {
        screen.drawings += 1;
        let lacks = false;
        for (const address of pictures) if (kit.texture(address) === undefined) { lacks = true; kit.ask!(address); }
        if (lacks) screen.bare += 1;
      },
      leave: (): void => undefined,
    };
    screen.draw();
    screen.leave = kit.watch!(screen.draw);
    return screen;
  };
  const count = (list: readonly string[], address: string): number => list.filter((one) => one === address).length;

  /** The menus told, a menu standing with its two pictures come, and the ride's list asked at the press (src/app/game.ts `asksLand`). */
  const atTheMenu = async (): Promise<{ kit: Kit; fetched: string[]; unloaded: string[]; menu: Stands }> => {
    const { io, fetched, unloaded } = network();
    const kit = paint.kitOf(MADE_UP, io);
    await kit.ready;
    await kit.hold!(MENUS);
    const menu = stands(kit, BEFORE);
    await kit.asked!();
    for (const address of BEFORE) expect(kit.texture(address)).toBeDefined();
    kit.ask!(LISTED);
    await kit.asked!();
    return { kit, fetched, unloaded, menu };
  };
  /** From the menu: the ride told, and the ride's screen laid in the page's same turn, before the kit has taken the telling up. */
  const toldWithItsScreen = async (): Promise<{ kit: Kit; fetched: string[]; unloaded: string[]; ride: Stands; before: number }> => {
    const { kit, fetched, unloaded, menu } = await atTheMenu();
    const before = fetched.length;
    const told = kit.hold!(RUN, [LISTED]);
    const ride = stands(kit, OF_THE_RIDE);
    // The menu's picture is still the kit's in this first drawing: the ride's screen is drawn whole and asks nothing.
    expect(ride.bare).toBe(0);
    menu.leave();
    await told;
    await kit.asked!();
    return { kit, fetched, unloaded, ride, before };
  };

  it('K1. HELD AS BUILT: the telling draws the ride\'s screen again without that picture, and that drawing\'s asking is not heard: nothing counted, nothing fetched', { timeout: AT_TELLING_MS }, async () => {
    const { kit, fetched, unloaded, ride, before } = await toldWithItsScreen();
    expect(ride.drawings, 'the telling had the screen drawn again').toBeGreaterThan(1);
    expect(ride.bare, 'that drawing lacked the picture').toBeGreaterThan(0);
    expect(count(unloaded, BOTH), 'the picture was let go once').toBe(1);
    expect(kit.texture(BOTH)).toBeUndefined();
    expect(kit.late?.()).toEqual([]);
    expect(fetched.slice(before)).toEqual([]);
    expect(kit.texture(LISTED)).toBeDefined();
  });

  it('K2. NEVER A HOLE: at the screen\'s next drawing the picture is asked, counted once by its address, fetched once and given; a drawing after it asks nothing more; what else the menu had stays let go', { timeout: AT_TELLING_MS }, async () => {
    const { kit, fetched, ride, before } = await toldWithItsScreen();
    ride.draw();
    await kit.asked!();
    expect(kit.late?.()).toEqual([BOTH]);
    expect(fetched.slice(before)).toEqual([BOTH]);
    expect(kit.texture(BOTH)).toBeDefined();
    const bare = ride.bare;
    ride.draw();
    await kit.asked!();
    expect(ride.bare, 'the drawing after has the picture').toBe(bare);
    expect(kit.late?.()).toEqual([BOTH]);
    expect(fetched.slice(before)).toEqual([BOTH]);
    expect(kit.texture(ALONE)).toBeUndefined();
    expect(count(fetched.slice(before), ALONE)).toBe(0);
  });

  it('K3. the way back from a screen of the time over the ride: the ride\'s screen laid in the turn of that telling is not heard in the telling\'s drawing, and is heard, counted once and served at its next', { timeout: AT_TELLING_MS }, async () => {
    const { io, fetched } = network();
    const kit = paint.kitOf(MADE_UP, io);
    await kit.ready;
    await kit.hold!(MENUS);
    await kit.hold!(RUN, [LISTED]);
    // A screen behind the Pause, of the time over the ride, with the two pictures (asked at that time: not late).
    await kit.hold!(OVER);
    const behind = stands(kit, BEFORE);
    await kit.asked!();
    for (const address of BEFORE) expect(kit.texture(address)).toBeDefined();
    expect(kit.late?.()).toEqual([]);
    const before = fetched.length;
    const told = kit.hold!(RUN, [LISTED]);
    const ride = stands(kit, OF_THE_RIDE);
    behind.leave();
    await told;
    await kit.asked!();
    expect(ride.drawings).toBeGreaterThan(1);
    expect(kit.texture(BOTH)).toBeUndefined();
    expect(kit.late?.()).toEqual([]);
    expect(fetched.slice(before)).toEqual([]);
    ride.draw();
    await kit.asked!();
    expect(kit.late?.()).toEqual([BOTH]);
    expect(fetched.slice(before)).toEqual([BOTH]);
    expect(kit.texture(BOTH)).toBeDefined();
    expect(kit.texture(ALONE)).toBeUndefined();
  });

  it('K4. THE CONTROL: the same screen laid after the telling has answered asks in its first drawing, is counted once and is served', { timeout: AT_TELLING_MS }, async () => {
    const { kit, fetched, menu } = await atTheMenu();
    const before = fetched.length;
    await kit.hold!(RUN, [LISTED]);
    menu.leave();
    const ride = stands(kit, OF_THE_RIDE);
    await kit.asked!();
    expect(ride.drawings).toBe(1);
    expect(kit.late?.()).toEqual([BOTH]);
    expect(fetched.slice(before)).toEqual([BOTH]);
    expect(kit.texture(BOTH)).toBeDefined();
  });
});

describe('row O3070, the game: no screen of the ride that stands at a telling which turns to the ride draws a picture the list does not name', () => {
  /** A telling that the kit carried out: its word, and what it had drawn again while it was carried out (the screen that stood, by its id). */
  interface Telling { word: Hold; redrawn: string[] }
  interface Page {
    core: Core; kit: Kit; saves: Saves | null; map: Map<string, string>;
    fetched: string[]; unloaded: string[]; tellings: Telling[];
    /** One drawing in the page's own order. */
    drawn(): Promise<void>;
    /** The last telling heard has answered, and what was asked has come. */
    answered(): Promise<void>;
    end(): void;
  }
  /** The pictures of its own a screen draws (src/ui/compose.ts `Art`), each once. */
  const artsOf = (core: Core): string[] => [...new Set(composed(core).items.flatMap((item) => (item.kind !== 'text' && item.art !== undefined ? [item.art.address] : [])))].sort();

  /**
   * THE ONE SEAM: a page, in the page's own order (src/app/game.ts). `core.onRun` tells the kit the ride with
   * its list where a ride begins or is taken up; `drawn` tells the kit the time of the screen that stands
   * (`timeOf`), waits for a telling of the menus or of the time over a ride before it lays the screen
   * (`WorldBoot.holding`), and lays a screen of the ride at once, in the telling's own turn.
   */
  const page = async (window: string, map?: Map<string, string>): Promise<Page> => {
    const { io, fetched, unloaded } = network();
    const kit = paint.kitOf(COMMITTED, io);
    await kit.ready;
    const painter = new Painter(kit);
    const tellings: Telling[] = [];
    let telling: Promise<void> = Promise.resolve();
    let now: Telling | null = null;
    const heard: TakesHold = {
      hold: (word: Hold, asked?: readonly string[]) => {
        const mine: Telling = { word, redrawn: [] };
        tellings.push(mine);
        // The kit carries its tellings out in their order, each in a later turn: `now` is the one being carried out.
        const prior = telling;
        void prior.catch(() => undefined).then(() => { now = mine; });
        telling = kit.hold!(word, asked).finally(() => { if (now === mine) now = null; });
        return telling;
      },
    };
    const world = new WorldBoot(noWorld);
    const kept = map ?? new Map<string, string>();
    const saves = map === undefined ? null : createSaves({ door: memoryDoor(kept) });
    if (saves !== null) await saves.open();
    const core = createCore({ window: windowOf(window), seed: SEED, ...(saves === null ? {} : { saves }) });
    // Registered after the painter's own: it is called when the painter has drawn again.
    const unwatch = kit.watch!(() => { now?.redrawn.push(core.screen().id); });
    core.onRun = () => { world.holds(heard, RUN, ridePictures(core.state()!)); };
    const drawn = async (): Promise<void> => {
      const riding = core.state();
      const time = timeOf(kit.register, riding !== null, core.screen().id);
      const family = core.layout().family;
      const coming = time === RUN ? world.holds(heard, time, ridePictures(riding!), family) : world.holds(heard, time, undefined, family);
      if (world.holding()) await coming;
      // The page's own drawing (src/app/game.ts `draw`): the kit's count read, the screen painted, and painted again where what it asked has come.
      const stamped = kit.stamp();
      painter.show(composed(core), null, null);
      if (time === RUN) return;
      await kit.asked?.();
      if (kit.stamp() !== stamped) painter.show(composed(core), null, null);
    };
    const answered = async (): Promise<void> => { await telling; await kit.asked?.(); };
    return { core, kit, saves, map: kept, fetched, unloaded, tellings, drawn, answered, end: () => { unwatch(); painter.destroy(); } };
  };

  /**
   * What is held where a telling has turned to the ride with a screen of the ride standing. `gone`: how many
   * pictures the network was told to let go since the screen before was laid.
   */
  const heldAtTheTelling = async (at: Page, where: string, gone: number): Promise<void> => {
    const { core, kit } = at;
    const stood = core.screen().id;
    const last = at.tellings[at.tellings.length - 1]!;
    expect(last.word, `${where}: the last telling is the ride's`).toBe(RUN);
    await at.answered();
    // THE CONTROL: the telling let pictures go and had the ride's own screen drawn again.
    expect(at.unloaded.length, `${where}: THE CONTROL: the telling let pictures of the time before go`).toBeGreaterThan(gone);
    expect(last.redrawn, `${where}: THE CONTROL: the telling had the screen "${stood}" of the ride drawn again`).toContain(stood);
    const list = new Set(ridePictures(core.state()!));
    const arts = artsOf(core);
    expect(arts.length, `${where}: THE CONTROL: the screen "${stood}" draws pictures of its own`).toBeGreaterThan(0);
    expect(arts.filter((address) => !list.has(address)), `${where}: every picture the screen "${stood}" draws is of the ride's list`).toEqual([]);
    expect(arts.filter((address) => kit.texture(address) === undefined), `${where}: the screen "${stood}" lacks none of its pictures when the telling has answered`).toEqual([]);
    expect(kit.late?.(), `${where}: no late ask when the telling has answered`).toEqual([]);
    // The screen's next drawing: nothing asked back, nothing counted.
    const before = at.fetched.length;
    await at.drawn();
    await at.answered();
    expect(at.fetched.slice(before), `${where}: the next drawing of "${stood}" fetches nothing`).toEqual([]);
    expect(kit.late?.(), `${where}: no late ask after the next drawing`).toEqual([]);
  };

  /** From the Title of a first launch: a ride, ended by a death; each screen drawn as the page draws it. */
  const toDefeatDrawn = async (at: Page, where: string): Promise<void> => {
    await at.drawn();
    expect(at.core.act(RIDE), `${where}: the Title's Ride`).toBe('screen');
    await at.drawn();
    await at.answered();
    at.core.step();
    toDefeat(at.core);
    expect(at.core.screen().id, `${where}: the ride's end`).toBe(DEFEAT);
    await at.drawn();
  };

  for (const window of WINDOWS) {
    it(`G1. ${window}: a ride begun from the Loadout after a ride's end: its first screen, laid in the telling's turn, lacks nothing, asks nothing back and is counted nothing`, { timeout: AT_TELLING_MS }, async () => {
      const at = await page(window);
      try {
        await toDefeatDrawn(at, window);
        expect(at.core.act(RETRY), `${window}: Ride again`).toBe('screen');
        expect(at.core.screen().id).toBe(LOADOUT);
        await at.drawn();
        const menus = artsOf(at.core);
        expect(menus.length, `${window}: THE CONTROL: the Loadout draws pictures of its own`).toBeGreaterThan(0);
        for (const address of menus) expect(at.kit.texture(address), `${window}: THE CONTROL: the Loadout has ${address}`).toBeDefined();
        const gone = at.unloaded.length;
        expect(at.core.act(RIDE_OUT), `${window}: Ride out`).toBe('screen');
        expect(at.core.state(), `${window}: the ride has begun`).not.toBeNull();
        // The ride's first screen, in the turn of the press: the kit has not taken the telling up yet.
        await at.drawn();
        await heldAtTheTelling(at, `${window}, from the Loadout`, gone);
        // What the Loadout drew that the ride does not list went, and stays gone.
        const list = new Set(ridePictures(at.core.state()!));
        const left = menus.filter((address) => !list.has(address));
        expect(left.length, `${window}: THE CONTROL: the Loadout drew pictures the ride does not list`).toBeGreaterThan(0);
        expect(left.filter((address) => at.kit.texture(address) !== undefined), `${window}: none of them is held in the ride`).toEqual([]);
      } finally { at.end(); }
    });

    it(`G2. ${window}: a ride kept under its Pause and taken up from Main's card: the Pause, laid in the telling's turn, lacks nothing, asks nothing back and is counted nothing`, { timeout: AT_TELLING_MS }, async () => {
      const first = await page(window, new Map());
      let map: Map<string, string>;
      try {
        expect(first.core.act(RIDE)).toBe('screen');
        first.core.step();
        expect(first.core.act(PAUSE)).toBe('input');
        first.core.step();
        expect(first.core.screen().id).toBe(PAUSE);
        await first.saves!.retry();
        map = new Map(first.map);
      } finally { first.end(); }
      const at = await page(window, map);
      try {
        expect(at.saves!.run().kind, `${window}: the store offers the ride`).toBe('ready');
        await at.drawn();
        expect(at.core.act(TO_MAIN)).toBe('screen');
        expect(at.core.screen().id).toBe(MAIN);
        await at.drawn();
        expect(at.core.act(RESUME_CARD)).toBe('screen');
        expect(at.core.screen().id).toBe(PANEL);
        await at.drawn();
        const gone = at.unloaded.length;
        expect(at.core.act(RESUME)).toBe('screen');
        expect(at.core.screen().id).toBe(PAUSE);
        await at.drawn();
        await heldAtTheTelling(at, `${window}, taken up from Main's card`, gone);
      } finally { at.end(); }
    });
  }

  it('G3. the way back to the Pause from Settings opened under it: the Pause, laid in the telling\'s turn, lacks nothing, asks nothing back and is counted nothing', { timeout: AT_TELLING_MS }, async () => {
    const at = await page(WIDE);
    try {
      await at.drawn();
      expect(at.core.act(RIDE)).toBe('screen');
      await at.drawn();
      await at.answered();
      at.core.step();
      expect(at.core.act(PAUSE)).toBe('input');
      at.core.step();
      expect(at.core.screen().id).toBe(PAUSE);
      await at.drawn();
      await at.answered();
      expect(at.core.act(PAUSE_SETTINGS)).toBe('screen');
      expect(at.core.screen().id).toBe(SETTINGS_SCREEN);
      await at.drawn();
      expect(at.tellings[at.tellings.length - 1]!.word, 'Settings under the Pause is of the time over the ride').toBe(OVER);
      const gone = at.unloaded.length;
      expect(at.core.act(BACK)).toBe('screen');
      expect(at.core.screen().id).toBe(PAUSE);
      await at.drawn();
      await heldAtTheTelling(at, 'back from Settings under the Pause', gone);
    } finally { at.end(); }
  });
});
