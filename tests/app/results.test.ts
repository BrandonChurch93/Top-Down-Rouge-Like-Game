// The buttons of the results: Next, Retry and Upgrades open what the plan names, and Back returns as its table says.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { firstRideStart } from '../../src/sim/index';
import { LANDS_KEPT, levelName } from '../../src/ui/binders/g2/account';
import type { LandView } from '../../src/ui/binders/land_view';
import type { LoadoutView } from '../../src/ui/binders/loadout';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { NEXT } from '../../src/ui/binders/results';
import { landCode } from '../../src/app/save/index';
import showcase from '../../config/showcase.json';
import { compose } from '../../src/ui/compose';
import { nameOf, words } from '../../src/ui/words';
import { WINDOW_NAMES, composed, layoutFile, makeCore, quietField } from './helpers';
/** The screens a ride stands on with nothing over it: the HUD, and the ride's lesson on a page that has not shown it out (src/ui/flow.ts, lessonStands). */
const RIDING = ['hud', 'teach_captions'];

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
/** A ride of the first level ended by End the run: the Defeat. */
function defeated(window?: string): Core {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  for (const id of END) { core.act(id); core.step(); }
  return core;
}
/** The level ridden, by the land's code and the level's number. */
function levelOf(core: Core): { land: string; level: number; next: number } {
  const at = core.state()!.meta.level, land = landCode(at.land)!;
  const all = LANDS_KEPT.find((l) => l.code === land)!.levels.map((l) => l.level);
  return { land, level: at.level, next: all[all.indexOf(at.level) + 1]! };
}
const live = (core: Core, id: string): boolean => composed(core).controls.some((c) => c.id === id && c.enabled);
/** The way back from a Loadout: the Land view on the level, the World Map, Main (game-plan/GAME-PLAN-exact-rules.md l.157, l.155, l.154). */
function backFromLoadout(core: Core, land: string, level: number): void {
  expect(core.act('back')).toBe('screen');
  expect(core.screen().id).toBe('land_view');
  expect(core.view() as LandView).toMatchObject({ land, level });
  expect(core.act('back')).toBe('screen');
  expect(core.screen().id).toBe('world_map');
  expect(core.act('back')).toBe('screen');
  expect(core.screen().id).toBe('main_menu');
}

describe('the Victory of an ordinary level', () => {
  let core: Core;
  beforeAll(() => {
    core = makeCore('wide', undefined, quietField);
    core.act('menu.title.ride');
    const level = core.data.level(firstRideStart().level);
    const limit = level.lengthS * core.data.stepHz * 2;
    for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  }, 120_000);
  it('shows NEXT LEVEL, UPGRADES, RETRY and MAIN MENU live (game-plan/SCREENS-run.md l.823)', () => {
    expect(core.state()!.run.end?.route).toBe('clear');
    expect(core.screen().id).toBe('victory');
    for (const id of [NEXT, 'run.result.upgrades', 'run.result.retry', 'run.result.main_menu']) expect(live(core, id), id).toBe(true);
  });
  it('Upgrades returns to the exact opener: the Victory, its run as it ended (game-plan/GAME-PLAN-exact-rules.md l.174)', () => {
    const end = core.state()!.run.end;
    expect(core.act('run.result.upgrades')).toBe('screen');
    expect(core.screen().id).toBe('upgrades');
    expect(core.act('back')).toBe('screen');
    expect(core.screen().id).toBe('victory');
    expect(core.state()!.run.end).toBe(end);
  });
  it('Next opens the next level\'s Loadout, whose way back is the Land view on that level (game-plan/GAME-PLAN-exact-rules.md l.89, F6; l.157)', () => {
    const { land, next } = levelOf(core);
    expect(core.act(NEXT)).toBe('screen');
    expect(core.screen().id).toBe('loadout');
    expect(core.state()).toBeNull();
    expect((core.view() as LoadoutView).level).toBe(levelName(land, next));
    expect(live(core, RIDE_OUT)).toBe(true);
    backFromLoadout(core, land, next);
  });
});

describe('Retry', () => {
  it('on the Victory opens the Loadout on the same level (game-plan/GAME-PLAN-exact-rules.md l.89, F6: "Victory Retry opens Loadout on the same level")', () => {
    const core = makeCore('wide', undefined, quietField);
    core.act('menu.title.ride');
    const level = core.data.level(firstRideStart().level);
    const limit = level.lengthS * core.data.stepHz * 2;
    for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
    expect(core.screen().id).toBe('victory');
    const { land, level: same } = levelOf(core);
    expect(core.act('run.result.retry')).toBe('screen');
    expect(core.screen().id).toBe('loadout');
    expect((core.view() as LoadoutView).level).toBe(levelName(land, same));
    expect(core.act(RIDE_OUT)).toBe('screen');
    expect(String(core.state()!.meta.start.level)).toBe(levelName(land, same));
  }, 120_000);
  it('on the Defeat opens the Loadout on the same level (game-plan/GAME-PLAN-exact-rules.md l.110: "Defeat; Retry opens same level Loadout"; GAME-PLAN-systems.md l.566)', () => {
    for (const window of WINDOWS) {
      const core = defeated(window);
      expect(core.screen().id, window).toBe('defeat');
      const { land, level } = levelOf(core);
      expect(live(core, 'run.result.retry'), window).toBe(true);
      expect(core.act('run.result.retry'), window).toBe('screen');
      expect(core.screen().id, window).toBe('loadout');
      expect((core.view() as LoadoutView).level, window).toBe(levelName(land, level));
      expect(core.act(RIDE_OUT), window).toBe('screen');
      expect(RIDING, window).toContain(core.screen().id);
      expect(String(core.state()!.meta.start.level), window).toBe(levelName(land, level));
    }
  });
  it('leaves a Loadout whose way back is the Land view on the level, the World Map, Main (game-plan/GAME-PLAN-exact-rules.md l.157: "including after Next or Retry")', () => {
    const core = defeated();
    const { land, level } = levelOf(core);
    core.act('run.result.retry');
    backFromLoadout(core, land, level);
  });
});

describe('the Defeat', () => {
  it('shows UPGRADES live (game-plan/SCREENS-run.md l.1358), and Back from the Upgrades returns to the Defeat (game-plan/GAME-PLAN-exact-rules.md l.174)', () => {
    for (const window of WINDOWS) {
      const core = defeated(window);
      const end = core.state()!.run.end;
      expect(live(core, 'run.result.upgrades'), window).toBe(true);
      expect(core.act('run.result.upgrades'), window).toBe('screen');
      expect(core.screen().id, window).toBe('upgrades');
      expect(core.state()!.run.end, window).toBe(end);
      expect(core.act('back'), window).toBe('screen');
      expect(core.screen().id, window).toBe('defeat');
      // The run under it is as it ended, and Main Menu still leaves it.
      expect(core.act('run.result.main_menu'), window).toBe('screen');
      expect(core.screen().id, window).toBe('main_menu');
    }
  });
  // The layout's ground is a plain floor under placeholders of a painting the build does not hold
  // (game-plan/SCREENS-run.md l.856, LR75); the ended run stands under the screen, as under the Victory. The
  // lead's ruling of Dec 3, 2026, 5:46 PM MT (E): no row named PLACEHOLDER is drawn over the ended run; the
  // stilled field shows dimmed under the panel.
  // The dim's strength is the styles' own `dim_layer` (the lead's rulings of Dec 6, 2026, 2:58 PM MT: "black of
  // 0.60 over the field for DEFEAT ALONE ...; Victory keeps 0.50", and of 3:25 PM MT: "Defeat takes dim_layer of
  // the styles ..., no new key ...: if dim_layer is tuned later, Defeat follows it"; KIT 88, the kit builder's
  // word in src/ui/binders/results.ts `FIELD_DIM`). Until then it was Victory's.
  it('lays no placeholder over the ended run: the stilled field shows under the styles\' one dim, laid where Victory lays its own, and nothing else covers the whole window', () => {
    for (const window of WINDOWS) {
      const core = defeated(window);
      expect(core.screen().id, window).toBe('defeat');
      const lay = core.layout();
      const whole = composed(core).items.filter((item) => 'rect' in item && item.rect.width >= lay.widthPx && item.rect.height >= lay.heightPx);
      // The layer Victory's layout lays over the field, its place and its size, at the styles' own strength
      // (styles.json `dim_layer`, a layout's `"dim": true`) in the place of Victory's (`dim_layer_victory`).
      const victory = layoutFile('victory', 'victory_first_clear', lay.family);
      const won = compose({ ...victory, elements: victory.elements.filter((el) => el.dim !== undefined).map((el) => ({ ...el, dim: true })) }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, shut: core.shut });
      expect(won.items.length, window).toBe(1);
      expect(whole, window).toEqual(won.items);
      expect(composed(core).items.flatMap((item) => ('text' in item && /^(Defeat art|Defeat background)/.test(String(item.text)) ? [item.text] : [])), window).toEqual([]);
      // No word of the Defeat stands on the field: each lies inside the panel's frame, so the ground under a word is the kit's, as measured.
      const panel = composed(core).items.find((item) => item.kind === 'rect' && item.piece?.part === 'panel.frame')!.rect;
      const out = composed(core).items.flatMap((item) => (item.kind === 'text' && (item.rect.x < panel.x || item.rect.y < panel.y || item.rect.x + item.rect.width > panel.x + panel.width || item.rect.y + item.rect.height > panel.y + panel.height) ? [item.text] : []));
      expect(out, window).toEqual([]);
    }
  });
  it('has no Next (game-plan/GAME-PLAN-exact-rules.md l.110)', () => {
    const core = defeated();
    expect(core.act(NEXT)).toBe('none');
    expect(core.screen().id).toBe('defeat');
  });
});
