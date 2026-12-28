import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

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
  return { from: -feet * h, to: -head * h,
    dx: h * (reach * (ux * along + turn) - Math.sin(rot) * head),
    dy: h * (reach * uy * along + down) };
}
