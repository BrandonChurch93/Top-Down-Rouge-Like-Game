// THE TEXTURES THE GROUND LOOKS' LAYER IS DRAWN INTO, COUNTED ON A RIDE (the lead's order of Dec 5, 2026,
// 8:18 PM MT; the sheets' builder's probe of 8:17 PM MT, hunt.mjs, which this measure stands on):
//   node src/scenes/level/dev/ground-textures.mjs [--windows ipad,wide] [--views 0.75,1] [--level LA1.1]
//        [--seed 20261202] [--rider all] [--steps 18000] [--every 20] [--label after]
//        [--compare before,after] [--main SHA]
// THE ROW: on a ride eased from field_zoom_start the page holds at most ONE texture drawn into for the ground
// layer, no larger on a side than the layer's rectangle on the screen rounded up one step (ground-step.ts,
// capSide), and none stands when no ground look stands.
// 1. In node a rider of the bots (kept alive) rides the real rules in each window's own view from each start
//    of the field's zoom asked (RunStart.fieldZoomStart), and his inputs are kept: a ride the rules made.
// 2. The dev page (dev/index.html), the game's packs entered, plays that ride again step by step (startReplay)
//    and draws a picture every `every` steps. Before the page's first script the calls of the drawing context
//    are wrapped (as hunt.mjs wraps them): every texture that is the colour of a framebuffer and is DRAWN
//    INTO after the ride's start is known with its sides, and whether it still stands (deleteTexture).
//    At every picture the page says whether the ground looks' layer is shown and its rectangle on the canvas
//    (dev.ts, groundNow: the layer's own bounds, cut to the canvas, on whole pixels).
// 3. Exit 1 where, at any picture, more than one such texture stands; where one stands and no ground look
//    does; where one is larger on a side than the rectangle's rounded up one step; where the layer is shown
//    and is drawn into none (the measure would see nothing); where the ride showed no ground look at all;
//    or on an error of the page.
// 4. A STILL of the ride's step with the most ground shapes (the last such) at 100 percent, written to
//    out/work/scene/ground-cap/<label>/ (git ignores it), its name saying the window, the view and the main
//    the tree holds. --compare a,b: no ride; the stills of the two labels are read pixel by pixel, the WHOLE
//    still, and the pixels that differ are counted, with one control (two stills of one label differ); and
//    a sheet of each pair is written at 100 percent (the ground looks' rectangle with room about it: the
//    first label's, the second's, and the pixels that differ in white). Exit 1 where a pixel differs.
// The page is served by the pinned Vite from the source, with no build; the browser is the machine's own
// Chromium through playwright-core, headless.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync, inflateSync } from 'node:zlib';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { openRules } from '../../../../tools/lib/replay-run.mjs';
import { windowStart } from '../../../../tools/lib/judged-ride.mjs';

// The kind of the stills, kept as a word of its own (tests/scenes/level/standins.test.ts lets only still.mjs name a picture file outright).
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const ALL_WINDOWS = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
const names = typeof a.windows === 'string' ? a.windows.split(',') : ALL_WINDOWS;
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`ground textures: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const riderAsk = typeof a.rider === 'string' ? a.rider : 'all';
// The script's own patience: how far the ride is played and how often a picture is drawn.
const maxSteps = typeof a.steps === 'string' ? Number(a.steps) : 18000;
const every = typeof a.every === 'string' ? Number(a.every) : 20;
const label = typeof a.label === 'string' ? a.label : 'now';
const ROW = 'computer';
const OUT = 'out/work/scene/ground-cap';
const PAGE = '/src/scenes/level/dev/index.html';
const MB = 1024 * 1024;

/** The pixels of a PNG of eight bits a channel with no interlace, as RGBA: the browser's own stills. */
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

/** A picture of RGBA pixels as the bytes of a PNG (eight bits a channel, no filter, no interlace). */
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
  const raw = Buffer.alloc(height * (width * 4 + 1));
  for (let y = 0; y < height; y++) Buffer.from(px.buffer, px.byteOffset + y * width * 4, width * 4).copy(raw, y * (width * 4 + 1) + 1);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

/** How many pixels of two stills differ, and by how much at the most on a channel; the two read, for a sheet. */
function differ(fileA, fileB) {
  const p = pixelsOf(readFileSync(at(fileA))), q = pixelsOf(readFileSync(at(fileB)));
  if (p.width !== q.width || p.height !== q.height) throw new Error(`${fileA} is ${p.width} by ${p.height} and ${fileB} is ${q.width} by ${q.height}`);
  let n = 0, most = 0;
  for (let i = 0; i < p.px.length; i += 4) {
    let d = 0;
    for (let c = 0; c < 4; c++) d = Math.max(d, Math.abs(p.px[i + c] - q.px[i + c]));
    if (d > 0) n++;
    if (d > most) most = d;
  }
  return { pixels: p.width * p.height, differ: n, most, p, q };
}

/**
 * The sheet of one still of two labels, at 100 percent: the ground looks' rectangle of the still's step and
 * `pad` pixels about it, cut from the first still, from the second, and a third panel that is white on every
 * pixel where the two differ and black elsewhere. A gap of mid grey stands between the panels.
 */
function pairSheet(p, q, rect, pad) {
  const x0 = Math.max(0, rect.x - pad), y0 = Math.max(0, rect.y - pad);
  const x1 = Math.min(p.width, rect.x + rect.w + pad), y1 = Math.min(p.height, rect.y + rect.h + pad);
  const w = x1 - x0, h = y1 - y0, gap = 8, GREY = 128, WHOLE = 255;
  const width = w * 3 + gap * 2;
  const out = new Uint8Array(width * h * 4).fill(GREY);
  for (let i = 3; i < out.length; i += 4) out[i] = WHOLE;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const from = ((y0 + y) * p.width + x0 + x) * 4;
      let same = true;
      for (let c = 0; c < 4; c++) {
        out[(y * width + x) * 4 + c] = p.px[from + c];
        out[(y * width + w + gap + x) * 4 + c] = q.px[from + c];
        if (p.px[from + c] !== q.px[from + c]) same = false;
      }
      const third = (y * width + 2 * (w + gap) + x) * 4;
      out[third] = out[third + 1] = out[third + 2] = same ? 0 : WHOLE;
    }
  }
  return pngOf(width, h, out);
}

if (typeof a.compare === 'string') {
  const [one, two] = a.compare.split(',');
  const files = existsSync(at(`${OUT}/${one}`)) ? readdirSync(at(`${OUT}/${one}`)).filter((f) => f.endsWith(`.${STILL_KIND}`)).sort() : [];
  if (files.length === 0) { console.error(`ground textures: no still stands under ${OUT}/${one}`); process.exit(1); }
  let bad = false;
  const rows = [];
  // The ground looks' rectangle at each still's step, as the page said it when the first label's still was made.
  const rects = new Map(JSON.parse(readFileSync(at(`${OUT}/${one}/FACTS.json`), 'utf8')).rides.filter((r) => r.still && r.stillRect).map((r) => [r.still.file.split('/').pop(), r.stillRect]));
  const SHEETS = `${OUT}/PAIR-${one}-${two}`;
  // The room about the rectangle on a sheet, in pixels: the script's own.
  const PAD_PX = 48;
  mkdirSync(at(SHEETS), { recursive: true });
  for (const f of files) {
    if (!existsSync(at(`${OUT}/${two}/${f}`))) { console.error(`ground textures: ${OUT}/${two}/${f} is missing`); bad = true; continue; }
    const { p, q, ...d } = differ(`${OUT}/${one}/${f}`, `${OUT}/${two}/${f}`);
    const row = { still: f, ...d, sha256: [one, two].map((l) => createHash('sha256').update(readFileSync(at(`${OUT}/${l}/${f}`))).digest('hex')) };
    const rect = rects.get(f);
    if (rect) {
      const bytes = pairSheet(p, q, rect, PAD_PX);
      row.sheet = { file: `${SHEETS}/${f.replace(/^ground-/, `pair-${one}-${two}-`)}`, bytes: bytes.length, rect };
      writeFileSync(at(row.sheet.file), bytes);
    } else { console.error(`ground textures: ${OUT}/${one}/FACTS.json holds no rectangle for ${f}`); bad = true; }
    rows.push(row);
    console.log(`ground textures: ${f}: ${d.differ} of ${d.pixels} pixels differ between "${one}" and "${two}"${d.differ ? ` (the most on a channel: ${d.most} of 255)` : ''}${row.sheet ? `; sheet ${row.sheet.file} (${row.sheet.bytes} B; the rectangle ${rect.w} by ${rect.h} px at ${rect.x}, ${rect.y})` : ''}`);
    if (d.differ > 0) bad = true;
  }
  // The control: the counter counts. Two stills of one label that show two views are not one picture.
  if (files.length > 1) {
    const d = differ(`${OUT}/${one}/${files[0]}`, `${OUT}/${one}/${files[1]}`).differ;
    console.log(`ground textures: CONTROL: ${files[0]} against ${files[1]} of "${one}": ${d} pixels differ`);
    if (!(d > 0)) { console.error('ground textures: FAILED: the control reads no pixel apart: the counter does not bite'); bad = true; }
  }
  writeFileSync(at(`${OUT}/COMPARE-${one}-${two}.json`), JSON.stringify(rows, null, 2) + '\n');
  process.exit(bad ? 1 : 0);
}

const views = (typeof a.views === 'string' ? a.views.split(',') : ['0.75', '1']).map(Number);
// The main the tree stands on is named by hand (--main): a clone that fetches no branch name holds a stale origin/main.
const main = typeof a.main === 'string' ? a.main : 'unnamed';

// 1. The rides.
const rules = await openRules();
const rides = [];
let step = 128;
try {
  const bots = await rules.load('bots/index.ts');
  const kinds = await rules.load('src/scenes/level/kinds.ts');
  const cap = await rules.load('src/scenes/level/ground-step.ts');
  step = cap.CAP_STEP_PX;
  const { sim, data } = rules;
  const read = (f) => readFileSync(at(f), 'utf8');
  const score = bots.readCardScore(read(bots.MODEL_FILE)).value;
  const recipes = bots.readRecipes(read(bots.SYSTEMS_FILE), read(bots.BUILD_FILE), bots.weaponIdsByName(data)).value;
  for (const name of names) {
    const ws = await windowStart(rules, cfg, name);
    for (const view of views) {
      const start = bots.riderStart(riderAsk, { level, view: ws.view, modelWay: false, data });
      start.keptAlive = true;
      start.fieldZoomStart = view;
      const run = sim.createSim(structuredClone(start), seed, ws.capRow, sim.buildModules(), { data, buildCommit: '' });
      // The rider takes the fight's boss body as solid, as every rider the tables are made by (bots/policy.ts,
      // RIDES_WITH; the riders' builder's line of Dec 7, 2026, 5:56 AM MT): this page needs him nowhere at her body.
      // Before RIDERS-BB joins the name is absent and the spread lays nothing.
      const mind = bots.makeMind({ ...bots.RIDES_WITH, data, seed, score, recipes, modelWay: false, lord: bots.levelFactsOf(level, data).lord });
      const st = run.state;
      const seen = {};
      let steps = 0, most = 0, stillStep = 0, groundSteps = 0;
      while (st.run.end === null && steps < maxSteps) {
        run.step(bots.decide(st, mind));
        steps++;
        const ground = st.shapes.filter((w) => kinds.isGroundShape(w.weapon));
        if (ground.length > 0) groundSteps++;
        for (const w of ground) seen[w.weapon] = (seen[w.weapon] ?? 0) + 1;
        // The still's step: a step a picture is drawn at, the last with the most ground shapes (the later, the fuller the field).
        if (steps % every === 0 && ground.length > 0 && ground.length >= most) { most = ground.length; stillStep = steps; }
      }
      const replay = run.replay();
      rides.push({ name, view, replay, steps, stillStep, most, groundSteps, seen, zoomAtEnd: st.view.zoom });
      console.log(`ground textures: ${name} from ${view}: ridden ${steps} steps (the view's zoom ${st.view.zoom.toFixed(4)} at the end); steps a ground look stood ${groundSteps} ${JSON.stringify(seen)}; the still at step ${stillStep} (${most} ground shapes)`);
    }
  }
} finally {
  await rules.close();
}

// What stands in the page before its first script: the drawing context's calls wrapped (after hunt.mjs).
const HOOK = `(() => {
  const P = WebGL2RenderingContext.prototype;
  const H = window.__targets = { error: null };
  let n = 0; const ids = new WeakMap(); const info = new Map();
  const st = { fb: null, unit: 0, bound: new Map() }; const fbTex = new WeakMap();
  const wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { try { f.call(this, a); } catch (e) { H.error = String(e); } return o.apply(this, a); }; };
  wrap('activeTexture', function (a) { st.unit = a[0]; });
  wrap('bindTexture', function (a) { if (a[0] === this.TEXTURE_2D) st.bound.set(st.unit, a[1]); });
  wrap('bindFramebuffer', function (a) { if (a[0] !== this.READ_FRAMEBUFFER) st.fb = a[1]; });
  wrap('framebufferTexture2D', function (a) { if (st.fb && a[1] === this.COLOR_ATTACHMENT0) fbTex.set(st.fb, a[3]); });
  const size = (w, h) => {
    const t = st.bound.get(st.unit); if (!t) return;
    let id = ids.get(t); if (id === undefined) { id = ++n; ids.set(t, id); }
    const was = info.get(id);
    if (was) { was.w = w; was.h = h; } else info.set(id, { id, w, h, drawn: false });
  };
  wrap('texImage2D', function (a) { if (a[0] !== this.TEXTURE_2D || a[1] !== 0) return; if (a.length >= 9) size(a[3], a[4]); else { const s = a[5]; size(s.width ?? s.videoWidth ?? 0, s.height ?? s.videoHeight ?? 0); } });
  wrap('texStorage2D', function (a) { if (a[0] === this.TEXTURE_2D) size(a[3], a[4]); });
  wrap('deleteTexture', function (a) { const id = a[0] && ids.get(a[0]); if (id !== undefined) info.delete(id); });
  const drawn = function () { if (!st.fb) return; const t = fbTex.get(st.fb); const i = t && info.get(ids.get(t)); if (i) i.drawn = true; };
  for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) wrap(k, drawn);
  const rbs = new Map(); let rb = null;
  wrap('bindRenderbuffer', function (a) { rb = a[1]; });
  wrap('renderbufferStorage', function (a) { if (rb) rbs.set(rb, { w: a[2], h: a[3], samples: 1 }); });
  wrap('renderbufferStorageMultisample', function (a) { if (rb) rbs.set(rb, { w: a[3], h: a[4], samples: Math.max(1, a[1]) }); });
  wrap('deleteRenderbuffer', function (a) { rbs.delete(a[0]); });
  // From now on: no texture counts as drawn into until it is drawn into again.
  H.begin = () => { for (const i of info.values()) i.drawn = false; };
  // The textures drawn into since begin() that still stand, and the buffers beside the textures (stencil, depth).
  H.stand = () => [...info.values()].filter((i) => i.drawn).map((i) => ({ id: i.id, w: i.w, h: i.h }));
  H.buffers = () => [...rbs.values()].map((i) => ({ w: i.w, h: i.h, samples: i.samples }));
})();`;

// 2. to 4. The page.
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
const fail = (why) => { failed = true; console.error(`ground textures: FAILED: ${why}`); };
const facts = { level, seed, rider: riderAsk, maxSteps, every, stepPx: step, main, label, browser: version, drawing, rides: [] };
const side = (px) => Math.ceil(px / step) * step;
try {
  mkdirSync(at(`${OUT}/${label}`), { recursive: true });
  for (const ride of rides) {
    const { name, view } = ride;
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    await context.addInitScript(HOOK);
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
    const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
    if (!world.shared || world.faults.length) fail(`${name}: the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
    await page.evaluate((file) => { window.sceneDev.startReplay(file); window.sceneDev.show(1, 'none'); window.__targets.begin(); }, ride.replay);
    const who = `${name} from ${view}`;
    const row = { window: name, width, height, view, steps: ride.steps, stillStep: ride.stillStep, groundSteps: ride.groundSteps, seen: ride.seen, pictures: 0, picturesWithGround: 0, mostStanding: 0, standingWithNoGround: 0, overASide: 0, drawnIntoNone: 0, sizes: {}, greatestRect: null, firstFault: null, still: null };
    let stillUrl = null;
    for (let done = 0; done < ride.steps;) {
      const to = Math.min(ride.steps, done + 600);
      const got = await page.evaluate(({ done, to, every, stillStep }) => {
        const dev = window.sceneDev; const H = window.__targets; const pictures = []; let url = null;
        for (let at = done; at < to;) {
          const n = Math.min(every, to - at);
          dev.replayOn(n); at += n;
          dev.show(1, 'none');
          pictures.push({ step: at, ground: dev.groundNow(), stand: H.stand() });
          if (at === stillStep) url = dev.png(1, 'none');
        }
        return { pictures, url, buffers: H.buffers(), error: H.error };
      }, { done, to, every, stillStep: ride.stillStep });
      if (got.error) fail(`${who}: the wrapped calls threw: ${got.error}`);
      if (got.url) stillUrl = got.url;
      for (const p of got.pictures) {
        // The page's ride is the rules' ride: at the still's step the state holds what the ride in node held.
        if (p.step === ride.stillStep) {
          row.stillRect = p.ground.rect;
          if (p.ground.shapes !== ride.most) fail(`${who}: at step ${p.step} the page's state holds ${p.ground.shapes} ground shapes and the ride in node held ${ride.most}: the page did not ride the same ride`);
        }
        row.pictures++;
        const shown = p.ground.shown && p.ground.rect !== null;
        if (shown) row.picturesWithGround++;
        if (p.stand.length > row.mostStanding) row.mostStanding = p.stand.length;
        for (const t of p.stand) row.sizes[`${t.w}x${t.h}`] = (row.sizes[`${t.w}x${t.h}`] ?? 0) + 1;
        if (shown && (!row.greatestRect || p.ground.rect.w * p.ground.rect.h > row.greatestRect.w * row.greatestRect.h)) row.greatestRect = { ...p.ground.rect, step: p.step };
        let fault = null;
        if (p.stand.length > 1) fault = `${p.stand.length} textures drawn into stand (${p.stand.map((t) => `${t.w}x${t.h}`).join(', ')})`;
        if (!shown && p.stand.length > 0) { row.standingWithNoGround++; fault ??= `no ground look is shown and ${p.stand.map((t) => `${t.w}x${t.h}`).join(', ')} stands`; }
        if (shown && p.stand.length === 0) { row.drawnIntoNone++; fault ??= `the ground looks are shown on ${p.ground.rect.w} by ${p.ground.rect.h} px and are drawn into no texture`; }
        if (shown) for (const t of p.stand) if (t.w > side(p.ground.rect.w) || t.h > side(p.ground.rect.h)) { row.overASide++; fault ??= `a texture of ${t.w}x${t.h} stands for a rectangle of ${p.ground.rect.w} by ${p.ground.rect.h} px (one step up: ${side(p.ground.rect.w)} by ${side(p.ground.rect.h)})`; break; }
        if (fault && !row.firstFault) row.firstFault = { step: p.step, fault };
      }
      row.buffers = got.buffers;
      done = to;
    }
    row.bytesAtEnd = { buffers: row.buffers.reduce((sum, b) => sum + b.w * b.h * 4 * b.samples, 0) };
    if (stillUrl) {
      const bytes = pngBytes(stillUrl);
      const file = `${OUT}/${label}/ground-${name}-view-${view.toFixed(2)}-step-${ride.stillStep}-main-${main}.${STILL_KIND}`;
      writeFileSync(at(file), bytes);
      row.still = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
    }
    console.log(`ground textures: ${who} (${width}x${height}): ${row.pictures} pictures, ${row.picturesWithGround} with the ground looks shown; textures drawn into: at most ${row.mostStanding} standing at once, sizes by pictures ${JSON.stringify(row.sizes)}; pictures with one standing and no ground look ${row.standingWithNoGround}; with one over the rectangle's step ${row.overASide}; shown and drawn into none ${row.drawnIntoNone}; the greatest rectangle ${row.greatestRect ? `${row.greatestRect.w} by ${row.greatestRect.h} px at step ${row.greatestRect.step}` : 'none'}; buffers at the end ${(row.bytesAtEnd.buffers / MB).toFixed(1)} MB${row.still ? `; still ${row.still.file}` : ''}`);
    if (row.picturesWithGround === 0) fail(`${who}: the ride showed no ground look: nothing is measured`);
    if (row.firstFault) fail(`${who}: step ${row.firstFault.step}: ${row.firstFault.fault} (pictures: ${row.mostStanding} at once at the most, ${row.standingWithNoGround} with no ground look, ${row.overASide} over a step, ${row.drawnIntoNone} into none)`);
    if (errors.length || outside.length) fail(`${who}: errors ${errors.join(' | ') || 'none'}; asked of another site ${outside.join(' ') || 'nothing'}`);
    facts.rides.push(row);
    await context.close();
  }
  facts.passed = !failed;
  writeFileSync(at(`${OUT}/${label}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
console.log(`ground textures: ${failed ? 'FAILED' : 'passed'}; facts ${OUT}/${label}/FACTS.json`);
process.exit(failed ? 1 : 0);
