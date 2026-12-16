// A ride walked for the pictures its screens ask (KIT 7: `hold` on the register's rows; src/ui/paint.ts
// `Kit.hold`): in a ride the kit lets go the pictures only rows of hold "menus" read, and a part that asks one
// is drawn as its stand-in. So no screen that stands while a ride is on hand may ask one. Since Dec 4, 2026 a
// ride lets go the pictures of hold "over" too, and a screen the register lists in `over_screens` is shown
// only after the time over a ride was told and awaited: such a screen may ask those, a ride's own may not. The walk is the app's
// own: a ride begun, paused, brought to a hand, to a chest with a fusion ready, to its fall and to its Clear (with
// a full purse), and from each of those every live control pressed, as far as the ride stays on hand (the
// Settings over a pause, the Upgrades over a result, the prompts). Each screen is composed as the page composes it and drawn by the painter on a kit that notes every
// picture asked. What the walk reached is printed, not typed. A screen of the ride's own (src/ui/flow.ts
// `LIVE_SCREENS`) the walk did not come to is drawn from each of its carried moments instead, with no ride.
//
// The register is the committed one. `DK_KIT_REGISTER=<file>` measures another (a kit that is not on main yet).
import './fit/limit-files';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { BACK } from '../../src/app/core';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves } from '../../src/app/save/index';
import type { SaveStatus } from '../../src/app/save/index';
import { carried } from '../../src/app/trouble';
import { firstRideStart } from '../../src/sim/index';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { screens as wonScreens } from '../../src/ui/binders/mount_won';
import { screens as noticeScreens } from '../../src/ui/binders/save_notices';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { ITEMS_AT } from '../../src/ui/item-art';
import { addressOf, addressesOf, asksOver, COMMITTED, heldIn, readRegister, type Hold, type KitRegister } from '../../src/ui/kit-register';
import type { Item } from '../../src/ui/compose';
import { layoutMoments } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import showcase from '../../config/showcase.json';
import { SEED, WINDOW_NAMES, composed, makeCore, pastDeathMoment, quietField, toHand, windowOf } from '../app/helpers';
import { shutDoor } from '../app/stand-ins';
import { FUSE, chestModules, fallingModules } from './binders/run_screens_helpers';
import { patience } from './fit/patience';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const [RUN, OVER_A_RIDE, MENUS]: Hold[] = ['run', 'over', 'menus'];
const OTHER = process.env.DK_KIT_REGISTER;
const REGISTER: KitRegister = OTHER === undefined ? COMMITTED : readRegister(JSON.parse(readFileSync(OTHER, 'utf8'))).register;
/** The mount won and the save's notices, by their binders' own names. */
const OVER: readonly string[] = [...wonScreens, ...noticeScreens];
const CANNOT_SAVE: SaveStatus = 'cannotSave';
const REVIVE = { extraReroll: false, chestRedraw: false, revive: true };
/** More gold than any price: a purse a test can buy from, not a number of the game. */
const RICH = Number.MAX_SAFE_INTEGER;
const at = (core: Core): string => `${core.screen().id}/${core.screen().moment}`;
/** Steps until the open overlay takes a press (card_input_delay_s), or until none is open. */
const armed = (core: Core): Core => {
  for (let state = core.state(); state !== null && state.run.overlay !== null && state.run.gateTick < state.run.overlay.inputFrom; state = core.state()) if (!core.step()) break;
  return core;
};
/** A press as the page takes it: an input of the rules is taken at the next step, so one step follows it, and the steps an overlay it opened asks before it takes a press. */
const press = (core: Core, id: string): boolean => {
  const taken = core.act(id);
  if (taken === 'input' && core.state() !== null) { core.step(); armed(core); }
  return taken !== 'none';
};

/** The rides walked: each a core with a ride on hand, brought to the place the walk starts from. */
interface Ride { name: string; make: (window: string) => Core | Promise<Core> }
const RIDES: readonly Ride[] = [
  { name: 'a ride begun and paused', make: (window) => { const core = makeCore(window); core.startRun(firstRideStart(), SEED, core.capRow()); press(core, 'pause'); return core; } },
  { name: 'a ride at its first hand', make: (window) => { const core = makeCore(window); toHand(core); return core; } },
  { name: 'a rider fallen with the Revive bought', make: (window) => {
    const core = makeCore(window, SEED, fallingModules);
    core.startRun({ ...firstRideStart(), purchases: REVIVE }, SEED, core.capRow());
    while (core.state()!.run.overlay === null && core.state()!.run.end === null) core.step();
    return armed(core);
  } },
  { name: 'a ride at a chest with a fusion ready', make: (window) => {
    const core = makeCore(window, SEED, () => chestModules([FUSE]));
    core.startRun(firstRideStart(), SEED, core.capRow());
    while (core.state()!.run.overlay === null && core.state()!.run.end === null) core.step();
    return armed(core);
  } },
  { name: 'a ride at its fall', make: (window) => {
    const core = makeCore(window, SEED, fallingModules);
    core.startRun(firstRideStart(), SEED, core.capRow());
    while (core.state()!.run.end === null) core.step();
    pastDeathMoment(core);
    return core;
  } },
  { name: 'a ride at its Clear, with a full purse', make: (window) => {
    const core = makeCore(window, SEED, quietField, { ...emptyKept(), gold: RICH });
    core.startRun(firstRideStart(), SEED, core.capRow());
    while (core.state()!.run.end === null) core.step();
    return core;
  } },
];

/** A page whose storage refuses (game-plan/GAME-PLAN-exact-rules.md l.131, H7): its save stands as it cannot save, and it rides in memory. */
const unsaved = async (window: string, modules?: Parameters<typeof makeCore>[2]): Promise<Core> => {
  const saves = createSaves({ door: shutDoor(new Map()).door });
  await saves.open();
  return createCore({ window: windowOf(window), seed: SEED, saves, ...(modules ? { modules } : {}) });
};
/** The profile's own ride begun from the Title (the save keeps it where it can), stepped to the field. */
const ridden = (core: Core): Core => {
  core.act('menu.title.ride');
  while (core.state() !== null && core.screen().id !== LIVE_SCREENS[0]) core.step();
  return core;
};
/** The rides of a page that cannot save: the profile's ride paused, and brought to its fall. */
const UNSAVED_RIDES: readonly Ride[] = [
  { name: 'a ride of a page that cannot save, paused', make: async (window) => { const core = ridden(await unsaved(window)); press(core, 'pause'); return core; } },
  { name: 'a ride of a page that cannot save, at its fall', make: async (window) => {
    const core = ridden(await unsaved(window, fallingModules));
    while (core.state()!.run.end === null) core.step();
    pastDeathMoment(core);
    return core;
  } },
];
/** The rides the controller is lost in: over the field, over a pause, over a hand. */
const LOST_RIDES: readonly Ride[] = [
  { name: 'a ride begun, the controller lost', make: (window) => { const core = makeCore(window); core.startRun(firstRideStart(), SEED, core.capRow()); core.setControllerLost(true); return core; } },
  { name: 'a ride paused, the controller lost', make: (window) => { const core = makeCore(window); core.startRun(firstRideStart(), SEED, core.capRow()); press(core, 'pause'); core.setControllerLost(true); return core; } },
  { name: 'a ride at its first hand, the controller lost', make: (window) => { const core = makeCore(window); toHand(core); core.setControllerLost(true); return core; } },
];

describe('the pictures a ride\'s screens ask', () => {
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
    // Node has no canvas to measure a word on: the word is made and laid unmeasured, in its room. A word asks no
    // picture; the icon beside one is laid by the painter itself.
    Painter = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        const made = new pixi.Text({ text: item.text });
        made.label = item.text;
        Object.defineProperties(made, { width: { value: item.rect.width }, height: { value: item.rect.height } });
        return made;
      }
    };
  });

  /** Every row of a register that reads a picture, by the picture's address. */
  const readersOf = (register: KitRegister): Map<string, string[]> => {
    const readers = new Map<string, string[]>();
    for (const [name, row] of Object.entries(register.parts)) {
      // A row's pictures: its own, its well's shape, and its rim and the shape grown under it (row O1446).
      for (const file of [row.file, row.well_mask, row.rim, row.well_under]) {
        if (file === undefined) continue;
        readers.set(addressOf(file), [...(readers.get(addressOf(file)) ?? []), name]);
      }
    }
    return readers;
  };
  const inRide = new Set(heldIn(REGISTER, RUN));
  const gone = heldIn(REGISTER, MENUS).filter((address) => !inRide.has(address));

  it(`the register walked: ${Object.keys(REGISTER.parts).length} rows, ${addressesOf(REGISTER).length} pictures, ${gone.length} let go in a ride${OTHER === undefined ? '' : ' (not the committed one)'}`, () => {
    expect(heldIn(REGISTER, MENUS).length).toBe(addressesOf(REGISTER).length);
    expect(gone.length).toBeGreaterThan(0);
    for (const address of gone) expect(readersOf(REGISTER).get(address), address).toBeDefined();
  });

  interface Walked { places: Map<string, number>; pictures: Set<string>; items: Set<string>; misses: string[]; presses: number; left: number; unpressed: number; shown: string[]; banners: string[] }
  /**
   * Walk rides in a window on a register: every screen reached with the ride on hand, drawn; the pictures asked
   * that a ride lets go. Then the screens `shows` names that the walk did not come to (the ride's own, where none
   * is named), each carried moment drawn with no ride.
   */
  const walked = async (window: string, register: KitRegister, rides: readonly Ride[], shows: (id: string) => boolean = (id) => LIVE_SCREENS.includes(id)): Promise<Walked> => {
    const inRide = new Set(heldIn(register, RUN));
    // A screen the register names as asking the time over a ride (`over_screens`, the kit's builder's list) is
    // shown after that time was told and awaited (the screens' builder's call): what it may ask is what that time holds.
    const overRide = new Set(heldIn(register, OVER_A_RIDE));
    const asked = new Set<string>();
    const kit: Kit = {
      register,
      texture: (address) => { asked.add(address); return pixi.Texture.WHITE; },
      face: () => paint.STAND_IN_FACE,
      stamp: () => 1,
      ready: Promise.resolve(),
      faults: () => [],
    };
    const painter = new Painter(kit);
    const out: Walked = { places: new Map(), pictures: new Set(), items: new Set(), misses: [], presses: 0, left: 0, unpressed: 0, shown: [], banners: [] };
    const banners = new Set<string>();
    const misses = new Set<string>();
    /** Draw the screen that stands; a picture asked that the ride let go is a miss, said with the rows that read it. Gives the live controls. */
    const look = (core: Core): string[] => {
      const place = at(core);
      const made = composed(core);
      asked.clear();
      painter.show(made, null, null);
      out.places.set(place, (out.places.get(place) ?? 0) + 1);
      // A banner of the save's trouble on the screen that stands (src/app/trouble.ts: the view carries it).
      if (carried(core.view()) !== undefined) banners.add(place);
      for (const address of asked) {
        // An item's own file is no row of the register: the kit keeps one a screen asked for through a ride and
        // after it (src/ui/paint.ts, `Kit.ask`; tests/ui/item-art.test.ts). Counted apart, never a miss.
        if (address.startsWith(ITEMS_AT)) { out.items.add(address); continue; }
        out.pictures.add(address);
        if (!(asksOver(register, core.screen().id) ? overRide : inRide).has(address)) misses.add(`${place}: ${address} (${readersOf(register).get(address)?.join(', ') ?? ''})`);
      }
      return [...new Set(made.controls.filter((c) => c.enabled).map((c) => c.id))];
    };
    for (const ride of rides) {
      /** A core at a place of this ride: the ride made again and the presses that led there. */
      const reach = async (path: readonly string[]): Promise<Core> => { const core = await ride.make(window); for (const id of path) press(core, id); return core; };
      const start = await reach([]);
      expect(start.state(), ride.name).not.toBeNull();
      /** The live controls of each place not pressed yet (Back the last of them), and the presses that first led to it. */
      const todo = new Map<string, string[]>();
      const paths = new Map<string, readonly string[]>();
      /** The presses seen to lead from a place to another, by the place: the control and where it led. */
      const exits = new Map<string, Map<string, string>>();
      /** Draw the screen a core stands on; a place met for the first time is given its controls to press and its way. */
      const stand = (core: Core, from: string | null, id: string): string => {
        const controls = look(core);
        const place = at(core);
        if (!todo.has(place)) { todo.set(place, [...controls.filter((control) => control !== BACK), BACK]); paths.set(place, from === null ? [] : [...paths.get(from)!, id]); }
        return place;
      };
      /** The presses seen to lead from a place to the nearest place with controls left, or null. */
      const wayFrom = (from: string): string[] | null => {
        const came = new Map<string, [string, string]>();
        const queue = [from];
        for (let place = queue.shift(); place !== undefined; place = queue.shift()) {
          if (place !== from && todo.get(place)!.length > 0) {
            const way: string[] = [];
            for (let p = place; p !== from; p = came.get(p)![0]) way.unshift(came.get(p)![1]);
            return way;
          }
          for (const [id, to] of exits.get(place) ?? []) if (to !== from && !came.has(to)) { came.set(to, [place, id]); queue.push(to); }
        }
        return null;
      };
      // One walk, on from wherever a press leads: the controls of the place stood on, one after another. From a
      // place with none left the walk goes on by the presses seen to lead to a place that has some; where none
      // is seen to, such a place is reached again from the ride's start by its first presses.
      let here = start;
      let place = stand(here, null, BACK);
      /** The presses made in a row to come to a place with controls left: no more than a few for each place there is. */
      let hops = 0;
      for (;;) {
        const left = todo.get(place)!;
        if (left.length === 0) {
          const way = here.state() === null || hops > todo.size + todo.size ? null : wayFrom(place);
          if (way !== null) {
            hops += 1;
            const id = way[0]!;
            if (!press(here, id)) { exits.get(place)!.delete(id); continue; }
            out.presses += 1;
            if (here.state() !== null) { const to = stand(here, place, id); exits.get(place)!.set(id, to); place = to; continue; }
            out.left += 1;
            exits.get(place)!.delete(id);
          }
          const next = [...todo.keys()].find((p) => todo.get(p)!.length > 0);
          if (next === undefined) break;
          here = await reach(paths.get(next)!);
          hops = 0;
          place = next;
          // A place its first presses no longer lead to (the walk changed what stood before it): its controls stay unpressed, counted.
          if (here.state() === null || at(here) !== next) { out.unpressed += todo.get(next)!.length; todo.set(next, []); }
          continue;
        }
        hops = 0;
        const id = left.shift()!;
        if (!press(here, id)) continue;
        out.presses += 1;
        if (here.state() === null) {
          out.left += 1;
          here = await reach(paths.get(place)!);
          if (here.state() === null || at(here) !== place) { out.unpressed += left.length; left.length = 0; }
          continue;
        }
        const to = stand(here, place, id);
        if (to !== place) exits.set(place, new Map([...(exits.get(place) ?? []), [id, to]]));
        place = to;
      }
    }
    // The ride's own screens the walk did not come to: each carried moment of each, shown with no ride.
    const walkedTo = new Set([...out.places.keys()].map((place) => place.split('/')[0]!));
    const shown = new Set<string>();
    const fixed = makeCore(window);
    for (const [id, moment] of layoutMoments(fixed.layout().family).map((key) => key.split('/') as [string, string])) {
      if (!shows(id) || walkedTo.has(id)) continue;
      fixed.openScreen(id, moment);
      look(fixed);
      shown.add(id);
    }
    out.shown = [...shown].sort();
    painter.destroy();
    out.misses = [...misses].sort();
    out.banners = [...banners].sort();
    return out;
  };
  const screensOf = (w: Walked): string[] => [...new Set([...w.places.keys()].map((place) => place.split('/')[0]!))].sort();

  for (const window of WINDOWS) {
    it(`${window}: no screen that stands while a ride is on hand asks a picture the ride has let go`, async () => {
      const w = await walked(window, REGISTER, RIDES);
      console.log(`hold in a ride, ${window}: ${w.places.size} places of ${screensOf(w).length} screens drawn ${[...w.places.values()].reduce((a, b) => a + b, 0)} times, ${w.presses} presses, ${w.left} of them left the ride, ${w.unpressed} controls of places not reached again left unpressed; ${w.pictures.size} pictures asked, ${w.misses.length} of them let go in a ride; ${w.items.size} items' own files asked beside them`);
      // the ride's screens show what the rider carries (the HUD's slots): an item's own file is asked for
      expect(w.items.size).toBeGreaterThan(0);
      console.log(`hold in a ride, ${window}, the screens: ${screensOf(w).filter((id) => !w.shown.includes(id)).join(' ')}; shown with no ride: ${w.shown.join(' ')}`);
      expect(w.pictures.size).toBeGreaterThan(0);
      expect(w.misses).toEqual([]);
    }, patience('holdRideWalk'));
  }

  for (const window of WINDOWS) {
    it(`${window}: the controller lost over the field, a pause and a hand asks no picture the ride has let go, and the walk goes on from the notice into the ride`, async () => {
      // Each of the three rides opens on the notice: one screen, none of the ride's own.
      const opened = new Set<string>();
      for (const ride of LOST_RIDES) opened.add(at(await ride.make(window)).split('/')[0]!);
      expect(opened.size).toBe(1);
      const [notice] = [...opened];
      expect(LIVE_SCREENS).not.toContain(notice);
      const w = await walked(window, REGISTER, LOST_RIDES, () => false);
      const lost = [...w.places.keys()].filter((place) => place.startsWith(`${notice}/`));
      console.log(`hold in a ride, ${window}, the controller lost: ${lost.join(' ')}; ${w.places.size} places of ${screensOf(w).length} screens, ${w.presses} presses, ${w.left} of them left the ride; ${w.pictures.size} pictures asked, ${w.misses.length} of them let go in a ride`);
      // The walk went on from the notice into the ride.
      expect(lost.length).toBeGreaterThan(0);
      expect(screensOf(w).length).toBeGreaterThan(1);
      expect(w.pictures.size).toBeGreaterThan(0);
      expect(w.misses).toEqual([]);
    }, patience('holdRideLost'));

    it(`${window}: a ride of a page that cannot save asks no picture the ride has let go; the places a banner of the save lay on with the ride on hand are printed`, async () => {
      for (const ride of UNSAVED_RIDES) expect((await ride.make(window)).saveStands(), ride.name).toBe(CANNOT_SAVE);
      const w = await walked(window, REGISTER, UNSAVED_RIDES, () => false);
      console.log(`hold in a ride, ${window}, a page that cannot save: ${w.places.size} places of ${screensOf(w).length} screens, ${w.presses} presses, ${w.left} of them left the ride; ${w.pictures.size} pictures asked, ${w.misses.length} of them let go in a ride; a banner of the save on ${w.banners.length} places${w.banners.length > 0 ? `: ${w.banners.join(' ')}` : ''}`);
      expect(w.places.size).toBeGreaterThan(0);
      expect(w.pictures.size).toBeGreaterThan(0);
      expect(w.misses).toEqual([]);
    }, patience('holdRideUnsaved'));

    it(`${window}: the screens no ride of the walk came to (the mount won, the save's notices): every carried moment drawn, the pictures a ride would have let go printed by the screen`, async () => {
      const w = await walked(window, REGISTER, [], (id) => OVER.includes(id));
      expect(w.shown).toEqual([...OVER].sort());
      for (const id of OVER) {
        const places = [...w.places.keys()].filter((place) => place.startsWith(`${id}/`));
        const mine = w.misses.filter((miss) => miss.startsWith(`${id}/`));
        const pictures = new Set(mine.map((miss) => miss.slice(miss.indexOf(': ') + 2)));
        console.log(`hold in a ride, ${window}, ${id} with no ride: ${places.length} moments; pictures a ride has let go: ${pictures.size}${pictures.size > 0 ? `: ${[...pictures].sort().join('; ')}` : ''}`);
        expect(places.length, id).toBeGreaterThan(0);
      }
      expect(w.pictures.size).toBeGreaterThan(0);
      // No row of patience: 19 ms at most in the four windows, no walk of every carried file.
    });
  }

  it('RED CONTROL: on a register whose every row is of hold menus the first ride\'s screens ask pictures the ride has let go, each said with its place and its rows', async () => {
    const all: KitRegister = { ...REGISTER, parts: Object.fromEntries(Object.entries(REGISTER.parts).map(([name, row]) => [name, { ...row, hold: MENUS }])) };
    expect(heldIn(all, RUN)).toEqual([]);
    const w = await walked(WINDOWS[0]!, all, RIDES.slice(0, 1));
    expect(w.pictures.size).toBeGreaterThan(0);
    expect(w.misses.length).toBeGreaterThanOrEqual(w.pictures.size);
    for (const miss of w.misses) expect(miss).toMatch(/^[a-z_]+\/[a-z_0-9]+: \S+ \(\S.*\)$/);
  }, patience('holdRideRedControl'));
});
