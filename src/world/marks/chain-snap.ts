import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// The veteran reels both chains back to his boots. The disk underneath,
// not the moving ends of the chains, remains the full hit footprint.
export function chainSnap(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1) || !Number.isFinite(x + y + r)) return;
  const pull = 1 - (1 - t) ** 2;
  const ink = 0x0b0913;
  const key = 'fx-flail/chain';
  const iron = sink.part && frameInfo(key);
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < 7; i++) {
      // Shorten the exposed length as links disappear under the body.
      const reach = .84 - .31 * pull - .125 * i;
      if (reach < .07) break;
      const a = arm * Math.PI + .42 + .55 * pull - .09 * i;
      const px = x + r * reach * Math.cos(a), py = y + r * reach * Math.sin(a);
      const axis = a + Math.atan(.72 * reach);
      const face = i % 2 === 0;
      sink.add('disc', px, py, .105 * r, (face ? .078 : .046) * r, axis, ink, 1);
      const w = .084 * r, h = (face ? .054 : .024) * r;
      sink.add('disc', px, py, w, h, axis,
        i === 0 ? 0xfff2cb : face ? 0xaaa5a3 : 0x976447, 1);
      // Same iron eye as the orbit. Leave the two fast ivory tips unshaded.
      if (i > 0 && sink.part && iron?.w === 91 && iron.h === 14 && !cutting(sink, px, py, .105 * r)) {
        sink.part(key, px, py, 2 * w * iron.w / 14, 2 * h * iron.h / 12, axis,
          face ? 0xffffff : 0xffc28c, .78, 7 / iron.w, .5, false, px - w, py - h, px + w, py + h);
      }
      if (face) sink.add('disc', px, py, .05 * r, .024 * r, axis, ink, 1);
    }
  }
}
