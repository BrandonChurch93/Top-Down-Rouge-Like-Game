// THE RIDE TO THE FOX'S DUST TRAIL (the dev page's foxRide, dev.ts; the still of fox-trail-still.mjs): the
// rule by which the ride stops, apart from the page, so that a test can ride it in every judged window
// (tests/scenes/level/dev-stills.test.ts). The sim is made by the caller (dev.ts makes the page's; the list of
// tests/sim/cards/outside-rides.list.ts names dev.ts): this file makes none and sets no state.
import type { Sim, SimEvent, State } from '../../../sim/index';
import { foxTrailOf } from '../fox-trail';
import { rideUntil } from './ride';

/** The window in px, the fewest places of the trail, the room to the window's edge in the Runner's radii, the most steps, the steps a second. */
export interface FoxAsk { width: number; height: number; places: number; edge: number; most: number; hz: number }
/** The ride as it ended: its sim, whether the trail was found, whether the WHOLE trail stood inside the window, why it stopped, its steps. */
export interface FoxFound { sim: Sim; found: boolean; whole: boolean; end: string; steps: number }

/** The px of one L in a window that shows a view, and a place of the ground in that window. */
export function foxPerL(state: State, ask: { width: number; height: number }): number {
  return Math.max(ask.width / state.view.w, ask.height / state.view.h);
}
export function foxOn(state: State, ask: { width: number; height: number }, x: number, y: number): { x: number; y: number } {
  const perL = foxPerL(state, ask);
  return { x: ask.width / 2 + (x - state.view.x) * perL, y: ask.height / 2 + (y - state.view.y) * perL };
}
const inside = (ask: FoxAsk, p: { x: number; y: number }, room: number): boolean => p.x >= room && p.x <= ask.width - room && p.y >= room && p.y <= ask.height - room;

/**
 * Ride a sim of the Fox's fight (made by `make`) to the first tick on which the Runner and the far end of his
 * trail, of `places` places or more, both stand inside the window with the room asked.
 */
export function foxRideOf(make: () => Sim, ask: FoxAsk, each: (state: State, events: readonly SimEvent[]) => void): FoxFound {
  const sim = make();
  const until = (state: State): boolean => {
    const fight = state.boss;
    const trail = foxTrailOf(fight);
    if (fight === null || trail === null || trail.length < ask.places) return false;
    const body = state.enemies.find((e) => e.id === fight.enemyId);
    if (!body) return false;
    const room = ask.edge * body.radius * foxPerL(state, ask);
    const far = trail[trail.length - 1]!;
    return inside(ask, foxOn(state, ask, body.pos.x, body.pos.y), room) && inside(ask, foxOn(state, ask, far.x, far.y), room);
  };
  const out = rideUntil(sim, ask.hz, ask.most, until, each);
  const found = out.end === 'reached';
  return { sim, found, whole: found, end: out.end, steps: out.steps };
}
