import '../ui/fit/limit-loop';
// THE DEAF MOMENT BY ITSELF (src/app/deaf-moment.ts; the keeper's row O1365; the ruling and the three PICKs are
// said in that file's head). No core and no ride: what the moment is told and what it answers, case by case.
// Through the core it is held by tests/app/deaf-moment-core.test.ts, red until the core's lines are laid.
// HELD: it begins only where a step opened a Pause that was owed and not asked for; it is bound in time (the
// lead's sa90 of Dec 11, 2026: TURNED from one press long), counted from the picture after the one that opened
// it; it is deaf to a finger's landing in the stick's zone alone; it is gone with its Pause; what a step was told is
// forgotten with the step; the zone is the stick's own, in every window of config/showcase.json.
// No number of the game is typed: the zone's top is read of src/app/inputs/touch.ts.
import { describe, expect, it } from 'vitest';
import { deafMoment, inStickZone, type DeafMoment, type Place } from '../../src/app/deaf-moment';
import { stickZoneTop } from '../../src/app/inputs/touch';
import { READS_FILES_MS } from '../ui/fit/patience';
import { HALVES, WINDOWS } from './hand-head';
import { windowOf } from './helpers';

/** A window's height of the bed: the first window of config/showcase.json. */
const HEIGHT = windowOf(WINDOWS[0]!).height;
/** A finger's place in the stick's zone, and one above it. */
const IN: Place = { x: HEIGHT / HALVES, y: (stickZoneTop(HEIGHT) + HEIGHT) / HALVES };
const OUT: Place = { x: HEIGHT / HALVES, y: stickZoneTop(HEIGHT) / HALVES };
/** A press with no finger's place: a key, a button of the controller, the mouse. */
const KEY = undefined;
const STANDS = true, NONE = false;
/** The moment's length on this bed and a picture of it: no number of the game, the window's height serves as a length of time. */
const LENGTH = HEIGHT;
const PICTURE = LENGTH / HALVES;
/** One picture's time told to the moment. */
const pictured = (m: DeafMoment): void => m.pictured(PICTURE, LENGTH);
/** A step that opened a Pause; one under a Pause that stands; one that ended it; one of a ride that runs. */
const opened = (m: DeafMoment): void => m.stepped(NONE, STANDS);
const under = (m: DeafMoment): void => m.stepped(STANDS, STANDS);
const ended = (m: DeafMoment): void => m.stepped(STANDS, NONE);
const ran = (m: DeafMoment): void => m.stepped(NONE, NONE);
/** A moment that stands: a Pause the page laid on a ride, just opened. */
function standing(): DeafMoment {
  const m = deafMoment();
  m.owed();
  opened(m);
  expect(m.deaf()).toBe(true);
  return m;
}

describe('the deaf moment', () => {
  it('the bed bites: the two places lie on either side of the zone\'s top, and a moment told nothing hears everything', () => {
    expect(inStickZone(IN, HEIGHT)).toBe(true);
    expect(inStickZone(OUT, HEIGHT)).toBe(false);
    const m = deafMoment();
    expect(m.deaf()).toBe(false);
    expect(m.hears(IN, HEIGHT, STANDS)).toBe(true);
  }, READS_FILES_MS);

  it('TURNED (sa90): a Pause the page laid on the ride: every landing in the stick\'s zone is dropped until the length has passed after its first picture; then the first is heard', () => {
    const m = standing();
    expect(m.hears(IN, HEIGHT, STANDS)).toBe(false);
    expect(m.hears(IN, HEIGHT, STANDS)).toBe(false);
    // The picture after the one that opened the Pause: the first picture is drawn, nothing is counted yet.
    pictured(m);
    expect(m.hears(IN, HEIGHT, STANDS)).toBe(false);
    pictured(m);
    expect(m.deaf(), 'half the length after the first picture').toBe(true);
    expect(m.hears(IN, HEIGHT, STANDS)).toBe(false);
    pictured(m);
    expect(m.deaf(), 'the length after the first picture').toBe(false);
    expect(m.hears(IN, HEIGHT, STANDS)).toBe(true);
  }, READS_FILES_MS);

  it('TURNED (sa90): it stands through the steps under its Pause, and no step ends it: the pictures\' time alone does', () => {
    const m = standing();
    under(m);
    under(m);
    expect(m.deaf()).toBe(true);
    expect(m.hears(IN, HEIGHT, STANDS)).toBe(false);
    pictured(m);
    pictured(m);
    pictured(m);
    expect(m.deaf()).toBe(false);
  }, READS_FILES_MS);

  it('TURNED (sa90): a key, a button of the controller and the mouse are heard at once and end nothing', () => {
    const m = standing();
    expect(m.hears(KEY, HEIGHT, STANDS)).toBe(true);
    expect(m.deaf()).toBe(true);
    expect(m.hears(IN, HEIGHT, STANDS)).toBe(false);
  }, READS_FILES_MS);

  it('TURNED (sa90): a finger outside the stick\'s zone is heard at once and ends nothing', () => {
    const m = standing();
    expect(m.hears(OUT, HEIGHT, STANDS)).toBe(true);
    expect(m.deaf()).toBe(true);
    expect(m.hears(IN, HEIGHT, STANDS)).toBe(false);
  }, READS_FILES_MS);

  it('the time of a moment that does not stand is counted for nothing: a Pause laid later is deaf for its whole length', () => {
    const m = deafMoment();
    pictured(m);
    pictured(m);
    pictured(m);
    m.owed();
    opened(m);
    pictured(m);
    pictured(m);
    expect(m.deaf()).toBe(true);
    ended(m);
    m.owed();
    opened(m);
    pictured(m);
    pictured(m);
    expect(m.deaf(), 'the second Pause counts its own time').toBe(true);
    pictured(m);
    expect(m.deaf()).toBe(false);
  }, READS_FILES_MS);

  it('the Pause the player asked for is not deaf, though the page told one of its own in the same step', () => {
    const own = deafMoment();
    own.asked();
    opened(own);
    expect(own.deaf()).toBe(false);
    expect(own.hears(IN, HEIGHT, STANDS)).toBe(true);
    const both = deafMoment();
    both.owed();
    both.asked();
    opened(both);
    expect(both.deaf()).toBe(false);
    const turned = deafMoment();
    turned.asked();
    turned.owed();
    opened(turned);
    expect(turned.deaf()).toBe(false);
  }, READS_FILES_MS);

  it('a Pause nobody told of (a page gone out of sight, a profile taken over) is not deaf', () => {
    const m = deafMoment();
    opened(m);
    expect(m.deaf()).toBe(false);
    expect(m.hears(IN, HEIGHT, STANDS)).toBe(true);
  }, READS_FILES_MS);

  it('what a step was told is forgotten with the step: a Pause owed that did not open leaves a later Pause as it is', () => {
    const m = deafMoment();
    m.owed();
    ran(m);
    expect(m.deaf()).toBe(false);
    opened(m);
    expect(m.deaf()).toBe(false);
    const asks = deafMoment();
    asks.asked();
    ran(asks);
    asks.owed();
    opened(asks);
    expect(asks.deaf(), 'an asking of an earlier step does not cover a later Pause of the page').toBe(true);
  }, READS_FILES_MS);

  it('a Pause owed under a Pause that stands begins nothing', () => {
    const m = deafMoment();
    m.asked();
    opened(m);
    m.owed();
    under(m);
    expect(m.deaf()).toBe(false);
  }, READS_FILES_MS);

  it('it is gone with its Pause, and each such Pause has its own', () => {
    const m = standing();
    ended(m);
    expect(m.deaf()).toBe(false);
    m.asked();
    opened(m);
    expect(m.hears(IN, HEIGHT, STANDS)).toBe(true);
    ended(m);
    m.owed();
    opened(m);
    expect(m.deaf()).toBe(true);
    expect(m.hears(IN, HEIGHT, STANDS)).toBe(false);
  }, READS_FILES_MS);

  it('TURNED (sa90): where no Pause stands as the press comes the press is heard', () => {
    const m = standing();
    expect(m.hears(IN, HEIGHT, NONE)).toBe(true);
  }, READS_FILES_MS);

  it('the zone is the stick\'s own in every window: its top is in, as the page begins the stick there, and the window\'s top is out', () => {
    expect(WINDOWS.length).toBeGreaterThan([0].length);
    for (const name of WINDOWS) {
      const { width, height } = windowOf(name);
      const top = stickZoneTop(height);
      expect(top, name).toBeGreaterThan([].length);
      expect(top, name).toBeLessThan(height);
      expect(inStickZone({ x: width / HALVES, y: top }, height), `${name}: the zone's top`).toBe(true);
      expect(inStickZone({ x: width / HALVES, y: height }, height), `${name}: the window's foot`).toBe(true);
      expect(inStickZone({ x: width / HALVES, y: top / HALVES }, height), `${name}: above the zone`).toBe(false);
      expect(inStickZone({ x: width / HALVES, y: [].length }, height), `${name}: the window's top`).toBe(false);
    }
  }, READS_FILES_MS);
});
