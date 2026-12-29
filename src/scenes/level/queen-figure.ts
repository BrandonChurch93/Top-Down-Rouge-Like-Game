import type { State } from '../../sim/contract/index';
import { FLAG } from '../../world/sheets/words';
import type { DrawItem } from './kinds';
import type { PictureSink } from './table';

const queen = 'enemy_la7_the_gloaming_queen';

/** Thorn Through Glass has an empty torso; Last Court's doubles occupy the two escape seams. Keep the crown and
 * veiled torso, never the weapons, full train or a foot in the clear lane.
 * Clip before the ordinary pale wash: its whole-frame shape pass would
 * otherwise put the missing pieces right back. */
export function courtDouble(it: DrawItem, sink: PictureSink, state?: State | null): PictureSink | undefined {
  if (it.pale === undefined || it.look !== queen || !sink.part || state?.boss?.stage !== 'fight') return;
  const card = state.boss.own['card'];
  if (card !== 'G6' && card !== 'G8') return;
  const strength = it.pale;
  // On the third wind-up key the copies yield to the real Queen. Hold
  // the bow through both sweeps so neither launch reads as a new caster.
  let bow = 0;
  if (card === 'G8') {
    const { step, from, until } = state.boss.own;
    bow = 1;
    if (!(it.flags & FLAG.reduceMotion) && typeof from === 'number' && typeof until === 'number' && until > from) {
      const t = ((sink.now ?? state.clock.tick) - from) / (until - from);
      const u = Math.max(0, Math.min(1, step === 'tell' ? 6 * t - 2 : step === 'recovery' ? 1 - t : 1));
      bow = u * u * (3 - 2 * u);
    }
  }
  const out = Object.create(sink) as PictureSink;
  out.picture = (key, x, y, w, h, rot, _tint, alpha, ax = .5, ay = 1) => {
    // Foreshorten around the faded waist, not the missing feet.
    y += (0.56 - ay) * h * .42 * bow;
    h *= 1 - .42 * bow;
    x += w * .12 * bow;
    // On the approved standing cut the wand sits left of the ribs and
    // the mirror beyond the right sleeve. Mirror the crop with the art.
    const a = x + (.425 - ax) * w, b = x + (.845 - ax) * w;
    const strip = (top: number, bottom: number, opacity: number) => {
      sink.part!(key, x, y, w, h, rot, 0xb8f4ff, alpha * strength * opacity, ax, ay, false,
        Math.min(a, b), y + (top - ay) * h, Math.max(a, b), y + (bottom - ay) * h);
    };
    strip(0, .44, 1);
    strip(.44, .5, .68);
    strip(.5, .56, .32);
  };
  return out;
}
