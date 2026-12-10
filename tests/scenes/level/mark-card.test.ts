// THE CARD OF A MARK'S ROW (the keeper's row O2565; the lead's sc65 of Dec 10, 2026, 1:08 AM MT: "the private
// hazard() of src/scenes/level/model.ts writes no card on a marks row; write it, a failing test first"; the
// contract's clause in src/contracts/world.ts at `card`, "ON AN ITEM OF A HAZARD (kinds warning, hazard and
// shot: a mark's row ...): `card` is the code its maker wrote on the hazard (src/sim/contract/types.ts,
// Hazard.card: the rules' one word for it, never the maker's own bag), absent where the maker wrote none and
// never ''; no `state`, `stateSince` or `until` comes with it").
//
// Hand-laid hazards on the demo's state, listed by a whole model (the edges and the lines with it: every
// listing of a mark is a row of it). No number of the game is typed: the lengths are the knight's radius and
// the stand-ins' own life of a number, as hazard-mark.test.ts takes them.
import { describe, expect, it } from 'vitest';
import { addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { Hazard, Shape, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { isShot } from '../../../src/scenes/level/footprint';
import { isNeutralHazard, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

const R = riderRadius();
const SPAN = ticksOf(1);
/** The test's own words for a card: no card of the game. */
const CARD = 'a card of the test';
const OWN_CARD = 'a word of the bag';

interface Bed { state: State; model: SceneModel; x: number; y: number }
function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  return { state, model: new SceneModel(), x: state.rider.pos.x, y: state.rider.pos.y };
}
/** A hazard of the test: a tell of SPAN ticks from this tick, then a strike of SPAN ticks. */
function lay(b: Bed, shape: Shape, more: Partial<Hazard> = {}): Hazard {
  const tick = b.state.clock.tick;
  return addHazard(b.state, { ownerId: -1, owner: 'boss', attack: 'a test', class: 'Hit', phase: 'tell', shape, liveAt: tick + SPAN, endAt: tick + SPAN * 2, once: false, own: {}, ...more });
}
/** Every row the scene lists of the hazard: its marks' rows and its shot. */
function rowsOf(b: Bed, h: Hazard): DrawItem[] {
  b.model.tick(b.state, []);
  return copy(b.model.list(b.state, 0)).filter((it) => it.id === h.id && (it.kind === 'hazard' || it.kind === 'shot' || it.kind === 'warning'));
}
function disk(b: Bed): Shape {
  return { kind: 'circle', x: b.x + R * 4, y: b.y, r: R * 2 };
}
function lane(b: Bed): Shape {
  return { kind: 'capsule', x0: b.x + R, y0: b.y, x1: b.x + R * 2, y1: b.y, r: R };
}

describe('the card of a mark\'s row', () => {
  it('is the code the maker wrote on the hazard, on every row of it, in its tell and in its strike', () => {
    const b = bed();
    const h = lay(b, disk(b), { card: CARD });
    for (const phase of ['tell', 'live'] as const) {
      h.phase = phase;
      const rows = rowsOf(b, h);
      expect(rows.length, phase).toBeGreaterThan(0);
      expect(rows.every((it) => it.kind === 'hazard'), phase).toBe(true);
      expect(rows.map((it) => it.card), phase).toEqual(rows.map(() => CARD));
    }
  });

  it('is on the row of a shot', () => {
    const b = bed();
    const h = lay(b, lane(b), { card: CARD, once: true, phase: 'live' });
    expect(isShot(h)).toBe(true);
    const rows = rowsOf(b, h);
    expect(rows.map((it) => it.kind)).toContain('shot');
    expect(rows.map((it) => it.card)).toEqual(rows.map(() => CARD));
  });

  it('is on the warning of a mark that does not hurt', () => {
    const b = bed();
    const h = lay(b, disk(b), { card: CARD, raw: 0 });
    expect(isNeutralHazard(h)).toBe(true);
    const rows = rowsOf(b, h);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((it) => it.kind === 'warning')).toBe(true);
    expect(rows.map((it) => it.card)).toEqual(rows.map(() => CARD));
  });

  it('is absent where the maker wrote none, where he wrote \'\', and is never read from his own bag', () => {
    for (const more of [{}, { card: '' }, { own: { card: OWN_CARD } }] as Partial<Hazard>[]) {
      const b = bed();
      const h = lay(b, disk(b), more);
      const rows = rowsOf(b, h);
      expect(rows.length).toBeGreaterThan(0);
      for (const it of rows) expect(it.card).toBeUndefined();
    }
  });

  it('moves no other word of the row, and brings no `state`, `stateSince` or `until`', () => {
    const plain = bed();
    const carded = bed();
    const rows = rowsOf(plain, lay(plain, disk(plain)));
    const withCard = rowsOf(carded, lay(carded, disk(carded), { card: CARD }));
    expect(withCard.length).toBe(rows.length);
    expect(withCard.some((it) => it.card === CARD)).toBe(true);
    for (const it of withCard) {
      expect(it.state).toBeUndefined();
      expect(it.stateSince).toBeUndefined();
      expect(it.until).toBeUndefined();
    }
    expect(withCard.map((it) => ({ ...it, card: undefined }))).toEqual(rows.map((it) => ({ ...it, card: undefined })));
  });
});
