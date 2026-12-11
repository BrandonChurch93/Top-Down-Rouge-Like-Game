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
  const was = look.carried.filter(isCard);
  return look.bound.filter(isCard).map((card, i) => ({ card, was: was[i]! })).filter(({ card }) => card.hidden !== true);
}
/** The first thing the file lays under its cards: the least top of what begins at their lowest foot or under it, and meets one of them across. */
function floorOf(carried: LayoutElement[]): number {
  const cards = carried.filter(isCard);
  const low = Math.max(...cards.map(foot));
  return Math.min(Infinity, ...carried.filter((el) => !isCard(el) && el.box !== undefined && el.hidden !== true && el.box[Y]! >= low - HAIR && cards.some((c) => meetAcross(c, el))).map((el) => el.box![Y]!));
}

/**
 * Whether the file has the room for the names of a look, by the file's own boxes: each card needs what its name's lines need over its room, a row of
 * cards (one top and one height) the most of its cards, and a card stands lower by all the rows over it in its column need; none may then end under
 * the first thing the file lays under the cards.
 */
function hasRoom(look: Look): boolean {
  const cards = cardsOf(look);
  const need = (c: { card: LayoutElement; was: LayoutElement }): number => { const [name, old] = [nameIn(c.card), nameIn(c.was)]; return Math.max(0, roomOf(linesTold(name, look.file, String(name.text))?.length ?? 1, old, look.file) - old.box![H]!); };
  const inRow = (a: LayoutElement, b: LayoutElement): boolean => Math.abs(a.box![Y]! - b.box![Y]!) <= HAIR && Math.abs(a.box![H]! - b.box![H]!) <= HAIR;
  const rowNeed = (c: { was: LayoutElement }): number => Math.max(...cards.filter((o) => inRow(o.was, c.was)).map(need));
  const floor = floorOf(look.carried);
  return cards.every((c) => {
    const over = cards.filter((o) => meetAcross(o.was, c.was) && foot(o.was) <= c.was.box![Y]! + HAIR);
    const rows = over.filter((o, i) => over.findIndex((p) => inRow(p.was, o.was)) === i);
    return foot(c.was) + rows.reduce((sum, o) => sum + rowNeed(o), 0) + rowNeed(c) <= floor + HAIR;
  });
}

describe('O2912: the name of a card of a change takes the lines its own words tell', () => {
  it('the looks are read: every carried file of the screen, for every change first and second', () => {
    expect(looks.length).toBe(CHANGES.length * everyFile(SCREEN).length);
    expect(looks.every((look) => cardsOf(look).length > 0)).toBe(true);
  }, READS_FILES_MS);

  it('the room of every name is as high as the lines the composer tells it, or the cards had no room to grow', () => {
    const short: string[] = [];
    const held = new Set<string>();
    let grown = 0;
    for (const look of looks) {
      const cramped = cardsOf(look).filter(({ card }) => {
        const name = nameIn(card);
        const lines = linesTold(name, look.file, String(name.text))?.length ?? 1;
        return name.box![H]! < roomOf(lines, name, look.file) - HAIR;
      });
      if (cardsOf(look).some(({ card, was }) => card.box![H]! > was.box![H]! + HAIR)) grown += 1;
      if (cramped.length === 0) continue;
      // Left as laid only where the cards, grown, would pass what the file lays under them.
      if (!hasRoom(look)) { held.add(look.at.split(' [')[0]!); continue; }
      short.push(`${look.at}: ${cramped.map(({ card }) => `"${String(nameIn(card).text)}" in a room ${nameIn(card).box![H]} high`).join('; ')}`);
    }
    console.log(`O2912: ${looks.length} looks, ${grown} with a card grown; files with no room under their cards for some change: ${held.size === 0 ? 'none' : [...held].sort().join(', ')}`);
    expect(grown, 'some card is given room').toBeGreaterThan(0);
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

  it('a card whose name is given no room stands as its file lays it: its box and the boxes of all it holds', () => {
    const wrong: string[] = [];
    for (const look of looks) {
      if (cardsOf(look).some(({ card, was }) => card.box![H]! > was.box![H]! + HAIR)) continue;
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
    expect(wrong.slice(0, SAID), `${wrong.length} things moved in a look where no name needs room`).toEqual([]);
  }, READS_FILES_MS);

  it('in a card that grew, what the file lays in the middle of the card\'s height stands in the middle still, the badge where it stood, and what stood under the name as far under it as before', () => {
    const wrong: string[] = [];
    let asked = 0;
    for (const look of looks) for (const { card, was } of cardsOf(look)) {
      const by = nameIn(card).box![H]! - nameIn(was).box![H]!;
      if (by <= HAIR) continue;
      asked += 1;
      const [name, oldName] = [nameIn(card), nameIn(was)];
      if (Math.abs(name.box![Y]! - oldName.box![Y]!) > HAIR) wrong.push(`${look.at}: the name of "${card.name}" begins at ${name.box![Y]}, the file's ${oldName.box![Y]}`);
      if (Math.abs(badgeOf(card).box![Y]! - badgeOf(was).box![Y]!) > HAIR) wrong.push(`${look.at}: the badge of "${card.name}" stands at ${badgeOf(card).box![Y]}, the file's ${badgeOf(was).box![Y]}`);
      for (const old of kids(was)) {
        const same = kids(card).find((el) => el.name === old.name);
        // Asked of the words and the pictures, as above: a hair line of the file is laid as the kit's rule by the binder.
        if (same === undefined || old.box === undefined || same.box === undefined || old === oldName || (old.size === undefined && old.picture === undefined)) continue;
        const centred = Math.abs(old.box[Y]! + old.box[H]! / HALF - was.box![H]! / HALF) <= HAIR;
        if (old.box[Y]! >= foot(oldName) - HAIR && Math.abs((same.box[Y]! - foot(name)) - (old.box[Y]! - foot(oldName))) > HAIR) wrong.push(`${look.at}: "${old.name}" of "${card.name}" stands ${same.box[Y]! - foot(name)} under the name, the file's ${old.box[Y]! - foot(oldName)}`);
        else if (centred && old.text_key === undefined && old.size === undefined && Math.abs(same.box[Y]! + same.box[H]! / HALF - card.box![H]! / HALF) > HAIR) wrong.push(`${look.at}: "${old.name}" of "${card.name}" stands off the middle of the card's height`);
      }
      // The light the binder lays behind a picture keeps the picture's middle.
      for (const el of kids(card)) {
        const lit = kids(card).find((k) => k !== el && k.picture !== undefined && el.picture === undefined && el.box !== undefined && k.box !== undefined && !kids(was).some((o) => o.name === el.name) && Math.abs(k.box[X]! + k.box[W]! / HALF - (el.box[X]! + el.box[W]! / HALF)) <= HAIR);
        if (lit !== undefined && Math.abs(lit.box![Y]! + lit.box![H]! / HALF - (el.box![Y]! + el.box![H]! / HALF)) > HAIR) wrong.push(`${look.at}: the light "${el.name}" of "${card.name}" left the middle of its picture`);
      }
    }
    expect(asked, 'some card grew').toBeGreaterThan(0);
    expect(wrong.slice(0, SAID), `${wrong.length} faults inside the cards that grew`).toEqual([]);
  }, READS_FILES_MS);
});
