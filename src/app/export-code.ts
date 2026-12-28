import { codePanel } from './code-panel';
import type { Core } from './core';

export function exportCodeHand(core: Pick<Core, 'screen' | 'exported' | 'tipLeaves'>) {
  let dismiss: (() => void) | undefined;
  let request = 0;
  return {
    active: () => dismiss !== undefined,
    destroy() { request++; dismiss?.(); },
    async give(code: string) {
      if (dismiss) return;
      const ticket = ++request;
      const from = core.screen();
      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(code);
          copied = true;
        }
      } catch { /* Permission denied or unavailable in this browser. */ }
      if (ticket !== request || core.screen().id !== from.id || core.screen().moment !== from.moment) return;
      core.exported(copied);
      if (!copied) {
        core.tipLeaves();
        dismiss = codePanel({ copy: code }, () => { dismiss = undefined; });
      }
    },
  };
}
