// A still of a ride with its list turned to its end (the lead's row for T53, Dec 6, 2026, 8:51 AM MT: "the
// judged list may then hold a scrolled still of a ride's end on both phones"). The parts with no browser in
// them: the hand that turns the wheel, turned here on a list made up for the test, and the wheel's place and
// size as the hand asks them of a page. The pictures themselves are drawn in the machine's Chromium
// (`npm run view -- --replay <file> --tick <n> --scroll end`), not here.
import { describe, expect, it, vi } from 'vitest';
import { SCROLLS, TURNS_MOST, turnBack, turnToEnd, wheelHand, windowsAsked } from '../../tools/lib/game-page.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: none of this folder's files stands on the runner's own limit, which a loaded machine has run a test
 * of seven times over (the lead's rule of Dec 4, 2026, 1:22 AM MT; tests/capture/time-limits.test.ts).
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

/** A list made up for the test: it stands at one of `places` places and its picture is its place's name. */
function listOf(places: number, start = 0): { hand: { picture(): Promise<string>; turn(way: number): Promise<void> }; turns: number[]; at(): number } {
  let at = start;
  const turns: number[] = [];
  return {
    hand: {
      picture: () => Promise.resolve(`place ${at}`),
      turn: (way) => { turns.push(way); at = Math.min(places - 1, Math.max(0, at + way)); return Promise.resolve(); },
    },
    turns,
    at: () => at,
  };
}

describe('the hand that turns a list to its end', () => {
  it('knows the one word a view may ask', () => {
    expect(SCROLLS).toEqual(['end']);
    expect(TURNS_MOST).toBeGreaterThan(1);
  });

  it('turns down until a turn leaves the picture as it was, and gives the first picture, the last and the turns that moved', async () => {
    for (const places of [2, 3, TURNS_MOST]) {
      const list = listOf(places);
      const turned = await turnToEnd(list.hand);
      expect(turned, `${places} places`).toEqual({ first: 'place 0', end: `place ${places - 1}`, turns: places - 1 });
      expect(list.at()).toBe(places - 1);
      // Every turn went down, and one more than moved: the last is the turn that proved the end.
      expect(list.turns).toEqual(Array.from({ length: places }, () => 1));
    }
  });

  it('refuses by name a window whose middle holds no list that moves', async () => {
    const list = listOf(1);
    await expect(turnToEnd(list.hand)).rejects.toThrow(/no list under the window's middle moved/);
    expect(list.turns).toEqual([1]);
  });

  it('has a bound: a picture that never stands still is refused after the most turns, not turned for ever', async () => {
    let n = 0;
    const turns: number[] = [];
    const restless = { picture: () => Promise.resolve(`picture ${n++}`), turn: (way: number) => { turns.push(way); return Promise.resolve(); } };
    await expect(turnToEnd(restless)).rejects.toThrow(new RegExp(`still moves after ${TURNS_MOST} turns`));
    expect(turns.length).toBe(TURNS_MOST);
    const few = 3;
    n = 0;
    turns.length = 0;
    await expect(turnToEnd(restless, few)).rejects.toThrow(new RegExp(`still moves after ${few} turns`));
    expect(turns.length).toBe(few);
  });

  it('turns the list back as many turns, and holds the picture against the one it began with', async () => {
    const list = listOf(4);
    const turned = await turnToEnd(list.hand);
    list.turns.length = 0;
    await turnBack(list.hand, turned);
    expect(list.at()).toBe(0);
    expect(list.turns).toEqual(Array.from({ length: turned.turns }, () => -1));
    // A list that does not come back to its first picture is a fault of the still after it: said, not passed.
    const stuck = listOf(4);
    const down = await turnToEnd(stuck.hand);
    await expect(turnBack({ picture: stuck.hand.picture, turn: () => Promise.resolve() }, down)).rejects.toThrow(/did not come back/);
  });
});

describe('the wheel as the hand asks it of a page', () => {
  it('is turned at the window\'s middle, one window\'s height a turn, and waits until the page has heard it', async () => {
    for (const window of windowsAsked(null) as { name: string; width: number; height: number }[]) {
      const said: unknown[][] = [];
      let heard = true;
      const page = {
        mouse: {
          move: (x: number, y: number) => { said.push(['move', x, y]); return Promise.resolve(); },
          wheel: (dx: number, dy: number) => { said.push(['wheel', dx, dy]); return Promise.resolve(); },
        },
        evaluate: (_f: unknown, given?: unknown) => { said.push(['evaluate', given]); return Promise.resolve(heard); },
      };
      const pictures = ['a', 'b'];
      const hand = wheelHand(page, window, () => Promise.resolve(pictures.shift() ?? 'none'));
      expect(await hand.picture()).toBe('a');
      await hand.turn(1);
      await hand.turn(-1);
      expect(said.filter((s) => s[0] === 'move'), window.name).toEqual([['move', window.width / 2, window.height / 2], ['move', window.width / 2, window.height / 2]]);
      expect(said.filter((s) => s[0] === 'wheel'), window.name).toEqual([['wheel', 0, window.height], ['wheel', 0, -window.height]]);
      // The page is asked twice a turn: to listen before the wheel, and whether it heard after it.
      expect(said.map((s) => s[0]).slice(0, 4)).toEqual(['evaluate', 'move', 'wheel', 'evaluate']);
      heard = false;
      await expect(hand.turn(1)).rejects.toThrow(/the wheel never reached the page/);
    }
  });
});
