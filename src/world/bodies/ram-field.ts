import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { effects } from '../effects/said';
import { lancerPoint } from './melee-la8';

// Height above planted feet: start of flex, leading row, travel in frame heights.
// Leave the scorpion's tail above the moving pincers and the lance shaft rigid.
const lead: Record<string, [number, number, number]> = {
  enemy_la4_dune_scorpion: [0.12, 0.46, 0.16],
  enemy_la5_glacial_ram: [0.19, 0.59, 0.22],
  enemy_la6_iron_juggernaut: [0.23, 0.71, 0.2],
  enemy_la8_dawn_lancer: [0.18, 0.54, 0.19],
};

function ramp(t: number, from: number, to: number): number {
  const p = Math.max(0, Math.min(1, (t - from) / (to - from)));
  return p * p * (3 - 2 * p);
}

// The 192×127 standing cut still has its point level. Raise the bronze
// shaft about the grip after the skid, then settle before the walk turns.
function uncouch(t: number): PictureBend['pins'] {
  const lift = .39 * (ramp(t, .16, .54) - ramp(t, .74, 1));
  if (!lift) return;
  const points = [];
  for (const y of [0, 34, 56, 94, 127]) {
    for (const x of [0, 51, 88, 115, 143, 192]) {
      const a = y >= 94 || (y === 0 && x >= 51 && x <= 115) ? 0 : lift;
      const arm = x - 88;
      points.push({ u: x/192, v: y/127, du: arm*(Math.cos(a)-1)/192, dv: -arm*Math.sin(a)/127 });
    }
  }
  return { columns: 6, points };
}

// Kick behind the launch, then split sideways from the actual stopped
// feet. Neither puff predicts the endpoint or trails the live hit.
export function lancerDust(item: WorldItem, sink: WorldSink, phase: number): void {
  const skid = item.state === 'recover';
  if (item.card !== 'Ram, Telegraphed Charger' || (!skid && item.state !== 'strike') || phase >= 1/3) return;
  const t = 3*phase, c = Math.cos(item.angle), s = Math.sin(item.angle);
  const back = skid ? .08 : .19 + .56*t;
  const spread = skid ? .14 + .38*t : .13 + .10*t;
  const alpha = (effects(sink).dust ?? 1) * .86 * (1 - t*t);
  for (const side of [-1, 1]) {
    sink.picture('fx-steel/dust-1', item.x - c*back - s*side*spread, item.y - s*back + c*side*spread,
      side*(.46 + .23*t), .24 - .08*t, item.angle + side*(skid ? .48 : .12), 0xe3d4bc, alpha, .5, .5);
  }
}

/** Ram and Turnback Ram: only the simulation translates the feet. Every
 * leg starts its own clock, including an early stop against a solid. */
export function ramBend(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const elite = item.card === 'Turnback Ram, elite Telegraphed Charger';
  // Stampedes share the event form but follow a lane rather than a Ram card.
  const recruit = (item.form === 'event' || item.form === 'helper') &&
    'fieldRecruit' in item && item.fieldRecruit === true;
  if (!(elite ? item.form === 'elite' : (item.form === 'regular' || recruit) && item.card === 'Ram, Telegraphed Charger') ||
      item.kind !== 'enemy' || item.deadAt !== undefined || item.glamour ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
      item.stateSince === undefined || item.until === undefined || item.until <= item.stateSince ||
      !w || !(h > 0)) return;
  const rows = lead[item.look];
  if (!rows || !key.includes('/' + item.look)) return;
  const [feet, head, reach] = rows;
  const t = ((sink.now ?? item.stateSince) - item.stateSince) / (item.until - item.stateSince);
  const ux = Math.cos(item.angle), uy = Math.sin(item.angle);
  let along: number, down: number, turn = 0;
  if (item.state === 'tell') {
    // Stamp once, draw back into a low tuck, then hold without creeping.
    const stamp = ramp(t, 0, 0.14) - ramp(t, 0.14, 0.31);
    const tuck = ramp(t, 0.2, 0.68);
    along = 0.24 * stamp - (elite ? 0.69 : 0.53) * tuck;
    down = 0.061 * stamp + (elite ? 0.104 : 0.076) * tuck;
  } else if (item.state === 'strike') {
    const drive = ramp(t, 0, 0.22), brake = ramp(t, 0.73, 1);
    along = 0.68 + 0.32 * drive - 0.57 * brake;
    down = 0.038 - 0.032 * drive + 0.076 * brake;
  } else if (item.state === 'recover') {
    // The act still carries the previous lane. Only follow a turn if
    // faceRider actually changed the rendered side after the skid.
    along = 0.43 * (1 - ramp(t, 0, 0.36));
    down = (0.082 + 0.03 * ramp(t, 0, 0.27)) * (1 - ramp(t, 0.39, 1));
    if (elite && Math.sign(w) * ux < -0.1) {
      turn = Math.sign(w) * 0.53 * (ramp(t, 0.2, 0.57) - ramp(t, 0.57, 1));
    }
  } else return;

  // The picture is already mirrored and leaning. Correct only the leading
  // row's sideways lean; vertical lanes must not hook towards sprite facing.
  const bend: PictureBend = { from: -feet * h, to: -head * h,
    dx: h * (reach * (ux * along + turn) - Math.sin(rot) * head),
    dy: h * (reach * uy * along + down) };
  // A vertical Ram otherwise carries the standing blade outside the
  // stripe. Turn only the steel; keep the existing tuck and drive.
  if (item.form === 'regular' && key === 'field-la8/enemy_la8_dawn_lancer' &&
      item.state !== 'recover' && Math.abs(uy) > .99) {
    const pins = lancerPoint(item, key, w, h, rot)?.pins;
    if (pins) return { ...bend, pins };
  }
  if (item.form === 'regular' && item.state === 'recover' && key.endsWith('/enemy_la8_dawn_lancer')) {
    const pins = uncouch(t);
    if (pins) return { ...bend, pins };
  }
  return bend;
}
