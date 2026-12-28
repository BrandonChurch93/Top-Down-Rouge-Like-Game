import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const warden = 'enemy_la2_the_horned_warden';
// Heights above the hoof on the 320 x 234 plates. Stop the bend below
// the brow so the rack moves as one piece, even over the axe in III.
const phases = [
  { foot: 35, stand: 140, tell: 126, strike: 115, open: 97 },
  { foot: 42, stand: 131, tell: 119, strike: 112, open: 86 },
  { foot: 39, stand: 103, tell: 99, strike: 91, open: 70 },
];

export function lordHitLA2(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  if (item.look !== warden || (item.form !== 'boss' && item.form !== 'lord') ||
      item.state === 'entry' || item.state === 'break' || item.state === 'dying' ||
      item.deadAt !== undefined || item.pale !== undefined || item.glamour || item.heldSince !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      !(progress >= 0 && progress <= 1)) return;
  const phase = item.picture ?? 1;
  const rows = phases[phase - 1];
  if (!rows) return;
  const base = 'field-la2/' + warden + (phase === 1 ? '' : '_phase' + phase);
  const cut = key === base ? 'stand' : key === base + '_tell' ? 'tell' :
    key === base + '_strike' ? 'strike' : key === base + '_open' ? 'open' : undefined;
  if (!cut) return;

  // Catch at the shoulder, settle the mantle, then release. Keep the
  // active rack within a few painted pixels of its attacking sockets.
  const beat = progress*3;
  const t = beat - Math.min(2, Math.floor(beat));
  const ease = t*t*(3 - 2*t);
  const pull = beat < 1 ? .6 + .4*ease : beat < 2 ? 1 - .8*ease : .2*(1 - ease);
  const dip = beat < 1 ? -.4 + .55*ease : beat < 2 ? .15 + .85*ease : 1 - ease;
  const span = rows[cut] - rows.foot;
  const u = -w/320 * Math.min(cut === 'stand' ? 6 : 3.5, span*.065)*pull;
  const v = h/234 * span*.042*dip;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -h*rows.foot/234, to: -h*rows[cut]/234, dx: u*c - v*s, dy: u*s + v*c };
}
