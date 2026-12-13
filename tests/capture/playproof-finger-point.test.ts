// THE PROOF'S FINGER OVER THE APP'S OWN STICK: A STEER OF THE RIDER IS THE STEER THE STICK READS, NUMBER FOR
// NUMBER (a guard of the two cures of Dec 5, 2026 that tests/capture/playproof-finger.test.ts came with and was
// never shown red before: the finger moves the stick's own reach for a full lean, SEAM.stickReachPx, and its
// point goes to the page as it is reckoned, not rounded to a whole pixel; the keeper's reading (2) of Dec 13,
// 2026, 2:50 AM MT, "the first named as your next guard").
//
// WHAT WAS MEASURED when the cures were made, in the machine's Chromium on the wide window: with whole pixels
// the page took 334 of 5,854 steers number for number, without the rounding 5,806 of 5,806 (tools/playproof.mjs,
// the touch driver). No file held that: playproof-finger.test.ts reads the reckoning (SEAM.stickReachPx,
// stickOffset) and never rides the driver, so a finger that rounds its point again leaves it green (MEASURED
// Dec 13, 2026 by a made case of the tool in scratch, said in the record).
//
// WHAT IS HELD HERE, with no browser: the touch driver of the proof (tools/playproof.mjs, driver) steers over a
// double of the page whose finger events are handed to the APP'S OWN stick (src/app/inputs/touch.ts,
// playerStick: the same fit, begin, move and end the app calls in src/app/game.ts), on each touch window of the
// proof, at the data's settings and at a sensitivity the player moved. Then the stick's own steer is read.
// The second case is the tooth said in the open: the same points rounded to whole pixels do NOT give the
// rider's numbers, so the first case cannot be green by a double that tells nothing apart.
// No number of the game is typed: the windows are the proof's (config/showcase.json and the plan's shapes), the
// settings the data's; the layout's scales, the fan of the steers and the doubled sensitivity are this file's own.
import { afterEach, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { driver, stickRules, windowSpecs } from '../../tools/playproof.mjs';
import * as dataIndex from '../../src/data/index';
import * as views from '../../src/data/views';
import * as sim from '../../src/sim/index';
import { playerStick } from '../../src/app/inputs/touch';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT; tests/capture/time-limits.test.ts): each loads the tool.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });
afterEach(() => { vi.unstubAllGlobals(); });

interface Point { x: number; y: number }
interface Steer { x: number; y: number }
interface Window { name: string; width: number; height: number; touch: boolean; deviceScale: number }
interface Device { steer: (x: number, y: number) => Promise<void>; rest: () => Promise<void> }
type Settings = Record<string, string | number>;

const data = sim.buildData();
const GRID = sim.STEER_GRID;
const TWO = 1 + 1;
/** The four rows of the Settings that are the stick's, as the data starts them (src/app/inputs/touch.ts). */
const atStart = (): Settings => ({
  touch_stick_mode: dataIndex.settingWord('touch_stick_mode'),
  touch_stick_size: dataIndex.settingWord('touch_stick_size'),
  touch_stick_sensitivity: dataIndex.settingNumber('touch_stick_sensitivity'),
  touch_stick_deadzone: dataIndex.settingNumber('touch_stick_deadzone'),
});
/** The proof's touch windows. */
const touchWindows = (windowSpecs() as Window[]).filter((w) => w.touch);
/** Layout scales of this file's own: one, and one and a half (a reach that is no whole count of pixels). */
const SCALES = [1, 1 + 1 / TWO];
/**
 * The fan of the rider's steers, this file's own: so many turns round the circle, each at so many leans from
 * just past the dead zone to the full one. Each number is cut toward nothing, so no steer is longer than a
 * full lean (a longer one the stick itself shortens, which is no matter of the finger).
 */
const TURNS = 48;
const LEANS = 6;
function fan(deadZone: number): Steer[] {
  const out: Steer[] = [];
  for (let t = 0; t < TURNS; t += 1) {
    for (let l = 1; l <= LEANS; l += 1) {
      const turn = (t / TURNS) * TWO * Math.PI;
      const lean = deadZone + (1 - deadZone) * (l / LEANS);
      const steer = { x: Math.trunc(Math.cos(turn) * lean * GRID), y: Math.trunc(Math.sin(turn) * lean * GRID) };
      if (steer.x !== 0 || steer.y !== 0) out.push(steer);
    }
  }
  return out;
}

/**
 * A double of the page on one window: the canvas stands at the page's corner, the window's device scale of its
 * pixels to one of the page's (as a device lays it); a finger event sent to the page is told to the app's own
 * stick in the canvas's pixels, as the app tells it (src/app/game.ts: fit and begin at a landing, move, end).
 * `whole`: the finger's point is rounded to a whole pixel of the page first, the old finger.
 */
function double(w: Window, scale: number, settings: Settings, whole = false) {
  const layout = { widthPx: w.width * w.deviceScale, heightPx: w.height * w.deviceScale, scale };
  const stick = playerStick((name) => settings[name] as string | number);
  const sent: { type: string; at: Point | null }[] = [];
  const inCanvas = (p: Point): Point => ({ x: (whole ? Math.round(p.x) : p.x) * w.deviceScale, y: (whole ? Math.round(p.y) : p.y) * w.deviceScale });
  const page = { evaluate: async (fn: (given: unknown) => unknown, given: unknown) => fn(given) };
  const cdp = {
    send: async (_method: string, params: { type: string; touchPoints: Point[] }) => {
      const at = params.touchPoints[0] ?? null;
      sent.push({ type: params.type, at });
      if (params.type === 'touchStart' && at !== null) {
        const p = inCanvas(at);
        stick.fit(scale * w.deviceScale);
        // where a stick of the fixed mode rests: the landing itself, so the mode moves nothing of this reading
        stick.begin(1, p.x, p.y, p);
      } else if (params.type === 'touchMove' && at !== null) {
        const p = inCanvas(at);
        stick.move(p.x, p.y);
      } else stick.end();
    },
  };
  vi.stubGlobal('window', {
    showcase: { layout: () => layout },
    game: { core: { store: { setting: (name: string) => settings[name] }, window: () => ({ deviceScale: w.deviceScale }) } },
  });
  vi.stubGlobal('document', { querySelector: () => ({ getBoundingClientRect: () => ({ left: 0, top: 0, width: w.width, height: w.height }) }) });
  vi.stubGlobal('requestAnimationFrame', (done: (t: number) => void) => { done(0); return 0; });
  return { page, cdp, stick, sent };
}

/** The fan steered by the proof's finger on one double: how many steers the app's stick read number for number. */
async function ride(w: Window, scale: number, settings: Settings, whole: boolean): Promise<{ asked: number; exact: number; sent: { type: string; at: Point | null }[] }> {
  const rules = await stickRules({ data, load: async () => views });
  const d = double(w, scale, settings, whole);
  const device = driver('touch', { page: d.page, cdp: d.cdp }, GRID, rules) as unknown as Device;
  const steers = fan(Number(settings.touch_stick_deadzone));
  let exact = 0;
  for (const s of steers) {
    await device.steer(s.x, s.y);
    const read = d.stick.steer();
    if (read.x === s.x && read.y === s.y) exact += 1;
  }
  await device.rest();
  expect(d.stick.steer()).toEqual({ x: 0, y: 0 });
  return { asked: steers.length, exact, sent: d.sent };
}

describe('the proof\'s finger over the app\'s own stick', () => {
  const cases = touchWindows.flatMap((w) => SCALES.map((scale) => ({ w, scale })));

  it('rides touch windows of the proof, and a fan that leans every way', () => {
    expect(touchWindows.length).toBeGreaterThan(0);
    expect(fan(Number(atStart().touch_stick_deadzone)).length).toBeGreaterThan(TURNS);
  });

  it.each(cases)('gives the stick each steer of the rider number for number: $w.name at the layout\'s scale $scale', async ({ w, scale }) => {
    for (const settings of [atStart(), { ...atStart(), touch_stick_sensitivity: Number(atStart().touch_stick_sensitivity) * TWO }]) {
      const r = await ride(w, scale, settings, false);
      expect({ asked: r.asked, exact: r.exact }).toEqual({ asked: r.asked, exact: r.asked });
      // one landing for the whole fan and one lift at its rest: the finger is held, as a thumb is
      expect(r.sent.filter((t) => t.type === 'touchStart').length).toBe(1);
      expect(r.sent.filter((t) => t.type === 'touchEnd').length).toBe(1);
      expect(r.sent.filter((t) => t.type === 'touchMove').length).toBe(r.asked);
    }
  });

  it.each(cases)('and the same points rounded to whole pixels do not: $w.name at the layout\'s scale $scale', async ({ w, scale }) => {
    const r = await ride(w, scale, atStart(), true);
    expect(r.exact).toBeLessThan(r.asked);
  });
});
