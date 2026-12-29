import { CONTINUE } from '../ui/binders/import_save';
import { asksAtLift, boxPressed, boxTakes } from './code-hand';
import { codePanel } from './code-panel';
import { campaignText } from './campaign-file';
import type { Core } from './core';

export function importCodeHand(core: Pick<Core, 'screen' | 'view' | 'paste' | 'act'>) {
  let panel: ReturnType<typeof codePanel> | undefined;
  let request = 0;
  return {
    active: () => panel !== undefined,
    panel: () => panel,
    destroy() { request++; panel?.dismiss(); },
    async press(id: string, _touch: boolean) {
      if (panel || !asksAtLift(core, id)) return;
      // A later tap, a normal paste, Cancel or leaving for the preview
      // supersedes a pending clipboard request, even on a return to Import.
      const ticket = ++request;
      const view = core.view();
      const current = () => ticket === request && boxTakes(core) && core.view() === view;
      let clip: Clipboard | undefined;
      try { clip = navigator.clipboard; } catch { /* Blocked by browser settings. */ }
      // A clipboard code is a suggestion, not a choice of source. Keep the
      // game view unchanged until Continue, even when the clipboard works.
      let initial = '';
      await boxPressed({ screen: core.screen, view: core.view, paste(text) {
        if (current()) initial = campaignText(text);
        return initial !== '';
      } }, id, clip);
      if (!current()) return;
      panel = codePanel({ initial, preview(value) {
        if (current() && core.paste(value)) core.act(CONTINUE);
      } }, () => { panel = undefined; });
    },
  };
}
