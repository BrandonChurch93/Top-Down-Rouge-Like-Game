// THE LEVEL PANEL'S ROWS COMPOSED TO THE LEVEL'S OWN WORDS (the lead's order of Dec 8, 2026, 1:56 AM MT: "a row
// of its own, red first, src/ui/binders/land_view.ts and its test alone, the pane's rows composed to the level's
// own words: a boss row as high as its own name, a hidden row or block takes no room, what stands under moves
// up, content_h by the rows' end"; and "a MEASURE held by the test: the longest boss name of every level, in
// each window at text size 100, 125 and 150, stands whole inside its own box and clear of the clock").
// THE FAULT (faults of look a player meets on the first panel opened): the carried files size the boss rows to
// the names of their SAMPLE level (the files' own note on the rows, P2C-72 (a): "a boss row is as high as its own
// name"), and the binder laid another level's names into those rows: a one-line name in a row of two lines stood
// a line apart from the next, a name of two lines stood in a row of one and was drawn on one line past its box,
// a level of fewer bosses kept the empty row of the last, and a level with no event kept an empty block between
// two rules.
// WHAT IS READ: every carried file of the Land view, every level of every land of the data. No level, land, name
// or word is typed here.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { bind, screens } from '../../../src/ui/binders/land_view';
import type { LandView } from '../../../src/ui/binders/land_view';
import type { LayoutElement } from '../../../src/ui/layouts';
import { each, kids, named } from '../../../src/ui/bind';
import { needOf, widths, wordWidth } from '../../../src/ui/own-words';
import { judge } from '../fit/measure';
import { G2_READS_FILES_MS, boundOf, carried, g2Patience, rulesClosed, said } from './g2-kit';
import type { Carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
const [LEFT, TOP, WIDE, TALL] = [NONE, ONE, ONE + ONE, ONE + ONE + ONE];
const ROWS = 'level panel rows';
const RULE = 'block rule';
const BOSS = /^boss (\d+)$/;
const CLOCK = /^boss (\d+) clock$/;

type Boxed = LayoutElement & { box: number[] };
type Pane = Boxed & { content_h?: number };
const paneOf = (elements: LayoutElement[]): Pane => named(elements, ROWS) as Pane;
/** What a pane shows, from its top down: its own boxes that are not hidden. */
const seenIn = (pane: Pane): Boxed[] => (kids(pane).filter((k) => k.box !== undefined && k.hidden !== true) as Boxed[]).sort((a, b) => a.box[TOP]! - b.box[TOP]!);
const footOf = (el: Boxed): number => el.box[TOP]! + el.box[TALL]!;
const endOf = (pane: Pane): number => Math.max(NONE, ...seenIn(pane).map(footOf));
/** The empty room between what a pane shows, from its top down: every stretch no shown box stands in. */
function roomsOf(pane: Pane): number[] {
  const out: number[] = [];
  let foot = NONE;
  for (const k of seenIn(pane)) {
    if (k.box[TOP]! > foot) out.push(k.box[TOP]! - foot);
    foot = Math.max(foot, footOf(k));
  }
  return out;
}
const widest = (rooms: number[]): number => Math.max(NONE, ...rooms);
const names = (pane: Pane): Boxed[] => seenIn(pane).filter((k) => BOSS.test(k.name));
const nOf = (el: LayoutElement): number => Number((BOSS.exec(el.name) ?? CLOCK.exec(el.name))![ONE]);
const clockOf = (pane: Pane, n: number): Boxed | undefined => (kids(pane) as Boxed[]).find((k) => CLOCK.test(k.name) && nOf(k) === n && k.hidden !== true);
/** A clock composed under its name (the widest Text sizes of some windows), not beside it. */
const isUnder = (name: Boxed, clock: Boxed): boolean => clock.box[TOP]! >= footOf(name);
/** Where a row ends: the lower of its name's foot and its clock's. */
const rowFoot = (pane: Pane, name: Boxed): number => Math.max(footOf(name), ...[clockOf(pane, nOf(name))].flatMap((c) => (c === undefined ? [] : [footOf(c)])));
/** From where a clock is composed: its name's foot where it stands under the name, else the name's top. */
const clockFrom = (name: Boxed, clock: Boxed, under: boolean): number => clock.box[TOP]! - (under ? footOf(name) : name.box[TOP]!);

// THE RULE ROWS AND THE WINDOW ARE THE PLAN'S (the lead's order of Dec 8, 2026, 10:03 AM MT, LR502 (4)): since
// that order the binder sets the height of every rule row and the window's own height by the plan's rules of the
// panel (src/ui/binders/g2/level-panel.ts; held by ./land_view-panel.test.ts). What this file holds, the rows'
// own composition, is read with the rule rows closed (g2-kit.ts `rulesClosed`), in the page's rows and in the
// file's alike; `whole` is the pane as the page lays it.
/**
 * The records a file composes rows for (row O2012; ./land_view-records.test.ts holds what they say): a line of the
 * longest ride, and the lord's best with its bar. A file is laid here with the records its rows are composed for:
 * a row with no record is closed, which that file holds. A file of the lord's bar is laid for a land's last
 * level alone: the binder shows it for no other.
 */
const hasLongest = (of: Carried): boolean => [...each(of.file.elements)].some((el) => el.text_key === 'menu.land.longest');
const lordShare = (of: Carried): number | undefined => [...each(of.file.elements)].find((el) => el.name === 'best lord fight bar fill')?.amount;
const LORDS = FILES.filter((of) => lordShare(of) !== undefined);
interface Laid { of: Carried; what: string; land: string; level: number; pane: Pane; was: Pane; whole: Pane }
const LAID: Laid[] = [];
/** The files whose composer left room past their last row, each with how much. */
const PAST: string[] = [];

describe('the level panel\'s rows composed to the level\'s own words', () => {
  // The table of widths is a chunk of its own (src/ui/own-words.ts): nothing is measured until it has come.
  beforeAll(async () => {
    await widths();
    for (const of of FILES) {
      // The file's own rows are read once, and the page's rows are laid once a level: both readings copy what they read (`rulesClosed`).
      const was = rulesClosed(paneOf(of.file.elements));
      for (const land of levels) {
        const all = land.levels.map((l) => l.level);
        for (const level of all) {
          const share = lordShare(of);
          if (share !== undefined && level !== all[all.length - ONE]) continue;
          const view: LandView = { gold: NONE, land: land.code!, level, cleared: all.filter((n) => n < level), ...(hasLongest(of) ? { longest: { [level]: ONE } } : {}), ...(share === undefined ? {} : { lordBest: share }) };
          const whole = paneOf(boundOf(bind, SCREEN, of, view));
          LAID.push({ of, what: `${of.name}, ${land.code} level ${level}`, land: land.code!, level, whole, pane: rulesClosed(whole), was });
        }
      }
    }
  }, g2Patience('landRowsLaid'));

  it('reads files whose panes end where their rows end or at their own foot, whose boss rows hold their sample names with less than a line over, and levels of fewer bosses than the rows', () => {
    expect(FILES.length).toBeGreaterThan(NONE);
    const every = levels.reduce((sum, land) => sum + land.levels.length, NONE);
    expect(LAID.length).toBe(FILES.length * every - LORDS.length * (every - levels.length));
    for (const of of FILES) {
      const pane = paneOf(of.file.elements);
      // A file's pane ends where its rows end or at its own foot; the composer may leave a few points past the
      // last row where the list scrolls (the cut of the window at the list's end), less than the lowest row.
      const past = pane.content_h! - Math.max(pane.box[TALL]!, endOf(pane));
      expect(past, of.name).toBeGreaterThanOrEqual(NONE);
      expect(past, of.name).toBeLessThan(Math.min(...kids(pane).flatMap((k) => (k.box === undefined || k.text_key === undefined ? [] : [k.box[TALL]!]))));
      if (past > NONE && !PAST.some((p) => p.startsWith(of.name))) PAST.push(`${of.name} ${past}`);
      expect(names(pane).length, of.name).toBeGreaterThan(ONE);
      for (const el of names(pane)) {
        const need = needOf(el, of.file)!;
        expect(el.lines ?? ONE, `${of.name}: ${el.name}`).toBe(need.lines);
        expect(el.box[TALL]! - need.height, `${of.name}: ${el.name}`).toBeGreaterThanOrEqual(NONE);
        expect(el.box[TALL]! - need.height, `${of.name}: ${el.name}`).toBeLessThan(need.height / need.lines);
      }
    }
    // Some level fills fewer rows than a file composes, and some level shows no event where a file composes one.
    expect(LAID.some((l) => names(l.pane).length < names(l.was).length)).toBe(true);
    expect(LAID.some((l) => named(kids(l.was), 'featured event') !== null && named(kids(l.pane), 'featured event')!.hidden === true)).toBe(true);
  });

  it('a boss row is as high as its own name: its lines are its words\' lines, its box holds them with less than a line over, in every file for every level', () => {
    const misses: string[] = [];
    let seen = NONE;
    const lines = new Set<number>();
    for (const { of, what, pane } of LAID) {
      for (const el of names(pane)) {
        seen += ONE;
        const need = needOf(el, of.file)!;
        lines.add(need.lines);
        const over = el.box[TALL]! - need.height;
        if ((el.lines ?? ONE) !== need.lines || over < NONE || over >= need.height / need.lines) misses.push(`${what}: ${el.name} (${said(el)}) needs ${need.lines} of ${need.height}, stands ${el.lines ?? ONE} of ${el.box[TALL]}`);
      }
    }
    expect(seen).toBeGreaterThan(NONE);
    expect(misses.length, `${misses.length} of ${seen} boss rows are not as high as their own name; the first: ${misses[NONE]}`).toBe(NONE);
    // The rule is met both ways: some names take one line and some take more.
    expect(lines.size).toBeGreaterThan(ONE);
  });

  it('a hidden row or block takes no room: no stretch of the pane stands emptier than the file composed its widest, no two rules stand with nothing between, and no rule begins or ends the rows', () => {
    const misses: string[] = [];
    for (const { what, pane, was } of LAID) {
      const [room, most] = [widest(roomsOf(pane)), widest(roomsOf(was))];
      if (room > most) misses.push(`${what}: an empty stretch of ${room}, the file's widest is ${most}`);
      const shown = seenIn(pane);
      const twice = shown.some((k, at) => k.name === RULE && shown[at + ONE]?.name === RULE);
      if (twice) misses.push(`${what}: two rules with nothing between`);
      if (shown[NONE]!.name === RULE || shown[shown.length - ONE]!.name === RULE) misses.push(`${what}: a rule begins or ends the rows`);
    }
    // The files themselves are composed so.
    for (const of of FILES) {
      const shown = seenIn(paneOf(of.file.elements));
      expect(shown.some((k, at) => k.name === RULE && shown[at + ONE]?.name === RULE), of.name).toBe(false);
      expect(shown[NONE]!.name === RULE || shown[shown.length - ONE]!.name === RULE, of.name).toBe(false);
    }
    expect(misses.length, `${misses.length} of ${LAID.length} panels keep empty room; the first: ${misses[NONE]}`).toBe(NONE);
  });

  it('the rows stand one under the other, each clock at its own name as the file composed the two, and all that stands under the bosses keeps its order and its distances', () => {
    const misses: string[] = [];
    for (const { what, pane, was } of LAID) {
      const rows = names(pane);
      rows.forEach((el, at) => {
        const n = nOf(el);
        const next = rows[at + ONE];
        if (next !== undefined && rowFoot(pane, el) > next.box[TOP]!) misses.push(`${what}: ${el.name} ends at ${rowFoot(pane, el)}, under the top of ${next.name} at ${next.box[TOP]}`);
        const [clock, nameWas, clockWas] = [clockOf(pane, n), names(was).find((k) => nOf(k) === n)!, clockOf(was, n)!];
        if (clock === undefined) { misses.push(`${what}: ${el.name} has no clock`); return; }
        const under = isUnder(nameWas, clockWas);
        if (clockFrom(el, clock, under) !== clockFrom(nameWas, clockWas, under)) misses.push(`${what}: the clock of ${el.name} stands ${clockFrom(el, clock, under)} from its name, composed ${clockFrom(nameWas, clockWas, under)}`);
        if (clock.box[LEFT] !== clockWas.box[LEFT] || clock.box[WIDE] !== clockWas.box[WIDE] || clock.box[TALL] !== clockWas.box[TALL]) misses.push(`${what}: the clock of ${el.name} is not the box the file composed`);
      });
      // A clock is shown with its name and with no other.
      for (const k of seenIn(pane).filter((k) => CLOCK.test(k.name))) if (!rows.some((el) => nOf(el) === nOf(k))) misses.push(`${what}: ${k.name} is shown without its name`);
      // What the file composed under its last boss row: the same boxes, one under the other as composed.
      const lastWas = names(was)[names(was).length - ONE]!;
      const under = (p: Pane, from: number): Boxed[] => (kids(p) as Boxed[]).filter((k) => k.box !== undefined && !BOSS.test(k.name) && !CLOCK.test(k.name) && k.box[TOP]! >= from);
      const [now, then] = [under(pane, NONE).slice(-under(was, rowFoot(was, lastWas)).length), under(was, rowFoot(was, lastWas))];
      then.forEach((k, at) => {
        const by = now[NONE]!.box[TOP]! - then[NONE]!.box[TOP]!;
        if (now[at]!.name !== k.name || now[at]!.box[TOP] !== k.box[TOP]! + by || now[at]!.box[TALL] !== k.box[TALL]) misses.push(`${what}: ${k.name} under the bosses is not where its fellows moved`);
      });
      // The first of them stands under the last shown row by the room the file composed there.
      const last = rows[rows.length - ONE];
      if (last !== undefined && then.length > NONE && now[NONE]!.box[TOP]! - rowFoot(pane, last) !== then[NONE]!.box[TOP]! - rowFoot(was, lastWas)) misses.push(`${what}: ${now[NONE]!.name} stands ${now[NONE]!.box[TOP]! - rowFoot(pane, last)} under the last boss, composed ${then[NONE]!.box[TOP]! - rowFoot(was, lastWas)}`);
    }
    expect(misses.length, `${misses.length} faults of the rows' places; the first: ${misses[NONE]}`).toBe(NONE);
  });

  it('the pane keeps its own place across and ends where its rows end, or at its own foot where they end higher, or less than its highest row past them (the tail of bare ground at the list\'s end, LR502 (4))', () => {
    const misses: string[] = [];
    for (const { what, whole, of } of LAID) {
      const was = paneOf(of.file.elements);
      if (whole.box[LEFT] !== was.box[LEFT] || whole.box[WIDE] !== was.box[WIDE]) misses.push(`${what}: the pane moved across`);
      const end = Math.max(whole.box[TALL]!, endOf(whole));
      const past = whole.content_h! - end;
      if (past < NONE || past >= Math.max(...seenIn(whole).map((k) => k.box[TALL]!))) misses.push(`${what}: the pane ends at ${whole.content_h}, its rows at ${endOf(whole)}, its box is ${whole.box[TALL]} high`);
    }
    expect(misses.length, `${misses.length} of ${LAID.length} panes do not end where their rows end; the first: ${misses[NONE]}`).toBe(NONE);
  });

  it('THE MEASURE: every boss name of every level, the longest of the data among them, stands whole inside its own box and clear of its clock, in every window at every Text size', () => {
    const misses: string[] = [];
    let seen = NONE;
    let longest = { wide: NONE, said: '', what: '' };
    const judgedLongest = new Set<string>();
    for (const { of, what, pane } of LAID) {
      // The longest name of this level: the widest on one line.
      const rows = names(pane);
      const wide = (el: Boxed): number => wordWidth(el, of.file) ?? NONE;
      const top = rows.reduce<Boxed | null>((best, el) => (best === null || wide(el) > wide(best) ? el : best), null);
      for (const el of rows) {
        seen += ONE;
        const judged = judge(el, of.file, said(el));
        const clock = clockOf(pane, nOf(el));
        // Clear of its clock: the name's box ends before the clock begins, beside it or over it.
        const clear = clock !== undefined && (el.box[LEFT]! + el.box[WIDE]! <= clock.box[LEFT]! || footOf(el) <= clock.box[TOP]!);
        if (!judged.fits || !clear) misses.push(`${what}: ${el.name} (${said(el)}) over ${judged.overX} wide, ${judged.overY} high${clear ? '' : ', not clear of its clock'}`);
        else if (el === top) judgedLongest.add(what);
        if (el === top && wide(el) > longest.wide) longest = { wide: wide(el), said: said(el), what };
      }
    }
    expect(seen).toBeGreaterThan(NONE);
    expect(misses.length, `${misses.length} of ${seen} boss names do not stand whole in their box, clear of the clock; the first: ${misses[NONE]}`).toBe(NONE);
    // The longest name of every level was judged in every file, the longest of all the data among them.
    expect(judgedLongest.size).toBe(LAID.filter((l) => names(l.pane).length > NONE).length);
    expect(judgedLongest.has(longest.what)).toBe(true);
    const lined = LAID.filter((l) => names(l.pane).some((el) => said(el) === longest.said)).map((l) => `${l.of.family}${l.of.size} ${names(l.pane).find((el) => said(el) === longest.said)!.lines ?? ONE}`);
    console.log(`land_view-rows: the longest boss name of the data: ${longest.said} (${longest.what}); its lines by window and Text size: ${[...new Set(lined)].join(', ')}; ${seen} names judged`);
  });
});
