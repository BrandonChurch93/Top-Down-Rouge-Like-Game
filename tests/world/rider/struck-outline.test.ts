// THE HURT'S OUTLINE ON THE STRUCK POSE UNDER FLASHING OFF (the lead's ruling of Dec 6, 2026, 6:36 PM MT, on row
// O1801 and the sheet of agent/knight-t54 30302ca5: `YOUR PICK YES, by GAME-PLAN-settings.md l.36 (off removes all
// flashes and uses steady outlines) and l.96: under Flashing off the outline of the hurt is laid on the struck pose
// for the length of the white. Red first`). What stood before: under off the first pictures of the death moment
// showed the knight as he rode, with nothing that says he was hit (MEASURED on that sheet: 0 px of white, no line).
// Each clause of the ruling and of what it leaves as it was is one test here.
import { describe, expect, it, vi } from 'vitest';
import type { PictureBend, WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { lineColour } from '../../../src/world/bodies/plan';
import { CAPE, FLASH_LINE, KNIGHT, hurtWidth, momentOf, poseAt, riderPainter, riderPlan } from '../../../src/world/rider/index';
import { collarShare, helmY } from './seated-marks';
import type { FrameBook } from '../../../src/world/rider/index';

const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const HALF = 0.5;
// THE TEST'S OWN TICK OF THE FELLING HIT, no number of the game.
const HIT = 300;
const WORDS_LIT = ['on', 'reduced'] as const;
// His layers that carry the white shape: the tail, the horse, the mane, the cape, the knight.
const LAYERS = 5;

const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, speed: 5, ...over });
type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean; by: string; bend?: PictureBend };
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
/** What the painter lays: `word` is the sink's word of the player's Flashing, `proof` a proof page's own. */
const paint = (over: Partial<WorldItem>, now: number, sinceEnd?: number, word?: string, proof?: 'off' | 'reduced'): Laid[] => {
  const laid: Laid[] = [];
  const sink: WorldSink = {
    now, ...(sinceEnd === undefined ? {} : { sinceEnd }), ...(word === undefined ? {} : { flashing: word }),
    add: () => { throw new Error('the painted rider lays no stand-in shape'); },
    picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add, _cut, bend) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true, by: 'picture', bend }); },
    shapeOf: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add, bend) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true, by: 'shapeOf', bend }); },
  } as WorldSink;
  riderPainter(every, CAPE, true, FLASH_LINE, proof === undefined ? {} : { flashing: proof })(item(over), sink);
  return laid;
};

describe('the hurt\'s outline on the struck pose under Flashing off', () => {
  const plan = riderPlan();
  const h = plan.hurt;
  const flash = plan.flashTicks, death = plan.deathTicks;
  /** The hit as the scene gives it on his item (hitAt, the way it threw him, the end of the safety the rules wrote at it). */
  const hit = { hitAt: HIT, angle: 2, endAt: HIT + h.safetyTicks };
  /** His item in the death moment by that hit: the world's tick stands on the hit's own. */
  const felled = (over: Partial<WorldItem> = {}): Partial<WorldItem> => ({ ...hit, state: 'down', stateSince: HIT, flags: FLAG.down, ...over });
  const dark = lineColour('edge_dark_rgb'), pale = lineColour('edge_ivory_rgb');
  const rings = (laid: Laid[]): Laid[] => laid.filter((l) => l.by === 'shapeOf' && (l.tint === dark || l.tint === pale));
  const whites = (laid: Laid[]): Laid[] => laid.filter((l) => l.by === 'shapeOf' && l.tint !== dark && l.tint !== pale);

  it('tells the outline of that hit for every picture of the white\'s length under off: the width of the tick he was struck in, the rest of the pose as it is under on', () => {
    expect(flash).toBeGreaterThan(0);
    for (let since = 0; since < flash; since++) {
      const off = poseAt(item(felled()), HIT, plan, undefined, since, 'off'), on = poseAt(item(felled()), HIT, plan, undefined, since);
      expect(off.fall, `${since}`).toBeNull();
      expect(off.hurt, `${since}`).toBe(hurtWidth(momentOf(item(hit)), HIT, h));
      expect(off.hurt, `${since}`).toBe(h.peakL);
      expect({ ...off, hurt: 0 }).toEqual(on);
    }
    // and where the scene gives no end of a safety: by the plan's own length, the same width
    expect(poseAt(item(felled({ endAt: undefined })), HIT, plan, undefined, 0, 'off').hurt).toBe(h.peakL);
  });

  it('tells none on the struck pose under on, under reduced and where no word is said: the white is the picture of the hit there, as it was', () => {
    for (let since = 0; since < flash; since++) {
      for (const word of [undefined, ...WORDS_LIT]) expect(poseAt(item(felled()), HIT, plan, undefined, since, word).hurt, `${since} ${word}`).toBe(0);
    }
  });

  it('tells none once the fall is told: from the first picture after the white the pose under off is the pose under on', () => {
    for (const since of [flash, flash + 1, death * HALF, death, death + death]) {
      const off = poseAt(item(felled()), HIT, plan, undefined, since, 'off');
      expect(off.fall, `${since}`).not.toBeNull();
      expect(off.hurt, `${since}`).toBe(0);
      expect(off).toEqual(poseAt(item(felled()), HIT, plan, undefined, since));
    }
    // and none on the figure at no health where the sink says no ticks since the end (the revive prompt)
    expect(poseAt(item(felled()), HIT, plan, undefined, undefined, 'off').hurt).toBe(0);
  });

  it('holds one width under Reduce Motion: the middle between the least and the widest', () => {
    for (let since = 0; since < flash; since++) {
      expect(poseAt(item(felled({ flags: FLAG.down | FLAG.reduceMotion })), HIT, plan, undefined, since, 'off').hurt).toBe((h.leastL + h.peakL) * HALF);
    }
  });

  it('tells none where no hit felled him: an item with no hit, and one whose last hit is older than the white\'s length (the press of Fall)', () => {
    expect(poseAt(item(felled({ hitAt: undefined, endAt: undefined })), HIT, plan, undefined, 0, 'off').hurt).toBe(0);
    expect(poseAt(item(felled({ hitAt: HIT - flash })), HIT, plan, undefined, 0, 'off').hurt).toBe(0);
    expect(poseAt(item(felled({ hitAt: HIT - flash - 1 })), HIT, plan, undefined, 0, 'off').hurt).toBe(0);
    // inside that length the white would lie under on, so the outline lies under off
    expect(poseAt(item(felled({ hitAt: HIT - flash + 1 })), HIT, plan, undefined, 0, 'off').hurt).toBeGreaterThan(0);
  });

  it('lays under off the contact keys with the lethal throw: dark under pale round every layer, whole, no white shape', () => {
    const alive = paint(hit, HIT, undefined, 'off');
    expect(rings(alive).length).toBeGreaterThan(0);
    for (let since = 0; since < flash; since++) {
      const laid = paint(felled(), HIT, since, 'off');
      expect(laid).toHaveLength(alive.length);
      const dx = Math.cos(hit.angle) * plan.recoilL, dy = Math.sin(hit.angle) * plan.recoilL;
      for (const [i, layer] of laid.entries()) {
        const { x, y, bend, ...rest } = layer;
        const { x: x0, y: y0, bend: live, ...original } = alive[i]!;
        expect(rest).toEqual(original);
        expect(live).toBeUndefined();
        const cape = layer.frame.startsWith(KNIGHT + '/') && layer.frame.includes('cape');
        expect(x - x0).toBeCloseTo(cape ? dx * collarShare : 0, 12);
        expect(y - y0).toBeCloseTo(cape ? dy * collarShare : 0, 12);
        if (layer.frame === KNIGHT + '/knight' || layer.frame === KNIGHT + '/edge-knight') {
          expect(bend).toMatchObject({ dx, dy, from: 0 });
          expect(bend!.to).toBeCloseTo(helmY, 12);
        } else expect(bend).toBeUndefined();
      }
      expect(whites(laid)).toEqual([]);
      const ring = rings(laid);
      expect(ring.length % 2).toBe(0);
      expect(new Set(ring.slice(0, ring.length * HALF).map((l) => l.tint))).toEqual(new Set([dark]));
      expect(new Set(ring.slice(ring.length * HALF).map((l) => l.tint))).toEqual(new Set([pale]));
      for (const l of ring) expect(l.alpha).toBe(1);
      // under his layers: the shadow, then the whole outline, then the rig
      expect(laid.slice(1, 1 + ring.length)).toEqual(ring);
    }
  });

  it('lays the same by a proof page\'s own word off, whatever bit of a hit the item carries: the outline and no white shape', () => {
    const want = paint(felled(), HIT, 0, 'off');
    for (const bit of [0, FLAG.flash, FLAG.hitTint]) {
      const laid = paint(felled({ flags: FLAG.down | bit }), HIT, 0, undefined, 'off');
      expect(laid, `${bit}`).toEqual(want);
    }
  });

  it('lays under on and under reduced what it laid: the white shape on his five layers and no line of the outline', () => {
    for (const [word, bit] of [['on', FLAG.flash], ['reduced', FLAG.hitTint]] as [string, number][]) {
      for (let since = 0; since < flash; since++) {
        const laid = paint(felled({ flags: FLAG.down | bit }), HIT, since, word);
        expect(rings(laid), `${word} ${since}`).toEqual([]);
        expect(whites(laid).length, `${word} ${since}`).toBe(LAYERS);
        expect(laid).toEqual(paint(felled({ flags: FLAG.down | bit }), HIT, since));
      }
    }
  });

  it('lays no line of the outline and no white shape in the fall under off: the fall is one picture under the three words', () => {
    for (const since of [flash, flash + 1, death * HALF, death]) {
      const off = paint(felled(), HIT, since, 'off');
      expect(off.filter((l) => l.by === 'shapeOf'), `${since}`).toEqual([]);
      expect(off).toEqual(paint(felled({ flags: FLAG.down | FLAG.flash }), HIT, since, 'on'));
      expect(off).toEqual(paint(felled({ flags: FLAG.down | FLAG.hitTint }), HIT, since, 'reduced'));
    }
  });
});
