// THE CHEST'S SHOW STANDS ON ITS OWN GROUND (kit/addenda/045-the-chests-show-on-a-darker-ground.md, rule 1: "On
// every moment of the chest's show, from the chest landing to the close of its summary, and under a lesson laid
// over it, the ground between the field and the show is black at `chest_show_ground_black`"; rule 2: "`dim_layer_play`
// stays black 75% for Level up, Evolve and Pause"; rule 5: "A test holds it. Red first: on a chest moment the
// ground's black is `dim_layer_play`'s. Then: on every chest moment it is the setting's; on Level up, Evolve and
// Pause it is `dim_layer_play`'s"; the lead's row of Dec 7, 2026, 12:31 AM MT: "the ground is read from the
// datas name, red first").
// No strength is typed: the chest's is the data's setting and the styles' row made from it, the others' the
// styles' row of live play. The files are the carried ones, every moment of each screen in the four families.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../src/data/index';
import styles from '../../src/data/ui/styles.json';
import { buildModules } from '../../src/sim/index';
import type { Ctx, Modules, SimEvent, State } from '../../src/sim/index';
import { chestOf } from '../../src/ui/binders/chest';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import { parsePaint } from '../../src/ui/compose';
import { freshRunUi } from '../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutsOf } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { composed, handLimit, layoutFile, makeCore, WINDOW_NAMES } from './helpers';
import showcase from '../../config/showcase.json';

/** The windows of the showcase that are windows (its `note` is a word, not a window). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

// A test of this file reads every carried file of four screens, and one rides the app's core on the real rules: its own time limit, in ms (the lead's three rules of Dec 5, 2026).
const RIDES_REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: RIDES_REAL_LOOP_MS });

const CHEST = 'chest';
/** The three the addendum names beside it, by their screens: Level up, Evolve (the choice of a change), Pause. */
const OTHERS = ['level_up', 'evolve_fuse_choice', 'pause'];
const SETTING = 'chest_show_ground_black';
const row = (key: string): number => parsePaint((styles as unknown as Record<string, { color: string }>)[key]!.color)!.alpha;
/** The ground of live play by the styles' own row, and the chest's by its own. */
const PLAY = row('dim_layer_play');
const OWN = row('dim_layer_chest');
const FIRST = 1;

function* each(elements: readonly LayoutElement[]): Generator<LayoutElement> {
  for (const el of elements) { yield el; if (el.children) yield* each(el.children); }
}
/** The words of the dim layers a file holds, in its order (a layer with no word of its own is told as `true`). */
const grounds = (elements: readonly LayoutElement[]): (string | true)[] => [...each(elements)].flatMap((el) => (el.dim === undefined || el.dim === false ? [] : [el.dim]));

describe('the chest\'s show stands on its own ground, black at chest_show_ground_black (addendum 045)', () => {
  it('the styles\' row of the chest\'s ground is the data\'s setting, and it is not the ground of live play', () => {
    expect(OWN).toBe(settingNumber(SETTING));
    expect(OWN).not.toBe(PLAY);
  });

  /** The strength of every layer that covers the whole window on the picture the page lays (tests/app/hand-dim.test.ts reads the hand's so). */
  function taken(core: ReturnType<typeof makeCore>): number[] {
    const lay = core.layout();
    return composed(core).items.flatMap((item) => (item.kind === 'rect' && item.fill !== null && item.rect.width >= lay.widthPx && item.rect.height >= lay.heightPx ? [item.fill.alpha * item.alpha] : []));
  }

  /** Every carried file of a screen in a window, at each Text size, opened from outside: the strengths the page lays, beside the words the file carries. */
  function* opened(window: string, id: string): Generator<{ at: string; file: LayoutFile; laid: number[]; carried: (string | true)[] }> {
    const core = makeCore(window);
    for (const scale of textScales()) {
      core.setTextSize(pctOf(scale));
      const family = core.layout().family;
      for (const [, moment] of layoutsOf([id], family, pctOf(scale))) {
        const file = layoutFile(id, moment, family, scale);
        const carried = grounds(file.elements);
        core.openScreen(id, moment);
        expect(core.fixed()).toBe(true);
        yield { at: `${window}: ${id}/${moment} at ${scale}`, file, laid: taken(core), carried };
        // The file itself is not changed.
        expect(grounds(layoutFile(id, moment, family, scale).elements)).toEqual(carried);
      }
    }
  }

  it.each(WINDOWS)('%s: every moment of the chest\'s screen, at every Text size, opened from outside, lays its ground at the chest\'s strength and none at live play\'s; the file keeps its word', (window) => {
    let files = 0, layers = 0;
    for (const { at, file, laid, carried } of opened(window, CHEST)) {
      files += 1;
      // The carried file says live play: the page answers it with the chest's own (rule 4), where the ground is laid.
      expect(carried, at).not.toContain(CHEST);
      layers += carried.filter((word) => word === 'play').length;
      expect(laid.length, at).toBeGreaterThan(0);
      for (const strength of laid) expect(strength, at).toBe(OWN);
      // A screen opened from outside is its file as it stands (tests/ui/binders/chest.test.ts holds the same of the binder).
      expect(bound(CHEST, file, null, freshRunUi(), false), at).toBe(file);
    }
    // The test holds something: the carried files of the chest do lay grounds of live play.
    expect(files).toBeGreaterThan(0);
    expect(layers).toBeGreaterThanOrEqual(files);
  });

  it.each(WINDOWS)('%s: Level up, Evolve and Pause keep theirs: every ground of their files is laid at live play\'s strength and none at the chest\'s', (window) => {
    for (const id of OTHERS) {
      let files = 0, layers = 0;
      for (const { at, laid, carried } of opened(window, id)) {
        files += 1;
        expect(carried, at).not.toContain(CHEST);
        const plays = carried.filter((word) => word === 'play').length;
        layers += plays;
        expect(laid, at).not.toContain(OWN);
        if (plays > 0) expect(laid, at).toContain(PLAY);
      }
      expect(files, id).toBeGreaterThan(0);
      expect(layers, `${id}: its files lay grounds of live play`).toBeGreaterThan(0);
    }
  });

  /** The rules of the game with a chest dropped under the rider at the first tick (tests/app/chest-show/wiring.test.ts drops its own so). */
  function modulesOf(): () => Modules {
    return () => {
      const base = buildModules();
      return {
        ...base,
        enemies: {
          ...base.enemies,
          init() {},
          move(state: State, ctx: Ctx) {
            if (state.clock.tick === FIRST) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
          },
        },
      };
    };
  }

  it.each(WINDOWS)('%s: on a ride, every step of a chest from its landing to its summary lays the chest\'s ground alone; Pause over the ride lays live play\'s', (window) => {
    const core = makeCore(window, undefined, modulesOf());
    let opened = false;
    core.onStep = (_state, now: readonly SimEvent[]) => { if (now.some((e) => e.type === 'chestOpened')) opened = true; };
    core.act('menu.title.ride');
    for (let n = 0; n < handLimit() && !opened; n++) core.step();
    expect(opened).toBe(true);
    const moments = new Set<string>();
    for (let n = 0; n < handLimit() && chestOf(core.state()!)!.stage === 'reveal'; n++) {
      expect(core.screen().id).toBe(CHEST);
      moments.add(core.screen().moment!);
      expect(taken(core), `${core.screen().moment}, step ${n}`).toEqual([OWN]);
      core.step();
    }
    // The show went through more files than one, and came to its summary.
    expect(moments.size).toBeGreaterThan(FIRST);
    expect(chestOf(core.state()!)!.stage).toBe('summary');
    expect(core.screen().id).toBe(CHEST);
    expect(taken(core)).toEqual([OWN]);
    // Pause over it: live play's ground, as before.
    expect(core.act('pause')).not.toBe('none');
    core.step();
    expect(core.screen().id).toBe('pause');
    expect(taken(core)).toContain(PLAY);
    expect(taken(core)).not.toContain(OWN);
  });
});
