// The Skull-Banner Warchief's standard (src/world/bodies/big/standard.ts): a part of the boss, painted apart and
// laid as an item of its own. Its size, its ripple and its shadow are read from the data and the part; what its
// painter lays, call for call; and what it does not read (the facing, the flag `untargetable`).
// HOW IT STANDS AND HOW IT DIES (the second block): the words a boss's part is to carry (kit/REQUESTS.md, the row
// the lead took on Dec 5, 2026, 10:55 PM MT; named by the contract `stand`: `how` lie with `since`, `until`; and `deadAt`), handed here by
// the test; no rules and no scene hand them on the tree this was written on.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { pickNumber, settingNumber, views } from '../../../../src/data';
import { PART_FORM } from '../../../../src/sim/boss/role';
import { buildData } from '../../../../src/sim/contract/data';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import { FLAG } from '../../../../src/world/index';
import { HIT_LOOK, edgeAndShadow, reducedHitTint } from '../../../../src/world/bodies/plan';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { BODIES, FURTHER, LINES, TOPS, WAITING, bigDeathBoxL, bigTopL } from '../../../../src/world/bodies/big/index';
import { hitPulseRgb, partKeys } from '../../../../src/world/bodies/big/plan';
import { RING_WALL } from '../../../../src/world/floors/look';
import { STANDARD_PART, rippleOf, standardBody, standardKeyAt, standardLieInside, standardLieScale, standardMomentOf, standardPainter, standardRestTurn, standardRoom, standardTipsL, strongerStandardKey } from '../../../../src/world/bodies/big/standard';
import { partPaintedTopL, partReach } from '../../../../src/world/bodies/big/top';
import { WARCHIEF_PART, warchiefBody } from '../../../../src/world/bodies/big/warchief';
import { STRONGER_PICTURE, deathTicks } from '../../../../src/world/bodies/big/big';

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

  it('lays the hit as the big bodies do: the key\'s white shape at the plan\'s strength, the tint for its own time under `reduced`, nothing under `off`', () => {
    const tint = reducedHitTint();
    const run = (flashing: string | undefined, over: Record<string, unknown>, now = 0, word = true): Call[] => { const s = sinkOf(now, flashing, word); standardPainter(body, book)(itemOf({ flags: FLAG.flash, ...over }), s.sink); return s.calls; };
    const on = run(undefined, {});
    expect(on).toHaveLength(4);
    // the white's strength with Flashing on is the bodies' plan's (HIT_LOOK.onAlpha: the lead's fx192, bod277a (5)),
    // typed nowhere here: the part is of no capped form
    expect(on[3]).toEqual({ by: 'shapeOf', frame: `${P}/stand-1`, numbers: [3 + body.radiusL, 4, 2, 4, 0, hitPulseRgb(), HIT_LOOK.onAlpha, 0.5, 0.875] });
    const reduced = run('reduced', { hitAt: 0 });
    expect(reduced[3]).toEqual({ by: 'shapeOf', frame: `${P}/stand-1`, numbers: [3 + body.radiusL, 4, 2, 4, 0, tint.rgb, tint.alpha, 0.5, 0.875] });
    expect(run('reduced', { hitAt: 0 }, tint.ticks)).toHaveLength(3);
    expect(run('off', {})).toHaveLength(3);
    // no flag, no shape
    expect(run(undefined, { flags: 0 })).toHaveLength(3);
    // a sink without the word and a book without the stored shape: nothing in its place
    expect(run(undefined, {}, 0, false)).toEqual(on.slice(0, 3));
  });

  it('lays nothing where the pack holds none of its frames, and has no death box there (its box: death-box.test.ts)', () => {
    const { calls, sink } = sinkOf(0);
    standardPainter(body, () => null)(itemOf(), sink);
    expect(calls).toEqual([]);
    expect(bigDeathBoxL(keys.look, keys.form, undefined, () => null)).toBeNull();
    // red control: with the frames of the test's book it answers
    expect(bigDeathBoxL(keys.look, keys.form, undefined, book)).not.toBeNull();
  });
});

// The words are handed by this test: the tree it was written on (over main 054cb0ea) has no rules and no scene that
// say them, so nothing here is a claim at play.
describe('the Warchief\'s standard: how it stands, by the word of its item, and how it dies with its boss', () => {
  const quick = ticksOf(settingNumber('boss_flinch_s'));
  const QUARTER = Math.PI / 2;
  const x = 3 + body.radiusL;
  /** The item's word of how the part stands, as the contract names it (`stand`: `how`, `since`, `until`), from the short words of these tests. */
  const worded = (over: Record<string, unknown>): Record<string, unknown> => {
    const { state, stateSince, until, ...rest } = over;
    return state === undefined ? rest : { ...rest, stand: { how: state, since: stateSince, until } };
  };
  const lay = (over: Record<string, unknown>, now: number, held: FrameBook = book): Call[] => { const s = sinkOf(now); standardPainter(body, held)(itemOf(worded(over)), s.sink); return s.calls; };
  const layItem = (over: Record<string, unknown>, now: number): Call[] => { const s = sinkOf(now); standardPainter(body, book)(itemOf(over), s.sink); return s.calls; };
  const rot = (c: Call): number => c.numbers[4]!;
  const strength = (c: Call): number => c.numbers[6]!;
  /** A call with its turn and its strength taken out: what must stay as it stood. */
  const rest = (c: Call): Call => ({ ...c, numbers: c.numbers.map((n, i) => (i === 4 || i === 6 ? 0 : n)) });
  const down = (now: number): Call[] => lay({ state: 'lie' }, now);
  const chief = warchiefBody();

  it('reads the part\'s own word `stand` (how, since, until) and never the item\'s `state`', () => {
    const T0 = 3 * body.hold + 2;
    expect(standardMomentOf(itemOf({ stand: { how: 'lie', since: T0, until: T0 + 90 }, deadAt: 7 }))).toEqual({ state: 'lie', stateSince: T0, until: T0 + 90, deadAt: 7 });
    expect(standardMomentOf(itemOf({ state: 'lie', stateSince: T0, until: T0 + 90 }))).toEqual({ deadAt: undefined });
    // the word lies it down; red control: the same words as the item's own state leave it standing
    expect(layItem({ stand: { how: 'lie', since: 0 } }, 40 * quick)).toEqual(down(0));
    expect(layItem({ state: 'lie', stateSince: 0 }, 40 * quick)).toEqual(layItem({}, 40 * quick));
    expect(layItem({ stand: { how: 'planted', since: 0 } }, 40)).toEqual(layItem({}, 40));
    // in his hands it is his to lay (src/world/bodies/big/carried.ts): the part lays nothing by its own word
    expect(layItem({ stand: { how: 'held', since: 0 } }, 40)).toEqual([]);
  });

  it('lies in the painted toppled key where the item says `lie` and no more: no shadow under a thing that lies, the key and its edge on the pole\'s foot', () => {
    expect(quick).toBeGreaterThan(2);
    // laid as long from its foot as the planted key stands tall over it (standardLieScale), by this book's own frames
    const up = book(`${P}/stand-1`)!, flat = book(`${P}/lie-1`)!, grow = (up.hL * up.ay) / (flat.wL * (1 - flat.ax));
    expect(grow).toBeGreaterThan(1);
    expect(standardLieScale(body, book)).toBe(grow);
    expect(down(0)).toEqual([
      { by: 'picture', frame: `${P}/lie-1`, numbers: [x, 4, 2 * grow, 4 * grow, 0, 0xffffff, 1, 0.5, 0.875] },
      { by: 'picture', frame: `${P}/edge-lie-1`, numbers: [x, 4, 2.25 * grow, 4.25 * grow, 0, 0xffffff, 1, 0.5, 0.9375] },
    ]);
    // it lies still: the same at every tick
    expect(down(7 * body.hold + 3)).toEqual(down(0));
    // every key it shows is a file of the part
    for (const key of ['lie-1']) expect(existsSync(join(ROOT, 'assets-src', P, 'keys', `${key}.png`)), key).toBe(true);
    // planted, or a word it does not know: as it stands with no word; held up: nothing, he lays it (./carried.test.ts)
    for (const state of ['stand', 'planted', '']) expect(lay({ state, stateSince: 5 }, 40), state).toEqual(lay({}, 40));
    expect(lay({ state: 'held', stateSince: 5 }, 40)).toEqual([]);
  });

  // THE ONE DATUM OF THE LYING POLE (the lead's ruling of Dec 6, 2026, 3:56 PM MT: "you measure it on your cut picture at
  // the game size ... and ask the data builder for the one row with that figure; the rules read the row; no number is typed
  // in the rules or in your painter"; the row's own source: "A test of the giants' painter's folder holds the row against
  // the picture's reach"). The picture's reach is the toppled key's farthest corner out from its foot, key and dark edge,
  // as tops.json holds it of the files (./tops.mjs); the row is that figure rounded to the decimals it is written with.
  it('the row warchief.standard_lie_reach_L of the data is the toppled key\'s reach from its foot, and never short of it', () => {
    const ROW = 'warchief.standard_lie_reach_L';
    const reach = Math.max(...partReach(P).keys['lie-1']!.map((corner) => corner[1]!));
    const written = (views.picks.values as Record<string, { value: string }>)[ROW]!.value;
    const step = 10 ** -(written.split('.')[1] ?? '').length;
    expect(reach).toBeGreaterThan(0);
    expect(pickNumber(ROW)).toBe(Number(written));
    // the rules choose the side of the fall by it: it says no less than the picture reaches, and less than one step of its own writing more
    expect(pickNumber(ROW)).toBeGreaterThanOrEqual(reach);
    expect(pickNumber(ROW) - reach).toBeLessThan(step);
    // red control: the stronger form's toppled key reaches past the row, so a row held against another key is red
    expect(Math.max(...partReach(P).keys['dreadlie-1']!.map((corner) => corner[1]!)) - pickNumber(ROW)).toBeGreaterThan(step);
    // red control: the key's height over its foot is not its reach
    expect(Math.max(...partReach(P).keys['lie-1']!.map((corner) => corner[0]!))).toBeLessThan(pickNumber(ROW) - step);
  });

  it('is one thing that falls: the toppled key reaches as far from its foot as the planted key stands tall, its edge and its hit\'s shape with it', () => {
    // frames of this test's own: a planted key 1 by 6 on its foot, a toppled key painted half as long, 3 by 1 from its foot
    const own: FrameBook = (name) => (name.includes('/flash-') ? null : name === `${P}/lie-1` ? { wL: 3, hL: 1, ax: 0, ay: 1 } : name === `${P}/edge-lie-1` ? { wL: 3.5, hL: 1.5, ax: 0.125, ay: 0.875 } : name.startsWith(`${P}/stand-`) ? { wL: 1, hL: 6, ax: 0.5, ay: 1 } : null);
    expect(standardLieScale(body, own)).toBe(2);
    const laid = (over: Record<string, unknown>, flashing?: string): Call[] => { const s = sinkOf(40 * quick, flashing); standardPainter(body, own)(itemOf({ stand: { how: 'lie', since: 0 }, ...over }), s.sink); return s.calls; };
    expect(laid({})).toEqual([
      { by: 'picture', frame: `${P}/lie-1`, numbers: [x, 4, 6, 2, 0, 0xffffff, 1, 0, 1] },
      { by: 'picture', frame: `${P}/edge-lie-1`, numbers: [x, 4, 7, 3, 0, 0xffffff, 1, 0.125, 0.875] },
    ]);
    // the far end of the toppled key lies where the top of the planted key comes down: the quarter turn of its height
    const planted = own(`${P}/stand-1`)!;
    expect(laid({})[0]!.numbers[2]! * (1 - 0)).toBe(planted.hL * planted.ay);
    // a larger item: larger by the same share; mirrored: to the other side
    expect(laid({ size: 2 * body.radiusL })[0]!.numbers.slice(2, 4)).toEqual([12, 4]);
    expect(laid({ facing: -1 })[0]!.numbers.slice(2, 4)).toEqual([-6, 2]);
    // the hit's white shape: the same size as the key it lies on
    const hit = laid({ flags: FLAG.flash }).filter((c) => c.by === 'shapeOf');
    expect(hit.length).toBeGreaterThan(0);
    for (const c of hit) expect(c.numbers.slice(2, 4)).toEqual([6, 2]);
    // the planted keys are laid as painted
    const stood = sinkOf(40); standardPainter(body, own)(itemOf(), stood.sink);
    expect(stood.calls.find((c) => c.frame.startsWith(`${P}/stand-`))!.numbers.slice(2, 4)).toEqual([1, 6]);
    // red controls: 1 where the book lacks the planted key or the toppled one, or a frame has no length
    expect(standardLieScale(body, (name) => (name === `${P}/lie-1` ? { wL: 3, hL: 1, ax: 0, ay: 1 } : null))).toBe(1);
    expect(standardLieScale(body, (name) => (name.startsWith(`${P}/stand-`) ? { wL: 1, hL: 6, ax: 0.5, ay: 1 } : null))).toBe(1);
    expect(standardLieScale(body, (name) => (name === `${P}/lie-1` ? { wL: 3, hL: 1, ax: 1, ay: 1 } : { wL: 1, hL: 6, ax: 0.5, ay: 1 }))).toBe(1);
  });

  it('tips over about its foot toward the side it faces from the tick the item says it fell, through the time of a flinch; then it lies, the skull bouncing once', () => {
    const T0 = 3 * body.hold + 2, lie = { state: 'lie', stateSince: T0 };
    // the tick it fell: upright still, as it stood
    expect(lay(lie, T0)).toEqual(lay({}, T0));
    let last = 0;
    for (let t = 1; t < quick; t++) {
      const c = lay(lie, T0 + t), plain = lay({}, T0 + t);
      expect(c).toHaveLength(3);
      // the planted key of that tick, its edge with it, turned further each tick and never a quarter turn
      expect(c.map(rest)).toEqual(plain.map(rest));
      expect(rot(c[1]!)).toBeGreaterThan(last);
      expect(rot(c[1]!)).toBeLessThan(QUARTER);
      expect(rot(c[2]!)).toBe(rot(c[1]!));
      expect([strength(c[1]!), strength(c[2]!)]).toEqual([1, 1]);
      // the shadow does not turn; it pales as the pole comes down
      expect(rot(c[0]!)).toBe(0);
      expect(strength(c[0]!)).toBeLessThan(t === 1 ? strength(plain[0]!) : strength(lay(lie, T0 + t - 1)[0]!));
      expect(strength(c[0]!)).toBeGreaterThan(0);
      last = rot(c[1]!);
    }
    // a falling thing: slower at its start than at its end
    expect(rot(lay(lie, T0 + 1)[1]!)).toBeLessThan(QUARTER / quick);
    // down: the toppled key, and the skull bounces once: the pole lifts off the ground about its foot and comes back
    expect(lay(lie, T0 + quick)).toEqual(down(0));
    const lifts: number[] = [];
    for (let t = quick + 1; t < 2 * quick; t++) {
      const c = lay(lie, T0 + t);
      expect(c.map(rest)).toEqual(down(0).map(rest));
      expect(rot(c[0]!)).toBeLessThan(0);
      expect(rot(c[1]!)).toBe(rot(c[0]!));
      lifts.push(-rot(c[0]!));
    }
    const top = lifts.indexOf(Math.max(...lifts));
    expect(Math.max(...lifts)).toBeLessThan(last);
    lifts.forEach((v, i) => { if (i > 0) expect(i <= top ? v > lifts[i - 1]! : v < lifts[i - 1]!, `lift ${i}`).toBe(true); });
    expect(top).toBeGreaterThan(0);
    expect(top).toBeLessThan(lifts.length - 1);
    for (const t of [2 * quick, 2 * quick + 1, 100_000]) expect(lay(lie, T0 + t), `tick ${t}`).toEqual(down(0));
    // facing the other way it falls the other way: every picture mirrored, every turn the other way round
    for (const t of [0, 1, quick - 1, quick, quick + 2, 2 * quick]) {
      const right = lay(lie, T0 + t), left = lay({ ...lie, facing: -1 }, T0 + t);
      expect(left.map((c) => c.frame)).toEqual(right.map((c) => c.frame));
      left.forEach((c, i) => {
        const shadow = right[i]!.frame === SHADOW_FRAME;
        expect(c.numbers[0]! - 3).toBeCloseTo(-(right[i]!.numbers[0]! - 3), 9);
        expect(c.numbers[2]).toBeCloseTo((shadow ? 1 : -1) * right[i]!.numbers[2]!, 9);
        expect(rot(c)).toBeCloseTo(-rot(right[i]!), 12);
        expect([c.numbers[1], c.numbers[3], ...c.numbers.slice(5)]).toEqual([right[i]!.numbers[1], right[i]!.numbers[3], ...right[i]!.numbers.slice(5)]);
      });
    }
  });

  it('is heaved upright in time for his stamp where the item says when it stands again: upright in exactly the ticks the Warchief shows the key that plants it', () => {
    const raise = ticksOf(buildData().number('warchief.raise_open_s'));
    // he stood by it when it fell; he ran to it first
    for (const run of [0, 40]) {
      const T0 = 100, begun = T0 + 1 + run, until = begun + raise;
      const lie = { state: 'lie', stateSince: T0, until };
      const his = (now: number): string => chief.poseAt!({ id: 0, open: true, speed: 0, state: 'raise', stateSince: begun, until }, now).frame;
      let stamped = 0;
      for (let now = begun; now < until; now++) {
        const c = lay(lie, now);
        const upright = c.length === 3 && c[1]!.frame.startsWith(`${P}/stand-`) && rot(c[1]!) === 0;
        expect(upright, `run ${run}, tick ${now - begun} of the raising`).toBe(his(now) === 'heave-2');
        if (upright) { expect(c).toEqual(lay({}, now)); stamped += 1; }
      }
      expect(stamped).toBe(quick);
      // the heave: through a flinch's time before the stamp the planted key swings up from the ground about its foot, less turned each tick
      const from = until - 2 * quick;
      let last = QUARTER + 1e-9;
      for (let now = from; now < until - quick; now++) {
        const c = lay(lie, now), plain = lay({}, now);
        // on its first tick it is flat on the ground still, a quarter turn, and casts no shadow yet
        expect(c.map(rest)).toEqual((now === from ? plain.slice(1) : plain).map(rest));
        const key = c[c.length - 2]!, edge = c[c.length - 1]!;
        if (now === from) expect(rot(key)).toBe(QUARTER);
        expect(rot(key)).toBeLessThan(last);
        expect(rot(key)).toBeGreaterThan(0);
        expect(rot(edge)).toBe(rot(key));
        last = rot(key);
      }
      // it rises as a heaved thing does: quicker at its start than at its end
      expect(QUARTER - rot(lay(lie, from + 1)[1]!)).toBeGreaterThan(QUARTER / quick);
      // and it lay until then
      for (const now of [T0 + 2 * quick, begun + 2 * quick, from - 1]) expect(lay(lie, now), `tick ${now}`).toEqual(down(0));
      // the word still `lie` on the tick it stands: it stands
      expect(lay(lie, until)).toEqual(lay({}, until));
    }
    // no word of when: it lies until the word changes
    expect(lay({ state: 'lie', stateSince: 100 }, 100 + 50 * raise)).toEqual(down(0));
  });

  it('falls with its dying boss: held in the hitstop, upright while he drops the scimitar, tilting while he clutches the pole, down when he is down, and as strong as he is to the end of his fall', () => {
    const times = chief.clips.times, whole = deathTicks(chief.clips), lastKey = `death-${chief.clips.deathKeys}`;
    // the tick he died is the last of a ripple key: a standard that rippled on through the hitstop would show the next
    const D = body.hold - 1, dead = { deadAt: D };
    expect(times.deathHitstop).toBeGreaterThan(1);
    expect(chief.clips.deathKeys).toBeGreaterThan(2);
    expect(standardKeyAt(body, D + 1)).not.toBe(standardKeyAt(body, D));
    const his = (now: number) => chief.poseAt!({ id: 0, open: false, speed: 0, deadAt: D }, now);
    const stood = lay({}, D);
    const seen = { hitstop: 0, upright: 0, tilting: 0, lying: 0, fading: 0 };
    let last = 0;
    for (let now = D; now < D + whole; now++) {
      const c = lay(dead, now), p = his(now);
      if (p.clip === 'hitstop') { expect(c, `tick ${now - D}`).toEqual(stood); seen.hitstop += 1; continue; }
      expect(p.alpha).toBeGreaterThan(0);
      if (p.frame === lastKey) {
        // down with him, as strong as he is
        expect(c.map((k) => k.frame), `tick ${now - D}`).toEqual([`${P}/lie-1`, `${P}/edge-lie-1`]);
        for (const k of c) expect(strength(k)).toBeCloseTo(p.alpha, 12);
        seen.lying += 1;
        if (p.alpha < 1) seen.fading += 1;
        continue;
      }
      // standing or tilting: the planted key of the tick he died, whole
      expect(c.map((k) => k.frame), `tick ${now - D}`).toEqual(stood.map((k) => k.frame));
      expect([strength(c[1]!), strength(c[2]!)]).toEqual([1, 1]);
      expect(rot(c[1]!)).toBeLessThan(QUARTER);
      if (p.frame === 'death-1') { expect(c).toEqual(stood); seen.upright += 1; continue; }
      expect(rot(c[1]!)).toBeGreaterThanOrEqual(last);
      if (seen.tilting > 0) expect(rot(c[1]!)).toBeGreaterThan(last);
      last = rot(c[1]!);
      seen.tilting += 1;
    }
    expect(seen.hitstop).toBe(times.deathHitstop);
    for (const [what, n] of Object.entries(seen)) expect(n, what).toBeGreaterThan(1);
    expect(last).toBeGreaterThan(QUARTER / 2);
    // nothing of it once his fall is spent
    for (const t of [whole, whole + 1, whole + 100_000]) expect(lay(dead, D + t), `tick ${t}`).toEqual([]);
    // he died while it lay: it lies on, and pales with him
    for (let now = D; now < D + whole; now++) {
      const c = lay({ state: 'lie', deadAt: D }, now), p = his(now);
      expect(c.map((k) => k.frame)).toEqual([`${P}/lie-1`, `${P}/edge-lie-1`]);
      for (const k of c) expect(strength(k)).toBeCloseTo(p.clip === 'hitstop' ? 1 : p.alpha, 12);
    }
    expect(lay({ state: 'lie', deadAt: D }, D + whole)).toEqual([]);
  });

  it('lies as the stronger form\'s three-tier standard where the item says the stronger picture and the book holds that key; else as the plain one', () => {
    const frames = (c: Call[]): string[] => c.map((k) => k.frame);
    expect(keys.clips['dreadlie']).toBe(keys.clips['lie']);
    expect(frames(lay({ state: 'lie', picture: STRONGER_PICTURE }, 0))).toEqual([`${P}/dreadlie-1`, `${P}/edge-dreadlie-1`]);
    expect(frames(lay({ state: 'lie' }, 0))).toEqual([`${P}/lie-1`, `${P}/edge-lie-1`]);
    // a pack made before the stronger standard was painted
    const older: FrameBook = (name) => (name.includes('dread') ? null : book(name));
    expect(frames(lay({ state: 'lie', picture: STRONGER_PICTURE }, 0, older))).toEqual([`${P}/lie-1`, `${P}/edge-lie-1`]);
    // falling and dying it is the stronger standard's planted key that turns
    const T0 = 2 * body.hold;
    expect(frames(lay({ state: 'lie', stateSince: T0, picture: STRONGER_PICTURE }, T0 + 1))).toEqual(frames(lay({ picture: STRONGER_PICTURE }, T0 + 1)));
    expect(frames(lay({ state: 'lie', stateSince: T0, picture: STRONGER_PICTURE }, T0 + 1))[1]).toBe(`${P}/${standardKeyAt(body, T0 + 1, true)}`);
  });

  it('lays the hit on the key it shows, turned as it is turned', () => {
    const T0 = body.hold, run = (over: Record<string, unknown>, now: number): Call[] => { const s = sinkOf(now); standardPainter(body, book)(itemOf({ flags: FLAG.flash, ...worded(over) }), s.sink); return s.calls; };
    const falling = run({ state: 'lie', stateSince: T0 }, T0 + 2);
    expect(falling).toHaveLength(4);
    // the picture's own numbers, but for its colour, the pulse's (addendum 047, `HitFlash_rgb`), and for its
    // strength, the picture's own by the plan's share of the white (HIT_LOOK.onAlpha)
    const pulsed = (c: Call): Call => ({ ...c, by: 'shapeOf', numbers: c.numbers.map((n, i) => (i === 5 ? hitPulseRgb() : i === 6 ? HIT_LOOK.onAlpha * n : n)) });
    expect(falling[3]).toEqual(pulsed(falling[1]!));
    expect(rot(falling[3]!)).toBeGreaterThan(0);
    const lying = run({ state: 'lie' }, 0);
    expect(lying).toHaveLength(3);
    expect(lying[2]).toEqual(pulsed(lying[0]!));
  });

  // THE SIDE IT FALLS TO (the contract's word WorldItem.stand.fall, 1 to the right and -1 to the left as `facing`
  // names the sides; the lead's ruling of Dec 6, 2026, 3:05 PM MT; the card, l.151: the standard never falls on the
  // rider). The rules write it on a lying part and do not turn the item's facing. A LYING standard is the picture
  // of one that faces the side it fell to, whole: its foot on that rim of its circle, so the pole lies away from
  // the item's place, where the Warchief comes to stand and heave it. Between standing and lying the foot slides
  // from the one rim to the other as the pole turns, and no tick jumps. Handed here by the test.
  it('falls to the side its own word names: lying, it is the picture of a standard that faces that side; tipping and heaved, its foot slides between the two rims as the pole turns; no sign, to the side it faces', () => {
    const T0 = 3 * body.hold + 2, raise = 2 * quick + 40;
    const said = (facing: number, fall: number | undefined, now: number, until?: number): Call[] =>
      layItem({ facing, stand: { how: 'lie', since: T0, ...(until === undefined ? {} : { until }), ...(fall === undefined ? {} : { fall }) } }, now);
    /** The foot of a standard that faces `facing`, falls to `fall` and is turned by `turn`: on the facing's rim upright, on the fall's rim a quarter turn down. */
    const footAt = (facing: number, fall: number, turn: number): number => 3 + body.radiusL * (facing + (fall - facing) * Math.abs(turn) / QUARTER);
    let tipped = 0, lain = 0, slid = 0;
    for (const facing of [1, -1]) for (const fall of [1, -1]) {
      const ticks = [0, 1, 2, quick - 1, quick, quick + 2, 2 * quick, 100_000].map((t) => ({ now: T0 + t, until: undefined as number | undefined }));
      // heaved up from the side it fell to, and upright as it stood on the side it faces
      for (const now of [T0 + raise - 2 * quick, T0 + raise - 2 * quick + 1, T0 + raise - quick - 1, T0 + raise - quick, T0 + raise - 1]) ticks.push({ now, until: T0 + raise });
      for (const { now, until } of ticks) {
        const c = said(facing, fall, now, until), faced = said(facing, undefined, now, until), fell = said(fall, undefined, now, until);
        const what = `facing ${facing}, falls ${fall}, tick ${now - T0}${until === undefined ? '' : ' of a heave'}`;
        expect(c.length, what).toBeGreaterThan(0);
        const key = c.find((k) => k.frame !== SHADOW_FRAME)!, turn = rot(key), lies = key.frame.includes('/lie-');
        if (lies) {
          // down (and through the skull's bounce): the standard that faces the side it fell to, call for call
          expect(c, what).toEqual(fell);
          lain += 1;
        } else {
          // standing, tipping or heaved: the planted key of the side it faces, turned toward the side it falls to, the foot between the rims by the turn
          expect(c.map((k) => k.frame), what).toEqual(faced.map((k) => k.frame));
          c.forEach((k, i) => {
            expect(k.numbers[0], what).toBeCloseTo(footAt(facing, fall, turn), 12);
            expect(rot(k), what).toBe(rot(fell[i]!));
            expect([k.numbers[1], k.numbers[2], k.numbers[3], ...k.numbers.slice(5)], what).toEqual([faced[i]!.numbers[1], faced[i]!.numbers[2], faced[i]!.numbers[3], ...faced[i]!.numbers.slice(5)]);
          });
          if (turn !== 0) tipped += 1;
          if (turn !== 0 && fall !== facing && Math.abs(key.numbers[0]! - faced[0]!.numbers[0]!) > 1e-9) slid += 1;
          // upright it stands as it stood
          if (turn === 0) expect(c, what).toEqual(faced);
        }
        // the sign of the side it faces is the picture of no sign at all
        if (fall === facing) expect(c, what).toEqual(faced);
      }
      // no tick jumps: from the tick it is struck to the ground the foot never moves further in a tick than the turn of that tick carries it
      let last = said(facing, fall, T0)[1]!;
      for (let t = 1; t <= quick; t++) {
        const k = said(facing, fall, T0 + t).find((x) => x.frame !== SHADOW_FRAME)!;
        const turned = k.frame.includes('/lie-') ? QUARTER : Math.abs(rot(k));
        expect(Math.abs(k.numbers[0]! - last.numbers[0]!), `facing ${facing}, falls ${fall}, tick ${t}`).toBeCloseTo(body.radiusL * Math.abs(fall - facing) * (turned - (last.frame.includes('/lie-') ? QUARTER : Math.abs(rot(last)))) / QUARTER, 9);
        last = k;
      }
    }
    expect(tipped).toBeGreaterThan(0);
    expect(lain).toBeGreaterThan(0);
    expect(slid).toBeGreaterThan(0);
    // red control: the two signs are two pictures, tipping and lying
    for (const t of [quick - 1, quick]) expect(said(1, -1, T0 + t)).not.toEqual(said(1, 1, T0 + t));
    // a part that does not lie has no side to fall to: the word is read on a lying part alone
    for (const how of ['planted', 'held']) expect(layItem({ stand: { how, since: T0, fall: -1 } }, T0 + 5)).toEqual(layItem({ stand: { how, since: T0 } }, T0 + 5));
    // the hit's white shape lies with the key
    const hit = (over: Record<string, unknown>): Call[] => { const s = sinkOf(T0 + quick); standardPainter(body, book)(itemOf({ flags: FLAG.flash, ...over }), s.sink); return s.calls; };
    expect(hit({ stand: { how: 'lie', since: T0, fall: -1 } })).toHaveLength(3);
    expect(hit({ stand: { how: 'lie', since: T0, fall: -1 } })).toEqual(hit({ facing: -1, stand: { how: 'lie', since: T0 } }));
    // its boss killed while it lay: it lies on, on the side it fell to
    const dead = T0 + 500, after = dead + body.death.hitstop + 1;
    const gone = layItem({ deadAt: dead, stand: { how: 'lie', since: T0, fall: -1 } }, after);
    expect(gone.length).toBeGreaterThan(0);
    expect(gone).toEqual(layItem({ facing: -1, deadAt: dead, stand: { how: 'lie', since: T0 } }, after));
  });
});

// THE TOPPLED KEY AS IT IS CUT (assets-src/body-la1-warchief-standard/cut-keys.py, keys.json `reach`): the tool does
// not paint the toppled standard as long as the planted one stands (shorter on the first sheet, longer on the sheet
// of Dec 6, 2026, which holds the standard alone, planted for the size and toppled: keys.json `scaleBy`); it is cut so
// that it reaches as far from its foot as the planted key stands tall, so the painter's rule above (standardLieScale)
// answers 1 on a pack made of these keys and no picture of it is laid larger than it is cut. Read from the part's own
// files; no number typed but the share of the red control.
describe('the standard\'s toppled key as it is cut', () => {
  interface Canvas { width: number; height: number; footX: number; footY: number }
  interface Key { box: [number, number, number, number]; factor: number; canvas?: Canvas; reach?: { as: string; sheetFactor: number; tallPx: number; reachPx: number; scaleBy?: string } }
  const folder = join(ROOT, 'assets-src', P);
  const index = JSON.parse(readFileSync(join(folder, 'keys', 'index.json'), 'utf8')) as { canvas: Canvas; keys: Record<string, Key> };
  const spec = JSON.parse(readFileSync(join(folder, 'keys.json'), 'utf8')) as { reach?: Record<string, string>; scaleBy?: Record<string, string>; sheets: Record<string, string[]> };
  const planted = `stand-${body.ripple[0]}`, toppled = 'lie-1';
  /** How tall a planted key stands over its foot and how far a toppled key reaches from its foot, in the part's px. */
  const tallOf = (k: Key): number => (k.canvas ?? index.canvas).footY - k.box[1];
  const reachOf = (k: Key): number => k.box[0] + k.box[2] - (k.canvas ?? index.canvas).footX;

  it('reaches as far from its foot as the planted key stands tall, to a pixel of the part, and says by which key it was cut so', () => {
    const up = index.keys[planted]!, flat = index.keys[toppled]!;
    expect(spec.reach?.[toppled]).toBe(planted);
    expect(flat.reach?.as).toBe(planted);
    expect(Math.abs(reachOf(flat) - tallOf(up))).toBeLessThanOrEqual(1);
    // the planted keys are cut by their sheet's one factor. The toppled key stands on a sheet of its own that holds
    // the standard planted, for the size: that sheet's factor makes its planted figure as tall as the planted key
    // stands, and the toppled key is cut by that factor and the two figures' own px
    expect(up.reach).toBeUndefined();
    const sheet = Object.keys(spec.sheets).find((name) => spec.sheets[name]!.includes(toppled))!;
    expect(spec.sheets[sheet]).toContain('planted');
    expect(spec.sheets[sheet]).not.toContain(planted);
    expect(spec.scaleBy?.[sheet]).toBe(planted);
    expect(flat.reach!.scaleBy).toBe(planted);
    expect(flat.reach!.sheetFactor).toBeCloseTo(tallOf(up) / flat.reach!.tallPx, 4);
    expect(flat.factor).toBeCloseTo(flat.reach!.sheetFactor * flat.reach!.tallPx / flat.reach!.reachPx, 4);
    // red control: cut by its sheet's factor alone it misses the planted key's height by far more than a pixel
    const asPainted = flat.reach!.reachPx * flat.reach!.sheetFactor;
    expect(Math.abs(tallOf(up) - asPainted)).toBeGreaterThan(tallOf(up) / 10);
  });

  it('makes the painter\'s rule answer 1 to a pixel on frames cut of these keys, and the kept reach of the part says the same of the pictures', () => {
    const perPx = 1 / tallOf(index.keys[planted]!);
    const frameOf = (k: Key): { wL: number; hL: number; ax: number; ay: number } => {
      const cv = k.canvas ?? index.canvas, [x, y, w, h] = k.box;
      return { wL: w, hL: h, ax: (cv.footX - x) / w, ay: (cv.footY - y) / h };
    };
    const cut: FrameBook = (name) => (name === `${P}/${toppled}` ? frameOf(index.keys[toppled]!) : name === `${P}/${planted}` ? frameOf(index.keys[planted]!) : null);
    expect(Math.abs(standardLieScale(body, cut) - 1)).toBeLessThanOrEqual(perPx);
    // tops.json, read from the pictures pixel by pixel (edge and key): the toppled key's reach out is the planted key's up
    const reach = partReach(P), up = reach.keys[planted]![0]!, flat = reach.keys[toppled]![0]!;
    const px = wholePart(P).size.L / wholePart(P).size.px;
    // (tops.json keeps six places: two kept numbers can part by one of the last place more than the pictures do. As
    // cut of the sheet of Dec 6, 2026 the two edges part by one whole pixel, the bound: the toppled tip's last column
    // is paint by the edge's level and the planted top's last row is under it.)
    expect(Math.abs(flat[1] - up[0])).toBeLessThanOrEqual(px + 1e-6);
  });
});

// THE LYING POLE AT THE RING'S WALL (the floor reader's line of Dec 6, 2026, 5:38 PM MT: "where the other side would
// lay the pole over the rider, stand.fall is away from him and the lying pole reaches out through the ring's wall:
// the pole's picture wants cutting at the wall"; the lead, 6:13 PM MT: "the measure of the lying pole of the
// standard cut at the wall of the ring, red first, in your folder"). The measure alone: how much of the toppled key,
// as the painter lays it, lies inside the wall. No picture is cut by it: the sink cuts a picture from its foot alone.
describe('the standard\'s lying pole at the ring\'s wall: the measure of what lies inside', () => {
  const T0 = 100;
  const lying = (over: Record<string, unknown> = {}, item: Record<string, unknown> = {}): WorldItem => itemOf({ ...item, stand: { how: 'lie', since: T0, fall: 1, ...over } });
  // the toppled key as the painter lays it by this book: from its foot on the rim of the item's circle, as far as the planted key stands tall
  const flat = book(`${P}/lie-1`)!, reach = flat.wL * (1 - flat.ax) * standardLieScale(body, book), foot = body.radiusL;

  it('reads the room of a lying part alone: the L from the item\'s place to the wall on the side it fell to', () => {
    expect(standardRoom(lying({ room: 2 }))).toBe(2);
    expect(standardRoom(lying({ room: 0 }))).toBe(0);
    // no word, or a word that is no length: no wall is said
    expect(standardRoom(lying())).toBeNull();
    for (const room of [-1, Number.NaN, Number.POSITIVE_INFINITY, '2']) expect(standardRoom(lying({ room })), String(room)).toBeNull();
    // a part that stands or is held lies nowhere
    for (const how of ['planted', 'held']) expect(standardRoom(itemOf({ stand: { how, since: T0, room: 2 } })), how).toBeNull();
    expect(standardRoom(itemOf())).toBeNull();
  });

  it('measures the pole whole where no wall is said or the wall stands past its tip', () => {
    expect(reach).toBeGreaterThan(0);
    const whole = { footL: foot, reachL: reach, insideL: reach, share: 1 };
    expect(standardLieInside(body, book, lying())).toEqual(whole);
    expect(standardLieInside(body, book, lying({ room: foot + reach }))).toEqual(whole);
    expect(standardLieInside(body, book, lying({ room: foot + 10 * reach }))).toEqual(whole);
    // red control: a wall a hair before the tip cuts
    expect(standardLieInside(body, book, lying({ room: foot + reach * 0.999 })).share).toBeLessThan(1);
  });

  it('measures what lies between its foot and the wall, by the share of its reach, and nothing where the wall stands at its foot or nearer', () => {
    for (const share of [0.9, 0.5, 0.25, 0.04]) {
      const got = standardLieInside(body, book, lying({ room: foot + reach * share }));
      expect(got.share, String(share)).toBeCloseTo(share, 12);
      expect(got.insideL, String(share)).toBeCloseTo(reach * share, 12);
      expect(got.reachL).toBe(reach);
      expect(got.footL).toBe(foot);
    }
    for (const room of [foot, foot / 2, 0]) expect(standardLieInside(body, book, lying({ room })), String(room)).toEqual({ footL: foot, reachL: reach, insideL: 0, share: 0 });
    // the same to either side: the room is on the side it fell to, whichever that is and whichever it faces
    for (const fall of [1, -1]) for (const facing of [1, -1]) expect(standardLieInside(body, book, lying({ fall, room: foot + reach / 2 }, { facing })).share, `${fall} ${facing}`).toBeCloseTo(0.5, 12);
  });

  it('measures the pole at the size the item is drawn: a larger standard has its foot farther out and reaches farther', () => {
    const twice = standardLieInside(body, book, lying({ room: 2 * (foot + reach / 2) }, { size: 2 * body.radiusL }));
    expect(twice.footL).toBeCloseTo(2 * foot, 12);
    expect(twice.reachL).toBeCloseTo(2 * reach, 12);
    expect(twice.share).toBeCloseTo(0.5, 12);
    // red control: the same room on the standard at its own size is past the half
    expect(standardLieInside(body, book, lying({ room: 2 * (foot + reach / 2) })).share).toBeGreaterThan(0.5);
  });

  it('measures the part\'s own toppled key by the kept reach of its pictures, and lays every picture as before the measure where the book holds no stake of the wall', () => {
    // tops.json, read from the pictures: the toppled key's reach out from its foot, in L
    const kept = partReach(P).keys['lie-1']![0]![1];
    const px = wholePart(P).size.L / wholePart(P).size.px;
    const real: FrameBook = (name) => (name === `${P}/lie-1` ? { wL: kept, hL: 1, ax: 0, ay: 1 } : name === `${P}/stand-${body.ripple[0]}` ? { wL: 1, hL: kept, ax: 0.5, ay: 1 } : null);
    const half = standardLieInside(body, real, lying({ room: body.radiusL + kept / 2 }));
    expect(half.reachL).toBeCloseTo(kept, 9);
    expect(half.insideL).toBeCloseTo(kept / 2, 9);
    expect(kept).toBeGreaterThan(100 * px);
    // the measure cuts no picture: by a book that holds no stake of the wall, an item with the room lays what the
    // same item lays without it, call for call (by a book that holds them it rests on their tips: the block below)
    const bare: FrameBook = (name) => (name.startsWith(`${RING_WALL.part}/`) ? null : book(name));
    const lay = (item: WorldItem, now: number): Call[] => { const { calls, sink } = sinkOf(now); standardPainter(body, bare)(item, sink); return calls; };
    for (const now of [T0, T0 + 1, T0 + body.fall, T0 + 2 * body.fall + 1]) {
      expect(lay(lying({ room: foot + reach / 4 }), now), String(now)).toEqual(lay(lying(), now));
      expect(lay(lying(), now).length, String(now)).toBeGreaterThan(0);
    }
  });
});

// THE STANDARD AT THE WALL (the lead's ruling of Dec 6, 2026, 6:36 PM MT, on the look's fourth panel: "no cut;
// where the lying key would cross the line of the wall, the planted key tips toward the wall only until the pole
// rests on the tips of the stakes, cloth and skull over the wall ... Elsewhere the lying key as today. It must
// still fall away from the rider (l.151) ... hold it with a test"). The word `room` is handed here by the test:
// no rules and no scene write it on the tree this was written on.
describe('the standard at the ring\'s wall: where the lying pole would cross the wall it rests on the tips of the stakes', () => {
  const T0 = 100, QUARTER = Math.PI / 2, quick = body.fall, X = 3;
  const stake = (i: number): string => `${RING_WALL.part}/${RING_WALL.frames.stake}${i}`;
  // twelve stakes of unequal heights over their feet, as the wall's are
  const heights = Array.from({ length: RING_WALL.stakes }, (_, i) => 0.7 + 0.02 * i);
  const walled: FrameBook = (name) => {
    if (!name.startsWith(`${RING_WALL.part}/`)) return book(name);
    const i = heights.findIndex((_, k) => stake(k) === name);
    return i < 0 ? null : { wL: 0.14, hL: heights[i]! / 0.9, ax: 0.5, ay: 0.9 };
  };
  const bare: FrameBook = (name) => (name.startsWith(`${RING_WALL.part}/`) ? null : book(name));
  const tips = heights.reduce((a, b) => a + b, 0) / heights.length - RING_WALL.sinkL / 2;
  const flat = book(`${P}/lie-1`)!, reach = flat.wL * (1 - flat.ax) * standardLieScale(body, book), foot = body.radiusL;
  const lying = (over: Record<string, unknown> = {}, item: Record<string, unknown> = {}): WorldItem => itemOf({ ...item, stand: { how: 'lie', since: T0, fall: 1, ...over } });
  const lay = (item: WorldItem, now: number, held: FrameBook = walled): Call[] => { const { calls, sink } = sinkOf(now); standardPainter(body, held)(item, sink); return calls; };
  const rot = (c: Call): number => c.numbers[4]!;
  const keyOf = (calls: Call[]): Call => calls.find((c) => c.frame !== SHADOW_FRAME)!;
  /** The ticks of a fall, a rest, a bounce and a long lying. */
  const TICKS = [0, 1, 2, Math.floor(quick / 2), quick - 1, quick, quick + 1, quick + Math.floor(quick / 2), 2 * quick, 2 * quick + 1, 3 * quick, 100_000];
  /** The rooms: at its foot and nearer, a little past it, further, a hair before the lying pole's tip. */
  const NEAR = [foot + 0.1, foot + 0.3, foot + 0.47, foot + 1, foot + 2];

  it('reads how high the pole rests from the wall\'s own stakes: the middle of their uneven tips, and nothing where the book holds no stake', () => {
    expect(tips).toBeGreaterThan(0);
    expect(standardTipsL(walled)).toBeCloseTo(tips, 12);
    expect(standardTipsL(bare)).toBeNull();
    // one stake of the twelve not in the book: no height is said
    for (const lost of [0, RING_WALL.stakes - 1]) expect(standardTipsL((name) => (name === stake(lost) ? null : walled(name))), String(lost)).toBeNull();
    // red control: taller stakes, a higher rest
    expect(standardTipsL((name) => { const f = walled(name); return f && name.startsWith(`${RING_WALL.part}/`) ? { ...f, hL: f.hL * 2 } : f; })!).toBeGreaterThan(tips);
    // the game's own wall (the pack on disk): lower than the pole stands tall, so the pole can rest on it
    const pack = (JSON.parse(readFileSync(join(ROOT, 'public/assets', keys.pack, 'pack.json'), 'utf8')) as { frames: Record<string, { wL: number; hL: number; ax: number; ay: number }> }).frames;
    const real: FrameBook = (name) => pack[name] ?? null;
    const up = real(`${P}/stand-${body.ripple[0]}`)!;
    expect(standardTipsL(real)).not.toBeNull();
    expect(standardTipsL(real)!).toBeGreaterThan(0);
    expect(standardTipsL(real)!).toBeLessThan(up.hL * up.ay / 2);
  });

  it('says no rest where the lying key crosses no wall: no room said, a wall at its tip or past it, a part that stands or is held, a book with no stake', () => {
    expect(standardRestTurn(body, walled, lying())).toBeNull();
    for (const room of [foot + reach, foot + reach + 0.001, foot + 10 * reach]) expect(standardRestTurn(body, walled, lying({ room })), String(room)).toBeNull();
    for (const how of ['planted', 'held']) expect(standardRestTurn(body, walled, itemOf({ stand: { how, since: T0, room: foot + 0.3 } })), how).toBeNull();
    expect(standardRestTurn(body, bare, lying({ room: foot + 0.3 }))).toBeNull();
    // red control: the same room by the book that holds the stakes
    expect(standardRestTurn(body, walled, lying({ room: foot + 0.3 }))).not.toBeNull();
    // and there it lies as today, call for call
    for (const t of TICKS) {
      expect(lay(lying({ room: foot + reach }), T0 + t), `tick ${t}`).toEqual(lay(lying(), T0 + t));
      expect(lay(lying({ room: foot + 0.3 }), T0 + t, bare), `tick ${t}, no stake`).toEqual(lay(lying(), T0 + t, bare));
    }
  });

  it('rests where the pole, turned about its foot on the rim of the side it fell to, meets the tips: the nearer the wall the less it tips, upright where the wall stands at its foot', () => {
    let last = 0;
    for (const room of NEAR) {
      const rest = standardRestTurn(body, walled, lying({ room }))!;
      // the pole passes over the tips at the wall's line
      expect(Math.tan(rest), String(room)).toBeCloseTo((room - foot) / tips, 9);
      expect(rest).toBeGreaterThan(last);
      expect(rest).toBeLessThan(QUARTER);
      last = rest;
    }
    // a wall so far that the pole's tip comes down before it reaches over the tips: the tip leans against the stakes
    const far = foot + reach - 0.01, leant = standardRestTurn(body, walled, lying({ room: far }))!;
    expect(Math.hypot(far - foot, tips)).toBeGreaterThan(reach);
    expect(Math.sin(leant)).toBeCloseTo((far - foot) / reach, 9);
    expect(leant).toBeGreaterThan(last);
    expect(leant).toBeLessThan(QUARTER);
    // one rule on both sides of that place: no jump
    const join = Math.sqrt(reach * reach - tips * tips);
    expect(standardRestTurn(body, walled, lying({ room: foot + join - 1e-7 }))!).toBeCloseTo(standardRestTurn(body, walled, lying({ room: foot + join + 1e-7 }))!, 6);
    // the wall at its foot or nearer: it cannot tip
    for (const room of [foot, foot / 2, 0]) expect(standardRestTurn(body, walled, lying({ room })), String(room)).toBe(0);
    // the same to either side, whichever it faces
    for (const fall of [1, -1]) for (const facing of [1, -1]) expect(standardRestTurn(body, walled, lying({ fall, room: foot + 0.3 }, { facing })), `${fall} ${facing}`).toBe(standardRestTurn(body, walled, lying({ room: foot + 0.3 })));
    // a larger standard: its foot farther out and its pole longer; the wall's stakes as tall as they are
    const twice = standardRestTurn(body, walled, lying({ room: 2 * foot + 0.3 }, { size: 2 * body.radiusL }))!;
    expect(Math.tan(twice)).toBeCloseTo(0.3 / tips, 9);
  });

  it('tips as today until the pole meets the tips, then rests there in a planted key that holds still, the skull bouncing once off the stakes; it never shows the toppled key and never comes under the tips', () => {
    for (const room of NEAR) {
      const item = lying({ room }), rest = standardRestTurn(body, walled, item)!;
      const land = quick * Math.sqrt(rest / QUARTER);
      let lifted = 0, still: string | null = null;
      for (const t of [...TICKS, Math.ceil(land), Math.ceil(land) + 1, Math.ceil(land) + quick - 1, Math.ceil(land) + quick]) {
        const c = lay(item, T0 + t), what = `room ${room}, tick ${t}`;
        // falling: what a standard with no wall lays on that tick, call for call (it faces the side it falls to: no foot slides)
        if (t < land) { expect(c, what).toEqual(lay(lying(), T0 + t)); continue; }
        expect(c.map((k) => k.frame), what).toEqual([SHADOW_FRAME, c[1]!.frame, c[1]!.frame.replace(`${P}/`, `${P}/edge-`)]);
        expect(c[1]!.frame.startsWith(`${P}/stand-`), what).toBe(true);
        const key = c[1]!, edge = c[2]!;
        expect(key.frame.includes('/lie-'), what).toBe(false);
        // the cloth holds still from the tick it landed
        still ??= key.frame;
        expect(key.frame, what).toBe(still);
        // its foot on the rim of the side it fell to, its edge with it
        expect(key.numbers[0], what).toBeCloseTo(X + foot, 12);
        expect(edge.numbers[0], what).toBe(key.numbers[0]);
        expect(rot(edge), what).toBe(rot(key));
        // at the rest, or lifted off the stakes by the bounce: never further down, never past upright
        expect(rot(key), what).toBeLessThanOrEqual(rest);
        expect(rot(key), what).toBeGreaterThanOrEqual(Math.max(0, rest - QUARTER / 10));
        if (t - land > 0 && t - land < quick) { if (rot(key) < rest) lifted += 1; } else if (t - land >= quick) expect(rot(key), what).toBe(rest);
        // the pole over the wall's line: never under the tips
        if (rot(key) > 0 && reach * Math.sin(rot(key)) >= room - foot) expect((room - foot) / Math.tan(rot(key)), what).toBeGreaterThanOrEqual(tips - 1e-9);
        // a leaning thing casts the shadow of what stands of it
        expect(c[0]!.numbers[6]!, what).toBeCloseTo(lay(itemOf(), T0 + t)[0]!.numbers[6]! * (1 - rot(key) / QUARTER), 12);
      }
      expect(lifted, `room ${room}`).toBeGreaterThan(0);
    }
    // no tick of its fall said: it rests, as a lying one lies
    const c = lay(itemOf({ stand: { how: 'lie', fall: 1, room: foot + 0.3 } }), 5000);
    expect(rot(keyOf(c))).toBe(standardRestTurn(body, walled, lying({ room: foot + 0.3 })));
    expect(keyOf(c).frame.includes('/stand-')).toBe(true);
  });

  it('is heaved upright from where it rests: from the rest on the first tick of the heave, less turned each tick, upright in the ticks of his stamp as a lying one is', () => {
    const raise = 2 * quick + 40, until = T0 + raise, from = until - 2 * quick;
    for (const room of NEAR) for (const facing of [1, -1]) {
      const item = lying({ room, until }, { facing }), rest = standardRestTurn(body, walled, item)!;
      let last = rest + 1e-9;
      for (let now = from; now < until - quick; now++) {
        const key = keyOf(lay(item, now)), what = `room ${room}, facing ${facing}, tick ${now - from} of the heave`;
        if (now === from) expect(rot(key), what).toBe(rest);
        expect(key.frame.includes('/stand-'), what).toBe(true);
        expect(rot(key), what).toBeLessThan(last);
        expect(rot(key), what).toBeGreaterThan(0);
        // its foot goes back from the rim it fell to toward the rim it faces, by the share of the rest it has still turned
        expect(key.numbers[0], what).toBeCloseTo(X + foot * (facing + (1 - facing) * rot(key) / rest), 9);
        last = rot(key);
      }
      // the stamp: upright, as a standard with no wall, call for call
      for (let now = until - quick; now <= until; now++) expect(lay(item, now), `tick ${now}`).toEqual(lay(lying({ until }, { facing }), now));
      // and it rested until the heave
      expect(rot(keyOf(lay(item, from - 1)))).toBe(rest);
    }
  });

  // THE CARD, game-plan/boss-cards/LA1-borderland-keep.md l.151: a toppled standard never falls on the rider. The
  // rules name the side (`stand.fall`, away from him); the painter tips to that side alone, and the wall's word
  // only shortens the turn: no room, however small, turns the pole to the rider's side or past upright toward him.
  it('still falls away from the rider at the wall: by every room it turns to the side its word names and to no other, its foot between its two rims, its tip never on the rider\'s side of its foot', () => {
    const raise = 4 * quick + 40;
    const rooms = [undefined, 0, foot / 2, foot, ...NEAR, foot + reach - 0.01, foot + reach, foot + 2 * reach];
    let seen = 0, leant = 0;
    for (const rider of [1, -1]) for (const facing of [1, -1]) for (const room of rooms) for (const heaved of [false, true]) {
      const fall = -rider;
      const item = itemOf({ facing, stand: { how: 'lie', since: T0, fall, ...(room === undefined ? {} : { room }), ...(heaved ? { until: T0 + raise } : {}) } });
      const ticks = heaved ? Array.from({ length: raise + 2 }, (_, t) => t) : TICKS;
      for (const t of ticks) {
        const c = lay(item, T0 + t), what = `rider ${rider}, facing ${facing}, room ${room}, tick ${t}${heaved ? ' of a heave' : ''}`;
        expect(c.length, what).toBeGreaterThan(0);
        const key = keyOf(c), lies = key.frame.includes('/lie-');
        // the turn: toward the side it falls to, or none; the skull's bounce off the ground alone lifts a LYING key, whose picture lies to that side whole
        if (lies) expect(Math.sign(key.numbers[2]!), what).toBe(fall);
        else expect(rot(key) * fall, what).toBeGreaterThanOrEqual(0);
        // the pole's tip, by the turn of a planted key about its foot: on the foot's line or on the far side of it from the rider
        if (!lies) expect(Math.sin(rot(key)) * rider, what).toBeLessThanOrEqual(0);
        // the foot: on its own circle, never past the rim it faces or the rim it falls to
        expect(Math.abs(key.numbers[0]! - X), what).toBeLessThanOrEqual(foot + 1e-9);
        // down or at rest for good: on the rim of the side it fell to, wherever the rider stood
        if (!heaved && t >= 2 * quick && (lies || rot(key) !== 0)) expect(key.numbers[0], what).toBeCloseTo(X + fall * foot, 9);
        if (!lies && rot(key) !== 0) leant += 1;
        seen += 1;
      }
      // and the rider on the other side with the same wall's word is the mirror of it: the room chooses no side
      const other = itemOf({ facing: -facing, stand: { how: 'lie', since: T0, fall: -fall, ...(room === undefined ? {} : { room }), ...(heaved ? { until: T0 + raise } : {}) } });
      for (const t of TICKS) {
        const a = lay(item, T0 + t).filter((k) => k.frame !== SHADOW_FRAME), b = lay(other, T0 + t).filter((k) => k.frame !== SHADOW_FRAME);
        expect(b.map((k) => k.frame), `mirror ${rider} ${facing} ${room} ${t}`).toEqual(a.map((k) => k.frame));
        b.forEach((k, i) => { expect(k.numbers[0]! - X).toBeCloseTo(-(a[i]!.numbers[0]! - X), 9); expect(rot(k)).toBeCloseTo(-rot(a[i]!), 12); expect(k.numbers[2]).toBeCloseTo(-a[i]!.numbers[2]!, 9); });
      }
    }
    expect(seen).toBeGreaterThan(1000);
    expect(leant).toBeGreaterThan(100);
  });

  it('rests on, as strong as its dead boss, where it rested when he died; a standard that stood when he died reads no room', () => {
    const room = foot + 0.3, rest = standardRestTurn(body, walled, lying({ room }))!;
    const dead = T0 + 4 * quick, d = body.death;
    for (const u of [0, 1, Math.floor(d.fall / 2), d.fall - 1]) {
      const c = lay(lying({ room }, { deadAt: dead }), dead + d.hitstop + u);
      if (body.strengthAt(u) <= 0) { expect(c).toEqual([]); continue; }
      const key = keyOf(c);
      expect(key.frame.includes('/stand-'), String(u)).toBe(true);
      expect(rot(key), String(u)).toBe(rest);
      expect(key.numbers[6], String(u)).toBeCloseTo(body.strengthAt(u), 12);
    }
    // through the hitstop: the picture of the tick he died
    expect(lay(lying({ room }, { deadAt: dead }), dead + 1)).toEqual(lay(lying({ room }), dead));
    // NOT CURED, held here so that the cure is seen: a planted standard of a dead boss falls with no word of the wall
    const stood = (over: Record<string, unknown>) => lay(itemOf({ deadAt: dead, stand: { how: 'planted', since: T0, ...over } }), dead + d.hitstop + d.down);
    expect(stood({ room })).toEqual(stood({}));
  });
});
