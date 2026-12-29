// node tests/world/rider/base-restore-check.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../../tools/browser.mjs';

const site = await createServer({ server: { host: '127.0.0.1', watch: null } });
let browser;
try {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path, args: ['--enable-unsafe-swiftshader'] });
  const page = await browser.newPage();
  await page.goto(site.resolvedUrls.local[0] + '?mode=capture&window=wide&scene=game');
  const bodies = await page.evaluate(async () => {
    await showcase.ready;
    game.core.rideAt('LA1.1', false);
    await game.draw();
    const { frame, frameInfo } = await import('/src/world/index.ts');
    const { riderPainter } = await import('/src/world/rider/index.ts');
    const { RiderOutfit } = await import('/src/world/rider/outfit.ts');
    const outfit = new RiderOutfit();
    const slot = frameInfo('rider/knight').sheet;
    const paint = riderPainter(name => frameInfo(name)?.sheet === slot ? null : frameInfo(name));
    const result = [];
    for (const facing of [-1, 1]) {
      paint({ kind: 'rider', id: 0, x: 3, y: 4, facing, speed: 5, flags: 0, look: '', form: '',
        mountId: 'mount_destrier', starterId: 'knight_lance', lanceAngle: 0 }, {
        now: 60,
        picture(name, x, y, width, height, rot, tint, alpha) {
          if (!name.startsWith('mount-destrier/horse-') && name !== 'rider/knight') return;
          const live = frame(name);
          const saved = outfit.frame(name, null);
          const canvas = saved.source.resource;
          const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
          if (height > 0 && alpha > 0 && Math.abs(Math.abs(width) - frameInfo(name).wL) < .01 &&
              pixels.some((v, i) => i % 4 === 3 && v > 128) && outfit.frame(name, live) === live) {
            result.push([name.split('/')[0], Math.sign(width)]);
          }
        },
      });
    }
    return result;
  });
  assert.deepEqual(bodies, [['mount-destrier', -1], ['rider', -1], ['mount-destrier', 1], ['rider', 1]]);
} finally {
  await browser?.close();
  await site.close();
}
