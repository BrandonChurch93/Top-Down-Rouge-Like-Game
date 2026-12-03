// What a key, a button of a controller or a tap means, before it becomes an input of the rules: one small
// set of intents, the same for the three devices, and how each is taken on the screen that shows.
// The bindings are game-plan/GAME-PLAN-settings.md l.276 to l.295 (the default map; key_bindings = defaults).
import type { ScreenNow } from '../../ui/flow';
import { BACK } from '../core';
import type { Core, Taken } from '../core';

export type Intent =
  | { kind: 'confirm' }
  | { kind: 'back' }
  | { kind: 'pause' }
  | { kind: 'focus'; step: 1 | -1 }
  | { kind: 'quick'; position: number }
  | { kind: 'reroll' | 'banish' | 'hold' | 'skip' }
  | { kind: 'tab'; step: 1 | -1 };

export interface ControlLike { id: string; enabled: boolean; aside?: boolean }

/** The focus of the keys and the controller: the id of a control of the screen showing. */
export class Focus {
  private id: string | null = null;
  private screen = '';
  /**
   * What on() would answer now, and nothing stored: the control a Confirm would land on. For a reader that must
   * not move the focus (Game.focus(), the proof's reading): on() is called at a picture and at a press only.
   */
  peek(screen: ScreenNow, controls: readonly ControlLike[]): string | null {
    const live = controls.filter((c) => c.enabled && c.id !== 'pause');
    const kept = `${screen.id}/${screen.moment}` === this.screen && this.id !== null && live.some((c) => c.id === this.id);
    // PICK (game-plan/SCREENS-menus.md l.578, "`MAIN MENU` on the Title and `LEVEL SELECT` on Main lead and hold the
    // focus"; no line names where the focus first lands on the other screens): on a new screen the focus lands on
    // its first control that is not of the header (Back, the gear, a panel's X), so Confirm never leaves by Back.
    return kept ? this.id : (live.find((c) => c.aside !== true) ?? live[0])?.id ?? null;
  }
  /** The control in focus: kept while the screen stands; on a new screen, the first control that takes a press. */
  on(screen: ScreenNow, controls: readonly ControlLike[]): string | null {
    this.id = this.peek(screen, controls);
    this.screen = `${screen.id}/${screen.moment}`;
    return this.id;
  }
  move(screen: ScreenNow, controls: readonly ControlLike[], step: 1 | -1): boolean {
    const live = controls.filter((c) => c.enabled && c.id !== 'pause');
    const now = this.on(screen, controls);
    if (now === null || live.length < 2) return false;
    const i = live.findIndex((c) => c.id === now);
    this.id = live[(i + step + live.length) % live.length]!.id;
    return true;
  }
}

const HAND = ['level_up', 'banish_confirm'];
const PROMPTS = ['leave_prompt', 'end_run_confirm', 'restart_confirm'];
const LIVE = ['hud', 'boss_bar', 'boss_warning', 'teach_captions'];

/** Take an intent on the screen showing. Returns what it became. */
export function takeIntent(core: Core, focus: Focus, controls: readonly ControlLike[], intent: Intent): Taken {
  const screen = core.screen();
  const has = (id: string): boolean => controls.some((c) => c.id === id && c.enabled);
  switch (intent.kind) {
    case 'confirm': {
      const id = focus.on(screen, controls);
      return id === null ? 'none' : core.act(id);
    }
    case 'focus': return focus.move(screen, controls, intent.step) ? 'screen' : 'none';
    case 'quick': return HAND.includes(screen.id) ? core.act(`card:${intent.position}`) : 'none';
    case 'reroll':
      if (screen.id === 'chest') return core.act('run.chest.redraw');
      return screen.id === 'level_up' ? core.act('run.card.tool_reroll') : 'none';
    case 'banish': return HAND.includes(screen.id) ? core.act('run.card.tool_banish') : 'none';
    case 'hold': return screen.id === 'level_up' ? core.act('run.card.tool_hold') : 'none';
    case 'skip':
      if (screen.id === 'chest') return core.act('run.chest.skip');
      return screen.id === 'level_up' ? core.act('run.card.tool_skip') : 'none';
    case 'tab':
      if (screen.id !== 'pause') return 'none';
      return core.act(intent.step > 0 ? 'run.pause.tab_stats' : 'run.pause.tab_build');
    case 'pause':
    case 'back':
      // Esc or P, Menu or B: Pause from live play; resume from Pause; cancel from its prompts; nothing on a hand or a chest (LR28).
      if (LIVE.includes(screen.id)) return intent.kind === 'pause' && has('pause') ? core.act('pause') : 'none';
      if (screen.id === 'pause') return core.act('run.pause.resume');
      if (PROMPTS.includes(screen.id)) return core.act('run.pause.leave_cancel');
      // On a screen of the menus the key, the button and the Back arrow take one route (game-plan/SCREENS-menus.md l.571).
      return core.act(BACK);
    default: return 'none';
  }
}
