import type { WorldPainter } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { BADGER_PART, badgerBody } from './big/badger';
import { bigPainter } from './big/painter';
import { paintedAs } from './plan';

const command = 'command-la1/' + BADGER_PART;
const first = 'first-la1/' + BADGER_PART;
let initial: WorldPainter | undefined;
let resident: WorldPainter | undefined;
let dedicated: WorldPainter | undefined;

// Bo1 releases several kegs inside one tell. Read the native key, not the
// phase, so the arm loads again between throws and stops on a cancelled lob.
function cut(frame: string): string {
  if (frame.startsWith('lob-tell-')) return 'lob-tell-3';
  if (frame.startsWith('roll-tell-')) return 'roll-tell-3';
  if (frame === 'lob-strike-1' || frame === 'roll-strike-1') return frame;
  if (frame.startsWith('ring-tell-')) return 'ring-tell-3';
  if (frame.startsWith('death-')) return 'death-3';
  // At the turn the keg belongs to the floor effect, not the fleeing boss.
  if (frame.startsWith('barrel-tell-') || frame.startsWith('dreadentry-')) return 'barrel-tell-1';
  if (frame.startsWith('barrel-')) return 'barrel-run-1';
  return 'move-1';
}

/** Called after the full Keep roster lookup, never an owner of a sheet request. */
export function keepBadgerFallback(look: string, form: string): WorldPainter | null {
  if (look !== 'enemy_la1_powder_badger' || form !== 'boss') return null;
  if (frameInfo(BADGER_PART + '/move-1')) {
    return dedicated ??= paintedAs(form, bigPainter(badgerBody(), frameInfo));
  }
  if (frameInfo(command + '/move-1')) return resident ??= compact(command);
  if (frameInfo(first + '/move-1')) return initial ??= compact(first);
  return null;
}

// The first sheet has just the raised keg and the moving body. Keep the
// native lean through each release and use the selected cut's boot anchor.
function compact(part: string): WorldPainter {
  const body = badgerBody();
  return paintedAs('boss', bigPainter({
    ...body, part,
    poseAt(at, now) {
      const pose = body.poseAt!(at, now);
      const key = cut(pose.frame);
      const frame = part === first && !frameInfo(first + '/' + key) ? 'move-1' : key;
      return { ...pose, frame, plain: undefined, ease: undefined };
    },
  }, frameInfo));
}
