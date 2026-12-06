// A clip of a route through the menus into a level: the unit `screens-menus` asks "from Main through the World
// map and the Land view into a level" (kit/07-QUALITY-BAR.md, the table of views), and until now a clip was of
// a replay alone. Such a clip is the built page pressed on from screen to screen by the app's own lead control
// (tools/playproof.mjs, SEAM.lead), each menu held the time a hand is held (tools/views.mjs, HAND_HELD), and
// then the level it enters, step by step. The pages here are made up, a few bytes a picture: nothing of the
// game is typed.
import { describe, expect, it } from 'vitest';
import { SEAM } from '../../tools/playproof.mjs';
import { CLIP, CLIP_ROUTES, viewLacks } from '../../tools/lib/views-read.mjs';
import { routeSource, routeWords } from '../../tools/views.mjs';

const WINDOWS = ['wide', 'phoneUpright'];
/** The pictures a made-up menu is held, and the most presses a made-up route may take: the cases' own, no number of the game. */
const HOLD = 3;
const MOST = 6;

type Screen = { id: string; moment: string };
type Seen = { png: Buffer; screen: Screen; step: number | null };
/** A made-up page: its menus in their order, then a level that counts its steps. */
const pageOf = (menus: string[], options: { stuckAt?: number } = {}) => {
  let at = 0;
  let step: number | null = null;
  const pressed: string[] = [];
  let drawn = 0;
  return {
    pressed,
    drawn: () => drawn,
    look: async (): Promise<Seen> => {
      drawn += 1;
      return step === null
        ? { png: Buffer.from(`menu ${menus[at]}`), screen: { id: menus[at] as string, moment: 'm' }, step: null }
        : { png: Buffer.from(`level step ${step}`), screen: { id: 'hud', moment: 'm' }, step };
    },
    press: async (screen: Screen): Promise<string> => {
      pressed.push(screen.id);
      if (options.stuckAt !== at) { if (at === menus.length - 1) step = 0; else at += 1; }
      return `lead of ${screen.id}`;
    },
    advance: async (): Promise<void> => { step = (step as number) + 1; },
  };
};
const clipOf = async (source: { picture: (k: number) => Promise<Buffer | null> }, most: number): Promise<string[]> => {
  const out: string[] = [];
  for (let k = 0; k < most; k++) {
    const bytes = await source.picture(k);
    if (bytes === null) return out;
    out.push(bytes.toString());
  }
  throw new Error(`the source did not end in ${most} pictures`);
};
const times = (n: number, word: string): string[] => Array.from({ length: n }, () => word);

describe('a view that is a clip of a route', () => {
  const route = CLIP_ROUTES[0] as string;
  const whole = { window: 'phoneUpright', route, seed: 7, lengthSeconds: 2 };

  it('names a route the proof rides, and the list of them holds no other', () => {
    expect(CLIP_ROUTES.length).toBeGreaterThan(0);
    for (const name of CLIP_ROUTES) expect(Object.keys(SEAM.routes)).toContain(name);
  });

  it('is whole with its window, its route, its seed and its length: it needs no level, second or replay', () => {
    expect(viewLacks({ name: CLIP, kind: 'clip', view: whole }, WINDOWS)).toEqual([]);
  });

  it('lacks what it does not name, and a route the list does not hold is named with the list', () => {
    expect(viewLacks({ name: CLIP, kind: 'clip', view: { window: 'phoneUpright', route } }, WINDOWS)).toEqual(['seed', 'lengthSeconds']);
    const lacks = viewLacks({ name: CLIP, kind: 'clip', view: { ...whole, route: 'nowhere' } }, WINDOWS);
    expect(lacks).toHaveLength(1);
    expect(lacks[0]).toContain('nowhere');
    for (const name of CLIP_ROUTES) expect(lacks[0]).toContain(name);
  });

  it('is of a clip alone, and never with a replay, a second or a level of its own', () => {
    expect(viewLacks({ name: 'still1', kind: 'still', view: { ...whole, level: 'L', second: 1 } }, WINDOWS).join(' ')).toMatch(/route/);
    expect(viewLacks({ name: CLIP, kind: 'clip', view: { ...whole, replay: 'a.json' } }, WINDOWS).join(' ')).toMatch(/replay/);
    expect(viewLacks({ name: CLIP, kind: 'clip', view: { ...whole, second: 3 } }, WINDOWS).join(' ')).toMatch(/second/);
    expect(viewLacks({ name: CLIP, kind: 'clip', view: { ...whole, level: 'L' } }, WINDOWS).join(' ')).toMatch(/level/);
  });

  it('leaves a clip of a replay as it was', () => {
    expect(viewLacks({ name: CLIP, kind: 'clip', view: { window: 'wide', seed: 1, level: 'L', second: 0 } }, WINDOWS)).toEqual(['lengthSeconds', 'replay']);
  });
});

describe('the pictures of a route\'s clip', () => {
  it('are each menu held its time, the lead pressed after it, then the level a step a picture until the clip is full', async () => {
    const page = pageOf(['main', 'map', 'land']);
    const count = 3 * HOLD + 4;
    const source = routeSource({ count, hold: HOLD, most: MOST, look: page.look, press: page.press, advance: page.advance });
    expect(await clipOf(source, 100)).toEqual([
      ...times(HOLD, 'menu main'), ...times(HOLD, 'menu map'), ...times(HOLD, 'menu land'),
      'level step 0', 'level step 1', 'level step 2', 'level step 3',
    ]);
    expect(page.pressed).toEqual(['main', 'map', 'land']);
    // A menu is drawn once and given again; the level is drawn a step a picture.
    expect(page.drawn()).toBe(3 + 4);
    expect(source.walked).toEqual([
      { screen: 'main', moment: 'm', pictures: HOLD, pressed: 'lead of main' },
      { screen: 'map', moment: 'm', pictures: HOLD, pressed: 'lead of map' },
      { screen: 'land', moment: 'm', pictures: HOLD, pressed: 'lead of land' },
    ]);
    expect(source.level()).toEqual({ pictures: 4, firstStep: 0, lastStep: 3 });
  });

  it('refuses a route that leaves no picture for the level, by the count and the menus', async () => {
    const page = pageOf(['main', 'map']);
    const source = routeSource({ count: 2 * HOLD, hold: HOLD, most: MOST, look: page.look, press: page.press, advance: page.advance });
    await expect(clipOf(source, 100)).rejects.toThrow(/no picture .* for the level/);
  });

  it('refuses a route that reaches no level in its most presses, and one whose press leaves the screen as it stands', async () => {
    const long = pageOf(['a', 'b', 'c', 'd']);
    const short = routeSource({ count: 100, hold: HOLD, most: 2, look: long.look, press: long.press, advance: long.advance });
    await expect(clipOf(short, 200)).rejects.toThrow(/reaches no level in 2 presses/);
    const stuck = pageOf(['a', 'b', 'c'], { stuckAt: 1 });
    const source = routeSource({ count: 100, hold: HOLD, most: MOST, look: stuck.look, press: stuck.press, advance: stuck.advance });
    await expect(clipOf(source, 200)).rejects.toThrow(/b\/m still stands after its lead/);
  });

  it('refuses a count, a hold or a most that is no whole number above 0, and pictures asked out of their order', async () => {
    const page = pageOf(['main']);
    const ask = { count: 10, hold: HOLD, most: MOST, look: page.look, press: page.press, advance: page.advance };
    expect(() => routeSource({ ...ask, count: 0 })).toThrow(/count/);
    expect(() => routeSource({ ...ask, hold: 0 })).toThrow(/hold/);
    expect(() => routeSource({ ...ask, most: 0 })).toThrow(/most/);
    const source = routeSource(ask);
    await source.picture(0);
    await expect(source.picture(5)).rejects.toThrow(/in their order/);
  });
});

describe('what a route\'s clip says of itself', () => {
  it('names each menu with its time and the control pressed, and the level with its steps', () => {
    const words = routeWords({
      route: CLIP_ROUTES[0] as string, fps: HOLD,
      walked: [{ screen: 'main', moment: 'm', pictures: HOLD, pressed: 'lead of main' }, { screen: 'map', moment: 'm', pictures: HOLD, pressed: 'lead of map' }],
      level: { pictures: 4, firstStep: 0, lastStep: 3 }, levelId: 'L1', seed: 7,
    });
    expect(words).toContain('main/m');
    expect(words).toContain('lead of map');
    expect(words).toContain('1 s');
    expect(words).toContain('L1');
    expect(words).toContain('seed 7');
    expect(words).toContain('steps 0 to 3');
  });
});
