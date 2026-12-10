// The parts register against THE ONE RULE (npm run parts; the lead's mail of Dec 6, 2026, 1:13 AM MT, YES on
// the mapper's pick of 1:12 AM). A part is `built` when three legs hold:
//   THE FILE: every frame the game's own table names for THAT part stands in a pack (or as a single file) the
//     game loads;
//   THE PAINTER: the game's painter is named from that pack for the part's own look; a painter named for every
//     look counts only the looks its own table lists;
//   THE STAND-IN: nothing is left of the part for its stand-in: no frame it asks is lacking, and it lays a
//     picture of the pack. PICK (the mapper's, said in the hand-in): a line of a stand-in LIST is a part of its
//     own (the kinds scene_stand_in and screen_stand_in), stands a stand-in while it stands in its list, and is
//     moved by no pack; a plan's part is not held back by it, as a body, an attack and a ground are not.
// THE ICONS' MAP (the lead's ruling of Dec 6, 2026, 4:23 AM MT, on the mapper's pick G: "build G (parts/ICONS.json,
// a pick by name a line, held by a test)"): the kit's list names the icons of eight classes one by one and the
// kit's register names its rows otherwise, so no rule of words joins them. parts/ICONS.json joins them, one line
// an icon: the row of the register that draws it, or none. Each line is a PICK of the mapper's, by name. Such an
// icon is built when its row's picture is in the site; a row the register draws by code builds it only when the
// row is judged final (FINAL_STATUSES).
// A kind enters by ONE LINE of RULED (pipeline/parts.mjs) that names its table; an icon's picture builds the
// icon alone (never the weapon, the relic or the effect of the same id). Every kind with no line is said in the
// count's printed head, by name and number, so that no reader takes a silent kind for built.
// THE WEAPONS (the lead's word of Dec 9, 2026, 2:26 PM MT, on the ask of the look sample's keeper: "the kind
// weapon has no picture of its own and is built when its effect and its icon are built"): a weapon is built by
// the two lines of this register that are its effect on the field and its icon, each by its own rule, and by
// neither alone. THE EVOLVED FORMS AND THE FUSIONS (the lead's word of Dec 9, 2026, 3:05 PM MT, on the mapper's
// ask: "the same rule for evolved_form and fusion: no picture of its own, built when the rule of its effect and the
// rule of its icon both say built, neither alone"): each by the same two lines under its own id, its icon in the
// class of the kit that holds that kind's icons. The relics have no such word and stay with no rule.
// Everything is read from the game's own code and the committed packs, never typed. A state moves by
// `npm run parts -- --state` alone; this file says the line.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as script from '../../pipeline/parts.mjs';
import type { WorldItem, WorldPainter } from '../../src/contracts/world';
import { ITEM_IDS, composedPicture, itemAddress, itemOf } from '../../src/ui/item-art';
import { COMMITTED, lay, rowOf } from '../../src/ui/kit-register';
import { installEffects } from '../../src/world/effects/index';
import * as weaponWords from '../../src/world/effects/weapons';
import { SHARED } from '../../src/world/index';
import { MOUNT, PACK as RIDER_PACK, installRider } from '../../src/world/rider/index';
import RIG from '../../src/world/rider/rig.json';

// The script is plain .mjs: its shapes are read here as they come.
const { FINAL_STATUSES, ICONS_BUILT, ICONS_FILE, KINDS, REGISTER_FILE, PACKS_DIR, RULED, WAITS, iconNames, notRuled, readSources, stateCommand, waiting } = script as any;

const root = join(import.meta.dirname, '..', '..');
type Part = { id: string; kind: string; state: string; gone?: true };
const register = JSON.parse(readFileSync(join(root, REGISTER_FILE), 'utf8')) as { parts: Part[] };
const live = register.parts.filter((p) => !p.gone);

/** The frames of a committed pack by its own file; none where the pack is not there. */
type Frame = { wL: number; hL: number; ax: number; ay: number };
function framesOf(pack: string): Record<string, Frame> {
  const file = join(root, PACKS_DIR, pack, 'pack.json');
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')).frames ?? {}) : {};
}

/** The lines the painters name when the door calls them, over a book that answers from the committed pack and keeps what it was asked. */
type Line = { pack: string; kind: string; look: string; form: string; painter: WorldPainter };
const ANY = '*';
const asked = new Set<string>();
const frames = framesOf(SHARED);
const book = (name: string): Frame | null => { asked.add(name); const f = frames[name]; return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null; };
const lines: Line[] = [];
const door = { paint: (pack: string, kind: string, look: string, form: string, painter: WorldPainter): void => { lines.push({ pack, kind, look, form, painter }); }, frameInfo: book, ANY };
installEffects(door as never);
installRider(door as never);

/** Every word a look's shapes can be told by: the exported lower-case words of the weapons' own file, none typed here (as tests/world/effects/held-by.test.ts reads them). */
const WORDS = (Object.values(weaponWords) as unknown[]).filter((v): v is string => typeof v === 'string' && /^[a-z]+$/.test(v));

/** What a line asks of the pack and lays from it, painted on every shape the rules lay, in every form, at moments of its life. */
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'shape', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: 'base', t: 0, value: 0, flags: 0, ...over } as WorldItem);
function painted(line: Line): { asked: string[]; laid: string[] } {
  asked.clear();
  const laid = new Set<string>();
  const sink = { add: (): void => undefined, picture: (f: string): void => { laid.add(f); }, shapeOf: (f: string): void => { laid.add(f); } };
  // a shape says no word and lives, or says a word of the rules (`what`), of the scene (`state`), or one of each:
  // every word the weapons' own file exports, so that a look told by a word is seen as its painter lays it
  // PICK (the mapper's, on the effects' painter's ask of Dec 10, 2026, 7:06 AM MT; the rule's third leg above, "it lays
  // a picture of the pack"): every pair of a word and a state is said, since a look may tell a shape by both, and a
  // told shape is laid at three moments, not six, the pictures a word picks not being a matter of the clock.
  const whats: (string | undefined)[] = [undefined, ...WORDS];
  const states = ['live', ...WORDS];
  for (const form of ['base', 'evolved', 'fusion']) {
    for (const shape of ['circle', 'capsule', 'sector', 'ring', 'box']) {
      for (const what of whats) {
        for (const state of states) {
          // every moment where the shape says no word and lives, as before; three moments of each telling
          for (const now of what === undefined && state === 'live' ? [0, 2, 4, 8, 15, 30] : [0, 4, 15]) {
            const said = what === undefined ? {} : { what };
            line.painter(item({ kind: line.kind as never, look: line.look === ANY ? '' : line.look, form, shape, x2: 3, size: 1, arc: 1, state, stateSince: 0, until: 9, ...said } as never), { now, ...sink } as never);
          }
        }
      }
    }
  }
  return { asked: [...asked], laid: [...laid] };
}

type Says = { built: boolean; why: string };
const no = (why: string): Says => ({ built: false, why });
const yes: Says = { built: true, why: '' };

/** The file and the stand-in legs of a line of the shared pack: every frame it asks stands in the pack, and it lays a picture of the pack. */
function ofThePack(line: Line, part?: string): Says {
  if (line.pack !== SHARED) return no(`its painter is named for the pack ${line.pack}, not the pack every land loads (${SHARED})`);
  const { asked: names, laid } = painted(line);
  const lacking = names.filter((n) => !(n in frames));
  if (lacking.length) return no(`the pack ${SHARED} lacks ${lacking.length} frames its painter asks (first: ${lacking[0]})`);
  const mine = part === undefined ? laid : laid.filter((n) => n.startsWith(`${part}/`));
  if (!mine.length) return no(`its painter lays no picture${part === undefined ? '' : ` of the part ${part}`} from the pack ${SHARED}`);
  return yes;
}

/** A mount: the rider's painter names one mount (MOUNT) and its table (rig.json) the keys of its horse, mane and tail. */
function mount(id: string): Says {
  const line = lines.find((l) => l.kind === 'rider');
  if (!line) return no('no painter is named for the kind rider');
  if (line.pack !== RIDER_PACK) return no(`the rider's painter is named for ${line.pack}, its own file says ${RIDER_PACK}`);
  // a painter named for every look counts only the looks its own table lists: the one mount of src/world/rider/index.ts
  if (id.replace(/_/g, '-') !== MOUNT) return no(`the rider's painter names the mount ${MOUNT} alone (src/world/rider/index.ts, MOUNT)`);
  const keys = [...[...RIG.gallop, ...RIG.halt, ...RIG.rear].map((k) => `${MOUNT}/horse-${k}`), ...[...RIG.mane, ...RIG.tail].map((k) => `${MOUNT}/${k}`)];
  const lacking = keys.filter((n) => !(n in frames));
  if (lacking.length) return no(`the pack ${SHARED} lacks ${lacking.length} keys of src/world/rider/rig.json (first: ${lacking[0]})`);
  return ofThePack(line, MOUNT);
}

/** A weapon's effect on the field: a line of the weapons' table (shapeLines) under the form's own id. */
function weaponEffect(id: string): Says {
  const line = lines.find((l) => l.kind === 'shape' && l.look === id);
  if (!line) return no('the weapons\' table lists no line of this id (src/world/effects/weapons.ts, shapeLines)');
  return ofThePack(line);
}

/** A piece of the interface kit: its row of the committed register, laid painted, its file in the site. */
const BOX = { x: 0, y: 0, width: 100, height: 100 };
function kitRow(part: string): Says {
  const piece = { part, pt: 1 };
  if (rowOf(COMMITTED, piece as never) === null) return no('the committed register of the kit holds no row of it (public/assets/ui/kit/register.json)');
  const laid = lay(COMMITTED, piece as never, BOX as never) as { kind: string; address?: string };
  if (laid.kind === 'stand_in') return no('the kit lays it as its stand-in (src/ui/kit-register.ts, lay)');
  if (!laid.address || !existsSync(join(root, 'public', laid.address))) return no(`its picture ${laid.address ?? ''} is not in the site`);
  // every state its own row names is a picture too: the table's frames for THAT part
  for (const state of Object.keys((rowOf(COMMITTED, piece as never)!.row as { states?: Record<string, string> }).states ?? {})) {
    const other = lay(COMMITTED, { ...piece, state } as never, BOX as never) as { kind: string; address?: string };
    if (other.kind === 'stand_in') return no(`the kit lays its state ${state} as the stand-in`);
    if (!other.address || !existsSync(join(root, 'public', other.address))) return no(`the picture of its state ${state} (${other.address ?? ''}) is not in the site`);
  }
  return yes;
}

/** The icons' map as committed: a line an icon, `icon` the id, `is` the kit's own words for it, `row` the register's row or null, `pick` why. */
type IconLine = { icon: string; is: string; row: string | null; pick: string };
const iconsFile = ICONS_FILE ? join(root, ICONS_FILE) : '';
const iconList = (iconsFile && existsSync(iconsFile) ? JSON.parse(readFileSync(iconsFile, 'utf8')).icons : []) as IconLine[];
const iconLines = new Map(iconList.map((l) => [l.icon, l]));

/** An icon, by its class (the first word of its id): an item's single picture, a row of the kit's register by the class's rule, or the row its line of the icons' map names. */
const iconLine = (RULED ?? []).find((r: { kind: string }) => r.kind === 'icon') as { classes?: Record<string, string> } | undefined;
function icon(id: string): Says {
  const dot = id.indexOf('.');
  const [cls, name] = [id.slice(0, dot), id.slice(dot + 1)];
  const how = iconLine?.classes?.[cls];
  if (how === undefined) return no(`no line rules the icons of the class ${cls}`);
  if (how === 'item') {
    if (!ITEM_IDS.has(name)) return no('the items\' table names no picture of it (src/ui/item-art.ts, ITEM_IDS)');
    if (itemOf(composedPicture(name)) !== name) return no('the composer does not answer its picture with the item');
    if (!existsSync(join(root, 'public', itemAddress(name)))) return no(`its picture ${itemAddress(name)} is not in the site`);
    return yes;
  }
  if (how === 'map') {
    const line = iconLines.get(id);
    if (!line) return no(`${ICONS_FILE} holds no line of it`);
    if (line.row === null) return no(`${ICONS_FILE} names no row of the kit that draws it`);
    const drawn = (COMMITTED as { by_code?: Record<string, { status?: string }> }).by_code?.[line.row];
    if (drawn !== undefined && COMMITTED.parts[line.row] === undefined) {
      const status = drawn.status ?? 'no status';
      return (FINAL_STATUSES as string[]).includes(status) ? yes : no(`its row ${line.row} is drawn by code and is not judged final (${status})`);
    }
    return kitRow(line.row);
  }
  // a class of the kit: `<the register's head><the icon's name, less the class's own head>`
  const [head, less] = how.split('|');
  return kitRow(`${head}${less && name.startsWith(less) ? name.slice(less.length) : name}`);
}

/** The class of the icons that holds a weapon's own: the first word of the icon's id, read from the register beside the data's weapons, never typed. */
const weaponIds = new Set(live.filter((p) => p.kind === 'weapon').map((p) => p.id));
const weaponIconClasses = [...new Set(live.filter((p) => p.kind === 'icon' && weaponIds.has(p.id.slice(p.id.indexOf('.') + 1))).map((p) => p.id.slice(0, p.id.indexOf('.'))))];
const iconOfWeapon = (id: string): string => `${weaponIconClasses[0] ?? 'no_class'}.${id}`;

/** A weapon: no picture of its own. Built when its effect on the field and its icon are, each by its own rule. */
function weapon(id: string): Says {
  const effect = weaponEffect(id);
  if (!effect.built) return no(`its effect on the field is not built (weapon_effect:${id}: ${effect.why})`);
  const picture = icon(iconOfWeapon(id));
  if (!picture.built) return no(`its icon is not built (icon:${iconOfWeapon(id)}: ${picture.why})`);
  return yes;
}

/**
 * The two other kinds of a weapon's form, by the same rule as the weapon: no picture of its own. The class of the
 * icons that holds a kind's own is read from the register beside the data's ids of that kind, never typed.
 */
const FORM_KINDS = ['evolved_form', 'fusion'];
const iconClassesOf = (kind: string): string[] => {
  const ids = new Set(live.filter((p) => p.kind === kind).map((p) => p.id));
  return [...new Set(live.filter((p) => p.kind === 'icon' && ids.has(p.id.slice(p.id.indexOf('.') + 1))).map((p) => p.id.slice(0, p.id.indexOf('.'))))];
};
const formClasses = new Map(FORM_KINDS.map((kind) => [kind, iconClassesOf(kind)]));
const iconOfForm = (kind: string, id: string): string => `${formClasses.get(kind)?.[0] ?? 'no_class'}.${id}`;
const formOf = (kind: string) => (id: string): Says => {
  const effect = weaponEffect(id);
  if (!effect.built) return no(`its effect on the field is not built (weapon_effect:${id}: ${effect.why})`);
  const picture = icon(iconOfForm(kind, id));
  if (!picture.built) return no(`its icon is not built (icon:${iconOfForm(kind, id)}: ${picture.why})`);
  return yes;
};

const RULES: Record<string, (id: string) => Says> = { mount, weapon_effect: weaponEffect, kit_piece: kitRow, icon, weapon, evolved_form: formOf('evolved_form'), fusion: formOf('fusion') };
const mine = live.filter((p) => p.kind in RULES);
const says = new Map(mine.map((p) => [`${p.kind}:${p.id}`, RULES[p.kind]!(p.id)]));

describe('the parts register and the one rule', () => {
  it('the probe lays every shape with every word a look\'s shapes are told by, as the rules\' word and as the scene\'s state, each read from the weapons\' own file', () => {
    // a look whose shapes are told apart by a word lays nothing for a shape that says none (the two rings of one
    // look on the same steps): a probe that says no word sees no picture of it and holds a painted look a stand-in
    expect(WORDS.length, 'src/world/effects/weapons.ts exports the words its shapes are told by').toBeGreaterThan(0);
    const told: WorldPainter = (it, sink) => {
      const said = it as unknown as { what?: string; state?: string };
      const put = (sink as unknown as { picture: (frame: string) => void }).picture;
      if (said.what !== undefined) put(`what/${said.what}`);
      if (said.state !== undefined) put(`state/${said.state}`);
      if (said.what !== undefined && said.state !== undefined) put(`both/${said.what}/${said.state}`);
    };
    const { laid } = painted({ pack: SHARED, kind: 'shape', look: 'the probe\'s own', form: ANY, painter: told });
    const lacking = WORDS.flatMap((w) => [`what/${w}`, `state/${w}`, ...WORDS.map((s) => `both/${w}/${s}`)]).filter((f) => !laid.includes(f));
    expect(lacking, `the probe never says ${lacking.length} of the words (first: ${lacking[0]})`).toEqual([]);
    // and still the shape that says no word, in the state every shape lives in
    expect(laid).toContain('state/live');
    expect(laid.some((f) => f.startsWith('what/') && !WORDS.includes(f.slice(5))), 'the probe says no word that the weapons\' file does not export').toBe(false);
  });

  it('a kind enters by one line that names its table, and each kind this file rules has its line', () => {
    expect(Array.isArray(RULED), 'pipeline/parts.mjs exports RULED').toBe(true);
    const on = new Set((KINDS as { kind: string; on: boolean }[]).filter((k) => k.on).map((k) => k.kind));
    const kinds = (RULED as { kind: string; table: string; test: string }[]).map((r) => r.kind);
    expect(new Set(kinds).size).toBe(kinds.length);
    for (const r of RULED as { kind: string; table: string; test: string }[]) {
      expect(on.has(r.kind), `${r.kind} is a kind of the register`).toBe(true);
      expect(r.table.length, `${r.kind} names its table`).toBeGreaterThan(0);
      expect(existsSync(join(root, r.test)), `${r.kind}: its test ${r.test} is there`).toBe(true);
    }
    for (const kind of Object.keys(RULES)) expect(kinds, `the kind ${kind} has its line`).toContain(kind);
  });

  it('counts no part a stand-in that the rule holds built', () => {
    const owed = mine.filter((p) => p.state === 'stand-in' && says.get(`${p.kind}:${p.id}`)!.built).map((p) => `${p.kind}:${p.id}`);
    expect(owed, `${owed.length} built by the rule and counted a stand-in. Run: ${stateCommand(owed)}`).toEqual([]);
  });

  it('counts no part built that the rule does not hold', () => {
    const wrong = mine.filter((p) => p.state === 'built' && !says.get(`${p.kind}:${p.id}`)!.built).map((p) => `${p.kind}:${p.id} (${says.get(`${p.kind}:${p.id}`)!.why})`);
    expect(wrong, `counted built against the rule. Run: ${stateCommand(wrong.map((w) => w.split(' ')[0]), 'stand-in')}`).toEqual([]);
  });

  it('an icon\'s picture builds the icon alone: no relic is built by it, and no weapon, evolved form or fusion without its effect on the field', () => {
    const items = live.filter((p) => p.kind === 'relic');
    expect(items.length).toBeGreaterThan(0);
    expect(items.filter((p) => p.state === 'built').map((p) => `${p.kind}:${p.id}`)).toEqual([]);
    expect(Object.keys(RULES)).not.toContain('relic');
    expect((notRuled(register) as { kind: string }[]).map((s) => s.kind)).toContain('relic');
    // an evolved form or a fusion whose icon is in the site and whose effect is not built is not built, and says which leg lacks
    for (const kind of FORM_KINDS) {
      for (const p of live.filter((f) => f.kind === kind && icon(iconOfForm(kind, f.id)).built && !weaponEffect(f.id).built)) {
        expect(RULES[kind]!(p.id).built, `${kind}:${p.id}`).toBe(false);
        expect(RULES[kind]!(p.id).why, `${kind}:${p.id}`).toContain(`weapon_effect:${p.id}`);
        expect(p.state, `${kind}:${p.id}`).toBe('stand-in');
      }
    }
    // a weapon whose icon is in the site and whose effect is not built is no built weapon, and says which leg lacks
    const weapons = live.filter((p) => p.kind === 'weapon');
    for (const p of weapons.filter((w) => icon(iconOfWeapon(w.id)).built && !weaponEffect(w.id).built)) {
      expect(weapon(p.id).built, p.id).toBe(false);
      expect(weapon(p.id).why, p.id).toContain(`weapon_effect:${p.id}`);
      expect(p.state, p.id).toBe('stand-in');
    }
  });

  // The lead's word of Dec 9, 2026, 2:26 PM MT: "the kind weapon has no picture of its own and is built when its
  // effect and its icon are built; a line of RULED in pipeline/parts.mjs with its test".
  it('a weapon has no picture of its own: it is built when its effect on the field and its icon are built, and by neither alone', () => {
    const line = (RULED as { kind: string; table: string; test: string }[]).find((r) => r.kind === 'weapon');
    expect(line, 'RULED of pipeline/parts.mjs has a line of the kind weapon').toBeDefined();
    expect(line!.table).toContain('no picture of its own');
    expect(line!.table).toContain('weapon_effect');
    expect(line!.table).toContain('icon');
    expect((notRuled(register) as { kind: string }[]).map((s) => s.kind)).not.toContain('weapon');
    // the weapons' icons stand in one class of the kit, and each weapon has its effect and its icon as lines of the register
    expect(weaponIconClasses.length, `the icons of the weapons stand in one class (${weaponIconClasses.join(', ')})`).toBe(1);
    const weapons = live.filter((p) => p.kind === 'weapon');
    expect(weapons.length).toBeGreaterThan(0);
    const stateOf = new Map(live.map((p) => [`${p.kind}:${p.id}`, p.state]));
    for (const p of weapons) {
      expect(stateOf.has(`weapon_effect:${p.id}`), `${p.id} has its effect as a line`).toBe(true);
      expect(stateOf.has(`icon:${iconOfWeapon(p.id)}`), `${p.id} has its icon as a line`).toBe(true);
      // the rule is the two legs, each by its own rule: both, and neither alone
      expect(weapon(p.id).built, p.id).toBe(weaponEffect(p.id).built && icon(iconOfWeapon(p.id)).built);
      // and the register counts it so: a weapon is built exactly when both its lines are counted built
      expect(p.state === 'built', `weapon:${p.id} beside its effect (${stateOf.get(`weapon_effect:${p.id}`)}) and its icon (${stateOf.get(`icon:${iconOfWeapon(p.id)}`)})`)
        .toBe(stateOf.get(`weapon_effect:${p.id}`) === 'built' && stateOf.get(`icon:${iconOfWeapon(p.id)}`) === 'built');
    }
    // a weapon the data does not name has neither leg
    expect(weapon('no_such_weapon').built).toBe(false);
    // the printed head names the kind among the ruled
    const printed = execFileSync('node', ['pipeline/parts.mjs', '--count'], { cwd: root, encoding: 'utf8' }).split('\n');
    expect(printed.find((l) => l.includes('parts: RULED')) ?? '').toMatch(/\bweapon\b(?!_)/);
  });

  // The lead's word of Dec 9, 2026, 3:05 PM MT: "YES, the same rule for evolved_form and fusion: no picture of its
  // own, built when the rule of its effect and the rule of its icon both say built, neither alone".
  it('an evolved form and a fusion have no picture of their own: each is built when its effect on the field and its icon are built, and by neither alone', () => {
    const printed = execFileSync('node', ['pipeline/parts.mjs', '--count'], { cwd: root, encoding: 'utf8' }).split('\n');
    const ruledLine = printed.find((l) => l.includes('parts: RULED')) ?? '';
    const stateOf = new Map(live.map((p) => [`${p.kind}:${p.id}`, p.state]));
    for (const kind of FORM_KINDS) {
      const line = (RULED as { kind: string; table: string; test: string }[]).find((r) => r.kind === kind);
      expect(line, `RULED of pipeline/parts.mjs has a line of the kind ${kind}`).toBeDefined();
      expect(line!.table, kind).toContain('no picture of its own');
      expect(line!.table, kind).toContain('weapon_effect');
      expect(line!.table, kind).toContain('icon');
      expect((notRuled(register) as { kind: string }[]).map((s) => s.kind)).not.toContain(kind);
      // the kind's icons stand in one class of the kit, and no other kind of a form shares it
      const classes = formClasses.get(kind)!;
      expect(classes.length, `the icons of the kind ${kind} stand in one class (${classes.join(', ')})`).toBe(1);
      expect(classes[0], `${kind}: not the weapons' class`).not.toBe(weaponIconClasses[0]);
      const forms = live.filter((p) => p.kind === kind);
      expect(forms.length, kind).toBeGreaterThan(0);
      const rule = RULES[kind]!;
      for (const p of forms) {
        const key = `${kind}:${p.id}`;
        expect(stateOf.has(`weapon_effect:${p.id}`), `${key} has its effect as a line`).toBe(true);
        expect(stateOf.has(`icon:${iconOfForm(kind, p.id)}`), `${key} has its icon as a line`).toBe(true);
        // the rule is the two legs, each by its own rule: both, and neither alone
        expect(rule(p.id).built, key).toBe(weaponEffect(p.id).built && icon(iconOfForm(kind, p.id)).built);
        // and the register counts it so
        expect(p.state === 'built', `${key} beside its effect (${stateOf.get(`weapon_effect:${p.id}`)}) and its icon (${stateOf.get(`icon:${iconOfForm(kind, p.id)}`)})`)
          .toBe(stateOf.get(`weapon_effect:${p.id}`) === 'built' && stateOf.get(`icon:${iconOfForm(kind, p.id)}`) === 'built');
      }
      // a form the data does not name has neither leg
      expect(rule('no_such_form').built, kind).toBe(false);
      // the printed head names the kind among the ruled
      expect(ruledLine, kind).toMatch(new RegExp(`\\b${kind}\\b`));
    }
    expect(formClasses.get('evolved_form')![0]).not.toBe(formClasses.get('fusion')![0]);
  });

  it('the icons\' map holds one line an icon of each class it maps, by the kit\'s own words, and every row it names is a row of the register', () => {
    expect(typeof ICONS_FILE, 'pipeline/parts.mjs exports ICONS_FILE').toBe('string');
    expect(existsSync(iconsFile), `${ICONS_FILE} is there`).toBe(true);
    // the file's head, its first words (the lead's word of Dec 6, 2026, 4:37 AM MT): built is not approved
    expect(typeof ICONS_BUILT, 'pipeline/parts.mjs exports ICONS_BUILT').toBe('string');
    const [first, words] = Object.entries(JSON.parse(readFileSync(iconsFile, 'utf8')) as Record<string, unknown>)[0]!;
    expect(first).toBe('built_means');
    expect(String(words).startsWith(ICONS_BUILT), `the head of ${ICONS_FILE} begins: ${ICONS_BUILT}`).toBe(true);
    const mapped = Object.entries(iconLine?.classes ?? {}).filter(([, how]) => how === 'map').map(([cls]) => cls);
    expect(mapped.length, 'the icons\' line of RULED maps classes').toBeGreaterThan(0);
    // one line an icon, in the register's order, and no line of anything else
    const ids = live.filter((p) => p.kind === 'icon' && mapped.includes(p.id.slice(0, p.id.indexOf('.')))).map((p) => p.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(iconList.map((l) => l.icon)).toEqual(ids);
    // `is`: what the kit calls the icon, read from the kit's list and the data, never typed here
    expect(typeof iconNames, 'pipeline/parts.mjs exports iconNames').toBe('function');
    const names = iconNames(readSources(root)) as Map<string, string>;
    for (const l of iconList) expect(l.is, `${l.icon}: the kit's words`).toBe(names.get(l.icon));
    // each line is a pick with its why; a row is a row of the committed register, a picture's or one drawn by code
    const byCode = (COMMITTED as { by_code?: Record<string, object> }).by_code ?? {};
    for (const l of iconList) {
      expect(l.pick.length, `${l.icon} says why`).toBeGreaterThan(0);
      if (l.row !== null) expect(COMMITTED.parts[l.row] !== undefined || byCode[l.row] !== undefined, `${l.icon}: ${l.row} is a row of the kit's register`).toBe(true);
    }
    // one row draws one icon
    const rows = iconList.filter((l) => l.row !== null).map((l) => l.row);
    expect(new Set(rows).size).toBe(rows.length);
    // a line with no row is no built icon, and says so; a row drawn by code builds only when judged final
    for (const l of iconList.filter((x) => x.row === null)) expect(icon(l.icon)).toEqual(no(`${ICONS_FILE} names no row of the kit that draws it`));
    for (const l of iconList.filter((x) => x.row !== null && COMMITTED.parts[x.row] === undefined)) {
      expect(icon(l.icon).built).toBe((FINAL_STATUSES as string[]).includes((byCode[l.row!] as { status?: string }).status ?? 'no status'));
    }
    // and no class of the icons is left to no rule
    expect((notRuled(register) as { kind: string; of?: string }[]).filter((x) => x.of !== undefined)).toEqual([]);
  });

  it('the rule says no where the table names nothing, and says why', () => {
    // a mount the rider's painter does not name, an effect with no line of the weapons' table, a piece with no row
    const other = live.find((p) => p.kind === 'mount' && p.id.replace(/_/g, '-') !== MOUNT)!;
    expect(mount(other.id)).toEqual(no(`the rider's painter names the mount ${MOUNT} alone (src/world/rider/index.ts, MOUNT)`));
    expect(weaponEffect('no_such_weapon').built).toBe(false);
    expect(kitRow('no.such.piece').built).toBe(false);
    expect(icon('no_such_class.x').built).toBe(false);
    // a line of a look of the effects that is no weapon's is no weapon's effect
    expect(live.some((p) => p.kind === 'weapon_effect' && p.id.startsWith('mutation_'))).toBe(false);
  });

  it('the count says of itself which kinds no rule holds yet, by name and number, and no live part is in neither', () => {
    expect(typeof notRuled, 'pipeline/parts.mjs exports notRuled').toBe('function');
    const silent = notRuled(register) as { kind: string; of?: string; parts: number }[];
    const ruledKinds = new Set((RULED as { kind: string }[]).map((r) => r.kind));
    const whole = silent.filter((s) => s.of === undefined);
    for (const s of whole) {
      expect(ruledKinds.has(s.kind), `${s.kind} is ruled and said not ruled`).toBe(false);
      // a fallback stands under its own heading (tests/tools/parts-fallbacks.test.ts) and is not in this number
      expect(s.parts).toBe(live.filter((p) => p.kind === s.kind && p.state !== 'fallback').length);
    }
    // the classes of the icons no line rules, each by its number
    for (const s of silent.filter((x) => x.of !== undefined)) {
      expect(s.kind).toBe('icon');
      expect(iconLine?.classes?.[s.of!]).toBeUndefined();
      expect(s.parts).toBe(live.filter((p) => p.kind === 'icon' && p.id.startsWith(`${s.of}.`)).length);
    }
    const ruled = live.filter((p) => ruledKinds.has(p.kind) && !(p.kind === 'icon' && iconLine?.classes?.[p.id.slice(0, p.id.indexOf('.'))] === undefined)).length;
    // a kind that waits on Brandon is neither: it stands under its own heading (the next test)
    const held = ((waiting?.(register) ?? []) as { parts: number }[]).reduce((n, w) => n + w.parts, 0);
    const fallen = live.filter((p) => p.state === 'fallback' && !ruledKinds.has(p.kind)).length;
    expect(ruled + silent.reduce((n, s) => n + s.parts, 0) + held + fallen).toBe(live.length);
    // no part of a kind no rule holds is counted built
    const notRuledKinds = new Set(whole.map((s) => s.kind));
    expect(live.filter((p) => notRuledKinds.has(p.kind) && p.state === 'built').map((p) => `${p.kind}:${p.id}`)).toEqual([]);
    // the printed head of the count names each, with its number
    const printed = execFileSync('node', ['pipeline/parts.mjs', '--count'], { cwd: root, encoding: 'utf8' });
    expect(printed).toContain('NOT RULED');
    for (const s of silent) expect(printed, `${s.kind}${s.of ? ` ${s.of}` : ''} ${s.parts}`).toContain(`${s.of ?? s.kind} ${s.parts}`);
  });

  // The lead's ruling of Dec 6, 2026, 4:23 AM MT, on the mapper's pick F: "F (sound cues and the film under a
  // heading of their own, waiting on Brandon)". Neither is a kind a builder owes a rule for: the sound waits on
  // his audio and his credits, the film on his word for its final render (the lead's mail to the builders of
  // Dec 4, 2026, 10:32 PM MT, point 2). So the count says them apart from the kinds no rule holds yet.
  it('the sound cues and the film stand under a heading of their own, waiting on Brandon: not ruled, not said "not ruled", none built', () => {
    expect(Array.isArray(WAITS), 'pipeline/parts.mjs exports WAITS').toBe(true);
    const waits = WAITS as { kind: string; on: string; what: string }[];
    expect(waits.map((w) => w.kind).sort()).toEqual(['film', 'sound_cue']);
    const on = new Set((KINDS as { kind: string; on: boolean }[]).filter((k) => k.on).map((k) => k.kind));
    const ruledKinds = new Set((RULED as { kind: string }[]).map((r) => r.kind));
    for (const w of waits) {
      expect(on.has(w.kind), `${w.kind} is a kind of the register`).toBe(true);
      expect(ruledKinds.has(w.kind), `${w.kind} waits and is ruled`).toBe(false);
      expect(w.on).toBe('Brandon');
      expect(w.what.length, `${w.kind} says what it waits on`).toBeGreaterThan(0);
    }
    // by number, each: the live lines of the kind
    expect(typeof waiting, 'pipeline/parts.mjs exports waiting').toBe('function');
    const held = waiting(register) as { kind: string; on: string; what: string; parts: number }[];
    expect(held.map((h) => h.kind)).toEqual(waits.map((w) => w.kind));
    for (const h of held) {
      expect(h.parts).toBe(live.filter((p) => p.kind === h.kind).length);
      expect(h.parts).toBeGreaterThan(0);
    }
    // the list of the kinds no rule holds yet names neither
    const silent = (notRuled(register) as { kind: string }[]).map((s) => s.kind);
    for (const w of waits) expect(silent, `${w.kind} is said not ruled`).not.toContain(w.kind);
    // none is counted built: nothing of the game makes one yet
    const kinds = new Set(waits.map((w) => w.kind));
    expect(live.filter((p) => kinds.has(p.kind) && p.state === 'built').map((p) => `${p.kind}:${p.id}`)).toEqual([]);
    // the printed head of the count: a line of its own, each kind with its number, and the line of the not ruled without them
    const printed = execFileSync('node', ['pipeline/parts.mjs', '--count'], { cwd: root, encoding: 'utf8' }).split('\n');
    const own = printed.filter((l) => l.includes('WAITS ON BRANDON'));
    expect(own.length, 'one line WAITS ON BRANDON').toBe(1);
    for (const h of held) expect(own[0], `${h.kind} ${h.parts}`).toContain(`${h.kind} ${h.parts}`);
    const not = printed.filter((l) => l.includes('NOT RULED YET'));
    expect(not.length).toBe(1);
    for (const h of held) expect(not[0], `${h.kind} in the line of the not ruled`).not.toContain(`${h.kind} ${h.parts}`);
  });
});
