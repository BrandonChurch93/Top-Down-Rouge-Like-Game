import { words } from '../ui/words';
import type { Core } from './core';

// The painted canvas cannot offer the browser's native Copy command.
// Keep the unabridged value in a read-only control only while it is needed.
function manualCopy(code: string, dismissed: () => void): () => void {
  const panel = document.createElement('dialog');
  panel.className = 'manual-export';
  const style = document.createElement('style');
  style.textContent = `
    .manual-export { box-sizing:border-box; width:min(34rem,94vw); max-height:92dvh;
      padding:clamp(14px,4vmin,28px); border:3px double #c79b59; background:#201d1c;
      color:#f2e3c6; font:500 18px/1.3 Vollkorn,serif; box-shadow:0 8px 40px #000a }
    .manual-export::backdrop { background:#080605ba }
    .manual-export h2 { margin:0; color:#f3c477; font-size:1.4em }
    .manual-export p { margin:.45em 0 .75em }
    .manual-export textarea { display:block; box-sizing:border-box; width:100%; height:clamp(4em,22dvh,12em);
      padding:10px; border:1px solid #947742; background:#100f0e; color:inherit; resize:none;
      font:16px/1.35 monospace; overflow-wrap:anywhere; user-select:text; -webkit-user-select:text }
    .manual-export footer { display:flex; flex-wrap:wrap; gap:12px; margin-top:16px }
    .manual-export button { flex:auto; min-height:46px; padding:6px 12px; border:1px solid #c79b59;
      background:#38302a; color:inherit; font:700 1em Vollkorn,serif; cursor:pointer }
    .manual-export button:first-child { color:#21170d; background:#efb353 }
    .manual-export :focus-visible { outline:2px solid #ffe3a3; outline-offset:3px }
  `;
  const title = document.createElement('h2');
  title.textContent = words('menu.save.export_code');
  panel.setAttribute('aria-label', title.textContent);
  const note = document.createElement('p');
  note.id = 'manual-export-help';
  note.textContent = words('menu.save.export_manual');
  const field = document.createElement('textarea');
  field.readOnly = true;
  field.spellcheck = false;
  field.autocomplete = 'off';
  field.setAttribute('aria-label', title.textContent);
  field.setAttribute('aria-describedby', note.id);
  field.value = code;
  const select = document.createElement('button');
  select.textContent = words('menu.save.export_select');
  const selectAll = () => { field.focus(); field.select(); };
  select.onclick = selectAll;
  const close = document.createElement('button');
  close.textContent = words('menu.common.close');
  const dismiss = () => {
    field.value = '';
    panel.close();
    panel.remove();
    dismissed();
  };
  close.onclick = dismiss;
  const actions = document.createElement('footer');
  actions.append(select, close);
  panel.append(style, title, note, field, actions);
  // Let native text selection, shortcuts and Escape work without also
  // moving the menu behind the panel. Native close restores prior focus.
  panel.onkeydown = event => event.stopPropagation();
  panel.oncancel = event => { event.preventDefault(); dismiss(); };
  document.body.append(panel);
  panel.showModal();
  selectAll();
  return dismiss;
}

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
        dismiss = manualCopy(code, () => { dismiss = undefined; });
      }
    },
  };
}
