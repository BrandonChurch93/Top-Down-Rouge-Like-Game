import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/settings';
import { FLAG } from '../sheets/words';

const hz = settingNumber('sim_step_hz');
const sled = 'enemy_la5_draugr_sled_robber';

/** The role keeps its previous card during a moving
 * rest; its live pose, not the presence of that card, owns the stride. */
export function travelBendLA5(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const speed = item.speed ?? 0, now = sink.now;
  if (item.form !== 'boss' || now === undefined ||
      item.deadAt !== undefined || item.pale !== undefined || item.glamour ||
      item.pose === 'under' || item.pose === 'out' ||
      item.flags & (FLAG.stunned | FLAG.open | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion)) return;
  if (key !== (item.picture === 2 ? 'field-la5-dread/' : 'field-la5/') + item.look) return;

  const face = Math.sign(w), c = Math.cos(rot), s = Math.sin(rot);
  function bend(from: number, to: number, forward: number, down: number): PictureBend {
    const u = face * h * forward, v = h * down;
    return { from: -from*h, to: -to*h, dx: u*c-v*s, dy: u*s+v*c };
  }
  if (item.look === 'enemy_la5_crag_wyvern_matriarch') {
    // The S2 return to the wall is four strokes. Hover on the slower
    // airborne rest even at zero speed. The exposed perch is grounded.
    const { stateSince: start, until: end } = item;
    const flight = item.state === 'flight';
    if (item.pose !== 'air' || (!flight && item.state !== 'rest') ||
        start === undefined || end === undefined || now < start || now >= end) return;
    const phase = (now - start) / (end - start) * 2 * Math.PI * (flight ? 4 : 1);
    // Both 320 x 179 cuts: hinge above the talons and ice at row 111.
    // Sweep back on the power stroke, then fold forward on the return.
    const stroke = Math.sin(phase);
    return bend(.38, .88, -.036*(1-Math.cos(phase)), (flight ? .15 : .09)*stroke);
  }
  if (item.pose === 'air' || !(speed > 0)) return;
  if (item.state !== 'rest' && !(item.state === 'run' && item.look === sled)) return;

  // Match the half-step of field-motion's existing lift. Subtract holds
  // from the same clock so a freeze cannot advance the planted foot.
  const seconds = (now - (item.since ?? 0) - (item.heldTicks ?? 0)) / hz;
  const step = seconds * Math.PI * 2 * Math.min(4, 1.6 + speed * .34) + item.id * 2.4;
  const swing = Math.sin(step), transfer = Math.cos(step);
  const roll = Math.sin(step / 2);
  switch (item.look) {
    case 'enemy_la5_avalanche_ettin':
      // Carry both heads and the log together over alternating shoulders.
      return bend(.22, .73, .066*roll - .025*transfer, .046*Math.max(0, -swing));
    case 'enemy_la5_frostbow_draugr':
      // Long sliding backstep below the bow grip. The nocked arrow stays level.
      return bend(.42, .06, -.085*roll, -.024*Math.max(0, swing));
    case 'enemy_la5_icebound_mortarman':
      // Short, uneven march. Counterweight the hip-mounted tube at the belt.
      return bend(.16, .54, -.032 + .071*roll, .038*transfer - .016*roll);
    case 'enemy_la5_mammoth_bull':
      // Move the greaves and tusk bases below the platform, never its seats.
      return bend(.67, .13, .057*roll, -.025*Math.max(0, swing) + .012*transfer);
    case sled: {
      // Crouch into the pull of the team, banking above the cargo. Leave
      // the runners and low harness on the sled's straight glide.
      const bank = Math.sin(item.moveAngle ?? 0);
      return bend(.56, .88, .043 + .047*transfer + .028*bank, .046*swing*swing);
    }
  }
}
