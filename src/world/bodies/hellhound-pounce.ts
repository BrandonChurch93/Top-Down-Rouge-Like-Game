import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

function ease(t: number) {
  const p = Math.min(1, Math.max(0, t));
  return p*p*(3-2*p);
}

export function hellhoundPounce(item: WorldItem, now: number | undefined, w: number, h: number,
  rot: number): PictureBend | undefined {
  const { state, stateSince, until, card } = item;
  if (item.form !== 'giant' || (card !== 'G2' && card !== 'Giant Cut-in, inherited giant Pack Flanker move') ||
      item.deadAt !== undefined || item.pale !== undefined || !w || !h ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until ||
      (state !== 'tell' && state !== 'crouch' && state !== 'strike' && state !== 'recovery')) return;

  // Each G2 crouch already belongs to the next lane. Do not chase the
  // rider or translate the paws ahead of the simulated leading edge.
  const t = (now-stateSince)/(until-stateSince);
  const coil = state === 'tell' ? ease(t*1.6) : state === 'crouch' ? 1 : 0;
  const release = state === 'recovery' ? 1-ease(t*2) : 0;
  const drive = state === 'strike' ? .6 + .4*ease(t*2) : release;
  const snap = state === 'strike' ? ease((t-.48)*2.5) : release;
  const reach = h*(.105*drive - .07*coil);
  const dx = reach*Math.cos(item.angle);
  const dy = reach*Math.sin(item.angle) + h*(.075*coil + .035*snap);
  const c = Math.cos(rot), s = Math.sin(rot);
  const lean = state === 'recovery' ? release : 1;
  const pitch = .12*h*Math.sin(item.angle);
  const points = [];
  // EN20-2 standing cut: hinge at x=160, teeth at rows 65 and 75.
  // Counter the generic torso tilt at the snout, then pitch down the lane.
  for (const y of [0, 46, 65, 75, 83, 104, 119]) {
    for (const x of [0, 86, 140, 160, 175, 192]) {
      const head = ease((x-86)/74) * (1-ease((y-83)/36));
      const jaw = ease((x-160)/15) * (y === 65 ? 3 : y === 75 || y === 83 ? -4 : 0);
      const u = x/192, v = y/119, a = (u-.5)*w, b = (v-1)*h;
      const mx = dx + lean*(a*(1-c) + b*s);
      const my = dy + lean*(pitch*ease((x-140)/52) + b*(1-c) - a*s);
      points.push({ u, v, du: head*(mx*c + my*s)/w,
        dv: head*(my*c - mx*s)/h + snap*jaw/119 });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 6, points } };
}
