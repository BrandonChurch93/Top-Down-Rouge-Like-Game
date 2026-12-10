/**
 * The counting of the measure "whether a boss's warning can be seen before its strike" (marks-seen.ts), on
 * made-up hazards walked step by step: what a strike is, when it reached the knight or passed near, the
 * warning he had, and which steps of a tell are counted unseen. The numbers here are a test's own steps and
 * lengths on a made-up ground, none of the game.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { shapeBox, shapeHoled } from '../../../src/sim/index';
import type { AnyShape, Hazard, SimEvent, State } from '../../../src/sim/index';
import { hiddenMarker, owedFaults, Seen } from './marks-seen';
import type { AttackSeen, Marker } from './marks-seen';
import type { Rect } from './marks-window';

/** The knight at the middle of the ground, a body of radius 1; the window about him; a strike passes near within 2. */
const BODY = 1;
const NEAR = 2;
const WIN: Rect = { left: -10, right: 10, top: -5, bottom: 5 };
/** A mark of radius 1 at a place on the line through him. */
const disc = (x: number): AnyShape => ({ kind: 'circle', x, y: 0, r: 1 });
const OUT = disc(20);
const EDGE = disc(10.5);

interface Made { id: number; attack: string; phase: Hazard['phase']; shape: Hazard['shape']; liveAt: number; tellAt?: number; mark?: Hazard['mark']; effect?: Hazard['effect']; owner?: Hazard['owner'] }
const hazard = (m: Made): Hazard => ({ owner: 'boss', ...m }) as Hazard;
const stateOf = (hazards: Hazard[]): State => ({ rider: { pos: { x: 0, y: 0 } }, hazards }) as unknown as State;
const hit = (attack: string, tick: number): SimEvent => ({ type: 'riderHit', class: 'Heavy', raw: 1, taken: 1, attack, from: 0, tick }) as SimEvent;

/** Walks a list of steps, each the hazards that stand on it (and the step's events), from tick 1; then one empty step. */
function walk(steps: readonly { hazards: Hazard[]; events?: SimEvent[]; chevron?: boolean; boss?: boolean }[], near: number | null = NEAR, marker: Marker | null = null): Map<string, AttackSeen> {
  const seen = new Seen(BODY, near, marker);
  let tick = 0;
  for (const s of steps) {
    tick += 1;
    seen.step(stateOf(s.hazards), tick, WIN, s.events ?? [], () => s.chevron === true, () => s.boss === true);
  }
  seen.step(stateOf([]), tick + 1, WIN, [], () => false, () => false);
  return seen.attacks;
}

describe('whether a warning can be seen before its strike', () => {
  it('a strike that lands on him: his warning runs from the first step a part of its mark lay in the window', () => {
    // A tell of 4 steps (ticks 1 to 4, live at 5): its mark out of the window for two, at the window's rim for two; then live on him for one.
    const tell = (shape: AnyShape): Hazard => hazard({ id: 7, attack: 'Blow', phase: 'tell', shape, liveAt: 5, tellAt: 1 });
    const a = walk([
      { hazards: [tell(OUT)], chevron: true },
      { hazards: [tell(OUT)], boss: true },
      { hazards: [tell(EDGE)] },
      { hazards: [tell(EDGE)] },
      { hazards: [hazard({ id: 7, attack: 'Blow', phase: 'live', shape: disc(0), liveAt: 5, tellAt: 1 })] },
    ]).get('Blow')!;
    expect(a.strikes).toBe(1);
    expect(a.lifted).toBe(0);
    expect(a.reached).toBe(1);
    expect(a.passed).toBe(0);
    // The tell as laid is 4 steps; he saw it from tick 3: 2 steps to the live step, and it reached him on that step.
    expect(a.tells).toEqual([4]);
    expect(a.toLive).toEqual([2]);
    expect(a.toNear).toEqual([2]);
    expect(a.short).toBe(1);
    expect(a.never).toBe(0);
    expect(a.bare).toBe(0);
    expect(a.tellsAll).toEqual([4]);
    expect(a.toLiveAll).toEqual([2]);
    expect(a.shortAll).toBe(1);
    // Its marks' steps: 4, of them 2 with no part in the window; a chevron stood on one, the boss's marker on the other.
    expect(a.markSteps).toBe(4);
    expect(a.unseen).toBe(2);
    expect(a.unseenChevron).toBe(1);
    expect(a.unseenBoss).toBe(1);
    expect(a.unseenNeither).toBe(0);
    expect(a.chevronSteps).toBe(1);
    // The nearest such mark: its rim 19 from his place, 18 from his body; none stood with neither marker.
    expect(a.unseenGap).toBe(18);
    expect(a.neitherGap).toBe(Infinity);
    // What he is owed: the short warning is a fault; the unseen mark is one only within the reach asked.
    expect(owedFaults(a, 17)).toHaveLength(1);
    expect(owedFaults(a, 17)[0]).toContain('shorter than the tell');
    expect(owedFaults(a, 18)).toHaveLength(2);
    expect(owedFaults(a, 18)[1]).toContain('within the reach');
  });

  it('a strike that passes him by: counted within the near length alone, and by its first such step', () => {
    const live = (x: number): Hazard => hazard({ id: 3, attack: 'Shot', phase: 'live', shape: disc(x), liveAt: 3, tellAt: 1 });
    const tell: Hazard = hazard({ id: 3, attack: 'Shot', phase: 'tell', shape: disc(8), liveAt: 3, tellAt: 1 });
    // Live at 3 far from him; at tick 4 its rim is 1.5 from his body (3.5 less the two radii); at tick 5 it is far again.
    const steps = [{ hazards: [tell] }, { hazards: [tell] }, { hazards: [live(8)] }, { hazards: [live(3.5)] }, { hazards: [live(8)] }];
    const a = walk(steps).get('Shot')!;
    expect(a.strikes).toBe(1);
    expect(a.reached).toBe(0);
    expect(a.passed).toBe(1);
    expect(a.tells).toEqual([2]);
    expect(a.toLive).toEqual([2]);
    expect(a.toNear).toEqual([3]);
    expect(a.short).toBe(0);
    // A mark that came into the window only after it had passed him gave him no warning; it did not reach him.
    const late = walk([{ hazards: [hazard({ ...tell, shape: OUT })] }, { hazards: [hazard({ ...tell, shape: OUT })] }, { hazards: [live(3.5)] }]).get('Shot')!;
    expect(late.passed).toBe(1);
    expect(late.never).toBe(1);
    expect(late.neverReached).toBe(0);
    expect(late.toNear).toEqual([0]);
    // With a shorter near length it passed him by unseen by the count; with none given only a strike that reached him is counted.
    expect(walk(steps, 1).get('Shot')!.passed).toBe(0);
    expect(walk(steps, null).get('Shot')!.tells).toEqual([]);
    expect(walk(steps, null).get('Shot')!.toLiveAll).toEqual([2]);
  });

  it('a mark never in the window gave no warning; a hazard with no mark is counted apart; a tell taken off is no strike', () => {
    const tell = (id: number, attack: string, mark?: Hazard['mark']): Hazard => hazard({ id, attack, phase: 'tell', shape: OUT, liveAt: 3, tellAt: 1, ...(mark === undefined ? {} : { mark }) });
    const live = (id: number, attack: string): Hazard => hazard({ id, attack, phase: 'live', shape: disc(0), liveAt: 3, tellAt: 1 });
    const none: Hazard['mark'] = { kind: 'none', shape: OUT, from: 1 };
    const all = walk([
      { hazards: [tell(1, 'Far'), tell(2, 'Bare', none), tell(4, 'Lifted')] },
      { hazards: [tell(1, 'Far'), tell(2, 'Bare', none), tell(4, 'Lifted')] },
      { hazards: [live(1, 'Far'), live(2, 'Bare')] },
    ]);
    const far = all.get('Far')!;
    expect(far.reached).toBe(1);
    expect(far.toLive).toEqual([0]);
    expect(far.never).toBe(1);
    expect(far.neverReached).toBe(1);
    // It is kept to be looked at: the step it reached him by the gap, and the last step its mark showed.
    expect(far.unwarned).toHaveLength(1);
    expect(far.unwarned[0]!.at).toBe(3);
    expect(far.unwarned[0]!.byWord).toBe(false);
    expect(far.unwarned[0]!.gap).toBeLessThanOrEqual(0);
    expect(far.unwarned[0]!.last!.tick).toBe(2);
    expect(far.unwarned[0]!.last!.mark).toBe(OUT);
    expect(far.bare).toBe(0);
    expect(far.unseen).toBe(2);
    expect(far.unseenNeither).toBe(2);
    expect(far.neitherGap).toBe(18);
    const bare = all.get('Bare')!;
    expect(bare.reached).toBe(1);
    expect(bare.toLive).toEqual([0]);
    expect(bare.never).toBe(0);
    expect(bare.bare).toBe(1);
    expect(bare.bareSteps).toBe(2);
    expect(bare.markSteps).toBe(0);
    const lifted = all.get('Lifted')!;
    expect(lifted.strikes).toBe(0);
    expect(lifted.lifted).toBe(1);
  });

  it('a shot spent by its hit on the step it went live is a strike that reached him, by the rules\' own word', () => {
    const tell: Hazard = hazard({ id: 9, attack: 'Bolt', phase: 'tell', shape: disc(4), liveAt: 3, tellAt: 1 });
    // Gone from the state on its live step, the hit said on that step; and a hit of another card is not given to it.
    const a = walk([{ hazards: [tell] }, { hazards: [tell] }, { hazards: [], events: [hit('Other', 3), hit('Bolt', 3)] }]);
    expect(a.has('Other')).toBe(false);
    const bolt = a.get('Bolt')!;
    expect(bolt.strikes).toBe(1);
    expect(bolt.reached).toBe(1);
    expect(bolt.toLive).toEqual([2]);
    expect(bolt.toNear).toEqual([2]);
  });

  it('a card of two rows: the row that landed and was swept away on its live step takes the hit, not its fellow that stands live out of sight', () => {
    // Row 1 lies on him, in the window; row 2 far off, never in the window. On the live step row 1 is gone (it landed) and row 2 stands live.
    const row = (id: number, shape: AnyShape, phase: Hazard['phase']): Hazard => hazard({ id, attack: 'Wall', phase, shape, liveAt: 3, tellAt: 1 });
    const both = [row(1, disc(0), 'tell'), row(2, OUT, 'tell')];
    const a = walk([{ hazards: both }, { hazards: both }, { hazards: [row(2, OUT, 'live')], events: [hit('Wall', 3)] }]).get('Wall')!;
    expect(a.strikes).toBe(2);
    expect(a.lifted).toBe(0);
    expect(a.reached).toBe(1);
    expect(a.passed).toBe(0);
    expect(a.tells).toEqual([2]);
    expect(a.toLive).toEqual([2]);
    expect(a.toNear).toEqual([2]);
    expect(a.never).toBe(0);
    expect(a.neverReached).toBe(0);
    expect(a.unwarned).toEqual([]);
    // He is owed nothing more: the far row never came near him, and lay out of the reach asked (its rim 18 from his body).
    expect(owedFaults(a, 17)).toEqual([]);
    // Of all its strikes the far row gave no warning, and is counted so apart.
    expect(a.neverAll).toBe(1);
    // A row still in its tell on the step of the hit cannot have landed: the hit goes to the one gone, though the other lies nearer.
    const two = [row(1, disc(6), 'tell'), row(2, disc(0), 'tell')];
    const b = walk([{ hazards: two }, { hazards: two }, { hazards: [row(2, disc(0), 'tell')], events: [hit('Wall', 3)] }]).get('Wall')!;
    expect(b.strikes).toBe(1);
    expect(b.reached).toBe(1);
    expect(b.lifted).toBe(1);
  });

  it('a mark spent in its tell, the cast\'s one hit landed, is no strike though it lies on him to its end', () => {
    const spent = (tick: number): Hazard => hazard({ id: 5, attack: 'Cast', phase: tick < 2 ? 'tell' : 'spent', shape: disc(0), liveAt: 4, tellAt: 1 });
    const a = walk([1, 2, 3, 4, 5].map((tick) => ({ hazards: [spent(tick)] }))).get('Cast')!;
    expect(a.strikes).toBe(0);
    expect(a.lifted).toBe(1);
    expect(a.reached).toBe(0);
  });

  it('a hazard of another module, and one that carries an effect and cannot hurt, is not counted', () => {
    const a = walk([
      { hazards: [hazard({ id: 1, attack: 'Wave', phase: 'live', shape: disc(0), liveAt: 1, owner: 'enemies' }), hazard({ id: 2, attack: 'Slow', phase: 'live', shape: disc(0), liveAt: 1, effect: { kind: 'slow' } as unknown as Hazard['effect'] })] },
    ]);
    expect(a.size).toBe(0);
  });
});

describe('the edge marker of a hidden danger mark (addendum 041): when it would show', () => {
  /** A made-up marker: a mark hidden by a quarter or more, its nearest paint within 9 of his place. */
  const MARKER: Marker = { share: 1 / 4, reachL: 9 };
  const tell = (shape: AnyShape): Hazard => hazard({ id: 3, attack: 'Blow', phase: 'tell', shape, liveAt: 9, tellAt: 1 });

  it('its two settings are read from the data by their names, and the measure types neither', () => {
    const asked: string[] = [];
    const data = { number: (key: string): number => { asked.push(key); return key === 'hidden_hazard_marker_reach_L' ? 7 : 1 / 2; } };
    expect(hiddenMarker(data)).toEqual({ share: 1 / 2, reachL: 7 });
    expect(asked.sort()).toEqual(['hidden_hazard_marker_reach_L', 'hidden_hazard_marker_share']);
    // The measure reads them so, of the ride's own data, and holds no reach of its own.
    const measure = readFileSync(new URL('./marks-in-window.measure.test.ts', import.meta.url), 'utf8');
    expect(measure).toContain('hiddenMarker(sim.data)');
    expect(measure).not.toMatch(/MARKER_REACH_L/);
    expect(measure).not.toMatch(/REACH\w*\s*=\s*[0-9]/);
  });

  it('a step counts when the mark is hidden by the share or more and its nearest paint lies within the reach of his place', () => {
    // A disc of radius 1 about x 10.5, the window's side at 10: most of it out; its rim 9.5 from his place.
    const far = walk([{ hazards: [tell(disc(10.5))] }], NEAR, MARKER).get('Blow')!;
    expect(far.markSteps).toBe(1);
    expect(far.unseen).toBe(0);
    expect(far.hidden).toBe(1);
    expect(far.markerSteps).toBe(0);
    // The same with a longer reach: the marker would show.
    const near = walk([{ hazards: [tell(disc(10.5))] }], NEAR, { ...MARKER, reachL: 9.5 }).get('Blow')!;
    expect(near.hidden).toBe(1);
    expect(near.markerSteps).toBe(1);
    expect(near.markerChevron).toBe(0);
    // A disc about x 9.5: a small part of it out, under the share: no marker at any reach.
    const little = walk([{ hazards: [tell(disc(9.5))] }], NEAR, { ...MARKER, reachL: 20 }).get('Blow')!;
    expect(little.hidden).toBe(0);
    expect(little.markerSteps).toBe(0);
    // A mark with no part in the window is hidden whole: counted with them, and still with the unseen.
    const whole = walk([{ hazards: [tell(OUT)] }], NEAR, { ...MARKER, reachL: 20 }).get('Blow')!;
    expect(whole.unseen).toBe(1);
    expect(whole.hidden).toBe(1);
    expect(whole.markerSteps).toBe(1);
  });

  it('a lane with an entry chevron of its own gets no second marker: counted apart', () => {
    const a = walk([{ hazards: [tell(disc(10.5))], chevron: true }, { hazards: [tell(disc(10.5))] }], NEAR, { ...MARKER, reachL: 20 }).get('Blow')!;
    expect(a.hidden).toBe(2);
    expect(a.markerSteps).toBe(1);
    expect(a.markerChevron).toBe(1);
  });

  it('with no marker given nothing of it is counted', () => {
    const a = walk([{ hazards: [tell(disc(10.5))] }]).get('Blow')!;
    expect(a.hidden).toBe(0);
    expect(a.markerSteps).toBe(0);
  });
  it('a mark with a hole (row O1849): a strike does not reach a knight who lies wholly inside its hole, and passes him by his rim\'s way to the hole\'s edge; his body over the edge, it reaches him', () => {
    // A mark of radius 4 about him, with a straight strip through it along the line through him: the test's own lengths.
    const over: AnyShape = { kind: 'circle', x: 0, y: 0, r: BODY * 4 };
    const strip = (half: number): Hazard['shape'] => shapeHoled(over, shapeBox(-BODY * 8, 0, BODY * 8, 0, half));
    const steps = (shape: Hazard['shape']) => [
      { hazards: [hazard({ id: 5, attack: 'Band', phase: 'tell', shape, liveAt: 2, tellAt: 1 })] },
      { hazards: [hazard({ id: 5, attack: 'Band', phase: 'live', shape, liveAt: 2, tellAt: 1 })] },
    ];
    // The strip half as wide again as his body: he lies wholly inside it, his rim half a body from its edge.
    const inside = walk(steps(strip(BODY * 1.5))).get('Band')!;
    expect(inside.strikes).toBe(1);
    expect(inside.reached).toBe(0);
    expect(inside.passed).toBe(1);
    // Nearer than that it is not counted to have passed: the gap is his rim's way to the edge, not nought.
    expect(walk(steps(strip(BODY * 1.5)), BODY / 4).get('Band')!.passed).toBe(0);
    expect(walk(steps(strip(BODY * 1.5)), null).get('Band')!.tells).toEqual([]);
    // The strip narrower than his body: he is over its edges, and the strike reaches him as the whole mark does.
    const across = walk(steps(strip(BODY / 2))).get('Band')!;
    expect(across.reached).toBe(1);
    expect(across.passed).toBe(0);
    const whole = walk(steps(over)).get('Band')!;
    expect(whole.reached).toBe(1);
  });
});
