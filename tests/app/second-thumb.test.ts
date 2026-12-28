// ON TOUCH A SECOND THUMB AIMS THE FORWARD WEAPONS: THE THUMBS (kit/addenda/064-on-touch-a-second-thumb-aims-
// the-forward-weapons.md, Dec 16, 2026; Brandon's word in the Partner chat, Dec 16, 2026, 9:56 AM MT: "DUSK
// night, yes, I want the second thumb aim"; the lead's pr482 of Dec 16, 2026, 11:36 AM MT, on its corners).
// The plan, game-plan/BALANCE-feel.md l.270: "once anchored inside the lower `40%`, the thumb may drag anywhere
// without losing steering"; l.279: a second finger on touch is "ignored for steering while the primary thumb is
// down".
//
// HELD HERE, each case under the rule it names: of the addendum rule 3 (the aim thumb), rule 4 (which thumb
// rides), rule 5 (its dead zone), rule 6 (off: as it was, step for step), of rule 2 that the aim is a direction
// of length 1 from where the thumb is anchored, of rule 7 that the aim floats also with the fixed stick, of rule
// 9 that one thumb alone rides as it did; of pr482 (1) WHO CAN RIDE, (2) WHO AIMS and (3) the aim goes on after
// the riding thumb is up.
// NOT HELD HERE: the page's own lines (src/app/game.ts: which touch is on no button, when a step is, the flag
// read from the store); the third teller on the road of the told facing (tests/app/second-thumb-tells.test.ts);
// that the setting is `on` at the start (the data's row, which the data does not hold yet) and its row on the
// Settings screen; the ring and the knob of rule 7.
// THE PAGE'S LINES are reached by no case here: no test under Node mounts the page's touch lines (so says
// tests/app/stick-anew.test.ts of its own). On a built page they ride in tests/app/stick-anew-check.mjs and in
// the stick's part of tests/app/page-check.mjs. The tests under Node that take in src/app/game.ts ride on the
// cure as they are searched on the place of the rides; of the stick and of the face, by name, in tests/app:
// touch-chase, stick-anew, stick-look, touch-rows, inputs, tap, face, face-bearing, held-key-steers-after-a-hand
// and controller-lost-held-key-thumb-click-moves-nothing (each a .test.ts).
// THE PICKS: a resting first thumb may yield to the left one until it steers (rule 4); a third
// finger that rests when the aim thumb lifts (rule 3).
//
// RED FIRST: before the cure src/app/inputs/touch.ts has no `Thumbs`; each case of the rules fails at the door
// below, on that name. The made cases say so and are green before the cure.
//
// Every number of the game is asked of the data, of the Settings' rows and of the stick's own names: the low
// part of the window, the dead zone, the sensitivity's range, the sizes, the chase, the two words of a flag.
// The rest are lengths of the test.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import * as touch from '../../src/app/inputs/touch';
import { TouchStick, chaseRadii, stickZoneTop } from '../../src/app/inputs/touch';
import { touchStickRadiusPt } from '../../src/app/open';
import { settingNumber, settingWord } from '../../src/data/index';
import { flagWords, settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow, RangeRow } from '../../src/ui/settings-rows';

type Point = { x: number; y: number };
/** The player's value of a setting, as the stick asks it. */
type Read = (name: string) => string | number;

/**
 * The thumbs as the cure is to make them (src/app/inputs/touch.ts `Thumbs`, new with the cure), told as the
 * page is to tell them: every touch that lands on the ride, on the field and on no button, its moves and its
 * lift; and each step of the game, at which the touches landed since the step before are settled.
 */
interface ThumbsTold {
  /** A touch landed, in a window of this height (the low part is asked of it as the touch lands). */
  lands(id: number, x: number, y: number, heightPx: number): void;
  moves(id: number, x: number, y: number): void;
  lifts(id: number): void;
  /** One step of the game. `restAt`: the place of the fixed stick. */
  step(restAt: Point): void;
  /** The radius of the player's size of the stick, for both thumbs (as `TouchStick.fit`). */
  fit(pxPerPt: number): void;
  /** The touch that rides, the touch that aims: null where none does. */
  rides(): number | null;
  aims(): number | null;
  /** The riding thumb's steer, as the stick's. */
  steer(): Point;
  /** What the aim thumb tells: a direction of length 1, y down the screen; null while it tells nothing. */
  aim(): Point | null;
  /** Where the aim thumb is anchored; null with none. */
  aimMiddle(): Point | null;
}

const FLAG = 'touch_second_thumb_facing';
const MODE = 'touch_stick_mode', SIZE = 'touch_stick_size', SENS = 'touch_stick_sensitivity', DEAD_ZONE = 'touch_stick_deadzone';
const [ON, OFF] = flagWords();
const [, FIXED] = (settingRow(MODE) as ChoiceRow).choices as [string, string];
const { least: LEAST, most: MOST } = settingRow(SENS) as RangeRow;
const SIZES = (settingRow(SIZE) as ChoiceRow).choices.map((word) => ({ word, pt: touchStickRadiusPt(word) }));
const SMALL = SIZES.reduce((a, b) => (b.pt < a.pt ? b : a));
const LARGE = SIZES.reduce((a, b) => (b.pt > a.pt ? b : a));

const start: Read = (name) => {
  const row = settingRow(name);
  return row !== null && row.kind === 'choice' ? settingWord(name as never) : settingNumber(name as never);
};
/** The data's start values, but for the settings a test sets. The flag is always the test's: the data holds none yet. */
const withs = (over: Record<string, string | number>): Read => (name) => over[name] ?? start(name);
const on = withs({ [FLAG]: ON }), off = withs({ [FLAG]: OFF });

/** A radius in px for the test: any positive length (the zone's number is at hand, as in tests/app/touch-chase.test.ts). */
const REACH = settingNumber('touch_stick_zone_pct');
/** A window for the test: any, upright. */
const HIGH = REACH * REACH;
const WIDE = HIGH / 2;
/** The top line of the low part of that window: the data's (`stickZoneTop`). */
const ZONE_TOP = stickZoneTop(HIGH);
const LOW = (ZONE_TOP + HIGH) / 2, UP = ZONE_TOP / 2;
const LEFT = WIDE / 2 / 2, RIGHT = WIDE - LEFT;
const REST: Point = { x: LEFT / 2, y: HIGH - LEFT / 2 };
const PX = 1;
/** The dead zone, a share of the radius; a drag inside it and a drag beyond it. */
const DEAD = settingNumber(DEAD_ZONE);
const INSIDE = (REACH * DEAD) / 2;
const OUTSIDE = (REACH * (DEAD + 1)) / 2;
/** A drag farther than the chase leaves the stick's middle behind. */
const FAR = (Math.ceil(chaseRadii()) + 1) * REACH;
const HALF = REACH / 2;
/** How near a direction is asked: the places of toBeCloseTo. */
const NEAR = 9;
/** The touches of the test. */
const RIDER = 1, AIMER = 2, THIRD = 3, FOURTH = 4;
/** Where the riding thumb and the aim thumb land, where a case names no other place. */
const LAND: Point = { x: LEFT, y: LOW }, AT: Point = { x: RIGHT, y: UP };

const Stick = TouchStick as unknown as new (reachPx: number, read?: Read) => TouchStick;
/** The door: the cure's name. Before the cure there is none. */
function thumbs(read: Read = on): ThumbsTold {
  const Make = (touch as unknown as { Thumbs?: new (reachPx: number, read: Read) => ThumbsTold }).Thumbs;
  expect(typeof Make, 'src/app/inputs/touch.ts exports Thumbs').toBe('function');
  return new Make!(REACH, read);
}
/** A thumb landed in the low part and settled by a step: it rides. */
function ridden(read: Read = on, at: Point = LAND): ThumbsTold {
  const t = thumbs(read);
  t.lands(RIDER, at.x, at.y, HIGH);
  t.step(REST);
  return t;
}
/** And a second touch landed a step after it, at this place. */
function aimed(read: Read = on, at: Point = AT): ThumbsTold {
  const t = ridden(read);
  t.lands(AIMER, at.x, at.y, HIGH);
  t.step(REST);
  return t;
}
/** A touch dragged to this far from a place; then a step. */
function drag(t: ThumbsTold, id: number, from: Point, dx: number, dy: number): void {
  t.moves(id, from.x + dx, from.y + dy);
  t.step(REST);
}
/** Nought, not minus nought: the steer of two readings is laid side by side. */
const plain = (s: Point): Point => ({ x: s.x + 0, y: s.y + 0 });
const still = (s: Point): void => expect(plain(s)).toEqual({ x: 0, y: 0 });
/** The aim tells the direction of this reach, at length 1. */
function told(got: Point | null, dx: number, dy: number): void {
  const len = Math.sqrt(dx * dx + dy * dy);
  expect(got, 'the aim thumb tells a direction').not.toBeNull();
  expect(got!.x).toBeCloseTo(dx / len, NEAR);
  expect(got!.y).toBeCloseTo(dy / len, NEAR);
}

/** A ride of a thumb, as reaches from where it landed: to the right beyond the chase, then back to the left and up. */
const PATH: Point[] = [
  ...Array.from({ length: (FAR / HALF) }, (_, i) => ({ x: (i + 1) * HALF, y: 0 })),
  ...Array.from({ length: (FAR / HALF) * 2 }, (_, i) => ({ x: FAR - (i + 1) * HALF, y: (-(i + 1) * HALF) / 2 })),
];
/** The steer of the stick as it stands today, of one finger landed at `land` and dragged along the path: at the landing, then after each move. */
function plainSteers(read: Read, land: Point): Point[] {
  const stick = new Stick(REACH, read);
  stick.begin(0, land.x, land.y, REST);
  return [plain(stick.steer()), ...PATH.map((d) => { stick.move(land.x + d.x, land.y + d.y); return plain(stick.steer()); })];
}
/** The steer of the thumbs of a riding thumb dragged along the path, a move a step: `beside`, what else is told before each step; `after`, asked after each. */
function steersOf(t: ThumbsTold, id: number, land: Point, beside: (d: Point) => void = () => {}, after: () => void = () => {}): Point[] {
  return [plain(t.steer()), ...PATH.map((d) => {
    t.moves(id, land.x + d.x, land.y + d.y);
    beside(d);
    t.step(REST);
    after();
    return plain(t.steer());
  })];
}

describe('the test\'s own lengths (made cases, green before the cure)', () => {
  it('the low part begins inside the window, the dead zone is a share of the radius, the two words of a flag differ', () => {
    expect(ZONE_TOP).toBeGreaterThan(0);
    expect(ZONE_TOP).toBeLessThan(HIGH);
    expect(UP).toBeLessThan(ZONE_TOP);
    expect(LOW).toBeGreaterThan(ZONE_TOP);
    expect(DEAD).toBeGreaterThan(0);
    expect(DEAD).toBeLessThan(1);
    expect(INSIDE / REACH).toBeLessThan(DEAD);
    expect(OUTSIDE / REACH).toBeGreaterThan(DEAD);
    expect(ON).not.toBe('');
    expect(OFF).not.toBe('');
    expect(ON).not.toBe(OFF);
  });
  it('the sensitivity has a step below one and a step above one, and the sizes of the stick differ', () => {
    expect(LEAST).toBeLessThan(1);
    expect(MOST).toBeGreaterThan(1);
    expect(SMALL.pt).toBeLessThan(LARGE.pt);
  });
  it('the path tells something: the stick of today steers to the right on it, and then to the left', () => {
    const steers = plainSteers(on, LAND);
    const right = steers.findIndex((s) => s.x > 0), left = steers.findIndex((s) => s.x < 0);
    expect(right).toBeGreaterThan(0);
    expect(left).toBeGreaterThan(right);
  });
});

describe('064 rule 9 and rule 6: one thumb alone rides as the stick did, step for step, and nothing aims', () => {
  for (const [word, read] of [[ON, on], [OFF, off]] as const) {
    it(`the setting ${word}: the steer of each step is the stick's, no touch aims, and the lift ends the ride`, () => {
      const t = ridden(read);
      expect(t.rides()).toBe(RIDER);
      const got = steersOf(t, RIDER, LAND, undefined, () => {
        expect(t.aims()).toBeNull();
        expect(t.aim()).toBeNull();
      });
      expect(got).toEqual(plainSteers(read, LAND));
      t.lifts(RIDER);
      t.step(REST);
      expect(t.rides()).toBeNull();
      still(t.steer());
    });
  }
});

describe('064 rule 6: off, a second finger is ignored as it was (BALANCE-feel.md l.279), step for step', () => {
  it('a second finger down and dragged beside the riding thumb: the steer is the stick\'s of the first alone, and nothing aims', () => {
    const t = aimed(off);
    const got = steersOf(t, RIDER, LAND, (d) => t.moves(AIMER, AT.x - d.x, AT.y - d.y), () => {
      expect(t.aims()).toBeNull();
      expect(t.aim()).toBeNull();
      expect(t.aimMiddle()).toBeNull();
    });
    expect(got).toEqual(plainSteers(off, LAND));
    expect(t.rides()).toBe(RIDER);
  });
  it('two low fingers landing in one step, the right one first: the first to land rides, as it did, and the left one is ignored', () => {
    const t = thumbs(off);
    t.lands(RIDER, RIGHT, LOW, HIGH);
    t.lands(AIMER, LEFT, LOW, HIGH);
    t.step(REST);
    expect(t.rides()).toBe(RIDER);
    expect(t.aims()).toBeNull();
  });
  it('the first lifted: the second that rests is no stick (l.279), however it is dragged; a new touch in the low part rides', () => {
    const at = { x: RIGHT, y: LOW };
    const t = aimed(off, at);
    t.lifts(RIDER);
    t.step(REST);
    drag(t, AIMER, at, -FAR, 0);
    expect(t.rides()).toBeNull();
    still(t.steer());
    expect(t.aim()).toBeNull();
    t.lands(THIRD, LEFT, LOW, HIGH);
    t.step(REST);
    expect(t.rides()).toBe(THIRD);
  });
});

describe('pr482 (1), WHO CAN RIDE: only a thumb that lands in the low part of the window (touch_stick_zone_pct)', () => {
  it('a touch above the low part, alone: no thumb rides, the knight is not steered and nothing aims, however far it is dragged', () => {
    const at = { x: LEFT, y: UP };
    const t = thumbs();
    t.lands(RIDER, at.x, at.y, HIGH);
    t.step(REST);
    expect(t.rides()).toBeNull();
    drag(t, RIDER, at, FAR, 0);
    expect(t.rides()).toBeNull();
    still(t.steer());
    expect(t.aims()).toBeNull();
    expect(t.aim()).toBeNull();
  });
  // WHOSE THE EDGE IS: the stick's of today (src/app/game.ts, where a touch lands on the ride: `p.y >=
  // stickZoneTop(win.height)`): the top line itself is of the low part. The plan (game-plan/BALANCE-feel.md
  // l.270) says "the lower `40%`" and words no line; the stick's edge is kept, not moved.
  it('the edge: a thumb on the top line of the low part rides; a px above that line none rides', () => {
    const onLine = thumbs();
    onLine.lands(RIDER, LEFT, ZONE_TOP, HIGH);
    onLine.step(REST);
    expect(onLine.rides()).toBe(RIDER);
    const above = thumbs();
    above.lands(RIDER, LEFT, ZONE_TOP - PX, HIGH);
    above.step(REST);
    expect(above.rides()).toBeNull();
  });
  for (const lowFirst of [true, false]) {
    it(`two landing in one step, the low one on the RIGHT and the upper one on the LEFT, the ${lowFirst ? 'low' : 'upper'} one first: the low one rides and the other aims`, () => {
      const low = { x: RIGHT, y: LOW }, upper = { x: LEFT, y: UP };
      const t = thumbs();
      if (lowFirst) t.lands(RIDER, low.x, low.y, HIGH);
      t.lands(AIMER, upper.x, upper.y, HIGH);
      if (!lowFirst) t.lands(RIDER, low.x, low.y, HIGH);
      t.step(REST);
      expect(t.rides()).toBe(RIDER);
      expect(t.aims()).toBe(AIMER);
      // pr482 (2), laid WITH the riding thumb: anchored where it lies at that step, telling nothing yet.
      expect(t.aimMiddle()).toEqual(upper);
      expect(t.aim()).toBeNull();
      drag(t, AIMER, upper, 0, -OUTSIDE);
      told(t.aim(), 0, -1);
      drag(t, RIDER, low, FAR, 0);
      expect(t.steer().x).toBeGreaterThan(0);
    });
  }
});

describe('064 rule 4: which thumb rides, among the thumbs that can', () => {
  it('Right: aim works from the edge before Left: ride lands', () => {
    const t = new touch.Thumbs(REACH, on, () => WIDE);
    const edge = WIDE - 1;
    t.lands(AIMER, edge, LOW, HIGH);
    t.step(REST);
    t.moves(AIMER, edge - OUTSIDE, LOW);
    t.step(REST);
    still(t.steer());
    told(t.aim(), -1, 0);
    t.lands(RIDER, LEFT, LOW, HIGH);
    t.moves(RIDER, LEFT + OUTSIDE, LOW);
    t.step(REST);
    expect(t.steer().x).toBeGreaterThan(0);
    told(t.aim(), -1, 0);
  });

  it('a resting right thumb landed first: the next low left thumb rides, even when both drag before the next reading', () => {
    const t = thumbs();
    t.lands(AIMER, RIGHT, LOW, HIGH);
    t.step(REST);
    t.lands(RIDER, LEFT, LOW, HIGH);
    t.moves(RIDER, LEFT + OUTSIDE, LOW);
    t.moves(AIMER, RIGHT - OUTSIDE, LOW);
    t.step(REST);
    expect(t.rides()).toBe(RIDER);
    expect(t.aims()).toBe(AIMER);
    expect(t.steer().x).toBeGreaterThan(0);
    told(t.aim(), -1, 0);
    t.lifts(RIDER);
    t.step(REST);
    still(t.steer());
    told(t.aim(), -1, 0);
    t.lands(THIRD, LEFT, LOW, HIGH);
    drag(t, THIRD, LAND, OUTSIDE, 0);
    t.lifts(AIMER);
    t.step(REST);
    expect(t.aim()).toBeNull();
    expect(t.steer().x).toBeGreaterThan(0);
  });
  for (const leftFirst of [true, false]) {
    it(`two low thumbs landing in one step, the ${leftFirst ? 'left' : 'right'} one first: the left one rides and the right one aims`, () => {
      const left = { x: LEFT, y: LOW }, right = { x: RIGHT, y: LOW };
      const t = thumbs();
      if (leftFirst) t.lands(RIDER, left.x, left.y, HIGH);
      t.lands(AIMER, right.x, right.y, HIGH);
      if (!leftFirst) t.lands(RIDER, left.x, left.y, HIGH);
      t.step(REST);
      expect(t.rides()).toBe(RIDER);
      expect(t.aims()).toBe(AIMER);
      drag(t, RIDER, left, FAR, 0);
      const steer = plain(t.steer());
      expect(steer.x).toBeGreaterThan(0);
      drag(t, AIMER, right, -OUTSIDE, 0);
      told(t.aim(), -1, 0);
      expect(plain(t.steer())).toEqual(steer);
    });
  }
  it('a thumb that has moved the knight keeps riding until it lifts: a thumb that lands to its left, in the low part, aims and moves no steer', () => {
    const land = { x: RIGHT, y: LOW };
    const t = ridden(on, land);
    drag(t, RIDER, land, FAR, 0);
    const steer = plain(t.steer());
    expect(steer.x).toBeGreaterThan(0);
    t.lands(AIMER, LEFT, LOW, HIGH);
    t.step(REST);
    expect(t.rides()).toBe(RIDER);
    expect(t.aims()).toBe(AIMER);
    expect(plain(t.steer())).toEqual(steer);
    t.lifts(RIDER);
    t.step(REST);
    expect(t.rides()).toBeNull();
    still(t.steer());
  });
});

describe('064 rule 3: the aim thumb', () => {
  for (const [where, y] of [['above the low part', UP], ['inside the low part', LOW]] as const) {
    it(`a touch that lands ${where} while a thumb rides is the aim thumb, anchored where it landed`, () => {
      const t = aimed(on, { x: RIGHT, y });
      expect(t.rides()).toBe(RIDER);
      expect(t.aims()).toBe(AIMER);
      expect(t.aimMiddle()).toEqual({ x: RIGHT, y });
    });
  }
  it('the riding thumb is not changed: its steer is the stick\'s of that thumb alone, step for step, while the aim thumb is dragged about', () => {
    const t = aimed();
    const got = steersOf(t, RIDER, LAND, (d) => t.moves(AIMER, AT.x - d.x, AT.y - d.y));
    expect(got).toEqual(plainSteers(on, LAND));
    expect(t.aim()).not.toBeNull();
  });
  it('it stays the aim thumb after the riding thumb lifted and tells on (pr482 (3)); the knight stands: no steer', () => {
    const t = aimed();
    drag(t, AIMER, AT, OUTSIDE, 0);
    t.lifts(RIDER);
    t.step(REST);
    expect(t.rides()).toBeNull();
    still(t.steer());
    expect(t.aims()).toBe(AIMER);
    told(t.aim(), 1, 0);
    drag(t, AIMER, AT, 0, OUTSIDE);
    told(t.aim(), 0, 1);
  });
  it('it never becomes the riding thumb: resting in the low part with no thumb riding, however far it is dragged it steers nothing', () => {
    const at = { x: RIGHT, y: LOW };
    const t = aimed(on, at);
    t.lifts(RIDER);
    t.step(REST);
    drag(t, AIMER, at, -FAR, 0);
    expect(t.rides()).toBeNull();
    still(t.steer());
    expect(t.aims()).toBe(AIMER);
    told(t.aim(), -1, 0);
  });
  it('while no thumb rides, a new touch in the low part rides, and the aim thumb aims on', () => {
    const t = aimed();
    drag(t, AIMER, AT, OUTSIDE, 0);
    t.lifts(RIDER);
    t.step(REST);
    t.lands(THIRD, LEFT, LOW, HIGH);
    t.step(REST);
    expect(t.rides()).toBe(THIRD);
    expect(t.aims()).toBe(AIMER);
    told(t.aim(), 1, 0);
    drag(t, THIRD, LAND, -FAR, 0);
    expect(t.steer().x).toBeLessThan(0);
  });
  it('while no thumb rides, a new touch above the low part does not ride (pr482 (1)), and the aim thumb aims on', () => {
    const t = aimed();
    drag(t, AIMER, AT, OUTSIDE, 0);
    t.lifts(RIDER);
    t.step(REST);
    t.lands(THIRD, LEFT, UP, HIGH);
    t.step(REST);
    expect(t.rides()).toBeNull();
    expect(t.aims()).toBe(AIMER);
    told(t.aim(), 1, 0);
  });
  it('a third finger is ignored: it neither rides nor aims, and moves nothing of the two', () => {
    const third = { x: RIGHT, y: LOW };
    const t = aimed();
    drag(t, RIDER, LAND, FAR, 0);
    drag(t, AIMER, AT, 0, -OUTSIDE);
    const steer = plain(t.steer());
    t.lands(THIRD, third.x, third.y, HIGH);
    t.step(REST);
    drag(t, THIRD, third, -FAR, FAR);
    expect(t.rides()).toBe(RIDER);
    expect(t.aims()).toBe(AIMER);
    expect(plain(t.steer())).toEqual(steer);
    expect(t.aimMiddle()).toEqual(AT);
    told(t.aim(), 0, -1);
  });
  it('PICK (the addendum words no third finger that rests when the aim thumb lifts; BALANCE-feel.md l.279 of the stick: no "snapping to a resting second finger until a new touch lands"): it does not aim then, however it is dragged; a new touch does', () => {
    const third = { x: RIGHT, y: LOW };
    const t = aimed();
    t.lands(THIRD, third.x, third.y, HIGH);
    t.step(REST);
    t.lifts(AIMER);
    t.step(REST);
    expect(t.aims()).toBeNull();
    drag(t, THIRD, third, FAR, 0);
    expect(t.aims()).toBeNull();
    expect(t.aim()).toBeNull();
    t.lands(FOURTH, AT.x, AT.y, HIGH);
    t.step(REST);
    expect(t.aims()).toBe(FOURTH);
    expect(t.rides()).toBe(RIDER);
  });
});

describe('pr482 (2), WHO AIMS: a touch laid BEFORE the riding thumb, on the field and down as that thumb lands', () => {
  /** Where the touch laid before lies at the step the riding thumb lands: far from where it landed. */
  const LIES: Point = { x: AT.x - FAR, y: AT.y + FAR };
  /** A touch above the low part, dragged far, then a thumb landing in the low part. */
  function laidBefore(): ThumbsTold {
    const t = thumbs();
    t.lands(AIMER, AT.x, AT.y, HIGH);
    t.step(REST);
    drag(t, AIMER, AT, LIES.x - AT.x, LIES.y - AT.y);
    expect(t.rides()).toBeNull();
    expect(t.aims()).toBeNull();
    expect(t.aim()).toBeNull();
    expect(t.aimMiddle()).toBeNull();
    t.lands(RIDER, LAND.x, LAND.y, HIGH);
    t.step(REST);
    return t;
  }
  it('while no thumb rides it aims nothing; it becomes the aim thumb at the step the riding thumb lands, anchored where it lies at that step and not where it landed', () => {
    const t = laidBefore();
    expect(t.rides()).toBe(RIDER);
    expect(t.aims()).toBe(AIMER);
    expect(t.aimMiddle()).toEqual(LIES);
  });
  it('it tells nothing until it is dragged out of its dead zone from there (rule 5), far as it lies from where it landed; then its bearing is from there', () => {
    const t = laidBefore();
    expect(t.aim()).toBeNull();
    drag(t, AIMER, LIES, INSIDE, 0);
    expect(t.aim()).toBeNull();
    drag(t, AIMER, LIES, 0, -OUTSIDE);
    told(t.aim(), 0, -1);
    expect(t.aimMiddle()).toEqual(LIES);
  });
  it('of several laid before, the one laid first aims; the rest are ignored as a third finger is', () => {
    const second = { x: LEFT, y: UP };
    const t = thumbs();
    t.lands(AIMER, AT.x, AT.y, HIGH);
    t.step(REST);
    t.lands(THIRD, second.x, second.y, HIGH);
    t.step(REST);
    t.lands(RIDER, LAND.x, LAND.y, HIGH);
    t.step(REST);
    expect(t.rides()).toBe(RIDER);
    expect(t.aims()).toBe(AIMER);
    drag(t, THIRD, second, FAR, 0);
    expect(t.aim()).toBeNull();
    drag(t, AIMER, AT, -OUTSIDE, 0);
    told(t.aim(), -1, 0);
  });
  it('one laid before that lifted before the riding thumb landed aims nothing: of those still down, the one laid first aims', () => {
    const second = { x: LEFT, y: UP };
    const t = thumbs();
    t.lands(AIMER, AT.x, AT.y, HIGH);
    t.step(REST);
    t.lands(THIRD, second.x, second.y, HIGH);
    t.step(REST);
    t.lifts(AIMER);
    t.step(REST);
    t.lands(RIDER, LAND.x, LAND.y, HIGH);
    t.step(REST);
    expect(t.rides()).toBe(RIDER);
    expect(t.aims()).toBe(THIRD);
    expect(t.aimMiddle()).toEqual(second);
  });
});

describe('064 rule 5, the dead zone of the aim thumb; rule 2, a direction of length 1 from where it is anchored', () => {
  it('inside its dead zone it tells nothing; beyond it, the bearing from its anchor to where it is, at length 1, whatever the distance', () => {
    const t = aimed();
    expect(t.aim()).toBeNull();
    drag(t, AIMER, AT, INSIDE, 0);
    expect(t.aim()).toBeNull();
    drag(t, AIMER, AT, 0, -INSIDE);
    expect(t.aim()).toBeNull();
    for (const [dx, dy] of [[OUTSIDE, 0], [0, -OUTSIDE], [-FAR, FAR], [FAR, OUTSIDE], [-OUTSIDE, -FAR]] as const) {
      drag(t, AIMER, AT, dx, dy);
      told(t.aim(), dx, dy);
    }
  });
  it('the last direction told holds when the thumb comes back inside its dead zone, until it lifts', () => {
    const t = aimed();
    drag(t, AIMER, AT, OUTSIDE, 0);
    told(t.aim(), 1, 0);
    drag(t, AIMER, AT, -INSIDE, INSIDE / 2);
    told(t.aim(), 1, 0);
    drag(t, AIMER, AT, 0, 0);
    told(t.aim(), 1, 0);
    t.lifts(AIMER);
    t.step(REST);
    expect(t.aim()).toBeNull();
    expect(t.aims()).toBeNull();
    expect(t.aimMiddle()).toBeNull();
  });
  it('the anchor does not come after the thumb (rule 2: "from where the thumb landed"), however far it is dragged: no chase', () => {
    const t = aimed();
    for (const d of PATH) drag(t, AIMER, AT, d.x, d.y);
    const last = PATH[PATH.length - 1]!;
    expect(t.aimMiddle()).toEqual(AT);
    told(t.aim(), last.x, last.y);
    drag(t, AIMER, AT, FAR, 0);
    drag(t, AIMER, AT, FAR - REACH, REACH);
    expect(t.aimMiddle()).toEqual(AT);
    told(t.aim(), FAR - REACH, REACH);
  });
  it('touch_stick_sensitivity does not apply: at its most a drag short of the dead zone tells nothing, at its least a drag beyond it tells', () => {
    const short = (REACH * DEAD * (1 + 1 / MOST)) / 2, beyond = (REACH * DEAD * (1 + 1 / LEAST)) / 2;
    const atMost = withs({ [FLAG]: ON, [SENS]: MOST }), atLeast = withs({ [FLAG]: ON, [SENS]: LEAST });
    // The stick's own measure, which takes the sensitivity in, says the other of each: the case tells the two apart.
    expect(new Stick(REACH, atMost).rests(short, 0)).toBe(false);
    expect(new Stick(REACH, atLeast).rests(beyond, 0)).toBe(true);
    const most = aimed(atMost);
    drag(most, AIMER, AT, short, 0);
    expect(most.aim()).toBeNull();
    const least = aimed(atLeast);
    drag(least, AIMER, AT, beyond, 0);
    told(least.aim(), 1, 0);
  });
  it('its size is the touch control\'s (touch_stick_size): a drag beyond the dead zone of the smallest stick lies inside that of the largest', () => {
    const reach = (DEAD * (SMALL.pt + LARGE.pt)) / 2;
    for (const size of [SMALL, LARGE]) {
      const t = thumbs(withs({ [FLAG]: ON, [SIZE]: size.word }));
      t.fit(PX);
      t.lands(RIDER, LAND.x, LAND.y, HIGH);
      t.step(REST);
      t.lands(AIMER, AT.x, AT.y, HIGH);
      t.step(REST);
      drag(t, AIMER, AT, reach, 0);
      if (size === SMALL) told(t.aim(), 1, 0);
      else expect(t.aim()).toBeNull();
    }
  });
});

describe('064 rule 7: the aim floats where the thumb lands, also when touch_stick_mode is fixed', () => {
  it('parking to the right of the fixed ring is not a full gallop: the left stick still steers and the right drag aims', () => {
    const fixed = withs({ [FLAG]: ON, [MODE]: FIXED });
    const right = { x: RIGHT, y: REST.y };
    const t = thumbs(fixed);
    t.lands(AIMER, right.x, right.y, HIGH);
    drag(t, AIMER, right, INSIDE, 0);
    t.step(REST);
    expect(t.rides()).toBeNull();
    still(t.steer());
    t.lands(RIDER, REST.x + OUTSIDE, REST.y, HIGH);
    drag(t, AIMER, right, -OUTSIDE, 0);
    expect(t.rides()).toBe(RIDER);
    expect(t.steer().x).toBeGreaterThan(0);
    told(t.aim(), -1, 0);
    t.lifts(RIDER);
    t.step(REST);
    still(t.steer());
    told(t.aim(), -1, 0);
  });
  it('a single fixed stick still takes a solo drag and takes a distant press immediately with second thumb off', () => {
    const right = { x: RIGHT, y: REST.y };
    const t = ridden(withs({ [FLAG]: ON, [MODE]: FIXED }), right);
    drag(t, RIDER, right, -OUTSIDE, 0);
    expect(t.steer().x).toBeGreaterThan(0);
    const single = ridden(withs({ [FLAG]: OFF, [MODE]: FIXED }), right);
    expect(single.steer().x).toBeGreaterThan(0);
  });
  it('with the fixed stick the aim thumb is anchored where it landed, not at the stick\'s place, and its bearing is from there', () => {
    const fixed = withs({ [FLAG]: ON, [MODE]: FIXED });
    const t = aimed(fixed);
    expect(t.rides()).toBe(RIDER);
    expect(t.aims()).toBe(AIMER);
    expect(t.aimMiddle()).toEqual(AT);
    expect(t.aim()).toBeNull();
    drag(t, AIMER, AT, 0, OUTSIDE);
    told(t.aim(), 0, 1);
    // The riding thumb is the fixed stick's, as it was: the steer of the first step is the plain stick's.
    const stick = new Stick(REACH, fixed);
    stick.begin(0, LAND.x, LAND.y, REST);
    expect(plain(t.steer())).toEqual(plain(stick.steer()));
  });
});
