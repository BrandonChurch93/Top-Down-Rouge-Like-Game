// The field's zoom, what is kept (kit/addenda/031, rule 12: at 1.00 "the field value is 1.00 from the first
// tick, the zoom is `ZOOM_NONE`, no hash moves"; kit/addenda/033, rule 2: "what the rule kept (the value and
// the crowd's smoothed count) goes, as it goes today when the value reaches 1.00"), where the value comes to
// 1.00 in the field, by a crowd, after the filter has kept a count for some ticks:
//   while the value is under 1.00 the camera's part holds both keys of the rule, the value and the smoothed
//   count; on the tick the value is 1.00, and on every tick after, it holds neither.
// The sweep of Dec 9, 2026 (change Z28: at 1.00 the smoothed count left in the camera's part) stood green on
// every fast test of the field's zoom: tests/sim/rider/field-zoom.test.ts, (j), comes to 1.00 on its first
// tick, before a count was ever kept, and the ring's end of the close view is asked of its own key
// (tests/sim/rider/field-zoom-first-ring.test.ts, (2)).
// No number of the game is typed here (tests/sim/rider/field-zoom-bed.ts).
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, stepSeconds } from '../../../src/sim/contract/index';
import type { Fixture } from '../../../src/sim/contract/index';
import { TRIED, WINDOWS, dataWith, fixtureOf, lengthOf, tick, ticks } from './field-zoom-bed';
import { body } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const EASE_S = settingNumber('boss_camera_ease_s');
const camOf = (f: Fixture): Record<string, unknown> => (f.state.rider.own as unknown as { cam: Record<string, unknown> }).cam;

for (const t of TRIED) {
  describe(`what the field's zoom keeps under ${t.name}`, () => {
    for (const w of WINDOWS) {
      it(`${w.name}: both keys while the value is under 1.00, neither from the tick a crowd brings it to 1.00`, () => {
        // The clock's floor never rises in the level (the hold is longer than it) and a tick may take the
        // whole way, so the value is the crowd's ask alone; the filter is the data's own. Twice the high
        // count stands about the knight: the smoothed count passes the high count before one time of the
        // filter is over, and not on the first tick.
        const length = lengthOf(fixtureOf(t.data, w));
        const f = fixtureOf(dataWith({ ...t.n, holdS: length * TWO, ratePerS: 1 / stepSeconds() }), w);
        for (let i = 0; i < t.n.crowdHi * TWO; i++) body(f, f.state.rider.pos.x, f.state.rider.pos.y, { contact: false });
        let under = 0;
        const most = ticks(t.n.smoothS);
        for (let i = 0; i < most && f.state.view.zoom < ZOOM_NONE; i++) {
          tick(f);
          if (!(f.state.view.zoom < ZOOM_NONE)) break;
          under += 1;
          expect(camOf(f)['field']).toBe(f.state.view.zoom);
          expect(typeof camOf(f)['crowd']).toBe('number');
        }
        // The count was kept for more than a tick: the test asks something.
        expect(under).toBeGreaterThan(1);
        expect(f.state.view.zoom).toBe(ZOOM_NONE);
        for (let i = 0; i <= ticks(EASE_S); i++) {
          expect('field' in camOf(f)).toBe(false);
          expect('crowd' in camOf(f)).toBe(false);
          tick(f);
          expect(f.state.view.zoom).toBe(ZOOM_NONE);
        }
      });
    }
  });
}
