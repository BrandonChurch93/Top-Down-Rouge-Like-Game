// THE FLASH MADE AT THE DRAW, THE PAINTER'S SIDE (the lead's order of Dec 4, 2026, 6:56 PM MT: "lay sink.shapeOf
// where the sink has it and the stored flash frame where it has not, red first, by your flashFrom and
// FLASH.stored"; "BOTH WAYS STAND this round: no flash frame leaves a pack"). The sink's word is the contract's
// (src/contracts/world.ts, WorldSink.shapeOf, ruled 6:52 PM MT): "the frame's own alpha in the colour ... laid where
// and as `picture` lays the frame ... The numbers are `picture`'s own in `picture`'s order"; "Absent: this sink
// cannot make it ..., and a painter then lays its stored frame by `picture`, as it did before the word."
// This file holds the painter of the bodies to it: every flash it lays (the hit's white, the reduced hit's
// tint, the ice's wash, the rim's lines round an elite), with the word and without it, call for call.
// SINCE THE LEAD'S RULING OF Dec 4, 2026, 11:12 PM MT ("your 135 makeable frames leave part.json ...; the sink
// without the word that then lays no flash is named by you to the contract builder as a line of the contract")
// THE SECOND WAY IS GONE for the flash the draw can make: no pack holds its frame (flash-out.test.ts), so the
// painter asks the sheets for no such frame, lays it by `shapeOf` by the plain frame's own numbers, and A SINK
// WITHOUT THE WORD IS LAID NO SUCH FLASH. The layers of FLASH.stored are laid by `picture`, word or no word.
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
/** Keep each sink's arguments after the frame in contract order. Only picture has cutFoot before bend. */
type Tail<K extends 'picture' | 'shapeOf'> = Parameters<NonNullable<WorldSink[K]>> extends [string, ...infer T] ? T : never;
type Call =
  | { by: 'picture'; frame: string; numbers: Readonly<Tail<'picture'>> }
  | { by: 'shapeOf'; frame: string; numbers: Readonly<Tail<'shapeOf'>> };
function sink(now: number, word: boolean, flashing?: string): { calls: Call[]; sink: WorldSink } {
  const calls: Call[] = [];
  const s: WorldSink = {
    now,
    ...(flashing === undefined ? {} : { flashing }),
    add: () => undefined,
    picture: (frame, ...numbers) => { calls.push({ by: 'picture', frame, numbers }); },
    ...(word ? { shapeOf: (frame: string, ...numbers: Tail<'shapeOf'>) => { calls.push({ by: 'shapeOf', frame, numbers }); } } : {}),
  };
  return { calls, sink: s };
}
/**
 * A book that holds every frame a pack holds: a body's, its outline's, the stored layers' flash, the ice's pieces;
 * and NO flash the draw can make (flash-out.test.ts: no pack holds one). It writes down what it was asked. A
 * head's layer lies elsewhere key by key, so that it travels (regular.ts, headShift).
 */
const asked: string[] = [];
const book: FrameBook = (name) => {
  asked.push(name);
  if (name.startsWith(`${GLASS.part}/`)) return { wL: 1, hL: 1, ax: 0.5, ay: 1 };
  if (isFlash(name) && flashFrom(name) !== null) return null;
  const key = Number(name.slice(name.lastIndexOf('-') + 1)) || 0;
  return { wL: 1, hL: 2, ax: name.includes('/head-') || name.includes(`/${FLASH.prefix}head-`) ? 0.5 + key / 16 : 0.5, ay: 0.9 };
};
function isFlash(frame: string): boolean { return frame.slice(frame.indexOf('/') + 1).startsWith(FLASH.prefix); }
/** The same body at the same moment, into a sink without the word and into one with it. */
function both(body: ReturnType<typeof regularBody>, over: Partial<WorldItem>, now: number, flashing?: string): { wordless: Call[]; made: Call[] } {
  const a = sink(now, false, flashing), b = sink(now, true, flashing);
  regularPainter(body, book)(item(over), a.sink);
  regularPainter(body, book)(item(over), b.sink);
  return { wordless: a.calls, made: b.calls };
}
/** Where in `picture`'s numbers (after the frame's name: x, y, sx, sy, rot, tint, alpha, ax, ay) the size, the turn and the anchor stand. */
const SHAPE_AT = [2, 3, 4, 7, 8] as const;
/**
 * Holds a pair: the sink without the word is laid what the sink with it is laid, call for call, but for the made
 * shapes, of which it is laid none. Every made shape is a plain frame's (never a `flash-` name), with the size,
 * the turn and the anchor of that frame as the body's own picture of it at this moment has them; every `flash-`
 * frame laid by `picture` is a layer of FLASH.stored. Says how many were made and how many layers were laid stored.
 */
function hold(wordless: Call[], made: Call[]): { made: number; kept: number } {
  expect(wordless.every((c) => c.by === 'picture')).toBe(true);
  expect(made.filter((c) => c.by === 'picture')).toEqual(wordless);
  expect(made.every((c) => (c.by === 'picture' ? c.numbers[11] : c.numbers[10]) === undefined)).toBe(true);
  let n = 0, kept = 0;
  for (const c of made) {
    if (c.by === 'shapeOf') {
      expect(isFlash(c.frame), c.frame).toBe(false);
      const own = made.find((m) => m.by === 'picture' && m.frame === c.frame);
      expect(own, `${c.frame} is laid as the body at this moment`).toBeDefined();
      expect(SHAPE_AT.map((i) => c.numbers[i])).toEqual(SHAPE_AT.map((i) => own!.numbers[i]));
      n++;
    } else if (isFlash(c.frame)) {
      expect(flashFrom(c.frame), `${c.frame} is laid by picture`).toBeNull();
      kept++;
    }
  }
  return { made: n, kept };
}

describe('THE FLASH MADE AT THE DRAW, the painter\'s side: sink.shapeOf where the sink has it; no flash the draw can make where it has not', () => {
  const regular = regularBody(BOAR.id, BOAR.part), elite = regularBody(ELITE.id, ELITE.part, true);

  it('A SINK WITHOUT THE WORD IS LAID NO FLASH THE DRAW CAN MAKE: a hit regular is laid its shadow, its key and its outline, and nothing of the hit', () => {
    const { wordless, made } = both(regular, { flags: FLAG.flash }, 0);
    expect(wordless.some((c) => isFlash(c.frame))).toBe(false);
    expect(wordless.every((c) => c.by === 'picture')).toBe(true);
    // RED CONTROL: the sink with the word is laid the hit
    expect(made.filter((c) => c.by === 'shapeOf')).toHaveLength(1);
  });

  it('the painter asks the sheets for NO flash frame the draw can make, with the word or without it', () => {
    asked.length = 0;
    for (let now = 0; now < MOMENTS; now++) {
      both(regular, { flags: FLAG.flash | FLAG.stunned }, now);
      both(elite, { form: 'elite', flags: FLAG.flash }, now);
    }
    expect(asked.length).toBeGreaterThan(0);
    expect([...new Set(asked.filter((name) => isFlash(name) && flashFrom(name) !== null))]).toEqual([]);
  });

  it('THE HIT\'S WHITE on a regular: the key\'s own frame by shapeOf, by that frame\'s own size, turn and anchor, after the body and its outline', () => {
    for (let now = 0; now < MOMENTS; now++) {
      const { wordless, made } = both(regular, { flags: FLAG.flash }, now);
      expect(hold(wordless, made)).toEqual({ made: 1, kept: 0 });
      // the last thing laid, where the stored frame was laid before the ruling
      expect(made[made.length - 1]!.by).toBe('shapeOf');
    }
  });

  it('THE REDUCED HIT\'S TINT (the player\'s `flashing`, reduced): the same shape by shapeOf in the tint\'s colour and opacity', () => {
    const { wordless, made } = both(regular, { flags: FLAG.flash }, 0, FLASHING_REDUCED);
    expect(hold(wordless, made)).toEqual({ made: 1, kept: 0 });
  });

  it('THE ICE\'S WASH over a held body in the painted ice, alone and under a hit: by shapeOf', () => {
    for (const flags of [FLAG.stunned, FLAG.stunned | FLAG.flash]) {
      const { wordless, made } = both(regular, { flags }, 7);
      const n = hold(wordless, made);
      expect(n.kept).toBe(0);
      expect(n.made).toBe(flags === FLAG.stunned ? 1 : 2);
    }
  });

  it('THE RIM\'S LINES round an elite whose head does not travel: every copy of the shape by shapeOf', () => {
    let whole = 0;
    for (let now = 0; now < MOMENTS; now++) {
      const { wordless, made } = both(elite, { form: 'elite', flags: FLAG.flash }, now);
      const n = hold(wordless, made);
      if (n.kept === 0) { whole++; expect(n.made).toBeGreaterThan(1); }
    }
    expect(whole).toBeGreaterThan(0);
  });

  it('THE STORED LAYERS (FLASH.stored: an elite\'s head on its way and what stays) are laid by `picture`, with the word and without it: their plain frames hold their outline', () => {
    let travelling = 0;
    for (let now = 0; now < MOMENTS; now++) {
      const { wordless, made } = both(elite, { form: 'elite', flags: FLAG.flash }, now);
      const n = hold(wordless, made);
      if (n.kept === 0) continue;
      travelling++;
      // while the head travels every flash laid is a layer's: none is made, and the two sinks are laid the same
      expect(n.made).toBe(0);
      expect(made).toEqual(wordless);
      for (const c of made.filter((m) => isFlash(m.frame))) expect(FLASH.stored.some((layer) => c.frame.includes(`/${FLASH.prefix}${layer}`))).toBe(true);
    }
    expect(travelling).toBeGreaterThan(0);
  });

  it('a dying body, a fading one, a mirrored one and a body with no hit: the two sinks are held call for call, and where nothing flashes the word is never asked', () => {
    for (const over of [{ deadAt: 3 }, { flags: FLAG.untargetable | FLAG.flash }, { facing: -1 as const, flags: FLAG.flash }, {}] as Partial<WorldItem>[]) {
      for (const body of [regular, elite]) {
        const { wordless, made } = both(body, { ...over, form: body === elite ? 'elite' : 'regular' }, 12);
        hold(wordless, made);
        if (((over.flags ?? 0) & FLAG.flash) === 0 && body === regular) expect(made.some((c) => c.by === 'shapeOf')).toBe(false);
      }
    }
  });
});
