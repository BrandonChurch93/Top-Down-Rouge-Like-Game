// THE DEEDS' LINES AND THE THINGS WON ON THE RESULTS (the keeper's row O1789; floor reader 3's reds
// tests/app/defeat-deed-lines.test.ts and tests/app/victory-unlock-lines.test.ts hold that the Defeat and the
// Victory of a real ride SAY them; here is WHERE THEY STAND).
//
// THE PLAN: game-plan/GAME-PLAN-systems.md l.531: a deed's count shows "as a line on Results when it moves".
// game-plan/SCREENS-run.md l.822: "`{achievement}: {done} of {count}` lines are detail: all of them, no cap, in
// `small`, after the gold lines, in the rows that scroll; a look that an achievement pays is a thing won and
// stands in the strip (LR372)"; l.861, of the Defeat: the strip stands "as on Victory, with any `Look won:
// {look}` line (LR371)"; l.822 again: "`Mount won: {mount}`, `{land} is open.`, `Weapon revealed: {weapon}` with
// its price line, and `Look won: {look}` stand in one strip ... No cap on their number (LR371)".
// game-plan/GAME-PLAN-text.md l.315 to l.318: the four lines' words.
//
// WHAT IS HELD, on every carried file of the Defeat and of the Victory bound as the page binds it
// (src/ui/binders/results.ts, `layDeedLines`, `layWon`; src/ui/binders/g2/settled.ts):
//   (1) every deed the settlement moved has its line, once, in the settlement's order, under the gold's lines,
//       as high as its own words ask, and no words of the screen stand where it does: with two deeds moved, and
//       with EVERY deed of the game moved ("all of them, no cap");
//   (2) a settlement that moved nothing changes no box of the screen, and says neither line;
//   (3) a look won stands in the strip of the form laid over a moment that has one, in the room the form gives
//       its line, for every look a deed pays; on every other file its line heads the deeds' lines (a PICK, said
//       at `layWon`);
//   (4) the forms themselves, bound for a ride that moved nothing, show no deed and no thing of their sample;
//   (5) ON THE VICTORY: the mount a lord's first fall gave, the land it opened and the looks stand in the strip
//       of the form of as many things, in that order, each once, each in the room of its own words, for every
//       mount, every land and every look of the game; a ride that won more things than the last form has lines
//       for says the rest at the head of the deeds' lines (the same PICK);
//   (6) what a settlement moved is told apart from the two takes of the account.
// No number and no name of the game is typed: the deeds, their targets, the looks, the mounts and the lands are
// the data's.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES, toDefeat } from '../../app/helpers';
import { dataTableIds } from '../../../src/data/tables';
import type { State } from '../../../src/sim/contract/index';
import { count, kids } from '../../../src/ui/bind';
import { keptOf, settledBetween } from '../../../src/ui/binders/g2/settled';
import type { Settled } from '../../../src/ui/binders/g2/settled';
import { DEED_LINES, DEEDS_FORM, LAND_OPEN, LOOK_WON, MOUNT_WON, MOVED, WON_FORMS, bind as bindResults, screens as SCREENS } from '../../../src/ui/binders/results';
import { ITEMS, deedTarget } from '../../../src/ui/binders/store';
import { LANDS } from '../../../src/ui/binders/world_map';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { needOf, widths } from '../../../src/ui/own-words';
import { nameOf, words } from '../../../src/ui/words';
import { carried, FAMILIES, G2_READS_FILES_MS, inRoomOf } from './g2-kit';
import type { Carried } from './g2-kit';

const [VICTORY] = SCREENS;
const [, , UPRIGHT] = FAMILIES;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit of the layout is the arithmetic's own. */
const HAIR = 1e-3;
const [NONE, ONE] = [Number(false), Number(true)];
const TWO = [NONE, ONE].length;
const SUM = /^total gold: /;
const GOLD_LINE = /^line (?!.* amount$)/;

/** The deeds of the game that have a target, in the data's order; the looks a deed pays. */
const DEEDS = (dataTableIds('achievements') as string[]).filter((deed) => deedTarget(deed) !== null);
const LOOKS = ITEMS.flatMap((item) => (item.lock.kind === 'deed' ? [item.id] : []));
const moved = (deeds: readonly string[]): Settled => ({ deeds: deeds.map((deed) => ({ deed, done: ONE })), looks: [], mounts: [], lands: [] });
/** The mounts of the game, by the data's own table of them, and its lands, by the code the account names each by. */
const MOUNTS = dataTableIds('mounts') as string[];
const CODES = LANDS.map((land) => land.code);
const WON = [MOUNT_WON, LAND_OPEN, LOOK_WON];
const mountLine = (mount: string): string => words(MOUNT_WON, { mount: nameOf(mount) });
const landLine = (code: string): string => words(LAND_OPEN, { land: LANDS.find((land) => land.code === code)!.name });
const lineOf = (deed: string): string => words(MOVED, { achievement: nameOf(deed), done: count(ONE), count: count(deedTarget(deed)!) });
const lookLine = (look: string): string => words(LOOK_WON, { look: nameOf(look) });

/** An element as the page shows it: its box from its window's content (or from the page), the window it scrolls in, whether it or one that holds it is hidden. */
interface Shown { el: LayoutElement; box: [number, number, number, number]; pane: LayoutElement | null; hidden: boolean; holder: LayoutElement | null }
function* shown(list: LayoutElement[], x = NONE, y = NONE, pane: LayoutElement | null = null, hidden = false, holder: LayoutElement | null = null): Generator<Shown> {
  for (const el of list) {
    if (el.box === undefined) continue;
    const box: [number, number, number, number] = [x + el.box[X]!, y + el.box[Y]!, el.box[W]!, el.box[H]!];
    const gone = hidden || el.hidden === true;
    yield { el, box, pane, hidden: gone, holder };
    const window = el.clip === 'y' || el.clip === true;
    yield* shown(kids(el), window ? NONE : box[X], window ? NONE : box[Y], window ? el : pane, gone, el);
  }
}
const said = (el: LayoutElement): string => (el.text_key !== undefined ? words(el.text_key, el.vars) : el.text ?? '');
const speaks = (el: LayoutElement): boolean => el.text_key !== undefined || el.text !== undefined || el.name_id !== undefined;
const meet = (a: Shown, b: Shown): boolean => a.box[X] < b.box[X] + b.box[W] - HAIR && b.box[X] < a.box[X] + a.box[W] - HAIR && a.box[Y] < b.box[Y] + b.box[H] - HAIR && b.box[Y] < a.box[Y] + a.box[H] - HAIR;

describe.each(SCREENS)('%s: the deeds\' lines and the look won (GAME-PLAN-systems.md l.531; SCREENS-run.md l.822, l.861; row O1789)', (SCREEN) => {
  /** The moments of the screen that have a strip's form, each with its forms (src/ui/binders/results.ts `WON_FORMS`). */
  const strips = WON_FORMS[SCREEN]!;
  const stripOf = (moment: string): string | undefined => strips[moment]?.[NONE];
  let state: State;
  let ui: RunUi;
  let all: Carried[];
  const forms = [DEEDS_FORM[SCREEN]!, ...Object.values(strips).flat()];
  /** The page's own way to another moment's file: the one in the same room under the save's banner, else the calm one (src/ui/binders/g2/banner-room.ts). */
  const siblingOf = (c: Carried) => (moment: string): LayoutFile | null => {
    const held = (m: string): LayoutFile | null => all.find((o) => o.moment === m && o.family === c.family && o.size === c.size)?.file ?? null;
    return held(inRoomOf(c.moment, moment)) ?? held(moment);
  };
  const boundWith = (c: Carried, settled: Settled | null | undefined): LayoutElement[] => {
    const elements = structuredClone(c.file.elements);
    const told = settled === undefined ? ui : ({ ...ui, settled } as RunUi);
    bindResults(elements, { screen: SCREEN, state: structuredClone(state), ui: told, file: c.file, sibling: siblingOf(c) });
    return elements;
  };

  beforeAll(async () => {
    await widths();
    const core = makeCore(WINDOW_NAMES[NONE]!);
    core.act('menu.title.ride');
    core.step();
    toDefeat(core);
    state = structuredClone(core.state()!);
    ui = core.ui();
    all = carried(SCREEN);
  }, G2_READS_FILES_MS);

  it('the bed: the data holds deeds with a target and looks they pay; every form is carried for every family and Text size', () => {
    expect(state.run.end).not.toBeNull();
    expect(DEEDS.length).toBeGreaterThan(TWO);
    expect(LOOKS.length).toBeGreaterThan(NONE);
    const windows = new Set(all.map((c) => `${c.family}${c.size}`)).size;
    for (const form of forms) expect(all.filter((c) => c.moment === form), form).toHaveLength(windows);
  });

  it.each([['two deeds', TWO], ['every deed of the game', Infinity]])('%s moved: each has its line once, in order, under the gold\'s lines, as high as its words, clear of every other word', (_name, most) => {
    const deeds = DEEDS.slice(NONE, most);
    const faults: string[] = [];
    let [files, scroll] = [NONE, NONE];
    for (const c of all.filter((o) => !forms.includes(o.moment))) {
      files += ONE;
      const laid = [...shown(boundWith(c, moved(deeds)))].filter((s) => !s.hidden);
      const rows = deeds.map((deed) => laid.filter((s) => said(s.el) === lineOf(deed)));
      const missing = deeds.filter((_, i) => rows[i]!.length !== ONE);
      if (missing.length > NONE) { faults.push(`${c.name}: ${missing.length} of ${deeds.length} lines do not stand once (the first: "${lineOf(missing[NONE]!)}")`); continue; }
      const lines = rows.map((r) => r[NONE]!);
      if (lines.some((l) => l.pane !== null)) scroll += ONE;
      lines.forEach((line, i) => {
        const need = needOf(line.el, c.file);
        if (need === null || need.height > line.box[H] + HAIR) faults.push(`${c.name}: "${said(line.el)}" is ${line.box[H]} high and its words ask ${need?.height}`);
        if (i > NONE && line.box[Y] < lines[i - ONE]!.box[Y] + lines[i - ONE]!.box[H] - HAIR) faults.push(`${c.name}: "${said(line.el)}" does not stand under the line before it`);
        if (line.pane !== lines[NONE]!.pane) faults.push(`${c.name}: "${said(line.el)}" stands in another window than the first line`);
        for (const other of laid) {
          if (other === line || other.pane !== line.pane || !speaks(other.el) || !meet(line, other)) continue;
          faults.push(`${c.name}: "${said(line.el)}" at ${JSON.stringify(line.box)} stands on "${other.el.name}" at ${JSON.stringify(other.box)}`);
        }
      });
      // Under the gold's lines; on the upright phone under the sum too, as the planning's module lays them there.
      const first = lines[NONE]!;
      const gold = laid.filter((s) => GOLD_LINE.test(s.el.name) && s.pane === first.pane);
      if (gold.length === NONE) faults.push(`${c.name}: no line of the gold stands where the deeds' lines scroll`);
      for (const g of gold) if (g.box[Y] + g.box[H] > first.box[Y] + HAIR) faults.push(`${c.name}: the first line stands at ${first.box[Y]}, over the foot of "${g.el.name}" (${g.box[Y] + g.box[H]})`);
      const sum = laid.find((s) => SUM.test(s.el.name));
      if (c.family === UPRIGHT && sum !== undefined && sum.pane === first.pane && sum.box[Y] + sum.box[H] > first.box[Y] + HAIR) faults.push(`${c.name}: on the upright phone the first line stands at ${first.box[Y]}, not under the sum (${sum.box[Y] + sum.box[H]})`);
      // A line on the page (in no window) stands over the sum: the room between the gold's lines and it.
      if (first.pane === null && sum !== undefined) for (const line of lines) if (line.box[Y] + line.box[H] > sum.box[Y] + HAIR) faults.push(`${c.name}: "${said(line.el)}" on the page ends at ${line.box[Y] + line.box[H]}, under the sum's top (${sum.box[Y]})`);
    }
    console.log(`the deeds' lines, ${deeds.length} moved: ${files} files of ${SCREEN}, the lines in a window that scrolls in ${scroll}, ${faults.length} faults`);
    expect(files).toBeGreaterThan(NONE);
    expect(faults.length, faults.slice(NONE, TWO * TWO * TWO).join('\n')).toBe(NONE);
  }, G2_READS_FILES_MS);

  it('a settlement that moved nothing changes no box, and neither line is said', () => {
    for (const c of all.filter((o) => !forms.includes(o.moment))) {
      const plain = boundWith(c, undefined);
      expect(boundWith(c, null), c.name).toEqual(plain);
      expect(boundWith(c, moved([])), c.name).toEqual(plain);
      const keys = [...shown(plain)].filter((s) => !s.hidden).map((s) => s.el.text_key);
      expect(keys, c.name).not.toContain(MOVED);
      for (const key of WON) expect(keys, c.name).not.toContain(key);
    }
  }, G2_READS_FILES_MS);

  it('a look won: in the strip of the form over a moment that has one, in the room of its line, for every look a deed pays; on every other file it heads the deeds\' lines', () => {
    const faults: string[] = [];
    let [inStrip, heads] = [NONE, NONE];
    for (const c of all.filter((o) => !forms.includes(o.moment))) {
      const deeds = DEEDS.slice(NONE, TWO);
      const strip = stripOf(c.moment);
      for (const look of strip !== undefined ? LOOKS : LOOKS.slice(NONE, ONE)) {
        const laid = [...shown(boundWith(c, { ...moved(deeds), looks: [look] }))].filter((s) => !s.hidden);
        const lines = laid.filter((s) => said(s.el) === lookLine(look));
        if (lines.length !== ONE) { faults.push(`${c.name}: "${lookLine(look)}" stands ${lines.length} times`); continue; }
        const line = lines[NONE]!;
        const need = needOf(line.el, c.file);
        if (need === null || need.height > line.box[H] + HAIR) faults.push(`${c.name}: "${lookLine(look)}" is ${line.box[H]} high and its words ask ${need?.height}`);
        const rows = deeds.map((deed) => laid.find((s) => said(s.el) === lineOf(deed)));
        if (rows.includes(undefined)) { faults.push(`${c.name}: with a look won a deed's line is not said`); continue; }
        if (strip !== undefined) {
          // The form's own strip: the line is no row of the deeds' lines, and stands over the gold's.
          inStrip += ONE;
          const form = siblingOf(c)(strip)!;
          const theirs = [...shown(form.elements)].find((s) => s.el.text_key === LOOK_WON)!;
          if (line.holder?.name !== theirs.holder?.name) faults.push(`${c.name}: the look's line stands in "${line.holder?.name}", the form's in "${theirs.holder?.name}"`);
          if (/^detail /.test(line.el.name)) faults.push(`${c.name}: the look's line is a row of the deeds' lines`);
        } else {
          heads += ONE;
          const first = rows[NONE]!;
          if (line.pane !== first.pane || line.box[Y] + line.box[H] > first.box[Y] + HAIR) faults.push(`${c.name}: the look's line at ${JSON.stringify(line.box)} does not head the deeds' lines (${JSON.stringify(first.box)})`);
        }
      }
    }
    console.log(`a look won, ${SCREEN}: in the form's strip in ${inStrip} bindings of a moment that has one, heading the deeds' lines in ${heads} other files, ${faults.length} faults`);
    expect(inStrip).toBeGreaterThan(NONE);
    expect(heads).toBeGreaterThan(NONE);
    expect(faults.length, faults.slice(NONE, TWO * TWO * TWO).join('\n')).toBe(NONE);
  }, G2_READS_FILES_MS);

  it('the forms, bound for a ride that moved nothing, show no deed and no thing won of their sample; with deeds moved the form shows the ride\'s alone', () => {
    for (const c of all.filter((o) => forms.includes(o.moment))) {
      const calm = [...shown(boundWith(c, undefined))].filter((s) => !s.hidden);
      expect(calm.filter((s) => s.el.text_key === MOVED || WON.includes(s.el.text_key ?? '')), c.name).toEqual([]);
      const deeds = DEEDS.slice(NONE, TWO);
      const told = [...shown(boundWith(c, moved(deeds)))].filter((s) => !s.hidden && s.el.text_key === MOVED).map((s) => said(s.el));
      expect(told, c.name).toEqual(deeds.map(lineOf));
      expect([...shown(boundWith(c, moved(deeds)))].filter((s) => !s.hidden && s.el.name === DEED_LINES && c.family !== UPRIGHT), c.name).toEqual([]);
    }
  }, G2_READS_FILES_MS);
});

describe('the things a Victory won stand in its strip (SCREENS-run.md l.822; GAME-PLAN-text.md l.315 to l.317; row O1789)', () => {
  let state: State;
  let ui: RunUi;
  let all: Carried[];
  const strips = WON_FORMS[VICTORY]!;
  const forms = [DEEDS_FORM[VICTORY]!, ...Object.values(strips).flat()];
  const siblingOf = (c: Carried) => (moment: string): LayoutFile | null => {
    const held = (m: string): LayoutFile | null => all.find((o) => o.moment === m && o.family === c.family && o.size === c.size)?.file ?? null;
    return held(inRoomOf(c.moment, moment)) ?? held(moment);
  };
  const boundWith = (c: Carried, settled: Settled): Shown[] => {
    const elements = structuredClone(c.file.elements);
    bindResults(elements, { screen: VICTORY, state: structuredClone(state), ui: { ...ui, settled } as RunUi, file: c.file, sibling: siblingOf(c) });
    return [...shown(elements)].filter((s) => !s.hidden);
  };
  /** A settlement that won things: the mounts, the lands and the looks, with the deeds it moved. */
  const won = (mounts: string[], lands: string[], looks: string[], deeds: readonly string[] = []): Settled => ({ ...moved(deeds), mounts, lands, looks });
  /** The lines of a settlement's things, in the strip's order: the mount, the land, the looks. */
  const linesOf = (s: Settled): string[] => [...s.mounts.map(mountLine), ...s.lands.map(landLine), ...s.looks.map(lookLine)];
  /** The settlements of `n` things: looks alone; a mount and looks; a mount, a land and looks. From the data's `from`-th of each, around. */
  const around = <T,>(list: readonly T[], from: number, n: number): T[] => Array.from({ length: Math.max(NONE, n) }, (_, i) => list[(from + i) % list.length]!);
  const settlements = (n: number, from = NONE): Settled[] => [
    won([], [], around(LOOKS, from, n)),
    won(around(MOUNTS, from, ONE), [], around(LOOKS, from, n - ONE)),
    ...(n < TWO ? [] : [won(around(MOUNTS, from, ONE), around(CODES, from, ONE), around(LOOKS, from, n - TWO))]),
  ];
  /** The name of what holds the strip's lines in the form of `n` things, by the form's own file. */
  const stripName = (c: Carried, n: number): string | undefined => [...shown(siblingOf(c)(strips[c.moment]![n - ONE]!)!.elements)].find((s) => WON.includes(s.el.text_key ?? ''))?.holder?.name;
  /** The faults of a strip's lines: each once, in order, in the form's strip, no row of the deeds', in the room of its words, clear of every other word. */
  const faultsOf = (c: Carried, laid: Shown[], texts: string[], holder: string | undefined): string[] => {
    const out: string[] = [];
    const found = texts.map((text) => laid.filter((s) => said(s.el) === text));
    const missing = texts.filter((_, i) => found[i]!.length !== ONE);
    if (missing.length > NONE) return [`${c.name}: ${missing.length} of ${texts.length} things do not stand once (the first: "${missing[NONE]}")`];
    const lines = found.map((f) => f[NONE]!);
    lines.forEach((line, i) => {
      if (line.holder?.name !== holder) out.push(`${c.name}: "${said(line.el)}" stands in "${line.holder?.name}", the form's strip is "${holder}"`);
      if (/^detail /.test(line.el.name)) out.push(`${c.name}: "${said(line.el)}" is a row of the deeds' lines`);
      const need = needOf(line.el, c.file);
      if (need === null || need.height > line.box[H] + HAIR) out.push(`${c.name}: "${said(line.el)}" is ${line.box[H]} high and its words ask ${need?.height}`);
      if (i > NONE && line.box[Y] < lines[i - ONE]!.box[Y] + lines[i - ONE]!.box[H] - HAIR) out.push(`${c.name}: "${said(line.el)}" does not stand under the thing before it`);
      for (const other of laid) if (other !== line && other.pane === line.pane && speaks(other.el) && meet(line, other)) out.push(`${c.name}: "${said(line.el)}" at ${JSON.stringify(line.box)} stands on "${other.el.name}" at ${JSON.stringify(other.box)}`);
    });
    return out;
  };

  beforeAll(async () => {
    await widths();
    const core = makeCore(WINDOW_NAMES[NONE]!);
    core.act('menu.title.ride');
    core.step();
    toDefeat(core);
    state = structuredClone(core.state()!);
    ui = core.ui();
    all = carried(VICTORY);
  }, G2_READS_FILES_MS);

  it('the bed: the data holds mounts, lands and looks; three moments of the Victory have strips, each form carried for every family and Text size', () => {
    expect(MOUNTS.length).toBeGreaterThan(NONE);
    expect(CODES.length).toBeGreaterThan(NONE);
    expect(LOOKS.length).toBeGreaterThan(TWO);
    expect(Object.keys(strips)).toHaveLength(TWO + ONE);
    const windows = new Set(all.map((c) => `${c.family}${c.size}`)).size;
    for (const form of forms) expect(all.filter((c) => c.moment === form), form).toHaveLength(windows);
    for (const moment of Object.keys(strips)) expect(all.filter((c) => c.moment === moment), moment).toHaveLength(windows);
  });

  it('every count a moment has a form for: each thing stands once in the form\'s strip, the mount, the land, then the looks, in the room of its words', () => {
    const faults: string[] = [];
    let bindings = NONE;
    for (const c of all.filter((o) => strips[o.moment] !== undefined)) {
      for (let n = ONE; n <= strips[c.moment]!.length; n += ONE) {
        for (const settled of settlements(n)) {
          bindings += ONE;
          faults.push(...faultsOf(c, boundWith(c, settled), linesOf(settled), stripName(c, n)));
        }
      }
    }
    console.log(`the things won: ${bindings} bindings of the Victory's moments that have strips, ${faults.length} faults`);
    expect(bindings).toBeGreaterThan(NONE);
    expect(faults.length, faults.slice(NONE, TWO * TWO * TWO).join('\n')).toBe(NONE);
  }, G2_READS_FILES_MS);

  it('every mount, every land and every look of the game has the room of its words in the widest strip of every moment', () => {
    const faults: string[] = [];
    let bindings = NONE;
    for (const c of all.filter((o) => strips[o.moment] !== undefined)) {
      const most = strips[c.moment]!.length;
      for (let from = NONE; from < Math.max(MOUNTS.length, CODES.length, LOOKS.length); from += ONE) {
        const settled = settlements(most, from).pop()!;
        bindings += ONE;
        faults.push(...faultsOf(c, boundWith(c, settled), linesOf(settled), stripName(c, most)));
      }
    }
    console.log(`every name in the strip: ${bindings} bindings, ${faults.length} faults`);
    expect(faults.length, faults.slice(NONE, TWO * TWO * TWO).join('\n')).toBe(NONE);
  }, G2_READS_FILES_MS);

  it('more things than the last form has lines for: the strip holds the first of them, the rest head the deeds\' lines; so does every thing on a file whose moment has no strip', () => {
    const faults: string[] = [];
    let [past, bare] = [NONE, NONE];
    const deeds = DEEDS.slice(NONE, TWO);
    for (const c of all.filter((o) => !forms.includes(o.moment))) {
      const most = strips[c.moment]?.length ?? NONE;
      const settled = won(around(MOUNTS, NONE, ONE), around(CODES, NONE, ONE), around(LOOKS, NONE, Math.max(ONE, most - ONE)), deeds);
      const texts = linesOf(settled);
      const laid = boundWith(c, settled);
      if (most > NONE) { past += ONE; faults.push(...faultsOf(c, laid, texts.slice(NONE, most), stripName(c, most))); } else bare += ONE;
      const rest = texts.slice(most).map((text) => laid.filter((s) => said(s.el) === text));
      const first = laid.find((s) => said(s.el) === lineOf(deeds[NONE]!));
      if (first === undefined || rest.some((r) => r.length !== ONE)) { faults.push(`${c.name}: a thing past the strip, or the first deed's line, does not stand once`); continue; }
      rest.map((r) => r[NONE]!).forEach((line, i, lines) => {
        if (line.pane !== first.pane || line.box[Y] + line.box[H] > first.box[Y] + HAIR) faults.push(`${c.name}: "${said(line.el)}" at ${JSON.stringify(line.box)} does not head the deeds' lines (${JSON.stringify(first.box)})`);
        if (i > NONE && line.box[Y] < lines[i - ONE]!.box[Y] + lines[i - ONE]!.box[H] - HAIR) faults.push(`${c.name}: "${said(line.el)}" does not stand under the thing before it`);
        const need = needOf(line.el, c.file);
        if (need === null || need.height > line.box[H] + HAIR) faults.push(`${c.name}: "${said(line.el)}" is ${line.box[H]} high and its words ask ${need?.height}`);
      });
    }
    console.log(`things past the strip: ${past} files of moments with strips, ${bare} files with none, ${faults.length} faults`);
    expect(past).toBeGreaterThan(NONE);
    expect(bare).toBeGreaterThan(NONE);
    expect(faults.length, faults.slice(NONE, TWO * TWO * TWO).join('\n')).toBe(NONE);
  }, G2_READS_FILES_MS);
});

describe('what a settlement moved (src/ui/binders/g2/settled.ts)', () => {
  const [first, second, third] = DEEDS as [string, string, string];
  const [look] = LOOKS as [string];
  const account = (deeds: Record<string, number>, looks: string[]) => ({ records: { achievements: deeds }, unlocks: { cosmetics: looks } });

  it('a take is a copy: a write to the account after it does not move it', () => {
    const held = account({ [first]: ONE }, []);
    const take = keptOf(held);
    held.records.achievements[first] = TWO;
    held.unlocks.cosmetics.push(look);
    expect(take).toEqual({ deeds: { [first]: ONE }, looks: [], mounts: [], owed: {} });
  });

  it('a deed whose count rose is told with the count now held, in the data\'s order; one that stood still, or fell, is not', () => {
    const before = keptOf(account({ [first]: ONE, [second]: TWO }, []));
    const after = keptOf(account({ [third]: ONE, [second]: TWO, [first]: TWO }, []));
    expect(settledBetween(before, after)).toEqual({ deeds: [{ deed: first, done: TWO }, { deed: third, done: ONE }], looks: [], mounts: [], lands: [] });
    expect(settledBetween(after, before)).toEqual({ deeds: [], looks: [], mounts: [], lands: [] });
  });

  it('a mount the account did not hold is told, once; the land of a ride\'s owed showing is told for the ride that earned it alone, and a showing that owes no land tells none', () => {
    const [mount] = MOUNTS as [string];
    const [code] = CODES as [string];
    const [ride, later] = [first, second];
    const held = (mounts: string[], pending: { run_id: string; land: string }[]) => ({ records: { achievements: {} }, unlocks: { cosmetics: [], mounts }, pending });
    const before = keptOf(held([], []));
    const after = keptOf(held([mount], [{ run_id: ride, land: code }]));
    expect(settledBetween(before, after)).toEqual({ deeds: [], looks: [], mounts: [mount], lands: [code] });
    // The showing still owed at a later settlement, and the mount still held: neither is told again.
    expect(settledBetween(after, keptOf(held([mount], [{ run_id: ride, land: code }])))).toEqual({ deeds: [], looks: [], mounts: [], lands: [] });
    // A lord who opens no land: his ride's showing is owed with none.
    expect(settledBetween(after, keptOf(held([mount], [{ run_id: ride, land: code }, { run_id: later, land: '' }]))).lands).toEqual([]);
  });

  it('a look the account did not hold is told, once; one it held is not', () => {
    const before = keptOf(account({}, []));
    const after = keptOf(account({}, [look]));
    expect(settledBetween(before, after).looks).toEqual([look]);
    expect(settledBetween(after, after).looks).toEqual([]);
  });
});
