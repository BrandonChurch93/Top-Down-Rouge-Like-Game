// THE STILLS OF THE AIM (the lead's order of Dec 5, 2026, 10:01 PM MT: "a still of each forward weapon riding
// up, down and aslant"; Brandon's word of 9:31 PM MT):
//   node src/scenes/level/dev/aim-stills.mjs [--window wide] [--weapons greatsword,knight_lance] [--seed 20261202]
//        [--side 520] [--most 3600] [--linger 6] [--label now] [--main SHA]
// For each forward weapon of the list below the dev page (dev/index.html, the game's packs entered) rides the
// real rules with the knight carrying that weapon alone and one steering input (dev.ts, aimRide), four times:
// up, down, aslant up and to the right, aslant down and to the left. Each ride stops on a tick the weapon's
// shape is live and the picture is drawn once at 100 percent.
// THE SHEET of a weapon: the four pictures cut to a square of `side` pixels about the knight, two by two
// (up | down over aslant up right | aslant down left), a gap of mid grey between. Written to
// out/work/scene/aim/<label>/ (git ignores it), its name saying the weapon, the window and the main the tree
// holds.
// THE PROOF BEFORE A SHEET IS WRITTEN: the panels of a sheet are four states side by side, so every pair of
// them is read pixel by pixel and must differ; and each ride must have found its shape. Exit 1 where a pair
// is one picture, where a ride found no shape, or on an error of the page.
// WHAT IS SAID OF EACH RIDE (FACTS.json): the way the shape points (a sector's dir, a capsule's start to its
// end) and the way the scene reads (aim.ts), both as angles, and how far apart the two lie.
// The page is served by the pinned Vite from the source, with no build; the browser is the machine's own
// Chromium through playwright-core, headless.
import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync, inflateSync } from 'node:zlib';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills, kept as a word of its own (tests/scenes/level/standins.test.ts lets only still.mjs name a picture file outright).
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'wide';
if (!cfg.windows[name] || typeof cfg.windows[name] !== 'object') { console.error(`aim stills: there is no window "${name}" in config/showcase.json`); process.exit(1); }
const seed = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
// The script's own patience and the sheet's own size: no number of the game.
const side = typeof a.side === 'string' ? Number(a.side) : 520;
const most = typeof a.most === 'string' ? Number(a.most) : 3600;
const linger = typeof a.linger === 'string' ? Number(a.linger) : 6;
const label = typeof a.label === 'string' ? a.label : 'now';
const LEVEL = 'LA1.1';
const ROW = 'computer';
const OUT = 'out/work/scene/aim';
const PAGE = '/src/scenes/level/dev/index.html';

// The forward weapons: those whose rule reads the knight's facing first (src/sim/weapons: facingAngle), by the
// word their shapes carry. `form`: the form the slot is laid in. `line`: a line of the mount's mutation, its
// stage `stage` (the script's ask: the breath is the frost line's first stage, src/sim/weapons/mutation.ts LINES).
// `phase`: the phase asked of the shape the ride stops on; live where none is said, '' for any (a snare lies armed).
// `kind`: the kind of shape asked (the Cathedral's beam is its box; its smoke, a circle, points no way).
const WEAPONS = [
  { weapon: 'greatsword', form: 'base' },
  { weapon: 'knight_lance', form: 'base' },
  { weapon: 'frost_horn', form: 'base' },
  { weapon: 'saints_ray', form: 'base' },
  { weapon: 'spiked_flail', form: 'base' },
  { weapon: 'iron_snares', form: 'base', phase: '' },
  { weapon: 'rune_stones', form: 'base' },
  { weapon: 'storm_falcons', form: 'base' },
  { weapon: 'fireball', form: 'base' },
  { weapon: 'cinder_hatchets', form: 'base' },
  { weapon: 'cathedral_of_dawn', form: 'fusion', kind: 'box' },
  { weapon: 'unbroken_charge', form: 'fusion' },
  { weapon: 'mutation_frost', form: 'base', line: 'frost', stage: 1 },
];
const asked = typeof a.weapons === 'string' ? a.weapons.split(',') : WEAPONS.map((w) => w.weapon);
for (const w of asked) if (!WEAPONS.some((x) => x.weapon === w)) { console.error(`aim stills: "${w}" is no weapon of this script's list`); process.exit(1); }
// The four rides, by the steering's sides: the field's y grows down the screen.
const RIDES = [
  { name: 'up', sx: 0, sy: -1 },
  { name: 'down', sx: 0, sy: 1 },
  { name: 'aslant up right', sx: 1, sy: -1 },
  { name: 'aslant down left', sx: -1, sy: 1 },
];

/** The pixels of a PNG of eight bits a channel with no interlace, as RGBA: the browser's own stills (as ground-textures.mjs reads them). */
function pixelsOf(bytes) {
  const width = bytes.readUInt32BE(16), height = bytes.readUInt32BE(20);
  const depth = bytes[24], colour = bytes[25], interlace = bytes[28];
  const channels = colour === 6 ? 4 : colour === 2 ? 3 : 0;
  if (depth !== 8 || channels === 0 || interlace !== 0) throw new Error(`a still of ${depth} bits, colour kind ${colour}, interlace ${interlace} is not read here`);
  const parts = [];
  for (let p = 8; p < bytes.length;) {
    const n = bytes.readUInt32BE(p);
    if (bytes.toString('latin1', p + 4, p + 8) === 'IDAT') parts.push(bytes.subarray(p + 8, p + 8 + n));
    p += n + 12;
  }
  const raw = inflateSync(Buffer.concat(parts));
  const line = width * channels;
  const out = new Uint8Array(width * height * 4);
  const cur = new Uint8Array(line), prev = new Uint8Array(line);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (line + 1)];
    for (let x = 0; x < line; x++) {
      const v = raw[y * (line + 1) + 1 + x];
      const left = x >= channels ? cur[x - channels] : 0, up = prev[x], ul = x >= channels ? prev[x - channels] : 0;
      let pred = 0;
      if (f === 1) pred = left;
      else if (f === 2) pred = up;
      else if (f === 3) pred = (left + up) >> 1;
      else if (f === 4) { const p = left + up - ul, pa = Math.abs(p - left), pb = Math.abs(p - up), pc = Math.abs(p - ul); pred = pa <= pb && pa <= pc ? left : pb <= pc ? up : ul; }
      cur[x] = (v + pred) & 255;
    }
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4;
      out[o] = cur[x * channels]; out[o + 1] = cur[x * channels + 1]; out[o + 2] = cur[x * channels + 2]; out[o + 3] = channels === 4 ? cur[x * channels + 3] : 255;
    }
    prev.set(cur);
  }
  return { width, height, px: out };
}

/** A picture of RGBA pixels as the bytes of a PNG (eight bits a channel, no interlace). */
function pngOf(width, height, px) {
  const chunk = (kind, body) => {
    const out = Buffer.alloc(body.length + 12);
    out.writeUInt32BE(body.length, 0);
    out.write(kind, 4, 'latin1');
    body.copy(out, 8);
    out.writeUInt32BE(crc32(out.subarray(4, 8 + body.length)), 8 + body.length);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0); head.writeUInt32BE(height, 4); head[8] = 8; head[9] = 6;
  // Each row is written as its difference from the row over it (the file format's filter 2): a painted ground packs smaller so.
  const line = width * 4;
  const raw = Buffer.alloc(height * (line + 1));
  for (let y = 0; y < height; y++) {
    const o = y * (line + 1);
    raw[o] = y === 0 ? 0 : 2;
    for (let x = 0; x < line; x++) raw[o + 1 + x] = y === 0 ? px[x] : (px[y * line + x] - px[(y - 1) * line + x]) & 255;
  }
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

/** A square of `side` pixels of a still about (cx, cy), kept inside the still. */
function cut(still, cx, cy) {
  const s = Math.min(side, still.width, still.height);
  const x0 = Math.max(0, Math.min(still.width - s, Math.round(cx - s / 2)));
  const y0 = Math.max(0, Math.min(still.height - s, Math.round(cy - s / 2)));
  const out = new Uint8Array(s * s * 4);
  for (let y = 0; y < s; y++) out.set(still.px.subarray(((y0 + y) * still.width + x0) * 4, ((y0 + y) * still.width + x0 + s) * 4), y * s * 4);
  return { side: s, px: out };
}

/** How many pixels of two squares differ. */
function differ(p, q) {
  let n = 0;
  for (let i = 0; i < p.px.length; i += 4) if (p.px[i] !== q.px[i] || p.px[i + 1] !== q.px[i + 1] || p.px[i + 2] !== q.px[i + 2]) n++;
  return n;
}

/** Four squares two by two, a gap of mid grey between. */
function sheetOf(panels) {
  const s = panels[0].side, gap = 8, GREY = 128, WHOLE = 255;
  const w = s * 2 + gap;
  const out = new Uint8Array(w * w * 4).fill(GREY);
  for (let i = 3; i < out.length; i += 4) out[i] = WHOLE;
  panels.forEach((p, i) => {
    const ox = (i % 2) * (s + gap), oy = Math.floor(i / 2) * (s + gap);
    for (let y = 0; y < s; y++) out.set(p.px.subarray(y * s * 4, (y + 1) * s * 4), ((oy + y) * w + ox) * 4);
  });
  return pngOf(w, w, out);
}

// The main the tree stands on is named by hand (--main): a clone that fetches no branch name holds a stale origin/main.
const main = typeof a.main === 'string' ? a.main : 'unnamed';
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
const fail = (why) => { failed = true; console.error(`aim stills: FAILED: ${why}`); };
const facts = { level: LEVEL, seed, window: name, side, most, linger, main, label, browser: version, drawing, weapons: [] };
const wrap = (x) => { let v = x % (2 * Math.PI); if (v > Math.PI) v -= 2 * Math.PI; if (v <= -Math.PI) v += 2 * Math.PI; return v; };
try {
  mkdirSync(at(`${OUT}/${label}`), { recursive: true });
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
  const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), LEVEL);
  if (!world.shared || world.faults.length) fail(`the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
  for (const w of WEAPONS.filter((x) => asked.includes(x.weapon))) {
    const row = { weapon: w.weapon, form: w.form, rides: [] };
    const panels = [];
    for (const r of RIDES) {
      let got;
      try {
        got = await page.evaluate(({ w, r, seed, most, linger, ROW }) => {
          const dev = window.sceneDev;
          const f = dev.aimRide(ROW, seed, w.weapon, w.form, w.line ?? '', w.stage ?? 0, w.weapon, w.phase ?? 'live', w.kind ?? '', r.sx, r.sy, most, linger);
          return { f, url: dev.png(1, 'none') };
        }, { w, r, seed, most, linger, ROW });
      } catch (e) {
        fail(`${w.weapon}, riding ${r.name}: the page threw: ${String(e.message ?? e).split('\n')[0]}`);
        continue;
      }
      const f = got.f;
      if (!f.found) fail(`${w.weapon}, riding ${r.name}: no live shape of it in ${f.steps} steps (${f.shapes} of its shapes stood at the end; overlay "${f.overlay}")`);
      const still = pixelsOf(pngBytes(got.url));
      panels.push(cut(still, f.x, f.y));
      const apart = Number.isNaN(f.points) ? null : wrap(f.points - f.wayAngle);
      row.rides.push({ ride: r.name, ...f, shapeLessWay: apart });
      console.log(`aim stills: ${w.weapon}, riding ${r.name}: tick ${f.tick}, ${f.kind || 'no shape'} ${f.phase}, the shape points ${Number.isNaN(f.points) ? 'no way' : f.points.toFixed(4)}, the scene's way ${f.wayAngle.toFixed(4)}${apart === null ? '' : `, apart ${apart.toFixed(4)}`}; his picture's side ${f.side}; ${f.enemies} bodies`);
    }
    if (panels.length === RIDES.length) {
      // THE PROOF: every pair of the four panels differs.
      row.pairs = [];
      for (let i = 0; i < panels.length; i++) for (let j = i + 1; j < panels.length; j++) {
        const n = differ(panels[i], panels[j]);
        row.pairs.push({ a: RIDES[i].name, b: RIDES[j].name, differ: n });
        if (!(n > 0)) fail(`${w.weapon}: the panels "${RIDES[i].name}" and "${RIDES[j].name}" are one picture`);
      }
      const file = `${OUT}/${label}/aim-${w.weapon}-${name}-main-${main}-${label}.${STILL_KIND}`;
      const bytes = sheetOf(panels);
      writeFileSync(at(file), bytes);
      row.sheet = file; row.bytes = bytes.length;
      console.log(`aim stills: ${w.weapon}: ${file} (${bytes.length} B); the least a pair of panels differs by: ${Math.min(...row.pairs.map((p) => p.differ))} pixels of ${panels[0].side * panels[0].side}`);
    }
    facts.weapons.push(row);
  }
  if (outside.length) fail(`the page asked for ${outside.length} outside addresses: ${outside.slice(0, 3).join(', ')}`);
  if (errors.length) fail(`the page's errors: ${errors.slice(0, 5).join(' | ')}`);
  await context.close();
} finally {
  await browser.close();
  await server.close();
}
writeFileSync(at(`${OUT}/${label}/FACTS.json`), JSON.stringify(facts, null, 2));
console.log(`aim stills: ${failed ? 'FAILED' : 'done'}: ${facts.weapons.length} weapons, window ${name}, main ${main}, label ${label}`);
process.exit(failed ? 1 : 0);
