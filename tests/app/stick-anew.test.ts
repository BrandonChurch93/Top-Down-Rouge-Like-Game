// THE TOUCH STICK ANCHORS ANEW WHEN THE RIDE GOES ON (the keeper's rows O1874: "the touch stick does not anchor
// anew after a Level Up hand", and O1929: "a finger still down when the ride goes on does not anchor the stick
// anew where it rests: NOT BUILT"; the screens app builder's order of Dec 10, 2026, 5:25 AM MT, his pick of
// Dec 6: "when the ride goes on after a Level Up hand (ground turns to 'ride' from a screen), (A) a thumb that
// held the stick and still rests has the stick's middle anew where it rests, leaning nothing until it moves;
// (B) a finger landed on the hand on no control and still down, in the stick's zone, with no stick held,
// begins the stick where it rests (the first such finger alone; a second is ignored, l.279). Floating and
// fixed both said (fixed: the middle is the rest place, as `begin` has it)").
// The plan, game-plan/BALANCE-feel.md l.270: "once anchored inside the lower `40%`, the thumb may drag anywhere
// without losing steering"; l.279: "Lifting the primary thumb stops movement cleanly rather than snapping to a
// resting second finger until a new touch lands in the lower `40%`".
//
// WHAT IS HELD HERE: the stick itself (src/app/inputs/touch.ts), told as the page tells it. The page's own
// lines (src/app/game.ts: which finger waits, when the ride goes on) are held on the built page by
// tests/app/stick-anew-check.mjs, which no test under Node can mount.
//
// RED FIRST: before the cure the stick has none of the cure's names and is told nothing, as the page tells it
// nothing today; so the names are asked through a door that does nothing where a name is missing, and each
// test fails on what the stick then says (the middle where the thumb first landed, no stick for a finger that
// waited), not on a missing word.
//
// (A) IS NARROWED (the lead's sa142 of Dec 12, 2026, 9:57 PM MT, row O3400): "A steering thumb that was anchored
// BEFORE the hand opened and is still down when live play starts again KEEPS ITS ANCHOR. It steers from the
// first live step by its offset from that anchor, with the Floating stick and with the fixed one, as a held key
// does"; the pick of Dec 6 stands for (B) alone. The clauses of A that held the Floating stick's middle anew
// where the thumb rests are turned to it (the first of A; in B, "with the stick held no finger waits"); the
// ride that shows the fault is tests/app/held-key-steers-after-a-hand.test.ts.
//
// Every expectation is asked of the stick's own answers: what a finger LIFTED AND LANDED ANEW at the same
// place gets from `begin`, `move` and `steer` as they stand. Nothing of the game is typed here.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { TouchStick } from '../../src/app/inputs/touch';
import { settingNumber, settingWord } from '../../src/data/index';
import { settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow } from '../../src/ui/settings-rows';

type Point = { x: number; y: number };
type Read = (name: string) => string | number;
const start: Read = (name) => {
  const row = settingRow(name);
  return row !== null && row.kind === 'choice' ? settingWord(name as never) : settingNumber(name as never);
};
const MODE = 'touch_stick_mode', SENS = 'touch_stick_sensitivity', DEAD = 'touch_stick_deadzone';
const [FLOATING, FIXED] = (settingRow(MODE) as ChoiceRow).choices as [string, string];
/** The player's settings with the stick's mode as a test sets it (a box, so a test may turn it under a finger). */
const inMode = (mode: { now: string }): Read => (name) => (name === MODE ? mode.now : start(name));

/** The cure's names of the stick. Before the cure the stick has none of them. */
type Told = {
  /** A finger landed off the ride, in the stick's zone, on no control. */
  waits?: (id: number, x: number, y: number) => void;
  /** A finger that is not the stick's moved. */
  slid?: (id: number, x: number, y: number) => void;
  /** A finger that is not the stick's lifted; with no finger named, none is held any more. */
  lifted?: (id?: number) => void;
  /** Told at every step whether the ride goes: true at the step the ride goes on. */
  turns?: (riding: boolean) => boolean;
  /** The ride goes on: the stick anew, with the stick's place of the fixed mode. Whether a finger holds it then. */
  anew?: (restAt: Point) => boolean;
};
const told = (stick: TouchStick): Told => stick as unknown as Told;

/** A radius in px for the test: any positive length (the zone's number is at hand, as tests/app/touch-chase.test.ts takes it). */
const R = settingNumber('touch_stick_zone_pct');
const HALF = 2;
/** A slide past the dead zone and short of a full lean, so short of the chase too: midway between them. */
const SLIDE = (R * (Number(start(DEAD)) + 1)) / HALF / Number(start(SENS));
const LAND: Point = { x: R, y: R };
const SLID: Point = { x: LAND.x + SLIDE, y: LAND.y };
const OTHER: Point = { x: LAND.x, y: LAND.y + R };
/** The fixed stick's place as the page hands it, and another (the window turned while the hand stood). */
const REST: Point = { x: R + R, y: R + R };
const REST_TURNED: Point = { x: R + R + R, y: R };
const THUMB = 1, SECOND = 2;
const NONE: Point = { x: 0, y: 0 };

const stickIn = (mode: { now: string }): TouchStick => new TouchStick(R, inMode(mode));
/** What the stick says: whose it is, its middle, its lean. */
const says = (stick: TouchStick): { pointer: number | null; middle: Point | null; steer: Point } => ({ pointer: stick.pointer, middle: stick.middle(), steer: stick.steer() });
/** THE CONTROL: what a finger lifted and landed anew at `at`, then moved to `to` if given, gets from the stick as it stands. */
function landedAnew(mode: string, id: number, at: Point, rest: Point, to?: Point): ReturnType<typeof says> {
  const fresh = stickIn({ now: mode });
  fresh.begin(id, at.x, at.y, rest);
  if (to !== undefined) fresh.move(to.x, to.y);
  return says(fresh);
}

/** A step of the ride, as the page tells it (src/app/game.ts `steerFromTouch`). */
const rideStep = (stick: TouchStick, rest: Point): void => { if (told(stick).turns?.(true) ?? false) told(stick).anew?.(rest); };
/** A step while a screen stands over the ride (a Level Up hand, a Pause). */
const screenStep = (stick: TouchStick): void => { told(stick).turns?.(false); };

describe('the touch stick as the page begins it today (the bed: kept by the cure)', () => {
  it('floating: the middle is the landing, a resting thumb leans nothing, a slide past the dead zone leans, a lift ends it', () => {
    const stick = stickIn({ now: FLOATING });
    rideStep(stick, REST);
    stick.begin(THUMB, LAND.x, LAND.y, REST);
    expect(says(stick)).toEqual({ pointer: THUMB, middle: LAND, steer: NONE });
    stick.move(SLID.x, SLID.y);
    rideStep(stick, REST);
    expect(stick.middle()).toEqual(LAND);
    expect(stick.steer().x).toBeGreaterThan(0);
    expect(stick.steer().y).toBe(0);
    stick.end();
    expect(says(stick)).toEqual({ pointer: null, middle: null, steer: NONE });
  });

  it('fixed: the middle is the place the page hands, and the thumb leans from it', () => {
    const stick = stickIn({ now: FIXED });
    stick.begin(THUMB, LAND.x, LAND.y, REST);
    expect(stick.middle()).toEqual(REST);
    expect(stick.steer().x).toBeLessThan(0);
    expect(stick.steer().y).toBeLessThan(0);
  });

  it('a ride that goes on going moves no stick: step after step the stick says what it said', () => {
    for (const mode of [FLOATING, FIXED]) {
      const stick = stickIn({ now: mode });
      rideStep(stick, REST);
      stick.begin(THUMB, LAND.x, LAND.y, REST);
      stick.move(SLID.x, SLID.y);
      const before = says(stick);
      rideStep(stick, REST_TURNED);
      rideStep(stick, REST_TURNED);
      expect(says(stick), mode).toEqual(before);
    }
  });
});

describe('a finger that lands on the ride itself, after the screen and before the next step (the bed: kept by the cure)', () => {
  it('is the stick as `begin` made it: its middle stays its landing and its slide leans, with a finger that waited or with none', () => {
    for (const mode of [FLOATING, FIXED]) {
      for (const waited of [false, true]) {
        const stick = stickIn({ now: mode });
        rideStep(stick, REST);
        screenStep(stick);
        if (waited) told(stick).waits?.(SECOND, OTHER.x, OTHER.y);
        // The screen is gone; no step of the ride has run yet.
        stick.begin(THUMB, LAND.x, LAND.y, REST);
        stick.move(SLID.x, SLID.y);
        rideStep(stick, REST);
        expect(says(stick), `${mode}, a finger waited: ${waited}`).toEqual(landedAnew(mode, THUMB, LAND, REST, SLID));
        rideStep(stick, REST);
        expect(says(stick), `${mode}, a finger waited: ${waited}`).toEqual(landedAnew(mode, THUMB, LAND, REST, SLID));
      }
    }
  });

  it('and a thumb that held the stick through one screen, lifted on the ride and landed anew before a second screen is gone, is so too', () => {
    const stick = stickIn({ now: FLOATING });
    rideStep(stick, REST);
    stick.begin(THUMB, LAND.x, LAND.y, REST);
    screenStep(stick);
    rideStep(stick, REST);
    stick.end();
    screenStep(stick);
    stick.begin(THUMB, LAND.x, LAND.y, REST);
    stick.move(SLID.x, SLID.y);
    rideStep(stick, REST);
    expect(says(stick)).toEqual(landedAnew(FLOATING, THUMB, LAND, REST, SLID));
  });
});

describe('A (O1874, narrowed by sa142 (a)): a thumb that held the stick and still rests when the ride goes on', () => {
  it('floating: it keeps its anchor: the middle stays where the thumb landed, the thumb leans from it as it rests, and back on its landing it leans nothing', () => {
    const stick = stickIn({ now: FLOATING });
    rideStep(stick, REST);
    stick.begin(THUMB, LAND.x, LAND.y, REST);
    screenStep(stick);
    stick.move(SLID.x, SLID.y);
    screenStep(stick);
    rideStep(stick, REST);
    // As a thumb that landed there and slid so far, and never lifted.
    expect(says(stick)).toEqual(landedAnew(FLOATING, THUMB, LAND, REST, SLID));
    expect(stick.middle()).toEqual(LAND);
    expect(stick.steer().x).toBeGreaterThan(0);
    rideStep(stick, REST);
    expect(says(stick)).toEqual(landedAnew(FLOATING, THUMB, LAND, REST, SLID));
    stick.move(LAND.x, LAND.y);
    expect(says(stick)).toEqual({ pointer: THUMB, middle: LAND, steer: NONE });
  });

  it('fixed: the middle is the place the page hands as the ride goes on, as `begin` has it', () => {
    const stick = stickIn({ now: FIXED });
    rideStep(stick, REST);
    stick.begin(THUMB, LAND.x, LAND.y, REST);
    screenStep(stick);
    stick.move(SLID.x, SLID.y);
    rideStep(stick, REST_TURNED);
    expect(says(stick)).toEqual(landedAnew(FIXED, THUMB, SLID, REST_TURNED));
    expect(stick.middle()).toEqual(REST_TURNED);
  });

  it('the mode is the one that stands as the ride goes on, as it is the one that stands as a finger lands', () => {
    const mode = { now: FLOATING };
    const stick = stickIn(mode);
    rideStep(stick, REST);
    stick.begin(THUMB, LAND.x, LAND.y, REST);
    screenStep(stick);
    mode.now = FIXED;
    rideStep(stick, REST);
    expect(says(stick)).toEqual(landedAnew(FIXED, THUMB, LAND, REST));
    expect(stick.middle()).toEqual(REST);
  });
});

describe('B (O1929): a finger that landed while a screen stood, on no control, and still rests when the ride goes on', () => {
  it('begins the stick where it rests, in both modes, and steers from there', () => {
    for (const mode of [FLOATING, FIXED]) {
      const stick = stickIn({ now: mode });
      screenStep(stick);
      told(stick).waits?.(THUMB, LAND.x, LAND.y);
      expect(stick.pointer, mode).toBeNull();
      rideStep(stick, REST);
      expect(says(stick), mode).toEqual(landedAnew(mode, THUMB, LAND, REST));
      stick.move(SLID.x, SLID.y);
      expect(says(stick), mode).toEqual(landedAnew(mode, THUMB, LAND, REST, SLID));
    }
  });

  it('where it rests: a finger that slid while the screen stood begins the stick where it slid to', () => {
    const stick = stickIn({ now: FLOATING });
    screenStep(stick);
    told(stick).waits?.(THUMB, LAND.x, LAND.y);
    told(stick).slid?.(SECOND, OTHER.x, OTHER.y);
    told(stick).slid?.(THUMB, SLID.x, SLID.y);
    rideStep(stick, REST);
    expect(says(stick)).toEqual({ pointer: THUMB, middle: SLID, steer: NONE });
  });

  it('the first such finger alone: a second that lands is ignored, and is no stick when the first has lifted', () => {
    const first = stickIn({ now: FLOATING });
    screenStep(first);
    told(first).waits?.(THUMB, LAND.x, LAND.y);
    told(first).waits?.(SECOND, OTHER.x, OTHER.y);
    told(first).lifted?.(SECOND);
    rideStep(first, REST);
    expect(says(first)).toEqual({ pointer: THUMB, middle: LAND, steer: NONE });

    const lifted = stickIn({ now: FLOATING });
    screenStep(lifted);
    told(lifted).waits?.(THUMB, LAND.x, LAND.y);
    told(lifted).waits?.(SECOND, OTHER.x, OTHER.y);
    told(lifted).lifted?.(THUMB);
    rideStep(lifted, REST);
    expect(says(lifted)).toEqual({ pointer: null, middle: null, steer: NONE });
  });

  it('a finger that lifted, or was let go of with every other (the window out of focus), begins nothing', () => {
    // The bite: the same finger still down begins the stick.
    const down = stickIn({ now: FLOATING });
    screenStep(down);
    told(down).waits?.(THUMB, LAND.x, LAND.y);
    rideStep(down, REST);
    expect(down.pointer).toBe(THUMB);
    for (const gone of [THUMB, undefined]) {
      const stick = stickIn({ now: FLOATING });
      screenStep(stick);
      told(stick).waits?.(THUMB, LAND.x, LAND.y);
      told(stick).lifted?.(gone);
      rideStep(stick, REST);
      expect(says(stick), String(gone)).toEqual({ pointer: null, middle: null, steer: NONE });
    }
  });

  it('with the stick held no finger waits: the thumb keeps the stick, and the other is no stick when the thumb lifts', () => {
    const stick = stickIn({ now: FLOATING });
    rideStep(stick, REST);
    stick.begin(THUMB, LAND.x, LAND.y, REST);
    screenStep(stick);
    told(stick).waits?.(SECOND, OTHER.x, OTHER.y);
    stick.move(SLID.x, SLID.y);
    rideStep(stick, REST);
    // The thumb keeps its anchor (sa142 (a)): as one that landed there and slid so far.
    expect(says(stick)).toEqual(landedAnew(FLOATING, THUMB, LAND, REST, SLID));
    stick.end();
    rideStep(stick, REST);
    screenStep(stick);
    rideStep(stick, REST);
    expect(says(stick)).toEqual({ pointer: null, middle: null, steer: NONE });
  });

  it('a finger waits for one ride: the stick it began and lifted from is not begun again by the next', () => {
    const stick = stickIn({ now: FLOATING });
    screenStep(stick);
    told(stick).waits?.(THUMB, LAND.x, LAND.y);
    rideStep(stick, REST);
    expect(stick.pointer).toBe(THUMB);
    stick.end();
    screenStep(stick);
    rideStep(stick, REST);
    expect(says(stick)).toEqual({ pointer: null, middle: null, steer: NONE });
  });
});

describe('the step the ride goes on', () => {
  it('is told once: at the first step of a ride after a step with none, and at no step of a ride that goes', () => {
    const stick = stickIn({ now: FLOATING });
    const turns = (riding: boolean): boolean | undefined => told(stick).turns?.(riding);
    expect([turns(false), turns(true), turns(true), turns(false), turns(false), turns(true), turns(true)]).toEqual([false, true, false, false, false, true, false]);
  });

  it('is told for a finger that waited where no step ran (a screen with no ride under it): the next step of a ride is its first', () => {
    const stick = stickIn({ now: FLOATING });
    expect(told(stick).turns?.(true)).toBe(true);
    expect(told(stick).turns?.(true)).toBe(false);
    told(stick).waits?.(THUMB, LAND.x, LAND.y);
    expect(told(stick).turns?.(true)).toBe(true);
    expect(told(stick).anew?.(REST)).toBe(true);
    expect(stick.pointer).toBe(THUMB);
  });
});
