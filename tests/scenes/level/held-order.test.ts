// A BODY THAT IS HELD IS LAID BY ITS FEET (the mapper's row O1636; the lead's ruling of Dec 5, 2026, 12:21 PM
// MT: "closes as no fault unless his still shows the Giants feet LOWER than the frozen bodies and him under
// them; then it is a fault and yours, red first"; the second eye's stills b1 and b2 of 1:21 PM MT show it: a
// frozen hound whose feet lie higher up the screen than the Giant's is drawn over his chest).
// The cause, read in the code: a regular or an elite in its tell or its strike is laid after every body that
// is in neither, so that its warning is seen over the pack (model.ts, over and winds). The rules stop a held
// body where it stands with its act as it was (src/sim/enemies/index.ts, think: `tick < e.stunUntil`), so a
// body frozen in its tell kept that place over the pack for the whole hold, over a body that stands in front
// of it. A held body warns of nothing: while the rules hold it (Enemy.stunUntil past now) it is laid by its
// feet as any other body, its marks and its ice right after it; when the hold ends its tell is on top again.
// No number of the game is typed: every length is a body's radius, every tick the state's own.
import { describe, expect, it } from 'vitest';
import type { Enemy, EnemyAct, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { STATUS_FROZEN } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test's own limit: a demo state and a list, nothing rides the loop. */
const TEST_MS = 60_000;
/** The acts a body is laid over the pack in. */
const WARNS: readonly EnemyAct['state'][] = ['tell', 'strike'];

interface Bed { state: State; model: SceneModel; giant: Enemy; body: Enemy }

/**
 * The demo state with all but two bodies gone: the Giant in the view's middle, and a plain body that stands
 * higher up the screen than he does by both their radii (its feet over his, as the still has them), in `act`.
 */
function bed(act: EnemyAct['state']): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const giant = state.enemies.find((e) => !e.gone && e.form === 'giant')!;
  const body = state.enemies.find((e) => !e.gone && e.form === 'regular' && e.act !== undefined)!;
  state.enemies = [giant, body];
  state.hazards = [];
  giant.act = undefined;
  giant.pos = { x: state.view.x, y: state.view.y };
  giant.prev = { ...giant.pos };
  body.pos = { x: giant.pos.x, y: giant.pos.y - giant.radius - body.radius };
  body.prev = { ...body.pos };
  body.act = { ...body.act!, state: act, since: state.clock.tick, until: state.clock.tick + state.clock.tick };
  const model = new SceneModel();
  model.tick(state, []);
  return { state, model, giant, body };
}

/** The rules hold the body through this tick, and show it as frozen. */
function hold(b: Bed): void {
  b.body.stunUntil = b.state.clock.tick + 1;
  b.body.shown = [STATUS_FROZEN];
}

const list = (b: Bed): DrawItem[] => copy(b.model.list(b.state, 1));
const placeOf = (items: readonly DrawItem[], e: Enemy): number => items.findIndex((o) => o.kind === 'enemy' && o.id === e.id);

describe('a held body is laid by its feet, not over the pack (O1636)', () => {
  it('RED CONTROL: a body in its tell or its strike that is not held is laid after a body that stands in front of it, as before', () => {
    for (const act of WARNS) {
      const b = bed(act);
      expect(b.body.pos.y).toBeLessThan(b.giant.pos.y);
      expect(b.state.clock.tick).toBeGreaterThanOrEqual(b.body.stunUntil);
      const items = list(b);
      expect(placeOf(items, b.giant)).toBeGreaterThanOrEqual(0);
      expect(placeOf(items, b.body)).toBeGreaterThan(placeOf(items, b.giant));
    }
  }, TEST_MS);

  it('HELD in its tell or its strike: it is laid before the body that stands in front of it, and its ice with it', () => {
    for (const act of WARNS) {
      const b = bed(act);
      hold(b);
      const items = list(b);
      const giant = placeOf(items, b.giant);
      const body = placeOf(items, b.body);
      expect(body).toBeGreaterThanOrEqual(0);
      expect(body).toBeLessThan(giant);
      const ice = items.findIndex((o) => o.kind === 'status' && o.id === b.body.id && o.look === STATUS_FROZEN);
      expect(ice).toBeGreaterThan(body);
      expect(ice).toBeLessThan(giant);
    }
  }, TEST_MS);

  it('THE HOLD ENDS with the tell still on: the body is laid over the pack again', () => {
    const b = bed(WARNS[0]!);
    hold(b);
    expect(placeOf(list(b), b.body)).toBeLessThan(placeOf(list(b), b.giant));
    b.state.clock.tick = b.body.stunUntil;
    b.body.shown = [];
    b.model.tick(b.state, []);
    const items = list(b);
    expect(placeOf(items, b.body)).toBeGreaterThan(placeOf(items, b.giant));
  }, TEST_MS);

  it('a held body that stands in front is still laid after: the hold moves no body over or under by itself', () => {
    const b = bed(WARNS[0]!);
    hold(b);
    b.body.pos = { x: b.giant.pos.x, y: b.giant.pos.y + b.giant.radius + b.body.radius };
    b.body.prev = { ...b.body.pos };
    b.model.tick(b.state, []);
    const items = list(b);
    expect(placeOf(items, b.body)).toBeGreaterThan(placeOf(items, b.giant));
  }, TEST_MS);
});
