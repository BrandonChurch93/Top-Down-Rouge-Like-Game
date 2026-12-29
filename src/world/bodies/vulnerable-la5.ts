import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { frameInfo } from '../sheets/pack';

// Cold soot marks the disabled tube, not another outgoing shell.
export function mortarSoot(item: WorldItem, sink: WorldSink, x: number, y: number,
  w: number, h: number, rot: number, alpha: number, bend?: PictureBend): void {
  const { stateSince: start, until: end } = item, now = sink.now;
  if (start === undefined || end === undefined || now === undefined || now < start || now >= end) return;
  const puff = 'fx-steel/puff-2', frame = frameInfo(puff);
  if (!frame) return;
  const beat = item.flags & FLAG.reduceMotion ? .35 : (now-start)/ticksOf(.2);
  // The Dread bridge splits the bore on the same 255 x 320 open canvas.
  for (const col of item.picture === 2 ? [187, 213] : [201]) {
    const u = (col/255-.5)*w, v = ((col === 187 ? 177 : 184)/320-1)*h;
    const k = bend && bend.from !== bend.to ? Math.max(0, Math.min(1, (v-bend.from)/(bend.to-bend.from))) : 0;
    const mx = x + u*Math.cos(rot) - v*Math.sin(rot) + k*(bend?.dx ?? 0);
    const my = y + u*Math.sin(rot) + v*Math.cos(rot) + k*(bend?.dy ?? 0);
    for (const offset of [1, 0]) {
      const t = ((beat + offset) % 2) / 2;
      const width = (.13 + .21*t)*h;
      sink.picture(puff, mx + w*.21*t, my - h*.34*t, width, width*frame.h/frame.w,
        rot - Math.sign(w)*.45, t < .5 ? 0x5586a1 : 0xc4f6ff, alpha*(1-t*t), .5, .5);
    }
  }
}

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p*p*(3 - 2*p);
}

// Both tiers use the same lowered 294 x 320 bow. The ordinary reload
// keeps its string; only the rebound stand pulls two loose ends together.
export function mendFrostbow(item: WorldItem, sink: WorldSink, x: number, y: number,
  w: number, h: number, rot: number, alpha: number, bend?: PictureBend): void {
  const { stateSince: start, until: end } = item, now = sink.now;
  if (start === undefined || end === undefined || now === undefined || now < start || now >= end) return;
  const t = (now-start)/(end-start);
  const quiet = item.flags & FLAG.reduceMotion;
  const pull = quiet ? 0 : ease((t-.48)/.52);
  const snap = quiet ? 0 : 1-ease(t/.21);
  const ink = 0x101925, ice = 0x9be8ff;
  function point(col: number, row: number) {
    const u = (col/294-.5)*w, v = (row/320-1)*h;
    const k = bend && bend.from !== bend.to ? Math.min(1, Math.max(0, (v-bend.from)/(bend.to-bend.from))) : 0;
    return { x: x + u*Math.cos(rot) - v*Math.sin(rot) + k*(bend?.dx ?? 0),
      y: y + u*Math.sin(rot) + v*Math.cos(rot) + k*(bend?.dy ?? 0) };
  }
  function cord(a: ReturnType<typeof point>, b: ReturnType<typeof point>, width: number, colour: number) {
    const dx = b.x-a.x, dy = b.y-a.y;
    sink.add('box', (a.x+b.x)/2, (a.y+b.y)/2, Math.hypot(dx,dy), width*h, Math.atan2(dy,dx), colour, alpha);
  }
  const hand = point(155,192);
  for (const side of [-1, 1]) {
    const horn = side < 0 ? point(57,195) : point(269,189);
    const kink = point(155+side*65, 192-side*2-(1-pull)*(25+snap*16));
    const end = point(155+side*(1-pull)*(40+snap*16), 192-(1-pull)*(15+snap*17));
    cord(horn,hand,.019,ink);
    for (const [width, colour] of [[.036,ink],[.017,ice]] as const) {
      cord(horn,kink,width,colour);
      cord(kink,end,width,colour);
    }
    sink.add('diamond', end.x, end.y, .087*h, .066*h, rot, ink, alpha);
    sink.add('diamond', end.x, end.y, .058*h, .038*h, rot, 0xeaffff, alpha);
  }
}

export function vulnerableLA5(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const { state, stateSince: start, until: end } = item, now = sink.now;
  if (item.form !== 'boss' || !(item.flags & FLAG.open) ||
      item.flags & (FLAG.stunned | FLAG.reduceMotion | FLAG.leaving | FLAG.untargetable) ||
      item.deadAt !== undefined || item.pale !== undefined || item.glamour || item.cutLoose ||
      item.pose === 'air' || start === undefined || end === undefined ||
      now === undefined || now < start || now >= end) return;
  const base = item.picture === 2 ? 'field-la5-dread/' : 'field-la5/';
  if (key !== base + item.look + '_open') return;
  // B1/B4 can stop well short of the full run. On the first open tick
  // buckle over the planted pine, then recoil off the actual lane end.
  if (item.look === 'enemy_la5_avalanche_ettin' && state === 'wallStun' &&
      (item.card === 'B1' || item.card === 'B4')) {
    const t = (now - start) / ticksOf(.24);
    if (t >= 1) return;
    const push = h * (.11 - .19 * ease(2 * t)) * (1 - t);
    return { from: -.2*h, to: -.55*h, dx: push * Math.cos(item.angle),
      dy: push * Math.sin(item.angle) + h * .08 * (1 - t) };
  }
  const p = (now-start)/(end-start);
  const recoil = 1-ease(p*5), rise = ease((p-.75)*4);
  function bend(from: number, to: number, across: number, down: number): PictureBend {
    const u = Math.sign(w)*across*h, v = down*h;
    return { from: -from*h, to: -to*h,
      dx: u*Math.cos(rot)-v*Math.sin(rot), dy: u*Math.sin(rot)+v*Math.cos(rot) };
  }
  // The dive clears its card on landing. Only the open perch ends in
  // this push-off, not the interrupted breath or the loop's opening.
  // Keep the talons and wing knuckles on the stop as the shoulders fold.
  if (item.look === 'enemy_la5_crag_wyvern_matriarch' && state === 'perch') {
    const plant = ease(12*p) * (1-ease(7*p-.6));
    const heave = Math.sin(6*Math.PI*p) * (1-recoil) * (1-rise);
    const brace = ease(12*p-8) * (1-rise);
    return bend(.19, .76, -.09*plant + .035*heave + .11*rise,
      .16*plant + .04*heave + .09*brace - .22*rise);
  }
  // The blast kicks the tube back; the separate three-spike jam pulls it down.
  if (item.look === 'enemy_la5_icebound_mortarman' && state === 'blasted') {
    const heave = Math.sin(Math.PI*2*(now-start)/ticksOf(.2)) * (1-rise);
    return bend(.14, .59, -.14*recoil + .04*rise, -.10*recoil + .045 + .022*heave - .08*rise);
  }
  // Only the signature stand. The loop opening and wall stun can share
  // this cut but are not another counter. The sled has its own painter.
  if (state !== (item.look === 'enemy_la5_avalanche_ettin' ? 'quarrel' : 'beat')) return;
  switch (item.look) {
    case 'enemy_la5_avalanche_ettin': {
      // Pull both shoulders against the low club, then square up together.
      const tug = Math.cos(5*Math.PI*p)*(1-rise);
      return bend(.24, .67, .068*tug - .036*rise, .076 - .05*recoil - .12*rise);
    }
    case 'enemy_la5_frostbow_draugr':
      // The snapped bow hangs across the leading knee. Recoil above
      // the grip, hunch over the string, lift the head before the cut.
      return bend(.33, .77, .042 - .158*recoil - .084*rise, .095 - .124*recoil - .14*rise);
    case 'enemy_la5_icebound_mortarman':
      // Jam the low tube into the crook of his arm, then lever it free.
      return bend(.18, .52, -.056 - .073*recoil + .092*rise, .09 - .066*recoil - .14*rise);
    case 'enemy_la5_mammoth_bull':
      // Both tiers seat separate crew at rows 66 and 68 of 247.
      // Rattle only the pennants above the rail, then right the poles.
      return bend(.75, .97, .108*recoil*Math.cos(8*Math.PI*p) - .043*(1-rise), .052*(1-rise));
  }
}
