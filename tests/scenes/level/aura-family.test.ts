// AN AURA IS READ BY ITS FAMILY (the contract's builder's mail of Dec 9, 2026, 10:35 PM MT, on his
// f3aa72e1: four words more in NEUTRAL_MARK_KINDS, 'aura.howl', 'aura.toll', 'aura.sun', 'aura.chime', "one
// card's aura each ... markFamilyOf(word) is 'aura' for each (src/sim/contract/marks.ts)"; "TWO PLACES OF
// YOURS COMPARE THE WORD BY NAME ... an aura of those four cards would fall out of both (the list `auras`
// and what hangs on it)"). src/sim/contract/marks.ts, markFamilyOf: "A reader that asks whether a mark is
// of a family ... asks this and compares no pointed word by name".
// WHAT IS HELD: an aura about the body that made it, said with a pointed word of the family, is listed as
// the plain word's is, with the radius its line begins clear of his small bar (WorldItem.size2), and its
// item says the full word in `mark`.
// The pointed word is the test's own and made from the family's word: the scene knows none of the four by
// name. Every length is the body's own radius; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, addHazard, markFamilyOf } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, HazardMark, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { AURA_MARK } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

const TEST_MS = 60_000;
/** The lengths of the made aura: its reach in the maker's radii, its ticks. The test's own. */
const AT = { reach: 8, span: 30 } as const;
/** A pointed word of the aura's family, as a later round lays one: the test's own. */
const POINTED = `${AURA_MARK}.a word of the test`;

/** The demo state with one aura about a body that wears a small bar, said with that word. */
function made(word: string): { state: State; maker: Enemy; ring: Hazard; list: DrawItem[] } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  const state = dev.state;
  const first = new SceneModel();
  first.tick(state, dev.events);
  const bars = first.list(state, 0).filter((o) => o.kind === 'health');
  const maker = state.enemies.find((e) => !e.gone && e.id !== state.boss?.enemyId && bars.some((b) => b.id === e.id));
  if (!maker) throw new Error('the demo scene has no body with a small bar');
  state.hazards = [];
  const tick = state.clock.tick;
  const shape = { kind: 'circle' as const, x: maker.pos.x, y: maker.pos.y, r: maker.radius * AT.reach };
  const ring = addHazard(state, {
    ownerId: maker.id, owner: 'enemies', attack: 'an aura of the test', class: 'Hit', effect: 'none', phase: 'tell',
    shape, liveAt: tick + AT.span, endAt: tick + AT.span * 2, once: false, own: {}, tellAt: tick - AT.span,
    mark: { kind: word as HazardMark['kind'], shape: { ...shape }, from: tick - AT.span },
  });
  const model = new SceneModel();
  model.tick(state, dev.events);
  return { state, maker, ring, list: copy(model.list(state, 0)) };
}

const auraOf = (m: { ring: Hazard; list: DrawItem[] }): DrawItem[] => m.list.filter((o) => o.id === m.ring.id && (o.kind === 'warning' || o.kind === 'hazard'));

describe('an aura is read by its family, not by its word\'s name', () => {
  it('the bed bites: the plain word\'s aura about a body with a small bar says where its line begins clear of the bar', () => {
    expect(markFamilyOf(POINTED)).toBe(AURA_MARK);
    const m = made(AURA_MARK);
    const got = auraOf(m);
    expect(got.length).toBe(1);
    expect(got[0]!.mark).toBe(AURA_MARK);
    expect(got[0]!.size2).toBeGreaterThan(0);
    expect(got[0]!.size2).toBeLessThanOrEqual(got[0]!.size);
  }, TEST_MS);

  it('RED FIRST: a pointed word of the family is listed as the plain word is, with the same clear radius, and its item says the full word', () => {
    const plain = auraOf(made(AURA_MARK));
    const pointed = auraOf(made(POINTED));
    expect(pointed.length).toBe(1);
    expect(pointed[0]!.mark).toBe(POINTED);
    expect([pointed[0]!.kind, pointed[0]!.look, pointed[0]!.shape, pointed[0]!.x, pointed[0]!.y, pointed[0]!.size]).toEqual([plain[0]!.kind, plain[0]!.look, plain[0]!.shape, plain[0]!.x, plain[0]!.y, plain[0]!.size]);
    expect(pointed[0]!.size2).toBe(plain[0]!.size2);
    expect(pointed[0]!.size2).toBeGreaterThan(0);
  }, TEST_MS);
});
