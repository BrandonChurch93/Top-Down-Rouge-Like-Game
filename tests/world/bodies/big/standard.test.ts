// The Skull-Banner Warchief's standard (src/world/bodies/big/standard.ts): a part of the boss, painted apart and
// laid as an item of its own. Its size, its ripple and its shadow are read from the data and the part; what its
// painter lays, call for call; and what it does not read (the facing, the flag `untargetable`).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { settingNumber } from '../../../../src/data';
import { PART_FORM } from '../../../../src/sim/boss/role';
import { buildData } from '../../../../src/sim/contract/data';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import { FLAG } from '../../../../src/world/index';
import { edgeAndShadow, reducedHitTint } from '../../../../src/world/bodies/plan';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { BODIES, FURTHER, LINES, TOPS, WAITING, bigDeathBoxL, bigTopL } from '../../../../src/world/bodies/big/index';
import { partKeys } from '../../../../src/world/bodies/big/plan';
import { STANDARD_PART, rippleOf, standardBody, standardKeyAt, standardPainter, strongerStandardKey } from '../../../../src/world/bodies/big/standard';
import { partPaintedTopL, partReach } from '../../../../src/world/bodies/big/top';
import { WARCHIEF_PART } from '../../../../src/world/bodies/big/warchief';

const ROOT = join(__dirname, '..', '..', '..', '..');
const P = STANDARD_PART;
const body = standardBody(P);
const keys = partKeys(P);
type Call = { by: string; frame: string; numbers: number[] };
function sinkOf(now: number, flashing?: string, word = true): { calls: Call[]; sink: WorldSink } {
  const calls: Call[] = [];
  const sink = {
    now,
    ...(flashing === undefined ? {} : { flashing }),
    picture: (frame: string, ...numbers: number[]) => { calls.push({ by: 'picture', frame, numbers }); },
    ...(word ? { shapeOf: (frame: string, ...numbers: number[]) => { calls.push({ by: 'shapeOf', frame, numbers }); } } : {}),
  } as unknown as WorldSink;
  return { calls, sink };
}
const itemOf = (over: Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 7, x: 3, y: 4, x2: 0, y2: 0, size: body.radiusL, size2: 0, angle: 0, arc: 0, facing: 1, flags: 0, look: keys.look, form: keys.form, ...over } as unknown as WorldItem);
const FACTS: Record<string, { wL: number; hL: number; ax: number; ay: number }> = {
  [SHADOW_FRAME]: { wL: 2, hL: 0.5, ax: 0.5, ay: 0.5 },
};
const book: FrameBook = (name) => FACTS[name] ?? (name.includes('/edge-') ? { wL: 2.25, hL: 4.25, ax: 0.5, ay: 0.9375 } : name.includes('/flash-') ? null : { wL: 2, hL: 4, ax: 0.5, ay: 0.875 });

describe('the Warchief\'s standard: a part of the boss with a painter of its own', () => {
  it('is the Warchief\'s look under the rules\' form of a part, in his pack, with planted keys and a toppled one', () => {
    expect(keys.look).toBe(partKeys(WARCHIEF_PART).look);
    expect(keys.form).toBe(PART_FORM);
    expect(keys.pack).toBe(partKeys(WARCHIEF_PART).pack);
    expect(keys.clips['stand']).toBeGreaterThan(1);
    expect(keys.clips['lie']).toBe(1);
    expect(LINES.filter((l) => l.look === keys.look && l.form === keys.form)).toHaveLength(1);
    // red control: the boss's own line is another form
    expect(partKeys(WARCHIEF_PART).form).not.toBe(keys.form);
  });

  // The pack la1 of the T49 trial (06dea629, Dec 5, 2026) holds its part: it is the game's, and it waits no more.
  // The stronger form's standard was painted after that pack: a further picture (FURTHER), laid only where the
  // book holds it, which the pack does not owe.
  it('is the game\'s: the pack on disk holds every frame of its part but the stronger form\'s, its line is one of BODIES and of TOPS, and it does not wait', () => {
    const line = LINES.filter((l) => l.look === keys.look && l.form === keys.form);
    expect(line).toHaveLength(1);
    expect((JSON.parse(readFileSync(join(ROOT, 'src/world/sheets/packs.json'), 'utf8')) as { packs: string[] }).packs).toContain(line[0]!.pack);
    const held = new Set(Object.keys((JSON.parse(readFileSync(join(ROOT, 'public/assets', line[0]!.pack, 'pack.json'), 'utf8')) as { frames: Record<string, unknown> }).frames));
    const part = (wholePart(P, ROOT) as { frames: { name: string }[] }).frames.map((f) => `${P}/${f.name}`);
    const later = FURTHER.find((f) => f.look === keys.look && f.form === keys.form);
    expect(later).toBeDefined();
    const owed = part.filter((f) => !later!.is(f.slice(P.length + 1)));
    expect(owed.length).toBeGreaterThan(0);
    expect(owed.length).toBeLessThan(part.length);
    expect(owed.filter((f) => !held.has(f))).toEqual([]);
    expect(WAITING.some((w) => w.look === keys.look && w.form === keys.form)).toBe(false);
    expect(BODIES.filter((l) => l.look === keys.look && l.form === keys.form)).toHaveLength(1);
    expect(TOPS.filter((t) => t.look === keys.look && t.form === keys.form)).toHaveLength(1);
    // it stands as painted, by no squash and no lean: the top of the plain standard's keys, for both forms
    expect(bigTopL(keys.look, keys.form)).toBe(partPaintedTopL(P, (key) => !strongerStandardKey(key)));
    expect(bigTopL(keys.look, keys.form)).toBeLessThanOrEqual(partReach(P).topL);
  }, 120_000);

  it('is painted at the Warchief\'s own scale: the same pixels a length as his body\'s part', () => {
    const size = (part: string) => (JSON.parse(readFileSync(join(ROOT, 'assets-src', part, 'part.json'), 'utf8')) as { size: { px: number; L: number } }).size;
    expect([size(P).px, size(P).L]).toEqual([size(WARCHIEF_PART).px, size(WARCHIEF_PART).L]);
    // and stands taller than he does, as on the approved picture
    expect(partReach(P).topL).toBeGreaterThan(partReach(WARCHIEF_PART).keys['rest-1']![0]![0]!);
  });

  it('reads its size, its ripple\'s time and its shadow from the data', () => {
    const data = buildData();
    expect(body.id).toBe(keys.look);
    expect(body.part).toBe(P);
    expect(body.radiusL).toBe(data.number('warchief.standard_radius_L'));
    expect(body.hold).toBe(ticksOf(settingNumber('boss_max_still_s')));
    expect(body.hold).toBeGreaterThan(0);
    expect(body.shadowShare).toBe((2 * body.radiusL) / edgeAndShadow().shadowWL);
  });

  it('ripples out and back through the planted keys, each for the hold, and never shows the toppled key', () => {
    expect(rippleOf(3)).toEqual([1, 2, 3, 2]);
    expect(rippleOf(1)).toEqual([1]);
    expect(rippleOf(0)).toEqual([]);
    expect(body.ripple).toEqual(rippleOf(keys.clips['stand']!));
    const seen: string[] = [];
    const round = body.ripple.length * body.hold;
    for (let now = 0; now < 2 * round; now++) {
      const key = standardKeyAt(body, now)!;
      expect(key).toBe(`stand-${body.ripple[Math.floor(now / body.hold) % body.ripple.length]}`);
      if (seen[seen.length - 1] !== key) seen.push(key);
    }
    const once = body.ripple.map((k) => `stand-${k}`);
    expect(seen).toEqual([...once, ...once]);
    // every key it shows is a file of the part, and no neighbour in the ripple is the same key
    for (const key of once) expect(existsSync(join(ROOT, 'assets-src', P, 'keys', `${key}.png`)), key).toBe(true);
    once.forEach((key, i) => expect(key).not.toBe(once[(i + 1) % once.length]));
    expect(standardKeyAt({ ...body, ripple: [] }, 0)).toBeNull();
  });

  it('lays the shadow, the key and its edge with the pole\'s foot on the rim of its own circle, on the side it faces, at the painted size where the item\'s size is the data\'s radius', () => {
    const look = edgeAndShadow();
    const { calls, sink } = sinkOf(0);
    standardPainter(body, book)(itemOf(), sink);
    const x = 3 + body.radiusL;
    expect(body.radiusL).toBeGreaterThan(0);
    expect(calls).toEqual([
      { by: 'picture', frame: SHADOW_FRAME, numbers: [x, 4, 2 * body.shadowShare, 0.5 * body.shadowShare, 0, look.shadowRgb, look.shadowAlpha, 0.5, 0.5] },
      { by: 'picture', frame: `${P}/stand-1`, numbers: [x, 4, 2, 4, 0, 0xffffff, 1, 0.5, 0.875] },
      { by: 'picture', frame: `${P}/edge-stand-1`, numbers: [x, 4, 2.25, 4.25, 0, 0xffffff, 1, 0.5, 0.9375] },
    ]);
  });

  it('stands on the side it faces, mirrored with it, never over the place the rules give it (where the Warchief stands when he plants it); it is drawn whole while it is no target; a larger target is drawn larger by its share', () => {
    const run = (over: Record<string, unknown>): Call[] => { const s = sinkOf(body.hold); standardPainter(body, book)(itemOf(over), s.sink); return s.calls; };
    const plain = run({});
    expect(plain[1]!.frame).toBe(`${P}/stand-${body.ripple[1]}`);
    // facing the other way: the pole as far on the other side of the rules' place, the picture mirrored (the shadow is the same both ways)
    const left = run({ facing: -1 });
    expect(left.map((c) => c.frame)).toEqual(plain.map((c) => c.frame));
    left.forEach((c, i) => {
      expect(c.numbers[0]! - 3).toBeCloseTo(-(plain[i]!.numbers[0]! - 3), 9);
      expect(c.numbers[1]).toBe(plain[i]!.numbers[1]);
      expect(c.numbers[2]).toBeCloseTo((i === 0 ? 1 : -1) * plain[i]!.numbers[2]!, 9);
      expect(c.numbers.slice(3)).toEqual(plain[i]!.numbers.slice(3));
    });
    // no picture of it is laid with its anchor on the rules' place
    for (const c of [...plain, ...left]) expect(Math.abs(c.numbers[0]! - 3)).toBeCloseTo(body.radiusL, 9);
    expect(run({ flags: FLAG.untargetable })).toEqual(plain);
    const twice = run({ size: 2 * body.radiusL });
    twice.forEach((c, i) => {
      expect(c.numbers[2]).toBeCloseTo(2 * plain[i]!.numbers[2]!, 9);
      expect(c.numbers[3]).toBeCloseTo(2 * plain[i]!.numbers[3]!, 9);
      expect(c.numbers[0]! - 3).toBeCloseTo(2 * (plain[i]!.numbers[0]! - 3), 9);
      expect(c.numbers[1]).toBe(plain[i]!.numbers[1]);
    });
    // an item of no size is drawn at the painted size
    expect(run({ size: 0 })).toEqual(plain);
  });

  it('lays the hit as the big bodies do: the key\'s white shape, the tint for its own time under `reduced`, nothing under `off`', () => {
    const tint = reducedHitTint();
    const run = (flashing: string | undefined, over: Record<string, unknown>, now = 0, word = true): Call[] => { const s = sinkOf(now, flashing, word); standardPainter(body, book)(itemOf({ flags: FLAG.flash, ...over }), s.sink); return s.calls; };
    const on = run(undefined, {});
    expect(on).toHaveLength(4);
    expect(on[3]).toEqual({ by: 'shapeOf', frame: `${P}/stand-1`, numbers: [3 + body.radiusL, 4, 2, 4, 0, 0xffffff, 1, 0.5, 0.875] });
    const reduced = run('reduced', { hitAt: 0 });
    expect(reduced[3]).toEqual({ by: 'shapeOf', frame: `${P}/stand-1`, numbers: [3 + body.radiusL, 4, 2, 4, 0, tint.rgb, tint.alpha, 0.5, 0.875] });
    expect(run('reduced', { hitAt: 0 }, tint.ticks)).toHaveLength(3);
    expect(run('off', {})).toHaveLength(3);
    // no flag, no shape
    expect(run(undefined, { flags: 0 })).toHaveLength(3);
    // a sink without the word and a book without the stored shape: nothing in its place
    expect(run(undefined, {}, 0, false)).toEqual(on.slice(0, 3));
  });

  it('lays nothing where the pack holds none of its frames, and has no death box: it never dies of its own', () => {
    const { calls, sink } = sinkOf(0);
    standardPainter(body, () => null)(itemOf(), sink);
    expect(calls).toEqual([]);
    expect(bigDeathBoxL(keys.look, keys.form, undefined, book)).toBeNull();
  });
});
