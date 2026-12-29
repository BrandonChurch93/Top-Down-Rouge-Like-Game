import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/settings';
import { stepSeconds } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const run = settingNumber('speed_run') * settingNumber('knight_ride_speed_L_s');
const radians = stepSeconds() * 2 * Math.PI;
const roc = 'enemy_la4_great_roc';

function rocTravel(item: WorldItem, key: string, now: number, cycle: number,
  w: number, h: number, rot: number): PictureBend | undefined {
  const { state, stateSince, until } = item;
  // Flight to the centre ends on arrival, not on the nominal start tick.
  if (stateSince === undefined || now < stateSince ||
      (state !== 'toMiddle' && (until === undefined || now >= until))) return;
  const open = (item.flags & FLAG.open) !== 0;
  const cut = roc + (open ? '_open' : '');
  if (key !== 'field-la4/'+cut && key !== 'field-la4-dread/'+cut) return;
  let from: number, to: number, x: number, y: number;
  if (open) {
    if (item.pose === 'air' || (state !== 'perch' && state !== 'opening' && state !== 'beat')) return;
    // The folded tips already drag on the sand in the open cut. Breathe
    // through the shoulders, leaving the column and lower feathers still.
    const breath = Math.sin(1.45 * cycle);
    from = .28; to = .57;
    x = .012 * breath;
    y = .034 * breath;
    // Buck interrupts the wingbeat directly, without entering perch.
    // Rock back on the planted talons, then lift into the next flight.
    if (state === 'beat' && until !== undefined && until > stateSince) {
      const p = (now - stateSince) / (until - stateSince);
      const stall = Math.max(0, 1 - p / .16) ** 2;
      const lift = Math.max(0, (p - .86) / .14) ** 2;
      from = .24;
      to = .68;
      x += -.16 * stall + .035 * lift;
      y += -.11 * stall + .07 * Math.sin(Math.PI * Math.min(1, p / .16)) - .18 * lift;
    }
  } else {
    if (item.pose !== 'air' || (state !== 'flight' && state !== 'rest' && state !== 'toMiddle')) return;
    // High primaries above the shoulder (row 80/209), with the lower
    // hinge clear of the talons. Hover still needs a full downstroke.
    const t = 1.22 * cycle;
    from = .47; to = .94;
    x = .061 * Math.sin(t);
    y = .045 - .134 * Math.cos(t) + .025 * Math.sin(2*t);
  }
  const dx = Math.sign(w)*x*h, dy = y*h;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -from*h, to: -to*h, dx: c*dx - s*dy, dy: s*dx + c*dy };
}

export function travelBendLA4(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { look, state, speed, since } = item;
  if (item.kind !== 'enemy' || item.form !== 'boss' || item.card || item.deadAt !== undefined ||
      item.pale !== undefined || item.glamour || item.heldSince !== undefined ||
      item.pose === 'under' || item.pose === 'out' ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      since === undefined || sink.now === undefined) return;
  const age = sink.now - since - (item.heldTicks ?? 0);
  if (age < 0) return;
  const cycle = age * radians;
  if (look === roc) return rocTravel(item, key, sink.now, cycle, w, h, rot);
  if (item.pose === 'air' || item.flags & FLAG.open || !speed || speed <= 0 ||
      (key !== 'field-la4/'+look && key !== 'field-la4-dread/'+look)) return;
  if (state !== 'rest' && !(state === 'approach' && look === 'enemy_la4_giant_dune_scorpion') &&
      !((state === 'run' || state === 'gate') && look === 'enemy_la4_gold_thief_on_a_sand_strider')) return;

  // The Runner's run has no fixed end. Keep phase on the body's running
  // clock, not the attack window or instantaneous speed (which can jump).
  let from: number, to: number, x: number, y: number;
  switch (look) {
    case 'enemy_la4_giant_dune_scorpion': {
      // Oppose the high sting to the short, repeated loads of the tower.
      // The lower bend stops above the open pincers and planted legs.
      const t = cycle * 1.65;
      from = .45; to = .82;
      x = -.075 * Math.sin(t) + .012 * Math.sin(4*t);
      y = .023 * Math.cos(2*t) + .009 * Math.sin(4*t);
      break;
    }
    case 'enemy_la4_jackal_sun_archer': {
      // The belt springs up over the loaded knee; carry the nocked bow
      // and drawing hand together, without drawing the string.
      const t = cycle * 1.38;
      from = .12; to = .59;
      x = .054 * Math.sin(t);
      y = -.054 * Math.sin(t - .4)**2;
      break;
    }
    case 'enemy_la4_cinder_dung_roller': {
      // Waddle under the shell and heave the rear sphere over each step.
      const t = cycle * 2.1;
      from = .21; to = .69;
      x = .052 * Math.sin(t) + .017 * Math.sin(2*t);
      y = .041 * Math.cos(2*t - .7);
      break;
    }
    case 'enemy_la4_sand_khan_of_the_jackals': {
      // Keep the low blade quiet while the mantle and high disc sway.
      const t = cycle * .94;
      from = .32; to = .77;
      x = .042 * Math.sin(t - .5);
      y = .025 * Math.cos(2*t);
      break;
    }
    case 'enemy_la4_gold_thief_on_a_sand_strider': {
      // Settle into the saddle late in the bound, above the Strider's feet.
      const t = cycle * 2.65;
      from = .27; to = .68;
      x = -.068 * Math.cos(t);
      y = .061 * Math.sin(t - .6) + .017 * Math.sin(2*t);
      break;
    }
    default: return;
  }
  const weight = Math.min(1, speed / run) * h;
  const dx = Math.sign(w)*x*weight, dy = y*weight;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -from*h, to: -to*h, dx: c*dx - s*dy, dy: s*dx + c*dy };
}
