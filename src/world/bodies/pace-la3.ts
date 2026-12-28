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
  // EN14-4: carry the chin and sac together. Crouch on the folded hind
  // leg, bound forward, then catch the weight on the spread front toes.
  ['enemy_la3_venom_toad', { plant: .13, shoulder: .46, poses: [
    [0, -.071, .077], [.25, .049, -.101], [.5, .074, .054], [.75, -.016, .013],
  ] }],
  // EN14-5: the rope belt swings out over the boot; the belly keeps
  // travelling after the forward foot has landed.
  ['enemy_la3_bloat_corpse', { plant: .18, shoulder: .52, poses: [
    [0, -.046, .026], [.25, -.09, -.028], [.5, .045, .01], [.75, .092, .066],
  ] }],
  // EN15-1: hold the bottom coil. The next turn bears down before the
  // neck uncoils, then checks the weight of the ring mouth on the far side.
  ['enemy_la3_leech_broodmother', { plant: .31, shoulder: .82, poses: [
    [0, -.062, .019], [.14, -.108, .085], [.25, -.025, -.034],
    [.5, .088, -.017], [.63, .113, .064], [.75, .044, .022],
  ] }],
  // EN15-2: move past the planted staff, then drag the wicker pack
  // up behind the hat. Keep the low ferrule and boots on the mire.
  ['enemy_la3_swamp_hag', { plant: .16, shoulder: .77, poses: [
    [0, .063, .032], [.25, .08, .059], [.5, -.023, -.043], [.75, -.059, -.009],
  ] }],
  // EN15-4: alternate the long webbed claws. The near claw is extended
  // on the stride cut; the broad head pulls forward over that planted hand.
  ['enemy_la3_mud_lurker', { plant: .22, shoulder: .63, poses: [
    [0, -.078, .014], [.25, .074, .081], [.5, .035, -.049], [.75, -.057, .058],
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
