import { words } from '../ui/words';

type Action = { copy: string } | { copied: true } | { preview: (value: string) => void };

// Canvas controls cannot host the operating system's Copy and Paste commands.
export function codePanel(action: Action, dismissed: () => void): () => void {
  const exporting = !('preview' in action);
  const copied = 'copied' in action;
  const panel = document.createElement('dialog');
  panel.className = 'manual-code ' + (exporting ? 'manual-export' : 'manual-import');
  const style = document.createElement('style');
  style.textContent = `
    .manual-code { box-sizing:border-box; width:min(34rem,94vw); max-height:92dvh;
      padding:clamp(14px,4vmin,28px); border:3px double #c79b59; background:#201d1c;
      color:#f2e3c6; font:500 18px/1.3 Vollkorn,serif; box-shadow:0 8px 40px #000a }
    .manual-code::backdrop { background:#080605ba }
    .manual-code h2 { margin:0; color:#f3c477; font-size:1.4em }
    .manual-code p { margin:.45em 0 .75em }
    .manual-code textarea { display:block; box-sizing:border-box; width:100%; height:clamp(4em,22dvh,12em);
      padding:10px; border:1px solid #947742; background:#100f0e; color:inherit; resize:none;
      font:16px/1.35 monospace; overflow-wrap:anywhere; user-select:text; -webkit-user-select:text }
    .manual-code footer { display:flex; flex-wrap:wrap; gap:12px; margin-top:16px }
    .manual-code button { flex:auto; min-height:46px; padding:6px 12px; border:1px solid #c79b59;
      background:#38302a; color:inherit; font:700 1em Vollkorn,serif; cursor:pointer }
    .manual-code button:first-child { color:#21170d; background:#efb353 }
    .manual-code button:disabled { opacity:.48; cursor:default }
    .manual-import textarea { height:5em; -webkit-text-security:disc }
    .manual-code :focus-visible { outline:2px solid #ffe3a3; outline-offset:3px }
    .manual-code.short[open] { display:flex; flex-direction:column; width:min(44rem,94vw); padding:8px;
      gap:8px; font-size:16px; line-height:1.2 }
    .manual-code.short header { overflow:auto }
    .manual-code.short p { margin:4px 0 0 }
    .manual-code.short textarea { flex:none; height:50px; padding:5px }
    .manual-code.short footer { flex:none; margin:0 }
    @media (min-width:520px) {
      .manual-code.low[open] { display:grid; grid-template-columns:minmax(0,1fr) auto; height:100% }
      .manual-code.low header { grid-column:1/-1 }
      .manual-import.low header { display:flex; align-items:baseline; gap:12px }
    }
  `;
  const title = document.createElement('h2');
  title.textContent = words(exporting ? 'menu.save.export_code' : 'menu.save.import_title');
  panel.setAttribute('aria-label', title.textContent);
  const note = document.createElement('p');
  note.id = 'manual-code-help';
  // On copy success only Close receives focus; there is no field to announce the result and scope.
  if (copied) panel.setAttribute('aria-describedby', note.id);
  // The modal covers Settings, including the warning about an unfinished ride.
  note.textContent = exporting
    ? [words(copied ? 'menu.save.export_done' : 'menu.save.export_manual'), words('menu.save.export_scope')].join(' ')
    : words('menu.save.import_paste');
  const field = document.createElement('textarea');
  field.readOnly = exporting;
  field.autocapitalize = 'off';
  field.setAttribute('autocorrect', 'off');
  field.spellcheck = false;
  field.autocomplete = 'off';
  field.setAttribute('aria-label', title.textContent);
  field.setAttribute('aria-describedby', note.id);
  const primary = document.createElement('button');
  const close = document.createElement('button');
  close.textContent = words(exporting ? 'menu.common.close' : 'menu.common.cancel');
  // A phone keyboard can shrink and pan the visible area without changing
  // dvh. Keep the modal's auto margins centred in the part above it.
  const viewport = globalThis.visualViewport;
  const fit = () => {
    if (!viewport) return;
    panel.classList.toggle('short', viewport.height < 380);
    panel.classList.toggle('low', viewport.height < 210 && !copied);
    panel.style.top = viewport.offsetTop + 'px';
    panel.style.bottom = `calc(100% - ${viewport.offsetTop + viewport.height}px)`;
    panel.style.maxHeight = viewport.height * .92 + 'px';
  };
  const dismiss = () => {
    viewport?.removeEventListener('resize', fit);
    viewport?.removeEventListener('scroll', fit);
    field.value = '';
    panel.close();
    panel.remove();
    dismissed();
  };
  close.onclick = dismiss;
  if ('copy' in action) {
    field.value = action.copy;
    primary.textContent = words('menu.save.export_select');
    primary.onclick = () => { field.focus(); field.select(); };
  } else if ('preview' in action) {
    // Keep a native paste in the field until Continue. The page listener
    // must not also fill the canvas box when the player chooses Cancel.
    field.onpaste = event => event.stopPropagation();
    primary.textContent = words('menu.common.continue');
    primary.disabled = true;
    field.oninput = () => { primary.disabled = !field.value.trim(); };
    primary.onclick = () => {
      const value = field.value.trim();
      if (!value) return;
      dismiss();
      action.preview(value);
    };
  }
  const actions = document.createElement('footer');
  // Only the instructions should need to scroll above a landscape keyboard.
  const header = document.createElement('header');
  header.append(title, note);
  panel.append(style, header);
  if (!copied) {
    panel.append(field);
    actions.append(primary);
  }
  actions.append(close);
  panel.append(actions);
  // Let native text selection, shortcuts and Escape work without also
  // moving the menu behind the panel. Native close restores prior focus.
  panel.onkeydown = event => event.stopPropagation();
  panel.oncancel = event => { event.preventDefault(); dismiss(); };
  document.body.append(panel);
  viewport?.addEventListener('resize', fit);
  viewport?.addEventListener('scroll', fit);
  fit();
  panel.showModal();
  if (copied) close.focus();
  else {
    field.focus();
    if (exporting) field.select();
  }
  return dismiss;
}
