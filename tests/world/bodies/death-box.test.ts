// The seam of the strike at a death (BUILD-47, point 2): what the effects' painter reads of a dying body of this
// folder: the box of its first death key about its place, and the length of its death.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { PAINTED, deathBoxL } from '../../../src/world/bodies/index';
import { LEVEL_HANG } from '../../../src/world/bodies/clip';
import { regularBody, regularPainter } from '../../../src/world/bodies/regular';
import type { FrameBook, FrameFacts } from '../../../src/world/bodies/regular';
import { BODIES as BIG, WAITING, bigDeathBoxL } from '../../../src/world/bodies/big/index';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

/** A frame of a test: wider to the right of its anchor than to the left, taller above it than under it. */
const FACTS: FrameFacts = { wL: 4, hL: 2, ax: 0.25, ay: 0.875 };
const only = (name: string): FrameBook => (asked) => (asked === name || asked.endsWith('/edge-death-1') ? FACTS : null);

describe('deathBoxL: a dying body\'s own picture on the tick of its death', () => {
  it('answers every look and form this folder paints: the first death key about the body\'s place, and the death\'s length', () => {
    for (const b of PAINTED) for (const form of b.forms) {
      const box = deathBoxL(b.id, form, only(`${b.part}/death-1`));
      const body = regularBody(b.id, b.part, b.elite === true);
      // a Flier dies in the air: its picture stands its drawn length over its place, and its box ends at the place;
      // a sweep's bird dies at its own hang, a share of its drawn length (clip.ts, LEVEL_HANG)
      const lift = body.clips.aloft === true ? body.drawnL : body.clips.level === true ? LEVEL_HANG * body.drawnL : 0;
      expect(box, `${b.part} ${form}`).toEqual({ left: 1, right: 3, up: 1.75 + lift, down: Math.max(0, 0.25 - lift), ticks: body.clips.death.ticks });
      expect(box!.ticks).toBeGreaterThan(0);
    }
  });

  it('is the box the painter lays the dying body\'s key in, on the tick of its death, at facing 1', () => {
    for (const b of PAINTED) {
      const frames = only(`${b.part}/death-1`), laid: number[][] = [];
      const sink = { now: 100, add: () => { /* none */ }, picture: (frame: string, x: number, y: number, sx: number, sy: number, _r: number, _t: number, _a: number, ax = 0.5, ay = 0.5) => { if (frame === `${b.part}/death-1`) laid.push([x - sx * ax, x + sx * (1 - ax), y - sy * ay, y + sy * (1 - ay)]); } } as unknown as WorldSink;
      regularPainter(regularBody(b.id, b.part, b.elite === true), frames)({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: b.id, form: b.forms[0]!, t: 0, value: 1, flags: 0, deadAt: 100 } as WorldItem, sink);
      const box = deathBoxL(b.id, b.forms[0]!, frames)!;
      const clips = regularBody(b.id, b.part, b.elite === true).clips;
      if (clips.aloft !== true && clips.level !== true) { expect(laid, b.part).toEqual([[3 - box.left, 3 + box.right, 4 - box.up, 4 + box.down]]); continue; }
      // a Flier and a sweep's bird (an item of no radius is drawn on its place: looseOf): the picture's top and sides are the box's; its foot stands over the place, and the box ends at the place
      expect(laid.length, b.part).toBe(1);
      expect(laid[0]!.slice(0, 3), b.part).toEqual([3 - box.left, 3 + box.right, 4 - box.up]);
      expect(laid[0]![3], b.part).toBeLessThan(4);
      expect(box.down, b.part).toBe(0);
    }
  });

  it('gives no side under 0 where the anchor lies off the paint', () => {
    const b = PAINTED[0]!;
    const off: FrameBook = () => ({ wL: 2, hL: 2, ax: -0.5, ay: 1.5 });
    expect(deathBoxL(b.id, b.forms[0]!, off)).toMatchObject({ left: 0, right: 3, up: 3, down: 0 });
  });

  it('is null for a look or a form no painter of this folder answers, and while the pack is not entered', () => {
    const b = PAINTED[0]!, every: FrameBook = () => FACTS;
    expect(deathBoxL('enemy_of_no_land', b.forms[0]!, every)).toBeNull();
    expect(deathBoxL(b.id, 'no_such_form', every)).toBeNull();
    expect(deathBoxL(b.id, b.forms[0]!, () => null)).toBeNull();
    expect(deathBoxL(b.id, b.forms[0]!, undefined)).not.toBeUndefined();
  });

  // THE BIG BODIES (the keeper's row O1098; the giants painter's clause, his mail of Dec 12, 2026, 12:55 AM MT): the
  // effects ask this function alone (src/world/effects/index.ts, bodyBoxOf), so where it answered null for every big
  // body the strike at a giant's or a boss's death kept to the disc of its radius. The box is the big bodies' own
  // (src/world/bodies/big/index.ts, bigDeathBoxL), asked with no size: a look and a form do not give the item's.
  it('answers every big body with the big bodies\' own box, and null where that folder answers null', () => {
    const every: FrameBook = () => FACTS;
    expect(BIG.length).toBeGreaterThan(0);
    for (const big of BIG) {
      const box = deathBoxL(big.look, big.form, every);
      expect(box, `${big.look} ${big.form}`).not.toBeNull();
      expect(box, `${big.look} ${big.form}`).toEqual(bigDeathBoxL(big.look, big.form, undefined, every));
      expect(box!.ticks, `${big.look} ${big.form}`).toBeGreaterThan(0);
      // while the pack is not entered
      expect(deathBoxL(big.look, big.form, () => null), `${big.look} ${big.form}`).toBeNull();
    }
    // a body that waits for its pack: the scene draws its stand-in, the asker takes the disc
    for (const w of WAITING) expect(deathBoxL(w.look, w.form, every), `${w.look} ${w.form}`).toBeNull();
    // no big body's look and form is one a painter of this folder answers: one box a body
    for (const big of BIG) expect(PAINTED.some((p) => p.id === big.look && p.forms.includes(big.form)), `${big.look} ${big.form}`).toBe(false);
  });
});
