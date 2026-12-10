// THE CLAUSES OF THE RED RING DRAWN BY CODE (src/ui/revive-ring.ts; the keeper's row O2727;
// game-plan/SCREENS-run.md l.1129: "Round the fallen rider stands a red ring with four points, 3 L across on
// every shape: an outline, the ground inside it left as it is, not a filled disc"). The red of the row is
// tests/app/revive-ring-stands.test.ts (the page's laying, the app's own ride); here the function alone, on
// the carried files of the four windows at the three Text sizes:
//   - THE LOOK IS THE CARRIED FILE'S: every colour of the laid ring is a colour the carried ring holds, and
//     the line's weight, the soft line's box and the point's box stand to the line's width as they do in the
//     carried file.
//   - IT FOLLOWS THE VIEW: on a made view twice as wide the line is half as wide on the window, and the same L
//     on the ground shown.
//   - THE COUNT IS THE DATA'S WORD: as many points as are asked for, none where none is asked.
//   - WHERE THE DATA HOLDS NO RING NOTHING IS LAID AND NOTHING THROWS (the screens and app builder, Dec 10,
//     2026, 11:47 AM MT): a reader of the data that throws for the rows, or answers what is no measure, gives no
//     rows, and with no rows the elements come back as they were given and compose as before.
//   - THE GROUND INSIDE THE RING IS AS IT WAS: an outline carries no fill, no gradient, no wash and no
//     picture, and no point reaches nearer him than half the line's radius (the test's own share); the pixels
//     are MEASURED on the page's stills, not here.
//   - EVERYTHING ELSE IS AS IT WAS: with the ring's parts taken out, the composed items are those of the file
//     as it was given; a list that holds no ring comes back as it was given; what is given is not written on.
// No pixel and no length of the game is typed.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { settingNumber } from '../../src/data/index';
import type { State } from '../../src/sim/index';
import { MOMENT, screens } from '../../src/ui/binders/revive_prompt';
import { compose } from '../../src/ui/compose';
import type { Composed, Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { RING_ACROSS, RING_POINTS, reviveRing, ringRows } from '../../src/ui/revive-ring';
import { textScales } from '../../src/ui/window-rule';
import type { WindowLayout } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { SEED, WINDOW_NAMES, layoutFile, makeCore, quietField } from '../app/helpers';

/** The limit of a test of this file, in milliseconds: it reads carried files and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The walled map of the red (tests/app/revive-ring-stands.test.ts). */
const LEVEL = 'LA1.3';
const SCREEN = screens[0];
/** The made view: this many times as wide and as high as the ride's. The test's own. */
const WIDER = 2;
/** The made counts of points beside the data's: the test's own. */
const COUNTS: readonly number[] = [0, 1, settingNumber(RING_POINTS) + 1];
/** The middle of a length: half of it. */
const HALF = 2;
/** Answers of a reader that are no measure of a ring: the test's own. */
const NO_MEASURES: readonly number[] = [Number.NaN, Number.POSITIVE_INFINITY, 0, -1];
/** The digits a length on the window is held to: the arithmetic's, not the game's. */
const NEAR = 6;
const SLACK = 1 / 10 ** NEAR;
/** The shape of an outline, as a layout writes it. */
const OUTLINE = 'ring';

type Plate = Extract<Item, { kind: 'rect' | 'ellipse' | 'ring' }>;
interface Ride { state: State; lay: WindowLayout; deviceScale: number }

function ride(window: string): Ride {
  const core = makeCore(window, SEED, quietField);
  core.rideAt(LEVEL);
  return { state: core.state()!, lay: core.layout(), deviceScale: core.window().deviceScale };
}

const composedOf = (file: LayoutFile, r: Ride): Composed => compose(file, r.lay, { overScene: true, words, nameOf, deviceScale: r.deviceScale });
const across = (): number => settingNumber(RING_ACROSS);
const count = (): number => settingNumber(RING_POINTS);
const ringed = (file: LayoutFile, r: Ride, view: State['view'] = r.state.view, points: number = count()): LayoutFile => ({ ...file, elements: reviveRing(file.elements, r.state.rider.pos, view, r.lay, { acrossL: across(), points }) });

/** The carried ring: the group whose children hold an outline, anywhere in the file. Throws where the file holds none. */
function carriedRing(file: LayoutFile): { lines: LayoutElement[]; points: LayoutElement[] } {
  const seek = (el: LayoutElement): LayoutElement | null => {
    const kids = el.children ?? [];
    if (kids.some((kid) => kid.shape === OUTLINE && kid.stroke !== undefined)) return el;
    for (const kid of kids) { const found = seek(kid); if (found !== null) return found; }
    return null;
  };
  const group = file.elements.map(seek).find((found) => found !== null);
  if (group === undefined || group === null) throw new Error('the carried file holds no ring');
  const kids = group.children!;
  return { lines: kids.filter((kid) => kid.shape === OUTLINE), points: kids.filter((kid) => kid.shape !== OUTLINE) };
}

/** The parts the function laid: the elements of its answer that the given list does not hold. */
const laidParts = (given: LayoutFile, answer: LayoutFile): LayoutElement[] => answer.elements.filter((el) => !given.elements.includes(el));
/** The composed items of the laid parts: those the answer's picture holds more than the given file's, by their place in the list. */
function laidItems(given: LayoutFile, answer: LayoutFile, r: Ride): { ring: Plate[]; rest: Item[] } {
  const before = composedOf(given, r).items.map((item) => JSON.stringify(item));
  const ring: Plate[] = [];
  const rest: Item[] = [];
  let next = 0;
  for (const item of composedOf(answer, r).items) {
    if (next < before.length && JSON.stringify(item) === before[next]) { rest.push(item); next += 1; } else if (item.kind !== 'text') ring.push(item);
  }
  expect(next, 'every item of the file as it was given is in the answer, in its order').toBe(before.length);
  return { ring, rest };
}

describe('the red ring round the fallen rider, drawn by code from the carried look (reviveRing)', () => {
  for (const window of WINDOWS) for (const scale of textScales()) {
    const label = `${window}, Text size ${scale}`;

    it(`${label}: the laid ring's colours, weights and point are the carried file's, by the one measure of the line`, () => {
      const r = ride(window);
      const file = layoutFile(SCREEN, MOMENT, r.lay.family, scale);
      const carried = carriedRing(file);
      const parts = laidParts(file, ringed(file, r));
      const lines = parts.filter((el) => el.shape === OUTLINE);
      const points = parts.filter((el) => el.shape !== OUTLINE);
      expect(lines.length, 'as many lines as the carried ring holds').toBe(carried.lines.length);
      expect(points.length, "the data's revive_prompt_ring_points").toBe(count());
      // Each part is a ground of its own with no child, so the composer lays it over a ride.
      for (const el of parts) expect({ bleed: el.bleed, children: el.children }).toEqual({ bleed: true, children: undefined });
      // The colours are the carried ones, line by line; the points' the carried points'.
      expect(lines.map((el) => el.stroke)).toEqual(carried.lines.map((el) => el.stroke));
      for (const el of points) expect(carried.points.map((p) => p.fill)).toContain(el.fill);
      // The one measure: each laid line's box and weight over the carried one's.
      const measures = lines.flatMap((el, i) => [el.box![2]! / carried.lines[i]!.box![2]!, el.stroke_w! / carried.lines[i]!.stroke_w!]);
      for (const el of points) measures.push(el.box![2]! / carried.points[0]!.box![2]!);
      for (const m of measures) expect(Math.abs(m - measures[0]!), `the measures ${JSON.stringify(measures)}`).toBeLessThanOrEqual(SLACK);
    }, TEST_MS);

    it(`${label}: on a view ${WIDER} times as wide the line is as many L on the ground shown, and so narrower on the window`, () => {
      const r = ride(window);
      const file = layoutFile(SCREEN, MOMENT, r.lay.family, scale);
      const near = r.state.view;
      const far = { ...near, w: near.w * WIDER, h: near.h * WIDER };
      const widest = (view: State['view']): number => Math.max(...laidItems(file, ringed(file, r, view), r).ring.filter((item) => item.kind === 'ring' && item.strokeW > 0).map((item) => item.rect.width));
      // The widest outline is the soft line; the line of the data's width is among them: held by its L on each view.
      const lineOn = (view: State['view']): number[] => laidItems(file, ringed(file, r, view), r).ring.filter((item) => item.kind === 'ring').map((item) => (item.rect.width * view.w) / r.lay.widthPx);
      expect(lineOn(near).some((l) => Math.abs(l - across()) <= SLACK), `the outlines' widths in L on the ride's view: ${JSON.stringify(lineOn(near))}`).toBe(true);
      expect(lineOn(far).some((l) => Math.abs(l - across()) <= SLACK), `the outlines' widths in L on the wide view: ${JSON.stringify(lineOn(far))}`).toBe(true);
      expect(Math.abs(widest(near) - widest(far) * WIDER), 'the widest outline on the window, the ride\'s view against the wide one').toBeLessThanOrEqual(SLACK);
    }, TEST_MS);

    it(`${label}: as many points as are asked for, and with the ring's parts taken out every item is as the file gave it`, () => {
      const r = ride(window);
      const file = layoutFile(SCREEN, MOMENT, r.lay.family, scale);
      const kept = JSON.stringify(file);
      for (const points of [...COUNTS, count()]) {
        const answer = ringed(file, r, r.state.view, points);
        const { ring } = laidItems(file, answer, r);
        expect(ring.filter((item) => item.kind !== 'ring').length, `the points laid where ${points} are asked for`).toBe(points);
        // The composer leaves the stand-in of the field out, the carried ring with it: the answer holds the given elements, each the same thing.
        expect(answer.elements.filter((el) => file.elements.includes(el))).toEqual(file.elements);
      }
      expect(JSON.stringify(file), 'what is given is not written on').toBe(kept);
      // A list that holds no ring comes back as it was given.
      const none = file.elements.filter((el) => el.children === undefined);
      expect(reviveRing(none, r.state.rider.pos, r.state.view, r.lay, { acrossL: across(), points: count() })).toEqual(none);
    }, TEST_MS);

    it(`${label}: where the data holds no ring nothing is laid and nothing throws; the ground inside the ring is as it was`, () => {
      const r = ride(window);
      const file = layoutFile(SCREEN, MOMENT, r.lay.family, scale);
      // NO ROW: a reader that throws, as the data's does for a name it does not hold (src/data/settings.ts `fail`).
      const none = ringRows((name) => { throw new Error('setting ' + name + ' is not a number'); });
      expect(none, 'the rows by a reader that throws').toBeNull();
      // One row held and the other not; and answers that are no measure.
      expect(ringRows((name) => { if (name === RING_POINTS) throw new Error(name); return across(); }), 'the rows where the count is not held').toBeNull();
      for (const no of NO_MEASURES) expect(ringRows((name) => (name === RING_ACROSS ? no : count())), `the rows where the width is ${no}`).toBeNull();
      expect(ringRows((name) => (name === RING_ACROSS ? across() : Number.NaN)), 'the rows where the count is no number').toBeNull();
      expect(ringRows((name) => settingNumber(name)), "the rows by the data's own reader").toEqual({ acrossL: across(), points: count() });
      // With no rows the elements are those given, each the same thing, and compose as before.
      const bare = reviveRing(file.elements, r.state.rider.pos, r.state.view, r.lay, none);
      expect(bare.length).toBe(file.elements.length);
      bare.forEach((el, i) => expect(el).toBe(file.elements[i]));
      expect(composedOf({ ...file, elements: bare }, r).items).toEqual(composedOf(file, r).items);

      // THE GROUND INSIDE: the laid ring's items on the ride's view.
      const { ring } = laidItems(file, ringed(file, r), r);
      const outlines = ring.filter((item) => item.kind === 'ring');
      expect(outlines.length, 'the outlines laid').toBeGreaterThan(0);
      for (const item of outlines) expect({ fill: item.fill, glow: item.glow, wash: item.wash, art: item.art }, 'an outline carries a line and nothing more').toEqual({ fill: null, glow: undefined, wash: undefined, art: undefined });
      // The line of the data's width, and him at its middle.
      const perL = r.lay.widthPx / r.state.view.w;
      const line = outlines.find((item) => Math.abs(item.rect.width / perL - across()) <= SLACK)!;
      const at = { x: line.rect.x + line.rect.width / HALF, y: line.rect.y + line.rect.height / HALF };
      for (const point of ring.filter((item) => item.kind !== 'ring')) {
        const corners = [point.rect.x, point.rect.x + point.rect.width].flatMap((x) => [point.rect.y, point.rect.y + point.rect.height].map((y) => ({ x, y })));
        for (const corner of corners) expect(Math.hypot(corner.x - at.x, corner.y - at.y), 'a corner of a point, from him').toBeGreaterThan(line.rect.width / HALF / HALF);
      }
    }, TEST_MS);
  }
});
