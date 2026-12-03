// The states the styles make on a part's own picture (the lead's mail of Dec 3, 2026, 9:21 AM MT, point 2;
// src/ui/state-look.ts and the painter): a state's filter and glow are read from src/data/ui/styles.json by the
// state's name. The made-up lists, parts and boxes of this file are no number of the game.
import { beforeAll, describe, expect, it } from 'vitest';
import styles from '../../src/data/ui/styles.json';
import { PAINTED_DEAD, parsePaint, type Item } from '../../src/ui/compose';
import { readRegister, type KitRegister, type Piece } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import { glowMatrix, lookOf, stateLook, type Look } from '../../src/ui/state-look';
import type { Rect } from '../../src/ui/window-rule';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

/** The time a walk of every carried file may take, in ms: a test's patience, not a number of the game. */
const WALK_MS = 60_000;

const STATES: Record<string, unknown> = styles.states;
const EFFECTS: Record<string, string> = styles.effects;
type Row = { filter?: string; effect?: string };
const rows = (): [string, Row][] => Object.entries(STATES).filter((e): e is [string, Row] => typeof e[1] === 'object' && e[1] !== null);
const cssOf = (row: Row): string => [row.filter ?? '', row.effect !== undefined ? EFFECTS[row.effect] ?? '' : ''].join(' ').trim();
// The pairs the kit's painter measured (the lead's mail, point 2): a part and the states the styles make on it.
const OWED: [string, string[]][] = [['slot', ['filled', 'ready']], ['key.square', ['empty', 'listening']], ['button.small.gold', ['armed', 'selected']], ['card.frame.default', ['selected', 'held']], ['button.iconbox.pause', ['dimmed']], ['button.disabled', ['disabled']]];
const near = (a: number, b: number): void => expect(Math.abs(a - b)).toBeLessThan(1e-9);
/** A colour (shares of the whole, alpha last) through a matrix of four rows of five. */
const through = (m: readonly number[], c: readonly number[]): number[] => [0, 1, 2, 3].map((r) => m[r * 5]! * c[0]! + m[r * 5 + 1]! * c[1]! + m[r * 5 + 2]! * c[2]! + m[r * 5 + 3]! * c[3]! + m[r * 5 + 4]!);
const lightOf = (c: readonly number[]): number => through(lookOf('grayscale(1)')!.matrix!, c)[0]!;
const COLOURS = [[1, 0, 0, 1], [0, 1, 0, 1], [0, 0, 1, 1], [0.2, 0.5, 0.9, 0.4], [1, 1, 1, 1], [0, 0, 0, 0]];

describe('a filter list of the styles read as a look', () => {
  it('brightness multiplies the colours and leaves alpha; a percent is a share', () => {
    for (const css of ['brightness(.5)', 'brightness(0.5)', 'brightness(50%)', ' brightness( .5 ) ']) {
      const look = lookOf(css)!;
      expect(look.glows).toEqual([]);
      for (const c of COLOURS) through(look.matrix!, c).forEach((v, i) => near(v, i < 3 ? c[i]! / 2 : c[i]!));
    }
  });

  it('grayscale(1) gives every channel the colour\'s light (white stays white), saturate(1) and grayscale(0) change nothing, saturate keeps the light', () => {
    for (const c of COLOURS) {
      const grey = through(lookOf('grayscale(1)')!.matrix!, c);
      near(grey[0]!, grey[1]!);
      near(grey[1]!, grey[2]!);
      near(grey[3]!, c[3]!);
      for (const css of ['saturate(1)', 'grayscale(0)', 'brightness(1)']) through(lookOf(css)!.matrix!, c).forEach((v, i) => near(v, c[i]!));
      for (const css of ['saturate(.6)', 'saturate(1.2)', 'grayscale(.8)']) near(lightOf(through(lookOf(css)!.matrix!, c)), lightOf(c));
    }
    near(lightOf([1, 1, 1, 1]), 1);
    // grayscale(g) is saturate(1 - g); more than the whole is the whole.
    expect(lookOf('grayscale(.8)')!.matrix!.map((v) => v.toFixed(9))).toEqual(lookOf('saturate(.2)')!.matrix!.map((v) => v.toFixed(9)));
    expect(lookOf('grayscale(3)')).toEqual(lookOf('grayscale(1)'));
  });

  it('joins the colour functions in the order written: the list is each done after the one before', () => {
    for (const [list, steps] of [['grayscale(.8) brightness(.5)', ['grayscale(.8)', 'brightness(.5)']], ['brightness(1.14) saturate(1.2)', ['brightness(1.14)', 'saturate(1.2)']], ['saturate(.35) brightness(1.5) grayscale(.5)', ['saturate(.35)', 'brightness(1.5)', 'grayscale(.5)']]] as [string, string[]][]) {
      for (const c of COLOURS) {
        const stepped = steps.reduce((colour, css) => through(lookOf(css)!.matrix!, colour), c);
        through(lookOf(list)!.matrix!, c).forEach((v, i) => near(v, stepped[i]!));
      }
    }
  });

  it('a drop-shadow is a glow: its two shifts, its blur (none is 0), its colour, in the order written; px or bare', () => {
    expect(lookOf('drop-shadow(0 0 .7px rgba(200,250,255,1)) drop-shadow(1px -2px 2.5px rgba(90,220,240,.95))')).toEqual({
      matrix: null,
      glows: [{ dx: 0, dy: 0, blur: 0.7, ...parsePaint('rgba(200,250,255,1)')! }, { dx: 1, dy: -2, blur: 2.5, ...parsePaint('rgba(90,220,240,.95)')! }],
    });
    expect(lookOf('drop-shadow(#102030 3px 4px)')).toEqual({ matrix: null, glows: [{ dx: 3, dy: 4, blur: 0, ...parsePaint('#102030')! }] });
    const both = lookOf('brightness(.5) drop-shadow(0 3px 6px rgba(0,0,0,.8))')!;
    expect(both.matrix).toEqual(lookOf('brightness(.5)')!.matrix);
    expect(both.glows).toEqual([{ dx: 0, dy: 3, blur: 6, ...parsePaint('rgba(0,0,0,.8)')! }]);
  });

  it('gives null for a list it cannot draw whole: a function it does not know, words outside a function, no amount, a shadow with no colour or no shifts, a colour function after a glow, nothing', () => {
    for (const css of ['', '   ', 'none', 'blur(2px)', 'brightness(.5) opacity(.5)', 'brightness(.5) and', 'brightness()', 'brightness(-1)', 'brightness(half)', 'drop-shadow(0 0 2px)', 'drop-shadow(2px #102030)', 'drop-shadow(0 0 -2px #102030)', 'drop-shadow(0 0 1px 2px #102030)', 'drop-shadow(0 0 2px #102030) brightness(.5)', 'hue-rotate(90deg)']) expect(lookOf(css), css).toBeNull();
  });
});

describe('the states of the styles', () => {
  it('every state\'s look is its filter, then its effect\'s list; every state that names a filter or an effect is drawn, the rest change no picture', () => {
    expect(rows().length).toBeGreaterThan(0);
    for (const [state, row] of rows()) {
      const css = cssOf(row);
      if (css === '') expect(stateLook(state), state).toBeNull();
      else {
        expect(stateLook(state), state).not.toBeNull();
        expect(stateLook(state)).toEqual(lookOf(css));
      }
    }
    for (const name of [undefined, 'made up', 'toString', '_note', '_glow_outside']) expect(stateLook(name)).toBeNull();
  });

  it('the states owed: each is a state of the styles; a glow state has its effect\'s shadows, a dim state its filter alone', () => {
    for (const [part, states] of OWED) {
      for (const state of states) {
        const row = STATES[state] as Row | undefined;
        expect(row, state).toBeDefined();
        const look = stateLook(state);
        const shadows = [...cssOf(row!).matchAll(/drop-shadow\(/g)].length;
        expect(look?.glows.length ?? 0).toBe(shadows);
        if (row!.effect !== undefined) expect(shadows).toBeGreaterThan(0);
        if (row!.filter !== undefined) expect(look!.matrix).not.toBeNull();
        console.log(`states of the styles: ${part} ${state}: ${look === null ? 'no look' : `${look.matrix === null ? 'no matrix' : 'a matrix'}, ${look.glows.length} glows`}`);
      }
    }
  });

  it('a glow\'s matrix gives every pixel the glow\'s colour and the glow\'s share of its alpha', () => {
    for (const [state] of rows()) {
      for (const glow of stateLook(state)?.glows ?? []) {
        for (const c of COLOURS) {
          const [r, g, b, a] = through(glowMatrix(glow), c) as [number, number, number, number];
          expect(Math.round(r * 255) * 65536 + Math.round(g * 255) * 256 + Math.round(b * 255)).toBe(glow.color);
          near(a, c[3]! * glow.alpha);
        }
      }
    }
  });

  it('in the carried layouts: how many elements carry each owed pair', () => {
    const count = new Map<string, { n: number; files: Set<string> }>();
    for (const screen of screenFolders()) {
      for (const { name, file } of layoutsOf(screen)) {
        for (const { el } of everyElement(file)) {
          if (el.part === undefined || el.state === undefined) continue;
          const key = `${el.part} ${el.state}`;
          const mine = count.get(key) ?? { n: 0, files: new Set<string>() };
          mine.n += 1;
          mine.files.add(`${screen}/${name}`);
          count.set(key, mine);
        }
      }
    }
    for (const [part, states] of OWED) for (const state of states) console.log(`states of the styles: ${part} ${state}: ${count.get(`${part} ${state}`)?.n ?? 0} elements in ${count.get(`${part} ${state}`)?.files.size ?? 0} files`);
    expect(count.size).toBeGreaterThan(0);
  }, WALK_MS);
});

describe('the painter lays a state of the styles on a part\'s own picture', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    // A filter asks the canvas how fine its sums are when the first one is made; node has no canvas, and none is asked for more.
    pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as unknown as ReturnType<ReturnType<typeof pixi.DOMAdapter.get>['createCanvas']> });
  });

  const BOX: Rect = { x: 100, y: 60, width: 48, height: 48 };
  const ALPHA = 0.5;
  const UNIT = 3;
  const PLATE = 'made.piece';
  const OTHER = 'made.other';
  const DEAD = 'made.dead';
  const FRAME = 'made.frame';
  const FLOOR = 'made.floor';
  const glowing = (): string => rows().find(([, row]) => row.filter === undefined && (stateLook(rows().find(([, r]) => r === row)![0])?.glows.length ?? 0) > 0)![0];
  const dim = (): string => rows().find(([state, row]) => row.effect === undefined && stateLook(state) !== null)![0];
  const both = (): string => rows().find(([state]) => { const look = stateLook(state); return look !== null && look.matrix !== null && look.glows.length > 0; })![0];
  const plain = (): string => rows().find(([state]) => stateLook(state) === null)![0];
  const made = (): KitRegister => {
    const read = readRegister({
      version: 1,
      fonts: {},
      parts: {
        [PLATE]: { file: 'kit/made.piece.webp', size: [64, 64], kind: 'piece', states: { [plain()]: OTHER } },
        [OTHER]: { file: 'kit/made.other.webp', size: [64, 64], kind: 'piece' },
        [DEAD]: { file: 'kit/made.dead.webp', size: [64, 64], kind: 'piece', painted_as: dim() },
        [PAINTED_DEAD[0]!]: { file: 'kit/made.plate.webp', size: [64, 64], kind: 'piece' },
        [FRAME]: { file: 'kit/made.frame.webp', size: [64, 64], kind: 'frame', slice: { left: 8, top: 8, right: 8, bottom: 8 }, slice_pt: 4, floor: FLOOR, floor_inset_pt: 1 },
        [FLOOR]: { file: 'kit/made.floor.webp', size: [32, 32], kind: 'piece', px_per_pt: 2 },
      },
    });
    expect(read.faults).toEqual([]);
    return read.register;
  };
  const item = (piece: Piece): Item => ({ kind: 'rect', rect: BOX, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: ALPHA, piece });
  const kitOf = (register: KitRegister): Kit => ({ register, texture: () => pixi.Texture.WHITE, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
  const shown = (piece: Piece) => {
    const painter = new paint.ScreenPainter(kitOf(made()));
    painter.show({ items: [item(piece)], controls: [], scrolls: [] }, null, null);
    return painter;
  };
  type Kid = { label: string; x: number; y: number; alpha: number; filters: unknown; children: Kid[]; constructor: unknown };
  const kids = (painter: { root: unknown }): Kid[] => (painter.root as Kid).children;
  const filtersOf = (kid: Kid): unknown[] => (Array.isArray(kid.filters) ? kid.filters : kid.filters === null || kid.filters === undefined ? [] : [kid.filters]);
  const matrixOf = (filter: unknown): number[] => [...(filter as { matrix: number[] }).matrix];
  const glowsUnder = (list: Kid[], look: Look, part: string): void => {
    // The widest glow lies lowest: the styles' order turned round.
    const glows = [...look.glows].reverse();
    expect(list.map((kid) => kid.label)).toEqual(glows.map(() => `${part}:glow`));
    list.forEach((kid, i) => {
      const glow = glows[i]!;
      expect(kid.constructor).toBe(pixi.Sprite);
      near(kid.x, BOX.x + glow.dx * UNIT);
      near(kid.y, BOX.y + glow.dy * UNIT);
      expect(kid.alpha).toBe(ALPHA);
      const filters = filtersOf(kid);
      expect(filters.map((f) => (f as object).constructor)).toEqual(glow.blur > 0 ? [pixi.ColorMatrixFilter, pixi.BlurFilter] : [pixi.ColorMatrixFilter]);
      expect(matrixOf(filters[0])).toEqual(glowMatrix(glow));
      if (glow.blur > 0) near((filters[1] as { strength: number }).strength, glow.blur * UNIT);
    });
  };

  it('a state that is glows alone: a copy of the part in each glow\'s colour under it, blurred by the glow\'s blur in units of the layout, the part untouched on top', () => {
    const state = glowing();
    const look = stateLook(state)!;
    expect(look.matrix).toBeNull();
    const painter = shown({ part: PLATE, state, pt: 1, unit: UNIT });
    const list = kids(painter);
    expect(list.length).toBe(look.glows.length + 1);
    glowsUnder(list.slice(0, -1), look, PLATE);
    const part = list.at(-1)!;
    expect([part.constructor, part.label, part.x, part.y, part.alpha, filtersOf(part)]).toEqual([pixi.Sprite, PLATE, BOX.x, BOX.y, ALPHA, []]);
    painter.destroy();
  });

  it('a state that is a filter: the part in one holder that carries the state\'s matrix; with glows, they lie under the holder; with no unit the pt is the unit', () => {
    for (const state of [dim(), both()]) {
      const look = stateLook(state)!;
      const painter = shown({ part: PLATE, state, pt: UNIT });
      const list = kids(painter);
      expect(list.length).toBe(look.glows.length + 1);
      glowsUnder(list.slice(0, -1), look, PLATE);
      const holder = list.at(-1)!;
      expect([holder.constructor, holder.label]).toEqual([pixi.Container, `${PLATE}:${state}`]);
      expect(filtersOf(holder).map((f) => (f as object).constructor)).toEqual([pixi.ColorMatrixFilter]);
      expect(matrixOf(filtersOf(holder)[0])).toEqual(look.matrix);
      expect(holder.children.map((kid) => [kid.constructor, kid.label, kid.x, kid.y, kid.alpha, filtersOf(kid)])).toEqual([[pixi.Sprite, PLATE, BOX.x, BOX.y, ALPHA, []]]);
      painter.destroy();
    }
  });

  it('a frame\'s floor is in the holder with the frame, under it', () => {
    const state = dim();
    const painter = shown({ part: FRAME, state, pt: 1 });
    const list = kids(painter);
    expect(list.map((kid) => kid.label)).toEqual([`${FRAME}:${state}`]);
    const inside = list[0]!.children;
    expect(inside.length).toBeGreaterThan(1);
    expect(inside.at(-1)!.label).toBe(FRAME);
    expect(inside.at(-1)!.constructor).toBe(pixi.NineSliceSprite);
    for (const kid of inside.slice(0, -1)) expect(kid.label).not.toBe(FRAME);
    painter.destroy();
  });

  it('no look is laid: with no state, in a state that changes no picture, in a state the register draws by another picture, on a picture painted in that state, on a plate painted dead', () => {
    const lone = (piece: Piece, label: string): void => {
      const painter = shown(piece);
      expect(kids(painter).map((kid) => [kid.constructor, kid.label, filtersOf(kid)])).toEqual([[pixi.Sprite, label, []]]);
      painter.destroy();
    };
    lone({ part: PLATE, pt: 1 }, PLATE);
    lone({ part: OTHER, state: plain(), pt: 1 }, OTHER);
    lone({ part: PLATE, state: plain(), pt: 1 }, OTHER);
    lone({ part: DEAD, state: dim(), pt: 1 }, DEAD);
    for (const [state] of rows()) lone({ part: PAINTED_DEAD[0]!, state, pt: 1 }, PAINTED_DEAD[0]!);
    // A state that is none of the styles and that the register names no picture for: the stand-in face, no picture of another state.
    const none = shown({ part: OTHER, state: 'made up', pt: 1 });
    expect(kids(none).length).toBeGreaterThan(0);
    expect(kids(none).map((kid) => kid.constructor)).not.toContain(pixi.Sprite);
    none.destroy();
    // The picture painted in one state still takes another state's look.
    const painter = shown({ part: DEAD, state: glowing(), pt: 1 });
    expect(kids(painter).length).toBe(stateLook(glowing())!.glows.length + 1);
    painter.destroy();
  });
});
