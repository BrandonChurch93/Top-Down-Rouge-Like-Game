// THE LAND'S PICTURE OF MOUNT WON: ASKED WHEN THE SCREEN OPENS, NOT HELD THROUGH A RIDE, THE STAND-IN UNTIL IT
// HAS COME (the keeper's row O3843, cut from O2591: "a test first that the land's picture of Mount won is asked
// when the screen opens and is not held through a ride, the stand-in shown until it has come; green at once it
// stays as a pin and the row closes on it").
//
// WHOSE: the file is the sample mapper's, made on the YES BY PATH of the owner of tests/app/ (the screens' app
// builder, Dec 13, 2026, 9:12 PM MT: "The sample mapper may create ONE new file,
// tests/app/mount-won-picture-asked.test.ts, for the keeper's row O3843, and no other path of src/ui/, src/app/,
// tests/ui/ or tests/app/."). Tests alone: where it comes up red the cure is the owner's.
//
// WHY HERE: tests/ui/mount-won-land-picture.test.ts holds what the composer tells the painter (the address, the
// fit, the box) and names as NOT HELD there "fetched when the screen opens and NOT held through the ride" and
// "it has not come, the stand-in stays". tests/ui/item-art.test.ts and tests/ui/paint-left.test.ts hold the
// kit's rule of a single picture on registers made up for them. This file joins the two on the app's own seam,
// in Node: the core's own screens, composed as the page composes them; the painter itself; the kit itself
// (src/ui/paint.ts `kitOf`) on the committed register with a loader of the test's that keeps count; and the
// two lines by which the page tells the kit its time (src/app/game.ts: `timeOf` of src/app/world.ts, then
// `world.holds`, a ride told with its list, `ridePictures`).
//
// HELD HERE, of the first land's mount:
//   (a) ASKED WHEN THE SCREEN OPENS: before Mount won is drawn the kit has loaded no file of the land's picture
//       and holds none; the screen's first drawing asks for it, once, however often the screen is drawn. With
//       no ride on hand (as VIEW VICTORY of Main opens it) the time is the menus'; over a lord's Victory, the
//       ride still on hand, it is the time over a ride, and the asking is none of the ride's late ones.
//   (b) NOT HELD THROUGH A RIDE: the picture is no row of the register and no time of the three holds it; the
//       ride's list does not name it; a ride told with its list lets it go, once, and no screen of that ride
//       brings it back; a whole ride to its Clear and its Victory neither load it nor hold it; the ride left
//       after the reveal, it goes again.
//   (c) THE STAND-IN UNTIL IT HAS COME: while the file is on its way the painter lays no picture of it (the
//       plate that stands in its place is held by tests/ui/item-art.test.ts); once it has come the next drawing
//       lays it, once.
//
// NOT HELD HERE (Node cannot reach it): the painter's fetch itself, the browser's loading of the file and the
// making of a picture of its bytes (src/ui/paint.ts `BROWSER`, the canvas's own loader), and the page's own
// loop that draws again when the kit's count moves (src/app/game.ts). A check of the built page would hold
// those; it is a second path, not taken here.
//
// The whole ride (the road of the first reveal) is ridden in the first reference window alone: the kit's rule
// reads no window, and every window's own file of the screen is drawn in the cases with no ride on hand.
// No number of the game is typed here: the land, the mount and the addresses are read from the data, the
// site and the register; the side of a made-up picture is the test's own.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { ridePictures } from '../../src/app/ride-list';
import { createSaves, landCode, memoryDoor } from '../../src/app/save/index';
import { CLEAR } from '../../src/app/settle';
import { noWorld, timeOf, WorldBoot } from '../../src/app/world';
import type { TakesHold } from '../../src/app/world';
import { firstRideStart } from '../../src/sim/index';
import { CONTINUE as MOUNT_CONTINUE, WON, landOfMount, momentOf, screens } from '../../src/ui/binders/mount_won';
import { CONTINUE } from '../../src/ui/binders/results';
import { RIDE } from '../../src/ui/binders/title';
import { LANDS } from '../../src/ui/binders/world_map';
import type { Item } from '../../src/ui/compose';
import { addressesOf, COMMITTED, heldIn, type Hold } from '../../src/ui/kit-register';
import { layoutMoments } from '../../src/ui/layouts';
import type { Kit, KitIo } from '../../src/ui/paint';
import showcase from '../../config/showcase.json';
import { composed, makeCore, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';

const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const TIMES: readonly Hold[] = [RUN, OVER, MENUS];
const ROOT = process.cwd();
const SITE = 'public';
const PICTURES_AT = 'assets/pictures/';
const WHOLE_ROW = 'picture.';
const VICTORY = 'victory';
const [LOAD, UNLOAD] = ['load', 'unload'] as const;
/** The side of a made-up picture, in its own pixels: the test's own, no number of the game. */
const SIDE = 8;
const SCREEN = screens[0];
/** The reference windows that are windows (config/showcase.json holds a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

/** The first land of the plan, the mount its lord gives, and the row of its picture (tests/ui/mount-won-land-picture.test.ts). */
const LAND = LANDS[0]!.code;
const MOUNT = WON.find((mount) => landOfMount(mount) === LAND);
const ROW = WHOLE_ROW + LAND;
interface Sheet { file: string; name: string }
const sheets = (JSON.parse(readFileSync(resolve(ROOT, SITE, PICTURES_AT, 'pack.json'), 'utf8')) as { sheets: Sheet[] }).sheets;
/** The address of the land's picture: its row's file in the menus' pack, which the ground of Mount won reads. */
const ADDRESS = PICTURES_AT + (sheets.find((one) => one.name === ROW)?.file ?? '');

/** The moment of the first land's mount in the family the core's window takes. */
function momentIn(core: Core): string {
  const family = core.layout().family;
  return momentOf({ mount: MOUNT! }, layoutMoments(family).filter((m) => m.startsWith(`${SCREEN}/`)).map((m) => m.slice(SCREEN.length + 1)))!;
}

/** How often the composed screen that stands tells the painter the land's picture: its address, once for each telling. */
const said = (core: Core): string[] => composed(core).items.flatMap((item: Item) => (item.kind !== 'text' && item.art?.address === ADDRESS ? [ADDRESS] : []));

describe('the land\'s picture of Mount won (O3843): asked when the screen opens, not held through a ride, the stand-in until it has come', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  type Drawn = InstanceType<Pixi['Container']>;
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
    // Node has no canvas to measure a word on: the word is made and laid unmeasured, in its room (the way of
    // tests/ui/paint-hold-ride.test.ts). A word asks no picture.
    Painter = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        const made = new pixi.Text({ text: item.text });
        made.label = item.text;
        Object.defineProperties(made, { width: { value: item.rect.width }, height: { value: item.rect.height } });
        return made;
      }
    };
  });

  /** The page's own parts, as far as Node has them: the kit on the committed register, the door's holder of the times, a painter. */
  interface Page {
    kit: Kit;
    /** The page's two lines of the time (src/app/game.ts): told, and what the kit does with it awaited. Gives the time told. */
    tell(core: Core): Promise<Hold>;
    /** The list the ride on hand was told with; null where none is on hand. */
    listed(): readonly string[] | null;
    /** The screen that stands, composed and drawn; gives the label of everything drawn. */
    look(core: Core): string[];
    /** The land's picture, on its way since it was asked for, comes. */
    come(): Promise<void>;
    /** The addresses of the land's picture among what the loader was asked to load, and to let go. */
    loads(): string[];
    unloads(): string[];
  }
  const pageOf = async (): Promise<Page> => {
    const log: string[] = [];
    const waiting: (() => void)[] = [];
    const made = (): InstanceType<Pixi['Texture']> => new pixi.Texture({ source: new pixi.TextureSource({ width: SIDE, height: SIDE }) });
    // A loader that keeps count: every picture loads, each a texture of its own; the land's picture alone is on
    // its way until `come` is called (the way of tests/ui/paint-left.test.ts).
    const io: KitIo = {
      load: (address) => {
        log.push(`${LOAD} ${address}`);
        return address === ADDRESS ? new Promise((done) => { waiting.push(() => done(made())); }) : Promise.resolve(made());
      },
      unload: (address) => { log.push(`${UNLOAD} ${address}`); return Promise.resolve(); },
    };
    const kit = paint.kitOf(COMMITTED, io);
    await kit.ready;
    const world = new WorldBoot(noWorld);
    const painter = new Painter(kit);
    let list: string[] | null = null;
    let last: Promise<void> = Promise.resolve();
    const heard: TakesHold = { hold: (word, asked) => { last = kit.hold!(word, asked); return last; } };
    const labels = (node: Drawn): string[] => [node.label, ...node.children.flatMap((kid) => labels(kid as Drawn))];
    const of = (what: string): string[] => log.filter((line) => line === `${what} ${ADDRESS}`).map(() => ADDRESS);
    return {
      kit,
      tell: async (core) => {
        const riding = core.state();
        if (riding === null) list = null;
        const time = timeOf(kit.register, riding !== null, core.screen().id);
        const family = core.layout().family;
        const coming = time === RUN ? world.holds(heard, time, list ?? (list = ridePictures(riding!)), family) : world.holds(heard, time, undefined, family);
        if (coming !== null) await coming;
        await last;
        return time;
      },
      listed: () => list,
      look: (core) => { painter.show(composed(core), null, null); return labels(painter.root); },
      come: async () => { for (const done of waiting.splice(0)) done(); await kit.asked!(); },
      loads: () => of(LOAD),
      unloads: () => of(UNLOAD),
    };
  };

  /** The screen that stands asks for the land's picture at its first drawing, once; the stand-in until it has come; then it is laid, once. */
  const openedAndCome = async (page: Page, core: Core, what: string): Promise<void> => {
    const before = page.loads();
    expect(said(core), `${what}: the composed screen tells the painter the land's picture once`).toEqual([ADDRESS]);
    expect(page.kit.texture(ADDRESS), `${what}: the kit holds no picture of the land before the screen is drawn`).toBeUndefined();
    // (a) the first drawing asks for it; (c) nothing of it is drawn while it is on its way.
    expect(page.look(core), `${what}: the stand-in at the first drawing`).not.toContain(ADDRESS);
    expect(page.loads(), `${what}: the first drawing asks for the land's picture`).toEqual([...before, ADDRESS]);
    expect(page.look(core), `${what}: the stand-in while the picture is on its way`).not.toContain(ADDRESS);
    expect(page.loads(), `${what}: asked once, however often the screen is drawn`).toEqual([...before, ADDRESS]);
    expect(page.kit.texture(ADDRESS), `${what}: not held before it has come`).toBeUndefined();
    await page.come();
    expect(page.kit.texture(ADDRESS), `${what}: held once it has come`).toBeDefined();
    expect(page.look(core).filter((label) => label === ADDRESS), `${what}: the picture laid once it has come`).toEqual([ADDRESS]);
    expect(page.loads(), `${what}: not asked again once it has come`).toEqual([...before, ADDRESS]);
  };

  it('the guards: a lord gives a mount in the first land; the menus\' pack holds that land\'s picture; it is no row of the register, no time of the three holds it, and the register names Mount won among the screens of the time over a ride', () => {
    expect(MOUNT, `no mount is given in ${LAND}`).toBeDefined();
    expect(sheets.map((one) => one.name), `no pack holds ${ROW}`).toContain(ROW);
    expect(addressesOf(COMMITTED)).not.toContain(ADDRESS);
    for (const time of TIMES) expect(heldIn(COMMITTED, time), time).not.toContain(ADDRESS);
    expect(timeOf(COMMITTED, false, SCREEN)).toBe(MENUS);
    expect(timeOf(COMMITTED, true, SCREEN)).toBe(OVER);
  });

  it.each(WINDOWS)('the window %s, no ride on hand (as VIEW VICTORY of Main opens it): the menus\' time; the picture is asked at the screen\'s first drawing and the stand-in stands until it has come; a ride then told with its list lets it go, and no screen of that ride asks for it', async (window) => {
    const page = await pageOf();
    const core = makeCore(window);
    core.openLive(SCREEN, momentIn(core));
    expect(core.state(), 'no ride is on hand').toBeNull();
    expect(await page.tell(core)).toBe(MENUS);
    expect(page.loads(), 'the kit made whole and told its time has loaded no file of the land\'s picture').toEqual([]);
    await openedAndCome(page, core, window);
    // (b) A ride begins: the page tells the kit the ride's time with the ride's list.
    core.startRun(firstRideStart(), SEED, core.capRow());
    expect(core.state(), 'a ride is on hand').not.toBeNull();
    expect(await page.tell(core)).toBe(RUN);
    const list = page.listed();
    expect(list, 'the ride was told with its list').not.toBeNull();
    expect(list!.length, 'the ride\'s list names pictures').toBeGreaterThan(0);
    expect(list, 'the ride\'s list does not name the land\'s picture').not.toContain(ADDRESS);
    expect(page.kit.texture(ADDRESS), `${window}: the ride does not hold the land's picture`).toBeUndefined();
    expect(page.unloads(), `${window}: the ride told lets it go, once`).toEqual([ADDRESS]);
    // The ride's own screens, told and drawn as the page does, a step at a time for a second of the ride (the
    // data's own steps): none asks for it.
    expect(page.look(core), `${window}: ${core.screen().id}`).not.toContain(ADDRESS);
    for (let n = 0; n < core.data.stepHz; n += 1) {
      if (!core.step()) break;
      await page.tell(core);
      expect(page.look(core), `${window}: ${core.screen().id}`).not.toContain(ADDRESS);
    }
    expect(page.loads(), `${window}: no screen of the ride asked for the land's picture`).toEqual([ADDRESS]);
    expect(page.kit.late!(), `${window}: none of the ride's late askings is the land's picture`).not.toContain(ADDRESS);
    expect(page.kit.texture(ADDRESS), `${window}: not held through the ride`).toBeUndefined();
  });

  it(`THE ROAD OF THE FIRST REVEAL, the window ${WINDOWS[0]}: a whole ride to a lord's Victory neither loads nor holds the land's picture; CONTINUE, the ride still on hand: the time over a ride; Mount won asks for it at its first drawing, no late asking of the ride, and the stand-in stands until it has come; the reveal left, it goes`, async () => {
    const window = WINDOWS[0]!;
    const page = await pageOf();
    // A core on an empty store whose first ride, a whole first level on a quiet field, ends in a Clear with a
    // lord's victory locked, the mount the first land's (the way of tests/app/mount-road.test.ts, `wonPage`).
    const saves = createSaves({ door: memoryDoor(new Map()) });
    await saves.open();
    const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
    expect(await page.tell(core)).toBe(MENUS);
    core.act(RIDE);
    const state = core.state()!;
    expect(await page.tell(core)).toBe(RUN);
    expect(page.listed(), 'the ride was told with its list').not.toBeNull();
    expect(page.listed()!, 'the ride\'s list does not name the land\'s picture').not.toContain(ADDRESS);
    const land = landCode(state.meta.level.land)!;
    expect(land, 'the first ride is of the first land').toBe(LAND);
    const next = LANDS[LANDS.findIndex((l) => l.code === land) + 1]!;
    state.stats.lordKilled = { card: 'a lord of a test', mount: MOUNT!, opensLand: next.number };
    const others = LANDS.find((l) => l.code === land)!.levels.map((l) => l.level).filter((l) => l !== state.meta.level.level);
    await saves.changeAccount((draft) => { draft.clears[land] = others; });
    const level = core.data.level(firstRideStart().level);
    const limit = level.lengthS * core.data.stepHz * 2;
    for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
    expect(core.state()!.run.end?.route).toBe(CLEAR);
    expect(core.screen().id).toBe(VICTORY);
    await saves.retry();
    // (b) The Victory stands over the ride: the time over a ride. The whole ride loaded no file of the land's picture.
    expect(await page.tell(core)).toBe(OVER);
    expect(page.look(core), 'the Victory draws no picture of the land').not.toContain(ADDRESS);
    expect(page.loads(), 'the ride and its Victory loaded no file of the land\'s picture').toEqual([]);
    expect(page.kit.texture(ADDRESS), 'the ride and its Victory hold no picture of the land').toBeUndefined();
    // (a), (c) CONTINUE of the Victory: Mount won, the ride still on hand.
    expect(core.act(CONTINUE), 'CONTINUE of the Victory').toBe('screen');
    expect(core.screen().id).toBe(SCREEN);
    expect(core.state(), 'the ride is still on hand under the reveal').not.toBeNull();
    expect(await page.tell(core)).toBe(OVER);
    await openedAndCome(page, core, `${window}, over the Victory`);
    expect(page.kit.late!(), 'the asking is none of the ride\'s late ones').not.toContain(ADDRESS);
    // (b) CONTINUE of Mount won: the reveal is left; the screen that follows is told its time, and the picture goes.
    expect(core.act(MOUNT_CONTINUE), 'CONTINUE of Mount won').toBe('screen');
    expect(core.screen().id).not.toBe(SCREEN);
    await page.tell(core);
    expect(page.kit.texture(ADDRESS), 'the reveal left, the land\'s picture is not held').toBeUndefined();
    expect(page.unloads(), 'the reveal left, it is let go once').toEqual([ADDRESS]);
  });
});
