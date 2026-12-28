// Production only. Each old lazy layout script is a separate compression window:
// no shared download, new asset, loader, or dependency on another screen.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { layoutScript } from './boot-list.mjs';

// Tokens 0..127: 1..128 literals. Tokens 128..255: copy 4..131 bytes from a
// positive 16-bit distance. Overlapping copies allow runs of any length.
export function pack(value) {
  const input = Buffer.from(JSON.stringify(value));
  const out = [];
  const last = new Map();
  let start = 0;
  function literals(end) {
    while (start < end) {
      const size = Math.min(128, end - start);
      out.push(size - 1, ...input.subarray(start, start + size));
      start += size;
    }
  }
  let i = 0;
  while (i + 4 <= input.length) {
    const key = input.readUInt32LE(i);
    const previous = last.get(key);
    last.set(key, i);
    if (previous === undefined || i - previous > 65535) {
      i++;
      continue;
    }
    const distance = i - previous;
    let length = 4;
    while (length < 131 && i + length < input.length && input[i + length] === input[previous + length]) length++;
    literals(i);
    out.push(length + 124, distance >> 8, distance & 255);
    const end = i + length;
    for (let j = i + 1; j < end && j + 4 <= input.length; j++) last.set(input.readUInt32LE(j), j);
    start = i = end;
  }
  literals(input.length);
  return { bytes: input.length, data: Buffer.from(out).toString('base64url') };
}

// This self-contained function alone goes into the browser. Decode data, never
// executable text. JSON.parse gives distinct objects even for identical rows.
export function unpack(bytes, data) {
  const input = atob(data.replaceAll('-', '+').replaceAll('_', '/'));
  const output = new Uint8Array(bytes);
  let i = 0;
  let at = 0;
  while (i < input.length) {
    const token = input.charCodeAt(i++);
    const size = token < 128 ? token + 1 : token - 124;
    if (at + size > bytes || i + (token < 128 ? size : 2) > input.length) throw Error('Invalid layout length');
    if (token < 128) {
      for (let j = 0; j < size; j++) output[at++] = input.charCodeAt(i++);
    } else {
      const distance = input.charCodeAt(i++) * 256 + input.charCodeAt(i++);
      if (!distance || distance > at) throw Error('Invalid layout distance');
      for (let j = 0; j < size; j++, at++) output[at] = output[at - distance];
    }
  }
  if (at !== bytes) throw Error('Short layout');
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(output));
}

/** @param {string} root */
export function layoutGroups(root) {
  const groups = new Map();
  for (const tree of ['layouts', 'laid']) {
    const dir = join(root, 'src', 'ui', tree);
    for (const name of readdirSync(dir, { recursive: true }).sort()) {
      const path = join(dir, name).replaceAll('\\', '/');
      const group = layoutScript(path);
      if (!group) continue;
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(path);
    }
  }
  return groups;
}

// Keep the original module IDs, lazy import maps, default exports, and top-level
// key order. Screen ID and text scale remain plain metadata on every layout.
// The group's first module owns its table. The remaining imports never cross
// a layoutScript boundary and roll up into that same file.
function modulesFor(paths) {
  const values = [];
  const bodies = paths.map(path => {
    const layout = JSON.parse(readFileSync(path, 'utf8'));
    const fields = Object.entries(layout).map(([key, value]) => {
      const literal = key === 'screen_id' || key === 'text_scale';
      const expression = literal ? JSON.stringify(value) : 'parts[' + (values.push(value) - 1) + ']';
      return JSON.stringify(key) + ':' + expression;
    });
    return 'export default {' + fields.join(',') + '};';
  });
  const { bytes, data } = pack(values);
  const own = 'export const parts = /* @__PURE__ */ (' + unpack.toString() + ')(' + bytes + ',"' + data + '");';
  const other = 'import { parts } from ' + JSON.stringify(paths[0]) + ';';
  return bodies.map((body, i) => (i === 0 ? own : other) + body);
}

/** @returns {import('vite').Plugin} */
export function layoutPacking() {
  const modules = new Map();
  let root;
  return {
    name: 'pack-layout-groups',
    apply: 'build',
    enforce: 'post',
    configResolved(config) { root = config.root; },
    buildStart() {
      modules.clear();
      for (const paths of layoutGroups(root).values()) {
        const sources = modulesFor(paths);
        paths.forEach((path, i) => modules.set(path, sources[i]));
      }
    },
    transform(_code, id) {
      const code = modules.get(id);
      if (code === undefined) return null;
      // Just like the replaced JSON module this only constructs its exports.
      // An unused static import must not turn into a startup request.
      return { code, map: null, moduleSideEffects: false };
    },
  };
}
