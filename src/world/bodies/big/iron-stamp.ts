import { FLAG } from '../../sheets/words';
import type { Clip } from '../clip';
import { bigPoseAt } from './big';
import type { BigBody } from './painter';

// LA6 G3: key three raises the greave. Both soles meet the floor in
// key four, where the usual wind-up tilt would lift the front one again.
export function ironStamp(body: BigBody, tell: Clip): BigBody {
  const plant = tell.starts[3]!;
  const burst = (plant - tell.starts[2]!) / 2;
  return {
    ...body,
    poseAt(at, now) {
      const pose = bigPoseAt(body.clips, at, now);
      return pose.frame === 'breaker-tell-4' ? { ...pose, tilt: 0 } : pose;
    },
    behind: frames => (item, sink, pose, scale, alpha) => {
      if (pose.frame !== 'breaker-tell-4' || pose.clip !== 'breaker-tell') return;
      const t = (pose.t - plant) / burst;
      if (t < 0 || t >= 1) return;
      const boot = frames(body.part + '/' + pose.frame);
      if (!boot) return;
      // Toe of the forward greave in the trimmed 183 px painting.
      const x = item.x + (158 / 183 - boot.ax) * boot.wL * scale * item.facing;
      const size = scale * (item.flags & FLAG.reduceMotion ? .46 : .38 + .34 * t);
      sink.picture('fx-steel/spark-1', x, item.y - .03 * scale, size * item.facing, size * .62,
        0, 0xffb448, alpha * (1 - t), .5, .55, true);
    },
  };
}
