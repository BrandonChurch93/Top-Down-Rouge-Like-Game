// The normal clock and browser save, without review, replay or capture entry points.
import config from 'virtual:showcase-config';
import { bootPage, watchBoot } from '../../src/app/boot-mark';
import { screenRequests } from './screen-requests.mjs';
import { cueDrop } from './player-cues.mjs';
import { playerUpdate, updatePhase } from './player-update.mjs';

let game, saves;
// Best effort only: embedded browsers can suppress the native dialog. The
// in-game storage warning, export and update confirmation stay independent.
function protectProgress(event) {
  // Explicit saves and purchases may still be in flight while storage is healthy.
  // Don't prompt for routine ride checkpoints or a completed Save and Leave.
  const status = saves.status();
  const atRisk = status === 'cannotSave' ? saves.hasRun() || saves.hasPendingWrites()
    : status === 'saved' && (saves.hasPendingWrites('campaign') || game?.core.leavePending());
  if (!atRisk && saves.temporaryExport() === null) return;
  event.preventDefault();
  event.returnValue = true;
}

function discardAndReload() {
  // The update menu already confirmed this exact campaign. Re-arm if
  // navigation is refused and the page remains open.
  window.removeEventListener('beforeunload', protectProgress);
  try { window.location.reload(); }
  finally { setTimeout(() => window.addEventListener('beforeunload', protectProgress), 0); }
}

const checkUpdate = playerUpdate(document.getElementById('boot')?.dataset.list, () => updatePhase(game?.core.state(), saves),
  () => saves?.temporaryExport() ?? (saves?.status() === 'cannotSave' ? saves.exportCode() : null),
  code => game.core.onExport?.(code), discardAndReload);
window.__duskScreen = screenRequests(checkUpdate);
const boot = watchBoot(bootPage());
document.documentElement.dataset.mode = 'live';

async function play() {
  // Vite preloads this import's dependencies together on loopback. The
  // paced web queue would put the largest script last behind three batches.
  const { createAppGame } = await import('../../src/app/game');
  const { createSaves, pageStore, pageTabs, webDoor } = await import('../../src/app/save/index');
  const tabs = pageTabs(config.slug);
  saves = createSaves({ door: webDoor(pageStore, config.slug + '.'), ...(tabs ? { tabs } : {}) });
  await saves.open();
  window.addEventListener('beforeunload', protectProgress);
  game = createAppGame({ canvas: document.getElementById('stage'), drive: 'clock' }, saves,
    { rideScreens: window.__duskScreen.ride, cueDrop });
  await game.ready;
  window.addEventListener('focus', checkUpdate);
  window.addEventListener('vite:preloadError', checkUpdate);
}
play().then(boot.stood, error => {
  console.error(error);
  window.showRetry();
  boot.stood();
});
