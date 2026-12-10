// THE WAR BANNER'S OUTLINE HAS A LOOK OF ITS OWN (kit/REQUESTS.md R129; the mapper's row O1315; the lead's
// ruling of Dec 4, 2026, 9:58 PM MT, quoted in src/world/effects/banner.ts, RULED 8: "the scene lists a hazard
// whose own.hand is banner.outline with a look of its own under all hazard fills ... the scene says the
// octagon from the lands rule as the data names it").
// Before this the outline was listed under the look `neutral` (kinds.ts, WARNING_NEUTRAL) and the effects'
// painter's line for the look `rally` answered nothing in the game.
// The state is the scene's demo state with hazards put on it by hand; every length is the test's own, in the
// knight's radii, and no number of the game is typed.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { addHazard, buildData, ticksOf } from '../../../src/sim/contract/index';
import type { Hazard, LevelId, Shape, State } from '../../../src/sim/contract/index';
import { FORMATION_CARRIERS } from '../../../src/sim/enemies/formation';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { WARNING_LOOKS, WARNING_NEUTRAL, hazardLook, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { landCodeOf } from '../../../src/scenes/level/lands';
import { SceneModel } from '../../../src/scenes/level/model';
import { RALLY_HAND, RALLY_ROUND, isRallyOutline, rallyShapeOf } from '../../../src/scenes/level/rally-outline';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { RALLY_LOOK, RALLY_OCTAGON } from '../../../src/world/effects/banner';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test that reads the data of every land. */
const DATA_LIMIT_MS = 60_000;

const R = riderRadius();
const SPAN = ticksOf(LIFE_S.number);
const data = buildData();
/** The lands by their number, each with the id of its first level. */
const LANDS: { code: string; level: LevelId }[] = data.tables.levels.map((land) => ({ code: landCodeOf(land.number), level: `LA${land.number}.${land.levels[0]!.level}` as LevelId }));

let painted = false;
/** A painter for the outline's look, as the effects' pack lays one (src/world/effects/index.ts: every form). */
function paint(): void {
  register('warning', RALLY_LOOK, ANY, () => undefined);
  painted = true;
}
afterEach(() => {
  if (painted) unregister('warning', RALLY_LOOK, ANY);
  painted = false;
});

interface Bed { state: State; model: SceneModel; x: number; y: number }
function bed(level?: LevelId): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  if (level !== undefined) state.meta.start.level = level;
  state.hazards = [];
  return { state, model: new SceneModel(), x: state.rider.pos.x, y: state.rider.pos.y };
}
function lay(b: Bed, shape: Shape, more: Partial<Hazard> = {}): Hazard {
  const tick = b.state.clock.tick;
  return addHazard(b.state, { ownerId: -1, owner: 'enemies', attack: 'a test', class: 'Hit', phase: 'tell', shape, liveAt: tick + SPAN, endAt: tick + SPAN, once: true, own: {}, ...more });
}
/** The outline as the rules lay it (src/sim/enemies/banner.ts: raw 0, the effect `none`, the hand's word). */
const outline = (b: Bed, more: Partial<Hazard> = {}): Hazard =>
  lay(b, { kind: 'circle', x: b.x + R * 2, y: b.y - R, r: R * 5 }, { raw: 0, effect: 'none', own: { hand: RALLY_HAND, effect: 'none' }, ...more });
function listOf(b: Bed, alpha = 0): DrawItem[] {
  b.model.tick(b.state, []);
  return copy(b.model.list(b.state, alpha));
}
const marksOf = (list: readonly DrawItem[], h: Hazard): DrawItem[] => list.filter((it) => it.id === h.id && it.line !== true && it.edges !== true && (it.kind === 'hazard' || it.kind === 'warning'));

describe('the War Banner\'s outline: a look of its own (R129)', () => {
  it('the hand\'s word is the rules\' own, and the two words of the item are the painter\'s', () => {
    // The rules' file does not export its word: it is read there.
    const rules = readFileSync('src/sim/enemies/banner.ts', 'utf8');
    expect(rules).toContain(`'${RALLY_HAND}'`);
    expect(rules).toMatch(/own: \{ hand: OUTLINE\b/);
    // The look is no look of the marks' painter's list (tests/world/marks/looks.test.ts holds that list equal
    // to his cases), and it is not the neutral one.
    expect(WARNING_LOOKS).not.toContain(RALLY_LOOK);
    expect(RALLY_LOOK).not.toBe(WARNING_NEUTRAL);
    expect(RALLY_OCTAGON).not.toBe(RALLY_ROUND);
  });

  it('the octagon is the word on the land whose rule the data names the formation\'s, and on that land alone', () => {
    const shapes = LANDS.map((l) => rallyShapeOf(l.code));
    expect(shapes.filter((s) => s === RALLY_OCTAGON).length).toBe(1);
    for (const [i, l] of LANDS.entries()) {
      const named = data.tables.rosters.find((r) => landCodeOf(r.number) === l.code)!;
      // The land of the rule, read another way than the scene reads it: as the rules ask it
      // (src/sim/enemies/ruleland.ts, onRuleLand), the land whose roster holds one of the rule's bodies.
      const names: readonly string[] = Object.values(FORMATION_CARRIERS);
      const carriers = named.bodies.filter((body) => names.includes(body.name)).length;
      expect(shapes[i] === RALLY_OCTAGON, l.code).toBe(carriers > 0);
    }
    expect(rallyShapeOf('no land')).toBe(RALLY_ROUND);
  }, DATA_LIMIT_MS);

  it('lists the outline under its own look where a painter answers it: the circle\'s place and size, the phase, the tell\'s share, the shape by the land', () => {
    paint();
    for (const l of LANDS) {
      for (const phase of ['tell', 'live'] as const) {
        const b = bed(l.level);
        const h = outline(b, { phase });
        expect(isRallyOutline(h)).toBe(true);
        const items = marksOf(listOf(b), h);
        expect(items.map((it) => [it.kind, it.look, it.shape, it.form]), `${l.code} ${phase}`).toEqual([['warning', RALLY_LOOK, rallyShapeOf(l.code), phase]]);
        const it0 = items[0]!;
        const s = h.shape as Extract<Shape, { kind: 'circle' }>;
        expect([it0.x, it0.y, it0.size]).toEqual([s.x, s.y, s.r]);
        expect(it0.liveAt).toBe(h.liveAt);
        expect(it0.t).toBe(phase === 'live' ? 1 : 0);
      }
    }
  }, DATA_LIMIT_MS);

  it('the tell\'s share runs on the outline as on any mark', () => {
    paint();
    const b = bed();
    const h = outline(b);
    const first = marksOf(listOf(b), h)[0]!.t;
    b.state.clock.tick += Math.floor(SPAN / 2);
    const later = marksOf(listOf(b), h)[0]!.t;
    expect(first).toBe(0);
    expect(later).toBeGreaterThan(first);
    expect(later).toBeLessThan(1);
  });

  it('lies under every danger mark, laid before or after it', () => {
    paint();
    const b = bed();
    const before = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R * 3 }, { raw: b.state.rider.maxHp });
    const h = outline(b);
    const after = lay(b, { kind: 'circle', x: b.x + R, y: b.y, r: R * 3 }, { raw: b.state.rider.maxHp });
    const list = listOf(b);
    const at = (x: Hazard): number => list.findIndex((it) => it.id === x.id && (it.kind === 'hazard' || it.kind === 'warning'));
    expect(list[at(h)]!.look).toBe(RALLY_LOOK);
    for (const d of [before, after]) {
      expect(list[at(d)]!.look).toBe(hazardLook('circle', 'Hit'));
      expect(at(h)).toBeLessThan(at(d));
    }
  });

  it('keeps the look `neutral` where no painter answers the outline, and on every other hazard with an effect', () => {
    // No painter: as before (the scene has no stand-in of the outline's own).
    const bare = bed();
    const h0 = outline(bare);
    expect(marksOf(listOf(bare), h0).map((it) => [it.kind, it.look, it.shape])).toEqual([['warning', WARNING_NEUTRAL, 'circle']]);
    // A painter: the outline alone moves.
    paint();
    const b = bed();
    const noHand = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R * 4 }, { raw: 0, effect: 'none' });
    const otherHand = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R * 4 }, { raw: 0, effect: 'none', own: { hand: `${RALLY_HAND}.not` } });
    const ring = lay(b, { kind: 'ring', x: b.x, y: b.y, rInner: R * 3, rOuter: R * 4 }, { raw: 0, effect: 'none', own: { hand: RALLY_HAND } });
    const danger = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R * 4 }, { raw: b.state.rider.maxHp, own: { hand: RALLY_HAND } });
    const list = listOf(b);
    for (const h of [noHand, otherHand, ring]) expect(marksOf(list, h).map((it) => [it.kind, it.look]), JSON.stringify(h.own)).toEqual([['warning', WARNING_NEUTRAL]]);
    // A mark that hurts is danger's, whatever its bag says.
    expect(marksOf(list, danger).map((it) => [it.kind, it.look])).toEqual([['hazard', hazardLook('circle', 'Hit')]]);
  });
});
