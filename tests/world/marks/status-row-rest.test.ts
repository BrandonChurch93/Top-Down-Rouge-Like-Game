// WHERE A BODY'S ROW OF STATUS MARKS STANDS AS IT WALKS (src/world/marks/status.ts, statusRowFootOver).
// THE FAULT IT CURES, read back from the drawn pictures of a film of a plain hound walking with a mark on
// (dev/status-film.py, MARKS 128; a probe's figure, STATED): the row's foot stood on the box of the pictures
// laid for the body IN THAT STEP (statusRowFoot, WorldSink.laidBox), and that box's top rises and sinks with
// every stride: the mark hopped over the foe, by code and from its picture alike.
// THE LAW, the lead's of the health mark (Dec 6, 2026, 12:57 AM MT, point 3, in work/lead/ledger-dec5-e.txt
// l.105 and kit/PROGRESS.md, Decision 295: "the bar sits a few pixels over the top of his drawn body at every
// view"; that the mark does not bob with a stride is the scene's own wording of what it built on it, at
// src/scenes/level/model.ts, healthLift), taken for the row (PICK: no line of the plan places the row but
// game-plan/GAME-PLAN-systems.md l.182, "Icons sit in a short row above the enemy"): the row's foot stands
// its own gap over ONE top of the body, the highest he is drawn as he walks and as he stands, the same in
// every step. Who knows that top is the scene (its restTopOf); the module is handed it.
import { describe, expect, it, vi } from 'vitest';
import { STATUS_MARK, statusRowFoot, statusRowFootOver } from '../../../src/world/marks/status';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 5000;
/** The test's own, no number of the game: a body's place and radius, a mark's size, its rest top over its place, and the tops of its pictures over a stride (all in L). */
const BODY = { y: 3, radius: 0.5, size: 0.4, rest: 0.9, stride: [0.9, 0.86, 0.81, 0.84, 0.9] } as const;

describe('the row of status marks over a walking body', () => {
  it('stands its own gap over the one top it is handed, whatever the pictures of a step reach', () => {
    const foot = statusRowFootOver(BODY.y, BODY.rest, BODY.size);
    expect(foot).toBeCloseTo(BODY.y - BODY.rest - BODY.size * STATUS_MARK.gap, 12);
    // It asks nothing of a sink: one top in, one foot out, in every step of the stride.
    expect(statusRowFootOver.length).toBe(3);
    expect(new Set(BODY.stride.map(() => statusRowFootOver(BODY.y, BODY.rest, BODY.size))).size).toBe(1);
  }, LIMIT_MS);

  it('moves with the body and with nothing else', () => {
    const one = statusRowFootOver(BODY.y, BODY.rest, BODY.size);
    const two = statusRowFootOver(BODY.y + 1, BODY.rest, BODY.size);
    expect(two - one).toBeCloseTo(1, 12);
  }, LIMIT_MS);

  it('stands over the body\'s place by the gap alone where no top is known (none, 0 or no number)', () => {
    for (const top of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(statusRowFootOver(BODY.y, top, BODY.size)).toBeCloseTo(BODY.y - BODY.size * STATUS_MARK.gap, 12);
    }
  }, LIMIT_MS);

  it('is not the foot over the box of a step, which rises and sinks with the stride (the fault, as statusRowFoot stands)', () => {
    const feet = BODY.stride.map((top) => statusRowFoot({ laidBox: () => ({ x0: -1, y0: BODY.y - top, x1: 1, y1: BODY.y }) }, 1, BODY.y, BODY.radius, BODY.size));
    const wander = Math.max(...feet) - Math.min(...feet);
    expect(wander).toBeCloseTo(Math.max(...BODY.stride) - Math.min(...BODY.stride), 12);
    expect(wander).toBeGreaterThan(0);
    // At the stride's highest picture the two are one foot: the rest way is never under a picture of the walk.
    expect(Math.min(...feet)).toBeCloseTo(statusRowFootOver(BODY.y, BODY.rest, BODY.size), 12);
  }, LIMIT_MS);
});
