import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT } from './numbers';

const witch = 'field-la2/enemy_la2_elder_briar_witch';

// Only the accepted slow patch, never the two bolts or their predicted X.
// The neutral painter owns the broken rim and supplies the wall-cut sink.
export function hexCross(it: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>): void {
  if (it.kind !== 'warning' || it.look !== 'neutral' || it.shape !== 'circle' ||
      it.mark !== 'patch.cross' || it.card !== 'Crossed Hex-Wands, Elder Briar Witch' ||
      (it.form !== 'tell' && it.form !== 'live')) return;
  const r = it.size;
  if (!(r > 0 && Number.isFinite(r))) return;
  const now = sink.now, end = it.endAt, kept = it.keptUntil;
  const still = (it.flags & REDUCE_MOTION_BIT) !== 0;
  const ink = 0x271b13;
  const art = sink.part && frameInfo(witch);
  const painted = art && art.w === 320 && art.h === 171 && !cutting(sink, it.x, it.y, .81 * r);
  // Barbed wood between the Witch's gem and glove. Level the sloping
  // shaft before turning each half out from the accepted crossing.
  const twig = (x: number, y: number, a: number, w: number, h: number, tint: number, alpha: number) => {
    const slope = Math.atan2(h * 11 / 23, w);
    sink.part!(witch, x, y, 320 * w / 26, 171 * h / 23, a - slope, tint, alpha,
      102 / 320, 35.5 / 171, false, x - w / 2, y - h / 2, x + w / 2, y + h / 2);
  };
  if (kept !== undefined) {
    if (now === undefined || end === undefined || now < end || now >= kept) return;
    // Break the crossing immediately at cutoff. Four spent barbs fold flat.
    const key = still ? 2 : Math.floor(3 * (now - end) / (kept - end));
    for (let i = 0; i < 4; i++) {
      const a = (i + .5) * Math.PI / 2;
      const x = it.x + r * .38 * Math.cos(a), y = it.y + r * .38 * Math.sin(a);
      const length = r * (.34 - key * .08), turn = a + .4 + key * .48;
      if (painted) {
        twig(x, y, turn, length, .16 * r, 0xbea17c, .85);
        continue;
      }
      sink.add('tri', x, y, length, r * .16, turn, ink, .85);
      sink.add('tri', x, y, length * .65, r * .08, turn, 0xa1804a, .85);
    }
    return;
  }
  if (now !== undefined && end !== undefined && now >= end) return;
  const live = it.form === 'live';
  const key = live || still || it.t >= 2 / 3 ? 2 : it.t >= 1 / 3 ? 1 : 0;
  const length = r * (.74 + .37 * key);
  if (painted) {
    for (let i = 0; i < 4; i++) {
      const a = (i + .5) * Math.PI / 2;
      const d = .23 * length;
      twig(it.x + d * Math.cos(a), it.y + d * Math.sin(a), a, length * .5,
        r * (.20 + key * .10), live ? 0xffffff : 0xe2bd96, 1);
    }
    return;
  }
  for (const angle of [-Math.PI / 4, Math.PI / 4]) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (const edge of [true, false]) {
      const colour = edge ? ink : live ? 0xffc260 : 0xd39b4d;
      sink.add('box', it.x, it.y, edge ? length : length - .1 * r, r * (edge ? .23 : .113), angle, colour, 1);
      if (key === 0) continue;
      for (const side of [-1, 1]) {
        const along = side * length * .31, across = side * r * (key === 1 ? .09 : .14);
        sink.add('tri', it.x + c * along - s * across, it.y + s * along + c * across,
          Math.abs(across) * (edge ? 2.7 : 1.65), r * (edge ? .22 : .105), angle + side * 1.16, colour, 1);
      }
    }
  }
}
