import type { WorldPainter } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { FLAG } from '../sheets/words';
import { noteBody } from './ice';
import { LORD_FORM, VANE_PART, lordBody, lordMomentOf, lordPainter, lordPoseAt, vaneGuard } from './lord';
import { edgeAndShadow, hitLookOf, hitPulseRgb, reducedHitTint } from './plan';
import { SHADOW_FRAME } from './regular';

const vane = 'enemy_la1_castellan_vane';
const first = 'first-la1/' + VANE_PART + '/';
let painted: WorldPainter | undefined;

// The first sheet carries one painted pose per step, not a contiguous
// run starting at 1. Keep the actual wind-up separate from the impact.
function cut(frame: string): string {
  if (frame === 'death-1') return first + 'death-6';
  return first + (frame.endsWith('-tell-1') ? frame.slice(0, -1) + '3' : frame);
}

function vanePainter(): WorldPainter {
  const body = lordBody(vane, VANE_PART, 1);
  const native = lordPainter(body, frameInfo);
  const look = edgeAndShadow(), tint = reducedHitTint(), pulse = hitPulseRgb();
  const keys = (set: string) => frameInfo(cut(set + '-1')) ? 1 : 0;
  return (item, sink) => {
    const now = sink.now ?? 0, at = lordMomentOf(item);
    const pose = lordPoseAt(body, keys, at, now);
    // A partial restore can leave another phase's guard on the book.
    // Prefer this phase's own art, but keep even a short native V5 run.
    const falling = at.deadAt !== undefined || at.state === 'dying';
    const guard = VANE_PART + '/p' + at.phase + '-guard-1';
    const ready = falling ? frameInfo(VANE_PART + '/death-1')
      : frameInfo(guard) && frameInfo(VANE_PART + '/' + pose.frame);
    if (ready || !frameInfo(first + 'p1-guard-1')) return native(item, sink);
    const alpha = pose.alpha ?? 1;
    if (alpha <= 0) return;
    const key = cut(pose.frame), f = frameInfo(key);
    if (!f) return;
    const { x, y, flags, facing } = item;
    const shadow = frameInfo(SHADOW_FRAME);
    if (shadow) sink.picture(SHADOW_FRAME, x, y, shadow.wL * body.shadowShare, shadow.hL * body.shadowShare,
      0, look.shadowRgb, look.shadowAlpha * alpha, shadow.ax, shadow.ay);
    // Edges are baked into the first sheet. Breathe around the measured
    // feet, not the centre of the union of the halberd and its outline.
    const w = f.wL * facing, h = f.hL * (1 + pose.squash);
    sink.picture(key, x, y, w, h, 0, 0xffffff, alpha, f.ax, f.ay);
    if ((flags & FLAG.flash) && sink.shapeOf) {
      const hit = hitLookOf(sink.flashing);
      if (hit === 'white') sink.shapeOf(key, x, y, w, h, 0, pulse, alpha, f.ax, f.ay);
      else if (hit === 'tint' && (item.hitAt === undefined || now - item.hitAt < tint.ticks))
        sink.shapeOf(key, x, y, w, h, 0, tint.rgb, tint.alpha * alpha, f.ax, f.ay);
    }
    noteBody(sink, item.id, x + (.5 - f.ax) * w, y + (.5 - f.ay) * h, f.wL, h, alpha,
      (flags & FLAG.stunned) !== 0, false, (flags & FLAG.reduceMotion) === 0);
  };
}

/** Asked after sight; the cold gate must never register in place of the full group. */
export function keepVaneFallback(look: string, form: string): WorldPainter | null {
  if (look !== vane || form !== LORD_FORM) return null;
  if (!frameInfo(first + 'p1-guard-1') && !vaneGuard(frameInfo)) return null;
  return painted ??= vanePainter();
}
