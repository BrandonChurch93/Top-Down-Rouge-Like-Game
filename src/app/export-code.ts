import { clipboardReply } from './code-hand';
import { codePanel } from './code-panel';
import { SETTINGS, type Core } from './core';

export function exportCodeHand(core: Pick<Core, 'screen' | 'exported' | 'tipLeaves' | 'banner'>) {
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
      if (!copied || core.banner() === 'storage' || from.id === SETTINGS) {
        core.tipLeaves();
        panel = codePanel({ copy: code, copied }, () => { panel = undefined; });
      }
      return true;
    },
  };
}
