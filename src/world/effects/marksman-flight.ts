import type { WorldItem } from '../../contracts/world';

interface Missiles {
  THORN: string;
  SPIT: string;
  JAVELIN: string;
}

// M1, M2 and the Dread M4 all use marksman.ts's travelling bolts. Their
// printed lines and M3's stationary ground marks are not missiles. Match
// the shooter's scene key even after the body has gone (ShotBy).
export function marksmanFlight(it: WorldItem, pieces: Missiles): string | null {
  if (it.kind !== 'shot') return null;
  switch (it.by) {
    case 'enemy_la2_briar_huntmistress': return pieces.THORN;
    case 'enemy_la3_fen_hydra_spawn': return pieces.SPIT;
    case 'enemy_la5_frostbow_draugr':
      // Only Wall-Shatter Ricochet sends Graze shots back. Its crystal
      // arrows are Hit, even when a wall clips them narrower than a shard.
      return it.look === 'capsule.Graze' ? pieces.JAVELIN : null;
    default: return null;
  }
}
