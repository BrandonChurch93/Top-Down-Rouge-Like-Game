// A still of a ride with its list turned to its end (the lead's row for T53, Dec 6, 2026, 8:51 AM MT: "the
// judged list may then hold a scrolled still of a ride's end on both phones"). The parts with no browser in
// them: the hand that turns the wheel, turned here on a list made up for the test, and the wheel's place and
// size as the hand asks them of a page. The pictures themselves are drawn in the machine's Chromium
// (`npm run view -- --replay <file> --tick <n> --scroll end`), not here.
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { SCROLLS, TURNS_MOST, WHEEL_PLACES, turnBack, turnToEnd, turnedWords, wheelHand, windowsAsked } from '../../tools/lib/game-page.mjs';
import { scrollWords } from '../../tools/lib/judged-list.mjs';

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

/**
 * A window made up for the test: a list of `places` places lies under the place `under` of the hand's places
 * and nowhere else, and the pointer alone moves the picture at the places of `lit` (a control that lights
 * under it). The picture is the list's place, with the lit place's name where the pointer rests on one.
 */
function windowOf(names: readonly string[], under: number | null, places: number, lit: readonly number[] = []) {
  let at = 0;
  // The pointer begins on none of the places: a page's pointer lies where nothing was asked of it yet.
  let pointer = -1;
  const said: (readonly [string, number])[] = [];
  return {
    hand: {
      places: names,
      picture: () => Promise.resolve(`place ${at}${lit.includes(pointer) ? `, lit at ${pointer}` : ''}`),
      rest: (k: number) => { said.push(['rest', k]); pointer = k; return Promise.resolve(); },
      turn: (way: number) => { said.push(['turn', pointer]); if (pointer === under) at = Math.min(places - 1, Math.max(0, at + way)); return Promise.resolve(); },
    },
    said,
    at: () => at,
    pointer: () => pointer,
  };
}

describe('the hand finds the list where it lies in the window', () => {
  const names = WHEEL_PLACES.map((p: { name: string }) => p.name);

  it('tries the window\'s middle first, then the middles of its halves and of its quarters: each a share of the window inside it, none twice', () => {
    expect(WHEEL_PLACES[0]).toEqual({ name: 'the window\'s middle', x: 1 / 2, y: 1 / 2 });
    expect(new Set(names).size).toBe(names.length);
    expect(new Set(WHEEL_PLACES.map((p: { x: number; y: number }) => `${p.x} ${p.y}`)).size).toBe(WHEEL_PLACES.length);
    // Halves and quarters of the window and nothing else: every share is a whole count of quarters, inside the window.
    for (const p of WHEEL_PLACES as { name: string; x: number; y: number }[]) {
      for (const share of [p.x, p.y]) {
        expect(Number.isInteger(share * 4), p.name).toBe(true);
        expect(share > 0 && share < 1, p.name).toBe(true);
      }
    }
    // The halves before the quarters: a place of a half has one share of a half in it, a place of a quarter none.
    const half = (p: { x: number; y: number }) => p.x === 1 / 2 || p.y === 1 / 2;
    const firstQuarter = WHEEL_PLACES.findIndex((p: { x: number; y: number }) => !half(p));
    expect(firstQuarter).toBeGreaterThan(0);
    expect(WHEEL_PLACES.slice(firstQuarter).every((p: { x: number; y: number }) => !half(p))).toBe(true);
    // Every pair of quarter shares is there: the whole window is asked, three by three.
    expect(WHEEL_PLACES.length).toBe(3 * 3);
  });

  it('turns a list that lies beside the middle to its end there, and says where it turned', async () => {
    for (let under = 0; under < names.length; under++) {
      const places = 3;
      const made = windowOf(names, under, places);
      const turned = await turnToEnd(made.hand);
      expect(turned, names[under]).toEqual({ first: 'place 0', end: `place ${places - 1}`, turns: places - 1, place: names[under] });
      // Each place before it was rested on and turned once, in the hand's order; the list's own place took the rest.
      const rests = made.said.filter((s) => s[0] === 'rest').map((s) => s[1]);
      expect(rests, names[under]).toEqual(Array.from({ length: under + 1 }, (_, k) => k));
      const turnsAt = made.said.filter((s) => s[0] === 'turn').map((s) => s[1]);
      expect(turnsAt, names[under]).toEqual([...Array.from({ length: under }, (_, k) => k), ...Array.from({ length: places }, () => under)]);
      // Turned back at the same place, to the picture it began with.
      await turnBack(made.hand, turned);
      expect(made.at()).toBe(0);
      expect(made.pointer()).toBe(under);
    }
  });

  it('turns no wheel at a place where the pointer alone moves the picture: a lit control is no list', async () => {
    const under = 3;
    const lit = [0, 2];
    const made = windowOf(names, under, 2, lit);
    const turned = await turnToEnd(made.hand);
    expect(turned).toEqual({ first: 'place 0', end: 'place 1', turns: 1, place: names[under] });
    expect(made.said.filter((s) => s[0] === 'turn').map((s) => s[1]).filter((k) => lit.includes(k))).toEqual([]);
    // And a window whose every place lights is refused: the hand has no place to turn at.
    const all = windowOf(names, null, 2, names.map((_, k) => k));
    await expect(turnToEnd(all.hand)).rejects.toThrow(/no list moved/);
    expect(all.said.filter((s) => s[0] === 'turn')).toEqual([]);
  });

  it('refuses by name a window that holds no list that moves at any of its places, and leaves the pointer at the middle', async () => {
    const made = windowOf(names, null, 4);
    const fault = await turnToEnd(made.hand).then(() => null, (e: Error) => e.message);
    expect(fault).toMatch(/no list moved when the wheel was turned at any of the 9 places/);
    for (const name of names) expect(fault).toContain(name);
    expect(made.said.filter((s) => s[0] === 'turn').map((s) => s[1])).toEqual(names.map((_, k) => k));
    expect(made.pointer()).toBe(0);
  });

  it('rests the pointer at a place of the page\'s window by its shares, and turns the wheel there from then on', async () => {
    for (const window of windowsAsked(null) as { name: string; width: number; height: number }[]) {
      const said: unknown[][] = [];
      const page = {
        mouse: {
          move: (x: number, y: number) => { said.push(['move', x, y]); return Promise.resolve(); },
          wheel: (dx: number, dy: number) => { said.push(['wheel', dx, dy]); return Promise.resolve(); },
        },
        evaluate: () => Promise.resolve(true),
      };
      const hand = wheelHand(page, window, () => Promise.resolve('a'));
      expect(hand.places).toEqual(names);
      for (let k = 0; k < WHEEL_PLACES.length; k++) {
        const p = WHEEL_PLACES[k] as { x: number; y: number };
        said.length = 0;
        await hand.rest(k);
        expect(said, `${window.name}, ${names[k]}`).toEqual([['move', window.width * p.x, window.height * p.y]]);
        await hand.turn(1);
        expect(said.slice(1), `${window.name}, ${names[k]}`).toEqual([['move', window.width * p.x, window.height * p.y], ['wheel', 0, window.height]]);
      }
      await expect(hand.rest(WHEEL_PLACES.length)).rejects.toThrow(/no place/);
    }
  });

  it('says in the still\'s record where the wheel was turned, and the judged list names no place', () => {
    const [word] = SCROLLS as [string];
    const beside = names[1] as string;
    expect(turnedWords({ scroll: word, turns: 2, wheelAt: beside, plainSha256: 'ab'.repeat(32) })).toContain(`by 2 turns of the wheel at ${beside} (`);
    expect(turnedWords({ scroll: word, turns: 1, wheelAt: names[0], plainSha256: 'ab'.repeat(32) })).toContain('by 1 turn of the wheel at the window\'s middle (');
    expect(turnedWords({ turns: 1 })).toBe('');
    // The list of the judged views says what a judge sees, a list turned by the wheel, and no place of the tool's.
    expect(scrollWords(word)).not.toMatch(/middle/);
    expect(scrollWords(word)).toMatch(/wheel/);
  });
});
