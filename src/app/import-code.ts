import { CONTINUE } from '../ui/binders/import_save';
import { asksAtLift, boxPressed, boxTakes } from './code-hand';
import { codePanel } from './code-panel';
import type { Core } from './core';

export function importCodeHand(core: Pick<Core, 'screen' | 'view' | 'paste' | 'act'>) {
  let dismiss: (() => void) | undefined;
  let request = 0;
  return {
    active: () => dismiss !== undefined,
    destroy() { request++; dismiss?.(); },
    async press(id: string, _touch: boolean) {
      if (dismiss || !asksAtLift(core, id)) return;
      // A later tap, a normal paste, Cancel or leaving for the preview
      // supersedes a pending clipboard request, even on a return to Import.
      const ticket = ++request;
      const view = core.view();
      const current = () => ticket === request && boxTakes(core) && core.view() === view;
      const paste = (value: string) => current() && core.paste(value);
      let clip: Clipboard | undefined;
      try { clip = navigator.clipboard; } catch { /* Blocked by browser settings. */ }
      const read = await boxPressed({ screen: core.screen, view: core.view, paste }, id, clip);
      // A desktop clipboard can be unavailable too. The canvas accepts paste
      // events, but only the native field can take a code typed by hand.
      if (read || !current()) return;
      // Only the normal preview action. Import still requires a separate
      // confirmation on the game's own replacement warning.
      dismiss = codePanel({ preview(value) {
        if (paste(value)) core.act(CONTINUE);
      } }, () => { dismiss = undefined; });
    },
  };
}
