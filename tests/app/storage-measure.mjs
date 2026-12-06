// node tests/app/storage-measure.mjs
// A MEASURE, not a test (the lead's row of Dec 6, 2026, 3:48 AM MT, STORAGE): what the built page does by the
// clock (mode=live, a visitor's page) when the browser refuses its storage, three ways:
//   frame:   the page inside a real sandboxed frame without `allow-same-origin` (an opaque origin, as a host's
//            frame can be): window.localStorage throws SecurityError, the Lock API refuses;
//   getter:  window.localStorage throws SecurityError (the page's own top frame);
//   methods: window.localStorage answers a store whose every call and whose `length` throw SecurityError.
// It judges nothing: it prints lines that begin `storage-measure:`.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';

/** The measure's own patience, in ms: no number of the game. */
const [TITLE_MS, RIDE_MS] = [60000, 60000];
ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
console.log(`storage-measure: drawing with ${drawing}`);

try {
  for (const way of ['frame', 'getter', 'methods']) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    const said = [];
    page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text().slice(0, 160)}`); });
    let where = page;
    if (way === 'frame') {
      // The frame's origin is opaque: its module scripts and its fetches ask across origins, so the answers carry the header a host gives.
      await page.route('**/*', async (route) => {
        if (route.request().url().endsWith('/__frame.html')) {
          await route.fulfill({ contentType: 'text/html', body: '<!doctype html><body style="margin:0"><iframe sandbox="allow-scripts" src="/index.html?mode=live" style="width:100vw;height:100vh;border:0"></iframe></body>' });
          return;
        }
        try {
          const res = await route.fetch();
          await route.fulfill({ response: res, headers: { ...res.headers(), 'access-control-allow-origin': '*' } });
        } catch { await route.abort().catch(() => undefined); }
      });
      await page.goto(`${site.url}__frame.html`.replace(/([^:])\/\//, '$1/'));
      await page.waitForTimeout(500);
      where = page.frames().find((f) => f !== page.mainFrame()) ?? page;
    } else {
      await page.addInitScript((kind) => {
        const refuse = () => { throw new DOMException('The operation is insecure.', 'SecurityError'); };
        if (kind === 'getter') Object.defineProperty(window, 'localStorage', { configurable: true, get: refuse });
        else {
          for (const call of ['getItem', 'setItem', 'removeItem', 'key', 'clear']) Storage.prototype[call] = refuse;
          Object.defineProperty(Storage.prototype, 'length', { configurable: true, get: refuse });
        }
      }, way);
      await page.goto(`${site.url}?mode=live`);
    }
    const run = (fn, arg) => where.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
    const until = (fn, ms) => where.waitForFunction(fn, null, { timeout: ms }).then(() => true, () => false);
    const browserSays = await run(async () => {
      const out = {};
      try { out.length = window.localStorage.length; } catch (e) { out.length = `${e.name}`; }
      try { await navigator.locks.request('storage-measure', { ifAvailable: true }, () => undefined); out.locks = 'given'; } catch (e) { out.locks = `${e.name}`; }
      out.origin = window.origin;
      return out;
    });
    const up = await until(() => window.game !== undefined && window.game.screen().id === 'title' && window.game.controls().length > 0, TITLE_MS);
    await page.waitForTimeout(1500);
    const title = await run(() => {
      const g = window.game;
      if (g === undefined) return { fault: 'no window.game' };
      const controls = g.controls();
      return { at: g.screen(), laid: g.laid(), ride: controls.find((c) => c.id === 'menu.title.ride')?.enabled ?? null, save: controls.filter((c) => c.id.startsWith('menu.save.')).map((c) => `${c.id}${c.enabled ? '' : ' (off)'}`), enabled: controls.filter((c) => c.enabled).map((c) => c.id).slice(0, 12) };
    });
    console.log(`storage-measure: ${way}: the browser says ${JSON.stringify(browserSays)}; the Title up ${up}: ${JSON.stringify(title).slice(0, 700)}`);
    if (up && way !== 'frame') await page.screenshot({ path: `out/work/chase/storage--${way}--title.png` }).catch(() => undefined);
    if (up && way === 'frame') await page.screenshot({ path: 'out/work/chase/storage--frame--title.png' }).catch(() => undefined);
    const took = await run(() => window.game === undefined ? null : window.game.pressControl('menu.title.ride'));
    const riding = await until(() => window.game !== undefined && window.game.state() !== null && window.game.state().clock.tick > 0, RIDE_MS);
    const ride = await run(() => ({ at: window.game.screen(), tick: window.game.state()?.clock.tick ?? null }));
    console.log(`storage-measure: ${way}: RIDE pressed ${JSON.stringify(took)}, a ride runs ${riding}: ${JSON.stringify(ride).slice(0, 300)}; page faults ${faults.length}${faults.length ? ': ' + faults.slice(0, 3).join(' | ') : ''}; the console's errors and warnings ${said.length}${said.length ? ': ' + said.slice(0, 4).join(' | ') : ''}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
