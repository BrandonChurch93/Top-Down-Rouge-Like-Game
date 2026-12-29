import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { kitNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { drawnLengthL } from './plan';

const rider = 'enemy_la6_ashen_tithe_rider';
const wyrm = 'enemy_la6_ember_wyrm';
const twins = 'enemy_la6_twin_forge_wardens';
const gap = kitNumber('Bo1', 'Tell', 'gap_s');
const throws = Array.from({ length: kitNumber('Bo1', 'Tell', 'count') }, (_, i) => ticksOf(i * gap));
const recoil = { x: -.096, y: .054 };
let cannonHeight: number | undefined;

/** Packed Cannon tell: the four bores straddle (241,74), above the full-kick row.
 * Resolve the planted pose at ring lock, never the current pose of a later throw. */
export function cannonMuzzle(face: number, phase: number, quiet: boolean) {
  const height = cannonHeight ??= drawnLengthL('Boss');
  const load = Math.min(1, phase * 1.4) * (quiet ? .35 : 1);
  const rot = face * -.16 * load;
  const u = face * height * (81 + (quiet ? 0 : recoil.x * 320)) / 247;
  const v = height * (1 - .12 * load) * (-173 / 247 + (quiet ? 0 : recoil.y));
  return { dx: u*Math.cos(rot) - v*Math.sin(rot), up: -u*Math.sin(rot) - v*Math.cos(rot) };
}

function ease(t: number): number {
  const p = Math.min(1, Math.max(0, t));
  return p * p * (3 - 2 * p);
}

export function bowlDrive(w: number, h: number, rot: number, phase: number, weight = 1): PictureBend {
  const snap = (1 - ease(phase * 2)) * weight;
  const u = w * (.105 * snap), v = h * (.024 * snap);
  const c = Math.cos(rot), s = Math.sin(rot);
  return { dx: c*u - s*v, dy: s*u + c*v, from: -.18*h, to: -.51*h };
}

export function releaseBendLA6(item: WorldItem & { readonly lobThrown?: number | undefined },
  sink: WorldSink, key: string, _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { look, state, card, stateSince, until } = item;
  if (look !== rider && look !== wyrm && look !== twins) return;
  if (item.deadAt !== undefined || item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.open | FLAG.leaving | FLAG.untargetable)) return;
  if (state !== 'tell' && state !== 'strike' && state !== 'windup') return;
  const now = sink.now;
  if (now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  const age = now - stateSince, p = age / (until - stateSince);
  const tell = state === 'tell', load = ease(p * 1.35), snap = 1 - ease(p * 2);
  const c = Math.cos(rot), s = Math.sin(rot);
  // Local pivots follow the mirrored cut. Lane drive already has a world bearing.
  function pivot(side: number, down: number, from: number, to: number, drive = 0): PictureBend {
    const u = w * side, v = h * down, push = Math.abs(w) * drive;
    const bearing = item.angle;
    return { dx: c*u - s*v + push*Math.cos(bearing), dy: s*u + c*v + push*Math.sin(bearing),
      from: -h * from, to: -h * to };
  }

  if (look === twins) {
    const suffix = state === 'windup' ? '' : '_' + state;
    const cannon = key.endsWith('/' + twins + '_cannon' + suffix);
    if (!cannon && !key.endsWith('/' + twins + '_hammer' + suffix)) return;
    if (state === 'windup') return cannon ? pivot(.035*load, -.055*load, .23, .59) : undefined;
    if (card === 'Bo4') return tell ? pivot(.04*load, .066*load, .19, .53)
      : pivot(-.105*(1 - ease(p)), -.04*snap, .19, .53);
    if (cannon) {
      // The cluster fires on ring creation, not detonation. A rejected
      // throw leaves the old count in place, so it cannot kick again.
      if (!tell || card !== 'Bo1') return;
      const at = throws[(item.lobThrown ?? 0) - 1];
      if (at === undefined || age < at) return;
      const kick = 1 - ease((age - at) / ticksOf(gap * .62));
      if (kick > 0) return pivot(recoil.x*kick, recoil.y*kick, .24, .62);
      return;
    }
    // Bowl drives through the ingot; the vent slam seats the head low.
    if (card === 'Bo2') return tell ? pivot(-.078*load, -.03*load, .18, .51)
      : bowlDrive(w, h, rot, p);
    if (card === 'Bo3') return tell ? pivot(-.025*load, -.096*load, .21, .59)
      : pivot(.022, .105*(1 - .55*ease(p)), .15, .48);
    return;
  }
  if (state === 'windup' || !key.endsWith('/' + look + '_' + state)) return;
  if (look === rider) {
    switch (card) {
      // Spill goes straight to rest. Tip the chest before the tell ends.
      case 'R1': return tell ? pivot(-.071*load, -.063*load + .105*ease((p - .78)/.22), .21, .46) : undefined;
      // Only the rider above the saddle twists for the backward volley.
      case 'R2': return tell ? pivot(-.077*load, -.038*load, .53, .81)
        : pivot(.103*snap, .043*snap, .53, .81);
      case 'R3': return tell ? pivot(0, .083*load, .2, .52, -.059*load)
        : pivot(0, .06 - .108*ease((p - .72)/.28), .2, .52, .119 - .048*ease(p));
      case 'R4': return tell ? pivot(.084*load, -.034*load, .17, .45)
        : pivot(-.109*(1 - ease(p)), .065*Math.sin(Math.PI*p), .17, .45);
    }
    return;
  }
  switch (card) {
    case 'S1': case 'S4': {
      // Ascent is offscreen. Each live lane starts a new skim, then
      // brakes into the perch or bank without bending the shadow.
      if (tell) return;
      const brake = ease((p - .73)/.27);
      // The scene supplies the committed lane even on the stationary launch tick.
      return pivot(0, .091 - .177*brake, .22, .65, .092 - .145*brake);
    }
    case 'S2': return tell ? pivot(.02*load, -.102*load + .14*ease((p - .77)/.23), .19, .64)
      : pivot(-.03*snap, -.115*(1 - ease(p)), .42, .79);
    case 'S3': return tell ? pivot(-.046*load, -.128*load, .4, .82)
      : pivot(.035*snap, .137*(1 - ease(p)), .4, .82);
  }
}
