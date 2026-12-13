// O2607 of the keeper's book, THE RING OF THE FOX PLUNDER-RIDER'S DEATH AS THE FOURTH STILL OF ITS WORKING SHEET
// (the lead's gp241 of Dec 12, 2026, 11:29 PM MT: "YES, the ring becomes as D, a WORKING look, not approved: the
// coins of key 3 at their painted sizes, laid in an oval about the wreck, the near half before the wreck, fading
// with the key"; the card: game-plan/boss-cards/LA1-borderland-keep.md l.165, "4, a short spray and a ring of
// coins, fading"). Where the body is told the frames of a painted ring and the book holds every one, the last key
// of the death lays those, one of each at its own size, the far ones behind the wreck and the near ones before it;
// where the book lacks one, the ring of the one coin stands as it was, whole and behind.
// The ring's frames here are the test's own names in a book of its own, told to the body: what the part's painter
// cuts and the pack holds is held by the part's own tests. No number of the game is typed.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { runnerKit } from '../../../../src/sim/boss/runner';
import { buildData } from '../../../../src/sim/contract/data';
import { FLAG } from '../../../../src/world/index';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import type { BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
import { FOX_PART, FOX_RING, foxBody } from '../../../../src/world/bodies/big/fox';
import { bigPainter } from '../../../../src/world/bodies/big/painter';
import type { BigBody } from '../../../../src/world/bodies/big/painter';
import { landOf } from '../../../../src/world/bodies/big/plan';

const P = FOX_PART;
/** The frames of a painted ring, this test's own: ten, as many as the sheet's fourth still showed. */
const RING: readonly string[] = Array.from({ length: 10 }, (_, k) => `ring-${k + 1}`);
/**
 * The body told a ring. Called through this shape so that the file type-checks on a tree whose body takes no
 * ring yet (there the second word is dropped and the clauses below are red).
 */
const told = foxBody as (part?: typeof FOX_PART, ring?: readonly string[]) => BigBody;
const body = told(P, RING);
/** The body told an empty ring: the ring of the one coin, whatever the part's own list says. */
const plain = told(P, []);
const clips = body.clips, times = clips.times;
const kit = runnerKit(buildData(), landOf(body.id));
const part = JSON.parse(readFileSync(`assets-src/${P}/part.json`, 'utf8')) as { readonly frames: readonly { readonly name: string }[] };
const index = JSON.parse(readFileSync(`assets-src/${P}/keys/index.json`, 'utf8')) as { readonly coins: { readonly frame: string; readonly edge: string } };
const COIN = `${P}/${index.coins.frame}`, EDGE = `${P}/${index.coins.edge}`;

const BODY_FRAME = { wL: 4, hL: 3, ax: 0.4, ay: 0.9 };
const SHADOW = { wL: 3, hL: 1, ax: 0.5, ay: 0.5 };
const COIN_FRAME = { wL: 0.1, hL: 0.09, ax: 0.5, ay: 0.5 };
/** Each coin of the ring of a size of its own, the first the largest, and its edge a little larger. */
const ringFrame = (k: number) => ({ wL: 0.2 - k / 100, hL: 0.18 - k / 100, ax: 0.5, ay: 0.5 });
const edgeFrame = (k: number) => ({ wL: 0.22 - k / 100, hL: 0.2 - k / 100, ax: 0.5, ay: 0.5 });
const held = new Set(part.frames.map((f) => `${P}/${f.name}`));
held.add(SHADOW_FRAME);
/** A book that holds every frame of the part, the shadow and the ring's coins with their edges but those of `lacking`. */
const bookOf = (lacking: readonly string[] = []): FrameBook => (name) => {
  if (lacking.includes(name)) return null;
  const k = RING.findIndex((r) => name === `${P}/${r}`), e = RING.findIndex((r) => name === `${P}/edge-${r}`);
  if (k >= 0) return ringFrame(k);
  if (e >= 0) return edgeFrame(e);
  return !held.has(name) ? null : name === COIN || name === EDGE ? COIN_FRAME : name === SHADOW_FRAME ? SHADOW : BODY_FRAME;
};
const book = bookOf();

interface Lay { readonly call: 'picture' | 'shape'; readonly name: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly rot: number; readonly rgb: number; readonly alpha: number; readonly ax: number; readonly ay: number }
function lays(paint: ReturnType<typeof bigPainter>, it: WorldItem, now: number): Lay[] {
  const out: Lay[] = [];
  const to = (call: Lay['call']) => (name: string, x: number, y: number, w: number, h: number, rot: number, rgb: number, alpha: number, ax: number, ay: number): void => { out.push({ call, name, x, y, w, h, rot, rgb, alpha, ax, ay }); };
  paint(it, { now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: to('picture'), shapeOf: to('shape') } as unknown as WorldSink);
  return out;
}
const X = 30, Y = 40, EPS = 1e-9;
const item = (over: Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: X, y: Y, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'boss', t: 0, value: 1, flags: 0, speed: kit.runLs, ...over } as WorldItem);
const moment = (it: WorldItem): BigMoment => ({ id: it.id, open: (it.flags & FLAG.open) !== 0, speed: it.speed, state: it.state, stateSince: it.stateSince, until: it.until, card: it.card, hitAt: it.hitAt, deadAt: it.deadAt } as BigMoment);
const pose = (it: WorldItem, now: number): BigPose => body.poseAt!(moment(it), now);
const LAST = `death-${clips.deathKeys}`, KEY = `${P}/${LAST}`, KEY_EDGE = `${P}/edge-${LAST}`;
const ringName = (name: string): number => RING.findIndex((r) => name === `${P}/${r}`);
const ringIn = (all: readonly Lay[]): Lay[] => all.filter((l) => l.call === 'picture' && ringName(l.name) >= 0);
const edgesIn = (all: readonly Lay[]): Lay[] => all.filter((l) => l.call === 'picture' && RING.some((r) => l.name === `${P}/edge-${r}`));
const oneIn = (all: readonly Lay[]): Lay[] => all.filter((l) => l.call === 'picture' && l.name === COIN);
/** The ticks of the fall on which the last key stands. */
const lastTicks = (it: WorldItem): number[] => {
  const out: number[] = [];
  for (let now = times.deathHitstop; now < times.deathHitstop + times.deathFall; now++) if (pose(it, now).frame === LAST) out.push(now);
  return out;
};

describe('the ring of the Fox Plunder-Rider\'s death, of its painted coins', () => {
  const paint = bigPainter(body, book);

  it('stands on a book that holds the wreck and its edge, and the last key is shown for more than one tick', () => {
    expect(book(KEY)).not.toBeNull();
    expect(book(KEY_EDGE)).not.toBeNull();
    expect(lastTicks(item({ deadAt: 0 })).length).toBeGreaterThan(1);
    expect(RING.length).not.toBe(FOX_RING.coins);
  });

  it('lays on the last key one of each named coin, at its own size with its own edge, and none of the one coin', () => {
    for (const facing of [1, -1] as const) {
      const fall = item({ deadAt: 0, facing });
      for (const now of lastTicks(fall)) {
        const all = lays(paint, fall, now), ring = ringIn(all), key = all.find((l) => l.name === KEY)!;
        expect(ring.map((l) => l.name).sort(), `facing ${facing} at ${now}`).toEqual(RING.map((r) => `${P}/${r}`).sort());
        expect(oneIn(all)).toEqual([]);
        for (const c of ring) {
          const k = ringName(c.name), f = ringFrame(k), e = edgeFrame(k), next = all[all.indexOf(c) + 1]!;
          expect([c.w, c.h, c.rot, c.alpha, c.ax, c.ay], c.name).toEqual([f.wL * facing, f.hL, 0, key.alpha, f.ax, f.ay]);
          // its own edge right over it, on the same place
          expect([next.name, next.x, next.y, next.w, next.h, next.rot, next.alpha]).toEqual([`${P}/edge-${RING[k]}`, c.x, c.y, e.wL * facing, e.hL, 0, key.alpha]);
        }
        expect(edgesIn(all)).toHaveLength(RING.length);
      }
    }
  });

  it('lays the coins up the screen of the feet behind the wreck and those down the screen of them before it, each half from the farthest to the nearest', () => {
    for (const facing of [1, -1] as const) {
      const fall = item({ deadAt: 0, facing });
      for (const now of lastTicks(fall)) {
        const all = lays(paint, fall, now), ring = ringIn(all);
        const key = all.findIndex((l) => l.name === KEY), keyEdge = all.findIndex((l) => l.name === KEY_EDGE);
        expect(keyEdge).toBeGreaterThan(key);
        const behind = ring.filter((c) => all.indexOf(c) < key), before = ring.filter((c) => all.indexOf(c) > keyEdge);
        expect(behind.length + before.length).toBe(RING.length);
        expect(behind.length).toBeGreaterThan(0);
        expect(before.length).toBeGreaterThan(0);
        for (const c of behind) expect(c.y, c.name).toBeLessThanOrEqual(Y);
        for (const c of before) expect(c.y, c.name).toBeGreaterThan(Y);
        for (const half of [behind, before]) for (let k = 1; k < half.length; k++) expect(half[k]!.y).toBeGreaterThanOrEqual(half[k - 1]!.y);
        // the edge of a near coin lies before the wreck with it
        for (const c of before) expect(all[all.indexOf(c) + 1]!.name).toBe(`${P}/edge-${RING[ringName(c.name)]}`);
      }
    }
  });

  it('lays them still on the oval the ring of the one coin lies on, evenly round the turn, fading with the wreck', () => {
    for (const facing of [1, -1] as const) {
      const fall = item({ deadAt: 0, facing });
      const flat = SHADOW.hL / SHADOW.wL, w = BODY_FRAME.wL;
      const cx = X + (1 / 2 - BODY_FRAME.ax) * w * facing, rx = w / 2 + COIN_FRAME.wL;
      let first: (readonly [string, number, number])[] | undefined, was = 1, faded = 0;
      for (const now of lastTicks(fall)) {
        const all = lays(paint, fall, now), ring = ringIn(all), key = all.find((l) => l.name === KEY)!;
        if (key.alpha < was) faded += 1;
        was = key.alpha;
        const places = ring.map((c) => [c.name, c.x, c.y] as const).sort((a, b) => ringName(a[0]) - ringName(b[0]));
        first ??= places;
        expect(places).toEqual(first);
        const turns = ring.map((c) => Math.atan2((c.y - Y) / flat, (c.x - cx) * facing)).sort((a, b) => a - b);
        expect(turns).toHaveLength(RING.length);
        for (let k = 1; k < turns.length; k++) expect(turns[k]! - turns[k - 1]!).toBeCloseTo((2 * Math.PI) / RING.length, 9);
        for (const c of ring) {
          const r = Math.hypot(c.x - cx, (c.y - Y) / flat) / rx;
          expect(r).toBeGreaterThanOrEqual(1 - FOX_RING.sway / 2 - EPS);
          expect(r).toBeLessThanOrEqual(1 + FOX_RING.sway / 2 + EPS);
        }
      }
      expect(first).toBeDefined();
      expect(faded).toBeGreaterThan(0);
    }
  });

  // The clause above holds the oval and its even turn for a body laid to either side, and the oval's places are
  // their own mirror but for the sway: it does not hold WHICH coin lies where. This one does: the ring is mirrored
  // with the body, about the feet, coin for coin.
  it('lays each named coin of a body laid to the left at the mirror, about the feet, of its place on a body laid to the right, in the same order', () => {
    const right = item({ deadAt: 0, facing: 1 }), left = item({ deadAt: 0, facing: -1 });
    for (const now of lastTicks(right)) {
      const r = ringIn(lays(paint, right, now)), l = ringIn(lays(paint, left, now));
      expect(r, `at ${now}`).toHaveLength(RING.length);
      // the same coins, behind and before the wreck, each half from the farthest to the nearest, as to the right
      expect(l.map((c) => c.name), `at ${now}`).toEqual(r.map((c) => c.name));
      for (let k = 0; k < r.length; k++) {
        const c = r[k]!, m = l[k]!;
        expect(m.x - X, `${c.name} at ${now}`).toBeCloseTo(-(c.x - X), 9);
        expect(m.y, `${c.name} at ${now}`).toBe(c.y);
      }
    }
  });

  it('lays no coin of the ring at any other moment: not through the freeze of the blow, on no earlier key of the fall, on no living body', () => {
    const fall = item({ deadAt: 0 });
    let other = 0;
    for (let now = 0; now < times.deathHitstop + times.deathFall; now++) {
      if (now >= times.deathHitstop && pose(fall, now).frame === LAST) continue;
      other += 1;
      const all = lays(paint, fall, now);
      expect(ringIn(all).concat(edgesIn(all)), `dead at ${now}`).toEqual([]);
      expect(all, `dead at ${now}`).toEqual(lays(bigPainter(plain, book), fall, now));
    }
    expect(other).toBeGreaterThan(times.deathHitstop);
    for (let now = 0; now < times.deathFall; now++) expect(lays(paint, item(), now), `living at ${now}`).toEqual(lays(bigPainter(plain, book), item(), now));
  });

  it('lays the ring of the one coin, whole and behind the wreck, where the book lacks even one of the named coins or the body is told none', () => {
    const fall = item({ deadAt: 0 }), ticks = lastTicks(fall);
    // the ring as it was: of the one coin, all of it behind the wreck
    const one = bigPainter(plain, book);
    for (const now of ticks) {
      const all = lays(one, fall, now), coins = oneIn(all), key = all.findIndex((l) => l.name === KEY);
      expect(coins).toHaveLength(FOX_RING.coins);
      expect(ringIn(all)).toEqual([]);
      for (const c of coins) expect(all.indexOf(c)).toBeLessThan(key);
    }
    // a book that lacks one coin of the ring, the first, the last or one between: no half ring, the one coin's
    for (const lost of [RING[0]!, RING[RING.length - 1]!, RING[Math.floor(RING.length / 2)]!]) {
      const lacking = bookOf([`${P}/${lost}`]), mine = bigPainter(body, lacking), was = bigPainter(plain, lacking);
      for (let now = 0; now < times.deathHitstop + times.deathFall; now++) expect(lays(mine, fall, now), `${lost} at ${now}`).toEqual(lays(was, fall, now));
      expect(oneIn(lays(mine, fall, ticks[0]!))).toHaveLength(FOX_RING.coins);
    }
    // a book that lacks an edge of the ring lays the ring without that edge alone
    const edgeless = bigPainter(body, bookOf([`${P}/edge-${RING[0]}`]));
    for (const now of ticks) {
      const all = lays(edgeless, fall, now);
      expect(ringIn(all)).toHaveLength(RING.length);
      expect(edgesIn(all)).toHaveLength(RING.length - 1);
    }
    // a book that holds no one coin (the game's pack before the part was packed anew) lays no ring at all
    const none = bigPainter(body, bookOf([COIN, EDGE]));
    for (const now of ticks) expect(ringIn(lays(none, fall, now)).concat(oneIn(lays(none, fall, now)))).toEqual([]);
  });
});
