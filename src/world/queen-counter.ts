import type { WorldSink } from '../contracts/world';
import { settingFlag, settingNumber } from '../data/index';
import { rad } from '../sim/boss/kit';
import { skylordOwn } from '../sim/boss/skylord';
import { FEEDING_REACH, FEEDING_REACH_KEY, mealOwn } from '../sim/boss/skylord-la3';
import type { State } from '../sim/contract/index';

type Spray = Pick<WorldSink, 'add' | 'now' | 'blood' | 'flashing' | 'brightnessPct'>;
const reach = settingNumber('queen.meal.cone_L');
const half = rad(settingNumber('queen.meal.cone_deg')) / 2;

/** Feeding Reach's earned return, never the ordinary recovery or a dive opening.
 * The tasting rim has gone dark; leave the ground clear between the droplets. */
export function queenCounter(state: State, sink: Spray): void {
  const fight = state.boss;
  if (fight?.stage !== 'fight' || !fight.open || !fight.own[FEEDING_REACH_KEY]) return;
  const role = skylordOwn(fight);
  const beat = role.inter;
  if (beat?.name !== FEEDING_REACH || beat.part !== 'stand') return;
  const meal = mealOwn(fight);
  if (!meal.settled || meal.smelt) return;

  const now = sink.now ?? state.clock.tick;
  // Spend only the first fifth of the actual opening on the release.
  const duration = (Math.min(role.until, fight.openUntil) - role.from) / 5;
  if (!(duration > 0) || now < role.from || now >= role.from + duration) return;
  const body = state.enemies.find(e => e.id === fight.enemyId && !e.gone);
  if (!body) return;
  // The beat clears its hazards on settlement. The Queen stays planted and
  // owns the locked bearing through the stand, even if the rider circles back.
  const x = body.pos.x + body.radius * Math.cos(role.aim);
  const y = body.pos.y + body.radius * Math.sin(role.aim);
  const t = (now - role.from) / duration;
  const still = state.options?.reduceMotion || sink.flashing === 'off' || sink.flashing === 'reduced';
  const travel = still ? .6 : t * (2 - t);
  const alpha = (1 - t * t) * ((sink.brightnessPct ?? 100) / 100);
  const blood = sink.blood ?? settingFlag('blood_effects');
  for (let i = -2; i <= 2; i++) {
    const angle = role.aim + i * .32 * half;
    const u = Math.cos(angle), v = Math.sin(angle);
    const speed = i === 0 ? .61 : i === -1 || i === 2 ? .44 : .32;
    const d = reach * (.24 + speed * travel);
    const size = reach * (i === 0 ? .035 : .026);
    const px = x + d * u, py = y + d * v;
    const length = blood ? 1.88 * size : size;
    // The cone was cut at the arena wall. Retire drops there as well.
    const wall = fight.ring;
    if (wall?.locked && Math.hypot(px - wall.x, py - wall.y) + length > wall.r) continue;
    sink.add('disc', px, py, length, size, angle, 0x251921, alpha);
    sink.add('disc', px, py, length * .79, size * .69, angle, blood ? 0x922d41 : 0x796950, alpha);
    sink.add('disc', px + .27 * size * u, py + .27 * size * v, .42 * size, .21 * size, angle,
      blood ? 0xf1a490 : 0xffda87, alpha);
    sink.add('disc', x + .65 * d * u, y + .65 * d * v, size * .55, size * .46, angle,
      blood ? 0x682335 : 0x493d32, alpha);
  }
}
