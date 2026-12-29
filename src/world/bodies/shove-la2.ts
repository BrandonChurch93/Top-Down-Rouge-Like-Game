import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

function ease(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return u*u*(3-2*u);
}

export function shoveBendLA2(item: WorldItem, sink: WorldSink, key: string, _x: number, _y: number,
  w: number, h: number, rot: number): PictureBend | undefined {
  const giant = item.form === 'giant' && item.look === 'enemy_la2_giant_barkskin_treant' &&
    item.card === 'Giant Shield Shove, inherited giant Heavy Shieldbearer move';
  if (!giant && !((item.form === 'regular' || (item.form === 'helper' && item.fieldRecruit)) &&
    item.look === 'enemy_la2_barkskin_treant' && item.card === 'Shield Shove, Heavy Shieldbearer')) return;
  if (item.deadAt !== undefined || key.endsWith('_fall') || item.flags & (FLAG.stunned | FLAG.leaving)) return;
  const { stateSince, until } = item;
  if (stateSince === undefined || until === undefined) return;
  const now = sink.now ?? stateSince;
  if (now < stateSince || now >= until) return;
  const t = item.flags & FLAG.reduceMotion ? .72 : (now-stateSince)/(until-stateSince);
  if (giant) {
    // The cone is live on the first strike tick. Rake with the trailing
    // root club, not the shield: the slab and the foot under it stay put.
    const reach = item.state === 'tell' ? -.065*ease(t*1.6)
      : item.state === 'strike' ? .085 + .035*ease(t*3)
      : item.state === 'recovery' ? .12*(1-ease(t*2.5)) : 0;
    if (!reach) return;
    const d = Math.abs(w)*reach, aim = item.angle-rot;
    const du = d*Math.cos(aim)/w, dv = d*Math.sin(aim)/h;
    // All three 192x165 field cuts put the wrist below the shelf caps
    // and the left edge of the bark slab beyond column 92.
    const points = [];
    for (const [v, arm] of [[0,0], [.32,0], [.57,.65], [.77,1], [1,0]] as const) {
      for (const u of [0, .24, .47, 1]) {
        const weight = u < .47 ? arm : 0;
        points.push({ u, v, du: du*weight, dv: dv*weight });
      }
    }
    return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 4, points } };
  }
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
  const body = {
    from: -35*h/165, to: -93*h/165,
    dx: Math.cos(item.angle)*travel - Math.sin(rot)*h*drop,
    dy: Math.sin(item.angle)*travel + Math.cos(rot)*h*drop,
  };
  if (item.form !== 'regular' || key !== 'field-la2/enemy_la2_barkskin_treant' ||
      !w || !h || item.flags & FLAG.reduceMotion) return body;

  // The primary cut's root tips (69,139) lie below the shield bend.
  // Pull from the wrist, then drive them on the first live tick. The
  // slab keeps its own shove and the heel under the roots stays fixed.
  const reach = item.state === 'tell' ? -.06*ease(t*1.7)
    : item.state === 'strike' ? .085 + .055*ease(t*2.3)
    : .14*(1-ease(t*2.5));
  const aim = item.angle-rot;
  // Keep the lowest moving row inside the 22 pixels above the heel.
  // Shorten both components together so a steep shove stays on axis.
  const d = Math.min(Math.abs(w)*reach, h*18/165/Math.max(.01, Math.sin(aim)));
  const du = d*Math.cos(aim)/w, dv = d*Math.sin(aim)/h;
  const points = [];
  for (const [y, arm] of [[0,0], [65,0], [103,.45], [132,1], [143,1], [165,0]] as const) {
    for (const x of [0, 32, 70, 108, 192]) {
      const weight = x <= 70 ? arm : 0;
      points.push({ u: x/192, v: y/165, du: du*weight, dv: dv*weight });
    }
  }
  return {
    ...body, pins: { columns: 5, points },
  };
}
