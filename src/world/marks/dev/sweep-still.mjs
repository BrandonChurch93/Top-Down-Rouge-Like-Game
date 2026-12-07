// The stills of a swept cone's edge, from the marks' dev page of a pack (dev/pack.html, the lay `sweep`:
// dev/sweep-lay.ts and dev/sweep-hand.ts; the mapper's row O1474; the lead's ruling of Dec 5, 2026, 3:56 AM
// MT: "red first on a dev lay that hands the word by hand, a sheet each ... TO ME FIRST"):
//   node src/world/marks/dev/sweep-still.mjs --lands LA1 --windows wide,phoneUpright
// For each land, window and card (V1 Gate Sweep, V5 Banner Reversal) the same cone at the same place, as
// <land>-<window>-<card>-<shot>.png:
//   floor          no mark at all: the floor the sheet reads the paint against
//   today-NN       the tell NN hundredths run, as the game draws the cone today (the crescent)
//   bare-NN        the same tick, the cone handed with the word of the sweep, the edge alone
//   filled-NN      the same tick, the edge with the fill behind it
//   live-NN        the strike NN hundredths run, as the rules lay it and the game draws it (no word reaches it)
// With --stone every still with a mark has a stand-in stone's strip cut out of the cone along its middle way
// (dev/sweep-lay.ts, STONE: hand-set, no card lays one): the cut cone's stills. With --stone through the strip
// runs on out past the cone's paint (dev/sweep-lay.ts, STONE_THROUGH), as the strip behind a stone of the plan.
// With --set look (the lead's look of Dec 6, 2026, 3:15 AM MT; the lord stands at the apex in every one):
//   floor          no mark at all
//   filled-NN      the tell NN hundredths run, the edge with its fill (0, 3, 25, 50, 75, 97, 100)
//   live-NN        the strike NN hundredths run, as the game draws it today (the fan the rules hold live)
//   strike-NN      the same tick, handed as the whole fan with the word and the part crossed beside it
//   plain-NN       the tell NN hundredths run (25, 70, 95), the edge with its fill, moving
//   reduce-NN      the same tick handed with Reduce Motion's bit: the edge stands at the step it has reached
// With --set clip no still is kept: for each window and card one film, <land>-<window>-<card>.mp4, at the
// rules' own rate, a picture a tick: the lord alone, the tell from its first tick to its last, the strike
// from its first tick to its last, the lord alone. The pictures go straight to ffmpeg; none is written.
// A card with a hole (--cards W2, the Horned Warden's on his own land: --lands LA2) has in the set `look`
// beside these:
//   today-NN       the tell NN hundredths run (25, 50, 75), as the game draws such a cone today
// With --set chain (a reverse cone with a disk at the rider: --cards A6, the Ashen Monarch's on his own land:
// --lands LA6; the lord stands at the cone's point, his back to it, in every one):
//   floor          no mark at all
//   today-NN       the tell NN hundredths run, as the game draws the two marks today (no word)
//   built-NN       the same tick, the cone handed the words of the sweep and of the head with its two notches,
//                  the disk its one notch
//   nonotch-NN     the same, no notch handed
//   live-NN        the strike NN hundredths run, as the rules lay it and the game draws it today
//   strike-NN      the same tick, the cone handed as the whole fan with the words and the head's wedge beside it
// With --set stripe (a beam's cone: --cards F1; the lead's bound of Dec 6, 2026, 12:03 PM MT: "show today
// beside the edge at two lower strengths"):
//   floor          no mark at all
//   today-NN       the tell NN hundredths run (50, 100), the stripe as the game lays it (numbers.ts, SWEEP.stripeInGame: the softer look, since the lead's ruling of 2:14 PM MT that day)
//   full-NN        the same tick, the stripe and its surround at full strength, by name: the look of before
//   soft-NN        the same tick, the stripe and its surround at the first lower strength (numbers.ts, SWEEP.stripeOf)
//   softer-NN      the same tick, at the second
//   strike-NN      the strike NN hundredths run (0, 50): the live beam, which no look of the stripe touches
// With --set kept (the lead's order of Dec 6, 2026, 3:19 PM MT: the strike that keeps the tell's fill, a look
// by name, numbers.ts, SWEEP.asKept; the lord stands at the apex in every one):
//   floor          no mark at all
//   filled-NN      the tell NN hundredths run (97, 100), the edge with its fill
//   crossed-NN     the strike NN hundredths run (0, 25, 50, 100), handed as the whole fan with the word and the
//                  part crossed beside it, in the look of today by name
//   kept-NN        the same tick, in the look that keeps the tell's fill
// --nolord: no lord stands at the apex in the set `look` (a card laid on another lord's land).
// --held: every picture of any set is held still (pack-state.ts, `still`: the player's Screen shake handed as
// none). A strike that hits the rider shakes the picture; the same set shot with and without this word says
// which of its pictures the shake moves (dev/shake-of.py).
// --only filled-25,filled-50: of the set's shots, these alone (the floor is always shot).
// --lord: the lord stands at the apex in the sheet's set too. --shares 0,3,97,100: the sheet's set at those
// hundredths of the tell in the place of its five.
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/sweep/ (git ignores it), with FACTS.json beside them: for each still the
// window, the pixels to one L, the places on the screen of the apex, the rider, the far end of the fan's
// middle line and of its two sides, and how many cones the page handed with the word, for the sheet
// (dev/sweep-sheet.py), which reads everything it says of the edge from the stills.
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`sweep still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const lands = typeof a.lands === 'string' ? a.lands.split(',') : ['LA1'];
const cards = typeof a.cards === 'string' ? a.cards.split(',') : ['V1', 'V5'];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/sweep';
const PAGE = '/src/world/marks/dev/pack.html';
// The shares of the tell and of the strike the sheet shows.
const SHARES = typeof a.shares === 'string' ? a.shares.split(',').map(Number) : [0, 25, 50, 75, 100];
const SPENT = [0, 50, 100];
const SET = typeof a.set === 'string' ? a.set : 'sheet';
if (!['sheet', 'look', 'clip', 'chain', 'stripe', 'kept'].includes(SET)) { console.error(`sweep still: there is no set "${SET}": sheet, look, clip, chain, stripe, kept`); process.exit(1); }
const LORD = (SET !== 'sheet' || Boolean(a.lord)) && !a.nolord;
const ONLY = typeof a.only === 'string' ? a.only.split(',') : null;
const HELD = a.held ? { still: true } : {};
const nn = (pc) => String(pc).padStart(2, '0');
const SHOTS = [['floor', { marks: 'none', pack: 'none', lord: LORD }]];
if (SET === 'sheet') {
  for (const pc of SHARES) {
    SHOTS.push([`today-${nn(pc)}`, { marks: 'tell', pack: 'none', share: pc / 100, word: false, lord: LORD }]);
    SHOTS.push([`bare-${nn(pc)}`, { marks: 'tell', pack: 'none', share: pc / 100, edge: 'bare', lord: LORD }]);
    SHOTS.push([`filled-${nn(pc)}`, { marks: 'tell', pack: 'none', share: pc / 100, edge: 'filled', lord: LORD }]);
  }
  for (const pc of SPENT) SHOTS.push([`live-${nn(pc)}`, { marks: 'live', pack: 'none', spent: pc / 100, edge: 'filled', lord: LORD }]);
} else if (SET === 'look') {
  for (const pc of [0, 3, 25, 50, 75, 97, 100]) SHOTS.push([`filled-${nn(pc)}`, { marks: 'tell', pack: 'none', share: pc / 100, edge: 'filled', lord: true }]);
  for (const pc of SPENT) {
    SHOTS.push([`live-${nn(pc)}`, { marks: 'live', pack: 'none', spent: pc / 100, word: false, lord: true }]);
    SHOTS.push([`strike-${nn(pc)}`, { marks: 'live', pack: 'none', spent: pc / 100, edge: 'filled', part: true, lord: true }]);
  }
  // Reduce Motion: a share inside each of the data's three steps, moving and standing.
  for (const pc of [25, 70, 95]) {
    SHOTS.push([`plain-${nn(pc)}`, { marks: 'tell', pack: 'none', share: pc / 100, edge: 'filled', lord: true }]);
    SHOTS.push([`reduce-${nn(pc)}`, { marks: 'tell', pack: 'none', share: pc / 100, edge: 'filled', reduce: true, lord: true }]);
  }
}
if (SET === 'stripe') {
  for (const pc of [50, 100]) {
    SHOTS.push([`today-${nn(pc)}`, { marks: 'tell', pack: 'none', share: pc / 100, edge: 'filled', lord: true }]);
    SHOTS.push([`full-${nn(pc)}`, { marks: 'tell', pack: 'none', share: pc / 100, edge: 'full', lord: true }]);
    SHOTS.push([`soft-${nn(pc)}`, { marks: 'tell', pack: 'none', share: pc / 100, edge: 'soft', lord: true }]);
    SHOTS.push([`softer-${nn(pc)}`, { marks: 'tell', pack: 'none', share: pc / 100, edge: 'softer', lord: true }]);
  }
  for (const pc of [0, 50]) SHOTS.push([`strike-${nn(pc)}`, { marks: 'live', pack: 'none', spent: pc / 100, edge: 'filled', part: true, lord: true }]);
}
if (SET === 'kept') {
  // Every picture of this set is held still (pack-state.ts, `still`): a strike that hits the rider shakes the picture.
  SHOTS[0][1].still = true;
  for (const pc of [97, 100]) SHOTS.push([`filled-${nn(pc)}`, { marks: 'tell', pack: 'none', share: pc / 100, edge: 'filled', lord: true, still: true }]);
  for (const pc of [0, 25, 50, 100]) {
    SHOTS.push([`crossed-${nn(pc)}`, { marks: 'live', pack: 'none', spent: pc / 100, edge: 'filled', part: true, strike: 'crossed', lord: true, still: true }]);
    SHOTS.push([`kept-${nn(pc)}`, { marks: 'live', pack: 'none', spent: pc / 100, edge: 'filled', part: true, strike: 'kept', lord: true, still: true }]);
  }
}
if (SET === 'chain') {
  for (const pc of [0, 25, 50, 75, 100]) SHOTS.push([`today-${nn(pc)}`, { marks: 'tell', pack: 'none', share: pc / 100, word: false, lord: true }]);
  for (const pc of [0, 3, 25, 40, 44, 50, 56, 75, 90, 95, 97, 100]) SHOTS.push([`built-${nn(pc)}`, { marks: 'tell', pack: 'none', share: pc / 100, edge: 'filled', lord: true }]);
  for (const pc of [44, 50]) SHOTS.push([`nonotch-${nn(pc)}`, { marks: 'tell', pack: 'none', share: pc / 100, edge: 'filled', notch: false, lord: true }]);
  // The strike: the disk live, the disk cleared and the cone waiting, the head entering, crossing, at the far edge.
  for (const pc of [0, 15, 45, 65, 80, 100]) {
    SHOTS.push([`live-${nn(pc)}`, { marks: 'live', pack: 'none', spent: pc / 100, word: false, lord: true }]);
    SHOTS.push([`strike-${nn(pc)}`, { marks: 'live', pack: 'none', spent: pc / 100, edge: 'filled', part: true, lord: true }]);
  }
}
// Of a card with a hole or of a beam's cone, in the set `look`: the tell as the game draws it today.
const HOLED = [25, 50, 75].map((pc) => [`today-${nn(pc)}`, { marks: 'tell', pack: 'none', share: pc / 100, word: false, lord: true }]);
// The film's pictures of the lord alone, before the tell and after the strike.
const BEFORE = 24;
const AFTER = 36;

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/marks/dev/pack.html'] },
  cacheDir: at('out/work/marks/.vite-pack'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;

try {
  mkdirSync(at(OUT), { recursive: true });
  const facts = [];
  for (const name of names) {
    const { width, height } = cfg.windows[name];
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
    await page.waitForFunction(() => Boolean(window.packDev), null, { timeout: 120000 }).catch(() => { throw new Error(`the pack page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const world = await page.evaluate(() => ({ shared: window.packDev.shared, land: window.packDev.land, faults: window.packDev.faults() }));
    if (!world.shared || !world.land) throw new Error(`the packs do not stand (shared ${world.shared}, la1 ${world.land}): ${world.faults.join(' | ')}`);
    for (const land of lands) {
      for (const card of cards) {
        const said = await page.evaluate((c) => window.packDev.sweepCard(c), card);
        if (SET === 'clip') {
          // One picture a tick of the rules, at the rules' rate: the film runs at the game's own speed.
          const hz = said.hz;
          const file = `${OUT}/${land}-${name}-${card}.mp4`;
          const asks = [];
          for (let k = 0; k < BEFORE; k++) asks.push({ marks: 'none' });
          for (let k = 0; k < said.tell; k++) asks.push({ marks: 'tell', share: k / said.tell, edge: 'filled' });
          for (let t = 0; t < said.strike; t++) asks.push({ marks: 'live', spent: said.strike > 1 ? t / (said.strike - 1) : 0, edge: 'filled', part: true });
          for (let k = 0; k < AFTER; k++) asks.push({ marks: 'none' });
          const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(hz), '-c:v', 'png', '-i', '-', '-vf', 'crop=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(a.crf ?? 20), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', at(file)], { stdio: ['pipe', 'inherit', 'inherit'] });
          const done = new Promise((res, rej) => { ff.on('error', rej); ff.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg ended with ${code}`)))); });
          let hazards = 0;
          let enemies = 0;
          for (const ask of asks) {
            const loaded = await page.evaluate((q) => window.packDev.load(q), { land, lay: 'sweep', sweep: card, pack: 'none', lord: true, ...ask, ...HELD });
            hazards += loaded.hazards;
            enemies = loaded.enemies;
            const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
            if (!ff.stdin.write(bytes)) await new Promise((res) => ff.stdin.once('drain', res));
          }
          ff.stdin.end();
          await done;
          const size = statSync(at(file)).size;
          facts.push({ file, land, window: name, width, height, card, name: said.name, turn: said.turn, hz, tellTicks: said.tell, strikeTicks: said.strike, before: BEFORE, after: AFTER, pictures: asks.length, seconds: asks.length / hz, markPictures: hazards, enemies, bytes: size });
          console.log(`sweep still: ${file} ${width}x${height}, ${asks.length} pictures at ${hz} a second (${BEFORE} before, ${said.tell} of the tell, ${said.strike} of the strike, ${AFTER} after), ${hazards} with the mark, ${enemies} bodies, ${size} bytes`);
          continue;
        }
        for (const [shot, given] of SET === 'look' && (said.hole > 0 || said.wide > 0) ? [...SHOTS, ...HOLED] : SHOTS) {
          if (ONLY && shot !== 'floor' && !ONLY.includes(shot)) continue;
          const ask = { ...(a.nolord ? { ...given, lord: false } : given), ...(a.stone && given.marks !== 'none' ? { stone: a.stone === 'through' ? 'through' : true } : {}) };
          const before = await page.evaluate(() => window.packDev.sweepsHanded());
          const loaded = await page.evaluate((q) => window.packDev.load(q), { land, lay: 'sweep', sweep: card, ...ask, ...HELD });
          const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
          const file = `${OUT}/${land}-${name}-${card}-${shot}.png`;
          writeFileSync(at(file), bytes);
          const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
          const handed = (await page.evaluate(() => window.packDev.sweepsHanded())) - before;
          // The page hands the cone with the word at each picture of its tell it draws, where the word is asked, and never else.
          const wanted = ask.word !== false && (ask.marks === 'tell' || (ask.marks === 'live' && ask.part === true));
          if (wanted ? handed === 0 : handed !== 0) throw new Error(`${shot}: the page handed ${handed} cones with the word`);
          const [apex, rider, mid, enters, leaves] = loaded.packs;
          facts.push({ file, land, window: name, width, height, card, name: said.name, turn: said.turn, hole: said.hole, beamWide: said.wide, beamBack: said.back, beamLong: said.reach, disk: said.disk, wedge: said.wedge, diskOff: said.diskOff, headOn: said.headOn, hz: said.hz, tellTicks: said.tell, strikeTicks: said.strike, shot, share: ask.share ?? null, spent: ask.spent ?? null, edge: wanted ? ask.edge : null, live: ask.marks === 'live', hazards: loaded.hazards, enemies: loaded.enemies, pxPerL: loaded.pxPerL, apex, rider, mid, enters, leaves, handed, sha256_16: sha });
          console.log(`sweep still: ${file} ${width}x${height}, ${loaded.hazards} hazards, ${handed} handed, ${bytes.length} bytes, sha256 ${sha}`);
        }
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`sweep still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`sweep still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`sweep still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/${SET === 'clip' ? 'CLIPS' : 'FACTS'}.json`), JSON.stringify({ browser: version, drawing, set: SET, stills: facts }, null, 1) + '\n');
  console.log(`sweep still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`sweep still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
