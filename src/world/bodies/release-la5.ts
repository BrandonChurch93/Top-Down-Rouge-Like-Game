import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { kitCardDurationS, kitNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const gap = ticksOf(kitNumber('Bo1', 'Tell', 'gap_s'));
const shells = kitNumber('Bo1', 'Tell', 'count');
const plant = ticksOf(kitCardDurationS('Bo4', 'Wind-up'));
function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p*p*(3-2*p);
}

/** Frostpeak releases, body only. S3's grounded sac and the detached
 * knives, shells and barrel already have their own clocks and painters. */
export function releaseBendLA5(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.form !== 'boss' || item.deadAt !== undefined || item.pale !== undefined ||
      item.flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.reduceMotion | FLAG.untargetable)) return;
  const { state, card, stateSince: start, until: end } = item, now = sink.now;
  if (start === undefined || end === undefined || now === undefined || now < start || now >= end) return;
  const tell = state === 'tell', strike = state === 'strike';
  const base = (item.picture === 2 ? 'field-la5-dread/' : 'field-la5/') + item.look;
  if (tell ? key !== base + '_tell' : strike ? key !== base + '_strike' : key !== base) return;
  const age = now-start, p = age/(end-start), side = Math.sign(w);
  const load = ease(1.5*p);
  function aim(from: number, to: number, push: number, drop: number, twist = 0): PictureBend {
    return { from: -from*h, to: -to*h,
      dx: h*(push*Math.cos(item.angle) + twist*side - to*Math.sin(rot)),
      dy: h*(push*Math.sin(item.angle) + drop) };
  }

  if (item.look === 'enemy_la5_icebound_mortarman') {
    // 255x320: the hand and muzzle sit above the belt. Only the lob
    // has a pre-throw windup; sayCard leaves its name empty until lock.
    if (state === 'windup' && !card) return aim(.24, .64, -.06*load, .075*load);
    if (!tell && !strike) return;
    switch (card) {
      case 'Bo1': {
        // throwKeg starts the ring. Strike is detonation, NOT another shot.
        if (!tell) return;
        const since = age - Math.min(shells-1, Math.floor(age/gap))*gap;
        const kick = 1-ease(since/(.72*gap));
        return aim(.24, .63, .04-.135*kick, .05-.12*kick);
      }
      case 'Bo2': // Bowl from the hip, release at the head of the lane.
        return tell ? aim(.19, .54, -.08*load, .1*load)
          : aim(.19, .54, .12*(1-ease(4*p)), .085*(1-ease(4*p)));
      case 'Bo3':
        if (tell) return aim(.22, .68, 0, -.085*load, .09*Math.sin(2*Math.PI*p));
        return;
      case 'Bo4':
        if (tell && age < plant) return aim(.22, .62, .08*ease(age/plant), -.09*Math.sin(2*Math.PI*age/plant));
        return;
    }
  }
  if (item.look === 'enemy_la5_draugr_sled_robber' && (tell || strike)) {
    // 320x212: pivot above the chest lashings; leave the wolves on
    // their simulation path. R1 reports the sled heading, R2 the bolt aim.
    switch (card) {
      case 'R1':
        if (tell) return aim(.48, .84, -.14*load, .04*load-.09*ease(5*p-4));
        return;
      case 'R2':
        return tell ? aim(.48, .84, -.115*load, -.07*load)
          : aim(.48, .84, .14-.19*ease(3*p), .055*ease(2*p));
      case 'R3':
        return tell ? aim(.31, .73, -.13*ease(3*p)+.22*ease(3*p-1), .09*load)
          : aim(.31, .73, .1+.055*ease(4*p-3), .095-.075*ease(4*p-3));
      case 'R4':
        return tell ? aim(.21, .63, -.09*load, -.06*load, -.07*load)
          : aim(.21, .63, .1, .055, .11*ease(2*p));
    }
  }
  if (item.look !== 'enemy_la5_crag_wyvern_matriarch' || item.pose !== 'air') return;
  // 320x179: leave the gripped boulder at the bottom of the cut while
  // the wing roots climb. The strike cut has already let go.
  if (card === 'S2') {
    if (tell) return aim(.25, .78, 0, -.16*load);
    if (strike) return aim(.13, .68, 0, -.17*(1-ease(p)));
  }
  // S1/S4 tell is shadow only. The live front already moves the body;
  // bring the feet down through field-motion's air lift at the far end.
  if (strike && (card === 'S1' || card === 'S4')) {
    const land = ease(4*Math.min(1, (age+1)/(end-start))-3);
    const lift = .42*Math.abs(w)/1.3;
    return { from: -3*h, to: -.12*h, dx: side*h*.085*(1-land),
      dy: lift*(.35*ease(5*p)*(1-land) + land) };
  }
}
