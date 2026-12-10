// The forms a body is listed in are no wider than the data and the makers of the rules say (the lead's
// ruling of Dec 9, 2026, 3:57 AM MT, (2): "FORMS_OF_KIND narrowed to what the data and the makers say, a
// failing test first ... until the data holds such a table, the forms are read from the rosters and the
// makers, held by a test").
//
// tests/scenes/level/forms-held.test.ts holds the table from the one side: no pair the rules put on the
// field is outside it. This file holds it from the other: no pair stands in it that no rule can put there.
//   - AN ELITE: a Regular is listed as an elite where an elite slot of its land names it and nowhere else
//     (the director's eliteSlots, over every level of the land); and at a level, where that level's own slot
//     names it and nowhere else.
//   - A FORM NO LINE WRITES: the files of src/sim are read; a form whose word stands in no line of them
//     but where it is read (compared) or typed is one no maker writes, and no body is listed in it.
//   - A PART: every part of a boss is made by addPart (src/sim/boss/role.ts). The files of the roles are
//     read: a role whose file never calls it bears no part; where it calls it, the first seam the making
//     function asks is the gate, and the part is borne in the lands whose file of that role gives that
//     seam. A call with no seam before it is borne in every land. Where the call stands under an `if` on a
//     field of the seam's answer (src/sim/boss/skylord.ts l.1275, `landed?.target`), the land's seam must
//     also write that field: the seam `landed` of src/sim/boss/skylord-la7.ts l.157 answers no target, and
//     the Skylord of land 7 bears no part.
//   - A PART OF AN ELITE'S OWN (rows O2272, O2273; Rule 24, my own pick of Dec 9, 2026): the other hand that
//     makes a part is the elites' plant (src/sim/enemies/elites/play.ts, plant: a card with a `prop`; the
//     part carries its holder's body). The cards are asked by code (eliteCards, plain and veteran), not read
//     by text. In EVERY land the list is exactly the two: a boss or a lord a maker bears a part for, a body
//     a card of its own plants one for, and no other.
//   - THE LEAD'S CONDITION (his mail of Dec 9, 2026, 5:46 AM MT): the test "fails the day a maker writes
//     child or a new caller of addPart stands in land 1, so that the list widens before a body can go
//     unpainted": a form a line writes that no body is listed in is named, and so is a boss of the first
//     land a maker bears a part for that the list lacks.
// The reading of the files is the test's own aid and errs to the wide side: a line it cannot place counts
// as a maker. The red controls stand at the foot.
//
// No number of the game is typed here: the lands, the levels, the bodies, the roles and the forms are read
// from the data, the rules and the files.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { catalogue, levels } from '../../../src/data/index';
import { buildData, levelId } from '../../../src/sim/contract/index';
import { eliteSlots } from '../../../src/sim/director/index';
import { eliteCards } from '../../../src/sim/enemies/elites/cards';
import { ENEMY_FORMS, landBodies } from '../../../src/scenes/level/kinds';
import { FIRST_LAND } from '../../../src/scenes/level/lands';
import { casesOf } from '../../../src/scenes/level/table';

const SIM = 'src/sim';
const BOSS = `${SIM}/boss`;
const LORDS = `${BOSS}/lords`;
const ELITE = 'elite';
const PART = 'part';
const BODY = 'enemy';

const data = buildData();

/** The lands of the data, each with its code. */
const LANDS = levels.map((land) => {
  if (!land.code) throw new Error(`The land ${land.number} of the data has no code`);
  return { code: land.code, number: land.number, levels: land.levels };
});

/** A file's text with its comments taken out. */
function code(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');
}

/** Every .ts file under a folder, by its path. */
function filesUnder(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) out.push(...filesUnder(path));
    else if (entry.name.endsWith('.ts')) out.push(path);
  }
  return out;
}

/**
 * True where a text writes the form: its word stands quoted in a line that neither compares with it
 * (`=== 'x'`, `!== 'x'`) nor is the type of the forms (a union: `| 'x'`).
 */
function writes(text: string, form: string): boolean {
  const word = `'${form}'`;
  for (const line of code(text).split('\n')) {
    let at = line.indexOf(word);
    while (at >= 0) {
      const before = line.slice(0, at).trimEnd();
      if (!before.endsWith('===') && !before.endsWith('!==') && !before.endsWith('|') && !line.slice(at + word.length).trimStart().startsWith('|')) return true;
      at = line.indexOf(word, at + word.length);
    }
  }
  return false;
}

const simFiles = filesUnder(SIM).map((path) => readFileSync(path, 'utf8'));
const written = (form: string): boolean => simFiles.some((text) => writes(text, form));

/** The seams a role's file asks to make a part, one a call of addPart: null where the call asks none before it. */
function partGates(text: string): (string | null)[] {
  const lines = code(text).split('\n');
  const gates: (string | null)[] = [];
  lines.forEach((line, at) => {
    if (!/\baddPart\(/.test(line) || /^\s*(import|export function)\b/.test(line)) return;
    let from = at;
    while (from > 0 && !/^\s*(export )?function \w+\(/.test(lines[from]!)) from -= 1;
    const before = lines.slice(from, at + 1).join('\n');
    const asked = /seams(?:For\(state\))?\?\.(\w+)\?\.\(/.exec(before);
    if (!asked) return void gates.push(null);
    // The name the seam's answer is kept under, and the field of it an `if` before the call asks.
    const kept = new RegExp(`(?:const|let) (\\w+) = [^\\n]*\\?\\.${asked[1]}\\?\\.\\(`).exec(before);
    const field = kept ? new RegExp(`if \\(${kept[1]}\\?\\.(\\w+)\\)`).exec(before.slice(kept.index)) : null;
    gates.push(field ? `${asked[1]}.${field[1]}` : asked[1]!);
  });
  return gates;
}

/** True where a land's file of a role gives a seam of that name and, for a gate `seam.field`, writes that field in it. */
function givesSeam(text: string, gate: string): boolean {
  const [seam, field] = gate.split('.');
  const lines = code(text).split('\n');
  const head = lines.findIndex((line) => new RegExp(`^\\s+${seam}\\(`).test(line));
  if (head < 0) return false;
  if (field === undefined) return true;
  const indent = /^\s*/.exec(lines[head]!)![0];
  const end = lines.findIndex((line, at) => at > head && line.startsWith(`${indent}}`));
  return new RegExp(`\\b${field}:`).test(lines.slice(head, end < 0 ? undefined : end).join('\n'));
}

/** True where a maker of the rules bears a part for a body of this kind and role in the land of this number. */
function bearsPart(kindAndRole: string, landNumber: number): boolean {
  const [kind, role] = kindAndRole.split(':').map((word) => word.trim());
  if (role === undefined || role === '') {
    // A lord: its own folder, every file.
    expect(kind).toBe('Lord');
    return filesUnder(LORDS).some((path) => partGates(readFileSync(path, 'utf8')).length > 0);
  }
  const file = `${BOSS}/${role.toLowerCase()}.ts`;
  expect(existsSync(file), file).toBe(true);
  const gates = partGates(readFileSync(file, 'utf8'));
  if (gates.length === 0) return false;
  if (gates.some((gate) => gate === null)) return true;
  const landFile = `${BOSS}/${role.toLowerCase()}-la${landNumber}.ts`;
  if (!existsSync(landFile)) return false;
  const text = readFileSync(landFile, 'utf8');
  return gates.some((gate) => givesSeam(text, gate!));
}

/** The bosses and lords of a land's bestiary that a maker bears a part for. */
function partBearers(code: string, landNumber: number): string[] {
  const out: string[] = [];
  for (const [name, group] of Object.entries(catalogue)) {
    if (!name.startsWith('Bestiary / ')) continue;
    for (const id of group.order) {
      const item = group.items[id]!;
      const kindAndRole = item['Kind and role']?.raw ?? '';
      if (item['Land']?.raw !== code || !/^(Boss|Lord)\b/.test(kindAndRole)) continue;
      if (bearsPart(kindAndRole, landNumber)) out.push(id);
    }
  }
  return out.sort();
}

/**
 * The elites a card of whose own plants a thing, by the name the cards know them by, plain and veteran (the
 * cards are built with times as they stand: a time is not asked here).
 */
const PLANTERS = new Set([false, true].flatMap((veteran) => eliteCards((s) => s, 0, veteran).filter((card) => card.prop !== null).map((card) => card.elite)));

/** The bodies of a land's bestiary that a card of their own plants a part for. */
function partPlanters(code: string): string[] {
  const out: string[] = [];
  for (const [name, group] of Object.entries(catalogue)) {
    if (!name.startsWith('Bestiary / ')) continue;
    for (const id of group.order) {
      const item = group.items[id]!;
      if (item['Land']?.raw === code && PLANTERS.has(item['Shown name']?.raw ?? '')) out.push(id);
    }
  }
  return out.sort();
}

const listedAs = (code: string, form: string): string[] => landBodies(code).filter((body) => (body.forms as readonly string[]).includes(form)).map((body) => body.id).sort();

describe('the forms a body is listed in are no wider than the data and the makers say', () => {
  it('a Regular is listed as an elite where an elite slot of its land names it, and nowhere else', () => {
    expect(LANDS.length).toBeGreaterThan(0);
    for (const land of LANDS) {
      const slotted = new Set<string>();
      for (const row of land.levels) {
        for (const slot of eliteSlots(data, data.level(levelId({ land: land.number, level: row.level })))) if (slot.form === ELITE) slotted.add(slot.body);
      }
      expect(slotted.size, land.code).toBeGreaterThan(0);
      expect(listedAs(land.code, ELITE), land.code).toEqual([...slotted].sort());
    }
  });

  it('at a level, a body is asked as an elite where that level\'s own slot names it, and nowhere else', () => {
    for (const land of LANDS) {
      for (const row of land.levels) {
        const id = levelId({ land: land.number, level: row.level });
        const slotted = [...new Set(eliteSlots(data, data.level(id)).filter((slot) => slot.form === ELITE).map((slot) => String(slot.body)))].sort();
        const asked = casesOf(BODY, String(id)).filter(([, form]) => form === ELITE).map(([look]) => look).sort();
        expect(asked, String(id)).toEqual(slotted);
      }
    }
  });

  it('no body is listed in a form that no line of the rules writes', () => {
    const unwritten = ENEMY_FORMS.filter((form) => !written(form));
    const listed = landBodies().flatMap((body) => body.forms.filter((form) => unwritten.includes(form)).map((form) => `${body.id} as ${form}`));
    expect(listed, `listed in a form no line of ${SIM} writes (${unwritten.join(', ')})`).toEqual([]);
  });

  // The lead's condition of Dec 9, 2026, 5:46 AM MT: "it fails the day a maker writes child ... so that the
  // list widens before a body can go unpainted".
  it('every form a line of the rules writes is one some body is listed in', () => {
    const listed = new Set<string>(landBodies().flatMap((body) => body.forms));
    const lacking = ENEMY_FORMS.filter((form) => written(form) && !listed.has(form));
    expect(lacking, `written by a line of ${SIM} and listed for no body`).toEqual([]);
  });

  it('in every land a body is listed with a part where a maker bears one or a card of its own plants one, and nowhere else', () => {
    const borne = Object.fromEntries(LANDS.map((land) => [land.code, [...new Set([...partBearers(land.code, land.number), ...partPlanters(land.code)])].sort()]));
    const listed = Object.fromEntries(LANDS.map((land) => [land.code, listedAs(land.code, PART)]));
    expect(listed).toEqual(borne);
    // The reading is no empty one: the first land has a bearer, a card plants a thing, and its planter is a body of some land.
    expect(borne[FIRST_LAND]!.length, FIRST_LAND).toBeGreaterThan(0);
    expect(PLANTERS.size).toBeGreaterThan(0);
    expect(LANDS.flatMap((land) => partPlanters(land.code)).length).toBeGreaterThan(0);
  });
});

describe('the red controls of the reading of the files', () => {
  it('a line that makes a body in a form writes it; a line that compares with it or types it does not', () => {
    const form = ENEMY_FORMS[ENEMY_FORMS.length - 1]!;
    expect(writes(`const e = spawn({ body, form: '${form}', pos });`, form)).toBe(true);
    expect(writes(`return parent ? 'x' : '${form}';`, form)).toBe(true);
    expect(writes(`if (e.form === '${form}' || e.form !== '${form}') return;`, form)).toBe(false);
    expect(writes(`export type F = 'x' | '${form}';\nexport type G = '${form}' | 'x';`, form)).toBe(false);
    expect(writes(`// form: '${form}'\n/* form: '${form}' */`, form)).toBe(false);
  });

  it('every form but the unwritten is found written, and a word that is no form is not', () => {
    expect(ENEMY_FORMS.some((form) => written(form))).toBe(true);
    expect(written('no form of the rules')).toBe(false);
  });

  it('a call of addPart is found with the first seam its function asks and the field of the answer it stands under; a call with none is borne everywhere', () => {
    const gated = 'function tend() {\n  const asked = seams?.first?.(state);\n  const fall = seams?.second?.(state);\n  part = addPart(state, ctx, body);\n}';
    expect(partGates(gated)).toEqual(['first']);
    expect(partGates('function a() {\n  const s = seamsFor(state)?.one?.(state);\n}\nfunction b() {\n  addPart(state);\n}')).toEqual([null]);
    expect(partGates("import { addPart } from './role';\n// addPart(state)\nexport function addPart(state) {}")).toEqual([]);
    expect(givesSeam('    return {\n      first(_state, ctx) {\n', 'first')).toBe(true);
    expect(givesSeam('    return {\n      // first(_state, ctx) {\n      other() {}\n', 'first')).toBe(false);
    const under = 'function fall() {\n  const landed = seamsFor(state)?.landed?.(state) ?? null;\n  if (landed?.target) {\n    addPart(state);\n  }\n}';
    expect(partGates(under)).toEqual(['landed.target']);
    expect(givesSeam('      landed(state) {\n        return { target: { radiusL: 1 } };\n      },\n', 'landed.target')).toBe(true);
    expect(givesSeam('      landed(state) {\n        return { lifeS: 0 };\n      },\n      other() {\n        return { target: 1 };\n      },\n', 'landed.target')).toBe(false);
  });
});
