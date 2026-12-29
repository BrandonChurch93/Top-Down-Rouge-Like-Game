import type { WorldPainter } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { bigPoseAt } from './big/big';
import { OGRE_PART, ogreBody } from './big/ogre';
import { bigPainter } from './big/painter';

const rescue = 'rescue-la1/' + OGRE_PART;
const first = 'first-la1/' + OGRE_PART;
let resident: WorldPainter | undefined;
let painted: WorldPainter | undefined;
let dedicated: WorldPainter | undefined;

// Only the six native cuts on the Keep's rescue sheet. Never leave the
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
  if (frameInfo(rescue + '/rest-1')) return painted ??= backup(rescue, rescueKey);
  if (!frameInfo(first + '/rest-1') || !frameInfo(first + '/charge-tell-4')) return null;
  // The first sheet has no overhead club. Don't signal a charge for
  // Smash or Quake, or keep its wind-up on screen after launch.
  return resident ??= backup(first, clip => clip === 'charge-tell' ? 'charge-tell-4' : 'rest-1');
}

function backup(part: string, key: (clip: string) => string): WorldPainter {
  const body = ogreBody();
  // Keep the real charge's shortened run, attack lean, foot anchor,
  // shadow and death clock. No new collision, lane or impact layer.
  return bigPainter({
    ...body, part,
    poseAt(at, now) {
      const pose = bigPoseAt(body.clips, at, now);
      return { ...pose, frame: key(pose.clip), ease: undefined };
    },
  }, frameInfo);
}
