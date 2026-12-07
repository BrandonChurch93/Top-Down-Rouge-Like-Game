// THE WING'S BEAT IN THE GAME: THE PAINTER READS THE ITEM'S `sweepAt` (src/contracts/world.ts, WorldItem.sweepAt:
// `the tick of his last sweep of the Wings of Light, a tick as hitAt is ... so that sink.now less it is the sweep's
// age on the scene's clock`). The lead's order of Dec 7, 2026, 6:44 AM MT: `your painter reads the wing sweep only
// from the proof hook ... not from the items sweepAt ... the line turns then, red first, ONE sha over that`; of 7:18
// AM MT: `the riders item says sweepAt; the two boxes of mutation_holy are listed from the sweeps tick on every step
// before the wing begins to close ... Build on it as ruled, red first, ONE sha`; and of 7:25 AM MT on the beat at
// the stage after the wing's: `YOUR PICK on the beat YES, a working pick: the ONE picture turned further by the rig
// through the beat, no new picture, in the sweepAt sha`.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import { wingOpenSteps } from '../../../src/scenes/level/kinds';
import { HOLY, MOUNT, WING, poseAt, riderPainter, riderPlan, wingOpen, wingState } from '../../../src/world/rider/index';
import type { FrameBook, Proof } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests read carried files and ride no loop.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
type Place = [number, number, number];
type Raised = { fromStage: number; near: string; far: string; ring: string; at: Record<string, Record<string, Place>>; stop: Record<string, Place>; sweep: Record<string, Record<string, Place>>; sweepStop: Record<string, Place> };
const wing = (rig as unknown as { wing: { fromStage: number; cueS: number; beat: [string, number][]; rest: string; raised: Raised } }).wing;
const raised = wing.raised;
const NAMES = [raised.far, raised.near, raised.ring];
const WINGED = `${HOLY}${wing.fromStage}`;
const HIGH = `${HOLY}${raised.fromStage}`;
const KEYS = [...rig.gallop, ...rig.halt, ...rig.rear];
const CUE = (): number => wing.cueS * stepHz();
/** The steps of the beat's first share (the wing opens) and the step its last share begins on (it closes). */
const OPENED = (): number => wing.beat[0]![1] * CUE();
const CLOSING = (): number => wing.beat.slice(0, -1).reduce((to, b) => to + b[1] * CUE(), 0);

const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, ...over });
type Laid = { by: 'picture' | 'shapeOf'; frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number };
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
const paint = (over: Partial<WorldItem>, now: number, proof: Proof = {}, flashing?: string): Laid[] => {
  const laid: Laid[] = [];
  const sink: WorldSink = { now, ...(flashing === undefined ? {} : { flashing }), add: () => { throw new Error('the painted rider lays no stand-in shape'); }, picture: (frame, x, y, sx, sy, rot, tint, alpha) => { laid.push({ by: 'picture', frame, x, y, sx, sy, rot, tint, alpha }); }, shapeOf: (frame, x, y, sx, sy, rot, tint, alpha) => { laid.push({ by: 'shapeOf', frame, x, y, sx, sy, rot, tint, alpha }); } };
  riderPainter(every, undefined, undefined, undefined, proof)(item(over), sink);
  return laid;
};
const of = (laid: Laid[], name: string): Laid[] => laid.filter((l) => l.by === 'picture' && l.frame === `${MOUNT}/${name}`);
const winged = (l: Laid): boolean => l.frame.split('/')[1]!.startsWith(`${WING}-`);
const RIDE = riderPlan().rideSpeed;
const NOW = 400;

describe('the wing\'s beat by the item\'s own word of the sweep (WorldItem.sweepAt)', () => {
  it('plays the stage\'s beat by the sink\'s tick less the item\'s `sweepAt`, with no proof page\'s hand: every step of the cue and the step after it', () => {
    const state = poseAt(item({ speed: RIDE }), NOW).state;
    const laid = (over: Partial<WorldItem>): string[] => paint({ look: WINGED, speed: RIDE, ...over }, NOW).filter(winged).map((l) => l.frame);
    expect(laid({})).toEqual([`${MOUNT}/${WING}-${wing.rest}-horse-${state}`]);
    let moved = 0;
    for (let since = 0; since <= Math.ceil(CUE()) + 1; since++) {
      expect(laid({ sweepAt: NOW - since }), `${since} ticks`).toEqual([`${MOUNT}/${WING}-${wingState(since)}-horse-${state}`]);
      if (wingState(since) !== wing.rest) moved++;
    }
    expect(moved).toBeGreaterThan(0);
    // a sweep told for a tick that is yet to come rests
    expect(laid({ sweepAt: NOW + 1 })).toEqual(laid({}));
  });

  it('is open on every step the scene lists the sweep\'s light and closing from the first step it lists none (src/scenes/level/kinds.ts, wingOpenSteps)', () => {
    const life = wingOpenSteps();
    expect(life).toBe(Math.ceil(CLOSING()));
    const last = wing.beat[wing.beat.length - 1]![0];
    for (let since = 0; since < life; since++) expect(wingState(since), `${since}`).not.toBe(wing.rest);
    expect(wingState(life)).toBe(last);
    // the beat ends as it began: the closing state is the opening one
    expect(last).toBe(wing.beat[0]![0]);
  });

  it('plays the same beat under every word of Flashing: the wing is his picture moving, no light', () => {
    for (const look of [WINGED, HIGH]) {
      for (const since of [1, Math.ceil(OPENED()), Math.ceil(CLOSING()) + 1]) {
        const plain = paint({ look, sweepAt: NOW - since }, NOW);
        for (const word of ['reduced', 'off']) expect(paint({ look, sweepAt: NOW - since }, NOW, {}, word), `${look} ${since} ${word}`).toEqual(plain);
      }
    }
  });

  it('takes the sweep from the item alone: a proof page\'s hand that names one beside the painter changes nothing (the hook is gone)', () => {
    for (const look of [WINGED, HIGH]) {
      const since = Math.ceil(OPENED()) + 1;
      const hand = { sweepAt: (n: number) => n - since } as unknown as Proof;
      expect(paint({ look }, NOW, hand)).toEqual(paint({ look }, NOW));
      expect(paint({ look, sweepAt: NOW - since }, NOW)).not.toEqual(paint({ look }, NOW));
      expect(paint({ look, sweepAt: NOW - since }, NOW, { sweepAt: () => undefined } as unknown as Proof)).toEqual(paint({ look, sweepAt: NOW - since }, NOW));
    }
  });

  it('changes nothing where the item names no stage of the wing: a sweep told to a rider without it lays what no sweep lays', () => {
    for (const look of ['', `${HOLY}${wing.fromStage - 1}`]) expect(paint({ look, sweepAt: NOW - 3 }, NOW), look).toEqual(paint({ look }, NOW));
  });
});

describe('how far the wing is in its beat (wingOpen), a share', () => {
  it('is none where no sweep is told, before the sweep\'s tick, on it, and once the cue\'s length is over', () => {
    for (const since of [undefined, -1, 0, Math.ceil(CUE()), Math.ceil(CUE()) + 5]) expect(wingOpen(since), `${since}`).toBe(0);
  });

  it('grows with every step of the beat\'s first share, is whole on every step from there to the step the wing begins to close, and falls with every step from there to the cue\'s end', () => {
    let before = 0;
    for (let since = 1; since < OPENED(); since++) {
      const open = wingOpen(since);
      expect(open, `${since}`).toBeGreaterThan(before);
      expect(open, `${since}`).toBeLessThan(1);
      before = open;
    }
    for (let since = Math.ceil(OPENED()); since <= Math.floor(CLOSING()); since++) expect(wingOpen(since), `${since}`).toBe(1);
    before = 1;
    for (let since = Math.floor(CLOSING()) + 1; since < CUE(); since++) {
      const open = wingOpen(since);
      expect(open, `${since}`).toBeLessThan(before);
      expect(open, `${since}`).toBeGreaterThan(0);
      before = open;
    }
    // whole while the scene lists the light from the step the wing has opened, and under whole from the step it lists none
    for (let since = Math.ceil(OPENED()); since < wingOpenSteps(); since++) expect(wingOpen(since)).toBe(1);
    if (wingOpenSteps() > CLOSING()) expect(wingOpen(wingOpenSteps())).toBeLessThan(1);
  });

  it('eases: it starts and ends slowly, the first step of the opening moves less than its middle step', () => {
    const half = Math.floor(OPENED() / 2);
    expect(half).toBeGreaterThan(1);
    expect(wingOpen(1) - wingOpen(0)).toBeLessThan(wingOpen(half + 1) - wingOpen(half));
  });
});

describe('the sweep\'s beat at the Holy stage after the wing\'s: the ONE picture turned further by the rig', () => {
  const rel = (over: Partial<WorldItem>, now: number): Record<string, Laid> => {
    const l = paint({ look: HIGH, ...over }, now);
    const h = of(l, `horse-${poseAt(item({ look: HIGH, ...over }), now).state}`)[0]!;
    return Object.fromEntries(NAMES.map((n) => { const g = of(l, n)[0]!; return [n, { ...g, x: (g.x - h.x) * (over.facing ?? 1), y: g.y - h.y, rot: g.rot * (over.facing ?? 1) }]; }));
  };

  it('lays no picture more and none other than at rest: the three pictures, each once, in their order, on every step of the beat', () => {
    for (const over of [{ speed: RIDE }, { speed: 0 }, { speed: RIDE / 2 }, { facing: -1 as const, speed: 0 }] as Partial<WorldItem>[]) {
      const rest = paint({ look: HIGH, ...over }, NOW).map((l) => `${l.by} ${l.frame}`);
      for (let since = 0; since <= Math.ceil(CUE()); since++) expect(paint({ look: HIGH, ...over, sweepAt: NOW - since }, NOW).map((l) => `${l.by} ${l.frame}`), `${since}`).toEqual(rest);
    }
  });

  it('adds to each picture\'s place and turn the rig\'s `sweep` of the horse\'s key by the share the wing is in its beat, and at a gallop that slows the rig\'s `sweepStop` by the speed lost besides', () => {
    for (const facing of [1, -1] as const) {
      for (const speed of [RIDE, RIDE * 0.6, 0]) {
        const key = poseAt(item({ facing, speed }), NOW).state;
        const slack = rig.gallop.includes(key) ? 1 - speed / RIDE : 0;
        for (let since = 0; since <= Math.ceil(CUE()); since += 3) {
          const got = rel({ facing, speed, sweepAt: NOW - since }, NOW), open = wingOpen(since);
          for (const n of NAMES) {
            const [x, y, rot] = raised.at[key]![n]!, [dx, dy, drot] = raised.stop[n]!, [sx, sy, srot] = raised.sweep[key]![n]!, [tx, ty, trot] = raised.sweepStop[n]!;
            expect(got[n]!.x, `${n} ${key} ${since}`).toBeCloseTo(x + dx * slack + (sx + tx * slack) * open, 9);
            expect(got[n]!.y, `${n} ${key} ${since}`).toBeCloseTo(y + dy * slack + (sy + ty * slack) * open, 9);
            expect(got[n]!.rot, `${n} ${key} ${since}`).toBeCloseTo(rot + drot * slack + (srot + trot * slack) * open, 9);
          }
        }
      }
    }
  });

  it('lies as at rest where no sweep is told, on the sweep\'s tick and once the cue is over, and is moved on every step between', () => {
    for (const speed of [RIDE, 0]) {
      const rest = paint({ look: HIGH, speed }, NOW);
      for (const since of [0, Math.ceil(CUE()), Math.ceil(CUE()) + 9]) expect(paint({ look: HIGH, speed, sweepAt: NOW - since }, NOW), `${since}`).toEqual(rest);
      for (let since = 1; since < CUE(); since++) expect(paint({ look: HIGH, speed, sweepAt: NOW - since }, NOW), `${since}`).not.toEqual(rest);
    }
  });

  it('whitens each picture where its beat has carried it: in a hit the white shape lies where and as its picture lies, and the near wing\'s no longer where it rests', () => {
    const since = Math.ceil(OPENED()) + 1;
    for (const over of [{ speed: RIDE }, { speed: 0 }, { facing: -1 as const, speed: 0 }] as Partial<WorldItem>[]) {
      const laid = paint({ look: HIGH, ...over, flags: FLAG.flash, sweepAt: NOW - since }, NOW);
      const rest = paint({ look: HIGH, ...over, flags: FLAG.flash }, NOW);
      for (const n of NAMES) {
        const pic = of(laid, n)[0]!;
        const shapes = laid.filter((l) => l.by === 'shapeOf' && l.frame === `${MOUNT}/${n}`);
        expect(shapes.length, n).toBe(1);
        expect({ ...shapes[0]!, by: '', tint: 0, alpha: 0 }).toEqual({ ...pic, by: '', tint: 0, alpha: 0 });
      }
      const shape = (l: Laid[]): Laid => l.filter((s) => s.by === 'shapeOf' && s.frame === `${MOUNT}/${raised.near}`)[0]!;
      expect(shape(laid).rot).not.toBe(shape(rest).rot);
    }
  });
});

describe('another beat tried by a proof page (Proof.sweep): an offer on a film, nothing of the game', () => {
  // The lead's row of Dec 7, 2026, 8:09 AM MT: `beside it in the same film ONE offer ... no cut, no new picture,
  // nothing wired beyond a dev page`.
  const tried = (): { sweep: Raised['sweep']; sweepStop: Raised['sweepStop'] } => ({
    sweep: Object.fromEntries(KEYS.map((key) => [key, Object.fromEntries(NAMES.map((n, i) => [n, [0.01 * i, -0.02 * i, -0.3 - 0.1 * i] as Place]))])),
    sweepStop: Object.fromEntries(NAMES.map((n, i) => [n, [0.03, 0.01 * i, 0.2] as Place])),
  });

  it('lays each picture by the page\'s `sweep` and `sweepStop` in the place of the rig\'s, by the same share of the beat, and the rig\'s where the page tries none', () => {
    const hand = tried();
    for (const speed of [RIDE, RIDE * 0.6, 0]) {
      const key = poseAt(item({ speed }), NOW).state;
      const slack = rig.gallop.includes(key) ? 1 - speed / RIDE : 0;
      for (const since of [3, Math.ceil(OPENED()) + 1, Math.ceil(CLOSING()) + 2]) {
        const over = { look: HIGH, speed, sweepAt: NOW - since };
        const l = paint(over, NOW, { sweep: hand }), h = of(l, `horse-${key}`)[0]!, open = wingOpen(since);
        for (const n of NAMES) {
          const [x, y, rot] = raised.at[key]![n]!, [dx, dy, drot] = raised.stop[n]!, [sx, sy, srot] = hand.sweep[key]![n]!, [tx, ty, trot] = hand.sweepStop[n]!;
          const g = of(l, n)[0]!;
          expect(g.x - h.x, `${n} ${key} ${since}`).toBeCloseTo(x + dx * slack + (sx + tx * slack) * open, 9);
          expect(g.y - h.y, `${n} ${key} ${since}`).toBeCloseTo(y + dy * slack + (sy + ty * slack) * open, 9);
          expect(g.rot, `${n} ${key} ${since}`).toBeCloseTo(rot + drot * slack + (srot + trot * slack) * open, 9);
        }
        expect(paint(over, NOW, {})).toEqual(paint(over, NOW));
        expect(paint(over, NOW, { sweep: hand })).not.toEqual(paint(over, NOW));
      }
    }
  });

  it('changes nothing where no sweep is told or the item names no stage of the raised wing', () => {
    const hand = tried();
    for (const over of [{ look: HIGH }, { look: HIGH, speed: 0 }, { look: WINGED, sweepAt: NOW - 12 }, { look: '', sweepAt: NOW - 12 }] as Partial<WorldItem>[]) {
      expect(paint(over, NOW, { sweep: hand }), JSON.stringify(over)).toEqual(paint(over, NOW));
    }
  });
});

describe('the sweep\'s beat as the rig tells it (assets-src/mount-destrier/holycut.py)', () => {
  type Beat = Record<'near' | 'far', Record<'gallop' | 'halt', [number, number, number]>>;
  const marks = JSON.parse(readFileSync(join(ROOT, 'assets-src/mount-destrier/holy-three-rig-marks.json'), 'utf8')) as { sweep: { beat: Beat } };
  const film = JSON.parse(readFileSync(join(ROOT, 'assets-src/mount-destrier/holy-sweep-film.json'), 'utf8')) as { offer: Beat };

  it('is told for every key of the horse and for each of the three pictures, the rearing keys as the halt\'s', () => {
    expect(Object.keys(raised.sweep).sort()).toEqual([...KEYS].sort());
    for (const key of KEYS) expect(Object.keys(raised.sweep[key]!).sort(), key).toEqual([...NAMES].sort());
    expect(Object.keys(raised.sweepStop).sort()).toEqual([...NAMES].sort());
    for (const key of rig.rear) expect(raised.sweep[key]).toEqual(raised.sweep[rig.halt[0]!]);
    for (const key of rig.halt) expect(raised.sweep[key]).toEqual(raised.sweep[rig.halt[0]!]);
    for (const key of rig.gallop) expect(raised.sweep[key]).toEqual(raised.sweep[rig.gallop[0]!]);
  });

  it('lays each wing, where the beat is whole, by the marks\' own beat of its gait: moved by the marks\' L and turned by the marks\' degrees about its root: no new picture, the rig alone', () => {
    const rad = (deg: number): number => (deg * Math.PI) / 180;
    for (const [gait, key] of [['gallop', rig.gallop[0]!], ['halt', rig.halt[0]!]] as const) {
      for (const [word, n] of [['near', raised.near], ['far', raised.far]] as const) {
        const [x, y, rot] = raised.sweep[key]![n]!, [mx, my, deg] = marks.sweep.beat[word][gait];
        expect(x, `${n} ${key}`).toBeCloseTo(mx, 4);
        expect(y, `${n} ${key}`).toBeCloseTo(my, 4);
        expect(rot, `${n} ${key}`).toBeCloseTo(rad(deg), 4);
      }
    }
    for (const n of NAMES) for (let i = 0; i < 3; i++) expect(raised.sweepStop[n]![i], n).toBeCloseTo(raised.sweep[rig.halt[0]!]![n]![i]! - raised.sweep[rig.gallop[0]!]![n]![i]!, 4);
  });

  it('is the offer of the film as ruled (the lead, Dec 7, 2026, 8:50 AM MT: `THE OFFER GOES INTO THE RIG AT BOTH GAITS AS MARKED (assets-src/mount-destrier/holy-sweep-film.json l.10)`), but for the far wing at the halt and the near wing at the gallop', () => {
    expect(marks.sweep.beat.near.halt).toEqual(film.offer.near.halt);
    expect(marks.sweep.beat.near.gallop).not.toEqual(film.offer.near.gallop);
    expect(marks.sweep.beat.far.gallop).toEqual(film.offer.far.gallop);
    expect(marks.sweep.beat.far.halt).not.toEqual(film.offer.far.halt);
  });

  it('leaves the far wing where it is on every key the beat plays as the halt, the two standing keys and the two rearing keys, as at the gallop (the lead, Dec 7, 2026, 9:58 AM MT: `the far wing is not moved by the beat at the halt, as at the gallop, tone as built ... every key of the halt the beat plays on, not halt-1 alone`)', () => {
    expect(marks.sweep.beat.far.halt).toEqual([0, 0, 0]);
    // every key of the rig that is no key of the gallop is one of these: no key is left out
    expect([...rig.halt, ...rig.rear].sort()).toEqual(Object.keys(raised.sweep).filter((key) => !rig.gallop.includes(key)).sort());
    expect(rig.halt.length + rig.rear.length).toBeGreaterThan(1);
    for (const key of [...rig.halt, ...rig.rear]) expect(raised.sweep[key]![raised.far], key).toEqual([0, 0, 0]);
    expect(raised.sweepStop[raised.far]).toEqual([0, 0, 0]);
  });

  it('gives the near wing at the gallop THE ARC SHORTER, on every key of the gallop: turned half as far as the film\'s offer turned it and the same way, its root moved half as far to the side and less far down (the lead, Dec 7, 2026, 10:43 AM MT, on the look gallop-legs-look.py of fe0a6fc2, its row 2: `YOUR PICK (2) YES, the arc shorter, as the working trade; it changes my working pick sweep.beat.near.gallop and I change it`)', () => {
    const [ox, oy, odeg] = film.offer.near.gallop, [mx, my, deg] = marks.sweep.beat.near.gallop;
    expect(odeg).not.toBe(0);
    expect(deg).toBe(odeg / 2);
    expect(mx).toBe(ox / 2);
    expect(Math.sign(my)).toBe(Math.sign(oy));
    expect(Math.abs(my)).toBeLessThan(Math.abs(oy));
    expect(rig.gallop.length).toBeGreaterThan(1);
    for (const key of rig.gallop) {
      const [x, y, rot] = raised.sweep[key]![raised.near]!;
      expect(x, key).toBeCloseTo(mx, 4);
      expect(y, key).toBeCloseTo(my, 4);
      expect(rot, key).toBeCloseTo((odeg / 2) * (Math.PI / 180), 4);
    }
  });

  it('turns the near wing the OTHER way than the stop turns it, at both gaits (down and out from him, clear of the cape), and leaves the far wing where it is at the gallop', () => {
    for (const key of [rig.gallop[0]!, rig.halt[0]!]) {
      const rot = raised.sweep[key]![raised.near]![2]!;
      expect(rot, key).not.toBe(0);
      expect(Math.sign(rot), key).toBe(-Math.sign(raised.stop[raised.near]![2]!));
    }
    for (const key of rig.gallop) expect(raised.sweep[key]![raised.far], key).toEqual([0, 0, 0]);
  });

  it('leaves the ring where it is: the ring is moved by no sweep', () => {
    for (const key of KEYS) expect(raised.sweep[key]![raised.ring], key).toEqual([0, 0, 0]);
    expect(raised.sweepStop[raised.ring]).toEqual([0, 0, 0]);
  });
});
