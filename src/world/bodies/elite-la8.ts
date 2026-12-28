import type { WorldItem, WorldSink } from '../../contracts/world';
import { eliteAttackNumber } from '../../data/views';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const march = 'Cardinal Bastion March, Judicator of the Gate';
const cross = 'Judgement Halberd-Cross, Judicator of the Gate';
const staff = 'Resonant Chime-Staff, Chime Caller';
const cadence = 'Harmonic Cadence, Chime Caller';

/** The empty-handed cut is the Caller's strike, not its staff-bearing idle.
 * Hold it through the longer, silent recovery on either Bell-Arc tell. */
export function chimeReforming(it: WorldItem): boolean {
  return it.look === 'enemy_la8_chime_caller' && it.card === staff && it.state === 'recover' &&
    it.deadAt === undefined && !(it.flags & FLAG.leaving) &&
    it.until !== undefined && it.stateSince !== undefined &&
    it.until - it.stateSince >= ticksOf(eliteAttackNumber(staff, 'brokenRecovery_s'));
}

/** Bronze catches on the active part of the signed, foot-anchored LA8 cut.
 * Veteran follow-ups keep the heading but start a fresh act clock. */
export function eliteLA8(it: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number): void {
  const strike = it.state === 'strike';
  if ((!strike && it.state !== 'tell') || it.deadAt !== undefined ||
    it.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const judge = it.card === march || it.card === cross;
  if (!judge && it.card !== staff && it.card !== cadence) return;
  const name = judge ? 'enemy_la8_judicator_of_the_gate' : 'enemy_la8_chime_caller';
  if (!key.endsWith('/' + name + (strike ? '_strike' : '_tell'))) return;

  const start = it.stateSince ?? 0;
  const t = (it.flags & FLAG.reduceMotion) ? .75 :
    Math.max(0, Math.min(1, ((sink.now ?? start) - start) / Math.max(1, (it.until ?? start) - start)));
  const power = strike ? 1 - .45*t : .5 + .5*t;
  const cos = Math.cos(rot), sin = Math.sin(rot);
  function glint(u: number, v: number, width: number, height: number, tilt = 0) {
    const dx = (u - .5)*w, dy = (v - 1)*h;
    const px = x + cos*dx - sin*dy, py = y + sin*dx + cos*dy;
    const a = rot + Math.sign(w)*tilt;
    const sx = h*width, sy = h*height;
    sink.add('diamond', px, py, sx+.026*h, sy+.026*h, a, 0x191311, 1);
    sink.add('diamond', px, py, sx, sy, a, 0xffc05d, 1);
    sink.add('diamond', px, py, sx*.66, sy*.74, a, 0xfff1bc, power);
  }
  if (it.card === march) {
    // The march lock is cardinal in world space; the cut is already mirrored.
    const v = (strike ? .59 : .49) + Math.sin(it.angle)*.09;
    const u = (strike ? .84 : .86) + Math.cos(it.angle)*Math.sign(w)*.035;
    glint(u, v, .052, .14 + .10*power, strike ? .15 : -.04);
  } else if (it.card === cross) {
    // Both teeth, not the shield. The strike cut drops the blade to the floor.
    const down = strike ? .07 : 0;
    glint(.112, .776 + down, .038, .145, -.06);
    glint(.218, .788 + down, .038, .145, .23);
  } else if (it.card === staff) {
    // Notches on the existing halo; the planted prop owns the actual rings.
    const angle = (strike ? .42 : -.68) + .74*t;
    for (let i = 0; i < 3; i++) {
      const a = angle + i * 2*Math.PI/3;
      glint(.51 + .096*Math.sin(a), .286 - .10*Math.cos(a), .038, .073, a);
    }
  } else {
    // Cadence gathers light at the raised gauntlet, then sheds separate motes.
    const spread = strike ? .055 + .12*t : .09 - .054*t;
    for (let i = -1; i <= 1; i++) {
      glint(.64 + i*spread, .35 - spread*(1.5 - .55*Math.abs(i)), .042, .067);
    }
  }
}
