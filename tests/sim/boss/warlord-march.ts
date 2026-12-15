// WHERE THE MUSTER LINE'S ROW STANDS TO THE KNIGHT, READ FROM THE FIELD (card W4, game-plan/ENEMIES-bosses.md
// l.522 to l.524): a reader for the tests of this folder that ask what the Warlord's guards do while its row
// marches. It is the test's OWN reckoning: the row's back is read from the bands that hurt, as they lie on
// the field after a tick (the hazards of the Warlord's bag, each a box across the march whose half width is
// half the row's depth), and the knight's place along the march from his ground point; no word of the role
// about its guards is read. No number of the game is typed here.
import { unitOf } from '../../../src/sim/boss/role';
import { warlordOwn } from '../../../src/sim/boss/warlord';
import type { BossFight, State } from '../../../src/sim/contract/index';

/** A Muster Line's row on one tick, along the march from the ring's middle, in L. */
export interface March {
  /** The row's back: the edge of its bands the row has already passed. */
  back: number;
  /** The knight's ground point. */
  knight: number;
  /** How far the row marches in one tick: the ring's width over the ticks its bands are live. */
  step: number;
}

/**
 * The row of the Muster Line that marches on this tick, or null where none does (no Muster Line in its
 * strike, or no side of it with floor on this tick: a side without floor is a point, which has no back).
 */
export function marchOf(state: State, fight: BossFight): March | null {
  const ring = fight.ring;
  if (ring === null) return null;
  const own = warlordOwn(fight);
  if (own.attack !== 'muster' || own.phase !== 'strike') return null;
  const u = unitOf(own.aim);
  let back: number | null = null;
  let step = 0;
  for (const id of own.hazards) {
    const h = state.hazards.find((x) => x.id === id);
    if (h === undefined || h.phase !== 'live' || h.shape.kind !== 'box') continue;
    const edge = (h.shape.x - ring.x) * u.x + (h.shape.y - ring.y) * u.y - h.shape.w;
    if (back === null || edge < back) back = edge;
    step = (ring.r + ring.r) / Math.max(1, h.endAt - h.liveAt);
  }
  if (back === null) return null;
  const k = state.rider.pos;
  return { back, knight: (k.x - ring.x) * u.x + (k.y - ring.y) * u.y, step };
}

/**
 * True where the row has not yet passed the knight: his ground point lies before the row's back by more
 * than one tick's march (the hair of the reading: on the tick the back crosses him neither word is said).
 */
export const before = (m: March): boolean => m.knight > m.back + m.step;

/** True where the row has passed the knight: his ground point lies behind its back by more than one tick's march. */
export const passed = (m: March): boolean => m.knight < m.back - m.step;
