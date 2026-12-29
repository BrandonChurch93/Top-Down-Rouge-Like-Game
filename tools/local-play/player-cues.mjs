import { canAssign, chooseMusic, musicFile } from './player-music.mjs';

// Only installed on the loopback player. Never follow a dropped URL.
export function cueDrop(canvas, add, makeReader) {
  let notice, timer, assignment;
  function clear() {
    clearTimeout(timer);
    notice?.remove();
    notice = undefined;
  }
  function show(text) {
    clear();
    notice = canvas.ownerDocument.createElement('div');
    notice.setAttribute('role', 'status');
    notice.style.cssText = 'position:fixed;z-index:8;left:50%;bottom:max(5vh,env(safe-area-inset-bottom));transform:translateX(-50%);pointer-events:none;user-select:none;box-sizing:border-box;width:max-content;max-width:92vw;padding:6px 12px;border:1px solid #af8950;background:#201d1cf2;color:#f2e3c6;text-align:center;font:15px/1.35 Vollkorn,serif';
    notice.textContent = text;
    canvas.ownerDocument.body.append(notice);
    timer = setTimeout(clear, 3600);
  }
  let stopped = false;
  function failed() {
    if (stopped || !canvas.ownerDocument) return;
    show('Could not play this file · Choose a different file for the same place · This tab only');
  }
  function report({ accepted, present, duplicate, unknown }) {
    const parts = [];
    if (accepted) parts.push(accepted + ' accepted');
    if (present) parts.push(present + ' already present');
    if (duplicate) parts.push(duplicate + (duplicate === 1 ? ' duplicate' : ' duplicates'));
    if (unknown) parts.push(unknown + ' unknown');
    if (!accepted && !present) parts.push('Pick one track in Sound or use a cue ID like S027.mp3');
    parts.push('This tab only');
    show(parts.join(' · '));
  }
  function select(files, picked = false) {
    if (stopped || assignment || !files?.length) return;
    const inputs = Array.from(files, file => musicFile(file));
    // Only an explicit single-file pick in Sound can open a question.
    // Dropping a batch in combat must never interrupt a ride.
    if (picked && inputs.length === 1 && canAssign(inputs[0])) {
      clear();
      assignment = chooseMusic(doc, inputs[0], makeReader, track => {
        assignment = undefined;
        if (track && picker && !stopped) select([track]);
      });
      if (assignment) return;
    }
    const counts = add(inputs, failed);
    if (doc) report(counts);
  }
  function accept(event) {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    if (event.type !== 'drop') return;
    select(event.dataTransfer.files);
  }
  // The Mac launcher lists only opted-in music. Register lazy inputs before
  // the first screen; the sound door still owns gesture and cue timing.
  const doc = canvas.ownerDocument;
  if (doc?.location?.host === '127.0.0.1:41739') {
    const list = doc.querySelector('meta[name="dusk-music"]')?.content;
    if (list) add(list.split(' ').map(name => ({
      name,
      async arrayBuffer() {
        const response = await fetch('/music/' + name.slice(0, 4), {
          mode: 'same-origin', redirect: 'error', cache: 'no-store', credentials: 'omit',
          headers: { 'X-Dusk-Music': '1' },
        });
        if (!response.ok) throw new Error('Music unavailable');
        return response.arrayBuffer();
      },
    })), failed);
  }
  canvas.addEventListener('dragover', accept);
  canvas.addEventListener('drop', accept);
  let picker, fromSound = false, focused = false;
  function tab(event) {
    if (assignment || event.key !== 'Tab' || !fromSound || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey
        || event.target !== doc.body || event.repeat) return;
    event.preventDefault();
    event.stopPropagation();
    picker.firstElementChild.focus();
  }
  function stop() {
    stopped = true;
    sound();
    clear();
    canvas.removeEventListener('dragover', accept);
    canvas.removeEventListener('drop', accept);
  }
  // Mirror the painted Back box in the unused half of the Sound header.
  // A real file input receives the touch; Cancel leaves the panel unchanged.
  function sound(back, fromTab = false) {
    if (!back || stopped) {
      assignment?.cancel();
      if (picker) doc.defaultView?.removeEventListener('keydown', tab, true);
      picker?.remove();
      picker = undefined;
      focused = false;
      return false;
    }
    fromSound = fromTab;
    if (!picker) {
      picker = doc.createElement('label');
      picker.textContent = 'Add music';
      picker.style.cssText = 'position:fixed;z-index:3;display:grid;place-items:center;transform:translate(-50%,-50%);color:#fff0c9;text-shadow:0 1px 1px #120b03,0 0 3px #120b03;text-align:center;font:700 13px/1.05 Vollkorn,serif;user-select:none;-webkit-tap-highlight-color:transparent';
      const input = doc.createElement('input');
      input.type = 'file';
      input.multiple = true;
      input.accept = '.mp3,.wav,.m4a,.ogg,.flac';
      input.setAttribute('aria-label', 'Add local music files for this tab');
      input.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer';
      const press = down => {
        input.parentNode.style.color = down ? '#ffd76a' : '#fff0c9';
        input.parentNode.style.translate = down ? '0 2px' : '';
      };
      input.onpointerdown = () => press(true);
      input.onpointerup = input.onpointercancel = input.onpointerleave = () => press(false);
      input.onfocus = () => { focused = input.matches(':focus-visible'); };
      input.onblur = () => { focused = false; press(false); };
      input.onkeydown = input.onkeyup = event => {
        if (event.key !== 'Enter' && event.key !== ' ') {
          if (event.type === 'keydown' && !event.key.startsWith('Shift')) input.blur();
          return;
        }
        event.stopPropagation();
        if (event.repeat) event.preventDefault();
        press(event.type === 'keydown');
      };
      // Return keys to the game rather than leaving an invisible file control
      // focused after the native dialog closes.
      input.oncancel = () => input.blur();
      input.onchange = () => {
        input.blur();
        if (picker === input.parentNode) select(input.files, true);
        input.value = '';
      };
      picker.append(input);
      doc.body.append(picker);
      doc.defaultView?.addEventListener('keydown', tab, true);
    }
    const sx = parseFloat(canvas.style.width) / canvas.width;
    const sy = parseFloat(canvas.style.height) / canvas.height;
    picker.style.left = (canvas.width - back.x - back.width / 2) * sx + 'px';
    picker.style.top = (back.y + back.height / 2) * sy + 'px';
    picker.style.width = Math.max(48, back.width * sx) + 'px';
    picker.style.height = Math.max(44, back.height * sy) + 'px';
    return focused;
  }
  return Object.assign(stop, { sound, panel: () => assignment });
}
