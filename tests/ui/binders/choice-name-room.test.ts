// ROW O2912 OF THE KEEPER'S LIST: THE NAME OF A CARD OF A CHANGE TAKES THE LINES ITS OWN WORDS TELL
// (src/ui/choice-name-room.ts; floor reader 1's tests/ui/choice-badge-name.test.ts holds the iPad at the largest
// Text size by what is drawn; this file holds the binder's own lay in every carried file of the screen).
// WHAT IS READ, with no page: a new ride is given a chest that offers two changes, for every change of the data
// once first and once second (as floor reader 1's file gives them), and every carried file of the screen (the
// four shapes, the three Text sizes, the three moments) is bound by the screen's binder for each.
// THE LINES OF A NAME: the composer's own (src/ui/line-break.ts `linesTold`), in the room's width at the file's
// Text size. A LINE'S HEIGHT: the word's size by its line height, as the files' own rooms are composed.
// No word and no number of the game is typed: the numbers below are the test's own.
import '../fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { fusions, settingNumber, weapons } from '../../../src/data/index';
import type { DataId, State } from '../../../src/sim/contract/index';
import { each } from '../../../src/ui/bind';
import { bind, screens } from '../../../src/ui/binders/evolve_fuse_choice';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { linesTold } from '../../../src/ui/line-break';
import { PLAIN_RULE, paintMiddle } from '../../../src/ui/plain-rule';
import { LINE_HEIGHT, widths } from '../../../src/ui/own-words';
import { sizeAt } from '../../../src/ui/text-size';
import { makeCore } from '../../app/helpers';
import { READS_FILES_MS } from '../fit/patience';
import { WINDOWS, boundBy, everyFile } from './screens3_helpers';

const SCREEN = screens[0];
const [X, Y, W, H] = [0, 1, 2, 3];
const HALF = 2;
/** What a sum of the files' half units may lose. */
const HAIR = 1e-3;
/** How many of the faults are said in a failing line. */
const SAID = 6;
const KEY_BADGE = 'run.chest.choice_badge_';
/** The changes, by the data: the evolved form of every weapon, then every fusion. */
const CHANGES = [...Object.values(weapons).map((w) => w!.armoury['Evolved ID']).filter((id) => typeof id === 'string' && id !== ''), ...Object.keys(fusions)] as DataId[];

const kids = (el: LayoutElement): LayoutElement[] => el.children ?? [];
const isCard = (el: LayoutElement): boolean => el.role === 'row' && kids(el).some((k) => k.text_key?.startsWith(KEY_BADGE) === true);
const badgeOf = (card: LayoutElement): LayoutElement => kids(card).find((k) => k.text_key?.startsWith(KEY_BADGE) === true)!;
/** The card's name: the first word after its badge (a carried card names it by `name_id`, a bound one by its text). */
const nameIn = (card: LayoutElement): LayoutElement => { const all = kids(card); return all.slice(all.indexOf(badgeOf(card)) + 1).find((k) => k.size !== undefined && k.box !== undefined)!; };
const foot = (el: LayoutElement): number => el.box![Y]! + el.box![H]!;
const meetAcross = (a: LayoutElement, b: LayoutElement): boolean => a.box![X]! < b.box![X]! + b.box![W]! - HAIR && b.box![X]! < a.box![X]! + a.box![W]! - HAIR;
const lineHigh = (name: LayoutElement, file: LayoutFile): number => sizeAt(name, file) * (name.line_height ?? LINE_HEIGHT);
/** The height of a room of so many lines, up to the next half unit, as the files' own rooms stand. */
const roomOf = (lines: number, name: LayoutElement, file: LayoutFile): number => Math.ceil(lines * lineHigh(name, file) * HALF - HAIR) / HALF;

/** One look: a carried file bound for two changes. */
interface Look { at: string; file: LayoutFile; carried: LayoutElement[]; bound: LayoutElement[] }
const looks: Look[] = [];

beforeAll(async () => {
  await widths();
  const core = makeCore(WINDOWS[0]!);
  core.act('menu.title.ride');
  core.step();
  const state: State = core.state()!;
  const id = state.field.chests.length;
  state.field.chests.push({ id, pos: { ...state.rider.pos }, source: 'elite', baseGold: settingNumber('war_chest_gold'), opened: false, touched: true });
  CHANGES.forEach((change, c) => {
    const choices = [change, CHANGES[(c + 1) % CHANGES.length]!];
    state.run.overlay = { kind: 'chest', chestId: id, stage: 'choice', count: choices.length, choices, places: [], redraws: 0, inputFrom: state.run.gateTick };
    for (const { moment, family, size, file } of everyFile(SCREEN)) looks.push({ at: `${moment} ${family}${size} [${choices.join(', ')}]`, file, carried: file.elements, bound: boundBy(bind, SCREEN, file, state) });
  });
}, READS_FILES_MS);

/** The cards a look shows, each with the card of the carried file it was made of (the same place of the file). */
function cardsOf(look: Look): { card: LayoutElement; was: LayoutElement }[] {
  const was = [...each(look.carried)].filter(isCard);
  return [...each(look.bound)].filter(isCard).map((card, i) => ({ card, was: was[i]! })).filter(({ card }) => card.hidden !== true);
}
/** The windows of a look that hold cards of their own (the run that scrolls), each with the carried file's: in the file's order. */
function runsOf(look: Look): { now: LayoutElement; old: LayoutElement }[] {
  const held = (list: LayoutElement[]): LayoutElement[] => [...each(list)].filter((el) => !isCard(el) && el.clip !== undefined && kids(el).some(isCard));
  const was = held(look.carried);
  return held(look.bound).map((now, i) => ({ now, old: was[i]! }));
}
/** The first thing the file lays under its cards: the least top of what begins at their lowest foot or under it, and meets one of them across. */
function floorOf(carried: LayoutElement[]): number {
  const cards = carried.filter(isCard);
  const low = Math.max(...cards.map(foot));
  return Math.min(Infinity, ...carried.filter((el) => !isCard(el) && el.box !== undefined && el.hidden !== true && el.box[Y]! >= low - HAIR && cards.some((c) => meetAcross(c, el))).map((el) => el.box![Y]!));
}

/** A thing of a card that is asked: a word or a picture (a hair line of the file is laid as the kit's rule by the binder, src/ui/plain-rule.ts). */
const asked = (el: LayoutElement): boolean => el.box !== undefined && (el.size !== undefined || el.picture !== undefined);
/** What the file lays under a card's name and in its column (its middle across lies in the name's width): every thing with a box, shown or taken off, in the file's order down the card. */
const underName = (card: LayoutElement): LayoutElement[] => {
  const name = nameIn(card);
  const inColumn = (el: LayoutElement): boolean => { const mid = el.box![X]! + el.box![W]! / HALF; return mid >= name.box![X]! - HAIR && mid <= name.box![X]! + name.box![W]! + HAIR; };
  return kids(card).filter((el) => el !== name && el.box !== undefined && el.box[Y]! >= foot(name) - HAIR && inColumn(el)).sort((p, q) => p.box![Y]! - q.box![Y]!);
};
/** The room the file leaves under `at` (a foot in the card) before the next thing of the name's column, shown or not; nought where nothing follows. */
const gapUnder = (was: LayoutElement, at: number): number => { const next = underName(was).filter((el) => el.box![Y]! >= at - HAIR).map((el) => el.box![Y]!); return next.length === 0 ? 0 : Math.min(...next) - at; };
/** The foot of the last thing the file lays in the name's column, the name's own where nothing stands under it. */
const lastFoot = (was: LayoutElement): number => Math.max(foot(nameIn(was)), ...underName(was).map(foot));
/** By how much the name's room of a card stands taller than the file's. */
const roomGrown = (c: { card: LayoutElement; was: LayoutElement }): number => nameIn(c.card).box![H]! - nameIn(c.was).box![H]!;
/**
 * Where a thing stands down its card: the top of a word or a picture; of a hair line, the middle of the line, which
 * is the middle of the paint of the kit's rule the binder lays in its place (src/ui/plain-rule.ts `layPlainRule`).
 */
const placeOf = (el: LayoutElement): number => (asked(el) ? el.box![Y]! : el.box![Y]! + el.box![H]! * (el.part === PLAIN_RULE ? paintMiddle(PLAIN_RULE) : 1 / HALF));
/** Every thing a card shows under its name, a hair line too, each with the file's own: in the file's order. */
function standUnder(c: { card: LayoutElement; was: LayoutElement }): { now: LayoutElement; old: LayoutElement }[] {
  const left = [...kids(c.card)];
  // A card names its two hair lines alike: each of the file's is met by the first of the name not yet taken.
  return underName(c.was).map((old) => { const at = left.findIndex((el) => el.name === old.name); return { old, now: at < 0 ? undefined : left.splice(at, 1)[0] }; }).filter((p): p is { now: LayoutElement; old: LayoutElement } => p.now !== undefined && p.now.hidden !== true && p.now.box !== undefined);
}
/** The words and pictures a card shows under its name, each with the file's own: in the file's order. */
function shownUnder(c: { card: LayoutElement; was: LayoutElement }): { now: LayoutElement; old: LayoutElement }[] {
  return underName(c.was).filter(asked).map((old) => ({ old, now: kids(c.card).find((el) => el.name === old.name) })).filter((p): p is { now: LayoutElement; old: LayoutElement } => p.now !== undefined && p.now.hidden !== true && p.now.box !== undefined);
}
/**
 * A line under the name stands in a room taller than the file's: ROW O3292 gives every line of a card the room of
 * its own lines as the name has it, and tests/ui/binders/choice-line-room.test.ts holds those cards (no word on
 * another, each inside its card, no room under its own lines). The two clauses below that ask the file's own
 * heights under the name are asked of the cards where the name alone is given room, or no word at all.
 */
const lineGrown = (c: { card: LayoutElement; was: LayoutElement }): boolean => shownUnder(c).some(({ now, old }) => now.box![H]! > old.box![H]! + HAIR);

describe('O2912: the name of a card of a change takes the lines its own words tell', () => {
  it('the looks are read: every carried file of the screen, for every change first and second', () => {
    // ROW O4085: the looks counted against the two lists that made them could not fall; that a look was read is asked.
    expect(looks.length).toBeGreaterThan(0);
    expect(looks.every((look) => cardsOf(look).length > 0)).toBe(true);
  }, READS_FILES_MS);

  it('the room of every name is as high as the lines the composer tells it, in every file and for every change', () => {
    const short: string[] = [];
    let grown = 0, roomed = 0;
    for (const look of looks) {
      const cramped = cardsOf(look).filter(({ card }) => {
        const name = nameIn(card);
        const lines = linesTold(name, look.file, String(name.text))?.length ?? 1;
        return name.box![H]! < roomOf(lines, name, look.file) - HAIR;
      });
      if (cardsOf(look).some(({ card, was }) => card.box![H]! > was.box![H]! + HAIR)) grown += 1;
      if (cardsOf(look).some((c) => roomGrown(c) > HAIR)) roomed += 1;
      if (cramped.length > 0) short.push(`${look.at}: ${cramped.map(({ card }) => `"${String(nameIn(card).text)}" in a room ${nameIn(card).box![H]} high`).join('; ')}`);
    }
    console.log(`O2912: ${looks.length} looks, ${roomed} with a name given room, ${grown} of them with a card grown`);
    expect(roomed, 'some name is given room').toBeGreaterThan(0);
    expect(short.slice(0, SAID), `${short.length} looks hold a name in a room too low for its lines`).toEqual([]);
  }, READS_FILES_MS);

  it('no card stands on another of its column, and none passes the first thing the file lays under the cards', () => {
    const wrong: string[] = [];
    for (const look of looks) {
      const cards = cardsOf(look).map(({ card }) => card);
      const floor = floorOf(look.carried);
      for (const a of cards) {
        if (foot(a) > floor + HAIR) wrong.push(`${look.at}: "${a.name}" ends at ${foot(a)}, under ${floor}`);
        for (const b of cards) if (a !== b && meetAcross(a, b) && a.box![Y]! < b.box![Y]! && foot(a) > b.box![Y]! + HAIR) wrong.push(`${look.at}: "${a.name}" ends at ${foot(a)}, on "${b.name}" at ${b.box![Y]}`);
      }
    }
    expect(wrong.slice(0, SAID), `${wrong.length} cards stand where they may not`).toEqual([]);
  }, READS_FILES_MS);

  it('the room between two cards of a column is the file\'s own, and the cards of a row are of one height', () => {
    const wrong: string[] = [];
    for (const look of looks) {
      const cards = cardsOf(look);
      for (const a of cards) for (const b of cards) {
        if (a === b) continue;
        const under = meetAcross(a.was, b.was) && b.was.box![Y]! >= foot(a.was) - HAIR;
        if (under && Math.abs((b.card.box![Y]! - foot(a.card)) - (b.was.box![Y]! - foot(a.was))) > HAIR) wrong.push(`${look.at}: the room under "${a.card.name}" is ${b.card.box![Y]! - foot(a.card)}, the file's ${b.was.box![Y]! - foot(a.was)}`);
        const row = Math.abs(a.was.box![Y]! - b.was.box![Y]!) <= HAIR && Math.abs(a.was.box![H]! - b.was.box![H]!) <= HAIR;
        if (row && (Math.abs(a.card.box![H]! - b.card.box![H]!) > HAIR || Math.abs(a.card.box![Y]! - b.card.box![Y]!) > HAIR)) wrong.push(`${look.at}: "${a.card.name}" and "${b.card.name}" of one row stand ${a.card.box![H]} and ${b.card.box![H]} high`);
      }
    }
    expect(wrong.slice(0, SAID), `${wrong.length} faults of the cards' places`).toEqual([]);
  }, READS_FILES_MS);

  it('a look where no word of a card is given room stands as its file lays it: every card\'s box and the boxes of all it holds', () => {
    const wrong: string[] = [];
    let seen = 0;
    for (const look of looks) {
      if (cardsOf(look).some((c) => roomGrown(c) > HAIR || lineGrown(c))) continue;
      seen += 1;
      for (const { card, was } of cardsOf(look)) {
        const [now, then] = [[...each([card])], [...each([was])]];
        // The binder lays a light behind a picture: the things the file itself holds are found by their names.
        for (const old of then) {
          const same = now.find((el) => el.name === old.name);
          // Asked of the words and the pictures: a hair line of the file is laid as the kit's rule by the binder (src/ui/plain-rule.ts).
          if (same === undefined || old.box === undefined || same.box === undefined || same === card || (old.size === undefined && old.picture === undefined)) continue;
          // A badge takes the width of its own word (src/ui/binders/g2/badge-plate.ts): its place up and down and its height are asked.
          if (Math.abs(same.box[Y]! - old.box[Y]!) > HAIR || Math.abs(same.box[H]! - old.box[H]!) > HAIR) wrong.push(`${look.at}: "${old.name}" of "${card.name}" stands at ${same.box[Y]}, ${same.box[H]} high; the file's ${old.box[Y]}, ${old.box[H]}`);
        }
        if (Math.abs(card.box![Y]! - was.box![Y]!) > HAIR || Math.abs(card.box![H]! - was.box![H]!) > HAIR) wrong.push(`${look.at}: "${card.name}" stands at ${card.box![Y]}, ${card.box![H]} high; the file's ${was.box![Y]}, ${was.box![H]}`);
      }
    }
    expect(seen, 'some look gives no word room').toBeGreaterThan(0);
    expect(wrong.slice(0, SAID), `${wrong.length} things moved in ${seen} looks where no word needs room`).toEqual([]);
  }, READS_FILES_MS);

  it('in a card whose name is given room, the name and the badge begin where they stood, and what has no words and stands in the middle of the card\'s height stands in the middle still', () => {
    const wrong: string[] = [];
    let seen = 0;
    for (const look of looks) for (const c of cardsOf(look)) {
      if (roomGrown(c) <= HAIR) continue;
      seen += 1;
      const { card, was } = c;
      const [name, oldName] = [nameIn(card), nameIn(was)];
      if (Math.abs(name.box![Y]! - oldName.box![Y]!) > HAIR) wrong.push(`${look.at}: the name of "${card.name}" begins at ${name.box![Y]}, the file's ${oldName.box![Y]}`);
      if (Math.abs(badgeOf(card).box![Y]! - badgeOf(was).box![Y]!) > HAIR) wrong.push(`${look.at}: the badge of "${card.name}" stands at ${badgeOf(card).box![Y]}, the file's ${badgeOf(was).box![Y]}`);
      for (const old of kids(was)) {
        const same = kids(card).find((el) => el.name === old.name);
        if (same === undefined || same.hidden === true || old.box === undefined || same.box === undefined || old === oldName || old.picture === undefined || underName(was).includes(old)) continue;
        const centred = Math.abs(old.box[Y]! + old.box[H]! / HALF - was.box![H]! / HALF) <= HAIR;
        if (centred && Math.abs(same.box[Y]! + same.box[H]! / HALF - card.box![H]! / HALF) > HAIR) wrong.push(`${look.at}: "${old.name}" of "${card.name}" stands off the middle of the card's height`);
        if (!centred && Math.abs(same.box[Y]! - old.box[Y]!) > HAIR) wrong.push(`${look.at}: "${old.name}" of "${card.name}", beside the name, stands at ${same.box[Y]}, the file's ${old.box[Y]}`);
      }
      // The light the binder lays behind a picture keeps the picture's middle.
      for (const el of kids(card)) {
        const lit = kids(card).find((k) => k !== el && k.picture !== undefined && el.picture === undefined && el.box !== undefined && k.box !== undefined && !kids(was).some((o) => o.name === el.name) && Math.abs(k.box[X]! + k.box[W]! / HALF - (el.box[X]! + el.box[W]! / HALF)) <= HAIR);
        if (lit !== undefined && Math.abs(lit.box![Y]! + lit.box![H]! / HALF - (el.box![Y]! + el.box![H]! / HALF)) > HAIR) wrong.push(`${look.at}: the light "${el.name}" of "${card.name}" left the middle of its picture`);
      }
    }
    expect(seen, 'some name is given room').toBeGreaterThan(0);
    expect(wrong.slice(0, SAID), `${wrong.length} faults inside the cards whose name is given room`).toEqual([]);
  }, READS_FILES_MS);

  it('where the name alone is given room, what a card shows under it keeps its order and comes down only: no nearer to the name, to the thing over it or to the card\'s foot than the file lays it', () => {
    const wrong: string[] = [];
    let seen = 0;
    for (const look of looks) for (const c of cardsOf(look)) {
      const by = roomGrown(c);
      if (by <= HAIR || lineGrown(c)) continue;
      seen += 1;
      const { card, was } = c;
      const parts = shownUnder(c);
      let over = { now: foot(nameIn(card)), old: foot(nameIn(was)), moved: by, name: 'the name' };
      for (const { now, old } of parts) {
        const moved = now.box![Y]! - old.box![Y]!;
        if (moved < -HAIR || moved > over.moved + HAIR) wrong.push(`${look.at}: "${old.name}" of "${card.name}" stands ${moved} lower than in the file, under a thing ${over.moved} lower`);
        // A thing beside the one over it (their rooms meet up and down in the file) stands as it stood by it.
        const beside = old.box![Y]! < over.old - HAIR;
        if (!beside && now.box![Y]! - over.now < gapUnder(was, over.old) - HAIR) wrong.push(`${look.at}: "${old.name}" of "${card.name}" stands ${now.box![Y]! - over.now} under ${over.name}; the file leaves ${gapUnder(was, over.old)} there`);
        if (Math.abs(now.box![H]! - old.box![H]!) > HAIR) wrong.push(`${look.at}: "${old.name}" of "${card.name}" is ${now.box![H]} high, the file's ${old.box![H]}`);
        if (foot(now) > over.now || !beside) over = { now: Math.max(foot(now), beside ? over.now : 0), old: Math.max(foot(old), beside ? over.old : 0), moved, name: `"${old.name}"` };
      }
      const margin = was.box![H]! - lastFoot(was);
      if (card.box![H]! - over.now < margin - HAIR) wrong.push(`${look.at}: the last thing of "${card.name}" ends ${card.box![H]! - over.now} over the card's foot; the file leaves ${margin}`);
    }
    expect(seen, 'some card gives its name alone room').toBeGreaterThan(0);
    expect(wrong.slice(0, SAID), `${wrong.length} faults under the names given room, of ${seen} cards`).toEqual([]);
  }, READS_FILES_MS);

  it('the room is taken where the card has it free (where a thing the binder took off stood, and at its foot): a thing comes down only when pushed, and a row of cards grows only by what its neediest card lacks', () => {
    const wrong: string[] = [];
    let free = 0;
    for (const look of looks) {
      const cards = cardsOf(look);
      const packed = new Map<LayoutElement, boolean>();
      for (const c of cards) {
        const by = roomGrown(c);
        if (by <= HAIR) continue;
        const { card, was } = c;
        let over = { now: foot(nameIn(card)), old: foot(nameIn(was)) };
        let tight = true;
        // A hair line the card shows between two of its words is a thing over the word under it (the files of the
        // run that scrolls lay one under the name): it is asked as the words are, by its middle.
        // PICK J36 (the clause's rule names words and pictures; the files lay a hair line too, and the binder lays
        // the kit's rule in its place, src/ui/plain-rule.ts): the push is asked of every thing the card shows under
        // its name, a hair line by the middle of its paint. To undo: walk the words and the pictures alone.
        for (const { now, old } of standUnder(c)) {
          const moved = placeOf(now) - placeOf(old);
          const beside = old.box![Y]! < over.old - HAIR;
          const gap = old.box![Y]! + moved - over.now;
          if (!beside && moved > HAIR && Math.abs(gap - gapUnder(was, over.old)) > HAIR) wrong.push(`${look.at}: "${old.name}" of "${card.name}" came down ${moved} and stands ${gap} under the thing over it; pushed, it would stand ${gapUnder(was, over.old)} under`);
          if (!beside && moved <= HAIR) tight = false;
          over = { now: Math.max(asked(old) ? foot(now) : foot(old) + moved, beside ? over.now : 0), old: Math.max(foot(old), beside ? over.old : 0) };
        }
        const margin = was.box![H]! - lastFoot(was);
        packed.set(card, tight && Math.abs(card.box![H]! - over.now - margin) <= HAIR);
        if (card.box![H]! <= was.box![H]! + HAIR) free += 1;
      }
      // A row taller than the file's holds a card packed down to its foot.
      for (const c of cards) {
        if (c.card.box![H]! <= c.was.box![H]! + HAIR) continue;
        const row = cards.filter((o) => Math.abs(o.was.box![Y]! - c.was.box![Y]!) <= HAIR && Math.abs(o.was.box![H]! - c.was.box![H]!) <= HAIR);
        if (!row.some((o) => packed.get(o.card) === true)) wrong.push(`${look.at}: "${c.card.name}" stands ${c.card.box![H]! - c.was.box![H]!} taller than the file's, and no card of its row is full to its foot`);
      }
    }
    console.log(`O2912: ${free} cards took the room of their name's lines inside the card, no taller for it`);
    expect(free, 'some card has the room free inside').toBeGreaterThan(0);
    expect(wrong.slice(0, SAID), `${wrong.length} things moved further than pushed`).toEqual([]);
  }, READS_FILES_MS);

  it('the cards of one row give their names one room, so the words under them stand level', () => {
    const wrong: string[] = [];
    for (const look of looks) {
      const cards = cardsOf(look);
      for (const a of cards) for (const b of cards) {
        if (a === b) continue;
        const row = Math.abs(a.was.box![Y]! - b.was.box![Y]!) <= HAIR && Math.abs(a.was.box![H]! - b.was.box![H]!) <= HAIR;
        if (!row || Math.abs(nameIn(a.was).box![H]! - nameIn(b.was).box![H]!) > HAIR) continue;
        if (Math.abs(nameIn(a.card).box![H]! - nameIn(b.card).box![H]!) > HAIR) wrong.push(`${look.at}: the names of "${a.card.name}" and "${b.card.name}" of one row have rooms ${nameIn(a.card).box![H]} and ${nameIn(b.card).box![H]} high`);
      }
    }
    expect(wrong.slice(0, SAID), `${wrong.length} rows of cards with uneven names`).toEqual([]);
  }, READS_FILES_MS);

  it('in a run that scrolls down, the window is told as much longer as the foot of its last card comes down, and stands where the file lays it', () => {
    const wrong: string[] = [];
    let grown = 0;
    for (const look of looks) for (const { now, old } of runsOf(look)) {
      if (old.clip === 'x' || old.content_h === undefined) continue;
      const cards = kids(now).filter(isCard).map((card, i) => ({ card, was: kids(old).filter(isCard)[i]! })).filter(({ card }) => card.hidden !== true);
      const by = Math.max(...cards.map(({ card }) => foot(card))) - Math.max(...cards.map(({ was }) => foot(was)));
      if (by > HAIR) grown += 1;
      if (Math.abs(now.content_h! - old.content_h - by) > HAIR) wrong.push(`${look.at}: the cards end ${by} lower and the window is told ${now.content_h! - old.content_h} longer`);
      if (JSON.stringify(now.box) !== JSON.stringify(old.box)) wrong.push(`${look.at}: the window stands at ${JSON.stringify(now.box)}, the file's ${JSON.stringify(old.box)}`);
    }
    console.log(`O2912: ${grown} runs that scroll down grew with a card`);
    expect(grown, 'some run grew').toBeGreaterThan(0);
    expect(wrong.slice(0, SAID), `${wrong.length} runs told a wrong length`).toEqual([]);
  }, READS_FILES_MS);

  it('in a run that pans across, no card reaches lower than the file lays its cards, and the window stands where the file lays it', () => {
    const wrong: string[] = [];
    let seen = 0, roomed = 0;
    for (const look of looks) for (const { now, old } of runsOf(look)) {
      if (old.clip !== 'x') continue;
      seen += 1;
      const low = Math.max(...kids(old).filter(isCard).map(foot));
      const shown = kids(now).filter(isCard).map((card, i) => ({ card, was: kids(old).filter(isCard)[i]! })).filter(({ card }) => card.hidden !== true);
      if (shown.some((c) => roomGrown(c) > HAIR)) roomed += 1;
      for (const { card } of shown) if (foot(card) > low + HAIR) wrong.push(`${look.at}: "${card.name}" ends at ${foot(card)}, the file's cards at ${low}`);
      if (JSON.stringify(now.box) !== JSON.stringify(old.box) || now.content_w !== old.content_w) wrong.push(`${look.at}: the window stands at ${JSON.stringify(now.box)}, ${now.content_w} long; the file's ${JSON.stringify(old.box)}, ${old.content_w}`);
    }
    console.log(`O2912: ${seen} runs that pan across, ${roomed} with a name given room inside its card`);
    expect(seen, 'some run pans across').toBeGreaterThan(0);
    expect(roomed, 'some name of such a run is given room').toBeGreaterThan(0);
    expect(wrong.slice(0, SAID), `${wrong.length} faults of the runs that pan across`).toEqual([]);
  }, READS_FILES_MS);
});
