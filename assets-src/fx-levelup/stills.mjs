// A PROBE, committed nowhere: stills of the built page (interface on) at the steps named, with the state's view and knight beside each.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const TREE = process.cwd();
const { launch, serveDist, pngBytes } = await import(resolve(TREE, 'tools/browser.mjs'));
const { call, openGamePage, windowsAsked } = await import(resolve(TREE, 'tools/lib/game-page.mjs'));
const [name, file, stepsArg, outDir] = process.argv.slice(2);
const steps = stepsArg.split(',').map(Number).sort((a, b) => a - b);
const site = await serveDist(resolve(TREE, 'dist'));
const { browser } = await launch({});
try {
  const [win] = windowsAsked([name]);
  const o = await openGamePage(browser, site.url, win, { needs: ['loadReplay', 'toTick', 'layout', 'run', 'gamePng', 'renderGame', 'gameState'] });
  await call(o.page, 'loadReplay', JSON.parse(readFileSync(file, 'utf8')));
  mkdirSync(outDir, { recursive: true });
  for (const t of steps) {
    await call(o.page, 'toTick', t);
    const A = pngBytes(await call(o.page, 'gamePng', {}));
    const B = pngBytes(await call(o.page, 'gamePng', {})); writeFileSync(`${outDir}/${name}-${t}.field.png`, pngBytes(await call(o.page, 'gamePng', { interface: false })));
    const st = await o.page.evaluate(() => { const s = window.showcase.gameState(); return { tick: s.clock.tick, held: s.clock.held, view: s.view, rider: { x: s.rider.pos.x, y: s.rider.pos.y, facing: s.rider.facing }, xp: s.xp, enemies: s.enemies.length, run: window.showcase.run() }; });
    writeFileSync(`${outDir}/${name}-${t}.png`, A);
    writeFileSync(`${outDir}/${name}-${t}.json`, JSON.stringify({ window: name, width: win.width, height: win.height, step: t, sameTwice: Buffer.compare(A, B) === 0, bytes: A.length, ...st, faults: o.faults }));
    console.log(`${name} ${t}: ${A.length} B, twice the same ${Buffer.compare(A, B) === 0}, tick ${st.tick}, held ${st.held}, level ${st.xp?.level}, faults ${o.faults.length}`);
  }
  await o.close();
} finally { await browser.close(); await site.close(); }
