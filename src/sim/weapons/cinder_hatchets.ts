// Weapon 6, the Cinder Hatchets (game-plan/BALANCE-weapons.md l.375 to l.420; timing l.129). Aim: Facing, a
// fixed fan; fires on every cooldown. All hatchets leave at the end of the wind-up, spread evenly across the
// fan centred on the facing; each flies straight for its range, hits what it meets and passes through its
// pierce count of bodies. Burn from the row. Evolved (Wildfire Volley): a wider fan, and each hatchet bursts
// at its last hit. Quiver adds hatchets at quiver_extra_hit_share, Fletching speed and pierce, Area the
// hatchet's and the burst's size (not the range); Duration does nothing; a crit rolls for each hit.
import { cos, sin } from '../../core/math';
import { stepSeconds } from '../contract/index';
import type { Json, Vec } from '../contract/index';
import {
  addBurn, animScale, beat, byNearThenOld, cycle, DEG, facingAngle, flash, foes, hit, inCapsule, inCircle, LEFT, nameOf,
  num, ownList, ownNumber, periodS, row, rowFlag, rowHas, shotStop, show, strikeProps, wallStop,
} from './frame';
import type { Fire, WeaponDef } from './frame';
import { sized } from './shapes';

interface Hatchet {
  [key: string]: Json;
  x: number; y: number; dx: number; dy: number;
  /** The flight left in L, and the foes it may still hit. */
  left: number; hits: number;
  taken: number[];
  /** Where the body it hit last stood at that hit. */
  lastX: number; lastY: number;
  /** The share of the row's hit it deals (1, or Quiver's), whether Quiver added it, and its volley. */
  share: number; extra: boolean; shot: number;
  /** The tick it left, and its own number for the scene (frame.ts, nameOf). */
  born: number; n: number;
}

/**
 * The angles of one volley from the facing, positive to the knight's left: the row's hatchets spread evenly
 * across the fan (one alone flies on the facing), then Quiver's.
 * Quiver (BALANCE-build.md l.24, "alternate the same firing pattern's left and right edges, from closest to
 * widest, at that pattern's authored spacing"): each extra flies one more spacing of the fan outside an edge.
 * PICK (BALANCE-build.md l.24 names the two edges and no first one): the left edge first, as the words have
 * it; and the spacing of a row of one hatchet, which has none, is the whole fan.
 */
function fan(f: Fire): { angle: number; extra: boolean }[] {
  const own = row(f, 'count');
  const width = row(f, 'fan_deg') * DEG;
  const spacing = own > 1 ? width / (own - 1) : width;
  const out = Array.from({ length: own }, (_, i) => ({ angle: own > 1 ? width / 2 - i * spacing : 0, extra: false }));
  const edge = own > 1 ? width / 2 : 0;
  for (let i = 0; i < f.d.extraCount; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    out.push({ angle: side * (edge + (Math.floor(i / 2) + 1) * spacing), extra: true });
  }
  return out;
}

function loose(f: Fire, hatchets: Hatchet[]): void {
  const at = f.state.rider.pos;
  for (const h of fan(f)) {
    const a = facingAngle(f.state) + LEFT * h.angle;
    hatchets.push({
      x: at.x, y: at.y, dx: cos(a), dy: sin(a), left: num('w_hatchets_range_L'), hits: 1 + row(f, 'pierce') + f.d.extraPierce, taken: [],
      lastX: at.x, lastY: at.y, share: h.extra ? f.d.more['quiverHitShare'] ?? 1 : 1, extra: h.extra, shot: ownNumber(f.own, 'attackNo', 0),
      born: f.now, n: nameOf(f),
    });
  }
}

/**
 * Wildfire Volley's burst, as a hatchet ends that has hit at least one foe: each foe in the burst's radius
 * once, for the row's share of the hatchet's damage.
 * PICK (BALANCE-weapons.md l.392, "at the point where the hatchet ends after it has hit at least one foe",
 * against l.379 and l.381, "each hatchet bursts at its last hit", "Last-hit burst"): the burst goes off on
 * the tick the hatchet ends, at the place of the body it hit last. So a hatchet that flies on past a lone
 * foe bursts on that foe, which is what the check's One target column counts (check_weapons.py l.189, 1 + b).
 * PICK (l.393, "Burn from rank 3", names the hatchet's hits): the burst is a hit of the row too and lays the
 * row's Burn, at its own strength.
 */
function burst(f: Fire, h: Hatchet): void {
  const at: Vec = { x: h.lastX, y: h.lastY };
  const radius = sized(f, row(f, 'burst_radius_L'));
  // The beat `burst` (game-plan/SOUND.md l.290): a hatchet that has hit a foe bursts where it ends.
  beat(f, 'burst', at);
  flash(f, `burst${h.n}`, { kind: 'circle', x: at.x, y: at.y, r: radius });
  strikeProps(f, (b) => inCircle(b, at.x, at.y, radius));
  for (const e of foes(f.state).filter((b) => inCircle(b, at.x, at.y, radius)).sort(byNearThenOld(at))) {
    // For a guard: a burst, an area hit from the burst's centre.
    const result = hit(f, e, row(f, 'damage'), { local: h.share * row(f, 'burst_share'), from: at, area: true });
    if (rowFlag(f, 'burn')) addBurn(f, e, result.basis);
  }
}

function tick(f: Fire): void {
  const cooldown = row(f, 'cooldown_s');
  if (cycle(f, cooldown)) f.own['loosed'] = false;
  const hatchets = ownList<Hatchet>(f.own, 'hatchets');
  const startAt = ownNumber(f.own, 'startAt', -1);
  const scale = animScale(periodS(f, cooldown), num('w_hatchets_anim_s'));
  if (startAt >= 0 && f.own['loosed'] === false && f.now >= startAt + f.ctx.ticks(num('w_hatchets_windup_s') * scale)) {
    f.own['loosed'] = true;
    loose(f, hatchets);
  }
  // Quiver's hits on one foe in one volley (quiver_extra_same_target_cap): pairs of volley and foe.
  const quiver = ownList<[number, number]>(f.own, 'quiver').filter((q) => q[0] >= ownNumber(f.own, 'attackNo', 0) - 1);
  const step = num('w_hatchets_speed_L_s') * f.d.flightSpeedMult * stepSeconds();
  const radius = sized(f, num('w_hatchets_radius_L'));
  const pierces = row(f, 'pierce') + f.d.extraPierce > 0;
  const live: Hatchet[] = [];
  for (const h of hatchets) {
    const go = Math.min(step, h.left);
    const from: Vec = { x: h.x, y: h.y };
    h.x += h.dx * go;
    h.y += h.dy * go;
    h.left -= go;
    // A barrier that stops shots ends the hatchet at its near edge (frame.ts, shotStop): what stood in the
    // stretch before the edge is hit, nothing past it; a hatchet that had hit a foe bursts as at any end.
    const stop = shotStop(f, from.x, from.y, h.x, h.y, radius);
    if (stop) {
      h.x = stop.x;
      h.y = stop.y;
      h.left = 0;
    }
    // A map's wall ends the hatchet where its middle meets the wall's face (frame.ts, wallStop: the lead's
    // ruling of Dec 6, 2026, 9:58 AM MT, the plan silent): what stood in the stretch before the face is hit,
    // and a hatchet that had hit a foe bursts there as at any end.
    const wall = wallStop(f, from.x, from.y, h.x, h.y);
    if (wall) {
      h.x = wall.x;
      h.y = wall.y;
      h.left = 0;
    }
    // For the scene (contract 3, W1): the hatchet in flight, from where it was to where it is on this tick.
    show(f, `hatchet${h.n}`, { kind: 'capsule', x0: from.x, y0: from.y, x1: h.x, y1: h.y, r: radius }, { from: h.born, until: f.now, flight: true });
    const met = foes(f.state).filter((e) => !h.taken.includes(e.id) && inCapsule(e, from.x, from.y, h.x, h.y, radius)).sort(byNearThenOld(from));
    // A prop in the hatchet's path breaks and spends none of its hits (frame.ts, strikeProps).
    strikeProps(f, (b) => inCapsule(b, from.x, from.y, h.x, h.y, radius));
    for (const e of met) {
      if (h.hits <= 0) break;
      if (h.extra) {
        if (quiver.filter((q) => q[0] === h.shot && q[1] === e.id).length >= num('quiver_extra_same_target_cap')) continue;
        quiver.push([h.shot, e.id]);
      }
      h.taken.push(e.id);
      h.hits -= 1;
      h.lastX = e.pos.x;
      h.lastY = e.pos.y;
      // For a guard: a direct hit from the hatchet's place at the tick's start (the side it flew in from, as
      // the Longbow's arrow has it); it pierces when its pierce count is 1 or more, whatever gave it.
      const result = hit(f, e, row(f, 'damage'), { local: h.share, from, pierces });
      if (rowFlag(f, 'burn')) addBurn(f, e, result.basis);
    }
    if (h.hits > 0 && h.left > 0) live.push(h);
    else if (h.taken.length > 0 && rowHas(f, 'burst_share')) burst(f, h);
  }
  f.own['hatchets'] = live;
  f.own['quiver'] = quiver;
}

export const cinderHatchets: WeaponDef = {
  id: 'cinder_hatchets', key: 'hatchets', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult', 'flightSpeedMult', 'extraCount', 'extraPierce', 'more.quiverHitShare'],
};
