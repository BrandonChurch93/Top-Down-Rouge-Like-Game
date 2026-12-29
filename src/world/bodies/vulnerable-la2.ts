import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

function ease(t: number): number {
  const u = Math.min(1, Math.max(0, t));
  return u*u*(3-2*u);
}

// Broken Hunt Count: brace against the straight staff instead of bending
// the staff with the whole chest. Follow its slant on the 265 x 320 cut.
function brokenCount(hold: number, breath: number): PictureBend {
  const points = [];
  for (const y of [0, 72, 110, 146, 178, 207, 242, 280, 320]) {
    const shaft = 231 - .114 * y;
    for (const x of [0, 72, 106, 143, shaft - 29, shaft - 7, 265]) {
      const muzzle = x >= 143 && x < shaft - 7 && y >= 110 && y <= 146;
      const paw = x === 106 && y >= 207 && y <= 242;
      const pelt = x >= 72 && x <= 143 && y >= 146 && y <= 178;
      const dx = muzzle ? 12 * hold : paw ? -8 * hold : 0;
      const dy = (muzzle ? 15 * hold : paw ? 18 * hold : 0) + (pelt ? 9 * hold + 5 * breath : 0);
      points.push({ u: x / 265, v: y / 320, du: dx / 265, dv: dy / 320 });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 7, points } };
}

/** A won opening, not the recovery of a missed attack. The fight moves
 * both act endpoints during a freeze, so don't subtract lifetime holds. */
export function vulnerableLA2(item: WorldItem, sink: WorldSink, key: string, _x: number, _y: number,
  w: number, h: number, rot: number): PictureBend | undefined {
  const { flags, look, stateSince, until, state, pose } = item;
  const now = sink.now;
  if (item.form !== 'boss' || !(flags & FLAG.open) ||
    flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
    item.deadAt !== undefined || item.brokenAt !== undefined || item.pale !== undefined || item.glamour ||
    pose === 'air' || pose === 'out' || pose === 'under' || state === 'dying' || state === 'break' ||
    key !== (item.picture === 2 ? 'field-la2-dread/' : 'field-la2/') + look + '_open' ||
    now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until ||
    !(h > 0) || !w) return;

  const t = (now-stateSince)/(until-stateSince);
  // Drop into the cut, stay visibly winded, then straighten only as the
  // opening runs out. No backswing or aim towards the rider.
  const fold = ease(t/.16), rise = ease((t-.76)/.24);
  const hold = fold*(1-rise);
  const breath = hold*Math.sin(4*Math.PI*t);
  let from: number, to: number, lean: number, drop: number;
  switch (look) {
    case 'enemy_la2_hollowmoon_owl':
      if (state !== 'wingStagger') return;
      // Sink the eyes and high wing together, leaving both talons on the log.
      from = 31/223; to = 85/223;
      lean = -.035*hold;
      drop = .124*hold + .018*breath;
      break;
    case 'enemy_la2_hollow_sentinel':
      // Sockets sag over the split ember; leave the broad root fingers down.
      from = 52/260; to = 131/260;
      lean = .046*hold - .035*rise;
      drop = .088*hold + .027*breath - .061*rise;
      break;
    case 'enemy_la2_briar_huntmistress':
      // Bow tip vibrates above the jammed grip as the hood sinks to one knee.
      from = 84/320; to = 203/320;
      lean = -.073*hold + .036*hold*(1-t)*Math.sin(10*Math.PI*t);
      drop = .086*hold + .014*breath - .057*rise;
      break;
    case 'enemy_la2_rotcap_sporemother':
      // Rock the broad cap over the slack sack, not the hanging fingertips.
      from = 93/320; to = 204/320;
      lean = hold*(.024 + .063*Math.cos(2*Math.PI*t));
      drop = .102*hold + .033*breath - .048*rise;
      break;
    case 'enemy_la2_wolfmother_thane':
      if (item.picture === 2 && state === 'beat') return brokenCount(hold, breath);
      // Muzzle folds towards the staff; let the high pelt heave above the paw.
      from = 87/320; to = 156/320;
      lean = .071*hold - .032*rise;
      drop = .063*hold + .019*breath - .042*rise;
      break;
    case 'enemy_la2_reliquary_hart':
      // The high chest swings past the bowed head before the strap pulls taut.
      from = 31/238; to = 105/238;
      lean = hold*(.059 + .058*Math.sin(2*Math.PI*t)) - .046*rise;
      drop = .076*hold + .027*breath - .066*rise;
      break;
    default: return;
  }
  const dx = w*lean, dy = h*drop;
  return {
    from: -h*from, to: -h*to,
    dx: Math.cos(rot)*dx - Math.sin(rot)*dy,
    dy: Math.sin(rot)*dx + Math.cos(rot)*dy,
  };
}
