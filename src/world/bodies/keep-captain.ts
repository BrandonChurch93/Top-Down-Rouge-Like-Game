import type { WorldPainter } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { CAPTAIN_PART, captainBody } from './big/captain';
import { elitePainter, type ElitePose } from './big/elite';

const part = 'rescue-la1/' + CAPTAIN_PART;
let rescue: WorldPainter | undefined;

// Keep the dedicated Captain's clock, recoil, death fade and anchor math.
// Only the picture changes: the held warning never borrows a release.
function frameFor({ clip }: ElitePose): string {
  if (clip === 'death') return 'death-4';
  if (clip.endsWith('-tell')) return clip + '-4';
  if (clip.endsWith('-strike')) return clip + '-1';
  return 'idle-1';
}

/** Called after sight asks for the Captain's full combat sheet. */
export function keepCaptainFallback(look: string, form: string): WorldPainter | null {
  if (form !== 'namedElite' || look !== 'enemy_la1_ironclad_captain' || !frameInfo(part + '/idle-1')) return null;
  return rescue ??= elitePainter({ ...captainBody(), part, frameFor }, frameInfo);
}
