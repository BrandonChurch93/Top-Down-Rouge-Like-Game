import type { DataId, Departure, EnemyForm, State } from '../sim/contract/index';

export interface SplitSource {
  id: number;
  body: DataId;
  form: EnemyForm;
  tough: boolean;
  x: number;
  y: number;
  tellAt: number;
  liveAt: number;
}

/** Capture once per departure, before the two-tick departure list rolls over.
 * The first birth owns the timing, not the position: walls can move a child's
 * circle. A capped brood (or the elite's later seed alone) has no first tell. */
export function splitSource(state: State, d: Departure): SplitSource | null {
  if (!d.credit || d.owner !== 'enemies' || d.tick !== state.clock.tick) return null;
  const first = state.hazards.find(h => h.ownerId === d.enemyId && h.own['hand'] === 'splitter.birth'
    && h.phase === 'tell' && h.shape.kind === 'circle' && h.shape.r > 0);
  if (!first) return null;
  return {
    id: d.enemyId, body: d.body, form: d.form, tough: first.own['tough'] === true,
    x: d.pos.x, y: d.pos.y, tellAt: first.tellAt ?? d.tick, liveAt: first.liveAt,
  };
}
