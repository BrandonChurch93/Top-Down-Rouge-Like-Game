// node tests/app/title-preview-check.mjs
// One disposable portrait profile. Withhold the full-size painting and lettering.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../tools/browser.mjs';

const site = await createServer({
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  server: { host: '127.0.0.1', watch: null, hmr: false },
  plugins: [{
    name: 'title-preview-check',
    transform(code, id) {
      if (id.endsWith('/tools/local-play/player.mjs')) return code.replace('await game.ready;',
        "await game.ready; window.game = game; window.kit = (await import('../../src/ui/paint')).committedKit();");
    },
    transformIndexHtml: { order: 'pre', handler: html => html.replace('/src/app/main.ts', '/tools/local-play/player.mjs') },
  }],
});
let browser;
try {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path });
  const page = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 393, height: 852 } });
  const ground = 'assets/ui/kit/art.title.upright_phone.webp';
  const lettering = 'assets/ui/kit/art.title.lettering.upright_phone.webp';
  const held = [];
  await page.route(/\/art\.title\.(?:lettering\.)?upright_phone\.webp/, route => held.push(route));
  const release = () => Promise.all(held.splice(0).map(route => route.continue()));
  const button = async id => {
    await page.waitForFunction(id => window.game?.controls().some(c => c.id === id && c.enabled), id);
    return page.evaluate(id => {
      const c = game.controls().find(b => b.id === id && b.enabled);
      const canvas = document.querySelector('#stage');
      const rect = canvas.getBoundingClientRect();
      return [rect.x + (c.x + c.width / 2) * rect.width / canvas.width,
        rect.y + (c.y + c.height / 2) * rect.height / canvas.height];
    }, id);
  };
  const open = async id => {
    await page.goto(site.resolvedUrls.local[0], { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.kit && !document.getElementById('boot'));
    const point = await button(id);
    if (process.env.TITLE_PROOF) await page.screenshot({ path: `${process.env.TITLE_PROOF}/${id}.jpg` });
    assert.equal(held.length, 2, 'one request per layer, no timeout or duplicate');
    assert.deepEqual(await page.evaluate(address => {
      const t = kit.texture(address);
      return [t?.width, t?.height, kit.texture('assets/ui/kit/art.title.lettering.upright_phone.webp')?.width,
        game.laid(), !document.getElementById('boot')];
    }, ground), [133, 288, 384, id.endsWith('ride') ? 'title/first_ride' : 'title/returning_main', true]);
    return point;
  };

  await page.touchscreen.tap(...await open('menu.title.ride'));
  await page.waitForFunction(() => game.core.state()?.clock.tick > 0);
  assert.equal(held.length, 2, 'starting the ride must not wait for the painting or lettering');
  await release();
  await page.goto('about:blank');
  const resume = await open('menu.title.resume');
  await release();
  await page.waitForFunction(address => kit.texture(address)?.width === 992, lettering);
  await page.waitForFunction(address => kit.texture(address)?.height === 2048, ground);
  assert.deepEqual(await button('menu.title.resume'), resume, 'the full painting must not move the control');
  await page.touchscreen.tap(...resume);
  await page.touchscreen.tap(...await button('run.pause.resume'));
  await page.waitForFunction(() => game.core.state()?.clock.tick > 0 && game.core.screen().id !== 'pause');
  assert.equal(await page.evaluate(() => game.core.state().meta.start.level), 'LA1.1');
  assert.equal(held.length, 0);
  console.log('Portrait Ride under held ground, full painting restored, saved LA1.1 resumed.');
} finally {
  await browser?.close();
  await site.close();
}
