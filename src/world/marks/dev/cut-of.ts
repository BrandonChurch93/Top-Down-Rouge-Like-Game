// What cuts a mark's paint, as a dev page reads it from its own state: A STAND-IN for the scene's filling of
// `WorldItem.paintCut` (src/contracts/world.ts; R95, MARKS 22). The game will say the word on the item; until
// the scene does, no item of the game carries one and the built page cannot show a cut mark, so a dev page
// asks this file, which reads the contract's own sentence of who fills what:
//   - `ring`: "the ring wall's inner FACE as the rules hold it (BossRing: its centre `x`, `y` and its radius
//     `r`), while a ring wall stands locked and that circle passes the face";
//   - `boxes`: "the solids that cut a mark (src/sim/contract/clip.ts, clipWalls: a map's wall, and a gate as
//     the wall; never a pillar, a prop or a barrier): every one that reaches the grown mark, and none that
//     lies clear of that circle", a capsule by `hole`'s habit;
//   - "that circle": "the circle about the item's `x`, `y` whose radius is the grown mark's farthest reach
//     from there".
// NOT READ HERE: `wedges`, the walls' shadow of a hazard that carries the walls' clip (the scene's own
// geometry, src/scenes/level/wall-clip.ts): a page that asks this file shows no shadow, and an item whose
// hazard carries the clip is handed on with none (painted to the walls' bodies, more than hurts).
// It reads no clock and types no number of the game: the paint's outset is the painter's own word.
import type { WorldItem } from '../../../contracts/world';
import { clipWalls } from '../../../sim/contract/index';
import type { State } from '../../../sim/contract/index';
import { paintNumbers } from '../numbers';

type PaintCut = NonNullable<WorldItem['paintCut']>;
type Box = NonNullable<PaintCut['boxes']>[number];

/** Whether an item is a lane: it runs from `x`, `y` to `x2`, `y2` (paint.ts, CARD_OF: the shape `capsule`, said in the look or, on a mark that will stand solid, in `shape`). */
function lane(it: WorldItem): boolean {
  return (it.shape ?? it.look).startsWith('capsule');
}

/**
 * The grown mark's farthest reach from the item's `x`, `y`: a round mark, a ring and a sector reach their
 * radius and the outset; a lane its length (or, where its rectangle is said by `size2` about its middle,
 * half its length and that), its half width and the outset each way, to its far corner.
 */
export function reachOf(it: WorldItem, outset: number): number {
  if (!lane(it)) return it.size + outset;
  const long = Math.hypot(it.x2 - it.x, it.y2 - it.y);
  return Math.hypot(Math.max(long, long / 2 + (it.size2 > 0 ? it.size2 : 0)) + outset, it.size + outset);
}

function fromSpine(x: number, y: number, b: Box): number {
  const dx = b.x2 - b.x;
  const dy = b.y2 - b.y;
  const long = dx * dx + dy * dy;
  const t = long > 0 ? Math.min(1, Math.max(0, ((x - b.x) * dx + (y - b.y) * dy) / long)) : 0;
  return Math.hypot(x - b.x - dx * t, y - b.y - dy * t);
}

/** The word for an item of the kind hazard or warning in this state, or undefined where nothing cuts its paint. */
export function paintCutOf(state: State, it: WorldItem): PaintCut | undefined {
  const reach = reachOf(it, paintNumbers().outsetL);
  if (!(reach > 0)) return undefined;
  const ring = state.boss?.ring;
  const faced = ring && ring.locked && Math.hypot(it.x - ring.x, it.y - ring.y) + reach > ring.r ? { x: ring.x, y: ring.y, r: ring.r } : undefined;
  const boxes: Box[] = [];
  for (const wall of clipWalls(state)) {
    const s = wall.shape;
    const box: Box = s.kind === 'capsule'
      ? { x: s.x - s.hx, y: s.y - s.hy, x2: s.x + s.hx, y2: s.y + s.hy, size: s.r, size2: Math.hypot(s.hx, s.hy) + s.r, angle: Math.atan2(s.hy, s.hx) }
      : { x: s.x, y: s.y, x2: s.x, y2: s.y, size: s.r, size2: s.r, angle: 0 };
    if (fromSpine(it.x, it.y, box) < reach + box.size) boxes.push(box);
  }
  if (!faced && boxes.length === 0) return undefined;
  return { ...(faced ? { ring: faced } : {}), ...(boxes.length > 0 ? { boxes } : {}) };
}
