// THE SAME STEPS OF ONE RIDE DRAWN TWICE BY THE GAME'S OWN PAGE: from the built page as it stands (dist/, the pack
// the game holds: the two regulars at the pack's cut) and from closer-pack.mjs's scratch page (the same built page,
// the one pack with the two regulars at the closer cut). One browser, one window, the replay loaded and stepped by
// window.showcase (loadReplay, toTick, gamePng), as `npm run view` does it; the stills are whole windows.
//   node assets-src/body-la1-brigand-crossbowman/closer-stills.mjs --ride out/work/bodies-q4/landed/herald-ipad.json
//        --steps 3776,3936 --window ipad --closer out/work/bodies-q4/closer --out out/work/bodies-q4/closer/stills
// writes <out>/<ride>-s<step>-<window>-game.png and ...-closer.png, and <out>/<ride>-<window>.stills.json (each
// still's sha256, the step and world tick it shows, the sha256 of the pack.json each page was served).
// IT STOPS when the built page had to be built anew (the scratch page links the old one: run closer-pack.mjs again),
// when a page asks anything outside itself, or when a page says a fault. Nothing of the game is changed.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { args, at, readJson } from '../../tools/lib.mjs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { call, keepStill, openGamePage, windowsAsked } from '../../tools/lib/game-page.mjs';

const a = args();
const stop = (why) => { console.error(`closer-stills: STOPPED: ${why}`); process.exit(1); };
if (typeof a.ride !== 'string' || typeof a.steps !== 'string' || typeof a.closer !== 'string' || typeof a.out !== 'string') stop('--ride <replay> --steps <a,b,...> --closer <closer-pack\'s out> --out <dir> are needed');
const windowName = typeof a.window === 'string' ? a.window : 'ipad';
const steps = String(a.steps).split(',').map(Number);
if (steps.some((s) => !Number.isInteger(s) || s < 0)) stop(`--steps ${a.steps}: whole steps are needed`);
const replay = readJson(a.ride);
const name = path.basename(a.ride, '.json');
const packed = readJson(path.join(a.closer, 'closer-pack.json'));
const sha = (file) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
if (ensureBuilt()) stop('dist/ was built anew: the scratch page links the old one. Run closer-pack.mjs again, then this');
const pages = { game: at('dist'), closer: at(a.closer, 'dist') };
for (const [k, dir] of Object.entries(pages)) {
  const got = sha(path.join(dir, 'assets', packed.pack, 'pack.json'));
  if (got !== packed.packJsonSha256[k]) stop(`the page ${k} serves another ${packed.pack}/pack.json than closer-pack.mjs measured`);
}

const [window] = windowsAsked([windowName], readJson('config/showcase.json'));
const launched = await launch({ gpu: false });
const record = { ride: a.ride, window: windowName, width: window.width, height: window.height, pack: packed.pack, packJsonSha256: packed.packJsonSha256, stills: [] };
try {
  for (const [k, dir] of Object.entries(pages)) {
    const site = await serveDist(dir);
    const opened = await openGamePage(launched.browser, site.url, window, { needs: ['loadReplay', 'toTick', 'gamePng'] });
    try {
      await call(opened.page, 'loadReplay', replay);
      for (const step of [...steps].sort((p, q) => p - q)) {
        const now = await call(opened.page, 'toTick', step);
        const still = await keepStill(opened.page, `${a.out}/${name}-s${step}-${windowName}-${k}.png`);
        record.stills.push({ page: k, step, now, file: still.file, sha256: still.sha256, width: still.width, height: still.height, bytes: still.bytes });
        console.log(`closer-stills: ${k}, step ${step}: ${still.file} (${still.width}x${still.height}, ${still.bytes} B)`);
      }
      if (opened.outside.length) stop(`the page ${k} asked outside itself: ${opened.outside.slice(0, 3).join(', ')}`);
      if (opened.faults.length) stop(`the page ${k} said: ${opened.faults.slice(0, 3).join('; ')}`);
    } finally { await opened.close(); await site.close(); }
  }
} finally { await launched.browser.close(); }
fs.writeFileSync(at(a.out, `${name}-${windowName}.stills.json`), JSON.stringify(record, null, 1) + '\n');
