// The normal clock and browser save, without review, replay or capture entry points.
import config from 'virtual:showcase-config';
import { bootPage, watchBoot } from '../../src/app/boot-mark';

const boot = watchBoot(bootPage());
document.documentElement.dataset.mode = 'live';
async function play() {
  await boot.first();
  const { createAppGame } = await import('../../src/app/game');
  const { createSaves, pageStore, pageTabs, webDoor } = await import('../../src/app/save/index');
  const tabs = pageTabs(config.slug);
  const saves = createSaves({ door: webDoor(pageStore, config.slug + '.'), ...(tabs ? { tabs } : {}) });
  await saves.open();
  const game = createAppGame({ canvas: document.getElementById('stage'), drive: 'clock' }, saves);
  await game.ready;
}
play().then(boot.stood, error => {
  boot.stood();
  const box = document.createElement('pre');
  box.id = 'fault';
  box.textContent = 'Dusk Knight could not start.\n\n' + error.message;
  document.body.appendChild(box);
});
