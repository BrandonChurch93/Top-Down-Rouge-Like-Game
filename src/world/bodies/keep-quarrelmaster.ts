import type { WorldPainter } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { BRACE_FRAME, DOWN_FRAME, layeredPainter } from './big/layered';
import { QUARRELMASTER_PART, quarrelmasterBody } from './big/quarrelmaster';

let rescue: WorldPainter | undefined;
let dedicated: WorldPainter | undefined;
let first: WorldPainter | undefined;

/** Look up after sight so a small painted body never cancels streaming. */
export function keepQuarrelmasterFallback(look: string, form: string): WorldPainter | null {
  if (look !== 'enemy_la1_brigand_quarrelmaster' || form !== 'boss') return null;
  const command = 'command-la1/' + QUARRELMASTER_PART;
  if (frameInfo(QUARRELMASTER_PART + '/brace-1'))
    return dedicated ??= layeredPainter(quarrelmasterBody(), frameInfo);
  if (frameInfo(command + '/brace-1') && frameInfo(command + '/bow-1') &&
      frameInfo(command + '/' + DOWN_FRAME)) return rescue ??= backup(command, false);
  const resident = 'first-la1/' + QUARRELMASTER_PART;
  if (!frameInfo(resident + '/rest-1') || !frameInfo(resident + '/brace-1') ||
      !frameInfo(resident + '/bow-1') || !frameInfo(resident + '/' + DOWN_FRAME)) return null;
  return first ??= backup(resident, true);
}

function backup(part: string, openingSheet: boolean): WorldPainter {
  const native = quarrelmasterBody();
  return layeredPainter({
    ...native, part,
    // The weapon is a separate layer. Keep its real aim, release kick
    // and steep hand-over; only thin the crank's set of painted angles.
    layers: { ...native.layers, crankTurn: openingSheet ? ['bow-1'] : ['bow-1', 'bow-3'], downTurn: [DOWN_FRAME] },
    lay(pose, at, aim, now) {
      const laid = native.lay(pose, at, aim, now);
      // Only command has the whole reload and fall cuts. Until then
      // keep the weapon lowered on the resting shoulder, never aimed.
      if (!laid.bow) return openingSheet
        ? { body: 'rest-1', bow: { rad: native.layers.restRad, turn: 0 } }
        : { body: pose.clip === 'death' ? 'death-3' : 'open-1' };
      return { body: laid.body === BRACE_FRAME ? BRACE_FRAME : 'rest-1', bow: laid.bow };
    },
  }, name => {
    // The M3 pouch asks for the original brace as its readiness check.
    return frameInfo(name === QUARRELMASTER_PART + '/brace-1' ? part + '/brace-1' : name);
  });
}
