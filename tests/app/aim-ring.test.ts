// ADDENDUM 064, RULE 7: THE RING AND THE KNOB UNDER THE AIM THUMB
// (kit/addenda/064-on-touch-a-second-thumb-aims-the-forward-weapons.md l.44: "Under the aim thumb a ring and a
// knob are drawn by code in the look of the touch control (`BALANCE-feel.md`, lines 274 and 275): no red, no
// gold. They float where the thumb lands, also when `touch_stick_mode` is `fixed`: no second fixed place is
// drawn."; rule 5, l.42: "Its dead zone and its size are those of the touch control"; the lead's pr510 (1) of
// Dec 16, 2026, 3:00 PM MT: owed as a piece of its own behind the wiring, a failing test first).
//
// THE CURE'S TWO NAMES: `aimDrawn` of src/app/stick-look.ts (what is drawn of the aim thumb, as circles) and
// `Thumbs.aimFinger` of src/app/inputs/touch.ts (where the aim thumb is now). Each is asked here as a name
// that may lack, so this file compiles before the cure and each case falls at an expect of its own.
//
// THE PICK OF THE RING'S PLACE (mine of Dec 16, 2026, 5:14 PM MT, way 1; taken by floor reader 5 at 5:16 PM
// MT; RULED by the lead's pr530 of Dec 16, 2026, 5:18 PM MT, way 1): the ring stands at the aim thumb's ANCHOR (`Thumbs.aimMiddle`), so the ring
// and the knob show the aim as it is told. For a thumb that lands while one rides that is where it landed
// (l.44 to the letter). For a touch laid BEFORE the riding thumb (the lead's pr482 (2)) it is where the touch
// lies at the step it comes to aim, and NOT where it landed: there the pick parts from the letter of l.44.
// Way 2 would stand the ring at the landing. Each expect of the ring's place says below whose word it holds.
//
// NOT HELD HERE: the page's own lines (src/app/game.ts `stickNow`, which hands the look what `nowOf` hands it
// here; no test under Node mounts the page); how the ring and the knob look on a screen; the mark that tells
// the two controls apart (the marks painter's, l.44); the sheet of rule 9; that Brandon has seen it.
//
// Every number of the game is asked of the data, of the Settings' rows and of the stick's own names. The rest
// are lengths of the test.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import * as look from '../../src/app/stick-look';
import { stickCircles, stickDrawn } from '../../src/app/stick-look';
import type { StickCircle } from '../../src/app/stick-look';
import { Thumbs, chaseRadii, stickZoneTop } from '../../src/app/inputs/touch';
import { touchStickRadiusPt } from '../../src/app/open';
import { settingNumber, settingWord } from '../../src/data/index';
import { proseNumber } from '../../src/data/views';
import styles from '../../src/data/ui/styles.json';
import { flagWords, settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow } from '../../src/ui/settings-rows';

type Point = { x: number; y: number };
type Read = (name: string) => string | number;
/** What the page is to tell the look of the aim thumb at a drawing: no mode, no place at rest, no window. */
interface AimNow { riding: boolean; middle: Point | null; finger: Point | null; reachPx: number; pxPerPt: number }

/** The cure's two names. Before the cure there is neither: the answer is undefined, which no expect below takes. */
const aimDrawn = (now: AimNow): StickCircle[] | undefined => (look as unknown as { aimDrawn?: (now: AimNow) => StickCircle[] }).aimDrawn?.(now);
const aimFinger = (t: Thumbs): Point | null | undefined => (t as unknown as { aimFinger?: () => Point | null }).aimFinger?.();

const FLAG = 'touch_second_thumb_facing';
const MODE = 'touch_stick_mode', SIZE = 'touch_stick_size', DEAD_ZONE = 'touch_stick_deadzone';
const [ON, OFF] = flagWords();
const [FLOATING, FIXED] = (settingRow(MODE) as ChoiceRow).choices as [string, string];
const SIZES = (settingRow(SIZE) as ChoiceRow).choices;

const start: Read = (name) => {
  const row = settingRow(name);
  return row !== null && row.kind === 'choice' ? settingWord(name as never) : settingNumber(name as never);
};
/** The data's start values, but for the settings a test sets. The flag is always the test's. */
const withs = (over: Record<string, string | number>): Read => (name) => over[name] ?? start(name);
const on = withs({ [FLAG]: ON }), off = withs({ [FLAG]: OFF });
const fixed = withs({ [FLAG]: ON, [MODE]: FIXED });

/** A radius in px for the test: any positive length (the zone's number is at hand, as in tests/app/second-thumb.test.ts). */
const REACH = settingNumber('touch_stick_zone_pct');
/** A window for the test: any, upright. */
const HIGH = REACH * REACH;
const WIDE = HIGH / 2;
const ZONE_TOP = stickZoneTop(HIGH);
const LOW = (ZONE_TOP + HIGH) / 2, UP = ZONE_TOP / 2;
const LEFT = WIDE / 2 / 2, RIGHT = WIDE - LEFT;
/** The place of the fixed stick, for the test: any that is neither landing place. */
const REST: Point = { x: LEFT / 2, y: HIGH - LEFT / 2 };
const PX = 1;
/** A scale of px to a pt that is no whole number, for the sizes (as tests/app/stick-look.test.ts). */
const PCT = 100; // per cent: a unit
const K = 1 + settingNumber('touch_stick_zone_pct') / PCT;
const DEAD = settingNumber(DEAD_ZONE);
/** A drag inside the dead zone, one beyond it and inside the reach, one beyond the reach and the chase. */
const INSIDE = (REACH * DEAD) / 2;
const OUTSIDE = (REACH * (DEAD + 1)) / 2;
const FAR = (Math.ceil(chaseRadii()) + 1) * REACH;
const HALF = 2;
const NEAR = 6; // digits a length is held to
/** The touches of the test. */
const RIDER = 1, AIMER = 2;
/** Where the riding thumb and the aim thumb land. */
const LAND: Point = { x: LEFT, y: LOW }, AT: Point = { x: RIGHT, y: UP };

const thumbs = (read: Read = on, reachPx = REACH): Thumbs => new Thumbs(reachPx, read);
/** A thumb landed in the low part and settled by a step: it rides. */
function ridden(read: Read = on, reachPx = REACH): Thumbs {
  const t = thumbs(read, reachPx);
  t.lands(RIDER, LAND.x, LAND.y, HIGH);
  t.step(REST);
  return t;
}
/** And a second touch landed a step after it. */
function aimed(read: Read = on, reachPx = REACH): Thumbs {
  const t = ridden(read, reachPx);
  t.lands(AIMER, AT.x, AT.y, HIGH);
  t.step(REST);
  return t;
}
/** The aim thumb dragged to this far from a place; then a step. */
function drag(t: Thumbs, from: Point, dx: number, dy: number): Point {
  t.moves(AIMER, from.x + dx, from.y + dy);
  t.step(REST);
  return { x: from.x + dx, y: from.y + dy };
}
/**
 * What the page is to hand the look (src/app/game.ts `stickNow`). THE RING'S PLACE IS THIS ONE WORD,
 * `aimMiddle`: the anchor (the pick, way 1). The knob's is the cure's `aimFinger`.
 */
const nowOf = (t: Thumbs, pxPerPt = PX, riding = true): AimNow => ({ riding, middle: t.aimMiddle(), finger: aimFinger(t) ?? null, reachPx: t.stick.reach(), pxPerPt });
/** The one circle of this name; none or several fail here. */
const part = (circles: StickCircle[] | undefined, name: StickCircle['part']): StickCircle => {
  const found = (circles ?? []).filter((c) => c.part === name);
  expect(found.length, name).toBe(1);
  return found[0]!;
};
const place = (c: StickCircle): [number, number] => [c.x, c.y];
const xy = (p: Point): [number, number] => [p.x, p.y];

describe('the test\'s own lengths (made cases, green before the cure)', () => {
  it('the low part begins inside the window, the three drags are what they are named, the places differ', () => {
    expect(ZONE_TOP).toBeGreaterThan(0);
    expect(ZONE_TOP).toBeLessThan(HIGH);
    expect(UP).toBeLessThan(ZONE_TOP);
    expect(LOW).toBeGreaterThan(ZONE_TOP);
    expect(DEAD).toBeGreaterThan(0);
    expect(DEAD).toBeLessThan(1);
    expect(INSIDE / REACH).toBeLessThan(DEAD);
    expect(OUTSIDE / REACH).toBeGreaterThan(DEAD);
    expect(OUTSIDE).toBeLessThan(REACH);
    expect(FAR).toBeGreaterThan(REACH);
    expect(xy(REST)).not.toEqual(xy(AT));
    expect(xy(REST)).not.toEqual(xy(LAND));
    expect(FLOATING).not.toBe(FIXED);
    expect(ON).not.toBe(OFF);
  });
  it('the thumbs of the wiring stand: one rides, one aims, anchored where it landed (rule 2)', () => {
    const t = aimed();
    expect(t.rides()).toBe(RIDER);
    expect(t.aims()).toBe(AIMER);
    expect(t.aimMiddle()).toEqual(AT);
    expect(t.stick.reach()).toBe(REACH);
  });
});

describe('064 rule 7: under the aim thumb a ring and a knob in the look of the touch control (BALANCE-feel.md l.274, l.275)', () => {
  it('an aim thumb landed: the five circles of the touch control, each at the plan\'s strength, the knob under the thumb', () => {
    const t = aimed();
    // l.44, "under the aim thumb": the thumbs say where it is.
    expect(aimFinger(t)).toEqual(AT);
    // l.44, "in the look of the touch control": the circles of the stick itself, nothing of its own, nothing dimmed.
    expect(aimDrawn(nowOf(t))).toEqual(stickCircles(AT, AT, REACH, PX));
    expect((aimDrawn(nowOf(t)) ?? []).map((c) => c.part)).toEqual(['inside', 'line', 'outer', 'disc', 'rim']);
  });

  it('no red, no gold: no colour of it is a gold or a danger colour of the kit', () => {
    const drawn = aimDrawn(nowOf(aimed())) ?? [];
    const used = new Set(drawn.map((c) => (c.fill ?? c.line)!.color.toLowerCase()));
    expect(used.size).toBeGreaterThan(1);
    const treatments = styles.treatments as Record<string, Record<string, unknown>>;
    const barred = new Set<string>([styles.hl_color, styles.focus_ring.gold].map((c) => c.toLowerCase()));
    for (const [name, row] of Object.entries(treatments)) if (/gold|red|danger/.test(name)) for (const v of Object.values(row)) if (typeof v === 'string' && v.startsWith('#')) barred.add(v.toLowerCase());
    expect(barred.size).toBeGreaterThan(HALF);
    for (const colour of used) expect(barred.has(colour), colour).toBe(false);
  });

  it('rule 5, its size is the touch control\'s: at each size of the player\'s row the ring is the plan\'s diameter to the pt, and the knob the plan\'s', () => {
    expect(SIZES.length).toBeGreaterThan(1);
    for (const size of SIZES) {
      const t = thumbs(withs({ [FLAG]: ON, [SIZE]: size }), 1);
      t.fit(K);
      expect(t.stick.reach(), size).toBeCloseTo(touchStickRadiusPt(size) * K, NEAR);
      t.lands(RIDER, LAND.x, LAND.y, HIGH);
      t.step(REST);
      t.lands(AIMER, AT.x, AT.y, HIGH);
      t.step(REST);
      const drawn = aimDrawn(nowOf(t, K));
      const line = part(drawn, 'line'), disc = part(drawn, 'disc');
      expect(Math.round(((line.r + line.line!.width / HALF) * HALF) / K), size).toBe(proseNumber(`touch_ring_diameter_${size}_pt` as never));
      expect(Math.round((disc.r * HALF) / K), size).toBe(proseNumber(`touch_knob_diameter_${size}_pt` as never));
    }
  });
});

describe('064 rule 7: the knob is under the aim thumb, and no farther than the ring', () => {
  it('inside the dead zone the thumb tells nothing (rule 5), and the knob is under it all the same', () => {
    const t = aimed();
    const at = drag(t, AT, INSIDE, 0);
    expect(t.aim()).toBeNull();
    expect(aimFinger(t)).toEqual(at);
    const drawn = aimDrawn(nowOf(t));
    expect(place(part(drawn, 'disc'))).toEqual(xy(at));
    expect(place(part(drawn, 'rim'))).toEqual(xy(at));
    expect(place(part(drawn, 'line'))).toEqual(xy(AT));
  });

  it('beyond the dead zone, inside the reach: the knob is at the thumb, and from the ring\'s middle it lies the way the aim tells', () => {
    const t = aimed();
    const at = drag(t, AT, 0, -OUTSIDE);
    const aim = t.aim();
    expect(aim).not.toBeNull();
    expect(aimFinger(t)).toEqual(at);
    const disc = part(aimDrawn(nowOf(t)), 'disc');
    expect(place(disc)).toEqual(xy(at));
    expect((disc.x - AT.x) / OUTSIDE).toBeCloseTo(aim!.x, NEAR);
    expect((disc.y - AT.y) / OUTSIDE).toBeCloseTo(aim!.y, NEAR);
  });

  it('beyond the reach: the knob stands on the ring\'s line, the way the aim tells; the ring does not come after the thumb', () => {
    const t = aimed();
    const at = drag(t, AT, -FAR, FAR / HALF);
    const aim = t.aim();
    expect(aim).not.toBeNull();
    expect(aimFinger(t)).toEqual(at);
    const drawn = aimDrawn(nowOf(t));
    const disc = part(drawn, 'disc');
    expect(Math.hypot(disc.x - AT.x, disc.y - AT.y)).toBeCloseTo(REACH, NEAR);
    expect((disc.x - AT.x) / REACH).toBeCloseTo(aim!.x, NEAR);
    expect((disc.y - AT.y) / REACH).toBeCloseTo(aim!.y, NEAR);
    // Rule 2: the aim thumb is anchored; the stick's chase is the riding thumb's alone.
    expect(place(part(drawn, 'line'))).toEqual(xy(AT));
  });

  it('back inside the dead zone the last direction holds (rule 5); the knob is under the thumb, in the ring\'s middle again', () => {
    const t = aimed();
    drag(t, AT, 0, -OUTSIDE);
    const told = t.aim();
    drag(t, AT, 0, 0);
    expect(told).not.toBeNull();
    expect(t.aim()).toEqual(told);
    expect(aimFinger(t)).toEqual(AT);
    expect(place(part(aimDrawn(nowOf(t)), 'disc'))).toEqual(xy(AT));
  });
});

describe('064 rule 7: where the ring stands (the pick, way 1: the anchor)', () => {
  it('a thumb that lands while one rides, dragged before its first step: the ring stands where it LANDED, the knob where it is', () => {
    const t = ridden();
    t.lands(AIMER, AT.x, AT.y, HIGH);
    t.moves(AIMER, AT.x + INSIDE, AT.y);
    t.step(REST);
    const drawn = aimDrawn(nowOf(t));
    // WHOSE WORD: l.44, "They float where the thumb lands" (and rule 2 of the addendum: anchored where it landed).
    expect(place(part(drawn, 'line'))).toEqual(xy(AT));
    expect(place(part(drawn, 'inside'))).toEqual(xy(AT));
    expect(place(part(drawn, 'outer'))).toEqual(xy(AT));
    expect(aimFinger(t)).toEqual({ x: AT.x + INSIDE, y: AT.y });
    expect(place(part(drawn, 'disc'))).toEqual([AT.x + INSIDE, AT.y]);
  });

  it('a touch laid BEFORE the riding thumb: the ring stands where it LIES at the step it comes to aim, not where it landed', () => {
    const t = thumbs();
    t.lands(AIMER, AT.x, AT.y, HIGH);
    t.step(REST);
    const lies: Point = { x: AT.x - OUTSIDE, y: AT.y };
    t.moves(AIMER, lies.x, lies.y);
    t.step(REST);
    expect(t.aims()).toBeNull();
    t.lands(RIDER, LAND.x, LAND.y, HIGH);
    t.step(REST);
    expect(t.aims()).toBe(AIMER);
    // WHOSE WORD: the lead's pr482 (2), by sense: a touch laid before is anchored where it lies at that step (held of the thumbs by
    // tests/app/second-thumb.test.ts); in his pr530's letters, pr482 (2) "puts the anchor of a touch laid before where it lies at the step the riding thumb lands".
    expect(t.aimMiddle()).toEqual(lies);
    const drawn = aimDrawn(nowOf(t));
    // WHOSE WORD: the pick, way 1 (the anchor of pr482 (2)); NOT the letter of l.44 in this one corner.
    expect(place(part(drawn, 'line'))).toEqual(xy(lies));
    // Way 2 would stand it here: where the touch landed.
    expect(place(part(drawn, 'line'))).not.toEqual(xy(AT));
    // The knob is in the ring's middle, and the thumb tells nothing until dragged from there (pr482 (2)).
    expect(aimFinger(t)).toEqual(lies);
    expect(place(part(drawn, 'disc'))).toEqual(xy(lies));
    expect(t.aim()).toBeNull();
  });

  it('the fixed mode: the ring floats where the aim thumb landed, not at the fixed place; no second fixed place is drawn', () => {
    // With no finger down: nothing of the aim thumb, in the fixed mode too.
    const bare = thumbs(fixed);
    bare.step(REST);
    // WHOSE WORD: l.44, "no second fixed place is drawn".
    expect(aimFinger(bare)).toBeNull();
    expect(aimDrawn(nowOf(bare))).toEqual([]);
    // The riding thumb alone: its ring at the fixed place (LR338), still nothing of an aim thumb.
    const t = ridden(fixed);
    expect(t.stick.middle()).toEqual(REST);
    expect(aimDrawn(nowOf(t))).toEqual([]);
    // The aim thumb lands.
    t.lands(AIMER, AT.x, AT.y, HIGH);
    t.step(REST);
    const drawn = aimDrawn(nowOf(t));
    // WHOSE WORD: l.44, "They float where the thumb lands, also when `touch_stick_mode` is `fixed`".
    expect(drawn).toEqual(stickCircles(AT, AT, REACH, PX));
    // Both controls as the page draws them, the stick's first: two rings, one at the fixed place and one where the aim thumb landed.
    const both = [...stickDrawn({ riding: true, touch: true, mode: FIXED, middle: t.stick.middle(), finger: t.stick.finger(), rest: REST, reachPx: REACH, pxPerPt: PX }), ...(drawn ?? [])];
    expect(both.filter((c) => c.part === 'line').map(place)).toEqual([xy(REST), xy(AT)]);
    // The aim thumb lifts: one ring again, the stick's.
    t.lifts(AIMER);
    expect(aimFinger(t)).toBeNull();
    expect(aimDrawn(nowOf(t))).toEqual([]);
  });
});

describe('064 rule 7: when the ring and the knob are drawn', () => {
  it('no aim thumb, nothing: a riding thumb alone draws no second ring', () => {
    const t = ridden();
    expect(t.aims()).toBeNull();
    expect(aimFinger(t)).toBeNull();
    expect(aimDrawn(nowOf(t))).toEqual([]);
  });

  it('the aim thumb lifts: nothing, from that telling on', () => {
    const t = aimed();
    drag(t, AT, 0, -OUTSIDE);
    t.lifts(AIMER);
    expect(aimFinger(t)).toBeNull();
    expect(aimDrawn(nowOf(t))).toEqual([]);
  });

  it('the riding thumb lifts and the aim thumb stays down (pr482 (3)): its ring and knob stay', () => {
    // Rule 3 of the addendum (its l.40) holds the same: "It stays the aim thumb until it lifts, also after the riding thumb has lifted".
    const t = aimed();
    t.lifts(RIDER);
    t.step(REST);
    expect(t.rides()).toBeNull();
    expect(t.aims()).toBe(AIMER);
    expect(aimFinger(t)).toEqual(AT);
    expect(aimDrawn(nowOf(t))).toEqual(stickCircles(AT, AT, REACH, PX));
  });

  it('the setting off (rule 6): no touch aims and nothing is drawn; turned off under an aim thumb, nothing from the next step', () => {
    const none = aimed(off);
    expect(none.aims()).toBeNull();
    expect(aimFinger(none)).toBeNull();
    expect(aimDrawn(nowOf(none))).toEqual([]);
    let flag = ON;
    const t = aimed((name) => (name === FLAG ? flag : start(name)));
    expect(aimDrawn(nowOf(t))).toEqual(stickCircles(AT, AT, REACH, PX));
    flag = OFF;
    t.step(REST);
    expect(aimFinger(t)).toBeNull();
    expect(aimDrawn(nowOf(t))).toEqual([]);
  });

  it('nothing is drawn while the ride takes no steering, as of the stick (its pick, by likeness)', () => {
    const t = aimed();
    expect(aimDrawn(nowOf(t, PX, true))).toEqual(stickCircles(AT, AT, REACH, PX));
    expect(aimDrawn(nowOf(t, PX, false))).toEqual([]);
  });
});
