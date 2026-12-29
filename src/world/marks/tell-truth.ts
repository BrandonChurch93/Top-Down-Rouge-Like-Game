import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { headSurround } from './dive';
import { cutting } from './hole';
import { chevronStep, DIVE, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card, Lay } from './shapes';

// FX6-6: three ticks, .89 to 1.18 L. Spread them around the landing
// point for convergence; the thorn train keeps the fixture's 17° step.
const STEP = 17 * Math.PI / 180;
const TURN = 2 * Math.PI;

// Same birch tines as mirrorStrike, before the shutter or heel splits them.
const hook = { key: 'field-la7/enemy_la7_the_gloaming_queen_phase2_strike', x: 132.5, y: 18.5, w: 23, h: 31 };
const shard = { key: 'field-la7/enemy_la7_the_gloaming_queen_phase3_strike', x: 159.5, y: 36, w: 13, h: 28 };

export function truthTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  if (it.kind !== 'hazard' || it.form !== 'tell' || it.seen === 'spent' || it.pale !== undefined || it.line || it.edges) return false;
  if ((it.card !== 'G5' && it.card !== 'G7') || card.kind !== 'round' || card.hole !== 0) return false;
  const thorns = it.card === 'G5';
  const long = DIVE.headLongL;
  const across = thorns ? DIVE.headAcrossL : w.pale;
  const room = card.r - Math.max(0, w.dark + w.pale - n.outsetL);
  const outer = room - (thorns
    ? Math.hypot(long, across) / 2 + w.surround
    : Math.hypot(long / 2 + w.surround, across / 2 + w.surround));
  const inner = long / 2 + w.surround + across / 2;
  if (!(outer > inner)) return false;

  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const p = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const tip = thorns ? hook : shard;
  const art = sink.part && frameInfo(tip.key);
  const dark: Lay = (shape, x, y, sx, sy, rot) => sink.add(shape, x, y, sx, sy, rot, n.edge, 1);
  for (const outline of [true, false]) {
    for (let i = 0; i < 3; i++) {
      const bearing = Math.PI / 2 + i * TURN / 3;
      // The smaller barbs trail the tip along the same inward spiral.
      // Silver Footfall instead stays on three fixed radial lines.
      for (let j = 0; j < (thorns ? 3 : 1); j++) {
        const at = p - j * STEP / TURN;
        const r = outer - (outer - inner) * Math.max(0, at);
        const a = bearing + (thorns ? at * TURN : 0);
        const x = card.x + Math.cos(a) * r;
        const y = card.y + Math.sin(a) * r;
        const way = thorns ? a + Math.PI * .75 : a;
        if (thorns) {
          const scale = 1 - j * .25;
          if (outline) headSurround(dark, x, y, way, long * scale, across * scale, w.surround);
          else sink.add('tri', x, y, long * scale, across * scale, way, n.palette.bright, 1);
        } else {
          const pad = outline ? 2 * w.surround : 0;
          sink.add('box', x, y, long + pad, across + pad, a, outline ? n.edge : n.palette.bright, 1);
        }
        // Inlay only the three leading faces. Stay inside the bright fill,
        // pulling back from the triangular point to keep its edges intact.
        if (outline || j !== 0 || !sink.part || art?.w !== 206 || art.h !== 320 ||
            cutting(sink, x, y, Math.hypot(long, across) / 2)) continue;
        const back = thorns ? .17 * long : 0;
        const px = x - back * Math.cos(way), py = y - back * Math.sin(way);
        const h = long * (thorns ? .56 : .81), b = across * (thorns ? .32 : .68);
        sink.part(tip.key, px, py, art.w * b / tip.w, art.h * h / tip.h, way + Math.PI / 2,
          0xffffff, 1, tip.x / art.w, tip.y / art.h, false, px - b/2, py - h/2, px + b/2, py + h/2);
      }
    }
  }
  return true;
}
