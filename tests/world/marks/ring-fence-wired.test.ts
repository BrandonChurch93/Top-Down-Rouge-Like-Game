// THE POWDER-BADGER'S KEGS AT THE LOCKED RING'S FENCE, IN A RIDE OF THE RULES (the lead's order of Dec 6,
// 2026, 9:58 AM MT: "THE POWDER-BADGER'S KEGS: the plan stands (ENEMIES-bosses.md l.397): a keg may land
// outside the locked ring; nothing in the rules moves; THE DRAWING is cut: the part of a mark outside a
// locked ring's fence is not drawn. A sheet before and after, red first").
//
// THE PLAN (game-plan/ENEMIES-bosses.md l.375, Bo1 Keg Lob: a Landing ring "where the rider is at the moment
// of its throw"; l.385, Bo2 Fuse Roll: a lane "ending in a Landing ring of radius 2 L"; l.397, Bo3 Powder
// Ring: "four Landing rings of radius 1.5 L centred 2.5 L from the Bombardier straight ahead, behind, left
// and right of it"): none of them asks where the ring wall stands, so a Landing ring may pass it.
//
// THE CONTRACT HAS THE WORD (src/contracts/world.ts, WorldItem.paintCut: "`ring`: the ring wall's inner FACE
// as the rules hold it ..., while a ring wall stands locked and that circle passes the face: the paint lies
// inside the face"; "that circle" is "the circle about the item's `x`, `y` whose radius is the grown mark's
// farthest reach from there"), and the marks' painter reads it (src/world/marks/wall-cut.ts; held by
// paint-cut.test.ts, "a ring wall the mark crosses"). The scene hands it on no mark today (src/scenes/level/
// model.ts: "NOT SAID ...: the ring wall's face"), so a keg at the fence is painted beyond it.
//
// THE LAW, on the Powder-Badger's own fight (the Bombardier's role in the Keep's fight of the data) by the
// role's own loop, the scene's model ticked beside it and nothing handed by hand, the rider standing by the
// fence so that kegs land across it:
//   - a guard against a green for nothing: in the ride each of the role's three cards lays a mark whose
//     circle passes the face, in its tell and in its strike, and the game's painter does lay paint beyond the
//     face on such a mark that carries no word;
//   - AT EVERY TICK such a mark stands, the scene's item of it carries `paintCut.ring`, the fight's own ring
//     (its `x`, `y`, `r`), at every part of a picture asked;
//   - AT EVERY TICK the game's painter lays on the scene's item of every mark of the boss nothing beyond the
//     face (but for a hair's breadth about it, which is not asked), and inside the face what it lays on the
//     same item with no word (but for a small share of places beside a round edge, laid in pieces by the
//     cut): the cut takes the part outside and nothing else.
//
// Written BEFORE the wiring (red first). The wiring is the scene builder's (the word on the mark's first
// listing; a boss's mark has no second one: src/scenes/level/kinds.ts, isLined); the painter's part stands.
// No picture is read. No number of the game is typed: the sizes are read off the rules' shapes, the outset
// by its name from the data.
//
// THE SHEET'S STATES. Run with MARKS_FENCE_DUMP=<dir>, the guard also rides the fight a second time and
// writes, for each card and phase, the rules' state at the middle tick a mark of it passes the face
// (<dir>/<card>-<phase>.json: `{ state, at }`, `at` the place on the face that mark crosses), for the dev page
// of the cut to draw whole and cut (dev/cut-still.mjs, a row `at:<file>`). No test reads the files.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { Hazard } from '../../../src/sim/contract/index';
import type { WorldItem } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/settings';
import { hazard } from '../../../src/world/marks/paint';
import { bombardier } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { at, rideTo, roleFixture, standing, tick } from '../../sim/boss/role-helpers';
import type { RoleFixture } from '../../sim/boss/role-helpers';
import { reader, recorder, type Part } from './raster';
import { RIDE_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

type F = RoleFixture<BombardierKit>;
type Ring = { x: number; y: number; r: number };

/** The Powder-Badger's land (src/sim/boss/bombardier-la1.ts: "the Bombardier of Borderland Keep (land 1)"). */
const LAND = 1;
/** The role's three cards as the rules name their attacks (src/sim/boss/bombardier.ts). */
const CARDS = ['Keg Lob', 'Fuse Roll', 'Powder Ring'];
/** `mark_paint_outset_L`: how far a mark's paint is grown past the rules' shape. */
const OUTSET = settingNumber('mark_paint_outset_L');
/** The test's own: the length of a point in L, the grid's step, how near the face a place is not asked (a round cut is laid with straight sides that lie off its circle by a share of the pale line's breadth: wall-cut.ts), how near two numbers are one (L). */
const POINT_L = 1 / 96;
const STEP = 0.061;
const SEAM = 0.02;
/**
 * The test's own: the share of the places asked inside the face that may differ beside a round edge of the
 * whole mark (the cut lays a round edge in pieces; paint-cut.test.ts holds the same share of the painter).
 */
const BY_A_CIRCLE = 0.002;
const EPS = 1e-9;
/** The test's own: where the rider stands, as a way from the ring's middle and a share of the ring's radius from it. */
const RIDER_WAY = Math.PI / 2;
const RIDER_OUT = 0.9;
/** The test's own: the ticks ridden at most (a limit of the test, no number of the game), and the two phases asked of each card. */
const TICKS_MOST = 20_000;
const PHASES = ['tell', 'live'] as const;
/** The parts of a picture between two ticks the list is asked at. */
const ALPHAS = [0, 0.5];

interface Seen {
  tick: number;
  rule: Hazard;
  ring: Ring;
  /** The scene's items of that hazard at each alpha, copied. */
  items: WorldItem[][];
}

function copy(it: WorldItem): WorldItem {
  const cut = it.paintCut;
  return {
    ...it,
    ...(cut ? { paintCut: { ...cut, ...(cut.ring ? { ring: { ...cut.ring } } : {}), ...(cut.boxes ? { boxes: cut.boxes.map((b) => ({ ...b })) } : {}), ...(cut.wedges ? { wedges: cut.wedges.map((w) => ({ ...w })) } : {}) } } : {}),
  } as WorldItem;
}

/** The farthest reach of a mark's grown shape from a place. */
function reach(h: Hazard, x: number, y: number): number {
  const s = h.shape;
  if (s.kind === 'circle') return Math.hypot(s.x - x, s.y - y) + s.r + OUTSET;
  if (s.kind === 'capsule') return Math.max(Math.hypot(s.x0 - x, s.y0 - y), Math.hypot(s.x1 - x, s.y1 - y)) + s.r + OUTSET;
  if (s.kind === 'box') {
    // A lane that hurts as its card's rectangle (the boss roles' row O783): its farthest corner.
    const half = Math.hypot(s.hx, s.hy);
    const nx = half > 0 ? -s.hy / half : 0;
    const ny = half > 0 ? s.hx / half : 0;
    let far = 0;
    for (const a of [-1, 1]) for (const b of [-1, 1]) far = Math.max(far, Math.hypot(s.x + a * s.hx + b * nx * s.w - x, s.y + a * s.hy + b * ny * s.w - y));
    return far + OUTSET;
  }
  throw new Error(`a mark of the Bombardier's of a shape this test does not read: ${s.kind}`);
}

/** The contract's circle about the grown mark, about the scene's item: whether it passes the face. */
function passes(it: WorldItem, h: Hazard, ring: Ring): boolean {
  return Math.hypot(it.x - ring.x, it.y - ring.y) + reach(h, it.x, it.y) > ring.r + EPS;
}

/** A card's name as a file's: small letters, a dash for a space. */
const fileOf = (card: string, phase: string): string => `${card.toLowerCase().replace(/ /g, '-')}-${phase}.json`;

/**
 * The fight ridden until each card has stood through a tell and a strike at the fence; every boss mark of
 * every tick. `dump`: the ticks whose state is written, each with its file and the mark's id.
 */
function ride(dump?: ReadonlyMap<number, { file: string; id: number }>): Seen[] {
  const f: F = roleFixture((frame) => bombardier(frame), 'Bombardier', false, LAND);
  const ring = f.fight.ring!;
  expect(ring.locked).toBe(true);
  const model = new SceneModel();
  rideTo(f, at({ x: ring.x, y: ring.y }, RIDER_WAY, ring.r * RIDER_OUT));
  model.tick(f.state, []);
  const seen: Seen[] = [];
  const done = new Set<string>();
  for (let i = 0; i < TICKS_MOST && done.size < CARDS.length * PHASES.length; i++) {
    tick(f);
    model.tick(f.state, []);
    const marks = standing(f).filter((h) => h.phase === 'tell' || h.phase === 'live');
    const wanted = dump?.get(f.state.clock.tick);
    if (wanted) {
      const s = marks.find((h) => h.id === wanted.id)!.shape as { x: number; y: number };
      const way = Math.atan2(s.y - ring.y, s.x - ring.x);
      writeFileSync(wanted.file, JSON.stringify({ state: f.state, at: at({ x: ring.x, y: ring.y }, way, ring.r) }));
    }
    if (marks.length === 0) continue;
    const lists = ALPHAS.map((alpha) => model.list(f.state, alpha).filter((it) => it.kind === 'hazard').map(copy));
    for (const h of marks) {
      const items = lists.map((list) => list.filter((it) => it.id === h.id));
      seen.push({ tick: f.state.clock.tick, rule: structuredClone(h), ring: { x: ring.x, y: ring.y, r: ring.r }, items });
      if (reach(h, ring.x, ring.y) > ring.r + EPS) done.add(`${h.attack} ${h.phase}`);
    }
  }
  return seen;
}

let ridden: Seen[] | null = null;
const theRide = (): Seen[] => (ridden ??= ride());

function paint(it: WorldItem): Part[] {
  const rec = recorder(POINT_L, 0);
  hazard(it, rec.sink);
  return rec.parts;
}

const bare = (it: WorldItem): WorldItem => {
  const { paintCut: _cut, ...rest } = it;
  void _cut;
  return rest as WorldItem;
};

/** The places of a grid over a mark's grown circle about its item, each with how far it lies beyond the face. */
function* places(it: WorldItem, h: Hazard, ring: Ring): Generator<{ x: number; y: number; beyond: number }> {
  const r = reach(h, it.x, it.y) + STEP;
  for (let y = it.y - r; y <= it.y + r; y += STEP) {
    for (let x = it.x - r; x <= it.x + r; x += STEP) yield { x, y, beyond: Math.hypot(x - ring.x, y - ring.y) - ring.r };
  }
}

describe("the Powder-Badger's kegs in a ride of the rules: no part of a mark is drawn outside the locked ring's fence", () => {
  it('a guard against a green for nothing: each of the three cards lays a mark that passes the face, in its tell and in its strike, and the painter lays paint beyond the face on such a mark with no word', () => {
    const seen = theRide();
    const dir = process.env['MARKS_FENCE_DUMP'];
    const dump = new Map<number, { file: string; id: number }>();
    for (const card of CARDS) {
      for (const phase of PHASES) {
        const over = seen.filter((s) => s.rule.attack === card && s.rule.phase === phase && reach(s.rule, s.ring.x, s.ring.y) > s.ring.r + EPS);
        expect(over.length, `${card}, ${phase}: ticks a mark of it passes the face`).toBeGreaterThan(0);
        // The mark of the card that passes the face farthest, at the middle tick it stands in the phase.
        const far = over.reduce((a, b) => (reach(b.rule, b.ring.x, b.ring.y) > reach(a.rule, a.ring.x, a.ring.y) ? b : a)).rule.id;
        const ofIt = over.filter((o) => o.rule.id === far);
        const s = ofIt[Math.floor(ofIt.length / PHASES.length)]!;
        if (dir) dump.set(s.tick, { file: join(dir, fileOf(card, phase)), id: far });
        const it = s.items[0]![0]!;
        expect(it, `${card}, ${phase}: the scene's item`).toBeDefined();
        const laid = reader(paint(bare(it)));
        let beyond = 0;
        for (const p of places(it, s.rule, s.ring)) if (p.beyond > SEAM && laid(p.x, p.y) > 0) beyond++;
        expect(beyond, `${card}, ${phase}: places painted beyond the face on the mark with no word`).toBeGreaterThan(0);
      }
    }
    if (dir) {
      mkdirSync(dir, { recursive: true });
      expect(dump.size).toBe(CARDS.length * PHASES.length);
      ride(dump);
    }
  });

  it("at every tick a boss's mark passes the face the scene's item of it carries `paintCut.ring`, the fight's own ring", () => {
    const seen = theRide();
    const faults: string[] = [];
    let asked = 0;
    for (const s of seen) {
      for (const [k, items] of s.items.entries()) {
        for (const it of items) {
          if (!passes(it, s.rule, s.ring)) continue;
          asked++;
          const ring = it.paintCut?.ring;
          if (!ring) faults.push(`tick ${s.tick}, ${s.rule.attack} ${s.rule.phase}, the picture at ${ALPHAS[k]}: no paintCut.ring`);
          else if (Math.abs(ring.x - s.ring.x) > EPS || Math.abs(ring.y - s.ring.y) > EPS || Math.abs(ring.r - s.ring.r) > EPS) {
            faults.push(`tick ${s.tick}, ${s.rule.attack} ${s.rule.phase}, the picture at ${ALPHAS[k]}: paintCut.ring ${ring.x}, ${ring.y}, ${ring.r} is not the fight's ${s.ring.x}, ${s.ring.y}, ${s.ring.r}`);
          }
        }
      }
    }
    expect(asked).toBeGreaterThan(0);
    expect({ faults: faults.length, first: faults.slice(0, 3) }).toEqual({ faults: 0, first: [] });
  });

  it("at every tick the painter lays on the scene's item of every mark of the boss nothing beyond the face, and inside the face what it lays on the item with no word", () => {
    const seen = theRide();
    const faults: string[] = [];
    let asked = 0;
    let insideAsked = 0;
    let others = 0;
    for (const s of seen) {
      for (const [k, items] of s.items.entries()) {
        for (const it of items) {
          const cut = reader(paint(it));
          const whole = reader(paint(bare(it)));
          let beyond = 0;
          let other = 0;
          for (const p of places(it, s.rule, s.ring)) {
            if (Math.abs(p.beyond) <= SEAM) continue;
            asked++;
            if (p.beyond > 0) {
              if (cut(p.x, p.y) > 0) beyond++;
            } else {
              insideAsked++;
              if (cut(p.x, p.y) > 0 !== whole(p.x, p.y) > 0) other++;
            }
          }
          if (beyond > 0) faults.push(`tick ${s.tick}, ${s.rule.attack} ${s.rule.phase}, the picture at ${ALPHAS[k]}: ${beyond} places painted beyond the face`);
          others += other;
        }
      }
    }
    expect(asked).toBeGreaterThan(0);
    expect(insideAsked).toBeGreaterThan(0);
    expect({ faults: faults.length, first: faults.slice(0, 3) }).toEqual({ faults: 0, first: [] });
    // Inside the face the mark is the whole mark's, but for the share beside a round edge.
    expect(others / insideAsked).toBeLessThan(BY_A_CIRCLE);
  });
});
