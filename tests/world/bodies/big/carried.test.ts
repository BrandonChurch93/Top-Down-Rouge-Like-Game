// The Warchief's standard in his fist (src/world/bodies/big/carried.ts): through the tell and the strike of the
// Rallying Roar the rules hold the standard at his place, and his painter lays the standard's planted keys behind
// his body, hung by the pole on the fist his keys clench; the part's painter, laid after him, is told and
// lays nothing, and laid before him it lays nothing by its item's own word that he holds it. A boss killed with
// it in his hands holds it through the freeze of his death, as at the blow; from the freeze's end it is the
// part's to lay, and it falls with him. The fists and the grip are MEASURED on the pictures, and the pictures are read here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import { edgeAndShadow } from '../../../../src/world/bodies/plan';
import { SHADOW_FRAME } from '../../../../src/world/bodies/regular';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { STRONGER_PICTURE, attackOf } from '../../../../src/world/bodies/big/big';
import { FIST, GRIP_PX, SHAKE, carriedAt, carriedTopL, holdsPaintedStandard, shakeAt, warchiefPainter } from '../../../../src/world/bodies/big/carried';
import { LINES, bigTopL } from '../../../../src/world/bodies/big/index';
import { bigPainter } from '../../../../src/world/bodies/big/painter';
import { codeMotionOfBig, partKeys } from '../../../../src/world/bodies/big/plan';
import { STANDARD_PART, forgetStandard, plantedStandardKey, standardBody, standardKeyAt, standardPainter, strongerStandardKey } from '../../../../src/world/bodies/big/standard';
import { partReach, partWholeTopL } from '../../../../src/world/bodies/big/top';
import { WARCHIEF_PART, strongerKey, warchiefBody } from '../../../../src/world/bodies/big/warchief';
import { readPng } from '../png';

/** The time a test that reads a carried file may take (the lead's rule of Dec 4, 2026, 1:22 AM MT): the runner's, no number of the game. */
const FILE_MS = 120_000;
const ROOT = join(__dirname, '..', '..', '..', '..');
const P = WARCHIEF_PART, S = STANDARD_PART;
const body = warchiefBody(), standard = standardBody(S);
const clips = body.clips, keys = partKeys(P), motion = codeMotionOfBig();
const roar = attackOf(clips, 'roar')!, muster = attackOf(clips, 'muster')!;
const EPS = 1e-9;
const T0 = 1000;

type Call = { frame: string; numbers: number[] };
function sinkOf(now: number): { calls: Call[]; sink: WorldSink } {
  const calls: Call[] = [];
  const sink = { now, picture: (frame: string, ...numbers: number[]) => { calls.push({ frame, numbers }); } } as unknown as WorldSink;
  return { calls, sink };
}
/** A book that holds his keys on one box and the standard's keys on the box of their own reach (tops.json), the pole's foot at the bottom's middle. */
const reach = partReach(S);
const bookOf = (holds: (name: string) => boolean = () => true): FrameBook => (name) => {
  if (name === SHADOW_FRAME) return { wL: 2, hL: 0.5, ax: 0.5, ay: 0.5 };
  if (!holds(name) || name.includes('/flash-')) return null;
  if (name.startsWith(`${S}/`)) {
    const corner = reach.keys[name.slice(S.length + 1).replace(/^edge-/, '')]?.[0];
    return corner ? { wL: 2 * corner[1]!, hL: corner[0]!, ax: 0.5, ay: 1 } : null;
  }
  return { wL: 3, hL: 4, ax: 0.5, ay: 0.9 };
};
const book = bookOf();
/** A book of the pack as the game holds it: no key the stronger form alone shows. */
const plainBook = bookOf((name) => !(name.startsWith(`${S}/`) ? strongerStandardKey(name.slice(S.length + 1).replace(/^edge-/, '')) : strongerKey(name.slice(P.length + 1).replace(/^edge-/, ''))));
const itemOf = (over: Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 5, x: 10, y: 20, x2: 0, y2: 0, size: body.radiusL, size2: 0, angle: 0, arc: 0, facing: 1, flags: 0, look: keys.look, form: keys.form, ...over } as unknown as WorldItem);
const partItem = (over: Record<string, unknown> = {}): WorldItem => itemOf({ id: 6, size: standard.radiusL, form: partKeys(S).form, ...over });
/** The item of a tell or a strike of a card that began at T0. */
const telling = (a: typeof roar, over: Record<string, unknown> = {}): WorldItem => itemOf({ state: 'tell', card: a.names[2], stateSince: T0, until: T0 + a.tell.ticks, ...over });
const striking = (a: typeof roar, over: Record<string, unknown> = {}): WorldItem => itemOf({ state: 'strike', card: a.names[2], stateSince: T0, until: T0 + a.strike.ticks, ...over });
/** The first tick of the tell's key `n`, from 1. */
const tellAt = (n: number): number => T0 + roar.tell.starts[n - 1]!;
const lay = (item: WorldItem, now: number, frames: FrameBook = book): Call[] => {
  const { calls, sink } = sinkOf(now);
  warchiefPainter(body, standard, frames)(item, sink);
  return calls;
};
const ofStandard = (calls: Call[]): Call[] => calls.filter((c) => c.frame.startsWith(`${S}/`));
/** The highest point of a laid picture, in L above the ground `y`: the corners of its box turned about the point it hangs on. */
function topOf(c: Call, y: number): number {
  const [, cy, sx, sy, rot, , , ax, ay] = c.numbers as [number, number, number, number, number, number, number, number, number];
  let top = -Infinity;
  for (const u of [0, 1]) for (const v of [0, 1]) {
    const lx = (u - ax) * sx, ly = (v - ay) * sy;
    top = Math.max(top, y - (cy + lx * Math.sin(rot) + ly * Math.cos(rot)));
  }
  return top;
}

// the word a dead part leaves its boss lives from picture to picture (./standard.ts, leaveStandard): no test reads another's
beforeEach(() => { forgetStandard(); });

describe('the fists and the grip are the pictures\' own', () => {
  it('names a fist for every key of the Roar\'s tell and strike and for no other key, and every one is a key of his part', () => {
    const named = [...Array.from({ length: keys.clips['roar-tell']! }, (_, k) => `roar-tell-${k + 1}`), ...Array.from({ length: keys.clips['roar-strike']! }, (_, k) => `roar-strike-${k + 1}`)];
    expect(Object.keys(FIST).sort()).toEqual(named.sort());
    // the stronger form's Muster Line is painted with the standard in his hands: no fist, and no key of the plain form
    expect(holdsPaintedStandard('muster-tell-1')).toBe(true);
    expect(holdsPaintedStandard('muster-strike-1')).toBe(true);
    for (const key of Object.keys(FIST)) expect(holdsPaintedStandard(key)).toBe(false);
    expect(holdsPaintedStandard('rest-1')).toBe(false);
  });

  it('each fist lies on its key, at the key\'s outer edge on the side he faces; a fist is the top of its key where the table says `overhead`, and nowhere else', () => {
    const part = JSON.parse(readFileSync(join(ROOT, 'assets-src', P, 'part.json'), 'utf8')) as { anchor: [number, number] };
    /** Half a painted fist and a margin, in pixels of the key: the fists are 60 to 80 wide and tall (MEASURED with the points). */
    const HALF_FIST = 48;
    for (const [key, { out, up, overhead }] of Object.entries(FIST)) {
      const p = readPng(join(ROOT, 'assets-src', P, 'keys', `${key}.png`));
      const x = part.anchor[0] + out, y = part.anchor[1] - up;
      const solid = (px: number, py: number): boolean => p.rgba[(py * p.width + px) * 4 + 3]! > 0;
      expect(solid(x, y), `${key}: the point is on the key`).toBe(true);
      // on the fist's row nothing of him stands farther out than half a fist from the point
      let last = x;
      for (let px = x; px < p.width; px++) if (solid(px, y)) last = px;
      expect(last - x, `${key}: the point is at the outer edge`).toBeLessThanOrEqual(HALF_FIST);
      let top = 0;
      search: for (let py = 0; py < p.height; py++) for (let px = 0; px < p.width; px++) if (solid(px, py)) { top = py; break search; }
      if (overhead) expect(y - top, `${key}: the raised fist is the key's top`).toBeLessThanOrEqual(HALF_FIST);
      else expect(y - top, `${key}: a fist that is not raised stands under his head`).toBeGreaterThan(HALF_FIST);
    }
  }, FILE_MS);

  it('he grips the bare pole: on every planted key of the standard the grip\'s row holds the pole on the foot\'s column, above the foot and under the crossbar', () => {
    const part = JSON.parse(readFileSync(join(ROOT, 'assets-src', S, 'part.json'), 'utf8')) as { anchor: [number, number] };
    for (const key of Object.keys(reach.keys).filter(plantedStandardKey)) {
      const p = readPng(join(ROOT, 'assets-src', S, 'keys', `${key}.png`));
      const row = part.anchor[1] - GRIP_PX;
      expect(p.rgba[(row * p.width + part.anchor[0]) * 4 + 3]!, key).toBeGreaterThan(0);
      // the crossbar: the widest row of the key; the grip lies under it
      let widest = 0, bar = 0;
      for (let y = 0; y < p.height; y++) {
        let n = 0;
        for (let x = 0; x < p.width; x++) if (p.rgba[(y * p.width + x) * 4 + 3]! > 0) n += 1;
        if (n > widest) { widest = n; bar = y; }
      }
      expect(row, key).toBeGreaterThan(bar);
      expect(GRIP_PX).toBeGreaterThan(0);
    }
  }, FILE_MS);

  it('the pole stands on the ground through a fist that is lower than the grip and is lifted by a fist that is higher', () => {
    const lifted = Object.keys(FIST).filter((key) => carriedAt(key)!.lifted);
    expect(lifted).toContain('roar-tell-3');
    expect(lifted).toContain('roar-strike-1');
    expect(lifted).not.toContain('roar-tell-1');
    for (const key of Object.keys(FIST)) {
      const at = carriedAt(key)!;
      expect(at.grip).toBeCloseTo(Math.min(at.up, GRIP_PX * (reach.topL / reach.topPx)), 9);
      expect(at.lifted).toBe(at.up > at.grip);
      // shaken overhead, and only there
      expect(at.shaken).toBe(at.lifted && FIST[key]!.overhead);
    }
    expect(carriedAt('roar-tell-3')!.shaken).toBe(true);
    expect(carriedAt('roar-strike-1')!.shaken).toBe(true);
    expect(carriedAt('rest-1')).toBeNull();
  });
});

describe('the Warchief\'s painter lays the standard behind his body, in his fist', () => {
  it('in the tell\'s last key: his shadow, the standard\'s key and its edge hung on the fist by the grip, then his own key and edge over them', () => {
    const now = tellAt(3) + 1, item = telling(roar), calls = lay(item, now);
    const pose = body.poseAt!({ id: 5, open: false, state: 'tell', card: roar.names[2], stateSince: T0, until: T0 + roar.tell.ticks }, now);
    // the LAST key: by the part's own count of the tell's keys, which is not typed here (the lead's gp247 (3) (b)),
    // so the key asked by its number above and below is held to be the last
    expect(pose.frame).toBe(`roar-tell-${keys.clips['roar-tell']!}`);
    const key = standardKeyAt(standard, now)!;
    expect(calls.map((c) => c.frame)).toEqual([SHADOW_FRAME, `${S}/${key}`, `${S}/edge-${key}`, `${P}/roar-tell-3`, `${P}/edge-roar-tell-3`]);
    const at = carriedAt('roar-tell-3')!, f = book(`${S}/${key}`)!;
    const tall = 1 + pose.squash, rot = pose.tilt;
    const x = item.x + at.out * Math.cos(rot) + at.up * tall * Math.sin(rot), y = item.y + at.out * Math.sin(rot) - at.up * tall * Math.cos(rot);
    const [sx, sy, turn, tint, alpha, ax, ay] = calls[1]!.numbers.slice(2);
    expect(calls[1]!.numbers[0]).toBeCloseTo(x, 9);
    expect(calls[1]!.numbers[1]).toBeCloseTo(y, 9);
    // as painted: neither stretched nor squashed with him
    expect([sx, sy]).toEqual([f.wL, f.hL]);
    expect(turn).toBeCloseTo(rot + shakeAt(now, clips.times.hold), 9);
    expect([tint, alpha, ax]).toEqual([0xffffff, 1, f.ax]);
    // it hangs on the grip's point of the pole: the foot's column, the grip above the foot
    expect(ay).toBeCloseTo(f.ay - at.grip / f.hL, 9);
    // the edge hangs on the same point and turns with it
    expect(calls[2]!.numbers.slice(0, 2)).toEqual(calls[1]!.numbers.slice(0, 2));
    expect(calls[2]!.numbers[4]).toBe(turn);
    // the fist is over his head, and the pole's foot is off the ground
    expect(item.y - y).toBeGreaterThan(at.grip);
  });

  it('is shaken about his fist while it is lifted: to both sides, by the plan\'s whole lean at the most, and never still for a hold', () => {
    const turns: number[] = [];
    for (let now = T0; now < T0 + clips.times.hold; now++) turns.push(shakeAt(now, clips.times.hold));
    expect(Math.max(...turns)).toBeGreaterThan(0);
    expect(Math.min(...turns)).toBeLessThan(0);
    expect(Math.max(...turns.map(Math.abs))).toBeLessThanOrEqual(motion.tiltRad * SHAKE.share + EPS);
    expect(new Set(turns.map((t) => t.toFixed(6))).size).toBeGreaterThan(SHAKE.swingsAHold);
    expect(shakeAt(T0, 0)).toBe(0);
  });

  it('in the tell\'s first key the pole stands on the ground through his fist, upright, with its own shadow at its foot', () => {
    const now = tellAt(1), item = telling(roar), calls = lay(item, now);
    const key = standardKeyAt(standard, now)!;
    expect(calls.map((c) => c.frame)).toEqual([SHADOW_FRAME, SHADOW_FRAME, `${S}/${key}`, `${S}/edge-${key}`, `${P}/roar-tell-1`, `${P}/edge-roar-tell-1`]);
    const at = carriedAt('roar-tell-1')!, f = book(`${S}/${key}`)!, look = edgeAndShadow(), shadow = book(SHADOW_FRAME)!;
    expect(at.lifted).toBe(false);
    const [x, y, , , turn, , , , ay] = calls[2]!.numbers;
    expect(turn).toBe(0);
    // the foot is on the ground, wherever his breath and his load have moved the fist
    for (let t = tellAt(1); t < tellAt(2); t++) {
      const c = ofStandard(lay(item, t))[0]!.numbers;
      expect(c[1]! + (f.ay - c[8]!) * f.hL, `tick ${t - T0}`).toBeCloseTo(item.y, 9);
      expect(c[4]).toBe(0);
    }
    expect(item.y - y!).toBeCloseTo((f.ay - ay!) * f.hL, 9);
    expect(x! - item.x).toBeGreaterThan(0);
    expect(calls[1]!.numbers).toEqual([x, item.y, shadow.wL * standard.shadowShare, shadow.hL * standard.shadowShare, 0, look.shadowRgb, look.shadowAlpha, shadow.ax, shadow.ay]);
  });

  it('holds it through the whole tell and the whole strike of the Roar, and in no other state', () => {
    for (let now = T0; now < T0 + roar.tell.ticks; now++) expect(ofStandard(lay(telling(roar), now)), `tell ${now - T0}`).toHaveLength(2);
    for (let now = T0; now < T0 + roar.strike.ticks; now++) expect(ofStandard(lay(striking(roar), now)), `strike ${now - T0}`).toHaveLength(2);
    // red controls: the Roar's recovery (the standard is planted again), his rest, another card's tell
    expect(ofStandard(lay(itemOf({ state: 'recovery', card: roar.names[2], stateSince: T0, until: T0 + roar.recovery.ticks }), T0 + 1))).toHaveLength(0);
    expect(ofStandard(lay(itemOf({ state: 'rest', stateSince: T0, until: T0 + clips.rest.ticks, speed: 0 }), T0 + 1))).toHaveLength(0);
    const call = attackOf(clips, 'call')!;
    expect(ofStandard(lay(telling(call), T0 + 1))).toHaveLength(0);
  });

  it('is mirrored with him, grows with him, and pales with him while he is no target', () => {
    const now = tellAt(3) + 2, right = ofStandard(lay(telling(roar), now)), left = ofStandard(lay(telling(roar, { facing: -1 }), now));
    for (const k of [0, 1]) {
      const r = right[k]!.numbers, l = left[k]!.numbers;
      expect(l[0]! - 10).toBeCloseTo(-(r[0]! - 10), 9);
      expect(l[1]).toBeCloseTo(r[1]!, 9);
      expect([l[2], l[3]]).toEqual([-r[2]!, r[3]]);
      expect(l[4]).toBeCloseTo(-r[4]!, 9);
    }
    const big = ofStandard(lay(telling(roar, { size: 2 * body.radiusL }), now));
    expect(big[0]!.numbers[0]! - 10).toBeCloseTo(2 * (right[0]!.numbers[0]! - 10), 9);
    expect(20 - big[0]!.numbers[1]!).toBeCloseTo(2 * (20 - right[0]!.numbers[1]!), 9);
    expect([big[0]!.numbers[2], big[0]!.numbers[3]]).toEqual([2 * right[0]!.numbers[2]!, 2 * right[0]!.numbers[3]!]);
    expect(big[0]!.numbers[8]).toBeCloseTo(right[0]!.numbers[8]!, 9);
    const pale = ofStandard(lay(telling(roar, { flags: FLAG.untargetable }), now));
    expect(pale[0]!.numbers[6]).toBe(edgeAndShadow().contourAlpha);
    expect(right[0]!.numbers[6]).toBe(1);
  });

  it('shows the stronger form\'s standard where the item says the stronger picture and the book holds its key; else the plain one', () => {
    const now = tellAt(3), plain = standardKeyAt(standard, now)!, strong = standardKeyAt(standard, now, true)!;
    expect(strong).not.toBe(plain);
    expect(ofStandard(lay(telling(roar, { picture: STRONGER_PICTURE }), now)).map((c) => c.frame)).toEqual([`${S}/${strong}`, `${S}/edge-${strong}`]);
    expect(ofStandard(lay(telling(roar, { picture: STRONGER_PICTURE }), now, plainBook)).map((c) => c.frame)).toEqual([`${S}/${plain}`, `${S}/edge-${plain}`]);
    expect(ofStandard(lay(telling(roar), now)).map((c) => c.frame)).toEqual([`${S}/${plain}`, `${S}/edge-${plain}`]);
  });

  it('lays no second standard in the stronger form\'s Muster Line, whose keys are painted with it; with a pack that lacks those keys he carries it in the Roar\'s', () => {
    const now = T0 + 1, item = telling(muster, { picture: STRONGER_PICTURE });
    const painted = lay(item, now);
    expect(painted.some((c) => c.frame === `${P}/muster-tell-1`)).toBe(true);
    expect(ofStandard(painted)).toHaveLength(0);
    const fallen = lay(item, now, plainBook);
    expect(fallen.some((c) => c.frame === `${P}/roar-tell-1`)).toBe(true);
    expect(ofStandard(fallen)).toHaveLength(2);
  });

  it('killed in the tell: through the freeze he holds it as on the tick he died, the same on every tick; from the freeze\'s end he lays none (the part lays it as it falls)', () => {
    const died = tellAt(3) + 1, stop = clips.times.deathHitstop;
    // a dead item that still says the tell as a state (a test's; no scene lays one), and one as the scene's head lays it (the word `diedIn`)
    const said = { speed: 0, since: T0, hitAt: died };
    for (const [item, living] of [[telling(roar, { deadAt: died }), telling(roar)], [itemOf({ ...said, deadAt: died, diedIn: 'tell', card: roar.names[2], stateSince: T0, until: T0 + roar.tell.ticks }), telling(roar, said)]] as const) {
      // alive on that tick he holds it: the standard's key and its edge
      const alive = ofStandard(lay(living, died));
      expect(alive).toHaveLength(2);
      for (let t = 0; t < stop; t++) expect(ofStandard(lay(item, died + t)), `tick ${t}`).toEqual(alive);
      expect(ofStandard(lay(item, died + stop))).toHaveLength(0);
      expect(ofStandard(lay(item, died + stop + 1))).toHaveLength(0);
    }
  });
});

describe('the part\'s painter is told, and lays nothing in the picture in which he holds it', () => {
  const both = (item: WorldItem, now: number, carrying: boolean): Call[] => {
    const { calls, sink } = sinkOf(now);
    (carrying ? warchiefPainter(body, standard, book) : bigPainter(body, book))(item, sink);
    const before = calls.length;
    standardPainter(standard, book)(partItem(), sink);
    return calls.slice(before);
  };

  it('after the Warchief who holds it: nothing; after one who does not, and in a later picture: the planted standard', () => {
    const now = tellAt(3);
    expect(both(telling(roar), now, true)).toHaveLength(0);
    expect(both(telling(roar), tellAt(1), true)).toHaveLength(0);
    expect(both(striking(roar), T0, true)).toHaveLength(0);
    // red controls: the painter that carries nothing; his rest; the next picture, in which he was not painted
    expect(both(telling(roar), now, false).map((c) => c.frame)).toContain(`${S}/${standardKeyAt(standard, now)!}`);
    expect(both(itemOf({ state: 'rest', stateSince: T0, until: T0 + clips.rest.ticks, speed: 0 }), T0 + 5, true).length).toBeGreaterThan(0);
    lay(telling(roar), now);
    const { calls, sink } = sinkOf(now + 1 / 4);
    standardPainter(standard, book)(partItem(), sink);
    expect(calls.length).toBeGreaterThan(0);
  });

  it('is told by the Muster Line\'s painted keys too, and never by another look', () => {
    const now = T0 + 1;
    expect(both(telling(muster, { picture: STRONGER_PICTURE }), now, true)).toHaveLength(0);
    const { calls, sink } = sinkOf(now);
    warchiefPainter(body, standard, book)(telling(roar), sink);
    const before = calls.length;
    standardPainter(standard, book)(partItem({ look: 'another' }), sink);
    expect(calls.length).toBeGreaterThan(before);
  });

  it('a later painting of him at the same moment that holds no standard takes the word back (a sink that says no moment)', () => {
    const calls: Call[] = [];
    const sink = { picture: (frame: string, ...numbers: number[]) => { calls.push({ frame, numbers }); } } as unknown as WorldSink;
    const painter = warchiefPainter(body, standard, book);
    painter(telling(roar), sink);
    const held = calls.length;
    standardPainter(standard, book)(partItem(), sink);
    expect(calls.length).toBe(held);
    painter(itemOf({ state: 'rest', stateSince: 0, until: clips.rest.ticks, speed: 0 }), sink);
    const rested = calls.length;
    standardPainter(standard, book)(partItem(), sink);
    expect(calls.length).toBeGreaterThan(rested);
  });
});

// THE SCENE LAYS THE PART BEFORE HIM (src/scenes/level/model.ts, heldParts: "Such a part takes its boss's height
// in the order and the place right before him", on main since de2507cb0): his word comes too late for a part
// laid first, and both were drawn (SEEN Dec 6, 2026, on a clip of his Roar made from main 7e5612b0: a planted
// standard in full colour beside the one in his fist). The part's own word, as the rules write it (Enemy.stand,
// src/sim/boss/warlord.ts, sayStand: 'held' from the tick a Roar's or a Muster Line's tell begins to the tick
// its strike ends), says it without him.
describe('the part laid BEFORE him, as the scene lays it: one standard in every picture', () => {
  const heldPart = (over: Record<string, unknown> = {}): WorldItem => partItem({ stand: { how: 'held', since: T0 }, ...over });
  /** The part first, then him, on one sink: what the part laid, and what he laid of the standard. */
  const order = (part: WorldItem, him: WorldItem, now: number): { part: Call[]; his: Call[] } => {
    const { calls, sink } = sinkOf(now);
    standardPainter(standard, book)(part, sink);
    const n = calls.length;
    warchiefPainter(body, standard, book)(him, sink);
    return { part: calls.slice(0, n), his: ofStandard(calls.slice(n)) };
  };

  it('through every tick of the tell and the strike of the Roar and of the Muster Line the part lays nothing, and he lays it', () => {
    for (const a of [roar, muster]) {
      for (let t = 0; t < a.tell.ticks; t++) {
        const got = order(heldPart(), telling(a), T0 + t);
        expect(got.part, `${a.names[2]} tell ${t}`).toHaveLength(0);
        expect(got.his.length, `${a.names[2]} tell ${t}`).toBeGreaterThan(0);
      }
      for (let t = 0; t < a.strike.ticks; t++) {
        const got = order(heldPart(), striking(a), T0 + t);
        expect(got.part, `${a.names[2]} strike ${t}`).toHaveLength(0);
        expect(got.his.length, `${a.names[2]} strike ${t}`).toBeGreaterThan(0);
      }
    }
  });

  it('planted, lying or with no word the part is laid, before him or after', () => {
    const rest = itemOf({ state: 'rest', stateSince: T0, until: T0 + clips.rest.ticks, speed: 0 });
    for (const stand of [undefined, { how: 'planted', since: T0 }, { how: 'lie', since: T0 }]) {
      const got = order(partItem({ stand }), rest, T0 + 5);
      expect(got.part.length, String(stand?.how)).toBeGreaterThan(0);
      expect(got.his, String(stand?.how)).toHaveLength(0);
    }
  });

  // (a boss who died with it in his hands: the block below, with the dead items as the scene lays them)
});

// A WARCHIEF KILLED WITH THE STANDARD IN HIS HANDS (the row O1729 of work/OWED.md: "a Warchief who dies with the
// standard overhead"). THE DEAD ITEMS AS THE SCENE LAYS THEM (src/scenes/level/model.ts, layDead): the part's dead
// item says the tick its boss died and the `stand` it bore last ('held'); his dead item says the tick he died,
// his last hit and NO state, and, from the scene's head 441f48b3 on, `diedIn`, the word of state his living item
// said last, with its card and its two ticks.
// THE FREEZE HOLDS THE PICTURE OF THE BLOW (game-plan/ENEMIES-bosses.md l.223, "a tiny freeze"): where his dead
// item says the word he stands through the hitstop as he stood alive on the tick he died, THE STANDARD IN HIS
// FIST, laid by his painter; from the hitstop's end the part's painter lays it, upright where the rules held it,
// and it falls with him. NEVER NONE AND NEVER TWO, and on a dead item that says no word too (a scene before that
// head): there the one standard stands upright through the freeze, as before this row, laid by HIS painter with
// the part's own item, which the part's painter leaves him (./standard.ts, leaveStandard).
// THE ORDER: the scene lists the dead part before him (carried-death-scene.test.ts holds it), so the part's word
// is there when he is painted. Laid with him first, he reads the word the part left in the picture before, of
// the same death: `pictures` paints that picture before, as the game would have; the one picture such an order
// could not answer is the first of a death, and the last test of this block says what it shows. HISTORY: found by reading on Dec 9, 2026, no one drew it through the hitstop; cured then by
// the part standing beside him, he showing no key that holds it; this row (Dec 10, 2026) gives it to his fist.
describe('a Warchief killed with the standard in his hands, the dead items as the scene lays them: one standard in every picture of his death', () => {
  const died = tellAt(3) + 1, stop = clips.times.deathHitstop;
  /** His dead item of a scene that lays no word: the tick he died, the hit that killed him, and no word of a state or of a card. */
  const deadHim = (over: Record<string, unknown> = {}): WorldItem => itemOf({ speed: 0, since: T0, hitAt: died, deadAt: died, ...over });
  /** His dead item as the scene's head lays it: the word of his last state, its card and its two ticks. */
  const wordedHim = (over: Record<string, unknown> = {}): WorldItem => deadHim({ diedIn: 'tell', card: roar.names[2], stateSince: T0, until: T0 + roar.tell.ticks, ...over });
  /** The part's dead item: the tick its boss died and the `stand` it bore at its last living tick. */
  const deadPart = (over: Record<string, unknown> = {}): WorldItem => partItem({ deadAt: died, stand: { how: 'held', since: T0 }, ...over });
  /** Both painters on one sink, the part before him or after: what the part laid of the standard, and what he laid of it. */
  const pictures = (first: 'part' | 'him', now: number, him: WorldItem = deadHim(), part: WorldItem = deadPart(), before = true): { part: Call[]; his: Call[]; all: Call[] } => {
    // the picture before, of a painting that lays him first: the part's painter alone, on a sink of its own
    forgetStandard();
    if (first === 'him' && before) standardPainter(standard, book)(part, sinkOf(now).sink);
    const { calls, sink } = sinkOf(now);
    const lays = { part: () => standardPainter(standard, book)(part, sink), him: () => warchiefPainter(body, standard, book)(him, sink) };
    lays[first]();
    const n = calls.length;
    lays[first === 'part' ? 'him' : 'part']();
    const [a, b] = [calls.slice(0, n), calls.slice(n)];
    return { ...(first === 'part' ? { part: ofStandard(a), his: ofStandard(b) } : { part: ofStandard(b), his: ofStandard(a) }), all: ofStandard(calls) };
  };
  const ORDERS = ['part', 'him'] as const;
  const keyOfHim = (item: WorldItem, now: number): string => lay(item, now).find((c) => c.frame.startsWith(`${P}/`) && !c.frame.includes('/edge-'))!.frame.slice(P.length + 1);

  it.each(ORDERS)('laid with the %s first, his dead item saying the word: on every tick of the hitstop he stands as on the tick he died with the standard in his fist, and the part lays nothing', (first) => {
    // (his living item with the hit and the speed his dead item says: the pose of the blow is the pose of that item)
    const alive = pictures(first, died, telling(roar, { speed: 0, since: T0, hitAt: died }), partItem({ stand: { how: 'held', since: T0 } }));
    expect(alive.his).toHaveLength(2);
    const key = keyOfHim(telling(roar), died);
    expect(key in FIST, key).toBe(true);
    for (let t = 0; t < stop; t++) {
      expect(keyOfHim(wordedHim(), died + t), `tick ${t}`).toBe(key);
      const got = pictures(first, died + t, wordedHim());
      expect(got.part, `tick ${t}`).toHaveLength(0);
      // the picture of the blow, held: what he laid alive on the tick he died, the same on every tick of the freeze
      expect(got.his, `tick ${t}`).toEqual(alive.his);
    }
  });

  it.each(ORDERS)('laid with the %s first, his dead item saying the word: at the hitstop\'s end the part lays it, upright, and it falls with him; no picture is without it or holds two until his fall is spent', (first) => {
    const upright = standardKeyAt(standard, died)!;
    const after = pictures(first, died + stop, wordedHim());
    expect(after.his).toHaveLength(0);
    expect(after.part.map((c) => c.frame)).toEqual([`${S}/${upright}`, `${S}/edge-${upright}`]);
    expect(after.part[0]!.numbers[4]).toBe(0);
    expect(FIST[keyOfHim(wordedHim(), died + stop)]).toBeUndefined();
    for (let t = 0; t < stop + standard.death.fall; t++) {
      const got = pictures(first, died + t, wordedHim());
      if (t >= stop) expect(got.his, `tick ${t}`).toHaveLength(0);
      const bare = got.all.filter((c) => !c.frame.includes('/edge-'));
      expect(bare.length, `tick ${t}`).toBeLessThanOrEqual(1);
      if (t < stop || standard.strengthAt(t - stop) > 0) expect(bare, `tick ${t}`).toHaveLength(1);
    }
    expect(pictures(first, died + stop + standard.death.fall, wordedHim()).all).toHaveLength(0);
  });

  it('a dead item of his that says no word shows no key that holds the standard through the hitstop', () => {
    for (let t = 0; t < stop; t++) {
      const key = keyOfHim(deadHim(), died + t);
      expect(key in FIST, `tick ${t}: ${key}`).toBe(false);
      expect(holdsPaintedStandard(key), `tick ${t}: ${key}`).toBe(false);
    }
  });

  it.each(ORDERS)('laid with the %s first, his dead item saying no word: on every tick of the hitstop the one standard stands upright in the key of the tick he died, and falls from there', (first) => {
    const key = standardKeyAt(standard, died)!;
    const stood = pictures(first, died).all;
    expect(stood.map((c) => c.frame)).toEqual([`${S}/${key}`, `${S}/edge-${key}`]);
    // upright and whole
    expect(stood[0]!.numbers[4]).toBe(0);
    expect(stood[0]!.numbers[6]).toBe(1);
    // the picture of the tick he died, held: the same on every tick of the freeze
    for (let t = 0; t < stop; t++) expect(pictures(first, died + t).all, `tick ${t}`).toEqual(stood);
    const after = pictures(first, died + stop);
    expect(after.his).toHaveLength(0);
    expect(after.part.map((c) => c.frame)).toEqual(stood.map((c) => c.frame));
    // the pole's foot does not move on the tick the freeze ends
    expect(after.part[0]!.numbers.slice(0, 2)).toEqual(stood[0]!.numbers.slice(0, 2));
    for (let t = stop; t < stop + standard.death.fall; t++) {
      const got = pictures(first, died + t);
      expect(got.his, `tick ${t}`).toHaveLength(0);
      expect(got.part.length, `tick ${t}`).toBeLessThanOrEqual(2);
      if (standard.strengthAt(t - stop) > 0) expect(got.part.filter((c) => !c.frame.includes('/edge-')), `tick ${t}`).toHaveLength(1);
    }
    expect(pictures(first, died + stop + standard.death.fall).all).toHaveLength(0);
  });

  it.each(ORDERS)('laid with the %s first: a dead item of his that still said the tell as a state (no scene lays one) holds it through the freeze as the word does, and no picture holds two', (first) => {
    for (const now of [died, died + stop - 1, died + stop]) {
      const got = pictures(first, now, telling(roar, { deadAt: died }));
      expect(got.all.filter((c) => !c.frame.includes('/edge-')), String(now - died)).toHaveLength(1);
      expect(got.his.length > 0, String(now - died)).toBe(now < died + stop);
    }
  });

  it.each(ORDERS)('laid with the %s first: a part that stood PLANTED when he died is the part\'s own to lay, whatever his item says, and no picture holds two', (first) => {
    const planted = deadPart({ stand: { how: 'planted', since: T0 } });
    const stood = pictures(first, died, deadHim(), planted);
    expect(stood.part.map((c) => c.frame)).toEqual([`${S}/${standardKeyAt(standard, died)!}`, `${S}/edge-${standardKeyAt(standard, died)!}`]);
    expect(stood.his).toHaveLength(0);
    // (no rule writes these two together: a boss in the Roar's tell whose standard is planted)
    for (let t = 0; t < stop + 2; t++) {
      const got = pictures(first, died + t, wordedHim(), planted);
      expect(got.all.filter((c) => !c.frame.includes('/edge-')), `tick ${t}`).toHaveLength(1);
    }
  });

  it('red control: alive in the same tick he holds it and the part lays nothing', () => {
    for (const first of ORDERS) {
      const alive = pictures(first, died, telling(roar), partItem({ stand: { how: 'held', since: T0 } }));
      expect(alive.part).toHaveLength(0);
      expect(alive.his).toHaveLength(2);
    }
  });

  it('the same moment painted again and again on one sink (a paused game): every picture holds the one standard, the same', () => {
    for (const first of ORDERS) for (const him of [deadHim(), wordedHim()]) for (const t of [0, stop - 1, stop]) {
      forgetStandard();
      const { calls, sink } = sinkOf(died + t), part = deadPart();
      const lays = { part: () => standardPainter(standard, book)(part, sink), him: () => warchiefPainter(body, standard, book)(him, sink) };
      if (first === 'him') lays.part();
      const start = calls.length;
      let once: Call[] | undefined;
      for (let n = 0; n < 3; n++) {
        const from = calls.length;
        lays[first]();
        lays[first === 'part' ? 'him' : 'part']();
        const got = ofStandard(calls.slice(from));
        expect(got.filter((c) => !c.frame.includes('/edge-')), `${first} first, tick ${t}, picture ${n}`).toHaveLength(1);
        once ??= got;
        expect(got).toEqual(once);
      }
      expect(calls.length).toBeGreaterThan(start);
    }
  });

  it('NOT ANSWERED, and said: laid with him first, the FIRST picture of a death in which his item says no word holds no standard (the part has left him no word yet); the next holds it', () => {
    const first = pictures('him', died, deadHim(), deadPart(), false);
    expect(first.all).toHaveLength(0);
    // the next picture of that death, he first again and no word forgotten between the two: the one standard, in
    // the key of the tick he died (until Dec 13, 2026 the name said so and no line asked it: O3693)
    const next = sinkOf(died + 1), key = standardKeyAt(standard, died)!;
    warchiefPainter(body, standard, book)(deadHim(), next.sink);
    standardPainter(standard, book)(deadPart(), next.sink);
    expect(ofStandard(next.calls).map((c) => c.frame)).toEqual([`${S}/${key}`, `${S}/edge-${key}`]);
    // his item saying the word, that first picture holds it too: his fist needs no word of the part
    expect(pictures('him', died, wordedHim(), deadPart(), false).his).toHaveLength(2);
  });
});

describe('the game\'s own line and the one top', () => {
  it('the Warchief\'s line of the game carries the standard', () => {
    const line = LINES.find((l) => l.look === keys.look && l.form === keys.form)!;
    const { calls, sink } = sinkOf(tellAt(3));
    line.painter(book)(telling(roar), sink);
    expect(ofStandard(calls)).toHaveLength(2);
  });

  it('his one top stands over the lifted standard at every tick of the Roar, shaken and leaned, facing either way, and the number this file says is never passed', () => {
    const top = bigTopL(keys.look, keys.form)!;
    let highest = 0;
    for (const facing of [1, -1]) {
      for (const [item, ticks] of [[telling(roar, { facing }), roar.tell.ticks], [striking(roar, { facing }), roar.strike.ticks]] as const) {
        for (let now = T0; now < T0 + ticks; now += 1 / 2) {
          for (const c of ofStandard(lay(item, now, plainBook))) highest = Math.max(highest, topOf(c, item.y));
        }
      }
    }
    expect(highest).toBeLessThanOrEqual(carriedTopL() + EPS);
    // his line's top is the top of his own keys, as before this file, and it is the higher: no mark the scene lifts by it lies on the lifted banner
    expect(top).toBe(partWholeTopL(P, (key) => !strongerKey(key)));
    expect(carriedTopL()).toBeLessThanOrEqual(top + EPS);
    // red control: it is lifted, over the tallest key of the Roar as painted
    expect(highest).toBeGreaterThan(Math.max(...Object.keys(FIST).map((key) => partReach(P).keys[key]![0]![0]!)));
  });
});
