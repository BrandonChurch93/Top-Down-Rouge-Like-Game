// THE RUNNER'S KNIVES ON THEIR LEG FROM THE HAND TO THE ROOT (kit/REQUESTS.md R161: "The scene lists a burst of
// the look `flick_leg`", "the hand at his place on the leg's first tick"; the effects' painter's file
// src/world/effects/strays.ts, StrayItem, has what the item says: id the fight's, x and y the hand's point on the
// leg's first tick (kept), x2 and y2 the root, size the knife's half breadth, t the share of the leg spent).
//
// THE READINGS OF fight.own, each by name, under the role's own key (src/sim/boss/runner.ts, RUNNER_KEY), with the
// boss roles' builder's yes of Dec 10, 2026, 11:41 PM MT (his J2): `attack` (the word flick), `phase` (the word
// tell), `until` (the tell's last tick, read while the phase is tell), `knives[0].x0` and `knives[0].y0` (the
// root, one point for every knife of the fan). His three guards are kept: no bag before the role's first step;
// the knives are read while the phase is tell alone; where another attack takes the flick's place there is no
// leg. The scene writes nothing there. tests/scenes/level/flick-leg.test.ts holds the names against runnerOwn.
//
// HOW LONG THE LEG IS LISTED is the painter's count (src/world/effects/index.ts, flickLegTicks: "the last ticks
// of the tell"). The knife's breadth is the card's own, read by name from src/data. No number is typed here.
import { kitCardNumber } from '../../data/index';
import { RUNNER_KEY } from '../../sim/boss/runner';
import type { BossFight, Json } from '../../sim/contract/index';
import { flickLegTicks } from '../../world/effects/index';

/** The kind and the look the item is listed under (src/world/effects/strays.ts, STRAY_KIND and STRAY_LOOKS). */
export const FLICK_LEG_KIND = 'burst';
export const FLICK_LEG_LOOK = 'flick_leg';

/** The names read of the Runner's bag, and the two words (src/sim/boss/runner.ts, RunnerOwn, RunnerAttack, RunnerPhase). */
export const RUNNER_NAMES = { attack: 'attack', phase: 'phase', until: 'until', knives: 'knives', x: 'x0', y: 'y0' } as const;
export const RUNNER_FLICK = 'flick';
export const RUNNER_TELL = 'tell';

type Bag = { [name: string]: Json | undefined };
const bagOf = (value: Json | undefined): Bag | null => (value !== undefined && value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Bag) : null);

/** A Knife Flick in its tell: the tick of the release (the tell's last tick) and the root. */
export interface FlickTold { release: number; x: number; y: number }

/** The Knife Flick the fight tells now, or null: no fight, no bag, another attack, another phase, no knife. */
export function flickTold(fight: BossFight | null): FlickTold | null {
  if (fight === null) return null;
  const bag = bagOf(fight.own[RUNNER_KEY]);
  if (bag === null || bag[RUNNER_NAMES.attack] !== RUNNER_FLICK || bag[RUNNER_NAMES.phase] !== RUNNER_TELL) return null;
  const release = bag[RUNNER_NAMES.until];
  const knives = bag[RUNNER_NAMES.knives];
  if (typeof release !== 'number' || !Array.isArray(knives)) return null;
  const first = bagOf(knives[0]);
  if (first === null) return null;
  const x = first[RUNNER_NAMES.x];
  const y = first[RUNNER_NAMES.y];
  return typeof x === 'number' && typeof y === 'number' ? { release, x, y } : null;
}

/** The knife's half breadth: kit card R2, Tell, wide_L, halved (strays.ts, FlickLeg: "the knife's half breadth"). */
export function flickLegHalfWide(): number {
  return kitCardNumber('R2', 'Tell', 'wide_L') / 2;
}

/** One leg as the scene keeps it: the fight, the release tick, the leg's first tick, the hand (kept), the root. */
export interface Leg { fight: number; release: number; first: number; x: number; y: number; x2: number; y2: number }

/**
 * The leg of the flick told now. `tick` is asked on every tick of the rules, with the body's place.
 *
 * PICK 1: the leg is listed on the tell's last ticks, as many as the painter counts, and not on the tick of the
 * release, where the rules' own shot stands at the root; its share is 0 on its first tick and would be 1 on the
 * release. To undo: `shown`, the bound `now < release`.
 * PICK 2: a tell that ends early (the fight over, another attack) ends the leg on that tick. To undo: keep the
 * leg to its release in `tick`.
 * PICK 3: a leg first seen after its first tick (a scene made in the middle of a tell) takes the hand of the
 * tick it is first seen and the share of the rules' clock. To undo: list none then.
 */
export class FlickLegs {
  private leg: Leg | null = null;
  private ticks = 0;

  /** The ticks a leg is listed for (the painter's count, read once). */
  legTicks(): number {
    if (this.ticks === 0) this.ticks = Math.max(1, flickLegTicks());
    return this.ticks;
  }

  tick(fight: BossFight | null, now: number, hand: { x: number; y: number } | null): void {
    const told = flickTold(fight);
    if (told === null || fight === null || hand === null || now >= told.release) {
      this.leg = null;
      return;
    }
    const first = told.release - this.legTicks();
    if (now < first) {
      this.leg = null;
      return;
    }
    if (this.leg === null || this.leg.fight !== fight.fight || this.leg.release !== told.release) {
      this.leg = { fight: fight.fight, release: told.release, first, x: hand.x, y: hand.y, x2: told.x, y2: told.y };
    }
  }

  /** The leg to list at the rules' tick `now`, or null. */
  shown(now: number): Leg | null {
    const leg = this.leg;
    return leg !== null && now >= leg.first && now < leg.release ? leg : null;
  }

  reset(): void {
    this.leg = null;
  }
}
