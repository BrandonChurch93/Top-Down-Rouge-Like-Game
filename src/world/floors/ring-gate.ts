// A ring's gates (game-plan/ENEMIES-bosses.md l.540: "two gates on opposite sides, at the top and the bottom
// of the ring (LR277), drawn as barred gaps in the wall"; l.542: "The gate farthest from the knight unbars";
// the lead's mail of Dec 4, 2026, 12:17 PM MT with work/manager/BUILD-57.md, 1: the floors' builder paints
// them). A WORKING look by code, on a sheet first (tests/world/floors/dev/ring-gate.ts draws it). Nothing here
// is registered. WHERE IT IS LAID IN THE BUILD since Dec 10, 2026 (the lead's fb46, his working pick bb59): by
// the ring's wall alone, for a gate at the ring's LEFT or RIGHT, as a working stand-in until a picture of a
// gate seen side on stands (ring-wall.ts, note 8). A gate at the top or the bottom is the sheet's picture.
//
// One gate is laid over the marks' painter's band (the ring's wall: from the ring's radius outward by the
// plan's `boss_arena_band_L`), in the plan's two neutral cue colours, read by name:
//   1. the sill: the band from post to post, covered (barred: the dark; unbarred: a pale threshold);
//   2. barred: pale bars across the wall and one pale rail along it; unbarred: two leaves swung outward;
//   3. a post at each end of the gap, dark with a pale core.
// It is flat on the ground as the band is, reaches into the ring by no more than a post's `overL`, and so
// hides no body and no mark's inside. It reads the ring and the gate and changes nothing; nothing of it
// moves: no clock is read. Look values: look.ts, RING_GATE; the width is one marked pick under one name.
import type { WorldSink } from '../../contracts/world';
import { proseNumber } from '../../data/views';
import { settingWord } from '../../data/settings';
import { RING_GATE } from './look';

/** The ring as the rules hold it (BossRing of src/sim/contract/types.ts): its middle and its radius, in L. */
export interface RingOf { readonly x: number; readonly y: number; readonly r: number }
/** One gate as the rules hold it (BossRing.gates): its angle from the ring's middle, and whether it unbarred. */
export interface GateOf { readonly dir: number; readonly open: boolean }

const hex = (word: string): number => Number.parseInt(word.replace('#', ''), 16);

/** The plan's numbers a gate is laid by, each read by its name. */
export function ringGateNumbers(): { bandL: number; dark: number; pale: number } {
  return { bandL: proseNumber('boss_arena_band_L'), dark: hex(settingWord('neutral_cue_outer_rgb')), pale: hex(settingWord('neutral_cue_inner_rgb')) };
}

/** Half the angle the clear way takes of the ring: its width lies straight across at the wall's inner face. */
export function ringGateHalfAngle(r: number): number {
  return Math.asin(Math.min(1, RING_GATE.widthL / 2 / r));
}

/** Lays one gate of a ring. */
export function ringGate(sink: Pick<WorldSink, 'add'>, ring: RingOf, gate: GateOf): void {
  if (!(ring.r > 0)) return;
  const g = RING_GATE;
  const n = ringGateNumbers();
  const mid = ring.r + n.bandL / 2;
  const halfWay = g.widthL / 2;
  const cos = Math.cos(gate.dir), sin = Math.sin(gate.dir);
  // The gate's own frame: `across` along the straight line over the gap, `along` out from the ring's middle.
  // The two jambs are straight and parallel, so the clear way is the pick at every depth of the wall.
  const at = (across: number, along: number): [number, number] => [ring.x + cos * along - sin * across, ring.y + sin * along + cos * across];
  /** How far out the band's middle lies, `across` L to the side of the gate's point. */
  const onMid = (across: number): number => Math.sqrt(Math.max(0, mid * mid - across * across));
  // 1. The sill: the band from post to post (it reaches under the posts, which lie over it).
  const out = ring.r + n.bandL + g.sill.overL;
  const inn = ring.r - g.sill.overL;
  const reach = Math.asin(Math.min(1, (halfWay + g.post.alongL / 2) / inn));
  sink.add('sector', ring.x, ring.y, out, out, gate.dir, gate.open ? g.sill.open : n.dark, gate.open ? g.sill.openAlpha : 1, reach, inn / out);
  if (!gate.open) {
    // 2. Barred: the bars across the wall, and the rail along it.
    const step = g.widthL / g.bars.count;
    for (let k = 0; k < g.bars.count; k++) {
      const across = -halfWay + step * (k + 0.5);
      const [x, y] = at(across, onMid(across));
      sink.add('box', x, y, n.bandL, step * g.bars.share, gate.dir, n.pale, 1);
    }
    const railOut = mid + g.bars.railL / 2;
    sink.add('sector', ring.x, ring.y, railOut, railOut, gate.dir, n.pale, 1, Math.asin(Math.min(1, halfWay / railOut)), (mid - g.bars.railL / 2) / railOut);
  } else {
    // 2. Unbarred: the two leaves, each hinged at its jamb and swung outward.
    const long = halfWay * g.leaf.share;
    for (const side of [-1, 1]) {
      const [hx, hy] = at(side * halfWay, onMid(halfWay));
      // Along the wall toward the gap's middle is the tangent turned by -side; the leaf turns outward from it.
      const turn = gate.dir - side * (Math.PI / 2) + side * g.leaf.turn;
      const x = hx + Math.cos(turn) * long / 2;
      const y = hy + Math.sin(turn) * long / 2;
      sink.add('box', x, y, long, g.leaf.thickL, turn, n.dark, 1);
      sink.add('box', x, y, long - g.leaf.thickL * (1 - g.leaf.coreShare), g.leaf.thickL * g.leaf.coreShare, turn, n.pale, 1);
    }
  }
  // 3. The posts: one past each jamb, straight, its corner at the jamb `overL` into the ring and no deeper.
  const deep = n.bandL + g.post.overL * 2;
  const inner = ring.r - g.post.overL;
  const along = Math.sqrt(Math.max(0, inner * inner - halfWay * halfWay)) + deep / 2;
  for (const side of [-1, 1]) {
    const across = side * (halfWay + g.post.alongL / 2);
    const [x, y] = at(across, along);
    sink.add('box', x, y, deep, g.post.alongL, gate.dir, n.pale, 1);
    sink.add('box', x, y, deep - g.post.rimL * 2, g.post.alongL - g.post.rimL * 2, gate.dir, n.dark, 1);
    sink.add('box', x, y, deep * g.post.coreShare, g.post.alongL * g.post.coreShare, gate.dir, n.pale, 1);
  }
}

/** Lays every gate of a ring, in the rules' order. */
export function ringGates(sink: Pick<WorldSink, 'add'>, ring: RingOf, gates: readonly GateOf[]): void {
  for (const gate of gates) ringGate(sink, ring, gate);
}
