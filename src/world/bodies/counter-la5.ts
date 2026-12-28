import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/settings';
import { FLAG } from '../sheets/words';

const sovereign = 'enemy_la5_the_winter_sovereign';
const second = settingNumber('lord_open_key_2_pct') / 100;
const guard = settingNumber('lord_open_guard_pct') / 100;

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p*p*(3-2*p);
}

export function counterLA5(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { stateSince: start, until: end, card } = item, now = sink.now;
  if (item.look !== sovereign || item.form !== 'boss' || item.state !== 'recovery' ||
      !(item.flags & FLAG.open) || item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      item.deadAt !== undefined || item.pale !== undefined || item.glamour ||
      start === undefined || end === undefined || now === undefined || now < start || now >= end) return;
  const phase = item.picture ?? 1;
  if (key !== 'field-la5/' + sovereign + (phase === 1 ? '' : '_phase' + phase) + '_open') return;

  // Freeze advances both ends of the act. A flinch never restarts it.
  const p = (now-start)/(end-start);
  const breath = ease(p/second);
  const lift = ease((p-second)/(guard-second));
  function bend(from: number, to: number, across: number, down: number): PictureBend {
    const u = Math.sign(w)*h*across, v = h*down;
    return { from: -from*h, to: -to*h, dx: u*Math.cos(rot)-v*Math.sin(rot),
      dy: u*Math.sin(rot)+v*Math.cos(rot) };
  }
  if (phase === 1 && card === 'F4') {
    // Low Diamonds: leave the dropped crystal beside the boots. Roll
    // back over the low wrist as the chest expands, then right the haft.
    return bend(.14, .58, .055 - .04*breath - .089*lift, .018 + .049*breath - .15*lift);
  }
  if (phase === 2 && card === 'F6') {
    // Avalanche Gate: shiver above the mantle while he bears down
    // on the staff. The raised end of the brace steadies for guard.
    const shiver = .021*Math.sin(8*Math.PI*p)*Math.sin(Math.PI*breath);
    return bend(.22, .63, .095 - .036*breath + shiver - .086*lift, .04 + .055*breath - .19*lift);
  }
  if (phase === 3 && card === 'F7') {
    // Crown of Rime: sovereignAttack owns the moving fingers around
    // row 282/432. Sway the beard and lift the brow above the grip.
    return bend(.47, .79, .03 + .063*breath - .155*lift, .014 + .045*breath - .176*lift);
  }
}
