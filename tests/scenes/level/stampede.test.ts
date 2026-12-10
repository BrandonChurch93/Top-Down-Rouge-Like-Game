// The Skylord's Stampede lanes in the picture, on the role's own fixture (tests/sim/boss/role-helpers.ts,
// the boss roles' builder's; read here, not changed). The lead's ruling of Dec 3, 2026, 8:16 AM MT: for the
// kind `stampede` as for `lane`, the lane and its way are Hazard.mark.shape; what hurts is Hazard.shape, a
// shape that travels with the herd, and the way of the flight is never read from it; the back is its middle
// along the mark's way less its radius; the ground is kept from the back to the far end. A preview stands
// whole while its key is there and through its own tell, and clears only behind its own dive. A lane that
// carries no mark (the Swoop's and the cross's first, until the boss roles' builder writes it) is drawn as
// before the mark, from the shape that hurts. No number of the game is typed: every place is the state's.
import { describe, expect, it } from 'vitest';
import type { Hazard } from '../../../src/sim/contract/index';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { laneOf } from '../../../src/scenes/level/footprint';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { hazardById, roleFixture, until } from '../../sim/boss/role-helpers';
import type { RoleFixture } from '../../sim/boss/role-helpers';
import { backOf, expectKept } from './lane-read';
import { modelLessEdges } from './less-edges';
import { copy } from './run';

type F = RoleFixture<SkylordKit>;

/**
 * A rounding of the sum, in L (the lead's ruling of Dec 3, 2026, 6:12 PM MT: "a hair at that one line ... a
 * rounding of the sum, no greater than 1e-9 L; the herd's back still never goes back by more than that"). A
 * bound of the arithmetic, far under any size of the game; no setting.
 */
const ROUNDING_L = 1e-9;

/** The hazard's ground mark in the picture of this tick, or undefined; and that it is no shot. */
function markOf(f: F, model: SceneModel, h: Hazard): DrawItem | undefined {
  const all = copy(model.list(f.state, 0)).filter((it) => it.id === h.id && (it.kind === 'hazard' || it.kind === 'shot' || it.kind === 'warning'));
  expect(all.length, `hazard ${h.id}, tick ${f.state.clock.tick}`).toBeLessThanOrEqual(1);
  if (all[0]) expect(all[0].kind).toBe('hazard');
  return all[0];
}
/** Walk the fixture, the scene shown every tick, until a thing holds. */
function walk(f: F, model: SceneModel, holds: () => boolean, what: string): void {
  until(f, () => { model.tick(f.state, []); return holds(); }, what);
}

/**
 * The limit of a test of this file, in milliseconds: each rides the real rules on a fixture (the lead's rule 1
 * of Dec 4, 2026, 1:22 AM MT: a test that rides the real rules names its limit). A named number of its own.
 */
const RIDE_MS = 240_000;

describe('the Skylord\'s Stampede lanes in the picture, on the role\'s fixture', () => {
  it('the cross\'s second lane: whole as a preview and through its own tell, then kept from the herd\'s back to its far end', () => {
    // The stronger form: its loop holds the Swoop and the Cross Swoop both (game-plan/ENEMIES-bosses.md l.462).
    const f = roleFixture(skylord, 'Skylord', true);
    const own = () => skylordOwn(f.fight);
    const model = modelLessEdges();
    walk(f, model, () => own().phase === 'tell' && own().attack === 'cross' && own().preview >= 0, 'the tell of a Cross Swoop');
    const second = hazardById(f, own().preview);
    expect(second.mark).toMatchObject({ kind: 'stampede', preview: true });
    const lane = laneOf(second.mark!.shape)!;
    const len = Math.hypot(lane.x1 - lane.x0, lane.y1 - lane.y0);
    expect(len).toBeGreaterThan(0);
    const whole = { kind: 'hazard', mark: 'stampede', x: lane.x0, y: lane.y0, x2: lane.x1, y2: lane.y1, size: lane.r };
    const seen = { preview: 0, tell: 0, live: 0, cut: 0 };
    let shareBefore = 0;
    let startBefore = 0;
    walk(f, model, () => {
      if (second.phase === 'spent') return true;
      const got = markOf(f, model, second)!;
      const where = `tick ${f.state.clock.tick}`;
      if (second.mark!.preview === true) {
        // A preview: the whole lane at the first moment of its tell, while the first dive is told and flown.
        expect(second.phase, where).toBe('tell');
        expect(got, where).toMatchObject({ ...whole, form: 'tell', t: 0 });
        seen.preview++;
      } else if (second.phase === 'tell') {
        // Its own tell: whole, and its share only grows.
        expect(got, where).toMatchObject({ ...whole, form: 'tell' });
        expect(got.t, where).toBeGreaterThanOrEqual(shareBefore);
        // The share is counted from the tick its maker wrote (Hazard.tellAt: the first dive's end), not from
        // the tick the scene first saw the lane, when it was made as a preview.
        expect(second.tellAt, where).toBeDefined();
        expect(got.t, where).toBeCloseTo((f.state.clock.tick - second.tellAt!) / (second.liveAt - second.tellAt!));
        shareBefore = got.t;
        seen.tell++;
      } else {
        // Its dive: the ground from the herd's back to the far end; the far end, the width and the kind stand.
        expect(got, where).toMatchObject({ kind: 'hazard', mark: 'stampede', form: 'live' });
        // The kept part lies on the lane's own line, round or square as the lane is (lane-read.ts), and never
        // grows back. The herd's leading band is cut at the lane's start (the lead's ruling of Dec 3, 2026,
        // 5:25 PM MT), so on the dive's first ticks its back STANDS at the lane's start, and its place there
        // is a sum through a turned lane: 0 on one tick, 1.1e-16 on another (the boss roles' builder,
        // MEASURED on agent/boss-2 c889fb69, tick 1073). That rounding is no growing back; by more than it
        // the herd's back never goes back.
        const start = expectKept(got, lane, backOf(lane, second), where);
        expect(start, where).toBeGreaterThanOrEqual(startBefore - ROUNDING_L);
        startBefore = start;
        if (start > ROUNDING_L) seen.cut++;
        seen.live++;
      }
      return false;
    }, 'the second lane is spent');
    // Each of the three was seen, the tell ran, and the dive cleared ground behind it.
    expect(seen.preview).toBeGreaterThan(0);
    expect(seen.tell).toBeGreaterThan(0);
    expect(shareBefore).toBeGreaterThan(0);
    expect(seen.live).toBeGreaterThan(0);
    expect(seen.cut).toBeGreaterThan(0);
    expect(startBefore).toBeGreaterThan(len / 2);
  }, RIDE_MS);

  it('a Stampede lane with no mark (the Swoop\'s, the cross\'s first) is drawn from what hurts, as before the mark; with one, by the same rule', () => {
    // The stronger form: its loop holds the Swoop and the Cross Swoop both (game-plan/ENEMIES-bosses.md l.462).
    const f = roleFixture(skylord, 'Skylord', true);
    const own = () => skylordOwn(f.fight);
    const model = modelLessEdges();
    for (const attack of ['swoop', 'cross']) {
      walk(f, model, () => own().phase === 'tell' && own().attack === attack, `the tell of ${attack}`);
      const first = hazardById(f, own().hazard);
      const told = laneOf(first.mark ? first.mark.shape : first.shape)!;
      let live = 0;
      walk(f, model, () => {
        if (first.phase === 'spent') return true;
        const got = markOf(f, model, first)!;
        const where = `${attack}, tick ${f.state.clock.tick}`;
        if (first.phase === 'tell') {
          expect(got, where).toMatchObject({ kind: 'hazard', form: 'tell', x: told.x0, y: told.y0, x2: told.x1, y2: told.y1, size: told.r });
        } else if (first.mark) {
          // With the mark (the boss roles' builder's rev): kept from the herd's back to the far end.
          expect(got, where).toMatchObject({ mark: 'stampede', form: 'live' });
          expectKept(got, told, backOf(told, first), where);
          live++;
        } else {
          // With none: the shape that hurts in this tick, and no kind said.
          const hurt = laneOf(first.shape)!;
          expect(got, where).toMatchObject({ form: 'live', x: hurt.x0, y: hurt.y0, x2: hurt.x1, y2: hurt.y1, size: hurt.r });
          expect(got.mark, where).toBeUndefined();
          live++;
        }
        return false;
      }, `the first lane of ${attack} is spent`);
      expect(live, attack).toBeGreaterThan(0);
    }
  }, RIDE_MS);
});
