// THE FLASH MADE AT THE DRAW, THE PAINTER'S SIDE (the lead's order of Dec 4, 2026, 6:56 PM MT: "lay sink.shapeOf
// where the sink has it and the stored flash frame where it has not, red first, by your flashFrom and
// FLASH.stored"; "BOTH WAYS STAND this round: no flash frame leaves a pack"). The sink's word is the contract's
// (src/contracts/world.ts, WorldSink.shapeOf, ruled 6:52 PM MT): "the frame's own alpha in the colour ... laid where
// and as `picture` lays the frame ... The numbers are `picture`'s own in `picture`'s order"; "Absent: this sink
// cannot make it ..., and a painter then lays its stored frame by `picture`, as it did before the word."
// This file holds the painter of the bodies to it: every flash frame it lays (the hit's white, the reduced hit's
// tint, the ice's wash, the rim's lines round an elite), with the word and without it, call for call.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { PAINTED } from '../../../src/world/bodies/index';
import { FLASH, flashFrom } from '../../../src/world/bodies/flash';
import { GLASS } from '../../../src/world/bodies/ice';
import { FLASHING_REDUCED } from '../../../src/world/bodies/plan';
import { regularBody, regularPainter } from '../../../src/world/bodies/regular';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const BOAR = PAINTED[0]!;
const ELITE = PAINTED.find((b) => b.elite && b.id === BOAR.id)!;
/** How many moments of a body are looked at: enough for every key of a loop and for a head on its way. No number of the game. */
const MOMENTS = 240;
const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: BOAR.id, form: 'regular', t: 0, value: 1, flags: 0, ...over });
/** One call of a sink: by `picture` or by `shapeOf`, the frame and the numbers in the contract's own order. */
type Call = { by: 'picture' | 'shapeOf'; frame: string; numbers: readonly (number | boolean | undefined)[] };
function sink(now: number, word: boolean, flashing?: string): { calls: Call[]; sink: WorldSink } {
  const calls: Call[] = [];
  const s: WorldSink = {
    now,
    ...(flashing === undefined ? {} : { flashing }),
    add: () => undefined,
    picture: (frame, ...numbers) => { calls.push({ by: 'picture', frame, numbers }); },
    ...(word ? { shapeOf: (frame: string, ...numbers: (number | boolean | undefined)[]) => { calls.push({ by: 'shapeOf', frame, numbers }); } } : {}),
  };
  return { calls, sink: s };
}
/**
 * A book that holds every frame: a body's, its outline's, its flash's, the ice's pieces. A flash frame has its
 * plain frame's shape (the rule, src/world/bodies/flash.ts); a head's layer lies elsewhere key by key, so that it
 * travels (regular.ts, headShift).
 */
const book: FrameBook = (name) => {
  if (name.startsWith(`${GLASS.part}/`)) return { wL: 1, hL: 1, ax: 0.5, ay: 1 };
  const key = Number(name.slice(name.lastIndexOf('-') + 1)) || 0;
  return { wL: 1, hL: 2, ax: name.includes('/head-') || name.includes(`/${FLASH.prefix}head-`) ? 0.5 + key / 16 : 0.5, ay: 0.9 };
};
const isFlash = (frame: string): boolean => frame.slice(frame.indexOf('/') + 1).startsWith(FLASH.prefix);
/** The same body at the same moment, into a sink without the word and into one with it. */
function both(body: ReturnType<typeof regularBody>, over: Partial<WorldItem>, now: number, flashing?: string): { stored: Call[]; made: Call[] } {
  const a = sink(now, false, flashing), b = sink(now, true, flashing);
  regularPainter(body, book)(item(over), a.sink);
  regularPainter(body, book)(item(over), b.sink);
  return { stored: a.calls, made: b.calls };
}
/** Holds a pair call for call; says how many flash frames were made at the draw and how many stayed stored with the word there. */
function hold(stored: Call[], made: Call[]): { made: number; kept: number } {
  let n = 0, kept = 0;
  expect(made).toHaveLength(stored.length);
  for (let i = 0; i < stored.length; i++) {
    const s = stored[i]!, m = made[i]!;
    expect(s.by).toBe('picture');
    const from = isFlash(s.frame) ? flashFrom(s.frame) : null;
    if (from === null) {
      // not a flash frame, or a flash the draw cannot make (FLASH.stored): laid by `picture`, the same call
      expect(m).toEqual(s);
      if (isFlash(s.frame)) kept++;
    } else {
      // the plain frame's shape, the same numbers in the same order, in the same place of the order
      expect(m).toEqual({ by: 'shapeOf', frame: from, numbers: s.numbers });
      n++;
    }
  }
  return { made: n, kept };
}

describe('THE FLASH MADE AT THE DRAW, the painter\'s side: sink.shapeOf where the sink has it, the stored frame where it has not', () => {
  const regular = regularBody(BOAR.id, BOAR.part), elite = regularBody(ELITE.id, ELITE.part, true);

  it('a sink without the word is laid as before the word: every flash by `picture`, by its stored frame\'s name', () => {
    const { stored } = both(regular, { flags: FLAG.flash }, 0);
    expect(stored.filter((c) => isFlash(c.frame))).toHaveLength(1);
    expect(stored.every((c) => c.by === 'picture')).toBe(true);
  });

  it('THE HIT\'S WHITE on a regular: the key\'s own frame by shapeOf, the numbers `picture` would have had, in the flash\'s place of the order; no `flash-` frame is asked of the sheets', () => {
    for (let now = 0; now < MOMENTS; now++) {
      const { stored, made } = both(regular, { flags: FLAG.flash }, now);
      expect(hold(stored, made)).toEqual({ made: 1, kept: 0 });
      expect(made.some((c) => isFlash(c.frame))).toBe(false);
      const flash = made.find((c) => c.by === 'shapeOf')!;
      // the shape of the key the body stands in at this moment: the frame laid as its body
      expect(made.some((c) => c.by === 'picture' && c.frame === flash.frame)).toBe(true);
    }
  });

  it('THE REDUCED HIT\'S TINT (the player\'s `flashing`, reduced): the same shape by shapeOf in the tint\'s colour and opacity', () => {
    const { stored, made } = both(regular, { flags: FLAG.flash }, 0, FLASHING_REDUCED);
    expect(hold(stored, made)).toEqual({ made: 1, kept: 0 });
  });

  it('THE ICE\'S WASH over a held body in the painted ice, alone and under a hit: by shapeOf', () => {
    for (const flags of [FLAG.stunned, FLAG.stunned | FLAG.flash]) {
      const { stored, made } = both(regular, { flags }, 7);
      const n = hold(stored, made);
      expect(n.kept).toBe(0);
      expect(n.made).toBe(flags === FLAG.stunned ? 1 : 2);
    }
  });

  it('THE RIM\'S LINES round an elite whose head does not travel: every copy of the shape by shapeOf', () => {
    let whole = 0;
    for (let now = 0; now < MOMENTS; now++) {
      const { stored, made } = both(elite, { form: 'elite', flags: FLAG.flash }, now);
      const n = hold(stored, made);
      if (n.kept === 0) { whole++; expect(n.made).toBeGreaterThan(1); }
    }
    expect(whole).toBeGreaterThan(0);
  });

  it('THE STORED LAYERS (FLASH.stored: an elite\'s head on its way and what stays) are laid by `picture` with the word there too: their plain frames hold their outline', () => {
    let travelling = 0;
    for (let now = 0; now < MOMENTS; now++) {
      const { stored, made } = both(elite, { form: 'elite', flags: FLAG.flash }, now);
      const n = hold(stored, made);
      if (n.kept === 0) continue;
      travelling++;
      // while the head travels every flash laid is a layer's: none is made
      expect(n.made).toBe(0);
      for (const c of made.filter((m) => isFlash(m.frame))) expect(FLASH.stored.some((layer) => c.frame.includes(`/${FLASH.prefix}${layer}`))).toBe(true);
      expect(made.some((c) => c.by === 'shapeOf')).toBe(false);
    }
    expect(travelling).toBeGreaterThan(0);
  });

  it('a dying body, a fading one, a mirrored one and a body with no hit: the two sinks are laid call for call, and where nothing flashes the word is never asked', () => {
    for (const over of [{ deadAt: 3 }, { flags: FLAG.untargetable | FLAG.flash }, { facing: -1 as const, flags: FLAG.flash }, {}] as Partial<WorldItem>[]) {
      for (const body of [regular, elite]) {
        const { stored, made } = both(body, { ...over, form: body === elite ? 'elite' : 'regular' }, 12);
        hold(stored, made);
        if (!stored.some((c) => isFlash(c.frame))) expect(made.some((c) => c.by === 'shapeOf')).toBe(false);
      }
    }
  });
});
