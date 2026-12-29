import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

function ease(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return u*u*(3 - 2*u);
}

export function boltBendLA6(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { form, state, stateSince, until, look } = item, now = sink.now;
  if (item.kind !== 'enemy' || look !== 'enemy_la6_cinder_acolyte' || item.card !== 'Single Bolt, Skirmisher' ||
      (form !== 'regular' && form !== 'event' && form !== 'helper') || item.deadAt !== undefined ||
      item.heldSince !== undefined || item.glamour || !w || !(h > 0) ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      now === undefined || stateSince === undefined || until === undefined || !(now >= stateSince && now < until)) return;
  const base = (key.startsWith('field-la6-tough/') ? 'field-la6-tough/' : 'field-la6/') + look;
  if (state !== 'strike' && state !== 'recover') return;
  if (key !== base + '_strike' && !(key === base && (state === 'recover' || form === 'regular'))) return;

  const t = 3*(now - stateSince)/(until - stateSince);
  let reach: number, drop: number;
  if (state === 'strike') {
    // S1 already looses the cinder. Snap the palm out, recoil through
    // the shoulder, then lift the trailing sleeve clear of the belt.
    reach = .072 + .046*ease(t) - .182*ease(t - 1) + .022*ease(t - 2);
    drop = -.018 - .046*ease(t - 1) + .028*ease(t - 2);
    if (key === base) {
      // Standing cut: drive the palm (139,69) and its cinder together
      // along the bolt's bearing. Leave the staff and hem out of the cast.
      const push = Math.abs(w)*reach;
      const du = push*Math.cos(item.angle - rot)/w;
      const dv = push*Math.sin(item.angle - rot)/h + drop;
      const points = [];
      for (const y of [0, 43, 92, 134, 192]) {
        for (const x of [0, 96, 136, 175]) {
          const weight = x >= 136 && (y === 43 || y === 92) ? 1 : 0;
          points.push({ u: x/175, v: y/192, du: du*weight, dv: dv*weight });
        }
      }
      return { from: 0, to: -h, dx: 0, dy: 0, pins: { columns: 4, points } };
    }
  } else {
    // The retained strike and standing cut share one recovery clock.
    // Lower the palm, gather it in, then let the walking pose take over.
    const settle = 1 - ease(t - 2);
    reach = (-.042 + .052*ease(t) - .087*ease(t - 1))*settle;
    drop = (-.036 + .18*ease(t) - .089*ease(t - 1))*settle;
  }
  // Both tiers: open hand at row 76/192, returning palm at 69/192.
  // Pin the skirt and both boots; the picture already mirrors the lean.
  const along = w*reach, down = h*drop;
  return { from: -.28*h, to: (key === base ? -.64 : -.60)*h,
    dx: along*Math.cos(rot) - down*Math.sin(rot), dy: along*Math.sin(rot) + down*Math.cos(rot) };
}
