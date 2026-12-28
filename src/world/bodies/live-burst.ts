import type { WorldItem, WorldSink } from '../../contracts/world';
import { behaviourAttackNumber } from '../../data';
import { effects } from '../effects/said';
import { usesToughField } from '../sheets/levels';
import { frameInfo } from '../sheets/pack';
import { FLAG } from '../sheets/words';
import { burstLA2 } from './burst-la2';
import { burstLA3 } from './burst-la3';
import { burstLA4 } from './burst-la4';
import { burstLA5 } from './burst-la5';
import { burstLA6 } from './burst-la6';
import { burstLA7 } from './burst-la7';
import { burstLA8 } from './burst-la8';
import { FLASHING_OFF, FLASHING_REDUCED } from './plan';

const lit = 'Lit Fuse, Sapper', deep = 'Deep Fuse, elite Sapper';
const material = new Map<string, readonly [typeof burstLA2, number]>([
  ['enemy_la2_spore_puff', [burstLA2, 0xded785]],
  ['enemy_la3_bloat_corpse', [burstLA3, 0xb9c27c]],
  ['enemy_la4_cinder_scarab', [burstLA4, 0xe69550]],
  ['enemy_la5_shatter_wisp', [burstLA5, 0xc9edf8]],
  ['enemy_la6_magma_imp', [burstLA6, 0xe97f45]],
  ['enemy_la7_cap_blight_toadstool', [burstLA7, 0xffcf78]],
  ['enemy_la8_votive_censer', [burstLA8, 0xf8e1ae]],
]);

// Irregular lobes inside the real damage mark. The mark, including the
// wall clip and the elite core boundary, stays with the hazard painter.
const skirt = [
  [-.53, -.32, .79], [.14, -.52, .94], [.61, -.12, .72],
  [.36, .38, .85], [-.29, .44, .87], [-.58, .13, .68],
] as const;

export function liveBurst(item: WorldItem, sink: WorldSink, base: string, h: number, phase: number): boolean {
  const elite = item.card === deep && item.form === 'elite';
  if (!elite && !(item.card === lit &&
      (item.form === 'regular' || item.form === 'event' || item.form === 'helper'))) return false;
  const paint = material.get(item.look);
  if (!paint) return false;
  const { x, y } = item, [chips, tint] = paint;
  const quiet = (item.flags & FLAG.reduceMotion) !== 0;
  const tough = usesToughField(item);
  const radius = elite ? behaviourAttackNumber(deep, 'radius_L')
    : behaviourAttackNumber(lit, tough ? 'tougher_radius_L' : 'radius_L');
  const strike = item.state === 'strike';
  const t = quiet ? .79 : strike ? phase : 1;
  const rest = strike ? 0 : phase;
  const fade = 1 - rest, drift = quiet ? 0 : rest;
  const brightness = effects(sink).brightness;
  const light = sink.flashing === FLASHING_OFF ? 0
    : brightness * (quiet || sink.flashing === FLASHING_REDUCED ? .32 : 1);

  // A split vessel for the first two frames only. Never fall back to
  // the standing frame, even if this land has not loaded the strike cut.
  if (t < .25) {
    const plain = base + '_strike', tier = plain.replace('/', '-tough/');
    const key = tough && frameInfo(tier) ? tier : plain;
    const cut = frameInfo(key);
    if (cut && cut.w > 0 && cut.h > 0) {
      const k = h / Math.max(cut.h, cut.w / 1.3);
      sink.picture(key, x, y, item.facing * cut.w*k * (1 + t), cut.h*k * (.91 - t),
        0, 0xffffff, 1 - 4*t, cut.ax, cut.ay);
    }
  }
  const spread = Math.min(1, .19 + t * 1.38);
  const density = Math.min(1, .18 + t * 3) * fade * (.53 + .47 * brightness);
  for (let i = 0; i < skirt.length; i++) {
    const [dx, dy, w] = skirt[i]!;
    const size = w * radius * (.45 + spread * .55 + drift * .16);
    sink.picture('fx-steel/puff-' + (i + 1), x + dx*radius*spread,
      y + dy*radius*spread - h*(.12 + .24*drift), size, size*(.52 + .22*drift),
      .18*dx, tint, .69*density, .5, .5);
  }
  // The centre opens upward. The little fourth beat sinks within it;
  // no second flash, outside ring or live threat.
  const cloud = radius * (.27 + .85 * spread);
  sink.picture('fx-steel/puff-3', x, y - h*(.29 + .32*drift), cloud, cloud*.72,
    -.23, strike ? tint : 0x8a8173, .86*density, .5, .5);
  if (elite && !quiet && t >= .625 && t < 1) {
    const collapse = (1-t)/.375;
    sink.picture('fx-steel/puff-4', x, y - h*.37*collapse, h*.72, h*.55*collapse,
      .11, 0x948477, .8*collapse, .5, .5);
  }
  if (t < .55 && light > 0) {
    const core = h * (.38 + .5*t), a = light * (1 - t/.55);
    sink.picture('fx-steel/puff-1', x, y - h*.4, core*2.1, core*1.8, 0, 0xffad42, a, .5, .5, true);
    sink.picture('fx-steel/spark-1', x, y - h*.4, core*1.65, core*1.4, -.17, 0xffedb1, a, .5, .52, true);
  }
  // Let the last wisps outlive the solid fragments.
  if (t > 0) chips(sink, x, y, h, t, Math.max(0, 1 - rest * 1.38), tough);
  return true;
}
