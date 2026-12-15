// ROW O3292 OF THE KEEPER'S LIST: EVERY LINE OF A CARD OF A CHANGE TAKES THE LINES ITS OWN WORDS TELL
// (src/ui/choice-name-room.ts `layLineRooms`; found by the cards' builder's tests/lands/la8/
// change-choice-words-tap.test.ts on the page's core: a card's line "what it does" or "what it uses" needs more
// height than its own box, on choices of one and of three changes).
// A carried card gives each of its words the room of its SAMPLE's lines. A change whose line tells more lines
// was drawn about the room's middle, over the line above it and the line under it; and a name of two lines in
// a card of a row that pans across, which may not grow, stood in a room of one (tests/ui/binders/
// choice-name-room.test.ts holds the names on a choice of two; this file holds every word, on a choice of one,
// of two and of three).
// WHAT IS READ, with no page: a new ride is given a chest that offers one, two and three changes, for every
// change of the data once first (the changes after it in the data's order beside it), and every carried file of
// the screen (the four shapes, the three Text sizes, the moments) is bound by the screen's binder for each.
// THE LINES OF A WORD: the composer's own (src/ui/line-break.ts `linesTold`), in the room's width at the file's
// Text size. A LINE'S HEIGHT: the word's size by its line height, as the files' own rooms are composed.
// NOT READ HERE: the pixels; which moment the page lays for a count (every file is bound for every count, the
// page's own among them); the names on a choice of two alone (the file named above).
// No word and no number of the game is typed: the numbers below are the test's own.
import '../fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { fusions, settingNumber, weapons } from '../../../src/data/index';
import type { DataId, State } from '../../../src/sim/contract/index';
import { each } from '../../../src/ui/bind';
import { bind, screens } from '../../../src/ui/binders/evolve_fuse_choice';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { linesTold } from '../../../src/ui/line-break';
import { LINE_HEIGHT, saidBy, widths } from '../../../src/ui/own-words';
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
/** The changes of a choice that are read: one, two and three. */
const COUNTS = [1, 2, 3];
/** The changes, by the data: the evolved form of every weapon, then every fusion. */
const CHANGES = [...Object.values(weapons).map((w) => w!.armoury['Evolved ID']).filter((id) => typeof id === 'string' && id !== ''), ...Object.keys(fusions)] as DataId[];

/** The evolved form of a weapon, by the data. */
const evolvedOf = (id: string): DataId[] => { const into = weapons[id]?.armoury['Evolved ID']; return typeof into === 'string' && into !== '' ? [into as DataId] : []; };
/**
 * The choices read. For each count: every change first, with the changes after it in the data's order beside
 * it; and every fusion among the evolved forms of its own parents (the first before it, the second after it),
 * as many as the count takes, so that a card of an evolution says its form can still be fused.
 */
const CHOICES: DataId[][] = COUNTS.flatMap((count) => [
  ...CHANGES.map((_, c) => Array.from({ length: count }, (__, k) => CHANGES[(c + k) % CHANGES.length]!)),
  ...Object.keys(fusions).flatMap((id) => {
    const [before, after] = fusions[id]!.parents.map(evolvedOf);
    const all = [...(before ?? []), id as DataId, ...(after ?? [])];
    return count === 1 || all.length < count ? [] : count === all.length ? [all] : [all.slice(0, count), all.slice(all.length - count)];
  }),
]);

const kids = (el: LayoutElement): LayoutElement[] => el.children ?? [];
const isBadge = (el: LayoutElement): boolean => el.text_key?.startsWith(KEY_BADGE) === true;
const isCard = (el: LayoutElement): boolean => el.role === 'row' && kids(el).some(isBadge);
const foot = (el: LayoutElement): number => el.box![Y]! + el.box![H]!;
/** The words a card shows: every shown thing of it with a size and words of its own, the badge too. */
const wordsOf = (card: LayoutElement): LayoutElement[] => kids(card).filter((el) => el.hidden !== true && el.box !== undefined && el.size !== undefined && saidBy(el) !== '');
/** The height of a room of the lines the composer tells a word, up to the next half unit, as the files' own rooms stand; null where the lines are not told. */
function roomOf(word: LayoutElement, file: LayoutFile): number | null {
  const lines = linesTold(word, file, saidBy(word))?.length;
  return lines === undefined ? null : Math.ceil(lines * sizeAt(word, file) * (word.line_height ?? LINE_HEIGHT) * HALF - HAIR) / HALF;
}
const cross = (a: LayoutElement, b: LayoutElement): boolean =>
  a.box![X]! < b.box![X]! + b.box![W]! - HAIR && b.box![X]! < a.box![X]! + a.box![W]! - HAIR && a.box![Y]! < foot(b) - HAIR && b.box![Y]! < foot(a) - HAIR;

/** One look: a carried file bound for a choice of some changes. */
interface Look { at: string; count: number; file: LayoutFile; carried: LayoutElement[]; bound: LayoutElement[] }
const looks: Look[] = [];
/** The cards a look shows. */
const cardsOf = (look: Look): LayoutElement[] => [...each(look.bound)].filter((el) => isCard(el) && el.hidden !== true && el.box !== undefined);
/** The windows of a look that hold cards of their own (the run that scrolls), each with the carried file's: in the file's order. */
function runsOf(look: Look): { now: LayoutElement; old: LayoutElement }[] {
  const held = (list: LayoutElement[]): LayoutElement[] => [...each(list)].filter((el) => !isCard(el) && el.clip !== undefined && kids(el).some(isCard));
  const was = held(look.carried);
  return held(look.bound).map((now, i) => ({ now, old: was[i]! }));
}

beforeAll(async () => {
  await widths();
  const core = makeCore(WINDOWS[0]!);
  core.act('menu.title.ride');
  core.step();
  const state: State = core.state()!;
  const id = state.field.chests.length;
  state.field.chests.push({ id, pos: { ...state.rider.pos }, source: 'elite', baseGold: settingNumber('war_chest_gold'), opened: false, touched: true });
  // Every weapon of the data is carried in its base form (no build of a ride: the binder asks of a build only
  // whether a parent of a fusion is carried so), so that every line a card can show is shown.
  const first = state.build.weapons[0]!;
  state.build.weapons = Object.keys(weapons).map((item) => ({ ...first, item, form: 'base' as const }));
  for (const choices of CHOICES) {
    state.run.overlay = { kind: 'chest', chestId: id, stage: 'choice', count: choices.length, choices, places: [], redraws: 0, inputFrom: state.run.gateTick };
    for (const { moment, family, size, file } of everyFile(SCREEN)) looks.push({ at: `${moment} ${family}${size} [${choices.join(', ')}]`, count: choices.length, file, carried: file.elements, bound: boundBy(bind, SCREEN, file, state) });
  }
}, READS_FILES_MS);

describe('O3292: every word of a card of a change stands in a room of the lines its own words tell, on a choice of one, of two and of three', () => {
  it('the looks are read: every carried file of the screen, for every change first with none, one and two changes beside it, and for every fusion among the evolved forms of its parents', () => {
    expect(CHOICES.length).toBeGreaterThan(COUNTS.length * CHANGES.length);
    expect(looks.every((look) => cardsOf(look).length > 0)).toBe(true);
    // Every line a card can show is read: the three keys of a card's words under its name.
    const shown = new Set(looks.flatMap((look) => cardsOf(look).flatMap((card) => wordsOf(card).map((word) => word.name))));
    expect(shown.size).toBeGreaterThan(COUNTS.length);
  }, READS_FILES_MS);

  it('the room of every word a card shows is as high as the lines the composer tells it, in every file and for every choice', () => {
    const short: string[] = [];
    let words = 0, cramped = 0;
    /** The looks in which some word's lines are told. */
    const told = new Set<Look>();
    for (const look of looks) for (const card of cardsOf(look)) for (const word of wordsOf(card)) {
      const room = roomOf(word, look.file);
      if (room === null) continue;
      words += 1;
      told.add(look);
      if (word.box![H]! >= room - HAIR) continue;
      cramped += 1;
      short.push(`${look.at}: "${word.name}" of "${card.name}" says \`${saidBy(word)}\` in a room ${word.box![H]} high; its lines take ${room}`);
    }
    console.log(`O3292: ${looks.length} looks, ${words} words whose lines are told, ${cramped} in a room too low`);
    // ROW O4083: the count is kept a look: a look in which the lines of no word are told is no pass.
    const bare = looks.filter((look) => !told.has(look)).map((look) => look.at);
    expect(bare.slice(0, SAID), `${bare.length} looks of ${looks.length} hold no word whose lines are told`).toEqual([]);
    expect(words).toBeGreaterThan(looks.length);
    expect(short.slice(0, SAID), `${cramped} words of ${words} stand in a room too low for their lines`).toEqual([]);
  }, READS_FILES_MS);

  it('no two words a card shows stand on one another, and each stands inside its card', () => {
    const wrong: string[] = [];
    for (const look of looks) for (const card of cardsOf(look)) {
      const words = wordsOf(card);
      for (const [i, a] of words.entries()) {
        for (const b of words.slice(i + 1)) if (cross(a, b)) wrong.push(`${look.at}: "${a.name}" and "${b.name}" of "${card.name}" stand on one another (${a.box![Y]} to ${foot(a)}, ${b.box![Y]} to ${foot(b)})`);
        if (a.box![Y]! < -HAIR || foot(a) > card.box![H]! + HAIR) wrong.push(`${look.at}: "${a.name}" of "${card.name}" stands from ${a.box![Y]} to ${foot(a)} in a card ${card.box![H]} high`);
      }
    }
    expect(wrong.slice(0, SAID), `${wrong.length} words on another or out of their card`).toEqual([]);
  }, READS_FILES_MS);

  it('a room is lower than the file lays it only in a card no taller than the file\'s cards, and never lower than its own lines', () => {
    const wrong: string[] = [];
    let closed = 0;
    for (const look of looks) {
      const tallest = Math.max(...[...each(look.carried)].filter((el) => isCard(el) && el.box !== undefined).map((el) => el.box![H]!));
      for (const card of cardsOf(look)) for (const word of wordsOf(card)) {
        // The file's own room of the word: the least any card of the file gives a thing of this name.
        const least = Math.min(...[...each(look.carried)].filter(isCard).flatMap((c) => kids(c).filter((el) => el.name === word.name && el.box !== undefined).map((el) => el.box![H]!)));
        if (word.box![H]! >= least - HAIR) continue;
        closed += 1;
        const room = roomOf(word, look.file);
        if (card.box![H]! > tallest + HAIR) wrong.push(`${look.at}: "${word.name}" of "${card.name}" stands ${word.box![H]} high, the file's least ${least}, in a card ${card.box![H]} high, taller than the file's ${tallest}`);
        if (room === null || word.box![H]! < room - HAIR) wrong.push(`${look.at}: "${word.name}" of "${card.name}" was closed to ${word.box![H]}, under its lines' ${room}`);
      }
    }
    console.log(`O3292: ${closed} rooms closed under the least the file gives a word of that name`);
    expect(wrong.slice(0, SAID), `${wrong.length} rooms closed where a card grew, or under their lines`).toEqual([]);
  }, READS_FILES_MS);

  it('a word begins higher than the file lays it only in a card no taller than the file\'s cards, and no word stands on a picture its card shows that the file keeps clear of it', () => {
    const wrong: string[] = [];
    let risen = 0;
    for (const look of looks) {
      const was = [...each(look.carried)].filter(isCard);
      const tallest = Math.max(...was.filter((el) => el.box !== undefined).map((el) => el.box![H]!));
      for (const [i, card] of [...each(look.bound)].filter(isCard).entries()) {
        const old = was[i];
        if (old === undefined || card.hidden === true || card.box === undefined) continue;
        const pictures = kids(card).filter((el) => el.hidden !== true && el.box !== undefined && el.picture !== undefined);
        for (const word of wordsOf(card)) {
          const then = kids(old).find((el) => el.name === word.name && el.box !== undefined);
          if (then === undefined) continue;
          if (word.box![Y]! < then.box![Y]! - HAIR) {
            risen += 1;
            if (card.box![H]! > tallest + HAIR) wrong.push(`${look.at}: "${word.name}" of "${card.name}" begins at ${word.box![Y]}, the file's ${then.box![Y]}, in a card ${card.box![H]} high, taller than the file's ${tallest}`);
          }
          // A picture the file lays clear of the word (the file's own two do not cross) is clear of it still.
          for (const picture of pictures) {
            const drawn = kids(old).find((el) => el.name === picture.name && el.box !== undefined);
            if (drawn !== undefined && !cross(then, drawn) && cross(word, picture)) wrong.push(`${look.at}: "${word.name}" of "${card.name}" stands on "${picture.name}" (${word.box![Y]} to ${foot(word)}, ${picture.box![Y]} to ${foot(picture)})`);
          }
        }
      }
    }
    console.log(`O3292: ${risen} words begin higher than the file lays them`);
    expect(wrong.slice(0, SAID), `${wrong.length} words risen where a card grew, or on a picture`).toEqual([]);
  }, READS_FILES_MS);

  it('in a run that pans across, no card reaches lower than the file lays its cards, and the cards of one row are of one height', () => {
    const wrong: string[] = [];
    let across = 0;
    for (const look of looks) {
      for (const { now, old } of runsOf(look)) {
        // A run the binder itself made of a file's cards (src/ui/binders/g2/card-run.ts) has none of the file to stand by.
        if (old === undefined || old.clip !== 'x') continue;
        across += 1;
        const low = Math.max(...kids(old).filter(isCard).map(foot));
        for (const card of kids(now).filter((el) => isCard(el) && el.hidden !== true)) if (foot(card) > low + HAIR) wrong.push(`${look.at}: "${card.name}" ends at ${foot(card)}; the file's cards end at ${low}`);
      }
      // The cards the file lays in one row (one top and one height), by their places in the file.
      const was = [...each(look.carried)].filter(isCard);
      const now = [...each(look.bound)].filter(isCard);
      for (const [i, a] of was.entries()) for (const [j, b] of was.entries()) {
        const [p, q] = [now[i], now[j]];
        if (i >= j || p === undefined || q === undefined || p.hidden === true || q.hidden === true || Math.abs(a.box![Y]! - b.box![Y]!) > HAIR || Math.abs(a.box![H]! - b.box![H]!) > HAIR) continue;
        if (Math.abs(p.box![H]! - q.box![H]!) > HAIR) wrong.push(`${look.at}: "${p.name}" and "${q.name}" of one row are ${p.box![H]} and ${q.box![H]} high`);
      }
    }
    expect(across, 'some run pans across').toBeGreaterThan(0);
    expect(wrong.slice(0, SAID), `${wrong.length} cards lower than the file's, or uneven in a row`).toEqual([]);
  }, READS_FILES_MS);
});
