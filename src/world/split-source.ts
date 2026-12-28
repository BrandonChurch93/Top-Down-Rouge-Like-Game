import { behaviourAttackNumber } from '../data/index';
import { ticksOf, type DataId, type Departure, type EnemyForm, type Hazard, type State } from '../sim/contract/index';

export const splitRiseTicks = ticksOf(behaviourAttackNumber('Split, Splitter on death', 'rise_s'));
// ENEMIES-behaviours.md, Split and Backlog Brood: 0.26 s of crumpling after the rise.
export const splitFadeTicks = ticksOf(.26);
const secondTell = ticksOf(behaviourAttackNumber('Backlog Brood, elite Splitter on death', 'secondTell_s'));

export function isLateBirth(h: Hazard): boolean {
  return h.own['hand'] === 'splitter.birth' && h.tellAt !== undefined && h.liveAt - h.tellAt === secondTell;
}

export interface LateFoot {
  at: number;
  x: number;
  y: number;
}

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
