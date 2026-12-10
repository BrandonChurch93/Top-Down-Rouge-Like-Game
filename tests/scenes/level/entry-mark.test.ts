// The entry marks of the Giant Boar Raider's War Cry through the marks' own painter (the lead's order, Dec 3,
// 2026, 7:50 AM MT). On main 7fcf9876 the built page threw in that call: the scene laid the look `entry` and
// the painter of the row `warning` had no shape for it. Here the marks' painters are registered as the built
// page registers them (src/world/marks/index.ts, installMarks), the call is walked from the first tick of its
// tell to the tick after it is spent, and every thing of every picture is laid: none throws.
// PLAINLY: the state is the scene's demo state with the call put on it by hand, as the boss's module keeps it
// (fight.own: attack, hazard, marks); it is no ride by the rules to the giant. The lengths are the test's own
// (the scene's longest mark lived), no number of the game.
import { afterEach, describe, expect, it } from 'vitest';
import { addHazard, ticksOf } from '../../../src/sim/contract/index';
import { PHASE_1_BODIES, demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ENTRY_MARK_LOOK, FACING_MARK_LOOK, WARNING_LOOKS, riderRadius } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { layItem } from '../../../src/scenes/level/table';
import { ANY, unregister } from '../../../src/world/index';
import { MARK_ROWS, installMarks } from '../../../src/world/marks/index';
import { PHASE_1_WINDOWS, aspectOf, recorder } from './run';

let installed = false;
afterEach(() => {
  if (installed) for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
  installed = false;
});

/**
 * A long made-up run in one test (measured over 200 ms alone): the machine's time for it, under a loaded whole run
 * too (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own). No number of the game.
 */
const HEAVY_TEST_MS = 60_000;

describe('the entry marks of a boss\'s call, painted', () => {
  it('draws every picture of the Giant Boar Raider\'s War Cry through the marks\' painter, from its tell to its end, with no throw', () => {
    installMarks();
    installed = true;
    for (const name of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(name));
      const model = new SceneModel();
      const state = dev.state;
      const fight = state.boss!;
      const ring = fight.ring!;
      const boss = state.enemies.find((e) => e.id === fight.enemyId)!;
      // The demo's ring holder is given the giant's form: the call is a giant's (ENEMIES-bosses.md l.628, card G1).
      boss.form = 'giant';
      const span = ticksOf(LIFE_S.number);
      const from = state.clock.tick;
      const call = addHazard(state, {
        ownerId: boss.id, owner: 'boss', attack: 'warcry', class: 'Graze', phase: 'tell',
        shape: { kind: 'circle', x: boss.pos.x, y: boss.pos.y, r: ring.r / 2 }, liveAt: from + span, endAt: from + span * 2, once: false, own: {},
      });
      const n = PHASE_1_BODIES.length;
      const marks = Array.from({ length: n }, (_, k) => ({ x: ring.x + Math.cos((k * 2 * Math.PI) / n) * ring.r, y: ring.y + Math.sin((k * 2 * Math.PI) / n) * ring.r }));
      fight.own = { attack: 'warcry', hazard: call.id, marks };
      let pictures = 0;
      let entryMarks = 0;
      let painted = 0;
      for (let tick = from; tick <= call.endAt + 1; tick++) {
        state.clock.tick = tick;
        call.phase = tick < call.liveAt ? 'tell' : tick <= call.endAt ? 'live' : 'spent';
        model.tick(state, []);
        for (const alpha of [0, 0.5]) {
          const rec = recorder();
          const list = model.list(state, alpha);
          expect(() => { for (const it of list) layItem(it, rec.sink); }, `${name}, tick ${tick}`).not.toThrow();
          pictures++;
          for (const it of list) {
            if (it.kind !== 'warning' || it.size !== riderRadius()) continue;
            // The knight's own quiet mark is a warning of his radius too (kit/addenda/036, rule 8), listed
            // wherever its painter is laid: it is no entry mark of a call.
            if (it.look === FACING_MARK_LOOK) continue;
            entryMarks++;
            expect(it.look).toBe(ENTRY_MARK_LOOK);
            const one = recorder();
            if (layItem(it, one.sink)) painted++;
            expect(one.parts.length + one.pictures.length).toBeGreaterThan(0);
          }
        }
      }
      // Every picture of the call was drawn; while the call stood each had its marks, each laid by the painter.
      expect(pictures).toBe((call.endAt + 1 - from + 1) * 2);
      expect(entryMarks).toBe((call.endAt - from + 1) * 2 * n);
      expect(painted).toBe(entryMarks);
    }
  }, HEAVY_TEST_MS);

  it('lays an entry mark with a look the row of warnings holds', () => {
    expect(WARNING_LOOKS.includes(ENTRY_MARK_LOOK)).toBe(true);
  });
});
