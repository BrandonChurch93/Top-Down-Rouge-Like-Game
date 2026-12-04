// Addendum 019's field stills (O1038): the scene's field alone (no bar, no HUD), at the capture's own rides.
//   node out/work/scene/019/019-field.mjs --tree asbuilt|rule
// Each of the capture's replay files (out/work/scene/019/replays/019-<case>-<tree>.json, the app's own
// sim.replay()) is played on THIS tree's rules through the dev page's door (playFile, laid into the scratch by
// apply-dev-door.py), the scene ticked with every step's events; the run is the file's where every checkpoint
// made has the file's hash. A still is made at each step the capture named (LOWER, MIDDLE, UPPER).
// The one mark on a still is this script's own, laid over the picture after it is drawn; nothing of it is in
// the game: a white line, black rimmed, across the picture at the lower side of the top HUD strip the rules
// were told of at that tick (State.view.base.hudTop times the zoom, in pixels).
// The stills go to out/work/scene/019/stills/ (git ignores it), with FACTS-<tree>.json: each file's sha256.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const STILL_KIND = 'png';
const a = args();
const tree = a.tree;
if (tree !== 'asbuilt' && tree !== 'rule') { console.error('019: --tree asbuilt|rule'); process.exit(1); }
const FILES = typeof a.files === 'string' ? a.files : 'out/work/scene/019/replays';
// The capture's steps (its mail of Dec 4, 2026, 5:38 AM MT), by tree and case.
const STEPS = {
  asbuilt: { i: { LOWER: 38947, MIDDLE: 39024, UPPER: 39113 }, ii: { MIDDLE: 45481, UPPER: 45572 }, iii: { LOWER: 18879, MIDDLE: 18962, UPPER: 19057 } },
  rule: { i: { LOWER: 39929, MIDDLE: 40033, UPPER: 40543 }, ii: { MIDDLE: 45808, UPPER: 45899 }, iii: { LOWER: 18879, MIDDLE: 18962, UPPER: 19057 } },
};
// The windows the capture rode in (its mail): wide for (i) and (ii), 1920 by 970 for (iii).
const WINDOWS = { i: { width: 1920, height: 1080 }, ii: { width: 1920, height: 1080 }, iii: { width: 1920, height: 970 } };
const OUT = 'out/work/scene/019/stills';
const PAGE = '/src/scenes/level/dev/index.html';
const cases = typeof a.cases === 'string' ? a.cases.split(',') : ['i', 'ii', 'iii'];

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
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const c of cases) {
    const file = JSON.parse(readFileSync(at(`${FILES}/019-${c}-${tree}.json`), 'utf8'));
    const { width, height } = WINDOWS[c];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const outside = [];
    const errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      outside.push(url);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.sceneDev), null, { timeout: 120000 }).catch(() => { throw new Error(`the dev page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    let first = true;
    for (const [name, step] of Object.entries(STEPS[tree][c])) {
      const got = await page.evaluate(([f, n, begin, kind]) => {
        const dev = window.sceneDev;
        const ride = begin ? dev.playFile(f, n) : dev.playOn(n);
        const picture = dev.png(1, 'none');
        const shake = dev.shake();
        return new Promise((done) => {
          const img = new Image();
          img.onload = () => {
            const cv = document.createElement('canvas');
            cv.width = dev.width; cv.height = dev.height;
            const g = cv.getContext('2d');
            g.drawImage(img, 0, 0);
            const y = Math.round(ride.stripPx);
            g.fillStyle = '#000000'; g.fillRect(0, y - 2, dev.width, 4);
            g.fillStyle = '#ffffff'; g.fillRect(0, y - 1, dev.width, 2);
            done({ ride, shake, bare: picture, url: cv.toDataURL(`image/${kind}`), w: dev.width, h: dev.height });
          };
          img.src = picture;
        });
      }, [first ? file : null, step, first, STILL_KIND]);
      first = false;
      const r = got.ride;
      const bytes = pngBytes(got.url);
      const bare = pngBytes(got.bare);
      const still = `${OUT}/019-${c}-${tree}-${name}.${STILL_KIND}`;
      writeFileSync(at(still), bytes);
      writeFileSync(at(`${OUT}/bare-019-${c}-${tree}-${name}.${STILL_KIND}`), bare);
      const theFiles = r.checkpointsSame === r.checkpointsMade && r.checkpointsMade > 0;
      if (!theFiles || r.played !== step) failed = true;
      const fact = { case: c, tree, name, step, window: `${got.w}x${got.h}`, file: still, sha256: createHash('sha256').update(bytes).digest('hex'), bareSha256: createHash('sha256').update(bare).digest('hex'), theFilesRide: theFiles, shake: got.shake, ...r };
      facts.push(fact);
      console.log(`019 ${tree} (${c}) ${name}: step ${step}, tick ${r.tick}; checkpoints ${r.checkpointsSame} of ${r.checkpointsMade} made are the file's (${r.checkpointsOfTheFile} in it)${theFiles ? '' : ' NOT THE FILE\'S RIDE'}; boss ${r.boss}, ring locked ${r.ringLocked}, zoom ${Number(r.zoom).toFixed(4)}, view y ${Number(r.viewY).toFixed(3)}, ring y ${Number(r.ringY).toFixed(3)}, knight y ${Number(r.knightY).toFixed(3)} (in the ring ${(Number(r.knightY) - Number(r.ringY)).toFixed(3)} L of ${r.ringR}), strip ${Number(r.stripPx).toFixed(1)} px, overlay ${r.overlay}; ${still} sha256 ${fact.sha256}`);
    }
    if (outside.length) { failed = true; console.error(`019: asked of another site: ${outside.join(', ')}`); }
    if (errors.length) console.error(`019: page errors: ${errors.join(' | ')}`);
    await context.close();
  }
} finally {
  writeFileSync(at(`out/work/scene/019/FACTS-${tree}.json`), JSON.stringify(facts, null, 1));
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
