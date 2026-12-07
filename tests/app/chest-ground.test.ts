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
import type { LayoutElement } from '../../src/ui/layouts';
import { layoutsOf } from '../../src/ui/layouts';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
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

/** Every carried file of a screen: each moment, in each family, at each Text size. */
function filesOf(id: string): { moment: string; family: (typeof FAMILIES)[number]; scale: number }[] {
  return FAMILIES.flatMap((family) => textScales().flatMap((scale) => layoutsOf([id], family, pctOf(scale)).map(([, moment]) => ({ moment, family, scale }))));
}

describe('the chest\'s show stands on its own ground, black at chest_show_ground_black (addendum 045)', () => {
  it('the styles\' row of the chest\'s ground is the data\'s setting, and it is not the ground of live play', () => {
    expect(OWN).toBe(settingNumber(SETTING));
    expect(OWN).not.toBe(PLAY);
  });

  it('every moment of the chest\'s screen, in every family and at every Text size, lays its ground by the chest\'s row and none by live play\'s', () => {
    const files = filesOf(CHEST);
    expect(files.length).toBeGreaterThan(0);
    let layers = 0;
    for (const { moment, family, scale } of files) {
      const file = layoutFile(CHEST, moment, family, scale);
      // The carried file says live play: the page answers it with the chest's own (rule 4).
      const carried = grounds(file.elements);
      for (const live of [false, true]) {
        const laid = grounds(bound(CHEST, file, null, freshRunUi(), live).elements);
        expect(laid, `${family}/${moment} at ${scale}${live ? '' : ', opened from outside'}`).toEqual(carried.map((word) => (word === 'play' ? CHEST : word)));
        expect(laid).not.toContain('play');
      }
      layers += carried.filter((word) => word === 'play').length;
      // The file itself is not changed.
      expect(grounds(file.elements)).toEqual(carried);
    }
    // The test holds something: the carried files of the chest do lay grounds of live play.
    expect(layers).toBeGreaterThanOrEqual(files.length);
  });

  it('Level up, Evolve and Pause keep theirs: every ground of their files stands by the word the file carries', () => {
    for (const id of OTHERS) {
      const files = filesOf(id);
      expect(files.length, id).toBeGreaterThan(0);
      let layers = 0;
      for (const { moment, family, scale } of files) {
        const file = layoutFile(id, moment, family, scale);
        const carried = grounds(file.elements);
        expect(grounds(bound(id, file, null, freshRunUi(), false).elements), `${id}/${family}/${moment} at ${scale}`).toEqual(carried);
        expect(carried).not.toContain(CHEST);
        layers += carried.filter((word) => word === 'play').length;
      }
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

  /** The strength of every layer that covers the whole window on the picture the page lays (tests/app/hand-dim.test.ts reads the hand's so). */
  function taken(core: ReturnType<typeof makeCore>): number[] {
    const lay = core.layout();
    return composed(core).items.flatMap((item) => (item.kind === 'rect' && item.fill !== null && item.rect.width >= lay.widthPx && item.rect.height >= lay.heightPx ? [item.fill.alpha * item.alpha] : []));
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
