import type { WorldPainter } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { BRACE_FRAME, DOWN_FRAME, layeredPainter } from './big/layered';
import { QUARRELMASTER_PART, quarrelmasterBody } from './big/quarrelmaster';

let rescue: WorldPainter | undefined;
let dedicated: WorldPainter | undefined;

/** Look up after sight so a small painted body never cancels streaming. */
export function keepQuarrelmasterFallback(look: string, form: string): WorldPainter | null {
  if (look !== 'enemy_la1_brigand_quarrelmaster' || form !== 'boss') return null;
  const command = 'command-la1/' + QUARRELMASTER_PART;
  if (frameInfo(QUARRELMASTER_PART + '/brace-1'))
    return dedicated ??= layeredPainter(quarrelmasterBody(), frameInfo);
  if (!frameInfo(command + '/brace-1') || !frameInfo(command + '/bow-1') ||
      !frameInfo(command + '/' + DOWN_FRAME)) return null;
  if (rescue) return rescue;
  const native = quarrelmasterBody();
  rescue = layeredPainter({
    ...native, part: command,
    // The weapon is a separate layer. Keep its real aim, release kick
    // and steep hand-over; only thin the crank's set of painted angles.
    layers: { ...native.layers, crankTurn: ['bow-1', 'bow-3'], downTurn: [DOWN_FRAME] },
    lay(pose, at, aim, now) {
      const laid = native.lay(pose, at, aim, now);
      // Reload and death already include the bow. Never lay a live
      // weapon over the fallen body, even on a mid-volley kill.
      if (!laid.bow) return { body: pose.clip === 'death' ? 'death-3' : 'open-1' };
      return { body: laid.body === BRACE_FRAME ? BRACE_FRAME : 'rest-1', bow: laid.bow };
    },
  }, name => {
    // The M3 pouch asks for the original brace as its readiness check.
    return frameInfo(name === QUARRELMASTER_PART + '/brace-1' ? command + '/brace-1' : name);
  });
  return rescue;
}
