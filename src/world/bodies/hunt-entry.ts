import type { WorldItem } from '../../contracts/world';

// Only the summoning strike supplies this share, measured from the real
// spawn tick. A first sighting or a new gait must never replay the entry.
export function huntEntry(item: WorldItem & { readonly huntEntry?: number | undefined }): { stretch: number; lean: number } | null {
  const p = item.huntEntry;
  if (p === undefined || !(p >= 0 && p < 1) || item.kind !== 'enemy' || item.form !== 'helper') return null;
  if (item.deadAt !== undefined || item.pale !== undefined || item.state !== undefined) return null;
  const hound = item.look === 'enemy_la7_gloam_hound';
  if (!hound && item.look !== 'enemy_la2_dire_wolf') return null;

  // The regular cut stays solid at the feet. Plant the forelegs, raise
  // the muzzle before the haunches, then settle level into the normal gait.
  const low = 1 - p * p * (3 - 2 * p);
  return {
    stretch: 1 - (hound ? .44 : .35) * low,
    lean: low * ((hound ? .085 : .065) - .24 * p),
  };
}
