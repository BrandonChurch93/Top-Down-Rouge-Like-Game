import type { WorldPainter } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { frameInfo, lay } from '../sheets/pack';
import { BATTLEMENT, battlementPainter, battlementPoseAt, hoverL, spotShare } from './battlement';
import part from './battlement.json';
import { bossShadowShare } from './big/plan';
import { edgeAndShadow } from './plan';
import { SHADOW_FRAME } from './regular';

const prefix = 'command-la1/' + part.part + '/';
const first = 'first-la1/' + part.part + '/';
const carried: Record<string, readonly number[]> = part.block.carried;
const stood: Record<string, readonly number[]> = part.block.stood;
let dedicated: WorldPainter | undefined;
let sizes: ReturnType<typeof dimensions> | undefined;

function dimensions() {
  return { radius: settingNumber('enemy_boss_body_radius_L'), shadow: edgeAndShadow(),
    full: bossShadowShare(), spot: spotShare(), hover: hoverL() };
}

// Reduce the native clip, not the encounter clock. In particular the
// last part of the S1/S4 warning is already a fading-in dive.
function cut(frame: string): string {
  if (frame.startsWith('death-')) return 'death-4';
  if (frame.startsWith('swoop-strike-')) return 'swoop-strike-1';
  if (frame.startsWith('swoop-tell-') || frame === 'call-recovery-3') return 'swoop-tell-2';
  if (frame.startsWith('call-tell-')) return 'call-tell-3';
  if (frame === 'drop-tell-1' || frame === 'drop-strike-1') return frame;
  if (frame.startsWith('move-') || frame.startsWith('rest-') || frame.startsWith('entry-') ||
      frame.startsWith('flinch-') || frame.startsWith('drop-recovery-'))
    return frame === 'move-3' || frame === 'move-4' || frame === 'rest-2' ? 'move-3' : 'move-1';
  // A crouched body on its feet for the landed call, perch and opening.
  return 'call-strike-1';
}

const paint: WorldPainter = (item, sink) => {
  const p = battlementPoseAt(item, sink.now ?? 0);
  const { radius, shadow: look, full, spot, hover } = sizes ??= dimensions();
  const scale = item.size > 0 ? item.size / radius : 1;
  const wide = full * (1 - p.spot) + spot * p.spot;
  const high = Math.min(1, p.lift / hover);
  const strength = look.shadowAlpha + high * (look.aloftShadowAlpha - look.shadowAlpha);
  lay(sink, SHADOW_FRAME, item.x, item.y, wide * scale, false, 0, look.shadowRgb,
    strength * (item.deadAt === undefined ? 1 : p.alpha));
  if (p.alpha <= 0) return;

  // A hard Resume can draw before either optional sheet arrives. Keep
  // the native climb and landing clock even on the two required cuts.
  const key = cut(p.frame), command = prefix + key;
  const name = frameInfo(command) ? command :
    first + (key === 'swoop-tell-2' ? key : 'move-1');
  const f = frameInfo(name);
  if (!f) return;
  const side = item.facing, turn = side * p.tilt, y = item.y - p.lift * scale;
  // Whether he has a block belongs to the original pose. Where to put
  // it belongs to the substitute claws, not the frame we skipped.
  const held = carried[p.frame] && carried[key];
  const grip = held ?? (stood[p.frame] && stood[key]);
  if (name === command && p.block && grip) {
    const unit = part.sizeL / part.sizePx * scale;
    const dx = grip[0]! * unit * side, dy = grip[1]! * unit, a = held ? turn : 0;
    lay(sink, prefix + 'block', item.x + dx*Math.cos(a) - dy*Math.sin(a),
      y + dx*Math.sin(a) + dy*Math.cos(a), scale, side < 0, a, 0xffffff, p.alpha);
  }
  sink.picture(name, item.x, y, f.wL * scale * side, f.hL * scale * (1 + p.squash),
    turn, 0xffffff, p.alpha, f.ax, f.ay);
};

export function keepBattlementFallback(look: string, form: string): WorldPainter | null {
  if (look !== BATTLEMENT.id || form !== BATTLEMENT.form) return null;
  if (frameInfo(BATTLEMENT.part + '/move-1')) return dedicated ??= battlementPainter(frameInfo);
  return frameInfo(prefix + 'move-1') || frameInfo(first + 'move-1') ? paint : null;
}
