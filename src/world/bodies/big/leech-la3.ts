import type { BigMoment, BigPose } from './big';

// LA3 G2: spend the landing, not the earlier live lunge, on coast,
// coil and aim. These three cuts already have lane-aligned jaw anchors.
const settle = ['pounce-travel-1', 'pounce-crouch-1', 'pounce-tell-4'] as const;

export function leechCrouch(pose: BigPose, at: BigMoment, now: number): BigPose {
  const { stateSince, until } = at;
  if (at.state !== 'crouch' || pose.clip !== 'pounce-crouch' || at.deadAt !== undefined ||
      stateSince === undefined || until === undefined || until <= stateSince) return pose;
  const elapsed = (now - stateSince) / (until - stateSince);
  const frame = settle[Math.min(2, Math.max(0, Math.floor(elapsed * 3)))]!;
  return frame === pose.frame ? pose : { ...pose, frame };
}
