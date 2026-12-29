import { clipboardReply } from './code-hand';
import { codePanel } from './code-panel';
import type { Core } from './core';

export function exportCodeHand(core: Pick<Core, 'screen' | 'exported' | 'tipLeaves' | 'banner'>) {
  let dismiss: (() => void) | undefined;
  let request = 0;
  return {
    active: () => dismiss !== undefined,
    destroy() { request++; dismiss?.(); },
    async give(code: string): Promise<boolean> {
      if (dismiss) return false;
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
      // The storage banner replaces the normal Settings copy tip. Confirm
      // the clipboard write here without exposing the code or claiming a save.
      if (!copied || core.banner() === 'storage') {
        core.tipLeaves();
        dismiss = codePanel(copied ? { copied: true } : { copy: code }, () => { dismiss = undefined; });
      }
      return true;
    },
  };
}
