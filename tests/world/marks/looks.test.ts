// The looks of the marks beside the scene's own lists (the lead's order of Dec 3, 2026, 11:02 AM MT: "a test
// that goes red when the scene's list of warning looks and yours part, with its red control"), the mark
// of a thing that will stand solid (the look `solid`: game-plan/ENEMIES-behaviours.md l.562) and the mark of
// a hazard with another effect (the look `neutral`: the lead's ruling of Dec 3, 2026, 11:34 AM MT, "your
// looks test holds the case with a red control").
// The scene's lists are read from the scene (src/scenes/level/kinds.ts); the marks' from the painter's own
// cases (src/world/marks/paint.ts, WARNING_CASES, built from the table of its cases). No look is typed here
// but the words of a red control, which are no look of anybody.
import { describe, expect, it, vi } from 'vitest';
import * as contract from '../../../src/sim/contract/types';
import * as kinds from '../../../src/scenes/level/kinds';
import { HAZARD_SHAPES, RING_GOING, RING_LOOKS, WARNING_LOOKS, type ItemKind } from '../../../src/scenes/level/kinds';
import { casesOf } from '../../../src/scenes/level/table';
import { ANY } from '../../../src/world/index';
import { MARK_ROWS, cardOf, dangerPalette, painterFaults, paintNumbers, unknownLooks } from '../../../src/world/marks/index';
import { AURA, BRACKET, CUE, NEUTRAL, SOLID, SPARK, SPOT, STRIP } from '../../../src/world/marks/numbers';
import { markFamilyOf } from '../../../src/sim/contract/marks';
import { AURA_WORDS, COMING_LOOK, ENTRY_LOOK, GOING_LOOK, NEUTRAL_LOOK, NEUTRAL_WORDS, SOLID_LOOK, WARNING_CASES, hazard, warning, widths } from '../../../src/world/marks/paint';
import type { WorldItem } from '../../../src/contracts/world';
import { count, item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** What two lists do not share: the looks of the first alone and of the second alone, each in its order. */
function parted(scene: readonly string[], marks: readonly string[]): { sceneAlone: string[]; marksAlone: string[] } {
  return { sceneAlone: scene.filter((l) => !marks.includes(l)), marksAlone: marks.filter((l) => !scene.includes(l)) };
}
/** The check itself: red where the two lists part, either way. */
function agree(scene: readonly string[], marks: readonly string[]): void {
  expect(parted(scene, marks), 'the looks of the row warning: the scene\'s list and the marks\' cases').toEqual({ sceneAlone: [], marksAlone: [] });
}

/** The corners of a laid box and the middles of its sides, and its own middle. */
function rim(p: Part): [number, number][] {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  const at: [number, number][] = [];
  for (const a of [-1, -0.5, 0, 0.5, 1]) for (const b of [-1, -0.5, 0, 0.5, 1]) at.push([p.x + ((a * p.sx) / 2) * c - ((b * p.sy) / 2) * s, p.y + ((a * p.sx) / 2) * s + ((b * p.sy) / 2) * c]);
  return at;
}
/** How many pairs of the laid boxes touch: a place of the one lies in the other. */
function touching(boxes: readonly Part[]): number {
  let pairs = 0;
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      if (rim(boxes[i]!).some(([x, y]) => count([boxes[j]!], x, y) > 0) || rim(boxes[j]!).some(([x, y]) => count([boxes[i]!], x, y) > 0)) pairs++;
    }
  }
  return pairs;
}

// A base of before SCENE 29 has no word WARNING_SOLID and its list no `solid`, and one of before the scene's
// rev 5 no word WARNING_NEUTRAL and no `neutral`: the painter's cases are then those looks ahead of the
// scene's list, and only those. Where the scene has the word, or lists the look, the two lists are held equal.
const AHEAD: readonly (readonly [string, string])[] = [['WARNING_SOLID', SOLID_LOOK], ['WARNING_NEUTRAL', NEUTRAL_LOOK]];
const sceneNames = (word: string): boolean => word in kinds;
const notYet = AHEAD.filter(([word, look]) => !sceneNames(word) && !WARNING_LOOKS.includes(look));
const sceneWarnings: readonly string[] = [...WARNING_LOOKS, ...notYet.map(([, look]) => look)];

describe('the looks of the row warning: the scene\'s list and the marks\' cases are one list', () => {
  it(`the two lists hold the same looks (the scene does not name yet: ${notYet.map(([, look]) => look).join(', ') || 'none, it names every one'})`, () => {
    agree(sceneWarnings, WARNING_CASES);
    // Whatever the base, no look of the scene's list is without a case, and the scene's word for a solid's
    // mark and for a neutral's, where it has one, is the painter's.
    expect(parted(WARNING_LOOKS, WARNING_CASES).sceneAlone).toEqual([]);
    for (const [word, look] of AHEAD) {
      if (!sceneNames(word)) continue;
      expect((kinds as unknown as Record<string, unknown>)[word]).toBe(look);
      expect(WARNING_LOOKS).toContain(look);
    }
    expect(WARNING_LOOKS).toContain(ENTRY_LOOK);
    for (const shape of HAZARD_SHAPES) expect(WARNING_CASES).toContain(shape);
    expect(WARNING_CASES).toContain(NEUTRAL_LOOK);
  });

  it('RED CONTROL: the scene lists the look neutral and the marks have no case for it: the same check is red', () => {
    const withNeutral = sceneWarnings.includes(NEUTRAL_LOOK) ? sceneWarnings : [...sceneWarnings, NEUTRAL_LOOK];
    const without = WARNING_CASES.filter((l) => l !== NEUTRAL_LOOK);
    expect(() => agree(withNeutral, without)).toThrow(/the scene's list and the marks' cases/);
    expect(parted(withNeutral, without)).toEqual({ sceneAlone: [NEUTRAL_LOOK], marksAlone: [] });
    // and with the case it is green
    expect(() => agree(withNeutral, WARNING_CASES)).not.toThrow();
  });

  it('RED CONTROL: a look the scene adds that the marks have no case for turns the same check red', () => {
    expect(() => agree([...sceneWarnings, 'a look of the scene alone'], WARNING_CASES)).toThrow(/the scene's list and the marks' cases/);
    expect(parted([...sceneWarnings, 'a look of the scene alone'], WARNING_CASES)).toEqual({ sceneAlone: ['a look of the scene alone'], marksAlone: [] });
  });

  it('RED CONTROL: a case of the marks that the scene lists no more turns the same check red', () => {
    const gone = sceneWarnings.filter((l) => l !== ENTRY_LOOK);
    expect(() => agree(gone, WARNING_CASES)).toThrow(/the scene's list and the marks' cases/);
    expect(parted(gone, WARNING_CASES)).toEqual({ sceneAlone: [], marksAlone: [ENTRY_LOOK] });
    // and the check is green on what it is asked of today, so the two reds above are the control's own
    expect(() => agree(sceneWarnings, WARNING_CASES)).not.toThrow();
  });

  it('every look of the marks\' list is a case in truth: it draws, is no unknown look, and nothing is caught', () => {
    const [, , painter] = MARK_ROWS.find(([kind, look]) => kind === 'warning' && look === ANY)!;
    const caught = painterFaults().length;
    for (const look of WARNING_CASES) {
      const shapes: readonly (string | undefined)[] = look === SOLID_LOOK || look === NEUTRAL_LOOK ? HAZARD_SHAPES : [undefined];
      for (const shape of shapes) {
        const it0 = item('warning', { x: 3, y: 4, x2: 6, y2: 5, size: 2, size2: 1, angle: 0.3, arc: 0.6, t: 0.5, look, form: 'tell', ...(shape ? { shape } : {}) });
        const rec = recorder(1 / 32);
        expect(() => painter(it0, rec.sink), `${look} ${shape ?? ''}`).not.toThrow();
        expect(rec.parts.length, `${look} ${shape ?? ''} lays something`).toBeGreaterThan(0);
        if (look !== ENTRY_LOOK) expect(() => cardOf(it0), `cardOf, ${look} ${shape ?? ''}`).not.toThrow();
      }
    }
    expect(unknownLooks().filter((l) => l.startsWith('warning '))).toEqual([]);
    expect(painterFaults().slice(caught)).toEqual([]);
  });
});

describe('the looks of the row ring the marks register are looks the scene lists', () => {
  const mine = MARK_ROWS.filter(([kind]) => kind === 'ring').map(([, look]) => look);

  it('the gold cues of an elite going off and coming back, and no other; no ring of a hit on the rider', () => {
    expect(mine).toEqual([GOING_LOOK, COMING_LOOK]);
    expect(GOING_LOOK).toBe(RING_GOING);
    const coming = (kinds as unknown as Record<string, unknown>)['RING_COMING'];
    if (coming !== undefined) expect(coming).toBe(COMING_LOOK);
    // A look of the scene's own rings (pickup, gem, heal, level, chest, revive) is the effects' or the scene's stand-in.
    for (const look of mine) expect(RING_LOOKS as readonly string[]).not.toContain(look);
  });

  it('where the scene lists the row\'s looks (SCENE 29 on), every one of the marks\' is in its list', () => {
    const listed = casesOf('ring' as ItemKind);
    const isList = listed.every(([l, f]) => !l.includes('\u0000') && !f.includes('\u0000'));
    if (!isList) return;
    const looks = listed.map(([l]) => l);
    // A base whose scene lists the row's looks and has not the word RING_COMING yet (main from T32 to T33:
    // SCENE 28 alone) lists no `coming`: the marks' cue of a coming elite is then ahead of the scene's list,
    // and that look alone. Where the scene has the word, its list must hold the look.
    const missing = (list: readonly string[], hasWord: boolean): string[] => mine.filter((look) => !list.includes(look) && !(look === COMING_LOOK && !hasWord));
    expect(missing(looks, 'RING_COMING' in kinds), 'the ring looks of the marks that the scene lists not').toEqual([]);
    // RED CONTROL: a list without the going cue is red on any base; a list without the coming cue is red
    // where the scene has the word, and is the look ahead where it has not.
    const without = (look: string): string[] => looks.filter((l) => l !== look);
    expect(missing(without(GOING_LOOK), true)).toContain(GOING_LOOK);
    expect(missing(without(GOING_LOOK), false)).toEqual([GOING_LOOK]);
    expect(missing(without(COMING_LOOK), true)).toEqual(looks.includes(GOING_LOOK) ? [COMING_LOOK] : [GOING_LOOK, COMING_LOOK]);
    expect(missing(without(COMING_LOOK), false)).not.toContain(COMING_LOOK);
  });
});

// game-plan/ENEMIES-behaviours.md l.562: "0.70 s neutral broken tan bracket bounds a 1.50 L ridge across the
// locked bearing, 0.45 L thick along it ... No arrows, red fill or glow spilling outside the footprint";
// l.563 "Keep the bracket static"; LEAD-RULINGS.md l.377, LR290: no flat fill, no closed loop, no point at
// the origin, no glow; GAME-PLAN-settings.md l.120: graphite outer, off-white inner; l.138: not grown.
// The lead's ruling of Dec 3, 2026, 11:34 AM MT: a solid's pieces are tan with the cue's edge; a hazard with
// another effect wears the look `neutral`, "with nothing of the danger family (no crimson, no fill, no pulse
// of a danger)". Both are the broken rim of the footprint and are asked the same things here.
const BROKEN: readonly (readonly [string, number, string])[] = [
  [SOLID_LOOK, SOLID.tan, 'the mark of a thing that will stand solid: a broken tan bracket'],
  [NEUTRAL_LOOK, NEUTRAL.inner, 'the mark of a hazard with another effect (none: a Dead Fuse, a rally): the look neutral, nothing of the danger family'],
];
for (const [LOOK, INNER, title] of BROKEN) describe(title, () => {
  const n = paintNumbers();
  const neutral = new Set<number>([NEUTRAL.outer, INNER]);
  const dangers = new Set<number>([n.edge, ...Object.values(n.palette), ...Object.values(dangerPalette('default'))]);
  // The test's own footprints, one of each shape and a ring with its hole; they reach no picture of the game.
  const SOLIDS: Record<string, Partial<WorldItem>> = {
    capsule: { shape: 'capsule', x: -2, y: 1, x2: 1, y2: 2, size: 0.4 },
    circle: { shape: 'circle', x: 1, y: -1, size: 1.2 },
    sector: { shape: 'sector', x: 0, y: 0, size: 3, size2: 0, angle: 0.4, arc: 0.7 },
    band: { shape: 'sector', x: 0, y: 0, size: 3, size2: 1.5, angle: -2, arc: 1.1 },
    ring: { shape: 'ring', x: 2, y: 2, size: 3, size2: 2 },
  };
  const solid = (name: string, over: Partial<WorldItem> = {}): WorldItem => item('warning', { look: LOOK, form: 'tell', t: 0.4, ...SOLIDS[name], ...over });
  const paint = (it0: WorldItem, now = 0): Part[] => {
    const rec = recorder(1 / 32, now);
    const sink = { ...rec.sink, wash() { throw new Error('a mark that hurts nobody has no wash'); } };
    warning(it0, sink);
    return rec.parts;
  };
  /** Whether a place lies in the footprint an item names, with a hair of room. */
  const inFootprint = (it0: WorldItem, x: number, y: number): boolean => {
    const eps = 1e-6;
    const dx = x - it0.x;
    const dy = y - it0.y;
    const d = Math.hypot(dx, dy);
    switch (it0.shape) {
      case 'circle': return d <= it0.size + eps;
      case 'ring': return d <= it0.size + eps && d >= it0.size2 - eps;
      case 'sector': {
        let phi = Math.atan2(dy, dx) - it0.angle;
        while (phi > Math.PI) phi -= Math.PI * 2;
        while (phi < -Math.PI) phi += Math.PI * 2;
        return d <= it0.size + eps && d >= it0.size2 - eps && Math.abs(phi) <= it0.arc + eps;
      }
      default: {
        const lx = it0.x2 - it0.x;
        const ly = it0.y2 - it0.y;
        const len = Math.hypot(lx, ly);
        const u = (dx * lx + dy * ly) / len;
        const v = (-dx * ly + dy * lx) / len;
        return u >= -it0.size - eps && u <= len + it0.size + eps && Math.abs(v) <= it0.size + eps;
      }
    }
  };
  /** The corners of a laid box. */
  const corners = (p: Part): [number, number][] => {
    const c = Math.cos(p.rot);
    const s = Math.sin(p.rot);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [p.x + (a! * p.sx / 2) * c - (b! * p.sy / 2) * s, p.y + (a! * p.sx / 2) * s + (b! * p.sy / 2) * c]);
  };

  for (const name of Object.keys(SOLIDS)) {
    it(`${name}: straight pieces alone, in the cue's two colours at full strength; no wash, no danger colour, nothing of danger's shapes`, () => {
      const parts = paint(solid(name));
      expect(parts.length).toBeGreaterThan(0);
      for (const p of parts) {
        // no disc, no annulus, no sector, no edge: a bracket is lines, and a line is a box
        expect(p.shape).toBe('box');
        expect(neutral.has(p.colour)).toBe(true);
        expect(dangers.has(p.colour)).toBe(false);
        expect(p.alpha).toBe(1);
      }
      expect(parts.some((p) => p.colour === NEUTRAL.outer)).toBe(true);
      expect(parts.some((p) => p.colour === INNER)).toBe(true);
      // tan is no colour of danger, and no colour of the reserved ones
      expect(dangers.has(INNER)).toBe(false);
    });

    it(`${name}: not grown: every piece lies inside the footprint, and the pale lies inside the dark`, () => {
      const it0 = solid(name);
      const parts = paint(it0);
      const dark = parts.filter((p) => p.colour === NEUTRAL.outer);
      // A piece of an arc is a chord: its outer corners stand off the rim by less than the arc's own step allows.
      const room = name === 'capsule' ? 0 : widths(n, 1 / 32, false).dark * CUE.widthInDarks / 4;
      for (const p of parts) {
        expect(inFootprint(it0, p.x, p.y), `${name} piece at ${p.x.toFixed(3)}, ${p.y.toFixed(3)}`).toBe(true);
        if (room === 0) for (const [x, y] of corners(p)) expect(inFootprint(it0, x, y)).toBe(true);
        if (p.colour === INNER) expect(count(dark, p.x, p.y)).toBeGreaterThan(0);
      }
      // nothing is filled: the middle of the footprint is bare floor
      const mid: Record<string, [number, number]> = {
        capsule: [(it0.x + it0.x2) / 2, (it0.y + it0.y2) / 2],
        circle: [it0.x, it0.y],
        sector: [it0.x + Math.cos(it0.angle) * it0.size / 2, it0.y + Math.sin(it0.angle) * it0.size / 2],
        band: [it0.x + Math.cos(it0.angle) * (it0.size + it0.size2) / 2, it0.y + Math.sin(it0.angle) * (it0.size + it0.size2) / 2],
        ring: [it0.x + (it0.size + it0.size2) / 2 * Math.cos(1), it0.y + (it0.size + it0.size2) / 2 * Math.sin(1)],
      };
      expect(count(parts, mid[name]![0], mid[name]![1])).toBe(0);
    });

    it(`${name}: broken: its outline is never closed, there is bare floor on it between the brackets`, () => {
      const it0 = solid(name);
      const parts = paint(it0);
      const wide = widths(n, 1 / 32, false).dark * CUE.widthInDarks;
      // Walk the footprint's outline a little inside it: some of it is painted and some of it is bare.
      const walk: [number, number][] = [];
      const steps = 720;
      if (it0.shape === 'capsule') {
        const lx = it0.x2 - it0.x;
        const ly = it0.y2 - it0.y;
        const len = Math.hypot(lx, ly);
        const ux = lx / len;
        const uy = ly / len;
        const inset = Math.min(wide, it0.size * BRACKET.mostOfRoom) / 2;
        const h = len / 2 + it0.size - inset;
        const r = it0.size - inset;
        const mx = (it0.x + it0.x2) / 2;
        const my = (it0.y + it0.y2) / 2;
        for (let i = 0; i <= steps; i++) {
          const f = (i / steps) * 2 - 1;
          for (const s of [-1, 1]) {
            walk.push([mx + ux * f * h - uy * s * r, my + uy * f * h + ux * s * r]);
            walk.push([mx + ux * s * h - uy * f * r, my + uy * s * h + ux * f * r]);
          }
        }
      } else {
        const from = it0.shape === 'sector' ? it0.angle - it0.arc : 0;
        const to = it0.shape === 'sector' ? it0.angle + it0.arc : Math.PI * 2;
        const band = it0.size2 > 0 ? it0.size - it0.size2 : it0.size;
        const inset = Math.min(wide, band * BRACKET.mostOfRoom) / 2;
        for (let i = 0; i <= steps; i++) {
          const a = from + ((to - from) * i) / steps;
          walk.push([it0.x + Math.cos(a) * (it0.size - inset), it0.y + Math.sin(a) * (it0.size - inset)]);
        }
      }
      const painted = walk.filter(([x, y]) => count(parts, x, y) > 0).length;
      expect(painted).toBeGreaterThan(0);
      // more of the outline is bare than a hair: at least a fifth of it
      expect(walk.length - painted).toBeGreaterThan(walk.length / 5);
    });

    it(`${name}: steady: the same paint at every share of its tell, in its strike and at any moment`, () => {
      const first = paint(solid(name, { t: 0 }));
      for (const t of [0.3, 0.9, 1]) expect(paint(solid(name, { t }))).toEqual(first);
      expect(paint(solid(name, { form: 'live', t: 1, liveAt: 10 }), 10.5)).toEqual(first);
      expect(paint(solid(name, { form: 'fade', t: 1 }))).toEqual(first);
    });
  }

  // The lead's ruling of Dec 3, 2026, 12:16 PM MT, on the sheet of the two forms at four angles: "B goes in,
  // as your PICK 20 (gap half a line width, dash two and a half), as a case of the painter with its test and
  // red control". Asked of the look `solid` (the ridge's own) and of a neutral lane whose footprint's word
  // is the contract's `bracket` (R71).
  it('the ridge wears a bracket broken at its corners: each end whole, a gap, a dash along each long side; no two pieces touch, the long middle bare', () => {
    const it0 = solid('capsule', { x: -1, y: 0, x2: 1, y2: 0, size: 0.5, ...(LOOK === NEUTRAL_LOOK ? { mark: 'bracket' } : {}) });
    const parts = paint(it0);
    const h = 1 + 0.5;
    const wide = Math.min(widths(n, 1 / 32, false).dark * CUE.widthInDarks, 0.5 * BRACKET.mostOfRoom);
    const gap = wide * BRACKET.gap;
    const dash = wide * BRACKET.dash;
    const pale = parts.filter((p) => p.colour === INNER);
    const dark = parts.filter((p) => p.colour === NEUTRAL.outer);
    // six pieces: two backs and four dashes, each a dark box with its pale one inside
    expect(dark).toHaveLength(6);
    expect(pale).toHaveLength(6);
    for (const sx of [-1, 1]) {
      // the back: the whole end is painted, its middle and near both corners, and pale along its middle
      for (const v of [0, 0.25, -0.25, 0.5 - wide / 2, -(0.5 - wide / 2)]) expect(count(parts, sx * (h - wide / 2), v)).toBeGreaterThan(0);
      expect(count(pale, sx * (h - wide / 2), 0)).toBe(1);
      for (const sy of [-1, 1]) {
        const y = sy * (0.5 - wide / 2);
        // the gap: bare floor between the back and the dash, the corner is broken
        expect(count(parts, sx * (h - wide - gap / 2), y)).toBe(0);
        // the dash: painted for its length, pale in its middle, bare beyond it
        for (const f of [0.1, 0.5, 0.9]) expect(count(parts, sx * (h - wide - gap - dash * f), y)).toBeGreaterThan(0);
        expect(count(pale, sx * (h - wide - gap - dash / 2), y)).toBe(1);
        expect(count(parts, sx * (h - wide - gap - dash - gap / 2), y)).toBe(0);
      }
      // the bracket is open: inside it, between its dashes, bare floor
      expect(count(parts, sx * (h - wide - gap), 0)).toBe(0);
    }
    // the long sides' middles and the footprint's middle are bare: two brackets, never a closed box
    for (const sy of [-1, 1]) expect(count(parts, 0, sy * (0.5 - wide / 2))).toBe(0);
    expect(count(parts, 0, 0)).toBe(0);
    // no piece has a corner: no two pieces touch
    expect(touching(dark)).toBe(0);
    // RED CONTROL: the same paint with one dash slid along its side onto its back (MARKS 14's joined arm)
    // is caught by the same count.
    const slid = dark.map((p, i) => (i === 1 ? { ...p, x: p.x + Math.sign(p.x) * gap * 2 } : p));
    expect(Math.abs(dark[1]!.y)).toBeCloseTo(0.5 - wide / 2, 9);
    expect(touching(slid)).toBe(1);
    // no dark lies over the pale: the pale of a piece is laid after its own dark, and no other piece reaches it
    for (const p of pale) expect(count(dark, p.x, p.y)).toBe(1);
  });

  it('a ridge too short for its dashes keeps its backs and the bare middle; turned to any bearing it is the same bracket', () => {
    const more = LOOK === NEUTRAL_LOOK ? { mark: 'bracket' } : {};
    const wide = Math.min(widths(n, 1 / 32, false).dark * CUE.widthInDarks, 0.25 * BRACKET.mostOfRoom);
    // a box as long as it is thick: two backs, nothing between them
    const stub = paint(solid('capsule', { x: 0, y: 0, x2: 0.01, y2: 0, size: 0.25, ...more }));
    expect(count(stub, 0.005, 0)).toBe(0);
    expect(count(stub, 0.005 + 0.255 - wide / 2, 0)).toBeGreaterThan(0);
    expect(touching(stub.filter((p) => p.colour === NEUTRAL.outer))).toBe(0);
    for (const sy of [-1, 1]) expect(count(stub, 0.005, sy * (0.25 - wide / 2))).toBe(0);
    // the ridge of the plan's size (its own numbers are the data's; these are the test's) at four bearings
    const level = paint(solid('capsule', { x: -0.525, y: 0, x2: 0.525, y2: 0, size: 0.225, ...more }));
    for (const a of [0.3, Math.PI / 4, 1.2, Math.PI / 2]) {
      const c = Math.cos(a);
      const s = Math.sin(a);
      const turned = paint(solid('capsule', { x: -0.525 * c, y: -0.525 * s, x2: 0.525 * c, y2: 0.525 * s, size: 0.225, ...more }));
      expect(turned).toHaveLength(level.length);
      turned.forEach((p, i) => {
        const q = level[i]!;
        expect(p.x).toBeCloseTo(q.x * c - q.y * s, 9);
        expect(p.y).toBeCloseTo(q.x * s + q.y * c, 9);
        expect(p.sx).toBeCloseTo(q.sx, 9);
        expect(p.sy).toBeCloseTo(q.sy, 9);
        expect(p.colour).toBe(q.colour);
      });
      expect(touching(turned.filter((p) => p.colour === NEUTRAL.outer))).toBe(0);
    }
  });

  if (LOOK === NEUTRAL_LOOK) it('a lane wears four dashes on its straight sides, apart: its ends, its corners and its middle bare; a ring is whole whatever its arc holds', () => {
    const it0 = solid('capsule', { x: -1, y: 0, x2: 1, y2: 0, size: 0.5 });
    const parts = paint(it0);
    const wide = Math.min(widths(n, 1 / 32, false).dark * CUE.widthInDarks, 0.5 * BRACKET.mostOfRoom);
    expect(parts.filter((p) => p.colour === NEUTRAL.outer).length).toBe(4);
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) expect(count(parts, sx * 0.5, sy * (0.5 - wide / 2))).toBeGreaterThan(0);
      // nothing across an end, at any height of it
      for (const v of [0, 0.3, -0.3, 0.5 - wide / 2, -(0.5 - wide / 2)]) expect(count(parts, sx * (1.5 - wide / 2), v)).toBe(0);
      expect(count(parts, 0, sx * (0.5 - wide / 2))).toBe(0);
    }
    expect(count(parts, 0, 0)).toBe(0);
    // A neutral's ring has no gap of an event's ring: `angle` and `arc` left on the item change nothing.
    expect(paint(solid('ring', { angle: 1, arc: 0.5 }))).toEqual(paint(solid('ring')));
  });

  it('a wedge without a hole has nothing at its apex; a ring is separated arcs on both rims where its band has room', () => {
    const wedge = solid('sector');
    const parts = paint(wedge);
    for (const p of parts) expect(Math.hypot(p.x - wedge.x, p.y - wedge.y)).toBeGreaterThan((wedge.size * (1 - BRACKET.along)) / 2);
    expect(count(parts, wedge.x, wedge.y)).toBe(0);
    // Its corners are bare and so is the middle of its rim: no two pieces meet as an arrow head (l.562, "No arrows").
    const wide = widths(n, 1 / 32, false).dark * CUE.widthInDarks;
    const inRim = wedge.size - wide / 2;
    for (const side of [-1, 1]) {
      const a = wedge.angle + side * (wedge.arc - wide / wedge.size);
      expect(count(parts, wedge.x + Math.cos(a) * inRim, wedge.y + Math.sin(a) * inRim)).toBe(0);
      // and each half of the rim wears its arc, each side its dash
      const half = wedge.angle + (side * wedge.arc) / 2;
      expect(count(parts, wedge.x + Math.cos(half) * inRim, wedge.y + Math.sin(half) * inRim)).toBeGreaterThan(0);
      const edge = wedge.angle + side * (wedge.arc - wide / 2 / (wedge.size / 2));
      expect(count(parts, wedge.x + (Math.cos(edge) * wedge.size) / 2, wedge.y + (Math.sin(edge) * wedge.size) / 2)).toBeGreaterThan(0);
    }
    expect(count(parts, wedge.x + Math.cos(wedge.angle) * inRim, wedge.y + Math.sin(wedge.angle) * inRim)).toBe(0);
    const ring = solid('ring');
    const radii = new Set(paint(ring).filter((p) => p.colour === NEUTRAL.outer).map((p) => Math.round(Math.hypot(p.x - ring.x, p.y - ring.y) * 100)));
    expect(radii.size).toBe(2);
    const thin = solid('ring', { size2: 2.9 });
    const one = new Set(paint(thin).filter((p) => p.colour === NEUTRAL.outer).map((p) => Math.round(Math.hypot(p.x - thin.x, p.y - thin.y) * 100)));
    expect(one.size).toBe(1);
  });

  it('it is not the danger mark of its shape: the same footprint as an event\'s warning or a hazard lays a wash and danger\'s colours', () => {
    const it0 = solid('circle');
    const bracket = paint(it0);
    const rec = recorder(1 / 32);
    // RED CONTROL: the same footprint under its shape's own look, as main listed a Dead Fuse and a rally
    // before the ruling, is painted as a danger mark: a wash and danger's colours.
    warning(item('warning', { ...SOLIDS['circle'], look: 'circle', form: 'tell', t: 0.4 }), rec.sink);
    expect(rec.parts.some((p) => dangers.has(p.colour))).toBe(true);
    expect(count(rec.parts, it0.x, it0.y)).toBeGreaterThan(0);
    expect(bracket.some((p) => dangers.has(p.colour))).toBe(false);
    expect(count(bracket, it0.x, it0.y)).toBe(0);
  });

  it('a solid that names no shape, or one nobody knows, never throws: the bracket of a plain circle of its size, said once', () => {
    const said = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const strange = solid('circle', { shape: 'a shape nobody knows' });
      expect(() => cardOf(strange)).toThrow(/no shape/);
      const first = paint(strange);
      expect(first).toEqual(paint(solid('circle')));
      paint(strange);
      const bare = item('warning', { look: LOOK, form: 'tell', x: 1, y: -1, size: 1.2 });
      expect(() => cardOf(bare)).toThrow(/no shape/);
      expect(paint(bare)).toEqual(first);
      for (const p of first) expect(dangers.has(p.colour)).toBe(false);
      expect(said).toHaveBeenCalledTimes(2);
      expect(unknownLooks()).toContain(`warning ${LOOK} a shape nobody knows`);
      expect(unknownLooks()).toContain(`warning ${LOOK}`);
      // no size: nothing, and no throw
      expect(paint(solid('circle', { size: 0 }))).toEqual([]);
      expect(paint(solid('capsule', { size: 0 }))).toEqual([]);
    } finally {
      said.mockRestore();
    }
  });

  it('a hazard never wears it: the look is the row warning\'s alone', () => {
    const said = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const rec = recorder(1 / 32);
      expect(() => hazard(item('hazard', { ...SOLIDS['circle'], look: 'circle.Heavy', form: 'tell', t: 0.4 }), rec.sink)).not.toThrow();
      expect(rec.parts.some((p) => dangers.has(p.colour))).toBe(true);
    } finally {
      said.mockRestore();
    }
  });
});

// The contract's R71 (src/sim/contract/types.ts, NEUTRAL_MARK_KINDS): four words on Hazard.mark for the
// marks that hurt nobody. The plan's words for them (read by the lead, Dec 3, 2026, 12:03 PM MT):
// game-plan/ENEMIES-behaviours.md l.303 (the Dead Fuse: "a neutral broken spark at the death point ... a
// growing neutral spark"), l.784 with ENEMIES-elites.md l.43 (the Captain's rally: "Broken ... circle,
// radius 3.00 L, expands with notched shield-rim ticks"), l.367 ("Neutral broken spawn circles at child
// spots ... broken rings rotate toward the centres"), l.562 (the bracket, asked above with the solids).
// The item carries the word in `mark` (src/contracts/world.ts), as it carries every footprint's kind.
describe('the neutral families of the contract (spark, aura, spot, bracket): each a form of the broken mark', () => {
  const n = paintNumbers();
  // The aura's pale inside is a word of its own once the data holds it (numbers.ts, PICK 33); till then the cue's.
  const cue = new Set<number>([NEUTRAL.outer, NEUTRAL.inner, NEUTRAL.aura]);
  const paleOf = (word: string): number => (word === 'aura' ? NEUTRAL.aura : NEUTRAL.inner);
  const dangers = new Set<number>([n.edge, ...Object.values(n.palette), ...Object.values(dangerPalette('default'))]);
  // The test's own circle; it reaches no picture of the game.
  const AT = { shape: 'circle', x: 1, y: -1, size: 3 } as const;
  const of = (word: string | undefined, over: Partial<WorldItem> = {}): WorldItem => item('warning', { look: NEUTRAL_LOOK, form: 'tell', t: 0.4, ...AT, ...(word === undefined ? {} : { mark: word }), ...over });
  const paint = (it0: WorldItem, now = 0): Part[] => {
    const rec = recorder(1 / 32, now);
    const sink = { ...rec.sink, wash() { throw new Error('a mark that hurts nobody has no wash'); } };
    warning(it0, sink);
    return rec.parts;
  };
  const far = (p: Part): number => Math.max(...rim(p).map(([x, y]) => Math.hypot(x - AT.x, y - AT.y)));
  const near = (p: Part): number => Math.min(...rim(p).map(([x, y]) => Math.hypot(x - AT.x, y - AT.y)));
  const reach = (parts: readonly Part[]): number => Math.max(...parts.map(far));
  const CIRCLE = ['spark', 'aura', 'spot'] as const;
  const MOMENTS: readonly Partial<WorldItem>[] = [{ t: 0 }, { t: 0.2 }, { t: 0.6 }, { t: 1 }, { form: 'live', t: 1, liveAt: 3 }];

  // THE FOUR AURAS THAT SAY WHICH THEY ARE (MARKS 204; tests/world/marks/aura-words.test.ts) stand in the
  // painter AHEAD of the contract: the contract builder's f3aa72e1 (Dec 9, 2026, 10:35 PM MT, on
  // agent/door-cover) lays them in NEUTRAL_MARK_KINDS, and that sha goes under no pushed head of the painter's
  // (the lead's standing word; his mp39 of 10:52 PM MT). So a word of AHEAD may be the painter's alone until
  // the contract's list holds it; from then on the two lists are held whole against each other, as before.
  // RED FIRST on a merge with f3aa72e1 (the contract builder's measure of 10:28 PM MT): "tests/world/marks/
  // looks.test.ts l.497 (NEUTRAL_WORDS of paint.ts l.174 against the list: 1 failed)".
  const AHEAD: readonly string[] = AURA_WORDS;
  it('the painter\'s words are the contract\'s, where the contract has them (R71), with its red control; a word ahead of the contract is one of the four auras alone', () => {
    const theirs = (contract as Record<string, unknown>)['NEUTRAL_MARK_KINDS'];
    // A base of before R71 has no such list: the painter's words are then ahead of the contract, and held to
    // the four the lead read out of it (12:03 PM MT).
    const held: readonly string[] = Array.isArray(theirs) ? (theirs as string[]) : ['spark', 'aura', 'spot', 'bracket'];
    const apart = (a: readonly string[], b: readonly string[]): string[] => [...a.filter((w) => !b.includes(w)), ...b.filter((w) => !a.includes(w))];
    // The words ahead: those of AHEAD the contract's list does not hold yet. All four or none: the contract lays them together.
    const ahead = AHEAD.filter((w) => !held.includes(w));
    expect([0, AHEAD.length], 'the auras ahead of the contract: all of them, or none').toContain(ahead.length);
    const mine = NEUTRAL_WORDS.filter((w) => !ahead.includes(w));
    expect(apart(held, mine), 'the neutral words: the contract\'s list and the painter\'s').toEqual([]);
    // every word ahead is of a family the contract's list holds (src/sim/contract/marks.ts, markFamilyOf)
    for (const w of ahead) expect(held, w).toContain(markFamilyOf(w));
    // RED CONTROL: a word the contract gains, and a word the painter has alone, each part the two lists.
    expect(apart([...held, 'a word nobody has'], mine)).toEqual(['a word nobody has']);
    expect(apart(held, mine.slice(1))).toEqual([mine[0]]);
    // and a word the painter has alone that is not of AHEAD parts them too
    expect(apart(held, [...mine, 'aura.nobody'].filter((w) => !ahead.includes(w)))).toEqual(['aura.nobody']);
  });

  for (const word of CIRCLE) {
    it(`${word}: the cue's two colours at full strength at every moment; no wash, no danger colour, the pale inside the dark, inside its footprint`, () => {
      for (const m of MOMENTS) {
        const parts = paint(of(word, m));
        expect(parts.length, `${word} at ${JSON.stringify(m)}`).toBeGreaterThan(0);
        const dark = parts.filter((p) => p.colour === NEUTRAL.outer);
        for (const p of parts) {
          expect(cue.has(p.colour)).toBe(true);
          expect(dangers.has(p.colour)).toBe(false);
          expect(p.alpha).toBe(1);
          // a spark's ray is a lozenge of two triangles (the lead's ruling of Dec 6, 2026, 9:58 AM MT); the others are the cue's bars
          expect(p.shape).toBe(word === 'spark' ? 'tri' : 'box');
          // not grown (GAME-PLAN-settings.md l.138): a chord's corners stand off the rim by less than a hair of the line
          expect(far(p)).toBeLessThanOrEqual(AT.size + widths(n, 1 / 32, false).dark * CUE.widthInDarks / 4);
          expect([NEUTRAL.outer, paleOf(word)]).toContain(p.colour);
          if (p.colour === paleOf(word)) expect(count(dark, p.x, p.y)).toBeGreaterThan(0);
        }
        expect(parts.some((p) => p.colour === paleOf(word))).toBe(true);
      }
    });

    it(`${word}: nothing at its centre and never a closed ring: on every circle about the centre some floor is bare`, () => {
      for (const m of MOMENTS) {
        const parts = paint(of(word, m));
        // no point at the origin (LEAD-RULINGS.md l.377, LR290 (2)): a quarter of the radius about it is bare; about a
        // spark, which is drawn in to the death point (ENEMIES-behaviours.md l.303; the ruling of 9:58 AM MT), the
        // share its rays begin at (numbers.ts, SPARK.from), and that is a share of some floor
        expect(SPARK.from).toBeGreaterThan(0);
        for (const p of parts) expect(near(p), `${word} at ${JSON.stringify(m)}`).toBeGreaterThan(word === 'spark' ? AT.size * SPARK.from * (1 - 1e-9) : AT.size / 4);
        expect(count(parts, AT.x, AT.y)).toBe(0);
        const steps = 720;
        for (let k = 1; k <= 40; k++) {
          const r = (AT.size * k) / 40;
          let bare = 0;
          for (let i = 0; i < steps; i++) {
            const a = (Math.PI * 2 * i) / steps;
            if (count(parts, AT.x + Math.cos(a) * r, AT.y + Math.sin(a) * r) === 0) bare++;
          }
          // at least a fifth of every circle is bare floor
          expect(bare, `${word} at ${JSON.stringify(m)}, on the circle of ${r.toFixed(2)}`).toBeGreaterThan(steps / 5);
        }
      }
    });
  }

  // THE SPARK (the lead's ruling of Dec 6, 2026, 9:58 AM MT, after his look at the sheet of MARKS 57: as built it
  // "reads as dominoes"; "CURE 2 (the lozenges, the star half as large): YES"; "Each star turned by its place
  // ONLY if the plan's line (ENEMIES-behaviours.md l.303) names no bearing": it names none).
  /** The point of a laid triangle, and the middle of its base. */
  const tip = (p: Part): [number, number] => [p.x + (Math.cos(p.rot) * p.sx) / 2, p.y + (Math.sin(p.rot) * p.sx) / 2];
  const foot = (p: Part): [number, number] => [p.x - (Math.cos(p.rot) * p.sx) / 2, p.y - (Math.sin(p.rot) * p.sx) / 2];
  /** The rays of a spark's dark paint about a place, in the order laid: each the triangle that points out and the one that points in. */
  const raysOf = (parts: readonly Part[], x: number, y: number): { out: Part; back: Part; bearing: number; from: number; to: number }[] => {
    const dark = parts.filter((p) => p.colour === NEUTRAL.outer);
    const rays: { out: Part; back: Part; bearing: number; from: number; to: number }[] = [];
    for (let i = 0; i + 1 < dark.length; i += 2) {
      const [out, back] = [dark[i]!, dark[i + 1]!];
      const [ox, oy] = tip(out);
      const [bx, by] = tip(back);
      rays.push({ out, back, bearing: Math.atan2(oy - y, ox - x), from: Math.hypot(bx - x, by - y), to: Math.hypot(ox - x, oy - y) });
    }
    return rays;
  };

  it('spark: separate lozenges on a star\'s bearings, pointed at both ends, long and short by turns, that grow over the tell and are whole in the strike', () => {
    const dark = (m: Partial<WorldItem>): Part[] => paint(of('spark', m)).filter((p) => p.colour === NEUTRAL.outer);
    const whole = dark({ form: 'live', t: 1 });
    // each ray two triangles, base to base: no piece of a spark has a square end
    expect(whole.map((p) => p.shape)).toEqual(Array.from({ length: SPARK.rays * 2 }, () => 'tri'));
    const rays = raysOf(whole, AT.x, AT.y);
    expect(rays).toHaveLength(SPARK.rays);
    // no ray touches another: no triangle of the one lies on a triangle of the other
    for (let i = 0; i < rays.length; i++) {
      for (let j = 0; j < rays.length; j++) {
        if (i !== j) expect(touching([rays[i]!.out, rays[j]!.out]) + touching([rays[i]!.out, rays[j]!.back]) + touching([rays[i]!.back, rays[j]!.back]), `rays ${i} and ${j}`).toBe(0);
      }
    }
    rays.forEach((r, i) => {
      // the one points out along its bearing from the centre and the other back along it, on one line
      expect(Math.cos(r.out.rot - r.bearing)).toBeCloseTo(1, 9);
      expect(Math.cos(r.back.rot - r.bearing)).toBeCloseTo(-1, 9);
      const [fx, fy] = foot(r.out);
      const [gx, gy] = foot(r.back);
      expect(Math.hypot(fx - gx, fy - gy)).toBeLessThan(1e-9);
      // as broad the one as the other where they meet: a lozenge, no arrow head
      expect(r.out.sy).toBeCloseTo(r.back.sy, 9);
      // and as long: its broadest place is its middle
      expect(r.out.sx).toBeCloseTo(r.back.sx, 9);
      // from the share the rays begin at out to two lengths by turns
      expect(r.from).toBeCloseTo(AT.size * SPARK.from, 9);
      expect(r.to).toBeCloseTo(AT.size * (i % 2 === 0 ? SPARK.long : SPARK.short), 9);
      // the bearings of a star: the turn's share between each two
      const next = rays[(i + 1) % rays.length]!;
      expect(Math.cos(next.bearing - r.bearing)).toBeCloseTo(Math.cos((Math.PI * 2) / SPARK.rays), 9);
    });
    // growing (ENEMIES-behaviours.md l.303): on the floor from the first step, longer at every later one
    const reachOf = (m: Partial<WorldItem>): number => Math.max(...raysOf(dark(m), AT.x, AT.y).map((r) => r.to));
    const at = [0, 0.2, 0.6, 1].map((t) => reachOf({ t }));
    expect(raysOf(dark({ t: 0 }), AT.x, AT.y)).toHaveLength(SPARK.rays);
    for (let i = 1; i < at.length; i++) expect(at[i]!).toBeGreaterThan(at[i - 1]!);
    expect(at[at.length - 1]).toBeCloseTo(reachOf({ form: 'live', t: 1 }), 9);
    // the inner ends stand still: it grows outward, it does not fly
    for (const t of [0, 0.5]) for (const r of raysOf(dark({ t }), AT.x, AT.y)) expect(r.from).toBeCloseTo(AT.size * SPARK.from, 9);
    // it has no clock of its own: the same paint at any moment of the page
    expect(paint(of('spark', { t: 0.5 }), 7.3)).toEqual(paint(of('spark', { t: 0.5 }), 0));
  });

  it('spark: the star is half as large as it stood, drawn in to the death point', () => {
    // "the star half as large" (the ruling of 9:58 AM MT): the longest ray ends within half the footprint's radius,
    // so that the sparks of a heap stand apart (MARKS 57, measured on the stills: as built 1.60 of the radius across)
    const rays = raysOf(paint(of('spark', { form: 'live', t: 1 })), AT.x, AT.y);
    expect(rays.length).toBeGreaterThan(0);
    for (const r of rays) expect(r.to).toBeLessThanOrEqual(AT.size / 2);
    expect(SPARK.short).toBeLessThan(SPARK.long);
    expect(SPARK.from).toBeLessThan(SPARK.short);
  });

  it('spark: the pale within each lozenge is a lozenge of its own, a dark edge short of every side', () => {
    for (const m of MOMENTS) {
      const parts = paint(of('spark', m));
      const pale = parts.filter((p) => p.colour === NEUTRAL.inner);
      const dark = parts.filter((p) => p.colour === NEUTRAL.outer);
      expect(pale.length, JSON.stringify(m)).toBeGreaterThan(0);
      for (const p of pale) {
        expect(p.shape).toBe('tri');
        // its point and the two ends of its base lie within the dark paint
        const c = Math.cos(p.rot);
        const s = Math.sin(p.rot);
        const hair = 1 - 1e-6;
        for (const [u, v] of [[0.5, 0], [-0.5, 0.5], [-0.5, -0.5]] as const) {
          expect(count(dark, p.x + u * hair * p.sx * c - v * hair * p.sy * s, p.y + u * hair * p.sx * s + v * hair * p.sy * c), JSON.stringify(m)).toBeGreaterThan(0);
        }
      }
    }
  });

  it('spark: where the sink says a device pixel, the two triangles of a lozenge lie over each other and its points stand', () => {
    const rec = recorder(1 / 32, 0);
    const pixelL = 1 / 64;
    warning(of('spark', { form: 'live', t: 1 }), { ...rec.sink, pixelL });
    const rays = raysOf(rec.parts, AT.x, AT.y);
    expect(rays).toHaveLength(SPARK.rays);
    rays.forEach((r, i) => {
      // each base lies beyond the lozenge's middle by the lap (numbers.ts, STRIP.lap, a share of a pixel): no bare line across it
      const mid = (r.from + r.to) / 2;
      const [fx, fy] = foot(r.out);
      const [gx, gy] = foot(r.back);
      const way = (x: number, y: number): number => (x - AT.x) * Math.cos(r.bearing) + (y - AT.y) * Math.sin(r.bearing);
      expect(way(fx, fy)).toBeCloseTo(mid - pixelL * STRIP.lap, 9);
      expect(way(gx, gy)).toBeCloseTo(mid + pixelL * STRIP.lap, 9);
      // the points are where they were
      expect(r.from).toBeCloseTo(AT.size * SPARK.from, 9);
      expect(r.to).toBeCloseTo(AT.size * (i % 2 === 0 ? SPARK.long : SPARK.short), 9);
    });
  });

  it('spark: each star is turned by its own place, the same at every moment, and a heap is no one star laid many times', () => {
    const first = (x: number, y: number, m: Partial<WorldItem>): number => raysOf(paint(of('spark', { x, y, ...m })), x, y)[0]!.bearing;
    // the same place: one bearing through the tell and in the strike (it grows, it does not turn)
    const stood = MOMENTS.map((m) => first(AT.x, AT.y, m));
    for (const b of stood) expect(b).toBeCloseTo(stood[0]!, 9);
    // a heap (the test's own: a first pop and a ring of six about it): the first long rays stand on more than half as many bearings, a degree apart, as there are pops
    const places: [number, number][] = [[AT.x, AT.y], ...Array.from({ length: 6 }, (_, k): [number, number] => [AT.x + Math.cos((Math.PI * k) / 3) * AT.size, AT.y + Math.sin((Math.PI * k) / 3) * AT.size])];
    const degrees = new Set(places.map(([x, y]) => Math.round((first(x, y, { form: 'live', t: 1 }) * 180) / Math.PI)));
    expect(degrees.size).toBeGreaterThan(places.length / 2);
    // the long rays and the short come round every second ray: no turn is more than that
    const base = (CUE.firstDeg * Math.PI) / 180;
    for (const [x, y] of places) {
      const turned = first(x, y, { form: 'live', t: 1 }) - base;
      const span = (Math.PI * 4) / SPARK.rays;
      expect(turned).toBeGreaterThanOrEqual(-1e-9);
      expect(turned).toBeLessThan(span);
    }
  });

  it('aura: short segments with bare notches between them, the rim running out to its radius over the tell, whole in the strike', () => {
    const dark = (m: Partial<WorldItem>): Part[] => paint(of('aura', m)).filter((p) => p.colour === NEUTRAL.outer);
    const whole = dark({ form: 'live', t: 1 });
    // every segment on one rim, at the footprint's edge and inside it
    const wide = widths(n, 1 / 32, false).dark * CUE.widthInDarks;
    for (const p of whole) expect(Math.hypot(p.x - AT.x, p.y - AT.y)).toBeCloseTo(AT.size - wide / 2, 9);
    // as many notches as segments: walking the rim, the paint starts as often as the fixture's segments
    const starts = (parts: readonly Part[], r: number): number => {
      let n0 = 0;
      const steps = 1440;
      let was = count(parts, AT.x + Math.cos(-Math.PI * 2 / steps) * r, AT.y + Math.sin(-Math.PI * 2 / steps) * r) > 0;
      for (let i = 0; i < steps; i++) {
        const a = (Math.PI * 2 * i) / steps;
        const is = count(parts, AT.x + Math.cos(a) * r, AT.y + Math.sin(a) * r) > 0;
        if (is && !was) n0++;
        was = is;
      }
      return n0;
    };
    expect(starts(whole, AT.size - wide / 2)).toBe(AURA.segments);
    // more of the rim is painted than bare (mark_paint.py l.378: 17 degrees of every 30), and the notch is real
    const painted = AURA.segmentDeg * AURA.segments / 360;
    expect(painted).toBeGreaterThan(0.5);
    expect(painted).toBeLessThan(0.8);
    // expands (ENEMIES-elites.md l.43): from a share of its radius at the first step to the whole
    const at = [0, 0.2, 0.6, 1].map((t) => reach(dark({ t })));
    for (let i = 1; i < at.length; i++) expect(at[i]!).toBeGreaterThan(at[i - 1]!);
    expect(at[0]! / at[at.length - 1]!).toBeCloseTo(AURA.from, 1);
    expect(at[at.length - 1]).toBeCloseTo(reach(whole), 9);
    for (const t of [0, 0.2, 0.6]) expect(starts(dark({ t }), AT.size * (AURA.from + (1 - AURA.from) * t) - wide / 2)).toBe(AURA.segments);
    expect(paint(of('aura', { t: 0.5 }), 7.3)).toEqual(paint(of('aura', { t: 0.5 }), 0));
  });

  // THE AURA BEGINS CLEAR OF THE BAR OF THE BODY IT STANDS ABOUT (the lead's rulings of Dec 6, 2026, 9:58 AM MT:
  // "the aura's rim BEGINS CLEAR of the bar by a named gap; the bar stays", and of 10:29 AM MT: "way A is ruled
  // with the scene builder: the rim begins at the bar's far corner plus a gap of 0.10 L plus the line's width
  // and grows to 3.00 L over the whole tell; size2 is the radius the line stands clear of, the line's inner
  // edge"; the contract's builder, 10:25 AM MT, WorldItem.size2 on an aura: "the radius the WHOLE line stands
  // outside at the tell's first step ... you begin the rim at this and your line's breadth, or where it began
  // before if that is farther out, never past `size`; 0: not told"). The scene's whole test over the Captain's
  // real Rally is tests/scenes/level/aura-clear-of-bar.test.ts; here the painter's half, on the test's own circle.
  it('aura: where its item says the radius its line begins clear of, the whole line stands outside it at every step, begins there and runs out to its radius over the whole tell', () => {
    const wide = widths(n, 1 / 32, false).dark * CUE.widthInDarks;
    /** The nearest a laid box of the line comes to the circle's middle. */
    const nearest = (p: Part): number => {
      expect(p.shape).toBe('box');
      const c = Math.cos(p.rot);
      const s = Math.sin(p.rot);
      const dx = AT.x - p.x;
      const dy = AT.y - p.y;
      return Math.hypot(Math.max(0, Math.abs(dx * c + dy * s) - Math.abs(p.sx) / 2), Math.max(0, Math.abs(-dx * s + dy * c) - Math.abs(p.sy) / 2));
    };
    const all = (m: Partial<WorldItem>): Part[] => paint(of('aura', m));
    const inner = (m: Partial<WorldItem>): number => Math.min(...all(m).map(nearest));
    const SAME = 1e-9;
    const STEPS = 54;
    const before = AT.size * AURA.from;
    const most = reach(all({ form: 'live', t: 1 }));
    // The radii told: one inside where the rim began before, one between, one that leaves the line no room inside its radius.
    const within = before - wide * 2;
    const between = (before + AT.size) / 2;
    const tight = AT.size - wide / 2;
    expect(within).toBeGreaterThan(0);
    expect(between + wide).toBeLessThan(AT.size);
    for (const clear of [within, between, tight]) {
      const from = Math.min(AT.size, Math.max(before, clear + wide));
      let was = 0;
      for (let k = 0; k <= STEPS; k++) {
        const t = k / STEPS;
        const parts = all({ t, size2: clear });
        expect(parts.length, `clear of ${clear}, step ${k}: the line is laid`).toBeGreaterThan(0);
        // the whole line, its dark edge too, outside the radius told (where the footprint leaves it the room)
        if (clear + wide <= AT.size) expect(inner({ t, size2: clear }), `clear of ${clear}, step ${k}`).toBeGreaterThan(clear - SAME);
        // never past the whole aura's own reach (its straight pieces' corners: shapes.ts, arcLine)
        expect(reach(parts), `clear of ${clear}, step ${k}`).toBeLessThan(most + SAME);
        // the same share of the way on every step: no step without a picture, no jump
        const at = inner({ t, size2: clear }) + wide;
        expect(at, `clear of ${clear}, step ${k}`).toBeCloseTo(from + (AT.size - from) * t, 9);
        if (k > 0 && from < AT.size) expect(at, `clear of ${clear}, step ${k}: it grows`).toBeGreaterThan(was);
        was = at;
        // twelve segments still
        expect(parts.filter((p) => p.colour === NEUTRAL.outer).length % AURA.segments, `clear of ${clear}, step ${k}`).toBe(0);
      }
      // the strike: whole, whatever is told
      expect(all({ form: 'live', t: 1, size2: clear })).toEqual(all({ form: 'live', t: 1 }));
    }
    // it begins at the radius told and the line's breadth, where that is farther out than it began before
    expect(inner({ t: 0, size2: between })).toBeCloseTo(between, 9);
    // and where it began before, where that is farther out
    expect(all({ t: 0, size2: within })).toEqual(all({ t: 0 }));
    // not told (0), or a word that is no radius: as it was
    for (const t of [0, 0.2, 0.6, 1]) for (const none of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) expect(all({ t, size2: none }), `size2 ${none}, t ${t}`).toEqual(all({ t }));
  });

  it('spot: the cue\'s three arcs, turning and drawing in toward the centre over the tell', () => {
    const plain = paint(of(undefined));
    // at its first step it is the plain broken circle: the cue's own three arcs on the rim
    expect(paint(of('spot', { t: 0 }))).toEqual(plain);
    const dark = (m: Partial<WorldItem>): Part[] => paint(of('spot', m)).filter((p) => p.colour === NEUTRAL.outer);
    const bearing = (p: Part): number => Math.atan2(p.y - AT.y, p.x - AT.x);
    const first = dark({ t: 0 });
    let last = reach(first);
    let turned = 0;
    for (const t of [0.25, 0.5, 0.75, 1]) {
      const now = dark({ t });
      expect(now).toHaveLength(first.length);
      // draws in
      expect(reach(now)).toBeLessThan(last);
      last = reach(now);
      // turns, the same way at every step, by the share of a turn the pick names
      let by = bearing(now[0]!) - bearing(first[0]!);
      while (by < 0) by += Math.PI * 2;
      expect(by).toBeGreaterThan(turned);
      expect(by).toBeCloseTo(Math.PI * 2 * SPOT.turn * t, 6);
      turned = by;
    }
    expect(last / reach(first)).toBeCloseTo(SPOT.close, 1);
    // three arcs still: walking its rim the paint starts three times
    const wide = widths(n, 1 / 32, false).dark * CUE.widthInDarks;
    const end = paint(of('spot', { form: 'live', t: 1 }));
    const r = AT.size * SPOT.close - wide / 2;
    let starts = 0;
    let was = count(end, AT.x + Math.cos(-0.005) * r, AT.y + Math.sin(-0.005) * r) > 0;
    for (let i = 0; i < 1440; i++) {
      const a = (Math.PI * 2 * i) / 1440;
      const is = count(end, AT.x + Math.cos(a) * r, AT.y + Math.sin(a) * r) > 0;
      if (is && !was) starts++;
      was = is;
    }
    expect(starts).toBe(CUE.arcs);
    expect(end).toEqual(paint(of('spot', { t: 1 })));
    expect(paint(of('spot', { t: 0.5 }), 7.3)).toEqual(paint(of('spot', { t: 0.5 }), 0));
  });

  it('the three are three looks: no two lay the same paint, and none is the plain broken circle past its first step', () => {
    const plain = paint(of(undefined));
    const looks = CIRCLE.map((w) => JSON.stringify(paint(of(w))));
    expect(new Set([...looks, JSON.stringify(plain)]).size).toBe(CIRCLE.length + 1);
    // RED CONTROL: a word that is no neutral family (a danger's footprint the scene hands on, or a word
    // nobody has) lays the plain broken circle, and so does `bracket` on a circle: the count above would be short.
    for (const w of ['ring', 'cone', 'bracket', 'a word nobody has']) expect(paint(of(w))).toEqual(plain);
    expect(new Set([JSON.stringify(paint(of('ring'))), JSON.stringify(plain)]).size).toBe(1);
    // the plain circle and the bracket's are steady
    for (const m of MOMENTS) expect(paint(of('bracket', m))).toEqual(plain);
  });

  it('a thing that will stand solid wears its family in tan: the word chooses the form, the look the colour', () => {
    for (const word of CIRCLE) {
      const tan = paint(of(word, { look: SOLID_LOOK }));
      const white = paint(of(word));
      expect(tan.map((p) => ({ ...p, colour: 0 }))).toEqual(white.map((p) => ({ ...p, colour: 0 })));
      expect(new Set(tan.map((p) => p.colour))).toEqual(new Set([NEUTRAL.outer, SOLID.tan]));
    }
  });

  it('a circle\'s word on a shape that is no whole circle never throws: the look\'s own broken rim, said once', () => {
    const said = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const before = said.mock.calls.length;
      const ring = { shape: 'ring', size2: 2 } as const;
      const lane = { shape: 'capsule', x: -2, y: 1, x2: 1, y2: 2, size: 0.4 } as const;
      const wedge = { shape: 'sector', size2: 0, angle: 0.4, arc: 0.7 } as const;
      let shapes = 0;
      for (const word of CIRCLE) {
        for (const shape of [ring, lane, wedge]) {
          expect(() => paint(of(word, shape))).not.toThrow();
          expect(paint(of(word, shape))).toEqual(paint(of(undefined, shape)));
          expect(unknownLooks()).toContain(`warning ${NEUTRAL_LOOK} ${word} ${shape.shape}`);
          shapes++;
        }
      }
      // once for each word on each shape, however often it is painted
      expect(said.mock.calls.length - before).toBe(shapes);
      // and on a whole circle nothing is said
      for (const word of CIRCLE) paint(of(word));
      expect(said.mock.calls.length - before).toBe(shapes);
      // no size: nothing, and no throw
      for (const word of NEUTRAL_WORDS) expect(paint(of(word, { size: 0 }))).toEqual([]);
    } finally {
      said.mockRestore();
    }
  });

  // The lead's mail of Dec 3, 2026, 10:02 AM MT: "a caught throw must never pass silently in a trial, so the
  // test of every look asking that the guard caught nothing is the line that counts". The four neutral words
  // (the contract's R71) are asked the same through the row's own guarded painter: each on every shape of the
  // scene's, under both looks that hurt nobody, at the start of a tell, within it and in the strike.
  // It stands last in this file: the test before it counts what is said of a word on a wrong shape.
  it('every neutral word on every shape, under both looks that hurt nobody: it draws and the guard catches nothing', () => {
    const [, , painter] = MARK_ROWS.find(([kind, look]) => kind === 'warning' && look === ANY)!;
    const said = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const caught = painterFaults().length;
      let asked = 0;
      for (const word of NEUTRAL_WORDS) {
        for (const look of [SOLID_LOOK, NEUTRAL_LOOK]) {
          for (const shape of HAZARD_SHAPES) {
            for (const moment of [{ form: 'tell', t: 0 }, { form: 'tell', t: 0.5 }, { form: 'live', t: 1 }]) {
              const it0 = item('warning', { x: 3, y: 4, x2: 6, y2: 5, size: 2, size2: shape === 'circle' ? 0 : 1, angle: 0.3, arc: 0.6, look, shape, mark: word, ...moment });
              const rec = recorder(1 / 32);
              expect(() => painter(it0, rec.sink), `${word} ${look} ${shape}`).not.toThrow();
              expect(rec.parts.length, `${word} ${look} ${shape} lays something`).toBeGreaterThan(0);
              asked++;
            }
          }
        }
      }
      expect(asked).toBe(NEUTRAL_WORDS.length * 2 * HAZARD_SHAPES.length * 3);
      expect(painterFaults().slice(caught)).toEqual([]);
      // RED CONTROL: the guard does catch and keep a throw of a painter: an item with no sink to lay on.
      expect(() => painter(item('warning', { look: NEUTRAL_LOOK, shape: 'circle', size: 2, mark: 'spark' }), undefined as never)).not.toThrow();
      expect(painterFaults().slice(caught)).toHaveLength(1);
    } finally {
      said.mockRestore();
    }
  });
});
