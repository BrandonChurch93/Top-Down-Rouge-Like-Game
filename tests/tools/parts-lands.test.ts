// The parts register and A STATE BY LAND (npm run parts). THE THING (the look sample's keeper's mail to the mapper
// of Dec 9, 2026, 2:16 PM MT; row O2369 of work/OWED.md): "level.enemy.flash stays a stand-in in the register for
// the lands with no pack though it has left LA1.1 on his head. If the register needs a state by land for the
// sample, that is your rule to write." The lead's k199 of 3:05 PM MT: "the state by land for level.enemy.flash
// stays open under you."
// THE RULE (the mapper's, in pipeline/parts.mjs): a part keeps ONE state, the state it has while any land lays it
// (a line the scene draws by code in seven lands is a stand-in left, and is counted one). Beside it a part of the
// scene may hold `by_land`: a land's code, the state it has in that land, for the lands where a painter lays it
// wherever that land's pack stands. The list is the scene's own, FALLBACKS_BY_LAND of
// src/scenes/level/standins.ts (a land's code a line, the ids of that land), read here from the file's text as
// FALLBACKS is; a file that names no such list reads as none. A state by land moves as every state moves, by
// `npm run parts -- --state <kind>:<id>@<land>=<state>` alone; this file says the line.
// Nothing is typed here: the lands are read from src/data by name, the ids from the scene's code.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import * as script from '../../pipeline/parts.mjs';
import * as scene from '../../src/scenes/level/standins';

/**
 * The limit of every test of this file, in ms: a loaded machine's, no number of the game (the lead's rule of Dec 4,
 * 2026, 1:22 AM MT: a test that reads a carried file names its own). The test of --state starts the script six
 * times, and each start reads the whole register and the sources.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

// The script is plain .mjs: its shapes are read here as they come.
const { BY_LAND_HEAD, BY_LAND_LIST, FALLBACK_KIND, FALLBACK_STATE, LAND_MARK, REGISTER_FILE, SCENE_STAND_INS_FILE, STATES, buildRegister, byLandLines, fallbacks, fallbacksByLand, readSources, ruleLines, stateCommand, stateIn, statesIn } = script as any;
const { FALLBACKS, STAND_INS } = scene;

const root = join(import.meta.dirname, '..', '..');
type Part = { id: string; kind: string; state: string; by_land?: Record<string, string>; gone?: true };
type InLand = { key: string; id: string; land: string };
const register = JSON.parse(readFileSync(join(root, REGISTER_FILE), 'utf8')) as { parts: Part[]; counts: { by_state: Record<string, number> } };
const live = register.parts.filter((p) => !p.gone);
const sources = readSources(root);
const lands: { code: string }[] = sources.levels.lands;
const codes = lands.map((l) => l.code);
const first = codes[0]!;
const text = readFileSync(join(root, SCENE_STAND_INS_FILE), 'utf8');
const keyOf = (id: string) => `${FALLBACK_KIND}:${id}`;
const STAND_IN = 'stand-in';

/** The scene's own list as its module gives it: a file that names none reads as none. */
const ofTheScene: Record<string, readonly string[]> = (scene as { FALLBACKS_BY_LAND?: Record<string, readonly string[]> }).FALLBACKS_BY_LAND ?? {};
/** The ids the scene's own list names in any land: the register holds a state by land for each already. */
const namedByLand = new Set(Object.values(ofTheScene).flat());
/**
 * Two lines of the scene that are fallbacks of no list, neither of FALLBACKS nor of the list by land: the first
 * two the scene's file gives. A line the scene's own list names in a land is left out, for the register counts
 * it a fallback there before a test of this file moves it (the landing's builder's mail of Dec 9, 2026, 6:12 PM MT:
 * on the join that holds the scene's list the first free line was one the list names in the first land).
 */
const free = STAND_INS.map((s) => s.id).filter((id) => !FALLBACKS.includes(id) && !namedByLand.has(id) && live.some((p) => p.kind === FALLBACK_KIND && p.id === id && p.state === STAND_IN && !p.by_land));
const [one, two] = free as [string, string];
/** The scene's file without a list by land of its own, and with one made here. */
const bare = text.replace(/export const FALLBACKS_BY_LAND[^=]*=\s*\{[\s\S]*?\};\n/, '');
const withList = (body: string) => `${bare}\nexport const FALLBACKS_BY_LAND: Readonly<Record<string, readonly string[]>> = {\n${body}};\n`;
const line = (land: string, ...ids: string[]) => `  ${land}: [${ids.map((id) => `'${id}'`).join(', ')}],\n`;
const read = (): InLand[] => fallbacksByLand(text, lands);
const at = (id: string, land: string) => `${keyOf(id)}${LAND_MARK}${land}`;

describe('the parts register and a state by land', () => {
  it('accepts a generated floor id only for its own later land and only when the scene includes those rows', () => {
    const code = codes[1]!;
    const id = 'level.ground.' + code;
    const declaration = withList(line(code, id));
    expect(fallbacksByLand(declaration, lands)).toEqual([{ key: keyOf(id), id, land: code }]);
    expect(() => fallbacksByLand(withList(line(first, id)), lands)).toThrow(/level\.ground/);
    expect(() => fallbacksByLand(withList(line(first, 'level.ground.' + first)), lands)).toThrow(/level\.ground/);
    expect(() => fallbacksByLand(declaration.replace('...LAND_STAND_INS', ''), lands)).toThrow(/level\.ground/);
  });

  it('reads the scene\'s own list by land: a land\'s code a line, the ids of that land', () => {
    expect(typeof fallbacksByLand, 'pipeline/parts.mjs exports fallbacksByLand').toBe('function');
    expect(free.length).toBeGreaterThan(1);
    expect(codes.length).toBeGreaterThan(2);
    // the tree's own file: what the scene's module says, land by land in the data's order
    expect(read()).toEqual(codes.flatMap((land) => (ofTheScene[land] ?? []).map((id) => ({ key: keyOf(id), id, land }))));
    // a list made here: two lands, the second written first; they come in the data's order
    const made = fallbacksByLand(withList(line(codes[1]!, one) + line(first, one, two)), lands) as InLand[];
    expect(made).toEqual([{ key: keyOf(one), id: one, land: first }, { key: keyOf(two), id: two, land: first }, { key: keyOf(one), id: one, land: codes[1] }]);
    // a file that names no such list reads as none
    expect(fallbacksByLand(bare, lands)).toEqual([]);
    expect(fallbacksByLand('const nothing = 1;\n', lands)).toEqual([]);
  });

  it('refuses a land the data does not name, an id that is no line of the scene, a fallback of every land, and an id named in every land', () => {
    expect(() => fallbacksByLand(withList(line(`${first}x`, one)), lands)).toThrow(new RegExp(`${first}x`));
    expect(() => fallbacksByLand(withList(line(first, 'level.none')), lands)).toThrow(/level\.none/);
    expect(FALLBACKS.length).toBeGreaterThan(0);
    expect(() => fallbacksByLand(withList(line(first, FALLBACKS[0]!)), lands)).toThrow(new RegExp(FALLBACKS[0]!.replace(/\./g, '\\.')));
    expect(() => fallbacksByLand(withList(line(first, one, one)), lands)).toThrow(/twice/);
    expect(() => fallbacksByLand(withList(codes.map((land) => line(land, one)).join('')), lands)).toThrow(/every land/);
  });

  it('reads FALLBACKS itself, and no list whose name only begins with that word', () => {
    const ids = (fallbacks(text) as { id: string }[]).map((f) => f.id);
    expect(ids).toEqual([...FALLBACKS]);
    // a list by land, or any list named FALLBACKS_<more>, standing BEFORE the list: the list is read still
    const before = text.replace('export const FALLBACKS:', `export const FALLBACKS_BEFORE: readonly string[] = [\n  '${one}',\n];\nexport const FALLBACKS:`);
    expect(before).not.toBe(text);
    expect((fallbacks(before) as { id: string }[]).map((f) => f.id)).toEqual(ids);
  });

  it('says the state a part has in a land: its state by land where it holds one, its own state elsewhere', () => {
    expect(typeof stateIn, 'pipeline/parts.mjs exports stateIn').toBe('function');
    const part = { id: one, kind: FALLBACK_KIND, state: STAND_IN, by_land: { [first]: FALLBACK_STATE } };
    expect(stateIn(part, first)).toBe(FALLBACK_STATE);
    expect(stateIn(part, codes[1])).toBe(STAND_IN);
    expect(stateIn({ id: one, kind: FALLBACK_KIND, state: STAND_IN }, first)).toBe(STAND_IN);
  });

  it('counts the parts by state in a land: the register\'s own count, moved by the parts that hold a state of that land', () => {
    expect(typeof statesIn, 'pipeline/parts.mjs exports statesIn').toBe('function');
    const bare = register.parts.map(({ by_land: _none, ...rest }) => rest);
    const whole: Record<string, number> = {};
    for (const p of bare) if (!p.gone) whole[p.state] = (whole[p.state] ?? 0) + 1;
    expect(statesIn(bare, first)).toEqual(whole);
    const moved = bare.map((p) => (p.kind === FALLBACK_KIND && (p.id === one || p.id === two) ? { ...p, by_land: { [first]: FALLBACK_STATE } } : p));
    expect(statesIn(moved, first)).toEqual({ ...whole, [STAND_IN]: whole[STAND_IN]! - 2, [FALLBACK_STATE]: (whole[FALLBACK_STATE] ?? 0) + 2 });
    expect(statesIn(moved, codes[1])).toEqual(whole);
    // a line marked gone is counted in no land
    expect(statesIn(moved.map((p) => (p.id === one && p.kind === FALLBACK_KIND ? { ...p, gone: true } : p)), first)[FALLBACK_STATE]).toBe((whole[FALLBACK_STATE] ?? 0) + 1);
  });

  it('keeps a state by land when the register is made again, counts the part by its own state, and drops what says no more than that state', () => {
    const plain = buildRegister(sources, register);
    expect(plain.parts.some((p: Part) => p.by_land), 'the committed register holds what the scene\'s list names and no more').toBe(read().length > 0);
    const held = { ...register, parts: register.parts.map((p) => (p.kind === FALLBACK_KIND && p.id === one ? { ...p, by_land: { [codes[1]!]: FALLBACK_STATE, [first]: FALLBACK_STATE, [codes[2]!]: STAND_IN } } : p)) };
    const again = buildRegister(sources, held);
    const part = again.parts.find((p: Part) => p.kind === FALLBACK_KIND && p.id === one);
    // in the data's order, and the land that says the part's own state is gone
    expect(JSON.stringify(part.by_land)).toBe(JSON.stringify({ [first]: FALLBACK_STATE, [codes[1]!]: FALLBACK_STATE }));
    expect(part.state).toBe(STAND_IN);
    expect(again.counts).toEqual(plain.counts);
    // a part that is a fallback whole needs no land
    const whole = { ...register, parts: held.parts.map((p) => (p.kind === FALLBACK_KIND && p.id === one ? { ...p, state: FALLBACK_STATE } : p)) };
    expect(buildRegister(sources, whole).parts.find((p: Part) => p.kind === FALLBACK_KIND && p.id === one).by_land).toEqual({ [codes[2]!]: STAND_IN });
    // refused: a land the data does not name, a state that is none, a kind with no list by land
    const bad = (by: Record<string, string>, kind = FALLBACK_KIND, id = one) => ({ ...register, parts: register.parts.map((p) => (p.kind === kind && p.id === id ? { ...p, by_land: by } : p)) });
    expect(() => buildRegister(sources, bad({ [`${first}x`]: FALLBACK_STATE }))).toThrow(new RegExp(`${first}x`));
    expect(() => buildRegister(sources, bad({ [first]: 'approved' }))).toThrow(/approved/);
    const other = live.find((p) => p.kind !== FALLBACK_KIND)!;
    expect(() => buildRegister(sources, bad({ [first]: FALLBACK_STATE }, other.kind, other.id))).toThrow(new RegExp(other.kind));
  });

  it('moves a state by land by --state alone, named part by named land, and refuses a land, a kind or a state it does not know', () => {
    const dir = mkdtempSync(join(tmpdir(), 'parts-lands-'));
    try {
      const out = join(dir, 'PARTS.json');
      copyFileSync(join(root, REGISTER_FILE), out);
      const run = (...moves: string[]) => spawnSync(process.execPath, [join(root, 'pipeline/parts.mjs'), '--out', out, '--state', ...moves], { encoding: 'utf8' });
      const partOf = () => (JSON.parse(readFileSync(out, 'utf8')) as typeof register).parts.find((p) => p.kind === FALLBACK_KIND && p.id === one)!;
      const moved = run(`${at(one, first)}=${FALLBACK_STATE}`);
      expect(moved.status, moved.stderr).toBe(0);
      expect(moved.stdout).toContain(`${keyOf(one)} in ${first}: ${STAND_IN} -> ${FALLBACK_STATE}`);
      expect(partOf().by_land).toEqual({ [first]: FALLBACK_STATE });
      expect(partOf().state).toBe(STAND_IN);
      expect((JSON.parse(readFileSync(out, 'utf8')) as typeof register).counts.by_state).toEqual(register.counts.by_state);
      // refused, and the register stands as it stood
      const other = live.find((p) => p.kind !== FALLBACK_KIND && p.state === STAND_IN)!;
      expect(run(`${at(one, `${first}x`)}=${FALLBACK_STATE}`).status).toBe(1);
      expect(run(`${other.kind}:${other.id}${LAND_MARK}${first}=${FALLBACK_STATE}`).status).toBe(1);
      expect(run(`${at(one, first)}=approved`).status).toBe(1);
      expect(partOf().by_land).toEqual({ [first]: FALLBACK_STATE });
      // back to the part's own state: the land is gone from the line, and the register is the committed one again
      expect(run(`${at(one, first)}=${STAND_IN}`).status).toBe(0);
      expect(partOf().by_land).toBeUndefined();
      expect(readFileSync(out, 'utf8')).toBe(readFileSync(join(root, REGISTER_FILE), 'utf8'));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('counts every line of the scene\'s list a fallback in its land, and holds no state by land the list does not name', () => {
    const byKey = new Map(live.map((p) => [`${p.kind}:${p.id}`, p]));
    const named = read();
    const owed = named.filter((f) => !byKey.get(f.key) || stateIn(byKey.get(f.key), f.land) !== FALLBACK_STATE).map((f) => `${f.key}${LAND_MARK}${f.land}`);
    expect(owed, `a line of ${BY_LAND_LIST} (${SCENE_STAND_INS_FILE}) counted otherwise in its land. Run: ${stateCommand(owed, FALLBACK_STATE)}`).toEqual([]);
    const said = new Set(named.map((f) => `${f.key}${LAND_MARK}${f.land}`));
    const wrong = live.flatMap((p) => Object.keys(p.by_land ?? {}).map((land) => ({ p, land }))).filter(({ p, land }) => !said.has(`${p.kind}:${p.id}${LAND_MARK}${land}`));
    expect(wrong.map(({ p, land }) => `${p.kind}:${p.id}${LAND_MARK}${land}`), `a state by land the list does not name. Run: ${wrong.map(({ p, land }) => stateCommand([`${p.kind}:${p.id}${LAND_MARK}${land}`], p.state)).join(' && ')}`).toEqual([]);
  });

  it('says them under a heading of their own in the printed head, each with its lands; and says nothing where there is none', () => {
    expect(typeof byLandLines, 'pipeline/parts.mjs exports byLandLines').toBe('function');
    expect(STATES).toContain(FALLBACK_STATE);
    // the tree as committed: the line is there where the scene names a line by land, and names no command
    const mine = read();
    const now = byLandLines(register, mine) as string[];
    expect(now.length).toBe(mine.length ? 1 : 0);
    for (const l of now) expect(l).not.toContain('--state');
    // the head with the list is the head of the same parts with no state by land and no list, and the line after it
    // (asked with no list, a register that holds a state by land is told of it in a line of its own: see below)
    const noLands = { ...register, parts: register.parts.map(({ by_land: _none, ...rest }) => rest) };
    expect(ruleLines(register, null, [], null, mine)).toEqual([...ruleLines(noLands, null, []), ...now]);
    expect(ruleLines(register, null, []).length).toBe(ruleLines(noLands, null, []).length + (live.some((p) => p.by_land) ? 1 : 0));
    // a list made here beside a register that agrees with it and holds no other state by land
    const list: InLand[] = [{ key: keyOf(one), id: one, land: first }, { key: keyOf(one), id: one, land: codes[1]! }, { key: keyOf(two), id: two, land: first }];
    const agreed = { parts: noLands.parts.map((p) => (p.kind !== FALLBACK_KIND ? p : p.id === one ? { ...p, by_land: { [first]: FALLBACK_STATE, [codes[1]!]: FALLBACK_STATE } } : p.id === two ? { ...p, by_land: { [first]: FALLBACK_STATE } } : p)) };
    const lines = byLandLines(agreed, list) as string[];
    expect(lines.length).toBe(1);
    expect(lines[0]!.startsWith(`parts: ${BY_LAND_HEAD}, 2 of the parts `)).toBe(true);
    expect(lines[0]).toContain(`${keyOf(one)}: ${first}, ${codes[1]}`);
    expect(lines[0]).toContain(`${keyOf(two)}: ${first}`);
    expect(lines[0]).not.toContain('--state');
    // the count by state in each land the list names, for a reader who counts one land (the look sample's)
    for (const land of [first, codes[1]!]) expect(lines[0]).toContain(`in ${land}: ${Object.entries(statesIn(agreed.parts, land) as Record<string, number>).map(([s, n]) => `${s} ${n}`).join(', ')}`);
    expect(ruleLines(agreed, null, [], null, list)).toContain(lines[0]);
    // a register that counts one otherwise is told so in the line, with the command that mends it
    expect((byLandLines(noLands, list) as string[])[0]).toContain(stateCommand([at(one, first), at(one, codes[1]!)], FALLBACK_STATE));
    // a register that holds a land the list does not name is told so too
    expect((byLandLines(agreed, list.slice(0, 2)) as string[])[0]).toContain(stateCommand([at(two, first)], STAND_IN));
    // no list and no state by land in the register: no line
    expect(byLandLines(noLands, [])).toEqual([]);
  });
});
