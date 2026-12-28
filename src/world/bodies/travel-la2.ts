import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { stepHz } from './plan';

/** Blackwood's free movement, after entry and release have taken their poses. */
export function travelBendLA2(item: WorldItem, sink: WorldSink, key: string, _x: number, _y: number,
  w: number, h: number, rot: number): PictureBend | undefined {
  const { look, speed, state } = item;
  if (item.form !== 'boss' || item.card || item.deadAt !== undefined || item.brokenAt !== undefined ||
    item.pale !== undefined || item.glamour || item.pose === 'out' || item.pose === 'under' ||
    item.flags & (FLAG.stunned | FLAG.open | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion)) return;
  if (key !== 'field-la2/'+look && key !== 'field-la2-dread/'+look) return;
  if (sink.now === undefined || speed === undefined || !(h > 0) || !w) return;
  const seconds = (sink.now - (item.since ?? 0) - (item.heldTicks ?? 0)) / stepHz();
  if (look === 'enemy_la2_hollowmoon_owl') {
    // 'flight' is the scripted S2 release; 'beat' is the grounded quill volley.
    // toMiddle has no timer: the owner lands the instant it reaches the goal.
    if (item.pose !== 'air' || (state !== 'rest' && state !== 'toMiddle')) return;
    // Base and Dread: the high primaries span rows 0–85 of 223, the disc
    // centres at 116. Let the wing lead while the talons and log stay fixed.
    const phase = seconds * Math.PI * 4 + item.id * 2.4;
    const stroke = Math.sin(phase) - .2*Math.sin(2*phase);
    const bank = item.moveAngle === undefined ? 0 : Math.min(1, speed/h);
    const direction = item.moveAngle ?? 0;
    const dx = w*.043*Math.cos(phase) + Math.abs(w)*.057*bank*Math.cos(direction);
    const dy = h*(.112*stroke + .047*bank*Math.sin(direction));
    return {
      from: -h*68/223, to: -h*175/223,
      dx: Math.cos(rot)*dx - Math.sin(rot)*dy,
      dy: Math.sin(rot)*dx + Math.cos(rot)*dy,
    };
  }
  if (!(speed > 0) || (state !== 'rest' && state !== 'run' && state !== 'move' && state !== undefined)) return;
  const beat = seconds * Math.PI * 2 * Math.min(4, 1.6 + speed * .34) + item.id * 2.4;
  const swing = Math.cos(beat), plant = Math.max(0, -Math.sin(beat));
  const pace = Math.min(1, speed / h);
  let from: number, to: number, reach: number, drop: number;
  switch (look) {
    case 'enemy_la2_hollow_sentinel':
      // Peeling root step: lag the heavy wrists below the ember, then set weight on the new foot.
      from = 29/260; to = 109/260;
      reach = -.065*swing + .025*plant;
      drop = .062*plant*plant - .021*swing;
      break;
    case 'enemy_la2_briar_huntmistress': {
      // Keep the bow hand steady over the leading toe when backing away.
      const forward = Math.cos(item.moveAngle ?? 0) * item.facing;
      from = 49/320; to = 173/320;
      reach = -.058*forward*swing + .018*Math.sin(beat);
      drop = .024*plant - .014*Math.cos(2*beat);
      break;
    }
    case 'enemy_la2_rotcap_sporemother':
      // Sack swings behind the hands and settles a little after the footfall.
      from = 58/320; to = 194/320;
      reach = -.048 - .048*swing;
      drop = .062*Math.max(0, -Math.sin(beat-.6)) - .025*swing;
      break;
    case 'enemy_la2_wolfmother_thane':
      // Short hock compression under the pelt; the standard hand stays high.
      from = 44/320; to = 137/320;
      reach = -.029*swing;
      drop = .036 + .038*plant;
      break;
    case 'enemy_la2_reliquary_hart':
      // Carry the shrine on the shoulder, then nod down into the next bound.
      from = 59/238; to = 138/238;
      reach = .068*swing + .025*plant;
      drop = .078*plant - .046*swing;
      break;
    default: return;
  }
  const dx = w*pace*reach, dy = h*pace*drop;
  return {
    from: -h*from, to: -h*to,
    dx: Math.cos(rot)*dx - Math.sin(rot)*dy,
    dy: Math.sin(rot)*dx + Math.cos(rot)*dy,
  };
}
