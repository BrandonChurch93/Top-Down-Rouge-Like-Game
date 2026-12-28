import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const archon = 'enemy_la8_the_dawn_archon';

// Rows from the top of each packed cut: lower edge of the flex, then
// the ring carried with the visor. Open cuts already bow the head.
type Rows = readonly [root: number, halo: number];
type Crown = Record<'stand' | 'tell' | 'strike' | 'open', Rows>;
const crowns: Record<1 | 2 | 3, Crown> = {
  // Above the folded wings and the R1 spear socket.
  1: { stand: [68, 29], tell: [67, 28], strike: [94, 43], open: [96, 56] },
  // Keep the paired rings together; the slab signal stays below them.
  2: { stand: [55, 22], tell: [58, 26], strike: [66, 33], open: [86, 56] },
  // R6's highest bronze covert is at .36 of 261, above both blade fans.
  3: { stand: [80, 49], tell: [78, 46], strike: [86, 57], open: [103, 75] },
};

function ease(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return u*u*(3-2*u);
}

export function lordHitLA8(item: WorldItem, key: string, w: number, h: number,
  rot: number, progress: number): PictureBend | undefined {
  const { look, form, state, flags, picture = 1 } = item;
  if (item.kind !== 'enemy' || look !== archon || (form !== 'boss' && form !== 'lord') ||
      (picture !== 1 && picture !== 2 && picture !== 3) || !(progress >= 0 && progress < 1) ||
      state === 'entry' || state === 'break' || state === 'dying' || state === 'dead' ||
      item.deadAt !== undefined || item.pale !== undefined || item.glamour ||
      item.heldSince !== undefined || flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion)) return;

  const base = 'field-la8/'+look+(picture === 1 ? '' : '_phase'+picture);
  // Recovery may still carry the strike. Use the actual painted pose.
  const pose = key === base ? 'stand' : key === base+'_tell' ? 'tell' :
    key === base+'_strike' ? 'strike' : key === base+'_open' ? 'open' : undefined;
  if (!pose || (state === 'tell' && pose === 'strike') || (state === 'strike' && pose === 'tell')) return;
  const [root, halo] = crowns[picture][pose];
  const scale = h/(picture === 3 ? 261 : 320);
  // Lift at contact, catch the weight, then square the visor. Limit the
  // added dip to a small share of the strip even over the stamping pose.
  const t = progress*3, catchUp = ease(t), square = ease(t-1);
  const travel = scale*(root-halo)*(1-ease(t-2))*(pose === 'open' ? .12 : .17);
  const x = Math.sign(w)*travel*(-.72-.28*catchUp+1.14*square);
  const y = travel*(-.18+.66*catchUp-.39*square);
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: root*scale-h, to: halo*scale-h, dx: x*c-y*s, dy: x*s+y*c };
}
