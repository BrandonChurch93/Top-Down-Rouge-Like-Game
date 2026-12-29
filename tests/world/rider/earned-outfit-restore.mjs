// node tests/world/rider/earned-outfit-restore.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { findBrowser } from '../../../tools/browser.mjs';

const site = await createServer({ server: { host: '127.0.0.1', watch: null } });
let browser;
try {
  await site.listen();
  browser = await chromium.launch({ executablePath: findBrowser().path });
  const page = await browser.newPage();
  const url = site.resolvedUrls.local[0];
  await page.route(url, route => route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }));
  await page.goto(url);
  const changed = await page.evaluate(async () => {
    const { install, frame, SHARED } = await import('/src/world/index.ts');
    const { RiderOutfit } = await import('/src/world/rider/outfit.ts');
    const { preparePlate } = await import('/src/world/rider/plates.ts');
    const door = install('/assets/', [SHARED]);
    if (!await door.common()) throw Error(door.faults().join('; '));
    const look = { Armour: 'armour_raven_knight', Dyes: 'dye_fire', 'Horse Cloth': 'horse_cloth_pine_leaves' };
    await preparePlate(look.Armour);
    const live = new RiderOutfit(), returned = new RiderOutfit(), bare = new RiderOutfit();
    live.wear(look);
    returned.wear(look);
    const pixels = texture => {
      const canvas = texture.source.resource;
      return canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    };
    return ['rider/knight-greatsword', 'ride-mount_giant_boar/halt-1'].map(name => {
      const original = pixels(bare.frame(name, null));
      const dressed = pixels(live.frame(name, frame(name)));
      const kept = pixels(returned.frame(name, null));
      if (!dressed.some((value, i) => value !== original[i])) throw Error('No visible outfit: ' + name);
      if (kept.length !== dressed.length) throw Error('Changed crop: ' + name);
      return kept.filter((value, i) => value !== dressed[i]).length;
    });
  });
  assert.deepEqual(changed, [0, 0], 'retained rider and mount should match their equipped cuts');
} finally {
  await browser?.close();
  await site.close();
}
