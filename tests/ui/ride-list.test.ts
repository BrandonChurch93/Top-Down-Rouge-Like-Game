// THE PLAYED CHECK OF THE RIDE'S LIST (the lead's ruling of Dec 4, 2026, 6:25 PM MT, points 3 to 5: "the app
// tells the ride with its list (kit.hold with the run's list) ... write the played check in tests/ui that rides
// your loader: no fetch and one painting at any hand of a stored ride ... a picture a hand asks that is not on
// the list is still fetched as today; the test is what catches a list too narrow").
//
// WHAT IT PLAYS: every stored ride of replays/ (read from the folder, none named here and none typed), each by
// the app's own core from its file, a step a picture, in the iPad's
// window (`DK_RIDE_LIST_WINDOWS=all` plays the four). A file of another data set is refused and a ride not
// played whole is no measure, as in tests/ui/words-made.test.ts.
//
// WHAT IT RIDES: the screens' own loader (src/ui/paint.ts `kitOf`) over the committed register, on a stand-in
// for the network that gives every address a picture and notes each address it is asked for; the screen of
// every step composed as the page composes it and laid by the painter on that kit. The ride is told to the kit
// BY THE APP'S OWN LINE (`told` below, the one seam), and the telling is awaited whole before the first step:
// the page waits for the land there. Whether the list has come by a real phone's first frame is the page's
// check and the app builder's, not this one's.
//
// WHAT IT COUNTS, from the telling's end to the ride's end (`run.end`; Defeat and Victory are of the time over
// a ride and of its own telling, and are not counted here):
//   1. the pictures asked of the network in a picture where the ride STANDS (an overlay of the rules is open:
//      a hand, a chest, a change, Rise again): none (NO WAIT INSIDE A RIDE, the lead's order of 12:57 PM MT);
//   2. the standing pictures the page would paint TWICE (src/app/game.ts `draw`: the kit's count read, what was
//      asked awaited, and the screen painted again where the count moved): none;
//   3. the pictures asked of the network in a picture where the ride GOES: none.
//   4. the loader's own count of late asks (src/ui/paint.ts `Kit.late`, the lead's ruling of 6:32 PM MT), read
//      where the ride ends: none. Defeat and Victory are not painted here, so the count is the ride's alone.
// What was counted is printed with its places, and the single pictures the ride showed are printed by name:
// the narrowest true list is the app's to give, and this is what one ride of it wants.
//
// RED until the app tells the ride with its list: today's telling names none (src/app/game.ts, `core.onRun`),
// so every item's picture is fetched at its first showing. `DK_RIDE_LIST=every` is the control: the test tells
// the list itself, every item's picture, and the three counts are then none. No number of the game.
import './fit/limit-loop';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { ridePictures } from '../../src/app/ride-list';
import { noWorld, WorldBoot, type TakesHold } from '../../src/app/world';
import type { Item } from '../../src/ui/compose';
import { ITEM_IDS, ITEMS_AT, itemAddress } from '../../src/ui/item-art';
import { COMMITTED, type Hold } from '../../src/ui/kit-register';
import type { Kit, KitIo } from '../../src/ui/paint';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from '../app/helpers';
import { ridePatience } from './fit/patience';

/** The word of a ride, as the register's rows and the app's door both say it. */
const RUN = 'run' satisfies Hold;

/**
 * THE ONE SEAM: the ride told to the screens' kit, as the app's own page tells it where a run begins
 * (src/app/game.ts, `core.onRun`: this line is that line). When the app's line gives the ride's list, this line
 * is moved with it by the app's builder: my yes to that edit is given here (the screens' third helper, Dec 4,
 * 2026), and to no other line of this file.
 */
const told = (world: WorldBoot, kit: TakesHold, core: Core): void => { world.holds(kit, RUN, ridePictures(core.state()!)); };

/** The window played: the iPad's, whose played line the packs' order speaks of; `DK_RIDE_LIST_WINDOWS=all` plays the four. */
const PLAYED = 'ipad';
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object' && (process.env.DK_RIDE_LIST_WINDOWS === 'all' || name === PLAYED));
const STORED = resolve(process.cwd(), 'replays');
const RIDES = readdirSync(STORED).filter((name) => name.endsWith('.json')).sort();
/** The control: the test tells the list itself, every item's picture. */
const CONTROL = process.env.DK_RIDE_LIST === 'every';

/** The ms of a second, for the line that says how long a ride took. */
const MS_A_SECOND = 1000;
/**
 * THE TIME LIMIT OF A RIDE'S CASES IS SIZED BY THE RIDE (the lead's orders of Dec 7, 2026, 4:44 and 4:50 AM MT;
 * tests/ui/fit/patience.ts `ridePatience` holds the one number a step and the one function of the steps). The
 * steps are the file's own word `steps`, read where the cases are declared: the files are small. The cases of a
 * ride all wait for its one playing, so each stands on the ride's limit.
 */
const rideMs = (file: string): number => ridePatience((JSON.parse(readFileSync(resolve(STORED, file), 'utf8')) as { steps: number }).steps);

describe('the pictures a stored ride fetches after it was told (the played check of the ride\'s list)', () => {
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
    // Node has no canvas to measure a word on: the word is made and laid unmeasured, under the painter's own label. A word asks no picture.
    Painter = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        const made = new pixi.Text({ text: item.text });
        made.label = paint.wordLabel(item, paint.STAND_IN_FACE);
        Object.defineProperties(made, { width: { value: item.rect.width }, height: { value: item.rect.height } });
        return made;
      }
    };
  });

  interface Counted {
    steps: number; pictures: number; fileData: string; coreData: string | null;
    /** The pictures of the ride by what it did: stood (an overlay open), went, or was over. */
    stood: number; went: number; over: number;
    /** How many times an overlay opened. */
    openings: number;
    /** The single pictures the telling asked the network for, and all it asked for. */
    toldSingles: number; toldAll: number;
    /** `address at screen/moment, step n`, a line a fetch. */
    fetchedStanding: string[]; fetchedGoing: string[];
    /** `screen/moment, step n`, a line a standing picture the page would paint twice. */
    paintedTwice: string[];
    /** The single pictures the ride's screens showed before its end, each once. */
    shown: Set<string>;
    /** The loader's own count of late asks where the ride ended; null on a loader that counts none. */
    late: readonly string[] | null;
  }
  const played = new Map<string, Promise<Counted>>();
  /** A ride played once a window, whatever the number of lines that read it. */
  const ridden = (file: string, window: string): Promise<Counted> => {
    const key = `${window} ${file}`;
    const had = played.get(key);
    if (had !== undefined) return had;
    const comes = ride(file, window);
    played.set(key, comes);
    return comes;
  };
  const ride = async (file: string, window: string): Promise<Counted> => {
    const stored = JSON.parse(readFileSync(resolve(STORED, file), 'utf8')) as NonNullable<ReturnType<Core['replay']>>;
    // The network's stand-in: every address has a picture, and each asking is noted.
    const fetched: string[] = [];
    const io: KitIo = {
      load: (address) => { fetched.push(address); return Promise.resolve(new pixi.Texture({ source: new pixi.TextureSource({ width: 1, height: 1 }) })); },
      unload: () => Promise.resolve(),
    };
    const kit = paint.kitOf(COMMITTED, io);
    await kit.ready;
    const painter = new Painter(kit);
    // The telling is heard on its way to the kit, so the test can wait for its end.
    let telling: Promise<void> = Promise.resolve();
    const heard: TakesHold & Pick<Kit, 'hold'> = { hold: (word: Hold, asked?: readonly string[]) => { telling = kit.hold!(word, asked); return telling; } };
    const world = new WorldBoot(noWorld);
    const core = makeCore(window, stored.seed);
    const single = (address: string): boolean => address.startsWith(ITEMS_AT);
    core.onRun = () => { if (CONTROL) void heard.hold!(RUN, [...ITEM_IDS].map(itemAddress)); else told(world, heard, core); };
    const atBoot = fetched.length;
    core.startRun(stored.start, stored.seed, stored.capRow, stored.buildCommit);
    core.setPlayback(true);
    core.queueInputs(stored.inputs);
    await telling;
    const toldAsked = fetched.slice(atBoot);
    const out: Counted = { steps: stored.steps, pictures: 0, fileData: stored.dataHash, coreData: core.replay()?.dataHash ?? null, stood: 0, went: 0, over: 0, openings: 0, toldSingles: toldAsked.filter(single).length, toldAll: toldAsked.length, fetchedStanding: [], fetchedGoing: [], paintedTwice: [], shown: new Set(), late: null };
    let open = false;
    for (let step = 0; step < stored.steps && core.state() !== null; step++) {
      if (!core.step()) break;
      const run = core.state()?.run ?? null;
      out.pictures += 1;
      // The ride is over: its Defeat or its Victory is of another telling, and is neither painted nor counted here.
      if (run === null || run.end !== null) { out.over += 1; open = false; continue; }
      const from = fetched.length;
      // The page's own drawing (src/app/game.ts `draw`): the kit's count read, the screen painted, what it asked awaited.
      const stamped = kit.stamp();
      const screen = composed(core);
      painter.show(screen, null, null);
      await kit.asked?.();
      const twice = kit.stamp() !== stamped;
      const place = `${core.screen().id}/${core.screen().moment}, step ${step}`;
      for (const item of screen.items) if (item.kind !== 'text' && item.art !== undefined) out.shown.add(item.art.address);
      const stands = run.overlay !== null;
      if (stands && !open) out.openings += 1;
      open = stands;
      if (stands) out.stood += 1; else out.went += 1;
      for (const address of fetched.slice(from)) (stands ? out.fetchedStanding : out.fetchedGoing).push(`${address} at ${place}`);
      if (stands && twice) out.paintedTwice.push(place);
    }
    out.late = kit.late === undefined ? null : [...kit.late()];
    painter.destroy();
    return out;
  };

  for (const window of WINDOWS) {
    for (const file of RIDES) {
      const RIDE_MS = rideMs(file);
      describe(`${file} in the window ${window}`, () => {
        it('is of this tree\'s data and is played whole', async () => {
          const began = Date.now();
          const c = await ridden(file, window);
          console.log(`ride-list: ${file}, ${window}: played in ${((Date.now() - began) / MS_A_SECOND).toFixed(1)} s, ${((Date.now() - began) / c.steps).toFixed(2)} ms a step; its limit ${RIDE_MS} ms`);
          const few = (list: readonly string[]): string => (list.length === 0 ? 'none' : `${list.length} (${list.join('; ')})`);
          console.log(`ride-list: ${file}, ${window}${CONTROL ? ' (THE CONTROL: the list told by the test, every item\'s picture)' : ''}: data ${c.fileData}, ${c.pictures} pictures of the file's ${c.steps} steps; the telling asked the network for ${c.toldAll} pictures, ${c.toldSingles} of them single; the ride stood in ${c.stood} pictures (${c.openings} openings), went in ${c.went}, was over in ${c.over}; fetched while it stood: ${few(c.fetchedStanding)}; standing pictures painted twice: ${few(c.paintedTwice)}; fetched while it went: ${few(c.fetchedGoing)}; the loader's count of late asks: ${c.late === null ? 'not counted by this loader' : few(c.late)}; the single pictures its screens showed before its end: ${few([...c.shown].sort())}`);
          expect(c.fileData).toBe(c.coreData);
          expect(c.pictures).toBe(c.steps);
          expect(c.openings).toBeGreaterThan(0);
          expect(c.shown.size).toBeGreaterThan(0);
        }, RIDE_MS);
        it('fetches no picture while it stands (a hand, a chest, a change)', async () => {
          expect((await ridden(file, window)).fetchedStanding).toEqual([]);
        }, RIDE_MS);
        it('paints a standing picture once', async () => {
          expect((await ridden(file, window)).paintedTwice).toEqual([]);
        }, RIDE_MS);
        it('fetches no picture while it goes', async () => {
          expect((await ridden(file, window)).fetchedGoing).toEqual([]);
        }, RIDE_MS);
        it('the loader counted no late ask', async () => {
          expect((await ridden(file, window)).late).toEqual([]);
        }, RIDE_MS);
      });
    }
  }
});
