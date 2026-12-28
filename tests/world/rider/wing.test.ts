// THE NEAR WING AT THE DESTRIER'S SHOULDER (the Holy line's stage 2, Wings of Light; game-plan/GAME-PLAN-systems.md
// l.334, l.347). The lead's rulings of Dec 6, 2026, 11:45 PM MT and Dec 7, 12:28 AM MT, and his order of 12:53 AM MT:
// `cut the true wing as ruled (the near wing alone at stage 2, the far wing kept for stage 3; its dark line and its
// shade cut into its pictures; at the gallop it lies along the foreleg; its beat a quarter, a half and a quarter)`.
// The lead's ruling of Dec 7, 2026, 3:18 AM MT on the look of the forelegs (a6aaa26d) CHANGES where it lies: `RULED:
// BACK, gallop and halt alike ... THIS CHANGES MY RULING at the gallop down the forearm ... THE CUT ...: folded,
// opening and spread, gallop and halt, facing both ways, the rear and the fall under BACK`.
// What the cut holds (assets-src/mount-destrier/wingcut.py by assets-src/rider/build-rig.py) and what the painter
// lays of it.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { stepHz } from '../../../src/sim/contract/ticks';
import { FLAG } from '../../../src/world/index';
import { hitPulseRgb } from '../../../src/world/bodies/plan';
import { FROST, HOLY, MOUNT, WING, holyStage, poseAt, riderPainter, wingState } from '../../../src/world/rider/index';
import type { FrameBook, Proof } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests read carried files and ride no loop.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const read = (rel: string): string => readFileSync(join(ROOT, rel), 'utf8');
const KEYS = [...rig.gallop, ...rig.halt, ...rig.rear];
const marks = JSON.parse(read('assets-src/mount-destrier/wing-cut-marks.json')) as {
  take: string; pieces: string[];
  game: { word: string; fromStage: number; cue: string; beat: [string, number][]; rest: string };
};
const wing = (rig as unknown as { wing: { states: string[]; word: string; fromStage: number; cue: string; cueS: number; beat: [string, number][]; rest: string } }).wing;
const STAGE = marks.game.fromStage;
const LOOK = `${HOLY}${STAGE}`;
const CUE = (): number => wing.cueS * stepHz();

const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, speed: 5, ...over });
type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number };
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
// the white shape of a whole key is made at the draw (the sink's `shapeOf`): read here under the name its stored
// frame had, `<part>/flash-<key>`, as tests/world/rider/frost.test.ts reads it
const paint = (over: Partial<WorldItem>, now: number, proof: Proof = {}, frames: FrameBook = every): Laid[] => {
  const laid: Laid[] = [];
  const sink: WorldSink = { now, add: () => { throw new Error('the painted rider lays no stand-in shape'); }, picture: (frame, x, y, sx, sy, rot, tint, alpha) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha }); }, shapeOf: (frame, x, y, sx, sy, rot, tint, alpha) => { laid.push({ frame: frame.replace('/', '/flash-'), x, y, sx, sy, rot, tint, alpha }); } };
  riderPainter(frames, undefined, undefined, undefined, proof)(item(over), sink);
  return laid;
};
const winged = (l: Laid): boolean => l.frame.split('/')[1]!.startsWith(`${WING}-`);

describe('the Holy stage the rider\'s item tells', () => {
  it('is 0 for an item that names none, and the number after the word of the Holy line among the words of its look', () => {
    expect(HOLY).toBe(marks.game.word);
    expect(holyStage(item())).toBe(0);
    expect(holyStage(item({ look: LOOK }))).toBe(STAGE);
    expect(holyStage(item({ look: `${FROST}${STAGE}` }))).toBe(0);
    expect(holyStage(item({ look: `${FROST}1 ${HOLY}${STAGE + 1}` }))).toBe(STAGE + 1);
    expect(holyStage(item({ look: HOLY }))).toBe(0);
    expect(holyStage(item({ look: `${HOLY}x` }))).toBe(0);
  });
});

describe('the state of the wing by the ticks since the sweep', () => {
  it('rests folded where no sweep is told, before the sweep\'s tick and once the cue\'s length is over', () => {
    expect(wing.rest).toBe(marks.game.rest);
    expect(wingState(undefined)).toBe(wing.rest);
    expect(wingState(-1)).toBe(wing.rest);
    expect(wingState(CUE())).toBe(wing.rest);
    expect(wingState(CUE() + 1)).toBe(wing.rest);
  });

  it('plays the beat over the cue\'s own length, each state for its share of it: a quarter opening, a half spread, a quarter opening', () => {
    expect(wing.beat).toEqual(marks.game.beat);
    expect(wing.beat.reduce((sum, b) => sum + b[1], 0)).toBeCloseTo(1, 9);
    let from = 0;
    for (const [state, share] of wing.beat) {
      const to = from + share * CUE();
      // every whole tick that lies in the state's share of the cue
      const ticks: number[] = [];
      for (let t = Math.ceil(from); t < to; t++) ticks.push(t);
      expect(ticks.length, state).toBeGreaterThan(0);
      for (const t of ticks) expect(wingState(t), `${state} at ${t}`).toBe(state);
      from = to;
    }
    expect(wingState(0)).toBe(wing.beat[0]![0]);
  });

  it('takes the cue\'s length from the data by the cue\'s name, and names only states that are cut', () => {
    const cues = (JSON.parse(read('src/data/sound.json')) as { cues: Record<string, { length_s: number }> }).cues;
    expect(wing.cue).toBe(marks.game.cue);
    expect(wing.cueS).toBe(cues[wing.cue]!.length_s);
    expect(wing.states).toEqual(marks.pieces);
    for (const state of [wing.rest, ...wing.beat.map((b) => b[0])]) expect(wing.states, state).toContain(state);
  });
});

describe('the painter with the wing', () => {
  it('lays nothing of the wing where the item names no stage of the Holy line or one under the wing\'s', () => {
    for (const look of ['', `${HOLY}${STAGE - 1}`, `${FROST}${STAGE}`]) {
      for (const over of [{}, { speed: 0 }, { flags: FLAG.flash }] as Partial<WorldItem>[]) {
        expect(paint({ ...over, look, sweepAt: 7 }, 7).filter((l) => l.frame.includes(`/${WING}-`) || l.frame.includes(`-${WING}-`)), look).toEqual([]);
      }
    }
  });

  it('lays one folded wing after the mane edge, then the bright halo, both under the cape and knight; the wing follows the horse exactly', () => {
    for (const over of [{}, { speed: 0 }, { facing: -1 as const }] as Partial<WorldItem>[]) {
      for (const now of [0, 7, 31]) {
        const plain = paint(over, now), holy = paint({ ...over, look: LOOK }, now);
        const pose = poseAt(item(over), now);
        const name = `${MOUNT}/${WING}-${wing.rest}-horse-${pose.state}`;
        const at = holy.findIndex((l) => l.frame === name);
        expect(holy.filter(winged).map((l) => l.frame)).toEqual([name]);
        expect(holy[at - 1]!.frame).toBe(`${MOUNT}/edge-${pose.mane}`);
        expect(holy[at + 1]!.frame).toBe(`${MOUNT}/bright-halo`);
        expect(holy[at + 2]!.frame.startsWith('rider/')).toBe(true);
        expect(holy.filter((_, i) => i !== at && i !== at + 1)).toEqual(plain);
        const horse = holy.find((l) => l.frame === `${MOUNT}/horse-${pose.state}`)!;
        expect({ ...holy[at]!, frame: '' }).toEqual({ ...horse, frame: '' });
      }
    }
  });

  // The lead's ruling of Dec 7, 2026, 6:44 AM MT (`NOW YOU MAY CUT AND WIRE STAGE 3`) turns this clause: the stage
  // after is cut now (tests/world/rider/holy-three.test.ts holds what is laid of it), so the stage's wing is worn
  // at a higher stage only where that stage's raised wing is in no pack.
  it('lays the stage\'s wing at a higher stage too where that stage\'s own wing is in no pack, and beside the frost, each in its place', () => {
    const state = poseAt(item(), 0).state;
    const name = `${MOUNT}/${WING}-${wing.rest}-horse-${state}`;
    const raised = (rig as unknown as { wing: { raised: { near: string } } }).wing.raised.near;
    expect(paint({ look: `${HOLY}${STAGE + 1}` }, 0, {}, (n) => (n === `${MOUNT}/${raised}` ? null : every(n))).filter(winged).map((l) => l.frame)).toEqual([name]);
    expect(paint({ look: `${HOLY}${STAGE + 1}` }, 0).filter(winged)).toEqual([]);
    const both = paint({ look: `${FROST}1 ${LOOK}` }, 0).map((l) => l.frame);
    expect(both.indexOf(`${MOUNT}/${FROST}-1-horse-${state}`)).toBeGreaterThan(0);
    expect(both.indexOf(name)).toBeGreaterThan(both.indexOf(`${MOUNT}/${FROST}-1-horse-${state}`));
    expect(paint({ look: LOOK }, 0, {}, (n) => (n.includes(`${WING}-`) ? null : every(n))).filter(winged)).toEqual([]);
  });

  it('lays the wing\'s state of the beat by the ticks since the sweep the item tells (WorldItem.sweepAt), and the folded one where it tells none', () => {
    const now = 400;
    const state = poseAt(item(), now).state;
    const laid = (since: number | undefined): string[] => paint({ look: LOOK, ...(since === undefined ? {} : { sweepAt: now - since }) }, now).filter(winged).map((l) => l.frame);
    expect(laid(undefined)).toEqual([`${MOUNT}/${WING}-${wing.rest}-horse-${state}`]);
    for (let since = 0; since <= Math.ceil(CUE()) + 1; since++) expect(laid(since), `${since} ticks`).toEqual([`${MOUNT}/${WING}-${wingState(since)}-horse-${state}`]);
    // the same tick asked twice lays the same: no clock but the sink's
    expect(paint({ look: LOOK, sweepAt: now - 1 }, now)).toEqual(paint({ look: LOOK, sweepAt: now - 1 }, now));
  });

  it('whitens the wing with the horse in a hit: its stored white shape laid after the mane\'s, at the same share', () => {
    const holy = paint({ look: LOOK, flags: FLAG.flash }, 3);
    const pose = poseAt(item({ flags: FLAG.flash }), 3);
    const at = holy.map((l) => l.frame).lastIndexOf(`${MOUNT}/flash-${WING}-${wing.rest}-horse-${pose.state}`);
    expect(at).toBeGreaterThan(0);
    expect(holy[at - 1]!.frame).toBe(`${MOUNT}/flash-${pose.mane}`);
    expect(holy[at]!.alpha).toBe(holy[at - 1]!.alpha);
  });

  // THE COLOUR OF HIS FLASH (the mapper's row O1889, a working pick: src/world/rider/index.ts, riderPlan, `flashRgb`;
  // the knight's own shapes: painter.test.ts): the data's HitFlash_rgb, read by the bodies' one reader, typed nowhere.
  it('lays the wing\'s stored shape in a hit in the colour of the data\'s HitFlash_rgb, as the mane\'s under it: with Flashing on and reduced', () => {
    for (const flags of [FLAG.flash, FLAG.hitTint]) {
      const holy = paint({ look: LOOK, flags }, 3);
      const pose = poseAt(item({ flags }), 3);
      const at = holy.map((l) => l.frame).lastIndexOf(`${MOUNT}/flash-${WING}-${wing.rest}-horse-${pose.state}`);
      expect(at).toBeGreaterThan(0);
      expect([holy[at - 1]!.tint, holy[at]!.tint]).toEqual([hitPulseRgb(), hitPulseRgb()]);
    }
  });

  it('draws the hurt\'s outline round the horse with its wing: the wing\'s white shape laid as often and as far out as the horse\'s, in both lines', () => {
    const over = { hitAt: 300, angle: 2 };
    const now = 300 + 2;
    const state = poseAt(item(over), now).state;
    const holy = paint({ ...over, look: LOOK }, now), plain = paint(over, now);
    const horse = holy.filter((l) => l.frame === `${MOUNT}/flash-horse-${state}`);
    const shape = holy.filter((l) => l.frame === `${MOUNT}/flash-${WING}-${wing.rest}-horse-${state}`);
    expect(horse.length).toBeGreaterThan(0);
    expect(horse.length).toBe(plain.filter((l) => l.frame === `${MOUNT}/flash-horse-${state}`).length);
    expect(shape.map((l) => ({ ...l, frame: '' }))).toEqual(horse.map((l) => ({ ...l, frame: '' })));
  });
});

describe('the wing as it is cut', () => {
  const part = JSON.parse(read('assets-src/mount-destrier/part.json')) as { frames: { name: string; file: string; anchor: number[]; from: string }[] };
  type Key = { gait: string; backOfRootL: number; onTheForelegsPx: number | null; frame: number[]; wingPaintPx: number; wingWithItsLinePx: number; onTheHorsePx: number; offTheHorsePx: number; shadePx: number; shadeOffTheHorsePx: number; onTheHeadPx: number; headGapL: number | null; whiteShapePx: number };
  const proof = JSON.parse(read('assets-src/mount-destrier/proof/wing-cut.json')) as { take: string; takeSha256: string; madeFrom: { sha256: string; files: number }; states: Record<string, Record<string, Key>> };
  const sha = (rel: string): string => createHash('sha256').update(readFileSync(join(ROOT, rel))).digest('hex');

  it('holds, for each state of the wing, one frame and one white shape for every key of the horse, each from the one take, and no wing of the far side', () => {
    expect(proof.take).toBe(marks.take);
    expect(sha(`assets-src/mount-destrier/${marks.take}`)).toBe(proof.takeSha256);
    const want: string[] = [];
    for (const state of marks.pieces) {
      for (const key of KEYS) {
        for (const name of [`${WING}-${state}-horse-${key}`, `flash-${WING}-${state}-horse-${key}`]) {
          const f = part.frames.filter((x) => x.name === name);
          expect(f.length, name).toBe(1);
          expect(f[0]!.from, name).toBe(marks.take);
          want.push(name);
        }
      }
    }
    expect(part.frames.filter((f) => f.name.includes(`${WING}-`)).map((f) => f.name).sort()).toEqual(want.sort());
  });

  it('was measured on the frames that stand: the horse\'s keys and the wing\'s frames, by their sha256', () => {
    const files: string[] = [];
    for (const dir of ['keys', 'wing']) {
      for (const name of readdirSync(join(ROOT, 'assets-src', 'mount-destrier', dir))) {
        if (name.endsWith('.png') && (dir === 'wing' || name.startsWith('horse-'))) files.push(`assets-src/mount-destrier/${dir}/${name}`);
      }
    }
    expect(files.length).toBe(proof.madeFrom.files);
    expect(createHash('sha256').update(files.sort().map((f) => `${f} ${sha(f)}`).join('\n')).digest('hex')).toBe(proof.madeFrom.sha256);
  });

  it('lies clear of the horse\'s head on every key, the six of the gallop among them: no pixel of the wing or of its dark line on the head', () => {
    for (const state of marks.pieces) {
      for (const key of KEYS) {
        const m = proof.states[state]![key]!;
        expect(m.onTheHeadPx, `${state} ${key}`).toBe(0);
        expect(m.headGapL, `${state} ${key}`).toBeGreaterThan(0);
      }
    }
  });

  it('lies BACK along the flank on every key and in every state: the middle of its paint stands from its root toward the dock', () => {
    for (const state of marks.pieces) {
      for (const key of KEYS) expect(proof.states[state]![key]!.backOfRootL, `${state} ${key}`).toBeGreaterThan(0);
    }
  });

  it('leaves the forelegs free at the gallop: on its six keys no pixel of the wing or of its dark line lies on the forelegs\' paint below the marked elbow line', () => {
    const below = (marks as unknown as { forelegs: { below: Record<string, number[][]> } }).forelegs.below;
    expect(Object.keys(below).sort()).toEqual([...rig.gallop].sort());
    for (const state of marks.pieces) {
      for (const key of rig.gallop) expect(proof.states[state]![key]!.onTheForelegsPx, `${state} ${key}`).toBe(0);
    }
  });

  it('carries its shade on the horse\'s own paint alone and its paint both on the horse and off it', () => {
    for (const state of marks.pieces) {
      for (const key of KEYS) {
        const m = proof.states[state]![key]!;
        expect(m.shadeOffTheHorsePx, `${state} ${key}`).toBe(0);
        expect(m.shadePx, `${state} ${key}`).toBeGreaterThan(0);
        expect(m.onTheHorsePx, `${state} ${key}`).toBeGreaterThan(0);
        expect(m.wingWithItsLinePx, `${state} ${key}`).toBeGreaterThan(m.wingPaintPx);
        expect(m.whiteShapePx, `${state} ${key}`).toBeLessThanOrEqual(m.wingPaintPx);
      }
    }
  });

  // The lead's ruling of Dec 7, 2026, 4:25 AM MT on the look of the folded wing told from a saddle cloth (c99875a6):
  // `RULED: (1) CUT ALL THREE, your pick ... (2) (a) the shade under the wing: no darker than the darkest tone the horse
  // already wears on his flank under the cloth, so it reads as shade and not as a hole`.
  it('folds as the piece of the take the marks name for it, the half-open wing, drawn smaller than where it opens (TIPS: feather tips apart, not one hem)', () => {
    const from = (marks as unknown as { from: Record<string, string> }).from;
    const taken = (proof as unknown as { taken: Record<string, { piece: string; shareOfTheTake: number }> }).taken;
    expect(from[wing.rest]).toBe(marks.pieces[1]);
    expect(taken[wing.rest]!.piece).toBe(from[wing.rest]);
    expect(taken[wing.rest]!.shareOfTheTake).toBeLessThan(taken[from[wing.rest]!]!.shareOfTheTake);
    for (const state of marks.pieces) if (state !== wing.rest) expect(taken[state]!.piece, state).toBe(state);
  });

  it('ends in no gold hem (PALE): on every key and in every state the lower third of its paint is in the mean paler than the gold the cloth wears', () => {
    type Pale = { lowerPaintTone: number; clothGoldTone: number };
    for (const state of marks.pieces) {
      for (const key of KEYS) {
        const m = proof.states[state]![key]! as unknown as Pale;
        expect(m.clothGoldTone, `${state} ${key}`).toBeGreaterThan(0);
        expect(m.lowerPaintTone, `${state} ${key}`).toBeGreaterThan(m.clothGoldTone);
      }
    }
  });

  it('casts a shade that is real and nowhere darker than the darkest tone the horse wears under the hem of his cloth (LINE, capped): no pixel under that tone where the horse\'s own paint was over it', () => {
    type Shade = { shadeUnderTheFloorPx: number; shadeFloorTone: number; shadeDarkestTone: number; shadeAtTheCapPx: number };
    for (const state of marks.pieces) {
      for (const key of KEYS) {
        const m = proof.states[state]![key]! as unknown as Shade;
        expect(m.shadeUnderTheFloorPx, `${state} ${key}`).toBe(0);
        expect(m.shadeDarkestTone, `${state} ${key}`).toBeLessThan(m.shadeFloorTone * 2);
        expect(m.shadeAtTheCapPx, `${state} ${key}`).toBeGreaterThan(0);
      }
    }
  });

  it('grows through the beat: on every key the opening wing holds more paint than the folded one, and the spread one more than the opening', () => {
    const [folded, opening, spread] = marks.pieces as [string, string, string];
    for (const key of KEYS) {
      expect(proof.states[opening]![key]!.wingPaintPx, key).toBeGreaterThan(proof.states[folded]![key]!.wingPaintPx);
      expect(proof.states[spread]![key]!.wingPaintPx, key).toBeGreaterThan(proof.states[opening]![key]!.wingPaintPx);
    }
  });
});
