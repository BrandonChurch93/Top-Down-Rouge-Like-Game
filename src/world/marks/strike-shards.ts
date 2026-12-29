import type { LaidBox, WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT, SPENT, TOLL_SIGNS, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

// EN25's staff crystals, with the slate shadow and snow face of LA5.
const slate = 0x395679, ice = 0x78b6d7, snow = 0xd2e8f0;
const needleKey = 'field-la5/enemy_la5_the_winter_sovereign_phase3_strike';
const staffKey = 'field-la5/enemy_la5_the_winter_sovereign_phase2_strike';

function covered(box: LaidBox | null, x: number, y: number, dx: number, dy: number): boolean {
  return box !== null && x + dx >= box.x0 && x - dx <= box.x1 && y + dy >= box.y0 && y - dy <= box.y1;
}

export function shardsStrike(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): void {
  if (!it.lordMark || it.form !== 'live' || it.seen === SPENT.word || (it.card !== 'F2' && it.card !== 'F5')) return;
  if (sink.now !== undefined && ((it.liveAt !== undefined && sink.now < it.liveAt) ||
      (it.endAt !== undefined && sink.now >= it.endAt))) return;
  const room = Math.min(card.r, card.r + n.outsetL - w.dark - w.pale);
  if (!(room > 0) || !Number.isFinite(card.x + card.y + room)) return;
  const rider = sink.riderBox?.() ?? null;

  if (it.card === 'F2') {
    if (card.kind !== 'round' || card.hole !== 0) return;
    const { liveAt, endAt } = it;
    const age = sink.now !== undefined && liveAt !== undefined && endAt !== undefined && endAt > liveAt
      ? Math.min(1, Math.max(0, (sink.now - liveAt) / (endAt - liveAt))) : 0;
    const broken = it.flags & REDUCE_MOTION_BIT ? 0 : age * age;
    const crystal = sink.part && frameInfo(needleKey);
    // A single legal landing, never an inferred flank. Each flat shadow
    // sits under the downward point of its own two-ended crystal.
    function needle(x: number, y: number, h: number): void {
      if (covered(rider, x, y, .29 * h, .58 * h)) return;
      sink.add('disc', x, y + .49 * h, .29 * h, .085 * h, 0, n.edge, .65);
      // Keep each point planted while the shaft splinters down to its shadow.
      const height = h * (1 - .86 * broken);
      if (sink.part && crystal && crystal.w === 320 && crystal.h === 272 && !cutting(sink, x, y, .58*h)) {
        // (181,23)..(201,82): pin the lower tip seven pixels in from the left.
        const px = height/59, cx = x + 3*px, foot = y + .5*h;
        sink.part(needleKey, cx, foot-height/2, crystal.w*px, crystal.h*px, 0, 0xffffff, 1,
          191/crystal.w, 52.5/crystal.h, false, cx-10*px, foot-height, cx+10*px, foot);
        return;
      }
      const shoulder = y + .5 * h - .74 * height;
      const face = (dx: number, width: number, top: number, bottom: number, colour: number) => {
        sink.add('tri', x + dx, shoulder - top / 2, top, width, -Math.PI / 2, colour, 1);
        sink.add('tri', x + dx, shoulder + bottom / 2, bottom, width, Math.PI / 2, colour, 1);
      };
      face(0, .42 * h, .26 * height, .74 * height, n.edge);
      face(0, .32 * h, .19 * height, .60 * height, slate);
      face(-.04 * h, .21 * h, .14 * height, .43 * height, ice);
      face(-.07 * h, .09 * h, .08 * height, .24 * height, snow);
    }
    needle(card.x - .48 * room, card.y + .10 * room, .64 * room);
    needle(card.x + .47 * room, card.y + .22 * room, .51 * room);
    needle(card.x, card.y - .08 * room, 1.28 * room);
    return;
  }

  if (card.kind !== 'lane' || !card.square || it.mark !== 'boltLine') return;
  const { len, turn } = laneFrame(card);
  // Leave the entire strip swept by faultsTell's dark dot surrounds free.
  const half = room - 2 * (TOLL_SIGNS.dotL / 2 + w.surround) - w.surround;
  if (!(half > 0 && len > half) || !Number.isFinite(len + turn)) return;
  const count = Math.ceil(len / (1.85 * half)), step = len / count;
  const ux = Math.cos(turn), uy = Math.sin(turn);
  const side = it.faultSide ?? 1;
  const angle = turn - side * Math.PI / 2;
  const dx = Math.abs(ux) * step / 2 + Math.abs(uy) * half;
  const dy = Math.abs(uy) * step / 2 + Math.abs(ux) * half;
  const staff = sink.part && frameInfo(staffKey);
  for (let i = 0; i < count; i++) {
    const a = (i + .5) * step;
    const x = card.x + ux * a, y = card.y + uy * a;
    if (covered(rider, x, y, dx, dy)) continue;
    const height = half * (i % 3 === 1 ? 1.24 : i % 3 === 2 ? 1.55 : 1.92);
    if (sink.part && staff && staff.w === 320 && staff.h === 272 && !cutting(sink, x, y, Math.max(dx,dy))) {
      // The forked staff tip points right in the strike. Plant its socket
      // at the same edge as the flat peaks without entering a neighbour.
      const px = Math.min(height/78, step/51);
      const off = side * (half - 39*px);
      const cx = x - uy*off, cy = y + ux*off;
      sink.part(staffKey, cx, cy, staff.w*px, staff.h*px, angle, 0xffffff, 1,
        278/staff.w, 131.5/staff.h, false, cx-39*px, cy-25.5*px, cx+39*px, cy+25.5*px);
      continue;
    }
    const peak = (scale: number, lean: number, colour: number) => {
      const off = side * (half - height / 2);
      sink.add('tri', x - uy * off + ux * lean, y + ux * off + uy * lean,
        height * scale, step * scale, angle, colour, 1);
    };
    peak(1, 0, n.edge);
    peak(.73, 0, slate);
    peak(.54, -.045 * step, ice);
    peak(.28, -.10 * step, snow);
  }
}
