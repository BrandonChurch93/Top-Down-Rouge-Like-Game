import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { FLAG } from '../sheets/words';

const monarch = 'enemy_la6_the_ashen_monarch';
const breathAt = settingNumber('lord_open_key_2_pct') / 100;
const guardAt = settingNumber('lord_open_guard_pct') / 100;

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p*p*(3 - 2*p);
}

export function counterLA6(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { flags, stateSince, until, card } = item;
  const phase = item.picture ?? 1, now = sink.now;
  if (item.kind !== 'enemy' || item.look !== monarch || item.state !== 'recovery' ||
      !(flags & FLAG.open) || flags & (FLAG.stunned | FLAG.reduceMotion | FLAG.leaving | FLAG.untargetable | FLAG.down) ||
      item.deadAt !== undefined || item.glamour || item.pale !== undefined ||
      now === undefined || stateSince === undefined || until === undefined || now < stateSince || now >= until) return;
  if (phase !== 1 && phase !== 2 && phase !== 3) return;
  const suffix = phase === 1 ? '' : '_phase' + phase;
  if (key !== 'field-la6/' + monarch + suffix + '_open') return;

  // The act's two ticks move together under Freeze. A flinch does not restart
  // them. Keep the open cut even as he starts taking guard at the third key.
  const t = (now - stateSince) / (until - stateSince);
  const inhale = ease(t / breathAt);
  const out = ease((t - breathAt) / (guardAt - breathAt));
  const lift = ease((t - guardAt) / (1 - guardAt));
  const breath = inhale - out;
  // In the three 320x166 paintings the boots, lance tip and hanging cage
  // stay low. Move the wrist and grille above them, not the floor contacts.
  function bend(row: number, right: number, down: number): PictureBend {
    const dx = right*w/320, dy = down*h/166, c = Math.cos(rot), s = Math.sin(rot);
    return { from: -h*31/166, to: -h*(166-row)/166, dx: c*dx - s*dy, dy: s*dx + c*dy };
  }
  if (card === 'A3' && phase === 2) {
    // Bellows Close: lean over the planted lance, recover over both boots.
    return bend(72, -15 + 7*inhale + 3*out + 9*lift, 8 - 10*breath - 4*out - 14*lift);
  }
  if (card === 'A4') {
    // Rake (also the fallback): the trailing censer draws the off hand
    // outward. Gather it across the grille and bring the head up last.
    const drag = phase === 1 ? 13 : phase === 2 ? 10 : 17;
    return bend(phase === 2 ? 86 : 98, drag*(1 - .4*inhale - .6*out) - 9*lift, 6 - 9*breath - 3*out - 14*lift);
  }
  if (card === 'A7' && phase === 3) {
    // Last Draught: two shallow pulses under the bowed helm, then shoulder the lance.
    const pulse = Math.sin(4*Math.PI*t/guardAt) * (1 - out);
    return bend(67, 5 - 6*inhale - 5*out - 7*lift, 11 - 9*breath + 3*pulse - 6*out - 19*lift);
  }
}
