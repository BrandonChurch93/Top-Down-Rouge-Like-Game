// The land's rule notice over a live ride paints nothing of its file's stand-in field (O1280, fault 8; the
// lead's ruling of Dec 5, 2026, 4:22 AM MT: "a ride on and the notice up: no loose stand-in piece of the
// notice's file is drawn; and with no ride on, the pieces stand as before").
// The files of the notice lay the composing's picture of a field LOOSE at their top: ground shadows, the
// rider's shadow, a mount health bar, the land's ground marks. A loose piece is one of the file's top that may
// leave the design box (`bleed`), is pinned to no edge (no `pin`) and is no dim: by the record every other piece
// of a file shown over the live field carries a `pin` (research/round7/compose/SCHEMA.md l.34). The composer
// leaves out such a piece over a ride only where it has children or a picture (src/ui/compose.ts), so the
// rest was painted on the true field at fixed spots of the window while the notice stood.
// No number of the game is typed: the lands are the data's, the files the folder's, the windows the showcase's.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { levelId } from '../../../src/sim/contract/index';
import type { LevelId } from '../../../src/sim/contract/index';
import type { Core } from '../../../src/app/core';
import { bind, hasRule, ruleMoment, screens } from '../../../src/ui/binders/land_rules';
import { bound } from '../../../src/ui/bound';
import { compose } from '../../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { textScales } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import showcase from '../../../config/showcase.json';
import { WINDOW_NAMES as NAMED, composed, layoutFile, makeCore } from '../../app/helpers';
import { RIDES_LOOP_MS } from '../fit/patience';
import { carried } from './g2-kit';
import { LANDS, atTick, rideOn, startOn, uiWith } from './run_screens_helpers';

const SCREEN = screens[0];
const SKIP = 'run.card.tool_skip';
/** The test's own patience, not a number of the game: the most steps a ride waits for the land's rule. */
const PATIENCE_STEPS = 60_000;
/** The windows of the showcase (its list holds a note beside them). */
const WINDOW_NAMES = NAMED.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RULED = LANDS.filter(hasRule);

/** A loose piece of a file's top: it may leave the design box, is pinned to no edge and is no dim. */
const loose = (el: LayoutElement): boolean => el.bleed === true && el.pin === undefined && (el.dim === undefined || el.dim === false);
/** The file with no loose piece at its top. */
const kept = (file: LayoutFile): LayoutFile => ({ ...file, elements: file.elements.filter((el) => !loose(el)) });

/** The first ruled land's first level, as the data has it. */
function firstRuled(core: Core): { land: number; level: LevelId } {
  const land = core.data.tables.levels.find((row) => hasRule(row.number))!;
  return { land: land.number, level: levelId({ land: land.number, level: land.levels[0]!.level }) };
}

/** A ride of a level by a knight no one steers, to the first step at which the land's notice stands; whether it came. */
function rideToNotice(core: Core, level: LevelId, moment: string): boolean {
  core.rideAt(level, true);
  core.steer(1, 0);
  core.step();
  core.steer(0, 0);
  for (let n = 0; n < PATIENCE_STEPS; n += 1) {
    if (!core.step()) return false;
    if (core.state()!.run.overlay !== null) { core.act(SKIP); continue; }
    const screen = core.screen();
    if (screen.id === SCREEN && screen.moment === moment) return true;
  }
  return false;
}

describe('the land\'s rule notice and its file\'s stand-in field (O1280, fault 8)', () => {
  it('the page: with a ride on and the notice up no loose piece of the notice\'s file is drawn, in each window; with no ride on the pieces stand as the file has them', () => {
    // The showcase does hold a window: the walk is not empty.
    expect(WINDOW_NAMES.length).toBeGreaterThan(0);
    for (const window of WINDOW_NAMES) {
      const core = makeCore(window);
      const { land, level } = firstRuled(core);
      const moment = ruleMoment(land);
      const lay = core.layout();
      const file = layoutFile(SCREEN, moment, lay.family, textScales()[0]!);
      const how = { words, nameOf, deviceScale: core.window().deviceScale, shut: core.shut };
      // The file does hold loose pieces, and the composer would draw some of them over a ride: the case is not empty.
      expect(file.elements.filter(loose).length, `${window}: LA${land}`).toBeGreaterThan(0);
      expect(compose(file, lay, { ...how, overScene: true }).items.length, `${window}: LA${land}`).toBeGreaterThan(compose(kept(file), lay, { ...how, overScene: true }).items.length);

      // No ride on (the screen opened at its moment, as the page's capture opens it): the file as it stands.
      core.openScreen(SCREEN, moment);
      expect(core.state(), window).toBeNull();
      expect(composed(core).items, `${window}: LA${land}, no ride on`).toEqual(compose(file, lay, { ...how, overScene: false }).items);

      // A ride on and the notice up: what the page composes is what the file composes with no loose piece in it.
      expect(rideToNotice(core, level, moment), `${window}: LA${land}: the notice came`).toBe(true);
      const state = core.state()!;
      const without = compose(bound(SCREEN, kept(file), state, core.ui(), true), lay, { ...how, overScene: true });
      expect(composed(core).items, `${window}: LA${land}, a ride on`).toEqual(without.items);
    }
  }, RIDES_LOOP_MS);

  it('every file of the notice, at every Text size: with a ride on its land the binder hides each loose piece and lays the rest as it lays the file without them; with no ride it changes nothing', () => {
    const files = carried(SCREEN);
    expect(RULED.length).toBeGreaterThan(0);
    for (const land of RULED) {
      const mine = files.filter((f) => f.moment === ruleMoment(land));
      expect(mine.length, `LA${land}`).toBeGreaterThan(0);
      const ride = rideOn(startOn(land)).state;
      const state = atTick(ride, ride.clock.tick);
      for (const { family, size, file } of mine) {
        const at = `LA${land} ${family}${size}`;
        const carried = file.elements;
        expect(carried.filter(loose).length, at).toBeGreaterThan(0);
        const on = structuredClone(carried);
        bind(on, { screen: SCREEN, state, ui: uiWith({ landRuleMetAt: state.clock.tick }), file });
        expect(on.length, at).toBe(carried.length);
        // Each loose piece is hidden; every other piece is as the binder lays the file that holds none of them.
        expect(on.filter((el, i) => loose(carried[i]!) && el.hidden !== true).map((el) => el.name), at).toEqual([]);
        const rest = structuredClone(kept(file).elements);
        bind(rest, { screen: SCREEN, state, ui: uiWith({ landRuleMetAt: state.clock.tick }), file: kept(file) });
        expect(on.filter((_, i) => !loose(carried[i]!)), at).toEqual(rest);
        const off = structuredClone(carried);
        bind(off, { screen: SCREEN, state: null, ui: uiWith(), file });
        expect(off, at).toEqual(carried);
      }
    }
  }, RIDES_LOOP_MS);
});
