// A MEASURE, asked by the lead (Dec 4, 2026, 1:14 PM MT): "over a stored ride, the most word textures made in
// one frame and how often more than four are made in one frame". A word's texture is made by the canvas library
// in the frame the word is first drawn (src/ui/paint.ts, THE WORDS' POOL; none is made ahead), and two words of
// one label are drawn from one texture (`wordLabel`). So the textures made in a picture are the labels on the
// painter's stage that were not on it the picture before.
// The rides are the stored ones (replays/, each played by the app's own core from its file, a step a picture);
// the screen is composed as the page composes it and laid by the painter. What is counted is printed; the
// lines below hold only that the measure saw the ride, and saw it whole: a stored ride is of the rules and the
// data it was made on (replays/README.md), so a file of another data set is refused as the page's own door
// refuses it (src/capture/game-interface.ts, loadReplay: ReplayDataSetError), and a ride that does not play
// every step of its file is no measure (the measure of Dec 4, 2026, 1:14 PM MT fed three files of an older data
// set to the core and counted a ride that ended at a third of its steps). No number of the game.
import './fit/limit-loop';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import type { Item } from '../../src/ui/compose';
import { COMMITTED } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from '../app/helpers';
import { ridePatience } from './fit/patience';

/** The window measured: the iPad's, whose played line the order's aim is said of; `DK_WORDS_WINDOWS=all` rides the four (a ride a window is a minute or two of one core). */
const MEASURED = 'ipad';
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object' && (process.env.DK_WORDS_WINDOWS === 'all' || name === MEASURED));
/** The folder of the stored rides; `DK_WORDS_RIDES` names another (the red control: a folder of rides of another data set). */
const STORED = resolve(process.cwd(), process.env.DK_WORDS_RIDES ?? 'replays');
const RIDES = readdirSync(STORED).filter((name) => name.endsWith('.json')).sort();
/** The lead's own line of the measure: "how often more than four are made in one frame". */
const FEW = 4;
/** The ms of a second, for the line that says how long a ride took. */
const MS_A_SECOND = 1000;
/**
 * THE TIME LIMIT OF A RIDE'S CASE IS SIZED BY THE RIDE (the lead's order of Dec 7, 2026, 4:50 AM MT: "the case of
 * words-made.test.ts that plays a ride gets the same limit sized by the steps of its file as ride-list";
 * tests/ui/fit/patience.ts `ridePatience`). The steps are the file's own word `steps`, read where the cases are
 * declared: the files are small. The line added by G3 (the screens' third helper) by the lead's word.
 */
const rideMs = (file: string): number => ridePatience((JSON.parse(readFileSync(resolve(STORED, file), 'utf8')) as { steps: number }).steps);

describe('the word textures made in a picture of a stored ride (a measure)', () => {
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
    // Node has no canvas to measure a word on: the word is made and laid unmeasured, under the painter's own label.
    Painter = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        const made = new pixi.Text({ text: item.text });
        made.label = paint.wordLabel(item, paint.STAND_IN_FACE);
        Object.defineProperties(made, { width: { value: item.rect.width }, height: { value: item.rect.height } });
        return made;
      }
    };
  });

  /** The labels of the words on a stage, each once. */
  const labelsOn = (root: InstanceType<Pixi['Container']>): Set<string> => {
    const labels = new Set<string>();
    const walk = (holder: InstanceType<Pixi['Container']>): void => {
      if (holder instanceof pixi.Text) labels.add(holder.label);
      for (const child of holder.children) walk(child);
    };
    walk(root);
    return labels;
  };

  interface Counted { pictures: number; steps: number; fileData: string; coreData: string | null; made: number; most: number; mostAt: string; overFew: number; onStageMost: number; byScreen: Map<string, number> }
  const ridden = (file: string, window: string): Counted => {
    const stored = JSON.parse(readFileSync(resolve(STORED, file), 'utf8')) as NonNullable<ReturnType<Core['replay']>>;
    const core = makeCore(window, stored.seed);
    core.startRun(stored.start, stored.seed, stored.capRow, stored.buildCommit);
    core.setPlayback(true);
    core.queueInputs(stored.inputs);
    const kit: Kit = { register: COMMITTED, texture: () => pixi.Texture.WHITE, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] };
    const painter = new Painter(kit);
    // The data set of the core that plays it, as the rules write it into the ride they begin.
    const out: Counted = { pictures: 0, steps: stored.steps, fileData: stored.dataHash, coreData: core.replay()?.dataHash ?? null, made: 0, most: 0, mostAt: '', overFew: 0, onStageMost: 0, byScreen: new Map() };
    let before = new Set<string>();
    for (let step = 0; step < stored.steps && core.state() !== null; step++) {
      if (!core.step()) break;
      painter.show(composed(core), null, null);
      const now = labelsOn(painter.root);
      let made = 0;
      for (const label of now) if (!before.has(label)) made += 1;
      const place = `${core.screen().id}/${core.screen().moment}`;
      out.pictures += 1;
      out.made += made;
      if (made > out.most) { out.most = made; out.mostAt = `${place} at step ${step}`; }
      if (made > FEW) { out.overFew += 1; out.byScreen.set(place, (out.byScreen.get(place) ?? 0) + 1); }
      out.onStageMost = Math.max(out.onStageMost, now.size);
      before = now;
    }
    painter.destroy();
    return out;
  };

  for (const window of WINDOWS) {
    for (const file of RIDES) {
      it(`${file} in the window ${window}: the words new on the stage, a picture`, () => {
        const began = Date.now();
        const c = ridden(file, window);
        console.log(`words-made: ${file}, ${window}: played in ${((Date.now() - began) / MS_A_SECOND).toFixed(1)} s, ${((Date.now() - began) / c.steps).toFixed(2)} ms a step; its limit ${rideMs(file)} ms`);
        const screens = [...c.byScreen].sort((a, b) => b[1] - a[1]).map(([place, n]) => `${place} ${n}`).join(', ');
        console.log(`words-made: ${file}, ${window}: data ${c.fileData}, ${c.pictures} pictures of the file's ${c.steps} steps (a step a picture); ${c.made} word textures made in all; the most in one picture ${c.most} (${c.mostAt}); pictures that made more than ${FEW}: ${c.overFew}${screens === '' ? '' : ` (${screens})`}; the most words on the stage at once ${c.onStageMost}`);
        // The ride is of this tree's data, and was played whole.
        expect(c.fileData).toBe(c.coreData);
        expect(c.pictures).toBe(c.steps);
        expect(c.pictures).toBeGreaterThan(0);
        expect(c.made).toBeGreaterThan(0);
        expect(c.most).toBeLessThanOrEqual(c.onStageMost);
      }, rideMs(file));
    }
  }
});
