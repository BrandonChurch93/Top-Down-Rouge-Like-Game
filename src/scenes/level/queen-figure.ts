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
  const finalMirror = card === 'G2' && state.boss.own['phase'] === 3;
  const strength = it.pale;
  if (card === 'G7') {
    // At a lateral step the nearer double's chest sits on the real heel.
    // Keep the crown and sliding train, but let the shadow and countdown
    // show through the hollow between them, even on a stationary step.
    const out = Object.create(sink) as PictureSink;
    out.picture = (key, x, y, w, h, rot, _tint, alpha, ax = .5, ay = 1) => {
      const a = x - ax * w, b = a + w;
      // Use the cut's alpha, not its near-black cloth multiplied by blue.
      // A whole-frame wash would fill the hollow over the landing mark.
      const band = (top: number, bottom: number, opacity: number) =>
        sink.part!(key, x, y, w, h, rot, 0xb8f4ff, alpha * strength * opacity, ax, ay, false,
          Math.min(a, b), y + (top - ay) * h, Math.max(a, b), y + (bottom - ay) * h, undefined, undefined, true);
      // Short ramps keep the pale silhouette from reading as stacked bars.
      const ramp = (top: number, bottom: number, from: number, to: number) => {
        const step = (bottom - top) / 5;
        for (let i = 0; i < 5; i++)
          band(top + i * step, top + (i + 1) * step, from + (to - from) * (i + .5) / 5);
      };
      band(0, .15, 1);
      ramp(.15, .29, 1, .24);
      band(.29, .56, .24);
      ramp(.56, .73, .24, .85);
      band(.73, .81, .85);
      ramp(.81, 1, .85, .24);
    };
    return out;
  }
  if (card !== 'G2' && card !== 'G5' && card !== 'G6' && card !== 'G8') return;
  // On the third wind-up key the copies yield to the real Queen. Hold
  // the bow through both sweeps so neither launch reads as a new caster.
  let bow = 0;
  let offer = 0;
  let fold = 0;
  let lower = 0;
  if (card === 'G2' || card === 'G5' || card === 'G6') {
    const { step, from, until } = state.boss.own;
    const t = typeof from === 'number' && typeof until === 'number' && until > from
      ? ((sink.now ?? state.clock.tick) - from) / (until - from) : 0;
    const ease = (v: number) => {
      const u = Math.max(0, Math.min(1, v));
      return u * u * (3 - 2 * u);
    };
    // No cast from either reflection. G2 holds still through the lock
    // and bows late. G5 offers the hand on the second wind-up key.
    if (card === 'G6') {
      // No afterimage on a hit: this pose exists only while the fight
      // supplies a reflection. Lower the empty cuff before the bow.
      offer = 1;
      lower = 1;
      if (!(it.flags & FLAG.reduceMotion)) {
        if (step === 'tell') lower = ease(2.5 * t - .5);
        if (step === 'strike') bow = ease(2 * t);
        if (step === 'recovery') bow = 1 - ease(t);
      }
    } else if (card === 'G2' && step === 'recovery') {
      // G2 folds on recovery, not on a hit to the real Queen.
      fold = ease(t);
      if (!(it.flags & FLAG.reduceMotion)) bow = 1;
    } else if (it.flags & FLAG.reduceMotion) offer = card === 'G5' ? 1 : 0;
    else {
      // Phase III waits for the last third of the ribbon before bowing.
      if (step === 'strike') bow = ease(card === 'G2' ? 3 * t - (finalMirror ? 2 : 1.5) : 2 * t);
      if (step === 'recovery') bow = 1 - ease(t);
      if (card === 'G5') offer = step === 'tell' ? ease(5 * t - 1) : step === 'strike' ? 1 - bow : 0;
    }
  }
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
    const flatten = (.42 + .53 * fold) * bow;
    y += (0.56 - ay) * h * flatten;
    h *= 1 - flatten;
    alpha *= 1 - fold;
    // Reverse only the late lean, not the standing copy or the real aim.
    x += w * (finalMirror ? -.12 : .12) * bow;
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
    if (offer > 0) {
      // Extend only the sleeve cuff and fingers (rows 116–131 on the
      // 206 × 320 standing cut), pinned to the torso crop on either facing.
      const wrist = b + .125 * w * offer;
      const cuff = (left: number, right: number, width: number, origin: number, drop: number) =>
        sink.part!(key, origin, y + drop, width, h, rot, 0xb8f4ff, alpha * strength * offer, ax, ay, false,
          Math.min(left, right), y + drop + (116 / 320 - ay) * h, Math.max(left, right), y + drop + (132 / 320 - ay) * h);
      const sleeve = 1.6 * w;
      const drop = .09 * h * lower;
      const strips = lower ? 5 : 1;
      for (let i = 0; i < strips; i++) {
        cuff(b + (wrist - b) * i / strips, b + (wrist - b) * (i + 1) / strips,
          sleeve, wrist - (.845 - ax) * sleeve, drop * (i + .5) / strips);
      }
      cuff(wrist, wrist + (187 / 206 - .845) * w, w, wrist - (.845 - ax) * w, drop);
    }
  };
  return out;
}
