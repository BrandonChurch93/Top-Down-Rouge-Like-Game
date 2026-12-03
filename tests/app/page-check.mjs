// node tests/app/page-check.mjs [stills]
// The app's own headless check: the built page, with the game in the driven drive, opens at the three windows
// (and the sideways phone), shows every screen moment it has a layout for, and reaches a hand from the Title by
// the screens. With `stills` it keeps a still of every screen at every window under out/work/screens/.
// It reads the game through window.game (src/contracts/game.ts) and nothing inner.
import { mkdirSync, writeFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';

const stills = process.argv.includes('stills');
const only = process.argv.find((a) => a.startsWith('only='))?.slice('only='.length) ?? null;
const windows = Object.entries(config().windows).filter(([, w]) => typeof w === 'object');
ensureBuilt();
const site = await serveDist();
const { browser } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`page-check: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const out = at('out', 'work', 'screens');
if (stills) mkdirSync(out, { recursive: true });

async function still(page, name) {
  if (!stills) return;
  const url = await page.evaluate(async () => { await window.game.draw(); return document.getElementById('stage').toDataURL('image/png'); });
  writeFileSync(`${out}/${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
}

try {
  for (const [name, size] of windows) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
    const opened = await page.evaluate(async () => {
      try { await window.showcase.ready; } catch (e) { return { fault: String(e.message ?? e) }; }
      return { screen: window.game.screen(), layout: window.game.layout(), controls: window.game.controls().length };
    });
    say(!opened.fault && opened.screen.id === 'title' && opened.layout.widthPx === size.width && opened.layout.heightPx === size.height && opened.controls > 0,
      `${name}: opens on ${JSON.stringify(opened).slice(0, 260)}`);
    if (opened.fault) { await context.close(); continue; }

    // Every screen moment that has a layout, at this window, with the fixed state of its moment.
    const moments = await page.evaluate(() => window.game.moments());
    let shown = 0;
    for (const m of moments) {
      if (only !== null && !m.startsWith(only)) continue;
      const [id, moment] = m.split('/');
      const r = await page.evaluate(async ([i, mo]) => {
        try { window.game.openScreen(i, mo); await window.game.draw(); return { screen: window.game.screen(), controls: window.game.controls().length }; } catch (e) { return { fault: String(e.message ?? e) }; }
      }, [id, moment]);
      if (r.fault || r.screen.id !== id || r.screen.moment !== moment) say(false, `${name}: ${m}: ${JSON.stringify(r).slice(0, 200)}`); else shown += 1;
      await still(page, `${name}--${id}--${moment}`);
    }
    say(shown > 0, `${name}: ${shown} screen moments shown by id and moment`);

    // From the Title of a first launch to a hand, by the screens, on what the registry holds.
    const hand = await page.evaluate(async () => {
      const g = window.game;
      g.openScreen('title', 'first_ride');
      await g.draw();
      const ride = g.controls().find((c) => c.id === 'menu.title.ride');
      if (!ride || !ride.enabled) return { fault: 'The Title has no Ride that takes a press.' };
      g.pressControl('menu.title.ride');
      if (g.state() === null) return { fault: 'Ride started no run.' };
      const limit = g.handLimitSteps();
      let steps = 0;
      while (g.screen().id !== 'level_up' && steps < limit) { g.advance(60); steps += 60; }
      await g.draw();
      return { screen: g.screen(), steps, cards: g.controls().filter((c) => c.id.startsWith('card:')).length, hash: g.stateHash(), standIns: g.standIns().screens.map((s) => s.id) };
    });
    say(!hand.fault && hand.screen.id === 'level_up' && hand.cards > 0, `${name}: Title, Ride, a hand: ${JSON.stringify(hand).slice(0, 300)}`);
    await still(page, `${name}--live--hand`);
    say(faults.length === 0, `${name}: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(`page-check: ${bad === 0 ? 'all passed' : `${bad} failed`}`);
process.exit(bad === 0 ? 0 : 1);
