// A RADIAL GRADIENT WITH A NAMED REACH IS READ AS A GRADIENT, AND NO CARRIED LAYOUT HOLDS ONE RADIAL GRADIENT THE
// COMPOSER CANNOT READ (the lead's order of Dec 6, 2026, 2:34 AM MT: "the painter of gradients drops a form it
// does not know to a flat fill: a test red first that a radial gradient with a named extent draws as a gradient,
// or is refused loudly at the compose, never painted flat"; and of 2:36 AM MT: "radialOf reads the named extents
// (farthest-side, closest-side, with and without "at"), and one test over every carried layout that a radial
// gradient on a plain box is read as a gradient or refused aloud at the compose, never painted flat. The Dec 3
// pick ("stays its first solid colour") ends with that rev").
// WHAT WAS SEEN (floor reader 2, Dec 6, 2026, on a still of the walk's fixed moment post_revive /
// post_revive_safety, wide x840..1079 y392..567): the aura's "safety aura rising light", whose fill is
// "radial-gradient(ellipse farthest-side at 50% 100%, ...)", stood as ONE FLAT TAN RECTANGLE over the gold ring.
// A ride never draws that piece (it is a child of the layout's stand-in of the field, left out over a ride:
// src/ui/compose.ts `overScene`); the walk does.
// The boxes of the made-up cases are made up; every share is read from the words it stands in.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose, radialOf } from '../../src/ui/compose';
import type { Item, Radial } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

const RADIAL = 'radial-gradient(';
/** A fill that is ONE radial gradient and nothing else. */
const oneRadial = (fill: unknown): fill is string => typeof fill === 'string' && fill.startsWith(RADIAL) && fill.split('gradient(').length === 2;
/** The words of a gradient before its first colour: its shape, its reach and its middle. */
const headOf = (css: string): string => css.slice(RADIAL.length, css.indexOf(','));
/** A head with its figures taken out, so heads of one form count as one. */
const formOf = (css: string): string => headOf(css).replace(/[\d.]+/g, 'N');

describe('the named reaches of a radial gradient (radialOf)', () => {
  const box: Rect = { x: 40, y: 20, width: 600, height: 300 };
  const units = { width: 300, height: 150 };
  const ink = 'rgba(10,20,30,.5)';
  const none = 'rgba(10,20,30,0)';
  const [left, top, right, foot] = [box.x, box.y, box.x + box.width, box.y + box.height];
  /** The shares of the box a head's `at` names, each way. */
  const at = (head: string): [number, number] => { const m = /at\s+([\d.]+)%\s+([\d.]+)%/.exec(head)!; return [Number(m[1]) / 100, Number(m[2]) / 100]; };

  it('"ellipse farthest-side at X% Y%" (the aura\'s rising light): round the point named, out to the farther side each way', () => {
    const head = 'ellipse farthest-side at 50% 100%';
    const [sx, sy] = at(head);
    const [cx, cy] = [left + sx * box.width, top + sy * box.height];
    const made = radialOf(`${RADIAL}${head}, ${none} 58%, ${ink} 88%, ${none} 100%)`, box, units);
    expect(made).not.toBeNull();
    expect(made!.centre).toEqual({ x: cx, y: cy });
    expect(made!.radii).toEqual({ x: Math.max(cx - left, right - cx), y: Math.max(cy - top, foot - cy) });
    expect(made!.stops.map((s) => s.at)).toEqual([0.58, 0.88, 1]);
    expect(made!.stops.map((s) => s.paint.alpha)).toEqual([0, 0.5, 0]);
  });

  it('"closest-side at X% Y%": round the point named, out to the nearer side each way; and "farthest-side at" the same point reaches farther', () => {
    const head = 'closest-side at 25% 50%';
    const [sx, sy] = at(head);
    const [cx, cy] = [left + sx * box.width, top + sy * box.height];
    const near = radialOf(`${RADIAL}${head}, ${ink}, ${none})`, box, units);
    const far = radialOf(`${RADIAL}${head.replace('closest', 'farthest')}, ${ink}, ${none})`, box, units);
    expect(near?.centre).toEqual({ x: cx, y: cy });
    expect(near?.radii).toEqual({ x: Math.min(cx - left, right - cx), y: Math.min(cy - top, foot - cy) });
    expect(far?.centre).toEqual({ x: cx, y: cy });
    expect(far?.radii).toEqual({ x: Math.max(cx - left, right - cx), y: Math.max(cy - top, foot - cy) });
    expect(far!.radii.x).toBeGreaterThan(near!.radii.x);
  });

  it('with no "at" the middle of the box is the point: "farthest-side", "ellipse farthest-side" and "ellipse closest-side" are the ellipse "closest-side" is', () => {
    const plain = radialOf(`${RADIAL}closest-side, ${ink}, ${none})`, box, units);
    expect(plain).not.toBeNull();
    for (const head of ['farthest-side', 'ellipse farthest-side', 'ellipse closest-side', 'closest-side at 50% 50%', 'ellipse farthest-side at 50% 50%']) {
      expect(radialOf(`${RADIAL}${head}, ${ink}, ${none})`, box, units), head).toEqual(plain);
    }
  });

  it('RED CONTROL: a reach no layout uses is still no radial ground (a corner, a circle), nor a point on the box\'s own side for the nearer side (no ellipse is left)', () => {
    for (const head of ['farthest-corner', 'closest-corner at 50% 50%', 'circle', 'circle farthest-side at 50% 100%', 'closest-side at 50% 100%']) {
      expect(radialOf(`${RADIAL}${head}, ${ink}, ${none})`, box, units), head).toBeNull();
    }
  });
});

describe('every carried layout', () => {
  it('holds no ONE radial gradient the composer cannot read: each is an ellipse with its stops by its own box, never a flat fill; the forms are counted and printed', () => {
    const forms: Record<string, number> = {};
    const unread: string[] = [];
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) {
      for (const { el, who } of everyElement(file)) {
        if (!oneRadial(el.fill)) continue;
        const [, , width, height] = (el.box ?? [0, 0, 0, 0]) as [number, number, number, number];
        if (width <= 0 || height <= 0) continue;
        forms[formOf(el.fill)] = (forms[formOf(el.fill)] ?? 0) + 1;
        if (radialOf(el.fill, { x: 0, y: 0, width, height }, { width, height }) === null) unread.push(`${screen}/${name} ${who}: ${headOf(el.fill)}`);
      }
    }
    console.log(`radial, every carried layout: fills of one radial gradient by their form: ${JSON.stringify(forms)}; not read: ${unread.length}`);
    expect(Object.keys(forms).length).toBeGreaterThan(0);
    expect(unread.slice(0, 12), `${unread.length} fills of one radial gradient are not read and would be painted flat`).toEqual([]);
  });
});

describe('the aura of the safety after a revive, as the walk\'s fixed moment lays it (no ride: the layout\'s own field stands)', () => {
  type Plate = Extract<Item, { kind: 'rect' | 'ellipse' | 'ring' }>;
  const glows = (items: readonly Item[]): (Plate & { glow: Radial })[] => items.filter((item): item is Plate & { glow: Radial } => item.kind !== 'text' && item.glow !== undefined);
  const composed = (file: LayoutFile, overScene: boolean): Item[] => {
    const family = file.shape as Family;
    const ref = referenceSize(family);
    const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
    return compose(file, layoutWindow(win), { overScene, words, nameOf, deviceScale: win.deviceScale }).items;
  };
  const SCREEN = 'post_revive';
  const LIGHT = 'safety aura rising light';
  const NEAR = 1e-6;

  it('the rising light is told as an ellipse round the middle of its box\'s foot, as high as the box and half as wide, in every file of the screen; over a ride the composer lays none of it', () => {
    let files = 0;
    for (const { name, file } of layoutsOf(SCREEN)) {
      const lights = everyElement(file).map((e) => e.el).filter((el) => el.name === LIGHT);
      if (lights.length === 0) continue;
      files += 1;
      for (const el of lights) expect(oneRadial(el.fill), `${SCREEN}/${name}: the light's fill is one radial gradient`).toBe(true);
      const told = glows(composed(file, false)).filter(({ rect, glow }) => Math.abs(glow.centre.x - (rect.x + rect.width / 2)) < NEAR && Math.abs(glow.centre.y - (rect.y + rect.height)) < NEAR
        && Math.abs(glow.radii.x - rect.width / 2) < NEAR && Math.abs(glow.radii.y - rect.height) < NEAR);
      expect(told.length, `${SCREEN}/${name}: with the layout's own field`).toBe(lights.length);
      // Clear at its middle and at its rim, as the file's words say: an arch of light, no flat box.
      for (const { glow } of told) expect([glow.stops[0]!.paint.alpha, glow.stops[glow.stops.length - 1]!.paint.alpha]).toEqual([0, 0]);
      expect(glows(composed(file, true)).length, `${SCREEN}/${name}: over a ride`).toBe(0);
    }
    expect(files).toBeGreaterThan(0);
  });
});
