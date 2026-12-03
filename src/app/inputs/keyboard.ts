// The keyboard: which key steers and which key is which intent (game-plan/GAME-PLAN-settings.md l.276 to
// l.295, the default map). Steering with two opposite keys down follows keyboard_socd_mode.
import { settingWord } from '../../data/index';
import { STEER_GRID } from '../../sim/contract/index';
import type { Intent } from './intents';

type Dir = 'up' | 'down' | 'left' | 'right';

const STEER: Record<string, Dir> = {
  KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
};
const QUICK = ['Digit1', 'Digit2', 'Digit3'];

/** Where the keys are read: live play steers; a hand, a chest and a menu take intents. */
export type KeyGround = 'ride' | 'hand' | 'page';

/** The intent of a fresh press of a key (never of a key held down: a new hand needs a fresh press), or null. */
export function keyIntent(code: string, ground: KeyGround, shift = false): Intent | null {
  if (code === 'Escape' || code === 'KeyP') return { kind: 'pause' };
  if (ground === 'ride') return null;
  if (code === 'Enter' || code === 'Space') return { kind: 'confirm' };
  if (code === 'Tab') return { kind: 'focus', step: shift ? -1 : 1 };
  if (code === 'ArrowRight') return { kind: 'focus', step: 1, across: true };
  if (code === 'ArrowLeft') return { kind: 'focus', step: -1, across: true };
  if (code === 'ArrowDown') return { kind: 'focus', step: 1 };
  if (code === 'ArrowUp') return { kind: 'focus', step: -1 };
  if (code === 'KeyQ') return { kind: 'tab', step: -1 };
  if (code === 'KeyE') return { kind: 'tab', step: 1 };
  if (ground === 'hand') {
    const quick = QUICK.indexOf(code);
    if (quick >= 0) return { kind: 'quick', position: quick };
    if (code === 'KeyR') return { kind: 'reroll' };
    if (code === 'KeyB') return { kind: 'banish' };
    if (code === 'KeyH') return { kind: 'hold' };
    if (code === 'KeyS') return { kind: 'skip' };
  }
  return null;
}

/** No steer: what every device sends off the ride. */
const REST = { x: 0, y: 0 };

/**
 * What a device sends the rules as steering: its own steer on the ride, none off it. One rule for the keys,
 * the controller and the finger, so no steer leaves the app while a hand, a chest or a menu shows.
 */
export const steerOn = (ground: KeyGround, steer: { x: number; y: number }): { x: number; y: number } => (ground === 'ride' ? steer : { ...REST });

/**
 * The keys that steer, held in the order they went down. They are kept on every screen and sent only on the
 * ride (steerOn): a key pressed while a hand shows and held on steers when the ride comes back.
 * PICK (game-plan/GAME-PLAN-settings.md l.278, l.281, l.285: `S` and the arrows steer on the ride, and on a hand
 * `S` is Skip and the arrows move the focus; the plan says nothing of such a key held on into the ride): a key
 * that was the screen's own key is held like any other, so it does the screen's thing once and, still down when
 * the ride comes back, steers. One rule for every key: the rider goes where the keys that are down point.
 */
export class KeySteer {
  private readonly down: { code: string; dir: Dir }[] = [];
  press(code: string): boolean {
    const dir = STEER[code];
    if (dir === undefined) return false;
    if (!this.down.some((k) => k.code === code)) this.down.push({ code, dir });
    return true;
  }
  release(code: string): void {
    const i = this.down.findIndex((k) => k.code === code);
    if (i >= 0) this.down.splice(i, 1);
  }
  clear(): void { this.down.length = 0; }
  /** The steering on the contract's grid. Opposite keys: the later one wins (last_input) or neither (neutral). */
  steer(): { x: number; y: number } {
    const last = settingWord('keyboard_socd_mode') === 'last_input';
    const axis = (neg: Dir, pos: Dir): number => {
      let at = 0;
      let both = [false, false];
      for (const k of this.down) {
        if (k.dir === neg) { at = -1; both = [true, both[1]!]; }
        if (k.dir === pos) { at = 1; both = [both[0]!, true]; }
      }
      return both[0] && both[1] && !last ? 0 : at;
    };
    const x = axis('left', 'right');
    const y = axis('up', 'down');
    const len = Math.sqrt(x * x + y * y);
    return len === 0 ? { x: 0, y: 0 } : { x: Math.round((x / len) * STEER_GRID), y: Math.round((y / len) * STEER_GRID) };
  }
}
