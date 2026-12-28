import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const keyS = settingNumber('boss_entry_key_s');
const second = ticksOf(keyS), third = ticksOf(2*keyS), settle = ticksOf(3*keyS);
const forge = 'enemy_la6_twin_forge_wardens';

function ease(p: number): number {
  const t = Math.min(1, Math.max(0, p));
  return t*t*(3 - 2*t);
}

/** Three named poses on the ring lock clock, then settle into the standing
 * cut. Never restart from visibility, spawn, gait or a restored scene. */
export function entryBendLA6(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { look, stateSince, until, form } = item;
  if (item.kind !== 'enemy' || item.state !== 'entry' || item.deadAt !== undefined ||
      item.pale !== undefined || item.glamour || item.pose === 'out' || item.pose === 'under' ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.untargetable | FLAG.open | FLAG.leaving | FLAG.down)) return;
  const hammer = look === forge && form === 'part';
  if (!hammer && form !== 'boss') return;
  const stand = (item.picture === 2 ? 'field-la6-dread/' : 'field-la6/') + look;
  if (key !== (look === forge ? stand + (hammer ? '_hammer' : '_cannon') : stand)) return;
  const now = sink.now;
  if (now === undefined || stateSince === undefined || until === undefined || !(now >= stateSince && now < until)) return;
  const t = now - stateSince, span = until - stateSince;
  if (span <= settle) return;
  // Keep the soles, claws and banner foot fixed. Only the painted weight
  // above the joint shifts; neither twin borrows the other's position.
  const lift = ease(t/second);
  const set = ease((t - second)/(third - second));
  const finish = ease((t - third)/(settle - third));
  const rest = 1 - ease((t - settle)/(span - settle));
  function hinge(side: number, down: number, base: number, joint: number, flap = 0): PictureBend {
    const u = side*w*rest, v = (down*rest + flap)*h;
    const c = Math.cos(rot), s = Math.sin(rot);
    return { dx: c*u - s*v, dy: s*u + c*v, from: -base*h, to: -joint*h };
  }
  switch (look) {
    case 'enemy_la6_basalt_behemoth':
      // Shoulder the column as a unit, then compress into the front stamp.
      return hinge(-.084 + .047*lift + .068*set, .18 - .125*lift - .12*set + .115*finish, .16, .41);
    case 'enemy_la6_ruin_arbalester':
      // Stock to shoulder, crank back toward the rear boot. No discharge.
      return hinge(-.037 + .064*lift - .079*finish, .094 - .03*lift - .124*set + .033*finish, .23, .54);
    case forge:
      if (hammer) return hinge(-.06 + .03*lift + .092*finish, .073 - .152*set + .105*finish, .1, .31);
      return hinge(.033*lift - .105*finish, .08 - .037*lift - .102*set + .077*finish, .2, .51);
    case 'enemy_la6_ember_wyrm': {
      // Brake over the talons, extend the neck, beat twice into hover.
      const wings = Math.sin(2*Math.PI*Math.max(0, t - third)/(span - third));
      return hinge(-.046 + .136*set - .082*finish, -.113 + .166*lift - .08*set, .29, .64, .088*wings*wings);
    }
    case 'enemy_la6_marshal_of_ruin':
      // Plant the standard before bringing the low blade across in salute.
      return hinge(-.055 + .044*lift + .068*finish, -.065 + .021*lift + .106*set - .113*finish, .13, .38);
    case 'enemy_la6_ashen_tithe_rider':
      // Bank over the saddle, counterweight the chests, then straighten.
      return hinge(.084 - .036*lift - .147*set + .124*finish, .117 - .074*lift + .032*set - .115*finish, .22, .57);
  }
}
