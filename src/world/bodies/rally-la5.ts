import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// The standing 149 x 192 plate carries the mallet at (69,123) and the
// left edge of the carved pillar at x=105. S1 grants the links, not S2.
export function standingRally(item: WorldItem, now: number | undefined, key: string,
  w: number, h: number, rot: number): PictureBend | undefined {
  const { state, stateSince, until } = item;
  if (key !== 'field-la5/enemy_la5_runecarver' || item.form !== 'regular' ||
      item.card !== 'Rally, War Banner' || (state !== 'tell' && state !== 'strike') ||
      item.deadAt !== undefined || item.pale !== undefined || item.glamour ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      now === undefined || stateSince === undefined || until === undefined ||
      now < stateSince || now >= until || !w || h <= 0) return;
  const t = (now - stateSince) / (until - stateSince);
  const pull = state === 'tell' ? Math.sin(Math.min(1, t / .76) * Math.PI / 2) : 0;
  const impact = state === 'strike' ? (1 - t) ** 2 : 0;
  const c = Math.cos(rot), s = Math.sin(rot);
  // Undo the generic attack lean in the local mesh. The pillar and both
  // soles stay planted while the sleeve follows the head across the coat.
  const xs = [0, 20, 46, 59, 79, 105, 149];
  const points = [0, 80, 112, 134, 149, 169, 192].flatMap(y => xs.map(x => {
    const u = x / 149, v = y / 192;
    const arm = x >= 59 && x <= 79 ? 1 : x === 46 ? .77 : 0;
    const weight = arm * (y === 112 || y === 134 ? 1 : y === 149 ? .4 : 0);
    const dx = (u - .5 + weight * (25 * impact - 14 * pull) / 149) * w;
    const dy = (y - 192 - weight * (19 * pull + 5 * impact)) * Math.abs(w) / 149;
    return { u, v, du: (c * dx + s * dy) / w - (u - .5), dv: (c * dy - s * dx) / h - (v - 1) };
  }));
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: xs.length, points } };
}
