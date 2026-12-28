import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// Cycle, forward share of signed width, drop share of height. The first
// half rides the near stride, the second the far foot on the base cut.
type Pose = readonly [number, number, number];
interface Pace { plant: number; shoulder: number; poses: readonly Pose[] }

const mire = new Map<string, Pace>([
  // EN14-1: the shackled wrist drags the long hook behind the near step.
  ['enemy_la3_bog_drowned', { plant: .17, shoulder: .60, poses: [
    [0, -.045, .047], [.25, -.085, -.04], [.5, .064, .015], [.75, .032, .072],
  ] }],
  // EN14-2: the striped coil bunches over the tail, then the high jaw
  // reaches out low and pulls the rest of the body after it.
  ['enemy_la3_marsh_leech', { plant: .12, shoulder: .65, poses: [
    [0, -.09, .025], [.25, -.055, -.135], [.5, .128, .094], [.75, .065, .15],
  ] }],
  // EN14-3: shield heel hits first; the loaded shoulder follows it down
  // before the plank lifts. The club-side step is shorter.
  ['enemy_la3_mire_troll', { plant: .21, shoulder: .69, poses: [
    [0, -.058, .016], [.11, .035, .094], [.25, .015, -.046],
    [.5, .046, .012], [.61, -.028, .066], [.75, -.072, -.014],
  ] }],
  // EN23-1: the belt swings past each planted heel before the next lift.
  ['enemy_la3_bile_belly_troll', { plant: .13, shoulder: .49, poses: [
    [0, .041, .019], [.095, .097, .087], [.25, -.018, -.055],
    [.5, -.043, .027], [.595, -.089, .098], [.75, .008, -.037],
  ] }],
  // EN23-2: no footsteps. Brace, pole through the water, trail the
  // bell and recover the staff without rolling the lashed-log raft.
  ['enemy_la3_coven_mire_witch', { plant: .18, shoulder: .86, poses: [
    [0, .082, .012], [.12, .062, .042], [.25, -.014, .029],
    [.5, -.09, .005], [.59, -.082, -.019], [.75, .026, -.036],
  ] }],
]);

export function paceLA3(item: WorldItem, key: string, w: number, h: number, rot: number, cycle: number): PictureBend | undefined {
  const gait = mire.get(item.look);
  if (!gait || item.card || (item.state && item.state !== 'move') || item.deadAt !== undefined ||
      item.splitterAge !== undefined || item.raiseRise !== undefined || (item.pose && item.pose !== 'ground') ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion | FLAG.untargetable)) return;
  const base = '/' + item.look;
  if (!key.endsWith(base) && !key.endsWith(base + '_stride')) return;

  const poses = gait.poses;
  let i = 1;
  while (i < poses.length && cycle >= poses[i]![0]) i++;
  const a = poses[i-1]!, b = poses[i] ?? poses[0]!;
  const t = (cycle - a[0]) / ((poses[i] ? b[0] : 1) - a[0]);
  const mix = t*t*(3 - 2*t);
  const u = w * (a[1] + (b[1] - a[1])*mix), v = h * (a[2] + (b[2] - a[2])*mix);
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -h*gait.plant, to: -h*gait.shoulder, dx: u*c - v*s, dy: u*s + v*c };
}
