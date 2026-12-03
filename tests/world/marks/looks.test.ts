// The looks of the marks beside the scene's own lists (the lead's order of Dec 3, 2026, 11:02 AM MT: "a test
// that goes red when the scene's list of warning looks and yours part, with its red control"), the mark
// of a thing that will stand solid (the look `solid`: game-plan/ENEMIES-behaviours.md l.562) and the mark of
// a hazard with another effect (the look `neutral`: the lead's ruling of Dec 3, 2026, 11:34 AM MT, "your
// looks test holds the case with a red control").
// The scene's lists are read from the scene (src/scenes/level/kinds.ts); the marks' from the painter's own
// cases (src/world/marks/paint.ts, WARNING_CASES, built from the table of its cases). No look is typed here
// but the words of a red control, which are no look of anybody.
import { describe, expect, it, vi } from 'vitest';
import * as kinds from '../../../src/scenes/level/kinds';
import { HAZARD_SHAPES, RING_GOING, RING_LOOKS, WARNING_LOOKS, type ItemKind } from '../../../src/scenes/level/kinds';
import { casesOf } from '../../../src/scenes/level/table';
import { ANY } from '../../../src/world/index';
import { MARK_ROWS, cardOf, dangerPalette, painterFaults, paintNumbers, unknownLooks } from '../../../src/world/marks/index';
import { BRACKET, CUE, NEUTRAL, SOLID } from '../../../src/world/marks/numbers';
import { COMING_LOOK, ENTRY_LOOK, GOING_LOOK, NEUTRAL_LOOK, SOLID_LOOK, WARNING_CASES, hazard, warning, widths } from '../../../src/world/marks/paint';
import type { WorldItem } from '../../../src/contracts/world';
import { count, item, recorder, type Part } from './raster';

/** What two lists do not share: the looks of the first alone and of the second alone, each in its order. */
function parted(scene: readonly string[], marks: readonly string[]): { sceneAlone: string[]; marksAlone: string[] } {
  return { sceneAlone: scene.filter((l) => !marks.includes(l)), marksAlone: marks.filter((l) => !scene.includes(l)) };
}
/** The check itself: red where the two lists part, either way. */
function agree(scene: readonly string[], marks: readonly string[]): void {
  expect(parted(scene, marks), 'the looks of the row warning: the scene\'s list and the marks\' cases').toEqual({ sceneAlone: [], marksAlone: [] });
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
    for (const look of mine) expect(looks, `the scene lists the ring look ${look}`).toContain(look);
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

  if (LOOK === SOLID_LOOK) it('the ridge wears two square brackets open toward each other: each end whole, an arm along each long side, the long middle bare', () => {
    const it0 = solid('capsule', { x: -1, y: 0, x2: 1, y2: 0, size: 0.5 });
    const parts = paint(it0);
    const h = 1 + 0.5;
    const wide = Math.min(widths(n, 1 / 32, false).dark * CUE.widthInDarks, 0.5 * BRACKET.mostOfRoom);
    for (const sx of [-1, 1]) {
      // the back: the whole end is painted, its middle and near both corners, dark at its two sides and tan between
      for (const v of [0, 0.25, -0.25, 0.5 - wide / 2, -(0.5 - wide / 2)]) expect(count(parts, sx * (h - wide / 2), v)).toBeGreaterThan(0);
      expect(count(parts.filter((p) => p.colour === SOLID.tan), sx * (h - wide / 2), 0)).toBe(1);
      for (const sy of [-1, 1]) {
        // the arms: painted from the corner as far as the fixture's share, bare beyond it
        expect(count(parts, sx * (h - (h * BRACKET.along) / 2), sy * (0.5 - wide / 2))).toBeGreaterThan(0);
        expect(count(parts, sx * (h - h * BRACKET.along - 0.05), sy * (0.5 - wide / 2))).toBe(0);
        // the tan runs unbroken round the corner: at the corner's own middle it is laid, and not twice over dark
        expect(count(parts.filter((p) => p.colour === SOLID.tan), sx * (h - wide / 2), sy * (0.5 - wide / 2))).toBeGreaterThan(0);
      }
      // the bracket is open: inside it, between its arms, bare floor
      expect(count(parts, sx * (h - wide - 0.05), 0)).toBe(0);
    }
    // the long sides' middles and the footprint's middle are bare: two brackets, never a closed box
    for (const sy of [-1, 1]) expect(count(parts, 0, sy * (0.5 - wide / 2))).toBe(0);
    expect(count(parts, 0, 0)).toBe(0);
    // no dark lies over the tan: the tan is laid after every dark piece
    const firstTan = parts.findIndex((p) => p.colour === SOLID.tan);
    expect(parts.slice(firstTan).every((p) => p.colour === SOLID.tan)).toBe(true);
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
