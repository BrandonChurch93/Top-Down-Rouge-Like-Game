import { words } from '../ui/words';

type Action = { copy: string } | { copied: true } | { preview: (value: string) => void };

// Canvas controls cannot host the operating system's Copy and Paste commands.
export function codePanel(action: Action, dismissed: () => void): () => void {
  const exporting = !('preview' in action);
  const copied = 'copied' in action;
  const previous = document.activeElement;
  const panel = document.createElement('dialog');
  panel.className = 'manual-code ' + (exporting ? 'manual-export' : 'manual-import');
  const style = document.createElement('style');
  style.textContent = `
    .manual-code { box-sizing:border-box; width:min(35rem,94vw); max-width:94vw; max-height:92dvh;
      padding:clamp(14px,4vmin,28px); border:3px double #c99548; border-radius:8px;
      background:linear-gradient(#251d18,#110f0e); color:#f4e6ca; font:500 17px/1.3 Vollkorn,serif;
      box-shadow:0 0 0 2px #0a0807,0 8px 40px #000b }
    .manual-code[open] { display:flex; flex-direction:column; gap:14px }
    .manual-code::backdrop { background:#080605c9 }
    .manual-code header { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap;
      gap:4px 12px; border-bottom:1px solid #886431; padding-bottom:9px }
    .manual-code h2 { margin:0; color:#ffce72; font-size:1.35em; letter-spacing:.04em; text-shadow:0 2px #000 }
    .manual-code [role=status] { font-size:16px; color:#ffe2a5 }
    .manual-code [role=status]::before { content:""; display:inline-block; width:7px; height:7px;
      transform:rotate(45deg); border:1px solid #efb353; margin:0 8px 2px 2px }
    .manual-code [role=status][data-full=true]::before { background:#efb353 }
    .manual-code p { margin:0; overflow:auto; overscroll-behavior:contain }
    .manual-code p span { display:block; margin-top:8px; color:#dccbb0; font-size:16px }
    .manual-code textarea { display:block; box-sizing:border-box; width:100%; min-width:0; height:clamp(4em,18dvh,10em);
      padding:10px; border:1px solid #947742; border-radius:3px; background:#0b0908; color:inherit; resize:none;
      font:16px/1.35 monospace; overflow-wrap:anywhere; user-select:text; -webkit-user-select:text }
    .manual-code textarea::selection { background:#79501b; color:#fff5da }
    .manual-code footer { display:flex; gap:10px }
    .manual-code button { flex:auto; min-height:46px; padding:6px 12px; border:1px solid #c79b59;
      border-radius:5px; background:#30261f; color:inherit; font:700 1em Vollkorn,serif; cursor:pointer;
      box-shadow:0 2px #080503,inset 0 0 0 2px #1b130f; touch-action:manipulation; -webkit-tap-highlight-color:transparent }
    .manual-code button:first-child { color:#21170d; background:linear-gradient(#ffda82,#e79a26);
      border-color:#ffdb84; box-shadow:0 2px #080503,inset 0 0 0 2px #955217 }
    .manual-code button:active:not(:disabled) { filter:brightness(.85) }
    .manual-code button:disabled { opacity:.48; cursor:default }
    .manual-import textarea { height:5em; -webkit-text-security:disc }
    .manual-code :focus-visible { outline:2px solid #ffe3a3; outline-offset:3px }
    .manual-code.short[open] { width:min(44rem,94vw); padding:8px; gap:8px; font-size:16px; line-height:1.2 }
    .manual-code.short header { padding-bottom:0; border:none }
    .manual-code.short h2 { font-size:18px }
    .manual-code.short textarea { flex:none; height:48px; padding:5px }
    .manual-code.short footer { flex:none; margin:0 }
    @media (min-width:400px) {
      .manual-code.low[open] { display:grid; grid-template-columns:minmax(0,1fr) auto;
        grid-template-rows:auto minmax(0,1fr) auto; gap:4px 10px; padding:6px }
      .manual-code.low header,.manual-code.low p { grid-column:1/-1 }
      .manual-code.low button { padding:4px 9px; min-height:42px }
      .manual-code.low textarea { height:42px }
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
  if (exporting) {
    note.textContent = words(copied ? 'menu.save.export_done' : 'menu.save.export_manual');
    const scope = document.createElement('span');
    scope.textContent = words('menu.save.export_scope');
    note.append(scope);
  } else note.textContent = words('menu.save.import_paste');
  const field = document.createElement('textarea');
  field.readOnly = exporting;
  field.autocapitalize = 'off';
  field.setAttribute('autocorrect', 'off');
  field.spellcheck = false;
  field.autocomplete = 'off';
  field.setAttribute('aria-label', title.textContent);
  field.setAttribute('aria-describedby', note.id);
  const primary = document.createElement('button');
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  const close = document.createElement('button');
  close.textContent = words(exporting ? 'menu.common.close' : 'menu.common.cancel');
  // A phone keyboard can shrink and pan the visible area without changing
  // dvh. Keep the modal's auto margins centred in the part above it.
  const viewport = globalThis.visualViewport;
  const fit = () => {
    if (!viewport) return;
    panel.classList.toggle('short', viewport.height < 380);
    panel.classList.toggle('low', viewport.height < 235 && !copied);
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
    if (previous?.isConnected && previous instanceof HTMLElement && document.activeElement === document.body)
      previous.focus({ preventScroll: true });
    dismissed();
  };
  close.onclick = dismiss;
  const selection = () => {
    const full = document.activeElement === field && field.selectionStart === 0 &&
      field.selectionEnd === field.value.length && field.value.length > 0;
    const label = full ? 'Full code selected' : 'Select the full code';
    if (status.textContent !== label) {
      status.setAttribute('data-full', String(full));
      status.textContent = label;
    }
  };
  const selectAll = () => {
    field.focus({ preventScroll: true });
    field.select();
    field.setSelectionRange(0, field.value.length);
    selection();
  };
  if ('copy' in action) {
    field.value = action.copy;
    primary.textContent = words('menu.save.export_select');
    for (const event of ['select', 'focus', 'blur', 'keyup', 'pointerup', 'selectionchange'])
      field.addEventListener(event, selection);
    primary.onclick = () => {
      selectAll();
      // Touch browsers can finish placing a caret after the tap's click.
      requestAnimationFrame(() => {
        if (document.activeElement === field && (field.selectionStart !== 0 || field.selectionEnd !== field.value.length))
          selectAll();
      });
    };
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
  header.append(title);
  if ('copy' in action) header.append(status);
  panel.append(style, header, note);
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
  else if (exporting) selectAll();
  else field.focus();
  return dismiss;
}
