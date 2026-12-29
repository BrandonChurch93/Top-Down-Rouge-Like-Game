// Compare the hashed script in the boot list, not a launcher-specific header:
// an in-place replacement on the same web origin changes the script too.
const gameFile = text => text?.match(/"assets\/game-[\w-]+\.js":/)?.[0];

// Victory and Defeat keep the ended simulation on screen. A clear can bank
// on a copy before the live fly-in ends, so neither hasRun nor status alone
// tells us whether we can leave this page.
export function updatePhase(state, saves) {
  if (state === undefined || !saves) return 'starting';
  if (state !== null) {
    const route = state.run?.end?.route;
    if (route !== 'clear' && route !== 'death') return 'ride';
    if (saves.hasRun()) return 'saving';
  }
  // A refused save stays dirty. Keep export and explicit discard available.
  if (saves.status() === 'saved' && saves.hasPendingWrites()) return 'saving';
  return state === null ? 'menu' : 'result';
}

export function playerUpdate(list, phaseNow, unsaved, exportProgress, discardAndReload = () => window.location.reload()) {
  const original = gameFile(list);
  let checking = false, showing = false, failedImport = false;
  return async function checkUpdate(event) {
    // A screen request can fail after focus already put up the notice.
    if (!event || event.type === 'vite:preloadError') failedImport = true;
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
      notice.style.cssText = 'position:fixed;z-index:100;top:3vh;left:50%;transform:translateX(-50%);box-sizing:border-box;width:min(38rem,94vw);max-height:94vh;overflow:auto;display:flex;flex-wrap:wrap;gap:10px;padding:1rem;background:#201d1c;color:#f2e3c6;border:3px double #c79b59;box-shadow:0 8px 40px #000a;font:17px/1.35 Vollkorn,serif';
      const advice = document.createElement('p');
      advice.setAttribute('role', 'alert');
      advice.style.cssText = 'margin:0 0 4px;flex-basis:100%';
      const button = (text, click) => {
        const el = document.createElement('button');
        el.type = 'button';
        el.textContent = text;
        el.style.cssText = 'min-height:44px;padding:6px 12px;background:#38302a;color:inherit;border:1px solid #c79b59;cursor:pointer;font:inherit';
        el.addEventListener('click', click);
        return el;
      };
      // Browser confirmation dialogs are blocked in embedded play. A second
      // press in the same spot must cancel, never discard a campaign.
      let pending = null, offered = null;
      const reload = button('Reload game', () => {
        if (pending !== null) { present(); return; }
        const { ready, code } = present(true);
        if (ready && code === null) window.location.reload();
      });
      const close = () => { notice.remove(); showing = false; failedImport = false; };
      const dismiss = button('Dismiss', close);
      const backup = button('Export progress', async () => {
        offered = null;
        const { code, phase } = present();
        if (code === null) return;
        // A newer request or a screen change can cancel the clipboard and
        // manual handoff without throwing. Never unlock an exit on silence.
        try { if (await exportProgress(code) !== true) return; } catch { return; }
        // Only the player can verify that they kept the manual copy.
        if (phase === 'ride' && failedImport) {
          offered = code;
          present();
        }
      });
      backup.style.background = '#efb353';
      backup.style.color = '#21170d';
      const discard = button('Discard and reload', () => {
        const expected = pending;
        const { ready, code, phase } = present();
        if (ready && expected !== null && code === expected.code && phase === expected.phase) discardAndReload();
      });
      discard.style.background = '#762b25';
      function present(ask = false) {
        // Even a completed campaign may exist only in memory. Recheck both
        // the ride and the exact campaign at the moment of the decision.
        const phase = phaseNow(), code = unsaved();
        if (phase !== 'ride' || offered !== code) offered = null;
        const stranded = phase === 'ride' && failedImport && code !== null;
        const ready = phase === 'menu' || phase === 'result' || (stranded && offered !== null);
        pending = ready && ask && code !== null ? { code, phase } : null;
        reload.textContent = pending === null ? 'Reload game' : 'Cancel';
        dismiss.hidden = pending !== null;
        backup.hidden = code === null;
        discard.hidden = pending === null;
        discard.textContent = stranded ? 'I kept my code. Leave ride and reload' : 'Discard and reload';
        if (phase === 'saving') advice.textContent = 'Dusk Knight has changed. Saving progress… Try Reload game again in a moment.';
        else if (phase === 'starting') advice.textContent = 'Dusk Knight has changed. Wait for the game to open before reloading.';
        else if (stranded) advice.textContent = pending !== null
          ? 'You will lose the active ride and its unbanked rewards. Only leave if you kept the code to import your campaign after reloading.'
          : offered !== null
            ? 'Keep your campaign code somewhere safe. If you cannot finish, choose Reload game to review leaving without this ride.'
            : 'Finish your ride if possible. If a screen will not load, choose Export progress and keep the code before reloading. It preserves your campaign, not this ride.';
        else if (!ready) advice.textContent = code === null
          ? 'Dusk Knight has changed. Use Save and Leave before reloading, then choose Resume.'
          : 'Finish your ride before reloading. Export progress keeps your campaign, not the active ride.';
        else if (pending !== null) advice.textContent = 'Discard unsaved progress? Export your campaign first and keep the code. It does not include a ride.';
        else if (phase === 'result' && code === null) advice.textContent = 'Dusk Knight has changed. Your ride has ended. Reload the game to continue.';
        else advice.textContent = code === null
          ? 'Dusk Knight has changed. Reload the game, then choose Resume for a saved ride.'
          : 'Reloading will lose unsaved progress. Export your campaign first and keep the code. It does not include a ride.';
        return { ready, code, phase };
      }
      notice.addEventListener('keydown', event => {
        event.stopPropagation();
        if (event.key === 'Escape') {
          event.preventDefault();
          if (pending === null) close();
          else { present(); reload.focus(); }
        }
      });
      present();
      notice.append(advice, reload, dismiss, backup, discard);
      document.body.append(notice);
      showing = true;
    } catch {
      // Offline or unreachable is not evidence of an update.
    } finally {
      checking = false;
    }
  };
}
