// The fusion Frostfire Maelstrom, Pyre Nova + Frost Horn (game-plan/BALANCE-weapons.md l.1025 to l.1036, the
// row; l.1112 to l.1116, the words). It keeps the Pyre's ring round the knight, its push and its Burn, and
// the Horn's Freeze outright. Each cooldown sends an ice ring, then a fire ring the row's delay later, both
// growing as the Pyre's ring does. The ice ring Freezes by the class rules of the frame; the fire ring
// pushes, leaves Burn, and a foe still Frozen when it is hit shatters: that hit deals the row's multiple.
// Aim: around the knight. It takes the stats as the Pyre Nova (l.1239): Area scales the rings' last radius
// up to the Pyre's cap; attack speed shortens the cooldown; Projectile count, Duration, Projectile speed and
// pierce do nothing; a crit rolls for each foe of each ring.
import type { Json, JsonObject, Tick } from '../contract/index';
import { addBurn, animScale, beat, cycle, foes, freeze, frozen, hit, inRing, num, ownList, periodS, push, row, show, strikeProps } from './frame';
import type { Fire, WeaponDef } from './frame';
import { bandAt } from './pyre_nova';
import { radial } from './shapes';

/** A ring: the tick it starts to grow, ice or fire, the bodies it has hit. */
interface Ring extends JsonObject { at: Tick; fire: boolean; hit: number[] }

function tick(f: Fire): void {
  const cooldown = row(f, 'cooldown_s');
  const delay = row(f, 'fire_delay_s');
  // PICK (BALANCE-weapons.md l.1033, "rings' last radius, grown in 0.6 s", and l.1115 give the growing time in
  // words alone; l.1239, "Frostfire Maelstrom as Pyre Nova"): the time a ring grows is the Pyre's own hit
  // span, w_pyre_hit_s, and the ring's start radius and band are the Pyre's.
  const grow = num('w_pyre_hit_s');
  // The attack ends as the fire ring has grown; a period shorter than that scales both (weapon_anim_scale_rule).
  const scale = animScale(periodS(f, cooldown), delay + grow);
  const rings = ownList<Ring>(f.own, 'rings');
  // PICK (BALANCE-weapons.md l.1032, "cooldown, start of ice ring to the next", names no wind-up): the ice
  // ring starts to grow on the tick the cooldown starts; the Pyre's wind-up is not kept.
  if (cycle(f, cooldown)) rings.push({ at: f.now, fire: false, hit: [] }, { at: f.now + f.ctx.ticks(delay * scale), fire: true, hit: [] });
  const span = f.ctx.ticks(grow * scale);
  const at = f.state.rider.pos;
  const last = Math.min(radial(f, row(f, 'radius_L')), num('w_pyre_radius_cap_L'));
  const damage = row(f, 'damage');
  const shatter = row(f, 'shatter_mult');
  const reach = row(f, 'push_L');
  for (const r of rings) {
    const into = f.now - r.at;
    if (into < 0 || into >= span) continue;
    const { inner, outer } = bandAt(last, into, span);
    // For the scene (contract 3, W1): the ring's band as it stands on this tick, for the ring's whole growth.
    show(f, `${r.fire ? 'fire' : 'ice'}@${r.at}`, { kind: 'ring', x: at.x, y: at.y, rInner: inner, rOuter: outer }, { from: r.at, until: r.at + span - 1 });
    strikeProps(f, (b) => inRing(b, at.x, at.y, inner, outer));
    for (const e of foes(f.state)) {
      if (r.hit.includes(e.id) || !inRing(e, at.x, at.y, inner, outer)) continue;
      r.hit.push(e.id);
      if (!r.fire) {
        // For a guard: an area hit from the ring's centre, the knight's place, as the Pyre's.
        hit(f, e, damage, { from: at, area: true });
        // After the damage, on the survivor: "Freezes ordinary foes outright (elites half; giants, bosses,
        // lords by boss_freeze_resistance)" (l.1115): the frame's Freeze, its immunity and its class rules.
        freeze(f, e);
        continue;
      }
      // "a foe still Frozen when it is hit shatters: that hit deals 1.5 x damage" (l.1115).
      // PICK (l.1115 names no end of the Freeze at a shatter): the shatter does not thaw the foe.
      const mult = frozen(f, e) ? shatter : 1;
      // The beat `shatter` (game-plan/SOUND.md l.349, "The fire ring hits a foe that is still Frozen").
      if (frozen(f, e)) beat(f, 'shatter', e.pos);
      const result = hit(f, e, damage, { local: mult, from: at, area: true });
      push(f, e, at, reach);
      // PICK (l.1115, "that hit deals 1.5 x damage"; check_weapons.py l.490 burns on the ring's damage): the
      // Burn's basis is the fire ring's hit without the shatter.
      addBurn(f, e, result.basis / mult);
    }
  }
  f.own['rings'] = rings.filter((r) => f.now < r.at + span - 1) as Json;
}

export const frostfireMaelstrom: WeaponDef = {
  id: 'frostfire_maelstrom', key: 'frostfire', prefix: 'f', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult'],
};
