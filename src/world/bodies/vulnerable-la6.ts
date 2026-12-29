import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const forge = 'enemy_la6_twin_forge_wardens';
const pulse = ticksOf(.20); // LA6 card: the breath in the held opening.

function ease(t: number): number {
  const p = Math.min(1, Math.max(0, t));
  return p*p*(3 - 2*p);
}

export function vulnerableLA6(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { look, form, flags, stateSince, until, state } = item;
  const hammer = look === forge && form === 'part';
  if (item.kind !== 'enemy' || (!hammer && form !== 'boss') || !(flags & FLAG.open) ||
      flags & (FLAG.stunned | FLAG.reduceMotion | FLAG.down | FLAG.leaving | FLAG.untargetable) ||
      item.deadAt !== undefined || item.pale !== undefined || item.glamour ||
      state === 'dying' || state === 'break' || item.pose === 'air') return;
  const role = look === forge ? (hammer ? '_hammer' : '_cannon') : '';
  if (key !== (item.picture === 2 ? 'field-la6-dread/' : 'field-la6/') + look + role + '_open') return;

  // forgePose supplies the struck body's own two ticks, even when Hammer
  // staggers across an uninterrupted Cannon tell. Never time from the hit flash.
  const now = sink.now;
  if (now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  const age = now - stateSince, span = until - stateSince;
  const fall = 1 - ease(age / Math.min(pulse, span/4));
  const rise = ease(1 - (until - now) / Math.min(2*pulse, span/3));
  const held = 1 - fall - rise;
  const pant = Math.sin(Math.PI * 2 * age / pulse);
  const heave = Math.sin(Math.PI * age / (2*pulse));

  // The cut itself is the low point. Fall into it, breathe, then draw
  // upright in the last two beats without ever shifting a planted foot.
  function bend(from: number, to: number, side: number, down: number): PictureBend {
    const u = side*w, v = down*h, c = Math.cos(rot), s = Math.sin(rot);
    return { from: -from*h, to: -to*h, dx: c*u - s*v, dy: s*u + c*v };
  }
  switch (look) {
    case 'enemy_la6_ember_wyrm': {
      // S1 clears its card on impact. Only the open perch brakes on
      // the wing knuckles and gathers for lift; a slab vent is not a dive.
      if (state !== 'perch') return;
      const plant = ease(age / (pulse * .45)) * fall;
      return bend(.15, .79, .08*fall - .06*plant + .045*rise,
        -.18*fall + .24*plant + .042*pant*held - .31*rise);
    }
    case 'enemy_la6_basalt_behemoth': // Set the shoulder against the column.
      return bend(.19, .57, -.055*fall - .036*rise, -.12*fall + .023*heave*held - .105*rise);
    case 'enemy_la6_ruin_arbalester': // Wipe the visor above the lowered stock.
      return bend(.43, .76, -.064*fall + .028*heave*held + .042*rise, -.07*fall + .017*pant*held - .098*rise);
    case forge:
      if (state !== 'opening') return;
      // Leave the hammer head or the cannon mouths resting on the tiles.
      return hammer
        ? bend(.24, .58, -.07*fall - .05*rise, -.096*fall + .02*pant*held - .12*rise)
        : bend(.29, .66, -.082*fall + .012*pant*held - .068*rise, -.063*fall + .024*heave*held - .09*rise);
    case 'enemy_la6_marshal_of_ruin': // Fan the spent standard above the sword.
      return bend(.26, .55, -.052*fall + .018*pant*held - .038*rise, -.106*fall + .019*heave*held - .09*rise);
    case 'enemy_la6_ashen_tithe_rider': // Skid back in the saddle; gather the reins.
      return bend(.32, .7, .105*fall + .015*pant*held + .068*rise, -.04*fall + .02*pant*held - .077*rise);
  }
}
