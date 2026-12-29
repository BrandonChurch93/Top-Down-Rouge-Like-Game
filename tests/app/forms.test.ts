// THE LAYOUTS A RIDE CAN SHOW ARE HELD BEFORE ITS FIRST STEP (row O1392; the lead's order of Dec 5, 2026,
// 2:05 AM MT; src/app/forms.ts, src/app/core.ts `forms`). What is held here, in Node:
//   - the list comes from what a ride can show: the ids `runScreen` answers are the list's own, read from the
//     source of src/ui/flow.ts, and the screen a played hand stands on is in it, in every window;
//   - (3) "a failed load is asked again on a slowing clock, never every picture": a door whose files do not
//     come asks for each once, then after `FIRST_WAIT` pictures, then after twice as many;
//   - (2) "the other family's layouts are loaded when the turn comes and the ride waits on them drawn, and if
//     they do not come the ride keeps the family it has": the core, told `coming`, stays frozen at the layout
//     it has; told `held`, lays the window by the rule; told `owed`, lays the window as the family it has.
// The page's half (the files asked of the site before the first step, the net cut) is the page case `net`
// (tests/app/page-check.mjs).
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { FIRST_WAIT, MOST_WAIT, RIDE_SCREENS, SETTINGS_SCREEN, formsOf, rideForms, waitAfter } from '../../src/app/forms';
import type { FormsIo, FormsState } from '../../src/app/forms';
import { windowRestS } from '../../src/app/open';
import { stepHz } from '../../src/sim/index';
import { RUN_SCREENS } from '../../src/ui/flow';
import { PLATE_FORM } from '../../src/ui/land-refused';
import { hasLayout, layoutPath } from '../../src/ui/layouts';
import type { LayoutFile } from '../../src/ui/layouts';
import { pctOf } from '../../src/ui/chest-extras';
import type { Family, Rect } from '../../src/ui/window-rule';
import { FAMILIES, layoutWindow, layoutWindowAs, referenceInsets, textScales } from '../../src/ui/window-rule';
import type { WindowSpec } from '../../src/core/window';
import { SEED, WINDOW_NAMES, composed, makeCore, toHand, windowOf } from './helpers';

/** The time limits of this file's own (the three rules: a test that rides the real loop, one that reads carried files). */
const RIDES_LOOP_MS = 240_000;
const READS_FILES_MS = 60_000;

const SHAPES = WINDOW_NAMES.filter((name) => name !== 'note');
it.each([
  [SETTINGS_SCREEN, 'group_sound'],
  ['land_view', 'level_open'],
  ['loadout', 'save_a'],
  ['world_map', 'realm_save_a'],
  ['victory', 'victory_first_clear'],
  ['defeat', 'defeat_standard'],
  ['resume_panel', 'panel'],
  ['evolve_fuse_choice', 'choice_many_scrolling'],
])('gives touch a way back from a silent %s import without discarding a late answer', async (id, moment) => {
  const key = [id, moment, 'sideways_phone', 100] as const;
  let finish!: () => void;
  let loaded: LayoutFile | null = null;
  let requests = 0;
  const forms = formsOf({ loaded: () => loaded, load: () => new Promise<LayoutFile>(resolve => {
    requests++;
    finish = () => { loaded = {} as LayoutFile; resolve(loaded); };
  }) }, true);
  forms.get(...key);
  expect(forms.owed(...key)).toBe(false);
  for (let i = 0; i < 360; i++) forms.picture();
  forms.get(...key);
  expect(forms.owed(...key)).toBe(false);
  for (let i = 0; i < 300; i++) { forms.picture(); forms.get(...key); }
  expect(forms.owed(...key)).toBe(true);
  forms.again();
  forms.get(...key);
  expect(forms.owed(...key)).toBe(false);
  expect(requests).toBe(1);
  finish();
  await Promise.resolve();
  expect(forms.get(...key)).not.toBeNull();
});

it('does not count looking ahead at a turned Loadout as waiting for the turn', () => {
  const key = ['loadout', 'ride_turned_not_approved', 'upright_phone', 100] as const;
  const forms = formsOf({ loaded: () => null, load: () => new Promise<LayoutFile>(() => {}) }, true);
  for (let i = 0; i < 360; i++) { forms.picture(); forms.get(...key, 'ahead'); }
  forms.get(...key);
  expect(forms.owed(...key)).toBe(false);
  for (let i = 0; i < 300; i++) { forms.picture(); forms.get(...key); forms.get(...key, 'ahead'); }
  expect(forms.owed(...key)).toBe(true);
});

it('never times out a pending layout on a driven page', () => {
  const key = ['loadout', 'save_a', 'upright_phone', 100] as const;
  const forms = formsOf({ loaded: () => null, load: () => new Promise<LayoutFile>(() => {}) });
  for (let i = 0; i < 360; i++) { forms.picture(); forms.get(...key); }
  expect(forms.owed(...key)).toBe(false);
});

const SIZES = textScales().map((scale) => pctOf(scale));
const source = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');

describe('O1392: the list of what a ride can show comes from the code that shows it', () => {
  it('every screen `runScreen` answers is of RUN_SCREENS, and RUN_SCREENS names no other', () => {
    const answered = [...new Set([...source('../../src/ui/flow.ts').matchAll(/\bat\('([a-z_]+)'/g)].map((m) => m[1]!))].sort();
    expect([...RUN_SCREENS].sort()).toEqual(answered);
    for (const id of RUN_SCREENS) expect(RIDE_SCREENS, id).toContain(id);
    expect(RIDE_SCREENS).toContain(SETTINGS_SCREEN);
    expect(RIDE_SCREENS).toContain(PLATE_FORM.id);
  }, READS_FILES_MS);

  it('every family holds layouts of the ride at every Text size, each a file of the built game, the plate among them', () => {
    for (const family of FAMILIES) {
      for (const pct of SIZES) {
        const list = rideForms(family, pct);
        expect(list.length, `${family} at ${pct}`).toBeGreaterThan(RUN_SCREENS.length);
        for (const [id, moment] of list) expect(hasLayout(id, moment, family, pct), layoutPath(id, moment, family, pct)).toBe(true);
        expect(new Set(list.map(([id, moment]) => `${id}/${moment}`)).size).toBe(list.length);
        expect(list.some(([id, moment]) => id === PLATE_FORM.id && moment === PLATE_FORM.moment), `the plate's form, ${family} at ${pct}`).toBe(true);
      }
    }
  }, READS_FILES_MS);

  for (const shape of SHAPES) {
    it(`${shape}: the hand a ride lays, its Pause and the Settings over it are of the list`, () => {
      const core = makeCore(shape);
      toHand(core);
      const family = core.layout().family;
      const list = rideForms(family, core.store.textSizePct()).map(([id, moment]) => `${id}/${moment}`);
      const showing = (): string => `${core.screen().id}/${core.screen().moment ?? core.screen().id}`;
      expect(core.screen().id).toBe('level_up');
      expect(list).toContain(showing());
      core.press({ type: 'pause' });
      core.step();
      if (core.screen().id === 'pause') {
        expect(list).toContain(showing());
        core.act('run.pause.settings');
        expect(core.screen().id).toBe(SETTINGS_SCREEN);
        expect(list).toContain(showing());
      }
    }, RIDES_LOOP_MS);
  }
});

/** A door's files that come or do not, as the test says, with every asking counted by its path. */
function io(comes: () => boolean): { io: FormsIo; asks: Map<string, number[]>; picture: () => number; tick: () => void } {
  const held = new Map<string, LayoutFile>();
  const asks = new Map<string, number[]>();
  let picture = 0;
  const note = (name: string): void => { asks.set(name, [...(asks.get(name) ?? []), picture]); };
  return {
    asks,
    picture: () => picture,
    tick: () => { picture += 1; },
    io: {
      loaded: (id, moment, family, pct) => held.get(layoutPath(id, moment, family, pct)) ?? null,
      load: (id, moment, family, pct) => {
        const path = layoutPath(id, moment, family, pct);
        note(path);
        if (!comes()) return Promise.reject(new Error('the net is gone'));
        const file = { id, moment } as unknown as LayoutFile;
        held.set(path, file);
        return Promise.resolve(file);
      },
      table: () => { note('table'); return comes() ? Promise.resolve() : Promise.reject(new Error('the net is gone')); },
    },
  };
}
/** The promises of a door settle. */
const settle = async (): Promise<void> => { for (let n = 0; n < FAMILIES.length; n += 1) await Promise.resolve(); await new Promise<void>((done) => setTimeout(done, 0)); };

describe('stopped screen preloads', () => {
  const family = 'computer';
  const pct = 100;
  const defeats = rideForms(family, pct).filter(([id]) => id === 'defeat');
  const pathOf = (moment: string) => layoutPath('defeat', moment, family, pct);

  it('holds only the missing notices when leaving a rule-free opening land', async () => {
    const bed = io(() => true);
    const forms = formsOf(bed.io, true);
    const full = forms.tally(family, pct).asked;
    forms.requireLandRules(false);
    expect(await forms.hold(family, pct)).toBe(true);
    const early = [...bed.asks.keys()];
    expect(early.some(path => path.startsWith('./layouts/land_rules/'))).toBe(false);
    expect(forms.tally(family, pct).come).toBeLessThan(full);
    forms.requireLandRules(true);
    expect(forms.state(family, pct)).not.toBe('held');
    expect(await forms.hold(family, pct)).toBe(true);
    expect(forms.tally(family, pct).come).toBe(full);
    const later = [...bed.asks.keys()].slice(early.length);
    expect(later.length).toBeGreaterThan(0);
    expect(later.every(path => path.startsWith('./layouts/land_rules/'))).toBe(true);
  });

  it('adds Victory after the first deal without retrying a failed Defeat preload', async () => {
    let net = false;
    const bed = io(() => net);
    const forms = formsOf(bed.io, true);
    const victory = layoutPath('victory', 'victory_first_clear', family, pct);
    forms.warmStopped(family, pct, true);
    await settle();
    expect(bed.asks.has(victory)).toBe(false);
    const first = [...bed.asks.keys()].find(path => path.startsWith('./layouts/defeat/'))!;
    expect(bed.asks.get(first)).toHaveLength(1);
    net = true;
    forms.warmStopped(family, pct);
    await settle();
    expect(bed.asks.get(victory)).toHaveLength(1);
    expect(bed.asks.get(first)).toHaveLength(1);
    forms.get('defeat', defeats[0]![1], family, pct);
    await settle();
    expect(bed.asks.get(first)).toHaveLength(2);
  });

  it('stops at one failed request per screen without delaying the first real use', async () => {
    let net = false;
    const bed = io(() => net);
    const forms = formsOf(bed.io, true);
    forms.warmStopped(family, pct);
    await settle();
    forms.warmStopped(family, pct);
    await settle();
    for (const screen of ['victory', 'defeat', 'settings', 'remap_keys', 'credits']) {
      const requests = [...bed.asks].filter(([path]) => path.startsWith('./layouts/' + screen + '/'));
      expect(requests.flatMap(([, times]) => times), screen).toHaveLength(1);
    }
    const [, moment] = defeats.find(([, name]) => bed.asks.has(pathOf(name)))!;
    expect(forms.owed('defeat', moment, family, pct)).toBe(false);
    net = true;
    forms.get('defeat', moment, family, pct);
    await settle();
    expect(bed.asks.get(pathOf(moment))).toHaveLength(2);
    expect(forms.get('defeat', moment, family, pct)).not.toBeNull();
  });

  it('keeps the retry clock if a player joins an in-flight preload', async () => {
    let net = false;
    const bed = io(() => net);
    const forms = formsOf(bed.io, true);
    forms.warmStopped(family, pct);
    const [, moment] = defeats.find(([, name]) => bed.asks.has(pathOf(name)))!;
    forms.get('defeat', moment, family, pct);
    await settle();
    expect(forms.owed('defeat', moment, family, pct)).toBe(true);
    forms.get('defeat', moment, family, pct);
    expect(bed.asks.get(pathOf(moment))).toHaveLength(1);
    forms.again();
    net = true;
    forms.get('defeat', moment, family, pct);
    await settle();
    expect(forms.get('defeat', moment, family, pct)).not.toBeNull();
    expect(bed.asks.get(pathOf(moment))).toHaveLength(2);
  });

  it('still caches the other Defeat screens when the first request works', async () => {
    const bed = io(() => true);
    const forms = formsOf(bed.io, true);
    forms.warmStopped(family, pct);
    await settle();
    expect(defeats.length).toBeGreaterThan(1);
    for (const [, moment] of defeats) expect(bed.io.loaded('defeat', moment, family, pct)).not.toBeNull();
  });
});

describe('O1392 (3): a failed load is asked again on a slowing clock, never every picture', () => {
  const family: Family = FAMILIES[0]!;
  const pct = SIZES[0]!;

  it('the clock doubles from FIRST_WAIT and stops at MOST_WAIT', () => {
    expect(waitAfter(1)).toBe(FIRST_WAIT);
    for (let tries = 1; waitAfter(tries) < MOST_WAIT; tries += 1) expect(waitAfter(tries + 1)).toBe(Math.min(MOST_WAIT, waitAfter(tries) * 2));
    expect(waitAfter(Math.ceil(Math.log2(MOST_WAIT)) + FIRST_WAIT)).toBe(MOST_WAIT);
  }, READS_FILES_MS);

  it('a screen asked at every picture whose file does not come: asked once, then by the clock alone', async () => {
    let net = false;
    const bed = io(() => net);
    const forms = formsOf(bed.io);
    const [id, moment] = rideForms(family, pct)[0]!;
    const path = layoutPath(id, moment, family, pct);
    const pictures = waitAfter(1) + waitAfter(2) + waitAfter(3);
    // One picture more than the three waits: the asking after the third wait falls in it.
    for (let n = 0; n <= pictures; n += 1) {
      forms.picture();
      bed.tick();
      expect(forms.get(id, moment, family, pct)).toBeNull();
      await settle();
    }
    const asked = bed.asks.get(path)!;
    // The first asking, then one after each wait that has run out: three more in these pictures, and no fourth.
    expect(asked.length).toBe(1 + 3);
    expect(asked.slice(1).map((at, n) => at - asked[n]!)).toEqual([waitAfter(1), waitAfter(2), waitAfter(3)]);
    // The net back: nothing is asked before the clock's next asking; then the file comes and is asked no more.
    net = true;
    let waited = 0;
    while (forms.get(id, moment, family, pct) === null) { forms.picture(); bed.tick(); waited += 1; await settle(); expect(waited).toBeLessThanOrEqual(waitAfter(asked.length) + 1); }
    for (let n = 0; n < FIRST_WAIT; n += 1) { forms.picture(); bed.tick(); expect(forms.get(id, moment, family, pct)).not.toBeNull(); }
    expect(bed.asks.get(path)!.length).toBe(asked.length + 1);
  }, READS_FILES_MS);

  it('a ride\'s layouts and the widths\' table: each asked once and held; where they do not come the answer is false, the state owed, and a press asks at once', async () => {
    let net = false;
    const bed = io(() => net);
    const begun: Promise<boolean>[] = [];
    const forms = formsOf({ ...bed.io, asked: (coming) => begun.push(coming) });
    const list = rideForms(family, pct);
    expect(forms.state(family, pct)).toBe<FormsState>('owed');
    const first = forms.hold(family, pct, true)!;
    expect(forms.state(family, pct)).toBe<FormsState>('coming');
    expect(begun.length).toBe(list.length + 1);
    expect(await first).toBe(false);
    expect(forms.state(family, pct)).toBe<FormsState>('owed');
    // Not a press: every file waits on its clock, and nothing is asked.
    expect(forms.hold(family, pct)).toBeNull();
    expect(forms.hold(family, pct, false)).toBeNull();
    for (const asked of bed.asks.values()) expect(asked.length).toBe(1);
    // A press (a ride asked for, a window turned) asks at once, whatever the clock.
    net = true;
    expect(await forms.hold(family, pct, true)!).toBe(true);
    expect(forms.state(family, pct)).toBe<FormsState>('held');
    expect(forms.hold(family, pct, true)).toBeNull();
    expect(bed.asks.size).toBe(list.length + 1);
    for (const asked of bed.asks.values()) expect(asked.length).toBe(1 + 1);
    for (const [id, moment] of list) expect(forms.get(id, moment, family, pct)).not.toBeNull();
    for (const asked of bed.asks.values()) expect(asked.length).toBe(1 + 1);
  }, READS_FILES_MS);
});

type Insets = WindowSpec['insets'];
const forced = (shape: string, insets: Insets): WindowSpec => { const win = windowOf(shape); return { ...win, name: null, insets, touch: win.touch || Object.values(insets).some((side) => side > 0) }; };
const turned = (win: WindowSpec): WindowSpec => ({ ...win, name: null, width: win.height, height: win.width, insets: { top: win.insets.left, right: win.insets.top, bottom: win.insets.right, left: win.insets.bottom } });
const rest = (): number => Math.round(windowRestS() * stepHz());
const types = (core: Core): string[] => core.replay()!.inputs.map((i) => i.type);
const HALF = 1 / 2; // a unit: a rounding to the whole pixel moves an edge by half a pixel at most
const inside = (r: Rect, box: Rect): boolean => r.x >= box.x - HALF && r.y >= box.y - HALF && r.x + r.width <= box.x + box.width + HALF && r.y + r.height <= box.y + box.height + HALF;
/** The live things to press of the screen showing that do not stand whole in the window, by id. */
function offWindow(core: Core): string[] {
  const lay = core.layout();
  const box = { x: 0, y: 0, width: lay.widthPx, height: lay.heightPx };
  return composed(core).controls.filter((c) => c.enabled && !(inside(c.drawn, box) && inside(c.hit, box))).map((c) => `${core.screen().id}/${core.screen().moment ?? ''}: ${c.id}`);
}

describe('O1392 (2): a change of family inside a ride never kills it', () => {
  for (const shape of SHAPES) {
    const before = forced(shape, referenceInsets(layoutWindow(windowOf(shape)).family));
    const after = turned(before);
    const from = layoutWindow(before).family;
    const to = layoutWindow(after).family;
    /** A ride in the window, turned, with the page's word on the other family's layouts as the test sets it. */
    const ride = (): { core: Core; asks: [Family, number, boolean][]; say: (state: FormsState) => void; was: ReturnType<Core['layout']> } => {
      let state: FormsState = 'coming';
      const asks: [Family, number, boolean][] = [];
      const core = createCore({ window: before, seed: SEED, forms: (family, pct, now) => { asks.push([family, pct, now]); return state; } });
      core.act('menu.title.ride');
      core.step();
      const was = core.layout();
      core.setWindow(after);
      return { core, asks, say: (next) => { state = next; }, was };
    };

    if (from === to) {
      it(`${shape} turned keeps its family (${from}): the page is asked for nothing, and the window is laid after the rest`, () => {
        const { core, asks } = ride();
        for (let n = 0; n <= rest() + 1; n += 1) core.step();
        expect(asks).toEqual([]);
        expect(core.layout()).toEqual(layoutWindow(after));
      }, RIDES_LOOP_MS);
      continue;
    }

    it(`${shape} turned (${from} to ${to}): the other family's layouts are asked for at the turn; while they come the ride waits, frozen and laid as it was; held, the window is laid by the rule`, () => {
      const { core, asks, say, was } = ride();
      expect(asks, 'asked at the turn itself, for the family of the window turned, at the Text size').toEqual([[to, core.store.textSizePct(), true]]);
      const tick = core.state()!.clock.tick;
      for (let n = 0; n <= rest() * 2; n += 1) core.step();
      expect(core.layout(), 'the layout the ride has stands while the other comes').toEqual(was);
      expect(types(core).filter((t) => t === 'freeze').length).toBe(1);
      expect(types(core)).not.toContain('thaw');
      expect(core.state()!.clock.tick, 'the ride waits').toBe(tick);
      expect(asks.slice(1).every(([family, , now]) => family === to && !now), 'read after the rest, never asked for again by the core').toBe(true);
      say('held');
      core.step();
      core.step();
      expect(core.layout()).toEqual(layoutWindow(after));
      expect(core.window()).toEqual(after);
      expect(types(core)).toContain('thaw');
      expect(offWindow(core)).toEqual([]);
    }, RIDES_LOOP_MS);

    it(`${shape} turned (${from} to ${to}): where the other family's layouts do not come the ride keeps the family it has, laid in the window turned, and goes on`, () => {
      const { core, say } = ride();
      say('owed');
      for (let n = 0; n <= rest() + 1; n += 1) core.step();
      expect(core.window()).toEqual(after);
      expect(core.layout().family).toBe(from);
      expect(core.layout()).toEqual(layoutWindowAs(after, from));
      expect(core.layout().widthPx).toBe(after.width);
      expect(core.layout().heightPx).toBe(after.height);
      expect(types(core)).toContain('thaw');
      expect(offWindow(core)).toEqual([]);
      // It goes on: Pause, where the change asked for it, is left by its own control, and the ride steps.
      if (core.screen().id === 'pause') core.act('run.pause.resume');
      const tick = core.state()!.clock.tick;
      for (let n = 0; n < stepHz(); n += 1) core.step();
      expect(core.state()!.clock.tick).toBeGreaterThan(tick);
      // The window given again once the layouts are held (the page's line): the rest, then the family of the window.
      say('held');
      core.setWindow(after);
      for (let n = 0; n <= rest() + 1; n += 1) core.step();
      expect(core.layout()).toEqual(layoutWindow(after));
    }, RIDES_LOOP_MS);
  }
});
