import type { Enemy } from '../../sim/contract/index';

/** Rally (ENEMIES-behaviours, Strike): stand a little taller for the
 * pennant's lifetime. Scale the pose about its feet, never the footprint.
 * A steady stance, not a pulse: a refresh doesn't restart an animation. */
export function rallyRise(body: Enemy, now: number): number | undefined {
  return !body.gone && body.form === 'regular' && body.rallyUntil !== undefined && body.rallyUntil > now
    ? 1.06 : undefined;
}
