// Small independent group for the first ride. Read the final, colour-checked
// crops, not the artists' sheets, and never reflow any of the source atlases.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { blank, clearHidden, crop, place, resize, together } from './lib/image.mjs';
import { encodeWebp } from './lib/webp.mjs';

const rescue = {
  'gargoyle-hound': ['move-1', 'windup-3', 'strike-1', 'death-3'],
  'ironclad-captain': ['idle-1', 'cleave-tell-4', 'cleave-strike-1', 'rally-tell-4', 'rally-strike-1', 'death-4'],
  'siege-breaker-ogre': ['rest-1', 'charge-tell-4', 'charge-strike-1', 'smash-tell-3', 'smash-strike-1', 'death-3'],
};
const command = {
  'brigand-quarrelmaster': ['brace-1', 'hood-1', 'bow-1', 'bow-3', 'bowdown-1', 'rest-1', 'open-1', 'death-3'],
  'fox-plunder-rider': ['move-1', 'gore-tell-3', 'gore-strike-1', 'open-1', 'death-4',
    'rider-ride-1', 'rider-knife-tell-3', 'rider-knife-strike-1', 'rider-caltrop-tell-3', 'rider-caltrop-strike-1'],
  'powder-badger': ['move-1', 'lob-tell-3', 'lob-strike-1', 'roll-tell-3', 'roll-strike-1',
    'ring-tell-3', 'barrel-tell-1', 'barrel-run-1', 'death-3'],
  'battlement-gargoyle': ['move-1', 'move-3', 'swoop-tell-2', 'swoop-strike-1', 'call-tell-3',
    'call-strike-1', 'drop-tell-1', 'drop-strike-1', 'death-4', 'block'],
  'houndmaster': ['idle-1', 'lash-tell-4', 'lash-strike-2', 'kennel-tell-4', 'kennel-strike-2', 'death-3'],
  'skull-banner-warchief': ['rest-1', 'move-2', 'call-tell-3', 'call-strike-1', 'roar-strike-1',
    'reave-tell-3', 'reave-strike-1', 'open-1', 'death-3'],
};

// A detached layer (hood, mounted rider) can extend below its ink. Preserve
// both world rectangles around their shared pivot, even outside the crop.
function union(body, edge) {
  const left = Math.max(body.ax * body.wL, edge.ax * edge.wL);
  const top = Math.max(body.ay * body.hL, edge.ay * edge.hL);
  const wL = left + Math.max((1 - body.ax) * body.wL, (1 - edge.ax) * edge.wL);
  const hL = top + Math.max((1 - body.ay) * body.hL, (1 - edge.ay) * edge.hL);
  const w = Math.ceil(wL * body.w / body.wL), h = Math.ceil(hL * body.h / body.hL);
  const offset = f => [Math.round((left - f.ax * f.wL) * w / wL), Math.round((top - f.ay * f.hL) * h / hL)];
  return [{ ...body, w, h, wL, hL, ax: left / wL, ay: top / hL }, [w, h, offset(edge), offset(body)]];
}

// Pillow is the lossless WebP packer's own decoder. Retain the first
// rescue atlas's original Ogre alignment to avoid changing its bytes.
const extract = `
import io, json, sys
from PIL import Image
sheet = Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGBA")
def crop(f):
    x, y = f["x"], f["y"]
    return sheet.crop((x, y, x + f["w"], y + f["h"]))
for body, edge, layout in json.loads(sys.argv[1]):
    im = crop(body)
    if layout:
        w, h, ink, paint = layout
        base = Image.new("RGBA", (w, h))
        base.paste(crop(edge), tuple(ink))
        base.alpha_composite(im, tuple(paint))
        im = base
    elif edge:
        base = crop(edge)
        offset = tuple(round(edge["a"+a]*edge[d] - body["a"+a]*body[d]) for a,d in [("x","w"),("y","h")])
        base.alpha_composite(im, offset)
        im = base
    sys.stdout.buffer.write(im.tobytes())
`;

export function appendKeepRescue(json, bytesOf) {
  return append(json, bytesOf, rescue, 'keep-rescue', 'rescue-la1', .68);
}

export function appendKeepCommand(json, bytesOf) {
  return append(json, bytesOf, command, 'keep-command', 'command-la1', .49);
}

const first = {
  'fox-plunder-rider': ['move-1', 'rider-ride-1', 'gore-tell-3'],
  'battlement-gargoyle': ['move-1', 'swoop-tell-2'],
  'houndmaster': ['idle-1', 'lash-tell-4'],
  'skull-banner-warchief': ['rest-1', 'call-tell-3'],
  'powder-badger': ['move-1', 'lob-tell-3'],
  'brigand-quarrelmaster': ['rest-1', 'brace-1', 'hood-1', 'bow-1', 'bowdown-1'],
  'siege-breaker-ogre': ['rest-1', 'charge-tell-4'],
  'ironclad-captain': ['idle-1', 'cleave-tell-4'],
};

// A cold resume can reveal a boss before either optional sheet is ready.
// Add one padded row below the unchanged lossless base, never to a repeating
// floor or to the perimeter sheet that the opening field can omit.
export function keepFirstStrip(json, bytesOf, maxSide) {
  if (json.pack !== 'la1' || !json.parts['command-la1'] || json.parts['first-la1']) return;
  const base = json.sheets[0];
  if (base.group || base.lossy || base.repeat || json.frames['walls-la1/ring_gate_barred']?.sheet !== 0)
    throw Error('Keep first poses need the required lossless gate atlas');
  const keys = Object.entries(first).flatMap(([family, poses]) => poses.map(key => 'body-la1-' + family + '/' + key));
  const frames = keys.map(key => {
    const frame = json.frames['command-la1/' + key] ?? json.frames['rescue-la1/' + key];
    if (!frame) throw Error('Missing Keep first pose: ' + key);
    return frame;
  });
  const row = Math.ceil((Math.max(...frames.map(f => f.h)) + 2) / 4) * 4;
  const height = base.height + row;
  if (height > maxSide || frames.reduce((w, f) => w + f.w + 2, 0) > base.width)
    throw Error('Keep first poses exceed the gate atlas');
  const read = sheet => {
    const { width, height } = sheet;
    const raw = spawnSync('python3', ['-c', extract, JSON.stringify([[{ x: 0, y: 0, w: width, h: height }, null, null]])],
      { input: bytesOf(sheet.file), maxBuffer: width * height * 4 + 1024 });
    if (raw.status !== 0 || raw.stdout.length !== width * height * 4) throw Error('Cannot read ' + sheet.file);
    return { width, height, data: raw.stdout };
  };
  // Vane spans three optional sheets. Keep a single column of his guards,
  // paired warnings and strikes, and defeat beside the untouched gate.
  const cards = ['p1-v1', 'p1-v2', 'p2-v2', 'p2-v3', 'p2-v6', 'p3-v2', 'p3-v4', 'p3-v5'];
  const vane = bakedCuts(json, bytesOf, {
    'castellan-vane': ['p1-guard-1', 'p2-guard-1', 'p3-guard-1', 'death-6',
      ...cards.flatMap(card => [card + '-tell-3', card + '-strike-1'])],
  }, 'first-la1', .47) ?? new Map();
  const column = Math.ceil(Math.max(0, ...[...vane.values()].map(({ img }) => img.width + 2)) / 4) * 4;
  const width = base.width + column;
  if (width > maxSide) throw Error('Vane exceeds the gate atlas width');
  const pic = blank(width, height), sources = new Map();
  place(pic, read(base), 0, 0, 0);
  let x = 1;
  const y = base.height + 1;
  for (const [i, f] of frames.entries()) {
    if (!sources.has(f.sheet)) sources.set(f.sheet, read(json.sheets[f.sheet]));
    const atlas = sources.get(f.sheet);
    place(pic, crop(atlas, f.x, f.y, f.x + f.w, f.y + f.h), x, y, 1);
    json.frames['first-la1/' + keys[i]] = { ...f, sheet: 0, x, y };
    x += f.w + 2;
  }
  // The standard lives on its own optional sheet. Its tallest planted pose
  // fits at 42% without extending the row or moving any of the riders.
  const standards = bakedCuts(json, bytesOf, {
    'warchief-standard': ['stand-1', 'dreadstand-1', 'lie-1', 'dreadlie-1'],
  }, 'first-la1', .42);
  for (const [key, { img, frame }] of standards ?? []) {
    if (x + img.width >= base.width || y + img.height >= pic.height)
      throw Error('Keep standard exceeds the gate atlas');
    place(pic, img, x, y, 1);
    json.frames[key] = { ...frame, sheet: 0, x, y, w: img.width, h: img.height };
    x += img.width + 2;
  }
  let top = 1;
  for (const [key, { img, frame }] of vane) {
    if (top + img.height >= height) throw Error('Vane exceeds the gate atlas height');
    place(pic, img, base.width + 1, top, 1);
    json.frames[key] = { ...frame, sheet: 0, x: base.width + 1, y: top, w: img.width, h: img.height };
    top += img.height + 2;
  }
  const bytes = encodeWebp(pic);
  json.parts['first-la1'] = { ...json.parts['command-la1'] };
  json.memoryBytes += (width * height - base.width * base.height) * 4;
  Object.assign(base, { width, height, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
  return { file: base.file, bytes };
}

function bakedCuts(json, bytesOf, poses, part, scale) {
  const cuts = new Map();
  for (const [family, keys] of Object.entries(poses)) {
    const prefix = 'body-la1-' + family;
    if (!json.parts[prefix]) return; // partial fixture builds
    const sheets = new Map();
    for (const key of keys) {
      const body = json.frames[prefix + '/' + key];
      const edge = json.parts[prefix].edge === 'baked' ? null : json.frames[prefix + '/edge-' + key];
      if (!body || edge === undefined) throw Error('Missing Keep rescue cut: ' + prefix + '/' + key);
      if (edge && edge.sheet !== body.sheet) throw Error('Separate ink sheet: ' + prefix + '/' + key);
      const [frame, layout] = edge && poses !== rescue ? union(body, edge) : [edge ?? body, null];
      if (!sheets.has(body.sheet)) sheets.set(body.sheet, []);
      sheets.get(body.sheet).push({ key, frame, layers: [body, edge, layout] });
    }
    for (const [sheet, rows] of sheets) {
      const raw = spawnSync('python3', ['-c', extract, JSON.stringify(rows.map(r => r.layers))],
        { input: bytesOf(json.sheets[sheet].file), maxBuffer: 16 << 20 });
      if (raw.status !== 0) throw Error(String(raw.stderr));
      let offset = 0;
      for (const { key, frame } of rows) {
        const { w: width, h: height } = frame;
        const data = raw.stdout.subarray(offset, offset + width * height * 4);
        offset += data.length;
        // The tiny hood hides a joint on the moving crank; keep its native edge.
        const ratio = key === 'hood-1' ? 1 : scale;
        const img = clearHidden(resize({ width, height, data }, Math.round(width * ratio), Math.round(height * ratio)));
        cuts.set(part + '/' + prefix + '/' + key, { img, frame });
      }
    }
  }
  return cuts;
}

function append(json, bytesOf, poses, group, part, scale) {
  if (json.pack !== 'la1' || json.format !== 'webp' || json.groups?.[group]) return;
  const cuts = bakedCuts(json, bytesOf, poses, part, scale);
  if (!cuts) return;
  const tiles = [...cuts].map(([key, { img }]) => ({ key, kind: part, set: key, w: img.width, h: img.height }));
  const layouts = together(tiles, 1, 1024);
  if (layouts.length !== 1) throw Error('Keep rescue atlas overflow');
  const { width, height, at } = layouts[0], pic = blank(width, height);
  const sheet = json.sheets.length, file = 'la1-' + sheet + '.webp';
  for (const [key, [x, y]] of at) {
    const { img, frame } = cuts.get(key);
    place(pic, img, x, y, 1);
    json.frames[key] = { ...frame, sheet, x, y, w: img.width, h: img.height };
  }
  const bytes = encodeWebp(pic);
  if (poses === rescue && bytes.length >= 180000) throw Error('Keep rescue atlas exceeds 180 KB');
  const memoryBytes = width * height * 4;
  json.sheets.push({ file, width, height, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), group });
  json.parts[part] = { sizeL: 1.85, pxPerL: json.pxPerL * scale, edge: 'baked' };
  json.groups[group] = { parts: [part], sheets: [sheet], memoryBytes };
  json.memoryBytes += memoryBytes;
  return { file, bytes };
}
