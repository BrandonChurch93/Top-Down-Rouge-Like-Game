// O2998: the Solar Standard's cooldown when the Sun-Priestess is held (a Freeze) inside her Strike.
// game-plan/ENEMIES-elites.md l.272: "`Cooldown` 7.50 s after zone expires". l.275: the staff is driven in on
// the Strike's first tick, "anchoring a fixed ground aura zone (radius 3.20 L) for `SolarStandardDuration`
// 5.00 s". l.20: a Freeze "pauses the elite, all its clocks, and its marks in place until thaw".
// The zone is the staff's and not a clock of the body: it runs on while she is held and keeps its end (held
// by ./sun-priestess.test.ts, "a held Priestess's zone keeps its end"). So a hold that begins and ends before
// the zone expires holds no tick of the cooldown, which has not begun: the card is free again the card's own
// cooldown after the tick the zone expires, held or not. The row's owner names the place (STATED, his mail to
// the keeper): the cooldown is counted from the Strike's first tick and the zone's stay, and a hold inside
// that Strike moves the first tick, so the card comes free later than the plan's figure by the hold's length.
// No number is typed: every time is the card's own, read by its key from src/data (eliteNumber); the length
// of the hold is the card's own Strike, as its neighbour test holds her.
import { describe, expect, it } from 'vitest';
import { start, stepWhile } from './bed';
import { tellOf } from './looks';
import type { Tell } from './looks';

/** The time limit of a test of this file, in milliseconds: a count of the test, of its own (it reads the data's cards in a bed, no ride of the loop). */
const LIMIT_MS = 60_000;
const HEADING = 'Solar Standard, Sun-Priestess';

/** The card begun and ridden to the first tick of its Strike: the staff is planted, the zone stands. */
function planted(): { t: Tell; at: number; until: number } {
  const t = tellOf(HEADING);
  const ring = t.circles('reach_L')[0]!;
  t.bed.step(ring.liveAt - t.tellAt);
  expect(t.bed.state.clock.tick).toBe(ring.liveAt);
  const zone = t.bed.bag().zone;
  expect(zone).not.toBeNull();
  // The zone stands for the card's own duration from the Strike's first tick (l.275).
  expect(zone!.until - ring.liveAt).toBe(t.bed.ctx.ticks(t.n('duration_s')));
  const at = t.bed.cards.findIndex((c) => c.heading === HEADING);
  expect(at).toBeGreaterThanOrEqual(0);
  return { t, at, until: zone!.until };
}

/** She is held for `wait` ticks from the next tick on, as the module holds a frozen body (./bed step). */
function hold(t: Tell, wait: number): void {
  t.bed.e.stunUntil = t.bed.state.clock.tick + 1 + wait;
  t.bed.step(wait);
  expect(t.bed.state.clock.tick).toBeLessThan(t.bed.e.stunUntil);
}

/** The card ridden to the tick its Recovery ends: nothing of it is in play, and its cooldown is written. */
function toEnd(t: Tell): void {
  stepWhile(t.bed, () => t.bed.bag().card >= 0, () => t.bed.step(), 'the end of the Solar Standard');
}

describe('O2998: Solar Standard, the cooldown counts from the tick the zone expires, held or not (ENEMIES-elites.md l.272)', () => {
  it('not held: the card is free again its own cooldown after the zone expires', () => {
    const { t, at, until } = planted();
    toEnd(t);
    expect(t.bed.state.clock.tick).toBeLessThan(until);
    expect(t.bed.bag().cds[at]! - until).toBe(t.bed.ctx.ticks(t.n('cooldown_s')));
  }, LIMIT_MS);

  it('held inside her Strike for the Strike\'s own length: the zone keeps its end, and the card is free again its own cooldown after the zone expires, no later', () => {
    const { t, at, until } = planted();
    const wait = t.bed.ctx.ticks(t.n('strike_s'));
    expect(wait).toBeGreaterThan(0);
    hold(t, wait);
    // The zone is the staff's: the hold has not moved its end.
    expect(t.bed.bag().zone!.until).toBe(until);
    toEnd(t);
    // The hold and the card are both over before the zone expires: no tick of the cooldown was held.
    expect(t.bed.state.clock.tick).toBeLessThan(until);
    expect(t.bed.state.clock.tick).toBeGreaterThanOrEqual(t.bed.e.stunUntil);
    expect(t.bed.bag().cds[at]! - until, 'ticks from the zone\'s end to the card free again').toBe(t.bed.ctx.ticks(t.n('cooldown_s')));
  }, LIMIT_MS);

  it('held inside her Recovery for the Strike\'s own length: the same', () => {
    const { t, at, until } = planted();
    t.bed.step(t.bed.ctx.ticks(t.n('strike_s')));
    const wait = t.bed.ctx.ticks(t.n('strike_s'));
    hold(t, wait);
    expect(t.bed.bag().zone!.until).toBe(until);
    toEnd(t);
    expect(t.bed.state.clock.tick).toBeLessThan(until);
    expect(t.bed.bag().cds[at]! - until, 'ticks from the zone\'s end to the card free again').toBe(t.bed.ctx.ticks(t.n('cooldown_s')));
  }, LIMIT_MS);

  // THE SECOND CAST (the keeper's row O4309, a lack found Dec 15, 2026 MT under a turn of play.ts in scratch:
  // the three cases above each make one cast on a fresh bed, so none saw whether a later cast writes anew the
  // end its cooldown is counted from). l.272 speaks of the zone of the cast: "`Cooldown` 7.50 s after zone
  // expires". The card is begun again by the bed's own `start` on the tick its cooldown ends.
  it('cast again on the tick it is free: the card is free again its own cooldown after the second zone expires', () => {
    const { t, at, until } = planted();
    toEnd(t);
    const free = t.bed.bag().cds[at]!;
    // To the tick before the card is free again: the first zone is over and gone, no card is under way.
    t.bed.step(free - 1 - t.bed.state.clock.tick);
    expect(t.bed.state.clock.tick).toBeGreaterThanOrEqual(until);
    expect(t.bed.bag().zone, 'the first zone is gone').toBeNull();
    expect(t.bed.bag().card, 'no card under way').toBeLessThan(0);
    start(t.bed, HEADING);
    expect(t.bed.state.clock.tick, 'the second cast begins on the tick the card is free').toBe(free);
    stepWhile(t.bed, () => t.bed.bag().zone === null, () => t.bed.step(), 'the second staff planted');
    const second = t.bed.bag().zone!.until;
    // The second zone stands for the card's own duration from its own Strike's first tick (l.275).
    expect(second - t.bed.state.clock.tick).toBe(t.bed.ctx.ticks(t.n('duration_s')));
    expect(second).toBeGreaterThan(until);
    toEnd(t);
    expect(t.bed.state.clock.tick).toBeLessThan(second);
    expect(t.bed.bag().cds[at]! - second, 'ticks from the second zone\'s end to the card free again').toBe(t.bed.ctx.ticks(t.n('cooldown_s')));
  }, LIMIT_MS);
});
