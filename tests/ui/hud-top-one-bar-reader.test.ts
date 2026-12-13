// ROW O2423 OF THE KEEPER'S LIST: THE TOP STRIP'S BOSSES OF ONE BAR ARE TO READ FROM THE DATA'S READER.
//
// THE PLAN: game-plan/ENEMIES-bosses.md, under "What the HUD shows": "Twin bosses (the Twin Forge-Wardens) share
// one bar with a small divider showing each one's share." The data holds that line since round B2 of T62 as
// `views.oneBarBosses`, with the reader `sharesOneBar(card)` (src/data/views.ts; tests/data/one-bar-bosses.test.ts).
// THE ROW (the data's builder, Dec 9, 2026, 4:29 PM MT, as the keeper has him): "ROWS FOR OWNERS (each a move
// onto a reader, no behaviour changes today, MEASURED): ... src/ui/hud-top.ts l.140 twinCard (screens)."
// AS MAIN 57b00891 STANDS (READ): src/ui/hud-top.ts `barKindOf` asks `twinCard()`, which finds the card by a
// marked PICK of its own, from the composed layout of the Twins' bar (boss_bar/bar_twin, the piece `boss name`):
// "To undo: read it from the data when a card or a row says it." The data says it now.
//
// WHAT IS ASKED:
//   HELD TODAY (no behaviour changes, and none may by the cure):
//     1. for every boss card of the data, on a row that is no lord's, the kind of the bar is the Twins' where the
//        data's reader says the card shares one bar, and nowhere else;
//     2. a lord's row keeps the captioned bar whatever the reader says of its card;
//     3. every carried layout of the Twins' bar is drawn for a card the reader says yes to.
//   OWED (red on main 57b00891, each for its own reason):
//     4. the kind of a fight's bar is told with no carried layout asked for its paths: the Twins are known
//        from the data;
//     5. src/ui/hud-top.ts reads the data's reader by its name.
// No number and no word of the game is typed here: the cards, the reader and the layouts' names are read.
import './fit/limit-files';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bossCards, sharesOneBar, views } from '../../src/data/index';
import { named } from '../../src/ui/bind';
import { barKindOf, barMomentsOf } from '../../src/ui/hud-top';
import { FAMILIES, TEXT_SIZES, layout } from './binders/boss_helpers';

/** The askings of a screen's paths made of src/ui/layouts.ts since the count was last emptied. */
const asked = vi.hoisted(() => ({ paths: [] as string[] }));
vi.mock('../../src/ui/layouts', async (original) => {
  const real = await original<typeof import('../../src/ui/layouts')>();
  return {
    ...real,
    layoutPathsOf: (id: string, head: string): readonly string[] => {
      asked.paths.push(`${id}/${head}`);
      return real.layoutPathsOf(id, head);
    },
  };
});

/** Every boss card of the data, by its name. */
const CARDS = Object.values(bossCards).flat().map((card) => card.name);
/** The kind of the Twins' bar and its screen, by the names the strip itself gives. */
const TWIN = 'twin';
const SCREEN = 'boss_bar';
/** The piece of the composed bar that holds the boss's name (src/ui/hud-top.ts, TWIN_NAME). */
const NAME_PIECE = 'boss name';
/** The file under test, read as text for clause 5. */
const HUD_TOP = new URL('../../src/ui/hud-top.ts', import.meta.url);

beforeEach(() => { asked.paths.length = 0; });

describe('row O2423, held today: the bosses of one bar as the top strip tells them are the data\'s', () => {
  it('1. on a row that is no lord\'s the bar is the Twins\' for the cards the data\'s reader names, and for no other', () => {
    expect(CARDS.length).toBeGreaterThan(views.oneBarBosses.names.length);
    expect(views.oneBarBosses.names.length).toBeGreaterThan(0);
    for (const card of CARDS) {
      for (const strongerForm of [false, true]) {
        expect(barKindOf({ card, row: { strongerForm } }) === TWIN, `${card}, stronger form ${String(strongerForm)}`).toBe(sharesOneBar(card));
      }
    }
    expect(barKindOf({ row: {} })).not.toBe(TWIN);
  });

  it('2. a lord\'s row keeps its own bar whatever the reader says of its card', () => {
    const lords = CARDS.map((card) => barKindOf({ card, row: { lord: true } }));
    expect(new Set(lords).size).toBe(1);
    expect(lords[0]).not.toBe(TWIN);
    expect(lords[0]).toBe(barKindOf({ row: { lord: true } }));
  });

  it('3. every carried layout of the Twins\' bar is drawn for a card the reader says yes to', () => {
    let read = 0;
    for (const moment of barMomentsOf(TWIN)) for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      const boss = named(layout(SCREEN, moment, family, size).elements, NAME_PIECE)?.vars?.boss;
      expect(typeof boss, `${moment} ${family}${size}`).toBe('string');
      expect(sharesOneBar(String(boss)), `${moment} ${family}${size}: ${String(boss)}`).toBe(true);
      read += 1;
    }
    expect(read).toBe(barMomentsOf(TWIN).length * FAMILIES.length * TEXT_SIZES.length);
  });
});

describe('row O2423, owed: the top strip reads the bosses of one bar from the data\'s reader', () => {
  it('4. the kind of a fight\'s bar is told with no carried layout asked for its paths', async () => {
    // A module of its own, so that no asking made before this test (the strip keeps the Twins' card once read)
    // hides the one it makes.
    vi.resetModules();
    const fresh = await import('../../src/ui/hud-top');
    asked.paths.length = 0;
    for (const card of CARDS) fresh.barKindOf({ card, row: {} });
    expect(asked.paths, 'the paths asked of the carried layouts while the kinds were told').toEqual([]);
  });

  it('5. src/ui/hud-top.ts names the data\'s reader, and the pick that stood in its place is gone', () => {
    const text = readFileSync(HUD_TOP, 'utf8');
    expect(/\bsharesOneBar\b/.test(text), 'src/ui/hud-top.ts names sharesOneBar').toBe(true);
    expect(/the data holds no word for "shares one bar"/.test(text), 'the PICK of twinCard still says the data holds no word').toBe(false);
  });
});
