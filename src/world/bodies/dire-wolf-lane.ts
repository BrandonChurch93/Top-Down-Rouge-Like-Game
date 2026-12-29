import type { PictureBend, WorldItem } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { FLAG } from '../sheets/words';

function ease(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
}

// The 192×115 standing wolf has its nose at (185,53), not at the
// leading paw. The lane starts at the hurt radius, not item.size.
export function direWolfLane(item: WorldItem, now: number | undefined, key: string,
  x: number, y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { state, stateSince, until, card } = item;
  if (item.form !== 'giant' || key !== 'field-la2/enemy_la2_dire_wolf' ||
      (card !== 'G2' && card !== 'Giant Cut-in, inherited giant Pack Flanker move') ||
      item.deadAt !== undefined || item.pale !== undefined || !w || !h ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  if (state !== 'tell' && state !== 'crouch' && state !== 'strike' && state !== 'recovery') return;
  const t = (now - stateSince) / (until - stateSince);
  const lock = state === 'tell' ? ease(t / .58) : state === 'recovery' ? 1 - ease(t / .65) : 1;
  const coil = state === 'tell' ? ease(t / .74) : state === 'crouch' ? ease(t * 2) : 0;
  const leap = state === 'strike' ? Math.sin(Math.PI * t) : 0;
  // Undo the field lean before turning to the committed bearing. A chain
  // can reverse on the crouch; the rider's new position is not the aim.
  const face = Math.sign(w), a = item.angle - rot;
  const turn = lock * Math.atan2(face * Math.sin(a), face * Math.cos(a));
  const c = Math.cos(turn), s = Math.sin(turn);
  const front = settingNumber('enemy_giant_hurt_radius_L');
  const dx = item.x - x + front * Math.cos(item.angle);
  const dy = item.y - y + front * Math.sin(item.angle);
  const noseX = (185/192 - .5)*w, noseY = (53/115 - 1)*h;
  const tx = lock * (dx*Math.cos(rot) + dy*Math.sin(rot) - noseX);
  const ty = lock * (dy*Math.cos(rot) - dx*Math.sin(rot) - noseY);
  const cols = [0, 59, 108, 149, 165, 185, 192];
  const points = [0, 42, 53, 61, 69, 82, 115].flatMap(row => cols.map(col => {
    // Haunches gather, forelegs reach and the lower jaw snaps shut.
    // The fight already supplies the full travel along the lane.
    const paw = ease((row - 69)/40);
    const jaw = ease((col - 165)/15) * ease((row - 53)/13) * (1 - paw);
    const u = col/192, v = row/115;
    const px = u - 185/192, py = v - 53/115;
    const sx = w * (px * (1 - .14*coil) + paw * (u - .5) * (.18*leap - .24*coil));
    const sy = h * (py * (1 - .2*coil) - .07*leap*paw + jaw*(.04*coil - .055*leap));
    return { u, v, du: (tx + c*sx - s*sy)/w - px, dv: (ty + s*sx + c*sy)/h - py };
  }));
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: cols.length, points } };
}
