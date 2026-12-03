// Copies of pictures at a smaller size, made by the machine's own headless browser (no package is
// added for it). Used by npm run status (the stills of a status) and npm run review (the page's pictures).
import { launch } from './browser.mjs';

const MIME = { png: 'image/png', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' };

/** A scaler that lives as long as the command: scale(bytes, type, width, height, as, quality) gives the new bytes. */
export async function openScaler() {
  const { browser, version } = await launch();
  const context = await browser.newContext({ viewport: { width: 64, height: 64 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.setContent('<!doctype html><canvas id="c"></canvas>');
  return {
    browser: version,
    /**
     * @param {Buffer} bytes @param {string} type png, jpeg, webp or gif (tools/hostcheck.mjs, imageSize)
     * @param {number} width @param {number} height the size of the copy
     * @param {'png' | 'webp' | 'jpeg'} as @param {number} [quality] 0 to 1, for webp and jpeg
     */
    async scale(bytes, type, width, height, as = 'png', quality = 0.82) {
      const url = await page.evaluate(async ({ b64, mime, w, h, out, q }) => {
        const img = new Image();
        img.src = `data:${mime};base64,${b64}`;
        await img.decode();
        const c = /** @type {HTMLCanvasElement} */ (document.getElementById('c'));
        c.width = w;
        c.height = h;
        const g = c.getContext('2d');
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.clearRect(0, 0, w, h);
        g.drawImage(img, 0, 0, w, h);
        return c.toDataURL(out, q);
      }, { b64: bytes.toString('base64'), mime: MIME[type], w: width, h: height, out: MIME[as], q: quality });
      const head = `data:${MIME[as]};base64,`;
      if (!url.startsWith(head)) throw new Error(`the browser did not give a ${as} picture`);
      return Buffer.from(url.slice(head.length), 'base64');
    },
    async close() {
      await context.close();
      await browser.close();
    },
  };
}
