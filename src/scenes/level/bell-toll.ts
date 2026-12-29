import { settingNumber } from '../../data/index';
import type { State } from '../../sim/contract/index';
import { stepSeconds, ticksOf } from '../../sim/contract/ticks';
import { animScale } from '../../sim/weapons/frame';
import { BELL_LOOK, FLAG, type DrawItem } from './kinds';
import type { PictureSink } from './table';

// BALANCE-weapons, bell: the peal is over the knight. No enemy is
// selected until land, and a peal can end without a strike.
export function bellToll(state: State, rider: DrawItem, sink: Pick<PictureSink, 'picture'>): void {
  const bell = state.build.weapons.find(slot => slot.item === BELL_LOOK);
  if (!bell || bell.own['landed'] !== false || rider.flags & FLAG.down) return;
  const start = bell.own['startAt'], next = bell.own['nextAt'];
  if (typeof start !== 'number' || typeof next !== 'number') return;
  const scale = animScale((next - start) * stepSeconds(), settingNumber('w_bell_anim_s'));
  const span = ticksOf(settingNumber('w_bell_windup_s') * scale);
  const age = state.clock.tick - start;
  if (age < 0 || age >= span) return;
  const doom = bell.form === 'evolved';
  const swing = rider.flags & FLAG.reduceMotion ? 0 : .42 * Math.cos(Math.PI * 2 * age / span);
  // Pivot on the hanging loop; the bronze key is painted at an angle.
  const height = .5;
  sink.picture(doom ? 'rider/evolved_doom_bell' : 'rider/thunder_bell',
    rider.x, rider.y - settingNumber('rider_picture_reach_up_L') - height,
    doom ? height : height * 317 / 383, height, swing + (doom ? 0 : .46),
    0xffffff, 1, doom ? .5 : .2, .1);
}
