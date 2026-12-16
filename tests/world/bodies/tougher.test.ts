// THE FURTHER PICTURE OF A PAINTED REGULAR IS DRAWN (the mapper's row O1438, laid by the lead's order of Dec 5, 2026,
// 4:39 AM MT: "no file of src/world reads an item's picture, so all ten tougher forms are drawn as the plain form ...
// it is a fault a player meets from level 6 of land 1"). The scene hands a regular of a level of the tougher tier its
// further picture (src/contracts/world.ts, WorldItem.picture: "1 is the base picture, 2 the first of the further
// pictures"; src/scenes/level/model.ts, pictureOf: the form `regular` alone). The packs say which part holds which
// picture (public/assets/<pack>/pack.json, looks: a row's `picture`; a row without one is the first), and on a level of
// the tier the sheets load the further picture's part for the form `regular` (src/world/sheets/levels.ts, pictured).
// What is held: every further picture the packs hold of a body this folder paints is named in its row
// (src/world/bodies/index.ts, PAINTED, `further`); the body's painter lays that part's keys for an item of that
// picture, and the first picture's keys for an item without one, of a picture it holds no part for, of a form the pack
// names no further picture for, and where the book holds no frame of the further part ("A painter that has no further
// picture of a body draws its first"). No number of the game is typed here.
// PICK (the mapper's row O1815; game-plan/ENEMIES-rosters.md l.23, DR-4, and game-plan/LEAD-RULINGS.md l.255, LR198,
// gate (2): the plan measures how a tougher regular stands off its land's floor by its own tool, and asks no lift of
// a painted form that clears that gate): the darks of the tougher Brigand Crossbowman are NOT lifted by a script; his
// keys are drawn as his painter laid them. By that gate his keys AS CUT read 82.9 to 87.9 percent, over the plan's
// line of it (assets-src/body-la1-brigand-crossbowman-tougher/gates.json, his painter's make.py with the plan's tool:
// his measure, read by me; tests/world/rider/bodies-tougher.test.ts holds that record to the keys as they lie). On the
// frames as packed and baked the gate is not measured: UNKNOWN. Reason beside it: no painted look is judged before
// the look sample is approved, and the part's folder is the knight's painter's. TO UNDO: the trial of two strengths
// (its sheet and record at cd7e8d3567646250a415cd4c56bd87d242d6333a, on no main) becomes one step of that part's
// recipe by its owner, and this comment goes.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { PAINTED, bodyLines, furtherPictures } from '../../../src/world/bodies/index';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { SHADOW_FRAME, regularBody } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';
import { withWord } from './made';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
/** A proof sheet is a JPEG of at most its limit a file: the bytes are read by their name out of the sheets' own script (assets-src/body-common/sheet.py, LIMIT: "no proof over 3 MB"), as ring-zoom.test.ts reads them; no figure is typed here. Not a number of the game. */
const LIMIT_LINE = /^LIMIT = ([\d_]+)\b/m.exec(readFileSync(join('assets-src', 'body-common', 'sheet.py'), 'utf8'));
const PROOF_SHEET_BYTES = LIMIT_LINE === null ? NaN : Number(LIMIT_LINE[1]!.split('_').join(''));
interface Row { readonly id: string; readonly form: string; readonly picture: number; readonly part: string }
const byName = (a: Row, b: Row): number => `${a.id} ${a.form} ${a.picture}`.localeCompare(`${b.id} ${b.form} ${b.picture}`);

/** Every row of the packs' looks that names a picture, of a body this folder paints (an enemy of PAINTED's ids). */
function packed(): Row[] {
  const out: Row[] = [];
  const base = join(ROOT, 'public/assets');
  for (const pack of readdirSync(base).sort()) {
    const file = join(base, pack, 'pack.json');
    if (!existsSync(file)) continue;
    const looks = (JSON.parse(readFileSync(file, 'utf8')) as { looks?: { kind: string; look: string; form: string; part: string; picture?: number }[] }).looks ?? [];
    for (const l of looks) {
      if (l.kind === 'enemy' && l.picture !== undefined && PAINTED.some((b) => b.id === l.look)) out.push({ id: l.look, form: l.form, picture: l.picture, part: l.part });
    }
  }
  return out.sort(byName);
}

const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 1 / 2, ay: 1 });
/** A book that holds every frame but a part's. */
const without = (part: string): FrameBook => (name) => (name.startsWith(`${part}/`) ? null : every(name));
const item = (look: string, form: string, picture: number | undefined): WorldItem =>
  ({ kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: 0, picture }) as unknown as WorldItem;
/** What the game's line of a look and form lays for an item of a picture, tick for tick of the body's walk: each call as the sink got it. */
function laid(look: string, form: string, picture: number | undefined, frames: FrameBook = every): unknown[][] {
  const line = bodyLines().find((l) => l.look === look && l.form === form);
  if (line === undefined) throw new Error(`no line of ${look}, ${form}`);
  const paint = line.painter(frames);
  const plain = PAINTED.find((b) => b.id === look && b.forms.includes(form))!;
  const out: unknown[][] = [];
  for (let now = 0; now < Math.ceil(regularBody(look, plain.part).clips.move.ticks); now++) {
    const sink: WorldSink = withWord({ now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (...call: unknown[]) => { out.push(call); } });
    paint(item(look, form, picture), sink);
  }
  return out;
}
/** The parts whose frames were laid, the shared shadow's aside. */
const partsOf = (calls: unknown[][]): string[] => [...new Set(calls.map((c) => String(c[0])).filter((name) => name !== SHADOW_FRAME).map((name) => name.slice(0, name.indexOf('/'))))].sort();
const plainPart = (r: Row): string => PAINTED.find((b) => b.id === r.id && b.forms.includes(r.form))!.part;

describe('the further picture of a painted regular', () => {
  const rows = packed();

  it('the packs hold a further picture of a body this folder paints', () => {
    expect(rows.length).toBeGreaterThan(0);
  });

  it('every further picture the packs hold of a painted body is named in its row, and the rows name no other', () => {
    expect([...furtherPictures()].sort(byName)).toEqual(rows);
  });

  it.each(rows.map((r) => [`${r.id}, ${r.form}, picture ${r.picture}`, r] as const))('%s: an item of that picture is laid from the further part alone, key for key as the first picture is laid', (_name, r) => {
    const further = laid(r.id, r.form, r.picture), first = laid(r.id, r.form, undefined);
    expect(partsOf(further)).toEqual([r.part]);
    expect(partsOf(first)).toEqual([plainPart(r)]);
    // the same keys at the same size (the lead's ruling of Dec 5, 2026, 4:20 AM MT: "the same keys and the same size")
    expect(JSON.stringify(further).replaceAll(`${r.part}/`, `${plainPart(r)}/`)).toBe(JSON.stringify(first));
  });

  it.each(rows.map((r) => [`${r.id}, ${r.form}, picture ${r.picture}`, r] as const))('%s: the first picture is laid for a picture the row holds no part for, and where the book holds no frame of the further part', (_name, r) => {
    const first = laid(r.id, r.form, undefined);
    const beyond = Math.max(...rows.filter((x) => x.id === r.id && x.form === r.form).map((x) => x.picture)) + 1;
    expect(laid(r.id, r.form, beyond)).toEqual(first);
    expect(laid(r.id, r.form, r.picture, without(r.part))).toEqual(first);
  });

  it.each(rows.map((r) => [`${r.id}, picture ${r.picture}`, r] as const))('%s: a form the packs name no such picture for is laid from the first', (_name, r) => {
    const others = PAINTED.find((b) => b.id === r.id && b.forms.includes(r.form))!.forms.filter((form) => !rows.some((x) => x.id === r.id && x.form === form && x.picture === r.picture));
    for (const form of others) expect(partsOf(laid(r.id, form, r.picture)), form).toEqual([plainPart(r)]);
  });

  it('RED CONTROL: a body with no further part is laid from its first whatever picture its item says', () => {
    const none = PAINTED.find((b) => b.elite !== true && !rows.some((r) => r.id === b.id))!;
    const form = none.forms[0]!;
    expect(laid(none.id, form, rows[0]!.picture)).toEqual(laid(none.id, form, undefined));
    expect(partsOf(laid(none.id, form, rows[0]!.picture))).toEqual([none.part]);
  });
});

// THE SHEET OF THE TWO PICTURES SIDE BY SIDE (assets-src/body-common/tougher-proof.py, of the outline judge's stills):
// the record it wrote beside the sheet says a pair for every further part of PAINTED, every window of the showcase and
// two floors, and each pair differs, by its two sizes or by its pixels. The page's stills, not the real level.
describe('the sheet of the tougher form beside the first (assets-src/body-common/proof/tougher-measures.json)', () => {
  interface Pair { readonly part: string; readonly window: string; readonly floor: string; readonly first: [number, number]; readonly tougher: [number, number]; readonly differ: number | null }
  const PROOF = join(ROOT, 'assets-src/body-common/proof');
  const said = JSON.parse(readFileSync(join(PROOF, 'tougher-measures.json'), 'utf8')) as { tree: string; sheet: string; bytes: number; pairs: Pair[] };
  const showcase = (JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { windows: Record<string, unknown> }).windows;
  const windows = Object.keys(showcase).filter((w) => typeof showcase[w] === 'object');

  it('holds a pair for every part with a further picture, every window and two floors, and each pair differs', () => {
    const parts = PAINTED.filter((p) => (p.further ?? []).length > 0).map((p) => p.part).sort();
    expect(parts.length).toBeGreaterThan(0);
    expect([...new Set(said.pairs.map((p) => p.part))].sort()).toEqual(parts);
    const floors = [...new Set(said.pairs.map((p) => p.floor))].sort();
    expect(floors).toEqual(['darkest', 'palest']);
    expect(said.pairs.map((p) => `${p.part} ${p.window} ${p.floor}`).sort())
      .toEqual(parts.flatMap((part) => windows.flatMap((w) => floors.map((f) => `${part} ${w} ${f}`))).sort());
    for (const p of said.pairs) {
      if (p.differ === null) expect(`${p.first[0]}x${p.first[1]}`, `${p.part}, ${p.window}, ${p.floor}`).not.toBe(`${p.tougher[0]}x${p.tougher[1]}`);
      else expect(p.differ, `${p.part}, ${p.window}, ${p.floor}`).toBeGreaterThan(0);
    }
  });

  it('the sheet it names lies beside it, a JPEG under the proof sheets\' size, made of a tree with no uncommitted file', () => {
    expect(existsSync(join(PROOF, said.sheet))).toBe(true);
    expect(said.sheet.endsWith('.jpg')).toBe(true);
    expect(said.bytes).toBeLessThanOrEqual(PROOF_SHEET_BYTES);
    expect(said.tree).toMatch(/^TREE: [0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
  });
});
