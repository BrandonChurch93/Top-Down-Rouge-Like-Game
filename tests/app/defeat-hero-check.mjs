// node tests/app/defeat-hero-check.mjs
// A slow Defeat portrait must not hold the result or the menu after Retry.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null },
  plugins: [{
    name: 'defeat-hero',
    transform(code, id) {
      if (id.endsWith('/tools/local-play/player.mjs')) return code.replace('await game.ready;', 'await game.ready; window.game = game;');
    },
    transformIndexHtml: { order: 'pre', handler(html) {
      return html.replace('/src/app/main.ts', '/tools/local-play/player.mjs');
    } },
  }],
});
let browser;
try {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path });
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  let portrait, alternate;
  await page.route('**/art.defeat.knight.webp*', route => { alternate = route; });
  await page.route('**/art.defeat.knight.sword.webp*', route => {
    if (portrait) return route.continue();
    portrait = route;
  });
  await page.goto(site.resolvedUrls.local[0], { waitUntil: 'domcontentloaded' });
  await page.locator('#boot').waitFor({state:'detached'});
  await page.evaluate(() => game.pressControl('menu.title.ride'));
  await page.waitForFunction(() => game.screen().id === 'hud');
  await page.evaluate(() => {
    const { rider } = game.core.state();
    rider.reviveLeft = 0;
    rider.hp = 0;
  });
  await page.waitForFunction(() => game.screen().id === 'defeat');
  const button = await page.waitForFunction(() => {
    const enabled = id => game.controls().find(b => b.id === id && b.enabled);
    const retry = enabled('run.result.retry');
    if (!retry || !enabled('run.result.main_menu') || game.core.ui().resultsRise) return false;
    const canvas = document.getElementById('stage');
    const rect = canvas.getBoundingClientRect();
    return {
      x: rect.left + rect.width * (retry.x + retry.width / 2) / canvas.width,
      y: rect.top + rect.height * (retry.y + retry.height / 2) / canvas.height,
    };
  });
  assert(portrait && alternate, 'Both Defeat portraits should still be pending');
  await portrait.abort();
  const failed = () => game.standIns().screens.some(row => row.what.includes('art.defeat.knight.sword.webp'));
  await page.waitForFunction(failed);
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await page.waitForFunction(() => !game.standIns().screens.some(row => row.what.includes('art.defeat.knight.sword.webp')));
  const { x, y } = await button.jsonValue();
  await page.mouse.click(x, y);
  await page.waitForFunction(() => game.screen().id === 'loadout'
    && game.controls().some(b => b.id === 'menu.loadout.ride_out' && b.enabled));
  console.log('Defeat exits enabled; visible portrait recovered; Retry reached Loadout with alternate art stalled.');
} finally {
  await browser?.close();
  await site.close();
}
