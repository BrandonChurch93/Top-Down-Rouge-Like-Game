// The ring is drawn at the shown spot (the lead's order of Dec 3, 2026, 4:38 AM MT;
// kit/addenda/007-a-ring-and-the-solids.md, rule 6: "neither the faint ring nor the picture moves by a step
// in one frame"; Decision 137, kit/PROGRESS.md l.478: "the scene's ring, faint and locked, and the camera's
// aim read it and nothing else"). The arena's item, faint and locked alike, stands on the fight's own field
// `ringShown` where it stands, else on the same name in the fight's bag, else on the rules' ring, between two
// ticks as every body is.
// The first tests lay states of their own; the last runs the real boss and the real rider through a warning
// in which the would-be spot jumps at a prop. Every number is read from the data; a place is the test's own.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { RING_SLIDES_OFF_PROPS } from '../../../src/sim/boss/index';
import { solidCircle } from '../../../src/sim/contract/index';
import type { Solid, Vec } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, arenaBandL, arenaWarningShare } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ALPHA } from '../../../src/scenes/level/standin-style';
import { rowOf } from '../../../src/scenes/level/table';
import { NEAR, bossFixture, own, rideTo, tick, warn } from '../../sim/boss/helpers';
import type { BossFixture } from '../../sim/boss/helpers';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** The last test's own limit: it steps the real boss and the real rider through a warning and a lock. */
const RIDES_MS = 240_000;
const ALPHAS = [0, 0.25, 0.5, 1];
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

function arenaOf(model: SceneModel, state: Parameters<SceneModel['list']>[0], alpha: number): DrawItem {
  const found = copy(model.list(state, alpha)).filter((it) => it.kind === 'arena');
  expect(found.length).toBe(1);
  return found[0]!;
}

/** The demo's fight set to a warning, its ring at the knight. */
function warned(name: (typeof PHASE_1_WINDOWS)[number]) {
  const dev = demoScene(aspectOf(name));
  const state = dev.state;
  const fight = state.boss;
  if (!fight || !fight.ring) throw new Error('the demo state holds no fight with a ring');
  const r = settingNumber('boss_arena_radius_L');
  fight.stage = 'warning';
  fight.warningUntil = state.clock.tick + Math.round(settingNumber('boss_warning_s') * settingNumber('sim_step_hz'));
  fight.ring = { x: state.rider.pos.x, y: state.rider.pos.y, r, locked: false };
  return { state, fight, r };
}

describe('the ring is drawn at the shown spot', () => {
  it('reads the fight\'s own field first, then the fight\'s bag, then the rules\' ring', () => {
    const { state, fight, r } = warned(PHASE_1_WINDOWS[0]);
    const knight = state.rider.pos;
    // Three places of the test's own, each off the knight by another share of the ring's radius.
    const [ring, bag, field] = [1, 2, 3].map((n) => ({ x: knight.x + r / (n + 1), y: knight.y - r / (n + 2) })) as [Vec, Vec, Vec];
    fight.ring = { ...ring, r, locked: false };
    const at = (): Vec => { const it = arenaOf(new SceneModel(), state, 0); return { x: it.x, y: it.y }; };
    expect(at()).toEqual(ring);
    fight.own = { ...fight.own, ringShown: { ...bag } };
    expect(at()).toEqual(bag);
    fight.ringShown = { ...field };
    expect(at()).toEqual(field);
    // A bag of another form is not read: the ring stands.
    delete fight.ringShown;
    fight.own = { ...fight.own, ringShown: 'none' };
    expect(at()).toEqual(ring);
  });

  it('lies between two ticks as every body does, faint through the warning, and nothing steps at the lock or at the death', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, fight, r } = warned(name);
      const knight = state.rider.pos;
      // The shown spots of four ticks on end; the rules' ring stands elsewhere, on the knight.
      const spots = [4, 3, 2, 1].map((n) => ({ x: knight.x + r / (n + 1), y: knight.y - r / (n + 2) }));
      const model = new SceneModel();
      let before: Vec | null = null;
      for (const spot of spots) {
        fight.own = { ...fight.own, ringShown: { ...spot } };
        model.tick(state, []);
        for (const alpha of ALPHAS) {
          const it = arenaOf(model, state, alpha);
          // The first tick has nothing before it; from the second the ring lies between the two spots.
          const from = before ?? spot;
          expect(it.x).toBeCloseTo(lerp(from.x, spot.x, alpha), 12);
          expect(it.y).toBeCloseTo(lerp(from.y, spot.y, alpha), 12);
          expect({ size: it.size, form: it.form, set: it.flags & FLAG.set }).toEqual({ size: r, form: 'warning', set: 0 });
          expect(Math.hypot(it.x - knight.x, it.y - knight.y)).toBeGreaterThan(0);
          // Faint: the band alone at the plan's share of its strength, and no wall, on the same spot.
          const { sink, parts } = recorder();
          rowOf('arena').parts(it, sink);
          expect(parts.map((p) => p.shape)).toEqual(['annulus']);
          expect(parts[0]).toMatchObject({ x: it.x, y: it.y, sx: r + arenaBandL() });
          expect(parts[0]!.alpha).toBeCloseTo(ALPHA.arenaBand * arenaWarningShare(), 9);
        }
        // A list for a state the scene was not ticked with is looked at as it stands: the spot itself.
        state.clock.tick++;
        expect(arenaOf(model, state, 0.5)).toMatchObject(spot);
        before = spot;
      }
      // The lock: the wall locks elsewhere (the would-be spot of that tick), and the shown spot has not closed
      // on it. The drawn ring goes on from where it was drawn: it starts the tick on the last spot.
      const last = spots[spots.length - 1]!;
      const centre = { x: knight.x - r / 2, y: knight.y + r / 2 };
      const half = { x: (last.x + centre.x) / 2, y: (last.y + centre.y) / 2 };
      state.clock.tick = fight.warningUntil;
      fight.stage = 'fight';
      fight.ring = { ...centre, r, locked: true };
      fight.own = { ...fight.own, ringShown: { ...half } };
      // The tick before the lock's was drawn by the scene: the ticks follow each other.
      const again = new SceneModel();
      state.clock.tick--;
      fight.stage = 'warning';
      fight.ring = { x: knight.x, y: knight.y, r, locked: false };
      fight.own = { ...fight.own, ringShown: { ...last } };
      again.tick(state, []);
      state.clock.tick++;
      fight.stage = 'fight';
      fight.ring = { ...centre, r, locked: true };
      fight.own = { ...fight.own, ringShown: { ...half } };
      again.tick(state, []);
      const atLock = arenaOf(again, state, 0);
      expect({ x: atLock.x, y: atLock.y }).toEqual(last);
      expect(arenaOf(again, state, 1)).toMatchObject({ ...half, form: 'fight' });
      expect(arenaOf(again, state, 1).flags & FLAG.set).toBe(FLAG.set);
      // The boss dies before the shown spot has closed on the locked centre: the band stays where the ring
      // was last drawn, and not on the locked centre.
      state.clock.tick++;
      fight.stage = 'dead';
      again.tick(state, [{ type: 'bossKilled', tick: state.clock.tick, fight: fight.fight } as Parameters<SceneModel['tick']>[1][number]]);
      const dead = arenaOf(again, state, 0);
      expect(dead).toMatchObject({ ...half, form: 'dead' });
    }
  });

  const medium = (f: BossFixture, c: Vec): Solid => ({ id: 1, class: 'medium', shape: solidCircle(c.x, c.y, f.data.number('prop_medium_radius_L')) });
  it.runIf(RING_SLIDES_OFF_PROPS)('in a warning in which the would-be spot jumps at a prop, the drawn ring moves between two ticks by no more than the knight\'s own move and the glide\'s step, lies on the boss\'s shown spot on every tick, and does not step at the lock', () => {
    for (const late of [false, true]) {
      const f = bossFixture({ rider: true });
      const r = f.data.number('boss_arena_radius_L');
      const keep = f.data.number('boss_arena_slide_keep_inside_L');
      const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
      // The glide's step of Decision 137 (the lead's pick of Dec 3, 2026, 1:30 AM MT; src/sim/boss/index.ts, glideRing).
      const glide = (f.data.number('knight_ride_speed_L_s') * (r - keep)) / keep / f.data.stepHz;
      const last = f.ctx.ticks(f.data.number('boss_warning_s'));
      warn(f, 0);
      const model = new SceneModel();
      model.tick(f.state, []);
      const jumpAt = late ? last - 1 : Math.floor(last / 3);
      let jumped = 0;
      let offTheKnight = 0;
      let locks = 0;
      let drawnBefore = arenaOf(model, f.state, 1);
      for (let i = 1; i <= last * 2; i++) {
        if (i === jumpAt) {
          // The prop comes to stand at the wall as he rides: the would-be spot jumps on this tick.
          const p = f.state.rider.pos;
          f.state.field.solids = [medium(f, { x: p.x + r, y: p.y })];
        }
        const knightBefore = { ...f.state.rider.pos };
        const ringBefore = { x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y };
        const lockedBefore = f.state.boss!.ring!.locked;
        // One tick as the game steps it: the clock, the rider's step with his camera (he rides a stride
        // down the screen), then the boss's.
        rideTo(f, { x: knightBefore.x, y: knightBefore.y + stride });
        rider.move(f.state, f.ctx);
        tick(f);
        model.tick(f.state, []);
        const knight = f.state.rider.pos;
        const ring = f.state.boss!.ring!;
        if (!lockedBefore && away({ x: ring.x - knight.x, y: ring.y - knight.y }, { x: ringBefore.x - knightBefore.x, y: ringBefore.y - knightBefore.y }) > glide) jumped += 1;
        if (!lockedBefore && ring.locked) locks += 1;
        const drawn = arenaOf(model, f.state, 1);
        // On the shown spot of the tick, to the last bit. Where the camera aims is the rider's part's own to
        // hold and no clause of this test (the lead's ruling of Dec 6, 2026, 11:22 PM MT: "drop the line that
        // holds the drawn ring on the camera's aim, whole; the ring stays held on the boss's ringShown at
        // every tick"; the rider field builder's camera cure ac9ae0c7 eases the aim over the warning and the
        // slide after the lock).
        expect({ x: drawn.x, y: drawn.y }).toEqual({ ...own(f).ringShown });
        // No step: against the tick before, the knight's own move and the glide's step at the most; after
        // the lock the glide's step alone.
        const knightMoved = lockedBefore ? 0 : away(knight, knightBefore);
        expect(away(drawn, drawnBefore)).toBeLessThanOrEqual(knightMoved + glide + NEAR);
        // Between the two ticks the pictures run from the one spot to the other with no step of their own.
        const first = arenaOf(model, f.state, 0);
        expect({ x: first.x, y: first.y }).toEqual({ x: drawnBefore.x, y: drawnBefore.y });
        const mid = arenaOf(model, f.state, 0.5);
        expect(mid.x).toBeCloseTo((drawnBefore.x + drawn.x) / 2, 12);
        expect(mid.y).toBeCloseTo((drawnBefore.y + drawn.y) / 2, 12);
        if (away(drawn, ring.locked ? ring : knight) > NEAR) offTheKnight += 1;
        drawnBefore = drawn;
      }
      // The run held what it is for: the would-be spot jumped, the drawn ring stood off it and glided, and
      // the ring locked once.
      expect(jumped).toBeGreaterThan(0);
      expect(offTheKnight).toBeGreaterThan(0);
      expect(locks).toBe(1);
      // At rest in the end: the drawn ring is the wall.
      expect({ x: drawnBefore.x, y: drawnBefore.y }).toEqual({ x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y });
    }
  }, RIDES_MS);
});
