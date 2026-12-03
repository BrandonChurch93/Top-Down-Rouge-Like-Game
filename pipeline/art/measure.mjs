#!/usr/bin/env node
// The measure of the texture format (kit/06-ASSETS.md leaves it UNKNOWN; the mapper's pick D7 is lossless WebP):
// PNG against lossless WebP against lossy WebP, in bytes, in the time a browser takes to load one, and in what
// an edge looks like at 100%. PACK.md holds what it found on Dec 3, 2026.
//   node pipeline/art/measure.mjs        writes out/work/measure/ (git ignores it), prints the table,
//                                        and the edge crops to pipeline/art/proof/ (JPEG of quality 92)
// The samples are painted pictures of the planning record, read by their blob from git and never copied into
// the repo's tree: six cut-out bodies of round 6 with alpha (packed here to one sheet as the pack does) and a
// flat floor of 940 by 1673, opaque.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { decodePng, encodePng } from './lib/png.mjs';
import { alphaBox, blank, clearHidden, crop, place, shelves } from './lib/image.mjs';
import { MAX_SIDE, PAD, ROOT } from './pack.mjs';
import { launch } from '../../tools/browser.mjs';

// blobs of origin/main (git cat-file blob): references/drafts/round-6/extra/cutouts/transparent_png/ ... EN103-1, EN105-1,
// EN115-1, EN125-2, EN127-1, EN130-1 "Cut-out Game Size", and references/drafts/round-6/extra/ground/D1-floors/code-made/B1/t1_final_raw_940x1673.png
const BODIES = ['5f66a5e4e6864a7975253903eaf17dd5bd5eb572', '54acd2cafd1a8aa605be16d8b686d4ca35f06267', '56a3ec0c1135c5a6832783b7ea103b0281ee322c', '1bf42ca816f4d8431d3916ed6fdf417688ed03b5', '5c2a003bc7b2b896cef972517172a7a3b803acdc', 'd6efb79cadebb74f53b445396cde88444223d811'];
const FLOOR = 'b31c4f2c10b8d0fe1873b78de745372cea5207a6';
const OUT = join(ROOT, 'out/work/measure');
const PROOF = join(ROOT, 'pipeline/art/proof');
const RUNS = 21;
mkdirSync(OUT, { recursive: true });
mkdirSync(PROOF, { recursive: true });

const blob = (hash) => {
  const r = spawnSync('git', ['cat-file', 'blob', hash], { cwd: ROOT, maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`git has no blob ${hash} here (fetch origin/main)`);
  return r.stdout;
};
// the bodies' sheet, as the pack lays one
const frames = BODIES.map((h, i) => { const img = decodePng(blob(h)); const b = alphaBox(img); return { key: `b${i}`, img: clearHidden(crop(img, ...b)) }; });
const [laid] = shelves(frames.map((f) => ({ key: f.key, w: f.img.width, h: f.img.height })), PAD, MAX_SIDE);
const sheet = blank(laid.width, laid.height);
for (const f of frames) place(sheet, f.img, ...laid.at.get(f.key), PAD);
const floor = decodePng(blob(FLOOR));
const big = frames.find((f) => f.key === 'b4');
const [bx, by] = laid.at.get('b4');

const PY = `
import sys, io, json, time
from PIL import Image
w, h, name, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3], sys.argv[4]
raw = sys.stdin.buffer.read()
im = Image.frombytes('RGBA', (w, h), raw)
opaque = im.getextrema()[3][0] == 255
kinds = [
 ('png-pillow', 'png', dict(format='PNG', optimize=True)),
 ('webp-lossless-m6', 'webp', dict(format='WEBP', lossless=True, quality=100, method=6, exact=True)),
 ('webp-lossless-m4', 'webp', dict(format='WEBP', lossless=True, quality=75, method=4, exact=True)),
 ('webp-lossy-q90', 'webp', dict(format='WEBP', quality=90, method=6, alpha_quality=100)),
 ('webp-lossy-q75', 'webp', dict(format='WEBP', quality=75, method=6, alpha_quality=100)),
]
rows = []
import numpy as np
a = np.frombuffer(raw, dtype=np.uint8).reshape(h, w, 4).astype(np.int32)
shown = a[..., 3] > 0
edge = (a[..., 3] > 0) & (a[..., 3] < 255)
for kind, ext, opts in kinds:
    buf = io.BytesIO(); t = time.perf_counter()
    (im.convert('RGB') if opaque and ext == 'png' else im).save(buf, **opts)
    ms = (time.perf_counter() - t) * 1000
    file = f'{name}.{kind}.{ext}'
    open(f'{out}/{file}', 'wb').write(buf.getvalue())
    b = np.asarray(Image.open(io.BytesIO(buf.getvalue())).convert('RGBA')).astype(np.int32)
    d = np.abs(a - b)
    # colour is compared as it shows: times its alpha
    pa = a[..., :3] * a[..., 3:4] // 255; pb = b[..., :3] * b[..., 3:4] // 255
    dc = np.abs(pa - pb).max(axis=2)
    rows.append(dict(kind=kind, file=file, bytes=len(buf.getvalue()), encodeMs=round(ms), maxAlphaDiff=int(d[..., 3].max()), maxColourDiff=int(dc.max()), meanColourDiff=round(float(dc[shown].mean()), 3), meanEdgeDiff=(round(float(dc[edge].mean()), 3) if edge.any() else 0), changed=round(float((dc[shown] > 0).mean()) * 100, 1)))
print(json.dumps(rows))
`;
function candidates(name, img) {
  const r = spawnSync('python3', ['-c', PY, String(img.width), String(img.height), name, OUT], { input: Buffer.from(img.data.buffer, img.data.byteOffset, img.data.byteLength), maxBuffer: 1 << 28, encoding: 'buffer' });
  if (r.status !== 0) throw new Error(String(r.stderr));
  const rows = JSON.parse(r.stdout.toString());
  const own = encodePng(img);
  writeFileSync(join(OUT, `${name}.png-node.png`), own);
  rows.unshift({ kind: 'png-node', file: `${name}.png-node.png`, bytes: own.length, encodeMs: null, maxAlphaDiff: 0, maxColourDiff: 0, meanColourDiff: 0, meanEdgeDiff: 0, changed: 0 });
  return rows;
}
const table = { bodies: { width: sheet.width, height: sheet.height, rows: candidates('bodies', sheet) }, floor: { width: floor.width, height: floor.height, rows: candidates('floor', floor) } };

// the time a browser takes: the file fetched from this machine and decoded to a bitmap, the median of RUNS
const server = createServer((req, res) => {
  const name = decodeURIComponent(req.url.slice(1));
  if (!name) { res.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><title>measure</title>'); return; }
  let bytes = null;
  try { bytes = readFileSync(join(OUT, name)); } catch { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': name.endsWith('.png') ? 'image/png' : 'image/webp', 'cache-control': 'no-store' }).end(bytes);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}/`;
const { browser, version, drawing } = await launch();
const page = await (await browser.newContext()).newPage();
await page.goto(base);
for (const set of Object.values(table)) {
  for (const row of set.rows) {
    row.loadMs = await page.evaluate(async ([url, runs]) => {
      const times = [];
      for (let i = 0; i < runs; i++) {
        const t = performance.now();
        const bitmap = await createImageBitmap(await (await fetch(url, { cache: 'no-store' })).blob());
        // drawn once to a canvas, so that a decode put off until first use is counted
        const c = new OffscreenCanvas(8, 8).getContext('2d');
        c.drawImage(bitmap, 0, 0);
        c.getImageData(0, 0, 1, 1);
        times.push(performance.now() - t);
        bitmap.close();
      }
      times.sort((a, b) => a - b);
      return Math.round(times[(runs - 1) / 2] * 10) / 10;
    }, [base + row.file, RUNS]);
  }
}
await browser.close();
server.close();

// the edge at 100%: the largest body's upper left quarter over a mid grey and over a dark ground, each format
// in a pair of columns (lossless, lossy 90, lossy 75), and under each its upper left corner four times larger with no smoothing
const CROP = `
import sys
from PIL import Image
out, proof, bx, by, bw, bh = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7])
names = ['bodies.webp-lossless-m4.webp', 'bodies.webp-lossy-q90.webp', 'bodies.webp-lossy-q75.webp']
cw, ch = min(bw, 150), min(bh, 150)
Z = 4
zw, zh = cw // Z, ch // Z
sheet = Image.new('RGB', (len(names) * (cw + 8) * 2 + 8, 8 + ch + 8 + zh * Z + 8), (20, 20, 22))
for i, n in enumerate(names):
    im = Image.open(f'{out}/{n}').convert('RGBA').crop((bx, by, bx + cw, by + ch))
    for j, ground in enumerate([(128, 128, 128), (46, 52, 44)]):
        tile = Image.new('RGBA', (cw, ch), ground + (255,)); tile.alpha_composite(im)
        x = 8 + (i * 2 + j) * (cw + 8)
        sheet.paste(tile.convert('RGB'), (x, 8))
        sheet.paste(tile.convert('RGB').crop((0, 0, zw, zh)).resize((zw * Z, zh * Z), Image.NEAREST), (x, 8 + ch + 8))
name = f'Dusk Knight - texture format, the edge at 100 percent - {sheet.width}x{sheet.height}.jpg'
sheet.save(f'{proof}/{name}', 'JPEG', quality=92)
print(name)
`;
const c = spawnSync('python3', ['-c', CROP, OUT, PROOF, String(bx), String(by), String(big.img.width), String(big.img.height)], { encoding: 'utf8' });
if (c.status !== 0) throw new Error(c.stderr);
const result = { made: 'node pipeline/art/measure.mjs', browser: version, drawing, runs: RUNS, edge: c.stdout.trim(), ...table };
writeFileSync(join(OUT, 'measure.json'), JSON.stringify(result, null, 2) + '\n');
writeFileSync(join(PROOF, 'measure.json'), JSON.stringify(result, null, 2) + '\n');
for (const [name, set] of Object.entries(table)) {
  console.log(`measure: ${name}, ${set.width}x${set.height}`);
  for (const r of set.rows) console.log(`measure:   ${r.kind.padEnd(18)} ${String(r.bytes).padStart(9)} bytes  load ${String(r.loadMs).padStart(6)} ms  encode ${String(r.encodeMs ?? '-').padStart(6)} ms  colour off: max ${r.maxColourDiff}, mean ${r.meanColourDiff}, at the edge ${r.meanEdgeDiff}, ${r.changed}% of the pixels; alpha off: max ${r.maxAlphaDiff}`);
}
console.log(`measure: ${version}, ${drawing}; the edge: pipeline/art/proof/${result.edge}`);
