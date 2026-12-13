// THE ARMOURY'S LIT CHIP NAMES THE SECTION AT THE TOP OF THE LIST'S WINDOW (row O2835 of work/OWED.md, lent to
// the cards builder; the lead's word on the row: "the lit chip names the section at the top of the lists window").
//
// THE PLAN'S LINES:
//   research/round7/compose/look/codex_armoury/RULES.md l.22: "The chips jump the list and the lit chip follows
//     the section in view (`codex_armoury Q3`)."
//   the same file l.64, rule 26: "The first section carries no head on any of the four shapes: the lit chip over
//     the list names it."
//   game-plan/LEAD-RULINGS.md l.666, LR507 (3).
//
// WHY: the binder lit the section last gone to by a chip, and the first where none was (the PICK of
// src/ui/binders/codex_armoury.ts `bindView`; tests/ui/binders/codex_armoury_section_rest.test.ts): a list moved
// by the wheel, a drag, the keys or its bar moved no chip, and the chip lit stood over rows of another section.
// No binder was told where a list stands (src/ui/bind.ts `BindContext` held no place of a list).
//
// THE SHAPE (the screens app builder's word of Dec 13, 2026, 6:50 AM MT: "ONE optional field of `BindContext`
// (the lists' places, by the list's name the id of the control whose section the list's window begins in) and
// one pure function beside it in src/ui/bind.ts. Not in `view`: the view is what the player chose, this is what
// the page worked out. Absent = every caller as today."): the field `begins`, the function `beginsOf`. The
// composer has worked out for each chip the place of the list at which its section begins the list's sight
// (src/ui/compose.ts `Control.bringsTo`, held by tests/ui/control-brings-to.test.ts); the section the window
// begins in is the one of the greatest such place that the list's own place has reached.
//
// WHAT IS HELD, on every carried file of the screen, bound with the road's view of the account that has met
// everything and composed in its family's reference window:
//   (A) a control of this test's ground: where a list of the file moves, each of the four chips carries a place
//       of one and the same list, and the places do not fall along the row. PRINTED: the files whose list does
//       not move (no place, nothing to follow), and the files in which two chips carry one place (see PICK (b)).
//   (B) with the field handed, the ONE chip lit is the chip the field names, at every place asked (the list's
//       rest, its end, each chip's place, a px before each, halfway between neighbours), whatever chip was
//       pressed last (`view.section`: none, and each of the four);
//   (C) `beginsOf` of src/ui/bind.ts, given the composed controls and the list's place, names for that list the
//       chip this test's own oracle names, at every such place; a list with no place given is read at its rest;
//       it names no list that no control's `bringsTo` names;
//   (D) a control: the field absent, the field empty, the field naming a control that is no chip of the row, and
//       the field naming a true chip under a list the file does not hold, each light as today (the chip pressed
//       last, the first where none was);
//   (E) a control: a lighting by the field moves the look alone: the row holds the file's looks, each as often,
//       and no chip's box, size, words or name moves.
// THE ORACLE is this test's own and reads no line of the cure: of the chips whose place the list has reached
// (place of the chip <= place of the list) the one of the greatest place; of equal places the later in the row.
//
// The two readings of rule 5, each marked at the line it governs in the cure, are:
//   (a) "the top of the list's window" is read as the composer reads it for a jump (`Control.bringsTo`): the
//       section begins the sight at the place a press of its chip brings, where its head stands where the list's
//       first row stands at rest, its first row whole. To undo: another place per chip in `beginsOf`.
//   (b) of two chips with one place (two sections whose place is the list's end) the LATER is lit: at the list's
//       end the last section's chip is lit. To undo: the earlier in `beginsOf`.
// No word and no number of the game is typed: the chips are the binder's `SECTION_CHIPS`, the files the carried
// ones, the places the composer's own, the windows the families' reference windows.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import * as bindWords from '../../src/ui/bind';
import { each } from '../../src/ui/bind';
import type { BindContext } from '../../src/ui/bind';
import { SECTION_CHIPS, bind, chosenIn, entries, foundWeapons, sectionOf, shownView } from '../../src/ui/binders/codex_armoury';
import type { ArmouryView } from '../../src/ui/binders/codex_armoury';
import { compose } from '../../src/ui/compose';
import type { Control } from '../../src/ui/compose';
import { freshRunUi } from '../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { everyFile } from './binders/screens3_helpers';
import type { Carried } from './binders/screens3_helpers';
import { READS_FILES_MS } from './fit/patience';

const SCREEN = 'codex_armoury';
const CHIPS = Object.keys(SECTION_CHIPS);
/** How many faults a red line shows of all it found (the test's own). */
const SHOWN = 6;
/** A list at its rest: a place, not a number of the game. */
const REST = 0;
/** A px: a unit of the screen. */
const PX = 1;
/** Halfway between two places: a share, not a number of the game. */
const HALF = 1 / 2;
/** A control's id that no chip of the row holds (the test's own). */
const NO_CHIP = 'no chip of the row';
/** A list's name that no file of the screen holds (the test's own). */
const NO_LIST = 'no list of the file';
/** Every view asked: no chip pressed yet, and each chip pressed last. */
const PRESSED: readonly (string | undefined)[] = [undefined, ...CHIPS];
/** The time limit of a clause, its own: a clause binds every carried file once for each view asked, so the least of a test that reads the carried files once for each. */
const ASKS_MS = READS_FILES_MS * PRESSED.length;

/** The field as the binder is to read it, handed loosely so that this file is red by its expects and not by its types. */
type Begins = Readonly<Record<string, string>>;
/** The function of src/ui/bind.ts, read loosely for the same reason. */
type BeginsOf = (controls: readonly Control[], at: Readonly<Record<string, number>>) => Begins;
const beginsOf = Reflect.get(bindWords, 'beginsOf') as BeginsOf | undefined;
/** The composer's place of what a control brings, read as tests/ui/control-brings-to.test.ts reads it. */
type To = { list: string; reach: number } | undefined;
const placeOf = (c: Control): To => (c as { bringsTo?: { list: string; reach: number } }).bringsTo;

const files = everyFile(SCREEN);
const shown = shownView();
/** The account that has met everything: each file's own entry is met in it (as tests/ui/binders/codex_armoury_section_rest.test.ts). */
const whole: ArmouryView = { wallet: shown.wallet, revealed: foundWeapons(), made: entries().filter((id) => sectionOf(id) === 'evolved' || sectionOf(id) === 'fusion'), bought: [] };
const at = (f: Carried): string => `${f.moment} ${f.family}${f.size}`;
/** The chips of the sections' row: the children, of the one element that holds all four, that carry a chip's key. */
const chipsOf = (elements: LayoutElement[]): LayoutElement[] => {
  for (const el of each(elements)) {
    const chips = (el.children ?? []).filter((k) => k.text_key !== undefined && CHIPS.includes(k.text_key));
    if (CHIPS.every((key) => chips.some((c) => c.text_key === key))) return chips;
  }
  return [];
};
/** The lit chips of a row: those whose look no other chip of the row wears. */
const litIn = (elements: LayoutElement[]): string[] => chipsOf(elements).filter((c, _i, all) => all.filter((o) => o.state === c.state).length === 1).map((c) => c.text_key!);
/** The look of a chip: what a lighting may move. */
const lookOf = (c: LayoutElement): string => JSON.stringify([c.state, c.style]);
/** A chip without its look: what a lighting may not move. */
const restOf = (c: LayoutElement): string => { const { state: _state, style: _style, ...rest } = c; return JSON.stringify(rest); };

/** The road's view of a file: the whole account, the file's own entry chosen where it holds one, the section a chip pressed last named. */
function viewOf(f: Carried, pressed: string | undefined): ArmouryView {
  const sample = chosenIn(structuredClone(f.file.elements));
  const base: ArmouryView = sample === null ? whole : { ...whole, chosen: sample };
  return pressed === undefined ? base : { ...base, section: SECTION_CHIPS[pressed]! };
}
/** A copy of the file bound as the page binds it (src/ui/bound.ts), with the field where one is given. */
function boundAs(f: Carried, pressed: string | undefined, begins?: Begins): LayoutFile {
  const copy: LayoutFile = { ...f.file, elements: structuredClone(f.file.elements) };
  bind(copy.elements, { screen: SCREEN, state: null, ui: freshRunUi(), file: copy, carried: f.file, view: viewOf(f, pressed), ...(begins === undefined ? {} : { begins }) } as BindContext);
  return copy;
}
/** The chip the binder lights where the field is not given: the chip pressed last, the first where none was. */
const asToday = (pressed: string | undefined): string => pressed ?? CHIPS[0]!;

/** What the composer says of a file's chips: the list they bring, its end, and each chip's place in the row's order; null where a list of the file does not move for them. */
interface Laid { f: Carried; controls: Control[]; list: string; over: number; reach: number[]; faults: string[] }
function laidOf(f: Carried): Laid | null {
  const family = f.family as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const made = compose(boundAs(f, undefined), layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale });
  const tos = CHIPS.map((key) => { const c = made.controls.find((k) => k.id === key); return c === undefined ? undefined : placeOf(c); });
  if (tos.every((to) => to === undefined)) return null;
  const faults: string[] = [];
  const list = tos.find((to) => to !== undefined)!.list;
  CHIPS.forEach((key, i) => { if (tos[i] === undefined) faults.push(`${key} carries no place`); else if (tos[i]!.list !== list) faults.push(`${key} brings "${tos[i]!.list}", not "${list}"`); });
  const scroll = made.scrolls.find((sc) => sc.name === list);
  if (scroll === undefined) faults.push(`no list that scrolls is named "${list}"`);
  const reach = tos.map((to) => to?.reach ?? REST);
  reach.forEach((r, i) => { if (i > 0 && r < reach[i - 1]!) faults.push(`${CHIPS[i]} stands at ${r}, before ${CHIPS[i - 1]} at ${reach[i - 1]}`); });
  return { f, controls: made.controls, list, over: scroll?.over ?? REST, reach, faults };
}
/** The places asked of a list: its rest, its end, each chip's place, a px before each, halfway between neighbours and to the end. */
function placesOf(l: Laid): number[] {
  const marks = [...new Set([REST, ...l.reach, l.over])].sort((a, b) => a - b);
  const out = new Set<number>(marks);
  for (const r of l.reach) if (r - PX >= REST) out.add(r - PX);
  for (let i = 1; i < marks.length; i++) out.add(marks[i - 1]! + (marks[i]! - marks[i - 1]!) * HALF);
  return [...out].sort((a, b) => a - b);
}
/** THE ORACLE: of the chips whose place the list has reached, the one of the greatest place; of equals the later in the row. None where the list stands before every chip's place. */
function oracle(l: Laid, place: number): string | undefined {
  let best: number | undefined;
  l.reach.forEach((r, i) => { if (r <= place && (best === undefined || r >= l.reach[best]!)) best = i; });
  return best === undefined ? undefined : CHIPS[best];
}

/** The ground, laid once by the first clause that asks for it (a file that cannot be composed is that clause's red, not the file's). */
let ground: (Laid | null)[] | null = null;
const laid = (): (Laid | null)[] => (ground ??= files.map(laidOf));
const moving = (): Laid[] => laid().filter((l): l is Laid => l !== null);

describe('the Armoury: the lit chip names the section at the top of the list\'s window (row O2835)', () => {
  it('(A) a control: where a list of the file moves, each of the four chips carries a place of one list, and the places do not fall along the row', () => {
    const all = laid();
    const on = moving();
    const still = files.filter((_f, i) => all[i] === null);
    const tied = on.filter((l) => new Set(l.reach).size < l.reach.length);
    const low = on.filter((l) => l.reach[0] !== REST);
    console.log(`armoury lit chip, the ground: ${files.length} carried files; ${on.length} with a list that moves for the chips, ${still.length} with none${still.length > 0 ? ` (${still.slice(0, SHOWN).map(at).join(', ')})` : ''}; ${tied.length} in which two chips carry one place${tied.length > 0 ? ` (${tied.slice(0, SHOWN).map((l) => `${at(l.f)}: ${l.reach.join(' ')} of ${l.over}`).join(' | ')})` : ''}; ${low.length} whose first chip's place is not the list's rest`);
    const lost = on.flatMap((l) => l.faults.map((fault) => `${at(l.f)}: ${fault}`));
    expect(files.length).toBeGreaterThan(0);
    expect(on.length, 'no carried file holds a list that moves for the chips: nothing is held below').toBeGreaterThan(0);
    expect(lost.length, `${lost.length} faults of the ground: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
  }, ASKS_MS);

  it('(B) with the field handed, the one chip lit is the chip it names, at every place of the list, whatever chip was pressed last', () => {
    const lost: string[] = [];
    let asked = 0;
    let other = 0;
    let bound = 0;
    const on = moving();
    for (const l of on) {
      // What the binder lights hangs on the file, the chip pressed last and the chip the field names, not on the place: each such lighting is bound once.
      const lights = new Map<string, string[]>();
      for (const place of placesOf(l)) {
        const want = oracle(l, place);
        if (want === undefined) continue;
        for (const pressed of PRESSED) {
          asked += 1;
          if (want !== asToday(pressed)) other += 1;
          const key: string = JSON.stringify([pressed ?? null, want]);
          if (!lights.has(key)) { bound += 1; lights.set(key, litIn(boundAs(l.f, pressed, { [l.list]: want }).elements)); }
          const lit: string[] = lights.get(key)!;
          if (lit.length !== 1 || lit[0] !== want) lost.push(`${at(l.f)}, list at ${place} of ${l.over}, pressed ${pressed ?? 'none'}: lit ${lit.length === 0 ? 'none alone' : lit.join(' and ')}, the window begins in ${want}`);
        }
      }
    }
    console.log(`armoury lit chip, (B): ${asked} lightings asked on ${on.length} files (${bound} bound: one for each file, chip pressed last and chip named); in ${other} of them the section at the window's top is not the one lit today; ${lost.length} not lit as the field names`);
    expect(asked).toBeGreaterThan(0);
    expect(other, 'no place asked stands under another section than the one lit today: the clause would hold nothing').toBeGreaterThan(0);
    expect(lost.length, `${lost.length} of ${asked} lightings do not name the section at the window's top: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
  }, ASKS_MS);

  it('(C) `beginsOf` names for the list the chip of the greatest place the list has reached, of equals the later; a list with no place given is read at its rest', () => {
    expect(typeof beginsOf, 'src/ui/bind.ts exports no function `beginsOf`').toBe('function');
    const lost: string[] = [];
    let asked = 0;
    const on = moving();
    for (const l of on) {
      for (const place of placesOf(l)) {
        asked += 1;
        const got = beginsOf!(l.controls, { [l.list]: place });
        const want = oracle(l, place);
        if (got[l.list] !== want) lost.push(`${at(l.f)}, list at ${place} of ${l.over}: ${got[l.list] ?? 'none'}, the oracle ${want ?? 'none'}`);
      }
      const named = new Set(l.controls.flatMap((c) => { const to = placeOf(c); return to === undefined ? [] : [to.list]; }));
      const bare = beginsOf!(l.controls, {});
      if (bare[l.list] !== oracle(l, REST)) lost.push(`${at(l.f)}, no place given: ${bare[l.list] ?? 'none'}, the oracle at the rest ${oracle(l, REST) ?? 'none'}`);
      for (const name of Object.keys(bare)) if (!named.has(name)) lost.push(`${at(l.f)}: names "${name}", a list no control brings`);
    }
    console.log(`armoury lit chip, (C): ${asked} places asked on ${on.length} files; ${lost.length} not as the oracle`);
    expect(asked).toBeGreaterThan(0);
    expect(lost.length, `${lost.length} answers of beginsOf are not the oracle's: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
  }, ASKS_MS);

  it('(D) a control: the field absent, empty, naming a control that is no chip of the row, or naming a true chip under a list the file does not hold lights as today, on every carried file', () => {
    const lost: string[] = [];
    let asked = 0;
    const all = laid();
    let fields = 0;
    for (const [i, f] of files.entries()) for (const pressed of PRESSED) {
      // A true chip that is not the one lit today, named under a list the file does not hold.
      const stray = CHIPS.find((chip) => chip !== asToday(pressed))!;
      const given: readonly (readonly [string, Begins | undefined])[] = [['absent', undefined], ['empty', {}], ['naming no chip', { [all[i]?.list ?? NO_LIST]: NO_CHIP }], ['naming a chip under no list of the file', { [NO_LIST]: stray }]];
      fields = given.length;
      for (const [how, begins] of given) {
        asked += 1;
        const lit = litIn(boundAs(f, pressed, begins).elements);
        if (lit.length !== 1 || lit[0] !== asToday(pressed)) lost.push(`${at(f)}, the field ${how}, pressed ${pressed ?? 'none'}: lit ${lit.length === 0 ? 'none alone' : lit.join(' and ')}`);
      }
    }
    expect(asked).toBe(files.length * PRESSED.length * fields);
    expect(lost.length, `${lost.length} of ${asked} lightings are not as today: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
  }, ASKS_MS);

  it('(E) a control: a lighting by the field moves the look alone: the row holds the file\'s looks, each as often, and no chip\'s box, size, words or name moves', () => {
    let lightings = 0;
    const on = moving();
    for (const l of on) {
      const was = chipsOf(boundAs(l.f, undefined).elements);
      for (const chip of CHIPS) {
        const now = chipsOf(boundAs(l.f, undefined, { [l.list]: chip }).elements);
        lightings += 1;
        expect(now.map(restOf), `${at(l.f)}, ${chip}`).toEqual(was.map(restOf));
        expect(now.map(lookOf).sort(), `${at(l.f)}, ${chip}`).toEqual(was.map(lookOf).sort());
      }
    }
    expect(lightings).toBe(on.length * CHIPS.length);
  }, ASKS_MS);
});
