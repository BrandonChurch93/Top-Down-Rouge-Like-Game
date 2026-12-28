// Run directly with node: the clip and alpha checks need real Canvas2D.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { launch } from '../../../tools/browser.mjs';

const code = stripTypeScriptTypes(readFileSync('src/ui/binders/g2/erase-lance.ts', 'utf8'));
// Front fist centre; shaft and blade samples in the original, not the mask.
const samples = {
  aurochs: [345, 115, 385, 112, 478, 105],
  destrier: [334, 110, 375, 106, 459, 98],
  giant_boar: [325, 121, 375, 116, 461, 108],
  gryphon: [335, 114, 378, 109, 467, 102],
  ninth: [344, 125, 368, 123, 490, 113],
  sabre_cat: [310, 122, 354, 118, 429, 111],
  war_bear: [310, 131, 356, 126, 434, 117],
  war_wolf: [332, 117, 376, 113, 456, 106],
  wingless_drake: [362, 109, 409, 103, 479, 94],
};
const { browser } = await launch();
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: code.replace('export function', 'function') });
  for (const [id, points] of Object.entries(samples)) {
    const mount = 'mount_' + id;
    const image = readFileSync('public/assets/ui/kit/picture.' + mount + '.webp').toString('base64');
    const result = await page.evaluate(async ({ mount, image, points }) => {
      const img = new Image();
      img.src = 'data:image/webp;base64,' + image;
      await img.decode();
      const { width, height } = img;
      const ctx = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      const before = ctx.getImageData(0, 0, width, height).data;
      window.eraseLance(ctx, mount);
      const after = ctx.getImageData(0, 0, width, height).data;
      const [hand, , sx, sy, tx, ty] = points;
      const alpha = (data, x, y) => data[4 * (width * y + x) + 3];
      const preserved = before.every((byte, i) => {
        const x = (i >> 2) % width, y = Math.floor((i >> 2) / width);
        return (x >= hand + 9 && y >= 77 && y <= 147) || after[i] === byte;
      });
      return {
        preserved,
        present: [before, after].map(data => [alpha(data, sx, sy), alpha(data, tx, ty)]),
        joined: mount !== 'mount_ninth' || [408, 425].every(x => alpha(after, x, 116) === 255),
      };
    }, { mount, image, points });
    assert.ok(result.preserved && result.joined, mount);
    assert.ok(result.present[0].every(alpha => alpha > 200), mount);
    assert.deepEqual(result.present[1], [0, 0], mount);
  }
  console.log('All nine original mounts: grip preserved, lance cleared, antlers joined.');
} finally {
  await browser.close();
}
