// The land's rule, told once, on a real ride (game-plan/SCREENS-run.md, Screen 19, l.1004 to l.1027): the notice
// stands from the tick the rules say the rule first acted (the contract's event `landRuleMet`, sent by the
// director) for `land_rule_caption_s` of the rules' own clock, over the plain HUD, and never again on that save.
// The binder and the flow held it (tests/ui/binders/land_rules.test.ts, by a meeting set by hand); the app never
// kept the event's tick, so no ride showed it. Found by reading; held here by riding: a level of every land
// that has a rule, on the real loop under the app's own core, begun by `Core.rideAt` with the rules' test switch
// `keptAlive`, since no one steers the knight (he stands, and the land's rule comes to him).
// No number of the game is typed: the lands are the data's, the stay is the plan's setting.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { levelId, ticksOf } from '../../src/sim/contract/index';
import type { LevelId } from '../../src/sim/contract/index';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { STAYS, hasRule, ruleKey, ruleMoment, screens, stayTicks as binderStay } from '../../src/ui/binders/land_rules';
import { hasLayout } from '../../src/ui/layouts';
import showcase from '../../config/showcase.json';
import { SEED, WINDOW_NAMES as NAMED, makeCore, windowOf } from './helpers';

/** A test that rides the real loop: its own limit (the three rules: at least 240,000 ms). */
const RIDES_LOOP_MS = 240_000;
/** The test's own patience, not a number of the game: the most steps a ride waits for the land's rule. */
const PATIENCE_STEPS = 60_000;
/** The windows of the showcase (its list holds a note beside them). */
const WINDOW_NAMES = NAMED.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SCREEN = screens[0];
const SKIP = 'run.card.tool_skip';
const stayTicks = (): number => ticksOf(settingNumber(STAYS));


/** The lands that have a rule to tell, each with its first level, in the data's order. */
function ruleLands(core: Core): { land: number; level: LevelId }[] {
  return core.data.tables.levels.filter((land) => hasRule(land.number)).map((land) => ({ land: land.number, level: levelId({ land: land.number, level: land.levels[0]!.level }) }));
}

interface Rode {
  /** The tick of the event `landRuleMet` of the run's land; null where the patience ran out before it. */
  met: number | null;
  /** The world ticks, from the meeting on, at which the notice of the land stood. */
  shown: number[];
  /** The world ticks of the notice's stay at which the run stood under a hand (the world's clock is held there). */
  covered: number[];
  /** What else stood in its stay with no hand over the run, and what stood after it. */
  wrong: string[];
}

/**
 * A ride of a level by a knight no one steers, to the end of the notice's stay and a tick past it. The ride's
 * own lesson is steered away at the first step, as on any ride of a profile that came this far; a hand that
 * opens is skipped (Skip is free), as a press does.
 */
function ride(core: Core, land: number, level: LevelId): Rode {
  const rode: Rode = { met: null, shown: [], covered: [], wrong: [] };
  core.rideAt(level, true);
  core.onStep = (_state, events) => { for (const event of events) if (event.type === 'landRuleMet' && event.land === land && rode.met === null) rode.met = event.tick; };
  core.steer(1, 0);
  core.step();
  core.steer(0, 0);
  const moment = ruleMoment(land);
  for (let n = 0; n < PATIENCE_STEPS; n++) {
    if (!core.step()) break;
    const state = core.state()!;
    const screen = core.screen();
    const { tick } = state.clock;
    if (state.run.overlay !== null) {
      if (rode.met !== null && tick < rode.met + stayTicks() && !rode.covered.includes(tick)) rode.covered.push(tick);
      core.act(SKIP);
      continue;
    }
    const told = screen.id === SCREEN;
    if (rode.met === null) { if (told) rode.wrong.push(`${screen.id}/${screen.moment} at tick ${tick}, before any meeting`); continue; }
    if (tick < rode.met + stayTicks()) {
      if (told && screen.moment === moment) rode.shown.push(tick);
      else rode.wrong.push(`${screen.id}/${screen.moment} at tick ${tick}, in the notice's stay`);
    } else {
      if (told) rode.wrong.push(`${screen.id}/${screen.moment} at tick ${tick}, after its stay`);
      break;
    }
  }
  core.onStep = null;
  return rode;
}

describe('the land\'s rule is told on a real ride, once (Screen 19, l.1026)', () => {
  it('every land that has a rule: the notice of the land stands from the tick the rules say the rule was met, for the setting\'s stay of the world\'s clock, then the HUD; it is among the lessons seen, and the next ride of the land shows none', () => {
    const lands = ruleLands(makeCore());
    expect(lands.length).toBeGreaterThan(0);
    // The stay the app and the page's check read is the setting's.
    expect(binderStay()).toBe(stayTicks());
    for (const { land, level } of lands) {
      const core = makeCore();
      const first = ride(core, land, level);
      expect(first.met, `LA${land}: the rule is met by a knight who stands`).not.toBeNull();
      expect(first.wrong, `LA${land}`).toEqual([]);
      // Every tick of its stay but those a hand held the world on.
      expect(first.shown[0], `LA${land}: from the tick of the meeting`).toBe(first.met);
      expect(first.shown.length + first.covered.length, `LA${land}: the whole stay`).toBe(stayTicks());
      expect(core.screen().id, `LA${land}: after it`).toBe('hud');
      expect(core.ui().lessonsSeen ?? [], `LA${land}`).toContain(ruleKey(land));
      // The same land again on the same page: the rule is met and nothing is told.
      const again = ride(core, land, level);
      expect(again.met, `LA${land}, the second ride`).not.toBeNull();
      expect(again.shown, `LA${land}, the second ride`).toEqual([]);
      expect(again.wrong.filter((line) => line.startsWith(SCREEN)), `LA${land}, the second ride`).toEqual([]);
    }
  }, RIDES_LOOP_MS);

  it('every window holds the notice of every land at every Text size it is asked at, and the first land\'s is told in each', () => {
    const [first] = ruleLands(makeCore());
    for (const window of WINDOW_NAMES) {
      const core = makeCore(window);
      for (const { land } of ruleLands(core)) expect(hasLayout(SCREEN, ruleMoment(land), core.layout().family, core.store.textSizePct()), `${window}: LA${land}`).toBe(true);
      const rode = ride(core, first!.land, first!.level);
      expect(rode.wrong, window).toEqual([]);
      expect(rode.shown.length + rode.covered.length, window).toBe(stayTicks());
    }
  }, RIDES_LOOP_MS);

  it('the notice shown out is written among the account\'s flags, once; a page opened later on the same store tells nothing', async () => {
    const [first] = ruleLands(makeCore());
    const { land, level } = first!;
    async function page(map: Map<string, string>): Promise<{ saves: Saves; core: Core }> {
      const saves = createSaves({ door: memoryDoor(map) });
      await saves.open();
      return { saves, core: createCore({ window: windowOf(WINDOW_NAMES[0]!), seed: SEED, saves }) };
    }
    const map = new Map<string, string>();
    const one = await page(map);
    expect(one.saves.account().first_ride).not.toContain(ruleKey(land));
    const rode = ride(one.core, land, level);
    expect(rode.shown.length).toBeGreaterThan(0);
    await one.saves.retry();
    expect(one.saves.account().first_ride.filter((key) => key === ruleKey(land))).toEqual([ruleKey(land)]);
    const later = await page(map);
    expect(later.saves.account().first_ride).toContain(ruleKey(land));
    const again = ride(later.core, land, level);
    expect(later.core.ui().lessonsSeen ?? []).toContain(ruleKey(land));
    expect(again.met).not.toBeNull();
    expect(again.shown).toEqual([]);
    // A page of a new store: the same ride is told the rule.
    const other = await page(new Map<string, string>());
    expect(ride(other.core, land, level).shown.length).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);
});
