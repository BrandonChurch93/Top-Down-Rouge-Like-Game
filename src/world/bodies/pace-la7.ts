import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const walker = /^field-la7(?:-tough)?\/enemy_la7_(redcap_cutthroat|gloam_hound|blackthorn_knight)(?:_stride)?$/;
const court = /^field-la7(?:-veteran)?\/enemy_la7_(huntsman_of_the_glade|armillary_countess)$/;

export function paceLA7(item: WorldItem, key: string, w: number, h: number, rot: number,
  cycle: number): PictureBend | undefined {
  if (item.state !== undefined || item.pose === 'air' || item.glamour || item.pale !== undefined ||
      item.deadAt !== undefined || item.flags & (FLAG.stunned | FLAG.reduceMotion | FLAG.leaving)) return;
  const body = walker.exec(key)?.[1] ?? court.exec(key)?.[1];
  if (!body) return;

  // One full transfer between alternate feet; two heel loads. A delayed
  // second harmonic lets the weight settle after contact, before lift.
  const a = cycle * 2 * Math.PI;
  const side = Math.cos(a), pass = Math.sin(a);
  let foot: number, shoulder: number, forward: number, down: number;
  switch (body) {
    case 'redcap_cutthroat':
      // Swing the sickle hip across the planted iron boots.
      foot = .17; shoulder = .45;
      forward = .055 * side + .024 * pass;
      down = .034 * Math.cos(2 * a) - .018 * pass;
      break;
    case 'gloam_hound':
      // Fold the long legs under the ribs on landing, then reach through
      // the collar. The forepaw catch is deeper than the hindpaw gather.
      foot = .09; shoulder = .50;
      forward = .068 * pass - .027 * Math.cos(2 * a);
      down = .063 * Math.cos(2 * a - .38) + .022 * side;
      break;
    case 'blackthorn_knight':
      // The shield continues forward after the heel stops.
      foot = .16; shoulder = .46;
      forward = .039 * Math.cos(a - .72) + .016 * Math.sin(2 * a);
      down = .032 * Math.cos(2 * a - .88) + .009 * side;
      break;
    case 'huntsman_of_the_glade':
      // Drive the spear shoulder over the leading boot; keep the
      // antlers and mantle together above the belt on the single cut.
      foot = .14; shoulder = .41;
      forward = .057 * Math.cos(a - .42) - .019 * Math.sin(2 * a);
      down = .044 * Math.cos(2 * a - .68);
      break;
    case 'armillary_countess':
      // Transfer across the broad train before lifting the hoop and mask.
      foot = .11; shoulder = .55;
      forward = .047 * Math.sin(a - .55);
      down = .017 * Math.cos(2 * a - 1.04) + .006 * side;
      break;
    default: return;
  }
  const x = w * forward, y = h * down, c = Math.cos(rot), s = Math.sin(rot);
  return { from: -foot * h, to: -shoulder * h, dx: x * c - y * s, dy: x * s + y * c };
}
