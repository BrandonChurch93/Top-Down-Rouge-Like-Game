// Weapon 10, the Iron Bulwark (game-plan/BALANCE-weapons.md l.557 to l.601; timing l.133). Aim: Around the
// knight; a wave goes out on every pulse, and at once when the shield blocks. A wave grows round the knight
// over its hit span and hits each foe once, pushing it away; the evolved form (Aegis of the Last Keep) holds
// two charges and its wave Bleeds. Area scales the wave; attack speed shortens the pulse and the recharge; a
// crit rolls for each wave hit; the block itself is no damage.
//
// THE BLOCK IS A STAND-IN OF THE CONTRACT. The frozen contract gives rider.hurt no way to ask the weapons
// (WeaponsModule has no `block`). The lead accepted the hook for the contract's one revision (mail, Dec 2,
// 2026, 6:44 PM MT): `block(state, ctx, hit): boolean`, called by rider.hurt after the safety windows and
// before armour (BALANCE-build.md l.41). Until then `bulwarkBlock` below is that hook's body and nothing
// calls it in a run: the Bulwark fires on its pulse only.
import type { Ctx, Json, JsonObject, Slot, State, Tick } from '../contract/index';
import { addBleed, animScale, cycle, foes, hit, inCircle, num, ownList, periodS, push, row, rowFlag } from './frame';
import type { Fire, WeaponDef } from './frame';
import { radial } from './shapes';

const ID = 'iron_bulwark';
const KEY = 'bulwark';

/** A live wave: the tick it started and the bodies it has hit. */
interface Wave extends JsonObject { at: Tick; hit: number[] }

/** The ticks at which the spent charges are whole again: one entry a spent charge. */
function recharging(f: Fire): number[] {
  const list = ownList<number>(f.own, 'recharge').filter((until) => until > f.now);
  f.own['recharge'] = list as Json;
  return list;
}

/** The charges ready to block now: the row's count less those still recharging. */
function ready(f: Fire): number {
  return Math.max(0, row(f, 'charges') - recharging(f).length);
}

function startWave(f: Fire): void {
  ownList<Wave>(f.own, 'waves').push({ at: f.now, hit: [] });
}

function tick(f: Fire): void {
  const pulse = row(f, 'pulse_s');
  if (cycle(f, pulse)) startWave(f);
  // Kept current for whoever reads the slot (the scene's shield, the riders): the charges ready now.
  f.own['charges'] = ready(f);
  const scale = animScale(periodS(f, pulse), num('w_bulwark_anim_s'));
  const from = f.ctx.ticks(num('w_bulwark_windup_s') * scale);
  const span = f.ctx.ticks(num('w_bulwark_hit_s') * scale);
  const at = f.state.rider.pos;
  const radius = radial(f, row(f, 'radius_L'));
  const damage = row(f, 'damage');
  const reach = row(f, 'push_L');
  const bleeds = rowFlag(f, 'bleed');
  const waves = ownList<Wave>(f.own, 'waves');
  for (const w of waves) {
    const into = f.now - (w.at + from);
    if (into < 0 || into >= span) continue;
    // PICK (BALANCE-weapons.md l.133, "the wave grows from 0.3 L to its radius between 0.10 and 0.40 s"):
    // the 0.3 L it starts at is written only in the prose of the timing table and is no setting; no number
    // is read out of prose (ruling O9). The wave here is the whole disc inside its front, and the front
    // grows evenly from the knight to the row's radius over the hit span, reaching it on the span's last
    // tick; a foe is hit on the tick the front reaches it.
    const front = (radius * (into + 1)) / span;
    for (const e of foes(f.state)) {
      if (w.hit.includes(e.id) || !inCircle(e, at.x, at.y, front)) continue;
      w.hit.push(e.id);
      const result = hit(f, e, damage);
      push(f, e, at, reach);
      // PICK (BALANCE-weapons.md l.575, "Evolved Bleed: 1 stack per wave hit"): the row names no Bleed time
      // of its own, so the stack lasts the base status_bleed_s (the check counts 3.0 s, check_weapons.py l.262).
      if (bleeds) addBleed(f, e, result.basis, num('status_bleed_s'));
    }
  }
  f.own['waves'] = waves.filter((w) => f.now < w.at + from + span - 1) as Json;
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
 * the check counts it (check_weapons.py l.259: pulse x charges / (2 x recharge)).
 * PICK (BALANCE-weapons.md l.586, "Attack speed shortens pulse and recharge"): the recharge is scaled as a
 * period is (BALANCE-build.md l.35).
 */
export function bulwarkBlock(state: State, ctx: Ctx): boolean {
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
  startWave(f);
  f.own['nextAt'] = f.now + ctx.ticks(periodS(f, row(f, 'pulse_s')));
  return true;
}

export const ironBulwark: WeaponDef = { id: ID, key: KEY, prefix: 'w', tick, block: (f) => bulwarkBlock(f.state, f.ctx) };
