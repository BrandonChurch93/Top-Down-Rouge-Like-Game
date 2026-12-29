// Only installed on the loopback player's canvas. Never open a file dialog or
// follow a dropped URL. The browser exposes the files only on the actual drop.
export function cueDrop(canvas, add) {
  let notice, timer;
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
    show('Could not play a cue · Drop a working file with the same cue ID · This tab only');
  }
  function report({ accepted, present, duplicate, unknown }) {
    const parts = [];
    if (accepted) parts.push(accepted + ' accepted');
    if (present) parts.push(present + ' already present');
    if (duplicate) parts.push(duplicate + (duplicate === 1 ? ' duplicate' : ' duplicates'));
    if (unknown) parts.push(unknown + ' unknown');
    if (!accepted && !present) parts.push('Use a cue ID like S027 with MP3, WAV, M4A, OGG or FLAC');
    parts.push('This tab only');
    show(parts.join(' · '));
  }
  function accept(event) {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    if (event.type !== 'drop') return;
    const files = event.dataTransfer.files;
    const counts = add(files, failed);
    if (files.length && canvas.ownerDocument) report(counts);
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
  return () => {
    stopped = true;
    clear();
    canvas.removeEventListener('dragover', accept);
    canvas.removeEventListener('drop', accept);
  };
}
