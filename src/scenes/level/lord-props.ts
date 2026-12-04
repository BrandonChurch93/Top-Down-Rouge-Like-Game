// The props of a lord's fight, for the picture (the lead's order of Dec 3, 2026, 4:05 PM MT, BUILD-32B:
// "Draw the props of lordView in your next rev"). A lord's cards stand things in the ring for a while that
// are no hazard and that the contract does not carry: they live in the fight's bag, and the lords give a
// reader outside them one way in, `lordView` (src/sim/boss/lords/seam.ts, "What a reader outside the lords
// may know of a lord's fight today"). The scene reads that view and never the bag.
//
// The four kinds the lords stand today, and what the scene does with each (model.ts, lordProps):
//  - 'seam' (the Sand Pharaoh's D3 Beneath the Crown; game-plan/ENEMIES-lords.md l.320, "a thin neutral
//    trail runs from the old position"; the lords' LORD 21, src/sim/boss/lords/pharaoh.ts, SEAM): the trail
//    behind his body, from the seam's first end to his place on it (trailOf).
//  - 'rim' (the Sovereign's warned rim): the band between the warned rim and the wall, as a neutral mark.
//  - 'pikes' (solid, laid with the field): a solid of state.field.solids, which the scene draws as a
//    solid already; nothing more is laid for it here.
//  - 'copy' (the Queen's false figures): the contract carries them as BossFight.figures (B14), a body's
//    picture and no mark; nothing is laid for it here. NOT DONE: the figures are not drawn by the scene.
import { buildData } from '../../sim/contract/index';
import type { BossFight, Enemy, SimData } from '../../sim/contract/index';
import { lordView } from '../../sim/boss/lords/index';
import type { LordProp } from '../../sim/boss/lords/index';
import { LORD_ROLE } from './kinds';

/** The lords' word for the Pharaoh's travel seam (src/sim/boss/lords/pharaoh.ts, SEAM, on the lords' LORD 21). */
export const PROP_SEAM = 'seam';
/** The lords' word for a false figure of the Queen (src/sim/boss/lords/queen.ts, COPY). */
export const PROP_COPY = 'copy';

const NONE: readonly LordProp[] = [];
/**
 * The data `lordView` asks for (it reads a lord's phases for the bar's notches, which the scene does not
 * use). A NEED of the lords' seam: a reader of the props that takes the fight alone; until then the data is
 * built here once, at the first lord's fight (it is a table of the readers of src/data, and holds no state).
 */
let data: SimData | null = null;

/** The props standing in a lord's fight now, as the lords' view gives them; none for any other fight. */
export function lordProps(fight: BossFight | null, body: Enemy | undefined): readonly LordProp[] {
  if (!fight || fight.role !== LORD_ROLE || fight.stage === 'dead') return NONE;
  data ??= buildData();
  const view = lordView(data, fight, body);
  return view ? view.props : NONE;
}

/** A straight piece of ground: its two ends. */
export interface Trail { x0: number; y0: number; x1: number; y1: number }

/**
 * The trail of a seam: the part of it behind the body that travels it (pharaoh.ts, the lords' pick: "its
 * shape is the whole straight seam he travels, from where he stood at the lock to the Landing ring's
 * middle, fixed at the lock; the part behind his body is the trail, and a reader has his body's place").
 * From the seam's first end to the place on the seam nearest the body, never past either end. With no body
 * the trail is the whole seam. Null where nothing lies behind him yet, or the seam has no length.
 */
export function trailOf(x0: number, y0: number, x1: number, y1: number, body: { x: number; y: number } | null): Trail | null {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return null;
  const k = body ? Math.max(0, Math.min(1, ((body.x - x0) * dx + (body.y - y0) * dy) / len2)) : 1;
  if (k === 0) return null;
  return { x0, y0, x1: x0 + dx * k, y1: y0 + dy * k };
}
