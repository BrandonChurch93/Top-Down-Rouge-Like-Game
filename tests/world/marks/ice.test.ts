// A mark under the ice of a held pack, and a mark under a field effect (BUILD-56 points 2 and 4; the lead's
// mail of Dec 4, 2026, 11:07 AM MT). The manager's rulings held here, and the answer to the lead's question:
//   (2) "A mark under a held body's ice stands as built." The marks' painter lays the same mark whether
//       the pack over it is free or held: it reads no body.
//       "A mark that is seen between the bodies of a free pack is still seen when the pack is held." Held
//       here on the pack of the sheet (src/world/marks/dev/pack-places.ts: twelve bodies, a ring and a lane
//       through them), with the bodies' painter's own ice (src/world/bodies/ice.ts, `frozenMark`: the ice
//       round a body, asked as the scene asks it), place by place: of the places of the mark that no free
//       body stands on, more stay seen (under no ice, or under ice a body shows through) than are hidden
//       under solid ice. AND THE ANSWER: it is NOT AS VISIBLE: the ice stands wider than its body, so
//       some of the mark that was seen between the free bodies lies under ice when the pack is held. The
//       measure of how much is made on the drawn stills (src/world/marks/dev/pack-sheet.py); this test
//       holds the two facts and names no share.
//   (4) "the mark itself is never dimmed": no line of the marks' painter asks whether a place lies under a
//       field effect or in another mark (`sink.inMark`), and none reads `effect_in_mark_alpha`: a mark is
//       laid part for part the same whatever the sink answers.
// The bodies here are their discs (a body with no pack is drawn round its place by its radius): the test
// reads no pack and no picture. Its lengths and places are the sheet's own and no number of the game.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { frozenMark } from '../../../src/world/bodies/ice';
import { hazard, warning } from '../../../src/world/marks/paint';
import { PACK, packLane, packPlaces, packRadius, packRing } from '../../../src/world/marks/dev/pack-places';
import { item, reader, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const R = packRadius();
const PLACES = packPlaces(0, 0);
const RING = packRing(0, 0);
const LANE = packLane(0, 0);
/** How close the places asked lie, as a share of the body's radius: the test's own. */
const STEP = R / 12;
/** A part at this opacity or more lets nothing through. */
const SOLID = 1;

const MARKS: Record<string, WorldItem> = {
  'a ring in its tell': item('hazard', { look: 'ring.Heavy', form: 'tell', t: 0.5, x: RING.x, y: RING.y, size: RING.rOuter, size2: RING.rInner }),
  'a ring in its strike': item('hazard', { look: 'ring.Heavy', form: 'live', t: 0.5, x: RING.x, y: RING.y, size: RING.rOuter, size2: RING.rInner }),
  'a lane in its tell': item('hazard', { look: 'capsule.Hit', form: 'tell', t: 0.5, x: LANE.x0, y: LANE.y0, x2: LANE.x1, y2: LANE.y1, size: LANE.r }),
  'a lane in its strike': item('hazard', { look: 'capsule.Hit', form: 'live', t: 0.5, x: LANE.x0, y: LANE.y0, x2: LANE.x1, y2: LANE.y1, size: LANE.r }),
};

/** The parts of a mark, laid into a sink of the test's. */
function laid(mark: WorldItem, more: Partial<WorldSink> = {}): Part[] {
  const rec = recorder();
  hazard(mark, { ...rec.sink, ...more });
  return rec.parts;
}

/** The ice of the held pack, as the scene asks it of the bodies' painter: one `frozen` item a body. */
function ice(into: WorldSink): void {
  PLACES.forEach((p, i) => frozenMark(item('status', { look: 'frozen', id: i + 1, x: p.x, y: p.y, size: R }), into));
}

/** How much of what lies under these parts is covered at a place: 0 nothing, 1 all of it. */
function cover(parts: readonly Part[]): (x: number, y: number) => number {
  const each = parts.map((p) => ({ alpha: p.alpha, has: reader([p]) }));
  return (x, y) => {
    let through = 1;
    for (const p of each) if (p.has(x, y) > 0) through *= 1 - Math.min(p.alpha, 1);
    return 1 - through;
  };
}

describe('a mark under the ice of a held pack (BUILD-56 point 2)', () => {
  it('the pack is the sheet\'s: twelve bodies, a ring and a lane through them', () => {
    expect(PLACES.length).toBe(PACK.bodies);
    for (const [name, mark] of Object.entries(MARKS)) {
      const has = reader(laid(mark));
      expect(PLACES.filter((p) => has(p.x, p.y) > 0).length, `${name}: bodies that stand on it`).toBeGreaterThan(0);
      expect(PLACES.filter((p) => has(p.x, p.y) === 0).length, `${name}: bodies that stand off it`).toBeGreaterThan(0);
    }
  });

  it.each(Object.keys(MARKS))('%s stands as built under a held pack: the same parts, and the ice after them', (name) => {
    const alone = laid(MARKS[name]!);
    const rec = recorder();
    hazard(MARKS[name]!, rec.sink);
    const before = rec.parts.length;
    ice(rec.sink);
    expect(rec.parts.length).toBeGreaterThan(before);
    expect(rec.parts.slice(0, before)).toEqual(alone);
  });

  it.each(Object.keys(MARKS))('%s between the bodies of the free pack is still seen when the pack is held, and is not as visible', (name) => {
    const inMark = reader(laid(MARKS[name]!));
    const rec = recorder();
    ice(rec.sink);
    const under = cover(rec.parts);
    const dx = PACK.apart * R;
    const dy = PACK.rows * R;
    const hx = (PACK.across / 2) * dx;
    const hy = (PACK.bodies / PACK.across / 2) * dy;
    let between = 0;
    let clear = 0;
    let veiled = 0;
    let hidden = 0;
    for (let y = -hy; y <= hy; y += STEP) {
      for (let x = -hx; x <= hx; x += STEP) {
        if (inMark(x, y) === 0) continue;
        if (PLACES.some((p) => Math.hypot(x - p.x, y - p.y) <= R)) continue;
        between++;
        const c = under(x, y);
        if (c === 0) clear++;
        else if (c < SOLID) veiled++;
        else hidden++;
      }
    }
    expect(between, 'places of the mark between the free bodies').toBeGreaterThan(0);
    // still seen: as built where no ice lies, and more of it seen than hidden
    expect(clear, 'of them under no ice').toBeGreaterThan(0);
    expect(clear + veiled, 'of them seen, against those under solid ice').toBeGreaterThan(hidden);
    // not as visible: the ice lies on floor its free body left bare
    expect(veiled + hidden, 'of them under ice').toBeGreaterThan(0);
  });
});

describe('a mark is never dimmed under a field effect (BUILD-56 point 4)', () => {
  const SHAPES: Record<string, WorldItem> = {
    ...MARKS,
    'a disk in its tell': item('hazard', { look: 'circle.Hit', form: 'tell', t: 0.5, size: RING.rOuter }),
    'a cone in its strike': item('hazard', { look: 'sector.Graze', form: 'live', t: 0.5, size: RING.rOuter, angle: 0.5, arc: 0.6 }),
  };

  it.each(Object.keys(SHAPES))('%s is laid part for part the same whatever the sink says of a place, and never asks', (name) => {
    const plain = laid(SHAPES[name]!);
    expect(plain.length).toBeGreaterThan(0);
    for (const answer of [true, false]) {
      const inMark = vi.fn(() => answer);
      expect(laid(SHAPES[name]!, { inMark }), `inMark answers ${answer}`).toEqual(plain);
      expect(inMark).not.toHaveBeenCalled();
    }
  });

  it('a warning that hurts nobody is laid the same too', () => {
    const mark = item('warning', { look: 'ring.neutral', form: 'tell', t: 0.5, size: RING.rOuter, size2: RING.rInner });
    const lay = (more: Partial<WorldSink>): Part[] => { const rec = recorder(); warning(mark, { ...rec.sink, ...more }); return rec.parts; };
    const plain = lay({});
    expect(plain.length).toBeGreaterThan(0);
    const inMark = vi.fn(() => true);
    expect(lay({ inMark })).toEqual(plain);
    expect(inMark).not.toHaveBeenCalled();
  });

  it('no line of the marks\' painter names the sink\'s `inMark` or the plan\'s `effect_in_mark_alpha`', () => {
    const folder = join(__dirname, '../../../src/world/marks');
    const files = readdirSync(folder).filter((f) => f.endsWith('.ts'));
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      const text = readFileSync(join(folder, f), 'utf8');
      expect(text.includes('inMark'), `${f} names inMark`).toBe(false);
      expect(text.includes('effect_in_mark_alpha'), `${f} names effect_in_mark_alpha`).toBe(false);
    }
  });
});
