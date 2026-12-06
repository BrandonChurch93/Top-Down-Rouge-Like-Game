// THE TOUCH STICK IS DRAWN (the lead's order of Dec 5, 2026, 7:49 PM MT: "a row of the first ten minutes for a
// player by touch: you say the stick is drawn nowhere; game-plan/BALANCE-feel.md l.274 and l.275 ask a ring and
// a knob drawn by code ... build it red first as those two lines say").
// The plan's two lines are read from the file and every number is asked of them; the diameters are asked of
// the data's own radius of each size. Nothing of the game is typed here.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TouchStick } from '../../src/app/inputs/touch';
import * as touch from '../../src/app/inputs/touch';
import { touchStickRadiusPt } from '../../src/app/open';
import { settingNumber, settingWord } from '../../src/data/index';
import { proseNumber, touchStickPlace } from '../../src/data/views';
import styles from '../../src/data/ui/styles.json';
import { settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow } from '../../src/ui/settings-rows';
import { layoutWindow } from '../../src/ui/window-rule';
import type { WindowLayout } from '../../src/ui/window-rule';
import showcase from '../../config/showcase.json';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, windowOf } from './helpers';

type Point = { x: number; y: number };
interface Circle { part: string; x: number; y: number; r: number; fill?: { color: string; alpha: number }; line?: { color: string; alpha: number; width: number } }
interface Now { riding: boolean; touch: boolean; mode: string; middle: Point | null; finger: Point | null; rest: Point; reachPx: number; pxPerPt: number }
interface Look {
  RING_LOOK: { linePt: number; lineShare: number; outerPt: number; outerShare: number; insideShare: number };
  KNOB_LOOK: { discShare: number; rimPt: number; ofRing: number };
  STICK_INK: Record<'cream' | 'dark' | 'iron' | 'black', string>;
  stickCircles(middle: Point, finger: Point | null, reachPx: number, pxPerPt: number): Circle[];
  stickDrawn(now: Now): Circle[];
  stickRest(win: { width: number; height: number; deviceScale: number }, lay: WindowLayout): Point;
  REST_STRENGTH: number;
}
/** The file of the look, asked for by its path so that this test compiles before it stands (red first). */
const LOOK_FILE = '../../src/app/stick-look';
const look = async (): Promise<Look> => (await import(/* @vite-ignore */ LOOK_FILE)) as Look;

const PLAN = readFileSync(new URL('../../game-plan/BALANCE-feel.md', import.meta.url), 'utf8').split('\n');
const lineOf = (starts: string): string => {
  const found = PLAN.filter((l) => l.startsWith(starts));
  expect(found.length, starts).toBe(1);
  return found[0]!;
};
const RING_LINE = lineOf('- Look of the stick, ring');
const KNOB_LINE = lineOf('- Look of the stick, knob');
const PCT = 100; // per cent: a unit
const HALF = 2;
/** The numbers of a sentence, by the words round them; a miss throws. */
const read = (line: string, re: RegExp): number[] => {
  const m = re.exec(line);
  if (m === null) throw new Error(`The plan's line does not read as ${String(re)}: ${line}`);
  return m.slice(1).map(Number);
};
const [LINE_PT, LINE_PCT] = read(RING_LINE, /cream line (\d+) pt wide at about (\d+)%/) as [number, number];
const [OUTER_PT, OUTER_PCT] = read(RING_LINE, /dark line (\d+) pt wide outside it at about (\d+)%/) as [number, number];
const [INSIDE_PCT] = read(RING_LINE, /inside black at (\d+)%/) as [number];
const DIAMETERS = read(RING_LINE, /diameters (\d+), (\d+) and (\d+) pt/);
const [DISC_PCT] = read(KNOB_LINE, /disc at about (\d+)%/) as [number];
const [RIM_PT] = read(KNOB_LINE, /rim (\d+) pt wide/) as [number];
const [OF_RING_PCT, ...KNOBS] = read(KNOB_LINE, /(\d+)% of the ring's diameter \((\d+), (\d+) and (\d+) pt\)/) as [number, ...number[]];

const SIZES = (settingRow('touch_stick_size') as ChoiceRow).choices;
const [FLOATING, FIXED] = (settingRow('touch_stick_mode') as ChoiceRow).choices as [string, string];
/** A scale of px to a pt for the test: any above one that is no whole number (the zone's share is at hand). */
const K = 1 + settingNumber('touch_stick_zone_pct') / PCT;
const AT: Point = { x: settingNumber('touch_stick_zone_pct') * PCT, y: settingNumber('touch_stick_zone_pct') * PCT };
const part = (circles: Circle[], name: string): Circle => {
  const found = circles.filter((c) => c.part === name);
  expect(found.length, name).toBe(1);
  return found[0]!;
};
const NEAR = 6; // digits a length is held to

describe('the touch stick drawn: the numbers are the plan\'s (BALANCE-feel.md l.274, l.275)', () => {
  it('the plan\'s two lines stand where the order names them', () => {
    expect(PLAN.indexOf(RING_LINE) + 1).toBeGreaterThan(0);
    expect(PLAN.indexOf(KNOB_LINE)).toBe(PLAN.indexOf(RING_LINE) + 1);
  }, READS_FILES_MS);

  it('the ring\'s line, its dark line outside and its inside, and the knob\'s disc, rim and share of the ring are the plan\'s', async () => {
    const { RING_LOOK, KNOB_LOOK } = await look();
    expect(RING_LOOK).toEqual({ linePt: LINE_PT, lineShare: LINE_PCT / PCT, outerPt: OUTER_PT, outerShare: OUTER_PCT / PCT, insideShare: INSIDE_PCT / PCT });
    expect(KNOB_LOOK).toEqual({ discShare: DISC_PCT / PCT, rimPt: RIM_PT, ofRing: OF_RING_PCT / PCT });
  }, READS_FILES_MS);

  it('the ring is as wide as the stick reaches at each size, which is the plan\'s diameter to the pt; the knob is the plan\'s share of it, the plan\'s pt', async () => {
    const { stickCircles } = await look();
    expect(SIZES.length).toBe(DIAMETERS.length);
    for (const [i, size] of SIZES.entries()) {
      const reach = touchStickRadiusPt(size) * K;
      const circles = stickCircles(AT, null, reach, K);
      const line = part(circles, 'line'), outer = part(circles, 'outer'), inside = part(circles, 'inside'), disc = part(circles, 'disc'), rim = part(circles, 'rim');
      // The cream line's outer edge is the ring's diameter; the dark line begins there and lies outside.
      const across = (line.r + line.line!.width / HALF) * HALF / K;
      expect(Math.round(across), size).toBe(DIAMETERS[i]);
      expect(outer.r - outer.line!.width / HALF, size).toBeCloseTo(line.r + line.line!.width / HALF, NEAR);
      expect(inside.r, size).toBeCloseTo(reach, NEAR);
      expect(Math.round(disc.r * HALF / K), size).toBe(KNOBS[i]);
      // The data's own rows of the two diameters (DV68) say the plan's pt too.
      expect(proseNumber(`touch_ring_diameter_${size}_pt` as never), size).toBe(DIAMETERS[i]);
      expect(proseNumber(`touch_knob_diameter_${size}_pt` as never), size).toBe(KNOBS[i]);
      expect(rim.r + rim.line!.width / HALF, size).toBeCloseTo(disc.r, NEAR);
    }
  }, READS_FILES_MS);

  it('the widths are the plan\'s pt at the window\'s scale, and the strengths the plan\'s shares', async () => {
    const { stickCircles } = await look();
    const circles = stickCircles(AT, null, touchStickRadiusPt(settingWord('touch_stick_size')) * K, K);
    expect(circles.map((c) => c.part)).toEqual(['inside', 'line', 'outer', 'disc', 'rim']);
    expect(part(circles, 'line').line).toMatchObject({ width: LINE_PT * K, alpha: LINE_PCT / PCT });
    expect(part(circles, 'outer').line).toMatchObject({ width: OUTER_PT * K, alpha: OUTER_PCT / PCT });
    expect(part(circles, 'inside').fill).toMatchObject({ alpha: INSIDE_PCT / PCT });
    expect(part(circles, 'disc').fill).toMatchObject({ alpha: DISC_PCT / PCT });
    expect(part(circles, 'rim').line).toMatchObject({ width: RIM_PT * K });
    // A face has no line and a line no face.
    for (const c of circles) expect((c.fill === undefined) !== (c.line === undefined), c.part).toBe(true);
  }, READS_FILES_MS);

  it('no red and no gold: every colour is the kit\'s cream, its dark or black, and none is a gold or a danger colour of the kit', async () => {
    const { stickCircles, STICK_INK } = await look();
    const circles = stickCircles(AT, null, touchStickRadiusPt(settingWord('touch_stick_size')) * K, K);
    const used = new Set(circles.map((c) => (c.fill ?? c.line)!.color.toLowerCase()));
    const treatments = styles.treatments as Record<string, Record<string, unknown>>;
    const barred = new Set<string>([styles.hl_color, styles.focus_ring.gold].map((c) => c.toLowerCase()));
    for (const [name, row] of Object.entries(treatments)) if (/gold|red|danger/.test(name)) for (const v of Object.values(row)) if (typeof v === 'string' && v.startsWith('#')) barred.add(v.toLowerCase());
    expect(barred.size).toBeGreaterThan(HALF);
    for (const colour of used) expect(barred.has(colour), colour).toBe(false);
    expect(part(circles, 'line').line!.color).toBe(STICK_INK.cream);
    expect(part(circles, 'rim').line!.color).toBe(STICK_INK.cream);
    expect(part(circles, 'outer').line!.color).toBe(STICK_INK.dark);
    expect(part(circles, 'disc').fill!.color).toBe(STICK_INK.iron);
    expect(part(circles, 'inside').fill!.color).toBe(STICK_INK.black);
    expect(STICK_INK.cream).toBe(styles.icon_colors.light);
    expect(STICK_INK.cream).not.toBe(STICK_INK.iron);
  }, READS_FILES_MS);
});

describe('the touch stick drawn: the knob is where the finger is, and no farther than the ring', () => {
  const reach = touchStickRadiusPt(settingWord('touch_stick_size')) * K;

  it('with no finger the knob rests in the ring\'s middle', async () => {
    const { stickCircles } = await look();
    const circles = stickCircles(AT, null, reach, K);
    for (const c of circles) expect([c.x, c.y], c.part).toEqual([AT.x, AT.y]);
  }, READS_FILES_MS);

  it('a finger inside the reach: the knob\'s middle is the finger; at the full tilt of the sensitivity it has not left the ring', async () => {
    const { stickCircles } = await look();
    const tilt = reach * settingNumber('steer_full_tilt') / settingNumber('touch_stick_sensitivity');
    expect(tilt).toBeLessThanOrEqual(reach);
    const finger = { x: AT.x - tilt, y: AT.y };
    const circles = stickCircles(AT, finger, reach, K);
    expect([part(circles, 'disc').x, part(circles, 'disc').y]).toEqual([finger.x, finger.y]);
    expect([part(circles, 'rim').x, part(circles, 'rim').y]).toEqual([finger.x, finger.y]);
    expect([part(circles, 'line').x, part(circles, 'line').y]).toEqual([AT.x, AT.y]);
  }, READS_FILES_MS);

  it('a finger beyond the reach: the knob stands on the ring\'s line, on the way to the finger', async () => {
    const { stickCircles } = await look();
    const finger = { x: AT.x + reach * HALF, y: AT.y - reach * HALF };
    const disc = part(stickCircles(AT, finger, reach, K), 'disc');
    expect(Math.hypot(disc.x - AT.x, disc.y - AT.y)).toBeCloseTo(reach, NEAR);
    expect((disc.x - AT.x) * (finger.y - AT.y) - (disc.y - AT.y) * (finger.x - AT.x)).toBeCloseTo(0, NEAR);
    expect(disc.x).toBeGreaterThan(AT.x);
  }, READS_FILES_MS);
});

describe('the touch stick drawn: when (LR338)', () => {
  const reach = touchStickRadiusPt(settingWord('touch_stick_size')) * K;
  const REST: Point = { x: AT.x * HALF, y: AT.y * HALF };
  const base: Now = { riding: true, touch: true, mode: FLOATING, middle: null, finger: null, rest: REST, reachPx: reach, pxPerPt: K };

  it('floating: nothing is drawn until a finger is on it; then the ring stands where the thumb landed', async () => {
    const { stickDrawn } = await look();
    expect(stickDrawn(base)).toEqual([]);
    const drawn = stickDrawn({ ...base, middle: AT, finger: AT });
    expect([part(drawn, 'line').x, part(drawn, 'line').y]).toEqual([AT.x, AT.y]);
    expect([part(drawn, 'disc').x, part(drawn, 'disc').y]).toEqual([AT.x, AT.y]);
  }, READS_FILES_MS);

  it('fixed: the ring is drawn at rest at its place with the knob in its middle, in a touch window; the knob goes with a finger', async () => {
    const { stickDrawn } = await look();
    const rest = stickDrawn({ ...base, mode: FIXED });
    for (const c of rest) expect([c.x, c.y], c.part).toEqual([REST.x, REST.y]);
    expect(rest.length).toBeGreaterThan(0);
    expect(stickDrawn({ ...base, mode: FIXED, touch: false })).toEqual([]);
    const finger = { x: REST.x + reach / HALF, y: REST.y };
    const held = stickDrawn({ ...base, mode: FIXED, middle: REST, finger });
    expect([part(held, 'line').x, part(held, 'line').y]).toEqual([REST.x, REST.y]);
    expect([part(held, 'disc').x, part(held, 'disc').y]).toEqual([finger.x, finger.y]);
  }, READS_FILES_MS);

  // THE FIXED STICK AT REST IS DRAWN AT HALF STRENGTH (the lead's ruling of Dec 5, 2026, 8:56 PM MT, on a sheet of
  // the fixed stick at rest over a foe: "in the fixed mode, while NO finger is down, the whole stick (ring, its
  // dark line, the inside, the knob and its rim) is drawn at half the plans strength; from the step a finger
  // lands it is drawn at the plans strength, and at half again from the step the finger lifts; no easing. The
  // floating stick is untouched"; "The half is ONE named value in one place of your folder").
  it('fixed, no finger: every part is drawn at half the plan\'s strength, one named value; with a finger at the plan\'s; lifted, at half again; nothing else of it moves', async () => {
    const { stickDrawn, stickCircles, REST_STRENGTH } = await look();
    // Half: two of it make the whole.
    expect(REST_STRENGTH + REST_STRENGTH).toBe(1);
    const strength = (c: Circle): number => (c.fill ?? c.line)!.alpha;
    const plan = stickCircles(REST, null, reach, K);
    const rest = stickDrawn({ ...base, mode: FIXED });
    expect(rest.map((c) => c.part)).toEqual(plan.map((c) => c.part));
    for (const [i, c] of rest.entries()) {
      expect(strength(c), c.part).toBeCloseTo(strength(plan[i]!) * REST_STRENGTH, NEAR);
      expect(strength(c), c.part).toBeLessThan(strength(plan[i]!));
      // Only the strength: the place, the size, the colour and a line's width are the plan's.
      const bare = (x: Circle): unknown => ({ ...x, fill: x.fill && { ...x.fill, alpha: 0 }, line: x.line && { ...x.line, alpha: 0 } });
      expect(bare(c), c.part).toEqual(bare(plan[i]!));
    }
    // The step a finger lands: the plan's strength, the same picture as the plan's with the knob at the finger.
    const held = stickDrawn({ ...base, mode: FIXED, middle: REST, finger: REST });
    expect(held).toEqual(plan);
    // The step the finger lifts: half again, with no step between.
    expect(stickDrawn({ ...base, mode: FIXED, middle: null, finger: null })).toEqual(rest);
  }, READS_FILES_MS);

  it('floating is untouched: with a finger every part is at the plan\'s strength', async () => {
    const { stickDrawn, stickCircles } = await look();
    expect(stickDrawn({ ...base, middle: AT, finger: AT })).toEqual(stickCircles(AT, AT, reach, K));
  }, READS_FILES_MS);

  it('nothing is drawn while the ride takes no steering, in either mode, finger or none', async () => {
    const { stickDrawn } = await look();
    for (const mode of [FLOATING, FIXED]) for (const middle of [null, AT]) expect(stickDrawn({ ...base, riding: false, mode, middle, finger: middle }), `${mode}`).toEqual([]);
  }, READS_FILES_MS);

  it('in the chase the ring comes after the finger with the stick\'s own middle, and the knob stands on its line toward the finger', async () => {
    const { stickDrawn } = await look();
    const stick = new TouchStick(reach, (name) => (name === 'touch_stick_mode' ? FLOATING : name === 'touch_stick_size' ? settingWord('touch_stick_size') : settingNumber(name as never)));
    stick.begin(1, AT.x, AT.y, REST);
    const far = touch.chaseRadii() * reach * HALF;
    const PARTS = PCT;
    let finger = AT;
    for (let i = 1; i <= PARTS; i++) { finger = { x: AT.x + (far * i) / PARTS, y: AT.y }; stick.move(finger.x, finger.y); }
    const middle = stick.middle()!;
    expect(middle.x).toBeGreaterThan(AT.x);
    const drawn = stickDrawn({ ...base, middle, finger });
    expect([part(drawn, 'line').x, part(drawn, 'line').y]).toEqual([middle.x, middle.y]);
    const disc = part(drawn, 'disc');
    expect(disc.x - middle.x).toBeCloseTo(reach, NEAR);
    expect(disc.y).toBeCloseTo(middle.y, NEAR);
    // The finger is left behind by the chase's distance and no more, so the knob is short of it by that less the reach.
    expect(finger.x - disc.x).toBeCloseTo((touch.chaseRadii() - 1) * reach, NEAR);
  }, READS_FILES_MS);
});

// THE FIXED STICK'S PLACE (LEAD-RULINGS.md LR338: "`fixed`: the ring is drawn at rest. Its centre stands 103 pt
// inside the design box's bottom edge (16 pt of margin under the largest ring, 174 pt across), in the middle of
// the width on the upright phone, and 103 pt inside the design box's left edge on the sideways phone and the
// iPad. The centre does not move when the size changes."; the data holds the sentence: `touchStickPlace`).
describe('the touch stick drawn: the fixed stick stands where the plan puts it (LR338; the data\'s touchStickPlace)', () => {
  // The judged windows of config/showcase.json (its `windows` holds a note beside them).
  const JUDGED = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
  const TOUCH = JUDGED.filter((name) => windowOf(name).touch);
  const LARGEST = Math.max(...SIZES.map((size) => touchStickRadiusPt(size)));

  it('the judged windows hold touch ones, and the plan names a place for the family of each', () => {
    expect(TOUCH.length).toBeGreaterThan(1);
    for (const name of TOUCH) expect(touchStickPlace(layoutWindow(windowOf(name)).family), name).not.toBeNull();
  }, READS_FILES_MS);

  it.each(TOUCH)('%s: its centre stands the plan\'s pt inside the design box\'s bottom edge, and across where the plan says; the largest ring stands whole in the box and the centre in the stick\'s zone', async (name) => {
    const { stickRest } = await look();
    const win = windowOf(name), lay = layoutWindow(win);
    const k = lay.scale * win.deviceScale;
    const place = touchStickPlace(lay.family)!;
    const at = stickRest(win, lay);
    expect(at.y).toBeCloseTo(lay.block.y + lay.block.height - place.fromBottom_pt * k, NEAR);
    if (place.fromLeft_pt === undefined) expect(at.x).toBeCloseTo(lay.block.x + lay.block.width / HALF, NEAR);
    else expect(at.x).toBeCloseTo(lay.block.x + place.fromLeft_pt * k, NEAR);
    expect(at.y + LARGEST * k).toBeLessThanOrEqual(lay.block.y + lay.block.height);
    expect(at.x - LARGEST * k).toBeGreaterThanOrEqual(lay.block.x);
    expect(at.x + LARGEST * k).toBeLessThanOrEqual(lay.block.x + lay.block.width);
    expect(at.y).toBeGreaterThanOrEqual(touch.stickZoneTop(win.height));
  }, READS_FILES_MS);

  it('a window of a family the plan names no place for rests the stick in the middle of its zone', async () => {
    const { stickRest } = await look();
    const bare = JUDGED.filter((name) => touchStickPlace(layoutWindow(windowOf(name)).family) === null);
    expect(bare.length).toBeGreaterThan(0);
    for (const name of bare) {
      const win = windowOf(name);
      expect(stickRest(win, layoutWindow(win)), name).toEqual({ x: win.width / HALF, y: (touch.stickZoneTop(win.height) + win.height) / HALF });
    }
  }, READS_FILES_MS);
});
