// Weapon 10, the Iron Bulwark (game-plan/BALANCE-weapons.md l.557 to l.601; timing l.133). Aim: Around the
// knight; a wave goes out on every pulse, and at once when the shield blocks. A wave grows round the knight
// over its hit span and hits each foe once, pushing it away; the evolved form (Aegis of the Last Keep) holds
// two charges and its wave Bleeds. Area scales the wave; attack speed shortens the pulse and the recharge; a
// crit rolls for each wave hit; the block itself is no damage.
//
// The block is `weapons.block` of the contract's revision 1: rider.hurt asks it after the safety windows
// and before armour (BALANCE-build.md l.41), through index.ts, which asks each carried weapon in slot order.
// `bulwarkBlock` below is this weapon's answer.
import { proseNumber } from '../../data/index';
import type { Ctx, Json, JsonObject, Slot, State, Tick, Vec } from '../contract/index';
import { addBleed, animScale, beat, cycle, foes, hit, inCircle, num, ownList, periodS, push, row, rowFlag, show, strikeProps } from './frame';
import type { Fire, WeaponDef } from './frame';
import { radial } from './shapes';

const ID = 'iron_bulwark';
const KEY = 'bulwark';

/** A placed wave follows the rider, but keeps its launch values even in Unbroken Charge. */
interface Wave extends JsonObject {
  at: Tick; hit: number[]; form: Slot['form']; from: number; span: number;
  radius: number; damage: number; gain: number; reach: number; bleeds: boolean;
}

interface RechargeBasis extends JsonObject { at: Tick; period: number; deadlines: number[] }

/** Bulwark ranks and Hourglass keep the fraction spent on each charge (BALANCE-build.md l.30).
 * Leave completed timers for recharging() to announce and never grant a charge here. */
export function retimeBulwarkRecharge(state: State, ctx: Ctx, previous: Fire['d'], previousRank?: number): void {
  const slot = state.build.weapons.find(s => s.item === ID);
  if (!slot || !Array.isArray(slot.own['recharge']) || !slot.own['recharge'].length) return;
  const f = fireOf(state, ctx, slot);
  // A chest may award several ranks without advancing the clock. Scale from
  // the pre-chest deadlines, not the rounded result of the preceding award.
  let basis = slot.own['rechargeBasis'] as RechargeBasis | undefined;
  if (basis?.at !== f.now) {
    const old = { ...f, d: previous, slot: { ...slot, rank: previousRank ?? slot.rank } };
    basis = { at: f.now, period: ctx.ticks(periodS(old, row(old, 'recharge_s'))), deadlines: ownList<number>(slot.own, 'recharge') };
    slot.own['rechargeBasis'] = basis;
  }
  const after = ctx.ticks(periodS(f, row(f, 'recharge_s')));
  const { period, deadlines } = basis;
  slot.own['recharge'] = deadlines.map(until =>
    until <= f.now ? until : f.now + Math.ceil((until - f.now) * after / period));
}

/** The ticks at which the spent charges are whole again: one entry a spent charge. */
function recharging(f: Fire): number[] {
  delete f.own['rechargeBasis'];
  const all = ownList<number>(f.own, 'recharge');
  const list = all.filter((until) => until > f.now);
  // The beat `ready` (game-plan/SOUND.md l.301, "The recharge clock ends and a shield charge is back"): sent
  // once for each charge that comes back, where its clock is seen to have ended.
  for (let i = list.length; i < all.length; i++) beat(f, 'ready', f.state.rider.pos);
  f.own['recharge'] = list as Json;
  return list;
}

/** The charges ready to block now: the row's count less those still recharging. */
function ready(f: Fire): number {
  return Math.max(0, row(f, 'charges') - recharging(f).length);
}

function startWave(f: Fire): void {
  const scale = animScale(periodS(f, row(f, 'pulse_s')), num('w_bulwark_anim_s'));
  ownList<Wave>(f.own, 'waves').push({
    at: f.now, hit: [], form: f.slot.form,
    from: f.ctx.ticks(num('w_bulwark_windup_s') * scale),
    span: f.ctx.ticks(num('w_bulwark_hit_s') * scale),
    radius: radial(f, row(f, 'radius_L')), damage: row(f, 'damage'), gain: f.d.damageMult,
    reach: row(f, 'push_L'), bleeds: rowFlag(f, 'bleed'),
  });
}

function tick(f: Fire): void {
  const pulse = row(f, 'pulse_s');
  if (cycle(f, pulse)) startWave(f);
  // Kept current for whoever reads the slot (the scene's shield, the riders): the charges ready now.
  f.own['charges'] = ready(f);
  finishWaves(f);
}

/** Already-started waves only. No new pulse, charge or opportunity to block. */
export function finishWaves(current: Fire): void {
  const at = current.state.rider.pos;
  const waves = ownList<Wave>(current.own, 'waves');
  for (const w of waves) {
    const { from, span, radius, damage, gain, reach, bleeds } = w;
    const f = { ...current, sourceForm: w.form };
    const into = f.now - (w.at + from);
    if (into < 0) {
      // For the scene (contract 3, W1; src/sim/contract/types.ts, WeaponShape.phase: "'tell' before it can
      // hit"): the wind-up of this wave, from the tick it was called to the tick before it starts to grow.
      // PICK (game-plan/BALANCE-weapons.md l.133, "The wave grows from 0.3 L to its radius between 0.10 and
      // 0.40 s"): the plan names the wind-up's time and gives it no place of its own, so the tell is the
      // whole circle the wave will reach, round the knight on this tick. It is a shape of its own beside the
      // wave (`tell@`, phase `tell` for its whole life), so the wave keeps its start at its first live tick.
      // To undo: this one `show`.
      show(f, `tell@${w.at}`, { kind: 'circle', x: at.x, y: at.y, r: radius }, { from: w.at, until: w.at + from - 1, phase: 'tell' });
      continue;
    }
    if (into >= span) continue;
    // "The wave grows from 0.3 L to its radius between 0.10 and 0.40 s" (BALANCE-weapons.md l.133): the 0.3 L
    // is the data's view w_bulwark_wave_from_L; the two times are the row's own wind-up and hit span. The
    // wave is the whole disc inside its front; the front grows evenly from that start to the row's radius
    // over the hit span, reaching it on the span's last tick; a foe is hit on the tick the front reaches it.
    const start = Math.min(proseNumber('w_bulwark_wave_from_L'), radius);
    const front = start + ((radius - start) * (into + 1)) / span;
    // For the scene (contract 3, W1): the wave's front as it stands on this tick, for the wave's whole growth.
    show(f, `wave@${w.at}`, { kind: 'circle', x: at.x, y: at.y, r: front }, { from: w.at + from, until: w.at + from + span - 1 });
    strikeProps(f, (b) => inCircle(b, at.x, at.y, front));
    for (const e of foes(f.state)) {
      if (w.hit.includes(e.id) || !inCircle(e, at.x, at.y, front)) continue;
      w.hit.push(e.id);
      // For a guard: a burst, an area hit; the wave's centre is the knight's place.
      const result = hit(f, e, damage, { from: at, area: true, gain, castForm: w.form });
      push(f, e, at, reach);
      // PICK (BALANCE-weapons.md l.575, "Evolved Bleed: 1 stack per wave hit"): the row names no Bleed time
      // of its own, so the stack lasts the base status_bleed_s (the check counts 3.0 s, check_weapons.py l.262). To undo: the time handed to this `addBleed`.
      if (bleeds) addBleed(f, e, result.basis, num('status_bleed_s'));
    }
  }
  current.own['waves'] = waves.filter(w => current.now < w.at + w.from + w.span - 1) as Json;
}

function fireOf(state: State, ctx: Ctx, slot: Slot): Fire {
  return {
    state, ctx, slot, own: slot.own, id: slot.item, key: KEY, prefix: 'w', now: state.clock.tick,
    d: state.build.derived, evolved: slot.form !== 'base',
  };
}

/**
 * The shield's answer to a hit that would remove rider health (w_bulwark_block_rule: any one enemy hit, any
 * class). True when a charge turns the hit to 0: the charge is spent and starts its recharge, the wave goes
 * out at once and the pulse clock restarts. False when the Bulwark is not carried, no charge is ready, or
 * another charge blocked inside w_bulwark_block_gap_s.
 * PICK (BALANCE-weapons.md l.572, l.573): with two charges each spent charge recharges on its own clock, as
 * the check counts it (check_weapons.py l.259: pulse x charges / (2 x recharge)). To undo: one clock for both charges in `bulwarkBlock`.
 * PICK (BALANCE-weapons.md l.586, "Attack speed shortens pulse and recharge"): the recharge is scaled as a
 * period is (BALANCE-build.md l.35). To undo: the recharge read without the attack rate.
 */
export function bulwarkBlock(state: State, ctx: Ctx, from?: Vec): boolean {
  const slot = state.build.weapons.find((s) => s.item === ID);
  if (!slot) return false;
  const f = fireOf(state, ctx, slot);
  if (ready(f) < 1) return false;
  const last = f.own['blockAt'];
  if (typeof last === 'number' && f.now < last + ctx.ticks(num('w_bulwark_block_gap_s'))) return false;
  recharging(f).push(f.now + ctx.ticks(periodS(f, row(f, 'recharge_s'))));
  f.own['charges'] = ready(f);
  f.own['blockAt'] = f.now;
  f.own['blocks'] = (typeof f.own['blocks'] === 'number' ? f.own['blocks'] : 0) + 1;
  // The beats of a block (game-plan/SOUND.md l.299, l.300): the shield turns the hit (`block`), and "the wave
  // then fires at once" (`fire`, as a pulse's wave).
  beat(f, 'block', state.rider.pos, undefined, from);
  beat(f, 'fire', state.rider.pos);
  startWave(f);
  f.own['nextAt'] = f.now + ctx.ticks(periodS(f, row(f, 'pulse_s')));
  return true;
}

export const ironBulwark: WeaponDef = {
  id: ID, key: KEY, prefix: 'w', tick, block: (f, from) => bulwarkBlock(f.state, f.ctx, from),
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult'],
};
