// THE SWITCH OF THE ITEM PICTURES IN THE PAGE'S ADDRESS (src/app/mode.ts `GameAsk.itemsAtHand`; the lead's order
// of Dec 7, 2026, 4:28 AM MT, clause 1: "behind ONE named switch, OFF by default until measured; with it OFF
// the build draws and sends byte for byte as today"). The lines in src/app were laid by G3 with the apps
// builder's leave of Dec 7, 2026, 5:54 AM MT. The words of the address are read from the page's own table
// (`GAME_QUERY`), the modes from the config; none is typed here. The limit of every test is the least of a
// test that reads a carried file (tests/ui/fit/limit-files.ts).
// ROW O4120 (the lead's pr363 (2), Dec 14, 2026): the clause on the text of src/app/game.ts asks the line that
// makes the kit as the keeper's row O3483 widened it: behind the switch's word each of the two calls hands no
// teller of the lands and the teller of the screen that stands; the call without the switch says no word in its place.
import './fit/limit-files';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GAME_QUERY, parseGameAsk } from '../../src/app/mode';
import type { Mode } from '../../src/app/mode';
import showcase from '../../config/showcase.json';

const MODES = showcase.modes as Mode[];
const ON = `${GAME_QUERY.items}=${GAME_QUERY.hand}`;
const GAME = `${GAME_QUERY.word}=${GAME_QUERY.value}`;
const read = (path: string): string => readFileSync(path, 'utf8');

describe('the switch of the item pictures at the hand, in the address of the page', () => {
  it('the config names the modes the clauses below go through', () => {
    expect(MODES.length).toBeGreaterThan(1);
  });

  it('OFF by default: an address that does not name the switch asks nothing of it, in every mode (the kit\'s own word is off: tests/ui/paint-hand.test.ts)', () => {
    for (const mode of MODES) for (const search of ['', `?${GAME}`]) expect('itemsAtHand' in parseGameAsk(search, mode), `${mode} ${search}`).toBe(false);
  });

  it('ON by its one word in the address, in every mode', () => {
    for (const mode of MODES) expect(parseGameAsk(`?${GAME}&${ON}`, mode).itemsAtHand, mode).toBe(true);
  });

  it('any other value of the word is not the switch', () => {
    for (const mode of MODES) for (const value of ['', GAME_QUERY.ride, GAME_QUERY.page, GAME_QUERY.hand.toUpperCase()]) expect('itemsAtHand' in parseGameAsk(`?${GAME}&${GAME_QUERY.items}=${value}`, mode), `${mode} ${value}`).toBe(false);
  });

  it('the switch moves no other word of the ask', () => {
    for (const mode of MODES) {
      const { itemsAtHand, ...rest } = parseGameAsk(`?${GAME}&${ON}`, mode);
      expect(itemsAtHand).toBe(true);
      expect(rest, mode).toEqual(parseGameAsk(`?${GAME}`, mode));
    }
  });

  it('the page hands the ask to the game and the game to the kit: said only where the address said it', () => {
    expect(read('src/app/main.ts')).toContain('...(ask.itemsAtHand === true ? { itemsAtHand: true } : {})');
    expect(read('src/app/game.ts')).toContain('dev.itemsAtHand === true ? committedKit(() => core.layout().family, twoParts, true, null, () => core.screen().id) : committedKit(() => core.layout().family, twoParts, undefined, null, () => core.screen().id)');
  });

  it('the game tells the kit what is coming once a picture drawn, before the painter shows it', () => {
    const game = read('src/app/game.ts');
    const told = game.indexOf('kit.shows?.(now === null ? [] : comingPictures(now))');
    expect(told).toBeGreaterThan(0);
    expect(game.indexOf('kit.shows?.(', told + 1)).toBe(-1);
    expect(game.slice(told).indexOf('painter.show(picture,')).toBeGreaterThan(0);
    expect(game.slice(told, told + game.slice(told).indexOf('painter.show(picture,')).split('\n').length).toBe(2);
  });
});
