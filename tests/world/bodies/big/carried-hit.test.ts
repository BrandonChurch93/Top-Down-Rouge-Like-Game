// THE HIT ON THE WARCHIEF WHILE THE STANDARD IS IN HIS FIST (src/world/bodies/big/carried.ts, layCarried): the hit's
// white is laid over the standard too, as over a body's weapon (./layered.ts: "the flash of a hit over body and
// weapon"), so that no banner stands in full colour behind a figure gone white. Every number is the bodies' own.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import { reducedHitTint } from '../../../../src/world/bodies/plan';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { STRONGER_PICTURE, attackOf } from '../../../../src/world/bodies/big/big';
import { carriedAt, warchiefPainter } from '../../../../src/world/bodies/big/carried';
import { hitPulseRgb, partKeys } from '../../../../src/world/bodies/big/plan';
import { STORED_SHAPE } from '../../../../src/world/bodies/big/shape';
import { STANDARD_PART, standardBody, standardKeyAt, strongerStandardKey } from '../../../../src/world/bodies/big/standard';
import { WARCHIEF_PART, warchiefBody } from '../../../../src/world/bodies/big/warchief';

const P = WARCHIEF_PART, S = STANDARD_PART;
const body = warchiefBody(), standard = standardBody(S), keys = partKeys(P);
const roar = attackOf(body.clips, 'roar')!;
const T0 = 1000, WHITE = 0xffffff;
/** A picture's own numbers with the pulse's colour in the place of its plain white: what a hit's shape over it is laid by. */
const pulsed = (numbers: readonly number[]): number[] => numbers.map((n, i) => (i === 5 ? hitPulseRgb() : n));
/** The words the player's `flashing` takes (game-plan/GAME-PLAN-settings.md l.36), as src/world/bodies/plan.ts reads them. */
const REDUCED = 'reduced', OFF = 'off';

type Call = { how: 'picture' | 'shape'; frame: string; numbers: number[] };
/** A book that holds every key on one box, a stored shape (`flash-`) on a box of its own where `stored` says so. */
const bookOf = (stored: boolean): FrameBook => (name) => {
  if (name === SHADOW_FRAME) return { wL: 2, hL: 0.5, ax: 0.5, ay: 0.5 };
  if (name.includes(`/${STORED_SHAPE}`)) return stored ? { wL: 2.5, hL: 6.5, ax: 0.5, ay: 1 } : null;
  return name.startsWith(`${S}/`) ? { wL: 2, hL: 6, ax: 0.5, ay: 1 } : { wL: 3, hL: 4, ax: 0.5, ay: 0.9 };
};
function laid(item: WorldItem, now: number, over: { flashing?: string; shapes?: boolean; stored?: boolean; plain?: boolean } = {}): Call[] {
  const calls: Call[] = [];
  const sink = {
    now, flashing: over.flashing,
    picture: (frame: string, ...numbers: number[]) => { calls.push({ how: 'picture', frame, numbers }); },
    ...(over.shapes === false ? {} : { shapeOf: (frame: string, ...numbers: number[]) => { calls.push({ how: 'shape', frame, numbers }); } }),
  } as unknown as WorldSink;
  const whole = bookOf(over.stored === true);
  // (`plain`: a pack that holds no key of the stronger form's standard, neither picture, edge nor stored shape)
  const book: FrameBook = over.plain !== true ? whole : (name) => (name.startsWith(`${S}/`) && strongerStandardKey(name.slice(S.length + 1).replace(/^edge-/, '').replace(STORED_SHAPE, '')) ? null : whole(name));
  warchiefPainter(body, standard, book)(item, sink);
  return calls;
}
const telling = (over: Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 5, x: 10, y: 20, x2: 0, y2: 0, size: body.radiusL, size2: 0, angle: 0, arc: 0, facing: 1, flags: 0, look: keys.look, form: keys.form, state: 'tell', card: roar.names[2], stateSince: T0, until: T0 + roar.tell.ticks, ...over } as unknown as WorldItem);
/** A tick inside the tell's key `n`, from 1. */
const tellAt = (n: number): number => T0 + roar.tell.starts[n - 1]! + 1;
const words = (calls: Call[]): string[] => calls.map((c) => `${c.how} ${c.frame}`);

describe('the hit\'s white over the standard in the Warchief\'s fist', () => {
  it('with no hit: no shape of the standard and none of him', () => {
    for (const n of [1, 3]) expect(laid(telling(), tellAt(n)).filter((c) => c.how === 'shape')).toEqual([]);
  });

  it('hit while he lifts it: the standard\'s own key in white, laid over the standard and behind his body, hung on the same point, turned and sized as its picture', () => {
    const now = tellAt(3), key = standardKeyAt(standard, now)!;
    const calls = laid(telling({ flags: FLAG.flash, hitAt: now }), now);
    expect(words(calls)).toEqual([`picture ${SHADOW_FRAME}`, `picture ${S}/${key}`, `picture ${S}/edge-${key}`, `shape ${S}/${key}`, `picture ${P}/roar-tell-3`, `picture ${P}/edge-roar-tell-3`, `shape ${P}/roar-tell-3`]);
    expect(carriedAt('roar-tell-3')!.lifted).toBe(true);
    // the picture's own numbers, but for its colour: the pulse's, the data's `HitFlash_rgb` (addendum 047)
    expect(calls[1]!.numbers[5]).toBe(WHITE);
    expect(calls[3]!.numbers).toEqual(pulsed(calls[1]!.numbers));
  });

  it('hit while the pole stands on the ground through his fist: the same, over the standard and not over its shadow', () => {
    const now = tellAt(1), key = standardKeyAt(standard, now)!;
    const calls = laid(telling({ flags: FLAG.flash, hitAt: now }), now);
    expect(carriedAt('roar-tell-1')!.lifted).toBe(false);
    const picture = calls.find((c) => c.how === 'picture' && c.frame === `${S}/${key}`)!, shapes = calls.filter((c) => c.how === 'shape' && c.frame.startsWith(`${S}/`));
    expect(shapes.map((c) => c.frame)).toEqual([`${S}/${key}`]);
    expect(shapes[0]!.numbers).toEqual(pulsed(picture.numbers));
  });

  it('pales with him while he is no target, and is mirrored with him', () => {
    const now = tellAt(3), key = standardKeyAt(standard, now)!;
    const calls = laid(telling({ flags: FLAG.flash | FLAG.untargetable, hitAt: now, facing: -1 }), now);
    const picture = calls.find((c) => c.how === 'picture' && c.frame === `${S}/${key}`)!, shape = calls.find((c) => c.how === 'shape' && c.frame === `${S}/${key}`)!;
    expect(picture.numbers[6]).toBeLessThan(1);
    expect(picture.numbers[2]).toBeLessThan(0);
    expect(shape.numbers).toEqual(pulsed(picture.numbers));
  });

  it('under the player\'s `flashing` reduced: the bodies\' tint in its place for the tint\'s own time from the hit, then nothing; under off: nothing', () => {
    const tint = reducedHitTint(), hitAt = tellAt(3), key = standardKeyAt(standard, hitAt)!;
    const during = laid(telling({ flags: FLAG.flash, hitAt }), hitAt, { flashing: REDUCED }).find((c) => c.how === 'shape' && c.frame === `${S}/${key}`)!;
    expect(during.numbers[5]).toBe(tint.rgb);
    expect(during.numbers[6]).toBe(tint.alpha);
    const after = hitAt + tint.ticks;
    expect(body.poseAt!({ id: 5, open: false, state: 'tell', card: roar.names[2], stateSince: T0, until: T0 + roar.tell.ticks }, after).frame).toBe('roar-tell-3');
    // every tick of the tint's own time, not its two ends alone (the keeper's row O4008)
    expect(tint.ticks).toBeGreaterThan(1);
    for (let t = 1; t < tint.ticks; t += 1) {
      const at = laid(telling({ flags: FLAG.flash, hitAt }), hitAt + t, { flashing: REDUCED }).filter((c) => c.how === 'shape' && c.frame.startsWith(`${S}/`));
      expect(at, `tick ${t} from the hit`).toHaveLength(1);
      expect(at[0]!.numbers[5]).toBe(tint.rgb);
    }
    expect(laid(telling({ flags: FLAG.flash, hitAt }), after, { flashing: REDUCED }).filter((c) => c.how === 'shape')).toEqual([]);
    expect(laid(telling({ flags: FLAG.flash, hitAt }), hitAt, { flashing: OFF }).filter((c) => c.how === 'shape')).toEqual([]);
  });

  it('with a sink that makes no shape and a pack that stores one: the stored shape of the standard\'s key, by its own size, hung on the grip as the picture is', () => {
    const now = tellAt(3), key = standardKeyAt(standard, now)!;
    const calls = laid(telling({ flags: FLAG.flash, hitAt: now }), now, { shapes: false, stored: true });
    const picture = calls.find((c) => c.frame === `${S}/${key}`)!, shape = calls.find((c) => c.frame === `${S}/${STORED_SHAPE}${key}`)!;
    const book = bookOf(true), f = book(`${S}/${key}`)!, g = book(`${S}/${STORED_SHAPE}${key}`)!;
    const grip = carriedAt('roar-tell-3')!.grip;
    expect(calls.indexOf(shape)).toBeGreaterThan(calls.indexOf(picture));
    expect(calls.indexOf(shape)).toBeLessThan(calls.findIndex((c) => c.frame === `${P}/roar-tell-3`));
    expect(shape.numbers.slice(0, 2)).toEqual(picture.numbers.slice(0, 2));
    expect(shape.numbers.slice(2, 4)).toEqual([g.wL, g.hL]);
    expect(shape.numbers[4]).toBe(picture.numbers[4]);
    expect(picture.numbers[8]).toBeCloseTo(f.ay - grip / f.hL, 9);
    expect(shape.numbers[8]).toBeCloseTo(g.ay - grip / g.hL, 9);
  });
  it('the stronger form\'s standard under a hit: its own key in white and no shape of the plain one; with a pack that lacks its keys, the plain one\'s', () => {
    const now = tellAt(3), plain = standardKeyAt(standard, now)!, strong = standardKeyAt(standard, now, true)!;
    expect(strong).not.toBe(plain);
    expect(strongerStandardKey(strong)).toBe(true);
    const item = telling({ flags: FLAG.flash, hitAt: now, picture: STRONGER_PICTURE });
    for (const [over, key] of [[{}, strong], [{ plain: true }, plain]] as const) {
      const calls = laid(item, now, over), ofStandard = calls.filter((c) => c.frame.startsWith(`${S}/`));
      expect(ofStandard.map((c) => `${c.how} ${c.frame}`)).toEqual([`picture ${S}/${key}`, `picture ${S}/edge-${key}`, `shape ${S}/${key}`]);
      expect(ofStandard[0]!.numbers[5]).toBe(WHITE);
      expect(ofStandard[2]!.numbers).toEqual(pulsed(ofStandard[0]!.numbers));
    }
    // a sink that makes no shape: the stronger key's stored shape where the pack stores it
    const stored = laid(item, now, { shapes: false, stored: true }).filter((c) => c.frame.startsWith(`${S}/`)).map((c) => c.frame);
    expect(stored).toEqual([`${S}/${strong}`, `${S}/edge-${strong}`, `${S}/${STORED_SHAPE}${strong}`]);
  });
});
