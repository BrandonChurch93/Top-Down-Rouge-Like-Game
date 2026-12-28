// node tests/ui/binders/starter-bow-check.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { transformWithOxc } from 'vite';
import { launch } from '../../../tools/browser.mjs';

const file = 'src/ui/binders/g2/starter-bow.ts';
const { code } = await transformWithOxc(readFileSync(file, 'utf8'), file);
const image = path => 'data:image/webp;base64,' + readFileSync('public/assets/' + path + '.webp').toString('base64');
const { browser } = await launch();
try {
  const page = await browser.newPage();
  const moduleUrl = 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
  for (const [mount, x, y] of [['mount_gryphon', 335, 114], ['mount_war_bear', 310, 131], ['mount_wingless_drake', 362, 109]]) {
    const result = await page.evaluate(async ([url, mount, x, y, body, item]) => {
      const { starterBow } = await import(url);
      const painting = new Image(), bow = new Image();
      painting.src = body;
      bow.src = item;
      await Promise.all([painting.decode(), bow.decode()]);
      const canvas = document.createElement('canvas');
      canvas.width = painting.width;
      canvas.height = painting.height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(painting, 0, 0);
      const hand = () => [...ctx.getImageData(x - 4, y - 4, 8, 8).data];
      const before = hand();
      starterBow(ctx, mount, bow);
      const visible = hand().every((v, i) => v === before[i]);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      starterBow(ctx, mount, bow);
      const ink = (dx, dy, w) => ctx.getImageData(x + dx, y + dy, w, 3).data.some((v, i) => i % 4 === 3 && v > 180);
      return { visible, restored: ctx.getTransform().isIdentity,
        collars: ink(-8, -13, 16) && ink(-8, 10, 16),
        limbs: ink(-25, -80, 50) && ink(-45, 80, 50) };
    }, [moduleUrl, mount, x, y, image('ui/kit/picture.' + mount), image('items/longbow')]);
    assert.deepEqual(result, { visible: true, restored: true, collars: true, limbs: true }, mount);
  }
} finally {
  await browser.close();
}
