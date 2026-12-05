// The field's zoom, the start a ride gives and the crowd's door (the lead's order of Dec 5, 2026, 1:06 PM MT;
// the contract's doors of state.ts, mailed 1:27 PM MT): the rider's rule starts from the contract's
// fieldZoomStart(start, data), the row the ride gave (RunStart.fieldZoomStart, a row of the list
// field_zoom_start_choices), else the setting, else 1.00; and it counts by the contract's crowdInBase.
//  (k) a ride that gives a row rides as a ride under a data whose setting is that row: the same rectangle
//      and the same camera on every tick, to the bit; the data's own start is not read;
//  (l) a ride that gives 1.00 under a data with a closer start is a ride with the rule off, to the bit, and
//      keeps no key;
//  (m) a ride that gives none takes the setting;
//  (n) the count of a tick is the contract's crowdInBase about the centre the last tick showed: a body on
//      the BASE rectangle's very side is counted (the contract's pick: the rectangle is closed).
// No number of the game is typed here (tests/sim/rider/field-zoom-bed.ts; tests/sim/contract/field-zoom-data.ts).
import { describe, expect, it, vi } from 'vitest';
import { STEER_GRID, ZOOM_NONE, crowdInBase, fieldZoomStart, stepSeconds } from '../../../src/sim/contract/index';
import type { Fixture, SimData } from '../../../src/sim/contract/index';
import { exp } from '../../../src/core/math';
import { rider } from '../../../src/sim/rider/index';
import { withFieldZoom } from '../contract/field-zoom-data';
import { TRIED, WINDOWS, dataWith, fixtureOf, lengthOf, offOf, tick, ticks } from './field-zoom-bed';
import type { Tried } from './field-zoom-bed';
import { body } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
/** A row closer than the tried data's own start, and the list a ride may give from: both, and the window itself. */
const closerThan = (t: Tried): number => t.n.start * t.n.start;
const listOf = (t: Tried): number[] => [closerThan(t), t.n.start, ZOOM_NONE];
/** The tried data with the list laid over it. */
const listed = (t: Tried, data: SimData = t.data): SimData => withFieldZoom({ choices: listOf(t) }, data);

function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
}
/** What the camera shows and keeps: the view and the rider's own part. */
const shown = (f: Fixture): unknown => structuredClone({ view: f.state.view, pos: f.state.rider.pos, own: f.state.rider.own });
/** A ride of the rider alone: a turn of the stick every second, a crowd that grows by a body every second. */
function ride(f: Fixture, n: number, each: (f: Fixture) => void): void {
  const second = ticks(1);
  const ways: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  for (let i = 0; i < n; i++) {
    if (i % second === 0) {
      const way = ways[(i / second) % ways.length]!;
      steer(f, way[0], way[1]);
      body(f, f.state.rider.pos.x, f.state.rider.pos.y, { contact: false });
    }
    tick(f);
    each(f);
  }
}

for (const t of TRIED) {
  describe(`the start a ride gives, under ${t.name}`, () => {
    /** Long enough for the clock's floor and the crowd to have moved the value. */
    const RIDE = (f: Fixture): number => ticks(Math.min(t.n.holdS * TWO, lengthOf(f)));

    for (const w of WINDOWS) {
      describe(w.name, () => {
        it('(k) a ride that gives a row of the list rides as a ride under a data whose setting is that row, to the bit; the data\'s own start is not read', () => {
          const row = closerThan(t);
          // The data's setting says the window itself, and another one the tried start: the ride's row stands over both.
          for (const under of [offOf(t), t.data]) {
            const given = fixtureOf(listed(t, under), w, { fieldZoomStart: row });
            const set = fixtureOf(dataWith({ ...t.n, start: row }), w);
            expect(fieldZoomStart(given.state.meta.start, given.ctx.data)).toBe(row);
            expect(given.state.view.zoom).toBe(row);
            expect(shown(given)).toEqual(shown(set));
            const seen: unknown[] = [];
            ride(set, RIDE(set), (f) => seen.push(shown(f)));
            let i = 0;
            let moved = false;
            ride(given, RIDE(given), (f) => {
              expect(shown(f)).toEqual(seen[i]);
              i += 1;
              if (f.state.view.zoom > row) moved = true;
            });
            // The ride asked something: the value left the row within it, and never fell under it.
            expect(moved).toBe(true);
          }
        });

        it('(l) a ride that gives 1.00 under a data with a closer start is a ride with the rule off, to the bit, and keeps no key', () => {
          const given = fixtureOf(listed(t), w, { fieldZoomStart: ZOOM_NONE });
          const off = fixtureOf(offOf(t), w);
          expect(given.state.view.zoom).toBe(ZOOM_NONE);
          expect(shown(given)).toEqual(shown(off));
          const cam = (given.state.rider.own as unknown as { cam: Record<string, unknown> }).cam;
          expect('field' in cam).toBe(false);
          expect('crowd' in cam).toBe(false);
          const seen: unknown[] = [];
          ride(off, RIDE(off), (f) => seen.push(shown(f)));
          let i = 0;
          ride(given, RIDE(given), (f) => {
            expect(shown(f)).toEqual(seen[i]);
            expect(f.state.view.zoom).toBe(ZOOM_NONE);
            i += 1;
          });
          expect('field' in cam).toBe(false);
          expect('crowd' in cam).toBe(false);
        });

        it('(m) a ride that gives none takes the setting, with the list in the data or without it', () => {
          for (const data of [listed(t), t.data]) {
            const f = fixtureOf(data, w);
            expect(f.state.meta.start.fieldZoomStart).toBeUndefined();
            expect(f.state.view.zoom).toBe(t.n.start);
            const cam = (f.state.rider.own as unknown as { cam: { field?: number } }).cam;
            expect(cam.field).toBe(t.n.start);
          }
        });

        it('(n) the count of a tick is the contract\'s crowdInBase about the centre the last tick showed: a body on the BASE rectangle\'s very side is counted', () => {
          const f = fixtureOf(t.data, w);
          const v = f.state.view;
          const cam = (f.state.rider.own as unknown as { cam: { crowd?: number } }).cam;
          // The knight stands: the centre does not move. Bodies on the four sides, and one a little outside each.
          const halfW = v.base.w / TWO;
          const halfH = v.base.h / TWO;
          const out = Number.EPSILON * v.base.w * v.base.w;
          for (const [dx, dy] of [[halfW, 0], [-halfW, 0], [0, halfH], [0, -halfH]] as const) {
            body(f, v.x + dx, v.y + dy, { contact: false });
            body(f, v.x + dx + Math.sign(dx) * out, v.y + dy + Math.sign(dy) * out, { contact: false });
          }
          const count = crowdInBase(f.state, v.x, v.y);
          // The four on the sides are counted, the four outside are not.
          expect(count).toBe(f.state.enemies.length / TWO);
          expect(count).toBeGreaterThan(0);
          tick(f);
          expect(cam.crowd).toBe(count * (1 - exp(-stepSeconds() / t.n.smoothS)));
        });
      });
    }
  });
}
