// THE TWO DOORS OF THE DANGER MARKS (the lead's row of Dec 7, 2026, 12:28 AM MT, a fault of the first ten
// minutes named by the effects painter: "the players danger_mark_palette and highlight_enemy_attacks reach no
// door to the scene. setMarkPalette and setHighlightAttacks (src/scenes/level/view.ts l.529, l.534) have NO
// caller under src/ [...] RULED: you hand the two to the scene as you hand the five, red first (the test: the
// setting chosen is the word the scene holds, at the start and when changed in a paused ride)").
// The scene is the level's own (src/scenes/level/view.ts, LevelView): what it holds is what it hands a painter
// of the field in a picture (`sink.markPalette`, `sink.highlightAttacks`: the danger marks' painters read
// them there). The store and the teller are the app's own. No word and no number of the game is typed: every
// value is one the setting's own row can take (valuesOf), the start is the data's.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { DISPLAY_DOORS, DisplayDoors, MARK_DOORS, valuesOf } from '../../src/app/display-doors';
import type { TakesDoors, TakesMarks, Told } from '../../src/app/display-doors';
import type { LevelScene } from '../../src/contracts/level-scene';
import type { WorldPainter } from '../../src/contracts/world';
import { settingFlag, settingWord } from '../../src/data/index';
import { demoScene } from '../../src/scenes/level/dev/demo-state';
import { ZOOM_NONE } from '../../src/sim/contract/index';
import type { SimEvent } from '../../src/sim/contract/index';
import { flagWords, settingRow } from '../../src/ui/settings-rows';
import { ANY, register, unregister } from '../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from '../scenes/level/run';
import { makeCore, WINDOW_NAMES } from './helpers';

type ViewModule = typeof import('../../src/scenes/level/view');
type Core = ReturnType<typeof makeCore>;
let viewModule: ViewModule;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../src/scenes/level/view');
});

const PALETTE = 'danger_mark_palette';
const HIGHLIGHT = 'highlight_enemy_attacks';
const TWO = [PALETTE, HIGHLIGHT];
const [ON] = flagWords();
const WINDOW = PHASE_1_WINDOWS[0];
const RIDE = 'menu.title.ride';
const PAUSE = 'pause';

/** What the scene holds of the two: what a painter of the field is handed in a picture (undefined: the scene holds none). */
interface Held { palette: string | undefined; highlight: boolean | undefined; painted: number }

/** A real scene, the app's teller, and the reading of what the scene holds by a picture of the field. */
function joined(core: Core): { tell(): void; held(): Held; done(): void } {
  const scene = new viewModule.LevelView();
  const px = windowPx(WINDOW);
  scene.resize(px.width, px.height);
  const doors = new DisplayDoors();
  // tsc holds the join's form: the level's own view is a scene that takes the two.
  const takes: TakesMarks = scene;
  void takes;
  const state = demoScene(aspectOf(WINDOW), undefined, ZOOM_NONE).state;
  return {
    tell: () => doors.tell(scene, (name) => core.store.setting(name)),
    held: () => {
      const seen: Held = { palette: undefined, highlight: undefined, painted: 0 };
      const painter: WorldPainter = (_item, sink) => {
        seen.painted++;
        seen.palette = sink.markPalette;
        seen.highlight = sink.highlightAttacks;
      };
      register('rider', ANY, ANY, painter);
      try {
        const hit: SimEvent = { type: 'riderHit', tick: state.clock.tick, class: 'Hit', raw: 1, taken: 1, attack: 'a test hit', from: -1 };
        scene.tick(state, [hit]);
        scene.draw(state, 1);
      } finally {
        unregister('rider', ANY, ANY);
      }
      return seen;
    },
    done: () => scene.destroy(),
  };
}

/** The two as the store holds them, in the form the scene holds them. */
const stored = (core: Core): Pick<Held, 'palette' | 'highlight'> => ({ palette: String(core.store.setting(PALETTE)), highlight: core.store.setting(HIGHLIGHT) === ON });
const holds = (held: Held): Pick<Held, 'palette' | 'highlight'> => ({ palette: held.palette, highlight: held.highlight });

/** A ride begun and paused: the screen is Pause, and no step of the run goes on. */
function paused(): Core {
  const core = makeCore(WINDOW_NAMES[0]!);
  core.act(RIDE);
  core.step();
  expect(core.act(PAUSE)).not.toBe('none');
  core.step();
  expect(core.screen().id).toBe(PAUSE);
  expect(core.state()!.run.pause).not.toBeNull();
  return core;
}

describe('THE TWO DOORS OF THE DANGER MARKS: the scene holds the player\'s Danger mark palette and Highlight enemy attacks', () => {
  it('the two are rows of the plan\'s settings with more values than one, each with a member of the level\'s own view, and none of the five is one of the two', () => {
    expect(MARK_DOORS.map((door) => door.setting).sort()).toEqual([...TWO].sort());
    const scene = new viewModule.LevelView();
    try {
      for (const door of MARK_DOORS) {
        expect([door.setting, typeof scene[door.member]]).toEqual([door.setting, 'function']);
        const row = settingRow(door.setting);
        expect(row, `the plan's row ${door.setting}`).not.toBeNull();
        expect(new Set(valuesOf(door.setting)).size, `${door.setting}: more values than one`).toBeGreaterThan(1);
      }
    } finally {
      scene.destroy();
    }
    for (const door of DISPLAY_DOORS) expect(TWO).not.toContain(door.setting);
  });

  it('at the start: a scene told nothing holds none; told once, it holds the stored two, which are the data\'s start', () => {
    const core = makeCore(WINDOW_NAMES[0]!);
    const { tell, held, done } = joined(core);
    try {
      const before = held();
      expect(before.painted, 'a painter of the field was called in the picture').toBeGreaterThan(0);
      expect(holds(before)).toEqual({ palette: undefined, highlight: undefined });
      tell();
      expect(stored(core)).toEqual({ palette: settingWord(PALETTE), highlight: settingFlag(HIGHLIGHT) });
      expect(holds(held())).toEqual(stored(core));
    } finally {
      done();
    }
  });

  it('changed in a paused ride: every value a row can take is the word the scene holds at the next telling, and the first again', () => {
    const core = paused();
    const { tell, held, done } = joined(core);
    try {
      tell();
      for (const setting of TWO) {
        const first = core.store.setting(setting);
        const others = valuesOf(setting).filter((value) => value !== first);
        expect(others.length, `${setting}: a value other than its start`).toBeGreaterThan(0);
        const met = new Set<Told | undefined>();
        for (const value of [...others, first]) {
          const was = holds(held());
          core.store.setSetting(setting, value);
          // Not before the telling: the store does not reach the field by itself.
          expect([value, holds(held())]).toEqual([value, was]);
          tell();
          const now = held();
          expect(now.painted).toBeGreaterThan(0);
          expect([value, holds(now)]).toEqual([value, stored(core)]);
          expect([value, setting === PALETTE ? now.palette : now.highlight]).toEqual([value, setting === PALETTE ? value : value === ON]);
          met.add(setting === PALETTE ? now.palette : now.highlight);
          // The ride stays paused through it: no step of the run is taken by a setting.
          expect(core.screen().id).toBe(PAUSE);
        }
        // Every value was met on the field: the field moved.
        expect(met.size, setting).toBe(valuesOf(setting).length);
      }
    } finally {
      done();
    }
  });

  it('each of the two is told once and not again while it does not change, after the five', () => {
    const heard: [keyof TakesDoors, Told | null][] = [];
    const scene: TakesDoors = {
      setBlood: (on) => { heard.push(['setBlood', on]); },
      setMarkPalette: (word) => { heard.push(['setMarkPalette', word]); },
      setHighlightAttacks: (on) => { heard.push(['setHighlightAttacks', on]); },
    };
    const core = makeCore(WINDOW_NAMES[0]!);
    const doors = new DisplayDoors();
    const read = (name: string): string | number => core.store.setting(name);
    doors.tell(scene, read);
    doors.tell(scene, read);
    expect(heard.map(([member]) => member)).toEqual(['setBlood', 'setMarkPalette', 'setHighlightAttacks']);
    expect(doors.report(read).filter((door) => TWO.includes(door.setting)).map((door) => door.setting).sort(), 'the report holds the two').toEqual([...TWO].sort());
    for (const told of doors.report(read).filter((door) => TWO.includes(door.setting))) expect(told.told, told.setting).toBe(told.stored);
  });

  // Row O2090: the app's type of the two was a stand-in while the contract did not hold the two members (the
  // scene builder's YES of Dec 7, 2026, 12:29 AM MT: "he writes them in a sha of his own, and this type is then
  // the contract's"). His sha is on main; the stand-in goes.
  it('the type of the two is the contract\'s own: the contract writes the form of each member and the app writes none beside it', () => {
    const contract = readFileSync(new URL('../../src/contracts/level-scene.ts', import.meta.url), 'utf8');
    const app = readFileSync(new URL('../../src/app/display-doors.ts', import.meta.url), 'utf8');
    for (const door of MARK_DOORS) {
      const form = `${door.member}?(`;
      expect([door.member, contract.includes(form)], 'the contract writes the member\'s form').toEqual([door.member, true]);
      expect([door.member, app.includes(form)], 'the app writes a form of its own beside the contract\'s').toEqual([door.member, false]);
    }
    // tsc holds that the two types take each other.
    const picked: Pick<LevelScene, 'setHighlightAttacks' | 'setMarkPalette'> = {} as TakesMarks;
    const back: TakesMarks = picked;
    void back;
  });
});
