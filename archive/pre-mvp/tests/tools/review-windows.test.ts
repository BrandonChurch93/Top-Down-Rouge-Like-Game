import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import * as lib from '../../tools/review-lib.mjs';
import { windowsAsked } from '../../tools/lib/game-page.mjs';
import { frameWindow } from '../../tools/playproof.mjs';

/**
 * Row O3655 (the lead's cap103 (1), (2)): tools/review.mjs opened its first still at a phone's size with one
 * pixel a point, typed in the tool, and called it a phone held upright. A still that says phone is the
 * phone's picture only where its window was opened by points at the device's own scale. Every ask below has
 * a made control beside it: the tool's old way, or a window made to fail.
 *
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT); no test of this file opens a browser or rides the real loop.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

type Spec = { name: string; width: number; height: number; touch?: boolean; deviceScale?: number };
type Opened = { viewport: { width: number; height: number }; deviceScaleFactor: number };

const cfg = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const shapes = JSON.parse(readFileSync('src/scenes/test/plan-values.json', 'utf8')).windows;

// Made-up windows: no window of the game, and no size of it.
const madeUpPhone: Spec = { name: 'made-up phone', width: 600, height: 1200, touch: true, deviceScale: 2 };
const madeUpWide: Spec = { name: 'made-up wide', width: 800, height: 400, touch: false, deviceScale: 1 };

/** The ask of cap103 (1): is the window opened by points at the device's own scale, its picture the window's pixels? */
const byPointsAtScale = (o: Opened, spec: Spec): boolean =>
  o.deviceScaleFactor === spec.deviceScale && o.viewport.width * o.deviceScaleFactor === spec.width && o.viewport.height * o.deviceScaleFactor === spec.height;

/** THE CONTROL, the tool's old way: the window's pixels given as its points, at a scale of one. */
const byPixels = (spec: Spec): Opened => ({ viewport: { width: spec.width, height: spec.height }, deviceScaleFactor: 1 });

/** The one still of one window, or a fault. */
const stillOf = (spec: Spec) => {
  const stills = lib.stillWindows([spec], frameWindow);
  expect(stills).toHaveLength(1);
  const still = stills[0];
  if (!still) throw new Error('no still');
  return still;
};

describe('npm run review, the windows of its two stills (row O3655)', () => {
  it('opens a made-up phone by points at its own scale, and tells the old way by pixels from it', () => {
    const still = stillOf(madeUpPhone);
    expect(byPointsAtScale(still, madeUpPhone)).toBe(true);
    expect(still.viewport).toEqual({ width: madeUpPhone.width / (madeUpPhone.deviceScale ?? NaN), height: madeUpPhone.height / (madeUpPhone.deviceScale ?? NaN) });
    expect(still.deviceScaleFactor).toBe(madeUpPhone.deviceScale);
    // The control: the old way is no phone's picture; and at a scale of one the two ways are one, so the
    // ask bites on a device's scale and on nothing else.
    expect(byPointsAtScale(byPixels(madeUpPhone), madeUpPhone)).toBe(false);
    expect(byPointsAtScale(byPixels(madeUpWide), madeUpWide)).toBe(true);
    expect(byPointsAtScale(stillOf(madeUpWide), madeUpWide)).toBe(true);
  });

  it('calls a still by the pixels of its picture, and keeps the name of its window and whether it is touched', () => {
    const still = stillOf(madeUpPhone);
    expect(still.name).toBe(`review-${madeUpPhone.width}x${madeUpPhone.height}`);
    expect([still.widthPx, still.heightPx]).toEqual([madeUpPhone.width, madeUpPhone.height]);
    expect([still.window, still.touch]).toEqual([madeUpPhone.name, true]);
    expect(stillOf(madeUpWide).touch).toBe(false);
    // The control: a name by the points of the window would be another name for the phone.
    expect(still.name).not.toBe(`review-${still.viewport.width}x${still.viewport.height}`);
  });

  it('refuses a window that is no whole count of points at its scale, and one that has no scale', () => {
    expect(() => lib.stillWindows([{ ...madeUpPhone, width: madeUpPhone.width + 1 }], frameWindow)).toThrow(/no whole count of points/);
    const noScale: Spec = { name: madeUpPhone.name, width: madeUpPhone.width, height: madeUpPhone.height, touch: true };
    expect(() => lib.stillWindows([noScale], frameWindow)).toThrow(/no whole count of points/);
    // The control: the same window, whole, is not refused.
    expect(() => lib.stillWindows([madeUpPhone], frameWindow)).not.toThrow();
  });

  it('takes its two windows from the config and the plan, one a phone and one not, each opened by points at its scale', () => {
    const names: string[] = lib.STILL_WINDOWS;
    expect(names).toHaveLength(new Set(names).size);
    for (const name of names) expect([name, name in cfg.windows, name in shapes]).toEqual([name, true, true]);
    const specs: Spec[] = windowsAsked(names);
    const stills = lib.stillWindows(specs, frameWindow);
    expect(stills.map((s) => s.window)).toEqual(names);
    specs.forEach((spec, i) => {
      const still = stills[i];
      if (!still) throw new Error(`no still of ${spec.name}`);
      expect([spec.name, byPointsAtScale(still, spec)]).toEqual([spec.name, true]);
      expect([still.widthPx, still.heightPx]).toEqual([cfg.windows[spec.name].width, cfg.windows[spec.name].height]);
      expect(still.deviceScaleFactor).toBe(shapes[spec.name].deviceScale);
    });
    const phones = specs.filter((s) => s.touch === true);
    expect(phones).toHaveLength(1);
    expect(specs.length - phones.length).toBe(1);
    // The control, on the game's own phone: the old way by pixels is not its picture.
    for (const phone of phones) expect(byPointsAtScale(byPixels(phone), phone)).toBe(false);
    // The control: a window the config does not hold is refused by name.
    expect(() => windowsAsked(['no such window of the game'])).toThrow(/There is no window/);
  });

  it('opens the stills of the tool through these windows, and types no window and no scale in the tool', () => {
    const tool = readFileSync('tools/review.mjs', 'utf8');
    const typedScale = /deviceScaleFactor:\s*\d/;
    const typedWindow = /viewport:\s*\{\s*width:/;
    expect(tool).toContain('stillWindows(windowsAsked(STILL_WINDOWS), frameWindow)');
    expect(tool).toContain('viewport: still.viewport, deviceScaleFactor: still.deviceScaleFactor');
    expect(tool).toContain('read.scrollWidth <= still.viewport.width');
    expect(tool).not.toMatch(typedScale);
    expect(tool).not.toMatch(typedWindow);
    // The control: the tool's old line is found by both.
    const old = "const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: 'dark' });";
    expect(old).toMatch(typedScale);
    expect(old).toMatch(typedWindow);
  });
});
