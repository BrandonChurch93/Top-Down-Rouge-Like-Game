import type { WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { backKickBend } from './back-kick';
import { stepHz } from './plan';

const peddler = 'enemy_la3_sunken_peddler';
// Coin lip on the 184 x 192 field cuts. The bone-washed tier uses the
// same silhouettes. No mark on the fallen pack or an unknown cut.
const sack = new Map<string, readonly [number, number]>();
for (const tier of ['field-la3/', 'field-la3-tough/']) {
  const base = tier + peddler;
  sack.set(base, [25, 83]);
  sack.set(base + '_stride', [24, 81]);
  sack.set(base + '_tell', [32, 61]);
  sack.set(base + '_strike', [22, 70]);
}

export function cargoLA3(item: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number): void {
  if (item.look !== peddler || (item.form !== 'regular' && item.form !== 'event') ||
      item.deadAt !== undefined || item.glamour || item.flags & (FLAG.leaving | FLAG.stunned | FLAG.untargetable)) return;
  const lip = sack.get(key);
  if (!lip) return;
  const quiet = item.flags & FLAG.reduceMotion || sink.flashing === 'off' || sink.flashing === 'reduced';
  const wave = quiet ? 0 : Math.sin(((sink.now ?? 0) - (item.heldTicks ?? 0)) * 7 / stepHz());
  const u = w * ((lip[0] + 3*wave) / 184 - .5), v = h * (lip[1] / 192 - 1);
  // All four lips are above the heel hinge: take the whole world-space
  // displacement after mirroring and rotating about the planted foot.
  const bend = backKickBend(item, sink, key, x, y, w, h, rot);
  const c = Math.cos(rot), s = Math.sin(rot);
  const cx = x + u*c - v*s + (bend?.dx ?? 0), cy = y + u*s + v*c + (bend?.dy ?? 0);
  const a = rot + Math.sign(w)*(.16 + .22*wave);
  const r = h*(1 + .12*wave);
  // One solid, outlined four-point reflection, never a loose coin.
  sink.add('diamond', cx, cy, .123*r, .222*r, a, 0x100c08, 1);
  sink.add('diamond', cx, cy, .106*r, .181*r, a + Math.PI/2, 0x100c08, 1);
  sink.add('diamond', cx, cy, .076*r, .163*r, a, 0xffc22f, 1);
  sink.add('diamond', cx, cy, .063*r, .127*r, a + Math.PI/2, 0xffd345, 1);
  sink.add('diamond', cx, cy, .051*r, .076*r, a, 0xfff8c0, 1);
}
