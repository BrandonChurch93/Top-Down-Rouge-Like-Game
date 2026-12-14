// THE TOUGHER FORMS OF LAND 1'S REGULARS THAT THE BODIES BUILDER PAINTS (row O1426; the lead's word of Dec 13, 2026,
// 5:00 PM MT, bod284a: "MY WORD: PAINT THEM", "the tier painted by the bodys own recipe with the same keys and the
// same size", "Working pictures; nothing is called finished before the look sample is approved"). A body enters the
// list REGULARS below when its part is laid, one body a head, and this file is red for it until it is.
// Held as the knight painter's two are (tests/world/rider/bodies-tougher.test.ts) and the giants painter's one
// (tests/world/bodies/big/rammer-tougher.test.ts, whose lines these are, read and written again here; no file of
// either is touched): the lead's ruling of Dec 5, 2026, 4:20 AM MT, "the tier is painted by the body's own recipe
// with the same keys and the same size"; "a tougher tier gets no larger body"; the part's shape by the bodies
// builder's word of Dec 5, 2026, 9:04 AM MT (the regular's pack, the same look id, the same set names and counts,
// the same canvas, anchor and size) and the pack's word of the form (the regular's own form in the picture the
// level's list names for the tougher tier). The plan's two gates (game-plan/ENEMIES-rosters.md, `Tougher tier from
// level 6`) are measured by make.py with the plan's own tool into gates.json; what is held here is that record
// against the files as they lie, the takes against what asked them, and no count or size of the game is typed.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { levelAfter, needsOf } from '../../../src/world/sheets/levels';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file decodes one body's keys (a few dozen small pictures) and rides no loop of the game.
const LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const REGULARS = ['body-la1-boar-raider', 'body-la1-ogre-knight'] as const;
/** The picture tool's models a take may name (the lead's word: every take names its model, never the default choice). */
const MODELS = ['gpt_image_2_6_flare', 'gpt_image_2_6_sunburst', 'nano_banana_2_1', 'nano_banana_pro'];
/** A pixel counts as paint above this alpha: make.py's own line (`paint`), a unit of the picture, not of the game. */
const PAINT_ALPHA = 24;

interface Frame { name: string; file: string; from?: string; of?: string[] }
interface Look { kind: string; look: string; form: string; picture?: number; sets: Record<string, string[]> }
interface Part { part: string; pack: string; size: { px: number; L: number }; anchor: number[]; frames: Frame[]; looks: Look[] }
interface Gate { pairGreyPct: number; floorSepPct: number; taller: number; sha256: string; regularSha256: string; passes: boolean }
interface Gates { lines: { pairGreyPct: number; floorSepPct: number; heightWithin: number }; keys: Record<string, Gate> }
interface Own { heightWithin: number; sheets: Record<string, string>; approved: { key: string; cut: string } }
interface Ask { prompt: string; model: string; passedIn: string[] }
interface Keys { reference: { key: string }; sheets: Record<string, string[]>; size: { sheets: Record<string, { firstFigureFactor: number; fit: number; factor: number }> } }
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

  it('brings a key the regular cuts to the height of another key to that key\'s height here, its own form\'s, to the pixel', () => {
    // The regular's keys.json, `toHeightOf` (the Ogre-Knight's first key of the wind-up, cut to the height of its idle: the
    // lead's ruling of Dec 6, 2026, 7:09 PM MT, in that file's note). The regular's cut-keys.py writes a key's height as
    // the last number of its `box` and names the other key in its row. A regular that names no such key asks nothing here.
    interface Row { box: number[]; toHeightOf?: string }
    const like = json<{ toHeightOf?: { keys: Record<string, string> } }>(join(plain, 'keys.json')).toHeightOf?.keys ?? {};
    const index = json<{ keys: Record<string, Row> }>(join(dir, 'keys', 'index.json')).keys;
    for (const [key, other] of Object.entries(like)) {
      expect(index[key]?.toHeightOf, key).toBe(other);
      expect(index[other]?.box[3], other).toBeGreaterThan(0);
      expect(index[key]?.box[3], key).toBe(index[other]?.box[3]);
    }
  });

  it('sets every key on the canvas as the regular\'s key is set, by the rear heel or by the stance, name for name', () => {
    // The regular's keys.json, `rearHeel`: the sheets whose keys the regular's cut-keys.py sets on the canvas by the rear
    // heel (the Ogre-Knight: the card's wind-up, strike and recovery, that script's head), every other by the middle of the
    // stance; it reads the list by the sheet's name as it is given and writes which it was in each row's `setBy`. What is
    // held here is that word of the index, not the place of the paint. Of a body whose indexes carry no `setBy` it asks the keys' names alone.
    interface Row { setBy?: string }
    const mine = json<{ keys: Record<string, Row> }>(join(dir, 'keys', 'index.json')).keys;
    const theirs = json<{ keys: Record<string, Row> }>(join(plain, 'keys', 'index.json')).keys;
    expect(Object.keys(mine).sort().map((key) => [key, mine[key]?.setBy])).toEqual(Object.keys(theirs).sort().map((key) => [key, theirs[key]?.setBy]));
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

  it('every take in original/ was asked by a row that names its model, and every row has its take', () => {
    const asks = json<Record<string, Ask>>(join(dir, 'original', 'prompts.json'));
    const takes = readdirSync(join(ROOT, dir, 'original')).filter((f) => f.endsWith('.png')).sort();
    expect(takes).toEqual(Object.keys(asks).sort());
    for (const [take, ask] of Object.entries(asks)) {
      expect(MODELS, take).toContain(ask.model);
      for (const p of ask.passedIn) expect(existsSync(join(ROOT, p.startsWith('assets-src/') ? p : join(dir, p))), `${take}: ${p}`).toBe(true);
    }
  });

  it('cuts its keys from the takes own.json keeps, a take for each sheet of the regular, in the regular\'s order of keys', () => {
    const mine = json<Keys>(join(dir, 'keys.json')), theirs = json<Keys>(join(plain, 'keys.json'));
    expect(Object.keys(own().sheets).sort()).toEqual(Object.keys(theirs.sheets).sort());
    expect(Object.entries(mine.sheets)).toEqual(Object.entries(theirs.sheets).map(([sheet, names]) => [own().sheets[sheet], names]));
    expect(mine.reference.key).toBe(own().approved.key);
    const kept = new Set(Object.values(own().sheets).map((s) => `original/${s}`));
    expect(new Set(part().frames.map((f) => f.from))).toEqual(kept);
  });

  it('RED CONTROL: holds each sheet to ONE factor, the first figure\'s over the sheet\'s fit, and no sheet is fitted by more than the line of the height', () => {
    const mine = json<Keys>(join(dir, 'keys.json'));
    interface Index { keys: Record<string, { sheet: string; factor: number; sheetFactor?: number }> }
    const index = json<Index>(join(dir, 'keys', 'index.json')).keys;
    expect(Object.keys(mine.size.sheets).sort()).toEqual(Object.keys(mine.sheets).sort());
    for (const [sheet, row] of Object.entries(mine.size.sheets)) {
      // A key the regular cuts to the height of another key (keys.json, `toHeightOf`) carries two factors in the index:
      // `factor`, the product, and `sheetFactor`, its sheet's own (the regular's cut-keys.py). The sheet's ONE factor is
      // the second. A key with no `sheetFactor` is asked what it was asked before this line was turned: its `factor`.
      const factors = new Set(Object.values(index).filter((k) => k.sheet === `original/${sheet}`).map((k) => k.sheetFactor ?? k.factor));
      expect([...factors], sheet).toEqual([row.factor]);
      expect(Math.abs(row.factor - row.firstFigureFactor / row.fit) / row.factor, sheet).toBeLessThan(0.005);
      // a fit far from one would say the take is no redraw of the regular's sheet at all: that is a new take, not a scale
      expect(Math.abs(row.fit - 1), sheet).toBeLessThanOrEqual(2 * own().heightWithin);
    }
    // the control: the first figure's own factor is NOT the sheet's on every sheet (were it, this test would hold nothing)
    expect(Object.values(mine.size.sheets).some((row) => row.factor !== row.firstFigureFactor)).toBe(true);
  });
});
