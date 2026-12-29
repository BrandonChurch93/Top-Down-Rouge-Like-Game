import type { Bindings } from '../ui/binders/remap_keys';
import { words } from '../ui/words';
import { PadReader } from './inputs/gamepad';

/** A page-local modal also works in embeds that suppress browser confirm(). */
export function loadSavedPrompt() {
  let dismiss: (() => void) | undefined;
  let origin: string | undefined;
  let device: Pick<Gamepad, 'index' | 'id'> | undefined;
  let poll: ((pad: Gamepad | null | undefined, bindings: Bindings) => void) | undefined;

  function ask(screen: string): Promise<boolean> {
    if (dismiss) return Promise.resolve(false);
    origin = screen;
    return new Promise(resolve => {
      const dialog = document.createElement('dialog');
      dialog.className = 'load-saved';
      dialog.setAttribute('aria-label', words('menu.save.load_saved'));
      dialog.setAttribute('aria-describedby', 'load-warning');
      const style = document.createElement('style');
      style.textContent = `
        dialog.load-saved { box-sizing:border-box; width:min(29rem,94vw); max-height:92dvh;
          padding:clamp(14px,4vmin,24px); border:3px double #c99548; border-radius:8px;
          background:linear-gradient(#251d18,#110f0e); color:#f4e6ca; font:500 18px/1.3 Vollkorn,serif }
        .load-saved::backdrop { background:#080605c9 }
        .load-saved p { margin:0 0 18px }
        .load-saved footer { display:flex; gap:14px }
        .load-saved button { flex:1; min-height:46px; padding:6px; border:1px solid #c79b59; border-radius:5px;
          background:#30261f; color:inherit; font:700 17px Vollkorn,serif; cursor:pointer; touch-action:manipulation }
        .load-saved button:first-child:focus { color:#21170d; background:linear-gradient(#ffda82,#e79a26) }
        .load-saved button:last-child { flex:1.6; background:#451f18; color:#ffded0; border-color:#df8d70 }
        .load-saved button:last-child:is(:focus,:active) { color:#2b0c06; background:linear-gradient(#ffc7a5,#f58365) }
        .load-saved button:focus { outline:2px solid #ffe3a3; outline-offset:3px }
      `;
      const note = document.createElement('p');
      note.id = 'load-warning';
      note.textContent = words('menu.save.load_warning');
      const actions = document.createElement('footer');
      const cancel = document.createElement('button');
      const load = document.createElement('button');
      cancel.textContent = words('menu.common.cancel');
      load.textContent = words('menu.save.load_confirm');
      actions.append(cancel, load);
      dialog.append(style, note, actions);
      const reader = new PadReader();
      const away = () => document.hidden || !document.hasFocus();
      function disarm() {
        reader.forget();
        cancel.focus();
      }
      window.addEventListener('blur', disarm);
      document.addEventListener('visibilitychange', disarm);
      function finish(confirmed: boolean) {
        window.removeEventListener('blur', disarm);
        document.removeEventListener('visibilitychange', disarm);
        device = origin = dismiss = poll = undefined;
        dialog.close();
        dialog.remove();
        resolve(confirmed);
      }
      dismiss = () => finish(false);
      cancel.onclick = dismiss;
      load.onclick = () => { if (!away()) finish(true); };
      dialog.oncancel = e => { e.preventDefault(); finish(false); };
      dialog.onkeydown = e => {
        e.stopPropagation();
        if (away() || e.repeat) { e.preventDefault(); return; }
        if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); finish(false); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') cancel.focus();
        else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') load.focus();
      };
      poll = (pad, bindings) => {
        // Do not consume the neutral sample while away: Confirm may be held on return.
        if (away()) return;
        if (device?.index !== pad?.index || device?.id !== pad?.id) {
          // Only a loss or replacement should move an existing keyboard selection.
          if (device) cancel.focus();
          reader.forget();
          device = pad ? { index: pad.index, id: pad.id } : undefined;
        }
        if (!pad) return;
        const { intents } = reader.read(pad, false, false, bindings);
        const move = intents.find(i => i.kind === 'focus');
        if (intents.some(i => i.kind === 'back')) finish(false);
        else if (move) (move.step > 0 ? load : cancel).focus();
        else if (intents.some(i => i.kind === 'confirm')) finish(document.activeElement === load);
      };
      document.body.append(dialog);
      try { dialog.showModal(); cancel.focus(); }
      catch { finish(false); }
    });
  }
  return { ask, active: () => !!dismiss, cancel: () => dismiss?.(),
    // A matching arrival also breaks continuity, even with no empty poll between pads.
    disconnect: (pad: Gamepad) => { if (device?.index === pad.index) poll?.(undefined, {}); },
    checkScreen: (screen: string) => { if (screen !== origin) dismiss?.(); },
    poll: (pad: Gamepad | null | undefined, bindings: Bindings) => poll?.(pad, bindings) };
}
