// THE DEEDS' LINES AND THE LOOK WON ON THE RESULTS (the keeper's row O1789; floor reader 3's red
// tests/app/defeat-deed-lines.test.ts holds that the Defeat of a real ride SAYS them; here is WHERE THEY STAND).
//
// THE PLAN: game-plan/GAME-PLAN-systems.md l.531: a deed's count shows "as a line on Results when it moves".
// game-plan/SCREENS-run.md l.822: "`{achievement}: {done} of {count}` lines are detail: all of them, no cap, in
// `small`, after the gold lines, in the rows that scroll; a look that an achievement pays is a thing won and
// stands in the strip (LR372)"; l.861, of the Defeat: the strip stands "as on Victory, with any `Look won:
// {look}` line (LR371)". game-plan/GAME-PLAN-text.md l.317, l.318: the two lines' words.
//
// WHAT IS HELD, on every carried file of the Defeat bound as the page binds it (src/ui/binders/results.ts,
// `layDeedLines`, `layLooks`; src/ui/binders/g2/settled.ts):
//   (1) every deed the settlement moved has its line, once, in the settlement's order, under the gold's lines,
//       as high as its own words ask, and no words of the screen stand where it does: with two deeds moved, and
//       with EVERY deed of the game moved ("all of them, no cap");
//   (2) a settlement that moved nothing changes no box of the screen, and says neither line;
//   (3) a look won stands in the strip of the form laid over the plain moment, in the room the form gives its
//       line, for every look a deed pays; on every other file its line heads the deeds' lines (a PICK, said at
//       `layLooks`);
//   (4) the two forms themselves, bound for a ride that moved nothing, show no deed and no look of their sample;
//   (5) what a settlement moved is told apart from the two takes of the account.
// No number and no name of the game is typed: the deeds, their targets and the looks are the data's.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES, toDefeat } from '../../app/helpers';
import { dataTableIds } from '../../../src/data/tables';
import type { State } from '../../../src/sim/contract/index';
import { count, kids } from '../../../src/ui/bind';
import { keptOf, settledBetween } from '../../../src/ui/binders/g2/settled';
import type { Settled } from '../../../src/ui/binders/g2/settled';
import { DEED_LINES, DEEDS_FORM, LOOK_FORM, LOOK_WON, MOVED, bind as bindResults } from '../../../src/ui/binders/results';
import { ITEMS, deedTarget } from '../../../src/ui/binders/store';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { needOf, widths } from '../../../src/ui/own-words';
import { nameOf, words } from '../../../src/ui/words';
import { carried, FAMILIES, G2_READS_FILES_MS, inRoomOf } from './g2-kit';
import type { Carried } from './g2-kit';

const SCREEN = 'defeat';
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
const moved = (deeds: readonly string[]): Settled => ({ deeds: deeds.map((deed) => ({ deed, done: ONE })), looks: [] });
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

describe('the deeds\' lines and the look won on the Defeat (GAME-PLAN-systems.md l.531; SCREENS-run.md l.822, l.861; row O1789)', () => {
  let state: State;
  let ui: RunUi;
  let all: Carried[];
  const forms = [DEEDS_FORM[SCREEN]!, LOOK_FORM[SCREEN]!.form];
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

  it('the bed: the data holds deeds with a target and looks they pay; the two forms are carried for every family and Text size', () => {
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
    console.log(`the deeds' lines, ${deeds.length} moved: ${files} files of the Defeat, the lines in a window that scrolls in ${scroll}, ${faults.length} faults`);
    expect(files).toBeGreaterThan(NONE);
    expect(faults.length, faults.slice(NONE, TWO * TWO * TWO).join('\n')).toBe(NONE);
  }, G2_READS_FILES_MS);

  it('a settlement that moved nothing changes no box, and neither line is said', () => {
    for (const c of all.filter((o) => !forms.includes(o.moment))) {
      const plain = boundWith(c, undefined);
      expect(boundWith(c, null), c.name).toEqual(plain);
      expect(boundWith(c, { deeds: [], looks: [] }), c.name).toEqual(plain);
      const keys = [...shown(plain)].filter((s) => !s.hidden).map((s) => s.el.text_key);
      expect(keys, c.name).not.toContain(MOVED);
      expect(keys, c.name).not.toContain(LOOK_WON);
    }
  }, G2_READS_FILES_MS);

  it('a look won: in the strip of the form over the plain moment, in the room of its line, for every look a deed pays; on every other file it heads the deeds\' lines', () => {
    const over = LOOK_FORM[SCREEN]!.over;
    const faults: string[] = [];
    let [strips, heads] = [NONE, NONE];
    for (const c of all.filter((o) => !forms.includes(o.moment))) {
      const deeds = DEEDS.slice(NONE, TWO);
      for (const look of c.moment === over ? LOOKS : LOOKS.slice(NONE, ONE)) {
        const laid = [...shown(boundWith(c, { ...moved(deeds), looks: [look] }))].filter((s) => !s.hidden);
        const lines = laid.filter((s) => said(s.el) === lookLine(look));
        if (lines.length !== ONE) { faults.push(`${c.name}: "${lookLine(look)}" stands ${lines.length} times`); continue; }
        const line = lines[NONE]!;
        const need = needOf(line.el, c.file);
        if (need === null || need.height > line.box[H] + HAIR) faults.push(`${c.name}: "${lookLine(look)}" is ${line.box[H]} high and its words ask ${need?.height}`);
        const rows = deeds.map((deed) => laid.find((s) => said(s.el) === lineOf(deed)));
        if (rows.includes(undefined)) { faults.push(`${c.name}: with a look won a deed's line is not said`); continue; }
        if (c.moment === over) {
          // The form's own strip: the line is no row of the deeds' lines, and stands over the gold's.
          strips += ONE;
          const form = siblingOf(c)(LOOK_FORM[SCREEN]!.form)!;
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
    console.log(`a look won: in the form's strip in ${strips} bindings of the plain moment, heading the deeds' lines in ${heads} other files, ${faults.length} faults`);
    expect(strips).toBeGreaterThan(NONE);
    expect(heads).toBeGreaterThan(NONE);
    expect(faults.length, faults.slice(NONE, TWO * TWO * TWO).join('\n')).toBe(NONE);
  }, G2_READS_FILES_MS);

  it('the two forms, bound for a ride that moved nothing, show no deed and no look of their sample; with deeds moved the form shows the ride\'s alone', () => {
    for (const c of all.filter((o) => forms.includes(o.moment))) {
      const calm = [...shown(boundWith(c, undefined))].filter((s) => !s.hidden);
      expect(calm.filter((s) => s.el.text_key === MOVED || s.el.text_key === LOOK_WON), c.name).toEqual([]);
      const deeds = DEEDS.slice(NONE, TWO);
      const told = [...shown(boundWith(c, moved(deeds)))].filter((s) => !s.hidden && s.el.text_key === MOVED).map((s) => said(s.el));
      expect(told, c.name).toEqual(deeds.map(lineOf));
      expect([...shown(boundWith(c, moved(deeds)))].filter((s) => !s.hidden && s.el.name === DEED_LINES && c.family !== UPRIGHT), c.name).toEqual([]);
    }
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
    expect(take).toEqual({ deeds: { [first]: ONE }, looks: [] });
  });

  it('a deed whose count rose is told with the count now held, in the data\'s order; one that stood still, or fell, is not', () => {
    const before = keptOf(account({ [first]: ONE, [second]: TWO }, []));
    const after = keptOf(account({ [third]: ONE, [second]: TWO, [first]: TWO }, []));
    expect(settledBetween(before, after)).toEqual({ deeds: [{ deed: first, done: TWO }, { deed: third, done: ONE }], looks: [] });
    expect(settledBetween(after, before)).toEqual({ deeds: [], looks: [] });
  });

  it('a look the account did not hold is told, once; one it held is not', () => {
    const before = keptOf(account({}, []));
    const after = keptOf(account({}, [look]));
    expect(settledBetween(before, after).looks).toEqual([look]);
    expect(settledBetween(after, after).looks).toEqual([]);
  });
});
