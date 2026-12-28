import type { WorldItem, WorldSink } from '../../contracts/world';
import { eliteAttackNumber } from '../../data/views';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const LUNGE = 'Triple Briar Lunge, Alpha Dire Wolf';
const HOWL = 'Pack Snarl, Alpha Dire Wolf';
const HEX = 'Crossed Hex-Wands, Elder Briar Witch';
const CALL = 'Briar Ring Call, Elder Briar Witch';
const ink = 0x21151d, bone = 0xffedbe, bark = 0x765032, leaf = 0xc1cf65;

export function eliteLA2(it: WorldItem, sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number): void {
  const { card, state, stateSince, until } = it;
  if (card !== LUNGE && card !== HOWL && card !== HEX && card !== CALL) return;
  if (it.deadAt !== undefined || it.flags & (FLAG.stunned | FLAG.leaving) || !w || !h) return;
  if (stateSince === undefined || until === undefined || until <= stateSince) return;
  const now = sink.now ?? stateSince;
  if (now < stateSince || now >= until) return;
  const tell = state === 'tell', strike = state === 'strike';
  if (!tell && !strike && !(state === 'recover' && card === LUNGE)) return;
  const quiet = (it.flags & FLAG.reduceMotion) !== 0;
  const t = quiet ? .75 : (now - stateSince) / (until - stateSince);
  const veteran = key.startsWith('field-la2-veteran/') || (it.flags & FLAG.veteran) !== 0;
  const iron = veteran ? 0xeab65e : 0xb6a598;
  const c = Math.cos(rot), s = Math.sin(rot);
  // Local feet anchor, signed width. The locked bearing is in world space.
  const pitch = Math.sin(it.angle - rot);
  function stroke(u: number, v: number, a: number, b: number, wide: number, rgb: number) {
    const dx = (a - u) * w, dy = (b - v) * h;
    const mx = (a + u) * w / 2, my = (b + v) * h / 2;
    const cx = x + c * mx - s * my, cy = y + s * mx + c * my;
    const angle = rot + Math.atan2(dy, dx), length = Math.hypot(dx, dy);
    sink.add('disc', cx, cy, length / 2 + .026 * h, (wide + .025) * h, angle, ink, 1);
    sink.add('disc', cx, cy, length / 2, wide * h, angle, rgb, 1);
  }

  if (card === LUNGE) {
    // Pivot and full exhaustion both say recover. Never count to three:
    // a blocked turn can end it early and veterans may take a fourth.
    const brake = state === 'recover' && until - stateSince > ticksOf(eliteAttackNumber(LUNGE, 'pivot_s'));
    const slack = brake ? .14 : strike ? .07 * t : .05 * (1 - t);
    for (let i = 0; i < 4; i++) {
      const u = .14 - i * .075, v = -.23 + slack * Math.sin(i * .95);
      stroke(u, v, u - .066, v + (i % 2 ? -.024 : .024), .024, iron);
    }
    if (brake || (strike && t >= .5)) {
      for (const side of [-1, 1]) {
        const u = .21 + side * (brake ? .14 : .08);
        stroke(.16, -.28, u, -.085, .063, bark);
        stroke(u, -.095, u + .062, -.045, .026, bone);
      }
    } else if (tell) {
      const reach = .29 + .13 * t;
      for (let i = 0; i < 3; i++)
        stroke(.12, -.64 + i * .075, reach - .032 * i, -.76 + i * .09 + .15 * pitch, .035, i === 1 ? 0xffc844 : leaf);
    }
    return;
  }
  if (card === HOWL) {
    const lift = tell ? Math.min(1, 1.6 * t) : 1 - t;
    const tip = -.48 - .43 * lift;
    stroke(.24, -.39, .35, tip, .112, 0x735747);
    stroke(.31, -.43, .44, tip + .05, .057, bone);
    stroke(.35, tip, .39, tip - .042, .041, ink);
    stroke(.27, -.46, .34, tip + .08, .043, bone);
    return;
  }

  // The shoulder stones on the tell cut move to the two low wrists on release.
  for (const side of [-1, 1]) {
    const hand = strike ? (side < 0 ? .17 : .35) : (side < 0 ? -.058 : .32);
    const wrist = strike ? (side < 0 ? -.32 : -.47) : -.80;
    if (card === CALL) {
      const hem = .11 + side * (.17 + .1 * (strike ? 1 - t : t));
      const low = strike ? -.13 - .32 * t : -.19;
      stroke(hand, wrist, hem, low, .039, bark);
      stroke(hem, low, hem + side * .058, low - .18, .034, leaf);
      stroke(hem, low, hem - side * .042, low - .13, .026, iron);
    } else {
      const spread = veteran && tell && until - stateSince < ticksOf(eliteAttackNumber(HEX, 'tell_s')) ? .17 : .11;
      const tip = hand + side * (strike ? -.07 + .1 * t : spread * (1 - .48 * t));
      const height = wrist - (strike ? .12 : .19) + pitch * .1;
      stroke(hand, wrist, tip, height, .042, iron);
      stroke(tip, height + .082, tip, height - .074, .069, 0xcd155f);
      stroke(tip, height + .045, tip, height - .042, .018 + .022 * (strike ? 1 - t : t), 0xffd8ef);
    }
  }
}
