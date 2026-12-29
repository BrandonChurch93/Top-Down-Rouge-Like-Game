// The normal clock and browser save, without review, replay or capture entry points.
import config from 'virtual:showcase-config';
import { bootPage, watchBoot } from '../../src/app/boot-mark';
import { screenRequests } from './screen-requests.mjs';

window.__duskScreen = screenRequests();
const boot = watchBoot(bootPage());
document.documentElement.dataset.mode = 'live';

// Compare the hashed game asset, not the launcher's copy ID (which also
// changes when the same build moves). A warmed Resume can stay entirely
// in memory, so returning from Terminal may never cause a failed import.
const gameFile = text => text?.match(/"assets\/game-[\w-]+\.js":/)?.[0];
const original = gameFile(document.getElementById('boot')?.dataset.list);
let checking = false;
async function checkUpdate() {
  if (checking) return;
  checking = true;
  try {
    const page = await fetch('./index.html', { cache: 'no-store', redirect: 'error' });
    if (!page.ok || !page.headers.has('X-Dusk-Knight-Copy')) return;
    const current = gameFile(await page.text());
    if (!current || current === original) return;
    window.removeEventListener('focus', checkUpdate);
    window.removeEventListener('vite:preloadError', checkUpdate);
    const notice = document.createElement('aside');
    notice.style.cssText = 'position:fixed;top:1rem;left:50%;transform:translateX(-50%);box-sizing:border-box;width:min(40rem,94vw);padding:1rem;background:#17120b;color:#f4ecd8;border:1px solid #f6ad35;font:17px/1.4 Georgia,serif';
    const advice = document.createElement('span');
    advice.setAttribute('role', 'alert');
    advice.textContent = 'The launcher is running a different copy of Dusk Knight. Save and Leave any active ride first. Close duplicate game tabs, then press Command-R here and choose Resume for a saved ride.';
    const dismiss = document.createElement('button');
    dismiss.textContent = 'Dismiss';
    dismiss.style.cssText = 'float:right;margin:0 0 0.5em 1em;padding:6px 12px;background:#f6ad35;color:#17120b;border:0;cursor:pointer;font:inherit';
    dismiss.addEventListener('click', () => notice.remove());
    notice.append(dismiss, advice);
    document.body.append(notice);
  } catch {
    // An unreachable launcher is not evidence of an update.
  } finally {
    checking = false;
  }
}

async function play() {
  // Vite preloads this import's dependencies together on loopback. The
  // paced web queue would put the largest script last behind three batches.
  const { createAppGame } = await import('../../src/app/game');
  const { createSaves, pageStore, pageTabs, webDoor } = await import('../../src/app/save/index');
  const tabs = pageTabs(config.slug);
  const saves = createSaves({ door: webDoor(pageStore, config.slug + '.'), ...(tabs ? { tabs } : {}) });
  await saves.open();
  const game = createAppGame({ canvas: document.getElementById('stage'), drive: 'clock' }, saves);
  await game.ready;
  if (original) {
    window.addEventListener('focus', checkUpdate);
    window.addEventListener('vite:preloadError', checkUpdate);
  }
}
play().then(boot.stood, error => {
  console.error(error);
  window.showRetry();
  boot.stood();
});
