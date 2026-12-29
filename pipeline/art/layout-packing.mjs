// Production only. Each old lazy layout script is a separate compression window:
// no shared download, new asset, loader, or dependency on another screen.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { layoutScript } from './boot-list.mjs';

// Tokens 0..127: 1..128 literals. Tokens 128..255: copy 4..131 bytes from a
// positive 16-bit distance. Overlapping copies allow runs of any length.
export function pack(value, search = 1) {
  const input = Buffer.from(JSON.stringify(value));
  const out = [];
  const last = new Map();
  // Common JSON prefixes often hide a much longer match one pose back.
  // Only the build searches this chain; the wire format stays identical.
  const older = search > 1 ? new Int32Array(input.length) : null;
  function remember(at) {
    const key = input.readUInt32LE(at);
    const previous = last.get(key) ?? -1;
    if (older) older[at] = previous;
    last.set(key, at);
    return previous;
  }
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
    const previous = remember(i);
    if (previous < 0 || i - previous > 65535) {
      i++;
      continue;
    }
    let distance = i - previous;
    let length = 4;
    const limit = Math.min(131, input.length - i);
    let at = previous;
    for (let n = 0; n < search && at >= 0 && i - at <= 65535 && length < limit; n++) {
      if (input[i + length] === input[at + length]) {
        let size = 4;
        while (size < limit && input[i + size] === input[at + size]) size++;
        if (size > length) {
          length = size;
          distance = i - at;
        }
      }
      if (!older) break;
      at = older[at];
    }
    literals(i);
    out.push(length + 124, distance >> 8, distance & 255);
    const end = i + length;
    for (let j = i + 1; j < end && j + 4 <= input.length; j++) remember(j);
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

// forms.hold requests all three Pause exits together before the first step.
// Keep maps independent: grouping them pulls the shared preload helper
// into the exits and makes every other screen depend on that chunk.
function playerGroup(group) {
  if (!group) return group;
  // holdAllBars requests every family and scale before control.
  if (/-(?:hud|boss_bar)$/.test(group)) return 'layouts-ride-bars';
  return group.replace(/-(?:leave_prompt|end_run_confirm|restart_confirm)$/, '-ride-exits');
}

export function playerLayout(id) {
  return playerGroup(layoutScript(id));
}

// Keep the original module IDs, lazy import maps, default exports, and top-level
// key order. Screen ID and text scale remain plain metadata on every layout.
// The group's first module owns its table. The remaining imports never cross
// a chunk boundary and roll up into that same file.
function modulesFor(paths, search) {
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
  const { bytes, data } = pack(values, search);
  const own = 'export const parts = /* @__PURE__ */ (' + unpack.toString() + ')(' + bytes + ',"' + data + '");';
  const other = 'import { parts } from ' + JSON.stringify(paths[0]) + ';';
  return bodies.map((body, i) => (i === 0 ? own : other) + body);
}

/** @returns {import('vite').Plugin} */
export function layoutPacking() {
  const modules = new Map();
  let root;
  let player;
  return {
    name: 'pack-layout-groups',
    apply: 'build',
    enforce: 'post',
    configResolved(config) {
      root = config.root;
      player = config.define?.['import.meta.env.LOCAL_PLAY'] === 'true';
    },
    buildStart() {
      modules.clear();
      const groups = new Map();
      for (const [name, paths] of layoutGroups(root)) {
        const group = player ? playerGroup(name) : name;
        if (!groups.has(group)) groups.set(group, []);
        groups.get(group).push(...paths);
      }
      for (const [name, paths] of groups) {
        // Match repeated rows across poses on the route to a land and in
        // Settings/Save without splitting or preloading any screen.
        const deepSearch = player && /-(?:ride-bars|ride-exits|level_up|pause|settings|main_menu|world_map|land_view)$/.test(name);
        const sources = modulesFor(paths, deepSearch ? 64 : 1);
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
