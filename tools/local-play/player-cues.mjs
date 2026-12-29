// Only installed on the loopback player's canvas. Never open a file dialog or
// follow a dropped URL. The browser exposes the files only on the actual drop.
export function cueDrop(canvas, add) {
  function accept(event) {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    if (event.type === 'drop') add(event.dataTransfer.files);
  }
  canvas.addEventListener('dragover', accept);
  canvas.addEventListener('drop', accept);
  return () => {
    canvas.removeEventListener('dragover', accept);
    canvas.removeEventListener('drop', accept);
  };
}
