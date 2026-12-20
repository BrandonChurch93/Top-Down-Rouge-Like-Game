// Addendum 037, rule 11: LEVEL UP drops in. The check at rest in hand-title-seal.test.ts
// cannot see a crest painted over the letters on the way there. Follow hand-frame.test.ts
// from the Title, not openHand: waiting for input before looking would miss the drop.
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { pctOf } from '../../src/ui/chest-extras';
import type { Item } from '../../src/ui/compose';
import { COMMITTED, lay } from '../../src/ui/kit-register';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { inkColumn, lineBase, wordInk } from '../../src/ui/strip-words';
import { referenceSize } from '../../src/ui/window-rule';
import { decodePng } from '../../tools/lib/png.mjs';
import { HALVES, RIDES_REAL_LOOP_MS, foot, headOf, middle, partOf, type Rect } from './hand-head';
import { SEED, composed, handLimit, stepTo, windowOf } from './helpers';

beforeAll(async () => { await widths(); });

type Title = Extract<Item, { kind: 'text' }>;
const centre = (r: Rect): number => r.y + r.height / HALVES;
const inside = (r: Rect | undefined, x: number, y: number): boolean =>
  !r || (x >= r.x && x < r.x + r.width && y >= r.y && y < foot(r));

// The single line's capital band, not its layout box. Follow paint.ts wordSpot:
// a mark for capitals/ink centres the capitals, otherwise use the line's baseline.
// Split at the face's advances, omitting spaces and each letter's side bearings.
// This protects the letter bands, not a browser raster of the individual strokes.
function bands(title: Title): Rect[] {
  const { text, sizePx, weight, rect } = title;
  if (title.align !== 'center' || title.valign !== 'middle' || (title.told?.length ?? 1) !== 1)
    throw new Error('Expected the centred, single-line hand heading');
  const measure = lineMeasure('title', weight, title.tracking);
  const ink = wordInk(text, sizePx, weight);
  if (!measure || !ink) throw new Error('No measure for the hand heading');
  const width = measure(text, sizePx);
  expect(width).toBeGreaterThan(0);
  const fit = Math.min(1, rect.width / width);
  const height = ink.caps * fit;
  const centred = title.caps || title.ink;
  const base = centred ? Math.round(centre(rect) + height / HALVES) - (title.lift ?? 0) : lineBase(title, fit);
  if (base === null) throw new Error('Missing title baseline');
  const spacing = (title.tracking ?? 0) * sizePx;
  const start = centred ? inkColumn(rect, ink, width - spacing, fit) : Math.round(middle(rect) - width * fit / HALVES);
  return [...text].flatMap((letter, i) => {
    if (!letter.trim()) return [];
    const sides = wordInk(letter, sizePx, weight);
    if (!sides) throw new Error('Missing capital measure: ' + letter);
    const advance = measure(letter, sizePx);
    const left = measure(text.slice(0, i + 1), sizePx) - advance + sides.left;
    return [{ x: start + left * fit, y: base - height, width: (advance - spacing - sides.left - sides.right) * fit, height }];
  });
}

// Read the registered piece at device pixel centres (tests/ui/delete-step2-danger-clear.test.ts).
// Half opacity distinguishes solid coverage from the faint fringe. Transparent corners don't count.
const CHANNELS = 4;
const ALPHA = 3;
const BYTE_MAX = 255;
function waxReader() {
  const cache = new Map<string, { width: number; height: number; data: Uint8Array }>();
  return (item: Item, letters: Rect[], title: Title): number => {
    if (item.kind !== 'rect' || item.turn || item.flip) throw new Error('Expected an upright crest piece');
    const at = lay(COMMITTED, item.piece, item.rect);
    if (at.kind !== 'whole' || at.turned || at.strips || !at.address.endsWith('.png')) throw new Error('Expected a whole crest PNG');
    let image = cache.get(at.address);
    if (!image) {
      image = decodePng(readFileSync(new URL('../../public/' + at.address, import.meta.url)));
      cache.set(at.address, image);
    }
    let solid = 0;
    let covered = 0;
    for (let y = Math.floor(at.y) + 1 / HALVES; y < foot(at); y++) {
      for (let x = Math.floor(at.x) + 1 / HALVES; x < at.x + at.width; x++) {
        if (!inside(at, x, y) || !inside(item.clip, x, y)) continue;
        const u = Math.floor((x - at.x) * image.width / at.width);
        const v = Math.floor((y - at.y) * image.height / at.height);
        const alpha = image.data[(v * image.width + u) * CHANNELS + ALPHA]!;
        if (alpha * item.alpha < BYTE_MAX / HALVES) continue;
        solid++;
        if (inside(title.clip, x, y) && letters.some((r) => inside(r, x, y))) covered++;
      }
    }
    expect(solid, 'the registered piece supplies visible pixels').toBeGreaterThan(0);
    return covered;
  };
}

it('iPad, first hand: the star-bearing seal never paints over LEVEL UP as it drops into place', () => {
  const family = 'ipad';
  const { width, height } = referenceSize(family);
  const window = { ...windowOf(family), width, height, deviceScale: 1 };
  const windowBox = { x: 0, y: 0, width, height };
  const core = createCore({ window, seed: SEED, handMoment: true });
  expect(core.layout().family).toBe(family);
  expect(core.store.textSizePct()).toBe(pctOf(1));
  core.act('menu.title.ride');
  stepTo(core, 'level_up');
  expect(core.state()?.run.overlay).toMatchObject({ kind: 'hand', handNo: 1 });
  const count = core.ui().handMoment?.steps;
  if (!count || !Number.isInteger(count) || count < 1 || count > handLimit()) throw new Error('No bounded entrance');

  const coverage = waxReader();
  const crossings: { step: number; part: string; pixels: number }[] = [];
  const moving: number[] = [];
  let rest = NaN;
  for (let step = 0; step <= count; step++) {
    const now = core.ui().handMoment;
    if (!now) throw new Error('Lost the scheduled hand');
    const done = step === count;
    if (done) expect(now.name).toBe('rest');
    else expect(now).toMatchObject({ name: 'entrance', step, steps: count });
    const frame = composed(core);
    const head = headOf(frame);
    const said = now.stage.words;
    if (said === null) {
      expect(done).toBe(false);
      expect(head.title).toHaveLength(0);
    } else {
      expect(head.title).toHaveLength(1);
      const title = frame.items.find((item): item is Title => item.kind === 'text' && item.rect === head.title[0])!;
      expect(title.alpha * title.color.alpha).toBeGreaterThan(0);
      const letters = bands(title);
      expect(letters.length).toBeGreaterThan(0);
      for (const band of letters) {
        expect(band.width).toBeGreaterThan(0);
        expect(band.height).toBeGreaterThan(0);
        expect(inside(windowBox, middle(band), centre(band)) && inside(title.clip, middle(band), centre(band))).toBe(true);
      }
      if (done) rest = centre(title.rect);
      else if (said.fall < 1) moving.push(centre(title.rect));

      // headOf identifies the heading seal by the star inside it, not the HUD level badge.
      // ScreenPainter adds items in order. A crest underneath the title cannot obscure it.
      const stars = frame.items.filter((item) => partOf(item) === 'seal.star.wax');
      expect(head.seal).toHaveLength(1);
      expect(stars).toHaveLength(1);
      const seal = frame.items.find((item) => partOf(item) === 'seal' && item.rect === head.seal[0])!;
      for (const part of [seal, stars[0]!]) {
        const pixels = coverage(part, letters, title);
        if (pixels > 0 && frame.items.indexOf(part) > frame.items.indexOf(title))
          crossings.push({ step, part: partOf(part)!, pixels });
      }
    }
    if (!done) expect(core.step()).toBe(true);
  }
  expect(moving.some((y) => y < rest), 'saw the falling title above its rest').toBe(true);
  expect(crossings, 'foreground crest pixels inside the capital bands, by scheduled step').toEqual([]);
}, RIDES_REAL_LOOP_MS);
