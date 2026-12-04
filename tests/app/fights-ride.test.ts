// A fight of each kind of the boss's bar that an end can be ridden to, on the real loop of the rules under the
// app's own core (the built page rides the same in every window: tests/app/page-check.mjs, only=fights).
// The level and the fight are the first of the data's that show the kind. The ride is begun by `Core.rideAt`:
// the Ride screen's own deed at a level the fresh profile has not opened, with the rules' test switch
// `keptAlive`, since no one steers the knight. THE ONE THING SET BY HAND: the fight is called early, by the
// mark the loop itself sets when a fight's time has come (state.due.bossWarning). Everything after it is the
// loop's: the warning, the ring, the boss's own module, the knight's own hits.
//
// Why it stands: the tests of the bar's kinds (tests/ui/bar-kinds.test.ts) set a fight's stage and clock by
// hand, and two things the rules do otherwise were found only by riding: a lord's break and death are said by
// his pose (the stage stays `fight`), and a Runner's record holds no clock through its entry.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { firstRideStart, levelId, ticksOf } from '../../src/sim/contract/index';
import type { LevelFight, LevelId } from '../../src/sim/contract/index';
import { BAR_KINDS, barKindOf, barMomentsOf, windowView } from '../../src/ui/hud-top';
import type { BarKind } from '../../src/ui/hud-top';
import { makeCore } from './helpers';

/** A test that rides the real loop: its own limit (the three rules: at least 240,000 ms). */
const RIDES_LOOP_MS = 240_000;
/** The test's own patience, not a number of the game: the most steps a fight is ridden for. */
const PATIENCE_STEPS = 200_000;
const BAR = 'boss_bar';
const GOT_AWAY = 'bar_runner_got_away';

/** The first fight of the data's levels that shows a kind, in the data's order. */
function firstOf(core: Core, kind: BarKind): { level: LevelId; at: number; fight: LevelFight } {
  for (const land of core.data.tables.levels) for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const fights = core.data.level(level).fights;
    const at = fights.findIndex((fight) => barKindOf(fight) === kind);
    if (at >= 0) return { level, at, fight: fights[at]! };
  }
  throw new Error(`No level of the data holds a fight of the kind "${kind}".`);
}

/** The ride of a kind's fight: every change of the screen moment while it is ridden, with the tick and what the fight says of itself. */
function ride(kind: BarKind, until: (core: Core, at: number) => boolean): { core: Core; at: number; seen: { moment: string; tick: number; pose: string; standing: boolean }[] } {
  const core = makeCore();
  const { level, at } = firstOf(core, kind);
  core.rideAt(level, true);
  core.state()!.due.bossWarning = at;
  const seen: { moment: string; tick: number; pose: string; standing: boolean }[] = [];
  let last = '';
  for (let n = 0; n < PATIENCE_STEPS && !until(core, at); n++) {
    if (!core.step()) break;
    const screen = core.screen();
    const moment = `${screen.id}/${screen.moment}`;
    const boss = core.state()!.boss;
    if (moment !== last) seen.push({ moment, tick: core.state()!.clock.tick, pose: boss?.pose ?? '', standing: boss !== null && boss.stage !== 'warning' && boss.stage !== 'dead' });
    last = moment;
  }
  return { core, at, seen };
}

describe('a fight of each kind ridden on the real loop under the app\'s core', () => {
  it('rideAt begins a ride as the Ride\'s deed does, at the level asked, with the first ride\'s loadout; the rules\' test switch only where asked, and never from a screen', () => {
    for (const kind of BAR_KINDS) {
      const core = makeCore();
      const { level } = firstOf(core, kind);
      core.rideAt(level);
      const start = core.state()!.meta.start;
      expect(start.level).toBe(level);
      expect(start.loadout).toEqual(firstRideStart(core.data).loadout);
      expect(start.keptAlive).toBeUndefined();
      expect(start.modelWay).toBe(false);
      // The strip of the level's first bar and the HUD's parts over the field (R82), as a screen's ride holds them
      // (src/app/core.ts, ride; src/ui/hud-top.ts, windowView).
      const win = core.window();
      expect(start.view).toEqual(windowView(win, core.layout(), core.data, core.store.textSizePct(), barKindOf(core.data.level(level).fights[0]!)));
      core.rideAt(level, true);
      expect(core.state()!.meta.start.keptAlive).toBe(true);
    }
    const core = makeCore();
    core.act('menu.title.ride');
    expect(core.state()!.meta.start.keptAlive).toBeUndefined();
  }, RIDES_LOOP_MS);

  it('a lord: the knight\'s own hits bring him to his first gate; `Guarded` stands through his break, of the data\'s length, and his bar with the next phase after it', () => {
    const [living, guarded] = barMomentsOf('captioned');
    let breaks = 0;
    let phaseAtFirst = 0;
    const { core, seen } = ride('captioned', (c) => {
      const boss = c.state()!.boss;
      if (boss === null || boss.stage === 'warning') return false;
      if (phaseAtFirst === 0) phaseAtFirst = boss.phase ?? 0;
      const inBreak = boss.pose === 'break' || boss.stage === 'break';
      // In his break `Guarded` and nothing else; out of it never.
      expect(c.screen(), `tick ${c.state()!.clock.tick}, pose ${boss.pose}`).toEqual({ id: BAR, moment: inBreak ? guarded : living });
      if (inBreak) breaks += 1;
      return !inBreak && breaks > 0;
    });
    expect(seen.filter((s) => s.standing).map((s) => s.moment)).toEqual([`${BAR}/${living}`, `${BAR}/${guarded}`, `${BAR}/${living}`]);
    expect(breaks).toBe(ticksOf(core.data.number('lord_phase_break_s')));
    expect(core.state()!.boss!.phase).toBe(phaseAtFirst + 1);
  }, RIDES_LOOP_MS);

  it('a Runner: its bar holds the gate clock from the first step it stands (its entry too); the clock runs out, `Escaping` stands, it gets away, the notice stands, the HUD comes back', () => {
    const [running, , escaping] = barMomentsOf('runner');
    const { core, at, seen } = ride('runner', (c, fight) => c.state()!.boss === null && c.state()!.fightsDone.includes(fight) && c.screen().id === 'hud');
    const standing = seen.filter((s) => s.standing);
    // From the fight's first step, through its entry, the Runner's own bar: no plain bar before it.
    expect(standing[0]).toMatchObject({ moment: `${BAR}/${running}`, pose: 'entry' });
    expect(seen.map((s) => s.moment).filter((m) => m.startsWith(`${BAR}/`))).toEqual([`${BAR}/${running}`, `${BAR}/${escaping}`, `${BAR}/${GOT_AWAY}`]);
    expect(seen.at(-1)!.moment.startsWith('hud/')).toBe(true);
    // `Escaping` begins when the clock of runner.escape_s has run out.
    const first = seen.find((s) => s.moment === `${BAR}/${escaping}`)!.tick;
    expect(core.state()!.fightsDone).toContain(at);
    expect(first).toBeGreaterThanOrEqual(standing[0]!.tick + ticksOf(core.data.number('runner.escape_s')));
  }, RIDES_LOOP_MS);
});
