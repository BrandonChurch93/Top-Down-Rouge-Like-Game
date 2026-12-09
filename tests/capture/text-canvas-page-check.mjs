// node tests/capture/text-canvas-page-check.mjs
// A text drawn on a canvas of pixi.js's pool is the picture of a fresh canvas, whatever that canvas drew
// before (src/core/text-canvas.ts; the lead's ruling of Dec 8, 2026, 5:20 AM MT: "a text drawn on a pool canvas
// after a gradient is the picture of a fresh canvas"). In a real browser.
//
// THE BROWSER OF THIS CHECK IS BEGUN BY THE CHECK ITSELF, with the words of the helper commands' software
// launch (tools/browser.mjs) and ONE word more: `--disable-accelerated-2d-canvas` (the lead's ruling of Dec 8,
// 2026, 7:05 AM MT: the word "is laid into NO launch that a stored or compared picture hangs on: it stays in
// your probe's own launch and in the launch of the red-first check"). Why the word: on a machine with no
// graphics card the browser draws a 2D canvas by its accelerated path until the page reads the canvas back,
// and in software after; the mark this check is about is the software drawing's. With the word every 2D
// canvas is drawn in software from its first text, so the first picture and the second are drawn by one
// drawing and can be compared byte for byte. The check's first line holds that its other words are the tools',
// read from the tools' file.
//
// THE POOL (a bare page that loads pixi.js and the game's own src/core/text-canvas.ts, nothing else of the
// game). One caption is drawn three times over, the way pixi.js draws its texts: a canvas is asked of the pool,
// every state pixi.js sets is set, the text is drawn, the picture is read, the canvas is given back; then the
// same canvas is asked for again and a text is filled with a gradient; then the caption once more.
//   - the sight: on a pool as pixi.js makes it, the caption's second picture is NOT its first. This line holds
//     that the check can see the fault at all; a browser that keeps no such mark makes it FAIL, and then the
//     lines below prove nothing.
//   - the cure: on a pool wrapped by `freshTextCanvases`, and on pixi.js's own pool wrapped with no pool named,
//     the caption's second picture is its first, byte for byte, and is the first picture of the plain pool.
// THE GAME (the built site, a driven ride from the Title into the first lesson, which draws its captions on
// pool canvases that are used again): the stage lays the wrap. Held by what the page does to its 2D contexts:
// after pixi.js gave a canvas back to the pool (its whole clear), no text is drawn on that context before a
// reset; and texts were drawn on canvases that had been given back, so the line is not empty.
//
// The caption's size, shadow and words are this check's own, no number of the game. The face is the game's,
// read from the kit's register by name.
// Last line: `text-canvas page-check: ALL PASS` or `text-canvas page-check: FAIL`; exit code 0 only on ALL PASS.
import { readFileSync } from 'node:fs';
import { transformWithOxc } from 'vite';
import { chromium } from 'playwright-core';
import { ensureBuilt, findBrowser, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`text-canvas page-check: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

/** The one word more than the tools' launch (see the head of this file). */
const WORD = '--disable-accelerated-2d-canvas';
/**
 * The words of the helper commands' software launch, as tools/browser.mjs lists them (FIXED_ARGS and
 * SOFTWARE_ARGS; the file gives its lists to no caller). A copy: the lines below hold it against the file.
 */
const TOOLS_WORDS = [
  '--force-device-scale-factor=1', '--force-color-profile=srgb', '--hide-scrollbars', '--disable-lcd-text', '--font-render-hinting=none',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
];
{
  const tools = readFileSync(at('tools', 'browser.mjs'), 'utf8');
  // A list of the tools' file by its name: the quoted texts between its brackets, in their order.
  const list = (name) => { const m = tools.match(new RegExp(`const ${name} = \\[([^\\]]*)\\]`)); return m ? [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) : []; };
  const theirs = [...list('FIXED_ARGS'), ...list('SOFTWARE_ARGS')].filter((w) => w !== WORD);
  say(theirs.length > 0 && JSON.stringify(theirs) === JSON.stringify(TOOLS_WORDS), `the words of this check's launch are the words of the tools' software launch, in their order (${TOOLS_WORDS.length} words; the tools' file names ${theirs.length}${JSON.stringify(theirs) === JSON.stringify(TOOLS_WORDS) ? '' : `: ${theirs.join(' ')}`}), and ${WORD} after them`);
}

ensureBuilt();
const browser = await chromium.launch({ executablePath: findBrowser().path, headless: true, args: [...TOOLS_WORDS, WORD] });
console.log(`text-canvas page-check: the browser is ${browser.version()}, begun by this check with ${WORD}`);

// ---- THE POOL ----
const register = JSON.parse(readFileSync(at('public', 'assets', 'ui', 'kit', 'register.json'), 'utf8'));
const face = register.fonts.display;
const HOME = 'http://text-canvas.check/';
// The game's own file, its types taken off by the build's own tool, as the build takes them off.
const wrap = (await transformWithOxc(readFileSync(at('src', 'core', 'text-canvas.ts'), 'utf8'), 'text-canvas.ts')).code;
const served = {
  '': ['text/html; charset=utf-8', '<!doctype html><meta charset="utf-8"><script type="importmap">{"imports":{"pixi.js":"/pixi.mjs"}}</script><body></body>'],
  'pixi.mjs': ['text/javascript; charset=utf-8', readFileSync(at('node_modules', 'pixi.js', 'dist', 'pixi.mjs'))],
  'text-canvas.js': ['text/javascript; charset=utf-8', wrap],
  face: ['font/ttf', readFileSync(at('public', 'assets', 'ui', face.file))],
};
{
  const context = await browser.newContext({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 1 });
  await context.route('**/*', (route) => {
    const url = route.request().url();
    const hit = url.startsWith(HOME) ? served[url.slice(HOME.length).split('?')[0]] : undefined;
    return hit ? route.fulfill({ status: 200, contentType: hit[0], body: hit[1] }) : route.abort();
  });
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
  await page.goto(HOME, { waitUntil: 'load' });
  const got = await page.evaluate(async (font) => {
    const { CanvasPool, CanvasPoolClass } = await import('pixi.js');
    const { freshTextCanvases } = await import('/text-canvas.js');
    const loaded = new FontFace(font.family, 'url(/face)', { weight: font.weights, ...(font.features !== undefined ? { featureSettings: font.features } : {}) });
    await loaded.load();
    document.fonts.add(loaded);
    // The check's own caption: a bold text with a soft shadow under it, asked for at this size.
    const ASK = { w: 300, h: 70 };
    const WORDS = 'A text of the check';
    const read = (c) => {
      const px = c.getImageData(0, 0, c.canvas.width, c.canvas.height).data;
      let h = 2166136261;
      let inked = 0;
      for (let i = 0; i < px.length; i++) { h ^= px[i]; h = Math.imul(h, 16777619); if ((i & 3) === 3 && px[i] !== 0) inked += 1; }
      return { sum: (h >>> 0).toString(16), inked, px };
    };
    // Every state pixi.js sets before a text (CanvasTextGenerator), set here before each drawing too, so the
    // two drawings of the caption differ in nothing a page can set.
    const state = (c, fill, shadow) => {
      c.resetTransform();
      c.textBaseline = 'alphabetic';
      c.font = `bold 48px ${font.family}, serif`;
      c.fillStyle = fill;
      c.strokeStyle = 'black';
      c.shadowColor = shadow;
      c.shadowBlur = 3;
      c.shadowOffsetX = 0;
      c.shadowOffsetY = 2;
      c.letterSpacing = '0px';
    };
    const caption = (c) => { state(c, 'black', 'rgba(0, 0, 0, 0.85)'); c.fillText(WORDS, 8, 52); };
    const gilded = (c) => {
      const g = c.createLinearGradient(0, 0, 0, ASK.h);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, '#808080');
      state(c, g, 'rgba(0,0,0,0)');
      c.fillText(WORDS, 8, 52);
    };
    const apart = (a, b) => { let n = 0; let most = 0; for (let i = 0; i < a.length; i += 4) { let d = 0; for (let k = 0; k < 4; k++) d = Math.max(d, Math.abs(a[i + k] - b[i + k])); if (d) { n += 1; most = Math.max(most, d); } } return { pixels: n, most }; };
    const thrice = (pool) => {
      let held = pool.getOptimalCanvasAndContext(ASK.w, ASK.h);
      const canvas = held.canvas;
      caption(held.context);
      const first = read(held.context);
      pool.returnCanvasAndContext(held);
      held = pool.getOptimalCanvasAndContext(ASK.w, ASK.h);
      const second = held.canvas === canvas;
      gilded(held.context);
      const gilt = read(held.context);
      pool.returnCanvasAndContext(held);
      held = pool.getOptimalCanvasAndContext(ASK.w, ASK.h);
      const third = held.canvas === canvas;
      caption(held.context);
      const again = read(held.context);
      pool.returnCanvasAndContext(held);
      return { size: [canvas.width, canvas.height], sameCanvas: second && third, first: first.sum, again: again.sum, inked: first.inked, giltInked: gilt.inked, apart: apart(first.px, again.px), px: first.px };
    };
    const plain = thrice(new CanvasPoolClass());
    const wrapped = new CanvasPoolClass();
    freshTextCanvases(wrapped);
    const fresh = thrice(wrapped);
    freshTextCanvases();
    const own = thrice(CanvasPool);
    const out = { hasReset: typeof CanvasRenderingContext2D.prototype.reset === 'function', freshToPlain: apart(plain.px, fresh.px), ownToPlain: apart(plain.px, own.px) };
    for (const [name, r] of Object.entries({ plain, fresh, own })) { const { px, ...rest } = r; out[name] = rest; }
    return out;
  }, { family: face.family, weights: face.weights, features: face.features });
  say(faults.length === 0, `the pool's page threw nothing${faults.length ? `: ${faults.join(' | ')}` : ''}`);
  say(got.hasReset, `this browser's 2D context has a reset() (${got.hasReset ? 'it has' : 'it has none: the wrap does nothing here and this check holds nothing'})`);
  for (const [name, r] of [['a pool as pixi.js makes it', got.plain], ['a pool wrapped by src/core/text-canvas.ts', got.fresh], ["pixi.js's own pool, wrapped", got.own]]) {
    say(r.sameCanvas && r.inked > 0 && r.giltInked > 0, `${name}: the three texts were drawn on ONE canvas of the pool (${r.size.join(' x ')}), and they were drawn (${r.inked} and ${r.giltInked} pixels inked)`);
  }
  say(got.plain.first !== got.plain.again, `THE SIGHT: on a pool as pixi.js makes it the caption drawn again after a gradient fill is another picture than its first (${got.plain.first} and ${got.plain.again}; ${got.plain.apart.pixels} pixels apart, by ${got.plain.apart.most} at most): this browser keeps the mark, so this check can see the fault`);
  say(got.fresh.first === got.fresh.again && got.freshToPlain.pixels === 0, `THE CURE: on a pool wrapped by src/core/text-canvas.ts the caption drawn again after a gradient fill is its first picture, byte for byte (${got.fresh.first} and ${got.fresh.again}), and that is the first picture of the plain pool (${got.plain.first}; ${got.freshToPlain.pixels} pixels apart)`);
  say(got.own.first === got.own.again && got.ownToPlain.pixels === 0, `THE CURE, with no pool named: on pixi.js's own pool the same (${got.own.first} and ${got.own.again}; ${got.ownToPlain.pixels} pixels apart from the plain pool's first)`);
  await context.close();
}

// ---- THE GAME ----
{
  const site = await serveDist();
  const STEPS = JSON.parse(readFileSync(at('src', 'data', 'settings.json'), 'utf8'))[config().simulation?.simStepSetting ?? 'sim_step_hz'].value;
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
  // What the page does to its 2D contexts, counted. pixi.js gives a canvas back to its pool with a clear of the
  // whole canvas (CanvasPool, returnCanvasAndContext); the texts are its fillText and strokeText.
  await page.addInitScript(() => {
    const P = CanvasRenderingContext2D.prototype;
    const tally = { resets: 0, givenBack: 0, textsOnUsed: 0, textsOnUsedUnreset: 0, texts: 0 };
    window.__textCanvas = tally;
    const marks = new WeakMap();
    const of = (c) => { let m = marks.get(c); if (!m) { m = { back: false, used: false }; marks.set(c, m); } return m; };
    const real = { reset: P.reset, clearRect: P.clearRect, fillText: P.fillText, strokeText: P.strokeText };
    if (typeof real.reset === 'function') P.reset = function reset() { of(this).back = false; tally.resets += 1; return real.reset.call(this); };
    P.clearRect = function clearRect(x, y, w, h) {
      if (x === 0 && y === 0 && w === this.canvas.width && h === this.canvas.height) { const m = of(this); m.back = true; m.used = true; tally.givenBack += 1; }
      return real.clearRect.call(this, x, y, w, h);
    };
    for (const word of ['fillText', 'strokeText']) {
      P[word] = function text(...a) {
        const m = of(this);
        tally.texts += 1;
        if (m.used) tally.textsOnUsed += 1;
        if (m.back) tally.textsOnUsedUnreset += 1;
        return real[word].apply(this, a);
      };
    }
  });
  await page.goto(`${site.url}?mode=capture&window=wide&scene=game`);
  const tally = await page.evaluate(async (steps) => {
    await window.showcase.ready;
    const g = window.game;
    g.openScreen('title', 'first_ride');
    await g.draw();
    g.pressControl('menu.title.ride');
    g.advance(steps);
    await g.draw();
    return window.__textCanvas;
  }, STEPS);
  say(faults.length === 0, `the game's page threw nothing${faults.length ? `: ${faults.join(' | ')}` : ''}`);
  say(tally.givenBack > 0 && tally.textsOnUsed > 0, `the game: on the ride from the Title into the first lesson pixi.js gave canvases back to its pool (${tally.givenBack} times) and drew on them again (${tally.textsOnUsed} of ${tally.texts} text calls were on a canvas that had been given back)`);
  say(tally.resets > 0 && tally.textsOnUsedUnreset === 0, `the game: THE STAGE LAYS THE WRAP: no text was drawn on a context between its giving back and a reset (${tally.textsOnUsedUnreset} text calls; ${tally.resets} resets)`);
  await context.close();
  await site.close();
}

await browser.close();
console.log(`text-canvas page-check: ${bad === 0 ? 'ALL PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
