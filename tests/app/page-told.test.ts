// THE KIT IS TOLD AGAIN WHEN THE PAGE'S PAINTINGS CHANGE (the keeper's row O3483; the lead's ruling kt110 (4) of
// Dec 12, 2026: "the page paintings that never stand together (the Ending, the forge, Mount won and the like)
// are held ONE AT A TIME: the app takes a page painting up when its page opens and lets it go when the page
// closes, and the measure counts the heaviest of them, not their sum. A failing test first. THE MEASURE NEVER
// COUNTS LESS THAN THE APP HOLDS: the test shows the first painting let go before the second is held.").
// THE APP'S HALF (src/app/world.ts `holds`, its fifth word): the page says, with every asking, the rows the
// screen that stands lays by the word of its page (src/ui/kit-register.ts `pageRows`, as one word); where it
// is another than the last, the menus or the time over a ride are told again and waited for, as a turn of the
// window is (tests/app/title-art.test.ts, whose form this file takes). What the kit does at that telling, the
// left page's paintings gone before the told page's are fetched, is held by tests/ui/paint-screen.test.ts.
// NOT HELD HERE: that src/app/game.ts gives the kit its teller of the screen and says the word at each asking
// (its two lines; a page is needed to see them); the measure (tests/doorways/picture-memory-page.test.ts).
// No screen and no picture is typed: the words said here are made of the data's own ids.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import screensMenus from '../../src/data/ui/screens_menus.json';
import { noWorld, WorldBoot } from '../../src/app/world';
import type { Hold } from '../../src/ui/kit-register';
import { FAMILIES } from '../../src/ui/window-rule';

const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const [ONE, OTHER] = (screensMenus as { screens: { id: string }[] }).screens.map((screen) => screen.id) as [string, string];
const [WIDE, NARROW] = FAMILIES;
/** The page's word as nothing of a page: the screen that stands lays no row by the word. */
const NONE = '';

/** A kit that keeps what it is told and answers when the test says. */
function heard() {
  const told: Hold[] = [];
  const answers: (() => void)[] = [];
  const kit = { hold: (word: Hold): Promise<void> => { told.push(word); return new Promise<void>((answer) => answers.push(answer)); } };
  const answer = async (): Promise<void> => { for (const a of answers.splice(0)) a(); await new Promise((done) => setImmediate(done)); };
  return { told, kit, answer };
}
/** The world's telling with its fifth word, read loosely so that this file is red by its expects and not by its types. */
type Holds = (kit: { hold?(word: Hold): Promise<void> }, word: Hold, asked?: readonly string[], family?: string | null, paged?: string | null) => Promise<void> | null;
const holdsOf = (world: WorldBoot): Holds => (world.holds as unknown as Holds).bind(world);

describe('the kit is told again when the page\'s paintings change (O3483, kt110 (4))', () => {
  it('the data names two screens, each by an id of its own', () => {
    expect(ONE).not.toBe(OTHER);
    expect(NONE).not.toBe(ONE);
  });

  it('at the menus: the first word said is what the kit loaded in and tells nothing; a change tells the menus again and is waited for; the same again tells nothing', async () => {
    const { told, kit, answer } = heard();
    const world = new WorldBoot(noWorld);
    const holds = holdsOf(world);
    expect(holds(kit, MENUS, undefined, null, ONE)).toBeNull();
    expect(holds(kit, MENUS, undefined, null, ONE)).toBeNull();
    expect(told).toEqual([]);
    const coming = holds(kit, MENUS, undefined, null, OTHER);
    expect(coming).not.toBeNull();
    expect(told).toEqual([MENUS]);
    expect(world.holding()).toBe(true);
    expect(holds(kit, MENUS, undefined, null, OTHER)).toBeNull();
    await answer();
    expect(world.holding()).toBe(false);
    // The way back is a change as any other.
    expect(holds(kit, MENUS, undefined, null, ONE)).not.toBeNull();
    expect(told).toEqual([MENUS, MENUS]);
    await answer();
    expect(world.holding()).toBe(false);
  });

  it('the page closes: a screen that lays none after one that laid some tells the menus again, so its paintings go', async () => {
    const { told, kit, answer } = heard();
    const world = new WorldBoot(noWorld);
    const holds = holdsOf(world);
    holds(kit, MENUS, undefined, null, ONE);
    expect(holds(kit, MENUS, undefined, null, NONE)).not.toBeNull();
    expect(told).toEqual([MENUS]);
    await answer();
    // And between two screens that lay none nothing is told.
    expect(holds(kit, MENUS, undefined, null, NONE)).toBeNull();
    expect(told).toEqual([MENUS]);
  });

  it('at the time over a ride a change tells that time again and is waited for', async () => {
    const { told, kit, answer } = heard();
    const world = new WorldBoot(noWorld);
    const holds = holdsOf(world);
    holds(kit, MENUS, undefined, null, NONE);
    holds(kit, RUN, undefined, null, NONE);
    holds(kit, OVER, undefined, null, NONE);
    await answer();
    expect(told).toEqual([RUN, OVER]);
    expect(holds(kit, OVER, undefined, null, ONE)).not.toBeNull();
    expect(told).toEqual([RUN, OVER, OVER]);
    expect(world.holding()).toBe(true);
    await answer();
    expect(world.holding()).toBe(false);
    expect(holds(kit, OVER, undefined, null, ONE)).toBeNull();
  });

  it('inside a ride a change tells nothing; the time told after it is told once', async () => {
    const { told, kit, answer } = heard();
    const world = new WorldBoot(noWorld);
    const holds = holdsOf(world);
    holds(kit, MENUS, undefined, null, ONE);
    holds(kit, RUN, undefined, null, ONE);
    expect(holds(kit, RUN, undefined, null, OTHER)).toBeNull();
    expect(told).toEqual([RUN]);
    expect(holds(kit, MENUS, undefined, null, OTHER)).not.toBeNull();
    await answer();
    // The word the menus were last told under is the one they stand under: nothing more is told.
    expect(holds(kit, MENUS, undefined, null, OTHER)).toBeNull();
    expect(told).toEqual([RUN, MENUS]);
  });

  it('a turn of the window and a change of page at one asking tell the menus once', async () => {
    const { told, kit, answer } = heard();
    const world = new WorldBoot(noWorld);
    const holds = holdsOf(world);
    holds(kit, MENUS, undefined, WIDE, ONE);
    expect(holds(kit, MENUS, undefined, NARROW, OTHER)).not.toBeNull();
    expect(told).toEqual([MENUS]);
    await answer();
    expect(holds(kit, MENUS, undefined, NARROW, OTHER)).toBeNull();
  });

  it('a caller that says no word of the page is as before: the menus are told at the change of the time alone', () => {
    const { told, kit } = heard();
    const world = new WorldBoot(noWorld);
    const holds = holdsOf(world);
    expect(holds(kit, MENUS)).toBeNull();
    holds(kit, MENUS, undefined, null, ONE);
    expect(holds(kit, MENUS)).toBeNull();
    expect(holds(kit, MENUS, undefined, WIDE)).toBeNull();
    expect(told).toEqual([]);
  });

  it('a kit that takes no word is told nothing and nothing waits', () => {
    const world = new WorldBoot(noWorld);
    const holds = holdsOf(world);
    holds({}, MENUS, undefined, null, ONE);
    expect(holds({}, MENUS, undefined, null, OTHER)).toBeNull();
    expect(world.holding()).toBe(false);
  });
});
