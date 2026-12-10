// The stills of the Level Up clip: the built page (interface on) at every step from `pre` steps before the level is earned (step L, the last
// before the hand) to L, then the first `post` steps after the ride's own choice at which the game's clock runs again. At L the field without
// the interface and the state's view and knight are saved too, as stills.mjs saves them (sheet.py, Ground, reads the three).
// Run from a built tree: node <this file> <wide|phoneUpright> <ride json> <L> <pre> <post> <out dir>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const TREE = process.cwd();
const { launch, serveDist, pngBytes } = await import(resolve(TREE, 'tools/browser.mjs'));
const { call, openGamePage, windowsAsked } = await import(resolve(TREE, 'tools/lib/game-page.mjs'));
const [name, file, lArg, preArg, postArg, outDir] = process.argv.slice(2);
const L = Number(lArg), pre = Number(preArg), post = Number(postArg);
const site = await serveDist(resolve(TREE, 'dist'));
const { browser } = await launch({});
try {
  const [win] = windowsAsked([name]);
  const o = await openGamePage(browser, site.url, win, { needs: ['loadReplay', 'toTick', 'layout', 'run', 'gamePng', 'renderGame', 'gameState'] });
  await call(o.page, 'loadReplay', JSON.parse(readFileSync(file, 'utf8')));
  mkdirSync(outDir, { recursive: true });
  const facts = () => o.page.evaluate(() => { const s = window.showcase.gameState(); return { tick: s.clock.tick, held: s.clock.held, view: s.view, rider: { x: s.rider.pos.x, y: s.rider.pos.y, facing: s.rider.facing }, xp: s.xp, enemies: s.enemies.length, run: window.showcase.run() }; });
  const frames = [];
  for (let t = L - pre; t <= L; t++) {
    await call(o.page, 'toTick', t);
    const A = pngBytes(await call(o.page, 'gamePng', {}));
    const st = await facts();
    writeFileSync(`${outDir}/${name}-${t}.png`, A);
    frames.push({ step: t, tick: st.tick, held: st.held, level: st.xp?.level, part: 'before' });
    if (t === L) {
      const B = pngBytes(await call(o.page, 'gamePng', {}));
      writeFileSync(`${outDir}/${name}-${t}.field.png`, pngBytes(await call(o.page, 'gamePng', { interface: false })));
      writeFileSync(`${outDir}/${name}-${t}.json`, JSON.stringify({ window: name, width: win.width, height: win.height, step: t, sameTwice: Buffer.compare(A, B) === 0, bytes: A.length, ...st, faults: o.faults }));
    }
  }
  const heldSteps = [];
  let got = 0, lastTick = frames.at(-1).tick;
  for (let t = L + 1; got < post && t < L + 1200; t++) {
    await call(o.page, 'toTick', t);
    const st = await facts();
    if (st.tick === lastTick) { heldSteps.push({ step: t, tick: st.tick, held: st.held, level: st.xp?.level }); continue; }
    lastTick = st.tick;
    writeFileSync(`${outDir}/${name}-${t}.png`, pngBytes(await call(o.page, 'gamePng', {})));
    frames.push({ step: t, tick: st.tick, held: st.held, level: st.xp?.level, part: 'after' });
    got++;
  }
  writeFileSync(`${outDir}/${name}-clip.json`, JSON.stringify({ window: name, width: win.width, height: win.height, ride: file, L, pre, post, frames, heldSteps, faults: o.faults }));
  console.log(`${name}: ${frames.length} frames; steps the clock stood after L: ${heldSteps.length} (${[...new Set(heldSteps.map((h) => h.held))].join(', ')}); the first step after: ${frames.find((f) => f.part === 'after')?.step}; faults ${o.faults.length}`);
  await o.close();
} finally { await browser.close(); await site.close(); }
