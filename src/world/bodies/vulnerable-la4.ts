import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/settings';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const pickup = ticksOf(.32);
const stagger = ticksOf(.26);
const wrenchSpan = ticksOf(settingNumber('scorpion.spray_open_s'));

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p * p * (3 - 2 * p);
}

export function vulnerableLA4(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { state, look, flags, stateSince, until } = item;
  if (item.kind !== 'enemy' || item.form !== 'boss' || !(flags & FLAG.open) ||
      flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      item.heldSince !== undefined || item.deadAt !== undefined || item.pale !== undefined || item.glamour ||
      item.pose === 'air' || item.pose === 'out' || item.pose === 'under' ||
      (key !== 'field-la4/' + look + '_open' && key !== 'field-la4-dread/' + look + '_open') ||
      sink.now === undefined || stateSince === undefined || until === undefined ||
      sink.now < stateSince || sink.now >= until) return;

  // A Freeze moves both ends. Venom and chained blasts can extend just
  // the end: keep the heave running and defer the pickup, never replay it.
  const age = sink.now - stateSince;
  const up = ease(1 - (until - sink.now) / pickup);
  const recoil = 1 - ease(age / stagger);
  const t = age * 2 * Math.PI / ticksOf(.84);
  const breath = Math.sin(t) * (1 - up);
  let from: number, to: number, x: number, y: number;
  switch (look) {
    case 'enemy_la4_giant_dune_scorpion': {
      if (state !== 'recovery' && state !== 'wallStun' && state !== 'opening') return;
      // The tail lies behind the tower; heave the shell above the claws.
      const wrench = state === 'recovery' && item.card === 'B2' && until - stateSince >= wrenchSpan;
      from = .18; to = .49;
      x = -.105 * recoil + (wrench ? .068 : .024) * breath + .04 * up;
      y = -.105 * recoil + .041 * breath - .17 * up + (wrench ? .06 * (1 - up) : 0);
      break;
    }
    case 'enemy_la4_jackal_sun_archer':
      if (state !== 'beat' && state !== 'opening' && state !== 'recovery') return;
      // Rock back, then lift the shoulders off the planted bow and knee.
      from = .22; to = .68;
      x = -.16 * recoil + .036 * breath + .06 * up;
      y = -.07 * recoil + .055 * breath - .155 * up;
      break;
    case 'enemy_la4_cinder_dung_roller':
      if (state !== 'beat' && state !== 'blasted' && state !== 'opening') return;
      // Rock across the curved rim, leaving the lowest legs in the sand.
      from = .2; to = .62;
      x = .13 * recoil + .086 * breath - .105 * up;
      y = -.125 * recoil + .038 * Math.sin(2*t) * (1 - up) - .11 * up;
      break;
    case 'enemy_la4_sand_khan_of_the_jackals':
      if (state !== 'beat' && state !== 'opening' && state !== 'raise') return;
      // Tip the disc forward over the standard's grounded butt.
      from = .16; to = .85;
      x = .14 * recoil + .04 * breath - .14 * up;
      y = .1 * recoil + .05 * breath - .12 * up;
      break;
    case 'enemy_la4_gold_thief_on_a_sand_strider':
      if (state !== 'beat' && state !== 'opening') return;
      if (item.sandPlunge === 'collapse') {
        // Both cuts face right. Keep the saddle planted while the hind
        // foot lashes back and the beak stays buried until pickup.
        const points = [];
        const kick = (.5 + .5 * Math.cos(3*t)) ** 2;
        for (const v of [0, .4, .65, .82, 1]) {
          for (const u of [0, .22, .4, .6, .8, 1]) {
            const heel = u >= .22 && u <= .4 && v > .65 ? (v - .65) * kick : 0;
            const jam = Math.max(0, u - .6) * (.52 + .12 * recoil);
            points.push({ u, v, du: -.22 * heel * (1-up), dv: (jam - .45 * heel) * (1-up) });
          }
        }
        return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 6, points } };
      }
      // Pull the rider back through the saddle while the foreclaws hold.
      from = .16; to = .65;
      x = .12 * recoil - .052 * breath - .11 * up;
      y = .115 * recoil + .044 * Math.sin(2*t) * (1 - up) - .15 * up;
      break;
    default: return;
  }
  const dx = x * h * Math.sign(w), dy = y * h;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -from*h, to: -to*h, dx: dx*c - dy*s, dy: dx*s + dy*c };
}
