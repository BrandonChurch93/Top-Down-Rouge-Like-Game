// The page's reading order, walked without a build: which file's code runs before which, and where a list
// that a file gathers with an eager `import.meta.glob` is read while a file of that list is still open.
//
// The case (Dec 10, 2026, the giants' painter's report, work/reports/giants_painter.md): the built page
// stopped at its start with "Cannot read properties of undefined (reading 'BODIES')". The world's door read
// src/world/bodies/big/index.ts before src/world/bodies/index.ts; a file under big/ reached the bodies' list
// by another road, so the list's own code ran while big/index.ts was still open, and its eager glob of that
// file held nothing yet. The tests and the dev pages read the files in another order and showed nothing.
// The lead's row (mail tb174, Dec 10, 2026, 9:50 AM MT): "a test that walks the imports and finds a ring
// through eager lists".
//
// What is walked: a file's reads in the order the page runs them, as the language orders them: a file that
// is read is run to its end before the line after its import, but for a file that is open already, which is
// passed by. A read of types alone (`import type`, `export type`) is no read of the page (tsconfig.json,
// verbatimModuleSyntax: a read that names one value or none of its own stays one). A read made at play
// (`import(...)`, a glob that is not eager) is walked after everything before it is closed.
//
// What is NOT walked: the build's own packing of the files into chunks. The walk is the order the language
// gives; the built page opened (tools/page-opens.mjs) is the measure of the page itself.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, posix } from 'node:path';
import { parseSync } from 'vite';

/** The endings a read with no ending is tried with, in Vite's order, and the file of a folder that is read by the folder's name. */
const ENDINGS = ['.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json'];
const FOLDER_FILE = 'index';
/** A file whose code is walked: every other file a read finds (a JSON file, a picture) reads nothing. */
export const isCode = (file) => /\.(?:mjs|js|mts|ts|jsx|tsx)$/.test(file) && !file.endsWith('.d.ts');

const GLOB = 'glob';

/** The words of a string a node of the tree holds, null where it is no plain string. */
function plain(node) {
  if (!node) return null;
  if (node.type === 'Literal' && typeof node.value === 'string') return node.value;
  if (node.type === 'TemplateLiteral' && node.expressions.length === 0 && node.quasis.length === 1) return node.quasis[0].value.cooked;
  return null;
}

/** Every node under one, itself first, in the file's order. */
function* nodesOf(node) {
  if (Array.isArray(node)) { for (const n of node) yield* nodesOf(n); return; }
  if (node === null || typeof node !== 'object' || typeof node.type !== 'string') return;
  yield node;
  for (const key of Object.keys(node)) if (key !== 'parent') yield* nodesOf(node[key]);
}

const isGlobCall = (node) => node.type === 'CallExpression' && node.callee?.type === 'MemberExpression' &&
  node.callee.object?.type === 'MetaProperty' && node.callee.object.meta?.name === 'import' && node.callee.object.property?.name === 'meta' &&
  !node.callee.computed && node.callee.property?.name === GLOB;

/**
 * A file's reads, in the order the page runs them: its eager globs first (Vite lays a glob's imports before
 * the file's own, node_modules/vite/dist/node/chunks/node.js, "if (staticImports.length) s.prepend"), then
 * its imports and its `export ... from` lines as they stand, then, `later`, what it reads at play.
 * @param {string} file the file's name, for the parser's reading of its kind @param {string} text
 * @returns {{ kind: 'list' | 'read' | 'later', spec: string | null, patterns: string[] | null, eager: boolean, typeOnly: boolean, words: string }[]}
 *   `list` an `import.meta.glob`, with its patterns and whether it is eager; `read` an import or an
 *   `export ... from`, `typeOnly` where it is of types alone; `later` an `import(...)`, `spec` null where the
 *   file is not named by plain words; `words` the read as the file writes it, its first line
 */
export function readsOf(file, text) {
  const parsed = parseSync(file, text);
  if (parsed.errors.length > 0) throw new Error(`${file} was not read as code: ${String(parsed.errors[0].message ?? parsed.errors[0]).split('\n')[0]}`);
  const words = (node) => text.slice(node.start, node.end).split('\n')[0].trim();
  const lists = [];
  const reads = [];
  const later = [];
  for (const node of parsed.program.body) {
    if ((node.type === 'ImportDeclaration' || node.type === 'ExportNamedDeclaration' || node.type === 'ExportAllDeclaration') && node.source) {
      reads.push({ kind: 'read', spec: plain(node.source), patterns: null, eager: false, typeOnly: (node.importKind ?? node.exportKind) === 'type', words: words(node) });
    }
  }
  for (const node of nodesOf(parsed.program.body)) {
    if (node.type === 'ImportExpression') {
      later.push({ kind: 'later', spec: plain(node.source), patterns: null, eager: false, typeOnly: false, words: words(node) });
    } else if (isGlobCall(node)) {
      const first = node.arguments[0];
      const named = first?.type === 'ArrayExpression' ? first.elements.map(plain) : [plain(first)];
      if (named.length === 0 || named.some((p) => p === null)) throw new Error(`${file}: a glob whose patterns are not plain words is not read by this walk (${words(node)})`);
      const how = node.arguments[1];
      const eager = how?.type === 'ObjectExpression' && how.properties.some((p) => p.type === 'Property' && !p.computed &&
        (p.key?.name ?? p.key?.value) === 'eager' && p.value?.type === 'Literal' && p.value.value === true);
      lists.push({ kind: 'list', spec: null, patterns: named, eager, typeOnly: false, words: words(node) });
    }
  }
  return [...lists.filter((l) => l.eager), ...reads, ...lists.filter((l) => !l.eager), ...later];
}

/**
 * The reads of a file that move the page's order, a line a read, in their order: what tools/page-opens.mjs
 * compares between two heads. A read of types alone is left out; a comment or a blank line moves nothing.
 * @param {string} file @param {string} text @returns {string[]}
 */
export function readLinesOf(file, text) {
  return readsOf(file, text).filter((r) => !r.typeOnly).map((r) => r.kind === 'list' ? `${r.eager ? 'eager ' : ''}list ${r.patterns.join(' ')}` : `${r.kind} ${r.spec ?? r.words}`);
}

/** A tree of files in memory, a name from the root to its text: what a test lays. @param {Record<string, string>} files */
export function memoryTree(files) {
  const names = Object.keys(files);
  return {
    read: (path) => (Object.hasOwn(files, path) ? files[path] : null),
    isFile: (path) => Object.hasOwn(files, path),
    dir: (path) => {
      const front = path === '' ? '' : `${path}/`;
      const under = names.filter((n) => n.startsWith(front));
      if (under.length === 0) return null;
      const seen = new Map();
      for (const n of under) { const rest = n.slice(front.length).split('/'); seen.set(rest[0], rest.length > 1); }
      return [...seen].map(([name, dir]) => ({ name, dir }));
    },
  };
}

/** The tree of files on the disk under a root. @param {string} root */
export function diskTree(root) {
  return {
    read: (path) => { try { return readFileSync(join(root, path), 'utf8'); } catch { return null; } },
    isFile: (path) => { try { return statSync(join(root, path)).isFile(); } catch { return false; } },
    dir: (path) => { try { return readdirSync(join(root, path), { withFileTypes: true }).map((e) => ({ name: e.name, dir: e.isDirectory() })); } catch { return null; } },
  };
}

/** A tree with words laid before the text of some of its files: a trial's tree, never written. @param {ReturnType<typeof diskTree>} tree @param {Record<string, string>} before */
export function withBefore(tree, before) {
  return { ...tree, read: (path) => { const text = tree.read(path); return text !== null && Object.hasOwn(before, path) ? `${before[path]}${text}` : text; } };
}

/** A name from the root, of a file and what it names beside itself; null where the name leaves the root or is no file's. */
function fromRoot(file, spec) {
  const bare = spec.replace(/[?#].*$/, '');
  if (!bare.startsWith('./') && !bare.startsWith('../') && !bare.startsWith('/')) return null;
  const path = bare.startsWith('/') ? posix.normalize(bare.slice(1)) : posix.normalize(posix.join(posix.dirname(file), bare));
  return path.startsWith('..') ? null : path.replace(/\/$/, '');
}

/**
 * The file a read names. @param {ReturnType<typeof memoryTree>} tree @param {string} file the reader @param {string} spec
 * @returns {{ file: string | null, outside: boolean }} `outside`: a package or a made-up module, no file of the tree
 */
export function fileOf(tree, file, spec) {
  const bare = spec.replace(/[?#].*$/, '');
  if (!bare.startsWith('./') && !bare.startsWith('../') && !bare.startsWith('/')) return { file: null, outside: true };
  const path = fromRoot(file, spec);
  if (path === null) return { file: null, outside: false };
  const tries = [path, ...ENDINGS.map((e) => `${path}${e}`), ...(path.endsWith('.js') ? [`${path.slice(0, -'.js'.length)}.ts`] : []), ...ENDINGS.map((e) => `${path}/${FOLDER_FILE}${e}`)];
  return { file: tries.find((t) => tree.isFile(t)) ?? null, outside: false };
}

const segment = (s) => new RegExp(`^${s.replace(/[.+^$|\\()]/g, '\\$&').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]')}$`);

/**
 * The files a glob's patterns name beside a file, in order, the file itself never one of them. A pattern
 * with `!` before it takes its files out. @param {ReturnType<typeof memoryTree>} tree @param {string} file @param {string[]} patterns
 * @returns {string[]}
 */
export function filesOfGlob(tree, file, patterns) {
  const found = (pattern) => {
    if (/[{}[\]]/.test(pattern)) throw new Error(`${file}: a glob with a set in it is not read by this walk (${pattern})`);
    const path = fromRoot(file, pattern);
    if (path === null) throw new Error(`${file}: a glob that is not named beside the file or from the root is not read by this walk (${pattern})`);
    const out = [];
    const walk = (at, parts) => {
      if (parts.length === 0) { if (tree.isFile(at)) out.push(at); return; }
      const [head, ...rest] = parts;
      const under = (name) => (at === '' ? name : `${at}/${name}`);
      if (head === '**') {
        walk(at, rest);
        for (const e of tree.dir(at) ?? []) if (e.dir) walk(under(e.name), parts);
        return;
      }
      if (!/[*?]/.test(head)) { walk(under(head), rest); return; }
      const fits = segment(head);
      for (const e of tree.dir(at) ?? []) if (fits.test(e.name) && (rest.length === 0 ? !e.dir : e.dir)) walk(under(e.name), rest);
    };
    walk('', path.split('/'));
    return out;
  };
  const out = new Set(patterns.filter((p) => !p.startsWith('!')).flatMap(found));
  for (const p of patterns.filter((p) => p.startsWith('!'))) for (const f of found(p.slice(1))) out.delete(f);
  out.delete(file);
  return [...out].sort();
}

/**
 * The page's walk from its first file.
 * PICK (the row names "a ring through eager lists" and no order for what the page reads at play): a read
 * made at play is walked when every file before it is closed, in the order the files name them. Easy to
 * undo: the queue below.
 * @param {ReturnType<typeof memoryTree>} tree @param {string[]} entries the page's first files, from the root
 * @param {Map<string, { text: string, reads: ReturnType<typeof readsOf> }>} [held] the reads of files read
 *   before, kept by the caller between walks of one tree: a file whose text is the same is not read anew
 * @returns {{
 *   order: string[],
 *   lists: { list: string, patterns: string[], files: string[] }[],
 *   faults: { list: string, patterns: string[], file: string, road: string[] }[],
 *   lost: { file: string, words: string }[],
 * }} `order` the files as their code ends; `lists` every eager list that names a file of code; `faults` a
 *   list read while a file of it was open, with the road from that file to the list; `lost` a read that
 *   names no file of the tree and no package, and a read at play whose file is not named by plain words
 */
export function pageWalk(tree, entries, held = new Map()) {
  const readsHeld = (file, text) => {
    const was = held.get(file);
    if (was && was.text === text) return was.reads;
    const reads = readsOf(file, text);
    held.set(file, { text, reads });
    return reads;
  };
  const state = new Map();
  const stack = [];
  const order = [];
  const lists = [];
  const faults = [];
  const lost = [];
  const queue = [...entries];
  const visit = (file) => {
    const text = tree.read(file);
    state.set(file, 'open');
    stack.push(file);
    for (const read of text === null ? [] : readsHeld(file, text)) {
      if (read.typeOnly) continue;
      let files;
      if (read.kind === 'list') {
        files = filesOfGlob(tree, file, read.patterns);
        const code = files.filter(isCode);
        if (read.eager && code.length > 0) lists.push({ list: file, patterns: read.patterns, files: code });
      } else if (read.spec === null) {
        lost.push({ file, words: read.words });
        continue;
      } else {
        const named = fileOf(tree, file, read.spec);
        if (named.outside) continue;
        if (named.file === null) { lost.push({ file, words: read.words }); continue; }
        files = [named.file];
      }
      for (const f of files.filter(isCode)) {
        if (read.kind === 'later' || (read.kind === 'list' && !read.eager)) { queue.push(f); continue; }
        if (read.kind === 'list' && state.get(f) === 'open') faults.push({ list: file, patterns: read.patterns, file: f, road: [...stack.slice(stack.indexOf(f))] });
        if (!state.has(f)) visit(f);
      }
    }
    stack.pop();
    state.set(file, 'done');
    order.push(file);
  };
  while (queue.length > 0) {
    const next = queue.shift();
    if (!state.has(next)) visit(next);
  }
  return { order, lists, faults, lost };
}

/** A fault in a line. @param {{ list: string, patterns: string[], file: string, road: string[] }} f */
export const faultWords = (f) =>
  `${f.list} gathers ${f.patterns.join(', ')} and is read while ${f.file} is still open: in the built page the list holds nothing of that file. The road: ${f.road.join(' -> ')}`;

/** The page's first files, as the page names them (`<script type="module" src="...">`), from the root. @param {string} html @returns {string[]} */
export function entriesOf(html) {
  return [...html.matchAll(/<script\b[^>]*>/g)].map((m) => m[0])
    .filter((tag) => /\btype="module"/.test(tag))
    .map((tag) => /\bsrc="([^"]+)"/.exec(tag)?.[1] ?? null)
    .filter((src) => src !== null)
    .map((src) => src.replace(/^\.?\//, ''));
}
