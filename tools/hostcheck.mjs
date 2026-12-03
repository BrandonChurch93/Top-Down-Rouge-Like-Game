// npm run hostcheck: a clean build, then what a host needs to know of it.
//   - the total size of dist/ and its largest file;
//   - a search of every built file for an outside address (http:, https:, ws:, a protocol-relative
//     //host): one found fails the command, named with its file, line and column;
//   - a check that every path the built site loads is relative and is in the site;
//   - the size lines the plan names (game-plan/STORES.md, section 4), each beside the measured size.
//     The plan's number is read through src/data/ and never typed here: when the data holds none,
//     the line says "no number in the data".
// Output: lines on the console and out/work/hostcheck/hostcheck.json with a record. Exit code 1 on a fault.
//
//   npm run hostcheck                         clean build of dist/, then every check
//   npm run hostcheck -- --no-build           the checks on dist/ as it lies
//   npm run hostcheck -- --dir <folder>       the checks on another built site (the review page), no build;
//                                             its record is out/work/hostcheck/hostcheck-<folder name>.json
//   npm run hostcheck -- --link <address>     an address a visitor may be pointed to in an <a href> (never loaded).
//                                             With --dir the config's hosting.liveAddress is such a link by itself.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, extname, join, posix, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { args, at, config, mt, writeJson } from './lib.mjs';
import { licencesBesideFonts } from './lib/outside.mjs';

// ---------------------------------------------------------------------------------------------
// Pure parts (tests/tools/hostcheck.test.ts).

/** Files a browser never reads as text. They are searched too, and a find in one is a note, not a fault. */
export const BINARY = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.ico', '.ttf', '.otf', '.woff', '.woff2', '.mp3', '.ogg', '.wav', '.m4a', '.mp4', '.webm', '.wasm', '.ktx2', '.basis']);

/** An XML namespace is a name, never fetched (the same rule as tools/build.mjs). */
export function isNamespaceName(address) {
  return /^http:\/\/www\.w3\.org\/(1999|2000)\//.test(address);
}

function place(text, index) {
  let line = 1;
  let last = -1;
  for (let i = text.indexOf('\n'); i !== -1 && i < index; i = text.indexOf('\n', i + 1)) { line++; last = i; }
  return { line, column: index - last };
}

/**
 * Every outside address in a text, with its place. Kinds:
 *   scheme     http://, https://, ws://, wss:// and what follows
 *   bare       a scheme alone in quotes ("https:"), from which an address can be built
 *   relative   a protocol-relative //host.tld after a quote, a bracket or an equals sign
 */
export function findAddresses(text) {
  const found = [];
  for (const m of text.matchAll(/\b(?:https?|wss?):\/\/[^\s"'`<>)\\]*/gi)) {
    found.push({ kind: 'scheme', address: m[0], index: m.index });
  }
  for (const m of text.matchAll(/(["'`])((?:https?|wss?):)\1/gi)) {
    found.push({ kind: 'bare', address: m[2], index: m.index + 1 });
  }
  for (const m of text.matchAll(/(?:["'`(=]|url\(\s*)(\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?::\d+)?(?:\/[^\s"'`<>)\\]*)?)/gi)) {
    found.push({ kind: 'relative', address: m[1], index: m.index + m[0].length - m[1].length });
  }
  found.sort((a, b) => a.index - b.index);
  return found.map((f) => ({ kind: f.kind, address: f.address, ...place(text, f.index) }));
}

/** The link targets of <a href> in a page: what a visitor may be pointed to, never loaded by the page. */
export function anchorTargets(html) {
  return [...html.matchAll(/<a\b[^>]*?\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].map((m) => m[1] ?? m[2]);
}

/**
 * The paths a built file loads. HTML: src, href (but for <a>), poster, data, srcset. CSS: url() and
 * @import. JS: import "x", from "x", import("x"), and a quoted path from the root that names a file.
 * @param {string} text
 * @param {'html' | 'css' | 'js'} kind
 * @returns {{ path: string, how: string, line: number, column: number }[]}
 */
export function loadedPaths(text, kind) {
  /** @type {{ path: string, how: string, line: number, column: number }[]} */
  const out = [];
  const add = (path, how, index) => { if (path !== '') out.push({ path, how, ...place(text, index) }); };
  if (kind === 'html') {
    for (const m of text.matchAll(/<([a-z][a-z0-9]*)\b([^>]*)>/gi)) {
      const tag = m[1].toLowerCase();
      for (const a of m[2].matchAll(/\b(src|href|poster|data|srcset)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
        const name = a[1].toLowerCase();
        const value = (a[2] ?? a[3]).trim();
        if (tag === 'a' && name === 'href') continue; // a link, not a load: see anchorTargets
        if (name === 'srcset') for (const part of value.split(',')) add(part.trim().split(/\s+/)[0], `${tag} srcset`, m.index);
        else add(value, `${tag} ${name}`, m.index);
      }
    }
    for (const m of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
      const from = m.index + m[0].indexOf(m[1]);
      for (const p of loadedPaths(m[1], 'css')) out.push({ ...p, ...place(text, from) });
    }
  } else if (kind === 'css') {
    for (const m of text.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)'"\s]*))\s*\)/gi)) add((m[1] ?? m[2] ?? m[3]).trim(), 'css url()', m.index);
    for (const m of text.matchAll(/@import\s+(?:"([^"]*)"|'([^']*)')/gi)) add(m[1] ?? m[2], 'css @import', m.index);
  } else if (kind === 'js') {
    // A specifier with no dot or slash at its start is a package's name in a message, not a path: left alone.
    for (const m of text.matchAll(/(?:\bfrom|\bimport)\s*\(?\s*(["'`])([^"'`$\s(){};,]+)\1/g)) {
      if (/^(\.{1,2}\/|\/|[a-z][a-z0-9+.-]*:)/i.test(m[2])) add(m[2], 'js import', m.index);
    }
    for (const m of text.matchAll(/(["'`])(\/[\w@.~/-]+\.(?:js|mjs|css|json|png|jpe?g|webp|avif|svg|gif|ico|ttf|otf|woff2?|mp3|ogg|wav|m4a|mp4|webm|wasm|html|txt))\1/g)) add(m[2], 'js path from the root', m.index + 1);
  }
  return out;
}

/** Why a loaded path is a fault, or null. `fileRel` is the built file that names it, `has(rel)` says whether the site holds a file. */
export function pathFault(path, fileRel, has) {
  if (/^(data|blob):/i.test(path)) return null;
  if (path.startsWith('#')) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(path) || path.startsWith('//')) return 'an address with a scheme or a host, not a relative path';
  if (path.startsWith('/')) return 'a path from the root of the host, not a relative path';
  const clean = path.split('#')[0].split('?')[0];
  if (clean === '') return null;
  let target;
  try { target = decodeURIComponent(clean); } catch { return 'a path that does not decode'; }
  const joined = posix.normalize(posix.join(posix.dirname(fileRel.split(sep).join('/')), target));
  if (joined === '..' || joined.startsWith('../')) return 'a path that leaves the site';
  if (!has(joined)) return 'a path to a file the site does not hold';
  return null;
}

/**
 * The size verdict of a plan line: measured against the plan's number in the same unit.
 * @param {number | null | undefined} measured
 * @param {number | null | undefined} limit
 * @param {{ inclusive?: boolean }} [options]
 */
export function sizeVerdict(measured, limit, { inclusive = false } = {}) {
  if (limit === null || limit === undefined || !Number.isFinite(limit)) return 'no number in the data';
  if (measured === null || measured === undefined) return 'not measured';
  return (inclusive ? measured <= limit : measured < limit) ? 'passed' : 'not passed';
}

/**
 * Width and height of a PNG, JPEG, WebP or GIF from its bytes; null when the bytes are none of them.
 * @param {Buffer} b
 * @returns {{ width: number, height: number, type: string } | null}
 */
export function imageSize(b) {
  if (b.length >= 24 && b.readUInt32BE(0) === 0x89504e47) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20), type: 'png' };
  if (b.length >= 10 && b.toString('latin1', 0, 3) === 'GIF') return { width: b.readUInt16LE(6), height: b.readUInt16LE(8), type: 'gif' };
  if (b.length >= 30 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
    const chunk = b.toString('latin1', 12, 16);
    if (chunk === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3), type: 'webp' };
    if (chunk === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff, type: 'webp' };
    if (chunk === 'VP8L') { const n = b.readUInt32LE(21); return { width: 1 + (n & 0x3fff), height: 1 + ((n >>> 14) & 0x3fff), type: 'webp' }; }
    return null;
  }
  if (b.length >= 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const marker = b[i + 1];
      if (marker === 0xff) { i++; continue; }
      if ((marker >= 0xc0 && marker <= 0xcf) && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5), type: 'jpeg' };
      if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) { i += 2; continue; }
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}

/**
 * The size lines of the plan: found in the plan's own text by their words, then looked for in the
 * data by their place. `planText` is the text of game-plan/STORES.md; `settings` is
 * src/data/settings.json and `provenance` is src/data/provenance/settings.json.
 * Returns one entry a line: { id, what, file, line, words, setting, limit, unit }.
 * @param {string} planText
 * @param {Record<string, any>} settings
 * @param {Record<string, any>} provenance
 * @param {string} [file]
 * @returns {{ id: string, what: string, measure: string | null, file: string, line: number | null, words: string | null, setting: string | null, limit: number | null, unit: string | null }[]}
 */
export function planSizeLines(planText, settings, provenance, file = 'game-plan/STORES.md') {
  const lines = planText.split('\n');
  const start = lines.findIndex((l) => /^##\s+4\.\s/.test(l));
  if (start === -1) return [];
  let end = lines.findIndex((l, i) => i > start && /^##\s/.test(l));
  if (end === -1) end = lines.length;
  const wanted = [
    { id: 'total-size', what: 'the total size of the built site', find: /\btotal size\b[^.]*\./i, measure: 'totalBytes' },
    { id: 'sheet-side', what: 'the longest side of a picture in the built site (a sprite sheet)', find: /\bSprite sheets? (?:are|is)\b[^.]*\./i, measure: 'largestPictureSide' },
    { id: 'picture-memory', what: 'the picture memory at its peak (the ledger)', find: /\bledger of picture memory\b[^.]*\./i, measure: null },
  ];
  /** @type {ReturnType<typeof planSizeLines>} */
  const out = [];
  for (const w of wanted) {
    let at0 = -1;
    let words = null;
    for (let i = start; i < end; i++) {
      const m = lines[i].match(w.find);
      if (m) { at0 = i; words = m[0].trim(); break; }
    }
    if (at0 === -1) { out.push({ id: w.id, what: w.what, measure: w.measure, file, line: null, words: null, setting: null, limit: null, unit: null }); continue; }
    const line = at0 + 1;
    // A setting of the data whose value the plan gives on this line (its owner line, or a line that agrees).
    let setting = null;
    for (const [name, p] of Object.entries(provenance ?? {})) {
      const places = [p, ...(Array.isArray(p.also) ? p.also : [])];
      if (places.some((q) => q && q.file === file && q.line === line) && settings?.[name]?.kind === 'number' && settings[name].parsed) {
        // The line may hold more than one number: the words of the setting's name decide.
        const fits = w.id === 'total-size' ? /size|total|bundle/i : w.id === 'sheet-side' ? /sheet|side|atlas|texture/i : /memory|ledger|danger/i;
        if (fits.test(name)) { setting = name; break; }
      }
    }
    const s = setting ? settings[setting] : null;
    out.push({ id: w.id, what: w.what, measure: w.measure, file, line, words, setting, limit: s ? s.value : null, unit: s ? (s.unit ?? s.unitInValue ?? null) : null });
  }
  return out;
}

/** Bytes for a unit of size the plan writes; null when the unit is not one of them. */
export function unitBytes(unit) {
  const u = String(unit ?? '').trim().toLowerCase();
  if (u === 'mb') return 1e6;
  if (u === 'mib') return 2 ** 20;
  if (u === 'kb') return 1e3;
  if (u === 'gb') return 1e9;
  if (u === 'b' || u === 'bytes') return 1;
  return null;
}

// ---------------------------------------------------------------------------------------------
// The disk.

export function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

/**
 * Every check of a built site that needs no plan: sizes, the address search, the relative paths.
 * @param {string} dir
 * @param {{ links?: (string | null | undefined)[] }} [options]
 */
export function checkSite(dir, { links = [] } = {}) {
  const root = resolve(dir);
  const files = walk(root);
  const rels = new Set(files.map((f) => relative(root, f).split(sep).join('/')));
  const has = (rel) => rels.has(rel) || rels.has(`${rel.replace(/\/$/, '')}/index.html`) || (rel === '.' && rels.has('index.html'));
  const allowed = new Set(links.filter(Boolean));
  let totalBytes = 0;
  /** @type {{ file: string, bytes: number } | null} */
  let largest = null;
  /** @type {{ file: string, width: number, height: number, side: number } | null} */
  let largestPicture = null;
  /** @typedef {{ file: string, line: number, column: number, kind: string, address: string }} Hit */
  /** @type {Hit[]} */ const addressFaults = [];
  /** @type {Hit[]} */ const namespaceNames = [];
  /** @type {Hit[]} */ const inBinary = [];
  // A licence file beside a font holds its own text's addresses (tools/lib/outside.mjs; game-plan/STORES.md l.180).
  /** @type {Hit[]} */ const inLicence = [];
  const licenceFiles = licencesBesideFonts(rels);
  /** @type {Hit[]} */ const linksUsed = [];
  /** @type {{ file: string, line: number, column: number, how: string, path: string, why: string }[]} */
  const pathFaults = [];
  let pathsChecked = 0;
  for (const file of files) {
    const rel = relative(root, file).split(sep).join('/');
    const bytes = readFileSync(file);
    totalBytes += bytes.length;
    if (!largest || bytes.length > largest.bytes) largest = { file: rel, bytes: bytes.length };
    const ext = extname(file).toLowerCase();
    const size = imageSize(bytes);
    if (size) {
      const side = Math.max(size.width, size.height);
      if (!largestPicture || side > largestPicture.side) largestPicture = { file: rel, width: size.width, height: size.height, side };
    }
    const binary = BINARY.has(ext);
    const text = bytes.toString(binary ? 'latin1' : 'utf8');
    const anchors = ext === '.html' || ext === '.htm' ? new Set(anchorTargets(text)) : new Set();
    for (const f of findAddresses(text)) {
      const hit = { file: rel, line: f.line, column: f.column, kind: f.kind, address: f.address };
      if (binary) inBinary.push(hit);
      else if (licenceFiles.has(rel)) inLicence.push(hit);
      else if (isNamespaceName(f.address)) namespaceNames.push(hit);
      else if (allowed.has(f.address) && anchors.has(f.address)) linksUsed.push(hit);
      else addressFaults.push(hit);
    }
    const kind = ext === '.html' || ext === '.htm' ? 'html' : ext === '.css' ? 'css' : ext === '.js' || ext === '.mjs' ? 'js' : null;
    if (kind) {
      for (const p of loadedPaths(text, kind)) {
        pathsChecked++;
        const why = pathFault(p.path, rel, has);
        if (why) pathFaults.push({ file: rel, line: p.line, column: p.column, how: p.how, path: p.path, why });
      }
    }
  }
  return { dir: root, files: files.length, totalBytes, largest, largestPicture, addressFaults, namespaceNames, inBinary, inLicence, linksUsed, pathsChecked, pathFaults };
}

const mib = (n) => `${(n / 2 ** 20).toFixed(2)} MiB`;
const mb = (n) => `${(n / 1e6).toFixed(2)} MB`;

function git(...a) {
  const r = spawnSync('git', a, { cwd: at('.'), encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}

function main() {
  const a = args();
  const cfg = config();
  const other = typeof a.dir === 'string' ? a.dir : null;
  const dir = other ? resolve(at('.'), other) : at('dist');
  const say = (s) => console.log(`hostcheck: ${s}`);
  let built = null;
  if (!other && !a['no-build']) {
    rmSync(at('dist'), { recursive: true, force: true });
    const r = spawnSync('npm', ['run', 'build'], { cwd: at('.'), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' } });
    built = { command: 'npm run build', clean: true, exitCode: r.status };
    say(`clean build: dist/ removed, then npm run build, exit code ${r.status}`);
    if (r.status !== 0) {
      process.stdout.write((r.stdout ?? '') + (r.stderr ?? ''));
      console.error('hostcheck: FAIL. The build failed, so nothing was checked.');
      process.exit(1);
    }
  }
  if (!existsSync(join(dir, 'index.html'))) {
    console.error(`hostcheck: FAIL. ${relative(at('.'), dir) || '.'}/index.html is not there. ${other ? 'Build that site first.' : 'Run without --no-build.'}`);
    process.exit(1);
  }
  const links = [];
  if (typeof a.link === 'string') links.push(a.link);
  if (other && cfg.hosting?.liveAddress) links.push(cfg.hosting.liveAddress);
  const name = relative(at('.'), dir).split(sep).join('/') || '.';
  const site = checkSite(dir, { links });

  say(`${name}/ holds ${site.files} files, ${site.totalBytes} bytes (${mib(site.totalBytes)}, ${mb(site.totalBytes)})`);
  say(`largest file: ${site.largest.file}, ${site.largest.bytes} bytes (${mib(site.largest.bytes)})`);
  say(`largest picture: ${site.largestPicture ? `${site.largestPicture.file}, ${site.largestPicture.width}x${site.largestPicture.height}` : 'the site holds no picture file'}`);
  say(`outside addresses (http:, https:, ws:, //host) in files a browser reads: ${site.addressFaults.length}`);
  for (const f of site.addressFaults) say(`  FAULT ${f.file}:${f.line}:${f.column}  ${f.address}  (${f.kind === 'bare' ? 'a scheme alone, from which an address can be built' : f.kind === 'relative' ? 'protocol-relative' : 'an address'})`);
  say(`XML namespace names (names, never fetched): ${site.namespaceNames.length}${site.namespaceNames.length ? ` (${[...new Set(site.namespaceNames.map((n) => n.address))].join(', ')})` : ''}`);
  say(`addresses inside binary files (a font's or a picture's own notes, never fetched by the page): ${site.inBinary.length}${site.inBinary.length ? ` in ${[...new Set(site.inBinary.map((n) => n.file))].join(', ')}` : ''}`);
  say(`addresses inside a licence file that stands beside a font (the licence's own text, game-plan/STORES.md l.180; never fetched by the page): ${site.inLicence.length}${site.inLicence.length ? ` in ${[...new Set(site.inLicence.map((n) => n.file))].join(', ')}` : ''}`);
  if (links.length) say(`links a visitor may be pointed to (in <a href> only, never loaded): ${site.linksUsed.length} of ${links.length} allowed`);
  say(`paths the site loads: ${site.pathsChecked} checked, ${site.pathFaults.length} not relative or not in the site`);
  for (const f of site.pathFaults) say(`  FAULT ${f.file}:${f.line}:${f.column}  ${f.how}  ${f.path}  (${f.why})`);

  // The plan's size lines, beside what was measured. Only the game's own build is held to them.
  const planFile = 'game-plan/STORES.md';
  const sizeLines = [];
  if (!other) {
    const settings = JSON.parse(readFileSync(at(cfg.paths.data, 'settings.json'), 'utf8'));
    const provenance = JSON.parse(readFileSync(at(cfg.paths.data, 'provenance', 'settings.json'), 'utf8'));
    for (const l of planSizeLines(readFileSync(at(planFile), 'utf8'), settings, provenance, planFile)) {
      let measured = null;
      let measuredText = 'not measured by hostcheck';
      let limit = l.limit;
      if (l.measure === 'totalBytes') {
        measured = site.totalBytes;
        measuredText = `${site.totalBytes} bytes (${mb(site.totalBytes)})`;
        if (limit !== null) { const per = unitBytes(l.unit); limit = per === null ? null : limit * per; }
      } else if (l.measure === 'largestPictureSide') {
        measured = site.largestPicture ? site.largestPicture.side : 0;
        measuredText = site.largestPicture ? `${site.largestPicture.side} px (${site.largestPicture.file})` : 'no picture file in the site yet';
      }
      const verdict = l.line === null ? 'the plan line was not found' : sizeVerdict(measured, limit, { inclusive: l.measure === 'largestPictureSide' });
      sizeLines.push({ ...l, measured, verdict });
      say(`plan size line, ${l.what}: ${verdict}. Measured: ${measuredText}. ` +
        `${l.line === null ? `No such line in ${planFile}, section 4.` : `${l.file} l.${l.line}${l.setting ? `, setting ${l.setting} = ${l.limit}${l.unit ? ` ${l.unit}` : ''}` : `; src/data/ holds no setting with this place`}.`}`);
    }
  }
  say(`largest committed file allowed: under repo.maxFileMb = ${cfg.repo.maxFileMb} of the config; the largest file here is ${mib(site.largest.bytes)}: ${site.largest.bytes < cfg.repo.maxFileMb * 2 ** 20 ? 'passed' : 'not passed'}`);

  const faults = site.addressFaults.length + site.pathFaults.length + sizeLines.filter((l) => l.verdict === 'not passed').length + (site.largest.bytes < cfg.repo.maxFileMb * 2 ** 20 ? 0 : 1);
  const dirty = git('status', '--porcelain', '--untracked-files=no');
  const recordFile = other ? `out/work/hostcheck/hostcheck-${name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')}.json` : 'out/work/hostcheck/hostcheck.json';
  writeJson(recordFile, {
    made: mt(),
    record: { commit: git('rev-parse', 'HEAD'), dirty: dirty === null ? null : dirty.length > 0, node: process.version, platform: process.platform, arch: process.arch },
    site: name,
    build: built,
    files: site.files,
    totalBytes: site.totalBytes,
    largestFile: site.largest,
    largestPicture: site.largestPicture,
    outsideAddresses: site.addressFaults,
    namespaceNames: site.namespaceNames,
    addressesInBinaryFiles: site.inBinary,
    addressesInLicenceFiles: site.inLicence,
    linksAllowed: links,
    linksUsed: site.linksUsed,
    pathsChecked: site.pathsChecked,
    pathFaults: site.pathFaults,
    planSizeLines: sizeLines,
    maxFileMb: cfg.repo.maxFileMb,
    faults,
    result: faults === 0 ? 'passed' : 'failed',
  });
  say(`record: ${recordFile}`);
  if (faults) {
    console.error(`hostcheck: FAIL. ${faults} fault${faults === 1 ? '' : 's'}: see the FAULT lines above.`);
    process.exit(1);
  }
  say('PASS: no outside address, every loaded path relative and in the site, no size line failed.');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();

export const HOSTCHECK_DIR = dirname(fileURLToPath(import.meta.url));
