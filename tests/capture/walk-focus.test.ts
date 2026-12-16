// THE WALK SETS THE FOCUS (the lead's ruling cap84 of Dec 12, 2026, 2:23 PM MT, the focus half of the mapper's
// row O1743: "the walk sets the focus as a player does, by the keys, before the still, and takes it back after;
// a still named for a focus that shows none fails its step"). Held here, with no browser: which control a
// layout file's focus names (by the app's own rule of a control's id, read against src/ui/compose.ts over
// every layout file of the tree), the keys the walk's hand presses to bring the page's focus there and to take
// it back (on a page of the test's own), the ring read out of a still's own bytes (a PNG made here, and the
// ring's lines as src/app/focus-ring.ts lays them), the order a window's stills are kept in, and what the
// record and the page of stills say of it. The real page is the walk's own to prove (npm run walk).
// No number of the game is typed here: the ring's lines are read from src/data/ui/styles.json, the windows
// from config/showcase.json; the figures of the made-up pages and pictures are the test's.
import { deflateSync } from 'node:zlib';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { FILE_HOLDS, FOCUS_KEY, LAYOUTS, UI_RULES, fileHoldsOf, layoutNames } from '../../tools/lib/walk-list.mjs';
import { contactSheet, flatStills, stateWords } from '../../tools/walk.mjs';
import { windowNames, windowsAsked } from '../../tools/lib/game-page.mjs';
import { at, readJson } from '../../tools/lib.mjs';
import { DEAD_STATE, controlId, takesPress } from '../../src/ui/compose';
import { ringAt } from '../../src/app/focus-ring';
import styles from '../../src/data/ui/styles.json';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests read every layout file of the tree (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least
 * 60,000 for such a test, none on the runner's own limit).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

/**
 * The walk's hand on the focus, read loosely by name so that each case rides on a tree that has no such hand
 * yet: a name the tools do not give is no function here, and its case alone fails.
 */
type El = { name: string; role?: string; control?: string; text_key?: string; focus?: boolean; children?: El[] };
type Asks = { name: string; ids: string[]; noPressBy?: string }[];
type KeysDoor = { focus(): Promise<string | null>; press(key: string): Promise<void>; controls(): Promise<{ id: string; enabled: boolean }[]>; placed(id: string): Promise<{ unseen?: boolean } | null> };
type FocusHand = { target: string | null; own: string | null; way: string[]; under: { name: string; id: string; control: boolean; by?: string }[]; marks: string[]; byPage: boolean; fault?: string };
type FocusSaid = { focus?: { id: string; keys: string[]; byPage?: boolean }; focusUnder?: string[]; focusMarks?: string[]; focusLeft?: string | null };
type Picture = { width: number; height: number; data: Uint8Array };
type Box = { x: number; y: number; width: number; height: number };
type Sides = { top: number; bottom: number; left: number; right: number };
const hands = (await import('../../tools/lib/walk-list.mjs')) as unknown as {
  STATE_KEY: string; DISABLED: string; DIM_KEY: string; NO_PRESS_BY: { disabled: string; prompt: string };
  UI_STYLES: string; NO_PRESS_ROLE: string; RING_SOFT_PX: number; FOCUS_KEYS: { on: string; back: string; wake: string };
  pressRoles(): string[]; controlIdOf(el: El, cards: number): string;
  pressIdsOf(layout: unknown): { name: string; id: string }[]; focusAsksOf(layout: unknown): Asks; focusAsks(file: string): Asks;
  focusOn(now: string | null, id: string): boolean;
  bringFocus(door: KeysDoor, asks: Asks): Promise<FocusHand>; focusBack(door: KeysDoor, hand: FocusHand): Promise<{ at: string | null; back: boolean }>;
  ringOf(pxPerUnit: number): { gold: number[]; reach: number }; ringSides(picture: Picture, box: Box, ring: { gold: number[]; reach: number }): Sides; ringShows(sides: Sides): boolean;
  focusLine(hand: FocusHand, after: { at: string | null; back: boolean }): FocusSaid; focusCounts(stills: FocusSaid[]): { set: number; stepped: number; byPage: number; under: number; left: number };
  focusLast(holdsFocus: boolean[]): number[]; sameAsOf(stills: { file: string; textPct: number; sha256: string }[]): (string | undefined)[];
};
const pages = (await import('../../tools/lib/game-page.mjs')) as unknown as {
  pngPixels(bytes: Buffer): Picture;
  keysDoor(page: { evaluate(f: (given?: unknown) => unknown, given?: unknown): Promise<unknown>; keyboard: { press(key: string): Promise<void> } }): Promise<(KeysDoor & { pxPerUnit(): Promise<number> }) | null>;
};

const [windowA] = windowNames() as [string];
const names = layoutNames();
const [firstPct, otherPct] = names.textPcts as [number, number];

/** Every layout file of the tree: [path from the repo's root, the file read]. */
const layouts: [string, { elements?: El[] }][] = readdirSync(at(LAYOUTS)).sort()
  .filter((id) => statSync(at(LAYOUTS, id)).isDirectory())
  .flatMap((id) => readdirSync(at(LAYOUTS, id)).sort().filter((f) => f.endsWith('.json')).map((f): [string, { elements?: El[] }] => [`${LAYOUTS}/${id}/${f}`, JSON.parse(readFileSync(at(LAYOUTS, id, f), 'utf8')) as { elements?: El[] }]));

/** A control of the test's own: an element of the first role the data gives a press. */
const press = (): string => hands.pressRoles()[0]!;

describe('the id the page presses a control by, as the walk reads it', () => {
  it('takes for a control the roles the app takes for one: every size of the data\'s first family, one left out', () => {
    const sizes = Object.keys((Object.values((readJson(UI_RULES) as { shapes: Record<string, { sizes: Record<string, unknown> }> }).shapes)[0]!).sizes);
    expect(sizes.length).toBeGreaterThan(1);
    const roles = hands.pressRoles();
    for (const role of sizes) expect([role, roles.includes(role)]).toEqual([role, takesPress({ name: 'a thing', role } as never)]);
    expect(roles).not.toContain(hands.NO_PRESS_ROLE);
    expect(sizes).toContain(hands.NO_PRESS_ROLE);
  });

  it('names every control of every layout file of the tree as the app does, in the file\'s order, a card by the cards before it', () => {
    let controls = 0;
    const parted: string[] = [];
    for (const [file, layout] of layouts) {
      // The app's own reading (src/ui/compose.ts and src/app/sound-signals.ts walk a file so).
      const app: { name: string; id: string }[] = [];
      let cards = 0;
      const walk = (elements: El[] | undefined): void => {
        for (const el of elements ?? []) {
          if (takesPress(el as never)) {
            app.push({ name: el.name, id: controlId(el as never, cards) });
            if (el.name.startsWith('card ')) cards += 1;
          }
          walk(el.children);
        }
      };
      walk(layout.elements);
      controls += app.length;
      if (JSON.stringify(hands.pressIdsOf(layout)) !== JSON.stringify(app)) parted.push(file);
    }
    expect(layouts.length).toBeGreaterThan(0);
    expect(controls).toBeGreaterThan(layouts.length);
    expect(parted).toEqual([]);
  });
});

describe('the control a layout file\'s focus names', () => {
  it('is the element itself where it is a control; else the controls it holds; else the nearest control that holds it; else none', () => {
    const role = press();
    const plain = { name: 'a plate' };
    expect(hands.focusAsksOf({})).toEqual([]);
    expect(hands.focusAsksOf({ elements: [{ name: 'Ride', role, control: 'menu.ride' }, plain] })).toEqual([]);
    // Itself.
    expect(hands.focusAsksOf({ elements: [plain, { name: 'Ride', role, control: 'menu.ride', [FOCUS_KEY]: true }] })).toEqual([{ name: 'Ride', ids: ['menu.ride'] }]);
    // A row that takes no press, whose slider does; the row's own name gives no id.
    expect(hands.focusAsksOf({ elements: [{ name: 'row Screen shake', role: hands.NO_PRESS_ROLE, [FOCUS_KEY]: true, children: [plain, { name: 'Screen shake slider', role }, { name: 'a second', role, text_key: 'menu.second' }] }] }))
      .toEqual([{ name: 'row Screen shake', ids: ['screen_shake_slider', 'menu.second'] }]);
    // A plate of a control, at any depth under it.
    expect(hands.focusAsksOf({ elements: [{ name: 'plaque LA5', role, children: [{ name: 'a frame', children: [{ name: 'plaque plate LA5', [FOCUS_KEY]: true }] }] }] })).toEqual([{ name: 'plaque plate LA5', ids: ['plaque_la5'] }]);
    // A drawn mark that no control holds.
    expect(hands.focusAsksOf({ elements: [{ name: 'plaque LA5', role }, { name: 'focus ring of plaque LA5', [FOCUS_KEY]: true }] })).toEqual([{ name: 'focus ring of plaque LA5', ids: [] }]);
    // A word is no focus; every focus of the file is named, in the file's order.
    expect(hands.focusAsksOf({ elements: [{ name: 'a', role, [FOCUS_KEY]: 'yes' }, { name: 'b', role, [FOCUS_KEY]: true, children: [{ name: 'c', role, [FOCUS_KEY]: true }] }] })).toEqual([{ name: 'b', ids: ['b'] }, { name: 'c', ids: ['c'] }]);
  });

  // The lead's ruling tbl249 (4), on the keeper's rows O3470, O3471 and O3472: "the walk reads a focus shown on
  // a marked thing that takes no press as allowed where the layout file marks that element state disabled or
  // where it lies under a prompt, and as a fault everywhere else".
  it('says of a focus element, from the file alone, why it may take no press: its own state disabled, else a dim layer laid after it and outside it', () => {
    const role = press();
    const { STATE_KEY, DISABLED, DIM_KEY, NO_PRESS_BY } = hands;
    expect(DISABLED).toBe(DEAD_STATE);
    expect(new Set([NO_PRESS_BY.disabled, NO_PRESS_BY.prompt]).size).toBe(Object.keys(NO_PRESS_BY).length);
    const ride = { name: 'Ride', role, control: 'menu.ride', [FOCUS_KEY]: true };
    const by = (elements: unknown[]): (string | undefined)[] => hands.focusAsksOf({ elements }).map((ask) => ask.noPressBy);
    // Its own state, the app's word of a control turned off; no other state, and no state of a child.
    expect(hands.focusAsksOf({ elements: [{ ...ride, [STATE_KEY]: DISABLED }] })).toEqual([{ name: 'Ride', ids: ['menu.ride'], noPressBy: NO_PRESS_BY.disabled }]);
    expect(hands.focusAsksOf({ elements: [{ ...ride, [STATE_KEY]: 'a state of the test' }] })).toStrictEqual([{ name: 'Ride', ids: ['menu.ride'] }]);
    expect(hands.focusAsksOf({ elements: [{ ...ride, children: [{ name: 'its word', [STATE_KEY]: DISABLED }] }] })).toStrictEqual([{ name: 'Ride', ids: ['menu.ride'] }]);
    // A dim layer laid after it: said true, or by the name of a ground; one said false is none.
    expect(by([ride, { name: 'dim layer', [DIM_KEY]: true }, { name: 'prompt' }])).toEqual([NO_PRESS_BY.prompt]);
    expect(by([ride, { name: 'dim layer', [DIM_KEY]: 'a ground of the test' }])).toEqual([NO_PRESS_BY.prompt]);
    expect(by([ride, { name: 'no dim', [DIM_KEY]: false }])).toEqual([undefined]);
    // Laid after it inside another thing; under it though it lies inside a thing itself.
    expect(by([ride, { name: 'a panel', children: [{ name: 'a frame', children: [{ name: 'dim layer', [DIM_KEY]: true }] }] }])).toEqual([NO_PRESS_BY.prompt]);
    expect(by([{ name: 'a panel', children: [{ name: 'a frame', children: [ride] }] }, { name: 'dim layer', [DIM_KEY]: true }])).toEqual([NO_PRESS_BY.prompt]);
    // Not one laid before it (it stands on the prompt), and not one it holds itself.
    expect(by([{ name: 'dim layer', [DIM_KEY]: true }, ride])).toEqual([undefined]);
    expect(by([{ ...ride, children: [{ name: 'its own shade', [DIM_KEY]: true }] }])).toEqual([undefined]);
    // Both: the element's own state is said first. Each element of a file by itself.
    expect(by([{ ...ride, [STATE_KEY]: DISABLED }, { name: 'dim layer', [DIM_KEY]: true }, { name: 'Cancel', role, [FOCUS_KEY]: true }])).toEqual([NO_PRESS_BY.disabled, undefined]);
  });

  it('says so of every focus element of the tree that its file marks disabled, and finds both kinds among the files of the tree', () => {
    const { STATE_KEY, NO_PRESS_BY } = hands;
    /** The test's own reading of a file: its focus elements whose own state is the app's word of a control turned off, in the file's order. */
    const marked = (elements: El[] | undefined): string[] => (elements ?? []).flatMap((el) => {
      const said = el as unknown as Record<string, unknown>;
      return [...(said[FOCUS_KEY] === true && said[STATE_KEY] === DEAD_STATE ? [el.name] : []), ...marked(el.children)];
    });
    const parted: string[] = [];
    const found = new Set<string>();
    for (const [file, layout] of layouts) {
      const asks = hands.focusAsksOf(layout);
      for (const ask of asks) if (ask.noPressBy !== undefined) found.add(ask.noPressBy);
      if (JSON.stringify(asks.filter((ask) => ask.noPressBy === NO_PRESS_BY.disabled).map((ask) => ask.name)) !== JSON.stringify(marked(layout.elements))) parted.push(file);
    }
    expect(parted).toEqual([]);
    expect([...found].sort()).toEqual([NO_PRESS_BY.disabled, NO_PRESS_BY.prompt].sort());
  });

  it('counts the cards of the hand as the page does: a card in focus is named by how many stand before it', () => {
    const role = press();
    const hand = { elements: [{ name: 'card one', role }, { name: 'a row', children: [{ name: 'card two', role, [FOCUS_KEY]: true }, { name: 'tool axe', role, [FOCUS_KEY]: true }] }] };
    expect(hands.focusAsksOf(hand)).toEqual([{ name: 'card two', ids: [controlId({ name: 'card two', role } as never, 1)] }, { name: 'tool axe', ids: [controlId({ name: 'tool axe', role } as never, 2)] }]);
    expect(hands.controlIdOf({ name: 'card two', role }, 1)).toBe('card:1');
  });

  it('names one of every file of the tree that holds a focus and none of any other, as the record\'s `holds` says', () => {
    const parted: string[] = [];
    let holding = 0;
    for (const [file, layout] of layouts) {
      const holds = fileHoldsOf(layout).includes(FILE_HOLDS.focus);
      if (holds) holding += 1;
      if (holds !== hands.focusAsksOf(layout).length > 0) parted.push(file);
    }
    expect(holding).toBeGreaterThan(0);
    expect(parted).toEqual([]);
    const [first] = layouts.find(([, layout]) => fileHoldsOf(layout).includes(FILE_HOLDS.focus))!;
    expect(hands.focusAsks(first)).toEqual(hands.focusAsksOf(readJson(first)));
  });
});

describe('the walk\'s hand on the focus of a page', () => {
  /**
   * A page of the test's own. `stops` are the controls the keys step through, in order; the focus steps on by
   * the hand's key `on` and back by `back`, and stays at an end (`wraps`: goes round). `own` is where the page's
   * own focus stands (a stop, or a control the keys never come to again); the page says no focus until a key
   * was pressed, unless `awake`. `dead` take no press, `unseen` are hidden by a list (and take none), `asleep`:
   * no key wakes the page. Every key pressed is noted.
   */
  const fakePage = (stops: string[], own: string, more: { wraps?: boolean; awake?: boolean; dead?: string[]; unseen?: string[]; asleep?: boolean; others?: string[] } = {}): KeysDoor & { keys: string[]; now(): string } => {
    const keys: string[] = [];
    let on = own;
    let awake = more.awake === true;
    const all = [...new Set([...stops, own, ...(more.dead ?? []), ...(more.unseen ?? []), ...(more.others ?? [])])];
    return {
      keys, now: () => on,
      focus: async () => (awake ? on : null),
      press: async (key) => {
        keys.push(key);
        if (more.asleep === true) return;
        awake = true;
        if (key === hands.FOCUS_KEYS.wake) return;
        const by = key === hands.FOCUS_KEYS.on ? 1 : -1;
        // A focus that stands on no stop comes to the first stop by any step.
        const i = stops.indexOf(on);
        const next = i < 0 ? 0 : more.wraps === true ? (i + by + stops.length) % stops.length : Math.min(stops.length - 1, Math.max(0, i + by));
        on = stops[next]!;
      },
      controls: async () => all.map((id) => ({ id, enabled: !(more.dead ?? []).includes(id) && !(more.unseen ?? []).includes(id) })),
      placed: async (id) => (all.includes(id) ? { unseen: (more.unseen ?? []).includes(id) } : null),
    };
  };
  const ask = (...ids: string[]): Asks[number] => ({ name: `the element ${ids.join(' ')}`, ids });
  const { on: ON, back: BACK, wake: WAKE } = { on: 'on', back: 'back', wake: 'wake' } as const;
  /** The keys noted, by what they are for the hand. */
  const said = (page: { keys: string[] }): string[] => page.keys.map((key) => (key === hands.FOCUS_KEYS.on ? ON : key === hands.FOCUS_KEYS.back ? BACK : key === hands.FOCUS_KEYS.wake ? WAKE : key));

  it('presses three keys of its own: one that steps on, the same with Shift for back, and Shift alone, which steps nothing', () => {
    expect(hands.FOCUS_KEYS).toEqual({ on: 'Tab', back: 'Shift+Tab', wake: 'Shift' });
  });

  it('wakes a page that says no focus by one key that steps nothing, and steps no key where the page\'s own focus stands on the control asked', async () => {
    const page = fakePage(['a', 'b', 'c'], 'b');
    const hand = await hands.bringFocus(page, [ask('b')]);
    expect(hand).toEqual({ target: 'b', own: 'b', way: [], under: [], marks: [], byPage: false });
    expect(said(page)).toEqual([WAKE]);
    // A page that says its focus already is pressed no key at all.
    const awake = fakePage(['a', 'b', 'c'], 'b', { awake: true });
    await hands.bringFocus(awake, [ask('b')]);
    expect(awake.keys).toEqual([]);
    expect(await hands.focusBack(page, hand)).toEqual({ at: 'b', back: true });
    expect(said(page)).toEqual([WAKE]);
  });

  it('steps on while the focus moves until it stands on the control asked, and takes the same steps back after, the last first', async () => {
    const page = fakePage(['a', 'b', 'c', 'd'], 'a', { awake: true });
    const hand = await hands.bringFocus(page, [ask('d')]);
    expect([hand.target, hand.own, hand.way.length, hand.fault]).toEqual(['d', 'a', 3, undefined]);
    expect(said(page)).toEqual([ON, ON, ON]);
    expect(page.now()).toBe('d');
    expect(await hands.focusBack(page, hand)).toEqual({ at: 'a', back: true });
    expect(said(page)).toEqual([ON, ON, ON, BACK, BACK, BACK]);
  });

  it('turns the other way where stepping on does not come to it: the steps on taken back first, each one', async () => {
    // The focus stands at the end and does not move on: no step is counted, none taken back.
    const atEnd = fakePage(['a', 'b', 'c'], 'c', { awake: true });
    const short = await hands.bringFocus(atEnd, [ask('a')]);
    expect(said(atEnd)).toEqual([ON, BACK, BACK]);
    expect(short.way.map((key) => key === hands.FOCUS_KEYS.back)).toEqual([true, true]);
    // From the middle: on to the end, back to where it stood, then the other way.
    const page = fakePage(['a', 'b', 'c', 'd'], 'c', { awake: true });
    const hand = await hands.bringFocus(page, [ask('b')]);
    expect(said(page)).toEqual([ON, ON, BACK, BACK]);
    expect([hand.target, hand.way.length, page.now()]).toEqual(['b', 1, 'b']);
    expect(await hands.focusBack(page, hand)).toEqual({ at: 'c', back: true });
    expect(said(page).slice(-1)).toEqual([ON]);
  });

  it('goes round a page whose focus goes round, and stops when it stands again where it stood', async () => {
    const page = fakePage(['a', 'b', 'c'], 'b', { awake: true, wraps: true, others: ['z'] });
    const hand = await hands.bringFocus(page, [ask('a')]);
    expect([hand.target, hand.way.length]).toEqual(['a', 2]);
    // A control no key comes to: once round each way, every step taken back, and a sentence that names it.
    const lost = fakePage(['a', 'b', 'c'], 'b', { awake: true, wraps: true, others: ['z'] });
    const none = await hands.bringFocus(lost, [ask('z')]);
    expect(none.target).toBeNull();
    expect(none.fault).toContain('"z"');
    expect(none.fault).toContain('do not bring the focus');
    expect(lost.now()).toBe('b');
    expect(said(lost).filter((key) => key === ON).length).toBe(said(lost).filter((key) => key === BACK).length);
    expect(none.way).toEqual([]);
  });

  it('takes a stepper for in focus by either of its ends', async () => {
    expect(hands.focusOn('menu.choice:more', 'menu.choice')).toBe(true);
    expect(hands.focusOn('menu.choice', 'menu.choice')).toBe(true);
    expect(hands.focusOn('menu.choices', 'menu.choice')).toBe(false);
    expect(hands.focusOn(null, 'menu.choice')).toBe(false);
    const page = fakePage(['a', 'menu.choice:less', 'menu.choice:more'], 'a', { awake: true });
    const hand = await hands.bringFocus(page, [ask('menu.choice')]);
    expect([hand.target, hand.way.length, page.now()]).toEqual(['menu.choice', 1, 'menu.choice:less']);
  });

  it('takes the first control of an element that the page has, where the element holds more than one', async () => {
    const page = fakePage(['a', 'slider'], 'a', { awake: true });
    const hand = await hands.bringFocus(page, [ask('no_such_row', 'slider')]);
    expect([hand.target, hand.under, hand.fault]).toEqual(['slider', [], undefined]);
  });

  it('comes to a control a list hides, which takes no press where it stands: the keys may still come to it', async () => {
    const page = fakePage(['a', 'b', 'hidden'], 'a', { awake: true, unseen: ['hidden'] });
    const hand = await hands.bringFocus(page, [ask('hidden')]);
    expect([hand.target, hand.way.length, hand.fault]).toEqual(['hidden', 2, undefined]);
  });

  it('fails, with no key pressed, where none of the file\'s focus elements takes a press on the page, and where more than one may', async () => {
    const dead = fakePage(['resume'], 'resume', { dead: ['tab build'] });
    const none = await hands.bringFocus(dead, [ask('tab build'), ask('gone')]);
    expect(none.target).toBeNull();
    expect(none.fault).toContain('"the element tab build" (tab build) takes no press on the page');
    expect(none.fault).toContain('"the element gone" (gone) is no control of the page');
    expect(dead.keys).toEqual([]);
    const two = fakePage(['a', 'b'], 'a');
    const more = await hands.bringFocus(two, [ask('a'), ask('b')]);
    expect(more.target).toBeNull();
    expect(more.fault).toContain('more than one');
    expect(more.fault).toContain('a, b');
    expect(two.keys).toEqual([]);
  });

  it('takes a focus on a thing that takes no press as allowed where its file says why, names it beside the one in focus with the file\'s word, and presses no key for it', async () => {
    const { NO_PRESS_BY } = hands;
    const page = fakePage(['cancel', 'buy'], 'cancel', { awake: true, dead: ['row might'] });
    const hand = await hands.bringFocus(page, [{ ...ask('row might'), noPressBy: NO_PRESS_BY.disabled }, ask('buy'), { ...ask('no such'), noPressBy: NO_PRESS_BY.prompt }]);
    expect(hand.fault).toBeUndefined();
    expect([hand.target, hand.way.length]).toEqual(['buy', 1]);
    expect(hand.under).toEqual([{ name: 'the element row might', id: 'row might', control: true, by: NO_PRESS_BY.disabled }, { name: 'the element no such', id: 'no such', control: false, by: NO_PRESS_BY.prompt }]);
  });

  it('fails, with no key pressed, where the file\'s focus stands on a thing that takes no press and the file says neither why, though another of its elements may have the focus', async () => {
    const { NO_PRESS_BY } = hands;
    const page = fakePage(['cancel', 'buy'], 'cancel', { awake: true, dead: ['row might', 'tab build'] });
    const hand = await hands.bringFocus(page, [ask('row might'), ask('buy'), { ...ask('tab build'), noPressBy: NO_PRESS_BY.prompt }, ask('no such')]);
    expect(hand.target).toBeNull();
    expect(hand.fault).toContain('neither');
    expect(hand.fault).toContain('"the element row might" (row might) takes no press on the page');
    expect(hand.fault).toContain('"the element no such" (no such) is no control of the page');
    expect(hand.fault).not.toContain('tab build');
    expect(page.keys).toEqual([]);
  });

  it('leaves the focus the page\'s own where the file\'s focus names only things that take no press as the file allows', async () => {
    const { NO_PRESS_BY } = hands;
    const page = fakePage(['resume'], 'resume', { dead: ['ride'] });
    const hand = await hands.bringFocus(page, [{ ...ask('ride'), noPressBy: NO_PRESS_BY.disabled }]);
    expect(hand.fault).toBeUndefined();
    expect([hand.target, hand.byPage, hand.way]).toEqual(['resume', true, []]);
    expect(hand.under).toEqual([{ name: 'the element ride', id: 'ride', control: true, by: NO_PRESS_BY.disabled }]);
    expect(said(page)).toEqual([WAKE]);
  });

  it('fails where the page says no focus after a key', async () => {
    const page = fakePage(['a'], 'a', { asleep: true });
    const hand = await hands.bringFocus(page, [ask('a')]);
    expect(hand.target).toBeNull();
    expect(hand.fault).toContain('no control in focus after a key');
    expect(said(page)).toEqual([WAKE]);
  });

  it('leaves the focus the page\'s own where the file marks a drawn thing and no control, and says so', async () => {
    const page = fakePage(['a', 'b'], 'b');
    const hand = await hands.bringFocus(page, [{ name: 'focus ring of plaque', ids: [] }]);
    expect(hand).toEqual({ target: 'b', own: 'b', way: [], under: [], marks: ['focus ring of plaque'], byPage: true });
    expect(said(page)).toEqual([WAKE]);
    expect(hands.focusLine(hand, { at: 'b', back: true })).toEqual({ focus: { id: 'b', keys: [], byPage: true }, focusMarks: ['focus ring of plaque'] });
  });

  it('says where the focus stands after its steps were taken back, where that is not where it stood', async () => {
    // The page's own focus stands on a control no key comes to again: any step comes to the first stop.
    const page = fakePage(['rail', 'row'], 'stale tab', { awake: true });
    const hand = await hands.bringFocus(page, [ask('row')]);
    expect([hand.own, hand.target, hand.way.length]).toEqual(['stale tab', 'row', 2]);
    const after = await hands.focusBack(page, hand);
    expect(after).toEqual({ at: 'rail', back: false });
    expect(hands.focusLine(hand, after)).toEqual({ focus: { id: 'row', keys: hand.way }, focusLeft: 'rail' });
    expect(hands.focusLine({ ...hand, under: [{ name: 'n', id: 'under', control: true }] }, { at: 'stale tab', back: true })).toEqual({ focus: { id: 'row', keys: hand.way }, focusUnder: ['under'] });
  });
});

describe('the pixels of a still\'s own bytes', () => {
  /** A PNG of the test's own making: eight bits a sample, the kind of colour and the filter of every row as asked. */
  const crcOf = (bytes: Buffer): number => {
    let c = 0xffffffff;
    for (const b of bytes) { c ^= b; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; }
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (kind: string, data: Buffer): Buffer => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(data.length, 0);
    head.write(kind, 4, 'latin1');
    const tail = Buffer.alloc(4);
    tail.writeUInt32BE(crcOf(Buffer.concat([head.subarray(4), data])), 0);
    return Buffer.concat([head, data, tail]);
  };
  const png = (width: number, height: number, pixels: Uint8Array, more: { alpha: boolean; filters: number[]; bits?: number; colour?: number; woven?: number; parts?: number }): Buffer => {
    const per = more.alpha ? 4 : 3;
    const row = width * per;
    const raw = Buffer.alloc((row + 1) * height);
    let before = new Uint8Array(row);
    for (let y = 0; y < height; y++) {
      const filter = more.filters[y % more.filters.length]!;
      const now = new Uint8Array(row);
      for (let x = 0; x < width; x++) for (let k = 0; k < per; k++) now[x * per + k] = pixels[(y * width + x) * 4 + k]!;
      raw[y * (row + 1)] = filter;
      for (let i = 0; i < row; i++) {
        const left = i >= per ? now[i - per]! : 0;
        const up = before[i]!;
        const corner = i >= per ? before[i - per]! : 0;
        const p = left + up - corner;
        const [a, b, c] = [Math.abs(p - left), Math.abs(p - up), Math.abs(p - corner)];
        const guess = filter === 1 ? left : filter === 2 ? up : filter === 3 ? (left + up) >> 1 : filter === 4 ? (a <= b && a <= c ? left : b <= c ? up : corner) : 0;
        raw[y * (row + 1) + 1 + i] = (now[i]! - guess) & 255;
      }
      before = now;
    }
    const head = Buffer.alloc(13);
    head.writeUInt32BE(width, 0);
    head.writeUInt32BE(height, 4);
    head[8] = more.bits ?? 8;
    head[9] = more.colour ?? (more.alpha ? 6 : 2);
    head[12] = more.woven ?? 0;
    const packed = deflateSync(raw);
    const cut = Math.ceil(packed.length / (more.parts ?? 1));
    const data = Array.from({ length: more.parts ?? 1 }, (_, i) => chunk('IDAT', packed.subarray(i * cut, (i + 1) * cut)));
    return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', head), chunk('tEXt', Buffer.from('a word\0of the test')), ...data, chunk('IEND', Buffer.alloc(0))]);
  };
  /** A picture with no two rows and no two columns alike, so that every filter has something to guess wrong. */
  const [W, H] = [7, 11];
  const pixels = Uint8Array.from({ length: W * H * 4 }, (_, i) => (i * 37 + (i >> 2) * 101 + ((i >> 2) % W) * 59) & 255);
  const opaque = pixels.map((v, i) => (i % 4 === 3 ? 255 : v));

  it('reads back every pixel of a PNG whatever the filter of its rows: none, left, up, the mean, the nearest of three', () => {
    for (const filters of [[0], [1], [2], [3], [4], [4, 3, 2, 1, 0]]) {
      const got = pages.pngPixels(png(W, H, pixels, { alpha: true, filters }));
      expect([filters, got.width, got.height]).toEqual([filters, W, H]);
      expect([filters, Buffer.from(got.data).equals(Buffer.from(pixels))]).toEqual([filters, true]);
    }
  });

  it('reads a PNG with no fourth byte as wholly opaque, and one whose rows lie in more chunks than one', () => {
    for (const filters of [[0], [1], [2], [3], [4]]) expect([filters, Buffer.from(pages.pngPixels(png(W, H, pixels, { alpha: false, filters })).data).equals(Buffer.from(opaque))]).toEqual([filters, true]);
    expect(Buffer.from(pages.pngPixels(png(W, H, pixels, { alpha: true, filters: [4], parts: 3 })).data).equals(Buffer.from(pixels))).toBe(true);
  });

  it('refuses by name what it does not read, and bytes that are no PNG', () => {
    expect(() => pages.pngPixels(png(W, H, pixels, { alpha: true, filters: [0], bits: 16 }))).toThrow(/16 bits/);
    expect(() => pages.pngPixels(png(W, H, pixels, { alpha: true, filters: [0], colour: 3 }))).toThrow(/colour kind 3/);
    expect(() => pages.pngPixels(png(W, H, pixels, { alpha: true, filters: [0], woven: 1 }))).toThrow(/woven/);
    expect(() => pages.pngPixels(png(W, H, pixels, { alpha: true, filters: [5] }))).toThrow(/filter 5/);
    const whole = png(W, H, pixels, { alpha: true, filters: [0] });
    expect(() => pages.pngPixels(whole.subarray(0, whole.length - 20))).toThrow();
    expect(() => pages.pngPixels(Buffer.from('no picture at all, only a line of words long enough'))).toThrow(/no PNG/);
  });
});

describe('the ring round the control in focus, read out of a picture', () => {
  const ring = styles.focus_ring;
  /** The pixels a unit of the game's windows as the config has them: each window's device scale, the layout's scale taken as one. */
  const perUnits = [...new Set(windowsAsked().map((w: { deviceScale: number }) => w.deviceScale))];
  /** A picture of one colour that is not the ring's, with boxes painted over it. */
  const picture = (width: number, height: number): Picture & { paint(box: Box, colour: number[]): void } => {
    const data = new Uint8Array(width * height * 4).fill(9);
    return {
      width, height, data,
      paint: (box, colour) => {
        for (let y = Math.max(0, Math.round(box.y)); y < Math.min(height, Math.round(box.y + box.height)); y++) for (let x = Math.max(0, Math.round(box.x)); x < Math.min(width, Math.round(box.x + box.width)); x++) data.set(colour, (y * width + x) * 4);
      },
    };
  };
  /** The four lines of a ring whose gold lies from `near` to `far` outside a box: the corners with the lines above and below, as the band is read. */
  const lines = (box: Box, near: number, far: number): Record<keyof Sides, Box> => ({
    top: { x: box.x - far, y: box.y - far, width: box.width + 2 * far, height: far - near },
    bottom: { x: box.x - far, y: box.y + box.height + near, width: box.width + 2 * far, height: far - near },
    left: { x: box.x - far, y: box.y, width: far - near, height: box.height },
    right: { x: box.x + box.width + near, y: box.y, width: far - near, height: box.height },
  });

  it('takes the ring\'s gold from the styles, and looks as far outside a control as the ring\'s lines lie in every window, and little further', () => {
    expect(perUnits.length).toBeGreaterThan(0);
    const drawn = { x: 100, y: 80, width: 60, height: 24 };
    for (const perUnit of perUnits) {
      const read = hands.ringOf(perUnit);
      expect(`#${read.gold.map((byte) => byte.toString(16).padStart(2, '0')).join('')}`).toBe(ring.gold);
      // READ in src/app/focus-ring.ts: the painter strokes a line `width` wide whose middle runs `width` outside
      // the rectangle it is given; the style's dark line lies past it.
      const laid = ringAt(drawn, perUnit);
      const goldEnds = drawn.x - laid.rect.x + laid.width + laid.width / 2;
      const linesEnd = goldEnds + ring.dark_w * perUnit;
      expect([perUnit, read.reach >= linesEnd]).toEqual([perUnit, true]);
      expect([perUnit, read.reach <= Math.ceil(linesEnd) + hands.RING_SOFT_PX]).toEqual([perUnit, true]);
      // And the gold lies outside the control, never on it.
      expect(goldEnds - laid.width).toBeGreaterThan(0);
    }
  });

  it('counts the gold on each of the four sides of the band round a control, and says a ring shows where all four hold some', () => {
    for (const perUnit of perUnits) {
      const read = hands.ringOf(perUnit);
      const box = { x: 40, y: 30, width: 50, height: 20 };
      const [near, far] = [ring.offset * perUnit, (ring.offset + ring.gold_w) * perUnit];
      const whole = picture(160, 120);
      const sides = lines(box, near, far);
      for (const side of Object.values(sides)) whole.paint(side, read.gold);
      const counted = hands.ringSides(whole, box, read);
      expect(counted).toEqual({ top: sides.top.width * sides.top.height, bottom: sides.bottom.width * sides.bottom.height, left: sides.left.width * sides.left.height, right: sides.right.width * sides.right.height });
      expect(hands.ringShows(counted)).toBe(true);
      // A ring a list's edge cuts: no gold above the control, and no ring is said.
      for (const cut of ['top', 'bottom', 'left', 'right'] as const) {
        const part = picture(160, 120);
        for (const [side, line] of Object.entries(sides)) if (side !== cut) part.paint(line, read.gold);
        // What is left of the two lines beside the cut one, where they reach into its side, is taken away as a list's edge takes it.
        part.paint({ top: { x: 0, y: 0, width: 160, height: box.y }, bottom: { x: 0, y: box.y + box.height, width: 160, height: 120 }, left: { x: 0, y: 0, width: box.x, height: 120 }, right: { x: box.x + box.width, y: 0, width: 160, height: 120 } }[cut], [9, 9, 9, 9]);
        const got = hands.ringSides(part, box, read);
        expect([perUnit, cut, got[cut]]).toEqual([perUnit, cut, 0]);
        expect(hands.ringShows(got)).toBe(false);
      }
    }
  });

  it('counts no gold on the control itself, none further out than the ring lies, none of another colour, and stays inside the picture', () => {
    const read = hands.ringOf(perUnits[0]!);
    const box = { x: 40, y: 30, width: 50, height: 20 };
    const none = { top: 0, bottom: 0, left: 0, right: 0 };
    const gilt = picture(160, 120);
    gilt.paint(box, read.gold);
    expect(hands.ringSides(gilt, box, read)).toEqual(none);
    const far = picture(160, 120);
    far.paint({ x: 0, y: 0, width: 160, height: 120 }, read.gold);
    far.paint({ x: box.x - read.reach, y: box.y - read.reach, width: box.width + 2 * read.reach, height: box.height + 2 * read.reach }, [9, 9, 9, 9]);
    expect(hands.ringSides(far, box, read)).toEqual(none);
    const other = picture(160, 120);
    other.paint({ x: 0, y: 0, width: 160, height: 120 }, [read.gold[0]!, read.gold[1]!, (read.gold[2]! + 1) & 255, 255]);
    expect(hands.ringSides(other, box, read)).toEqual(none);
    // A control at the picture's corner: the band is cut by the picture, and what is in it is still counted.
    const corner = picture(160, 120);
    corner.paint({ x: 0, y: 0, width: 160, height: 120 }, read.gold);
    const atCorner = hands.ringSides(corner, { x: 0, y: 0, width: 30, height: 10 }, read);
    expect([atCorner.top, atCorner.left]).toEqual([0, 0]);
    expect(atCorner.bottom).toBe((30 + read.reach) * read.reach);
    expect(atCorner.right).toBe(read.reach * 10);
    expect(hands.ringShows(atCorner)).toBe(false);
  });
});

describe('the order a window\'s stills are kept in, and what the record says after', () => {
  it('keeps the stills whose file holds no focus first, then those with one, each lot in the plan\'s order', () => {
    expect(hands.focusLast([])).toEqual([]);
    expect(hands.focusLast([false, false])).toEqual([0, 1]);
    expect(hands.focusLast([true, false, true, false, false, true])).toEqual([1, 3, 4, 0, 2, 5]);
  });

  it('names the still a still equals as the earlier one of the plan and of its text size, whatever order they were kept in', () => {
    expect(otherPct).not.toBe(firstPct);
    const still = (file: string, sha256: string, textPct = firstPct): { file: string; textPct: number; sha256: string } => ({ file, textPct, sha256 });
    expect(hands.sameAsOf([still('a', 'x'), still('b', 'y'), still('c', 'x'), still('d', 'x', otherPct), still('e', 'x'), still('f', 'x', otherPct)])).toEqual([undefined, undefined, 'a', undefined, 'a', 'd']);
  });

  type Line = { screen: string; moment: string; textPct: number; file: string; sha256: string; holds?: string[] } & FocusSaid;
  const still = (moment: string, more: Partial<Line> = {}): Line => ({ screen: 'store', moment, textPct: firstPct, file: `${windowA}/store--${moment}.png`, sha256: moment, ...more });
  const stills = [
    still('plain', { holds: [] }),
    still('focus_buy', { holds: [FILE_HOLDS.focus], focus: { id: 'buy', keys: ['Tab', 'Tab'] } }),
    still('focus_own', { holds: [FILE_HOLDS.focus], focus: { id: 'cancel', keys: [] }, focusUnder: ['row might'] }),
    still('focus_mark', { holds: [FILE_HOLDS.focus], focus: { id: 'plaque', keys: [], byPage: true }, focusMarks: ['focus ring of plaque'], focusLeft: 'rail' }),
    still('focus_none', { holds: [FILE_HOLDS.focus], focus: { id: 'a', keys: ['Shift+Tab'] }, focusLeft: null }),
  ];

  it('says under a still whose file\'s focus names only a thing that takes no press that the ring is the page\'s own, and names the thing', () => {
    const words = stateWords({ madeUp: [], fixed: true, ...still('focus_dead', { holds: [FILE_HOLDS.focus], focus: { id: 'resume', keys: [], byPage: true }, focusUnder: ['ride'] }) } as never);
    expect(words).toBe(`made up: no kind named by its layout file. a fixed moment. Its layout file holds ${FILE_HOLDS.focus}. The ring stands round "resume", the page's own focus (its file's focus names no control the keys may come to). Its file's focus names "ride", which takes no press under this picture and has no ring`);
  });

  it('says under a still whose ring stands on the very thing that takes no press that it bears the ring, as its file allows', () => {
    const words = stateWords({ madeUp: [], fixed: true, ...still('focus_on_dead', { holds: [FILE_HOLDS.focus], focus: { id: 'ride', keys: [], byPage: true }, focusUnder: ['ride', 'row might'] }) } as never);
    expect(words).toBe(`made up: no kind named by its layout file. a fixed moment. Its layout file holds ${FILE_HOLDS.focus}. The ring stands round "ride", the page's own focus (its file's focus names no control the keys may come to). Its file's focus names "row might", which takes no press under this picture and has no ring. Its file's focus names "ride", which takes no press under this picture and bears the ring, as its file allows`);
  });

  it('carries the focus onto a still\'s line where the keys stood it, and nothing of it where the file holds none', () => {
    const flat = flatStills([{ window: windowA, stills }] as never) as unknown as FocusSaid[];
    expect(flat.map((s) => [s.focus, s.focusUnder, s.focusMarks, s.focusLeft])).toEqual([
      [undefined, undefined, undefined, undefined],
      [{ id: 'buy', keys: ['Tab', 'Tab'] }, undefined, undefined, undefined],
      [{ id: 'cancel', keys: [] }, ['row might'], undefined, undefined],
      [{ id: 'plaque', keys: [], byPage: true }, undefined, ['focus ring of plaque'], 'rail'],
      [{ id: 'a', keys: ['Shift+Tab'] }, undefined, undefined, null],
    ]);
    expect(['focus', 'focusUnder', 'focusMarks', 'focusLeft'].some((key) => Object.hasOwn(flat[0]!, key))).toBe(false);
    expect(Object.hasOwn(flat[1]!, 'focusLeft')).toBe(false);
    expect(Object.hasOwn(flat[4]!, 'focusLeft')).toBe(true);
    expect(hands.focusCounts(flat)).toEqual({ set: 4, stepped: 2, byPage: 1, under: 1, left: 2 });
  });

  it('says under the still where the ring stands and how it came there', () => {
    const words = (line: Line): string => stateWords({ madeUp: [], fixed: true, ...line } as never);
    const head = `made up: no kind named by its layout file. a fixed moment. Its layout file holds ${FILE_HOLDS.focus}`;
    expect(words(stills[0]!)).toBe('made up: no kind named by its layout file. a fixed moment');
    expect(words(stills[1]!)).toBe(`${head}. The ring stands round "buy", brought by the keys (Tab x 2)`);
    expect(words(stills[2]!)).toBe(`${head}. The ring stands round "cancel", where the page's own focus stood after a key. Its file's focus also names "row might", which takes no press under this picture and has no ring`);
    expect(words(stills[3]!)).toBe(`${head}. The ring stands round "plaque", the page's own focus (its file's focus names no control). After the keys were taken back the focus stood on "rail", not where it stood before`);
    expect(words(stills[4]!)).toBe(`${head}. The ring stands round "a", brought by the keys (Shift+Tab x 1). After the keys were taken back the focus stood on nothing, not where it stood before`);
    const walk = { made: 'now', commit: 'abc', dirty: false, textPcts: [firstPct], stillsAre: 'a word', windows: [{ window: windowA, width: 4, height: 3, family: 'a family', stills, failed: [] }] };
    expect(contactSheet(walk as never)).toContain(`store / focus_buy<br>made up: no kind named by its layout file. the page did not say whether fixed. Its layout file holds ${FILE_HOLDS.focus}. The ring stands round &quot;buy&quot;, brought by the keys (Tab x 2)`);
  });
});

describe('the door of a real page\'s focus', () => {
  /** A page of the test's own, in the place of the browser's: `evaluate` runs the tool's own function here, where the page's words are the test's. */
  const withPage = async <T>(game: unknown, layout: unknown, run: (page: { evaluate(f: (given?: unknown) => unknown, given?: unknown): Promise<unknown>; keyboard: { press(key: string): Promise<void> } }, said: { frames: number; keys: string[] }) => Promise<T>): Promise<T> => {
    const said = { frames: 0, keys: [] as string[] };
    vi.stubGlobal('window', { game, showcase: { layout: () => layout } });
    vi.stubGlobal('requestAnimationFrame', (drawn: () => void) => { said.frames += 1; drawn(); return said.frames; });
    try {
      return await run({ evaluate: async (f, given) => f(given), keyboard: { press: async (key) => { said.keys.push(key); } } }, said);
    } finally {
      vi.unstubAllGlobals();
    }
  };
  const game = {
    focus: () => 'menu.ride',
    controls: () => [{ id: 'menu.ride', enabled: true, more: 'of the page' }, { id: 'menu.quit', enabled: false }],
    placed: (id: string) => (id === 'menu.ride' ? { x: 1, y: 2, width: 3, height: 4, unseen: false } : null),
    core: { window: () => ({ deviceScale: 3 }) },
  };

  it('is none where the page has no word of its focus, its controls or their places', async () => {
    expect(await withPage(undefined, {}, (page) => pages.keysDoor(page))).toBeNull();
    for (const lacking of ['focus', 'controls', 'placed', 'core'] as const) expect([lacking, await withPage({ ...game, [lacking]: undefined }, {}, (page) => pages.keysDoor(page))]).toEqual([lacking, null]);
  });

  it('gives the page\'s own word of its focus, its controls and a control\'s place, presses a key as the keyboard does and waits two pictures, and moves no pointer', async () => {
    await withPage(game, { scale: 0.5 }, async (page, said) => {
      const door = (await pages.keysDoor(page))!;
      expect(await door.focus()).toBe('menu.ride');
      expect(await door.controls()).toEqual([{ id: 'menu.ride', enabled: true }, { id: 'menu.quit', enabled: false }]);
      expect(await door.placed('menu.ride')).toEqual({ x: 1, y: 2, width: 3, height: 4, unseen: false });
      expect(await door.placed('menu.quit')).toBeNull();
      // The picture's pixels a unit: the layout's scale by the window's device scale.
      expect(await door.pxPerUnit()).toBe(0.5 * 3);
      expect([said.keys, said.frames]).toEqual([[], 0]);
      await door.press('Tab');
      await door.press('Shift+Tab');
      expect([said.keys, said.frames]).toEqual([['Tab', 'Shift+Tab'], 4]);
    });
  });
});
