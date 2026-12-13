// THE TOUCH FINGER OF THE PLAY PROOF AND THE STICK'S OWN REACH (the lead's ruling of Dec 5, 2026, 5:03 PM MT;
// the apps builder's mails of 5:01 and 5:06 PM): the plan's chase (game-plan/BALANCE-feel.md l.270) moves the
// middle of a floating stick after a thumb dragged past it, so the proof's finger, which reckons every steer
// from where it landed, must stay inside the stick. tools/playproof.mjs: SEAM.stickReachPx (how far the finger
// moves for a full lean), stickOnPage (what the page's door says of the stick as the finger lands), stickRules
// (what the data says). No browser here: the page is a double, and the app's reading of a finger is said in
// this file as src/app/inputs/touch.ts and src/app/game.ts (fit) have it (the lean is the travel over the
// reach, times the sensitivity; the reach is the radius in points times the layout's scale times the window's
// device scale). The whole proof rides in the machine's Chromium (`node tools/playproof.mjs`), not here.
// No number of the game is typed: the size's word, its radius, the sensitivity and the zone are the data's;
// the scale and the device scale of the doubled window are this file's own (two and three).
import { afterEach, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { SEAM, steersTaken, stickOffset, stickOnPage, stickRules } from '../../tools/playproof.mjs';
import * as dataIndex from '../../src/data/index';
import * as views from '../../src/data/views';
import * as sim from '../../src/sim/index';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: none of this folder's files stands on the runner's own limit, which a loaded machine has run a test
 * of seven times over (the lead's rule of Dec 4, 2026, 1:22 AM MT; tests/capture/time-limits.test.ts).
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const data = sim.buildData();
const GRID = sim.STEER_GRID;
const TWO = 1 + 1;
const word = dataIndex.settingWord('touch_stick_size') as Parameters<typeof views.touchStickRadiusPt>[0];
const sensitivity = dataIndex.settingNumber('touch_stick_sensitivity');
const radiusPt = views.touchStickRadiusPt(word);
/** A doubled window: its layout's scale and its device scale (this file's own numbers). */
const layout = { scale: TWO };
const deviceScale = TWO + 1;
/** The stick's reach as the app sets it for that window (src/app/game.ts, fit). */
const appReach = radiusPt * layout.scale * deviceScale;
/** The lean the app reads of a finger this far from the stick's middle (src/app/inputs/touch.ts, lean). */
const appLean = (travel: number, sens: number) => (travel / appReach) * sens;

describe('how far the proof\'s finger moves for a full lean', () => {
  it('is the stick\'s own reach as the app sets it, over the sensitivity', () => {
    expect(SEAM.stickReachPx(layout, { radiusPt, deviceScale, sensitivity })).toBe(appReach / sensitivity);
    expect(SEAM.stickReachPx(layout, { radiusPt, deviceScale, sensitivity: sensitivity * TWO })).toBe(appReach / (sensitivity * TWO));
    expect(SEAM.stickReachPx({ scale: layout.scale * TWO }, { radiusPt, deviceScale, sensitivity })).toBe((appReach * TWO) / sensitivity);
  });

  it('makes a full lean of the rider a lean of one on the page and a lesser lean its own share, at any sensitivity', () => {
    for (const sens of [sensitivity, sensitivity * TWO, sensitivity / TWO]) {
      const reach = SEAM.stickReachPx(layout, { radiusPt, deviceScale, sensitivity: sens });
      const full = stickOffset(GRID, 0, GRID, reach);
      const half = stickOffset(0, -GRID / TWO, GRID, reach);
      expect(appLean(full.dx, sens)).toBeCloseTo(1);
      expect(appLean(full.dy, sens)).toBe(0);
      // A half lean is a half lean: the old finger (a share of the window's height) was clamped to a full one.
      expect(appLean(half.dy, sens)).toBeCloseTo(-1 / TWO);
    }
  });

  it('keeps the finger inside the stick: with the data\'s sensitivity a full lean is one radius from the landing', () => {
    const reach = SEAM.stickReachPx(layout, { radiusPt, deviceScale, sensitivity });
    const far = stickOffset(GRID, 0, GRID, reach);
    expect(Math.hypot(far.dx, far.dy) * sensitivity).toBeCloseTo(appReach);
    // And it reads nothing of the window's height: a taller window of the same scale moves the finger no farther.
    expect(SEAM.stickReachPx({ ...layout, heightPx: 1 }, { radiusPt, deviceScale, sensitivity })).toBe(SEAM.stickReachPx({ ...layout, heightPx: TWO }, { radiusPt, deviceScale, sensitivity }));
  });

  it('refuses to reckon with a part that is no number above 0, and names the part', () => {
    expect(() => SEAM.stickReachPx(layout, { radiusPt, deviceScale })).toThrow(/sensitivity/);
    expect(() => SEAM.stickReachPx(layout, { radiusPt, deviceScale: 0, sensitivity })).toThrow(/deviceScale/);
    expect(() => SEAM.stickReachPx(layout, { radiusPt: Number.NaN, deviceScale, sensitivity })).toThrow(/radiusPt/);
    expect(() => SEAM.stickReachPx({}, { radiusPt, deviceScale, sensitivity })).toThrow(/scale/);
    expect(() => SEAM.stickReachPx(layout, { radiusPt, deviceScale, sensitivity: String(sensitivity) })).toThrow(/sensitivity/);
  });
});

describe('what the finger reads before it lands', () => {
  afterEach(() => { vi.unstubAllGlobals(); });
  /** A page whose evaluate runs the function here, against the doubled `window` of the test. */
  const page = { evaluate: async (fn: () => unknown) => fn() };

  it('reads the size\'s word and the sensitivity at the page\'s own door, as the profile holds them, with the window\'s device scale', async () => {
    const rows: Record<string, string | number> = { touch_stick_size: word, touch_stick_sensitivity: sensitivity * TWO };
    const asked: string[] = [];
    vi.stubGlobal('window', { game: { core: { store: { setting: (name: string) => { asked.push(name); return rows[name]; } }, window: () => ({ deviceScale }) } } });
    expect(await stickOnPage(page)).toEqual({ size: word, sensitivity: sensitivity * TWO, deviceScale });
    expect(asked.sort()).toEqual(Object.keys(rows).sort());
  });

  it('gives null where the page has no such door', async () => {
    vi.stubGlobal('window', {});
    expect(await stickOnPage(page)).toBeNull();
    vi.stubGlobal('window', { game: { core: { window: () => ({ deviceScale }) } } });
    expect(await stickOnPage(page)).toBeNull();
  });

  it('takes the zone and the radius of a size\'s word from the data', async () => {
    const loaded: string[] = [];
    const stick = await stickRules({ data, load: async (file: string) => { loaded.push(file); return views; } });
    expect(loaded).toEqual(['src/data/views.ts']);
    expect(stick.zonePct).toBe(dataIndex.settingNumber('touch_stick_zone_pct'));
    expect(stick.radiusPt(word)).toBe(radiusPt);
    expect(() => stick.radiusPt('no such size')).toThrow();
  });
});

describe('how many of the rider\'s steers the page took', () => {
  const steer = (tick: number, x: number, y: number) => ({ type: 'steer', tick, x, y });
  const HALF = GRID / TWO;

  it('counts a steer as given where the page took it at that step or the next, near on each axis; and apart from those, the ones it took number for number', () => {
    const asked = [{ step: 1, x: GRID, y: 0 }, { step: TWO * TWO, x: HALF, y: -HALF }, { step: GRID, x: 0, y: GRID }, { step: GRID * TWO, x: -GRID, y: 0 }];
    const inputs = [
      steer(1, GRID, 0), // number for number, at the step
      steer(TWO * TWO + 1, HALF + 1, -HALF), // one of the grid off, at the next step: as given, not exact
      steer(GRID, HALF, GRID), // a half lean off on one axis: not given
      { type: 'pick', tick: GRID * TWO, position: 0 }, // no steer at all: not given
    ];
    expect(steersTaken(asked, inputs)).toEqual({ asked: asked.length, asGiven: TWO, exact: 1 });
  });

  it('counts none of none, and none where the page steered at other steps', () => {
    expect(steersTaken([], [steer(1, GRID, 0)])).toEqual({ asked: 0, asGiven: 0, exact: 0 });
    expect(steersTaken([{ step: 1, x: GRID, y: 0 }], [steer(TWO + 1, GRID, 0)])).toEqual({ asked: 1, asGiven: 0, exact: 0 });
  });
});
