import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p*p*(3 - 2*p);
}

// Scripted waves and W4 hounds share these forms but own their entrances.
export function blackwoodRecruit(item: WorldItem): boolean {
  return item.fieldRecruit === true && (item.form === 'event' || item.form === 'helper') &&
    item.huntEntry === undefined && item.splitterAge === undefined && item.raiseRise === undefined &&
    item.rallyRise === undefined && item.heldSince === undefined;
}

/** First foot over the edge, weight onto it, then open into pursuit.
 * Progress follows the visible body's grace clock, not the gait phase. */
export function arriveLA2(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  if (!(progress >= 0 && progress < 1) || (item.form !== 'regular' && !blackwoodRecruit(item)) ||
      !(item.speed && item.speed > 0) ||
      item.card || item.deadAt !== undefined || item.raiseRise !== undefined || item.pose === 'under' ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion | FLAG.untargetable) ||
      !(key.endsWith(item.look) || key.endsWith(item.look + '_stride'))) return;
  const foot = ease(progress*3);
  const follow = ease((progress - .21)/.48);
  const brace = ease((progress - .63)/.37);
  let from: number, to: number, reach: number, drop: number;
  switch (item.look) {
    case 'enemy_la2_briar_thrall':
      // The root toes get there first. Unfold the long arms over the belt.
      from = 35/179; to = 108/179;
      reach = -.105 + .143*follow - .038*brace;
      drop = -.025 + .092*foot - .067*follow;
      break;
    case 'enemy_la2_dire_wolf':
      // The forepaws catch a low, long bound; tuck the ruff behind them.
      from = 20/115; to = 61/115;
      reach = .075 - .139*foot + .064*follow;
      drop = -.086 + .173*foot - .087*brace;
      break;
    case 'enemy_la2_barkskin_treant': {
      // The shield and shelf mushrooms settle after the root heel.
      from = 37/165; to = 105/165;
      const plate = ease((progress - .33)/.44);
      reach = -.079 + .105*plate - .026*brace;
      drop = -.038 + .103*plate - .065*brace;
      break;
    }
    case 'enemy_la2_spore_puff':
      from = 43/188; to = 107/188;
      reach = -.068 + .106*foot - .038*follow;
      drop = .071*foot - .109*follow + .038*brace;
      break;
    case 'enemy_la2_bramble_pod':
      from = 51/192; to = 102/192;
      reach = -.074 + .13*follow - .056*brace;
      drop = .084*foot - .084*brace;
      break;
    case 'enemy_la2_root_creeper':
      from = 36/131; to = 86/131;
      reach = -.098 + .098*follow;
      drop = .095 - .125*follow + .03*brace;
      break;
    default: return;
  }
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -from*h, to: -to*h, dx: w*reach*c - h*drop*s, dy: w*reach*s + h*drop*c };
}
