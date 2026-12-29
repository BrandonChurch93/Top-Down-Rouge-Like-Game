import type { PictureBend, WorldItem, WorldSink } from '../contracts/world';
import { frameInfo } from './sheets/pack';
import { budsOf, trampleOwn, TRAMPLE_KEY } from '../sim/boss/bombardier-la7';
import type { BossFight } from '../sim/contract/index';
import { FLAG } from './sheets/words';

export const SPORE_BUD = 'spore-bud';
const EMPTY: readonly ReturnType<typeof budsOf>[number][] = [];

// The signature owns all removals, including crushing on the hatch tick.
// Never reconstruct a bud from a missed ring or retain one across frames.
export function sporeBuds(fight: BossFight | null | undefined, tick: number): typeof EMPTY {
  if (fight?.stage !== 'fight' || !fight.own[TRAMPLE_KEY]) return EMPTY;
  return budsOf(fight, tick).filter(b => b.grown >= 0 && b.grown < 1);
}

const INK = 0x221921;
const PLUM = 0xc1aabd;
const duchess = 'field-la7/enemy_la7_spore_duchess';
// Trace only the ochre cap held above her glove. The tapered rows
// exclude the fingers and stem and keep the bright folded gills.
export const duchessBonnet: PictureBend = {
  from: 0, to: 0, dx: 0, dy: 0,
  pins: { columns: 2, points: [
    [69, 251, 254, .03, .12], [71, 248, 257, .16, .46],
    [74, 245, 260, .38, .79], [76, 244, 261, .57, 1],
    [78, 243, 260, .74, .94], [79, 244, 257, .87, .72],
    [80, 245, 251, .98, .35],
  ].flatMap(([row, left, right, height, width]) => [left, right].map((column, i) => {
    const u = column! / 265, v = row! / 320;
    return { u, v, du: .5 + (i - .5) * width! - u, dv: height! - v };
  })) },
};
export type BudPuff = {
  owner: number; at: number; x: number; y: number; r: number;
  state: 'crushed' | 'withered' | 'bloom';
};

// Cap Lob throws are staggered. Remember only the one crown due next
// tick. A deadline by itself is not a bloom: trampling wins on that tick,
// and a full helper cap or blocked placement makes the crown wither.
export function nextBud(fight: BossFight | null, tick: number) {
  if (fight?.stage !== 'fight' || !fight.own[TRAMPLE_KEY]) return;
  const { buds, grew, withered } = trampleOwn(fight);
  const bud = buds.find(b => b.grows === tick + 1);
  if (bud) return { owner: fight.enemyId, at: bud.grows, x: bud.x, y: bud.y, r: bud.r, grew, withered };
}

export function budOutcome(fight: BossFight | null, tick: number, due: ReturnType<typeof nextBud>): BudPuff | undefined {
  if (!due || tick !== due.at || fight?.stage !== 'fight' || fight.enemyId !== due.owner || !fight.own[TRAMPLE_KEY]) return;
  const { grew, withered } = trampleOwn(fight);
  const state = grew > due.grew ? 'bloom' : withered > due.withered ? 'withered' : undefined;
  if (state) return { owner: due.owner, at: tick, x: due.x, y: due.y, r: due.r, state };
}
const DOTS = Array.from({ length: 16 }, (_, i) => {
  const a = i * Math.PI / 8;
  return { x: Math.cos(a), y: Math.sin(a) };
});

export function paintSporeBud(it: WorldItem, sink: WorldSink): void {
  const { x, y, size: r, t } = it;
  if (it.kind !== 'prop' || it.look !== SPORE_BUD || !(r > 0 && t >= 0 && t < 1)) return;
  if (it.state === 'fallen') {
    // A low, broken cloud, never the dotted boundary of a trample target.
    const p = it.flags & FLAG.reduceMotion ? .5 : Math.sqrt(t);
    for (let i = -3; i <= 3; i++) {
      const u = x + i * r * (.13 + .25 * p);
      const v = y - r * (.1 + p * (.64 - .13 * Math.abs(i) + .12 * Math.sin(4 * i)));
      const s = r * (.33 - .04 * Math.abs(i));
      sink.add('disc', u, v, s, .74 * s, 0, 0xdea340, .68 * (1 - t));
      sink.add('disc', u + s * .3, v - s, .16 * s, .16 * s, 0, 0xffe2a0, 1 - t);
    }
    return;
  }
  if (it.state === 'withered' || it.state === 'bloom') {
    // Dry gills fold into the moss. Only a successful hatch scatters
    // pale spores up either side of the emerging Cap-Blight.
    const bloom = it.state === 'bloom';
    const p = it.flags & FLAG.reduceMotion ? .5 : t;
    for (const side of [-1, 1]) {
      const u = x + side * r * (bloom ? .31 + .57 * p : .23 - .13 * p);
      const v = y - r * (bloom ? .2 + .19 * p : .16 * (1 - p));
      const a = side * (bloom ? .48 + p : -.31 * (1 - p));
      const h = r * (bloom ? .15 : .22 - .17 * p);
      sink.add('disc', u, v, .31 * r, h, a, INK, 1 - t);
      sink.add('disc', u, v, .26 * r, .7 * h, a, bloom ? 0xdea340 : 0x946e59, 1 - t);
      if (bloom) for (let i = 0; i < 3; i++) {
        const px = u + side * r * (.15 + .17 * i), py = v - r * (.16 + (.5 + i * .28) * p);
        sink.add('disc', px, py, .107 * r, .107 * r, 0, INK, 1 - t);
        sink.add('disc', px, py, .078 * r, .078 * r, 0, 0xffe2a0, 1 - t);
      }
    }
    return;
  }
  if (it.state === 'crushed') {
    // Split the ochre crown to either side of the hoof. No circle or danger fill.
    const p = it.flags & FLAG.reduceMotion ? .5 : t;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const u = x + side * r * (.29 + .42 * p + .09 * i);
        const v = y - r * (.14 + p * .47 - i * .18);
        const s = r * (.2 - .045 * i);
        sink.add('disc', u, v, s * 1.3, s, 0, INK, 1 - t);
        sink.add('disc', u, v, s, s * .74, 0, i ? 0xffe2a0 : 0xdea340, 1 - t);
      }
    }
    return;
  }
  // The knight's centre crosses this dotted boundary. Its radius never
  // tracks the growing cap and the ground between the dots stays bare.
  for (const d of DOTS) {
    const px = x + d.x * r, py = y + d.y * r;
    sink.add('disc', px, py, .077 * r, .077 * r, 0, INK, .94);
    sink.add('disc', px, py, .049 * r, .049 * r, 0, PLUM, 1);
  }
  const stage = Math.floor(t * 3);
  const s = r * (.29 + stage * .1);
  const cap = y - .47 * s;
  sink.add('disc', x, y + .2 * s, 1.1 * s, .47 * s, 0, INK, .62);
  sink.add('disc', x, y + .04 * s, .54 * s, .59 * s, 0, INK, 1);
  sink.add('disc', x, y + .04 * s, .39 * s, .44 * s, 0, 0xddc694, 1);
  const art = frameInfo(duchess);
  if (art?.w === 265 && art.h === 320) {
    sink.picture(duchess, x, cap, 2*s, 1.56*s, 0, INK, 1, .5, .5, false, 0, duchessBonnet);
    sink.picture(duchess, x, cap, 1.8*s, 1.33*s, 0, 0xffffff, 1, .5, .5, false, 0, duchessBonnet);
  } else {
    sink.add('disc', x, cap, s, .78 * s, 0, INK, 1);
    sink.add('disc', x, cap, .87 * s, .64 * s, 0, 0x965624, 1);
    sink.add('disc', x, cap - .13 * s, .81 * s, .51 * s, 0, 0xdea340, 1);
    sink.add('disc', x - .32 * s, cap - .3 * s, .23 * s, .13 * s, -.4, 0xffe2a0, 1);
  }
  // The ochre crown splits just before the toadstool emerges.
  if (stage === 2) {
    sink.add('tri', x + .11 * s, cap - .36 * s, .78 * s, .36 * s, 1.78, INK, 1);
    sink.add('disc', x + .42 * s, cap, .14 * s, .11 * s, 0, 0xf8dea0, 1);
  }
}
