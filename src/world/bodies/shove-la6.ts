import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { cardTicks } from './plan';

const knight = 'enemy_la6_obsidian_knight';
const shove = 'Shield Shove, Heavy Shieldbearer';
const clock = cardTicks(shove);

export function shieldDown(it: WorldItem): boolean {
  return it.look === knight && it.state === 'recover' && it.deadAt === undefined &&
    (it.card === shove || it.card === 'Braced Shove, elite Heavy Shieldbearer');
}

function ease(t: number) {
  const p = Math.min(1, Math.max(0, t));
  return p*p*(3 - 2*p);
}

// EN20-3: the slab hangs from the forward arm on the standing cut.
// Keep the low hammer and the front boot clear of its moving bottom tip.
export function lowerObsidian(it: WorldItem, sink: WorldSink, key: string): PictureBend | undefined {
  if (!key.endsWith('/' + knight) || it.stateSince === undefined || it.until === undefined ||
      it.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const now = sink.now ?? it.stateSince;
  if (now < it.stateSince || now >= it.until) return;
  const t = (now - it.stateSince) / (it.until - it.stateSince);
  const quiet = it.flags & FLAG.reduceMotion;
  const hang = quiet ? 1 : 1 - ease(3*t - 2);
  const lean = quiet ? 0 : Math.sin(Math.PI*t);
  const points = [];
  for (const y of [0, 26, 56, 108, 156, 175, 192]) {
    for (const x of [0, 62, 96, 111, 131, 152, 176]) {
      const edge = y === 175 ? 152 : y === 56 ? 111 : 131;
      const slab = y >= 26 && y <= 175 && x >= edge;
      const shoulder = x >= 62 && x <= 96 && y <= 56;
      const dx = slab ? hang * (22 - y*.055) : shoulder ? 6*lean : 0;
      const dy = slab ? hang * (y < 156 ? 20 + 4*lean : 10) : shoulder ? 9*lean : 0;
      points.push({ u: x/176, v: y/192, du: dx/176, dv: dy/192 });
    }
  }
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: 7, points } };
}

/** The top lip of the obsidian slab shares the visor row. Hinge from
 * above the planted greaves and low hammer head on both 176 x 192 cuts. */
export function shoveBendLA6(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.look !== knight || item.card !== shove || item.deadAt !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion)) return;
  const { state, stateSince, until } = item;
  if ((state !== 'tell' && state !== 'strike') || !key.endsWith('/' + knight + '_' + state)) return;
  const now = sink.now;
  if (now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  // Stun advances until but not since. The remaining authored ticks, not
  // wall time since the lock, determine how far back the shield is held.
  const tell = state === 'tell';
  const span = Math.min(until - stateSince, tell ? clock.tell : clock.strike);
  const p = Math.max(0, 1 - (until - now)/span);
  let reach: number, dip: number;
  if (tell) {
    const drop = ease(3*p), rock = ease(3*p - 1), brace = ease(4*(p - .64));
    reach = -.084*drop + .146*rock + .043*brace;
    dip = .077*drop - .104*rock + .075*brace;
  } else {
    const punch = ease(1.65*p), settle = ease(3*p - 2);
    reach = .038 + .104*punch - .018*settle;
    dip = -.026 + .058*settle;
  }
  // The local dip follows the leaned cut. Aim is already in world axes;
  // mirroring it a second time would shove back through his own chest.
  const forward = Math.abs(w)*reach;
  return {
    dx: forward*Math.cos(item.angle) - h*dip*Math.sin(rot),
    dy: forward*Math.sin(item.angle) + h*dip*Math.cos(rot),
    from: -.31*h, to: -.78*h,
  };
}
