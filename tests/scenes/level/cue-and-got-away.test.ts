// A COMING CUE AND THE BAR'S SCREEN, IN PLAY (the keeper's row O2290: the lead's one line asked of the scene's
// builder, Dec 9, 2026, 7:00 AM MT, "whether a cue can stand while the block of a bar shows"; his answer of
// 7:08 AM, read and not measured: it cannot, every elite is withdrawn on the first tick of the warning).
// MEASURED by floor reader 5 on main 57b00891, Dec 10, 2026, 8:38 AM MT: it cannot in a warning or in a fight's
// bar, and it DOES in one moment of the bar's screen, the notice of the Runner that got away: the notice stays
// its stay and its fade (src/ui/binders/boss_bar.ts, gotAwayMoment), and the first held elite returns one gap
// after the fight ends (src/sim/director/index.ts, resume; game-plan/ENEMIES-bosses.md l.71), so his coming
// cue is listed under the notice. This file HOLDS that as it stands, by the scene's builder's yes of Dec 10,
// 8:59 AM MT ("a new file under tests/scenes/level that HOLDS what you measured ... the ticks by their names,
// not typed ... whether it is a fault is mine to read next"). It judges no look and calls nothing a fault.
// THE BED: the first level of the first land that holds more fights than the first level (found by the view
// of boss_times_s, as tests/data/three-fight-level-in-play.test.ts finds it; on Dec 10, 2026 its second fight
// is a Runner, and a knight who stands does not catch it), the real rules, a knight who gives no steer, kept
// alive, one seed of the test's own; the scene's own model ticked on every step; the flow's own word of the
// screen (src/ui/flow.ts, runScreen) with the page's fact of a Runner that got away (src/ui/run-moments.ts,
// gotAwayOf, as src/app/core.ts keeps it). A coming cue is what the scene lists as one (kinds.ts, RING_COMING).
// The ride is left when the notice of the first Runner that got away has gone: nothing after it is asked.
// HELD:
//  (1) the ride bites: an elite withdrew at a warning, a warning and a fight's bar stood, a Runner got away,
//      an elite returned while the notice stood;
//  (2) on no tick of a warning or of a bar of a fight that stands is a coming cue listed;
//  (3) under the got-away notice a coming cue is listed from the tick the first elite's return is told
//      (the event eliteReturned), not before it, and it is the returned body's own.
// TO TURN IT (the owner's, should he read it a fault): clause (3) is the one that says the cue stands there.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { bossTimesS, views } from '../../../src/data/index';
import { buildData, firstRideStart, levelId } from '../../../src/sim/contract/index';
import type { RunStart } from '../../../src/sim/contract/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { buildModules, createSim } from '../../../src/sim/index';
import { RING_COMING } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { bossStands } from '../../../src/ui/bind';
import { GOT_AWAY as GOT_AWAY_MOMENT } from '../../../src/ui/binders/boss_bar';
import { freshRunUi, runScreen } from '../../../src/ui/flow';
import type { RunUi } from '../../../src/ui/flow';
import { gotAwayOf } from '../../../src/ui/run-moments';
import { EveryTickRider } from '../../sim/integration/bed';

/** The test's own seed and time limit (the game's own loop is run): no number of the game. */
const SEED = 1;
const RUNS_THE_LOOP_MS = 600_000;
/** The screens of a warning and of a bar, by the flow's own ids. */
const WARNING = 'boss_warning';
const BAR = 'boss_bar';
/** The moment of the notice, by the bar's binder's own name. */
const GOT_AWAY = GOT_AWAY_MOMENT;

describe('a coming cue and the bar\'s screen, in play (O2290)', () => {
  it('no coming cue is listed on a tick of a warning or of a fight\'s bar; under the notice of a Runner that got away the returned elite\'s cue is listed from the tick his return is told', () => {
    const data = buildData();
    const first = data.level(firstRideStart(data).level);
    const more = views.bossTimes.rows.filter((r) => r.times_s.length > bossTimesS(first.level).length).flatMap((r) => r.levels);
    const start = { ...firstRideStart(data), level: levelId({ land: first.land, level: Math.min(...more) }), keptAlive: true } as RunStart;
    const sim = createSim(start, SEED, 'computer', buildModules());
    const state = sim.state;
    const answers = new EveryTickRider(SEED);
    const model = new SceneModel();
    const ui = freshRunUi() as RunUi & { gotAway?: ReturnType<typeof gotAwayOf> };
    const cap = ticksOf(data.level(start.level).lengthS) * 3;
    const seen: Record<string, number> = {};
    const tally: Record<string, { ticks: number; cued: number; first: number; last: number }> = {};
    const faults: string[] = [];
    /** The tick the Runner got away, the tick the first return after it was told and whose, and what the notice's ticks listed. */
    let escaped = -1;
    let returned: { tick: number; id: number } | null = null;
    const under: { tick: number; ids: number[] }[] = [];
    let noticeGone = false;
    for (let steps = 0; state.run.end === null && steps < cap && !noticeGone; steps += 1) {
      const report = sim.step(state.run.overlay !== null ? answers.inputs(state) : [{ type: 'steer', x: 0, y: 0 }]);
      ui.gotAway = gotAwayOf(report.events, state, ui.gotAway ?? null);
      model.tick(state, report.events);
      for (const e of report.events) {
        seen[e.type] = (seen[e.type] ?? 0) + 1;
        if (e.type === 'bossEscaped' && escaped < 0) escaped = state.clock.tick;
        if (e.type === 'eliteReturned' && escaped >= 0 && returned === null) returned = { tick: state.clock.tick, id: e.id };
      }
      const screen = runScreen(state, ui);
      const notice = screen.id === BAR && screen.moment === GOT_AWAY;
      if (escaped >= 0 && under.length > 0 && !notice && state.run.overlay === null) noticeGone = true;
      if (screen.id !== BAR && screen.id !== WARNING) continue;
      const key = `${screen.id}/${screen.moment}`;
      const t = (tally[key] ??= { ticks: 0, cued: 0, first: -1, last: -1 });
      t.ticks += 1;
      const coming = model.list(state, 0).filter((o) => o.kind === 'ring' && o.look === RING_COMING).map((o) => o.id);
      if (notice) under.push({ tick: state.clock.tick, ids: coming });
      if (coming.length === 0) continue;
      t.cued += 1;
      if (t.first < 0) t.first = state.clock.tick;
      t.last = state.clock.tick;
      // (2) A warning, or a bar of a fight that stands (src/ui/bind.ts, bossStands).
      if (screen.id === WARNING || bossStands(state)) faults.push(`tick ${state.clock.tick}, ${key}: ${coming.length} coming cue(s) listed`);
    }
    console.log(`[cue-and-got-away] ${JSON.stringify(start.level)}, left at tick ${state.clock.tick}; the Runner got away at tick ${escaped}, the first return told at tick ${returned?.tick ?? -1}; ticks with a coming cue by moment: ${JSON.stringify(tally)}`);
    // (1) The ride bites.
    expect(seen['eliteWithdrawn'] ?? 0, 'an elite withdrew at a warning').toBeGreaterThan(0);
    expect(Object.keys(tally).some((k) => k.startsWith(`${WARNING}/`)), 'a warning stood').toBe(true);
    expect(Object.keys(tally).some((k) => k.startsWith(`${BAR}/`) && k !== `${BAR}/${GOT_AWAY}`), 'a fight\'s bar stood').toBe(true);
    expect(escaped, 'a Runner got away').toBeGreaterThanOrEqual(0);
    expect(noticeGone, 'the notice of the Runner that got away stood and went').toBe(true);
    expect(returned, 'an elite\'s return was told after the Runner got away').not.toBeNull();
    const back = returned!;
    expect(under.some((u) => u.tick === back.tick), 'the return was told while the notice stood').toBe(true);
    // (2)
    expect(faults).toEqual([]);
    // (3) Under the notice: none before the tick the return is told; from that tick the returned body's own.
    expect(under.filter((u) => u.tick < back.tick && u.ids.length > 0).map((u) => u.tick), 'ticks of the notice before the return is told with a coming cue listed').toEqual([]);
    expect(under.find((u) => u.tick === back.tick)!.ids, 'the coming cues listed on the tick the return is told').toEqual([back.id]);
    const listed = under.filter((u) => u.ids.length > 0);
    expect(listed.every((u) => u.ids.length === 1 && u.ids[0] === back.id), 'every coming cue under the notice is the returned body\'s').toBe(true);
    // One run of ticks, with no gap: from the tick the return is told to the last tick it is listed.
    expect(listed.map((u) => u.tick)).toEqual(under.filter((u) => u.tick >= back.tick && u.tick <= listed[listed.length - 1]!.tick).map((u) => u.tick));
  }, RUNS_THE_LOOP_MS);
});
