// The word teeth (T52, the lead's row of Dec 6, 2026, 5:23 AM MT: "Castellan Vane's Pike Wall lanes say the
// word teeth while their tell runs ... you write it for the Pike Wall alone, red first").
//
// The plan: V3 "Tell: Stampede lane silhouette in two segments, 1.25 s. The fill slides from the wide gap
// outward to the rim, with short iron teeth ticking upward inside it" (game-plan/ENEMIES-lords.md l.86). The
// contract's word (src/sim/contract/types.ts, DANGER_MARK_KINDS; agent/contract-t52 1fb0a78e): 'teeth' is
// Hazard.mark.kind in place of the lane's own word; "The teeth run with the lane as the fill slides, from its
// first end (a box's middle less its half vector ...) to its far end"; the word stays on the mark through the
// strike; its bounds are teethStrays.
//
// No number of the game is typed here: the measures are the plan's own lines (plan-lords.ts).
import { describe, expect, it, vi } from 'vitest';
import { teethStrays } from '../../../../src/sim/contract/index';
import type { BoxShape, DangerMarkKind, Hazard } from '../../../../src/sim/contract/index';
import { NEAR, enter, hazards, kit, lordFixture, own, rideRound, tick, toPhase, until } from './helpers';
import type { LordFixture } from './helpers';
import { planCard, take } from './plan-lords';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const V3 = 'V3. Pike Wall, Castellan Vane';
/** The contract's word, as a word of its list. */
const TEETH: DangerMarkKind = 'teeth';
const PIKE_WALL = V3.slice(V3.indexOf('. ') + 2, V3.indexOf(','));

const [gap] = take(V3, 'When', 'leaving a NUM L gap at the center');
const [, , wide] = take(V3, 'Strike', '^NUM s, Heavy once at NUM s when the pike tips breach inside the two NUM L wide segments');

/** Vane at the first tick of the Pike Wall's tell (Phase II, its first slot). */
function atV3(): { f: LordFixture; rows: Hazard[] } {
  const f = lordFixture();
  enter(f);
  toPhase(f, 2);
  expect(own(f)).toMatchObject({ phase: 2, step: 'tell', card: 'V3' });
  return { f, rows: hazards(f) };
}

describe('the Pike Wall\'s two rows say the word teeth', () => {
  it('the plan names the teeth in the Pike Wall\'s Tell', () => {
    expect(planCard(V3)['Tell']!.text).toMatch(/Stampede lane.*\bteeth\b/);
  });

  it('from the tell\'s first tick: both rows, the mark from that tick', () => {
    const { f, rows } = atV3();
    expect(rows).toHaveLength(2);
    expect(rows.map((h) => h.mark?.kind)).toEqual([TEETH, TEETH]);
    expect(rows.map((h) => h.mark?.from)).toEqual([own(f).from, own(f).from]);
    expect(own(f).from).toBe(f.state.clock.tick);
  });

  it('the word stays on the mark through the tell and the strike, and the mark\'s box does not move', () => {
    const { f, rows } = atV3();
    const boxes = rows.map((h) => ({ ...h.mark!.shape }));
    let told = 0;
    let live = 0;
    until(f, () => {
      const now = hazards(f);
      if (own(f).step !== 'tell' && own(f).step !== 'strike') return true;
      for (const [i, h] of now.entries()) {
        expect([f.state.clock.tick, h.mark?.kind]).toEqual([f.state.clock.tick, TEETH]);
        expect([f.state.clock.tick, h.mark?.shape]).toEqual([f.state.clock.tick, boxes[rows.indexOf(h) >= 0 ? rows.indexOf(h) : i]]);
        if (h.phase === 'tell') told += 1;
        if (h.phase === 'live') live += 1;
      }
      return false;
    }, 'the Pike Wall\'s strike ends');
    expect(told).toBeGreaterThan(0);
    expect(live).toBeGreaterThan(0);
  });

  it('each row\'s box runs "from the wide gap outward to the rim": its first end, the middle less the half vector, at half the gap from the ring\'s middle, its far end on the rim', () => {
    const { f, rows } = atV3();
    const ring = f.state.boss!.ring!;
    for (const h of rows) {
      const b = h.mark?.shape as BoxShape | undefined;
      expect(b?.kind).toBe('box');
      const first = Math.hypot(b!.x - b!.hx - ring.x, b!.y - b!.hy - ring.y);
      const far = Math.hypot(b!.x + b!.hx - ring.x, b!.y + b!.hy - ring.y);
      expect(first).toBeCloseTo(gap! / 2);
      expect(far).toBeCloseTo(ring.r);
      expect(b!.w + b!.w).toBeCloseTo(wide!);
    }
  });

  it('the contract\'s bounds of the word (teethStrays) are asked of both rows on every tick they stand: none broken', () => {
    const { f } = atV3();
    const faults: string[] = [];
    let asked = 0;
    until(f, () => {
      if (own(f).step !== 'tell' && own(f).step !== 'strike') return true;
      for (const h of hazards(f)) {
        asked += 1;
        for (const fault of teethStrays(h, f.state.boss)) faults.push(`tick ${f.state.clock.tick}: ${fault}`);
      }
      return false;
    }, 'the Pike Wall\'s strike ends');
    expect(faults).toEqual([]);
    expect(asked).toBeGreaterThan(0);
  });
});

describe('the word is the Pike Wall\'s alone', () => {
  it('through all of Vane\'s three phases no hazard of another card of his says it, and every hazard that says it is the Pike Wall\'s', () => {
    const f = lordFixture();
    enter(f);
    const ring = f.state.boss!.ring!;
    const said = new Map<string, number>();
    // Long enough for each phase's loop to come round: a limit of the test, no number of the game.
    const span = f.ctx.ticks(f.data.number('lord_arrival_s')) / kit(f).phases / 8;
    let angle = 0;
    for (let phase = 1; phase <= kit(f).phases; phase++) {
      toPhase(f, phase);
      for (let i = 0; i < span; i++) {
        angle += NEAR;
        rideRound(f, ring.r / 4, angle);
        tick(f);
        for (const h of f.state.hazards) if (h.mark?.kind === TEETH) said.set(h.attack, (said.get(h.attack) ?? 0) + 1);
      }
    }
    expect([...said.keys()]).toEqual([PIKE_WALL]);
  });
});
