import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const walker = /^field-la7(?:-tough)?\/enemy_la7_(redcap_cutthroat|gloam_hound|blackthorn_knight|will_o_wisp|cap_blight_toadstool|glamour_changeling|ring_weaver|gloom_piper)(?:_stride)?$/;
const court = /^field-la7(?:-veteran)?\/enemy_la7_(huntsman_of_the_glade|armillary_countess)$/;

export function paceLA7(item: WorldItem, key: string, w: number, h: number, rot: number,
  cycle: number): PictureBend | undefined {
  if ((item.speed ?? 0) <= 0 || item.card || item.state !== undefined || item.pose === 'air' ||
      item.glamour || item.pale !== undefined || item.emptyBanner || item.splitterAge !== undefined ||
      item.deadAt !== undefined || item.flags & (FLAG.stunned | FLAG.reduceMotion | FLAG.leaving)) return;
  const body = walker.exec(key)?.[1] ?? court.exec(key)?.[1];
  if (!body) return;

  // One full transfer between alternate feet; two heel loads. A delayed
  // second harmonic lets the weight settle after contact, before lift.
  const a = cycle * 2 * Math.PI;
  const side = Math.cos(a), pass = Math.sin(a);
  let fixed: number, moving: number, forward: number, down: number;
  switch (body) {
    case 'redcap_cutthroat':
      // Swing the sickle hip across the planted iron boots.
      fixed = .17; moving = .45;
      forward = .055 * side + .024 * pass;
      down = .034 * Math.cos(2 * a) - .018 * pass;
      break;
    case 'gloam_hound':
      // Fold the long legs under the ribs on landing, then reach through
      // the collar. The forepaw catch is deeper than the hindpaw gather.
      fixed = .09; moving = .50;
      forward = .068 * pass - .027 * Math.cos(2 * a);
      down = .063 * Math.cos(2 * a - .38) + .022 * side;
      break;
    case 'blackthorn_knight':
      // The shield continues forward after the heel stops.
      fixed = .16; moving = .46;
      forward = .039 * Math.cos(a - .72) + .016 * Math.sin(2 * a);
      down = .032 * Math.cos(2 * a - .88) + .009 * side;
      break;
    case 'huntsman_of_the_glade':
      // Drive the spear shoulder over the leading boot; keep the
      // antlers and mantle together above the belt on the single cut.
      fixed = .14; moving = .41;
      forward = .057 * Math.cos(a - .42) - .019 * Math.sin(2 * a);
      down = .044 * Math.cos(2 * a - .68);
      break;
    case 'armillary_countess':
      // Transfer across the broad train before lifting the hoop and mask.
      fixed = .11; moving = .55;
      forward = .047 * Math.sin(a - .55);
      down = .017 * Math.cos(2 * a - 1.04) + .006 * side;
      break;
    case 'will_o_wisp':
      // Reverse the hinge: the iron cage floats intact, the tatters trail.
      fixed = .40; moving = .05;
      forward = -.064 + .077 * pass;
      down = -.034 * (1 + side);
      break;
    case 'cap_blight_toadstool':
      // The four-foot basket plants first. Flex only the narrow stems,
      // carrying all three bells together above the upper joint.
      fixed = .27; moving = .51;
      forward = .107 * Math.sin(a - .76);
      down = .025 * Math.cos(2 * a - .64);
      break;
    case 'glamour_changeling':
      // Swing the mirror and mask together across the ragged hem.
      fixed = .20; moving = .49;
      forward = .052 * side - .018 * Math.sin(2 * a);
      down = .026 * Math.cos(2 * a) + .014 * pass;
      break;
    case 'ring_weaver':
      // Sweep the narrow train under the rigid willow hoops.
      fixed = .29; moving = .04;
      forward = .089 * Math.sin(a - .38);
      down = -.019 * (1 - Math.cos(2 * a));
      break;
    case 'gloom_piper':
      // Slow shuffle under the mantle. Pipes and chimes travel together;
      // the crest pivot belongs only to the trill.
      fixed = .15; moving = .43;
      forward = .029 * Math.sin(a - .62);
      down = .023 * Math.cos(2 * a - .81) + .009 * pass;
      break;
    default: return;
  }
  const x = w * forward, y = h * down, c = Math.cos(rot), s = Math.sin(rot);
  return { from: -fixed * h, to: -moving * h, dx: x * c - y * s, dy: x * s + y * c };
}
