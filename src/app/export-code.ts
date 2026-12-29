import { clipboardReply } from './code-hand';
import { codePanel } from './code-panel';
import { SETTINGS, type Core } from './core';
import { screens as saveNotices } from '../ui/binders/save_notices';

type ExportCore = Pick<Core, 'screen' | 'exported' | 'tipLeaves' | 'banner'> & Partial<Pick<Core, 'saveStands'>>;

export function exportCodeHand(core: ExportCore) {
  let panel: ReturnType<typeof codePanel> | undefined;
  let request = 0;
  return {
    active: () => panel !== undefined,
    panel: () => panel,
    destroy() { request++; panel?.dismiss(); },
    async give(code: string): Promise<boolean> {
      if (panel) return false;
      const ticket = ++request;
      const from = core.screen();
      // Update exports can arrive during play, where no banner is drawn.
      // A read-only tab can export only its displaced campaign. Unreadable
      // profiles instead report recovery on their own screen.
      const status = core.saveStands?.();
      const temporary = from.id !== saveNotices[0] && (status === 'cannotSave' || status === 'elsewhere');
      let copied = false;
      try {
        const write = navigator.clipboard?.writeText?.(code);
        if (write) {
          await clipboardReply(write);
          copied = true;
        }
      } catch { /* Denied, unavailable, or still waiting for permission. */ }
      if (ticket !== request || core.screen().id !== from.id || core.screen().moment !== from.moment) return false;
      core.exported(copied);
      // Settings offers Download even after a successful copy. The dialog
      // confirms the clipboard result without exposing the code or claiming a save.
      if (!copied || temporary || core.banner() === 'storage' || from.id === SETTINGS) {
        core.tipLeaves();
        panel = codePanel({ copy: code, copied }, () => { panel = undefined; });
      }
      return true;
    },
  };
}
