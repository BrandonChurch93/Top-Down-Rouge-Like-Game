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
  // The game already imported this table before installing the drop handler.
  // Reuse the cached module, not a second cue list in the small boot entry.
  let latest = 0;
  let stopped = false;
  function failed() {
    if (stopped || !canvas.ownerDocument) return;
    // A fast rejection can arrive before the name lookup completes.
    latest++;
    show('Could not play a cue · Drop a replacement to try again · This tab only');
  }
  async function report(ids, batch) {
    const { soundCues } = await import('../../src/data/sound');
    if (batch !== latest) return;
    const known = ids.filter(id => id && Object.hasOwn(soundCues, id));
    const count = new Set(known).size;
    const parts = [];
    if (count) parts.push(count + (count === 1 ? ' cue name recognized' : ' cue names recognized'));
    if (known.length > count) parts.push((known.length - count) + ' repeated');
    if (known.length < ids.length) parts.push((ids.length - known.length) + ' unrecognized');
    if (!count) parts.push('Use a cue ID like S027');
    parts.push('This tab only');
    show(parts.join(' · '));
  }
  function accept(event) {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    if (event.type !== 'drop') return;
    const files = event.dataTransfer.files;
    add(files, failed);
    if (!files.length || !canvas.ownerDocument) return;
    // Only report name matches, not loading or playback. Decode can happen later.
    const ids = Array.from(files, file => /^([a-z]\d{3})\.(?:mp3|wav|m4a|ogg|flac)$/i.exec(file.name)?.[1]?.toUpperCase());
    void report(ids, ++latest);
  }
  canvas.addEventListener('dragover', accept);
  canvas.addEventListener('drop', accept);
  return () => {
    stopped = true;
    latest++;
    clear();
    canvas.removeEventListener('dragover', accept);
    canvas.removeEventListener('drop', accept);
  };
}
