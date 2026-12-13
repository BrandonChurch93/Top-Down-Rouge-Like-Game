// THE GREAT BARREL OF THE STRONGER POWDER-BADGER AS A PART (assets-src/body-la1-great-barrel/part.json).
//
// The barrel set on the ground is no body of the rules (src/sim/boss/bombardier.ts, the attack `barrel`: a blast of
// the loop); the effects' painter lays it by the third of the tell, frame by name (src/world/effects/great.ts,
// greatBarrel; the lead's ruling of Dec 5, 2026, 4:07 PM MT: "THE STANDING BARREL: yours to lay from the giants
// painters three keys by the third of the tell, yes"). Until a pack holds those names he lays a regular keg in its
// place. This file holds the part to what he asks: the names, each key's dark edge beside it, one canvas, one
// foot, and the Powder-Badger's own scale, so the barrel stands as large beside him as the approved sheet EN9
// shows it on his back. It holds no frame a player cannot see (the lead's ruling of Dec 5, 2026, 8:48 PM MT).
// No number of the game is typed here: every size is read from the folder's own files or the Badger's part, the
// count of the barrel's frames from the rules' kit.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { bombardierKit } from '../../../../src/sim/boss/bombardier';
import { buildData } from '../../../../src/sim/contract/data';
import { GREAT_BARREL_PART, GREAT_FUSES, greatBarrelFuse } from '../../../../src/world/effects/great';
import { BADGER_PART, badgerBody } from '../../../../src/world/bodies/big/badger';
import { PARTS } from '../../../../src/world/bodies/big/keys.mjs';
import { landOf, partKeys } from '../../../../src/world/bodies/big/plan';
import { readPng } from '../png';

/** The time a test that decodes pictures may take (the lead's rule of Dec 4, 2026, 1:22 AM MT). A time of the test runner, no number of the game. */
const FILE_MS = 60_000;
const ROOT = join(__dirname, '..', '..', '..', '..');
const DIR = join(ROOT, 'assets-src', GREAT_BARREL_PART);
const FILE = join(DIR, 'part.json');
type Frame = { name: string; file: string; from: string; anchor?: unknown; canvas?: unknown };
type Part = { part: string; pack: string; size: { px: number; L: number; pick: string }; anchor: [number, number]; frames: Frame[]; looks?: unknown };
const json = <T,>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;
const part = (): Part => json<Part>(FILE);
const spec = json<{ canvas: { width: number; height: number; footX: number; footY: number } }>(join(DIR, 'keys.json'));
const index = json<{ keys: Record<string, { sheet: string }> }>(join(DIR, 'keys', 'index.json'));
const EDGE = 'edge-';

describe('the Great Barrel set on the ground: a part the effects\' painter lays by name', () => {
  it('stands as a part of the Badger\'s pack under the name the effects\' painter asks', () => {
    expect(existsSync(FILE), `${GREAT_BARREL_PART} holds no part.json: the effects' painter lays a keg in the barrel's place`).toBe(true);
    expect(part().part).toBe(GREAT_BARREL_PART);
    expect(part().pack).toBe(partKeys(BADGER_PART).pack);
  });

  it('holds the frame of every third of the tell and, beside each, its dark edge; and no frame more', () => {
    const names = part().frames.map((f) => f.name);
    expect([...names].sort()).toEqual([...GREAT_FUSES, ...GREAT_FUSES.map((f) => `${EDGE}${f}`)].sort());
    expect(new Set(names).size).toBe(names.length);
    // every share of the tell asks a frame the part holds, and its edge
    const steps = GREAT_FUSES.length * GREAT_FUSES.length;
    const asked = new Set<string>();
    for (let i = 0; i <= steps; i++) asked.add(greatBarrelFuse(i / steps));
    expect([...asked].sort()).toEqual([...GREAT_FUSES].sort());
    for (const fuse of asked) { expect(names).toContain(fuse); expect(names).toContain(`${EDGE}${fuse}`); }
    // NOTHING A PLAYER CANNOT SEE IS PACKED: the barrel is struck by nothing, so no white shape of it is a frame
    expect(part().frames.filter((f) => f.file.startsWith('flash/') || f.name.startsWith('flash-'))).toEqual([]);
  });

  // "EVERY THIRD" (the name above): the card counts the fuse marks on the barrel's rim, which "burn down one after
  // another" through the tell (game-plan/ENEMIES-bosses.md l.409; l.413 asks the barrel drawn in as many fuse
  // states), and the rules read that count from the data made from the plan (src/sim/boss/bombardier.ts, the kit's
  // `barrel.marks`). The count is read from the kit and typed nowhere (the lead's gp247: a count a name says is
  // held by a clause that reads the plan's data).
  // PICK (the giants painter's, RULE 24): the part holds one frame of the barrel for each fuse mark; that the card's
  // fuse states of l.413 are one for each mark of l.409 is this seat's reading (the effects' painter reads it so:
  // src/world/effects/great.ts, greatBarrelFuse).
  // To undo: this clause goes out, and the name above is turned to "every share of the tell the effects' painter asks".
  it('holds as many frames of the barrel as the card counts fuse marks on its rim, the count read from the rules\' kit', () => {
    const fuses = part().frames.map((f) => f.name).filter((name) => !name.startsWith(EDGE));
    expect(fuses).toHaveLength(bombardierKit(buildData(), landOf(badgerBody().id)).barrel.marks);
  });

  it('is no body: it names no look, and it is no part the big bodies read their keys from', () => {
    expect(part().looks).toBeUndefined();
    expect((PARTS as readonly string[]).includes(GREAT_BARREL_PART)).toBe(false);
    // red control: the Badger is one
    expect((PARTS as readonly string[]).includes(BADGER_PART)).toBe(true);
  });

  it('is cut at the Powder-Badger\'s own scale, and says why', () => {
    const badger = json<Part>(join(ROOT, 'assets-src', BADGER_PART, 'part.json'));
    expect([part().size.px, part().size.L]).toEqual([badger.size.px, badger.size.L]);
    expect(part().size.pick).toContain(`assets-src/${BADGER_PART}/part.json`);
    // red control: a part of another scale (the effects' keg) is not the Badger's
    const keg = json<Part>(join(ROOT, 'assets-src', 'fx-keg', 'part.json'));
    expect(keg.size.px / keg.size.L).not.toBeCloseTo(badger.size.px / badger.size.L, 6);
  });

  it('every frame is a file of the folder on the one canvas, with the one foot, and names the tool\'s untouched file its key was cut from', () => {
    expect(part().anchor).toEqual([spec.canvas.footX, spec.canvas.footY]);
    for (const f of part().frames) {
      const key = f.name.startsWith(EDGE) ? f.name.slice(EDGE.length) : f.name;
      expect(f.file, f.name).toBe(`${f.name.startsWith(EDGE) ? 'edge' : 'keys'}/${key}.png`);
      expect(f.from, f.name).toBe(index.keys[key]!.sheet);
      expect(existsSync(join(DIR, f.from)), f.from).toBe(true);
      // a frame with a foot or a canvas of its own would not stand on its key's
      expect(f.anchor, f.name).toBeUndefined();
      expect(f.canvas, f.name).toBeUndefined();
      const p = readPng(join(DIR, f.file));
      expect([p.width, p.height], f.name).toEqual([spec.canvas.width, spec.canvas.height]);
    }
  }, FILE_MS);

  it('every key stands on the foot: its lowest painted row is the row above the ground point, and the ground point\'s column is under its paint', () => {
    const [footX, footY] = part().anchor;
    const paintOf = (file: string): { low: number; left: number; right: number } => {
      const p = readPng(join(DIR, file));
      let low = -1, left = p.width, right = -1;
      for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) if (p.rgba[(y * p.width + x) * 4 + 3]! > 0) { low = y; if (x < left) left = x; if (x > right) right = x; }
      return { low, left, right };
    };
    for (const fuse of GREAT_FUSES) {
      const { low, left, right } = paintOf(join('keys', `${fuse}.png`));
      expect(low + 1, fuse).toBe(footY);
      expect(left < footX && footX < right, fuse).toBe(true);
      // red control: the same measure tells a picture that hangs under the foot, the key's own dark edge
      expect(paintOf(join('edge', `${fuse}.png`)).low + 1, fuse).toBeGreaterThan(footY);
    }
  }, FILE_MS);
});
