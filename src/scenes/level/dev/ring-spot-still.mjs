// The faint ring of a boss's warning near a solid prop, with the camera's aim marked, from the dev page
// (kit/addenda/007-a-ring-and-the-solids.md, rules 2 and 6):
//   node src/scenes/level/dev/ring-spot-still.mjs            rides of the real rules by the dev rider (ride.ts), one a
//                                                            seed, to the first boss's warning; every tick of the
//                                                            warning is read (what the state holds of the ring, the
//                                                            knight, the view and the solids at the wall), and where
//                                                            the ring would lock off the knight the seed is ridden
//                                                            again and a still is made of up to three ticks:
//                                                            `rest`, the tick the ring would lock farthest off the
//                                                            knight among those where the shown ring is no farther
//                                                            from the would-be spot than the knight's longest step
//                                                            of the warning (the shown spot is a tick behind him);
//                                                            `behind`, the tick the shown ring is farthest from the
//                                                            spot it glides to; `last`, the warning's last tick
// A tick is named by its count after the warning's first tick (+1 is the first one read).
//   --seeds 1,2,3 (1 to 8 where none is given)               --windows wide,ipad (wide where none is given)
//   --hud                                                    the run is started with the top HUD strip's share of the
//                                                            window as the screens compose it (src/ui/hud-top.ts), as
//                                                            the app starts it, and the scene with the window's pixels
//                                                            of a point (src/scenes/test/plan-values.json): the rules'
//                                                            camera then shows a ring's middle at the middle of what
//                                                            the strip leaves clear (work/CAMERA.md, rule 4), so the
//                                                            view's middle stands above the shown ring's by half the
//                                                            strip. Without it no strip is told and a point is a pixel
//                                                            (the stills of SCENE 24); its files carry `-hud`
// The marks on a still are this script's own, laid over the picture after it is drawn; nothing of them is
// in the game:
//   a black slanted cross, white rimmed   the middle of the ring as it is shown (BossFight.ringShown as the scene
//                                         reads it: by the contract the camera's aim is this spot)
//   a white upright cross, black rimmed   the middle of the rules' view: where the camera stands on this tick
//                                         (the middle of the picture)
//   a white square, black rimmed          round the spot the wall would lock on at this tick (BossRing.x, y); it is
//                                         wider than the crosses, so that it frames them where the three are one
//   a white ring, black rimmed            round the middle of each solid prop that makes a pocket at the wall of a
//                                         ring round the knight (the wall would cross it, or its edge would be
//                                         inside and nearer the wall than way_out_clear_L): what the ring slides off
// The marks are laid for a picture with no shake. Where the scene shook the picture of a stilled tick, the
// picture is moved by that shake and the marks are not: the still's line and FACTS.json give the shake.
// The ride is this script's own, on the tree it is run from; no committed replay is read.
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The browser is the machine's own Chromium through playwright-core, headless, as tools/still.mjs has it.
// The stills go to out/work/scene/ring-spot/ (git ignores it), with FACTS.json: each file's sha256 and the facts.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills (the script reads no picture). Kept as a word of its own: tests/scenes/level/standins.test.ts
// lets only still.mjs name a picture file outright.
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`ring spot: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const hud = Boolean(a.hud);
const plan = JSON.parse(readFileSync(at('src/scenes/test/plan-values.json'), 'utf8'));
const seeds = typeof a.seeds === 'string' ? a.seeds.split(',').map(Number) : [1, 2, 3, 4, 5, 6, 7, 8];
const settings = JSON.parse(readFileSync(at('src/data/settings.json'), 'utf8'));
const number = (key) => { const v = settings[key]?.value; if (typeof v !== 'number') throw new Error(`src/data/settings.json has no number "${key}"`); return v; };
const tickS = 1 / number('sim_step_hz');
const easeTicks = Math.round(number('boss_camera_ease_s') * number('sim_step_hz'));
const OUT = 'out/work/scene/ring-spot';
const PAGE = '/src/scenes/level/dev/index.html';

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/scenes/level/dev/index.html'] },
  cacheDir: at('out/work/scene/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const facts = [];
const round = (v) => Number(v.toFixed(3));

try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    for (const seed of seeds) {
      const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const outside = [];
      const errors = [];
      // Nothing is asked of another site: a request that is not to this server is refused and counted.
      await page.route('**/*', (route) => {
        const url = route.request().url();
        if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
        outside.push(url);
        return route.abort();
      });
      page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      await page.goto(base + PAGE);
      await page.waitForFunction(() => Boolean(window.sceneDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the dev page did not start: ${errors.join(' | ') || 'no error was given'}`); });
      // The strip's share of the window and the pixels of a point, as the app has them (--hud); else none and one.
      const share = hud ? await page.evaluate(() => window.sceneDev.composedHudShare()) : 0;
      const pxPerPt = hud ? plan.windows[name].deviceScale : 1;
      // The first ride: every tick of the warning read, none drawn for the still.
      const ticks = await page.evaluate(([s, step, h, d]) => {
        const dev = window.sceneDev;
        dev.startRun('computer', s, h);
        dev.pointScale(d);
        const rows = [];
        let ride = dev.rideTo('bossWarning', step);
        for (;;) {
          const spot = dev.ringSpot();
          if (ride.end !== 'reached' || !spot || spot.locked) return { end: ride.end, rows, lockedAt: spot ? spot.tick : -1 };
          rows.push(spot);
          ride = dev.rideTo('bossWarning', step);
        }
      }, [seed, tickS, share, pxPerPt]);
      const rows = ticks.rows;
      if (rows.length === 0 || ticks.end !== 'reached') { failed = true; console.error(`ring spot: ${name} seed ${seed}: the warning was not ridden (${ticks.end}, ${rows.length} ticks)`); await context.close(); continue; }
      // The warning's first tick is the one before the first read (rideTo stops a tick after it sees the warning).
      const first = rows[0].tick - 1;
      const gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
      // A tick at a time: the ride's step is one tick of the rules.
      const oneTick = rows.every((r, i) => r.tick === first + 1 + i);
      const span = (list) => (list.length ? [Math.min(...list), Math.max(...list)] : []);
      const most = (f) => rows.reduce((best, r) => (f(r) > f(best) ? r : best), rows[0]);
      const slid = most((r) => gap(r.wall, r.knight));
      const behind = most((r) => gap(r.shown, r.wall));
      const eased = rows.filter((r) => r.tick - first >= easeTicks);
      const pocketTicks = rows.filter((r) => r.atWall.some((so) => so.roundKnight !== 'clear'));
      // The ring at rest off the knight: shown on the would-be spot, that spot the farthest from him.
      const knightStep = rows.slice(1).reduce((m, r, i) => Math.max(m, gap(r.knight, rows[i].knight)), 0);
      const rested = rows.filter((r) => gap(r.shown, r.wall) <= knightStep && gap(r.wall, r.knight) > 0);
      const rest = rested.length ? rested.reduce((best, r) => (gap(r.wall, r.knight) > gap(best.wall, best.knight) ? r : best), rested[0]) : null;
      const seedFact = {
        window: name, width, height, seed, hudTopShare: share, pxPerPt, firstTickOfTheWarning: first, ticksRead: rows.length, lockedAtTick: ticks.lockedAt, oneTickAStep: oneTick, zoomAtTheEnd: round(rows[rows.length - 1].zoom), ringRadiusL: rows[0].r, wayOutClearL: rows[0].clearL,
        ticksTheRingWouldLockOffTheKnight: rows.filter((r) => gap(r.wall, r.knight) > 0).length,
        farthestWouldLockFromKnightL: round(gap(slid.wall, slid.knight)), atTick: slid.tick - first,
        farthestShownFromWouldLockL: round(gap(behind.shown, behind.wall)), behindAtTick: behind.tick - first,
        // The largest step of the shown ring from a tick to the next, less the knight's own step: the glide's.
        largestStepOfTheShownRingL: round(rows.slice(1).reduce((m, r, i) => Math.max(m, gap(r.shown, rows[i].shown)), 0)),
        largestStepOfTheWouldLockSpotL: round(rows.slice(1).reduce((m, r, i) => Math.max(m, gap(r.wall, rows[i].wall)), 0)),
        largestStepOfTheKnightL: round(knightStep),
        // The camera after its ease: the middle of the view against the shown ring's middle.
        ticksAfterTheEase: eased.length, farthestViewFromShownAfterTheEaseL: eased.reduce((m, r) => Math.max(m, gap(r.view, r.shown)), 0),
        // The same by its two ways, the least and the most of each (y grows down: a view above the ring is less than 0), and the view against the knight.
        viewLessShownAfterTheEaseL: { x: span(eased.map((r) => r.view.x - r.shown.x)), y: span(eased.map((r) => r.view.y - r.shown.y)) },
        // Rule 4 of work/CAMERA.md: a ring that fits is shown half the strip under the view's middle. What is left of y when that half is added: 0 where the rule holds to the last bit.
        viewLessShownPlusHalfTheStripAfterTheEaseL: span(eased.map((r) => r.view.y - r.shown.y + r.stripL / 2)),
        farthestViewFromKnightAfterTheEaseL: eased.reduce((m, r) => Math.max(m, gap(r.view, r.knight)), 0),
        // Rule 2 by this page's own measure: a pocket round the knight is what slides the ring; at the would-be
        // spot the deepest the wall is in a prop, and the least gap of a prop whole inside it to the wall.
        ticksWithAPocketRoundTheKnight: pocketTicks.length, ofThoseTheRingWouldLockOffTheKnight: pocketTicks.filter((r) => gap(r.wall, r.knight) > 0).length,
        ticksOffTheKnightWithNoPocketRoundHim: rows.filter((r) => gap(r.wall, r.knight) > 0 && !r.atWall.some((so) => so.roundKnight !== 'clear')).length,
        deepestTheWouldBeWallIsInAPropL: rows.reduce((m, r) => Math.max(m, ...r.atWall.map((so) => so.depthL)), 0),
        leastGapInsideTheWouldBeWallL: rows.reduce((m, r) => Math.min(m, ...r.atWall.filter((so) => so.side === 'inside').map((so) => so.gapL)), Infinity),
        stills: [],
      };
      console.log(`ring spot: ${name} seed ${seed}: the warning from tick ${first}, ${rows.length} ticks read after it, locked at tick ${ticks.lockedAt}${oneTick ? '' : ' (NOT a tick a step)'}; would lock off the knight on ${seedFact.ticksTheRingWouldLockOffTheKnight} ticks, at most ${seedFact.farthestWouldLockFromKnightL} L (tick +${seedFact.atTick}); shown behind the would-be spot at most ${seedFact.farthestShownFromWouldLockL} L (tick +${seedFact.behindAtTick}); largest step a tick: shown ${seedFact.largestStepOfTheShownRingL} L, would-be spot ${seedFact.largestStepOfTheWouldLockSpotL} L, knight ${seedFact.largestStepOfTheKnightL} L; view to shown after the ease at most ${seedFact.farthestViewFromShownAfterTheEaseL} L over ${eased.length} ticks (x ${seedFact.viewLessShownAfterTheEaseL.x.join(' to ')}, y ${seedFact.viewLessShownAfterTheEaseL.y.join(' to ')}, y with half the strip added ${seedFact.viewLessShownPlusHalfTheStripAfterTheEaseL.join(' to ')}; view to knight at most ${round(seedFact.farthestViewFromKnightAfterTheEaseL)} L; top HUD share ${share}, zoom at the end ${seedFact.zoomAtTheEnd}); a pocket round the knight on ${seedFact.ticksWithAPocketRoundTheKnight} ticks (the ring off him on ${seedFact.ofThoseTheRingWouldLockOffTheKnight} of them; off him with no pocket on ${seedFact.ticksOffTheKnightWithNoPocketRoundHim}); at the would-be spot the wall at most ${seedFact.deepestTheWouldBeWallIsInAPropL} L deep in a prop, a prop inside at least ${seedFact.leastGapInsideTheWouldBeWallL} L from it (way_out_clear_L ${rows[0].clearL})`);
      if (!oneTick) failed = true;
      facts.push(seedFact);
      if (seedFact.ticksTheRingWouldLockOffTheKnight === 0 && !a.all) { await context.close(); continue; }
      // The second ride of the seed, to the two ticks stilled: the same run by the same rider.
      // One still a tick: where two of the names fall on one tick it carries both.
      const named = [...(rest ? [['rest', rest.tick - first]] : []), ['behind', behind.tick - first], ['last', rows.length]];
      const wanted = [...new Set(named.map(([, n]) => n))].sort((p, q) => p - q).map((n) => [named.filter(([, m]) => m === n).map(([label]) => label).join('-'), n]);
      await page.evaluate(([s, h, d]) => { window.sceneDev.startRun('computer', s, h); window.sceneDev.pointScale(d); }, [seed, share, pxPerPt]);
      let ridden = -1;
      for (const [label, n] of wanted) {
        const seconds = ridden < 0 ? n * tickS : (n - ridden) * tickS;
        ridden = n;
        const got = await page.evaluate(([sec, kind]) => {
          const dev = window.sceneDev;
          const ride = dev.rideTo('bossWarning', sec);
          const spot = dev.ringSpot();
          if (ride.end !== 'reached' || !spot) return { ride, spot, url: '' };
          // The picture at the end of the tick, then this script's marks over a copy of it.
          const picture = dev.png(1, 'none');
          const shake = dev.shake();
          return new Promise((done) => {
            const img = new Image();
            img.onload = () => {
              const c = document.createElement('canvas');
              c.width = dev.width; c.height = dev.height;
              const g = c.getContext('2d');
              g.drawImage(img, 0, 0);
              const arm = Math.round(Math.min(dev.width, dev.height) / 40);
              const line = Math.max(2, Math.round(arm / 6));
              const stroke = (colour, wide, draw) => { g.strokeStyle = colour; g.lineWidth = wide; g.beginPath(); draw(); g.stroke(); };
              const upright = (p) => { g.moveTo(p.px - arm, p.py); g.lineTo(p.px + arm, p.py); g.moveTo(p.px, p.py - arm); g.lineTo(p.px, p.py + arm); };
              const slanted = (p) => { g.moveTo(p.px - arm, p.py - arm); g.lineTo(p.px + arm, p.py + arm); g.moveTo(p.px - arm, p.py + arm); g.lineTo(p.px + arm, p.py - arm); };
              const square = (p) => { g.rect(p.px - arm * 1.5, p.py - arm * 1.5, arm * 3, arm * 3); };
              const round = (p) => { g.moveTo(p.px + arm, p.py); g.arc(p.px, p.py, arm, 0, 2 * Math.PI); };
              // Each mark on a rim of the other tone, so that it reads on any ground.
              for (const so of spot.atWall) if (so.roundKnight !== 'clear') { stroke('#000000', line * 2, () => round(so)); stroke('#ffffff', line, () => round(so)); }
              stroke('#000000', line * 2, () => square(spot.wall)); stroke('#ffffff', line, () => square(spot.wall));
              stroke('#000000', line * 2, () => upright(spot.view)); stroke('#ffffff', line, () => upright(spot.view));
              stroke('#ffffff', line * 2, () => slanted(spot.shown)); stroke('#000000', line, () => slanted(spot.shown));
              done({ ride, spot, shake, url: c.toDataURL(`image/${kind}`) });
            };
            img.src = picture;
          });
        }, [seconds, STILL_KIND]);
        const s = got.spot;
        if (got.ride.end !== 'reached' || !s || s.tick !== first + n) { failed = true; console.error(`ring spot: ${name} seed ${seed}: the tick +${n} was not reached again (${got.ride.end}, tick ${s ? s.tick : 'none'})`); break; }
        // The second ride is the first one: the same tick holds the same ring.
        const same = JSON.stringify(s) === JSON.stringify(rows[n - 1]);
        if (!same) { failed = true; console.error(`ring spot: ${name} seed ${seed}: the tick +${n} of the second ride is not the first ride's`); }
        const bytes = pngBytes(got.url);
        const file = `${OUT}/ring-spot-${name}${hud ? '-hud' : ''}-seed${seed}-${label}.${STILL_KIND}`;
        writeFileSync(at(file), bytes);
        const still = {
          file, sha256: createHash('sha256').update(bytes).digest('hex'), tickOfTheWarning: n, clockS: round(got.ride.clockS), stage: s.stage, locked: s.locked, zoom: round(s.zoom), shake: got.shake, sameAsTheFirstRide: same,
          wallWouldLock: s.wall, shown: s.shown, knight: s.knight, viewMiddle: s.view, ringRadiusPx: round(s.rPx),
          wouldLockFromKnightL: round(gap(s.wall, s.knight)), shownFromWouldLockL: round(gap(s.shown, s.wall)), shownFromKnightL: round(gap(s.shown, s.knight)), viewFromShownL: round(gap(s.view, s.shown)),
          solidsWholeInside: s.inside, solidsAtTheWall: s.atWall,
        };
        seedFact.stills.push(still);
        console.log(`  still ${file}  sha256 ${still.sha256.slice(0, 12)}  tick +${n} (${still.clockS} s, ${s.stage}): would lock ${still.wouldLockFromKnightL} L off the knight, shown ${still.shownFromWouldLockL} L behind it, view ${still.viewFromShownL} L from shown; props: ${s.atWall.map((so) => `${so.class} (round the knight ${so.roundKnight}; would-be ${so.side}${so.side === 'crossed' ? `, ${so.depthL} L deep` : `, ${round(so.gapL)} L off the wall`})`).join(', ') || 'none'}; whole inside ${s.inside}; shake ${got.shake.amplitudeL} L${same ? '' : '; NOT the first ride\'s tick'}`);
      }
      if (errors.length || outside.length) { failed = true; console.error(`ring spot: ${name} seed ${seed}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`); }
      await context.close();
    }
  }
  writeFileSync(at(`${OUT}/FACTS${hud ? '-hud' : ''}${typeof a.windows === 'string' ? `-${names.join('-')}` : ''}.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
