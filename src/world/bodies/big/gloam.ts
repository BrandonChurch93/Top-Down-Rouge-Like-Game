import type { WorldPainter } from '../../../contracts/world';
import { ticksOf } from '../../../sim/contract/ticks';
import { glamourMeasures } from '../../../sim/enemies/glamour';
import type { FrameBook } from '../regular';
import { bigPoseAt, even } from './big';
import { leanOf } from './way';
import { bigPainter, type BigBody } from './painter';

export function gloamPainter(body: BigBody, frames: FrameBook): WorldPainter {
  const ticks = ticksOf(glamourMeasures().step);
  const step = { prefix: 'step', clip: even(3, ticks) };
  const clips = { ...body.clips, own: { ...body.clips.own, step } };
  const paint = bigPainter({ ...body, clips, poseAt(at, now) {
    const pose = bigPoseAt(clips, at, now);
    if (pose.clip !== 'step' || pose.key === 2) return pose;
    // P1 plants and looks into the ribbon; P3 sets the feet level again.
    return { ...pose, tilt: clips.motion.tiltRad * leanOf(at.way) };
  } }, frames, undefined, (item, sink, pose, scale, alpha) => {
    const copy = item.glamour;
    if (!copy) return;
    // Trace only the approved rim. The copy mirrors the approach, then holds
    // the landing silhouette at the locked feet while the real body crosses.
    const name = body.part + '/edge-' + (copy.step ? 'step-3' : pose.frame);
    const edge = frames(name);
    if (!edge) return;
    const height = edge.hL * scale;
    const strength = alpha * copy.stage / 3;
    sink.shapeOf?.(name, copy.x, copy.y, edge.wL * scale * item.facing, height,
      0, 0x86eee3, strength, edge.ax, edge.ay);
    if (!copy.step) return;
    const dx = copy.x - item.x, dy = copy.y - item.y;
    for (const lift of [.53, .64]) {
      sink.add('box', item.x + dx / 2, item.y + dy / 2 - height * lift,
        Math.hypot(dx, dy), Math.max(.022, (sink.pixelL ?? 0) * 1.35),
        Math.atan2(dy, dx), 0x7be3da, .84 * alpha);
    }
  });
  return (item, sink) => {
    const copy = item.glamour;
    if (!copy?.step || !copy.stepLength) return paint(item, sink);
    // The approach clock is paused. Use actual travel, including interpolated
    // feet, so a hold freezes the key and a pop hands back the very next pose.
    const left = Math.hypot(copy.x - item.x, copy.y - item.y) / copy.stepLength;
    // The boss gives the locked bearing even on P1, before it has velocity.
    paint({ ...item, state: 'step', moveAngle: item.angle, until: (sink.now ?? 0) + ticks * left }, sink);
  };
}
