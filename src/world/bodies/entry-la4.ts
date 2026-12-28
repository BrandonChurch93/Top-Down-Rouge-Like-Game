import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/settings';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

// Displacements on the standing paintings, measured above the planted row.
// Interpolate the hinge too: the Scorpion's final whip must leave the tower
// behind, and the Khan's salute reaches lower than the standard's high grip.
type Pose = readonly [x: number, y: number, from: number, to: number];
type Arrival = readonly [Pose, Pose, Pose];
const arrival: Record<string, Arrival> = {
  // Prow, tower heave, stinger above the parapet (and Dread brazier).
  enemy_la4_giant_dune_scorpion: [
    [.125, .095, .11, .48], [-.055, .085, .23, .64], [.115, -.145, .65, .93],
  ],
  // Vault, compress over the front knee, draw the bow elbow back.
  enemy_la4_jackal_sun_archer: [
    [.115, -.105, .15, .65], [.07, .19, .13, .65], [-.105, -.035, .42, .81],
  ],
  // The rear sphere leads, the split shell follows, shovel crest tips down.
  enemy_la4_cinder_dung_roller: [
    [-.14, .055, .36, .84], [.085, -.115, .19, .65], [.055, .115, .13, .48],
  ],
  // Keep both talons and the drum below the glide, downstroke and flare.
  enemy_la4_great_roc: [
    [-.135, -.085, .35, .83], [.08, .14, .35, .83], [.045, -.185, .4, .9],
  ],
  // High standard, butt plant, khopesh salute.
  enemy_la4_sand_khan_of_the_jackals: [
    [-.08, -.125, .42, .86], [.075, .125, .4, .86], [.095, -.095, .15, .5],
  ],
  // Burst through the gate, rein in above the saddle, drop the frill.
  enemy_la4_gold_thief_on_a_sand_strider: [
    [.13, -.045, .15, .55], [-.145, -.105, .38, .77], [.085, .12, .17, .54],
  ],
};
const step = settingNumber('boss_entry_key_s');
const plant = ticksOf(step), lift = ticksOf(2 * step), settle = ticksOf(3 * step);

export function entryBendLA4(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { stateSince, until, look } = item;
  if (item.state !== 'entry' || item.kind !== 'enemy' || item.form !== 'boss' || item.card ||
    item.deadAt !== undefined || item.pale !== undefined || item.glamour ||
    item.pose === 'out' || item.pose === 'under' ||
    item.flags & (FLAG.stunned | FLAG.untargetable | FLAG.open | FLAG.leaving | FLAG.reduceMotion) ||
    stateSince === undefined || until === undefined || sink.now === undefined ||
    sink.now < stateSince || sink.now >= until ||
    (item.since !== undefined && item.since !== stateSince) ||
    (item.poseSince !== undefined && item.poseSince > stateSince)) return;
  if (key !== 'field-la4/' + look && key !== 'field-la4-dread/' + look) return;
  const poses = arrival[look];
  if (!poses || !Object.hasOwn(arrival, look)) return;
  // The scene may come back mid-action. Never run a new entry clock
  // from the first draw, or carry any movement beyond the real deadline.
  const t = sink.now - stateSince;
  const a = t < plant ? poses[0] : t < lift ? poses[1] : poses[2];
  const b = t < plant ? poses[1] : t < lift ? poses[2] : undefined;
  const u = t < plant ? t / plant : t < lift ? (t - plant) / (lift - plant)
    : t < settle ? 0 : (t - settle) / (until - stateSince - settle);
  const v = u * u * (3 - 2 * u);
  const dx = (a[0] + ((b?.[0] ?? 0) - a[0]) * v) * w;
  const dy = (a[1] + ((b?.[1] ?? 0) - a[1]) * v) * h;
  return {
    dx: dx * Math.cos(rot) - dy * Math.sin(rot),
    dy: dx * Math.sin(rot) + dy * Math.cos(rot),
    from: -(a[2] + ((b?.[2] ?? a[2]) - a[2]) * v) * h,
    to: -(a[3] + ((b?.[3] ?? a[3]) - a[3]) * v) * h,
  };
}
