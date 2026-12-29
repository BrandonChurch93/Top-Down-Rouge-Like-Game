// Weapon 7, the Pyre Nova (game-plan/BALANCE-weapons.md l.422 to l.465; timing l.130). Aim: Around the
// knight; fires on every cooldown. A ring of flame grows from the knight over its hit span, a band
// w_pyre_ring_band_L thick whose centre goes with the knight; each foe is hit once a ring and pushed outward.
// Evolved (Pyre of Kings): two rings, the second a set time after the first, and the second leaves Burn.
// Area scales the ring's last radius up to w_pyre_radius_cap_L; attack speed shortens the cooldown; Projectile
// count, Duration, Projectile speed and pierce do nothing; a crit rolls for each foe of each ring.
import type { Json, JsonObject, Tick } from '../contract/index';
import { addBurn, animScale, beat, cycle, foes, hit, inRing, num, ownList, periodS, push, row, rowHas, show, strikeProps } from './frame';
import type { Fire, WeaponDef } from './frame';
import { planWord } from './plan_words';
import { radial } from './shapes';

/** A ring: the tick its attack's clock starts for it, its place in the attack (0 the first), the bodies it has hit. */
interface Ring extends JsonObject { at: Tick; no: number; hit: number[]; cast: ReturnType<typeof castValues> }

// BALANCE-build l.30: the centre follows the rider, but both fronts of a cast
// keep their original clock and strength, even in Frostfire's pendingPyre.
function castValues(f: Fire) {
  const scale = animScale(periodS(f, row(f, 'cooldown_s')), num('w_pyre_anim_s'));
  return {
    form: f.sourceForm ?? f.slot.form, scale,
    from: f.ctx.ticks(num('w_pyre_windup_s') * scale),
    span: f.ctx.ticks(num('w_pyre_hit_s') * scale),
    last: Math.min(radial(f, row(f, 'radius_L')), num('w_pyre_radius_cap_L')),
    damage: row(f, 'damage'), gain: f.d.damageMult, reach: row(f, 'push_L'),
  };
}

/**
 * The growing ring on tick `into` of its `span` ticks, for a last radius already scaled and capped.
 * "The ring grows from 0.5 L to its last radius between 0.25 and 0.85 s" (l.130): the two times are the
 * row's own wind-up and hit span; the outer edge grows evenly from the start radius, reaching the last
 * radius on the span's last tick (as the Bulwark's wave does); the band lies inside the outer edge.
 */
export function bandAt(last: number, into: number, span: number): { inner: number; outer: number } {
  const start = Math.min(planWord('w_pyre_ring_from_L'), last);
  const outer = start + ((last - start) * (into + 1)) / span;
  return { inner: Math.max(0, Math.min(outer - num('w_pyre_ring_band_L'), start + ((last - start) * into) / span)), outer };
}

function tick(f: Fire): void {
  const cooldown = row(f, 'cooldown_s');
  if (cycle(f, cooldown)) {
    const rings = ownList<Ring>(f.own, 'rings');
    const cast = castValues(f);
    const count = rowHas(f, 'rings') ? row(f, 'rings') : 1;
    // "Evolved: the second ring starts 0.50 s after the first" (l.130): each ring after the first, that long
    // after the one before it.
    for (let no = 0; no < count; no++) {
      const at = f.now + f.ctx.ticks(no * planWord('w_pyre_second_ring_after_s') * cast.scale);
      rings.push({ at, no, hit: [], cast: { ...cast } });
    }
  }
  finishRings(f);
}

/** Advance only the rings already committed, including a delayed second ring. */
export function finishRings(f: Fire): void {
  const rings = ownList<Ring>(f.own, 'rings');
  const at = f.state.rider.pos;
  for (const r of rings) {
    // Older saves have only at/no/hit. Adopt their first available row once.
    r.cast ??= castValues(f);
    const { form, from, span, last, damage, gain, reach } = r.cast;
    const source = form === (f.sourceForm ?? f.slot.form) ? f : { ...f, sourceForm: form };
    // The beat `second` (game-plan/SOUND.md l.292, "a second ring starts 0.50 s after the first"): sent on
    // the tick a ring after the first starts; the first ring's start is the attack's `fire`.
    if (r.no > 0 && f.now === r.at) beat(source, 'second', at);
    const into = f.now - (r.at + from);
    if (into < 0) {
      // THE TELL (the lead's ruling of Dec 6, 2026, 5:41 PM MT: "one show ... in the place and shape the strike
      // takes, from the first tick of the wind-up; where the place can still move in the wind-up the show goes
      // with it"; BALANCE-weapons.md l.130 names the wind-up's time): from the tick the ring's clock starts to
      // the tick before it grows, round the knight as he stands on this tick. A shape of its own beside the
      // ring's (`tell<ring>@`, phase `tell` for its whole life): no rule reads it. To undo: this one `show`.
      // PICK (BALANCE-weapons.md l.130, "The ring grows from 0.5 L to its last radius", gives the strike no one shape): the tell
      // is the whole circle of the ring's last radius, the ground the ring will cross, as the Bulwark's tell is
      // the whole circle its wave will reach (iron_bulwark.ts). The lead's working value of 6:16 PM MT. To undo: the shape of this `show`.
      if (f.now >= r.at) show(source, `tell${r.no}@${r.at}`, { kind: 'circle', x: at.x, y: at.y, r: last }, { from: r.at, until: r.at + from - 1, phase: 'tell' });
      continue;
    }
    if (into >= span) continue;
    const { inner, outer } = bandAt(last, into, span);
    // For the scene (contract 3, W1): the ring's band as it stands on this tick, for the ring's whole growth.
    show(source, `ring${r.no}@${r.at}`, { kind: 'ring', x: at.x, y: at.y, rInner: inner, rOuter: outer }, { from: r.at + from, until: r.at + from + span - 1 });
    strikeProps(f, (b) => inRing(b, at.x, at.y, inner, outer));
    for (const e of foes(f.state)) {
      if (r.hit.includes(e.id) || !inRing(e, at.x, at.y, inner, outer)) continue;
      r.hit.push(e.id);
      // For a guard: the kind of l.424: an area hit; the ring's centre is the knight's place.
      const result = hit(source, e, damage, { gain, from: at, area: true, castForm: form });
      // "Push: outward from the knight, the listed distance" (l.439); none on a giant or a boss (the frame's push).
      push(f, e, at, reach);
      // "the second leaves Burn" (l.426): every ring after the first of an attack.
      if (r.no > 0) addBurn(source, e, result.basis);
    }
  }
  f.own['rings'] = rings.filter((r) => f.now < r.at + r.cast.from + r.cast.span - 1) as Json;
}

export const pyreNova: WeaponDef = {
  id: 'pyre_nova', key: 'pyre', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult'],
};

// NOTE to bandAt, l.25 (the keeper's row O2410; tests/sim/weapons/pyre_nova_anim_scale.test.ts, clauses 6 and 7):
// the inner edge is the outer edge less `w_pyre_ring_band_L`, and never past the outer edge of the tick
// before (`start` before the first tick). Where the outer edge steps further in a tick than the band is thick
// (BALANCE-weapons.md l.79 at a period under `w_pyre_anim_s`), the band of a tick so begins where the last
// tick's ended and no ground between `w_pyre_ring_from_L` and the last radius is left out (l.130, l.424).
// Where the step is no longer than the band, the second term is the larger and the band is as before: at the
// row's own rate, on every row, at the row's own Area and at the cap (clause 8 of that file). PICK (BALANCE-weapons.md l.79
// names times, no band): the smallest change that leaves no ground out. To undo: the `Math.min` of l.25.
