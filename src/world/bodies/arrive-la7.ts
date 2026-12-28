import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// Fixed and moving rows above the packed foot, then offsets in signed
// widths and heights. The final segment always lands on the standing cut.
type Offset = readonly [forward: number, down: number];
type Landing = readonly [fixed: number, moving: number, lead: Offset, catchUp: Offset, brace: Offset, ready?: Offset];
const landings: Record<string, Landing> = {
  // Iron boots catch the sickle hip; long paws take the ribs much lower.
  enemy_la7_redcap_cutthroat: [.17, .45, [-.11, .05], [.065, .098], [.028, -.033]],
  enemy_la7_gloam_hound: [.09, .50, [.088, -.078], [.042, .14], [-.046, .041]],
  // The slab keeps travelling after the heel stops, then locks back.
  enemy_la7_blackthorn_knight: [.16, .46, [-.076, .018], [.073, .102], [-.034, .033]],
  // Keep the cage and willow hoops rigid; their hems sweep past them.
  enemy_la7_will_o_wisp: [.40, .05, [-.16, -.083], [.085, -.012], [-.028, -.037]],
  enemy_la7_ring_weaver: [.29, .04, [-.126, -.025], [.039, -.067], [.065, -.016]],
  // Bend the stems above the basket, never through the bells.
  enemy_la7_cap_blight_toadstool: [.27, .51, [-.143, -.018], [.128, .058], [-.056, .009]],
  enemy_la7_glamour_changeling: [.20, .49, [-.077, .09], [.082, .017], [.015, -.039]],
  enemy_la7_gloom_piper: [.15, .43, [-.048, .025], [.058, .079], [.023, .048]],
  // The spear shoulder checks after the boot lands; the Countess
  // unfurls from her train before presenting the high hoop.
  enemy_la7_huntsman_of_the_glade: [.14, .41, [-.092, -.04], [.082, .103], [-.042, -.025], [.034, .014]],
  enemy_la7_armillary_countess: [.11, .55, [-.068, .107], [-.032, .044], [.064, -.042], [.021, -.029]],
};
const rest: Offset = [0, 0];

export function arriveLA7(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  const elite = item.form === 'elite' || item.form === 'namedElite' || item.form === 'veteran';
  const recruit = item.fieldRecruit === true && (item.form === 'helper' || item.form === 'event');
  if (item.kind !== 'enemy' || !(progress >= 0 && progress < 1) || (!elite && item.form !== 'regular' && !recruit) ||
      item.huntEntry !== undefined || item.rallyRise !== undefined ||
      item.state !== undefined || item.card || item.pose === 'air' || item.deadAt !== undefined ||
      item.pale !== undefined || item.glamour || item.splitterAge !== undefined || item.raiseRise !== undefined ||
      item.flags & (FLAG.stunned | FLAG.reduceMotion | FLAG.leaving)) return;
  const landing = landings[item.look];
  if (!landing || !item.look.startsWith('enemy_la7_')) return;
  const prefix = key.startsWith('field-la7-tough/') ? 'field-la7-tough/' :
    key.startsWith('field-la7-veteran/') ? 'field-la7-veteran/' : 'field-la7/';
  const base = prefix + item.look;
  if (key !== base && key !== base + '_stride') return;

  const [fixed, moving, lead, catchUp, brace, ready] = landing;
  const beat = progress * (elite ? 4 : 3);
  const t = beat - Math.floor(beat), eased = t * t * (3 - 2 * t);
  // A promoted regular holds the brace for the extra elite beat.
  const set = ready ?? brace;
  const a = beat < 1 ? lead : beat < 2 ? catchUp : beat < 3 ? brace : set;
  const b = beat < 1 ? catchUp : beat < 2 ? brace : elite && beat < 3 ? set : rest;
  const x = w * (a[0] + (b[0] - a[0]) * eased);
  const y = h * (a[1] + (b[1] - a[1]) * eased);
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -fixed * h, to: -moving * h, dx: x * c - y * s, dy: x * s + y * c };
}
