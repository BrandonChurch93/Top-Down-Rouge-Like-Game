import type { Bindings } from '../ui/binders/remap_keys';
import { words } from '../ui/words';
import { BACKUP_LIMIT, campaignText, downloadCampaign } from './campaign-file';
import { PadReader } from './inputs/gamepad';

type Action = { copy: string; copied: boolean } | { initial: string; preview: (value: string) => void };

// Canvas controls cannot host the operating system's Copy and Paste commands.
export function codePanel(action: Action, dismissed: () => void) {
  const exporting = !('preview' in action);
  const copied = exporting && action.copied;
  let closed = false;
  let revision = 0;
  const previous = document.activeElement;
  const panel = document.createElement('dialog');
  panel.className = 'manual-code ' + (exporting ? 'manual-export' : 'manual-import');
  panel.onpaste = event => event.stopPropagation();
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
    .manual-code p .scope { display:block; margin-top:8px; color:#dccbb0; font-size:16px }
    .manual-code textarea { display:block; box-sizing:border-box; width:100%; min-width:0; height:clamp(4em,18dvh,10em);
      padding:10px; border:1px solid #947742; border-radius:3px; background:#0b0908; color:inherit; resize:none;
      font:16px/1.35 monospace; overflow-wrap:anywhere; user-select:text; -webkit-user-select:text }
    .manual-code textarea::selection { background:#79501b; color:#fff5da }
    .manual-code footer { display:flex; flex:none; gap:clamp(5px,1.6vw,10px) }
    .manual-code button { flex:auto; min-width:0; min-height:46px; padding:6px clamp(4px,1.5vw,12px); border:1px solid #c79b59;
      border-radius:5px; background:#30261f; color:inherit; font:700 1em Vollkorn,serif; cursor:pointer;
      font-size:clamp(13px,4vw,1em);
      box-shadow:0 2px #080503,inset 0 0 0 2px #1b130f; touch-action:manipulation; -webkit-tap-highlight-color:transparent }
    .manual-code button:first-child { color:#21170d; background:linear-gradient(#ffda82,#e79a26);
      border-color:#ffdb84; box-shadow:0 2px #080503,inset 0 0 0 2px #955217 }
    .manual-code button:active:not(:disabled) { filter:brightness(.85) }
    .manual-code button:disabled { opacity:.48; cursor:default }
    .manual-import textarea { height:5em; -webkit-text-security:disc }
    .manual-code :focus-visible { outline:2px solid #ffe3a3; outline-offset:3px }
    .manual-code button:focus { outline:3px solid #fff2bc; outline-offset:2px }
    .manual-code.short[open] { width:min(44rem,94vw); padding:8px; gap:8px; font-size:16px; line-height:1.2 }
    .manual-code.short header { padding-bottom:0; border:none }
    .manual-code.short h2 { font-size:18px }
    .manual-code.short textarea { flex:none; height:48px; padding:5px }
    .manual-code.short footer { flex:none; margin:0 }
    @media (max-width:399px) {
      .manual-export.low[open] { padding:6px; gap:4px }
      .manual-export.low header { gap:4px }
      .manual-export.low h2,.manual-export.low [role=status] { font-size:14px }
      .manual-export.low textarea { height:42px }
    }
    @media (min-width:400px) {
      .manual-code.low[open] { display:grid; grid-template-columns:minmax(0,1fr) auto;
        grid-template-rows:auto minmax(0,1fr) auto; gap:4px 10px; padding:6px }
      .manual-code.low header,.manual-code.low p { grid-column:1/-1 }
      .manual-code.low button { padding:4px 6px; min-height:42px; font-size:14px }
      .manual-code.low textarea { height:42px }
    }
  `;
  const title = document.createElement('h2');
  title.textContent = words(exporting ? 'menu.save.export_code' : 'menu.save.import_title');
  panel.setAttribute('aria-label', title.textContent);
  const note = document.createElement('p');
  note.id = 'manual-code-help';
  const message = document.createElement('span');
  message.setAttribute('aria-live', 'polite');
  note.append(message);
  // On copy success there is no field to announce the result and scope.
  if (copied) panel.setAttribute('aria-describedby', note.id);
  // The modal covers Settings, including the warning about an unfinished ride.
  if (exporting) {
    message.textContent = words(copied ? 'menu.save.export_done' : 'menu.save.export_manual');
    const scope = document.createElement('span');
    scope.className = 'scope';
    scope.textContent = words('menu.save.export_scope');
    note.append(scope);
  } else message.textContent = words(action.initial ? 'menu.save.import_clipboard' : 'menu.save.import_entry');
  const field = document.createElement('textarea');
  field.readOnly = exporting;
  field.autocapitalize = 'off';
  field.setAttribute('autocorrect', 'off');
  field.spellcheck = false;
  field.autocomplete = 'off';
  field.setAttribute('aria-label', title.textContent);
  field.setAttribute('aria-describedby', note.id);
  const primary = document.createElement('button');
  const fileAction = document.createElement('button');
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
  // A background tab may never poll between losing and regaining focus.
  // Forget held buttons without disturbing selection or an in-flight file picker.
  const reader = new PadReader();
  const forgetPad = () => reader.forget();
  const dismiss = () => {
    if (closed) return;
    closed = true;
    revision++;
    document.defaultView?.removeEventListener('blur', forgetPad);
    document.removeEventListener?.('visibilitychange', forgetPad);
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
  const selectForCopy = () => {
    if (closed) return;
    selectAll();
    // Touch browsers can finish placing a caret after the tap's click.
    requestAnimationFrame(() => {
      if (!closed && document.activeElement === field && (field.selectionStart !== 0 || field.selectionEnd !== field.value.length))
        selectAll();
    });
  };
  if (exporting) {
    fileAction.textContent = words('menu.save.export_download');
    fileAction.onclick = () => {
      if (closed) return;
      const filename = downloadCampaign(action.copy, panel);
      message.textContent = filename ? words('menu.save.export_requested', { filename })
        : words(copied ? 'menu.save.export_unavailable' : 'menu.save.export_select_copy');
      note.scrollTop = 0;
      if (!filename && !copied) selectForCopy();
    };
  }
  if (exporting && !copied) {
    field.value = action.copy;
    primary.textContent = words('menu.save.export_select');
    for (const event of ['select', 'focus', 'blur', 'keyup', 'pointerup', 'selectionchange'])
      field.addEventListener(event, selection);
    primary.onclick = selectForCopy;
  } else if (!exporting) {
    // Keep a native paste in the field until Continue. The page listener
    // must not also fill the canvas box when the player chooses Cancel.
    field.value = action.initial;
    primary.textContent = words('menu.common.continue');
    primary.disabled = !action.initial;
    field.oninput = () => {
      revision++;
      message.textContent = words('menu.save.import_entry');
      primary.disabled = !field.value.trim();
    };
    primary.onclick = () => {
      const value = field.value.trim();
      if (!value || closed || primary.disabled) return;
      dismiss();
      action.preview(value);
    };
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = '.txt,text/plain';
    picker.hidden = true;
    panel.append(picker);
    fileAction.textContent = words('menu.save.import_file');
    fileAction.onclick = event => {
      if (closed) return;
      // A controller click need not count as a browser user gesture. showPicker
      // reports this directly, while input.click() may silently do nothing.
      try {
        if (event.isTrusted) return picker.click();
        if (picker.showPicker) return picker.showPicker();
        if (navigator.userActivation?.isActive) return picker.click();
      } catch { /* The player can still use a native gesture or paste. */ }
      message.textContent = words('menu.save.import_gesture');
      note.scrollTop = 0;
    };
    picker.onchange = async () => {
      const file = picker.files?.[0];
      if (!file || closed) return;
      picker.value = ''; // Allow the same file to be selected again.
      const ticket = ++revision;
      // Never let a failed file silently fall back to a clipboard suggestion.
      field.value = '';
      primary.disabled = true;
      message.textContent = words('menu.save.import_reading');
      note.scrollTop = 0;
      let code = '';
      if (file.size > 0 && file.size <= BACKUP_LIMIT) {
        let raw: string;
        try { raw = await file.text(); }
        catch {
          if (ticket !== revision) return;
          message.textContent = words('menu.save.import_file_access');
          note.scrollTop = 0;
          return;
        }
        if (ticket !== revision) return;
        code = campaignText(raw);
      }
      if (ticket !== revision) return; // Cancel, typing or a newer selection won.
      field.value = code;
      primary.disabled = !code;
      message.textContent = words(code ? 'menu.save.import_ready' : 'menu.save.import_file_error');
      if (code) primary.focus({ preventScroll: true });
    };
  }
  const actions = document.createElement('footer');
  // Only the instructions should need to scroll above a landscape keyboard.
  const header = document.createElement('header');
  header.append(title);
  if (exporting && !copied) header.append(status);
  panel.append(style, header, note);
  if (!copied) {
    panel.append(field);
    actions.append(primary);
  }
  actions.append(fileAction, close);
  panel.append(actions);
  // Let native text selection, shortcuts and Escape work without also
  // moving the menu behind the panel. Native close restores prior focus.
  panel.onkeydown = event => {
    event.stopPropagation();
    // Enter held through the native picker must not reopen it after Cancel
    // or activate Continue when a selected file hands focus back.
    if (!exporting && event.repeat && event.key === 'Enter' && event.target instanceof HTMLButtonElement)
      event.preventDefault();
  };
  panel.oncancel = event => { event.preventDefault(); dismiss(); };
  document.body.append(panel);
  viewport?.addEventListener('resize', fit);
  viewport?.addEventListener('scroll', fit);
  fit();
  panel.showModal();
  if (copied) close.focus();
  else if (exporting) selectAll();
  else {
    field.focus();
    if (field.value) field.select();
  }
  const buttons = copied ? [fileAction, close] : [primary, fileAction, close];
  document.defaultView?.addEventListener('blur', forgetPad);
  document.addEventListener?.('visibilitychange', forgetPad);
  let device: Pick<Gamepad, 'index' | 'id'> | undefined;
  const release = () => {
    if (device && buttons.some(b => b === document.activeElement)) close.focus();
    device = undefined;
    reader.forget();
  };
  return {
    dismiss,
    disconnect(pad: Gamepad) {
      // A disconnect and reconnect can both arrive between two polls.
      if (!closed && device?.index === pad.index) release();
    },
    poll(pad: Gamepad | null | undefined, bindings: Bindings) {
      if (closed) return;
      if (document.hidden || document.hasFocus?.() === false) { forgetPad(); return; }
      if (!pad?.connected) {
        if (device) release();
        return;
      }
      if (device?.index !== pad.index || device.id !== pad.id) {
        release();
        device = { index: pad.index, id: pad.id };
      }
      const { intents } = reader.read(pad, false, false, bindings);
      if (intents.some(i => i.kind === 'back')) return dismiss();
      const move = intents.find(i => i.kind === 'focus');
      if (move) {
        const enabled = buttons.filter(b => !b.disabled);
        const index = enabled.findIndex(b => b === document.activeElement);
        const start = index < 0 && move.step < 0 ? 0 : index;
        enabled[(start + move.step + enabled.length) % enabled.length].focus();
      } else if (intents.some(i => i.kind === 'confirm')) {
        buttons.find(b => !b.disabled && b === document.activeElement)?.click();
      }
    },
  };
}
