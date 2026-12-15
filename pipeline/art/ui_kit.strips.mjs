// THE PICTURES THE KIT WRITES AS THE STRIPS OF THEIR BAND (KIT 181; kit/REQUESTS.md R210, line 1, the kit's half;
// the lead's ruling kt90 of Dec 12, 2026, 6:27 AM MT: "YES TO THE KITS HALF [...] as a working look under the guard:
// the two page pictures as packs by R210 line 1, the failing test first, in your folders alone").
//
//   node pipeline/art/ui_kit.strips.mjs            makes assets-src/ui-kit/strips/ anew (the packs and index.json)
//   node pipeline/art/ui_kit.strips.mjs --check    writes nothing; exit 1 where a pack is not there, is not the file
//                                                  the index holds, was made of another picture than the kit ships
//                                                  whole now, or does not unpack to that picture's pixels
//
// WHY. A picture loaded costs its width times its height (src/app/doorways/picture-memory.mjs), its clear middle as
// much as its band. The two pictures of the page frame are of the page's whole size and clear but for their band.
// WHAT IT TAKES. The pictures `WRITTEN_AS_STRIPS` of ui_kit.mjs names, each with why; no other.
// HOW. The picture as the kit ships it whole (ui_kit.mjs `build` with this step left out: the lossless WebP of its
// PNG) is read by Pillow. Its strips are the largest clear box grown from its middle px (`reach`), and its pack the
// four strips with their apron (`pack`), both by tests/ui/kit-register/strips.py: the third screens' helper's
// script, which writes and reads the pack the register's reader lays by (src/ui/kit-register.ts `stripBoxes`); it
// is READ here, not changed, so that the kit packs by the one description of the pack there is. The pack is written
// as WebP, lossless, `exact`, by the slowest search, read back, unpacked, and held to the whole picture px for px.
// The kit ships the made file byte for byte under the picture's own name and sets `strips` on its row (ui_kit.mjs
// `build`); it makes none itself, so a build needs no Pillow and the same sources give the same bytes.
// It reads no clock and no random number.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { LOSSLESS, ROOT, SRC, STRIPS, WRITTEN_AS_STRIPS, build, packOf, sha256, sizeOf, stripsFaultOf } from './ui_kit.mjs';

/** The folder of the made files under assets-src/ui-kit/: the index's own. */
const FOLDER = dirname(STRIPS);
/** Where the pack of a shipped picture lies under assets-src/ui-kit/. */
const fileOf = (ships) => `${FOLDER}/${ships}`;
/** The folder of the script that writes and reads a pack (read, not changed). */
const PACKER = 'tests/ui/kit-register';
/** The writer's search: libwebp's slowest method at its highest effort (the files are made once, not at a build). */
const METHOD = 6;
const EFFORT = 100;
/** The bytes a loaded px costs (red, green, blue, alpha), as the ledger of picture memory counts them. */
const BYTES_A_PIXEL = 4;

const WRITE = `
import sys, io, json, base64, hashlib
sys.path.insert(0, sys.argv[3])
from PIL import Image
import strips
out = {}
for name, b64 in json.load(sys.stdin).items():
    whole = Image.open(io.BytesIO(base64.b64decode(b64))).convert('RGBA')
    told = strips.reach(whole)
    if told is None:
        sys.stderr.write(name + ': its middle px is painted: it has no clear middle to leave out')
        sys.exit(3)
    pack = strips.pack(whole, told)
    buf = io.BytesIO()
    pack.save(buf, 'WEBP', lossless=True, quality=int(sys.argv[1]), method=int(sys.argv[2]), exact=True)
    back = strips.unpack(Image.open(io.BytesIO(buf.getvalue())), list(whole.size), told)
    if back.size != whole.size or back.tobytes() != whole.tobytes():
        sys.stderr.write(name + ': the pack read back and unpacked differs from the whole picture')
        sys.exit(3)
    out[name] = {'webp': base64.b64encode(buf.getvalue()).decode('ascii'), 'strips': told, 'size': list(whole.size), 'pack': list(pack.size)}
json.dump(out, sys.stdout)
`;
const READ = `
import sys, io, json, base64
sys.path.insert(0, sys.argv[1])
from PIL import Image
import strips
out = {}
for name, ask in json.load(sys.stdin).items():
    whole = Image.open(io.BytesIO(base64.b64decode(ask['whole']))).convert('RGBA')
    im = Image.open(io.BytesIO(base64.b64decode(ask['pack'])))
    kind = im.format
    row = {'format': kind, 'pack': list(im.size), 'size': list(whole.size), 'reach': strips.reach(whole)}
    try:
        back = strips.unpack(im, list(whole.size), ask['strips'])
        row['same'] = back.size == whole.size and back.tobytes() == whole.tobytes()
    except Exception as e:
        row['same'] = False
        row['why'] = str(e)
    out[name] = row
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

/** The pictures written as strips, as the kit ships them whole with this step left out: by the shipped path, the row's name, the row, the bytes, and where the whole lies under assets-src/ui-kit/. */
export function wholePictures(root = ROOT) {
  const plain = build(root, { strips: false });
  const faults = [...plain.faults];
  const lossless = existsSync(join(root, SRC, LOSSLESS)) ? JSON.parse(readFileSync(join(root, SRC, LOSSLESS), 'utf8')).files ?? {} : {};
  const set = new Map();
  for (const name of Object.keys(WRITTEN_AS_STRIPS)) {
    const row = plain.register.parts[name];
    if (!row?.file || !plain.files.has(row.file)) { faults.push(`${name}: written as strips (WRITTEN_AS_STRIPS), and the kit ships no picture of that name`); continue; }
    // The whole it is made of is a file of the tree: the lossless WebP the step before this one ships.
    const from = Object.values(lossless).find((r) => r.ships === row.file)?.file;
    if (from === undefined) { faults.push(`${name}: ${row.file} is no lossless WebP of ${SRC}/${LOSSLESS}: a picture of a run is not written as strips by this script`); continue; }
    set.set(row.file, { name, row, bytes: plain.files.get(row.file), from });
  }
  return { set, faults };
}

/** Makes assets-src/ui-kit/strips/ anew. */
export function makeStrips(root = ROOT) {
  const { set, faults } = wholePictures(root);
  if (faults.length) return { faults, files: 0, whole: 0, loaded: 0 };
  const made = python(WRITE, [EFFORT, METHOD, join(root, PACKER)], Object.fromEntries([...set].map(([ships, p]) => [ships, b64(p.bytes)])));
  const files = {};
  const out = new Map();
  let whole = 0, loaded = 0;
  for (const [ships, p] of [...set].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    const m = made[ships];
    const webp = Buffer.from(m.webp, 'base64');
    if (m.size.join() !== p.row.size.join()) faults.push(`${ships}: the picture is ${m.size.join(' x ')}, its row tells ${p.row.size.join(' x ')}`);
    const cannot = stripsFaultOf(p.row, m.strips);
    if (cannot) faults.push(`${p.name}: ${cannot}`);
    const pack = packOf(p.row.size, m.strips);
    if (m.pack.join() !== pack.join() || sizeOf(webp, ships).join() !== pack.join()) faults.push(`${ships}: the pack is ${m.pack.join(' x ')}, and the register's reader lays its strips by a pack of ${pack.join(' x ')}`);
    // A pack that holds no fewer px than the whole is not worth its name.
    if (pack[0] * pack[1] >= m.size[0] * m.size[1]) faults.push(`${ships}: its pack holds ${pack[0] * pack[1]} px, the whole ${m.size[0] * m.size[1]}: take it out of WRITTEN_AS_STRIPS of pipeline/art/ui_kit.mjs`);
    files[ships] = { part: p.name, file: fileOf(ships), from: p.from, from_sha256: sha256(Buffer.from(p.bytes)), size: m.size, strips: m.strips, pack, sha256: sha256(webp), bytes: webp.length, loaded_whole: m.size[0] * m.size[1] * BYTES_A_PIXEL, loaded: pack[0] * pack[1] * BYTES_A_PIXEL };
    out.set(fileOf(ships), webp);
    whole += files[ships].loaded_whole;
    loaded += files[ships].loaded;
  }
  if (faults.length) return { faults, files: 0, whole, loaded };
  rmSync(join(root, SRC, FOLDER), { recursive: true, force: true });
  for (const [path, webp] of out) { mkdirSync(dirname(join(root, SRC, path)), { recursive: true }); writeFileSync(join(root, SRC, path), webp); }
  const index = {
    note: 'Written by `node pipeline/art/ui_kit.strips.mjs`; never by hand. The pictures the kit writes as the strips of their band (kit/REQUESTS.md R210, line 1; `WRITTEN_AS_STRIPS` of pipeline/art/ui_kit.mjs), by the file each ships as under assets/ui/: `part` its row of the register, `file` the pack\'s place under assets-src/ui-kit/, `from` and `from_sha256` the whole picture it was made of as the kit ships it whole (the lossless WebP), `size` the whole\'s px, `strips` how far its four strips reach in (the largest clear box grown from its middle px is left out), `pack` the pack\'s px, `sha256` and `bytes` the pack, `loaded_whole` and `loaded` the bytes the whole and the pack cost while loaded (width times height times 4). The pack unpacked is the whole px for px (the script\'s --check). A working look under the guard: the lead\'s ruling kt90 of Dec 12, 2026.',
    made_by: { ...versions(), packer: `${PACKER}/strips.py`, lossless: true, exact: true, method: METHOD, quality: EFFORT },
    loaded_whole: whole,
    loaded,
    files,
  };
  writeFileSync(join(root, SRC, STRIPS), `${JSON.stringify(index, null, 2)}\n`);
  return { faults, files: out.size, whole, loaded };
}

/** --check: every pack of the index against the picture the kit ships whole now, px for px. Writes nothing. */
export function checkStrips(root = ROOT) {
  const again = 'run node pipeline/art/ui_kit.strips.mjs';
  if (!existsSync(join(root, SRC, STRIPS))) return { faults: [`${SRC}/${STRIPS} is not there (${again})`], files: 0 };
  const index = JSON.parse(readFileSync(join(root, SRC, STRIPS), 'utf8')).files ?? {};
  const { set, faults } = wholePictures(root);
  for (const ships of set.keys()) if (!index[ships]) faults.push(`${ships}: written as strips, and ${SRC}/${STRIPS} holds no row of it (${again})`);
  const held = {};
  for (const [ships, row] of Object.entries(index)) {
    const p = set.get(ships);
    if (!p) { faults.push(`${ships}: ${SRC}/${STRIPS} holds a row of it, and the kit writes no such picture as strips now (${again})`); continue; }
    if (sha256(Buffer.from(p.bytes)) !== row.from_sha256 || row.from !== p.from) { faults.push(`${ships}: its pack was made of another picture than the kit ships whole now (${again})`); continue; }
    if (row.file !== fileOf(ships) || row.part !== p.name) { faults.push(`${ships}: its row names another place or another part than this script gives it (${again})`); continue; }
    const path = join(root, SRC, row.file);
    if (!existsSync(path)) { faults.push(`${ships}: ${SRC}/${row.file} is not there (${again})`); continue; }
    const webp = readFileSync(path);
    if (sha256(webp) !== row.sha256 || webp.length !== row.bytes) { faults.push(`${ships}: ${SRC}/${row.file} is not the file ${SRC}/${STRIPS} holds (sha256)`); continue; }
    const cannot = stripsFaultOf(p.row, row.strips);
    if (cannot) { faults.push(`${p.name}: ${cannot}`); continue; }
    held[ships] = { whole: b64(p.bytes), pack: b64(webp), strips: row.strips };
  }
  const read = Object.keys(held).length ? python(READ, [join(root, PACKER)], held) : {};
  let files = 0;
  for (const [ships, r] of Object.entries(read)) {
    const row = index[ships];
    const pack = packOf(r.size, row.strips);
    if (r.format !== 'WEBP') { faults.push(`${ships}: ${SRC}/${row.file} is no WebP by its reader (${r.format})`); continue; }
    if (r.size.join() !== row.size.join()) { faults.push(`${ships}: the whole is ${r.size.join(' x ')}, the index tells ${row.size.join(' x ')}`); continue; }
    if (r.pack.join() !== pack.join() || row.pack.join() !== pack.join()) { faults.push(`${ships}: the pack is ${r.pack.join(' x ')}, the index tells ${row.pack.join(' x ')}, and the register's reader lays by ${pack.join(' x ')}`); continue; }
    if (!r.same) { faults.push(`${ships}: the pack unpacked is not the whole picture${r.why ? ` (${r.why})` : ''}`); continue; }
    if (JSON.stringify(r.reach) !== JSON.stringify(row.strips)) { faults.push(`${ships}: its strips are not the largest clear middle the whole has now (${again})`); continue; }
    files += 1;
  }
  return { faults, files };
}

function main(argv) {
  const check = argv.includes('--check');
  const said = check ? checkStrips(ROOT) : makeStrips(ROOT);
  if (check) console.log(`ui kit, strips: ${said.files} packs, each unpacked px for px its whole picture${said.faults.length ? `; ${said.faults.length} FAULTS` : ', whole'}`);
  else console.log(`ui kit, strips: ${said.files} packs made, ${said.whole} B loaded as whole pictures, ${said.loaded} B as packs, ${said.whole - said.loaded} B fewer`);
  for (const f of said.faults) console.error(`ui kit, strips: FAULT: ${f}`);
  if (said.faults.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
