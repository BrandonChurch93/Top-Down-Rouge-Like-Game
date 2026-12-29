import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT } from './numbers';

const priestess = 'field-la4/enemy_la4_sun_priestess';
const ink = 0x130f12, gold = 0xe5a24a, bone = 0xffe4a3;
const folds = [
  [.19, .12, .37, .32, .22, .25, .30, .55],
  [.21, .18, .46, .17, .20, .30, .42, .43],
  [.25, .08, .49, .13, .23, .21, .46, .29],
] as const;

// Both the strike and the ensuing zone own the same fixed aura centre.
// Only the cloth moves: the Priestess can step away without taking it along.
export function standardLA4(it: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>): void {
  if (it.mark !== 'aura.sun' || it.form !== 'live' || it.line || it.keptUntil !== undefined ||
      (it.endAt !== undefined && sink.now !== undefined && sink.now >= it.endAt)) return;
  const x = it.x, y = it.y - .91;
  const key = it.flags & REDUCE_MOTION_BIT ? 1 : Math.floor(Math.max(0, sink.now ?? 0) / 7) % folds.length;
  const art = sink.part && frameInfo(priestess);
  if (sink.part && art && art.w === 252 && art.h === 320 && !cutting(sink, x, y + .3, .72)) {
    // Gold shaft below the hand. Pin its foot to the zone, not the caster.
    sink.part(priestess, x, it.y, art.w * .009, art.h * .023, 0, 0xffffff, 1,
      112.5/art.w, 224/art.h, false, x - .0315, it.y - 34*.023, x + .0315, it.y);

    // Step the lower crop in past the robe. Both halves turn about the
    // same knot behind the sun, so the ribbons never separate.
    const knot = y + .17, turn = .05 + key * .19;
    const u = .0044, v = .0023;
    for (const [top, right, bottom] of [[84,106,204], [204,68,263]] as const) {
      sink.part(priestess, x, knot, art.w*u, art.h*v, turn, 0xffffff, 1, 98/art.w, 84/art.h,
        false, x - 98*u, knot + (top-84)*v, x + (right-98)*u, knot + (bottom-84)*v);
    }
    sink.part(priestess, x, y, art.w * .0057, art.h * .006, 0, 0xffffff, 1,
      112/art.w, 47/art.h, false, x - 58*.0057, y - 47*.006, x + 59*.0057, y + 37*.006);
    return;
  }
  const fold = folds[key]!;
  sink.add('box', x, y + .455, .09, .91, 0, ink, 1);
  sink.add('box', x, y + .44, .039, .88, 0, gold, 1);

  function cloth(u: number, v: number, endX: number, endY: number, blue: number): void {
    const turn = Math.atan2(v - .07, -u), tail = Math.atan2(endY - v, u - endX);
    for (const edge of [true, false]) {
      const colour = edge ? ink : blue;
      sink.add('box', x - u/2, y + (v + .07)/2, Math.hypot(u, v - .07) + (edge ? .07 : .02),
        edge ? .129 : .077, turn, colour, 1);
      sink.add('tri', x - (u + endX)/2, y + (v + endY)/2, Math.hypot(endX - u, endY - v) * (edge ? 1.24 : .93),
        edge ? .155 : .094, tail, colour, 1);
    }
  }
  cloth(fold[4], fold[5], fold[6], fold[7], 0x294785);
  cloth(fold[0], fold[1], fold[2], fold[3], 0x4578bb);

  for (const edge of [true, false]) {
    for (let i = 0; i < 4; i++) {
      const span = i % 2 ? .56 : .68;
      sink.add('diamond', x, y, edge ? span : span - .09, edge ? .178 : .116,
        i*Math.PI/4, edge ? ink : gold, 1);
    }
  }
  sink.add('disc', x, y, .131, .131, 0, ink, 1);
  sink.add('disc', x, y, .106, .106, 0, bone, 1);
  sink.add('disc', x, y, .066, .066, 0, 0x46281b, 1);
}
