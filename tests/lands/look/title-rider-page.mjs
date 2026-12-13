// O1615'S LEFTOVER ON THE BUILT PAGE, A PRINTED MEASURE AND NO CURE (the keeper's row of Dec 10, 2026, 2:10 PM MT:
// "THE BUILT PAGE. Title, upright phone, main 57b00891: where the page's own painter draws the rider against the
// painting's ground, without a notice and with one (cannot_save), as measured px, a test or a printed measure
// alone, no file of src."). Not a test and not a part of the site; no file of the kit's or of src is touched.
//   node tests/lands/look/title-rider-page.mjs            every Title file of the upright phone
//   STILL_MOMENT=<part of a moment's name>               only the moments whose name holds it
//
// HOW IT READS. (1) THE PAGE: dist/ is served on this machine alone (tools/browser.mjs; the build is NOT made by
// this tool: it says when dist/ was made), the window of config/showcase.json whose family the page itself calls
// the upright phone is opened in capture mode, and each moment of src/ui/layouts/title/ of that family is opened
// from outside at its Text size (window.showcase.openScreen, as tests/ui/stills/screens3.mjs does) and drawn by
// the page's own painter to a still (window.showcase.gamePng), kept in out/work/stills/look/title-rider/.
// (2) WHERE THE COMPOSER SAYS HE IS: the same file is handed to the game's own `withPaintings`, composer and
// `lay` (loaded from src/ by Vite, nothing of them written again here), as tests/lands/look/title-rider-px.test.ts
// does. (3) WHERE THE PAGE DREW HIM: his shipped picture, made the size `lay` says, is slid over the still about
// the composer's place, and the place where the still's px differ least from his strong paint is taken (once for
// all of him, once for his hooves alone: the rows of his picture under his layer's box); the painting is found
// the same way, outside his box. (4) THE GROUND: the painting's row names none, so the meadow's upper edge is
// looked for in the painting's own paint by a rule of colour (the reading aids below; PICK, mine, rule 24, the
// keeper's row), in the columns of his hooves, at the place the page drew the painting.
//
// WHAT IS NOT READ: any window but the upright phone's judged one; a real device; the look (the guard: no painted
// look is judged before Brandon approves the look sample); the lettering and the controls (they are in the still
// and are not measured); a page built from another tree than the one dist/ was made from.
//
// No number of the game is typed: windows, sizes, boxes and rows are read. The numbers below are this tool's own
// reading aids and patience, named.
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { at, config } from '../../../tools/lib.mjs';
import { launch, openPage, pngBytes, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { decodeWebp } from '../../../pipeline/art/lib/webp.mjs';
import { resize } from '../../../pipeline/art/lib/image.mjs';

/** The screen and the family the row names. */
const SCREEN = 'title';
const FAMILY = 'upright_phone';
/** The folder the register's `file` of a row is read from, as the page reads it. */
const SHIPPED = 'public/assets/ui';
const OUT = 'out/work/stills/look/title-rider';
/** READING AIDS OF A PICTURE, mine: paint is STRONG where its alpha (of 255) is over this. */
const STRONG = 200;
/** The painting is GREEN at a px where its green is over its blue by this much; the meadow BEGINS, going down a column, at the first row from which it is green for this many rows on end. */
const GREEN_BY = 10;
const GREEN_RUN = 14;
/** How far about the composer's place the rider and the painting are looked for, in px of the still, each way. */
const REACH = 48;
const REACH_OF_PAINTING = 12;
/** Every which px of a picture is compared, across and down (a fit's patience, not its truth: the place is to the px). */
const EVERY = 4;
const EVERY_OF_PAINTING = 9;
/** The frames with no file in flight after which the page is taken as settled. */
const LOOKS = 30;
const [RED, GREEN, BLUE, ALPHA, BYTES] = [0, 1, 2, 3, 4];

const only = process.env.STILL_MOMENT ?? '';
const px = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const mid = (all) => [...all].sort((a, b) => a - b)[Math.floor(all.length / 2)];

// THE GAME'S OWN RULES, loaded from src/ (no page is served by this server).
const vite = await createServer({ configFile: at('vite.config.ts'), root: at('.'), logLevel: 'error', appType: 'custom', cacheDir: at('out/work/look/.vite'), server: { middlewareMode: true, hmr: false, watch: null } });
const load = (path) => vite.ssrLoadModule(path);
const { RIDER_AT, RIDER_ROW, paintingOf, withPaintings } = await load('/src/app/title-art.ts');
const { compose } = await load('/src/ui/compose.ts');
const { COMMITTED, lay, wellOf } = await load('/src/ui/kit-register.ts');
const { FAMILIES, layoutWindow, referenceInsets, referenceSize } = await load('/src/ui/window-rule.ts');
const { nameOf, words } = await load('/src/ui/words.ts');

const register = COMMITTED;
const has = (part) => register.parts[part] !== undefined;
const riderRow = register.parts[RIDER_ROW];
const artRow = register.parts[paintingOf(FAMILY)];
const riderCut = decodeWebp(readFileSync(at(SHIPPED, riderRow.file)));
const artCut = decodeWebp(readFileSync(at(SHIPPED, artRow.file)));
const ref = referenceSize(FAMILY);
const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: FAMILY !== FAMILIES[0], insets: referenceInsets(FAMILY) };

/** Where the composer and `lay` put a part of a carried file, whole. */
function composedOf(file) {
  const items = compose(withPaintings(file, has), layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, cut: has, well: (piece, rect) => wellOf(register, piece, rect) }).items;
  const drawn = (part) => items.flatMap((item) => {
    if (item.kind === 'text' || item.piece === undefined || item.piece.part !== part) return [];
    const laid = lay(register, item.piece, item.rect);
    return laid.kind === 'whole' ? [{ x: laid.x, y: laid.y, width: laid.width, height: laid.height }] : [];
  });
  return { rider: drawn(RIDER_ROW)[0] ?? null, painting: drawn(paintingOf(FAMILY))[0] ?? null };
}

const sized = new Map();
/** A shipped picture at the px it is drawn at (the pipeline's own resampler), kept by size. */
function at_size(name, img, width, height) {
  const key = `${name} ${width} ${height}`;
  if (!sized.has(key)) sized.set(key, resize(img, width, height));
  return sized.get(key);
}

/**
 * Slides `pic` over `still` about (x, y) and gives the place where the still differs least from the px of `pic`
 * that `take` keeps: the offset, the mean difference there (of 255, per colour), the same at the composer's own
 * place, and the mean over every place tried (how sharp the least is).
 */
function fit(still, pic, x, y, reach, every, take) {
  const sample = [];
  for (let sy = 0; sy < pic.height; sy += every) for (let sx = 0; sx < pic.width; sx += every) if (take(sx, sy)) sample.push(sx, sy);
  let best = null;
  let sum = 0;
  let tried = 0;
  let own = null;
  for (let dy = -reach; dy <= reach; dy += 1) {
    for (let dx = -reach; dx <= reach; dx += 1) {
      let far = 0;
      let n = 0;
      for (let i = 0; i < sample.length; i += 2) {
        const [px_, py_] = [x + sample[i] + dx, y + sample[i + 1] + dy];
        if (px_ < 0 || py_ < 0 || px_ >= still.width || py_ >= still.height) continue;
        const a = (py_ * still.width + px_) * BYTES;
        const b = (sample[i + 1] * pic.width + sample[i]) * BYTES;
        far += Math.abs(still.data[a + RED] - pic.data[b + RED]) + Math.abs(still.data[a + GREEN] - pic.data[b + GREEN]) + Math.abs(still.data[a + BLUE] - pic.data[b + BLUE]);
        n += 1;
      }
      if (n === 0) continue;
      const mean = far / n / 3;
      sum += mean;
      tried += 1;
      if (dx === 0 && dy === 0) own = mean;
      if (best === null || mean < best.far) best = { dx, dy, far: mean };
    }
  }
  return { ...best, own, all: sum / tried, sample: sample.length / 2 };
}

/** One still of the page against the composer's places: the lines of the measure. */
function measure(still, composed) {
  const { rider, painting } = composed;
  const [rw, rh] = [Math.round(rider.width), Math.round(rider.height)];
  const [rx, ry] = [Math.round(rider.x), Math.round(rider.y)];
  const him = at_size('rider', riderCut, rw, rh);
  const strong = (sx, sy) => him.data[(sy * him.width + sx) * BYTES + ALPHA] > STRONG;
  const each = rider.height / riderCut.height;
  // The rows of his drawing under his layer's box: his bleed's lower part (his row: the ground under his feet).
  const footRow = Math.floor((riderCut.height - (riderRow.bleed?.bottom ?? 0)) * each);
  const whole = fit(still, him, rx, ry, REACH, EVERY, strong);
  const feet = fit(still, him, rx, ry, REACH, 1, (sx, sy) => sy >= footRow && sx % 2 === 0 && strong(sx, sy));
  const [gw, gh] = [Math.round(painting.width), Math.round(painting.height)];
  const [gx, gy] = [Math.round(painting.x), Math.round(painting.y)];
  const land = at_size('painting', artCut, gw, gh);
  const [hx, hy] = [rx + whole.dx - gx, ry + whole.dy - gy];
  const ground = fit(still, land, gx, gy, REACH_OF_PAINTING, EVERY_OF_PAINTING, (sx, sy) => sx < hx || sx >= hx + rw || sy < hy || sy >= hy + rh);
  // His lowest paint as the page drew him: the lowest row of his sized picture that holds any paint, and the lowest that holds strong paint.
  let lowAny = 0;
  let lowStrong = 0;
  const hooves = [];
  for (let sx = 0; sx < him.width; sx += 1) {
    for (let sy = him.height - 1; sy >= footRow; sy -= 1) {
      const a = him.data[(sy * him.width + sx) * BYTES + ALPHA];
      if (a > 0 && sy > lowAny) lowAny = sy;
      if (a > STRONG) { hooves.push({ col: sx, low: sy }); if (sy > lowStrong) lowStrong = sy; break; }
    }
  }
  for (let sy = him.height - 1; sy > lowAny; sy -= 1) for (let sx = 0; sx < him.width; sx += 1) if (him.data[(sy * him.width + sx) * BYTES + ALPHA] > 0) { lowAny = sy; break; }
  const top = ry + whole.dy;
  // The meadow's upper edge in the painting as the page drew it, in the columns of his hooves.
  const green = (wx, wy) => {
    const [ax, ay] = [wx - gx - ground.dx, wy - gy - ground.dy];
    if (ax < 0 || ay < 0 || ax >= land.width || ay >= land.height) return false;
    const a = (ay * land.width + ax) * BYTES;
    return land.data[a + GREEN] - land.data[a + BLUE] > GREEN_BY;
  };
  const gaps = [];
  const crests = [];
  for (const hoof of hooves) {
    const wx = rx + whole.dx + hoof.col;
    let run = 0;
    let crest = null;
    for (let wy = top + Math.round(rh / 2); wy < still.height && crest === null; wy += 1) {
      run = green(wx, wy) ? run + 1 : 0;
      if (run >= GREEN_RUN) crest = wy - GREEN_RUN + 1;
    }
    if (crest === null) continue;
    crests.push(crest);
    gaps.push(top + hoof.low + 1 - crest);
  }
  const gap = gaps.length === 0 ? null : mid(gaps);
  return {
    key: [whole.dx, whole.dy, feet.dx, feet.dy, ground.dx, ground.dy, ry, gap].join(' '),
    line: `the composer lays him ${px(rider.width)} x ${px(rider.height)} px at ${px(rider.x)}, ${px(rider.y)} and the painting ${px(painting.width)} x ${px(painting.height)} px at ${px(painting.x)}, ${px(painting.y)}; `
      + `THE PAGE DREW HIM ${whole.dx} px across and ${whole.dy} px down from there (all of him: ${whole.sample} px of strong paint compared, the still differs from his picture by ${whole.far.toFixed(1)} of 255 there, ${whole.own.toFixed(1)} at the composer's own place, ${whole.all.toFixed(1)} in the middle of every place tried within ${REACH} px); `
      + `his hooves alone (the rows under his layer's box, ${feet.sample} px): ${feet.dx} across, ${feet.dy} down (${feet.far.toFixed(1)} of 255 there, ${feet.all.toFixed(1)} over every place tried); `
      + `the painting: ${ground.dx} across, ${ground.dy} down (${ground.far.toFixed(1)} of 255 there, outside his box; the lettering and the controls lie in that figure); `
      + `HIS LOWEST PAINT ON THE PAGE at px ${top + lowAny + 1} from the still's top, his hooves' strong paint ends at px ${top + lowStrong + 1}; `
      + (gap === null ? 'THE GROUND by the rule of colour: no green found under his hooves'
        : `THE GROUND by the rule of colour, the painting where the page drew it, under the ${gaps.length} columns of his hooves: the meadow begins at px ${mid(crests)} in the middle; his hooves end ${Math.abs(gap)} px ${gap >= 0 ? 'BELOW the meadow\'s upper edge (in the grass)' : 'ABOVE the meadow\'s upper edge'} in the middle; columns where a hoof ends above the green: ${gaps.filter((g) => g < 0).length} of ${gaps.length}`),
  };
}

/** Resolves when the page has had no file in flight for a few looks in a row (a look is one frame of the page). */
async function quiet(page, flying) {
  for (let still = 0; still < LOOKS; still = flying.size === 0 ? still + 1 : 0) await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done())));
}

const folder = at('src/ui/layouts', SCREEN);
const files = readdirSync(folder).filter((f) => f.endsWith('.json')).sort().flatMap((f) => {
  const file = JSON.parse(readFileSync(at('src/ui/layouts', SCREEN, f), 'utf8'));
  if (file.shape !== FAMILY || !file.elements.some((el) => el.name === RIDER_AT)) return [];
  const size = /_(t[0-9]+)\.json$/.exec(f)?.[1] ?? '';
  const end = `_${FAMILY}${size === '' ? '' : `_${size}`}.json`;
  const moment = f.slice(0, -end.length);
  return moment.includes(only) ? [{ f, file, size, moment }] : [];
});
const sizes = [...new Set(files.map((x) => x.size))].sort();

const site = await serveDist();
const { browser } = await launch();
const groups = new Map();
const faults = [];
let made = 0;
let window_ = null;
try {
  for (const [name, { width, height }] of Object.entries(windowsOf(config()))) {
    const p = await openPage(browser, site.url, { width, height, mode: 'capture', window: name });
    await p.page.goto(`${site.url}?mode=capture&window=${encodeURIComponent(name)}&scene=game`, { waitUntil: 'load' });
    await p.page.evaluate(() => window.showcase.ready);
    const family = (await p.page.evaluate(() => window.showcase.layout())).family;
    if (family !== FAMILY) { await p.close(); continue; }
    window_ = `${name}, ${width} x ${height} px`;
    const flying = new Set();
    p.page.on('request', (r) => flying.add(r));
    for (const done of ['requestfinished', 'requestfailed']) p.page.on(done, (r) => flying.delete(r));
    mkdirSync(at(OUT), { recursive: true });
    for (const size of sizes) {
      if (size !== '') await p.page.evaluate((pct) => window.showcase.setTextSize(pct), Number(size.slice(1)));
      for (const held of files.filter((x) => x.size === size)) {
        await p.page.evaluate(([s, m]) => window.showcase.openScreen(s, m), [SCREEN, held.moment]);
        // The kit's pictures are asked for when a screen is first painted: draw it, wait until no file is in flight, draw it again.
        await p.page.evaluate(() => window.showcase.renderGame());
        await quiet(p.page, flying);
        await p.page.evaluate(() => window.showcase.renderGame());
        const bytes = pngBytes(await p.page.evaluate(() => window.showcase.gamePng()));
        writeFileSync(at(OUT, `${held.moment}_${name}${size === '' ? '' : `_${size}`}.png`), bytes);
        made += 1;
        const still = decodePng(bytes, held.f);
        if (still.width !== win.width || still.height !== win.height) { faults.push(`${held.f}: the page's still is ${still.width} x ${still.height} px, the family's judged window is ${win.width} x ${win.height}: not measured`); continue; }
        const composed = composedOf(held.file);
        if (composed.rider === null || composed.painting === null) { faults.push(`${held.f}: the composer lays no whole rider or no whole painting: not measured`); continue; }
        const got = measure(still, composed);
        const group = groups.get(got.key) ?? { line: got.line, names: [] };
        group.names.push(held.f);
        groups.set(got.key, group);
      }
    }
    for (const fault of p.faults) faults.push(`${name}: the page said: ${fault}`);
    await p.close();
  }
} finally {
  await browser.close();
  await site.close?.();
  await vite.close();
}

console.log(`O1615's leftover ON THE BUILT PAGE, MEASURED on ${made} stills of the page's own painter (${OUT}/), the Title of the ${FAMILY}${window_ === null ? ' (NO window of the config is of that family: nothing measured)' : ` (the window ${window_})`}; dist/ made ${statSync(at('dist', 'index.html')).mtime.toISOString()}; his picture ${riderCut.width} x ${riderCut.height} px, the painting ${artCut.width} x ${artCut.height} px, as shipped; the painting's row names no ground: it is read by a rule of colour of mine (a reading aid):`);
for (const { line, names } of groups.values()) console.log(`${names.length} files (${names[0]}${names.length > 1 ? ` to ${names[names.length - 1]}` : ''}): ${line}`);
for (const fault of faults) console.log(`NOT MEASURED OR A FAULT OF THE PAGE: ${fault}`);
