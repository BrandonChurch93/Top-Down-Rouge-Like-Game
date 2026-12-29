import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// R4's second coffer. The caller carries the chain through the cone;
// the case rolls about the last link, not around a second swing arc.
export function swingLA7(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const ink = 0x12131e;
  const u = span * Math.cos(angle), v = span * Math.sin(angle);
  for (let i = 0; i < 4; i++) {
    const at = -.42 + i * .097;
    const cx = x + u * at, cy = y + v * at;
    const broad = i % 2 === 0;
    sink.add('disc', cx, cy, .074 * span, (broad ? .049 : .032) * span, angle, ink, 1);
    sink.add('disc', cx, cy, .056 * span, (broad ? .031 : .014) * span, angle, 0xa5a9b0, 1);
    if (broad) sink.add('disc', cx, cy, .035 * span, .015 * span, angle, ink, 1);
  }

  const turn = angle + .54 * (Math.max(0, Math.min(1, t)) - .5);
  const c = span * Math.cos(turn), s = span * Math.sin(turn);
  const cx = x - .095 * u + .235 * c, cy = y - .095 * v + .235 * s;
  // Pivot about the painted case, not the pickup's ground anchor. Pictures
  // bypass the wall cutter, so keep the cuttable case below at the rim.
  const key = 'field-loot/chest_elite';
  const chest = frameInfo(key);
  if (chest) {
    const w = .50 * span, h = w * chest.hL / chest.wL;
    if (!cutting(sink, cx, cy, Math.hypot(w, h) / 2)) {
      sink.picture(key, cx, cy, w, h, turn, 0xbad8ff, 1, .5, .5);
      return;
    }
  }
  function part(shape: 'box' | 'disc', a: number, b: number, w: number, h: number, colour: number): void {
    sink.add(shape, cx + a * c - b * s, cy + a * s + b * c, w * span, h * span, turn, colour, 1);
  }
  // Domed silver lid, black iron binding and the Hob's brass lock.
  part('disc', 0, -.076, .246, .16, ink);
  part('disc', 0, -.076, .211, .123, 0x9aa6b6);
  part('box', 0, .046, .492, .302, ink);
  part('box', 0, .046, .423, .235, 0xc2c7ca);
  for (const side of [-1, 1]) part('box', side * .147, .01, .038, .344, ink);
  part('box', 0, .003, .456, .034, ink);
  part('disc', 0, .024, .067, .082, ink);
  part('disc', 0, .024, .043, .055, 0xd7a04c);
  part('disc', 0, .024, .014, .022, ink);
}
