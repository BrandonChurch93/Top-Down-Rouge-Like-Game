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
    // What the page loads: every answer of the server, its status and its bytes (the server here sends plain bytes, not packed).
    const loads = [];
    page.on('response', (res) => { loads.push(res.body().then((b) => ({ url: res.url().replace(site.url, ''), status: res.status(), bytes: b.length }), () => ({ url: res.url().replace(site.url, ''), status: res.status(), bytes: 0 }))); });
    await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
    const opened = await page.evaluate(async () => {
      try { await window.showcase.ready; } catch (e) { return { fault: String(e.message ?? e) }; }
      return { screen: window.game.screen(), layout: window.game.layout(), controls: window.game.controls().length };
    });
    say(!opened.fault && opened.screen.id === 'title' && opened.layout.widthPx === size.width && opened.layout.heightPx === size.height && opened.controls > 0,
      `${name}: opens on ${JSON.stringify(opened).slice(0, 260)}`);
    const loaded = await Promise.all(loads.splice(0));
    const missing = loaded.filter((l) => l.status >= 400);
    say(missing.length === 0, `${name}: the Title loads ${loaded.length} files, ${loaded.reduce((sum, l) => sum + l.bytes, 0)} bytes, none refused${missing.length ? ': ' + missing.map((l) => `${l.status} ${l.url}`).join(', ') : ''}`);
    if (stills) console.log(`page-check: NOTE  ${name}: the Title's files: ${loaded.map((l) => `${l.url.split('/').pop()} ${l.bytes}`).join(', ').slice(0, 900)}`);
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
    say(shown > 0 || only === 'live', `${name}: ${shown} screen moments shown by id and moment`);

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

    // The run's own screens, bound to the run (stills only): the HUD after a pick, Pause on both tabs, the
    // Leave prompt, End the run, Defeat; then Retry, the field a while in, and that run to its results.
    if (stills && (only === null || only === 'live')) {
      const walk = [
        ['hud', async (g) => { g.advance(60); g.pressControl('card:0'); g.advance(2); }],
        ['pause_build', async (g) => { g.pressControl('pause'); g.advance(2); }],
        ['pause_stats', async (g) => { g.pressControl('run.pause.tab_stats'); }],
        ['leave_prompt', async (g) => { g.pressControl('run.pause.leave'); g.advance(2); }],
        ['end_run_confirm', async (g) => { g.pressControl('run.pause.leave_end_btn'); g.advance(2); }],
        ['defeat', async (g) => { g.pressControl('run.pause.leave_end_btn'); g.advance(2); }],
        // Retry, then the field as it stands a while in (the scene of the level under the HUD).
        ['field', async (g) => { g.pressControl('run.result.retry'); for (let s = 0; s < 20 && g.screen().id !== 'level_up'; s++) g.advance(60); if (g.screen().id === 'level_up') { g.pressControl('card:0'); g.advance(2); } g.advance(600); if (g.screen().id === 'level_up') { g.pressControl('card:0'); g.advance(30); } }],
        // The same run ridden to its end by this check's plain hand (it picks the first card and does not steer): the results of the route it ends by.
        ['results', async (g) => {
          const ended = () => g.screen().id === 'victory' || g.screen().id === 'defeat';
          for (let s = 0; s < 4000 && !ended(); s++) {
            const id = g.screen().id;
            if (id === 'level_up') { g.pressControl('card:0'); g.advance(1); if (g.screen().id === 'level_up') g.advance(60); }
            else if (id === 'chest') { g.pressControl(g.screen().moment === 'chest_lands' ? 'run.chest.skip' : 'run.chest.collect'); g.advance(2); }
            else if (id === 'evolve_fuse_choice') { g.pressControl('card:0'); g.advance(2); }
            else g.advance(60);
          }
        }],
      ];
      for (const [label, move] of walk) {
        const at = await page.evaluate(async (src) => { const g = window.game; await (0, eval)(`(${src})`)(g); await g.draw(); return g.screen(); }, move.toString());
        say(at.id === label || at.moment === label || (label === 'field' && ['hud', 'boss_bar', 'boss_warning', 'level_up'].includes(at.id)) || (label === 'results' && (at.id === 'victory' || at.id === 'defeat')), `${name}: live ${label}: ${JSON.stringify(at)}`);
        if (label === 'results') {
          const end = await page.evaluate(() => { const s = window.game.state(); return { end: s.run.end, scene: window.game.standIns().scene.map((x) => x.id), modules: window.game.standIns().screens.map((x) => x.id) }; });
          console.log(`page-check: NOTE  ${name}: the run's end ${JSON.stringify(end.end)}; stand-ins of the scene [${end.scene.join(', ')}], of the app [${end.modules.join(', ')}]`);
        }
        await still(page, `${name}--live--${label}`);
      }
    }
    say(faults.length === 0, `${name}: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(`page-check: ${bad === 0 ? 'all passed' : `${bad} failed`}`);
process.exit(bad === 0 ? 0 : 1);
