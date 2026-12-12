// A clip of a route through the menus into a level: the unit `screens-menus` asks "from Main through the World
// map and the Land view into a level" (kit/07-QUALITY-BAR.md, the table of views), and until now a clip was of
// a replay alone. Such a clip is the built page pressed on from screen to screen by the app's own lead control
// (tools/playproof.mjs, SEAM.lead), each menu held the time a hand is held (tools/views.mjs, HAND_HELD), and
// then the level it enters, step by step. The pages here are made up, a few bytes a picture: nothing of the
// game is typed.
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { SEAM } from '../../tools/playproof.mjs';
import { CLIP, CLIP_ROUTES, ROUTE_LEVEL_SECOND, viewLacks } from '../../tools/lib/views-read.mjs';
import { rideTakenWords, routeSource, routeWords, taken } from '../../tools/views.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: none of this folder's files stands on the runner's own limit, which a loaded machine has run a test
 * of seven times over (the lead's rule of Dec 4, 2026, 1:22 AM MT; tests/capture/time-limits.test.ts).
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const WINDOWS = ['wide', 'phoneUpright'];
/** The pictures a made-up menu is held, and the most presses a made-up route may take: the cases' own, no number of the game. */
const HOLD = 3;
const MOST = 6;

type Screen = { id: string; moment: string };
type Seen = { png: Buffer; screen: Screen; step: number | null; hand: string | null };
/**
 * A made-up page: its menus in their order, then a level that counts its steps. `handAt`: the step at which a
 * hand opens; it stands, and the page counts its steps on as the app does, until a card is pressed. `other`:
 * the step from which a screen stands that is neither the ride nor a hand. What a rider's device gave the page
 * is kept with the step it was given at.
 */
const pageOf = (menus: string[], options: { stuckAt?: number; handAt?: number; other?: number } = {}) => {
  let at = 0;
  let step: number | null = null;
  let hand: string | null = null;
  let opened = false;
  const pressed: string[] = [];
  const steers: { step: number; x: number; y: number }[] = [];
  const picks: { step: number; position: number }[] = [];
  let drawn = 0;
  return {
    pressed,
    steers,
    picks,
    drawn: () => drawn,
    look: async (): Promise<Seen> => {
      drawn += 1;
      if (step === null) return { png: Buffer.from(`menu ${menus[at]}`), screen: { id: menus[at] as string, moment: 'm' }, step: null, hand: null };
      if (hand !== null) return { png: Buffer.from(`hand ${hand} step ${step}`), screen: { id: 'hand', moment: 'm' }, step, hand };
      if (options.other !== undefined && step >= options.other) return { png: Buffer.from(`other step ${step}`), screen: { id: 'other', moment: 'm' }, step, hand: null };
      return { png: Buffer.from(`level step ${step}`), screen: { id: 'hud', moment: 'm' }, step, hand: null };
    },
    press: async (screen: Screen): Promise<string> => {
      pressed.push(screen.id);
      if (options.stuckAt !== at) { if (at === menus.length - 1) step = 0; else at += 1; }
      return `lead of ${screen.id}`;
    },
    advance: async (): Promise<void> => {
      step = (step as number) + 1;
      if (!opened && options.handAt === step) { hand = 'h1'; opened = true; }
    },
    steer: async (x: number, y: number): Promise<void> => { steers.push({ step: step as number, x, y }); },
    pick: async (position: number): Promise<void> => { picks.push({ step: step as number, position }); hand = null; },
    runs: (screen: Screen): boolean => screen.id === 'hud',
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
  // A level of the cases' own: no level of the game.
  const whole = { window: 'phoneUpright', route, seed: 7, level: 'L', second: ROUTE_LEVEL_SECOND, lengthSeconds: 2 };

  it('names a route the proof rides, and the list of them holds no other', () => {
    expect(CLIP_ROUTES.length).toBeGreaterThan(0);
    for (const name of CLIP_ROUTES) expect(Object.keys(SEAM.routes)).toContain(name);
  });

  it('is whole with its window, its route, its seed, the level its route enters, that level\'s first second and its length: it needs no replay', () => {
    expect(viewLacks({ name: CLIP, kind: 'clip', view: whole }, WINDOWS)).toEqual([]);
  });

  it('lacks what it does not name, and a route the list does not hold is named with the list', () => {
    expect(viewLacks({ name: CLIP, kind: 'clip', view: { window: 'phoneUpright', route } }, WINDOWS)).toEqual(['seed', 'level', 'second', 'lengthSeconds']);
    expect(viewLacks({ name: CLIP, kind: 'clip', view: { ...whole, level: null, second: null } }, WINDOWS)).toEqual(['level', 'second']);
    const lacks = viewLacks({ name: CLIP, kind: 'clip', view: { ...whole, route: 'nowhere' } }, WINDOWS);
    expect(lacks).toHaveLength(1);
    expect(lacks[0]).toContain('nowhere');
    for (const name of CLIP_ROUTES) expect(lacks[0]).toContain(name);
  });

  it('is of a clip alone, never with a replay of its own, and of no second of its level but the first', () => {
    expect(viewLacks({ name: 'still1', kind: 'still', view: { ...whole, level: 'L', second: 1 } }, WINDOWS).join(' ')).toMatch(/route/);
    expect(viewLacks({ name: CLIP, kind: 'clip', view: { ...whole, replay: 'a.json' } }, WINDOWS).join(' ')).toMatch(/replay/);
    const later = viewLacks({ name: CLIP, kind: 'clip', view: { ...whole, second: ROUTE_LEVEL_SECOND + 3 } }, WINDOWS);
    expect(later).toHaveLength(1);
    expect(later[0]).toContain(`second ${ROUTE_LEVEL_SECOND}`);
    expect(later[0]).toContain(String(ROUTE_LEVEL_SECOND + 3));
  });

  it('may name the ride its level is ridden by, as the path of a replay, and a clip of a replay names none', () => {
    expect(viewLacks({ name: CLIP, kind: 'clip', view: { ...whole, ride: 'judged/a.json' } }, WINDOWS)).toEqual([]);
    expect(viewLacks({ name: CLIP, kind: 'clip', view: { ...whole, ride: 5 } }, WINDOWS).join(' ')).toMatch(/ride/);
    expect(viewLacks({ name: CLIP, kind: 'clip', view: { window: 'wide', seed: 1, level: 'L', second: 0, lengthSeconds: 2, replay: 'a.json', ride: 'b.json' } }, WINDOWS).join(' ')).toMatch(/ride/);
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

describe('the level of a route\'s clip, ridden by the tape of a ride', () => {
  /** The pictures a made-up hand is held: the cases' own, no number of the game. */
  const HAND = 5;
  const rideOf = (page: ReturnType<typeof pageOf>, steers: { tick: number; x: number; y: number }[], picks: { tick: number; position: number }[] = []) => ({ steers, picks, runs: page.runs, steer: page.steer, pick: page.pick });

  it('gives each steering when the run stands at its tick, before that step is taken, and gives none twice', async () => {
    const page = pageOf(['main']);
    const ride = rideOf(page, [{ tick: 1, x: 5, y: 0 }, { tick: 3, x: 0, y: 5 }, { tick: 3, x: 2, y: 2 }, { tick: 90, x: 9, y: 9 }]);
    const source = routeSource({ count: HOLD + 6, hold: HOLD, most: MOST, look: page.look, press: page.press, advance: page.advance, ride });
    expect(await clipOf(source, 100)).toEqual([...times(HOLD, 'menu main'), 'level step 0', 'level step 1', 'level step 2', 'level step 3', 'level step 4', 'level step 5']);
    // Two steerings of one tick: the last stands, as the rules take them. One after the clip's end is not given.
    expect(page.steers).toEqual([{ step: 1, x: 5, y: 0 }, { step: 3, x: 2, y: 2 }]);
    expect(source.ridden()).toEqual({ steers: 3, picks: 0, hands: [] });
    expect(source.level()).toEqual({ pictures: 6, firstStep: 0, lastStep: 5 });
  });

  it('lets a hand stand to the rider\'s tick, holds it its time on the same picture, picks as the rider picked, and gives the steering again', async () => {
    const page = pageOf(['main'], { handAt: 2 });
    const ride = rideOf(page, [{ tick: 1, x: 5, y: 0 }], [{ tick: 4, position: 1 }]);
    const source = routeSource({ count: HOLD + 10, hold: HOLD, handHold: HAND, most: MOST, look: page.look, press: page.press, advance: page.advance, ride });
    expect(await clipOf(source, 100)).toEqual([
      ...times(HOLD, 'menu main'), 'level step 0', 'level step 1',
      'hand h1 step 2', 'hand h1 step 3', 'hand h1 step 4', 'hand h1 step 4', 'hand h1 step 4',
      'level step 5', 'level step 6', 'level step 7',
    ]);
    expect(page.picks).toEqual([{ step: 4, position: 1 }]);
    // The finger left the stick to press: the heading is given again when the ride shows.
    expect(page.steers).toEqual([{ step: 1, x: 5, y: 0 }, { step: 5, x: 5, y: 0 }]);
    expect(source.ridden()).toEqual({ steers: 1, picks: 1, hands: [{ hand: 'h1', step: 2, stood: 3, added: 2, pickedAt: 4, position: 1 }] });
    // The held pictures are of the clip's count: the level's part is 10 pictures of 8 steps.
    expect(source.level()).toEqual({ pictures: 10, firstStep: 0, lastStep: 7 });
  });

  it('picks the first card of a hand the rider\'s ride did not have, after its time', async () => {
    const page = pageOf(['main'], { handAt: 1 });
    const source = routeSource({ count: HOLD + 2 + HAND, hold: HOLD, handHold: HAND, most: MOST, look: page.look, press: page.press, advance: page.advance, ride: rideOf(page, []) });
    expect(await clipOf(source, 100)).toEqual([...times(HOLD, 'menu main'), 'level step 0', ...times(HAND, 'hand h1 step 1'), 'level step 2']);
    expect(page.picks).toEqual([{ step: 1, position: 0 }]);
    expect(source.ridden()?.hands).toEqual([{ hand: 'h1', step: 1, stood: 1, added: HAND - 1, pickedAt: 1, position: 0 }]);
  });

  it('ends on a hand still held where the clip is full before its time is up, with no pick', async () => {
    const page = pageOf(['main'], { handAt: 1 });
    const source = routeSource({ count: HOLD + 3, hold: HOLD, handHold: HAND, most: MOST, look: page.look, press: page.press, advance: page.advance, ride: rideOf(page, []) });
    expect(await clipOf(source, 100)).toEqual([...times(HOLD, 'menu main'), 'level step 0', 'hand h1 step 1', 'hand h1 step 1']);
    expect(page.picks).toEqual([]);
    expect(source.ridden()?.hands).toEqual([{ hand: 'h1', step: 1, stood: 1, added: 1, pickedAt: null, position: null }]);
  });

  it('refuses by name a screen of the level that is neither the ride nor a hand, and a hand hold that is no whole number above 0', async () => {
    const page = pageOf(['main'], { other: 2 });
    const ask = { count: 100, hold: HOLD, handHold: HAND, most: MOST, look: page.look, press: page.press, advance: page.advance, ride: rideOf(page, []) };
    await expect(clipOf(routeSource(ask), 200)).rejects.toThrow(/other\/m.*no action/);
    expect(() => routeSource({ ...ask, handHold: 0 })).toThrow(/hand/);
  });

  it('steers nothing and says so where no ride is given, as before', async () => {
    const page = pageOf(['main'], { handAt: 1 });
    const source = routeSource({ count: HOLD + 3, hold: HOLD, most: MOST, look: page.look, press: page.press, advance: page.advance });
    expect(await clipOf(source, 100)).toEqual([...times(HOLD, 'menu main'), 'level step 0', 'hand h1 step 1', 'hand h1 step 2']);
    expect(page.steers).toEqual([]);
    expect(source.ridden()).toBeNull();
  });
});

describe('what a route\'s clip says of itself', () => {
  it('says the ride its level was ridden by, with the steerings and picks given and each hand held', () => {
    const words = routeWords({
      route: CLIP_ROUTES[0] as string, fps: HOLD, walked: [], level: { pictures: 10, firstStep: 0, lastStep: 7 }, levelId: 'L1', seed: 7,
      ride: 'judged/a.json', ridden: { steers: 4, picks: 1, hands: [{ hand: 'h1', step: 2, stood: 3, added: 2, pickedAt: 4, position: 1 }] },
    });
    expect(words).toContain('judged/a.json');
    expect(words).toContain('4 steerings');
    expect(words).toContain('1 pick');
    expect(words).toContain('step 2');
    expect(words).not.toContain('nothing steered');
    const bare = routeWords({ route: CLIP_ROUTES[0] as string, fps: HOLD, walked: [], level: { pictures: 4, firstStep: 0, lastStep: 3 }, levelId: 'L1', seed: 7 });
    expect(bare).toContain('nothing steered');
  });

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

describe('what the page took of a ride\'s tape', () => {
  // A made-up tape and a made-up replay of the page: ticks and stick numbers of the cases' own.
  const tape = {
    timed: [{ type: 'steer', tick: 1, x: 5, y: 0 }, { type: 'steer', tick: 3, x: 0, y: 5 }, { type: 'steer', tick: 9, x: 1, y: 1 }, { type: 'dash', tick: 2 }],
    picks: [{ tick: 4, position: 1 }, { tick: 9, position: 0 }],
  };
  const inputs = [{ type: 'steer', tick: 1, x: 5, y: 0 }, { type: 'steer', tick: 3, x: 0, y: 5 }, { type: 'pick', tick: 4, position: 1 }, { type: 'steer', tick: 9, x: 1, y: 1 }];

  it('counts the tape\'s steerings and picks before the last step, and those the page\'s replay holds at the same tick, number for number', () => {
    expect(taken(tape, { inputs }, 6)).toEqual({ steers: 2, steersTaken: 2, picks: 1, picksTaken: 1 });
    // The last step is no step of the count: an input at it was given to no step the clip shows.
    expect(taken(tape, { inputs }, 9)).toEqual({ steers: 2, steersTaken: 2, picks: 1, picksTaken: 1 });
    expect(taken(tape, { inputs }, 10)).toEqual({ steers: 3, steersTaken: 3, picks: 2, picksTaken: 1 });
  });

  it('does not count a steering given a tick late, with another number, or a pick of another card', () => {
    const late = inputs.map((i) => (i.type === 'steer' && i.tick === 3 ? { ...i, tick: 4 } : i));
    expect(taken(tape, { inputs: late }, 6)).toMatchObject({ steers: 2, steersTaken: 1 });
    const turned = inputs.map((i) => (i.type === 'steer' && i.tick === 1 ? { ...i, x: 4 } : i));
    expect(taken(tape, { inputs: turned }, 6)).toMatchObject({ steers: 2, steersTaken: 1 });
    const other = inputs.map((i) => (i.type === 'pick' ? { ...i, position: 0 } : i));
    expect(taken(tape, { inputs: other }, 6)).toMatchObject({ picks: 1, picksTaken: 0 });
    expect(taken(tape, { inputs: [] }, 6)).toEqual({ steers: 2, steersTaken: 0, picks: 1, picksTaken: 0 });
  });

  it('is said with its counts, with whether the last state is the ride\'s own and where the start differs, and with a ride not committed', () => {
    const rideTaken = { steers: 8, steersTaken: 7, picks: 2, picksTaken: 1 };
    const apart = rideTakenWords({ rideTaken, rideEqual: false, startApart: ['one_field', 'another_field'], rideCommitted: true });
    expect(apart).toContain('7 of the tape\'s 8 steerings');
    expect(apart).toContain('1 of its 2 picks');
    expect(apart).toContain('NOT the ride\'s own');
    expect(apart).toContain('one_field, another_field');
    expect(apart).not.toContain('NOT committed');
    const own = rideTakenWords({ rideTaken, rideEqual: true, startApart: [], rideCommitted: false });
    expect(own).toContain('is the ride\'s own');
    expect(own).not.toContain('NOT the ride');
    expect(own).toContain('NOT committed');
    // A clip that rode no tape says nothing of one.
    expect(rideTakenWords({})).toBe('');
  });
});
