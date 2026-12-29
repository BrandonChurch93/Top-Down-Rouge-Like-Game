import type { WorldItem, WorldSink } from '../../contracts/world';
import { behaviourAttackNumber } from '../../data/views';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting, cuttingCrop } from './hole';
import type { Card } from './shapes';

const ram = 'Ram, Telegraphed Charger';
const helmet = 'body-la1-battering-rammer/strike-2';

// cardBox stores the longer axis first. While the rear is clipped to
// the launch point that axis is across the lane, rotated clockwise.
export function ramAcrossFirst(half: number, w: number): boolean {
  const across = behaviourAttackNumber(ram, 'laneWidth_L') / 2;
  return Math.abs(half - across) < Math.abs(w - across);
}

/** The regular Charger's leading shoulder, not a second lane or a return tell. */
export function turnbackRam(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>): void {
  const { liveBox, liveAt, endAt } = it;
  const now = sink.now;
  if (it.card !== ram || it.kind !== 'hazard' || it.form !== 'live' || it.mark !== 'lane' ||
      it.seen || it.line || it.edges || it.lordMark || it.rushLand || !it.contactLand ||
      !liveBox || card.kind !== 'lane' || !card.square ||
      liveAt === undefined || endAt === undefined || now === undefined || !(liveAt <= now && now < endAt)) return;

  const { x, y, hx, hy, w } = liveBox;
  const half = Math.hypot(hx, hy);
  if (!(half > 0 && w > 0) || !Number.isFinite(x + y + half + w)) return;
  // The card width identifies the axis only; both extents come from the hit.
  const short = ramAcrossFirst(half, w);
  const angle = Math.atan2(hy, hx) - (short ? Math.PI / 2 : 0);
  const depth = short ? w : half, width = short ? half : w;
  const c = Math.cos(angle), s = Math.sin(angle);
  const ink = 0x23191a, iron = 0x867369, light = 0xffde9d;
  // Keep every piece in the contact frame, even when the depth is a sliver.
  function plate(shape: 'tri' | 'box' | 'disc' | 'annulus', u: number, v: number, du: number, dv: number, rgb: number, hole = 0) {
    sink.add(shape, x + u*depth*c - v*width*s, y + u*depth*s + v*width*c,
      du*depth, dv*width, angle, rgb, 1, hole);
  }
  if (it.contactLand === 'LA4') {
    // Dune Scorpion: bronze shells taper into unequal, split obsidian claws.
    for (const side of [-1, 1]) {
      plate('disc', .26, side*.54, .32, .39, ink);
      plate('disc', .25, side*.54, .24, .32, 0xb77539);
      plate('tri', .63, side*.71, .70, .42, ink);
      plate('tri', .60, side*.71, .53, .25, light);
      plate('tri', .54, side*.38, .55, .37, ink);
      plate('tri', .51, side*.38, .43, .19, 0xd69954);
    }
    return;
  }
  if (it.contactLand === 'LA5') {
    // Glacial Ram: the two frost-blue curls turn in under their bronze bands.
    for (const side of [-1, 1]) {
      plate('annulus', .50, side*.50, .47, .44, 0x19202a, .32);
      plate('annulus', .50, side*.50, .40, .37, 0x81bcd4, .52);
      plate('tri', .42, side*.43, .51, .28, 0xe2fbff);
      plate('box', .52, side*.78, .14, .26, 0x94613d);
      plate('box', .50, side*.78, .04, .21, light);
    }
    return;
  }
  if (it.contactLand === 'LA6') {
    // EN21-1: the lowered iron brow and furnace grate between the fists.
    // Keep the nose on the moving edge as the launch slice lengthens.
    const key = (it.picture === 2 ? 'field-la6-tough/' : 'field-la6/') + 'enemy_la6_iron_juggernaut_strike';
    const helm = sink.part && frameInfo(key);
    if (sink.part && helm?.w === 192 && helm.h === 166) {
      const dx = Math.min(.79 * depth, .84 * width), dy = .79 * width;
      const lead = .98 * depth - dx;
      const px = x + lead * c, py = y + lead * s;
      if (!cuttingCrop(sink, px, py, dx, dy, angle)) {
        sink.part(key, px, py, helm.w * dx / 28, helm.h * dy / 27, angle, 0xffffff, 1,
          163 / helm.w, 73 / helm.h, false, px - dx, py - dy, px + dx, py + dy);
        return;
      }
    }
    // Iron Juggernaut: the fire shows between bars, under the projecting brow.
    plate('box', .40, 0, .74, 1.59, ink);
    for (const bar of [-2, -1, 0, 1, 2]) {
      plate('box', .39, bar*.29, .51, .14, 0xd44917);
      plate('box', .48, bar*.29, .28, .07, 0xffb337);
    }
    plate('tri', .79, 0, .39, 1.83, ink);
    plate('tri', .77, 0, .27, 1.54, iron);
    plate('tri', .75, -.23, .18, .78, light);
    return;
  }
  if (it.contactLand === 'LA8') {
    // Dawn Lancer: dark haft, square gold socket and a long faceted point.
    plate('box', .02, 0, .91, .21, 0x15131e);
    plate('tri', .53, 0, .92, .63, ink);
    plate('tri', .51, 0, .78, .46, 0xb87930);
    plate('tri', .48, -.045, .66, .16, light);
    plate('box', .04, 0, .19, .54, ink);
    plate('box', .04, 0, .10, .42, 0xe7ad53);
    return;
  }
  if (it.contactLand !== 'LA1') return;
  // EN2-2's riveted wedge. Leave the centre wash and both rear corners exposed.
  plate('tri', .56, 0, .84, 1.88, ink);
  const art = sink.part && frameInfo(helmet);
  if (sink.part && art && art.w === 199 && art.h === 113 && !cutting(sink, x, y, Math.hypot(depth, width))) {
    // The faceplate points down in the sheet. Narrow its windows inside
    // the ink, scaling only their forward dimension with the swept depth.
    const metal = (u: number, v: number, du: number, dv: number, px: number, py: number, pw: number, ph: number) => {
      const cx = x + u*depth*c - v*width*s, cy = y + u*depth*s + v*width*c;
      const h = du*depth, b = Math.abs(dv)*width;
      sink.part!(helmet, cx, cy, art.w*dv*width/pw, art.h*h/ph, angle - Math.PI/2, 0xffffff, 1,
        px/art.w, py/art.h, false, cx-b/2, cy-h/2, cx+b/2, cy+h/2);
    };
    metal(.30, 0, .22, 1.19, 166, 23, 21, 9);
    metal(.51, 0, .22, .76, 170, 31, 16, 9);
    metal(.71, 0, .20, .35, 175, 38, 10, 7);
    for (const side of [-1, 1]) {
      const shoulder = side*.73;
      plate('disc', .04, shoulder, .34, .26, ink);
      plate('tri', .48, shoulder, .92, .52, ink);
      metal(.47, shoulder, .44, side*.13, 173, 31, 10, 17);
      metal(.04, shoulder, .48, side*.36, 151, 13, 21, 20);
    }
    return;
  }
  plate('tri', .54, 0, .66, 1.55, iron);
  plate('tri', .53, -.12, .54, .66, light);
  // Down the screen his torso hides the brow. Carry the same taper out
  // either side with brass-bound iron cheeks, leaving the feet unextended.
  for (const side of [-1, 1]) {
    const shoulder = side*.73;
    plate('disc', .04, shoulder, .34, .26, ink);
    plate('tri', .48, shoulder, .92, .52, ink);
    plate('disc', .04, shoulder, .26, .20, 0xb17a43);
    plate('tri', .42, shoulder, .76, .40, 0xb17a43);
    plate('disc', .04, shoulder, .17, .12, ink);
    plate('tri', .34, shoulder, .54, .23, iron);
    plate('disc', .01, shoulder, .07, .065, iron);
  }
}
