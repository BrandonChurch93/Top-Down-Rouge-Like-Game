// A LEVEL LOADS ITS OWN GROUPS (the lead's rulings of Dec 5, 2026, 2:05 and 3:51 AM MT; PACK.md, The groups).
// A land is ONE pack.json; a part of bodies lies on sheets of its own, a group; a level loads the land's base
// and the groups of the bodies it shows; the same level again loads nothing; a group that does not come is
// the stand-in and is asked again on a slowing clock; the level that follows is fetched and not decoded.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { catalogue, levels, settingNumber } from '../../../src/data/index';
import { FURTHER_PICTURE, bodyLook, tougherFromLevel } from '../../../src/scenes/level/kinds';
import { buildData, parseLevelId } from '../../../src/sim/contract/index';
import { levelBodies } from '../../../src/sim/director/index';
import { eliteSlotBodies } from '../../../src/sim/director/plan';
import { PAINTED, bodyLines } from '../../../src/world/bodies/index';
import { ASK_AGAIN_AFTER, SHARED, askedLate, frameInfo, install, leave, lookFor } from '../../../src/world/index';
import { groupsOf, levelAfter, levelOf, needsOf, slotBodies } from '../../../src/world/sheets/levels';
import { holdSide, loadPack } from '../../../src/world/sheets/load';
import { framesOfGroup, groupOfLine, groupOfPart, type PackJson } from '../../../src/world/sheets/pack';
import { ROOT, buildAll, groupOf } from '../../../pipeline/art/pack.mjs';
import { FILE as LEVELS_FILE, shownOf, tableOf } from '../../../pipeline/art/dev/levels.mjs';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of
 * Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). A limit of the machine's
 * time, not an expect of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

interface Source { of: string; autoGarbageCollect: boolean }
const loaded: string[] = [];
const unloaded: string[] = [];
/** The sheets that do not come, by a part of their address. */
const broken = new Set<string>();
vi.mock('pixi.js', () => ({
  Assets: {
    load: (ask: { alias: string; src: string }) => {
      loaded.push(ask.src);
      if ([...broken].some((b) => ask.src.includes(b))) return Promise.reject(new Error(`${ask.src} did not come`));
      const source: Source = { of: ask.src, autoGarbageCollect: true };
      return Promise.resolve({ source });
    },
    unload: (name: string) => { unloaded.push(name); return Promise.resolve(); },
  },
  Rectangle: class { constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {} },
  Texture: class { constructor(readonly made: { source: Source }) {} destroy(): void {} },
}));

const asked: string[] = [];
afterEach(() => { leave('la1'); leave(SHARED); holdSide(null); vi.unstubAllGlobals(); loaded.length = 0; unloaded.length = 0; asked.length = 0; broken.clear(); sharedNow = shared; });

// The bodies of the made data the doubles below are named for: a regular of Level 1 and one first met later.
const LAND = 'LA1';
const roster = (name: string): string => {
  const need = needsOf(`${LAND}.10`)!.find((n) => n.look.endsWith(name));
  if (!need) throw new Error(`The data holds no body ${name} of ${LAND}`);
  return need.look;
};
const FIRST = roster('boar_raider');
const LATER = roster('ogre_knight');
const FIRST_LEVEL = `${LAND}.1`;
const LATER_LEVEL = `${LAND}.2`;

const frame = (sheet: number) => ({ sheet, x: 0, y: 0, w: 8, h: 8, wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const sheet = (file: string, more: object = {}) => ({ file, width: 8, height: 8, bytes: 1, sha256: '', ...more });
const look = (id: string, part: string) => ({ kind: 'enemy', look: id, form: 'regular', part, sets: { walk: [`${part}/one`] } });
const BYTES = 8 * 8 * 4;
/** A land of a base and two groups: a body of Level 1 and a body first met later, each on a sheet of its own. */
const land = {
  packer: 1, pack: 'la1', sheets: [sheet('land-0.webp'), sheet('land-1.webp', { group: 'first' }), sheet('land-2.webp', { group: 'later' })],
  frames: { 'floor/base': frame(0), 'first/one': frame(1), 'later/one': frame(2) },
  parts: {}, looks: [look(FIRST, 'first'), look(LATER, 'later')],
  groups: { first: { parts: ['first'], sheets: [1], memoryBytes: BYTES }, later: { parts: ['later'], sheets: [2], memoryBytes: BYTES } },
  memoryBytes: 3 * BYTES,
};
const shared = { packer: 1, pack: SHARED, sheets: [sheet('common-0.webp')], frames: { 'kit/one': frame(0) }, parts: {}, looks: [], memoryBytes: BYTES };
/** The shared pack with two groups of weapons' pictures (PACK.md, The groups of the shared pack), each on a sheet of its own. */
const sharedOfWeapons = {
  packer: 1, pack: SHARED, sheets: [sheet('common-0.webp'), sheet('common-1.webp', { group: 'fx-one' }), sheet('common-2.webp', { group: 'fx-two' })],
  frames: { 'kit/one': frame(0), 'fx-one/one': frame(1), 'fx-two/one': frame(2) }, parts: {}, looks: [],
  groups: { 'fx-one': { parts: ['fx-one'], sheets: [1], memoryBytes: BYTES, weapons: ['w_one'] }, 'fx-two': { parts: ['fx-two'], sheets: [2], memoryBytes: BYTES, weapons: ['w_one', 'w_two'] } },
  memoryBytes: 3 * BYTES,
};
let sharedNow: object = shared;
function page(): void {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', (url: string) => {
    asked.push(url);
    const json = url.endsWith('pack.json') ? (url.includes(`/${SHARED}/`) ? sharedNow : land) : null;
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(json), arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)) });
  });
  holdSide(8);
}
/** Every promise that is already answered runs to its end (a test's wait, not the game's). */
const settle = (): Promise<void> => new Promise((done) => { setTimeout(done, 0); });

describe('the packer lays a part of bodies on sheets of its own', () => {
  const built = buildAll({ src: join(ROOT, 'pipeline/art/test-part'), format: 'png' });
  const json = built.packs.get('test')!.json as PackJson;

  it('names a part all of whose looks are bodies a group, and no other part, and none of the shared pack', () => {
    const part = (looks: string[], pack = 'la1') => ({ name: 'p', pack, looks: looks.map((kind) => ({ kind })), held: [] });
    expect(groupOf(part(['enemy']))).toBe('p');
    expect(groupOf(part(['enemy', 'enemy']))).toBe('p');
    expect(groupOf(part([]))).toBeNull();
    expect(groupOf(part(['enemy', 'prop']))).toBeNull();
    expect(groupOf(part(['prop']))).toBeNull();
    expect(groupOf(part(['enemy'], SHARED))).toBeNull();
    // a look held back is still the part's
    expect(groupOf({ name: 'p', pack: 'la1', looks: [], held: [{ kind: 'enemy' }] })).toBe('p');
  });

  it('keeps a group\'s frames off every sheet of the base and of another group, in one pack.json', () => {
    const groups = Object.entries(json.groups ?? {});
    expect(groups.length).toBeGreaterThan(0);
    for (const [name, g] of groups) {
      expect(g.sheets.length, name).toBeGreaterThan(0);
      for (const i of g.sheets) expect(json.sheets[i]!.group, name).toBe(name);
      expect(g.memoryBytes, name).toBe(g.sheets.reduce((n, i) => n + json.sheets[i]!.width * json.sheets[i]!.height * 4, 0));
      for (const key of framesOfGroup(json, name)) expect(g.parts, key).toContain(key.slice(0, key.indexOf('/')));
    }
    for (const [key, f] of Object.entries(json.frames)) {
      const group = groupOfPart(json, key.slice(0, key.indexOf('/')));
      expect(json.sheets[f.sheet]!.group, key).toBe(group ?? undefined);
    }
    // the whole is still said, for the ledger: the base and the groups together
    expect(json.memoryBytes).toBe(json.sheets.reduce((n, s) => n + s.width * s.height * 4, 0));
  });
});

describe('what a level shows, read from the made data', () => {
  it('reads the elite slots as the rules do, every land and level', () => {
    let rows = 0;
    for (const l of levels) {
      if (!l.code) continue;
      for (const row of l.levels) {
        expect(slotBodies(l.code, row.level), `${l.code}.${row.level}`).toEqual(eliteSlotBodies(l.code, row.level));
        rows += 1;
      }
    }
    expect(rows).toBeGreaterThan(0);
  });

  it('names a level by its land and its number, and the level that follows in the same land alone', () => {
    expect(levelOf(FIRST_LEVEL)).toEqual({ code: LAND, level: 1 });
    expect(levelOf(LAND)).toBeNull();
    expect(levelOf('la1')).toBeNull();
    expect(levelAfter(FIRST_LEVEL)).toBe(LATER_LEVEL);
    const rows = levels.find((l) => l.code === LAND)!.levels;
    const last = rows[rows.length - 1]!.level;
    expect(levelAfter(`${LAND}.${last}`)).toBeNull();
    expect(levelAfter(LAND)).toBeNull();
    expect(needsOf(LAND)).toBeNull();
    expect(needsOf('LA99.1')).toBeNull();
  });

  it('shows a regular from the level that first meets it, a slot\'s body in its slot\'s form, a fight\'s body on its level', () => {
    const first = needsOf(FIRST_LEVEL)!, later = needsOf(LATER_LEVEL)!;
    expect(first).toContainEqual({ look: FIRST, form: 'regular', picture: 1 });
    expect(first.some((n) => n.look === LATER && n.form === 'regular')).toBe(false);
    expect(later).toContainEqual({ look: LATER, form: 'regular', picture: 1 });
    expect(later).toContainEqual({ look: FIRST, form: 'regular', picture: 1 });
    const row = levels.find((l) => l.code === LAND)!.levels.find((l) => l.level === 1)!;
    // every fight of the level whose card the catalogue names is a need of every form
    expect(first.filter((n) => n.form === null).length).toBeGreaterThanOrEqual(row.fights.filter((f) => f.cardName !== undefined).length);
    for (const slot of eliteSlotBodies(LAND, 1).filter((s) => !s.named)) expect(first.some((n) => n.form === 'elite'), slot.name).toBe(true);
  });

  it('needs every fight of every land and level in every form, by its CARD\'s name and the lord by the land\'s: no fight is left to the first sight', () => {
    // the test's own reading of the catalogue: the entry of a land's code and a shown name
    const entry = (code: string, name: string): string | null => {
      for (const group of Object.values(catalogue)) {
        for (const id of group.order) if (group.items[id]!['Land']?.raw === code && group.items[id]!['Shown name']?.raw === name) return id;
      }
      return null;
    };
    let fights = 0, another = 0;
    for (const l of levels) {
      if (!l.code) continue;
      for (const row of l.levels) {
        const needs = needsOf(`${l.code}.${row.level}`)!;
        for (const fight of row.fights) {
          const at = `${l.code}.${row.level}, ${fight.raw}`;
          const name = fight.lord === true ? l.lord?.name : fight.cardName;
          expect(name, at).toBeDefined();
          const id = entry(l.code, name!);
          expect(id, `${at}: the catalogue names ${name}`).not.toBeNull();
          expect(needs, at).toContainEqual({ look: id, form: null, picture: null });
          fights += 1;
          // a fight that says a body beside its card (a stronger form's name) is needed by the card
          if (fight.lord !== true && fight.body !== undefined && fight.body !== fight.cardName) another += 1;
        }
      }
    }
    expect(fights).toBeGreaterThan(0);
    // the clause has seen fights whose body is said another way than the card: the card's name is the one read
    expect(another).toBeGreaterThan(0);
  });

  it('gives a level the groups of its own bodies, and the whole pack where the level or the pack names none', () => {
    const json = land as unknown as PackJson;
    expect(groupsOf(json, FIRST_LEVEL)).toEqual(['first']);
    expect(groupsOf(json, LATER_LEVEL)).toEqual(['first', 'later']);
    expect(groupsOf(json, LAND)).toBeNull();
    expect(groupsOf(shared as unknown as PackJson, FIRST_LEVEL)).toBeNull();
  });

  it('joins the groups of the bodies its caller says the level can show, and takes nothing away by the list', () => {
    const json = land as unknown as PackJson;
    // none and an empty list: the level's own
    expect(groupsOf(json, FIRST_LEVEL, null)).toEqual(['first']);
    expect(groupsOf(json, FIRST_LEVEL, [])).toEqual(['first']);
    // a body the level's own readings do not name stands with the level, in the pack's order of its looks
    expect(groupsOf(json, FIRST_LEVEL, [{ look: LATER, form: 'regular' }])).toEqual(['first', 'later']);
    expect(groupsOf(json, FIRST_LEVEL, [{ look: LATER, form: 'regular', picture: undefined }, { look: FIRST, form: 'regular' }])).toEqual(['first', 'later']);
    // a form the pack names no row of wears the look's regular row (groupOfLine's rule): an event's body, a helper
    expect(groupsOf(json, FIRST_LEVEL, [{ look: LATER, form: 'event' }])).toEqual(['first', 'later']);
    expect(groupOfLine(json, 'enemy', LATER, 'event')).toBe('later');
    // a look the pack does not hold loads nothing: the scene lays its stand-in
    expect(groupsOf(json, FIRST_LEVEL, [{ look: 'enemy_no_such_body', form: 'regular' }])).toEqual(['first']);
    // a list never makes a level lighter than its own readings
    expect(groupsOf(json, LATER_LEVEL, [{ look: FIRST, form: 'regular' }])).toEqual(['first', 'later']);
    // where the level or the pack names none, the pack is whole as before
    expect(groupsOf(json, LAND, [{ look: LATER, form: 'regular' }])).toBeNull();
    expect(groupsOf(shared as unknown as PackJson, FIRST_LEVEL, [{ look: LATER, form: 'regular' }])).toBeNull();
  });

  it('takes the picture a shown body says: its own row where the pack holds one, the first where it holds none', () => {
    const tougher = { ...look(FIRST, 'tough'), picture: 2 };
    const json = {
      ...land, looks: [look(FIRST, 'first'), tougher, look(LATER, 'later')],
      groups: { ...land.groups, tough: { parts: ['tough'], sheets: [3], memoryBytes: BYTES } },
    } as unknown as PackJson;
    // LATER's level is before the tougher tier: the level's own need is the first picture
    expect(groupsOf(json, FIRST_LEVEL)).toEqual(['first']);
    expect(groupsOf(json, FIRST_LEVEL, [{ look: FIRST, form: 'regular', picture: 2 }])).toEqual(['first', 'tough']);
    // absent is the first picture
    expect(groupsOf(json, FIRST_LEVEL, [{ look: FIRST, form: 'regular' }])).toEqual(['first']);
    // a body with no row of the picture said wears its first
    expect(groupsOf(json, FIRST_LEVEL, [{ look: LATER, form: 'regular', picture: 2 }])).toEqual(['first', 'later']);
  });
});

describe('a regular\'s tougher form (the plan\'s tier from the setting tier2_from_level)', () => {
  const from = settingNumber('tier2_from_level');
  const BEFORE = `${LAND}.${from - 1}`, FROM = `${LAND}.${from}`;
  /** The land with a third group: the first body's tougher form, a part of its own whose look names the picture 2. */
  const tough = {
    ...land,
    sheets: [...land.sheets, sheet('land-3.webp', { group: 'first-tougher' })],
    frames: { ...land.frames, 'first-tougher/one': frame(3) },
    looks: [...land.looks, { ...look(FIRST, 'first-tougher'), picture: 2 }],
    groups: { ...land.groups, 'first-tougher': { parts: ['first-tougher'], sheets: [3], memoryBytes: BYTES } },
  } as unknown as PackJson;

  // The lead's ruling of Dec 7, 2026, 9:40 AM MT: the tougher forms arrive ONE ROLE AT A TIME beside plain ones
  // (game-plan/ENEMIES-behaviours.md l.717 to l.719), so a level from the tier on lists BOTH pictures.
  it('names the form in the level\'s list: the picture 1 alone before that level, BOTH pictures of a regular from it on, the first before the tougher', () => {
    const pictures = (level: string): (number | null)[] => needsOf(level)!.filter((n) => n.look === FIRST && n.form === 'regular').map((n) => n.picture);
    expect(pictures(BEFORE)).toEqual([1]);
    expect(pictures(FROM)).toEqual([1, 2]);
  });

  it('names both pictures of EVERY regular of the game\'s own levels from the tier on, and one before it', () => {
    for (const row of levels.find((l) => l.code === LAND)!.levels) {
      const needs = needsOf(`${LAND}.${row.level}`)!.filter((n) => n.form === 'regular');
      for (const look of new Set(needs.map((n) => n.look))) {
        expect(needs.filter((n) => n.look === look).map((n) => n.picture), `${LAND}.${row.level} ${look}`).toEqual(row.level >= from ? [1, 2] : [1]);
      }
    }
  });

  it('loads the plain form\'s group AND the tougher form\'s from that level on, the plain one\'s alone before it and where none is painted', () => {
    expect(groupsOf(tough, BEFORE)).toEqual(['first', 'later']);
    expect(groupsOf(tough, FROM)).toEqual(['first', 'later', 'first-tougher']);
    // none painted: the painter draws the body's first picture, so the level loads it
    expect(groupsOf(land as unknown as PackJson, FROM)).toEqual(['first', 'later']);
  });
});

describe('the game\'s own pack of land 1', () => {
  const file = join(ROOT, 'public/assets/la1/pack.json');
  const json = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as PackJson) : null;

  // The three clauses below ask nothing where the land's pack is not on disk (a land passed by whole). That is so
  // only while the list of the packs does not name the land: a land the list names and the folder lacks is a fault.
  // PICK (src/world/sheets/load.ts l.159, of `PACKS`, "The app's door asks for a pack of this list alone"): `and only
  // there` is asked too, of this land alone: its pack on disk with the list not naming it is a pack no page asks
  // for, and it is called a fault here. No line of the plan says so. To undo: the one expect below asks the first
  // half alone, `if (list.includes('la1')) expect(json).not.toBeNull();`.
  it('lies on disk where the list of the packs names the land, and only there', () => {
    const list = (JSON.parse(readFileSync(join(ROOT, 'src/world/sheets/packs.json'), 'utf8')) as { packs: string[] }).packs;
    expect(json !== null).toBe(list.includes('la1'));
  });

  it('holds every part of bodies as a group, and the floor, the walls and the props in its base', () => {
    if (json === null) return;
    expect(Object.keys(json.groups ?? {}).length).toBeGreaterThan(0);
    for (const l of json.looks) expect(groupOfPart(json, l.part) !== null, l.part).toBe(l.kind === 'enemy');
    const base = json.sheets.filter((s) => s.group === undefined).reduce((n, s) => n + s.width * s.height * 4, 0);
    const groups = Object.values(json.groups ?? {}).reduce((n, g) => n + g.memoryBytes, 0);
    expect(base + groups).toBe(json.memoryBytes);
  });

  it('loads less for every level than the land whole, and the same for a level asked twice', () => {
    if (json === null) return;
    const weigh = (level: string): number => {
      const base = json.sheets.filter((s) => s.group === undefined).reduce((n, s) => n + s.width * s.height * 4, 0);
      return base + groupsOf(json, level)!.reduce((n, g) => n + json.groups![g]!.memoryBytes, 0);
    };
    for (const row of levels.find((l) => l.code === LAND)!.levels) {
      const level = `${LAND}.${row.level}`;
      expect(weigh(level), level).toBeLessThan(json.memoryBytes);
      expect(groupsOf(json, level), level).toEqual(groupsOf(json, level));
    }
  });

  it('finds the group of every line the bodies\' folders name for it: the part its row says', () => {
    if (json === null) return;
    let rows = 0;
    for (const row of PAINTED.filter((p) => p.pack === 'la1' && json.parts[p.part] !== undefined)) {
      for (const form of row.forms) { rows += 1; expect(groupOfLine(json, 'enemy', row.id, form), `${row.id} ${form}`).toBe(groupOfPart(json, row.part)); }
    }
    // a big body's line names no part: its look's own row gives the group, and the group holds that look
    let lines = 0;
    for (const line of bodyLines().filter((l) => l.pack === 'la1' && json.looks.some((k) => k.look === l.look))) {
      lines += 1;
      const group = groupOfLine(json, 'enemy', line.look, line.form);
      expect(group, `${line.look} ${line.form}`).not.toBeNull();
      expect(json.looks.some((k) => k.look === line.look && groupOfPart(json, k.part) === group), line.look).toBe(true);
    }
    // each half asks something: a pack that held no part the rows name, or no look the lines name, would ask nothing
    expect([rows > 0, lines > 0]).toEqual([true, true]);
  });
});

/** The most the table's maker may print here: a megabyte a land, far over its text. A number of this test. */
const MAKER_OUT_MAX_BYTES = 16 * 1024 * 1024;

describe('the table of what each level loads (pipeline/art/LEVELS.tsv)', () => {
  it('is the one the packs on disk and the made data give today', () => {
    const list = (JSON.parse(readFileSync(join(ROOT, 'src/world/sheets/packs.json'), 'utf8')) as { packs: string[] }).packs;
    const packs = list.map((name) => join(ROOT, 'public/assets', name, 'pack.json')).filter((f) => existsSync(f)).map((f) => JSON.parse(readFileSync(f, 'utf8')) as PackJson);
    // with the bodies the scene says a level can show, as the door joins them (levels.mjs, shownOf)
    const shown = shownOf({ sim: { levelBodies }, contract: { buildData, parseLevelId }, kinds: { bodyLook, FURTHER_PICTURE, tougherFromLevel } });
    expect(readFileSync(join(ROOT, LEVELS_FILE), 'utf8'), 'Run: node pipeline/art/dev/levels.mjs --write').toBe(tableOf(packs, levels, groupsOf, shown));
  });

  // FOUND Dec 10, 2026: since the shared pack holds groups (the weapons') and no level of its own, the maker
  // threw at its heaviest-level line and wrote no table. It is run here to its end; it writes nothing without --write.
  it('is made by a maker that runs to its end on the packs on disk: it names the heaviest level of every land and stops at no pack that has groups and no level', () => {
    const out = execFileSync(process.execPath, [join(ROOT, 'pipeline/art/dev/levels.mjs')], { cwd: ROOT, maxBuffer: MAKER_OUT_MAX_BYTES, stdio: ['ignore', 'pipe', 'pipe'] }).toString();
    const list = (JSON.parse(readFileSync(join(ROOT, 'src/world/sheets/packs.json'), 'utf8')) as { packs: string[] }).packs;
    const lands = list.filter((name) => /^la\d+$/.test(name) && existsSync(join(ROOT, 'public/assets', name, 'pack.json')));
    expect(lands.length).toBeGreaterThan(0);
    for (const land of lands) expect(out, land).toMatch(new RegExp(`^levels: ${land}: the heaviest level is ${land.toUpperCase()}\\.\\d+ `, 'm'));
  });

  // The lead's rulings of Dec 7, 2026, 9:40 AM and 3:07 PM MT: on a level of the tougher tier the scene's list
  // says BOTH pictures of a regular, the first then the further; `shownOf` reads the same.
  it('reads the bodies a level can show as the director bears them: a row a body and form, and for a regular of the tougher tier two rows, the first picture then the further', () => {
    const shown = shownOf({ sim: { levelBodies }, contract: { buildData, parseLevelId }, kinds: { bodyLook, FURTHER_PICTURE, tougherFromLevel } });
    const data = buildData();
    const from = tougherFromLevel();
    for (const land of levels) {
      for (const row of land.levels) {
        const level = `${land.code}.${row.level}`;
        const bodies = levelBodies(data, data.level(level as Parameters<typeof data.level>[0]));
        const rows = shown(level) as { look: string; form: string; picture: number | undefined }[];
        const both = (form: string): boolean => form === 'regular' && row.level >= from;
        expect(rows.map((r) => `${r.look} ${r.form} ${r.picture ?? 1}`), level).toEqual(bodies.flatMap((b) => {
          const id = `${bodyLook(b.body).id} ${b.form}`;
          return both(b.form) ? [`${id} 1`, `${id} ${FURTHER_PICTURE}`] : [`${id} 1`];
        }));
        for (const r of rows) if (!both(r.form)) expect(r.picture, `${level} ${r.look} ${r.form}`).toBeUndefined();
      }
    }
  });
});

describe('the loader takes the base and the groups it is asked for', () => {
  it('loads every sheet where no group is asked for, as before the groups', async () => {
    page();
    const pack = await loadPack('la1', '/g/');
    expect(loaded).toEqual(['/g/la1/land-0.webp', '/g/la1/land-1.webp', '/g/la1/land-2.webp']);
    expect([...pack.textures.keys()].sort()).toEqual(['first/one', 'floor/base', 'later/one']);
    pack.release();
    expect(unloaded).toEqual(['/g/la1/land-0.webp', '/g/la1/land-1.webp', '/g/la1/land-2.webp']);
  });

  it('loads the base and one group, adds another, lets one go, and the rest with the pack', async () => {
    page();
    const pack = await loadPack('la1', '/g/', false, () => ['first']);
    expect(loaded).toEqual(['/g/la1/land-0.webp', '/g/la1/land-1.webp']);
    expect([pack.has('first'), pack.has('later')]).toEqual([true, false]);
    expect([...pack.textures.keys()].sort()).toEqual(['first/one', 'floor/base']);
    expect(pack.sheets.length).toBe(2);
    await expect(pack.add('later')).resolves.toBe(true);
    await expect(pack.add('later')).resolves.toBe(true);
    expect(loaded).toEqual(['/g/la1/land-0.webp', '/g/la1/land-1.webp', '/g/la1/land-2.webp']);
    expect(pack.sheets.length).toBe(3);
    for (const s of pack.sheets) expect((s as unknown as { source: Source }).source.autoGarbageCollect).toBe(false);
    pack.drop('first');
    expect(unloaded).toEqual(['/g/la1/land-1.webp']);
    expect([...pack.textures.keys()].sort()).toEqual(['floor/base', 'later/one']);
    expect(pack.sheets.length).toBe(2);
    pack.release();
    expect(unloaded).toEqual(['/g/la1/land-1.webp', '/g/la1/land-0.webp', '/g/la1/land-2.webp']);
    expect(pack.sheets).toEqual([]);
  });

  it('stands without a group whose sheet does not come, and names it', async () => {
    page();
    broken.add('land-2');
    const pack = await loadPack('la1', '/g/', false, () => ['first', 'later']);
    expect([pack.has('first'), pack.has('later')]).toEqual([true, false]);
    expect(pack.failed.length).toBe(1);
    expect(pack.failed[0]).toMatch(/^later: /);
    await expect(pack.add('later')).rejects.toThrow(/did not come/);
    broken.clear();
    await expect(pack.add('later')).resolves.toBe(true);
    pack.release();
  });

  it('fails as a pack where a sheet of the base does not come, and keeps nothing', async () => {
    page();
    broken.add('land-0');
    await expect(loadPack('la1', '/g/', false, () => ['first'])).rejects.toThrow(/did not come/);
    await settle();
    expect(unloaded).toContain('/g/la1/land-1.webp');
  });
});

describe('the door: a level loads its own groups', () => {
  const sheetsOf = (list: readonly unknown[]) => list.map((t) => (t as { source: Source }).source.of);

  it('loads the base and the groups of the level\'s bodies; a body of a later level keeps its stand-in', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    expect(loaded).toEqual(['/d/common/common-0.webp', '/d/la1/land-0.webp', '/d/la1/land-1.webp']);
    expect(sheetsOf(door.sheets(FIRST_LEVEL))).toEqual(['/d/common/common-0.webp', '/d/la1/land-0.webp', '/d/la1/land-1.webp']);
    expect(door.missing(FIRST_LEVEL)).toEqual([]);
    expect(door.faults()).toEqual([]);
    expect(frameInfo('first/one')).not.toBeNull();
    // a frame is known only while its sheet can be drawn
    expect(frameInfo('later/one')).toBeNull();
  });

  it('loads the shared pack WHOLE though it holds groups of weapons: every sheet of it at the first level\'s start, every frame known (the lead\'s ruling of Dec 9, 2026, 3:42 PM MT: "all groups stay held at load as today")', async () => {
    sharedNow = sharedOfWeapons;
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    expect(loaded.filter((src) => src.includes(`/${SHARED}/`))).toEqual(['/d/common/common-0.webp', '/d/common/common-1.webp', '/d/common/common-2.webp']);
    expect(door.missing(FIRST_LEVEL)).toEqual([]);
    expect(door.faults()).toEqual([]);
    for (const name of ['kit/one', 'fx-one/one', 'fx-two/one']) expect(frameInfo(name), name).not.toBeNull();
    // another level of the land lets no sheet of the shared pack go and asks for none anew
    loaded.length = 0;
    await expect(door.enter(LATER_LEVEL)).resolves.toBe(true);
    expect(loaded.filter((src) => src.includes(`/${SHARED}/`))).toEqual([]);
    expect(unloaded.filter((name) => name.includes(SHARED))).toEqual([]);
    for (const name of ['kit/one', 'fx-one/one', 'fx-two/one']) expect(frameInfo(name), name).not.toBeNull();
  });

  it('loads at the level\'s start the group of a body its caller says the level can show, and lets it go at a level entered without it', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await expect(door.enter(FIRST_LEVEL, [{ look: LATER, form: 'event' }])).resolves.toBe(true);
    expect(loaded).toEqual(['/d/common/common-0.webp', '/d/la1/land-0.webp', '/d/la1/land-1.webp', '/d/la1/land-2.webp']);
    expect(frameInfo('later/one')).not.toBeNull();
    expect(door.faults()).toEqual([]);
    // the same level and list again asks for nothing
    const files = [...loaded];
    await expect(door.enter(FIRST_LEVEL, [{ look: LATER, form: 'event' }])).resolves.toBe(true);
    expect(loaded).toEqual(files);
    // the level without the list: its own groups, the other is let go
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    expect(loaded).toEqual(files);
    expect(frameInfo('later/one')).toBeNull();
    expect(frameInfo('first/one')).not.toBeNull();
  });

  it('loads nothing anew for the same level again', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.enter(FIRST_LEVEL);
    const files = [...loaded], asks = [...asked];
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    expect(loaded).toEqual(files);
    expect(asked).toEqual(asks);
    expect(unloaded).toEqual([]);
  });

  it('brings a land that stands to another level: what the level adds is loaded, what it drops is let go, the rest stays', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.enter(FIRST_LEVEL);
    loaded.length = 0;
    await expect(door.enter(LATER_LEVEL)).resolves.toBe(true);
    expect(loaded).toEqual(['/d/la1/land-2.webp']);
    expect(unloaded).toEqual([]);
    expect(lookFor('enemy', LATER, 'regular')).not.toBeNull();
    expect(frameInfo('later/one')).not.toBeNull();
    await expect(door.enter(FIRST_LEVEL)).resolves.toBe(true);
    expect(unloaded).toEqual(['/d/la1/land-2.webp']);
    expect(frameInfo('later/one')).toBeNull();
    expect(lookFor('enemy', FIRST, 'regular')).not.toBeNull();
    expect(sheetsOf(door.sheets(FIRST_LEVEL))).toEqual(['/d/common/common-0.webp', '/d/la1/land-0.webp', '/d/la1/land-1.webp']);
  });

  it('loads the land whole for the land\'s code alone, as before the groups', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await expect(door.enter(LAND)).resolves.toBe(true);
    expect(loaded).toEqual(['/d/common/common-0.webp', '/d/la1/land-0.webp', '/d/la1/land-1.webp', '/d/la1/land-2.webp']);
  });

  it('asks for a body the level\'s list did not name at its first sight, once, and counts it: the stand-in shows for one decode', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.enter(FIRST_LEVEL);
    const before = askedLate().length;
    loaded.length = 0;
    expect(lookFor('enemy', LATER, 'regular')).toBeNull();
    expect(lookFor('enemy', LATER, 'regular')).toBeNull();
    expect(loaded).toEqual(['/d/la1/land-2.webp']);
    expect(askedLate().slice(before)).toEqual(['la1/later']);
    await settle();
    expect(lookFor('enemy', LATER, 'regular')).not.toBeNull();
    expect(sheetsOf(door.sheets(FIRST_LEVEL))).toContain('/d/la1/land-2.webp');
    // a body with no line at all asks for nothing
    expect(lookFor('enemy', 'enemy_of_no_pack', 'regular')).toBeNull();
    expect(loaded).toEqual(['/d/la1/land-2.webp']);
  });

  it('plays a group that does not come on its stand-in and asks again on a slowing clock, never every picture', async () => {
    page();
    broken.add('land-2');
    const before = askedLate().length;
    const door = install('/d/', [SHARED, 'la1']);
    // no failed land: the level starts, the fault is named
    await expect(door.enter(LATER_LEVEL)).resolves.toBe(true);
    expect(door.missing(LATER_LEVEL)).toEqual([]);
    expect(door.faults().some((line) => line.startsWith('la1/later: '))).toBe(true);
    expect(lookFor('enemy', FIRST, 'regular')).not.toBeNull();
    const tries = (): number => loaded.filter((src) => src.endsWith('land-2.webp')).length;
    expect(tries()).toBe(1);
    const see = (times: number): void => { for (let i = 0; i < times; i++) expect(lookFor('enemy', LATER, 'regular')).toBeNull(); };
    see(ASK_AGAIN_AFTER);
    expect(tries()).toBe(1);
    see(1);
    expect(tries()).toBe(2);
    await settle();
    // it failed again: twice as long a wait
    see(2 * ASK_AGAIN_AFTER);
    expect(tries()).toBe(2);
    broken.clear();
    see(1);
    expect(tries()).toBe(3);
    await settle();
    expect(lookFor('enemy', LATER, 'regular')).not.toBeNull();
    // a group the list named is no late asking
    expect(askedLate().length).toBe(before);
  });

  it('fetches the files of the level that follows and decodes nothing; nothing after a land\'s last', async () => {
    page();
    const door = install('/d/', [SHARED, 'la1']);
    await door.enter(FIRST_LEVEL);
    loaded.length = 0; asked.length = 0;
    expect(door.ahead?.(FIRST_LEVEL)).toBeUndefined();
    expect(asked).toEqual(['/d/la1/land-2.webp']);
    expect(loaded).toEqual([]);
    expect(frameInfo('later/one')).toBeNull();
    asked.length = 0;
    const rows = levels.find((l) => l.code === LAND)!.levels;
    const last = rows[rows.length - 1]!.level;
    door.ahead?.(`${LAND}.${last}`);
    door.ahead?.('LA2.1');
    door.ahead?.(LAND);
    expect(asked).toEqual([]);
    // what stands already is not fetched
    await door.enter(LATER_LEVEL);
    asked.length = 0;
    door.ahead?.(FIRST_LEVEL);
    expect(asked).toEqual([]);
  });

  it('under Node asks for nothing', () => {
    const door = install('/d/', [SHARED, 'la1']);
    expect(() => door.ahead?.(FIRST_LEVEL)).not.toThrow();
    expect(lookFor('enemy', LATER, 'regular')).toBeNull();
  });
});
