// THE WIRING OF THE PAGE FOR THE THUMBS (kit/addenda/064-on-touch-a-second-thumb-aims-the-forward-weapons.md;
// the lead's pr482, pr495 (3) and pr506 of Dec 16, 2026). The thumbs of src/app/inputs/touch.ts (`Thumbs`) are
// told the touches of the page by ONE small file that the page calls, src/app/thumb-wire.ts (`ThumbWire`).
//
// THE LEAD'S PICK (pr506 (2), P1): "On the page the same step of the game of rule 4 and of pr482 (1) is one
// reading of the devices by the page, once a picture, the idle picture too; two thumbs that land within one
// picture land together"; "where a picture runs several steps of the rules the thumbs are settled once before
// the first of them, as the stick is read today; no line of core.ts is turned."
//
// HIS TERMS, and the group of this file that holds each:
//   (b) "the setting off rides as today, held by test": THE SETTING OFF RIDES AS TODAY.
//   (a) the three terms of the paper of the wiring, each held by a failing test first:
//     term (a), the thumbs are told their step at the head of the page's reading, before the stick's steer is
//       told and before a thumb on the stick is asked: TERM (a);
//     term (b), the rests told at a touch's own event stay there (at a low landing while no thumb rides, at the
//       lift of the riding thumb): they end the wait after Controller lost (src/app/core.ts, `steerWaits`) and
//       are what the page remembers of a steer that stands (src/app/steer-rest.ts): TERM (b);
//     term (c), the thumbs are told their step in a picture that steps nothing too, so the ring under a new
//       thumb is drawn in the picture in which it is drawn today: TERM (c).
//
// HOW IT IS HELD: two real cores on one seed, with the real rules, the real stick and the real thumbs. One is
// told the touches by the lines of the page AS THEY STOOD BEFORE THE WIRING (src/app/game.ts of piece B:
// `onPointerDown` l.2185 to 2190, `onPointerMove` l.2294 to 2296, `onPointerUp` l.2362 to 2364, `steerFromTouch`
// l.1806 to 1816, `steerAll` l.1862 to 1881), MIRRORED in `page` below under 'today'; the other by the wire,
// with the page's lines as the wiring writes them, under 'wired'. What is laid side by side is what the rules
// were given: every input with its tick (`Core.replay`), and what the core was told inside a touch's own event.
// The wire is read by a glob: on a tree without it the touches of 'wired' are told to no one, so each case
// falls at its own expect and not at a door.
//
// NOT HELD HERE: the page itself. Its order (terms (a) and (c)) is held by its TEXT in the last group, and
// by the reading of floor reader 5; a touch of a real browser on the built page is a ride of K1. The mouse,
// the keys and the controller are at rest in every ride of this file but where a case says otherwise. The
// aim thumb's telling of the facing is held on the teller (tests/app/second-thumb-tells.test.ts); here, its
// line of the page by text alone.
// THE FLAG: the row `touch_second_thumb_facing` is not in the data on this head (the capture builder's piece),
// and the store throws for a name it lacks (src/app/saves.ts); the reader of this file answers that one name
// itself and asks the store every other. Where the row stands, the reader is the store's own.

import '../ui/fit/limit-files';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { steerOn } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { SECOND_THUMB, Thumbs, stickZoneTop } from '../../src/app/inputs/touch';
import type { ReadSetting } from '../../src/app/inputs/touch';
import { stickRest } from '../../src/app/stick-look';
import { FirstLiveStep, SteerRest } from '../../src/app/steer-rest';
import type { Held } from '../../src/app/steer-rest';
import { RIDE } from '../../src/ui/binders/title';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { flagWords, settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow } from '../../src/ui/settings-rows';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, windowOf } from './helpers';

type Point = { x: number; y: number };

/** What the wire asks of the page. `rest`: the page's `steerTo(0, 0)`. */
interface WirePage {
  rest(): void;
  /** The place of the fixed stick (src/app/stick-look.ts `stickRest`). */
  restAt(): Point;
  /** The px of one pt, for the stick's size (the layout's scale times the window's). */
  pxPerPt(): number;
}
/** The wire, as the page calls it. */
interface Wire {
  /**
   * A touch (no mouse) landed on the ride, on no live control and on no list, in a window so high. `onButton`:
   * a dimmed control lies under it (the lead's pr508 (1): it never aims and may ride as today).
   */
  landed(id: number, x: number, y: number, heightPx: number, onButton?: boolean): void;
  moved(id: number, x: number, y: number): void;
  lifted(id: number): void;
  /** Once a picture, at the head of the page's reading of its devices; in a picture that steps nothing too. */
  read(): void;
  /** No finger is held any more (the page's `letGo`): every touch told is lifted. The rest is the page's to tell. */
  letGo(): void;
}
const FILES = import.meta.glob<{ ThumbWire?: new (thumbs: Thumbs, page: WirePage) => Wire }>('../../src/app/thumb-wire.ts', { eager: true });
const Wired = Object.values(FILES)[0]?.ThumbWire;

/** The limit of a case: that of the rides on the real loop of this folder, borrowed; the rides here are far shorter. */
const TEST_MS = RIDES_REAL_LOOP_MS;
const MODE = 'touch_stick_mode';
const [FLOATING, FIXED] = (settingRow(MODE) as ChoiceRow).choices as [string, string];
const [ON, OFF] = flagWords();
const TOUCHED = 'ipad';
const LOST = 'controller_lost';
const LOST_RESUME = 'run.ctrl.lost_resume';
/** The Pause: the act that asks it, the screen, and the act that puts it away (src/app/core.ts l.2579). */
const PAUSE = 'pause';
const PAUSE_RESUME = 'run.pause.resume';
/** How many pictures the ride is waited for after the Pause is put away: the test's own. */
const RESUME_PICTURES = 10;
const REST = { x: 0, y: 0 } as const;
/** The touches of this file, by the order in which a case lays them. */
const T1 = 1, T2 = 2, T3 = 3, T4 = 4;
/** How many pictures a thumb leans, and how many follow its lift: the test's own. */
const LEANS = 30, AFTER = 5;
/** How many reaches to the right of the stick's place the second low touch lands: the test's own. */
const FAR = 3;
const HALF = 2;
/** The steps of the rules a picture runs, for the cases that ask it: none, one, several. */
const SEVERAL = 3;
/** How many steps the prompt of Controller lost is waited for: the test's own. */
const PROMPT_STEPS = 10;

const ground = (core: Core): KeyGround => (core.state() !== null && LIVE_SCREENS.includes(core.screen().id) ? 'ride' : 'hand');

type Way = 'today' | 'wired';
type At = 'down' | 'move' | 'up';

/**
 * The page's lines of the touch, on a ride of the real core. `today`: THE MIRROR of src/app/game.ts as it stood
 * before the wiring (the lines named in the head); `wired`: the same page as the wiring writes it, every touch
 * told to the wire. The pointer is the device used last throughout, and the ground is the ride.
 */
function page(way: Way, flag: string, mode: string) {
  const core = createCore({ window: windowOf(TOUCHED), seed: SEED });
  core.store.setSetting(MODE, mode);
  const read: ReadSetting = (name) => (name === SECOND_THUMB ? flag : core.store.setting(name));
  // The 1 is the PAGE's own figure and none of this test: the stick's radius before it is fitted, as the page's
  // `playerStick` gives it (`new TouchStick(1, setting)`, src/app/inputs/touch.ts l.208). The fit follows: below
  // once the ride stands, and where a finger lands and where the ride goes on, as the page fits it.
  const thumbs = new Thumbs(1, read);
  const stick = thumbs.stick;
  const steerRest = new SteerRest();
  /** What the core was told inside a touch's own event, in order: the test's writing down. */
  const atEvents: { at: At; x: number; y: number }[] = [];
  let event: At | null = null;
  /** The page's `steerTo`. */
  const steerTo = (x: number, y: number): void => {
    if (event !== null) atEvents.push({ at: event, x, y });
    steerRest.told(x, y);
    core.steer(x, y);
  };
  const restAt = (): Point => stickRest(core.window(), core.layout());
  const pxPerPt = (): number => core.layout().scale * core.window().deviceScale;
  const wire = way === 'wired' && Wired !== undefined ? new Wired(thumbs, { rest: () => steerTo(REST.x, REST.y), restAt, pxPerPt }) : null;
  /** The page's `steerFromTouch`. */
  const steerFromTouch = (): void => {
    if (stick.turns(ground(core) === 'ride')) { stick.fit(pxPerPt()); stick.anew(restAt()); }
    if (stick.pointer === null) return;
    const s = steerOn(ground(core), stick.steer());
    steerTo(s.x, s.y);
  };
  const inEvent = (at: At, does: () => void): void => { event = at; does(); event = null; };

  core.act(RIDE);
  expect(ground(core), 'read back: the ride stands').toBe('ride');
  stick.fit(pxPerPt());
  const m = restAt();
  const r = stick.reach();
  const top = stickZoneTop(core.window().height);
  expect(m.y, 'read back: the stick\'s place lies in the low part of the window').toBeGreaterThanOrEqual(top);
  const x0 = core.state()!.rider.pos.x;

  return {
    core, thumbs, stick, atEvents,
    /** The stick's place; a reach to its right; a low place far to its right; a place above the low part. */
    low: m,
    leant: { x: m.x + r, y: m.y },
    lowRight: { x: m.x + FAR * r, y: m.y },
    high: { x: m.x + FAR * r, y: top / HALF },
    /** How far the knight rode to the right. */
    rode: (): number => core.state()!.rider.pos.x - x0,
    /** `onPointerDown` of a finger, on the ride, on the field, on no control and no list. */
    down(id: number, p: Point): void {
      inEvent('down', () => {
        if (way === 'wired') { wire?.landed(id, p.x, p.y, core.window().height); return; }
        if (stick.pointer === null && p.y >= stickZoneTop(core.window().height)) {
          stick.fit(pxPerPt());
          stick.begin(id, p.x, p.y, restAt());
          steerTo(REST.x, REST.y);
        }
      });
    },
    /**
     * `onPointerDown` of a finger while a screen stands over the ride, in the low part, on no control and on no
     * list (src/app/game.ts l.2184, a line the wiring leaves as it is): it waits for the ride, and the wire is
     * told nothing, for the page tells it a landing on the ride alone. The page asks what lies under the
     * finger; this test does not, and takes the place as free.
     */
    under(id: number, p: Point): void {
      inEvent('down', () => {
        expect(ground(core), 'read back: a screen stands over the ride').not.toBe('ride');
        if (p.y >= stickZoneTop(core.window().height)) stick.waits(id, p.x, p.y);
      });
    },
    /**
     * `onPointerDown` of a finger on the ride, over a DIMMED control (a live one takes its press and the finger
     * comes to no line of the stick; src/app/game.ts l.2101, l.2143). Today the page asks nothing of it where
     * the stick begins (l.2185), so it may ride; the wired page tells the wire that a button lies under it.
     */
    downDimmed(id: number, p: Point): void {
      inEvent('down', () => {
        if (way === 'wired') { wire?.landed(id, p.x, p.y, core.window().height, true); return; }
        if (stick.pointer === null && p.y >= stickZoneTop(core.window().height)) {
          stick.fit(pxPerPt());
          stick.begin(id, p.x, p.y, restAt());
          steerTo(REST.x, REST.y);
        }
      });
    },
    /** `onPointerMove`. */
    move(id: number, p: Point): void {
      inEvent('move', () => {
        if (way === 'wired') wire?.moved(id, p.x, p.y);
        if (stick.pointer !== id) { stick.slid(id, p.x, p.y); return; }
        if (way === 'wired') { steerFromTouch(); return; }
        stick.move(p.x, p.y);
        steerFromTouch();
      });
    },
    /** `onPointerUp`. */
    up(id: number): void {
      inEvent('up', () => {
        if (way === 'wired') { wire?.lifted(id); stick.lifted(id); return; }
        if (stick.pointer !== id) { stick.lifted(id); return; }
        stick.end();
        steerTo(REST.x, REST.y);
      });
    },
    /** The page's `letGo`, its lines of the touch: the held input goes, and a rest is told. */
    letGo(): void {
      if (way === 'wired') wire?.letGo();
      else if (stick.pointer !== null) stick.end();
      stick.lifted();
      steerTo(REST.x, REST.y);
    },
    /**
     * One picture of the page. `steps`: how many steps of the rules it runs (the page's `step`: `steerAll`, then
     * the frame); null: a picture that steps nothing (the page's `idle`). The lines of `steerAll` about the
     * touch, the other devices at rest.
     */
    picture(steps: number | null): void {
      if (way === 'wired') wire?.read();
      if (steps === null) return;
      steerFromTouch();
      const held: Held = { keys: REST, thumb: stick.pointer !== null, lean: null, mouse: false };
      if (steerRest.owed(held, core.steerWaits())) steerTo(REST.x, REST.y);
      for (let n = 0; n < steps; n += 1) expect(core.step(), 'the ride steps').toBe(true);
    },
  };
}
type Page = ReturnType<typeof page>;

/** The same touches on the page of today and on the wired page. */
function both(flag: string, mode: string, touches: (p: Page) => void): { today: Page; wired: Page } {
  const today = page('today', flag, mode);
  const wired = page('wired', flag, mode);
  touches(today);
  touches(wired);
  return { today, wired };
}
/** What the rules were given: every input with its tick, and the count of the steps. */
function given(p: Page): unknown {
  const replay = p.core.replay();
  return replay === null ? null : { inputs: replay.inputs, steps: replay.steps };
}
const pictures = (p: Page, count: number): void => { for (let n = 0; n < count; n += 1) p.picture(1); };
const told = (p: Page, at: At): Point[] => p.atEvents.filter((e) => e.at === at).map((e) => ({ x: e.x, y: e.y }));

const SAME = 'the rules are given what the page of today gives them: every input, at its tick';
const RODE = 'read back: on the page of today the thumb rides the knight to the right';

describe.each([FIXED, FLOATING])('the wiring of the page for the thumbs, the stick %s', (mode) => {
  describe('THE SETTING OFF RIDES AS TODAY (the lead\'s pr506 (2), term (b); rule 6 of paper 064)', () => {
    it.each([OFF, ON])('one thumb alone, the setting %s: it lands, leans a reach to the right through pictures of none, one and several steps, and lifts', (flag) => {
      const { today, wired } = both(flag, mode, (p) => {
        p.down(T1, p.low);
        p.picture(1);
        p.move(T1, p.leant);
        p.picture(0);
        p.picture(SEVERAL);
        pictures(p, LEANS);
        p.up(T1);
        pictures(p, AFTER);
      });
      expect(today.rode(), RODE).toBeGreaterThan(0);
      expect(given(wired), SAME).toEqual(given(today));
      expect(wired.rode()).toBe(today.rode());
    }, TEST_MS);

    it('two touches land low in one picture: the first is the stick, as today, and the other is no one', () => {
      const { today, wired } = both(OFF, mode, (p) => {
        p.down(T1, p.low);
        p.down(T2, p.lowRight);
        p.move(T1, p.leant);
        p.move(T2, { x: p.lowRight.x, y: p.lowRight.y - p.stick.reach() });
        pictures(p, LEANS);
        p.up(T2);
        pictures(p, AFTER);
        p.up(T1);
        pictures(p, AFTER);
      });
      expect(today.rode(), RODE).toBeGreaterThan(0);
      expect(wired.thumbs.aims(), 'off: no touch aims').toBeNull();
      expect(given(wired), SAME).toEqual(given(today));
    }, TEST_MS);

    it('a touch above the low part, while a thumb rides and after: it is no one, as today', () => {
      const { today, wired } = both(OFF, mode, (p) => {
        p.down(T1, p.low);
        p.picture(1);
        p.move(T1, p.leant);
        pictures(p, AFTER);
        p.down(T2, p.high);
        p.move(T2, { x: p.high.x - p.stick.reach(), y: p.high.y });
        pictures(p, LEANS);
        p.up(T1);
        pictures(p, AFTER);
        p.move(T2, { x: p.high.x + p.stick.reach(), y: p.high.y });
        pictures(p, AFTER);
        p.up(T2);
        pictures(p, AFTER);
      });
      expect(today.rode(), RODE).toBeGreaterThan(0);
      expect(wired.thumbs.aims(), 'off: no touch aims').toBeNull();
      expect(given(wired), SAME).toEqual(given(today));
    }, TEST_MS);

    it('off: a finger that landed low while a Pause stood over the ride has the stick when the ride goes on, leans and lifts: as today', () => {
      const { today, wired } = both(OFF, mode, (p) => {
        pictures(p, AFTER);
        expect(p.core.act(PAUSE), 'read back: the Pause is asked').toBe('input');
        p.picture(1);
        expect(p.core.screen().id, 'read back: the Pause stands').toBe(PAUSE);
        p.under(T1, p.low);
        p.picture(1);
        expect(p.stick.pointer, 'read back: under the Pause no finger has the stick').toBeNull();
        p.core.act(PAUSE_RESUME);
        for (let n = 0; n < RESUME_PICTURES && ground(p.core) !== 'ride'; n += 1) p.picture(1);
        expect(ground(p.core), 'read back: the ride goes on').toBe('ride');
        p.picture(1);
        expect(p.stick.pointer, 'read back: the finger that waited has the stick, by the stick\'s own `anew`').toBe(T1);
        p.move(T1, p.leant);
        pictures(p, LEANS);
        p.up(T1);
        pictures(p, AFTER);
      });
      expect(today.rode(), RODE).toBeGreaterThan(0);
      expect(given(wired), SAME).toEqual(given(today));
      expect(wired.stick.pointer, 'the finger is up: no thumb is on the stick').toBeNull();
    }, TEST_MS);
  });

  describe('THE SETTING OFF RIDES AS TODAY, the held input let go (a focus lost; exact rules l.195, I6)', () => {
    it('the thumb leans, the page lets go, and the finger still down is no one: the knight stands, as today', () => {
      const { today, wired } = both(OFF, mode, (p) => {
        p.down(T1, p.low);
        p.picture(1);
        p.move(T1, p.leant);
        pictures(p, AFTER);
        p.letGo();
        p.move(T1, p.low);
        p.move(T1, p.leant);
        pictures(p, AFTER);
        p.up(T1);
        pictures(p, AFTER);
      });
      expect(today.rode(), RODE).toBeGreaterThan(0);
      expect(wired.stick.pointer, 'no thumb is on the stick').toBeNull();
      expect(given(wired), SAME).toEqual(given(today));
    }, TEST_MS);
  });

  describe('TERM (a): the thumbs are told their step at the head of the reading, before the stick\'s steer is told', () => {
    it('a thumb that lands and leans between two pictures steers from the first step after it, as today', () => {
      const { today, wired } = both(OFF, mode, (p) => {
        p.down(T1, p.low);
        p.move(T1, p.leant);
        pictures(p, LEANS);
      });
      expect(today.rode(), RODE).toBeGreaterThan(0);
      expect(wired.stick.steer(), 'the way the finger went since it landed is the stick\'s').toEqual(today.stick.steer());
      expect(given(wired), SAME).toEqual(given(today));
    }, TEST_MS);
  });

  describe('TERM (b): the rests told at a touch\'s own event stay at the event', () => {
    it('a low landing while no thumb rides tells a rest in its event, once; no other landing tells one', () => {
      const { today, wired } = both(OFF, mode, (p) => {
        p.down(T1, p.low);
        p.down(T2, p.lowRight);
        p.down(T3, p.high);
        p.picture(1);
        p.down(T4, p.lowRight);
      });
      expect(told(today, 'down'), 'read back: the page of today tells one rest, at the first low landing').toEqual([REST]);
      expect(told(wired, 'down'), 'the wire tells the rests of the landings as the page of today').toEqual(told(today, 'down'));
    }, TEST_MS);

    it('the lift of the riding thumb tells a rest in its event; the lift of another touch tells nothing', () => {
      const { today, wired } = both(OFF, mode, (p) => {
        p.down(T1, p.low);
        p.picture(1);
        p.move(T1, p.leant);
        pictures(p, AFTER);
        p.down(T2, p.high);
        p.picture(1);
        p.up(T2);
        p.up(T1);
      });
      expect(told(today, 'up'), 'read back: the page of today tells one rest, at the lift of the stick\'s thumb').toEqual([REST]);
      expect(told(wired, 'up'), 'the wire tells the rests of the lifts as the page of today').toEqual(told(today, 'up'));
      pictures(today, AFTER);
      pictures(wired, AFTER);
      expect(given(wired), SAME).toEqual(given(today));
    }, TEST_MS);

    it('a tap in the low part, down and up inside one picture: a rest is told at its landing, and the rules are given what today gives', () => {
      const { today, wired } = both(OFF, mode, (p) => {
        p.down(T1, p.low);
        p.move(T1, p.leant);
        p.up(T1);
        pictures(p, AFTER);
      });
      expect(told(today, 'down'), 'read back: the page of today tells a rest at the landing').toEqual([REST]);
      expect(told(wired, 'down'), 'the wire tells it there too').toEqual([REST]);
      expect(wired.stick.pointer, 'the finger is up: no thumb is on the stick').toBeNull();
      expect(given(wired), SAME).toEqual(given(today));
    }, TEST_MS);

    it('after Controller lost is put away the core waits for a rest: a low landing ends the wait in its own event, before any reading', () => {
      const { today, wired } = both(OFF, mode, (p) => {
        // The controller steers, rests and goes (src/app/game.ts `pollPad`: the page tells the core it is lost).
        p.core.setRideDevice('controller');
        p.core.steer(1, 0);
        pictures(p, AFTER);
        p.core.steer(REST.x, REST.y);
        p.picture(1);
        p.core.setControllerLost(true);
        for (let n = 0; n < PROMPT_STEPS && p.core.screen().id !== LOST; n += 1) p.core.step();
        expect(p.core.screen().id, 'read back: Controller lost stands').toBe(LOST);
        p.core.act(LOST_RESUME);
        expect(p.core.screen().id, 'read back: the prompt is put away').not.toBe(LOST);
        expect(p.core.steerWaits(), 'read back: the core waits for a rest').toBe(true);
        p.down(T1, p.low);
      });
      expect(today.core.steerWaits(), 'read back: on the page of today the landing ends the wait').toBe(false);
      expect(wired.core.steerWaits(), 'the landing ends the wait, with no reading between').toBe(false);
    }, TEST_MS);
  });

  describe('TERM (c) and the lead\'s pick P1: a picture is a step of the thumbs, the picture that steps nothing too', () => {
    it.each([null, 0])('a thumb that landed has the stick in the next picture, which runs %s steps: the ring stands where it stands today', (steps) => {
      const { today, wired } = both(OFF, mode, (p) => {
        p.down(T1, p.lowRight);
        p.picture(steps);
      });
      expect(today.stick.pointer, 'read back: on the page of today the stick is the thumb\'s').toBe(T1);
      expect(wired.stick.pointer, 'the stick is the thumb\'s in that picture').toBe(T1);
      expect(wired.stick.middle(), 'and its middle lies where it lies today').toEqual(today.stick.middle());
    }, TEST_MS);

    it.each([null, 0, 1, SEVERAL])('on: two thumbs land low within one picture, the right one first: the left one rides, the other aims (the picture runs %s steps)', (steps) => {
      const wired = page('wired', ON, mode);
      wired.down(T1, wired.lowRight);
      wired.down(T2, wired.low);
      wired.picture(steps);
      expect(wired.thumbs.rides(), 'rule 4: the left one rides').toBe(T2);
      expect(wired.thumbs.aims(), 'the other aims').toBe(T1);
    }, TEST_MS);

    it.each([null, 0, 1, SEVERAL])('on: the same two, a picture of %s steps between their landings: the one that landed first rides, the later aims', (steps) => {
      const wired = page('wired', ON, mode);
      wired.down(T1, wired.lowRight);
      wired.picture(steps);
      wired.down(T2, wired.low);
      wired.picture(steps);
      expect(wired.thumbs.rides(), 'the first to land rides: they did not land together').toBe(T1);
      expect(wired.thumbs.aims(), 'the later one aims').toBe(T2);
    }, TEST_MS);

    it('off: two thumbs land low within one picture: the first is the stick and none aims', () => {
      const wired = page('wired', OFF, mode);
      wired.down(T1, wired.lowRight);
      wired.down(T2, wired.low);
      wired.picture(null);
      expect(wired.thumbs.rides(), 'the first to land is the stick').toBe(T1);
      expect(wired.thumbs.aims()).toBeNull();
    }, TEST_MS);

    it('on: no finger is held any more (the page\'s `letGo`): none rides and none aims, and a touch that lands after is new', () => {
      const wired = page('wired', ON, mode);
      wired.down(T1, wired.low);
      wired.down(T2, wired.high);
      wired.picture(1);
      expect(wired.thumbs.rides(), 'the wire settled them: one rides').toBe(T1);
      expect(wired.thumbs.aims(), 'and one aims').toBe(T2);
      wired.letGo();
      expect(wired.thumbs.rides(), 'let go: none rides').toBeNull();
      expect(wired.thumbs.aims(), 'let go: none aims').toBeNull();
      wired.down(T3, wired.low);
      wired.picture(1);
      expect(wired.thumbs.rides(), 'a touch that lands after rides').toBe(T3);
    }, TEST_MS);
  });

  describe('A TOUCH ON A DIMMED CONTROL NEVER AIMS AND MAY RIDE AS TODAY, through the wire (the lead\'s pr508 (1); rule 3 of paper 064)', () => {
    it('on: a thumb rides, a touch lands on a dimmed control and one on the field after it: the wire tells the thumbs which is which, and the later one aims', () => {
      const { today, wired } = both(ON, mode, (p) => {
        p.down(T1, p.low);
        p.picture(1);
        p.downDimmed(T2, p.high);
        p.picture(1);
        p.move(T2, { x: p.high.x + p.stick.reach(), y: p.high.y });
        p.picture(1);
        p.down(T3, { x: p.high.x, y: p.high.y + p.stick.reach() });
        p.picture(1);
        p.move(T1, p.leant);
        pictures(p, LEANS);
      });
      expect(today.rode(), RODE).toBeGreaterThan(0);
      expect(wired.thumbs.aims(), 'the touch on the field aims; the one on the dimmed control never did').toBe(T3);
      expect(wired.thumbs.rides(), 'the thumb rides').toBe(T1);
      expect(given(wired), SAME).toEqual(given(today));
    }, TEST_MS);
  });
});

describe('the thumbs are told that a touch landed on a dimmed control (src/app/inputs/touch.ts `Thumbs.lands`, its fifth word; the lead\'s pr508 (1))', () => {
  /** The thumbs of a page on the ride, the setting on, told by this test itself: no page and no wire between. */
  const thumbsOn = () => {
    const p = page('today', ON, FIXED);
    return { p, thumbs: p.thumbs, h: p.core.window().height };
  };
  const NEVER = 'a touch on a dimmed control never aims';

  it('on: a thumb rides; a touch lands on a dimmed control above the low part and moves a reach: it never aims; a touch on the field after it aims', () => {
    const { p, thumbs, h } = thumbsOn();
    thumbs.lands(T1, p.low.x, p.low.y, h);
    thumbs.step(p.low);
    expect(thumbs.rides(), 'read back: the thumb rides').toBe(T1);
    thumbs.lands(T2, p.high.x, p.high.y, h, true);
    thumbs.step(p.low);
    thumbs.moves(T2, p.high.x + p.stick.reach(), p.high.y);
    thumbs.step(p.low);
    expect(thumbs.aims(), NEVER).toBeNull();
    thumbs.lands(T3, p.high.x, p.high.y + p.stick.reach(), h);
    thumbs.step(p.low);
    expect(thumbs.aims(), 'a touch on the field aims, the one on the dimmed control still down').toBe(T3);
  }, TEST_MS);

  it('on: a touch on a dimmed control and then one on the field lie before the riding thumb lands: at that step the one on the field is the aim thumb', () => {
    const { p, thumbs, h } = thumbsOn();
    thumbs.lands(T2, p.high.x, p.high.y, h, true);
    thumbs.step(p.low);
    thumbs.lands(T3, p.high.x, p.high.y + p.stick.reach(), h);
    thumbs.step(p.low);
    expect(thumbs.rides(), 'read back: none rides yet').toBeNull();
    thumbs.lands(T1, p.low.x, p.low.y, h);
    thumbs.step(p.low);
    expect(thumbs.rides(), 'read back: the thumb rides').toBe(T1);
    expect(thumbs.aims(), 'of the touches laid before, the first on the field aims: the one on the dimmed control is passed over').toBe(T3);
  }, TEST_MS);

  it('on: a touch on a dimmed control in the low part rides as today; a second such touch never aims', () => {
    const { p, thumbs, h } = thumbsOn();
    thumbs.lands(T1, p.low.x, p.low.y, h, true);
    thumbs.step(p.low);
    expect(thumbs.rides(), 'it may ride, as today').toBe(T1);
    thumbs.lands(T2, p.lowRight.x, p.lowRight.y, h, true);
    thumbs.step(p.low);
    thumbs.moves(T2, p.lowRight.x, p.lowRight.y - p.stick.reach());
    thumbs.step(p.low);
    expect(thumbs.aims(), NEVER).toBeNull();
    expect(thumbs.rides(), 'the first rides on').toBe(T1);
  }, TEST_MS);
});

describe('the page calls the wire (src/app/game.ts, by its text; the built page is a ride of its own)', () => {
  const PAGE = readFileSync(new URL('../../src/app/game.ts', import.meta.url), 'utf8');
  /** These two siblings close at their own indentation. No comment or neighbouring function can supply a call. */
  const code = PAGE.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '').split('\n');
  const scope = (name: 'steerAll' | 'tellFace') => {
    const head = '  function ' + name + '(fresh = true): void {';
    const declaration = new RegExp('^\\s*function\\s+' + name + '\\b');
    expect(code.filter((line) => declaration.test(line)), name).toEqual([head]);
    const at = code.indexOf(head);
    const lines = code.slice(at + 1);
    const end = lines.findIndex((line) => line.trim() !== '' && !line.startsWith('    '));
    expect(lines[end], name).toBe('  }');
    const text = lines.slice(0, end).filter((line) => line.trim() !== '').join('\n');
    expect(text, name).not.toBe('');
    return { at, text };
  };
  const fields = (text: string, name: 'held' | 'facts') => {
    const prefix = '    const ' + name + ' = ';
    const rows = text.split('\n').filter((line) => line.startsWith(prefix));
    expect(rows, name).toHaveLength(1);
    const entries = rows[0]?.slice(prefix.length).match(/^\{ ([^{};]+) \};$/)?.[1]?.split(', ') ?? [];
    const keys = entries.map((entry) => entry.split(':')[0]);
    expect(new Set(keys).size, name).toBe(entries.length);
    expect(entries.some((entry) => entry.startsWith('...')), name).toBe(false);
    return entries;
  };
  const calls = (text: string) => text.match(/\b(?:turnSeen|thumbWire\.read|pollPad|voice\.step|steerAll|tellFace)\s*\(/g);
  const READ = 'thumbWire.read();';
  const NOT_READ = 'the page reads the thumbs (`thumbWire.read()`) here';

  it('TERM (a): `steerAll` reads the thumbs before the stick\'s steer is told and before a thumb on the stick is asked', () => {
    const all = scope('steerAll').text;
    expect(all, 'read back: `steerAll` stands in the page and tells the stick\'s steer').toMatch(/^    steerFromTouch\(\);$/m);
    expect(fields(all, 'held'), 'read back: `steerAll` asks whether a thumb is on the stick').toContain('thumb: stick.pointer !== null');
    expect(all, NOT_READ).toContain(READ);
    expect(all.indexOf(READ), 'before the stick\'s steer is told').toBeLessThan(all.indexOf('steerFromTouch();'));
    expect(all.indexOf(READ), 'before a thumb on the stick is asked').toBeLessThan(all.indexOf('const held = {'));
    // The first live step tells the same picture over: no second settling of the thumbs or poll of the pad.
    const steps = code.filter((line) => /^\s*core\.onStep\s*=/.test(line));
    expect(steps).toHaveLength(1);
    const head = steps[0]!;
    const body = code.slice(code.indexOf(head) + 1);
    const end = body.findIndex(line => line.trim() !== '' && !line.startsWith('    '));
    expect(body[end], 'the callback ends before its next sibling').toBe('  };');
    const step = [head, ...body.slice(0, end + 1)].join('\n');
    expect(step).toContain('if (firstLive.owed(ground(), core.turnsLaid(), stopStands())) steerAll(false);');
    expect(calls(step)).toEqual(['steerAll(']);
    // Execute the whole callback, not a copy of its guard. Only the first
    // unobstructed return from hand to ride may reuse the picture's input.
    const firstLive = new FirstLiveStep();
    const tells: boolean[] = [];
    let stopped = false;
    const quiet = () => {};
    const host = {
      firstLive, ground: () => 'ride', stopStands: () => stopped, steerAll: (fresh: boolean) => tells.push(fresh),
      core: { turnsLaid: () => 0, store: { setting: quiet } }, retireAnswer: quiet, tellCalm: quiet,
      scene: { tick: quiet }, fetches: { stepped: () => false }, rumble: quiet, RUMBLE_SETTING: '',
      flagWords, navigator: {}, tellingUsed: quiet, thumbReturn: null,
    };
    const tick = new Function(...Object.keys(host), `"use strict";\n${step}\nreturn core.onStep;`)(...Object.values(host));
    firstLive.head('hand');
    firstLive.frame(() => {
      stopped = true;
      tick();
      stopped = false;
      tick();
      expect(tells).toEqual([]);
    });
    firstLive.head('hand');
    firstLive.frame(() => {
      tick();
      expect(tells).toEqual([false]);
      tick();
      expect(tells).toEqual([false]);
    });
    expect(calls(all)).toEqual(['turnSeen(', 'thumbWire.read(', 'pollPad(', 'tellFace(']);
    expect(all).toMatch(/^    if \(fresh\) \{\s+turnSeen\(\);\s+thumbWire\.read\(\);\s+\}/);
    expect(all).toMatch(/^    if \(fresh\) pollPad\(\);$/m);
    expect(all.endsWith('\n    tellFace(fresh);')).toBe(true);
  });

  it('TERM (c): the picture that steps nothing reads the thumbs too', () => {
    const idle = PAGE.split('\n').find((line) => line.trimStart().startsWith('idle: () =>'));
    expect(idle, 'read back: the page says what a picture does that steps nothing').toBeDefined();
    expect(idle, NOT_READ).toContain(READ);
  });

  it('TERM (b): the touches are told to the wire in their own events, and the page begins the stick no more itself', () => {
    for (const call of ['thumbWire.landed(', 'thumbWire.moved(', 'thumbWire.lifted(', 'thumbWire.letGo(']) expect(PAGE, `the page calls ${call}`).toContain(call);
    expect(PAGE, 'the stick is begun by the thumbs alone, at their step').not.toContain('stick.begin(');
  });

  it('the thumb in the teller of the face: the page gives the teller what the aim thumb tells, and the knight\'s own side', () => {
    const { at, text: tells } = scope('tellFace');
    expect(at, 'read back: `tellFace` stands in the page, before `steerAll`').toBeLessThan(scope('steerAll').at);
    const facts = fields(tells, 'facts');
    expect(facts, 'the aim thumb\'s direction').toContain('thumb: thumbs.aim()');
    expect(facts, 'the knight\'s own side').toContain('facing: state.rider.facing');
    expect(tells).toContain('\n    const way = faceBearing(facts);\n    const side = faceTold(facts);');
    expect(calls(tells)).toEqual(['voice.step(']);
    expect(tells).toMatch(/^    const tells = fresh \? voice\.step\(\{/m);
  });

  it('the lead\'s pr508 (1): the page tells the wire whether a control lay under the finger (a dimmed one: a live one took its press before)', () => {
    expect(PAGE, 'read back: the page still finds what lies under a finger, a dimmed control too').toContain('hit ?? controlAt(p, true);');
    expect(PAGE, 'the landing told to the wire bears `under !== null`').toMatch(/thumbWire\.landed\([^;]*,\s*under !== null\);/);
  });
});
