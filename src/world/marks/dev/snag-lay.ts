// The Briar Snag, for the marks' dev page of a pack (dev/pack-state.ts, `lay: 'snag'`): the sheet of the
// three keys of its harmless fade (the mapper's row O1883; numbers.ts, FADE; the lead's order of Dec 5, 2026,
// 3:56 AM MT: a mark is built "red first on a dev lay that hands the word by hand, a sheet each ... TO ME
// FIRST").
//
// The snag is laid as the land rule lays it (src/sim/enemies/landrule.ts, leaveSnag): a hazard of the
// enemies that slows and hurts nobody, a disk of the card's radius in its tell and then live, its printed
// footprint the patch on its own disk from the tick it is laid, cut by the walls' key. Its radius and its
// times are read by the calls the rule reads them by (snagRadius, snagTimes), its slow by the setting's
// name, its Recovery (the fade) from the land rules' view of the data as the scene reads it
// (src/scenes/level/patch-fades.ts of his row O1898). No carrier stands here (ownerId -1), no cap is counted
// and no site rests: the page shows the mark alone.
//
// A dev tool: no file of the game reads it. It types no number of the game.
import { landRuleAttack, settingNumber, views } from '../../../data/index';
import type { LandRuleAttackCard } from '../../../data/index';
import { addHazard, ticksOf } from '../../../sim/contract/index';
import type { Hazard, State, Vec } from '../../../sim/contract/index';
import { SNAG, SNAG_RULE, snagRadius, snagTimes } from '../../../sim/enemies/landrule';
import { NEUTRAL_CLASS } from '../../../sim/enemies/reads';

export interface SnagCard { name: string; heading: string; radiusL: number; tellTicks: number; liveTicks: number; fadeTicks: number; share: number; hz: number }

/** The card as the data holds it. */
export function snagCard(): SnagCard {
  const heading = (views.landRuleAttacks.order as readonly string[]).find((c) => c.split(',')[0]!.trim() === SNAG_RULE);
  if (heading === undefined) throw new Error(`The land rules hold no card "${SNAG_RULE}"`);
  const recovery = landRuleAttack(heading as LandRuleAttackCard).numbers.recovery_s;
  if (recovery === undefined) throw new Error(`The card "${heading}" names no Recovery in the data`);
  const times = snagTimes();
  return {
    name: SNAG_RULE, heading, radiusL: snagRadius(),
    tellTicks: ticksOf(times.tell), liveTicks: ticksOf(times.live), fadeTicks: ticksOf(recovery),
    share: settingNumber('BriarSpeedShare'), hz: settingNumber('sim_step_hz'),
  };
}

/**
 * Lay a snag at `at` that the rules laid on the tick `born`, as it stands on the tick `tick`: in its tell to
 * `born` and the tell's ticks, then live for the live time's.
 */
export function laySnag(state: State, card: SnagCard, at: Vec, born: number, tick: number): Hazard {
  const liveAt = born + card.tellTicks;
  const shape = { kind: 'circle' as const, x: at.x, y: at.y, r: card.radiusL };
  return addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: card.name, class: NEUTRAL_CLASS, phase: tick >= liveAt ? 'live' : 'tell',
    shape, liveAt, endAt: liveAt + card.liveTicks, once: false, raw: 0,
    effect: 'slow', share: card.share, card: card.heading, clip: 'walls',
    mark: { kind: 'patch', shape: { ...shape }, from: born },
    own: { hand: SNAG, stays: true },
  });
}
