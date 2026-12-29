import type { WorldPainter } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { elitePainter, type ElitePose } from './big/elite';
import { HOUNDMASTER_PART, houndmasterBody } from './big/houndmaster';

const part = 'command-la1/' + HOUNDMASTER_PART;
const first = 'first-la1/' + HOUNDMASTER_PART;
let fallback: WorldPainter | undefined;
let resident: WorldPainter | undefined;

function frameFor({ clip }: ElitePose): string {
  if (clip === 'death') return 'death-3';
  if (clip.endsWith('-tell')) return clip + '-4';
  if (clip.endsWith('-strike')) return clip + '-2';
  return 'idle-1';
}

function makePainter(sheet: string): WorldPainter {
  const body = houndmasterBody();
  return elitePainter({
    ...body, part: sheet,
    frameFor: sheet === first ? pose => pose.clip === 'lash-tell' ? 'lash-tell-4' : 'idle-1' : frameFor,
    // Keep the native wind-up, release and return clocks. The standing
    // glove sits at the low fourth grip; the command strike uses the second.
    heldDetail(sink, item, pose, frame, scale) {
      if (pose.clip === 'lash-strike')
        body.heldDetail?.(sink, item, { ...pose, key: sheet === first ? 3 : 1 }, frame, scale);
    },
  }, frameInfo);
}

export function keepHoundmasterFallback(look: string, form: string): WorldPainter | null {
  if (form !== 'namedElite' || look !== 'enemy_la1_houndmaster') return null;
  if (frameInfo(part + '/idle-1')) return fallback ??= makePainter(part);
  if (frameInfo(first + '/idle-1')) return resident ??= makePainter(first);
  return null;
}
