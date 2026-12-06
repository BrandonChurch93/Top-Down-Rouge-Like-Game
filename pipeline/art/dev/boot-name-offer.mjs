// The offer (the lead's mail of Dec 6, 12:32 AM MT): the boot mark bare, and with the game's name over it drawn
// by the page alone (the outlines of the page's own type, inline; no file). An offer for T51: nothing of the page is
// changed by it. Run from the repo: SHOWCASE_BROWSER=<chromium> node pipeline/art/dev/boot-name-offer.mjs [out=<folder>]
// It writes the sheet (PNG), a still a window and facts.json into the folder (out/work/sheets/boot-name by default).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const OUT = resolve(ROOT, (process.argv.find((a) => a.startsWith('out=')) ?? 'out=out/work/sheets/boot-name').slice(4));
mkdirSync(OUT, { recursive: true });
const { launch } = await import(join(ROOT, 'tools/browser.mjs'));
const rules = JSON.parse(readFileSync(join(ROOT, 'src/data/ui/rules.json'), 'utf8'));
const windows = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')).windows;
const page = readFileSync(join(ROOT, 'index.html'), 'utf8');
const style = /<style>[\s\S]*?<\/style>/.exec(page)[0];
const name = JSON.parse(readFileSync(join(HERE, '..', 'boot-name.json'), 'utf8'));
const [bx, by, bw, bh] = name.box;
const SHARE = 40;
const svg = `<svg viewBox="${bx} ${by} ${bw} ${bh}" aria-hidden="true"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6AD35"/><stop offset="1" stop-color="#D18019"/></linearGradient></defs><path fill="url(#g)" d="${name.d}"/></svg>`;
const html = (named) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">${style}${named ? '<style>#boot{flex-direction:column}#boot svg{display:block;width:calc(var(--w)*var(--k));margin-bottom:calc(var(--h)*var(--k)*3)}</style>' : ''}</head><body><div id="boot" aria-hidden="true">${named ? svg : ''}<div><i style="width:${SHARE}%"></i></div></div></body></html>`;
writeFileSync(join(OUT, 'named.html'), html(true));
const { browser, version, drawing } = await launch({});
const K = 0.6; const GAP = 40; const TOP = 150; const LABEL = 70;
const names = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
const cells = []; const facts = [];
for (const named of [false, true]) for (const n of names) {
  const win = windows[n];
  const family = Object.keys(rules.shapes).find((f) => rules.shapes[f].pt[0] * rules.shapes[f].px_per_pt === win.width && rules.shapes[f].pt[1] * rules.shapes[f].px_per_pt === win.height);
  const shape = rules.shapes[family];
  const context = await browser.newContext({ viewport: { width: shape.pt[0], height: shape.pt[1] }, deviceScaleFactor: shape.px_per_pt, hasTouch: shape.touch });
  const pg = await context.newPage();
  await pg.setContent(html(named), { waitUntil: 'load' });
  const seen = await pg.evaluate(() => { const b = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 100) / 100); }; return { track: b(document.querySelector('#boot > div')), name: b(document.querySelector('#boot svg')), dpr: devicePixelRatio }; });
  const png = await pg.screenshot();
  writeFileSync(join(OUT, `${named ? 'named' : 'bare'}-${n}.png`), png);
  facts.push({ window: n, family, named, ...seen });
  cells.push({ n, named, png, w: Math.round(win.width * K), h: Math.round(win.height * K), win });
  await context.close();
}
await browser.close();
const rowH = Math.max(...cells.map((c) => c.h));
const W = GAP + names.reduce((a, n) => a + Math.round(windows[n].width * K) + GAP, 0);
const ROW = 70;
const H = TOP + 2 * (ROW + LABEL + rowH + GAP);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const parts = []; const text = [];
text.push(`<text x="${GAP}" y="62" font-size="46" fill="#f2e6c8" font-family="DejaVu Sans, sans-serif" font-weight="bold">${esc("Dusk Knight: the boot mark before the Title, bare (above) and with the game's name over it (below)")}</text>`);
text.push(`<text x="${GAP}" y="112" font-size="30" fill="#b9ad8e" font-family="DejaVu Sans, sans-serif">${esc(`An offer, not built. The name is drawn by the page alone: the outlines of the game's own type (Vollkorn, weight 900), ${name.d.length.toLocaleString('en-US')} B inline, no file; gold of the kit's ramp. The fill stands at ${SHARE}%. Chromium ${version}, ${drawing}. Each window at ${K} of its pixels.`)}</text>`);
let y = TOP;
for (const named of [false, true]) {
  let x = GAP;
  text.push(`<text x="${GAP}" y="${y + 48}" font-size="38" fill="#e39627" font-family="DejaVu Sans, sans-serif" font-weight="bold">${esc(named ? "THE OFFER: the game's name over the bar" : 'AS BUILT IN T50: the bare bar')}</text>`);
  y += ROW;
  for (const n of names) {
    const c = cells.find((k) => k.n === n && k.named === named);
    text.push(`<text x="${x}" y="${y + 46}" font-size="32" fill="#f2e6c8" font-family="DejaVu Sans, sans-serif">${esc(`${n} ${c.win.width}x${c.win.height}`)}</text>`);
    text.push(`<rect x="${x - 1}" y="${y + LABEL - 1}" width="${c.w + 2}" height="${c.h + 2}" fill="none" stroke="#5a5140" stroke-width="2"/>`);
    parts.push({ input: await sharp(c.png).resize(c.w, c.h, { kernel: 'lanczos3' }).png().toBuffer(), left: x, top: y + LABEL });
    x += c.w + GAP;
  }
  y += LABEL + rowH + GAP;
}
const out = `${OUT}/Dusk Knight - the boot mark bare and with the game's name over it, four windows - ${W}x${H}.png`;
await sharp({ create: { width: W, height: H, channels: 3, background: '#1b1812' } }).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${text.join('')}</svg>`), left: 0, top: 0 }, ...parts]).png().toFile(out);
writeFileSync(join(OUT, 'facts.json'), JSON.stringify({ browser: version, drawing, fill_shown_percent: SHARE, name_bytes_inline: name.d.length, rows: facts }, null, 1));
console.log(out); for (const f of facts) console.log(JSON.stringify(f));
