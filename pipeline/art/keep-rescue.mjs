// Small independent group for the first ride. Read the final, colour-checked
// crops, not the artists' sheets, and never reflow any of the source atlases.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { blank, clearHidden, place, resize, together } from './lib/image.mjs';
import { encodeWebp } from './lib/webp.mjs';

const poses = {
  'gargoyle-hound': ['move-1', 'windup-3', 'strike-1', 'death-3'],
  'ironclad-captain': ['idle-1', 'cleave-tell-4', 'cleave-strike-1', 'rally-tell-4', 'rally-strike-1', 'death-4'],
  'siege-breaker-ogre': ['rest-1', 'charge-tell-4', 'charge-strike-1', 'smash-tell-3', 'smash-strike-1', 'death-3'],
};
const group = 'keep-rescue', part = 'rescue-la1', scale = .68;

// Pillow is the lossless WebP packer's own decoder. The Ogre alone carries
// its ink separately; align both crops on their painted foot before shrinking.
const extract = `
import io, json, sys
from PIL import Image
sheet = Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGBA")
def crop(f):
    x, y = f["x"], f["y"]
    return sheet.crop((x, y, x + f["w"], y + f["h"]))
for body, edge in json.loads(sys.argv[1]):
    im = crop(body)
    if edge:
        base = crop(edge)
        offset = tuple(round(edge["a"+a]*edge[d] - body["a"+a]*body[d]) for a,d in [("x","w"),("y","h")])
        base.alpha_composite(im, offset)
        im = base
    sys.stdout.buffer.write(im.tobytes())
`;

export function appendKeepRescue(json, bytesOf) {
  if (json.pack !== 'la1' || json.format !== 'webp' || json.groups?.[group]) return;
  const cuts = new Map();
  for (const [family, keys] of Object.entries(poses)) {
    const prefix = 'body-la1-' + family;
    if (!json.parts[prefix]) return; // partial fixture builds
    const rows = keys.map(key => {
      const body = json.frames[prefix + '/' + key];
      const edge = json.parts[prefix].edge === 'baked' ? null : json.frames[prefix + '/edge-' + key];
      if (!body || edge === undefined) throw Error('Missing Keep rescue cut: ' + prefix + '/' + key);
      return [body, edge];
    });
    const sheet = rows[0][0].sheet;
    if (rows.flat().some(f => f && f.sheet !== sheet)) throw Error('Split Keep rescue source: ' + prefix);
    const raw = spawnSync('python3', ['-c', extract, JSON.stringify(rows)], { input: bytesOf(json.sheets[sheet].file) });
    if (raw.status !== 0) throw Error(String(raw.stderr));
    let offset = 0;
    for (const [i, [body, edge]] of rows.entries()) {
      const frame = edge ?? body;
      const { w: width, h: height } = frame;
      const data = raw.stdout.subarray(offset, offset + width * height * 4);
      offset += data.length;
      const img = clearHidden(resize({ width, height, data }, Math.round(width * scale), Math.round(height * scale)));
      cuts.set(part + '/' + prefix + '/' + keys[i], { img, frame });
    }
  }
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
  if (bytes.length >= 180000) throw Error('Keep rescue atlas exceeds 180 KB');
  const memoryBytes = width * height * 4;
  json.sheets.push({ file, width, height, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), group });
  json.parts[part] = { sizeL: 1.85, pxPerL: json.pxPerL * scale, edge: 'baked' };
  json.groups[group] = { parts: [part], sheets: [sheet], memoryBytes };
  json.memoryBytes += memoryBytes;
  return { file, bytes };
}
