import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p*p*(3 - 2*p);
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
