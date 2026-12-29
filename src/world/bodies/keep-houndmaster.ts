import type { WorldPainter } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { elitePainter, type ElitePose } from './big/elite';
import { HOUNDMASTER_PART, houndmasterBody } from './big/houndmaster';

const part = 'command-la1/' + HOUNDMASTER_PART;
let fallback: WorldPainter | undefined;

function frameFor({ clip }: ElitePose): string {
  if (clip === 'death') return 'death-3';
  if (clip.endsWith('-tell')) return clip + '-4';
  if (clip.endsWith('-strike')) return clip + '-2';
  return 'idle-1';
}

export function keepHoundmasterFallback(look: string, form: string): WorldPainter | null {
  if (form !== 'namedElite' || look !== 'enemy_la1_houndmaster' || !frameInfo(part + '/idle-1')) return null;
  if (!fallback) {
    const body = houndmasterBody();
    fallback = elitePainter({
      ...body, part, frameFor,
      // The live lane and return keep their clocks, but the glove stays
      // on lash-strike-2 for all four beats of the dedicated animation.
      heldDetail(sink, item, pose, frame, scale) {
        if (pose.clip === 'lash-strike')
          body.heldDetail?.(sink, item, { ...pose, key: 1 }, frame, scale);
      },
    }, frameInfo);
  }
  return fallback;
}
