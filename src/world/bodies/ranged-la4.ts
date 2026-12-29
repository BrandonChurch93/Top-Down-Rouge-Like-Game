import type { WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { boltBendLA4 } from './bolt-la4';

const INK = 0x19131b;
// Branches of the same scorched dome on the two 192 x 174 cuts.
const cracks = [
  [101, 110, 81, 99], [81, 99, 82, 83], [82, 83, 64, 78],
  [81, 99, 60, 100], [101, 110, 112, 128], [101, 110, 118, 105],
  [118, 105, 137, 115], [137, 115, 134, 93], [134, 93, 123, 80],
] as const;

export function rangedLA4(item: WorldItem, sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number): void {
  const bow = item.look === 'enemy_la4_sun_cult_archer' && item.card === 'Single Bolt, Skirmisher';
  const standing = key === 'field-la4/' + item.look;
  if ((item.form !== 'regular' && item.form !== 'event' && item.form !== 'helper') ||
    item.deadAt !== undefined ||
    item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable) || (!standing && !key.endsWith('_tell')) ||
    item.stateSince === undefined || item.until === undefined) return;
  if (!bow && !(item.look === 'enemy_la4_cinder_scarab' && item.card === 'Lit Fuse, Sapper')) return;
  const now = sink.now ?? item.stateSince;
  if (now < item.stateSince || now >= item.until) return;
  const fired = bow && standing && (item.state === 'strike' ||
    ((item.state === 'recover' || item.state === 'recovery') && now - item.stateSince < 6));
  if (!fired && item.state !== 'tell') return;
  const t = item.flags & FLAG.reduceMotion ? 1 : (now - item.stateSince) / (item.until - item.stateSince);
  const c = Math.cos(rot), s = Math.sin(rot), dx = w / 192, dy = h / (bow ? 186 : 174);
  const scale = Math.abs(dx);
  // Before the legs tuck, the same fork sits at (81,85) instead of (81,99).
  const origin = bow ? 186 : standing ? 174 + 14 : 174;
  const line = (u: number, v: number, a: number, b: number, thick: number, rgb: number) => {
    const mx = ((u + a) / 2 - 96) * dx, my = ((v + b) / 2 - origin) * dy;
    const vx = (a - u) * dx, vy = (b - v) * dy;
    sink.add('box', x + c * mx - s * my, y + s * mx + c * my,
      Math.hypot(vx, vy) + scale, thick * scale, rot + Math.atan2(vy, vx), rgb, 1);
  };
  if (bow) {
    if (fired) {
      // Standing art has a crimson shaft baked through the glove. Follow
      // its recoil until the next nock; the projectile paints separately.
      const bend = boltBendLA4(item, sink, key, x, y, w, h, rot);
      x += bend?.dx ?? 0;
      y += bend?.dy ?? 0;
      line(92, 60, 186, 60, 6, INK);
      line(171, 60, 185, 60, 14, INK);
      line(170, 60, 184, 60, 5, 0xab7437);
      return;
    }
    const draw = Math.min(1, t / .78), pull = 111 - 48 * draw * (2 - draw);
    const tips = standing ? [[139, 12], [127, 103]] as const : [[129, 12], [120, 104]] as const;
    for (const [u, v] of tips) {
      line(u, v, pull, 61, 4, INK);
      line(u, v, pull, 61, 1.8, 0xffe4a2);
    }
    // Repaint the baked horizontal point as a dark gold socket, so only
    // the nocked point carries crimson, even on a steep or mirrored shot.
    line(68, 61, 188, 61, 7, INK);
    line(170, 61, 185, 61, 14, INK);
    line(170, 61, 184, 61, 5, 0xab7437);
    line(pull, 61, 158, 61, 3.7, 0xeac174);
    const bx = x + c * 62 * dx + s * 125 * dy, by = y + s * 62 * dx - c * 125 * dy;
    const length = (36 - 10 * draw) * scale;
    const ux = Math.cos(item.angle), uy = Math.sin(item.angle);
    const tx = bx + ux * length, ty = by + uy * length;
    sink.add('box', bx + ux * length / 2, by + uy * length / 2, length, 8 * scale, item.angle, INK, 1);
    sink.add('box', bx + ux * length / 2, by + uy * length / 2, length, 4 * scale, item.angle, 0xffdf91, 1);
    sink.add('tri', tx, ty, 27 * scale, 22 * scale, item.angle, INK, 1);
    sink.add('tri', tx, ty, 20 * scale, 14 * scale, item.angle, 0xcd2449, 1);
  } else {
    const tough = key.startsWith('field-la4-tough/');
    for (let i = 0; i < cracks.length; i++) {
      const [u,v,a,b] = cracks[i]!;
      const heat = Math.min(1, Math.max(0, t * 2 - (i % 3) * .32));
      if (!heat) continue;
      const endX = u + (a - u) * heat, endY = v + (b - v) * heat;
      line(u, v, endX, endY, 5 + t * 4, tough ? 0x3c2319 : 0xb9440c);
      line(u, v, endX, endY, 2 + t * 3, tough ? 0xfffef3 : 0xffbf47);
    }
    // EN16: the left seam bends at the fork and ends at the dome's heart.
    // Plant with a full fuse, burn to the fork as the shell heats, then
    // shorten the last leg into the centre. No pulse or separate ground mark.
    const burn = Math.max(0, (t - .25) / .75);
    const outer = Math.min(1, burn * 2), inner = Math.max(0, burn * 2 - 1);
    const tipX = 55 + 26 * outer + 20 * inner, tipY = 102 - 3 * outer + 11 * inner;
    const capped = sink.flashing === 'off' || sink.flashing === 'reduced';
    const seam = (thick: number, colour: number) => {
      if (outer < 1) line(tipX, tipY, 81, 99, thick, colour);
      if (inner < 1) line(81 + 20 * inner, 99 + 11 * inner, 101, 110, thick, colour);
    };
    seam(9, INK);
    seam(4, capped ? 0xdc8033 : 0xff962a);
    line(tipX - 5, tipY + 5, tipX + 5, tipY - 5, 14, INK);
    line(tipX - 4, tipY + 4, tipX + 4, tipY - 4, 10, 0xe8550e);
    line(tipX - 3, tipY + 3, tipX + 3, tipY - 3, 7, capped ? 0xffbf47 : 0xffffcf);
  }
}
