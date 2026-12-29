// Compare the hashed script in the boot list, not a launcher-specific header:
// an in-place replacement on the same web origin changes the script too.
const gameFile = text => text?.match(/"assets\/game-[\w-]+\.js":/)?.[0];

export function playerUpdate(list, canReload, unsaved, exportProgress) {
  const original = gameFile(list);
  let checking = false, showing = false;
  return async function checkUpdate(event) {
    if (!original || checking || showing) return;
    // Focus also detects a launcher swap when a warmed Resume uses no imports.
    // Ordinary hosted pages only need to check after a failed request.
    if (event?.type === 'focus' && !['127.0.0.1', 'localhost'].includes(location.hostname)) return;
    checking = true;
    try {
      const page = await fetch('./index.html', { cache: 'no-store', redirect: 'error' });
      if (!page.ok) return;
      const current = gameFile(await page.text());
      if (!current || current === original) return;
      const notice = document.createElement('aside');
      notice.style.cssText = 'position:fixed;z-index:100;top:1rem;left:50%;transform:translateX(-50%);box-sizing:border-box;width:min(40rem,94vw);padding:1rem;background:#17120b;color:#f4ecd8;border:1px solid #f6ad35;font:17px/1.4 Georgia,serif';
      const advice = document.createElement('p');
      advice.setAttribute('role', 'alert');
      advice.textContent = 'Dusk Knight has changed. Reload to use the new files, then choose Resume for a saved ride.';
      const button = (text, click) => {
        const el = document.createElement('button');
        el.type = 'button';
        el.textContent = text;
        el.style.cssText = 'margin:0 1em 0 0;padding:8px 14px;background:#f6ad35;color:#17120b;border:0;cursor:pointer;font:inherit';
        el.addEventListener('click', click);
        return el;
      };
      // A cleared campaign can be entirely in memory even at the title.
      // Read it again on each action: storage or the active ride may have changed.
      const backup = button('Export progress', () => {
        const code = unsaved();
        if (code !== null) exportProgress(code);
      });
      const guard = () => {
        backup.hidden = unsaved() === null;
        if (!backup.hidden) {
          advice.textContent = 'Reloading will lose unsaved progress. Export your campaign and keep the code before reloading. The code does not include a ride.';
          return false;
        }
        if (canReload()) return true;
        advice.textContent = 'Dusk Knight has changed. Save and Leave your active ride before reloading. Close duplicate game tabs, reload here, then choose Resume.';
        return false;
      };
      guard();
      const reload = button('Reload game', () => {
        if (guard()) window.location.reload();
        else if (!backup.hidden && canReload() &&
          window.confirm('Reload and discard unsaved progress? Cancel to export your campaign first.')) window.location.reload();
      });
      const dismiss = button('Dismiss', () => { notice.remove(); showing = false; });
      notice.append(advice, reload, dismiss, backup);
      document.body.append(notice);
      showing = true;
    } catch {
      // Offline or unreachable is not evidence of an update.
    } finally {
      checking = false;
    }
  };
}
