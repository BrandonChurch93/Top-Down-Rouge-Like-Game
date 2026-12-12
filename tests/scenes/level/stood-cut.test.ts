// NO LINE WHERE A RAISED SOLID STANDS (the lead's ruling of Dec 5, 2026, 7:43 AM MT: "the flip rides T48 ONLY
// TOGETHER WITH its cure, no line where a raised solid stands, red first, in the same hand-in";
// src/scenes/level/stood-cut.ts). The line of a danger mark (kit/addenda/029-the-pale-line-of-a-danger-mark.md)
// is listed after the bodies and the solids that stand among them, and is laid less what those solids laid
// at full strength.
//
// Everything is read back from the DRAWN picture (the view's own nodes after `draw`), never from what was
// handed in: where a solid stands whole is where a node of the solid at full strength holds the place, and
// where the line lies is where the picture with the line holds one node more than the same picture without.
// No number of the game is typed: every length is a solid's own size, a setting, or a count of the test's own.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, Solid, State } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { settingNumbers } from '../../../src/data/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { BARRIER, SOLID_CLASSES, STANDING_SOLIDS, blankItem } from '../../../src/scenes/level/kinds';
import type { ItemKind } from '../../../src/scenes/level/kinds';
import { COLOUR, LINE_SHARE } from '../../../src/scenes/level/standin-style';
import { ROUND_SIDES, StoodPictures, standsWhole, stoodSides } from '../../../src/scenes/level/stood-cut';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, recorder, windowPx } from './run';

/** This file's own time limit, in milliseconds: it builds the scene's view. */
const TEST_MS = 60_000;

type ViewModule = typeof import('../../../src/scenes/level/view');
type Pixi = typeof import('pixi.js');
let viewModule: ViewModule;
let pixi: Pixi;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  viewModule = await import('../../../src/scenes/level/view');
}, TEST_MS);

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, look: string, painter: WorldPainter): void {
  register(kind, look, ANY, painter);
  lines.push([kind, look, ANY]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
  viewModule.setFrameSource(null);
});

/** The test's own sheet and the frame in it, in pixels, a trimmed frame: no number of the game. */
const SHEET = { w: 256, h: 256 };
const WHOLE = { w: 120, h: 160 };
const TRIM = { x: 12, y: 24, w: 90, h: 130 };
const FRAME = 'test/solid';
const WHITE = 0xffffff;
/** The test's own picture of a solid: this many of its radius wide and high over its foot; and its faint one under it, this many wide. */
const WIDE = 3;
const HIGH = 5;
const FAINT_WIDE = 8;
/** How many places the test asks along a line, and how many lines it lays across a solid: counts of the test's own. */
const PLACES = 600;
const ROWS = 7;

interface Place { x: number; y: number }

/**
 * The rows of the start view the data allows (row O3289: this file was red at one row that was not the merged one,
 * and green at the others): every bed of the first two clauses is ridden at each.
 */
const START_ROWS = settingNumbers('field_zoom_start_choices');

/**
 * THE HAIR (row O3289; the lead's sc84 of Dec 12, 2026, 12:29 AM MT: "the hair you allow stays far under a pixel,
 * so that a gap a player could see still reads against"): the share of ONE PIXEL of the picture by which a place
 * is asked again, either side along the line. The line is laid in pieces (src/scenes/level/stood-cut.ts: a ring
 * near a standing solid is laid in pieces), and a place that lies exactly on the joint of two pieces is held by
 * neither, as `holds` reads a node: MEASURED at the start view 0.83, the stand-in's long solid, place 75 of the
 * ring's (its turn a whole eighth of the round): 1 of 2001 places along 0.0097 L lacked the line, the line stood
 * at both sides a 1e-12 of a radian away, a pixel was 0.0104 L. A joint has no width; a gap two hairs wide about a
 * place still reads against. A count of the test's own and no number of the game. To undo: `beside` left out of
 * a call of `drawn`, and the place reads as it did.
 */
const HAIR_OF_PIXEL = 1 / 256;
/** A place's two neighbours along its line, a hair away each: what a clause gives `drawn`. */
type Beside = (p: Place, i: number, hair: number) => Place[];

/** Whether a node of the picture holds a place of the ground (the box's own frame, in L). */
function holds(node: Container, p: Place): boolean {
  node.updateLocalTransform();
  const q = node.localTransform.applyInverse(p);
  return (node as unknown as { containsPoint(at: Place): boolean }).containsPoint(q);
}

/** The nodes the picture shows: the children of the scene's box that are seen. */
function shown(scene: { root: Container }): Container[] {
  return ((scene.root.children[0] as Container).children as Container[]).filter((c) => c.visible && c.alpha > 0);
}

/** How many shapes of the picture hold a place. */
const shapesAt = (nodes: Container[], p: Place): number => nodes.reduce((n, c) => n + (c instanceof pixi.Graphics && holds(c, p) ? 1 : 0), 0);

/** The place and its four neighbours a slack away. */
const about = (p: Place, slack: number): Place[] => [p, { x: p.x - slack, y: p.y }, { x: p.x + slack, y: p.y }, { x: p.x, y: p.y - slack }, { x: p.x, y: p.y + slack }];

function mark(state: State, x: number, y: number, r: number): Hazard {
  const tick = state.clock.tick;
  return addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a test mark', class: 'Hit', phase: 'tell',
    shape: { kind: 'circle', x, y, r }, liveAt: tick + 1, endAt: tick + 2, once: false, raw: r, own: {},
  });
}

/** The demo scene with no mark but the test's, and the solid of a class. */
function bed(name: (typeof PHASE_1_WINDOWS)[number], cls: string, row: number): { dev: ReturnType<typeof demoScene>; so: Solid; r: number } {
  const dev = demoScene(aspectOf(name), undefined, row);
  dev.state.hazards.length = 0;
  const so = dev.state.field.solids!.find((s) => s.class === cls)!;
  return { dev, so, r: so.shape.r };
}

/** Draws the state with the line off and with it on, and says of each place how many shapes the line added there, and the picture with the line. */
function drawn(name: (typeof PHASE_1_WINDOWS)[number], dev: ReturnType<typeof demoScene>, places: Place[], beside?: Beside): { added: number[]; hairs: number[][]; nodes: Container[]; pixel: number; scene: InstanceType<ViewModule['LevelView']> } {
  const px = windowPx(name);
  const scene = new viewModule.LevelView();
  scene.resize(px.width, px.height);
  scene.markLine = false;
  scene.tick(dev.state, dev.events);
  scene.draw(dev.state, 1);
  const off = places.map((p) => shapesAt(shown(scene), p));
  // The two places a hair either side of each, in the same two pictures (none where a clause gives no `beside`).
  const hair = scene.pixelL() * HAIR_OF_PIXEL;
  const sides = places.map((p, i) => (beside ? beside(p, i, hair) : []));
  const without = shown(scene);
  const offSides = sides.map((ps) => ps.map((p) => shapesAt(without, p)));
  scene.markLine = true;
  scene.draw(dev.state, 1);
  const nodes = shown(scene);
  const on = places.map((p) => shapesAt(nodes, p));
  const hairs = sides.map((ps, i) => ps.map((p, k) => shapesAt(nodes, p) - offSides[i]![k]!));
  return { added: on.map((n, i) => n - off[i]!), hairs, nodes, pixel: scene.pixelL(), scene };
}

/** The test's own frame, a trimmed one, and the painter of a solid that lays it: a faint one on the ground, and the one that stands. */
function paintedSolids(): { source: InstanceType<Pixi['TextureSource']> } {
  const source = new pixi.TextureSource({ width: SHEET.w, height: SHEET.h });
  const texture = new pixi.Texture({
    source,
    frame: new pixi.Rectangle(0, 0, TRIM.w, TRIM.h),
    orig: new pixi.Rectangle(0, 0, WHOLE.w, WHOLE.h),
    trim: new pixi.Rectangle(TRIM.x, TRIM.y, TRIM.w, TRIM.h),
  });
  viewModule.setFrameSource((frame) => (frame === FRAME ? texture : null));
  for (const cls of SOLID_CLASSES) {
    paint('solid', cls, (item, sink) => {
      const r = item.size;
      // A long one's picture is turned along its spine, as a wall's is.
      const rot = item.x2 !== 0 || item.y2 !== 0 ? Math.atan2(item.y2, item.x2) : 0;
      sink.picture(FRAME, item.x, item.y, FAINT_WIDE * r, r, rot, WHITE, 1 / 2, 1 / 2, 1 / 2);
      sink.picture(FRAME, item.x, item.y, WIDE * r, HIGH * r, rot, WHITE, 1, 1 / 2, 1);
    });
  }
  return { source };
}

/**
 * What the test holds of a picture: no line deep in a whole part of a solid, the line everywhere clear of one.
 * `hairs`: of each place, how many shapes the line added a hair either side of it along the line (drawn). A clear
 * place with no line at it and the line at BOTH hairs lies on a joint of two pieces of the line (HAIR_OF_PIXEL):
 * counted, and not held against. With the line gone at either hair, or with no hairs given, it reads against.
 */
function judge(places: Place[], added: number[], hairs: number[][], whole: (p: Place) => boolean, faint: (p: Place) => boolean, slack: number, label: string): { deep: number; clear: number; overFaint: number; joints: number } {
  const out = { deep: 0, clear: 0, overFaint: 0, joints: 0 };
  places.forEach((p, i) => {
    const near = about(p, slack).map(whole);
    if (near.every((w) => w)) {
      out.deep++;
      expect(added[i], `${label}: a line at (${p.x}, ${p.y}), where a solid stands whole`).toBe(0);
    } else if (near.every((w) => !w)) {
      out.clear++;
      const sides = hairs[i] ?? [];
      if (added[i] === 0 && sides.length > 1 && sides.every((n) => n > 0)) out.joints++;
      else expect(added[i], `${label}: no line at (${p.x}, ${p.y}), clear of every whole part of a solid`).toBeGreaterThan(0);
      if (faint(p)) out.overFaint++;
    }
  });
  return out;
}

/** What each picture held, for the one who reads the run (STOOD_COUNTS=1 prints it). */
const counts: string[] = [];
afterAll(() => {
  if (process.env.STOOD_COUNTS) console.log(counts.join('\n'));
});

describe('no line of a danger mark where a raised solid stands (the lead, Dec 5, 2026, 7:43 AM MT)', () => {
  it('lays a painter\'s line less every picture a standing solid laid at full strength, turned or not, in every window of Phase 1; over a fainter picture the line stays', () => {
    expect(START_ROWS.length, 'the rows of the start view').toBeGreaterThan(0);
    for (const row of START_ROWS) for (const name of PHASE_1_WINDOWS) {
      for (const cls of ['small', 'long'] as const) {
        const label = `${name}, ${cls}, start view ${row}`;
        const { dev, so, r } = bed(name, cls, row);
        const { source } = paintedSolids();
        // A mark under the whole picture of the solid, and a painter of its line: straight lines across the picture.
        const sx = so.shape.x;
        const sy = so.shape.y;
        mark(dev.state, sx, sy, HIGH * r * 2);
        const long = FAINT_WIDE * r * 2;
        const thin = r / ROWS;
        // From the solid's foot to its top: the lowest lies in the foot, which is never thinned where the solid gives way to the mark.
        const rows = Array.from({ length: ROWS }, (_, k) => sy - (HIGH * r * (k + 1 / 2)) / ROWS);
        paint('hazard', ANY, (item, sink) => {
          if (item.line !== true) return;
          for (const y of rows) sink.add('box', sx, y, long, thin, 0, WHITE, 1);
        });
        const places: Place[] = [];
        for (const y of rows) for (let i = 0; i < PLACES; i++) places.push({ x: sx - long / 2 + (long * (i + 1 / 2)) / PLACES, y });
        const got = drawn(name, dev, places, (p, _i, hair) => [{ x: p.x - hair, y: p.y }, { x: p.x + hair, y: p.y }]);
        const pics = got.nodes.filter((c) => c instanceof pixi.Sprite && (c as InstanceType<Pixi['Sprite']>).texture.source === source);
        const whole = (p: Place): boolean => pics.some((c) => c.alpha >= 1 && holds(c, p));
        const faint = (p: Place): boolean => pics.some((c) => c.alpha < 1 && holds(c, p));
        const seen = judge(places, got.added, got.hairs, whole, faint, got.pixel, label);
        // The picture held all three: a line that would have crossed a whole part, a line clear of it, and a line over a fainter part.
        expect(seen.deep, label).toBeGreaterThan(0);
        expect(seen.clear, label).toBeGreaterThan(0);
        expect(seen.overFaint, label).toBeGreaterThan(0);
        counts.push(`${label}: ${seen.deep} deep, ${seen.clear} clear, ${seen.overFaint} over a fainter part, ${seen.joints} on a joint`);
        // The cut's switch off (view.ts, lineCut; the cure's undo): the line lies over the whole part again.
        const deep = places.find((p) => about(p, got.pixel).every(whole))!;
        const cut = shapesAt(got.nodes, deep);
        expect(got.scene.lineCut, label).toBe(true);
        got.scene.lineCut = false;
        got.scene.draw(dev.state, 1);
        expect(shapesAt(shown(got.scene), deep), `${label}: the switch off`).toBeGreaterThan(cut);
        got.scene.destroy();
        for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
      }
    }
  }, TEST_MS);

  it('lays the stand-in\'s line of a round mark less a painted solid, and less a stand-in\'s solid, round and long', () => {
    const name = PHASE_1_WINDOWS[0];
    for (const row of START_ROWS) for (const painted of [true, false]) {
      for (const cls of ['small', 'long'] as const) {
        const label = `${painted ? 'painted' : 'stand-in'}, ${cls}, start view ${row}`;
        const { dev, so, r } = bed(name, cls, row);
        const source = painted ? paintedSolids().source : null;
        // A round mark whose rim runs through the solid: up through its picture where it is painted, through its foot where it is not.
        const reach = HIGH * r;
        const at = { x: so.shape.x - reach, y: so.shape.y - (painted ? reach / 2 : 0) };
        mark(dev.state, at.x, at.y, reach);
        // The middle of the stand-in's line: the ring's own line where the screen's floor is no wider, and inside a wider one.
        const rho = reach * (1 - LINE_SHARE.edgeThin / 2);
        const onRing = (turn: number): Place => ({ x: at.x + rho * Math.cos(turn), y: at.y + rho * Math.sin(turn) });
        const turnOf = (i: number): number => (i * 2 * Math.PI) / PLACES;
        const places: Place[] = Array.from({ length: PLACES }, (_, i) => onRing(turnOf(i)));
        // A hair either side ALONG THE RING: the hair's length as a turn about the mark.
        const got = drawn(name, dev, places, (_p, i, hair) => [onRing(turnOf(i) - hair / rho), onRing(turnOf(i) + hair / rho)]);
        const stone: number[] = [COLOUR.solidRim, COLOUR.solid, COLOUR.solidTop];
        const parts = painted
          ? got.nodes.filter((c) => c instanceof pixi.Sprite && (c as InstanceType<Pixi['Sprite']>).texture.source === source)
          : got.nodes.filter((c) => c instanceof pixi.Graphics && stone.includes(c.tint));
        const whole = (p: Place): boolean => parts.some((c) => c.alpha >= 1 && holds(c, p));
        const faint = (p: Place): boolean => parts.some((c) => c.alpha < 1 && holds(c, p));
        // A round shape is cut by straight sides laid about it: never inside it, and no farther out than this.
        const slack = got.pixel + (painted ? 0 : r * (1 / Math.cos(Math.PI / ROUND_SIDES) - 1));
        const seen = judge(places, got.added, got.hairs, whole, faint, slack, label);
        expect(seen.deep, label).toBeGreaterThan(0);
        expect(seen.clear, label).toBeGreaterThan(0);
        counts.push(`${label}: ${seen.deep} deep, ${seen.clear} clear, ${seen.overFaint} over a fainter part, ${seen.joints} on a joint`);
        got.scene.destroy();
        for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
      }
    }
  }, TEST_MS);

  it('notes what stands and nothing else: a class that stands and a raised solid, not one being cleared, not one that is gone, not a wall of the map; a fainter part and a light are not kept', () => {
    const solid = (look: string) => Object.assign(blankItem(), { kind: 'solid' as const, look });
    for (const cls of STANDING_SOLIDS) expect(standsWhole(solid(cls)), cls).toBe(true);
    expect(standsWhole(solid(BARRIER))).toBe(true);
    const tick = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state.clock.tick;
    expect(standsWhole(Object.assign(solid(STANDING_SOLIDS[0]!), { clearedAt: tick }))).toBe(false);
    expect(standsWhole(Object.assign(solid(BARRIER), { brokenAt: tick }))).toBe(false);
    for (const dev of [demoScene(aspectOf(PHASE_1_WINDOWS[0]))]) {
      // Every solid of the field that is no standing class (a wall of the map, a gate) is not noted.
      for (const so of dev.state.field.solids ?? []) expect(standsWhole(solid(so.class)), so.class).toBe((STANDING_SOLIDS as readonly string[]).includes(so.class));
    }
    expect(standsWhole(Object.assign(blankItem(), { kind: 'enemy' as const, look: STANDING_SOLIDS[0]! }))).toBe(false);

    const stood = new StoodPictures();
    const r = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state.field.solids![0]!.shape.r;
    const rec = recorder();
    // No solid has laid: the sink itself.
    expect(stood.lineSink(rec.sink)).toBe(rec.sink);
    stood.begin();
    stood.picture(0, 0, -r, -r, r, r, 0, 1 / 2);
    stood.shape('disc', 0, 0, r, r, 0, 1 / 2);
    stood.shape('tri', 0, 0, r, r, 0, 1);
    expect(stood.rows).toBe(0);
    stood.picture(0, 0, -r, -r, r, r, 0, 1);
    stood.shape('disc', 0, 0, r, r, 0, 1);
    // A part of the same item that lies inside one of its own, at the same middle, is not kept twice.
    stood.shape('disc', 0, 0, r / 2, r / 2, 0, 1);
    expect(stood.rows).toBe(2);
    expect({ ...stood.stoodAt(0) }).toEqual({ x: 0, y: 0, ux: 1, uy: 0, half: r, wide: r, round: false });
    expect({ ...stood.stoodAt(1) }).toEqual({ x: 0, y: 0, ux: 1, uy: 0, half: r, wide: r, round: true });
    // The sides about a round: every place of the round lies inside all of them, and each lies on the round.
    const sides = stoodSides(stood.stoodAt(1));
    expect(sides.length).toBe(ROUND_SIDES);
    for (const [nx, ny, c] of sides) {
      expect(Math.hypot(nx, ny)).toBeCloseTo(1, 12);
      expect(c).toBeCloseTo(r, 12);
    }
    // The same rows, the same sink: the same cut sink again, and it reads the sink's own facts through.
    const cut = stood.lineSink(rec.sink);
    expect(cut).not.toBe(rec.sink);
    expect(stood.lineSink(rec.sink)).toBe(cut);
    // A new picture with the same solids: still the same; with another, a new one.
    stood.reset();
    stood.begin();
    stood.picture(0, 0, -r, -r, r, r, 0, 1);
    stood.shape('disc', 0, 0, r, r, 0, 1);
    expect(stood.lineSink(rec.sink)).toBe(cut);
    stood.begin();
    stood.shape('box', r, r, r, r, 0, 1);
    expect(stood.lineSink(rec.sink)).not.toBe(cut);
    // A box laid whole inside what stood lays nothing; one clear of it is laid as it came.
    const inside = recorder();
    stood.lineSink(inside.sink).add('box', 0, 0, r / 2, r / 2, 0, WHITE, 1);
    expect(inside.parts).toEqual([]);
    const clear = recorder();
    const far = r * ROUND_SIDES;
    stood.lineSink(clear.sink).add('box', far, far, r, r, 0, WHITE, 1);
    expect(clear.parts.length).toBe(1);
    expect(clear.parts[0]).toMatchObject({ shape: 'box', x: far, y: far, sx: r, sy: r });
  }, TEST_MS);
});
