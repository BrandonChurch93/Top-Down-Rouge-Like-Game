// A STRIKE SEEN AND HURTING NO MORE, ON ITS ITEM (src/contracts/world.ts, WorldItem.seen, the contract's
// e05eb983; the lead's order of Dec 6, 2026, 3:30 PM MT and of 4:46 PM MT; src/sim/contract/types.ts,
// Hazard.seen; the ONE reading is seenSpent of src/sim/contract/seen.ts).
// WHAT IS HELD (src/scenes/level/model.ts, hazard, musterBands, the lines):
//  - every item of the row `hazard` or `warning` the scene lists for a hazard of the state whose own word is
//    'spent' says 'spent': its mark, the mark's line listed once more, a neutral notice, the Muster Line's
//    band; in its tell and in its strike, on every picture of the tick;
//  - a hazard with no word and one that says 'hurting' say nothing on the item: never 'hurting' there;
//  - a shot's item and every other kind say nothing;
//  - the word goes with the hazard, not with the item's place in the list: the picture after a hazard is
//    gone says nothing where it stood.
// Not a test of the view: the bed is laid at a view of 1 by name (ZOOM_NONE). Every number is read from the
// data or from the made state; the lengths are the test's own, in shares of the ring's radius and in ticks.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, HAZARD_SEENS, addHazard, seenSpent, shapeBox } from '../../../src/sim/contract/index';
import type { Hazard, HazardSeen, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { musterAttack } from '../../../src/scenes/level/muster-band';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
const SPENT: HazardSeen = 'spent';
const HURTING: HazardSeen = 'hurting';
/** The ticks of a phase of the made hazards, and the shares of a step the pictures are read at: the test's own. */
const SPAN = 30;
const SHARES = [0, 1 / 2, 1] as const;
/** The rows of the item the word stands on. */
const ROWS: readonly string[] = ['hazard', 'warning'];

interface Made { state: State; model: SceneModel; ringR: number; x: number; y: number }

function made(): Made {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  const state = dev.state;
  const ring = state.boss?.ring;
  if (!ring) throw new Error('the demo scene has no ring');
  state.hazards = [];
  return { state, model: new SceneModel(), ringR: ring.r, x: ring.x, y: ring.y };
}

/** A round strike of the boss that lands once, in the phase named, with the word named (undefined: no word). */
function disc(m: Made, phase: 'tell' | 'live', seen: HazardSeen | undefined, at = 0): Hazard {
  const tick = m.state.clock.tick;
  const live = phase === 'live';
  return addHazard(m.state, {
    ownerId: m.state.boss!.enemyId, owner: 'boss', attack: 'a strike of the test', class: 'Hit', phase,
    shape: { kind: 'circle', x: m.x + at * m.ringR, y: m.y, r: m.ringR / 8 },
    liveAt: live ? tick - 1 : tick + SPAN, endAt: tick + SPAN * 2, once: true, own: {}, tellAt: tick - SPAN,
    ...(seen !== undefined ? { seen } : {}),
  });
}

/** The items of the two rows that a picture lists for a hazard. */
const rowsOf = (list: readonly DrawItem[], h: Hazard): DrawItem[] => list.filter((o) => ROWS.includes(o.kind) && o.id === h.id);

describe('a strike seen and hurting no more says so on its item (WorldItem.seen)', () => {
  it('the contract has the two words and the one reading', () => {
    expect([...HAZARD_SEENS].sort()).toEqual([HURTING, SPENT].sort());
  });

  for (const phase of ['tell', 'live'] as const) {
    it(`RED FIRST: in its ${phase}, a hazard whose word is 'spent' says 'spent' on its mark and on the mark's line; with no word and with 'hurting' nothing`, () => {
      const m = made();
      const spent = disc(m, phase, SPENT, -1 / 2);
      const hurting = disc(m, phase, HURTING, 0);
      const plain = disc(m, phase, undefined, 1 / 2);
      expect([seenSpent(spent), seenSpent(hurting), seenSpent(plain)]).toEqual([true, false, false]);
      m.model.tick(m.state, []);
      for (const share of SHARES) {
        const list = copy(m.model.list(m.state, share));
        const what = `the picture at ${share}`;
        const of = rowsOf(list, spent);
        expect(of.length, what).toBeGreaterThan(0);
        expect(of.map((o) => o.seen), what).toEqual(of.map(() => SPENT));
        // The mark's line, listed once more (addendum 029), carries the word as the first does.
        if (of.some((o) => o.line === true)) expect(of.filter((o) => o.line === true).every((o) => o.seen === SPENT), what).toBe(true);
        for (const h of [hurting, plain]) {
          const none = rowsOf(list, h);
          expect(none.length, what).toBeGreaterThan(0);
          expect(none.map((o) => o.seen), what).toEqual(none.map(() => undefined));
        }
        // Never 'hurting' on an item, and no word on any other thing of the picture.
        expect(list.filter((o) => (o.seen as string | undefined) === HURTING).length, what).toBe(0);
        expect(list.filter((o) => o.seen !== undefined).every((o) => ROWS.includes(o.kind) && o.id === spent.id), what).toBe(true);
      }
    }, TEST_MS);
  }

  it('RED FIRST: a neutral notice (the row `warning`) and the Muster Line\'s band (a second item of the row `hazard`) say it too; a shot says nothing', () => {
    const m = made();
    const tick = m.state.clock.tick;
    const boss = m.state.boss!.enemyId;
    // A notice that hurts nobody: the director's ground mark, listed in the row `warning`.
    const notice = addHazard(m.state, {
      ownerId: -1, owner: 'enemies', attack: 'a notice of the test', class: 'Hit', phase: 'tell', raw: 0,
      shape: { kind: 'circle', x: m.x - m.ringR / 2, y: m.y, r: m.ringR / 8 },
      liveAt: tick + SPAN, endAt: tick + SPAN * 2, once: true, own: {}, tellAt: tick - SPAN, seen: SPENT,
    });
    // One side of the Muster Line, live: its printed mark and the band where it hurts.
    const r = m.ringR / 16;
    const side = addHazard(m.state, {
      ownerId: boss, owner: 'boss', attack: musterAttack(), class: 'Hit', phase: 'live',
      shape: { kind: 'capsule', x0: m.x, y0: m.y + m.ringR / 8, x1: m.x, y1: m.y + m.ringR / 2, r },
      liveAt: tick - 1, endAt: tick + SPAN, once: true, own: {}, tellAt: tick - SPAN, seen: SPENT,
      mark: { kind: 'stampede', shape: shapeBox(m.x + r, m.y + m.ringR / 4, m.x + m.ringR / 2, m.y + m.ringR / 4, m.ringR / 8), from: tick - SPAN },
    });
    // A shot in flight: a missile of an enemy, its item of the kind `shot`.
    const shot = addHazard(m.state, {
      ownerId: boss, owner: 'boss', attack: 'a shot of the test', class: 'Hit', phase: 'live',
      shape: { kind: 'capsule', x0: m.x + m.ringR / 4, y0: m.y - m.ringR / 4, x1: m.x + m.ringR / 3, y1: m.y - m.ringR / 4, r: m.ringR / 64 },
      liveAt: tick - 1, endAt: tick + SPAN, once: true, own: {}, seen: SPENT,
    });
    m.model.tick(m.state, []);
    const list = copy(m.model.list(m.state, 0));
    const noticed = rowsOf(list, notice);
    expect(noticed.map((o) => o.kind)).toContain('warning');
    expect(noticed.every((o) => o.seen === SPENT)).toBe(true);
    const sides = rowsOf(list, side).filter((o) => o.line !== true);
    // Its printed mark, and the band with no word of a mark.
    expect(sides.map((o) => o.mark !== undefined)).toEqual([true, false]);
    expect(sides.map((o) => o.seen)).toEqual([SPENT, SPENT]);
    const flown = list.filter((o) => o.kind === 'shot' && o.id === shot.id);
    expect(flown.length).toBe(1);
    expect(flown[0]!.seen).toBeUndefined();
    expect(list.filter((o) => o.seen !== undefined).every((o) => ROWS.includes(o.kind))).toBe(true);
  }, TEST_MS);

  it('RED FIRST: the word comes on the tick the hazard is spent and is gone with the hazard: the picture after says nothing where it stood', () => {
    const m = made();
    const strike = disc(m, 'live', HURTING);
    m.model.tick(m.state, []);
    expect(rowsOf(m.model.list(m.state, 0), strike).every((o) => o.seen === undefined)).toBe(true);
    // The rider's rule spends it: its phase stays, its word turns.
    strike.seen = SPENT;
    m.state.clock.tick++;
    m.model.tick(m.state, []);
    const after = rowsOf(m.model.list(m.state, 0), strike);
    expect(after.length).toBeGreaterThan(0);
    expect(after.every((o) => o.seen === SPENT)).toBe(true);
    // It ends; another strike with no word stands in its place of the list.
    m.state.hazards = [];
    const next = disc(m, 'live', undefined);
    m.state.clock.tick++;
    m.model.tick(m.state, []);
    const list = m.model.list(m.state, 0);
    expect(rowsOf(list, next).length).toBeGreaterThan(0);
    expect(list.every((o) => o.seen === undefined)).toBe(true);
  }, TEST_MS);
});
