import type { WorldPainter } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { warchiefPainter } from './big/carried';
import { STANDARD_PART, standardBody } from './big/standard';
import { WARCHIEF_PART, warchiefBody } from './big/warchief';

const native = WARCHIEF_PART + '/';
const command = 'command-la1/' + native;
const first = 'first-la1/' + native;
let resident: WorldPainter | undefined;
let dedicated: WorldPainter | undefined;

// Map the resolved key, not the phase: W1 releases on the first recovery
// key, and hitstop keeps the exact pose in which the blow landed.
function cut(key: string): string {
  if (key.startsWith('call-tell-')) return 'call-tell-3';
  if (key === 'call-strike-1') return key;
  if (key.startsWith('reave-tell-')) return 'reave-tell-3';
  if (key === 'reave-strike-1') return key;
  if (/^(roar|muster)-(tell|strike)-/.test(key)) return 'roar-strike-1';
  if (/^(move|lunge|entry|dreadentry)-/.test(key)) return 'move-2';
  if (/^(open|heave)-/.test(key)) return 'open-1';
  if (key.startsWith('death-')) return 'death-3';
  return 'rest-1';
}

function mapped(name: string): string {
  if (!name.startsWith(native)) return name;
  if (name === native + 'roar-tell-1') return first + 'rest-1';
  const full = 'command-la1/' + name;
  return frameInfo(full) ? full : 'first-la1/' + name;
}

function commandPainter(): WorldPainter {
  const body = warchiefBody();
  // Keep the native part identity for the measured fist and pole. Resolve
  // the substitute before laying the standard so it follows that fist.
  const paint = warchiefPainter({
    ...body,
    poseAt(at, now) {
      const pose = body.poseAt!(at, now);
      const key = cut(pose.frame);
      // A cold ride has only the required sheet. Keep the native lean,
      // recoil and release clock even when the action has no matching cut.
      // The separate standard suppresses itself while held. Keep the low
      // grip for the resting cut until the raised fist is available.
      const frame = frameInfo(command + key) || frameInfo(first + key) ? key
        : key === 'roar-strike-1' ? 'roar-tell-1' : 'rest-1';
      return { ...pose, frame, plain: undefined, ease: undefined };
    },
  }, standardBody(STANDARD_PART), name => frameInfo(mapped(name)));
  return (item, sink) => paint(item, {
    ...sink,
    add: (...args) => sink.add(...args),
    picture: (name, ...args) => sink.picture(mapped(name), ...args),
    shapeOf: (name, ...args) => sink.shapeOf?.(mapped(name), ...args),
  });
}

/** Body only. The planted standard still requires its own group and painter. */
export function keepWarchiefFallback(look: string, form: string): WorldPainter | null {
  if (look !== 'enemy_la1_skull_banner_warchief' || form !== 'boss') return null;
  if (frameInfo(native + 'rest-1'))
    return dedicated ??= warchiefPainter(warchiefBody(), standardBody(STANDARD_PART), frameInfo);
  if (!frameInfo(command + 'rest-1') && !frameInfo(first + 'rest-1')) return null;
  return resident ??= commandPainter();
}
