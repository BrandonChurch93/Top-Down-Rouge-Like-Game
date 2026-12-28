import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

function ease(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return u*u*(3-2*u);
}

export function shoveBendLA2(item: WorldItem, sink: WorldSink, key: string, _x: number, _y: number,
  w: number, h: number, rot: number): PictureBend | undefined {
  if (item.form !== 'regular' && !(item.form === 'helper' && item.fieldRecruit)) return;
  if (item.look !== 'enemy_la2_barkskin_treant' ||
    item.card !== 'Shield Shove, Heavy Shieldbearer') return;
  if (item.deadAt !== undefined || key.endsWith('_fall') || item.flags & (FLAG.stunned | FLAG.leaving)) return;
  const { stateSince, until } = item;
  if (stateSince === undefined || until === undefined) return;
  const now = sink.now ?? stateSince;
  if (now < stateSince || now >= until) return;
  const t = item.flags & FLAG.reduceMotion ? .72 : (now-stateSince)/(until-stateSince);
  let push: number, drop: number;
  if (item.state === 'tell') {
    // Show the eyes, rock back, then close the bark face over the trunk.
    const load = ease(t*2.1), brace = ease((t-.43)*2.3);
    push = -.125*load + .085*brace;
    drop = .12 - .145*load + .065*brace;
  } else if (item.state === 'strike') {
    const punch = ease(t*1.85);
    push = .05 + .17*punch;
    drop = .065 - .10*punch + .07*ease((t-.58)*2.4);
  } else if (item.state === 'recover') {
    const guard = ease((t-.42)/.58);
    push = .13*(1-guard);
    drop = (.06 + .09*ease(t*3))*(1-guard);
  } else return;

  // Both 192x165 tiers: the root feet and trailing fist occupy the last
  // 35 rows. Carry the upper slab rigidly from its straps (row 72) up.
  // Only the weight drop follows body lean; act.angle is already world-space.
  const travel = Math.abs(w)*push;
  return {
    from: -35*h/165, to: -93*h/165,
    dx: Math.cos(item.angle)*travel - Math.sin(rot)*h*drop,
    dy: Math.sin(item.angle)*travel + Math.cos(rot)*h*drop,
  };
}
