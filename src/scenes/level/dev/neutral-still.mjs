// The stills of SCENE 29's fourth revision, from the dev page (dev/index.html):
//   node src/scenes/level/dev/neutral-still.mjs [--windows wide,ipad] [--packs LA1.1]
// The marks are laid by hand on the demo state (dev.ts, loadNeutral): three hazards whose effect is solid
// (the scene's stand-in of the look `solid`) over the same three shapes as a danger's tell, and the demo's
// first elite outside the right edge of the view with his gold cue (the look `coming`), then half inside it.
// It is no ride of the rules, and the page enters no pack: every mark is the scene's stand-in. Per window:
// the whole picture at 100 percent, and the marks and the edge by the elite cut out at 300 percent, for the
// elite outside and inside. The stills go to out/work/scene/rev4/ (git ignores it) with FACTS.json.
// WITH --packs (the mapper's row O593 (3): "no still of a solid's mark or of the coming cue on a built page
// with the packs"): the packs of that level are entered before the marks are laid, the land's and the shared
// one, so the painters of src/world/ answer where they do; the files then carry the word `packs`. The marks
// are still laid by hand. Working pictures: the script judges no look.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills, kept as a word of its own (tests/scenes/level/standins.test.ts lets only still.mjs name a picture file outright).
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`neutral still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
// The script's own framing: how many times larger a cut is, and the room about the elite's edge in his radii.
const TIMES = 3;
const ROOM = 6;
const OUT = 'out/work/scene/rev4';
// The level whose packs are entered: none where the option is not given; the first level where it names none.
const PACKS = typeof a.packs === 'string' ? a.packs : a.packs ? 'LA1.1' : '';
const WORD = PACKS ? '-packs' : '';
const PAGE = '/src/scenes/level/dev/index.html';

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/scenes/level/dev/index.html'] },
  cacheDir: at('out/work/scene/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const facts = [];
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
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
    await page.waitForFunction(() => Boolean(window.sceneDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the dev page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    if (PACKS) {
      const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), PACKS);
      if (!world.shared || world.faults.length) throw new Error(`the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
    }
    for (const [label, inside] of [['elite-outside', false], ['elite-inside', true]]) {
      const shot = await page.evaluate(([isIn, times, room]) => {
        const got = window.sceneDev.loadNeutral('computer', isIn);
        const whole = window.sceneDev.png(0, 'none');
        const stage = document.querySelector('canvas');
        const cutOf = (x0, y0, x1, y1) => {
          const bx0 = Math.max(0, Math.floor(x0)), bx1 = Math.min(stage.width, Math.ceil(x1));
          const by0 = Math.max(0, Math.floor(y0)), by1 = Math.min(stage.height, Math.ceil(y1));
          const cut = document.createElement('canvas');
          cut.width = (bx1 - bx0) * times; cut.height = (by1 - by0) * times;
          const c = cut.getContext('2d');
          c.imageSmoothingEnabled = false;
          window.sceneDev.show(0, 'none');
          c.drawImage(stage, bx0, by0, bx1 - bx0, by1 - by0, 0, 0, cut.width, cut.height);
          return { url: cut.toDataURL('image/png'), box: [bx0, by0, bx1, by1] };
        };
        const pad = got.eliteR * room;
        return { got, whole, marks: cutOf(got.marksX0, got.marksY0, got.marksX1, got.marksY1), edge: cutOf(stage.width - pad * 2, got.eliteY - pad, stage.width, got.eliteY + pad) };
      }, [inside, TIMES, ROOM]);
      for (const [what, url, percent, box] of [['whole', shot.whole, 100, null], ['marks', shot.marks.url, TIMES * 100, shot.marks.box], ['edge', shot.edge.url, TIMES * 100, shot.edge.box]]) {
        if (what === 'marks' && inside) continue;
        const bytes = pngBytes(url);
        const file = `${OUT}/rev4-${name}-${label}-${what}-${percent}${WORD}.${STILL_KIND}`;
        writeFileSync(at(file), bytes);
        facts.push({ file, sha256: createHash('sha256').update(bytes).digest('hex'), window: name, width, height, percent, packs: PACKS, cutBox: box, ...shot.got, drawing, browser: version, errors: [...errors], outside: [...outside] });
        console.log(`neutral still: ${file}  ${width}x${height} at ${percent} percent; elite ${shot.got.elite} (${shot.got.body}) at x ${Number(shot.got.eliteX).toFixed(0)} y ${Number(shot.got.eliteY).toFixed(0)} px, on screen since ${shot.got.onScreenTick} at tick ${shot.got.tick}; sha256 ${createHash('sha256').update(bytes).digest('hex').slice(0, 12)}`);
      }
    }
    if (errors.length || outside.length) { failed = true; console.error(`neutral still: ${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
