// The fusion Frostfire Maelstrom, Pyre Nova + Frost Horn (game-plan/BALANCE-weapons.md l.1025 to l.1036, the
// row; l.1112 to l.1116, the words). It keeps the Pyre's ring round the knight, its push and its Burn, and
// the Horn's Freeze outright. Each cooldown sends an ice ring, then a fire ring the row's delay later, both
// growing as the Pyre's ring does. The ice ring Freezes by the class rules of the frame; the fire ring
// pushes, leaves Burn, and a foe still Frozen when it is hit shatters: that hit deals the row's multiple.
// Aim: around the knight. It takes the stats as the Pyre Nova (l.1239): Area scales the rings' last radius
// up to the Pyre's cap; attack speed shortens the cooldown; Projectile count, Duration, Projectile speed and
// pierce do nothing; a crit rolls for each foe of each ring.
import type { Json, JsonObject, Tick } from '../contract/index';
import { addBurn, animScale, beat, cycle, foes, freeze, frozen, hit, inRing, num, ownList, ownNumber, periodS, push, row, show, strikeProps } from './frame';
import type { Fire, WeaponDef } from './frame';
import { finishGust } from './frost_horn';
import { bandAt, finishRings } from './pyre_nova';
import { radial } from './shapes';

/** A ring: the tick it starts to grow, ice or fire, the bodies it has hit. */
interface Ring extends JsonObject {
  at: Tick; fire: boolean; hit: number[];
  last: number; span: number; gain: number;
}

type ParentCast = JsonObject & { form: 'base' | 'evolved' };

function finishParents(f: Fire): void {
  const pyre = f.own['pendingPyre'] as ParentCast | undefined;
  if (pyre) {
    finishRings({ ...f, id: 'pyre_nova', key: 'pyre', prefix: 'w', own: pyre,
      sourceForm: pyre.form, evolved: pyre.form === 'evolved' });
    if (!(pyre['rings'] as Json[]).length) delete f.own['pendingPyre'];
  }
  const horn = f.own['pendingHorn'] as ParentCast | undefined;
  if (horn) {
    const ongoing = finishGust({ ...f, id: 'frost_horn', key: 'horn', prefix: 'w', own: horn,
      sourceForm: horn.form, evolved: horn.form === 'evolved' });
    if (!ongoing) delete f.own['pendingHorn'];
  }
}

function tick(f: Fire): void {
  finishParents(f);
  const cooldown = row(f, 'cooldown_s');
  const delay = row(f, 'fire_delay_s');
  // PICK (BALANCE-weapons.md l.1033, "rings' last radius, grown in 0.6 s", and l.1115 give the growing time in
  // words alone; l.1239, "Frostfire Maelstrom as Pyre Nova"): the time a ring grows is the Pyre's own hit
  // span, w_pyre_hit_s, and the ring's start radius and band are the Pyre's. To undo: the name read into `grow`.
  const grow = num('w_pyre_hit_s');
  // The attack ends as the fire ring has grown; a period shorter than that scales both (weapon_anim_scale_rule).
  const scale = animScale(periodS(f, cooldown), delay + grow);
  const rings = ownList<Ring>(f.own, 'rings');
  // PICK (BALANCE-weapons.md l.1032, "cooldown, start of ice ring to the next", names no wind-up): the ice
  // ring starts to grow on the tick the cooldown starts; the Pyre's wind-up is not kept. To undo: the `at` of the two rings pushed below.
  // The tick the next attack falls on, as the cooldown holds it before this tick's turn (frame.ts, cycle).
  const due = ownNumber(f.own, 'nextAt', f.now);
  const starts = cycle(f, cooldown);
  const span = f.ctx.ticks(grow * scale);
  const at = f.state.rider.pos;
  const last = Math.min(radial(f, row(f, 'radius_L')), num('w_pyre_radius_cap_L'));
  if (starts) {
    // Fire crosses the same ground as ice. Only the next pair takes new relics.
    const cast = { last, span, gain: f.d.damageMult };
    rings.push(
      { ...cast, at: f.now, fire: false, hit: [] },
      { ...cast, at: f.now + f.ctx.ticks(delay * scale), fire: true, hit: [] },
    );
  } else {
    // THE TELL (the lead's ruling of Dec 6, 2026, 5:41 PM MT: "one show ... in the place and shape the strike
    // takes ...; where the place can still move in the wind-up the show goes with it"): the whole circle of
    // the rings' last radius, round the knight as he stands on this tick, before the ice ring. A shape of
    // its own (`tell@`, phase `tell` for its whole life): no rule reads it. To undo: this one `show`.
    // PICK (BALANCE-weapons.md l.1032 names no wind-up and the ice ring keeps none: the PICK above; the ruling
    // asks the tell "from the first tick of the wind-up"; l.1239, "Frostfire Maelstrom as Pyre Nova"): the
    // tell lies for the Pyre's own wind-up, w_pyre_windup_s scaled as the attack, BEFORE the cooldown ends,
    // and never from sooner than the tick after the attack before it began. So the first attack of a carry
    // has none. ONE tell an attack: the fire ring crosses the ground the ice ring is then on, and the ice
    // ring shows it. The circle is the Pyre's tell (pyre_nova.ts). The lead's working values of 6:16 PM MT. To undo: this one `show` and its `from`.
    const from = Math.max(due - f.ctx.ticks(num('w_pyre_windup_s') * scale), ownNumber(f.own, 'startAt', f.now) + 1);
    if (f.now >= from && f.now < due) show(f, `tell@${due}`, { kind: 'circle', x: at.x, y: at.y, r: last }, { from, until: due - 1, phase: 'tell' });
  }
  const damage = row(f, 'damage');
  const shatter = row(f, 'shatter_mult');
  const reach = row(f, 'push_L');
  for (const r of rings) {
    // Give a pre-snapshot save its first available values once, even for delayed fire.
    r.last ??= last;
    r.span ??= span;
    r.gain ??= f.d.damageMult;
    const into = f.now - r.at;
    if (into < 0 || into >= r.span) continue;
    const { inner, outer } = bandAt(r.last, into, r.span);
    // For the scene (contract 3, W1): the ring's band as it stands on this tick, for the ring's whole growth.
    // The two rings are one kind of shape: each says which it is (src/sim/contract/types.ts, WeaponShape.what;
    // BALANCE-weapons.md l.1115, "an ice ring, then a fire ring"). The tell above is a circle and says none.
    show(f, `${r.fire ? 'fire' : 'ice'}@${r.at}`, { kind: 'ring', x: at.x, y: at.y, rInner: inner, rOuter: outer }, { from: r.at, until: r.at + r.span - 1, what: r.fire ? 'fire' : 'ice' });
    strikeProps(f, (b) => inRing(b, at.x, at.y, inner, outer));
    for (const e of foes(f.state)) {
      if (r.hit.includes(e.id) || !inRing(e, at.x, at.y, inner, outer)) continue;
      r.hit.push(e.id);
      if (!r.fire) {
        // For a guard: an area hit from the ring's centre, the knight's place, as the Pyre's.
        hit(f, e, damage, { gain: r.gain, from: at, area: true });
        // After the damage, on the survivor: "Freezes ordinary foes outright (elites half; giants, bosses,
        // lords by boss_freeze_resistance)" (l.1115): the frame's Freeze, its immunity and its class rules.
        freeze(f, e);
        continue;
      }
      // "a foe still Frozen when it is hit shatters: that hit deals 1.5 x damage" (l.1115).
      // PICK (BALANCE-weapons.md l.1115 names no end of the Freeze at a shatter): the shatter does not thaw the foe. To undo: end the foe's Freeze here, after the hit.
      const mult = frozen(f, e) ? shatter : 1;
      // The beat `shatter` (game-plan/SOUND.md l.349, "The fire ring hits a foe that is still Frozen").
      if (frozen(f, e)) beat(f, 'shatter', e.pos);
      const result = hit(f, e, damage, { gain: r.gain, local: mult, from: at, area: true });
      push(f, e, at, reach);
      // PICK (BALANCE-weapons.md l.1115, "that hit deals 1.5 x damage"; check_weapons.py l.490 burns on the ring's damage): the
      // Burn's basis is the fire ring's hit without the shatter. To undo: `result.basis` whole, without the division.
      addBurn(f, e, result.basis / mult);
    }
  }
  f.own['rings'] = rings.filter((r) => f.now < r.at + r.span - 1) as Json;
}

export const frostfireMaelstrom: WeaponDef = {
  id: 'frostfire_maelstrom', key: 'frostfire', prefix: 'f', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult'],
};
