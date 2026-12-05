// O234: the Steel effects under the word of the player's `flashing` (game-plan/GAME-PLAN-settings.md l.36:
// "`reduced` caps luminance pulses and drops bright strike flares; `off` removes all flashes"; l.96: with Reduce
// Motion active the app hands `reduced`, so the painters read the one word, `WorldSink.flashing`).
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { deathFacts, effects, paintedForL } from '../../../src/world/effects/index';
import { ROT_BURST } from '../../../src/world/effects/mutations';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { LOOK, PART, guardSpark, hitSpark, shareOf, steelDeath } from '../../../src/world/effects/steel';

// Every test of this file reads the data through the painters' facts: its time limit is a named number of its own
// (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 ms for a test that reads a pack or a carried file).
const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

type Laid = { piece: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; add: boolean };
function laidBy(paint: (item: WorldItem, sink: WorldSink) => void, it: WorldItem, flashing?: string): Laid[] {
  const laid: Laid[] = [];
  const sink = {
    now: 0,
    add: () => { throw new Error('an effect lays no stand-in shape'); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, _tint: number, alpha: number, _ax?: number, _ay?: number, add?: boolean) => {
      laid.push({ piece: frame.slice(PART.length + 1), x, y, sx, sy, rot, alpha, add: add === true });
    },
    ...(flashing !== undefined ? { flashing } : {}),
  } as unknown as WorldSink;
  paint(it, sink);
  return laid;
}
const every: FrameBook = () => ({ wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'burst', id: 7, x: 3, y: 4, x2: 0, y2: 0, size: paintedForL(), size2: 0, angle: 0, arc: 0, facing: 1, look: 'regular', form: '', t: 0, value: 0, flags: 0, ...over } as WorldItem);
const SHARES = [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
/** The first body id whose death carries the flash (LOOK.flashShare, by the id). */
const LIT = Array.from({ length: 64 }, (_, i) => i + 1).find((id) => shareOf(id, 5) < LOOK.flashShare)!;
const full = (): EffectSettings => ({ blood: true, brightness: 1 });
const dry = (): EffectSettings => ({ blood: false, brightness: 1 });
/** The hearts: the one bright burst of a death and of a hit, and the glint of a guarded hit. */
const HEARTS = new Set(['spark-1', 'spark-2', 'guard-1']);
const others = (l: Laid[]): Laid[] => l.filter((p) => !HEARTS.has(p.piece));
const hearts = (l: Laid[]): Laid[] => l.filter((p) => HEARTS.has(p.piece));
/** What flies off the blow after the heart (steel.ts, debris): light under `on` and `reduced`, paint at or under the cap under `off`. */
const DEBRIS = new Set(['embers', 'spark-3', 'guard-2']);
const steady = (l: Laid[]): Laid[] => l.filter((p) => !HEARTS.has(p.piece) && !DEBRIS.has(p.piece));
const debris = (l: Laid[]): Laid[] => l.filter((p) => DEBRIS.has(p.piece));
/** The light a list adds: the strengths of its pieces laid added, summed. */
const light = (l: Laid[]): number => l.filter((p) => p.add).reduce((sum, p) => sum + p.alpha, 0);
/** Under `off` every piece of the debris lies where it lay under `on`, as paint, at or under the cap and never stronger. */
function heldDebris(on: Laid[], off: Laid[]): number {
  expect(debris(off).length).toBe(debris(on).length);
  debris(off).forEach((d, i) => {
    const was = debris(on)[i]!;
    expect(was.add).toBe(true);
    expect(d.add).toBe(false);
    expect(d.alpha).toBeLessThanOrEqual(LOOK.reducedCap);
    expect(d.alpha).toBeLessThanOrEqual(was.alpha);
    expect({ ...d, alpha: 0, add: true }).toEqual({ ...was, alpha: 0 });
  });
  return debris(off).length;
}
const BODIES: Partial<WorldItem>[] = [{ id: LIT }, { id: 7, form: 'elite' }, { id: 7, form: 'giant' }, { id: LIT, look: 'enemy_la1_gargoyle_hound' }];

describe('the death by Steel under the word of flashing (O234)', () => {
  const deaths = [steelDeath(every, full, paintedForL(), deathFacts()), steelDeath(every, dry, paintedForL(), deathFacts())];

  it('with no word and with `on` lays the heart as light, as before the word was read', () => {
    let seen = 0;
    for (const death of deaths) for (const body of BODIES) for (const t of SHARES) {
      const none = laidBy(death, item({ ...body, t })), on = laidBy(death, item({ ...body, t }), 'on');
      expect(on).toEqual(none);
      for (const h of hearts(none)) { expect(h.add, `t ${t}`).toBe(true); seen++; }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('`reduced` lays the heart as paint and no light, at or under the cap, and every other piece as with `on`', () => {
    let seen = 0;
    for (const death of deaths) for (const body of BODIES) for (const t of SHARES) {
      const on = laidBy(death, item({ ...body, t }), 'on'), red = laidBy(death, item({ ...body, t }), 'reduced');
      expect(others(red)).toEqual(others(on));
      expect(hearts(red).length, `t ${t}`).toBe(hearts(on).length);
      hearts(red).forEach((h, i) => {
        const was = hearts(on)[i]!;
        expect(h.add).toBe(false);
        expect(h.alpha).toBeLessThanOrEqual(LOOK.reducedCap);
        expect(h.alpha).toBeLessThanOrEqual(was.alpha);
        expect({ ...h, alpha: 0, add: true }).toEqual({ ...was, alpha: 0 });
        seen++;
      });
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('`off` lays no heart at all, its embers as paint at or under the cap, and every other piece as with `on`; no piece adds light', () => {
    let dropped = 0, held = 0;
    for (const death of deaths) for (const body of BODIES) for (const t of SHARES) {
      const on = laidBy(death, item({ ...body, t }), 'on'), off = laidBy(death, item({ ...body, t }), 'off');
      expect(hearts(off), `t ${t}`).toEqual([]);
      expect(steady(off)).toEqual(steady(on));
      held += heldDebris(on, off);
      expect(off.filter((p) => p.add)).toEqual([]);
      dropped += hearts(on).length;
    }
    expect(dropped).toBeGreaterThan(0);
    expect(held).toBeGreaterThan(0);
  });

  it('the light added over a death\'s life falls from `on` to `reduced` to `off`, and `off` adds none (the lead, Dec 5, 4:33 AM MT)', () => {
    for (const death of deaths) for (const body of BODIES) {
      const sum = (word: string): number => SHARES.reduce((all, t) => all + light(laidBy(death, item({ ...body, t }), word)), 0);
      const on = sum('on'), red = sum('reduced'), off = sum('off');
      expect(off).toBe(0);
      if (on > 0) { expect(on).toBeGreaterThan(red); expect(red).toBeGreaterThanOrEqual(off); }
    }
    // a lit regular's death: the three stand strictly in order
    const lit = (word: string): number => SHARES.reduce((all, t) => all + light(laidBy(deaths[0]!, item({ id: LIT, t }), word)), 0);
    expect(lit('on')).toBeGreaterThan(lit('reduced'));
    expect(lit('reduced')).toBeGreaterThan(lit('off'));
    expect(lit('off')).toBe(0);
  });

  it('the cap is the rot burst\'s own: the two parts of one death are held alike', () => {
    expect(LOOK.reducedCap).toBe(ROT_BURST.reducedCap);
    expect(LOOK.reducedCap).toBeGreaterThan(0);
    expect(LOOK.reducedCap).toBeLessThan(LOOK.flashAlpha);
  });

  it('reads the word from the sink the scene hands, beside the other settings of the sink', () => {
    const death = steelDeath(every, effects, paintedForL(), deathFacts());
    const on = laidBy(death, item({ id: LIT, t: 0.1 }), 'on'), off = laidBy(death, item({ id: LIT, t: 0.1 }), 'off');
    expect(hearts(on).length).toBe(1);
    expect(hearts(off).length).toBe(0);
    expect(off.filter((p) => p.add)).toEqual([]);
  });
});

describe('the spark of a hit and of a guarded hit under the word of flashing (O234)', () => {
  const hit = hitSpark(every, full, paintedForL()), guard = guardSpark(every, full, paintedForL());
  const IDS = [1, 2, 3, 4, 5, 6, 7, 8];

  it('with no word and with `on` nothing changes', () => {
    for (const id of IDS) for (const t of SHARES) for (const paint of [hit, guard]) {
      expect(laidBy(paint, item({ kind: 'spark', id, t }), 'on')).toEqual(laidBy(paint, item({ kind: 'spark', id, t })));
    }
  });

  it('`reduced` lays the heart as paint and no light, at or under the cap, where it lay, and the other pieces as with `on`', () => {
    let seen = 0;
    for (const id of IDS) for (const t of SHARES) for (const paint of [hit, guard]) {
      const on = laidBy(paint, item({ kind: 'spark', id, t }), 'on'), red = laidBy(paint, item({ kind: 'spark', id, t }), 'reduced');
      expect(others(red)).toEqual(others(on));
      expect(hearts(red).length).toBe(hearts(on).length);
      hearts(red).forEach((h, i) => {
        const was = hearts(on)[i]!;
        expect(h.add).toBe(false);
        expect(h.alpha).toBeLessThanOrEqual(LOOK.reducedCap);
        expect({ ...h, alpha: 0, add: true }).toEqual({ ...was, alpha: 0 });
        seen++;
      });
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('`off` lays no heart: the hit keeps its flying embers, the guarded hit its broken ring, as paint at or under the cap; nothing adds light', () => {
    let kept = 0;
    for (const id of IDS) for (const t of SHARES) for (const paint of [hit, guard]) {
      const on = laidBy(paint, item({ kind: 'spark', id, t }), 'on'), off = laidBy(paint, item({ kind: 'spark', id, t }), 'off');
      expect(hearts(off)).toEqual([]);
      expect(steady(off)).toEqual(steady(on));
      kept += heldDebris(on, off);
      expect(off.filter((p) => p.add)).toEqual([]);
    }
    expect(kept).toBeGreaterThan(0);
  });

  it('the light added over the life of a hit and of a guarded hit: `on` over `reduced` over `off`, and `off` adds none', () => {
    for (const id of IDS) for (const paint of [hit, guard]) {
      const sum = (word: string): number => SHARES.reduce((all, t) => all + light(laidBy(paint, item({ kind: 'spark', id, t }), word)), 0);
      expect(sum('on')).toBeGreaterThan(sum('reduced'));
      expect(sum('reduced')).toBeGreaterThan(sum('off'));
      expect(sum('off')).toBe(0);
    }
  });
});
