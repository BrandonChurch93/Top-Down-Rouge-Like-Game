// "The pictures marked over are let go by the kit when the ride begins" (the played check,
// tests/doorways/picture-memory-check.mjs) may not hang on a machine's speed (the lead's ruling of Dec 5, 2026,
// 2:16 AM MT; Decision 285: the clause was red in the trial of T45 with nothing held, because the lead's
// machine drew the showing in 70 to 81 s of the canvas library's 60 s). Each picture is judged by its own
// clock: the page's count (src/app/doorways/picture-memory.mjs, TALLY_SCRIPT, `gone`) notes how long before
// its giving back the page last bound a texture, and this file holds that count on a made card with a made
// clock, and the judging itself (tests/doorways/over-let-go.mjs) on made counts.
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { CLOCK_DOOR, TALLY_SCRIPT } from '../../src/app/doorways/picture-memory.mjs';
import { SEEN_SHARE, SHORT_SHARE, YOUNG_SHARE, clockScript, givenBack, overLetGo, shortShowing, youngUnder } from './over-let-go.mjs';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on
// the runner's default).
const OWN_MS = 60_000;

// A made idle time of a library, and a made size that is a picture's of over and no other's.
const IDLE = 60_000;
const OWN = ['600x400'];
const EACH = 600 * 400 * 4;
const ages = (...list: (number | null)[]) => ({ '600x400': list.map((age) => [age, EACH] as const) });

describe('the pictures marked over, each judged by its own clock', () => {
  it('THE CASE OF THE TRIAL OF T45: a showing made slow, nothing held, is no fault where pictures were given back young', () => {
    // The lead's iPad: the showing took 80,522 ms of the library's 60,000; 0 held at the ride's first count and
    // when the wait ended. Of 19 pictures that stood, the 12 drawn last are given back young, 7 older.
    const young = Array.from({ length: 12 }, (_, i) => 2_000 + i * 2_000);
    const old = Array.from({ length: 7 }, (_, i) => 61_000 + i * 3_000);
    const judged = overLetGo({ own: OWN, stood: { '600x400': 19, '64x64': 3 }, first: { '64x64': 3 }, end: { '64x64': 3 }, gone: ages(...young, ...old), idleMs: IDLE });
    expect(judged).toEqual({ stood: 19, first: 0, end: 0, back: 19, told: 12, untold: 7, youngMs: IDLE / YOUNG_SHARE, ok: true, seen: true });
  }, OWN_MS);

  it('is red where a picture of over is held when the wait ended, however many were told', () => {
    const judged = overLetGo({ own: OWN, stood: { '600x400': 5 }, first: { '600x400': 1 }, end: { '600x400': 1 }, gone: ages(100, 200, 300, 400), idleMs: IDLE });
    expect(judged.ok).toBe(false);
    expect([judged.end, judged.told]).toEqual([1, 4]);
  }, OWN_MS);

  it('is red where none can be told: every picture given back was old enough to be the library\'s', () => {
    const judged = overLetGo({ own: OWN, stood: { '600x400': 3 }, first: {}, end: {}, gone: ages(61_000, 75_000, null), idleMs: IDLE });
    expect(judged.ok).toBe(false);
    expect([judged.told, judged.untold]).toEqual([0, 3]);
    // And where nothing was given back at all though none is held (the count was emptied too late): nothing is proved.
    expect(overLetGo({ own: OWN, stood: { '600x400': 3 }, first: {}, end: {}, gone: {}, idleMs: IDLE }).ok).toBe(false);
  }, OWN_MS);

  it('is red where no picture of over stood before the ride: nothing was there to let go', () => {
    expect(overLetGo({ own: OWN, stood: { '64x64': 2 }, first: {}, end: {}, gone: ages(100), idleMs: IDLE }).ok).toBe(false);
  }, OWN_MS);

  it('a picture is young under the idle time over YOUNG_SHARE, and the line between is the older side', () => {
    const under = youngUnder(IDLE);
    expect(under).toBe(IDLE / YOUNG_SHARE);
    expect(under).toBeLessThan(IDLE);
    expect(givenBack(ages(under - 1, under, under + 1), IDLE)).toEqual({ young: { textures: 1, bytes: EACH }, old: { textures: 2, bytes: 2 * EACH } });
    expect(shortShowing(IDLE)).toBe(IDLE / SHORT_SHARE);
    // The short showing ends before a picture it drew first can grow old.
    expect(shortShowing(IDLE)).toBeLessThan(youngUnder(IDLE));
    expect(() => youngUnder(0)).toThrow(/no time/);
    expect(() => shortShowing(Number.NaN)).toThrow(/no time/);
  }, OWN_MS);

  it('a window where under the half are told is seen: `seen` is false, and the clause stays green', () => {
    const judged = overLetGo({ own: OWN, stood: { '600x400': 9 }, first: {}, end: {}, gone: ages(5_000, 6_000, 7_000, 8_000, 62_000, 63_000, 64_000, 65_000, 66_000), idleMs: IDLE });
    expect([judged.ok, judged.told, judged.stood]).toEqual([true, 4, 9]);
    expect(judged.told * SEEN_SHARE).toBeLessThan(judged.stood);
    expect(judged.seen).toBe(false);
    expect(overLetGo({ own: OWN, stood: { '600x400': 8 }, first: {}, end: {}, gone: ages(1, 2, 3, 4, 70_000, 70_000, 70_000, 70_000), idleMs: IDLE }).seen).toBe(true);
  }, OWN_MS);

  it('counts the sizes that are over\'s own alone, and the bytes of the old of every size where none is named', () => {
    const gone = { ...ages(100, 90_000), '64x64': [[40_000, 16_384] as const, [10, 16_384] as const] };
    expect(givenBack(gone, IDLE, OWN)).toEqual({ young: { textures: 1, bytes: EACH }, old: { textures: 1, bytes: EACH } });
    expect(givenBack(gone, IDLE)).toEqual({ young: { textures: 2, bytes: EACH + 16_384 }, old: { textures: 2, bytes: EACH + 16_384 } });
  }, OWN_MS);

  it('a count that holds no list of what was given back, or no sizes, is a throw: what was not counted is not what was let go', () => {
    expect(() => givenBack(null as never, IDLE)).toThrow(/gone/);
    expect(() => overLetGo({ own: OWN, stood: { '600x400': 1 }, first: {}, end: null as never, gone: {}, idleMs: IDLE })).toThrow(/end/);
  }, OWN_MS);
});

describe('the page\'s count notes each texture\'s own clock (TALLY_SCRIPT, `gone`)', () => {
  // A made card: the calls the count wraps, and the names it reads. A made clock, moved by the test.
  class Card {
    TEXTURE0 = 33984; TEXTURE_2D = 3553; TEXTURE_3D = 32879; TEXTURE_2D_ARRAY = 35866; TEXTURE_CUBE_MAP = 34067; RGBA8 = 32856;
    activeTexture(): void {}
    bindTexture(): void {}
    createTexture(): object { return {}; }
    deleteTexture(): void {}
    texStorage2D(): void {}
  }
  type Tally = { gone: Record<string, [number | null, number][]>; held: Record<string, number>; liveBytes: number };
  const laid = (clocked = true) => {
    const window: { __pictureMemory?: Tally } = {};
    const time = { now: 0 };
    // The clock is the reader's: handed in by the check's own script (clockScript), before the count's.
    if (clocked) runInNewContext(clockScript(CLOCK_DOOR), { window, performance: { now: () => time.now } });
    runInNewContext(TALLY_SCRIPT, { window, WebGL2RenderingContext: Card });
    const card = new Card() as unknown as { TEXTURE0: number; TEXTURE_2D: number; RGBA8: number; activeTexture(unit: number): void; bindTexture(target: number, tex: object | null): void; createTexture(): object; deleteTexture(tex: object): void; texStorage2D(target: number, levels: number, internal: number, w: number, h: number): void };
    const make = (w: number, h: number) => { const tex = card.createTexture(); card.activeTexture(card.TEXTURE0); card.bindTexture(card.TEXTURE_2D, tex); card.texStorage2D(card.TEXTURE_2D, 1, card.RGBA8, w, h); return tex; };
    const draw = (tex: object) => { card.activeTexture(card.TEXTURE0); card.bindTexture(card.TEXTURE_2D, tex); };
    return { tally: window.__pictureMemory!, time, card, make, draw };
  };

  it('A SHOWING MADE SLOW: a picture drawn at its beginning and one drawn at its end are given back together, and each is as old as its own last binding', () => {
    const { tally, time, card, make, draw } = laid();
    const early = make(600, 400);
    time.now = 78_000;
    const late = make(600, 400);
    time.now = 80_522;
    expect(tally.held).toEqual({ '600x400': 2 });
    card.deleteTexture(early);
    card.deleteTexture(late);
    expect(tally.gone).toEqual({ '600x400': [[80_522, EACH], [2_522, EACH]] });
    expect(tally.held).toEqual({});
    expect(tally.liveBytes).toBe(0);
    // The judging on that very count: one told, one not, and the clause green with nothing held.
    expect(overLetGo({ own: OWN, stood: { '600x400': 2 }, first: {}, end: tally.held, gone: tally.gone, idleMs: IDLE })).toMatchObject({ ok: true, told: 1, untold: 1 });
    // A picture bound anew is young again.
    const again = make(600, 400);
    time.now = 200_000;
    draw(again);
    time.now = 200_040;
    card.deleteTexture(again);
    expect(tally.gone['600x400']![2]).toEqual([40, EACH]);
  }, OWN_MS);

  it('a reader empties the list for its own stretch, and a binding of nothing moves no clock', () => {
    const { tally, time, card, make } = laid();
    const one = make(64, 64);
    const two = make(64, 64);
    time.now = 500;
    card.deleteTexture(one);
    expect(tally.gone).toEqual({ '64x64': [[500, 64 * 64 * 4]] });
    tally.gone = {};
    card.bindTexture(card.TEXTURE_2D, null);
    time.now = 900;
    card.deleteTexture(two);
    expect(tally.gone).toEqual({ '64x64': [[900, 64 * 64 * 4]] });
  }, OWN_MS);

  it('the count reads no clock of its own: with none handed in, every age is null and no picture can be told', () => {
    const { tally, time, card, make } = laid(false);
    const one = make(600, 400);
    time.now = 100;
    card.deleteTexture(one);
    expect(tally.gone).toEqual({ '600x400': [[null, EACH]] });
    expect(overLetGo({ own: OWN, stood: { '600x400': 1 }, first: {}, end: tally.held, gone: tally.gone, idleMs: IDLE })).toMatchObject({ ok: false, told: 0, untold: 1 });
  }, OWN_MS);

  it('a texture given back that never held a picture is no entry: the list names pictures alone', () => {
    const { tally, card } = laid();
    card.deleteTexture(card.createTexture());
    expect(tally.gone).toEqual({});
  }, OWN_MS);
});
