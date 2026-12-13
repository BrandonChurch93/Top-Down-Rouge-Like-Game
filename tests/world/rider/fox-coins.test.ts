// THE FOX PLUNDER-RIDER'S LOOSE COINS COME OUT OF HIS KEYS, AND THE PART SAYS WHERE EACH HUNG (row O1497 of the list).
// The lead's ruling of Dec 5, 2026, 7:52 AM MT as its painter has it: "the Fox Plunder-Rider's loose coins come out of
// every key and are hung by the laying code when the Fox's laying is written; until then the keys keep them". The
// laying is written (src/world/bodies/big/fox.ts, the giants' painter's), and its painter hangs them as one small
// layer; what he asked of the part on Dec 10, 2026, 3:04 AM MT, "so that I type no place and no number in my file":
//   (1) "the one frame's name in the part's keys/index.json and its anchor";
//   (2) "for EVERY key he rides in ... the place of each coin as painted, in canvas px from the part's anchor, and
//       the count, so that a key that held none lays none";
//   (3) "a word in the index of which keys keep their painted sprays ... so that I hang nothing over them";
//   (4) "the side as painted".
// This file holds the part to that. It reads the folder as it lies and types no count, no place and no size: what
// counts as paint is the cut's own word (its ALPHA_MIN), the keys that may hold loose things of their own act are
// the ones keys.json names (`looseBeside`, the caltrops of the spill), and the frame, the kept keys and the places
// are the index's.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file decodes every key of the part and the edge of each key that held a coin, each once, and walks
// each key's canvas once; it rides no loop of the game.
const LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const DIR = join('assets-src', 'body-la1-fox-plunder-rider');
const CUT = join(DIR, 'cut-keys.py');
const EDGE = 'edge-';
const CHANNELS = 4, COVER = 3;

interface Frame { name: string; file: string; anchor?: unknown }
interface Part { anchor: [number, number]; frames: Frame[]; looks: { sets: Record<string, string[]> }[] }
interface Key { loose?: number; coins?: [number, number][]; paintedSpray?: boolean; looseTakenOut?: number }
interface Coins { set: string; frame: string; edge: string; anchor: [number, number]; keptPainted: string[]; side: string; cutFrom: string }
interface Index { canvas: { width: number; height: number; footX: number; footY: number }; keys: Record<string, Key>; coins?: Coins }
interface Spec { layers: { over: { looseBeside?: Record<string, number> } } }
interface Picture { width: number; height: number; data: Uint8Array }
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(ROOT, rel), 'utf8')) as T;
const seen = new Map<string, Picture>();
const picture = (rel: string): Picture => {
  if (!seen.has(rel)) seen.set(rel, decodePng(readFileSync(join(ROOT, rel)), rel) as Picture);
  return seen.get(rel)!;
};
const part = (): Part => json<Part>(join(DIR, 'part.json'));
const index = (): Index => json<Index>(join(DIR, 'keys', 'index.json'));
/** The index's word of the coins; a part that says none fails here by name. */
function coins(): Coins {
  const c = index().coins;
  if (!c) throw new Error(`${join(DIR, 'keys', 'index.json')} says no word \`coins\`: the coins are still painted into the keys`);
  return c;
}
const frame = (name: string): Frame => {
  const f = part().frames.find((x) => x.name === name);
  if (!f) throw new Error(`part.json names no frame ${name}`);
  return f;
};
/** The cover over which a pixel is paint, as the cut has it: read from the cut's own line, typed nowhere else. */
function paintOver(): number {
  const line = /^ALPHA_MIN\s*=\s*(\d+)/m.exec(readFileSync(join(ROOT, CUT), 'utf8'));
  if (!line) throw new Error(`${CUT} names no ALPHA_MIN`);
  return Number(line[1]);
}
const coverAt = (p: Picture, x: number, y: number): number => p.data[(Math.round(y) * p.width + Math.round(x)) * CHANNELS + COVER]!;

/** The four pixels that touch a pixel by a side: the cut joins paint so (scipy's `ndimage.label` as it stands). */
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
/** How many pieces of paint a picture holds, as the cut counts them. */
function pieces(p: Picture): number {
  const of = new Uint8Array(p.width * p.height), over = paintOver();
  const paint = (i: number): boolean => p.data[i * CHANNELS + COVER]! > over;
  let count = 0;
  const stack: number[] = [];
  for (let start = 0; start < of.length; start++) {
    if (of[start] !== 0 || !paint(start)) continue;
    count += 1;
    of[start] = 1;
    stack.push(start);
    while (stack.length > 0) {
      const i = stack.pop()!, x = i % p.width, y = (i - x) / p.width;
      for (const [dx, dy] of SIDES) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= p.width || ny >= p.height) continue;
        const j = ny * p.width + nx;
        if (of[j] === 0 && paint(j)) { of[j] = 1; stack.push(j); }
      }
    }
  }
  return count;
}
/** Every key of the part: the names of its look's sets. */
const keyNames = (): string[] => part().looks.flatMap((l) => Object.values(l.sets).flat());
const keyFile = (name: string): string => join(DIR, frame(name).file);

describe("the Fox Plunder-Rider's coins, taken out of his keys and named for the laying", () => {
  it('names one coin frame and its edge, both of the part, with one anchor that lies on the coin, the one key of its set', () => {
    const c = coins(), coin = frame(c.frame), edge = frame(c.edge);
    expect(coin.anchor).toEqual(c.anchor);
    expect(edge.anchor).toEqual(c.anchor);
    const a = picture(join(DIR, coin.file)), b = picture(join(DIR, edge.file));
    expect([b.width, b.height]).toEqual([a.width, a.height]);
    expect(pieces(a)).toBe(1);
    expect(coverAt(a, c.anchor[0], c.anchor[1])).toBeGreaterThan(paintOver());
    // it is the one key of the set the index names (a layer hung by its own anchor, as the Quarrelmaster's crossbow)
    expect(part().looks.map((l) => l.sets[c.set])).toEqual([[c.frame]]);
    expect(keyNames()).toContain(c.cutFrom);
    expect(c.side.trim().length).toBeGreaterThan(0);
  });

  it('says of every key how many coins hang and where, and at least one key hangs some', () => {
    const keys = index().keys;
    coins();
    let all = 0;
    for (const name of keyNames()) {
      expect(Array.isArray(keys[name]?.coins), `${name} says no \`coins\``).toBe(true);
      all += keys[name]!.coins!.length;
    }
    expect(all).toBeGreaterThan(0);
  });

  it('keeps the painted sprays it names: each holds more than its body and hangs no coin', () => {
    const c = coins(), keys = index().keys;
    expect(c.keptPainted.length).toBeGreaterThan(0);
    for (const name of c.keptPainted) {
      expect(keys[name]?.paintedSpray, `${name} is named kept and does not say so`).toBe(true);
      expect(keys[name]!.coins, `${name} keeps its painted spray and hangs coins over it`).toEqual([]);
      expect(pieces(picture(keyFile(name))), `${name} is named a painted spray and holds its body alone`).toBeGreaterThan(1);
    }
    for (const [name, k] of Object.entries(keys)) if (k.paintedSpray) expect(c.keptPainted).toContain(name);
  });

  it('leaves in every other key its body alone, and beside it only what the key\'s own act throws', () => {
    const c = coins(), keys = index().keys, spill = json<Spec>(join(DIR, 'keys.json')).layers.over.looseBeside ?? {};
    for (const name of keyNames()) {
      if (c.keptPainted.includes(name)) continue;
      const loose = pieces(picture(keyFile(name))) - 1;
      // the boar's layer says no `loose` (the cut counts none there): it holds its body alone
      const said = keys[name]!.loose ?? 0;
      expect(loose, `${name}: the index says ${said} loose pieces, the key holds ${loose}`).toBe(said);
      if (!(name in spill)) expect(loose, `${name} holds ${loose} loose pieces and no act of its own throws any`).toBe(0);
      else expect(loose).toBeLessThanOrEqual(spill[name]!);
    }
  });

  it('gives each coin a place on the canvas where the key and its edge are clear: the coin is gone from both', () => {
    const { canvas, keys } = index(), anchor = part().anchor;
    expect(anchor).toEqual([canvas.footX, canvas.footY]);
    let places = 0;
    for (const name of keyNames()) {
      for (const [dx, dy] of keys[name]!.coins ?? []) {
        const x = anchor[0] + dx, y = anchor[1] + dy;
        expect(x >= 0 && y >= 0 && x < canvas.width && y < canvas.height, `${name}: a coin at ${dx}, ${dy} lies off the canvas`).toBe(true);
        expect(coverAt(picture(keyFile(name)), x, y), `${name}: paint stands where its coin at ${dx}, ${dy} was taken out`).toBe(0);
        expect(coverAt(picture(keyFile(EDGE + name)), x, y), `${name}: the edge still rings the coin at ${dx}, ${dy}`).toBe(0);
        places += 1;
      }
    }
    expect(places).toBeGreaterThan(0);
  });
});
