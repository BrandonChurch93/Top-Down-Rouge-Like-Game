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
  const title = document.querySelector('#boot svg');
  boot.stood();
  console.error(error);
  const box = document.createElement('main');
  box.style.cssText = 'position:fixed;inset:0;overflow:auto;box-sizing:border-box;padding:12vh 24px 32px;background:#000;color:#f4ecd8;text-align:center;font:18px/1.5 Georgia,serif';
  if (title) {
    title.setAttribute('aria-hidden', 'true');
    title.style.width = 'min(100%, 34rem)';
    box.append(title);
  }
  const heading = document.createElement('h1');
  heading.textContent = 'Dusk Knight couldn’t start';
  heading.style.fontSize = '1.4em';
  const help = document.createElement('p');
  help.id = 'retry-help';
  help.style.cssText = 'max-width:30em;margin:0 auto 1.5em';
  help.textContent = 'Keep the launcher’s Terminal window open and try again. If files are missing, extract the full ZIP again and run Play Dusk Knight.command. Use the same browser profile for your saves.';
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.textContent = 'Retry';
  retry.setAttribute('aria-describedby', help.id);
  retry.style.cssText = 'cursor:pointer;padding:10px 52px;border:2px solid #ffd679;border-radius:6px;background:linear-gradient(#f6ad35,#d18019);color:#1c1109;font:bold 22px Georgia,serif;outline-offset:4px';
  // A failed module import can stay failed for the document's lifetime. Reload at the same save origin.
  retry.addEventListener('click', () => window.location.reload());
  box.append(heading, help, retry);
  document.body.appendChild(box);
  retry.focus();
});
