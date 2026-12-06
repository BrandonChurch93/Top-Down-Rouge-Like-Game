// THE TOP STRIP ON THE PAINTED STILL: every word of the run's top strip stands in the middle of the room the eye
// sees (the lead's order of Dec 6, 2026, 1:48 AM MT: "every word of the top strip stands in the middle of the room
// the eye sees, which is from the ink to the nearest other thing at each side, to within 2 px left against right
// and top against bottom, at every length of value, in the four windows and the three Text sizes; the Pause box
// and the pills of its row share one middle line [...] Red first, with a test that measures the INK ON THE PAINTED
// STILL of the walk and of a real ride, not the lay's numbers").
//
//   node tests/ui/strip-still.mjs [dist=<the built page, default dist>] [out=<a folder for the stills>] [window=<one>] [size=<one Text size, in hundredths>]
//
// A program on the built page (`npm run build` first), as tests/app/page-check.mjs is: no test of vitest paints.
// WHAT IS PAINTED, in each of the four windows at each Text size: the walk's still of the HUD (the carried moment
// with its fixture's figures), a real ride of the first level as it begins, and the same ride with every figure
// of the strip at the longest the text file names for it (src/data/text.json, the blanks' `longest`).
// HOW IT IS MEASURED, the sixth floor reader's way (his mail of 1:51 AM MT): on the still's pixels, the ink's box
// against the first pixel outward that is not the plate's ground, the median over the ink's rows (left, right)
// and over its columns (top, bottom). Up and down the ink is the capitals and figures from the baseline to their
// top; a tail under the baseline hangs and is not counted (the lead's rule of 1:50 AM MT, (1)).
// WHAT THE LAY GIVES, AND NO MORE: where on the still each plate is to be looked for (the plate's box of the
// carried file, by the window's own corner and scale as the page tells them); every gap is read from pixels.
// No word of the game is typed; the figures set are the text file's own.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { launch, serveDist } from '../../tools/browser.mjs';
import { at, config, readJson } from '../../tools/lib.mjs';
import { decodePng } from '../../tools/lib/png.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const DIST = args.dist ?? at('dist');
const OUT = args.out ?? null;
/** Left against right, top against bottom: the lead's order, "to within 2 px". */
const WITHIN_PX = 2;
/** The plates of the strip that hold a word, by the names the carried files give them. */
const PLATES = [
  { name: 'level plate', word: 'level' },
  { name: 'health bar', word: 'health' },
  { name: 'gold plate', word: 'gold' },
  { name: 'kills plate', word: 'kills' },
];
const PAUSE = 'Pause';
const PCT = 100;
const sizes = readJson('src/data/ui/rules.json').text_scales.map((s) => Math.round(s * PCT)).filter((s) => args.size === undefined || String(s) === args.size);
const blanks = readJson('src/data/text.json').placeholders;
const longest = (blank) => Number(String(blanks[blank].longest).replace(/\D/g, ''));
const LONG = { level: longest('level'), hp: longest('hp'), maxHp: longest('max_hp'), gold: longest('gold'), kills: longest('kills') };

// ---- the pixels ----
const CHANNELS = 4;
/** A colour differs from the ground by this much of a channel: not the ground. */
const NOT_GROUND = 48;
/** A thing on a plate (a rim, a seal, an icon, a letter) is not darker than the ground by more than this, the three channels summed: a shadow is no thing. */
const SHADE = 30;
/** Up and down a face ends where a pixel differs from the one before it, outward, by this much of a channel (a bevel, a lip, a rim); a face that fades from row to row does not end. */
const EDGE = 30;
/** A letter's own dark line about it (its outline, its shadow): so many rows next to the ink are not asked. */
const OUTLINE = 2;
/** The same as a share of the capitals' height, where that is more (the line grows with the letters). */
const OUTLINE_SHARE = 0.15;
/** A pixel is a letter's own from this share of the letter's colour over the ground. */
const HALF_COVERED = 0.5;
/** The ink of a word is pale: every channel at least this. */
const PALE = [150, 140, 100];
/** The rows the columns are read in: this much of a plate's height about its middle. */
const BAND = 0.4;
/** Columns of ink no further apart than this much of the plate's height, with nothing else between them, are one word. */
const ONE_WORD = 0.45;
/** A group is the word where this much of what it holds is ink. */
const INK_SHARE = 0.5;
/** A row has a second ground where this share of it is of one other colour. */
const SECOND_SHARE = 0.12;
/** A row is of the capitals' height where it holds this share of a common row's ink. */
const HEAD_SHARE = 0.25;

function measure(still, plate) {
  const { width, data } = still;
  const x0 = Math.max(0, Math.round(plate.x));
  const x1 = Math.min(width - 1, Math.round(plate.x + plate.width) - 1);
  const y0 = Math.max(0, Math.round(plate.y));
  const y1 = Math.min(still.height - 1, Math.round(plate.y + plate.height) - 1);
  const px = (x, y) => { const i = (y * width + x) * CHANNELS; return [data[i], data[i + 1], data[i + 2]]; };
  // The ground of a row: the colour most of its pixels share (to a sixteenth of a channel); and a second one
  // where a fair share of the row has it (a bar's fill and its empty well are both the bar's ground).
  const ground = new Map();
  const second = new Map();
  const mean = (b) => [b[1] / b[0], b[2] / b[0], b[3] / b[0]];
  for (let y = y0; y <= y1; y += 1) {
    const seen = new Map();
    let all = 0;
    for (let x = x0; x <= x1; x += 1) { const [r, g, b] = px(x, y); if (r >= PALE[0] && g >= PALE[1] && b >= PALE[2]) continue; const k = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4); const b4 = seen.get(k) ?? [0, 0, 0, 0]; b4[0] += 1; b4[1] += r; b4[2] += g; b4[3] += b; seen.set(k, b4); all += 1; }
    const bins = [...seen.values()].sort((a, b) => b[0] - a[0]);
    ground.set(y, bins[0] === undefined ? [0, 0, 0] : mean(bins[0]));
    const far = bins.find((b) => b !== bins[0] && Math.max(...mean(b).map((v, c) => Math.abs(v - ground.get(y)[c]))) > NOT_GROUND);
    if (far !== undefined && far[0] >= all * SECOND_SHARE) second.set(y, mean(far));
  }
  // Something stands on the ground here: a colour off the row's ground and no shadow of it.
  const off = (x, y) => { const g = ground.get(y); const p = px(x, y); return Math.max(Math.abs(p[0] - g[0]), Math.abs(p[1] - g[1]), Math.abs(p[2] - g[2])) > NOT_GROUND && (p[0] + p[1] + p[2]) - (g[0] + g[1] + g[2]) > -SHADE; };
  const pale = (x, y) => { const p = px(x, y); return p[0] >= PALE[0] && p[1] >= PALE[1] && p[2] >= PALE[2]; };
  // A letter's own pixel: off the ground and lighter than it.
  const ink = (x, y) => { const g = ground.get(y); const p = px(x, y); return off(x, y) && (p[0] + p[1] + p[2]) > (g[0] + g[1] + g[2]); };
  const step = (x, y, to) => { const [a, b] = [px(x, y), px(x, to)]; return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])); };
  const mid = (y0 + y1) / 2;
  const half = ((y1 - y0 + 1) * BAND) / 2;
  const [b0, b1] = [Math.ceil(mid - half), Math.floor(mid + half)];
  // The columns of the band that hold something, in groups.
  const groups = [];
  for (let x = x0; x <= x1; x += 1) {
    let [some, inked] = [0, 0];
    for (let y = b0; y <= b1; y += 1) { if (off(x, y)) { some += 1; if (pale(x, y)) inked += 1; } }
    if (some === 0) continue;
    const last = groups[groups.length - 1];
    if (last !== undefined && x - last.to <= 1) { last.to = x; last.some += some; last.inked += inked; } else groups.push({ from: x, to: x, some, inked });
  }
  const isWord = (g) => g.inked / g.some >= INK_SHARE;
  // The word: the groups of ink, joined where they stand a letter's room apart.
  const reach = (y1 - y0 + 1) * ONE_WORD;
  const words = [];
  for (const g of groups) {
    if (!isWord(g)) continue;
    const last = words[words.length - 1];
    if (last !== undefined && g.from - last.to - 1 <= reach && !groups.some((o) => !isWord(o) && o.from > last.to && o.to < g.from)) { last.to = g.to; last.inked += g.inked; } else words.push({ from: g.from, to: g.to, inked: g.inked });
  }
  if (process.env.STRIP_STILL_GROUPS) console.log(JSON.stringify(groups.map((g) => [g.from, g.to, Math.round((g.inked / g.some) * 100)])));
  if (words.length === 0) return null;
  const word = words.reduce((a, b) => (b.inked > a.inked ? b : a));
  // Its rows: from the band outward while a row holds ink in the word's columns. A pixel is the letter's where it
  // is at least half the letter's colour (a row a letter's edge only brushes is painted faintly: it is not the
  // letter's top or foot, as a geometric edge runs through the half-covered pixel).
  const sum = (p) => p[0] + p[1] + p[2];
  let peak = 0;
  for (let y = b0; y <= b1; y += 1) for (let x = word.from; x <= word.to; x += 1) if (ink(x, y)) peak = Math.max(peak, sum(px(x, y)));
  const solid = (x, y) => ink(x, y) && sum(px(x, y)) - sum(ground.get(y)) >= (peak - sum(ground.get(y))) * HALF_COVERED;
  const rowInk = (y) => { for (let x = word.from; x <= word.to; x += 1) if (solid(x, y)) return true; return false; };
  let top = b0; while (top <= b1 && !rowInk(top)) top += 1;
  while (top - 1 >= y0 && rowInk(top - 1)) top -= 1;
  let foot = Math.max(top, b0); while (foot + 1 <= y1 && rowInk(foot + 1)) foot += 1;
  // The baseline: the row most of the word's columns end on (a tail hangs under it and is not counted).
  const ends = new Map();
  for (let x = word.from; x <= word.to; x += 1) {
    let low = -1;
    for (let y = top; y <= foot; y += 1) if (solid(x, y)) low = y;
    if (low >= 0) ends.set(low, (ends.get(low) ?? 0) + 1);
  }
  let base = top; let most = 0;
  for (const [y, n] of ends) if (n > most || (n === most && y > base)) { base = y; most = n; }
  // Round figures reach a little under the line they stand on, as they reach over the capitals' top: the foot
  // is told as the top is, by the last row that holds a fair share of a common row's ink at or under that line.
  const share = (y) => { let n = 0; for (let x = word.from; x <= word.to; x += 1) if (solid(x, y)) n += 1; return n; };
  const usual = [...Array(base - top + 1).keys()].map((i) => share(top + i)).sort((a, b) => a - b)[Math.floor((base - top + 1) / 2)];
  while (base < foot && share(base + 1) >= usual * HEAD_SHARE) base += 1;
  const median = (list) => { const s = [...list].sort((a, b) => a - b); return s.length === 0 ? null : s[Math.floor(s.length / 2)]; };
  // The capitals' top: the first row that holds a fair share of a common row's ink (a slash or a bracket that
  // stands higher than the figures is a few pixels wide and is not counted, as a tail is not).
  const inked = (y) => { let n = 0; for (let x = word.from; x <= word.to; x += 1) if (solid(x, y)) n += 1; return n; };
  const common = median(Array.from({ length: base - top + 1 }, (_, i) => inked(top + i)));
  while (top < base && inked(top) < common * HEAD_SHARE) top += 1;
  const [left, right, over, under] = [[], [], [], []];
  const outline = Math.max(OUTLINE, Math.round((base - top + 1) * OUTLINE_SHARE));
  // Sideways, past the letters' own dark line, the first pixel that is not the row's ground is a thing, dark or
  // light (a plate's dark rim on a bright fill is the plate's end as much as a gold one is).
  const farFrom = (p, g) => Math.max(Math.abs(p[0] - g[0]), Math.abs(p[1] - g[1]), Math.abs(p[2] - g[2])) > NOT_GROUND;
  const other = (x, y) => farFrom(px(x, y), ground.get(y)) && (!second.has(y) || farFrom(px(x, y), second.get(y)));
  for (let y = top; y <= base; y += 1) {
    let x = word.from - 1 - outline; while (x >= x0 && !other(x, y)) x -= 1; left.push(word.from - 1 - x);
    x = word.to + 1 + outline; while (x <= x1 && !other(x, y)) x += 1; right.push(x - word.to - 1);
  }
  for (let x = word.from; x <= word.to; x += 1) {
    let y = top - 2 - outline; while (y >= y0 && step(x, y, y + 1) <= EDGE) y -= 1; over.push(top - 1 - y);
    y = base + 2 + outline; while (y <= y1 && step(x, y, y - 1) <= EDGE) y += 1; under.push(y - base - 1);
  }
  const [L, R, T, B] = [median(left), median(right), median(over), median(under)];
  return { ink: [word.from, top, word.to, base], L, R, T, B, middle: (top + base) / 2 };
}

// ---- the page ----
const { browser } = await launch({});
const site = await serveDist(DIST);
const faults = [];
const lines = [];
let judged = 0;
const say = (line) => { lines.push(line); console.log(line); };
const windows = Object.entries(config().windows).filter(([name, w]) => Number.isInteger(w?.width) && (args.window === undefined || args.window === name));
for (const [name, w] of windows) {
  for (const size of sizes) {
    const context = await browser.newContext({ viewport: { width: w.width, height: w.height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message)));
    await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
    await page.evaluate(async () => { await window.showcase.ready; });
    await page.evaluate((pct) => { window.game.setTextSize(pct); }, size);
    /** A still of what the page shows now: drawn until two pictures in a row are one (a file of a Text size may come late). */
    const still = async (tag) => {
      let [was, bytes] = [null, null];
      for (let n = 0; n < 12; n += 1) {
        await page.evaluate(async () => { const g = window.game; for (let k = 0; k < 2; k += 1) await g.draw({ alpha: 1 }); });
        bytes = await page.screenshot();
        if (was !== null && Buffer.compare(was, bytes) === 0) break;
        was = bytes;
      }
      if (OUT !== null) { mkdirSync(OUT, { recursive: true }); writeFileSync(`${OUT}/${name}-t${size}-${tag}.png`, bytes); }
      const told = await page.evaluate(() => { const g = window.game; const l = g.core.layout(); return { laid: g.laid(), family: l.family, k: l.pxPerUnit, safe: l.safe, pause: g.controls().find((c) => c.id === 'pause') ?? null }; });
      return { png: decodePng(new Uint8Array(bytes)), ...told };
    };
    const cases = [
      ['walk', async () => page.evaluate(() => { window.game.openScreen('hud', 'hud_wave'); })],
      ['ride', async () => page.evaluate(async () => { const g = window.game; g.core.seedNextRun(7); g.core.rideAt('LA1.1', true); await g.draw({ alpha: 1 }); g.advance(30); })],
      ['ride-longest', async () => page.evaluate((long) => { const g = window.game; const st = g.state(); st.xp.level = long.level; st.rider.maxHp = long.maxHp; st.rider.hp = long.hp; st.gold.collected = long.gold; st.stats.kills = long.kills; g.advance(1); }, LONG)],
    ];
    for (const [tag, set] of cases) {
      await set();
      const shot = await still(tag);
      const where = `${name}, Text ${size}, ${tag} (${shot.laid})`;
      if (shot.laid === null) { faults.push(`${where}: nothing is laid`); continue; }
      const file = JSON.parse(readFileSync(at('src/ui/layouts', `${shot.laid}_${shot.family}${size === PCT ? '' : `_t${size}`}.json`), 'utf8'));
      // Where to look: the plate's box of the carried file, at the window's pixels a unit (the four windows are the files' own).
      const boxOf = (el) => ({ x: el.box[0] * shot.k, y: el.box[1] * shot.k, width: el.box[2] * shot.k, height: el.box[3] * shot.k });
      // The look is held to the page's own word of one box: the Pause control's, which the page tells in pixels.
      const pauseEl = file.elements.find((e) => e.name === PAUSE);
      if (shot.pause !== null && pauseEl !== undefined && Math.abs(boxOf(pauseEl).x - shot.pause.x) > WITHIN_PX) faults.push(`${where}: the file's boxes are not where the page draws them (Pause at x ${boxOf(pauseEl).x} by the file, ${shot.pause.x} by the page)`);
      const found = {};
      for (const plate of PLATES) {
        const el = file.elements.find((e) => e.name === plate.name);
        if (el === undefined || el.hidden === true) continue;
        const got = measure(shot.png, boxOf(el));
        if (got === null) { faults.push(`${where}: ${plate.word}: no ink found on its plate`); continue; }
        found[plate.word] = got;
        judged += 1;
        const [across, updown] = [Math.abs(got.L - got.R), Math.abs(got.T - got.B)];
        say(`strip-still: ${where}: ${plate.word}: ink ${got.ink.join(',')} L${got.L} R${got.R} T${got.T} B${got.B}`);
        if (across > WITHIN_PX) faults.push(`${where}: ${plate.word}: left ${got.L} against right ${got.R}`);
        if (updown > WITHIN_PX) faults.push(`${where}: ${plate.word}: top ${got.T} against bottom ${got.B}`);
      }
      // The Pause box and the pills of its row: one middle line, where the pills stand on one row. Where the file
      // lays them on two (the upright phone: the gold's pill over the kills'), the Pause is the corner's block beside
      // both and no one line is asked of it; that is said, not passed over.
      const pills = ['gold', 'kills'].map((pill) => file.elements.find((e) => e.name === PLATES.find((p) => p.word === pill).name)).filter((e) => e !== undefined && e.hidden !== true);
      const oneRow = pills.every((e) => e.box[1] === pills[0].box[1] && e.box[3] === pills[0].box[3]);
      if (shot.pause !== null && !oneRow) say(`strip-still: ${where}: the pills stand on ${pills.length} rows: the Pause box is not asked onto one line with them`);
      if (shot.pause !== null && oneRow) {
        const box = { x: shot.pause.x, y: shot.pause.y, width: shot.pause.width, height: shot.pause.height };
        const sign = measure(shot.png, box);
        for (const pill of ['gold', 'kills']) {
          const got = found[pill];
          if (got === undefined || sign === null) continue;
          const el = file.elements.find((e) => e.name === PLATES.find((p) => p.word === pill).name);
          const at0 = boxOf(el);
          const share = Math.min(box.y + box.height, at0.y + at0.height) - Math.max(box.y, at0.y);
          if (share <= at0.height / 2) continue;
          judged += 1;
          say(`strip-still: ${where}: the Pause sign's ink has its middle at y ${sign.middle}, the ${pill} pill's figure at y ${got.middle}`);
          if (Math.abs(sign.middle - got.middle) > WITHIN_PX) faults.push(`${where}: the Pause sign's middle y ${sign.middle} against the ${pill} pill's figure's y ${got.middle}`);
        }
      }
    }
    for (const e of errors) faults.push(`${name}, Text ${size}: the page said: ${e.slice(0, 200)}`);
    await context.close();
  }
}
await browser.close();
await site.close?.();
console.log(`strip-still: judged ${judged} in ${windows.length} windows at ${sizes.length} Text sizes; faults ${faults.length}`);
for (const f of faults) console.log(`strip-still: FAIL  ${f}`);
if (OUT !== null) writeFileSync(`${OUT}/strip-still.txt`, [...lines, ...faults.map((f) => `FAIL  ${f}`)].join('\n') + '\n');
process.exit(faults.length === 0 && judged > 0 ? 0 : 1);
