import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

// The Baron's broken waterline (pipeline/art/finale_la3.py), not a second danger colour.
const DEEP = 0x172a25, WATER = 0x94b29a, FOAM = 0xdee4c6;

const wake = 'finale-la3/enemy_la3_the_drowned_baron_k6';

// Only the broken waterline above the sunken armour, (150,159)..(245,184).
// Fit inside the old lip on both axes, keeping its dark backing for contrast.
function lip(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number,
  turn: number, length: number, breadth: number): boolean {
  const art = sink.part && frameInfo(wake);
  if (!sink.part || !art || art.w !== 320 || art.h !== 223) return false;
  const scale = Math.min(length / 95, breadth / 25);
  const hw = 47.5 * scale, hh = 12.5 * scale;
  if (cutting(sink, x, y, Math.hypot(hw, hh))) return false;
  sink.part(wake, x, y, art.w * scale, art.h * scale, turn, 0xffffff, 1,
    197.5 / art.w, 171.5 / art.h, false, x - hw, y - hh, x + hw, y + hh);
  return true;
}

export function basinStrike(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent' ||
      it.line || it.edges || card.kind !== 'lane' || (it.card !== 'B4' && it.card !== 'B6')) return;

  const box = it.liveBox;
  if (!box && !card.square) return;
  const frame = laneFrame(card);
  const half = box ? Math.hypot(box.hx, box.hy) : frame.len / 2 + frame.reach;
  const radius = box ? box.w : card.r;
  const cx = box ? box.x : (card.x + card.x2) / 2;
  const cy = box ? box.y : (card.y + card.y2) / 2;
  const angle = box ? Math.atan2(box.hy, box.hx) : frame.turn;
  const turn = it.card === 'B6' && it.basinArm === 'back' ? angle + Math.PI : angle;
  const ux = Math.cos(turn), uy = Math.sin(turn);
  const ink = Math.min(.04, w.surround);
  const room = radius - Math.max(.08, w.dark + w.pale - n.outsetL);
  if (!(room > .15 && half > .015)) return;

  if (it.card === 'B4') {
    // A wake straddles several straight slices. Only a fully live slice lacks
    // liveBox; never bridge separate tangents or draw on a waiting slice.
    if (it.undertowPiece === undefined) return;
    const depth = Math.min(.105, half * .64);
    for (const side of [-1, 1]) {
      const d = side * room * .41;
      const x = cx - uy * d + ux * depth * side * .22;
      const y = cy + ux * d + uy * depth * side * .22;
      sink.add('disc', x, y, depth, room * .39, turn, DEEP, .96);
      if (lip(sink, x, y, turn + Math.PI / 2, room * .64, depth * 1.34)) continue;
      sink.add('disc', x, y, depth * .67, room * .32, turn, WATER, 1);
      sink.add('disc', x + ux * depth * .27, y + uy * depth * .27, depth * .31, room * .2, turn, FOAM, 1);
    }
    return;
  }

  if (!it.basinArm || half < .35) return;
  const stem = it.basinArm === 'stem';
  const duration = (it.endAt ?? 0) - (it.liveAt ?? 0);
  const p = (it.flags & REDUCE_MOTION_BIT) || duration <= 0 || it.liveAt === undefined ? .5 :
    Math.max(0, Math.min(1, ((sink.now ?? it.liveAt) - it.liveAt) / duration));
  // Upwell together; drain the highlights at cutoff, never the damage core.
  const swell = .6 + .4 * Math.min(1, p * 6, (1 - p) * 6);
  const width = Math.min(room * .42, .14) * swell;
  const inset = .10;
  const sign = stem ? 1 : -1;
  const joinX = cx + ux * half * sign, joinY = cy + uy * half * sign;
  for (const dark of [true, false]) {
    const pad = dark ? ink : 0;
    const x = cx + ux * sign * inset / 2, y = cy + uy * sign * inset / 2;
    sink.add('box', x, y, 2 * half - inset, 2 * (width + pad), turn, dark ? n.edge : DEEP, .94);
    if (!stem) {
      // Two half-crests share the exact seam, each owned by its own arm.
      const crest = Math.min(room * .72, .26) * swell + pad;
      sink.add('half', joinX, joinY, crest, crest, turn, dark ? n.edge : WATER, 1);
    }
  }
  if (stem) {
    const r = Math.min(.23, room * .68);
    const x = cx - ux * (half - r - .05), y = cy - uy * (half - r - .05);
    sink.add('disc', x, y, r, r, turn, n.edge, 1);
    sink.add('annulus', x, y, r * .8, r * .8, turn, WATER, 1, .62);
  }
  // Broken lips rise alternately on the two banks; the middle stays dark.
  const count = Math.floor((2 * half - .65) / .68);
  for (let j = 0; j < count; j++) {
    const along = -half + .47 + (j + .5) * (2 * half - .8) / count;
    const side = j % 2 ? -1 : 1;
    const cross = side * width * (.8 + .22 * Math.sin(4 * Math.PI * p - j));
    const x = cx + ux * along - uy * cross, y = cy + uy * along + ux * cross;
    sink.add('disc', x, y, .22, .088, turn, DEEP, 1);
    if (lip(sink, x, y, turn, .37, .12)) continue;
    sink.add('disc', x, y, .185, .06, turn, WATER, 1);
    sink.add('disc', x + ux * .045, y + uy * .045, .09, .033, turn, FOAM, 1);
  }
}
