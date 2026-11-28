#!/usr/bin/env node
// Screenshot of the live page (HUD on, real-time loop): node tools/live_shot.mjs <style> <out.png> [--size=844x390] [--dpr=1] [--click=plus|none]
import { serve, launch, parseArgs, attachConsole, extraParams } from './lib.mjs';
const args = parseArgs(process.argv.slice(2), { size: '844x390', dpr: '1', warm: '20', wait: '3000', click: 'none' });
const [style = 'A', out = 'out/live.png'] = args._;
const [W, H] = args.size.split('x').map(Number);
const { srv, url } = await serve();
const browser = await launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: +args.dpr, hasTouch: true, isMobile: W < 1000 });
const log = [];
attachConsole(page, log);
const qs = extraParams(args, ['size', 'dpr', 'warm', 'wait', 'click'], new URLSearchParams({ style, warm: args.warm }));
await page.goto(url + 'index.html?' + qs.toString());
await page.waitForFunction(() => window.__mt && window.__mt.stats, null, { timeout: 120000 });
await page.waitForTimeout(+args.wait);
if (args.click === 'plus') { await page.click('#hud .pm[data-d="100"]'); await page.click('#hud .pm[data-d="100"]'); await page.waitForTimeout(1500); }
await page.screenshot({ path: out });
const info = await page.evaluate(() => ({ url: location.search, note: !document.getElementById('note').hidden, hud: document.getElementById('hud').innerText.replace(/\n/g, ' | ') }));
console.log(JSON.stringify({ out, console: log, ...info }));
await browser.close(); srv.close();
