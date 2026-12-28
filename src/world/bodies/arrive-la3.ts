import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// One entry only: the lead foot or coil has purchase before the upper
// silhouette catches up. Offsets are measured in the signed field cut.
type Step = readonly [forward: number, down: number];
type Plant = { base: number; high: number; steps: readonly Step[] };
const ground = new Map<string, Plant>([
  // EN14: drag the hook over the shackle, then straighten on the near boot.
  ['enemy_la3_bog_drowned', { base: .16, high: .61, steps: [
    [-.135, .082], [.048, .105], [.025, -.03],
  ] }],
  // Tail sticks. The yellow stripe folds short, stretches past the coil
  // and lifts the toothed mouth into its normal travelling silhouette.
  ['enemy_la3_marsh_leech', { base: .11, high: .68, steps: [
    [-.16, .11], [.108, .175], [.05, -.05],
  ] }],
  // Brace the plank heel before the club shoulder comes through.
  ['enemy_la3_mire_troll', { base: .21, high: .7, steps: [
    [-.115, -.02], [-.086, .105], [.058, .068], [.014, -.018],
  ] }],
  ['enemy_la3_venom_toad', { base: .14, high: .48, steps: [
    [-.065, -.087], [.063, .105], [.024, .018],
  ] }],
  ['enemy_la3_bloat_corpse', { base: .18, high: .55, steps: [
    [-.095, .013], [.112, .069], [-.027, .021],
  ] }],
  // EN15: the bottom turn stays heavy while the upper rings stand up.
  ['enemy_la3_leech_broodmother', { base: .32, high: .85, steps: [
    [-.117, .177], [.044, .14], [.073, -.041], [-.024, -.012],
  ] }],
  ['enemy_la3_swamp_hag', { base: .16, high: .75, steps: [
    [.096, .066], [-.067, .041], [-.035, -.03],
  ] }],
  ['enemy_la3_mud_lurker', { base: .21, high: .63, steps: [
    [-.116, .112], [.069, .046], [.018, -.055],
  ] }],
  // EN23: load the belt over the heavy heel; the Witch instead brakes
  // against her pole, leaving the whole raft fixed beneath her robes.
  ['enemy_la3_bile_belly_troll', { base: .14, high: .52, steps: [
    [-.129, .012], [-.058, .125], [.096, .06], [.036, -.026],
  ] }],
  ['enemy_la3_coven_mire_witch', { base: .19, high: .82, steps: [
    [.117, .023], [.066, .067], [-.072, .012], [-.038, -.023],
  ] }],
]);

// Scripted rises and split children share field looks with free fighters.
// Keep that distinction through the last retained cut, not just entry.
export function mireRecruit(item: WorldItem): boolean {
  return item.kind === 'enemy' && item.fieldRecruit === true && (item.form === 'event' || item.form === 'helper') &&
    item.splitterAge === undefined && item.raiseRise === undefined && item.rallyRise === undefined &&
    item.huntEntry === undefined && item.heldSince === undefined && item.clearedAt === undefined &&
    !item.glamour && item.pale === undefined && item.pose !== 'under' &&
    !(item.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion));
}

export function arriveLA3(item: WorldItem, key: string, w: number, h: number, rot: number, progress: number): PictureBend | undefined {
  if (!(progress >= 0 && progress < 1) || item.deadAt !== undefined || item.card ||
      (item.state && item.state !== 'move') || (item.pose && item.pose !== 'ground') ||
      item.splitterAge !== undefined || item.raiseRise !== undefined || item.glamour || item.pale !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion)) return;
  const elite = item.form === 'elite' || item.form === 'namedElite' || item.form === 'veteran';
  if (item.form !== 'regular' && !elite && !mireRecruit(item)) return;
  const plant = ground.get(item.look);
  const cut = '/' + item.look;
  if (!plant || (!key.endsWith(cut) && !key.endsWith(cut + '_stride'))) return;

  // A role elite uses the same feet as its wave counterpart but hangs
  // back on the brace before opening out. Never loop at grace expiry.
  const delayed = elite && plant.steps.length === 3;
  const beat = delayed ? Math.max(0, 4*progress - 1) : progress * plant.steps.length;
  const i = Math.floor(beat), t = beat - i, mix = t*t*(3 - 2*t);
  const a = plant.steps[i]!, b = plant.steps[i + 1];
  const brace = delayed ? Math.max(0, 1 - 4*progress)**2 : 0;
  const u = w * (a[0] + ((b?.[0] ?? 0) - a[0])*mix - .035*brace);
  const v = h * (a[1] + ((b?.[1] ?? 0) - a[1])*mix - .073*brace);
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -h*plant.base, to: -h*plant.high, dx: u*c - v*s, dy: u*s + v*c };
}
