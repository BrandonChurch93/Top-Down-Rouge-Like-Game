// The props of a lord's fight in the picture (the lead's order of Dec 3, 2026, 4:05 PM MT, BUILD-32B: "Draw
// the props of lordView in your next rev"; src/scenes/level/lord-props.ts). The scene reads them through the
// lords' own reader and never the fight's bag (the mapper's O773: `lordProps(fight)` of the lords, which
// takes the fight alone and builds nothing), so that reader is stood in here: `lordProps` of the lords'
// module answers with the props this test hands it, and counts its calls; `lordView` and the contract's
// `buildData` are counted too, for the scene builds neither now; every other name is its module's own. The state is the scene's demo state, its fight given a lord's role; every length is the
// test's own, in the knight's radii, and no number of the game is typed.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { addHazard, enemyById, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, Shape, State } from '../../../src/sim/contract/index';
import type { LordProp } from '../../../src/sim/boss/lords/index';
import * as pharaoh from '../../../src/sim/boss/lords/pharaoh';
import { COPY } from '../../../src/sim/boss/lords/queen';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { LORD_ROLE, WARNING_LOOKS, WARNING_NEUTRAL, asWorldItem, riderRadius, isKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { PROP_COPY, PROP_SEAM, lordProps, trailOf } from '../../../src/scenes/level/lord-props';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S, RATIO } from '../../../src/scenes/level/standin-style';
import { rowOf } from '../../../src/scenes/level/table';
import { warning as marksWarning } from '../../../src/world/marks/paint';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';
import type { Part } from './run';

const stood = vi.hoisted(() => ({ props: [] as unknown[], calls: 0, views: 0, builds: 0 }));
vi.mock('../../../src/sim/boss/lords/index', async (theirs) => ({
  ...(await theirs<typeof import('../../../src/sim/boss/lords/index')>()),
  lordProps: () => { stood.calls += 1; return stood.props; },
  lordView: () => { stood.views += 1; return { props: stood.props }; },
}));
vi.mock('../../../src/sim/contract/index', async (theirs) => {
  const real = await theirs<typeof import('../../../src/sim/contract/index')>();
  return { ...real, buildData: () => { stood.builds += 1; return real.buildData(); } };
});

const R = riderRadius();
const SPAN = ticksOf(LIFE_S.number);

interface Bed { state: State; model: SceneModel; body: Enemy; x: number; y: number }
/** The demo state with its fight a lord's, the ring locked; its boss's body stands at the bed's place. */
function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const fight = state.boss!;
  fight.role = LORD_ROLE;
  fight.stage = 'fight';
  const body = enemyById(state, fight.enemyId)!;
  body.prev = { ...body.pos };
  return { state, model: new SceneModel(), body, x: body.pos.x, y: body.pos.y };
}
/** A prop as a lord's card stands it (src/sim/boss/lords/seam.ts, LordProp), from this tick for SPAN ticks. */
function prop(b: Bed, kind: string, shape: Shape, more: Partial<LordProp> = {}): LordProp {
  const tick = b.state.clock.tick;
  return { card: 'a test', kind, shape, from: tick, until: tick + SPAN, solid: false, ...more };
}
/** The seam of the test: along x through the body's place, `back` behind it and `ahead` before it, with no width. */
const seam = (b: Bed, back: number, ahead: number): Shape => ({ kind: 'capsule', x0: b.x - back, y0: b.y, x1: b.x + ahead, y1: b.y, r: 0 });
function listOf(b: Bed, alpha = 0): DrawItem[] {
  b.model.tick(b.state, []);
  return copy(b.model.list(b.state, alpha));
}
/** The rows laid for the props: a prop has no id of the rules, and its row's id is below zero. */
const propRows = (list: readonly DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'warning' && it.id < 0);
const partsOf = (it: DrawItem): Part[] => { const rec = recorder(); rowOf(it.kind).parts(it, rec.sink); return rec.parts; };
const marksOf = (it: DrawItem): Part[] => { const rec = recorder(); marksWarning(asWorldItem(it), rec.sink); return rec.parts; };
const seen = (parts: readonly Part[]): Part[] => parts.filter((p) => p.sx !== 0 && p.sy !== 0 && p.alpha > 0);

beforeEach(() => {
  stood.props = [];
  stood.calls = 0;
  stood.views = 0;
  stood.builds = 0;
});

describe('the trail of a seam: the part of it behind the body that travels it', () => {
  it('runs from the seam\'s first end to the body\'s place on it, never past either end', () => {
    const at = (x: number, y = 0): { x: number; y: number } => ({ x, y });
    // The body half way, and off the line beside the same place: the nearest place on the seam.
    expect(trailOf(0, 0, R * 8, 0, at(R * 4))).toEqual({ x0: 0, y0: 0, x1: R * 4, y1: 0 });
    expect(trailOf(0, 0, R * 8, 0, at(R * 4, R * 3))).toEqual({ x0: 0, y0: 0, x1: R * 4, y1: 0 });
    // Past the far end: the whole seam and no more. With no body: the whole seam.
    expect(trailOf(0, 0, R * 8, 0, at(R * 20))).toEqual({ x0: 0, y0: 0, x1: R * 8, y1: 0 });
    expect(trailOf(0, 0, R * 8, 0, null)).toEqual({ x0: 0, y0: 0, x1: R * 8, y1: 0 });
    // At the first end, and behind it: nothing lies behind him yet. A seam with no length has no trail.
    expect(trailOf(0, 0, R * 8, 0, at(0))).toBeNull();
    expect(trailOf(0, 0, R * 8, 0, at(-R))).toBeNull();
    expect(trailOf(R, R, R, R, at(R * 4))).toBeNull();
    // Askew: the same share of both of its ways.
    const askew = trailOf(0, 0, R * 6, R * 8, at(R * 3, R * 4))!;
    expect([askew.x1, askew.y1]).toEqual([R * 3, R * 4].map((n) => expect.closeTo(n)));
  });
});

describe('the props of a lord\'s fight in the picture', () => {
  it('lays a seam as a neutral lane from its first end to the lord\'s body, thin, with the prop\'s two ticks', () => {
    const b = bed();
    const p = prop(b, PROP_SEAM, seam(b, R * 5, R * 7));
    stood.props = [p];
    const rows = propRows(listOf(b));
    expect(rows.length).toBe(1);
    expect(rows[0]!).toMatchObject({ kind: 'warning', look: WARNING_NEUTRAL, shape: 'capsule', x: b.x - R * 5, y: b.y, y2: b.y, size: RATIO.traceWide, liveAt: p.from, endAt: p.until });
    expect(rows[0]!.x2).toBeCloseTo(b.x);
    // The look is one the marks' painter has a case for, and the scene lists.
    expect(WARNING_LOOKS).toContain(rows[0]!.look);
    // He travels on: the trail grows to where he is drawn, between two ticks as his body is.
    b.body.prev = { x: b.x + R * 2, y: b.y };
    b.body.pos = { x: b.x + R * 4, y: b.y };
    expect(propRows(listOf(b, 0))[0]!.x2).toBeCloseTo(b.x + R * 2);
    expect(propRows(listOf(b, 0.5))[0]!.x2).toBeCloseTo(b.x + R * 3);
    // Past the seam's far end the trail is the whole seam and no more.
    b.body.prev = b.body.pos = { x: b.x + R * 30, y: b.y };
    expect(propRows(listOf(b))[0]!.x2).toBeCloseTo(b.x + R * 7);
    // RED CONTROL: the seam's own shape has no width and is the whole seam: the row is neither.
    expect(rows[0]!.size).toBeGreaterThan(0);
    expect(rows[0]!.x2).not.toBeCloseTo(b.x + R * 7);
  });

  it('lays nothing for a seam with nothing behind the body yet, and nothing once the view holds it no more', () => {
    const b = bed();
    stood.props = [prop(b, PROP_SEAM, seam(b, 0, R * 7))];
    expect(propRows(listOf(b))).toEqual([]);
    stood.props = [prop(b, PROP_SEAM, seam(b, R * 5, R * 7))];
    expect(propRows(listOf(b)).length).toBe(1);
    stood.props = [];
    expect(propRows(listOf(b))).toEqual([]);
  });

  it('is on the screen: the stand-in and the marks\' painter each lay parts for the trail, none of them past it', () => {
    const b = bed();
    stood.props = [prop(b, PROP_SEAM, seam(b, R * 5, R * 7))];
    const row = propRows(listOf(b))[0]!;
    for (const [who, parts] of [['the stand-in', partsOf(row)], ['the marks\' painter', marksOf(row)]] as const) {
      expect(seen(parts).length, who).toBeGreaterThan(0);
      for (const part of parts) {
        const said = `${who}: ${part.shape} ${part.sx} by ${part.sy} at ${part.x}, ${part.y}`;
        for (const n of [part.x, part.y, part.sx, part.sy, part.rot, part.alpha]) expect(Number.isFinite(n), said).toBe(true);
        // Each part's middle lies on the trail's band: between its two ends, grown by its half width, and no farther from its line.
        expect(part.x, said).toBeGreaterThanOrEqual(row.x - row.size);
        expect(part.x, said).toBeLessThanOrEqual(row.x2 + row.size);
        expect(Math.abs(part.y - row.y), said).toBeLessThanOrEqual(row.size);
      }
    }
    // RED CONTROL: the seam as the lords give it, with no width, is not on the screen by the marks' painter.
    expect(seen(marksOf({ ...row, size: 0 }))).toEqual([]);
  });

  it('lies under every mark of danger and over the ring', () => {
    const b = bed();
    const tick = b.state.clock.tick;
    stood.props = [prop(b, PROP_SEAM, seam(b, R * 5, R * 7))];
    const h = addHazard(b.state, { ownerId: -1, owner: 'boss', attack: 'a test', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x: b.x, y: b.y, r: R * 2 }, liveAt: tick + SPAN, endAt: tick + SPAN * 2, once: false, own: {} });
    const list = listOf(b);
    const at = (pick: (it: DrawItem) => boolean): number => list.findIndex(pick);
    const trail = at((it) => it.kind === 'warning' && it.id < 0);
    expect(trail).toBeGreaterThan(-1);
    expect(at((it) => it.kind === 'hazard' && it.id === h.id)).toBeGreaterThan(trail);
    const arena = at((it) => it.kind === 'arena');
    if (arena > -1) expect(trail).toBeGreaterThan(arena);
    for (const body of list.filter((it) => it.kind === 'enemy' || isKnight(it))) expect(list.indexOf(body)).toBeGreaterThan(trail);
  });

  it('lays every other prop that is no solid and no figure as the neutral mark of its shape; a solid and a figure not at all', () => {
    const b = bed();
    const ring: Shape = { kind: 'ring', x: b.x, y: b.y, rInner: R * 8, rOuter: R * 10 };
    const round: Shape = { kind: 'circle', x: b.x + R, y: b.y, r: R * 2 };
    const cut: Shape = { kind: 'sector', x: b.x, y: b.y + R, rInner: R, rOuter: R * 4, dir: Math.PI / 2, halfAngle: Math.PI / 4 };
    const lane: Shape = { kind: 'capsule', x0: b.x, y0: b.y, x1: b.x + R * 6, y1: b.y + R, r: R };
    stood.props = [
      prop(b, 'rim', ring),
      prop(b, 'pikes', lane, { solid: true }),
      prop(b, PROP_COPY, round),
      prop(b, 'a kind of the test', round),
      prop(b, 'a kind of the test', cut),
      prop(b, 'a kind of the test', lane),
    ];
    const rows = propRows(listOf(b));
    for (const row of rows) expect(row).toMatchObject({ kind: 'warning', look: WARNING_NEUTRAL });
    // In the view's order, each with an id of its own place in it; the solid and the figure have none.
    expect(rows.map((row) => [row.id, row.shape])).toEqual([[-1, 'ring'], [-4, 'circle'], [-5, 'sector'], [-6, 'capsule']]);
    expect(rows[0]!).toMatchObject({ x: ring.x, y: ring.y, size: R * 10, size2: R * 8 });
    expect(rows[1]!).toMatchObject({ x: b.x + R, y: b.y, size: R * 2 });
    expect(rows[2]!).toMatchObject({ x: b.x, y: b.y + R, size: R * 4, size2: R, angle: Math.PI / 2, arc: Math.PI / 4 });
    // A lane that is no seam keeps its own two ends and its own half width.
    expect(rows[3]!).toMatchObject({ x: b.x, y: b.y, x2: b.x + R * 6, y2: b.y + R, size: R });
    // Each is painted by the stand-in and by the marks' painter with no throw.
    for (const row of rows) {
      expect(seen(partsOf(row)).length, `the stand-in, ${String(row.shape)}`).toBeGreaterThan(0);
      expect(seen(marksOf(row)).length, `the marks' painter, ${String(row.shape)}`).toBeGreaterThan(0);
    }
  });

  it('asks the lords\' reader for a lord\'s fight alone: no other role, no fight that is over', () => {
    const b = bed();
    stood.props = [prop(b, PROP_SEAM, seam(b, R * 5, R * 7))];
    const fight = b.state.boss!;
    expect(lordProps(fight).length).toBe(1);
    expect(stood.calls).toBe(1);
    for (const role of [undefined, `${LORD_ROLE}s`, 'giant']) {
      if (role === undefined) delete fight.role; else fight.role = role;
      expect(lordProps(fight)).toEqual([]);
      expect(propRows(listOf(b))).toEqual([]);
    }
    fight.role = LORD_ROLE;
    fight.stage = 'dead';
    expect(lordProps(fight)).toEqual([]);
    expect(lordProps(null)).toEqual([]);
    expect(stood.calls).toBe(1);
  });

  it('builds nothing for the props (O773): the list is the lords\' own, with no view and no data made, picture after picture', () => {
    const b = bed();
    stood.props = [prop(b, PROP_SEAM, seam(b, R * 5, R * 7))];
    const fight = b.state.boss!;
    expect(lordProps(fight)).toBe(stood.props);
    b.model.tick(b.state, []);
    const before = stood.calls;
    const PICTURES = PHASE_1_WINDOWS.length;
    for (let k = 0; k < PICTURES; k++) expect(propRows(copy(b.model.list(b.state, 0))).length).toBe(1);
    expect(stood.calls - before).toBe(PICTURES);
    expect(stood.views).toBe(0);
    expect(stood.builds).toBe(0);
  });

  it('names the lords\' own words for a seam and a figure', () => {
    expect(PROP_COPY).toBe(COPY);
    // The seam's word stands on the lords' LORD 21 (src/sim/boss/lords/pharaoh.ts, SEAM), not on every base:
    // where the lords name it, the scene's word is theirs.
    const theirs = (pharaoh as unknown as Record<string, unknown>)['SEAM'];
    if (theirs !== undefined) expect(PROP_SEAM).toBe(theirs);
  });
});
