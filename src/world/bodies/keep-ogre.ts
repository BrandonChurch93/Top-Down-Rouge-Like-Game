import type { WorldPainter } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { bigPoseAt } from './big/big';
import { OGRE_PART, ogreBody } from './big/ogre';
import { bigPainter } from './big/painter';

const rescue = 'rescue-la1/' + OGRE_PART;
let painted: WorldPainter | undefined;
let dedicated: WorldPainter | undefined;

// Only the six native cuts on the Keep's base sheet. Never leave the
// running pose up during recovery or start the charge on the warning.
function rescueKey(clip: string): string {
  switch (clip) {
    case 'charge-tell': return 'charge-tell-4';
    case 'charge-strike': return 'charge-strike-1';
    case 'smash-tell': case 'quake-tell': return 'smash-tell-3';
    case 'smash-strike': case 'quake-strike': return 'smash-strike-1';
    case 'death': return 'death-3';
    default: return 'rest-1';
  }
}

/** Ask after sight(), so the fallback cannot suppress the real group's retry. */
export function keepOgreFallback(look: string, form: string): WorldPainter | null {
  if (look !== 'enemy_la1_siege_breaker_ogre' || form !== 'boss') return null;
  if (frameInfo(OGRE_PART + '/rest-1')) return dedicated ??= bigPainter(ogreBody(), frameInfo);
  if (!frameInfo(rescue + '/rest-1')) return null;
  if (painted) return painted;
  const body = ogreBody();
  // Keep the real charge's shortened run, attack lean, foot anchor,
  // shadow and death clock. No new collision, lane or impact layer.
  painted = bigPainter({
    ...body, part: rescue,
    poseAt(at, now) {
      const pose = bigPoseAt(body.clips, at, now);
      return { ...pose, frame: rescueKey(pose.clip), ease: undefined };
    },
  }, frameInfo);
  return painted;
}
