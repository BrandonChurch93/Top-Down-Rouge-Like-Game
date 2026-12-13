// O1497 of work/OWED.md: THE FOX PLUNDER-RIDER'S LOOSE COINS ARE ONE SMALL LAYER BEHIND THE CHEST. The knight's
// painter cut the loose coins out of his keys (e05f08e5bd896a0ca2a1eeeb5dff61b712e0af53 of agent/knight-gallop-arc-2:
// one coin, `coin-1`, with its edge, and each key's places in the part's keys/index.json); the big bodies' painter
// hangs the one coin at each place of the key it shows (src/world/bodies/big/fox.ts, the body's `behind`), behind the body,
// with the layer the key is of, on the side the body is drawn to. The keys that keep their painted spray hang
// none; the last key of the death, the still wreck, lays a ring of them on the ground (O2607).
// Every place and every length here is read from the part or from the made file; no number of the game is typed.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { runnerKit } from '../../../../src/sim/boss/runner';
import { buildData } from '../../../../src/sim/contract/data';
import { ticksOf } from '../../../../src/sim/contract/ticks';
import { FLAG } from '../../../../src/world/index';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { attackOf } from '../../../../src/world/bodies/big/big';
import type { BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
import { FOX_PART, FOX_RING, foxBody, saddlesOf } from '../../../../src/world/bodies/big/fox';
import { BODIES, TOPS } from '../../../../src/world/bodies/big/index';
import { bigPainter } from '../../../../src/world/bodies/big/painter';
import { codeMotionOfBig, landOf } from '../../../../src/world/bodies/big/plan';
import { drawnTopL, partReach } from '../../../../src/world/bodies/big/top';

const P = FOX_PART;
/**
 * The body told no painted ring: the ring of the one coin, whatever list the part names (O2607: the painted ring
 * is held by ./fox-ring.test.ts and its list by ./fox-ring-list.test.ts; this file holds the one coin).
 */
const body = foxBody(P, []);
/** The body with nothing held behind it: the big bodies' painter of it lays the body alone. */
const bare = { ...body, behind: undefined };
const clips = body.clips;
const times = clips.times;
const kit = runnerKit(buildData(), landOf(body.id));
const saddles = saddlesOf(P);
const T0 = 1000;
const EPS = 1e-9;

interface Index {
  readonly coins: { readonly set: string; readonly frame: string; readonly edge: string; readonly cutFrom: string; readonly anchor: readonly [number, number]; readonly keptPainted: readonly string[] };
  readonly keys: Readonly<Record<string, { readonly coins: readonly (readonly [number, number])[]; readonly paintedSpray?: boolean; readonly layer?: string }>>;
}
interface Part {
  readonly size: { readonly px: number; readonly L: number };
  readonly anchor: readonly [number, number];
  readonly frames: readonly { readonly name: string; readonly anchor?: readonly [number, number] }[];
  readonly looks: readonly { readonly sets: Readonly<Record<string, readonly string[]>> }[];
}
const index = JSON.parse(readFileSync(`assets-src/${P}/keys/index.json`, 'utf8')) as Index;
const part = JSON.parse(readFileSync(`assets-src/${P}/part.json`, 'utf8')) as Part;
const perPx = part.size.L / part.size.px;
const COIN = `${P}/${index.coins.frame}`, EDGE = `${P}/${index.coins.edge}`;

/** A book that holds every frame of the part, each of its own size and anchor; the coin smaller, hung by its middle. */
const BODY_FRAME = { wL: 4, hL: 3, ax: 0.4, ay: 0.9 };
const SHADOW = { wL: 3, hL: 1, ax: 0.5, ay: 0.5 };
const COIN_FRAME = { wL: 0.1, hL: 0.09, ax: 0.5, ay: 0.5 };
const held = new Set(part.frames.map((f) => `${P}/${f.name}`));
held.add(SHADOW_FRAME);
const book: FrameBook = (name) => (!held.has(name) ? null : name === COIN || name === EDGE ? COIN_FRAME : name === SHADOW_FRAME ? SHADOW : BODY_FRAME);
/** The game's pack of today: every frame but the coin and its edge. */
const old: FrameBook = (name) => (name === COIN || name === EDGE ? null : book(name));

interface Lay { readonly call: 'picture' | 'shape'; readonly name: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly rot: number; readonly rgb: number; readonly alpha: number; readonly ax: number; readonly ay: number }
function lays(paint: ReturnType<typeof bigPainter>, it: WorldItem, now: number, more: Partial<WorldSink> = {}): Lay[] {
  const out: Lay[] = [];
  const to = (call: Lay['call']) => (name: string, x: number, y: number, w: number, h: number, rot: number, rgb: number, alpha: number, ax: number, ay: number): void => { out.push({ call, name, x, y, w, h, rot, rgb, alpha, ax, ay }); };
  paint(it, { now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: to('picture'), shapeOf: to('shape'), ...more } as unknown as WorldSink);
  return out;
}
const X = 30, Y = 40;
const item = (over: Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: X, y: Y, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'boss', t: 0, value: 1, flags: 0, speed: kit.runLs, ...over } as WorldItem);
const moment = (it: WorldItem): BigMoment => ({ id: it.id, open: (it.flags & FLAG.open) !== 0, speed: it.speed, state: it.state, stateSince: it.stateSince, until: it.until, card: it.card, hitAt: it.hitAt, deadAt: it.deadAt } as BigMoment);
const pose = (it: WorldItem, now: number): BigPose => body.poseAt!(moment(it), now);
const paint = bigPainter(body, book);
const coinsIn = (all: readonly Lay[]): Lay[] => all.filter((l) => l.call === 'picture' && l.name === COIN);
/** The key whose coins a pose hangs: the rider's where two layers are laid, else the one key. */
const keyOf = (p: BigPose): string => p.over?.frame ?? p.frame;
const placesOf = (key: string): readonly (readonly [number, number])[] => index.keys[key]?.coins ?? [];

/** The last key of the death. */
const LAST = `death-${clips.deathKeys}`;
const caltrop = attackOf(clips, 'R1')!, flick = attackOf(clips, 'R2')!, gore = attackOf(clips, 'R3')!;
const open = ticksOf(kit.openingS);
/** Every state the rules say and the three asked for, each with its card and its length. */
const STATES: readonly (readonly [string, string | undefined, number, boolean])[] = [
  ['entry', undefined, Math.ceil(clips.entry.ticks), false],
  ['run', undefined, Math.ceil(clips.move.ticks), false], ['rest', undefined, times.rest, false], ['spilled', undefined, times.rest, false],
  ['tell', 'R1', caltrop.tell.ticks, false],
  ['tell', 'R2', flick.tell.ticks, false], ['strike', 'R2', flick.strike.ticks, false], ['recovery', 'R2', flick.recovery.ticks, false],
  ['tell', 'R3', gore.tell.ticks, false], ['strike', 'R3', gore.strike.ticks, false],
  ['opening', undefined, open, true], ['gored', undefined, open, true], ['shied', undefined, open, true],
  ['gate', undefined, times.hold + Math.ceil(clips.move.ticks), false], ['gone', undefined, times.hold, false],
];
const stateItem = (word: string, card: string | undefined, ticks: number, isOpen: boolean, over: Record<string, unknown> = {}): WorldItem =>
  item({ state: word, stateSince: T0, until: T0 + ticks, card, since: word === 'entry' ? T0 : undefined, flags: isOpen ? FLAG.open : 0, ...over });

describe('the made file holds the coins as the part says them', () => {
  it('keeps the one coin\'s key and every key\'s places, in L from the part\'s ground point, and none for a key that keeps its painted spray', () => {
    const kept = saddles.coins!;
    expect(kept.frame).toBe(index.coins.frame);
    expect(part.looks[0]!.sets[index.coins.set]).toEqual([index.coins.frame]);
    const hung = Object.entries(index.keys).filter(([, k]) => k.coins.length > 0);
    expect(hung.length).toBeGreaterThan(0);
    expect(Object.keys(kept.at)).toEqual(hung.map(([name]) => name));
    for (const [name, k] of hung) {
      expect(kept.at[name]).toHaveLength(k.coins.length);
      k.coins.forEach(([x, y], n) => {
        expect(kept.at[name]![n]![0]).toBeCloseTo(x * perPx, 12);
        expect(kept.at[name]![n]![1]).toBeCloseTo(y * perPx, 12);
        // behind the chest: every coin hangs to the side the key does not face, above the ground
        expect(x).toBeLessThan(0);
        expect(y).toBeLessThan(0);
      });
    }
    for (const name of index.coins.keptPainted) {
      expect(index.keys[name]!.paintedSpray).toBe(true);
      expect(kept.at[name]).toBeUndefined();
    }
    // the coin hangs by the middle of its paint where it hung in the key it was cut from
    const coin = part.frames.find((f) => f.name === index.coins.frame)!, edge = part.frames.find((f) => f.name === index.coins.edge)!;
    expect(coin.anchor).toEqual(index.coins.anchor);
    expect(edge.anchor).toEqual(index.coins.anchor);
  });
});

describe('the Fox Plunder-Rider\'s painter hangs his loose coins', () => {
  it('lays, through every state, one coin and its edge at each place of the key shown, and none where the key names none', () => {
    const seen = new Set<string>();
    for (const [word, card, ticks, isOpen] of STATES) for (let now = T0; now < T0 + ticks; now++) {
      const it = stateItem(word, card, ticks, isOpen), p = pose(it, now), places = placesOf(keyOf(p));
      const all = lays(paint, it, now), coins = coinsIn(all);
      expect(coins, `${word} ${card} at ${now}: ${keyOf(p)}`).toHaveLength(places.length);
      expect(all.filter((l) => l.name === EDGE)).toHaveLength(places.length);
      if (places.length > 0) seen.add(keyOf(p));
    }
    // every key that names coins is shown in some state above or in the fall below
    for (let now = 0; now < times.deathHitstop + times.deathFall; now++) {
      const it = item({ deadAt: 0 }), p = pose(it, now);
      // the death's last key names no place: it lays the ring (below)
      expect(coinsIn(lays(paint, it, now)), `dead at ${now}: ${keyOf(p)}`).toHaveLength(p.frame === LAST ? FOX_RING.coins : placesOf(keyOf(p)).length);
      if (placesOf(keyOf(p)).length > 0) seen.add(keyOf(p));
    }
    const hung = Object.keys(saddles.coins!.at);
    // the Caltrop Spill's strike and recovery are shown on `spilled`; the entry's keys by the fight's clock
    expect(hung.filter((k) => !seen.has(k))).toEqual([]);
  });

  it('hangs each coin of the rider\'s layer on the rider: at its place from the feet, moved with the saddle, leaned about the feet with the key', () => {
    const it = stateItem('run', undefined, Math.ceil(clips.move.ticks), false);
    let moved = 0;
    for (let now = T0; now < T0 + Math.ceil(clips.move.ticks); now++) {
      const p = pose(it, now), places = saddles.coins!.at[p.over!.frame]!;
      const all = lays(paint, it, now), coins = coinsIn(all), tall = 1 + p.squash, rot = p.tilt;
      expect(coins).toHaveLength(places.length);
      if (p.over!.dy !== 0) moved += 1;
      places.forEach(([out, down], n) => {
        const up = -(down + p.over!.dy) * tall, c = coins[n]!;
        expect(c.x).toBeCloseTo(X + out * Math.cos(rot) + up * Math.sin(rot), 9);
        expect(c.y).toBeCloseTo(Y + out * Math.sin(rot) - up * Math.cos(rot), 9);
        // the coin's own frame, by its own size and anchor, stretched and turned as the key over it
        expect([c.w, c.h, c.rot, c.alpha, c.ax, c.ay]).toEqual([COIN_FRAME.wL, COIN_FRAME.hL * tall, rot, 1, COIN_FRAME.ax, COIN_FRAME.ay]);
        // and the same coin on its own layer: the rider's key is laid at the same shift
        const rider = all.find((l) => l.name === `${P}/${p.over!.frame}`)!;
        expect(c.x - rider.x).toBeCloseTo(out * Math.cos(rot) - down * tall * Math.sin(rot), 9);
        expect(c.y - rider.y).toBeCloseTo(out * Math.sin(rot) + down * tall * Math.cos(rot), 9);
      });
      // the edge lies on its coin
      const edges = all.filter((l) => l.name === EDGE);
      edges.forEach((e, n) => expect([e.x, e.y, e.w, e.h, e.rot, e.alpha]).toEqual([coins[n]!.x, coins[n]!.y, coins[n]!.w, coins[n]!.h, coins[n]!.rot, coins[n]!.alpha]));
    }
    expect(moved).toBeGreaterThan(0);
  });

  it('hangs a baked key\'s coins by the key\'s own feet, breathing with it', () => {
    const it = stateItem('shied', undefined, open, true);
    const now = T0, p = pose(it, now), places = saddles.coins!.at[p.frame]!;
    expect(p.over).toBeUndefined();
    expect(places.length).toBeGreaterThan(0);
    let breathed = 0;
    for (let t = T0; t < T0 + open; t++) {
      const q = pose(it, t), at = saddles.coins!.at[q.frame] ?? [], coins = coinsIn(lays(paint, it, t)), tall = 1 + q.squash;
      if (q.squash !== 0 && at.length > 0) breathed += 1;
      at.forEach(([out, down], n) => {
        expect(coins[n]!.x).toBeCloseTo(X + out, 9);
        expect(coins[n]!.y).toBeCloseTo(Y + down * tall, 9);
        expect(coins[n]!.h).toBeCloseTo(COIN_FRAME.hL * tall, 12);
      });
    }
    expect(breathed).toBeGreaterThan(0);
  });

  it('lays the coins behind the body: after the shadow, before every key of the body', () => {
    for (const [word, card, ticks, isOpen] of STATES) {
      const it = stateItem(word, card, ticks, isOpen), all = lays(paint, it, T0);
      const first = all.findIndex((l) => l.name !== SHADOW_FRAME && l.name !== COIN && l.name !== EDGE);
      const last = all.reduce((at, l, n) => (l.name === COIN || l.name === EDGE ? n : at), -1);
      expect(all[0]!.name).toBe(SHADOW_FRAME);
      if (last >= 0) expect(last, `${word} ${card}`).toBeLessThan(first);
    }
  });

  it('mirrors them with the body, and lays them on the side the body is drawn to where he is laid away from his aim', () => {
    const run = (facing: 1 | -1) => stateItem('run', undefined, Math.ceil(clips.move.ticks), false, { facing });
    const right = coinsIn(lays(paint, run(1), T0)), left = coinsIn(lays(paint, run(-1), T0));
    expect(right.length).toBeGreaterThan(0);
    right.forEach((c, n) => {
      expect(c.x).toBeLessThan(X);
      expect(left[n]!.x - X).toBeCloseTo(X - c.x, 9);
      expect(left[n]!.y).toBeCloseTo(c.y, 9);
      expect(left[n]!.w).toBe(-c.w);
    });
    // the Knife Flick's tell, aimed to the right: the scene turned him to his aim, he is drawn looking left, and
    // his coins hang behind the chest as drawn, to the right of his feet
    const tell = stateItem('tell', 'R2', flick.tell.ticks, false, { facing: 1, angle: 0 });
    const p = pose(tell, T0), back = lays(paint, tell, T0), key = back.find((l) => l.name === `${P}/${p.frame}`)!;
    expect(p.away).toBe(true);
    expect(key.w).toBeLessThan(0);
    expect(coinsIn(back).length).toBeGreaterThan(0);
    for (const c of coinsIn(back)) { expect(c.x).toBeGreaterThan(X); expect(c.w).toBeLessThan(0); }
  });

  it('hangs nothing over a key that keeps its painted spray', () => {
    const fall = item({ deadAt: 0 });
    const shown = new Set<string>();
    for (let now = times.deathHitstop; now < times.deathHitstop + times.deathFall; now++) {
      const p = pose(fall, now);
      shown.add(p.frame);
      if (index.coins.keptPainted.includes(p.frame)) expect(coinsIn(lays(paint, fall, now)), p.frame).toEqual([]);
    }
    expect(shown.has(LAST)).toBe(true);
    for (const k of index.coins.keptPainted.filter((name) => name.startsWith('death-'))) expect(shown.has(k), k).toBe(true);
    // the entry's first key keeps its spray
    const entry = stateItem('entry', undefined, Math.ceil(clips.entry.ticks), false);
    expect(pose(entry, T0).frame).toBe('entry-1');
    expect(index.coins.keptPainted).toContain('entry-1');
    expect(coinsIn(lays(paint, entry, T0))).toEqual([]);
  });

  // O2607 of work/OWED.md: the card's death, key 4, "a short spray and a ring of coins, fading" (game-plan/
  // boss-cards/LA1-borderland-keep.md l.165); the last key is painted as the still wreck alone.
  it('lays on the last key of the death a ring of coins on the ground round the wreck, still, fading with it', () => {
    expect(placesOf(LAST)).toEqual([]);
    for (const facing of [1, -1] as const) {
      const fall = item({ deadAt: 0, facing });
      const flat = SHADOW.hL / SHADOW.wL, w = BODY_FRAME.wL;
      const cx = X + (1 / 2 - BODY_FRAME.ax) * w * facing, rx = w / 2 + COIN_FRAME.wL;
      let first: Lay[] | undefined, was = 1, faded = 0;
      for (let now = times.deathHitstop; now < times.deathHitstop + times.deathFall; now++) {
        const p = pose(fall, now);
        if (p.frame !== LAST) continue;
        const all = lays(paint, fall, now), coins = coinsIn(all), key = all.find((l) => l.name === `${P}/${LAST}`)!;
        expect(coins).toHaveLength(FOX_RING.coins);
        expect(all.filter((l) => l.name === EDGE)).toHaveLength(FOX_RING.coins);
        // behind the wreck, at the wreck's own strength
        expect(all.indexOf(coins[coins.length - 1]!)).toBeLessThan(all.indexOf(key));
        for (const c of coins) expect([c.alpha, c.rot, c.h, Math.abs(c.w)]).toEqual([key.alpha, 0, COIN_FRAME.hL, COIN_FRAME.wL]);
        if (key.alpha < was) faded += 1;
        was = key.alpha;
        // no coin moves from one tick to the next
        first ??= coins;
        expect(coins.map((c) => [c.x, c.y])).toEqual(first.map((c) => [c.x, c.y]));
        // round the wreck's middle on the ground: evenly round the turn, each within the ring's sway of an oval
        // one coin clear of the wreck's sides and as flat as the shadow
        const turns = coins.map((c) => Math.atan2((c.y - Y) / flat, (c.x - cx) * facing)).sort((a, b) => a - b);
        for (let k = 1; k < turns.length; k++) expect(turns[k]! - turns[k - 1]!).toBeCloseTo((2 * Math.PI) / FOX_RING.coins, 9);
        for (const c of coins) {
          const r = Math.hypot(c.x - cx, (c.y - Y) / flat) / rx;
          expect(r).toBeGreaterThanOrEqual(1 - FOX_RING.sway / 2 - EPS);
          expect(r).toBeLessThanOrEqual(1 + FOX_RING.sway / 2 + EPS);
        }
      }
      expect(first).toBeDefined();
      expect(faded).toBeGreaterThan(0);
    }
    // a painter told its moment by another than the item (a dev page's strip) lays the ring by the pose
    const told = bigPainter(body, book, () => ({ id: 0, open: false, deadAt: 0 }));
    const at = times.deathHitstop + times.deathFall - Math.ceil(times.deathFall / (2 * clips.deathKeys));
    expect(pose(item({ deadAt: 0 }), at).frame).toBe(LAST);
    expect(coinsIn(lays(told, item(), at))).toHaveLength(FOX_RING.coins);
    // and through the freeze of the blow no ring is laid, whatever key the freeze holds
    for (let now = 0; now < times.deathHitstop; now++) expect(coinsIn(lays(paint, item({ deadAt: 0 }), now)).length).toBeLessThan(FOX_RING.coins);
    // a pack that holds no coin lays none
    const fall = item({ deadAt: 0 }), plain = bigPainter(bare, old), mine = bigPainter(body, old);
    for (let now = 0; now < times.deathHitstop + times.deathFall; now++) expect(lays(mine, fall, now)).toEqual(lays(plain, fall, now));
  });

  it('pales the coins with the falling body, and holds them through the freeze of the blow as the key holds', () => {
    // killed at the run: the freeze shows the riding key of the tick he died, its coins with it
    const run = stateItem('run', undefined, Math.ceil(clips.move.ticks), false);
    const dead = { ...run, deadAt: T0 } as WorldItem;
    const alive = coinsIn(lays(paint, run, T0)), frozen = coinsIn(lays(paint, dead, T0 + times.deathHitstop - 1));
    expect(alive.length).toBeGreaterThan(0);
    expect(frozen.map((c) => [c.x, c.y])).toEqual(alive.map((c) => [c.x, c.y]));
    // the fall's first key hangs its own, at the strength the key is laid at
    for (let now = T0 + times.deathHitstop; now < T0 + times.deathHitstop + times.deathFall; now++) {
      const p = pose(dead, now), all = lays(paint, dead, now), key = all.find((l) => l.name === `${P}/${p.frame}`)!;
      for (const c of coinsIn(all)) expect(c.alpha).toBe(key.alpha);
    }
    expect(lays(paint, dead, T0 + times.deathHitstop + times.deathFall)).toEqual([]);
  });

  it('shows a hit on the coins as on the body: the coin\'s shape in the body\'s colour of the hit, and none where the player turned flashing off', () => {
    const it = stateItem('run', undefined, Math.ceil(clips.move.ticks), false, { flags: FLAG.flash, hitAt: T0 });
    const all = lays(paint, it, T0), coins = coinsIn(all), shapes = all.filter((l) => l.call === 'shape');
    const coinShapes = shapes.filter((l) => l.name === COIN), bodyShape = shapes.find((l) => l.name !== COIN)!;
    expect(coinShapes).toHaveLength(coins.length);
    coinShapes.forEach((s, n) => {
      expect([s.x, s.y, s.w, s.h, s.rot, s.ax, s.ay]).toEqual([coins[n]!.x, coins[n]!.y, coins[n]!.w, coins[n]!.h, coins[n]!.rot, coins[n]!.ax, coins[n]!.ay]);
      expect([s.rgb, s.alpha]).toEqual([bodyShape.rgb, bodyShape.alpha]);
    });
    const off = lays(paint, it, T0, { flashing: 'off' } as Partial<WorldSink>);
    expect(off.filter((l) => l.call === 'shape')).toEqual([]);
    expect(coinsIn(off)).toHaveLength(coins.length);
    const reduced = lays(paint, it, T0, { flashing: 'reduced' } as Partial<WorldSink>).filter((l) => l.call === 'shape');
    const tinted = reduced.filter((l) => l.name === COIN), bodyTint = reduced.find((l) => l.name !== COIN)!;
    expect(tinted).toHaveLength(coins.length);
    for (const s of tinted) expect([s.rgb, s.alpha]).toEqual([bodyTint.rgb, bodyTint.alpha]);
  });

  it('lays no coin from a pack that holds none, and the body then exactly as the big bodies\' painter lays it', () => {
    const plain = bigPainter(bare, old), mine = bigPainter(body, old);
    // a painter given something else to lay behind lays that, and not the body's own
    expect(coinsIn(lays(bigPainter(body, book, undefined, () => undefined), stateItem('run', undefined, Math.ceil(clips.move.ticks), false), T0))).toEqual([]);
    for (const [word, card, ticks, isOpen] of STATES) for (let now = T0; now < T0 + ticks; now++) {
      const it = stateItem(word, card, ticks, isOpen, { flags: FLAG.flash | (isOpen ? FLAG.open : 0), hitAt: T0 });
      expect(lays(mine, it, now)).toEqual(lays(plain, it, now));
    }
    // and with the coin in the pack, the body's own lays are the same lays, in the same order
    for (const [word, card, ticks, isOpen] of STATES) {
      const it = stateItem(word, card, ticks, isOpen, { flags: FLAG.flash | (isOpen ? FLAG.open : 0), hitAt: T0 });
      expect(lays(paint, it, T0).filter((l) => l.name !== COIN && l.name !== EDGE)).toEqual(lays(bigPainter(bare, book), it, T0));
    }
  });

  it('is the painter the game asks for the Fox, and no coin is ever drawn above the body\'s one top', () => {
    const line = BODIES.find((b) => b.look === body.id)!;
    const run = stateItem('run', undefined, Math.ceil(clips.move.ticks), false);
    expect(coinsIn(lays(line.painter(book), run, T0)).length).toBeGreaterThan(0);
    const topL = TOPS.find((t) => t.look === body.id)!.topL, m = codeMotionOfBig();
    const rise = Math.max(0, ...Object.values(saddles.down).map((d) => -d));
    // how far the coin's own paint reaches from its middle, up and to a side: its corner as it hung in the key it
    // was cut from (tops.json), less its place there
    const [cutOut, cutDown] = saddles.coins!.at[index.coins.cutFrom]![0]!, [cornerUp, cornerOut] = partReach(P).keys[index.coins.frame]![0]!;
    const halfUp = cornerUp! + cutDown!, halfOut = cornerOut! + cutOut!;
    expect(halfUp).toBeGreaterThan(0);
    expect(halfOut).toBeGreaterThan(0);
    for (const places of Object.values(saddles.coins!.at)) for (const [out, down] of places) {
      expect(drawnTopL(-down! + halfUp + rise, Math.abs(out!) + halfOut, m.squashShare, m.tiltRad) + EPS).toBeLessThan(topL);
    }
  });
});
