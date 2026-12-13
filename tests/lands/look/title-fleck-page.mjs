// O1614 ON THE BUILT PAGE, A PRINTED MEASURE AND NO CURE (the keeper's row of Dec 10, 2026, 2:24 PM MT: "O1614, a
// small dark fleck above the upper left of the first letter D of the Title's lettering on the upright phone, about
// 3 by 8 px, seen by the lead near x 127 y 522 of a still of main 1fe21cdc ... Floor reader 10 found it NOT
// standing at Text 100 on three moments on a build that was not bare main: the D's gold face from x 101 y 530, no
// group of 3 or more pixels 12 darker than its surround in the band 45 px above the D. Left and yours: the same
// measure on your page of bare main 57b00891 at Text 100, 125 and 150; then the other windows if your disk
// carries them. A printed measure serves"). Not a test and not a part of the site; no file of src is touched.
//   node tests/lands/look/title-fleck-page.mjs                 every Title file of every judged window
//   STILL_FAMILY=upright_phone                                 only the window of that family
//   STILL_MOMENT=<part of a moment's name>                     only the moments whose name holds it
//   STILL_KEEP=1                                               the band of each still is kept, a small PNG, in out/work/
//
// HOW IT READS. dist/ is served on this machine alone (the build is NOT made by this tool: it says when dist/ was
// made); each window of config/showcase.json is opened in capture mode and each moment of src/ui/layouts/title/
// of the family the page itself names is opened from outside at its Text size and drawn by the page's own
// painter (as tests/lands/look/title-rider-page.mjs and tests/ui/stills/screens3.mjs do). No still is kept.
// THE LETTER: the same file is handed to the game's own `withPaintings` and composer (loaded from src/ by Vite);
// the room of the layout's lettering word is the composer's; in it, the lettering's paint is every px of the still
// that differs from the painting under it (the family's shipped painting, made the size the composer and `lay`
// say, by the pipeline's resampler), and the first letter's upper left is the first column that holds as many px
// of that paint as the band is high (a stem, not a stray px) and, over the band's width right of it, the first
// row that holds a group's worth of it. THE BAND: the rows the keeper's row names above that row, from as many px left of the letter's first
// column to twice as many right of it (PICK, mine, rule 24: "above the upper left of the first letter"; the
// lead's place lay 26 px right of the gold face's left). THE MEASURE, twice: (1) what the page laid over the
// painting there: groups of px that differ from the painting under them by the row's figure or more, the darker
// ones named; (2) floor reader 10's, as the keeper's row words it, on the still alone: groups of px darker than
// their surround by that figure, and beside it the same count on the painting alone (a mark of the painting's
// own is no fleck of the page). A group is px that touch, side or corner.
//
// WHAT IS NOT READ: a real device; a moment where a veil lies over the painting in the band (said by name, not
// measured); the look (the guard); a page built from another tree than dist/ was made from.
//
// No number of the game is typed. BAND, DARK and GROUP are the keeper's row's own figures; the rest are this
// tool's reading aids and patience, named.
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { at, config } from '../../../tools/lib.mjs';
import { launch, openPage, pngBytes, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';
import { decodePng, encodePng } from '../../../pipeline/art/lib/png.mjs';
import { decodeWebp } from '../../../pipeline/art/lib/webp.mjs';
import { crop, resize } from '../../../pipeline/art/lib/image.mjs';

/** The screen the row names, and the layout's own name of its lettering. */
const SCREEN = 'title';
const LETTERING = 'lettering word';
/** The folder the register's `file` of a row is read from, as the page reads it. */
const SHIPPED = 'public/assets/ui';
const OUT = 'out/work/stills/look/title-fleck';
/** THE ROW'S OWN FIGURES (the keeper's row, floor reader 10's measure): the band's height above the letter in px, how much darker a px must be (of 255), and the least px of a group. */
const BAND = 45;
const DARK = 12;
const GROUP = 3;
/** A reading aid of mine: a px's surround is the box this many px about it, each way; its middle value is taken. */
const SURROUND = 6;
/** The frames with no file in flight after which the page is taken as settled. */
const LOOKS = 30;
const [RED, GREEN, BLUE, BYTES] = [0, 1, 2, 4];
/** The weights by which a px's three colours make its light (the common ones of a picture's luma). */
const LIGHT = [0.299, 0.587, 0.114];

const only = process.env.STILL_MOMENT ?? '';
const onlyFamily = process.env.STILL_FAMILY ?? '';
const keep = process.env.STILL_KEEP !== undefined;

// THE GAME'S OWN RULES, loaded from src/ (no page is served by this server).
const vite = await createServer({ configFile: at('vite.config.ts'), root: at('.'), logLevel: 'error', appType: 'custom', cacheDir: at('out/work/look/.vite'), server: { middlewareMode: true, hmr: false, watch: null } });
const load = (path) => vite.ssrLoadModule(path);
const { paintingOf, withPaintings } = await load('/src/app/title-art.ts');
const { compose } = await load('/src/ui/compose.ts');
const { COMMITTED, lay, wellOf } = await load('/src/ui/kit-register.ts');
const { FAMILIES, layoutWindow, referenceInsets, referenceSize } = await load('/src/ui/window-rule.ts');
const { nameOf, words } = await load('/src/ui/words.ts');

const register = COMMITTED;
const has = (part) => register.parts[part] !== undefined;

/** The family's judged window, as tests/lands/look/title-rider-px.test.ts makes it. */
function windowOf(family) {
  const ref = referenceSize(family);
  return { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== FAMILIES[0], insets: referenceInsets(family) };
}

/** Where the composer puts the lettering's room and, with `lay`, the family's painting, whole. */
function composedOf(file, family) {
  const win = windowOf(family);
  const items = compose(withPaintings(file, has), layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, cut: has, well: (piece, rect) => wellOf(register, piece, rect) }).items;
  const named = file.elements.find((el) => el.name === LETTERING);
  const word = named?.text_key === undefined ? null : words(named.text_key);
  const room = word === null ? null : items.find((item) => item.kind === 'text' && item.text === word)?.rect ?? null;
  const painting = items.flatMap((item) => {
    if (item.kind === 'text' || item.piece === undefined || item.piece.part !== paintingOf(family)) return [];
    const laid = lay(register, item.piece, item.rect);
    return laid.kind === 'whole' ? [{ x: laid.x, y: laid.y, width: laid.width, height: laid.height }] : [];
  })[0] ?? null;
  return { room, painting, win };
}

const paintings = new Map();
/** The family's shipped painting at the px it is drawn at (the pipeline's own resampler), kept by family and size. */
function paintingAt(family, width, height) {
  const key = `${family} ${width} ${height}`;
  if (!paintings.has(key)) paintings.set(key, resize(decodeWebp(readFileSync(at(SHIPPED, register.parts[paintingOf(family)].file))), width, height));
  return paintings.get(key);
}

const light = (img, x, y) => {
  const a = (y * img.width + x) * BYTES;
  return img.data[a + RED] * LIGHT[RED] + img.data[a + GREEN] * LIGHT[GREEN] + img.data[a + BLUE] * LIGHT[BLUE];
};

/** The groups of px that touch (side or corner) among those `marked` in a box, each with its count and its own box. */
function groupsOf(x0, y0, x1, y1, marked) {
  const [w, h] = [x1 - x0, y1 - y0];
  const seen = new Uint8Array(w * h);
  const groups = [];
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      if (seen[y * w + x] || !marked(x0 + x, y0 + y)) continue;
      const stack = [[x, y]];
      seen[y * w + x] = 1;
      const g = { px: 0, left: x0 + x, top: y0 + y, right: x0 + x, bottom: y0 + y };
      while (stack.length > 0) {
        const [cx, cy] = stack.pop();
        g.px += 1;
        g.left = Math.min(g.left, x0 + cx); g.right = Math.max(g.right, x0 + cx); g.top = Math.min(g.top, y0 + cy); g.bottom = Math.max(g.bottom, y0 + cy);
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            const [nx, ny] = [cx + dx, cy + dy];
            if (nx < 0 || ny < 0 || nx >= w || ny >= h || seen[ny * w + nx] || !marked(x0 + nx, y0 + ny)) continue;
            seen[ny * w + nx] = 1;
            stack.push([nx, ny]);
          }
        }
      }
      if (g.px >= GROUP) groups.push(g);
    }
  }
  return groups.sort((a, b) => b.px - a.px);
}
const said = (groups) => (groups.length === 0 ? 'NONE' : `${groups.length} (${groups.slice(0, GROUP).map((g) => `${g.px} px, ${g.right - g.left + 1} x ${g.bottom - g.top + 1} at ${g.left}, ${g.top}`).join('; ')}${groups.length > GROUP ? '; ...' : ''})`);

/** One still of the page: the line of the measure, or why it is not one. */
function measure(still, composed, family) {
  const { room, painting } = composed;
  const [gx, gy] = [Math.round(painting.x), Math.round(painting.y)];
  const land = paintingAt(family, Math.round(painting.width), Math.round(painting.height));
  const inLand = (x, y) => x - gx >= 0 && y - gy >= 0 && x - gx < land.width && y - gy < land.height;
  const under = (x, y) => light(land, x - gx, y - gy);
  const over = (x, y) => inLand(x, y) && Math.abs(light(still, x, y) - under(x, y)) >= DARK;
  // The lettering's first paint: its first column in the room, and the first row of the paint within the band's reach right of it.
  const [rx0, ry0, rx1, ry1] = [Math.max(0, Math.floor(room.x)), Math.max(0, Math.floor(room.y)), Math.min(still.width, Math.ceil(room.x + room.width)), Math.min(still.height, Math.ceil(room.y + room.height))];
  // A letter's stem, not a stray px or the thin end of the rule under the word: the first column that holds as many px of the page's paint as the band is high.
  let left = null;
  for (let x = rx0; x < rx1 && left === null; x += 1) {
    let n = 0;
    for (let y = ry0; y < ry1; y += 1) if (over(x, y)) n += 1;
    if (n >= BAND) left = x;
  }
  if (left === null) return { key: 'none', line: `the lettering's room is ${room.width.toFixed(1)} x ${room.height.toFixed(1)} px at ${room.x.toFixed(1)}, ${room.y.toFixed(1)}: NO paint of the page found in it over the painting: not measured` };
  let top = null;
  for (let y = ry0; y < ry1 && top === null; y += 1) {
    let n = 0;
    for (let x = left; x < Math.min(rx1, left + BAND); x += 1) if (over(x, y)) n += 1;
    if (n >= GROUP) top = y;
  }
  const [bx0, by0, bx1, by1] = [Math.max(0, left - BAND), Math.max(0, top - BAND), Math.min(still.width, left + BAND + BAND), top];
  let far = 0;
  let n = 0;
  for (let y = by0; y < by1; y += 1) for (let x = bx0; x < bx1; x += 1) if (inLand(x, y)) { far += Math.abs(light(still, x, y) - under(x, y)); n += 1; }
  const mean = n === 0 ? 0 : far / n;
  const place = `the lettering's first paint (its upper left) at ${left}, ${top}; the band ${bx1 - bx0} x ${by1 - by0} px at ${bx0}, ${by0}`;
  if (mean >= DARK) return { key: `veil ${left} ${top}`, line: `${place}: the still differs from the painting by ${mean.toFixed(1)} of 255 over the whole band, a veil or another part lies over the painting there: NOT MEASURED` };
  const laid = groupsOf(bx0, by0, bx1, by1, over);
  const darker = groupsOf(bx0, by0, bx1, by1, (x, y) => inLand(x, y) && under(x, y) - light(still, x, y) >= DARK);
  // Floor reader 10's, on a picture alone: a px darker than the middle value of its surround by the row's figure.
  const middles = (img, ox, oy) => (x, y) => {
    const all = [];
    for (let dy = -SURROUND; dy <= SURROUND; dy += 1) for (let dx = -SURROUND; dx <= SURROUND; dx += 1) {
      const [sx, sy] = [x + dx - ox, y + dy - oy];
      if (sx >= 0 && sy >= 0 && sx < img.width && sy < img.height) all.push(light(img, sx, sy));
    }
    all.sort((a, b) => a - b);
    return all[Math.floor(all.length / 2)] - light(img, x - ox, y - oy) >= DARK;
  };
  const alone = groupsOf(bx0, by0, bx1, by1, middles(still, 0, 0));
  const ofLand = groupsOf(bx0, by0, bx1, by1, (x, y) => inLand(x, y) && middles(land, gx, gy)(x, y));
  return {
    key: [left, top, said(laid), said(darker), said(alone), said(ofLand)].join('|'),
    line: `${place}; the still differs from the painting by ${mean.toFixed(2)} of 255 over the band; `
      + `(1) LAID BY THE PAGE OVER THE PAINTING in the band, groups of ${GROUP} px or more that differ from the painting under them by ${DARK} or more: ${said(laid)}; of them DARKER than the painting: ${said(darker)}; `
      + `(2) ON THE STILL ALONE, groups of ${GROUP} px or more ${DARK} or more darker than the middle of their surround (${SURROUND} px about): ${said(alone)}; the same on the painting alone: ${said(ofLand)}`,
    band: [bx0, by0, bx1, by1],
  };
}

/** Resolves when the page has had no file in flight for a few looks in a row (a look is one frame of the page). */
async function quiet(page, flying) {
  for (let still = 0; still < LOOKS; still = flying.size === 0 ? still + 1 : 0) await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done())));
}

const held = readdirSync(at('src/ui/layouts', SCREEN)).filter((f) => f.endsWith('.json')).sort().map((f) => ({ f, file: JSON.parse(readFileSync(at('src/ui/layouts', SCREEN, f), 'utf8')) }));
const site = await serveDist();
const { browser } = await launch();
const out = [];
try {
  for (const [name, { width, height }] of Object.entries(windowsOf(config()))) {
    const p = await openPage(browser, site.url, { width, height, mode: 'capture', window: name });
    await p.page.goto(`${site.url}?mode=capture&window=${encodeURIComponent(name)}&scene=game`, { waitUntil: 'load' });
    await p.page.evaluate(() => window.showcase.ready);
    const family = (await p.page.evaluate(() => window.showcase.layout())).family;
    if (onlyFamily !== '' && family !== onlyFamily) { await p.close(); continue; }
    const files = held.flatMap(({ f, file }) => {
      if (file.shape !== family) return [];
      const size = /_(t[0-9]+)\.json$/.exec(f)?.[1] ?? '';
      const end = `_${family}${size === '' ? '' : `_${size}`}.json`;
      const moment = f.slice(0, -end.length);
      return moment.includes(only) ? [{ f, file, size, moment }] : [];
    });
    const flying = new Set();
    p.page.on('request', (r) => flying.add(r));
    for (const done of ['requestfinished', 'requestfailed']) p.page.on(done, (r) => flying.delete(r));
    const groups = new Map();
    const faults = [];
    let made = 0;
    for (const size of [...new Set(files.map((x) => x.size))].sort()) {
      if (size !== '') await p.page.evaluate((pct) => window.showcase.setTextSize(pct), Number(size.slice(1)));
      for (const one of files.filter((x) => x.size === size)) {
        await p.page.evaluate(([s, m]) => window.showcase.openScreen(s, m), [SCREEN, one.moment]);
        // The kit's pictures are asked for when a screen is first painted: draw it, wait until no file is in flight, draw it again.
        await p.page.evaluate(() => window.showcase.renderGame());
        await quiet(p.page, flying);
        await p.page.evaluate(() => window.showcase.renderGame());
        const still = decodePng(pngBytes(await p.page.evaluate(() => window.showcase.gamePng())), one.f);
        made += 1;
        const composed = composedOf(one.file, family);
        if (still.width !== composed.win.width || still.height !== composed.win.height) { faults.push(`${one.f}: the page's still is ${still.width} x ${still.height} px, the family's judged window is ${composed.win.width} x ${composed.win.height}: not measured`); continue; }
        if (composed.room === null || composed.painting === null) { faults.push(`${one.f}: the composer gives no room of the lettering or lays no whole painting: not measured`); continue; }
        const got = measure(still, composed, family);
        if (keep && got.band !== undefined) {
          mkdirSync(at(OUT), { recursive: true });
          writeFileSync(at(OUT, `${one.f.slice(0, -'.json'.length)}_band.png`), encodePng(crop(still, got.band[0], got.band[1], got.band[2], got.band[3] + BAND)));
        }
        const group = groups.get(got.key) ?? { line: got.line, names: [] };
        group.names.push(one.f);
        groups.set(got.key, group);
      }
    }
    for (const fault of p.faults) faults.push(`the page said: ${fault}`);
    await p.close();
    out.push(`THE WINDOW ${name}, ${width} x ${height} px, the family ${family}: ${made} stills of the page's own painter`);
    for (const { line, names } of groups.values()) out.push(`  ${names.length} files (${names.join(', ')}): ${line}`);
    for (const fault of faults) out.push(`  NOT MEASURED OR A FAULT OF THE PAGE: ${fault}`);
  }
} finally {
  await browser.close();
  await site.close?.();
  await vite.close();
}

console.log(`O1614 ON THE BUILT PAGE, MEASURED (dist/ made ${statSync(at('dist', 'index.html')).mtime.toISOString()}; the band: the ${BAND} rows above the lettering's first paint, from ${BAND} px left of its first column to ${BAND + BAND} px right of it; a group: px that touch, side or corner):\n${out.join('\n')}`);
