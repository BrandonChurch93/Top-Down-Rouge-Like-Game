// UNDER THE LOST CONTROLLER'S PROMPT STANDS THE PAGE THAT STOOD (the keeper's row O2639; a sight of floor reader
// 7, Dec 10, 2026; tests/app/lost-over-own-page-owed.test.ts).
//
// THE FAULT: over a page that halts the ride (a hand of a level up, a chest, the Pause and its prompts) the lost
// controller's screen is the moment `ctrl_lost_over_overlay` (src/ui/flow.ts `runScreen`). Its carried file
// lays the plan's SAMPLE of a Pause between its two dims, and the screen's binder (src/ui/binders/hud.ts) binds
// the HUD's parts alone: over a hand of cards a player saw a Pause that was never opened, and over the real
// Pause a Pause of other figures than the ride's own.
// THE CURE: the page that stood is laid as it is laid when no controller is lost (the screen `runScreen` names
// with the word `controllerLost` taken back, by its own file, its own binder and all the page lays on it), and
// over it the prompt's own layer: of the prompt's file as its binder left it, the LAST dim and every piece
// after it. The first dim of the carried file and the sample between the two are left out. Every control of the
// page under the dim is covered by it and takes no press (src/ui/compose.ts: a dim covers what was found before
// it); the prompt's own stand over it and are live.
// Over LIVE PLAY (`ctrl_lost_live`) nothing changes: that file holds no sample and one layer.
//
// THE GROUND (the lead's ruling LR370 of Nov 30, 2026, game-plan/LEAD-RULINGS.md l.493, read with LR153;
// game-plan/SCREENS-run.md l.1178): "CONTROLLER LOST over a hand, a chest or Pause is the same prompt in the same
// place as over live play (LR153). What is under it keeps its choices, its focus and its layout and is drawn
// dimmed as a whole, as any screen under a prompt". So the page that stood stands under the prompt, whole, under
// the prompt's own dim, as the Leave prompt stands over the ride's own Pause.
// PICK (no line of the plan says which pieces of the carried file are the prompt's own and which its sample of
// what lies under): the prompt's layer is the LAST dim of its carried file and all after it. Undo: `stoodUnder`
// answers null, and the carried file is laid whole as before.
import type { State } from '../sim/contract/index';
import type { RunUi, ScreenNow } from '../ui/flow';
import { runScreen } from '../ui/flow';
import type { LayoutElement, LayoutFile } from '../ui/layouts';

/** The lost controller's screen, and its moment over a page that halts the ride (src/ui/flow.ts `runScreen`). */
export const LOST = { id: 'controller_lost', moment: 'ctrl_lost_over_overlay' } as const;

/** The page that stood when the controller was lost, and the app's word it is laid by; null on every other screen. */
export function stoodUnder(screen: ScreenNow, state: State | null, ui: RunUi): { screen: ScreenNow; ui: RunUi } | null {
  if (state === null || screen.id !== LOST.id || screen.moment !== LOST.moment) return null;
  const told: RunUi = { ...ui, controllerLost: false };
  return { screen: runScreen(state, told), ui: told };
}

/** The prompt's own layer: the last dim of its file and every piece after it. None where the file holds no dim. */
export function promptLayer(prompt: LayoutFile): LayoutElement[] {
  const at = prompt.elements.map((el) => el.dim !== undefined).lastIndexOf(true);
  return at < 0 ? [] : prompt.elements.slice(at);
}

/** The page that stood with the prompt's layer over it. Neither file given is changed. */
export function underLost(stood: LayoutFile, prompt: LayoutFile): LayoutFile {
  return { ...stood, elements: [...stood.elements, ...promptLayer(prompt)] };
}
