// THE PLAYED CHECK OF THE ITEM PICTURES AT THE HAND (the lead's order of Dec 7, 2026, 4:28 AM MT, clause 3: "the
// sends are spread, at most one picture a frame, and are done before the cards rise; no card ever rises with an
// empty picture well (a test)"; clause 4: "a picture is let go when the hand closes, unless the knight holds
// the thing it shows"; src/ui/paint.ts, `ITEMS_AT_THE_HAND`; src/ui/coming-pictures.ts).
//
// WHAT IS PLAYED. Every stored ride of the folder `replays`, read from the folder and none named here, on the
// app's core as the page makes it (src/app/core.ts, `handMoment: true`: the page counts the Level Up moment,
// so a hand's entrance is drawn step by step), the kit made with the switch ON over a stand-in of the network,
// the screens' own painter laying every picture of the ride. A picture drawn is told as the page tells it:
// `Kit.shows` with `comingPictures` of the state, then the painter shown (which tells `Kit.beat`).
// WHAT IS COUNTED, by the test's own ear and not by the kit's word of itself: the pictures the kit hands to the
// call the page gave it (the card), and the card's copy freed (the source's event `unload`).
// No canvas and no card stand in node: what is measured is WHAT is sent WHEN, not how long a sending takes;
// the time of a frame is measured in the built page (the report).
// A ride is a minute or more of one core: the file's limit is that of a test that rides the real loop
// (tests/ui/fit/limit-loop.ts), and each case of a ride stands on the ride's own (`ridePatience`).
import './fit/limit-loop';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { ridePictures } from '../../src/app/ride-list';
import { comingPictures } from '../../src/ui/coming-pictures';
import type { Item } from '../../src/ui/compose';
import { ITEMS_AT } from '../../src/ui/item-art';
import { COMMITTED, type Hold } from '../../src/ui/kit-register';
import type { Kit, KitIo } from '../../src/ui/paint';
import type { Texture } from 'pixi.js';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, windowOf } from '../app/helpers';
import { ridePatience } from './fit/patience';

const RUN = 'run' satisfies Hold;
/** The window played: the iPad's, as the played check of the ride's list; `DK_HAND_PICTURES_WINDOWS=all` plays the four. */
const PLAYED = 'ipad';
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object' && (process.env.DK_HAND_PICTURES_WINDOWS === 'all' || name === PLAYED));
const STORED = resolve(process.cwd(), 'replays');
/**
 * THE RIDES PLAYED. A picture is composed and shown at every step here, so a ride takes over twice the time
 * of the list's played check (MEASURED alone, niced 15, Dec 7, 2026, 5:50 to 6:14 AM MT, the iPad's window:
 * la1-1-death 63.7 s, la1-1-death-revive 76.9 s, la1-1-all-seed-0 352.6 s, la1-1-none-seed-0 375.1 s,
 * la1-5-all-seed-0 435.7 s; every clause below held in all five, 109 hands). PICK (the order's clauses 2 to 4
 * ask "a test", and name no ride): a run with no word plays the stored rides of the fewest steps,
 * `PLAYED_UNASKED` of them, so the whole run of the folder is not made half as long again by this one file;
 * `DK_HAND_PICTURES_RIDE=all` plays every stored ride, and any other word the rides whose file's name holds it.
 */
const PLAYED_UNASKED = 2;
const EVERY = 'all';
const ASKED = process.env.DK_HAND_PICTURES_RIDE;
const STORED_RIDES = readdirSync(STORED).filter((name) => name.endsWith('.json')).sort();
const stepsOf = (name: string): number => (JSON.parse(readFileSync(resolve(STORED, name), 'utf8')) as { steps: number }).steps;
const RIDES = ASKED === undefined
  ? [...STORED_RIDES].sort((a, b) => stepsOf(a) - stepsOf(b)).slice(0, PLAYED_UNASKED).sort()
  : STORED_RIDES.filter((name) => ASKED === EVERY || name.includes(ASKED));
/** The ms of a second, for the line that says how long a ride took. */
const MS_A_SECOND = 1000;
/**
 * The time limit of a ride's cases: they all wait for its one playing, so each has the limit of its ride, sized
 * by the ride's steps (tests/ui/fit/patience.ts `ridePatience`: the one number a step and the one function of
 * the steps; never under the least of a test that rides the real loop).
 */
const rideMs = (file: string): number => ridePatience(stepsOf(file));

describe('the item pictures of a stored ride go to the card at the hand that shows them (the played check)', () => {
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
    took: number; rulesSteps: number; steps: number; pictures: number; fileData: string; coreData: string | null;
    /** The single pictures of the ride's list. */
    list: number;
    /** Those of the list the telling sent to the card. */
    atTheHold: string[];
    /** How many hands opened, and how many pictures of the ride stood under one. */
    hands: number; handPictures: number;
    /** `address at step n`, a line a single picture laid that was not on the card when its picture was drawn. */
    bare: string[];
    /** `n at step m`, a line a picture drawn under a hand in which more than one picture went to the card. */
    crowded: string[];
    /** `address at step n (the moment's part)`, a line a picture of a hand sent in the very picture that laid it. */
    drawnFirst: string[];
    /** `address at step n`, a line a picture left on the card, after a hand closed, that the state does not name and no screen lays. */
    left: string[];
    /** The most single pictures of the list on the card at once, and under a hand. */
    most: number; mostAtAHand: number;
    /** The kit's own count where the ride ended. */
    handed: ReturnType<NonNullable<Kit['handed']>>;
    late: readonly string[];
  }
  const played = new Map<string, Promise<Counted>>();
  /** A ride played once a window, whatever the number of cases that read it. */
  const ridden = (file: string, window: string): Promise<Counted> => {
    const key = `${window} ${file}`;
    const had = played.get(key);
    if (had !== undefined) return had;
    const comes = ride(file, window);
    played.set(key, comes);
    return comes;
  };
  const ride = async (file: string, window: string): Promise<Counted> => {
    const began = Date.now();
    const stored = JSON.parse(readFileSync(resolve(STORED, file), 'utf8')) as NonNullable<ReturnType<Core['replay']>>;
    const single = (address: string): boolean => address.startsWith(ITEMS_AT);
    // The card's stand-in: what the kit hands to the page's call is on it, until the library's own call frees it.
    const card = new Set<string>();
    const names = new Map<Texture, string>();
    const io: KitIo = {
      load: (address) => {
        const source = new pixi.TextureSource({ width: 1, height: 1 });
        source.on('unload', () => { card.delete(address); });
        const texture = new pixi.Texture({ source });
        names.set(texture, address);
        return Promise.resolve(texture);
      },
      unload: () => Promise.resolve(),
    };
    const kit = paint.kitOf(COMMITTED, io, undefined, null, false, true);
    await kit.ready;
    kit.card!((picture) => { card.add(names.get(picture) ?? ''); });
    // The painter's word is heard on its way to the kit: what each picture laid, and what stood on the card when it was drawn.
    let laid: string[] = [];
    const heard: Kit = { ...kit, beat: (told) => { laid = [...told]; kit.beat!(laid); } };
    const painter = new Painter(heard);
    const core = createCore({ window: windowOf(window), seed: stored.seed, handMoment: true });
    let telling: Promise<void> = Promise.resolve();
    let list: string[] = [];
    core.onRun = () => { list = ridePictures(core.state()!); telling = kit.hold!(RUN, list); };
    core.setPlayback(true);
    core.startRun(stored.start, stored.seed, stored.capRow, stored.buildCommit);
    core.queueInputs(stored.inputs);
    await telling;
    const listed = new Set(list);
    const onCard = (): string[] => [...card].filter((address) => single(address) && listed.has(address));
    const out: Counted = { took: 0, rulesSteps: stored.steps, steps: 0, pictures: 0, fileData: stored.dataHash, coreData: core.replay()?.dataHash ?? null, list: list.length, atTheHold: onCard(), hands: 0, handPictures: 0, bare: [], crowded: [], drawnFirst: [], left: [], most: 0, mostAtAHand: 0, handed: kit.handed!(), late: [] };
    let open = false;
    let closedAt: number | null = null;
    while ((core.replay()?.steps ?? stored.steps) < stored.steps && core.state() !== null) {
      if (!core.step()) break;
      const state = core.state();
      // The ride is over: its Defeat or its Victory is of another telling, and is neither painted nor counted here.
      if (state === null || state.run.end !== null) break;
      const step = out.pictures;
      out.pictures += 1;
      const before = kit.handed!();
      const coming = comingPictures(state);
      kit.shows!(coming);
      painter.show(composed(core), null, null);
      const after = kit.handed!();
      const hand = state.run.overlay?.kind === 'hand';
      if (hand && !open) out.hands += 1;
      if (!hand && open) closedAt = step;
      open = hand;
      for (const address of laid) if (single(address) && listed.has(address) && !card.has(address)) out.bare.push(`${address} at step ${step}`);
      const here = onCard();
      out.most = Math.max(out.most, here.length);
      if (hand) {
        out.handPictures += 1;
        out.mostAtAHand = Math.max(out.mostAtAHand, here.length);
        const sent = after.sent - before.sent;
        if (sent > 1) out.crowded.push(`${sent} at step ${step}`);
        if (after.drawnFirst > before.drawnFirst) out.drawnFirst.push(`${after.drawnFirst - before.drawnFirst} at step ${step} (${core.ui().handMoment?.name ?? 'no moment'} ${core.ui().handMoment?.step ?? ''})`);
      }
      // The picture after a hand closed: what stays on the card is what the state names (the knight's) or a screen still lays.
      if (closedAt !== null && step > closedAt) {
        const named = new Set([...coming, ...laid]);
        for (const address of here) if (!named.has(address)) out.left.push(`${address} at step ${step}`);
        closedAt = null;
      }
    }
    out.steps = core.replay()?.steps ?? 0;
    out.handed = kit.handed!();
    out.late = [...(kit.late?.() ?? [])];
    out.took = Date.now() - began;
    painter.destroy();
    return out;
  };

  for (const window of WINDOWS) {
    for (const file of RIDES) {
      const RIDE_MS = rideMs(file);
      it(`${file} in the window ${window}: the ride is of this tree's data and was played whole`, async () => {
        const c = await ridden(file, window);
        console.log(`hand-pictures: ${file}, ${window}: played in ${(c.took / MS_A_SECOND).toFixed(1)} s; ${c.pictures} pictures of ${c.steps} steps of the rules; ${c.hands} hands, ${c.handPictures} pictures under one; the list ${c.list} single pictures; on the card at the hold ${c.atTheHold.length} (switch off: ${c.list}), the most at once ${c.most}, the most under a hand ${c.mostAtAHand}; sent at a picture drawn ${c.handed.sent}, the most in one ${c.handed.most}, in the very picture that laid them ${c.handed.drawnFirst} (under a hand ${c.drawnFirst.length}: ${c.drawnFirst.slice(0, 6).join('; ')}), let go ${c.handed.freed}; its limit ${RIDE_MS} ms`);
        expect(c.fileData).toBe(c.coreData);
        expect(c.steps).toBe(c.rulesSteps);
        expect(c.pictures).toBeGreaterThanOrEqual(c.steps);
      }, RIDE_MS);

      it(`${file} in the window ${window}: the telling of the ride sends none of the list's single pictures`, async () => {
        const c = await ridden(file, window);
        expect(c.list).toBeGreaterThan(0);
        expect(c.atTheHold).toEqual([]);
      }, RIDE_MS);

      it(`${file} in the window ${window}: no picture is drawn with a single picture that is not on the card: no card rises with an empty well`, async () => {
        const c = await ridden(file, window);
        expect(c.bare).toEqual([]);
      }, RIDE_MS);

      it(`${file} in the window ${window}: under a hand at most ONE picture goes to the card in a picture drawn`, async () => {
        const c = await ridden(file, window);
        expect(c.crowded).toEqual([]);
      }, RIDE_MS);

      it(`${file} in the window ${window}: the sends of a hand are done before its cards rise: none goes in the very picture that lays it`, async () => {
        const c = await ridden(file, window);
        expect(c.drawnFirst).toEqual([]);
      }, RIDE_MS);

      it(`${file} in the window ${window}: when a hand has closed, what is left on the card is what the knight holds or a screen still lays`, async () => {
        const c = await ridden(file, window);
        expect(c.left).toEqual([]);
      }, RIDE_MS);

      it(`${file} in the window ${window}: no single picture is fetched inside the ride, and fewer stand on the card at once than the list holds`, async () => {
        const c = await ridden(file, window);
        expect(c.late).toEqual([]);
        expect(c.most).toBeLessThan(c.list);
      }, RIDE_MS);
    }
  }
});
