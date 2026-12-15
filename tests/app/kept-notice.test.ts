// THE LINE OF WHAT A RESTART KEPT (the lead's order of Dec 9, 2026, 12:53 AM MT, sa8 (2): "Kept {amount} gold
// from the last run." (run.pause.restart_kept) "is a passing notice at the place of the Found banner as the
// restarted level opens at 0:00; where the level also has a Found banner the kept line goes first (LR367)").
// THE PLAN: game-plan/SCREENS-run.md l.1100; l.89, rule PN ("It stays `found_weapon_banner_s` (4.0 s) and fades
// over 0.4 s ... never stops the clock. Two that arise together are shown in the order they arose");
// game-plan/GAME-PLAN-exact-rules.md l.114 (Restart: "show retained amount briefly").
//
// What the notice says is read from the carried file bound as the page binds it (src/ui/bound.ts); what the
// Restart kept is read from the rules' own event `runEnded { bankedGold }`. No number of the game is typed: the
// stay and the fade are the data's two settings, the gold of the ride the data's own figure of a chest's gold,
// the figures of the fit the test's own digits up to the digits of the most a wallet keeps.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { settingNumber, settingNumbers } from '../../src/data/index';
import { REVEAL_SCHEDULE } from '../../src/sim/cards/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import type { Modules, SimEvent } from '../../src/sim/index';
import { count, each, named } from '../../src/ui/bind';
import { FADES, KEY as FOUND_KEY, STAYS } from '../../src/ui/binders/found_banner';
import { LANDS_KEPT, emptyKept, levelName } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import type { RunUi } from '../../src/ui/flow';
import { bound } from '../../src/ui/bound';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { needOf, over, widestPiece, widths } from '../../src/ui/own-words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { layoutsOf } from '../ui/fit/walk';
import { layoutFile, makeCore, quietField } from './helpers';

const SCREEN = 'found_banner';
const KEPT_KEY = 'run.pause.restart_kept';
const VAR = 'amount';
const BANNER = 'found weapon banner';
const LEAD = `${BANNER} lead`;
/** The screens a ride stands on with nothing over it (src/ui/flow.ts). */
const RIDING = ['hud', 'teach_captions'];
const [W, H] = [2, 3] as const;
const NEAR = 1e-6;
/** The clock of a level as it opens. */
const START = 0;
const DIGITS = '0123456789';
/** The ticks a passing notice stays, and the ticks it then fades (rule PN; the data's two settings). */
const stays = (): number => ticksOf(settingNumber(STAYS));
const fades = (): number => ticksOf(settingNumber(FADES));

/** The registry with no foe on the field, whose field credits the gold of a chest once, on each ride's first collecting. */
const withGold = (): Modules => {
  const quiet = quietField();
  const [, gold] = settingNumbers('chest_gold');
  return {
    ...quiet,
    field: {
      ...quiet.field,
      collect: (state, ctx) => {
        if (state.gold.collected === 0) ctx.modules.field.addGold(state, ctx, gold!, 'coin');
        quiet.field.collect(state, ctx);
      },
    },
  };
};
/** A registry on the model of `withGold` whose field credits, on each ride's first collecting, the gold of a chest once more than on the ride before: a later ride of the core holds more gold than its first (row O4180). */
const moreEachRide = (): (() => Modules) => {
  const chests: number[] = [];
  return () => {
    const quiet = quietField();
    const [, gold] = settingNumbers('chest_gold');
    return {
      ...quiet,
      field: {
        ...quiet.field,
        collect: (state, ctx) => {
          if (state.gold.collected === 0) {
            chests.push(gold!);
            for (const sum of chests) ctx.modules.field.addGold(state, ctx, sum, 'coin');
          }
          quiet.field.collect(state, ctx);
        },
      },
    };
  };
};

/** The first land's first level that lends a found weapon, and an account that has won every level before it (tests/app/loan.test.ts). */
const LAND = LANDS_KEPT[0]!.code;
const LENT = REVEAL_SCHEDULE.find((row) => String(row.level).startsWith(`${LAND}.`))!;
const LENT_LEVEL = LANDS_KEPT[0]!.levels.map((l) => l.level).find((n) => levelName(LAND, n) === String(LENT.level))!;
const before = (): Kept => ({ ...emptyKept(), clears: { [LAND]: LANDS_KEPT[0]!.levels.map((l) => l.level).filter((n) => n < LENT_LEVEL) } });

/** The first ride of a profile, one step in, with gold collected. */
function riding(window = 'wide', stage: () => Modules = withGold): Core {
  const core = makeCore(window, undefined, stage);
  core.act('menu.title.ride');
  core.step();
  expect(core.state()!.gold.collected, 'the ride holds gold').toBeGreaterThan(0);
  return core;
}
/** A ride of the level that lends a weapon, one step in, with gold collected. */
function ridingLent(): Core {
  const core = makeCore('wide', undefined, withGold, before());
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start', RIDE_OUT]) expect(core.act(id), id).toBe('screen');
  expect(core.state()!.meta.start.loan).toBe(LENT.weapon);
  core.step();
  expect(core.state()!.gold.collected, 'the ride holds gold').toBeGreaterThan(0);
  return core;
}
/** Pause, Restart, the confirm: what the rules banked for the ride that ended, by their own event. */
function restart(core: Core): number {
  for (const id of ['pause', 'run.pause.restart']) { core.act(id); core.step(); }
  expect(core.screen().id).toBe('restart_confirm');
  const seen: SimEvent[] = [];
  const was = core.onStep;
  core.onStep = (_state, events) => { seen.push(...events); };
  core.act('run.pause.restart_btn');
  core.step();
  core.onStep = was;
  const ends = seen.flatMap((e) => (e.type === 'runEnded' && e.route === 'restart' ? [e.bankedGold] : []));
  expect(ends.length, 'one end by restart').toBe(['restart'].length);
  expect(core.state()!.run.end, 'a new ride stands').toBeNull();
  return ends[0]!;
}
/** The screen showing, bound as the page binds its carried file. */
function shown(core: Core): LayoutFile {
  const screen = core.screen();
  return bound(screen.id, layoutFile(screen.id, screen.moment!, core.layout().family), core.state(), core.ui(), true);
}
/** The words of the banner's plate that show, by their keys, and whether the weapon's picture shows. */
function plate(file: LayoutFile): { banner: LayoutElement; keys: string[]; figures: string[]; lead: boolean } {
  const banner = named(file.elements, BANNER)!;
  expect(banner, 'the plate of the notice').not.toBeNull();
  const words = [...each([banner])].filter((el) => el.text_key !== undefined && el.hidden !== true);
  return { banner, keys: words.map((el) => el.text_key!), figures: words.map((el) => String(el.vars?.[VAR])), lead: named([banner], LEAD)?.hidden !== true };
}
/** Step while the screen named stands; the ticks of the world it stood. */
function stood(core: Core, id: string, says: string): number {
  const from = core.state()!.clock.tick;
  while (core.screen().id === id && plate(shown(core)).keys.includes(says)) core.step();
  return core.state()!.clock.tick - from;
}

describe('the line of what a Restart kept, a passing notice at the Found banner\'s place', () => {
  it('a ride begun from the Title holds no such notice', () => {
    const core = riding();
    expect(RIDING).toContain(core.screen().id);
    expect((core.ui() as { restartKept?: number | null }).restartKept ?? null).toBeNull();
  }, RIDES_LOOP_MS);

  it('as the restarted level opens the notice stands with the gold the Restart banked, the weapon\'s picture not shown', () => {
    const core = riding();
    const banked = restart(core);
    expect(banked).toBeGreaterThan(0);
    expect(core.state()!.clock.wave, 'the level opens at its start').toBe(START);
    expect(core.screen()).toEqual({ id: SCREEN, moment: SCREEN });
    const { banner, keys, figures, lead } = plate(shown(core));
    expect(banner.hidden ?? false).toBe(false);
    expect(keys).toEqual([KEPT_KEY]);
    expect(figures).toEqual([count(banked)]);
    expect(lead, 'the weapon\'s picture').toBe(false);
    expect(banner.opacity ?? 1, 'whole as it opens').toBe(1);
  }, RIDES_LOOP_MS);

  it('it stays the stay and fades through the fade, by the world\'s ticks, and the HUD stands after it', () => {
    const core = riding();
    restart(core);
    while (core.state()!.clock.tick < stays()) {
      expect(core.screen().id, `tick ${core.state()!.clock.tick}`).toBe(SCREEN);
      expect(plate(shown(core)).banner.opacity ?? 1, `tick ${core.state()!.clock.tick}`).toBe(1);
      core.step();
    }
    let last = 1;
    while (core.state()!.clock.tick < stays() + fades()) {
      expect(core.screen().id, `tick ${core.state()!.clock.tick}`).toBe(SCREEN);
      const now = plate(shown(core)).banner.opacity ?? 1;
      expect(now, `tick ${core.state()!.clock.tick}`).toBeLessThanOrEqual(last);
      last = now;
      core.step();
    }
    expect(last, 'less than whole at the end of the fade').toBeLessThan(1);
    expect(RIDING).toContain(core.screen().id);
  }, RIDES_LOOP_MS);

  it('it stops no clock and takes no focus: a Pause over it is Pause, and the notice stands again when the Pause ends', () => {
    const core = riding();
    const banked = restart(core);
    core.step();
    core.act('pause');
    core.step();
    expect(core.screen().id).toBe('pause');
    // Under the Pause the notice's whole time and more goes by, and none of it is counted.
    const tick = core.state()!.clock.tick;
    for (let n = 0; n <= stays() + fades(); n += 1) core.step();
    expect(core.screen().id).toBe('pause');
    expect(core.state()!.clock.tick, 'no tick of the world ran under the Pause').toBe(tick);
    core.act('run.pause.resume');
    while (core.state()!.run.pause !== null) core.step();
    expect(core.screen().id).toBe(SCREEN);
    expect(plate(shown(core)).figures).toEqual([count(banked)]);
  }, RIDES_LOOP_MS);

  it('a second Restart says what the second ride banked', () => {
    const core = riding(undefined, moreEachRide());
    const first = restart(core);
    core.step();
    const banked = restart(core);
    expect(banked, 'the second ride banked another sum than the first').not.toBe(first); // row O4180: without it the line below cannot tell the second sum from the first
    expect(plate(shown(core)).figures).toEqual([count(banked)]);
  }, RIDES_LOOP_MS);

  it('where the level also has a Found banner the kept line goes first, and the Found banner then stands its whole stay and fade', () => {
    const core = ridingLent();
    expect(core.screen().id).toBe(SCREEN);
    expect(plate(shown(core)).keys).toEqual([FOUND_KEY]);
    const banked = restart(core);
    expect(core.state()!.meta.start.loan, 'the restarted level lends again').toBe(LENT.weapon);
    expect(core.screen()).toEqual({ id: SCREEN, moment: SCREEN });
    expect(plate(shown(core))).toMatchObject({ keys: [KEPT_KEY], figures: [count(banked)], lead: false });
    expect(stood(core, SCREEN, KEPT_KEY), 'the kept line').toBe(stays() + fades());
    // The Found banner after it: whole as it opens, the weapon's picture shown, for its own stay and fade.
    expect(core.screen()).toEqual({ id: SCREEN, moment: SCREEN });
    const found = plate(shown(core));
    expect(found).toMatchObject({ keys: [FOUND_KEY], lead: true });
    expect(found.banner.opacity ?? 1).toBe(1);
    expect(stood(core, SCREEN, FOUND_KEY), 'the Found banner').toBe(stays() + fades());
    expect(RIDING).toContain(core.screen().id);
  }, RIDES_LOOP_MS);
});

// NO NOTICE WHERE NOTHING WAS KEPT (the lead's ruling of Dec 9, 2026, 8:56 AM MT, sa16 (3): "NO notice where
// nothing was kept. The line exists to answer a gold box that would read 0 a moment later (the plan:
// SCREENS-run.md l.89 rule PN and l.1100, GAME-PLAN-text.md l.282, row LR367); where the figure is 0 there is
// nothing to answer and the plate says a thing that reads as a fault").
describe('where the Restart kept nothing, no notice', () => {
  /** What a ride that held no gold keeps. */
  const NOTHING = 0;
  /** A registry whose field credits the gold of a chest on the first ride of the core alone. */
  const goldOnce = (): (() => Modules) => {
    let given = false;
    return () => {
      const quiet = quietField();
      const [, gold] = settingNumbers('chest_gold');
      return {
        ...quiet,
        field: {
          ...quiet.field,
          collect: (state, ctx) => {
            if (!given) { given = true; ctx.modules.field.addGold(state, ctx, gold!, 'coin'); }
            quiet.field.collect(state, ctx);
          },
        },
      };
    };
  };
  /** The Found banner's carried file bound to the ride as it stands: whether its plate is drawn. */
  const plateDrawn = (core: Core): boolean => {
    const file = bound(SCREEN, layoutFile(SCREEN, SCREEN, core.layout().family), core.state(), core.ui(), true);
    return named(file.elements, BANNER)?.hidden !== true;
  };

  it('a ride that held no gold restarts under no notice: the ride\'s own screen stands and no plate is drawn', () => {
    const core = makeCore('wide', undefined, quietField);
    core.act('menu.title.ride');
    core.step();
    expect(core.state()!.gold.collected, 'the ride holds no gold').toBe(NOTHING);
    expect(restart(core), 'the Restart banked nothing').toBe(NOTHING);
    expect(core.state()!.clock.wave, 'the level opens at its start').toBe(START);
    expect(RIDING).toContain(core.screen().id);
    expect(plateDrawn(core), 'the plate of the notice').toBe(false);
    // Nor at any tick of the time a notice would have stood.
    while (core.state()!.clock.tick < stays() + fades()) {
      expect(RIDING, `tick ${core.state()!.clock.tick}`).toContain(core.screen().id);
      expect(plateDrawn(core), `tick ${core.state()!.clock.tick}`).toBe(false);
      core.step();
    }
  }, RIDES_LOOP_MS);

  it('where the level lends a weapon the Found banner stands at once, for its own stay and fade from the level\'s start', () => {
    const core = makeCore('wide', undefined, quietField, before());
    core.openScreen('title', 'returning_main');
    for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start', RIDE_OUT]) expect(core.act(id), id).toBe('screen');
    core.step();
    expect(restart(core), 'the Restart banked nothing').toBe(NOTHING);
    expect(core.state()!.meta.start.loan, 'the restarted level lends again').toBe(LENT.weapon);
    expect(core.screen()).toEqual({ id: SCREEN, moment: SCREEN });
    const found = plate(shown(core));
    expect(found).toMatchObject({ keys: [FOUND_KEY], lead: true });
    expect(found.banner.opacity ?? 1, 'whole as it opens').toBe(1);
    const from = core.state()!.clock.tick;
    expect(from + stood(core, SCREEN, FOUND_KEY), 'gone at the end of its own stay and fade').toBe(stays() + fades());
    expect(RIDING).toContain(core.screen().id);
  }, RIDES_LOOP_MS);

  it('a Restart that kept nothing, after one that kept gold, shows no notice of the first', () => {
    const core = makeCore('wide', undefined, goldOnce());
    core.act('menu.title.ride');
    core.step();
    const first = restart(core);
    expect(first).toBeGreaterThan(NOTHING);
    expect(plate(shown(core)).figures).toEqual([count(first)]);
    core.step();
    expect(core.state()!.gold.collected, 'the second ride holds no gold').toBe(NOTHING);
    expect(restart(core), 'the second Restart banked nothing').toBe(NOTHING);
    expect(RIDING).toContain(core.screen().id);
    expect(plateDrawn(core), 'the plate of the notice').toBe(false);
  }, RIDES_LOOP_MS);
});

describe('the kept line in the Found banner\'s plate, in every carried file', () => {
  beforeAll(async () => { await widths(); });

  it('with a figure of every count of digits up to the most a wallet keeps, the words ask no more height than their box has and no piece is wider than it', () => {
    const core = riding();
    restart(core);
    const state = core.state()!;
    const most = String(settingNumber('wallet_gold_max')).length;
    const files = layoutsOf(SCREEN);
    expect(files.length).toBeGreaterThan(0);
    const short: string[] = [];
    let held = 0;
    for (const { file, name } of files) {
      for (let digits = 1; digits <= most; digits++) {
        // The widest digit of the face is not asked for here: every digit of a figure is tried as the whole figure.
        for (const d of DIGITS.slice(1)) {
          const figure = Number(d.repeat(digits));
          const out = bound(SCREEN, file, state, { ...core.ui(), restartKept: figure } as RunUi, true);
          const words = [...each(out.elements)].filter((el) => el.text_key === KEPT_KEY);
          expect(words.length, `${name}: the kept line`).toBe([KEPT_KEY].length);
          const el = words[0]!;
          const banner = named(out.elements, BANNER)!;
          const need = needOf(el, out)!;
          held += 1;
          if (need.height > el.box![H]! + NEAR) short.push(`${name} with ${count(figure)}: ${need.lines} lines ask ${need.height} of height in a box of ${el.box![H]}`);
          if (over(widestPiece(el, out)!, el.box![W]!)) short.push(`${name} with ${count(figure)}: a piece wider than the box of ${el.box![W]}`);
          // The words stand inside the plate.
          expect(el.box![0]!, `${name}: the words' left`).toBeGreaterThanOrEqual(0);
          expect(el.box![0]! + el.box![W]!, `${name}: the words' right`).toBeLessThanOrEqual(banner.box![W]! + NEAR);
        }
      }
    }
    console.log(`kept line: ${files.length} files, ${held} figures laid, ${short.length} taller or wider than their box${short.length > 0 ? `; the first: ${short.slice(0, 3).join(' | ')}` : ''}`);
    expect(short).toEqual([]);
  }, RIDES_LOOP_MS);
});
