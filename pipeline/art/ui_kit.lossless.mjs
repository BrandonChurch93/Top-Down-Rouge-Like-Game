// THE PICTURES THE KIT LETS GO SHIP AS LOSSLESS WEBP (KIT 108; way B of the kit builder's read of Dec 7, 2026,
// 1:28 PM MT; the lead's ruling of 1:33 PM MT: "B: YES, AFTER A, as a second sha over A").
//
//   node pipeline/art/ui_kit.lossless.mjs            makes assets-src/ui-kit/lossless/ anew (the files and index.json)
//   node pipeline/art/ui_kit.lossless.mjs --check    writes nothing; exit 1 where a file is not there, is not the
//                                                    file the index holds, was made of another PNG than the kit cuts
//                                                    now, or does not decode to that PNG's pixels
//
// WHY. A picture held for the menus or for a screen over a land is let go when a land is loaded; what stays of it
// through the ride is its file as fetched (src/ui/paint.ts `browserIo`: "the bytes of the pictures a ride lets go
// ... are kept, so the menus come back with no network"), and the ledger of picture memory counts those bytes
// beside the land (src/app/doorways/picture-memory.mjs). The same pixels as lossless WebP are fewer bytes.
// WHAT IT TAKES. Every picture the kit ships with the hold `menus` or `over` whose file is a PNG, but the ones
// `LEFT_AS_PNG` of ui_kit.mjs names with their reason. A picture of a run is never let go: its file's bytes
// count nowhere while it is loaded, so it stays as it is.
// HOW. The PNG as the kit cuts it (ui_kit.mjs `build` with the step left out) is read by Pillow and written as
// WebP, lossless, `exact` (the colour under a clear pixel is kept as given), by the slowest search. The written
// file is read back and held to the PNG px for px, and against this repo's own PNG reader too
// (pipeline/art/lib/png.mjs), so the pixels are held by two readers that share no code.
// The kit ships the made file byte for byte and names it in the register in place of the PNG (ui_kit.mjs
// `build`); it makes none itself, so a build needs no Pillow and the same sources give the same bytes.
// It reads no clock and no random number.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { decodePng } from './lib/png.mjs';
import { HOLDS, LEFT_AS_PNG, LOSSLESS, ROOT, SRC, build, sha256, sizeOf } from './ui_kit.mjs';

/** The folder of the made files under assets-src/ui-kit/: the index's own. */
const FOLDER = dirname(LOSSLESS);
/** Where the WebP of a shipped PNG lies under assets-src/ui-kit/, and what it ships as. */
const shipsAs = (was) => was.replace(/\.png$/, '.webp');
const fileOf = (was) => `${FOLDER}/${shipsAs(was)}`;
/** The writer's search: libwebp's slowest method at its highest effort (the files are made once, not at a build). */
const METHOD = 6;
const EFFORT = 100;
const [, OVER, MENUS] = HOLDS;

const WRITE = `
import sys, io, json, base64, hashlib
from PIL import Image
out = {}
for name, b64 in json.load(sys.stdin).items():
    im = Image.open(io.BytesIO(base64.b64decode(b64))).convert('RGBA')
    buf = io.BytesIO()
    im.save(buf, 'WEBP', lossless=True, quality=int(sys.argv[1]), method=int(sys.argv[2]), exact=True)
    back = Image.open(io.BytesIO(buf.getvalue())).convert('RGBA')
    if back.size != im.size or back.tobytes() != im.tobytes():
        sys.stderr.write(name + ': the WebP read back differs from the PNG')
        sys.exit(3)
    out[name] = {'webp': base64.b64encode(buf.getvalue()).decode('ascii'), 'rgba': hashlib.sha256(back.tobytes()).hexdigest(), 'size': list(back.size)}
json.dump(out, sys.stdout)
`;
const READ = `
import sys, io, json, base64, hashlib
from PIL import Image
out = {}
for name, b64 in json.load(sys.stdin).items():
    im = Image.open(io.BytesIO(base64.b64decode(b64)))
    kind = im.format
    im = im.convert('RGBA')
    out[name] = {'rgba': hashlib.sha256(im.tobytes()).hexdigest(), 'size': list(im.size), 'format': kind}
json.dump(out, sys.stdout)
`;
function python(script, args, given) {
  const r = spawnSync('python3', ['-c', script, ...args.map(String)], { input: JSON.stringify(given), maxBuffer: 1 << 30, encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
  if (r.status !== 0) throw new Error(`python3 with Pillow failed: ${String(r.stderr).trim() || `exit ${r.status}`}`);
  return JSON.parse(r.stdout);
}
const versions = () => {
  const r = spawnSync('python3', ['-c', "import PIL\nfrom PIL import features\nprint(PIL.__version__, features.version('webp'))"], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error('python3 with a Pillow that writes WebP is not on this machine');
  const [pillow, libwebp] = r.stdout.trim().split(' ');
  return { pillow, libwebp };
};
const b64 = (bytes) => Buffer.from(bytes).toString('base64');
/** The pixels of a PNG by this repo's own reader, as one sha256 of its RGBA bytes. */
const pixelsOf = (png, name) => { const p = decodePng(Buffer.from(png), name); return { rgba: sha256(Buffer.from(p.data.buffer, p.data.byteOffset, p.data.byteLength)), size: [p.width, p.height] }; };

/** The PNG the kit lets go, as it cuts them with this step left out: the shipped path, the bytes. */
export function letGoPng(root = ROOT) {
  const plain = build(root, { lossless: false });
  const pack = JSON.parse(Buffer.from(plain.files.get('pack.json')).toString('utf8'));
  const out = new Map();
  for (const s of pack.sheets) if ((s.hold === MENUS || s.hold === OVER) && s.file.endsWith('.png') && !(s.file in LEFT_AS_PNG)) out.set(s.file, plain.files.get(s.file));
  return { set: out, faults: plain.faults };
}

/** Makes assets-src/ui-kit/lossless/ anew. */
export function makeLossless(root = ROOT) {
  const { set, faults } = letGoPng(root);
  if (faults.length) return { faults, files: 0, from: 0, bytes: 0 };
  const made = python(WRITE, [EFFORT, METHOD], Object.fromEntries([...set].map(([was, png]) => [was, b64(png)])));
  const files = {};
  const out = new Map();
  let from = 0, bytes = 0;
  for (const [was, png] of [...set].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    const m = made[was];
    const webp = Buffer.from(m.webp, 'base64');
    const own = pixelsOf(png, was);
    if (own.rgba !== m.rgba || own.size.join() !== m.size.join()) faults.push(`${was}: the WebP's pixels are not the ones this repo's PNG reader reads of the PNG`);
    const [w, h] = sizeOf(webp, was);
    if (w !== own.size[0] || h !== own.size[1]) faults.push(`${was}: the WebP's header says ${w} x ${h}, the PNG is ${own.size.join(' x ')}`);
    // A file that is no smaller is not worth its name: left as PNG, and the kit's build names it as a fault until LEFT_AS_PNG holds it.
    if (webp.length >= png.length) { faults.push(`${was}: as lossless WebP it is ${webp.length} B, as PNG ${png.length} B: name it in LEFT_AS_PNG of pipeline/art/ui_kit.mjs`); continue; }
    files[was] = { ships: shipsAs(was), file: fileOf(was), from_sha256: sha256(Buffer.from(png)), from_bytes: png.length, sha256: sha256(webp), bytes: webp.length, size: own.size };
    out.set(fileOf(was), webp);
    from += png.length;
    bytes += webp.length;
  }
  if (faults.length) return { faults, files: 0, from, bytes };
  rmSync(join(root, SRC, FOLDER), { recursive: true, force: true });
  for (const [path, webp] of out) { mkdirSync(dirname(join(root, SRC, path)), { recursive: true }); writeFileSync(join(root, SRC, path), webp); }
  const index = {
    note: 'Written by `node pipeline/art/ui_kit.lossless.mjs`; never by hand. The pictures the kit lets go at a land\'s load (hold `menus` or `over`), each as a lossless WebP of the PNG the kit cuts: `ships` is the file\'s place under assets/ui/, `file` its place under assets-src/ui-kit/, `from_sha256` and `from_bytes` the PNG it was made of, `sha256` and `bytes` the WebP, `size` its px. Every pixel is the PNG\'s (the script\'s --check). The kit ships each byte for byte in place of the PNG (pipeline/art/ui_kit.mjs `build`).',
    made_by: { ...versions(), lossless: true, exact: true, method: METHOD, quality: EFFORT },
    from_bytes: from,
    bytes,
    files,
  };
  writeFileSync(join(root, SRC, LOSSLESS), `${JSON.stringify(index, null, 2)}\n`);
  return { faults, files: out.size, from, bytes };
}

/** --check: every file of the index against the PNG the kit cuts now, px for px. Writes nothing. */
export function checkLossless(root = ROOT) {
  const faults = [];
  const again = 'run node pipeline/art/ui_kit.lossless.mjs';
  if (!existsSync(join(root, SRC, LOSSLESS))) return { faults: [`${SRC}/${LOSSLESS} is not there (${again})`], files: 0 };
  const index = JSON.parse(readFileSync(join(root, SRC, LOSSLESS), 'utf8')).files ?? {};
  const { set, faults: built } = letGoPng(root);
  faults.push(...built);
  for (const was of set.keys()) if (!index[was]) faults.push(`${was}: let go by the kit, a PNG, and ${SRC}/${LOSSLESS} holds no row of it (${again})`);
  const held = {};
  for (const [was, row] of Object.entries(index)) {
    const png = set.get(was);
    if (!png) { faults.push(`${was}: ${SRC}/${LOSSLESS} holds a row of it, and the kit lets no such PNG go now (${again})`); continue; }
    if (sha256(Buffer.from(png)) !== row.from_sha256 || png.length !== row.from_bytes) { faults.push(`${was}: its WebP was made of another PNG than the kit cuts now (${again})`); continue; }
    if (row.ships !== shipsAs(was) || row.file !== fileOf(was)) { faults.push(`${was}: its row names another place than this script gives it (${again})`); continue; }
    const path = join(root, SRC, row.file);
    if (!existsSync(path)) { faults.push(`${was}: ${SRC}/${row.file} is not there (${again})`); continue; }
    const webp = readFileSync(path);
    if (sha256(webp) !== row.sha256 || webp.length !== row.bytes) { faults.push(`${was}: ${SRC}/${row.file} is not the file ${SRC}/${LOSSLESS} holds (sha256)`); continue; }
    if (!(webp.length < png.length)) faults.push(`${was}: its WebP is no smaller than its PNG`);
    held[was] = b64(webp);
  }
  const read = Object.keys(held).length ? python(READ, [], held) : {};
  let files = 0;
  for (const [was, r] of Object.entries(read)) {
    const own = pixelsOf(set.get(was), was);
    if (r.format !== 'WEBP') { faults.push(`${was}: ${SRC}/${index[was].file} is no WebP by its reader (${r.format})`); continue; }
    if (r.size.join() !== own.size.join() || r.size.join() !== index[was].size.join()) { faults.push(`${was}: the WebP is ${r.size.join(' x ')}, the PNG ${own.size.join(' x ')}, the index ${index[was].size.join(' x ')}`); continue; }
    if (r.rgba !== own.rgba) { faults.push(`${was}: a pixel of the WebP is not the PNG's`); continue; }
    files += 1;
  }
  return { faults, files };
}

function main(argv) {
  const check = argv.includes('--check');
  const said = check ? checkLossless(ROOT) : makeLossless(ROOT);
  if (check) console.log(`ui kit, lossless: ${said.files} WebP, each px for px its PNG${said.faults.length ? `; ${said.faults.length} FAULTS` : ', whole'}`);
  else console.log(`ui kit, lossless: ${said.files} files made, ${said.from} B as PNG, ${said.bytes} B as WebP, ${said.from - said.bytes} B fewer`);
  for (const f of said.faults) console.error(`ui kit, lossless: FAULT: ${f}`);
  if (said.faults.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
