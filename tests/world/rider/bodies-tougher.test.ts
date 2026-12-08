// THE TOUGHER FORM OF THE TWO BODIES THE KNIGHT'S PAINTER CUT (assets-src/body-la1-brigand-crossbowman-tougher and
// assets-src/body-la1-warhorn-herald-tougher; the mapper's row O1431). The lead's ruling of Dec 5, 2026, 4:20 AM MT:
// "the tier is painted by the body's own recipe with the same keys and the same size"; "a tougher tier gets no
// larger body". The part's shape is the bodies' builder's word of Dec 5, 2026, 9:04 AM MT (O1438): a part of its
// own folder `<the regular's part>-tougher`, the regular's pack, the same look id, the same set names and counts,
// the same canvas, anchor and size, every key with its edge frame. THE FORM'S WORD is the pack's (pipeline/art/
// PACK.md on main c2535c66, The groups, "A body's form"; the sheets' builder's mail of Dec 5, 2026, 2:13 PM MT): a
// regular's tougher form is the form `regular` in the picture the level's list names from the tougher tier's
// level on, and its part's look says that picture. That word of 9:04 AM said form `tougher`; no level's list
// names such a form, so the group would have loaded late, at first sight, beside the plain one. The plan's two gates
// (game-plan/ENEMIES-rosters.md, `Tougher tier from level 6`) are measured by make.py with the plan's own tool into
// gates.json; what is held here is that record against the files as they lie, and no count or size is typed.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { levelAfter, needsOf } from '../../../src/world/sheets/levels';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file decodes two bodies' keys (a few dozen small pictures a body) and rides no loop of the game.
const LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const REGULARS = ['body-la1-brigand-crossbowman', 'body-la1-warhorn-herald'] as const;
/** A pixel counts as paint above this alpha: make.py's own line (`paint`), a unit of the picture, not of the game. */
const PAINT_ALPHA = 24;

interface Frame { name: string; file: string; from?: string; of?: string[] }
interface Look { kind: string; look: string; form: string; picture?: number; sets: Record<string, string[]> }
interface Part { part: string; pack: string; size: { px: number; L: number }; anchor: number[]; frames: Frame[]; looks: Look[] }
interface Gate { pairGreyPct: number; floorSepPct: number; taller: number; sha256: string; regularSha256: string; passes: boolean }
interface Gates { lines: { pairGreyPct: number; floorSepPct: number; heightWithin: number }; keys: Record<string, Gate> }
interface Own { heightWithin: number }
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(ROOT, rel), 'utf8')) as T;
const sha256 = (rel: string): string => createHash('sha256').update(readFileSync(join(ROOT, rel))).digest('hex');
/** The picture's size and the height of its paint. */
const paint = (rel: string): { width: number; height: number; tall: number } => {
  const p = decodePng(readFileSync(join(ROOT, rel))) as { width: number; height: number; data: Uint8Array };
  let top = p.height, bottom = -1;
  for (let y = 0; y < p.height; y += 1) {
    for (let x = 0; x < p.width; x += 1) {
      if (p.data[(y * p.width + x) * 4 + 3]! > PAINT_ALPHA) { top = Math.min(top, y); bottom = y; break; }
    }
  }
  return { width: p.width, height: p.height, tall: bottom + 1 - top };
};

describe.each(REGULARS)('%s: its tougher form', (regular) => {
  const plain = join('assets-src', regular);
  const dir = `${plain}-tougher`;
  const part = (): Part => json<Part>(join(dir, 'part.json'));
  const first = (): Part => json<Part>(join(plain, 'part.json'));
  const gates = (): Gates => json<Gates>(join(dir, 'gates.json'));
  const own = (): Own => json<Own>(join(dir, 'own.json'));
  // since the bake (tests/world/rider/bodies-baked.test.ts) a key's frame names its baked picture, made of its key and its edge
  const keys = (p: Part): string[] => p.frames.filter((f) => f.of?.[0] === `keys/${f.name}.png`).map((f) => f.name).sort();

  it('is a part of its own name in the regular\'s pack', () => {
    expect(part().part).toBe(`${regular}-tougher`);
    expect(part().pack).toBe(first().pack);
  });

  it('wears the regular\'s look id and form in the picture the level\'s list names for the tougher tier, the regular in no picture of its own', () => {
    // the door's own list (src/world/sheets/levels.ts, needsOf), level by level of the pack's land: the picture it
    // names for this look and form on the land's first level that shows him, and on its last. A level may name
    // more than one picture of the look and form (the lead's rulings of Dec 7, 2026, 9:40 AM and 3:07 PM MT, by
    // the sheets builder's mail of 3:37 PM MT: from the tougher tier's level on a level lists both pictures of a
    // regular, the first and then the further, for the tougher forms come one role at a time beside plain ones):
    // the picture of the level is the HIGHEST it names, not the first in the list's order
    const { look, form } = first().looks[0]!;
    const named: (number | null)[] = [];
    for (let level: string | null = `${first().pack.toUpperCase()}.1`; level !== null; level = levelAfter(level)) {
      const pictures = (needsOf(level) ?? []).filter((n) => n.look === look && n.form === form).map((n) => n.picture);
      if (pictures.length > 0) named.push(pictures.reduce((high, p) => (typeof p === 'number' && (typeof high !== 'number' || p > high) ? p : high)));
    }
    const plain = named[0], tougher = named[named.length - 1];
    expect(typeof tougher).toBe('number');
    expect(tougher).not.toBe(plain);
    expect(part().looks.map((l) => [l.kind, l.look, l.form, l.picture])).toEqual(first().looks.map((l) => [l.kind, l.look, l.form, tougher]));
    expect(first().looks.map((l) => [l.form, l.picture])).toEqual(first().looks.map(() => ['regular', undefined]));
  });

  it('plays the regular\'s sets, name for name and key for key', () => {
    expect(part().looks.map((l) => l.sets)).toEqual(first().looks.map((l) => l.sets));
  });

  it('is no larger body: the regular\'s size and ground point', () => {
    expect([part().size.px, part().size.L]).toEqual([first().size.px, first().size.L]);
    expect(part().anchor).toEqual(first().anchor);
  });

  it('names the regular\'s frames, a key with its dark edge baked in each, on pictures that lie in its own folder', () => {
    expect(keys(part()).length).toBeGreaterThan(0);
    expect(part().frames.map((f) => [f.name, f.file, f.of])).toEqual(first().frames.map((f) => [f.name, f.file, f.of]));
    for (const f of part().frames) {
      expect(existsSync(join(ROOT, dir, f.file)), f.file).toBe(true);
      for (const of of f.of ?? ['no file it is made of']) expect(existsSync(join(ROOT, dir, of)), `${f.name}: ${of}`).toBe(true);
      expect(existsSync(join(ROOT, dir, f.from ?? 'no sheet')), `${f.name}: ${f.from}`).toBe(true);
    }
  });

  it('lays every key, its edge and the two baked on the regular\'s canvas', () => {
    for (const f of part().frames) {
      for (const file of [f.file, ...(f.of ?? ['no file it is made of'])]) {
        const mine = paint(join(dir, file)), theirs = paint(join(plain, file));
        expect([mine.width, mine.height], `${f.name}: ${file}`).toEqual([theirs.width, theirs.height]);
      }
    }
  });

  it('paints every key as tall as the regular\'s key within the line own.json names', () => {
    for (const key of keys(part())) {
      const mine = paint(join(dir, 'keys', `${key}.png`)), theirs = paint(join(plain, 'keys', `${key}.png`));
      expect(Math.abs(mine.tall / theirs.tall - 1), key).toBeLessThanOrEqual(own().heightWithin);
    }
  });

  it('carries the quarrel where the regular\'s key carries it and nowhere else, its crimson inside the line on every key', () => {
    // the Partner's ruling of Dec 4, 2026, 9:32 AM MT: the quarrel's crimson exactly as approved and the only crimson on him
    const rel = join('keys', 'quarrel.json');
    interface Quarrel { keys: Record<string, { quarrel: string; passes: boolean }> }
    if (!existsSync(join(ROOT, plain, rel))) { expect(existsSync(join(ROOT, dir, rel))).toBe(false); return; }
    const mine = json<Quarrel>(join(dir, rel)).keys, theirs = json<Quarrel>(join(plain, rel)).keys;
    expect(Object.entries(mine).map(([key, row]) => [key, row.quarrel]).sort()).toEqual(Object.entries(theirs).map(([key, row]) => [key, row.quarrel]).sort());
    expect(Object.entries(mine).filter(([, row]) => !row.passes).map(([key]) => key)).toEqual([]);
  });

  it('has its gates measured on the keys as they lie, here and in the regular\'s folder', () => {
    const g = gates();
    expect(Object.keys(g.keys).sort()).toEqual(keys(part()));
    for (const [key, row] of Object.entries(g.keys)) {
      expect(row.sha256, key).toBe(sha256(join(dir, 'keys', `${key}.png`)));
      expect(row.regularSha256, key).toBe(sha256(join(plain, 'keys', `${key}.png`)));
    }
  });

  it('clears the plan\'s second gate on every key: it stands off land 1\'s floor', () => {
    const g = gates();
    for (const [key, row] of Object.entries(g.keys)) expect(row.floorSepPct, key).toBeGreaterThanOrEqual(g.lines.floorSepPct);
  });

  it('clears the plan\'s first gate on every key: it differs from the regular\'s key of the same name', () => {
    // the lead's ruling of Dec 5, 2026, 10:04 AM MT: "no held list and no judge moved"
    const g = gates();
    expect(Object.entries(g.keys).filter(([, row]) => row.pairGreyPct < g.lines.pairGreyPct).map(([key]) => key)).toEqual([]);
  });
});
