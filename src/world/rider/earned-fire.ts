import type { WorldSink } from '../../contracts/world';
import type { FrameBook } from './index';

type Stamp = (name: string, u: number, v: number, width: number, height: number,
  angle: number, ax: number, ay: number, tint?: number, alpha?: number) => void;

const plume = 'fx-trail/soft-ab';
const crown = 'fx-trail/front';

// The War Wolf shows a third lit paw in the Stable. Its far hind leg
// swings independently of the near one in the six trimmed gallop cuts.
const wolfFarHind: Record<string, readonly [number, number]> = {
  'gallop-1': [69, 68], 'gallop-2': [63, 82], 'gallop-3': [31, 71],
  'gallop-4': [14, 59], 'gallop-5': [22, 55], 'gallop-6': [56, 56],
};

/** MU5-4 to MU5-6. The destrier's four-hoof overlay would float between these
 * feet. Pin the hot seam of the tapered trail cut to each painted sole instead. */
export function earnedFire(_sink: WorldSink, frames: FrameBook, part: string, key: string,
  rank: number, marks: readonly number[], stamp: Stamp): boolean {
  if (rank !== 1 && rank !== 2 && rank !== 3) return false;
  const [, , paw = NaN, toes = NaN, heel = NaN, pad = NaN] = marks;
  if (!Number.isFinite(paw + toes + heel + pad)) return false;
  const fire = frames(plume);
  const flare = rank > 1 ? frames(crown) : null;
  if (!fire || (rank > 1 && !flare)) return false;
  const seam = fire.ay;

  // The back foot carries the longer tongue. Fold it upright on a halt
  // or rear; a mark on a lifted paw must not become another ground trail.
  const running = key.startsWith('gallop-');
  const broad = part === 'ride-mount_war_bear' || part === 'ride-mount_giant_boar';
  const span = broad ? 15 : 12;
  const length = rank === 1 ? 16 : rank === 2 ? 23 : 30;
  const rake = running ? .62 : 1.21;
  function foot(u: number, v: number, back: boolean): void {
    const width = back ? length : length * .8;
    const angle = back ? rake : rake + .19;
    stamp(plume, u, v - 2, width, span + rank * 2, angle, .73, seam);
    if (!flare) return;
    // The cut's white lip sits at its own anchor; its tips curl up the leg.
    stamp(crown, u, v - 1, span + 2, rank === 2 ? 12 : 17, back ? -.47 : -.28, flare.ax, flare.ay);
    if (rank === 3) stamp(plume, u + 3, v - 3, width * .8, span * .72, angle + .55, .77, seam);
  }
  // Keep the far ember behind the near flames when the legs cross.
  const far = part === 'ride-mount_war_wolf' && wolfFarHind[key];
  if (far) stamp(plume, far[0], far[1] - 1, length * .7, span * .75, rake, .73, seam);
  foot(heel, pad, true);
  foot(paw, toes, false);
  return true;
}
