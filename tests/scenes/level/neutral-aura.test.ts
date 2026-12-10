// The Captain's rally aura as the scene lists it (the lead's question of Dec 5, 2026, 5:55 AM MT, on the
// elites' rev that prints Hazard.mark { kind 'aura', its own shape, from the tell's first tick } beside the
// effect 'none'; game-plan/ENEMIES-elites.md l.43, "under all danger marks"; src/sim/contract/types.ts, R71,
// NEUTRAL_MARK_KINDS). ONE item, of the kind `warning` and the look `neutral`, with the word in `mark`, laid
// before every danger mark, in its tell and in its strike; with no word, the same item with no `mark`.
// Every number is read from the data or from the made state; none is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { WARNING_NEUTRAL } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
const R = settingNumber('rider_body_radius_L');
/** The lengths of the made marks, in the knight's radii: the test's own, no number of the game. */
const AT = { reach: 6, danger: 2, span: 30 } as const;
const MARK_KINDS = ['hazard', 'warning', 'shot'] as const;

/** A state with a danger mark made before the ring and one made after it, each lying over it; the ring with the word or without. */
function made(word: boolean, live: boolean): { state: State; ring: Hazard; dangers: Hazard[]; list: DrawItem[] } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const state = dev.state;
  state.hazards = [];
  const tick = state.clock.tick;
  const { x, y } = state.rider.pos;
  const danger = (dx: number, lands: number): Hazard => addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a danger of the test', class: 'Hit', phase: 'tell',
    shape: { kind: 'circle', x: x + dx, y, r: R * AT.danger }, liveAt: tick + lands, endAt: tick + lands + AT.span, once: false, own: {}, tellAt: tick - AT.span,
  });
  // One that lands later than the ring and one that lands sooner: the order of the marks' own rule on both sides of it.
  const first = danger(-R * AT.danger, AT.span * 3);
  const shape = { kind: 'circle' as const, x, y, r: R * AT.reach };
  const ring = addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a rally of the test', class: 'Hit', effect: 'none', phase: live ? 'live' : 'tell',
    shape, liveAt: live ? tick : tick + AT.span * 2, endAt: tick + AT.span * 4, once: false, own: {}, tellAt: tick - AT.span,
    ...(word ? { mark: { kind: 'aura' as const, shape: { ...shape }, from: tick - AT.span } } : {}),
  });
  const second = danger(R * AT.danger, AT.span);
  const model = new SceneModel();
  model.tick(state, []);
  return { state, ring, dangers: [first, second], list: copy(model.list(state, 0)) };
}

describe('the Captain\'s rally aura (R71, the word `aura` on a hazard with the effect none)', () => {
  it('is listed once, as a neutral warning with the word in `mark` and its own circle, before every danger mark, in its tell and in its strike', () => {
    for (const live of [false, true]) {
      for (const word of [false, true]) {
        const m = made(word, live);
        const marks = m.list.filter((o) => (MARK_KINDS as readonly string[]).includes(o.kind));
        const rings = marks.filter((o) => o.id === m.ring.id);
        expect(rings.length, `one item, word ${word}, live ${live}`).toBe(1);
        const ring = rings[0]!;
        expect(ring).toMatchObject({ kind: 'warning', look: WARNING_NEUTRAL, shape: 'circle', form: live ? 'live' : 'tell', size: R * AT.reach, liveAt: m.ring.liveAt, endAt: m.ring.endAt });
        expect(ring.mark).toBe(word ? 'aura' : undefined);
        expect(ring.line).toBeUndefined();
        const at = m.list.indexOf(ring);
        const dangers = m.dangers.map((d) => m.list.findIndex((o) => o.kind === 'hazard' && o.id === d.id));
        for (const d of dangers) {
          expect(d).toBeGreaterThanOrEqual(0);
          expect(at, 'under the danger marks: laid before each').toBeLessThan(d);
        }
        // And under every body and the knight.
        const body = m.list.findIndex((o) => o.kind === 'enemy' || o.kind === 'rider');
        expect(at).toBeLessThan(body);
      }
    }
  }, TEST_MS);

  it('is not listed before the tick its word says it shows from', () => {
    const m = made(true, false);
    m.ring.mark = { ...m.ring.mark!, from: m.state.clock.tick + 1 };
    const model = new SceneModel();
    model.tick(m.state, []);
    expect(model.list(m.state, 0).some((o) => o.id === m.ring.id && (MARK_KINDS as readonly string[]).includes(o.kind))).toBe(false);
  }, TEST_MS);
});
