import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

// Crown in the Oak (ENEMIES-lords, W6). The Warden's phase III crown has
// amber beams and bone tips. Leave the palette's live crest ahead of them.
const HORN = 0xcb853e;
const BONE = 0xffdfa1;
const crown = 'field-la2/enemy_la2_the_horned_warden_phase3';

export function oakStrike(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.card !== 'W6' || it.form !== 'live' || it.seen === 'spent') return;
  const inset = Math.max(0, w.dark + w.pale - n.outsetL);
  const box = it.liveBox;
  const knot = card.kind === 'round' && card.hole === 0 && !box;
  if (!knot && !(card.kind === 'lane' && box)) return;
  // Never derive a second branch, the joint or a wake from the tell lane.
  // The round exists only on the launch tick. It has no bearing.
  const { x, y } = box ?? card;
  const half = box ? Math.hypot(box.hx, box.hy) : card.r;
  const across = box ? box.w : card.r;
  const room = Math.min(half - (box ? w.pale : 0), across) - inset;
  if (!(room > 2 * w.surround) || !Number.isFinite(x + y + half + across + room)) return;
  const angle = box ? Math.atan2(box.hy, box.hx) : 0;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const depth = half - inset - (box ? w.pale : 0);
  const span = across - inset;
  const edge = Math.min(w.surround, room * .09);
  const stroke = Math.min(room * .18, Math.max(w.pale, room * .13));
  const art = sink.part && frameInfo(crown);

  // Join all dark strokes before laying the narrower cuts. In local space
  // the outermost tip ends at .78; even its padded corners stay inside.
  for (const dark of [true, false]) {
    const pad = dark ? edge : 0;
    function cut(a: number, b: number, c: number, d: number, tip = false): void {
      const u = (a + c) * depth / 2, v = (b + d) * span / 2;
      const du = (c - a) * depth, dv = (d - b) * span;
      const px = x + u * cos - v * sin, py = y + u * sin + v * cos;
      const length = Math.hypot(du, dv) + 2 * pad, width = stroke * (tip ? .64 : 1) + 2 * pad;
      const rot = angle + Math.atan2(dv, du);
      // Use the grain of the upright beam and its single outer tine,
      // never a second fork. The original stroke is the crop boundary.
      if (!dark && sink.part && art && art.w === 320 && art.h === 234 &&
          !cutting(sink, px, py, Math.hypot(length, width) / 2)) {
        const sx = width / (tip ? 13 : 9), sy = length / (tip ? 25 : 27);
        sink.part(crown, px, py, art.w * sx, art.h * sy, rot + Math.PI / 2, 0xffffff, 1,
          (tip ? 270.5 : 210.5) / art.w, (tip ? 90.5 : 87.5) / art.h, false,
          px - width / 2, py - length / 2, px + width / 2, py + length / 2);
        return;
      }
      sink.add('box', px, py, length, width, rot, dark ? n.edge : tip ? BONE : HORN, 1);
    }
    if (knot) {
      // Three torn roots around a buried, dark-centred eye.
      for (let i = 0; i < 3; i++) {
        const a = i * 2 * Math.PI / 3;
        const u = Math.cos(a), v = Math.sin(a);
        const p = .42 * u - .2 * v, q = .42 * v + .2 * u;
        cut(0, 0, p, q);
        cut(p, q, .76 * u, .76 * v, true);
      }
      const r = room * (dark ? .37 : .28);
      sink.add('disc', x, y, r, r, 0, dark ? n.edge : HORN, 1);
    } else {
      cut(-.76, .12, -.24, -.08);
      cut(-.24, -.08, .32, .09);
      cut(.32, .09, .78, -.14, true);
      cut(-.24, -.08, .02, -.5);
      cut(.02, -.5, .4, -.72, true);
      cut(.12, .03, .34, .48);
      cut(.34, .48, .66, .62, true);
    }
  }
  if (knot) sink.add('disc', x, y, room * .15, room * .15, 0, n.edge, 1);
}
