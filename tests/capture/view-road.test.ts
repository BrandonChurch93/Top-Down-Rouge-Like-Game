// A SCREEN'S STILL REACHED BY A ROAD: THE SCREEN AS A PLAYER MEETS IT (the mapper's row O2324, by the lead's
// line of Dec 9, 2026, 10:17 AM MT: "before the film, each screen the film shows is taken as a player meets it
// and not as a fixed look"). Until now a view of a screen was opened from outside at a fixed moment
// (window.showcase.openScreen), and the app lays such a screen as the planning's composed file stands
// (src/ui/bound.ts: "the file as it stands when the screen was opened from outside at a fixed moment"): no
// player meets that look. MEASURED Dec 9, 2026, MT, on the build of main 988badfc by a scout, each still in its
// view's own window and a browser of its own (STATED until the tool draws them):
//   Main, wide           today main_menu/saved (a Resume card, 1,997 gold)   a new player's road main_menu/early_locked
//   World map, phone     the same moment, 3/10 and 1,997 gold                0/10 and gold 0
//   Loadout, iPad        the same moment, Level 4 and 1,997 gold             Level 1 and gold 0
//   Store, sideways      store/tab_weapons, a thing to buy chosen            the store's own first moment, a thing owned
//   Stable, iPad         stable/stall_save_a                                 not opened: Main with its locked row's line
// The Title is no fixed look: the app's door lays it live for its two moments (src/app/core.ts, openScreen).
// A view of a screen may now name a `road`: { route, presses }. The page is opened at the route's first screen
// as the play proof opens it (tools/playproof.mjs, SEAM.routes: the Title of a first launch or of a save), the
// controls named are pressed one after another as a player's device presses them (a finger where the window
// takes one, the mouse where it takes none), and the still is of the screen that then stands, which must be
// the one the view names. No view of the config names a road yet: which player the film's stills show is the
// lead's word.
// The pages here are made up, a few bytes a picture: nothing of the game is typed.
import { rmSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { at } from '../../tools/lib.mjs';
import { windowsAsked } from '../../tools/lib/game-page.mjs';
import { SEAM } from '../../tools/playproof.mjs';
import { ROAD_ROUTES, viewLacks } from '../../tools/lib/views-read.mjs';
import { roadWalk, roadWords, writeWindow } from '../../tools/views.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: none of this folder's files stands on the runner's own limit (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT; tests/capture/time-limits.test.ts), and this one writes pictures.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

/** Where the test's pictures are written, under a folder git ignores; taken away after each test. */
const OUT = 'out/work/test-view-road';
afterEach(() => { rmSync(at(OUT), { recursive: true, force: true }); vi.unstubAllGlobals(); });

type Screen = { id: string; moment: string };
type Control = { id: string; enabled: boolean; x: number; y: number; width: number; height: number };
const said = (s: Screen): string => `${s.id}/${s.moment}`;

/**
 * A game of menus made up for the test: each screen and moment with its controls, each control with where its
 * press leads ('ride': a run begins; the screen's own name: nothing moves). A control's box is a cell of a row
 * across the window. `off`: the controls that take no press.
 */
const MENUS: Record<string, Record<string, string>> = {
  'door/new': { on: 'hall/bare' },
  'door/known': { on: 'hall/bare' },
  'hall/bare': { shop: 'shop/first', loft: 'hall/told', shut: 'hall/bare', out: 'ride', same: 'hall/bare' },
  'hall/told': { shop: 'shop/first' },
  'shop/first': { shelf: 'shop/shelf' },
  'shop/shelf': {},
};
const OFF = ['shut'];
const CELL = 10;
const controlsOf = (stands: Screen): Control[] => Object.keys(MENUS[said(stands)] ?? {}).map((id, i) => ({ id, enabled: !OFF.includes(id), x: i * CELL, y: 0, width: CELL, height: CELL }));
const screenOf = (name: string): Screen => { const [id, moment] = name.split('/'); return { id: id as string, moment: moment as string }; };

describe('the words of a road in a view', () => {
  const windows = ['a window'];
  const still = (view: Record<string, unknown>) => viewLacks({ name: 'still1', kind: 'still', view: { window: 'a window', ...view } }, windows);

  it('rides the play proof\'s routes and no other', () => {
    expect(ROAD_ROUTES.length).toBeGreaterThan(0);
    for (const route of ROAD_ROUTES) expect(Object.keys(SEAM.routes), route).toContain(route);
  });

  it('is whole with a route of the list and its presses, none where the route\'s first screen is the view\'s', () => {
    for (const route of ROAD_ROUTES) {
      expect(still({ screen: 'hall', moment: 'bare', road: { route, presses: ['on'] } })).toEqual([]);
      expect(still({ screen: 'door', road: { route, presses: [] } })).toEqual([]);
    }
    // A screen with no road is whole as it was.
    expect(still({ screen: 'hall', moment: 'bare' })).toEqual([]);
  });

  it('lacks what a road needs, by name', () => {
    const route = ROAD_ROUTES[0];
    expect(still({ screen: 'hall', road: 'on' }).join(' ')).toMatch(/road/);
    expect(still({ screen: 'hall', road: null }).join(' ')).toMatch(/road/);
    expect(still({ screen: 'hall', road: ['on'] }).join(' ')).toMatch(/road/);
    expect(still({ screen: 'hall', road: { route: 'no such route', presses: [] } }).join(' ')).toMatch(/no such route/);
    expect(still({ screen: 'hall', road: { route } }).join(' ')).toMatch(/presses/);
    expect(still({ screen: 'hall', road: { route, presses: ['on', ''] } }).join(' ')).toMatch(/presses/);
    expect(still({ screen: 'hall', road: { route, presses: ['on', 7] } }).join(' ')).toMatch(/presses/);
  });

  it('is of a still of a screen alone: a still of a ride and a clip that name one are not whole', () => {
    const road = { route: ROAD_ROUTES[0], presses: [] };
    expect(viewLacks({ name: 'still1', kind: 'still', view: { window: 'a window', seed: 1, level: 'a level', second: 1, road } }, windows).join(' ')).toMatch(/no road/);
    expect(viewLacks({ name: 'clip', kind: 'clip', view: { window: 'a window', seed: 1, level: 'a level', second: 1, lengthSeconds: 1, replay: 'a file', road } }, windows).join(' ')).toMatch(/no road/);
  });
});

/** A page of the made-up game for roadWalk: the calls it is given, and what was pressed and drawn. */
const pageOf = (options: { opensOn?: string; late?: boolean } = {}) => {
  let stands: Screen = { id: 'nothing', moment: 'none' };
  let pending: string | null = null;
  let run: object | null = null;
  let drawn = 0;
  const pressed: string[] = [];
  return {
    pressed,
    drawn: () => drawn,
    calls: {
      open: async (id: string, moment: string): Promise<void> => { stands = options.opensOn ? screenOf(options.opensOn) : { id, moment }; },
      screen: async (): Promise<Screen> => stands,
      run: async (): Promise<object | null> => run,
      // `late`: the page names a screen's controls only once it has drawn it, as the app does.
      controls: async (): Promise<Control[]> => (options.late && drawn === 0 ? [] : controlsOf(stands)),
      draw: async (): Promise<void> => { drawn += 1; },
      press: async (control: Control): Promise<void> => { pressed.push(control.id); pending = MENUS[said(stands)]![control.id] ?? null; },
      step: async (): Promise<void> => { if (pending === 'ride') run = {}; else if (pending !== null) stands = screenOf(pending); pending = null; },
    },
  };
};

describe('a road walked to a screen', () => {
  const route = { screen: 'door', moment: 'known' };

  it('opens the route\'s first screen, presses each control in its order and says each screen passed', async () => {
    const page = pageOf();
    const walked = await roadWalk({ route, presses: ['on', 'shop', 'shelf'], ...page.calls });
    expect(page.pressed).toEqual(['on', 'shop', 'shelf']);
    expect(walked.first).toEqual({ id: 'door', moment: 'known' });
    expect(walked.passed).toEqual([
      { pressed: 'on', from: 'door/known', to: 'hall/bare' },
      { pressed: 'shop', from: 'hall/bare', to: 'shop/first' },
      { pressed: 'shelf', from: 'shop/first', to: 'shop/shelf' },
    ]);
    expect(walked.stands).toEqual({ id: 'shop', moment: 'shelf' });
  });

  it('with no press stands on the route\'s first screen, and presses nothing', async () => {
    const page = pageOf();
    const walked = await roadWalk({ route, presses: [], ...page.calls });
    expect(page.pressed).toEqual([]);
    expect(walked.passed).toEqual([]);
    expect(walked.stands).toEqual({ id: 'door', moment: 'known' });
  });

  it('passes a press that moves the moment alone: a locked row\'s line is a screen a player meets', async () => {
    const walked = await roadWalk({ route, presses: ['on', 'loft'], ...pageOf().calls });
    expect(walked.stands).toEqual({ id: 'hall', moment: 'told' });
  });

  it('draws a screen that names no control yet once, and asks again', async () => {
    const page = pageOf({ late: true });
    const walked = await roadWalk({ route, presses: ['on'], ...page.calls });
    expect(walked.stands).toEqual({ id: 'hall', moment: 'bare' });
    expect(page.drawn()).toBeGreaterThan(0);
  });

  it('refuses a page that opens on another screen than the route\'s first', async () => {
    await expect(roadWalk({ route, presses: [], ...pageOf({ opensOn: 'hall/bare' }).calls })).rejects.toThrow(/hall\/bare.*door\/known/);
  });

  it('refuses a control the screen does not show, and names those it shows', async () => {
    await expect(roadWalk({ route, presses: ['on', 'cellar'], ...pageOf().calls })).rejects.toThrow(/hall\/bare shows no control cellar.*shop, loft/);
  });

  it('refuses a control that takes no press, and presses nothing', async () => {
    const page = pageOf();
    await expect(roadWalk({ route, presses: ['on', 'shut'], ...page.calls })).rejects.toThrow(/shut.*hall\/bare.*takes no press/);
    expect(page.pressed).toEqual(['on']);
  });

  it('refuses a press that begins a ride: a road to a screen\'s still ends in the menus', async () => {
    await expect(roadWalk({ route, presses: ['on', 'out'], ...pageOf().calls })).rejects.toThrow(/out.*began a ride/);
  });

  it('refuses a press after which the same screen and moment stand', async () => {
    await expect(roadWalk({ route, presses: ['on', 'same'], ...pageOf().calls })).rejects.toThrow(/hall\/bare still stands after the press of same/);
  });
});

describe('what a still says of its road', () => {
  it('names where it began and each control pressed with the screen it led to', () => {
    const words = roadWords({ route: 'a route', first: 'door/known', passed: [{ pressed: 'on', from: 'door/known', to: 'hall/bare' }, { pressed: 'shop', from: 'hall/bare', to: 'shop/first' }] });
    expect(words).toMatch(/as a player meets it/);
    expect(words).toMatch(/a route: door\/known, on pressed: hall\/bare, shop pressed: shop\/first$/);
  });

  it('says of a screen with no road that it was opened from outside, by no road', () => {
    expect(roadWords(undefined)).toMatch(/opened from outside/);
    expect(roadWords(undefined)).toMatch(/by no road/);
    expect(roadWords(undefined)).not.toMatch(/as a player meets it/);
  });
});

/** The eight bytes a PNG begins with, and its first chunk's name: the file format's, no number of the game. */
const PNG_HEAD = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const FIRST_CHUNK = 'IHDR';

/** The head of a PNG that says a width and a height, and after it the words it was drawn with: a data URL, as gamePng gives one. */
function pngUrl(width: number, height: number, words: string): string {
  const sizes = Buffer.alloc(FIRST_CHUNK.length * 3);
  sizes.writeUInt32BE(width, FIRST_CHUNK.length);
  sizes.writeUInt32BE(height, FIRST_CHUNK.length * 2);
  const bytes = Buffer.concat([Buffer.from(PNG_HEAD), sizes.subarray(0, FIRST_CHUNK.length), Buffer.from(FIRST_CHUNK, 'latin1'), sizes.subarray(FIRST_CHUNK.length), Buffer.from(words, 'utf8')]);
  return `data:image/png;base64,${bytes.toString('base64')}`;
}

/** Where the made-up page's canvas lies in its page and how much smaller than the game's window it is shown: the test's own, so that a press is held to the page's point of a control and not to the window's. */
const CANVAS_LEFT = 7;
const CANVAS_TOP = 3;
const SHOWN = 2;

/**
 * A browser made up for the test, its page the made-up game of menus. The picture carries the screen and moment
 * that stand. A press reaches the game as a device gives it: a finger through the page's session (touchStart at
 * a point, touchEnd), the mouse through the page's mouse (move, down, up); the game takes it at its next call of
 * the loop, at the control under the point. `devices` lists the device of each press taken.
 */
function browserOf(window: { width: number; height: number }): { browser: unknown; devices: string[]; opened: () => number } {
  const devices: string[] = [];
  let opened = 0;
  const newContext = (): Promise<unknown> => {
    opened += 1;
    let stands: Screen = { id: 'nothing', moment: 'none' };
    let run: object | null = null;
    let pending: { id: string; device: string } | null = null;
    const refuse = (): never => { throw new Error('the game made up for the test rides no ride'); };
    /** The control under a point of the page, the canvas shown smaller and moved. */
    const under = (x: number, y: number): string | null => {
      const gx = (x - CANVAS_LEFT) * SHOWN, gy = (y - CANVAS_TOP) * SHOWN;
      return controlsOf(stands).find((c) => c.enabled && gx >= c.x && gx < c.x + c.width && gy >= c.y && gy < c.y + c.height)?.id ?? null;
    };
    const showcase = {
      ready: Promise.resolve(),
      loadReplay: refuse, toTick: refuse, checkReplay: refuse, advance: refuse,
      run: () => run,
      layout: () => ({ capRow: 'none', widthPx: window.width, heightPx: window.height }),
      openScreen: (id: string, moment = 'none') => { stands = { id, moment }; },
      screen: () => stands,
      controls: () => controlsOf(stands),
      advanceUntil: () => {
        if (pending !== null) {
          const to = MENUS[said(stands)]![pending.id] as string;
          devices.push(pending.device);
          if (to === 'ride') run = {}; else stands = screenOf(to);
          pending = null;
        }
        return { taken: 1, screen: stands, clock: null };
      },
      gamePng: () => pngUrl(window.width, window.height, said(stands)),
    };
    const document = { querySelector: () => ({ getBoundingClientRect: () => ({ left: CANVAS_LEFT, top: CANVAS_TOP, width: window.width / SHOWN, height: window.height / SHOWN }) }) };
    let touched: string | null = null;
    let pointer = { x: -1, y: -1 };
    let held: string | null = null;
    const page = {
      on: () => undefined,
      goto: () => Promise.resolve(),
      mouse: {
        move: (x: number, y: number) => { pointer = { x, y }; return Promise.resolve(); },
        down: () => { held = under(pointer.x, pointer.y); return Promise.resolve(); },
        up: () => { if (held !== null && held === under(pointer.x, pointer.y)) pending = { id: held, device: 'mouse' }; held = null; return Promise.resolve(); },
      },
      // A call of the tool is run as the browser runs one: by its text, on the page's own window and document.
      evaluate: (f: (given?: unknown) => unknown, given?: unknown) => {
        vi.stubGlobal('window', { showcase });
        vi.stubGlobal('document', document);
        vi.stubGlobal('requestAnimationFrame', (done: () => void) => { done(); });
        const onPage = new Function(`return (${String(f)});`)() as (given?: unknown) => unknown;
        return Promise.resolve().then(() => onPage(given));
      },
    };
    const session = {
      send: (method: string, params: { type: string; touchPoints: { x: number; y: number }[] }) => {
        if (method !== 'Input.dispatchTouchEvent') throw new Error(`the session made up for the test takes no ${method}`);
        if (params.type === 'touchStart') touched = under(params.touchPoints[0]!.x, params.touchPoints[0]!.y);
        else if (params.type === 'touchEnd') { if (touched !== null) pending = { id: touched, device: 'finger' }; touched = null; }
        return Promise.resolve();
      },
    };
    return Promise.resolve({ route: () => Promise.resolve(), newPage: () => Promise.resolve(page), newCDPSession: () => Promise.resolve(session), close: () => Promise.resolve() });
  };
  return { browser: { newContext, close: () => Promise.resolve() }, devices, opened: () => opened };
}

type Done = { name: string; sha256?: string; fault?: string; screen?: Screen; road?: { route: string; first: string; passed: { pressed: string; from: string; to: string }[] } };
type Window = { name: string; width: number; height: number; touch?: boolean };

describe('a still of a screen that names a road', () => {
  const all = windowsAsked(null) as Window[];
  const finger = all.find((w) => w.touch === true)!;
  const noFinger = all.find((w) => w.touch !== true)!;
  /** The route whose first screen the made-up game calls door/known is the play proof's own: its screen and moment are read, not typed. */
  const route = ROAD_ROUTES[ROAD_ROUTES.length - 1] as keyof typeof SEAM.routes;
  const door = SEAM.routes[route];
  // The made-up game's menus begin at the route's own first screen.
  MENUS[`${door.screen}/${door.moment}`] = { on: 'hall/bare' };
  const job = (name: string, view: Record<string, unknown>) => ({ entry: { name, kind: 'still', view }, replay: null });
  const write = async (window: Window, jobs: unknown[], out: string): Promise<{ done: Done[]; made: ReturnType<typeof browserOf>[] }> => {
    const made: ReturnType<typeof browserOf>[] = [];
    const own = (): Promise<{ browser: unknown }> => { const b = browserOf(window); made.push(b); return Promise.resolve({ browser: b.browser }); };
    return { done: await writeWindow(browserOf(window).browser, 'http://the.test', window, jobs, 1, 1, out, false, null, own) as Done[], made };
  };

  it('has both kinds of window to press in', () => {
    expect(finger).toBeDefined();
    expect(noFinger).toBeDefined();
  });

  it('is the picture of the screen its presses reach, pressed by a finger where the window takes one, and says its road', async () => {
    const { done, made } = await write(finger, [job('still', { screen: 'shop', moment: 'first', road: { route, presses: ['on', 'shop'] } })], `${OUT}/finger`);
    expect(done.map((d) => d.fault)).toEqual([undefined]);
    expect(done[0]!.screen).toEqual({ id: 'shop', moment: 'first' });
    expect(done[0]!.road).toEqual({ route, first: `${door.screen}/${door.moment}`, passed: [{ pressed: 'on', from: `${door.screen}/${door.moment}`, to: 'hall/bare' }, { pressed: 'shop', from: 'hall/bare', to: 'shop/first' }] });
    expect(made.length).toBe(1);
    expect(made[0]!.devices).toEqual(['finger', 'finger']);
    // The picture is the one of the screen reached, not of a screen opened from outside at another moment.
    const fixed = await write(finger, [job('still', { screen: 'shop', moment: 'shelf' })], `${OUT}/fixed`);
    expect(fixed.done[0]!.fault).toBeUndefined();
    expect(fixed.done[0]!.road).toBeUndefined();
    expect(done[0]!.sha256).not.toBe(fixed.done[0]!.sha256);
  });

  it('is pressed by the mouse where the window takes no finger, to the same picture', async () => {
    const view = { screen: 'shop', moment: 'first', road: { route, presses: ['on', 'shop'] } };
    const { done, made } = await write(noFinger, [job('still', view)], `${OUT}/mouse`);
    expect(done.map((d) => d.fault)).toEqual([undefined]);
    expect(done[0]!.screen).toEqual({ id: 'shop', moment: 'first' });
    expect(made[0]!.devices).toEqual(['mouse', 'mouse']);
  });

  it('is a fault by name, and no picture, where the road ends on another screen or moment than the view names', async () => {
    const { done } = await write(finger, [job('still', { screen: 'shop', moment: 'shelf', road: { route, presses: ['on', 'shop'] } }), job('other', { screen: 'loft', road: { route, presses: ['on', 'loft'] } })], `${OUT}/other`);
    expect(done[0]!.fault).toMatch(/shop\/first.*stands after the road/);
    expect(done[0]!.sha256).toBeUndefined();
    expect(done[1]!.fault).toMatch(/hall\/told.*stands after the road/);
  });

  it('is a fault by name where the road cannot be walked, said with the road\'s own words', async () => {
    const { done } = await write(finger, [job('still', { screen: 'hall', road: { route, presses: ['on', 'shut'] } }), job('ride', { screen: 'hall', road: { route, presses: ['on', 'out'] } }), job('route', { screen: 'hall', road: { route: 'no such route', presses: [] } })], `${OUT}/refused`);
    expect(done[0]!.fault).toMatch(/takes no press/);
    expect(done[1]!.fault).toMatch(/began a ride/);
    expect(done[2]!.fault).toMatch(/no such route/);
    expect(done.map((d) => d.sha256)).toEqual([undefined, undefined, undefined]);
  });
});
