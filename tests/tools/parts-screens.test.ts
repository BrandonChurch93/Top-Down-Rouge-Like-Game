// The parts register against the painted screens (npm run parts). THE RULE (the lead's mail of Dec 6, 2026,
// 1:24 AM MT, YES on the mapper's pick of 1:16 AM): a screen is `built` when, composed by the game's own
// `compose` (src/ui/compose.ts) in each window config/showcase.json names, EVERY item of it that carries a
// part is laid by `lay(COMMITTED, ...)` (src/ui/kit-register.ts) as slices, whole or tiles AND the row's
// address is a file of the kit the game loads. The count printed a screen is pieces laid painted over pieces
// listed; an item that names no part (a word, a plain shape) is counted on neither side. The lines of
// screen_stand_in stay stand-ins and are said not ruled in the count's head.
// THE WORD OF THE HEAD (the same mail): BUILT here means "every listed piece is a painted piece of the pack"
// and says nothing of the lay, the words' fit or Brandon's eye.
// HOW IT IS READ: every carried file of a screen's folder (src/ui/layouts/<screen>/: one moment, one window
// family, one Text size each) is composed in the window of config/showcase.json that is of its own shape
// (referenceWindow of src/ui/window-rule.ts says which shape a window of the config is). PICKS (the mapper's): a piece in an empty box is drawn by
// nobody and is counted on neither side; a screen none of whose files lists a piece is said so and stays a
// stand-in (nothing is held painted of it).
// WHAT THE REGISTER DRAWS BY CODE (its `by_code` rows: a bar's fill, a dashed slot, a drawn sign; the painter
// asks codeOf only where lay has no picture, src/ui/paint.ts): by the rule as the lead wrote it such a piece is
// no painted piece of the pack, and a screen that lists one is not built. The table counts them in a column of
// their own, apart from the pieces no row of the register draws at all, so that the two are never read as one.
// The table is committed as parts/SCREENS.md and held equal to what is read here. A state moves by
// `npm run parts -- --state` alone; this file says the line.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import * as script from '../../pipeline/parts.mjs';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { codeOf, COMMITTED, lay } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceSize, referenceWindow } from '../../src/ui/window-rule';
import type { WindowSpec } from '../../src/core/window';
import { nameOf, words } from '../../src/ui/words';
import { layoutsOf, screenFolders } from '../ui/fit/walk';

// The script is plain .mjs: its shapes are read here as they come.
const { REGISTER_FILE, RULED, SCREENS_FILE, SCREENS_HEAD, notRuled, stateCommand } = script as any;

// The time limit of this file's tests is a named number of its own: every carried file is composed once.
const OWN_LIMIT_MS = 300_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const root = join(import.meta.dirname, '..', '..');
type Part = { id: string; kind: string; state: string; gone?: true };
const register = JSON.parse(readFileSync(join(root, REGISTER_FILE), 'utf8')) as { parts: Part[] };
const screens = register.parts.filter((p) => !p.gone && p.kind === 'screen');

type Piece = { part: string; state?: string };
type Rect = { x: number; y: number; width: number; height: number };
/** Every piece an item carries, with the box it is drawn in: its own, the icon beside its words, the track its fill lies in. */
function piecesOf(item: Item): { piece: Piece; rect: Rect }[] {
  const it = item as { rect: Rect; piece?: Piece; icon?: { piece: Piece }; well?: { piece: Piece; rect: Rect } };
  return [
    ...(it.piece ? [{ piece: it.piece, rect: it.rect }] : []),
    ...(it.icon?.piece ? [{ piece: it.icon.piece, rect: it.rect }] : []),
    ...(it.well?.piece ? [{ piece: it.well.piece, rect: it.well.rect }] : []),
  ];
}
/** The windows config/showcase.json names, each by the shape it is. */
const config = JSON.parse(readFileSync(join(root, 'config', 'showcase.json'), 'utf8')) as { windows: Record<string, { name: string; width: number; height: number }> };
const windowOf = new Map<string, WindowSpec>();
for (const [key, size] of Object.entries(config.windows)) {
  if (typeof size !== 'object') continue;
  const win = referenceWindow(key, size);
  for (const shape of ['computer', 'ipad', 'sideways_phone', 'upright_phone'] as const) {
    const ref = referenceSize(shape);
    if (ref.width * ref.pxPerPt === size.width && ref.height * ref.pxPerPt === size.height) windowOf.set(shape, win);
  }
}
const noWindow = new Set<string>();
const has = (part: string): boolean => COMMITTED.parts[part] !== undefined;
const inSite = new Map<string, boolean>();
const there = (address: string): boolean => { if (!inSite.has(address)) inSite.set(address, existsSync(join(root, 'public', address))); return inSite.get(address)!; };

interface Read { id: string; files: number; listed: number; painted: number; byCode: number; lacking: Map<string, number> }
/** One screen, every carried file of it composed in its own window. */
function read(id: string): Read {
  const out: Read = { id, files: 0, listed: 0, painted: 0, byCode: 0, lacking: new Map() };
  if (!screenFolders().includes(id)) return out;
  for (const held of layoutsOf(id)) {
    const file = held.file as LayoutFile;
    const win = windowOf.get(file.shape);
    if (win === undefined) { noWindow.add(`${id}/${held.name}: ${file.shape}`); continue; }
    const made = compose(file, layoutWindow(win), { overScene: true, words, nameOf, deviceScale: win.deviceScale, cut: has });
    out.files += 1;
    for (const item of made.items) {
      for (const { piece, rect } of piecesOf(item)) {
        if (!(rect.width > 0) || !(rect.height > 0)) continue;
        out.listed += 1;
        const laid = lay(COMMITTED, piece as never, rect as never) as { kind: string; address?: string };
        if (laid.kind !== 'stand_in' && laid.address !== undefined && there(laid.address)) out.painted += 1;
        else {
          const coded = codeOf(COMMITTED, piece as never) !== null;
          if (coded) out.byCode += 1;
          const name = `${piece.state !== undefined ? `${piece.part} (${piece.state})` : piece.part}${coded ? ', by code' : ''}`;
          out.lacking.set(name, (out.lacking.get(name) ?? 0) + 1);
        }
      }
    }
  }
  return out;
}
const reads = screens.map((p) => read(p.id));
const built = (r: Read): boolean => r.listed > 0 && r.painted === r.listed;
const why = (r: Read): string => (r.files === 0 ? 'no carried file' : r.listed === 0 ? 'no file of it lists a piece' : `${r.listed - r.painted} of ${r.listed} listed pieces are not painted pieces`);
/** Every listed piece is a painted piece or one the register draws by code, and one at least is by code. */
const butByCode = (r: Read): boolean => r.listed > 0 && r.byCode > 0 && r.painted + r.byCode === r.listed;

/** The table as committed: the head's word, then a line a screen. */
function table(): string {
  const first = (r: Read): string => [...r.lacking].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name, n]) => `${name}: ${n}`).join('; ');
  return [
    '# The screens, piece by piece',
    '',
    SCREENS_HEAD,
    '',
    `Made by tests/tools/parts-screens.test.ts (PARTS_SCREENS_WRITE=1 npx vitest run tests/tools/parts-screens.test.ts); never edited by hand. ${reads.length} screens, ${reads.reduce((n, r) => n + r.files, 0)} carried files, ${reads.reduce((n, r) => n + r.listed, 0)} pieces listed, ${reads.reduce((n, r) => n + r.painted, 0)} laid painted; ${reads.reduce((n, r) => n + r.byCode, 0)} drawn by code by the register's own rows (by_code), ${reads.reduce((n, r) => n + r.listed - r.painted - r.byCode, 0)} that no row of the register draws. ${reads.filter(built).length} screens with every listed piece painted; ${reads.filter(butByCode).length} more whose every other piece the register draws by code (not built by the rule: a piece drawn by code is no painted piece of the pack); ${reads.filter((r) => r.listed > 0 && !built(r) && !butByCode(r)).length} that list a piece no row draws; ${reads.filter((r) => r.listed === 0).length} that list none.`,
    '',
    '| Screen | Carried files | Pieces laid painted over pieces listed | Drawn by code (by_code) | No row draws it | By the rule | Not painted, the most first (piece: times) |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...reads.map((r) => `| ${r.id} | ${r.files} | ${r.painted} of ${r.listed} | ${r.byCode} | ${r.listed - r.painted - r.byCode} | ${built(r) ? 'every listed piece painted' : why(r)} | ${first(r) || '-'} |`),
    '',
  ].join('\n');
}

describe('the parts register and the painted screens', () => {
  it('the screens enter by their one line, and the head says what built means here and what it does not', () => {
    expect((RULED as { kind: string }[]).map((r) => r.kind)).toContain('screen');
    expect(notRuled(register).map((s: { kind: string }) => s.kind)).not.toContain('screen');
    expect(notRuled(register).map((s: { kind: string }) => s.kind)).toContain('screen_stand_in');
    expect(SCREENS_HEAD).toContain('every listed piece is a painted piece of the pack');
    expect(SCREENS_HEAD).toContain('says nothing of the lay, the words\' fit or Brandon\'s eye');
  });

  it('every screen of the register has its folder of carried files, and every file is composed', () => {
    expect(screens.length).toBeGreaterThan(0);
    expect(reads.filter((r) => r.files === 0).map((r) => r.id)).toEqual([]);
    expect(screenFolders().filter((f) => !screens.some((p) => p.id === f))).toEqual([]);
    expect(windowOf.size, 'every window of config/showcase.json is one shape').toBe(Object.values(config.windows).filter((w) => typeof w === 'object').length);
    expect([...noWindow], 'a carried file of a shape no window of the config is').toEqual([]);
  });

  it('counts no screen a stand-in whose every listed piece is a painted piece', () => {
    const owed = reads.filter(built).filter((r) => screens.find((p) => p.id === r.id)!.state === 'stand-in').map((r) => `screen:${r.id}`);
    expect(owed, `${owed.length} with every listed piece painted and counted a stand-in. Run: ${stateCommand(owed)}`).toEqual([]);
  });

  it('counts no screen built that lists a piece that is no painted piece, or lists none', () => {
    const wrong = reads.filter((r) => !built(r)).filter((r) => screens.find((p) => p.id === r.id)!.state === 'built').map((r) => `screen:${r.id} (${why(r)})`);
    expect(wrong, `counted built against the rule. Run: ${stateCommand(wrong.map((w) => w.split(' ')[0]), 'stand-in')}`).toEqual([]);
  });

  it('the committed table is what is read here', () => {
    const file = join(root, SCREENS_FILE);
    if (process.env.PARTS_SCREENS_WRITE === '1') writeFileSync(file, table());
    expect(existsSync(file), `${SCREENS_FILE} is there`).toBe(true);
    expect(readFileSync(file, 'utf8'), `${SCREENS_FILE} is stale. Run: PARTS_SCREENS_WRITE=1 npx vitest run tests/tools/parts-screens.test.ts`).toBe(table());
  });
});
