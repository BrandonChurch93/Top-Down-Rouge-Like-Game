// The proof of the wash's count on the graphics card (kit/REQUESTS.md R28; ../wash.ts), from the dev page:
//   node src/scenes/level/dev/wash-still.mjs                 in each window named (wide where none is), circle tells
//                                                            of one class in a row, so laid that points of the row
//                                                            lie under 0, 1, 2, ... of them; the colour of the canvas
//                                                            is read at each point, with the marks and without, and
//                                                            held against the colour the wash's strength gives for
//                                                            the count of washes the cap lets through, and against
//                                                            the colour it would give with no cap
//   --windows wide,ipad,phoneUpright,phoneSideways           --marks 4 (the cap and two more where none is given)
//   --texture                                                the picture is drawn into one texture and that onto the
//                                                            canvas, as the picture before a cut is under Reduce
//                                                            motion (wash-<window>-texture, FACTS-texture.json)
// It fails where a point is more than --slack (2) steps of a channel from what the cap gives.
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The browser is the machine's own Chromium through playwright-core, headless, as tools/still.mjs has it.
// The stills go to out/work/scene/wash/ (git ignores it), with FACTS.json: each file's sha256 and what was read.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills (the script reads no picture). Kept as a word of its own: tests/scenes/level/standins.test.ts
// lets only still.mjs name a picture file outright.
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`wash still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
// How far a channel read may lie from the channel worked out, in its steps: the card rounds once a wash.
const slack = typeof a.slack === 'string' ? Number(a.slack) : 2;
const OUT = 'out/work/scene/wash';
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
const channels = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
// A ground's channel under `count` washes of the colour's channel at the strength `alpha`.
const under = (ground, wash, alpha, count) => wash + (ground - wash) * (1 - alpha) ** count;

try {
  mkdirSync(at(OUT), { recursive: true });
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
    await page.waitForFunction(() => Boolean(window.sceneDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the dev page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const got = await page.evaluate(([marks, texture]) => {
      const dev = window.sceneDev;
      const first = dev.washProof('computer', 1, false);
      const n = marks > 0 ? marks : first.cap + 2;
      const bare = dev.washProof('computer', n, false, texture);
      const ground = dev.pixelsAt(bare.points);
      const proof = dev.washProof('computer', n, true, texture);
      const read = dev.pixelsAt(proof.points);
      // Twice more: the second and third pictures find the gate's turns of the first in their places.
      const again = dev.pixelsAt(proof.points);
      const third = dev.pixelsAt(proof.points);
      return { ...proof, n, ground, read, again, third, url: dev.png(0, 'none') };
    }, [typeof a.marks === 'string' ? Number(a.marks) : 0, Boolean(a.texture)]);
    const wash = channels(got.colour);
    const rows = got.points.map((p, i) => {
      const capped = got.ground[i].map((g, c) => under(g, wash[c], got.alpha, Math.min(p.over, got.cap)));
      const uncapped = got.ground[i].map((g, c) => under(g, wash[c], got.alpha, p.over));
      const off = Math.max(...got.read[i].map((v, c) => Math.abs(v - capped[c])));
      const offUncapped = Math.max(...got.read[i].map((v, c) => Math.abs(v - uncapped[c])));
      const same = [got.again[i], got.third[i]].every((q) => q.every((v, c) => v === got.read[i][c]));
      return { x: p.x, y: p.y, marksOver: p.over, ground: got.ground[i], read: got.read[i], capGives: capped.map((v) => Math.round(v)), noCapGives: uncapped.map((v) => Math.round(v)), offCap: Number(off.toFixed(2)), offNoCap: Number(offUncapped.toFixed(2)), sameThreePictures: same };
    });
    const bytes = pngBytes(got.url);
    const file = `${OUT}/wash-${name}${a.texture ? '-texture' : ''}.${STILL_KIND}`;
    writeFileSync(at(file), bytes);
    // Held where every point is what the cap gives, the same in three pictures, and a point past the cap is not what no cap gives.
    const held = rows.every((r) => r.offCap <= slack && r.sameThreePictures) && rows.some((r) => r.marksOver > got.cap && r.offNoCap > slack);
    if (!held) failed = true;
    facts.push({ file, sha256: createHash('sha256').update(bytes).digest('hex'), window: name, width, height, texture: Boolean(a.texture), marks: got.n, cap: got.cap, washColour: got.colour.toString(16), washStrength: got.alpha, radiusPx: got.radiusPx, slack, held, points: rows, browser: version, drawing });
    console.log(`wash still: ${file}  ${width}x${height}  ${got.n} marks, cap ${got.cap}: ${held ? 'HELD' : 'NOT HELD'}`);
    for (const r of rows) console.log(`  ${r.marksOver} over (${r.x}, ${r.y}): ground ${r.ground.join(',')}  read ${r.read.join(',')}  the cap gives ${r.capGives.join(',')} (off ${r.offCap})  no cap gives ${r.noCapGives.join(',')} (off ${r.offNoCap})${r.sameThreePictures ? '' : '  NOT the same in three pictures'}`);
    if (errors.length || outside.length) { failed = true; console.error(`wash still: ${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS${a.texture ? '-texture' : ''}.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
