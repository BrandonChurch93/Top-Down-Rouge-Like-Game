import type { PictureBend, WorldItem } from '../../contracts/world';

// Preserve the travel, attack and winded hinges (rows above the sole).
// The last pair is local travel in widths/heights, not a world shove.
type Hinge = readonly [number, number];
type Hit = readonly [number, Hinge, Hinge, Hinge, number, number];
const hits = new Map<string, Hit>([
  ['enemy_la2_hollow_sentinel', [260, [29,109], [35,119], [52,131], -.021, .029]],
  ['enemy_la2_briar_huntmistress', [320, [49,173], [85,185], [84,203], -.041, .013]],
  ['enemy_la2_rotcap_sporemother', [320, [58,194], [60,148], [93,204], -.027, .032]],
  ['enemy_la2_wolfmother_thane', [320, [44,137], [65,128], [87,156], -.036, .019]],
  ['enemy_la2_reliquary_hart', [238, [59,138], [77,146], [31,105], -.023, .022]],
  // Draw the long primaries in toward the beak above the talons.
  ['enemy_la2_hollowmoon_owl', [223, [68,175], [32,98], [43,111], .042, .016]],
]);

export function bossHitLA2(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  if (item.form !== 'boss' || item.deadAt !== undefined || !(progress >= 0 && progress <= 1)) return;
  const hit = hits.get(item.look);
  if (!hit) return;
  const [height, stand, attack, winded, reach, dip] = hit;
  const open = key.endsWith('_open'), strike = key.endsWith('_strike'), tell = key.endsWith('_tell');
  if (!open && !strike && !tell && !key.endsWith(item.look)) return;
  const [foot, top] = open ? winded : strike || tell ? attack : stand;
  // Catch, load, brace. Keep the draw legible and leave less travel for
  // an already spent pose. The horizontal catch leads the weight.
  const scale = open ? .56 : strike ? .64 : tell ? .73 : 1;
  const beat = progress*3;
  const t = beat - Math.min(2, Math.floor(beat));
  const blend = t*t*(3 - 2*t);
  const pull = beat < 1 ? .64 + .36*blend : beat < 2 ? 1 - .81*blend : .19*(1 - blend);
  const load = beat < 1 ? -.32 + .57*blend : beat < 2 ? .25 + .75*blend : 1 - blend;
  const u = w*reach*scale*pull, v = h*dip*scale*load;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -h*foot/height, to: -h*top/height, dx: u*c - v*s, dy: u*s + v*c };
}
