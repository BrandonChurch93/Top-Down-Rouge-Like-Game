// The Cross Swoop's two lanes stop at the ring wall (MARKS 22; the lead's ruling of Dec 4, 2026, 8:53 AM MT:
// "MARKS 22's sheet: a ring wall, a map wall, and one row more on the upright phone where the Cross Swoop's
// second lane stands"). The lanes are the rules' own: the Skylord's role in its test fixture
// (tests/sim/boss/role-helpers.ts, roleFixture: the stronger form in a locked ring), run to the Cross Swoop's
// first tell as tests/sim/boss/skylord.test.ts runs it, and listed by the scene's own model
// (src/scenes/level/model.ts). Game-plan/ENEMIES-bosses.md l.465: both lanes lock at the first moment, the
// second a preview. Each lane ends at the ring wall, so its paint, grown by the outset, passes the wall's face.
// What cuts it is said by the dev page's stand-in for the scene's filling (src/world/marks/dev/cut-of.ts):
// the scene fills `paintCut` in the game, and until it does this file holds the stand-in the sheet is made
// with, not the game.
// Written after the painter's code (tests/world/marks/paint-cut.test.ts was its red): not red first.
//
// THE SHEET'S STATE. Run with MARKS_CUT_DUMP=<file>, the first test also writes the state it stands on as
// JSON, for the dev page of the cut (src/world/marks/dev/cut.ts) to draw. Without the word nothing is written.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintCutOf } from '../../../src/world/marks/dev/cut-of';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { hazard } from '../../../src/world/marks/paint';
import { STRIP } from '../../../src/world/marks/numbers';
import { hazardById, rideTo, roleFixture, ticks, until, untilPhase } from '../../sim/boss/role-helpers';
import { reader, recorder, type Part } from './raster';
import { RIDE_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const n = paintNumbers();
const w = widths(n, 0, true, 0);
// The test's own lengths, in L: how close the places asked are, how far a round cut may lie off its circle
// (the painter's word, numbers.ts, STRIP.rimOff) and how near the face a place is not asked.
const STEP = 0.05;
const SEAM = w.pale * STRIP.rimOff + 0.004;
const OFF_X = 0.0131;
const OFF_Y = 0.0277;

/** The fixture at the Cross Swoop's first tell, the rider off the middle (skylord.test.ts, `cross`). */
function cross() {
  const f = roleFixture(skylord, 'Skylord', true);
  const own = () => skylordOwn(f.fight);
  until(f, () => own().step === 3 && own().phase === 'perch', 'the second Swoop\'s perch');
  const ring = f.fight.ring!;
  rideTo(f, { x: ring.x + ring.r / 5, y: ring.y - ring.r / 3 });
  untilPhase(f, 'tell', 'cross');
  return { f, ring, first: hazardById(f, own().hazard), second: hazardById(f, own().preview) };
}

/** The scene's items of the two lanes at the state's tick. */
function lanes(state: Parameters<SceneModel['tick']>[0], ids: readonly number[]): WorldItem[] {
  const model = new SceneModel();
  model.tick(state, []);
  // A copy: the scene's items are its own, used again at the next picture.
  // Less the mark's listing once more as its EDGES over the weapons' shapes (the scene's flip of
  // MARK_EDGES_LISTED, src/scenes/level/kinds.ts, DrawItem.edges; the lead's order of Dec 6, 2026, 10:03 PM
  // MT): this test reads how the mark is listed ON THE GROUND; its edges are held by edges.test.ts.
  const list = model.list(state, 0).filter((it) => it.kind === 'hazard' && ids.includes(it.id) && it.edges !== true).map((it) => structuredClone(it) as WorldItem);
  expect(list.map((it) => it.id).sort()).toEqual([...ids].sort());
  return list;
}

function paint(it: WorldItem): Part[] {
  const r = recorder(0, 0);
  hazard(it, r.sink);
  return r.parts;
}

function byPaint(parts: readonly Part[]): Map<string, Part[]> {
  const out = new Map<string, Part[]>();
  for (const p of parts) {
    const key = `${p.colour.toString(16)} at ${p.alpha}`;
    const list = out.get(key);
    if (list) list.push(p); else out.set(key, [p]);
  }
  return out;
}

/** Holds one lane cut at the ring's face: nothing past it, the whole mark's own before it. Gives how many places the cut took. */
function held(it: WorldItem, ring: { x: number; y: number; r: number }, cut: NonNullable<WorldItem['paintCut']>): number {
  // THE WHOLE MARK is the item bared of the word: since the scene hands the ring itself on such a lane
  // (the scene builder's e0eec44b, Dec 6, 2026, 12:02 PM MT: `paintCut = { ring }` on the first listing of
  // a mark that passes a locked ring's face), the item as listed is the cut one already, and painted as
  // "the whole mark" it took no place at all (RED on the joined head, Dec 6, 2026, 12:04 PM MT: 3 failed,
  // "expected 0 to be greater than 0"). Where the scene hands a word of its own it is the rules' ring.
  const { paintCut: own, ...bare } = it;
  if (own !== undefined) expect(own.ring, `lane ${it.id}: the scene's own word`).toEqual(cut.ring);
  const before = byPaint(paint(bare as WorldItem));
  const after = byPaint(paint({ ...bare, paintCut: cut } as WorldItem));
  const reach = Math.hypot(it.x2 - it.x, it.y2 - it.y) + it.size + n.outsetL + STEP;
  const faults: string[] = [];
  let taken = 0;
  for (const key of new Set([...before.keys(), ...after.keys()])) {
    const a = reader(before.get(key) ?? []);
    const b = reader(after.get(key) ?? []);
    const full = (before.get(key) ?? after.get(key))![0]!.alpha >= 1;
    for (let y = it.y - reach + OFF_Y; y <= it.y + reach; y += STEP) {
      for (let x = it.x - reach + OFF_X; x <= it.x + reach; x += STEP) {
        const d = Math.hypot(x - ring.x, y - ring.y) - ring.r;
        if (Math.abs(d) <= SEAM) continue;
        const ca = a(x, y);
        const cb = b(x, y);
        if (d > 0) {
          if (ca > 0) taken++;
          if (cb > 0) faults.push(`${key} at ${x.toFixed(3)}, ${y.toFixed(3)}: painted past the ring wall's face`);
        } else if (full ? ca > 0 !== cb > 0 : ca !== cb) faults.push(`${key} at ${x.toFixed(3)}, ${y.toFixed(3)}: ${ca} of the whole mark, ${cb} of the cut one`);
      }
    }
  }
  expect(faults.slice(0, 5)).toEqual([]);
  return taken;
}

describe('the Cross Swoop\'s two lanes stop at the ring wall (MARKS 22)', () => {
  it('at the first moment: both lanes are listed, the stand-in hands each the ring wall\'s face, and no paint lies past it', () => {
    const { f, ring, first, second } = cross();
    expect(first.attack).toBe('Cross Swoop');
    expect(second.mark?.preview).toBe(true);
    const dump = process.env['MARKS_CUT_DUMP'];
    if (dump) {
      mkdirSync(dirname(dump), { recursive: true });
      writeFileSync(dump, JSON.stringify({ state: f.state, first: first.id, second: second.id }));
    }
    for (const it of lanes(f.state, [first.id, second.id])) {
      const cut = paintCutOf(f.state, it);
      expect(cut?.ring, `lane ${it.id}`).toEqual({ x: ring.x, y: ring.y, r: ring.r });
      expect(cut?.boxes, `lane ${it.id}`).toBeUndefined();
      // The whole mark does paint past the face: the fault this rev ends.
      expect(held(it, ring, cut!), `lane ${it.id}`).toBeGreaterThan(0);
    }
  });

  it('half way through the first lane\'s tell: the same', () => {
    const { f, ring, first, second } = cross();
    ticks(f, Math.floor((first.liveAt - f.state.clock.tick) / 2));
    for (const it of lanes(f.state, [first.id, second.id])) {
      const cut = paintCutOf(f.state, it);
      expect(cut?.ring, `lane ${it.id}`).toEqual({ x: ring.x, y: ring.y, r: ring.r });
      expect(held(it, ring, cut!), `lane ${it.id}`).toBeGreaterThan(0);
    }
  });

  it('once the second lane fills (the first dive over): the same of the second lane', () => {
    const { f, ring, second } = cross();
    until(f, () => f.state.clock.tick >= second.tellAt! + Math.floor((second.liveAt - second.tellAt!) / 2), 'the second lane\'s tell half run');
    const [it] = lanes(f.state, [second.id]);
    const cut = paintCutOf(f.state, it!);
    expect(cut?.ring).toEqual({ x: ring.x, y: ring.y, r: ring.r });
    expect(held(it!, ring, cut!)).toBeGreaterThan(0);
  });
});
