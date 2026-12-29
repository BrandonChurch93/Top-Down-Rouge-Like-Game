import type { WorldPainter } from '../../contracts/world';
import { edgeAndShadow } from '../bodies/plan';
import { flareShare, paintUnder } from './flare';
import { PULSE_PART } from './mutations';
import { PART, type FrameBook, type SettingsOf } from './steel';
import { CHARGE_SHIELD } from './unbroken';

const rim = `${PULSE_PART}/crescent-1`;
const spark = `${PART}/guard-1`;
const right = -CHARGE_SHIELD.crescentAt * 2 * Math.PI;

/** weaponFired/block confirms one prevented hit, not the end of a rush or a missile.
 * No incoming bearing is reported. Clamp two broken steel edges around the rider
 * (x2/y2 on impact items), never around a guessed source or a live danger mark. */
export function bulwarkContact(book: FrameBook, settings: SettingsOf, bodyL: number,
  pulseL: number, wave: WorldPainter): WorldPainter {
  const ink = edgeAndShadow();
  return (item, sink) => {
    const ready = item.state === 'ready' || item.state === 'doubleReady';
    if (!ready && item.state !== 'block') return wave(item, sink);
    if (item.look !== 'iron_bulwark' || item.shape !== 'circle' || item.t < 0 || item.t >= 1) return;
    const arc = book(rim);
    if (!arc || !(bodyL > 0 && pulseL > 0)) return;
    const t = item.t;
    const strength = settings(sink).brightness * (ready ? CHARGE_SHIELD.rest : 1 - t * t);
    if (!(strength > 0)) return;
    const flare = flareShare(sink);
    const x = item.x2, y = item.y2 - bodyL * CHARGE_SHIELD.lift;
    const radius = bodyL * CHARGE_SHIELD.at * (1 - 0.22 * Math.sin(t * Math.PI));
    const scale = radius / pulseL;
    const star = book(spark);
    const edge = ink.darkInsideL + ink.darkOutsideL;
    for (const side of [-1, 1]) {
      const turn = side > 0 ? right : right + Math.PI;
      const w = arc.wL * scale, h = arc.hL * scale;
      for (const offset of [-edge, edge]) {
        sink.picture(rim, x + offset, y, w, h, turn, ink.darkRgb, strength, arc.ax, arc.ay);
      }
      sink.picture(rim, x, y, w, h, turn, 0xffffff, strength, arc.ax, arc.ay);
      // At rest the inner edge is a second usable charge. On contact
      // retain the evolved flash, never a persistent impact spark.
      if (ready ? item.state === 'doubleReady' : item.form === 'evolved') {
        sink.picture(rim, x, y, w * 0.78, h * 0.78, turn, 0xffcd83, strength, arc.ax, arc.ay);
      }
      if (ready || !star) continue;
      const at = x + side * radius * 0.9;
      const k = (2.6 - t) * bodyL / star.wL;
      const light = strength * (1 - t);
      sink.picture(spark, at, y, star.wL * k, star.hL * k, turn, 0xffdda4, paintUnder(strength, light, flare), star.ax, star.ay);
      if (flare > 0) sink.picture(spark, at, y, star.wL * k, star.hL * k, turn, 0xffdda4, light * flare, star.ax, star.ay, true);
    }
  };
}
