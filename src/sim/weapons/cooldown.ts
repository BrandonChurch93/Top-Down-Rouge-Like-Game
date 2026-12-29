import { proseNumber } from '../../data/index';
import type { Derived, JsonObject, Slot, Tick } from '../contract/index';
import { ticksOf } from '../contract/ticks';
import { ANEW, animScale, periodS, row } from './frame';
import { weaponOf } from './registry';

interface Basis extends JsonObject { at: Tick; due: Tick; period: number }

function seconds(slot: Slot, d: Derived, star: boolean): number {
  const stat = star ? 'beam_cooldown_s'
    : slot.item === 'censer' || slot.item === 'cathedral_of_dawn' ? 'tick_s'
    : slot.item === 'iron_bulwark' ? 'pulse_s'
    : slot.item === 'the_wild_hunt' ? 'arrow_cooldown_s'
    : 'cooldown_s';
  return periodS({ d }, row({ ...weaponOf(slot.item), slot }, stat));
}

/** Move only the deadline. startAt still belongs to the swing, flight or wave
 * already on the field. A ready or unused weapon does not acquire a timer. */
function retime(now: Tick, before: Slot, oldStats: Derived, after: Slot, stats: Derived, star: boolean): void {
  const from = star ? before.own['star'] as JsonObject | undefined : before.own;
  const to = star ? after.own['star'] as JsonObject | undefined : after.own;
  const due = from?.['nextAt'];
  if (!from || !to || typeof due !== 'number') return;
  if (typeof from[ANEW] === 'number') {
    // A stored ride with a discarded live shape starts a fresh cycle on resume.
    // If its slot was replaced before play continued, pass that intent on.
    if (to !== from) { to[ANEW] = from[ANEW]; to['nextAt'] = due; }
    return;
  }
  if (due <= now) return;
  const period = seconds(after, stats, star);
  const ticks = ticksOf(period);
  // Multiple ranks, a relic and an evolution can land without a world step.
  // Apply one ceiling to the original remaining fraction, never to a rounded one.
  let basis = from['cooldownBasis'] as Basis | undefined;
  if (basis?.at !== now) {
    basis = { at: now, due, period: ticksOf(seconds(before, oldStats, star)) };
    if (to === from && basis.period === ticks) return;
  }
  to['cooldownBasis'] = basis;
  let next = now + Math.ceil((basis.due - now) * ticks / basis.period);
  if (after.item === 'greatsword' && after.form === 'evolved' && typeof to['startAt'] === 'number') {
    // A side cut cannot restart inside Crimson Oath's third cut.
    const scale = animScale(period, proseNumber('w_greatsword_cut3_end_s'));
    next = Math.max(next, to['startAt'] + ticksOf(proseNumber('w_greatsword_cut3_hit_to_s') * scale));
  }
  to['nextAt'] = next;
}

export function retimeCooldown(now: Tick, before: Slot, oldStats: Derived, after: Slot, stats: Derived): void {
  retime(now, before, oldStats, after, stats, false);
  // Only a Cathedral already on the field has a running star clock.
  if (before.item === 'cathedral_of_dawn' && after.item === before.item) {
    retime(now, before, oldStats, after, stats, true);
  }
}
