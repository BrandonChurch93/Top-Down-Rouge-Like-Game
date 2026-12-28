import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const look = 'enemy_la3_the_drowned_baron';

// Rows on the common 223px canvas, from the planted edge of the bend
// up to the collar. Above the collar the crown and bell move as one.
type Hinge = readonly [seat: number, collar: number];
type Cuts = { stand: Hinge; tell: Hinge; strike: Hinge; open: Hinge };
const cuts: Record<number, Cuts> = {
  // The first slam and its opening both leave the iron on the paving.
  1: { stand: [157, 54], tell: [151, 47], strike: [155, 92], open: [158, 94] },
  // Leave the trailing arm below the grille out of the recoil.
  2: { stand: [145, 69], tell: [148, 63], strike: [140, 88], open: [146, 95] },
  // The Toll reverses the low and high anchor poses. Brace above the knee.
  3: { stand: [144, 55], tell: [143, 82], strike: [150, 49], open: [143, 83] },
};

export function lordHitLA3(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || item.look !== look || (item.form !== 'boss' && item.form !== 'lord') ||
      item.state === 'entry' || item.state === 'break' || item.state === 'dying' ||
      item.deadAt !== undefined || item.heldSince !== undefined || item.glamour || item.pale !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      !w || !(h > 0) || !(progress >= 0 && progress < 1)) return;
  const phase = item.picture ?? 1;
  const poses = cuts[phase];
  if (!poses) return;
  const base = 'field-la3/' + look + (phase === 1 ? '' : '_phase' + phase);
  const pose = key === base ? 'stand' : key === base + '_tell' ? 'tell' :
    key === base + '_strike' ? 'strike' : key === base + '_open' ? 'open' : undefined;
  if (!pose) return;
  const [seat, collar] = poses[pose];

  // Pull, catch the weight, then unbrace. Scale the arc with the free
  // span so the low cuts don't shear as far as the raised shoulder.
  const beat = 3*progress, t = beat - Math.floor(beat), ease = t*t*(3 - 2*t);
  const pull = beat < 1 ? 1 - ease : 0;
  const catchUp = beat < 1 ? ease : beat < 2 ? 1 - ease : 0;
  const brace = beat < 1 ? 0 : beat < 2 ? ease : 1 - ease;
  const gain = (seat - collar)/100 * (pose === 'stand' ? 1 : pose === 'open' ? .65 : .8);
  const u = w*gain*(-.023*pull - (phase === 2 ? .019 : .009)*catchUp + .006*brace);
  const v = h*gain*(-.01*pull + (phase === 3 ? .019 : .026)*catchUp + .004*brace);
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: (seat - 223)*h/223, to: (collar - 223)*h/223, dx: u*c - v*s, dy: u*s + v*c };
}
