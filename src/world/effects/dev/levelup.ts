// THE DEV PAGE OF THE LEVEL UP MOMENT'S PAINT. Not of the game and not built by it (served by ./levelup-still.mjs).
//
// WHAT IT IS. The one place where `levelUpShow` (src/app/level-up-show.ts) is DRAWN before the apps builder's
// laying stands: a still of the game as the field, dimmed by the schedule's `field` share; the STAND-INS of the
// plate, the words, the pill, the cards, the pips and the tools as pictures (assets-src/fx-levelup/standins.py:
// none of them the game's, none of them mine to paint), laid by the stage's own words (light, fall, size) and the
// schedule's cards; and between them the four Containers the layer will give, in its three depths and the
// fourth over the words, masked by the words' own picture. Each frame is one row of the schedule as the cards and
// chests builder's `partsOf` and the stage's `stageOf` said it (assets-src/fx-levelup/show_run.ts), told to
// `levelUpShow` in the frame's shape of the apps builder's mail of Dec 6, 2026, 12:18 PM MT.
//
// It reads no clock: a picture is drawn when it is asked for, by the step named.
import { Application, Assets, Container, Sprite, Texture } from 'pixi.js';
import { levelUpShow, levelUpShown } from '../../../app/level-up-show';
import type { LevelUpPart, LevelUpShowFrame, LevelUpShowLayers } from '../../../app/level-up-show';
import { LEVEL_UP, LEVEL_UP_GOLD, LEVEL_UP_GLINT, LEVEL_UP_PALEST } from '../levelup';

interface Box { x: number; y: number; width: number; height: number }
interface Places {
  window: { width: number; height: number };
  pictures: Record<string, Box>;
  words: { rest: Box; drop: number; middle: [number, number] };
  cards: { height: number; newest: Box }[];
  knight: { box: Box };
}
interface Row {
  reduce: boolean; step: number; name: string;
  parts: { field: number; ring: number | null; sparks: { share: number; most: number } | null; rays: 'turning' | 'still' | null; raysTurn: number | null; pipBreath: number | null; tools: number; cards: { light: number; rise: number }[] };
  stage: { words: { light: number; fall: number; scale: number } | null };
}
interface Ask {
  step: number; reduce: boolean; flashing: string;
  /** false: no paint at all (the Containers left empty); a list: those parts alone are left to be seen. */
  paint?: boolean | LevelUpPart[];
  /** false: the stand-in words are not drawn (their place and light are still told), so that what lies behind them is seen. */
  words?: boolean;
  /** true: the frame tells the words' rest and drop as well as their box. */
  rest?: boolean;
  /** A box of the window (x, y, width, height): the picture given back is that box alone, pixel for pixel. */
  crop?: [number, number, number, number];
}

const WHOLE = 1, HALF = 2, WHITE = 255;
/** STAND-INS of the earlier sheets (assets-src/fx-levelup/share_sheet.py, `frame`): how a card rises into its place, and how the plate opens. */
const CARD_RISE = { power: 3, share: 0.22 };
const smooth = (u: number): number => u * u * (3 - 2 * u);

let app: Application | null = null;
let places: Places | null = null;
let rows = new Map<string, Row>();
const pic: Record<string, Sprite> = {};
let layers: LevelUpShowLayers | null = null;
let mask: Sprite | null = null;

function sprite(name: string, tex: Texture, into: Container): Sprite {
  const s = new Sprite(tex);
  const at = places!.pictures[name]!;
  s.position.set(at.x, at.y);
  s.label = name;
  into.addChild(s);
  pic[name] = s;
  return s;
}

/** A picture laid so that it grows about a point of the window (the stand-in words grow about the middle of their box, not of their letters' picture). */
function about(s: Sprite, at: Box, point: [number, number]): void {
  s.pivot.set(point[0] - at.x, point[1] - at.y);
  s.position.set(point[0], point[1]);
}

const dev = {
  /** The paint's own picks and its two colours, as the drawers hold them: a sheet reads them here and types none. */
  picks(): { picks: typeof LEVEL_UP; gold: number; palest: number; glint: number } { return { picks: LEVEL_UP, gold: LEVEL_UP_GOLD, palest: LEVEL_UP_PALEST, glint: LEVEL_UP_GLINT }; },

  /** Load a window's field, stand-ins, places and the schedule's rows from a folder the server gives. */
  async load(dir: string, shares: string): Promise<{ window: { width: number; height: number }; rows: number }> {
    places = await (await fetch(`${dir}/places.json`)).json() as Places;
    const told = await (await fetch(shares)).json() as { rows: Row[] };
    rows = new Map(told.rows.map((r) => [`${r.reduce}:${r.step}`, r]));
    const { width, height } = places.window;
    const canvas = document.getElementById('stage') as HTMLCanvasElement;
    app = new Application();
    await app.init({ canvas, width, height, background: 0x000000, antialias: false, preference: 'webgl', preserveDrawingBuffer: true, autoStart: false, resolution: 1 });
    const names = ['field', 'plate', 'words', 'mask', 'pill', 'card-0', 'card-1', 'card-2', 'pips-0', 'pips-1', 'pips-2', 'tools'];
    const tex: Record<string, Texture> = {};
    for (const n of names) tex[n] = await Assets.load<Texture>(`${dir}/${n}.png`);
    places.pictures['field'] = { x: 0, y: 0, width, height };
    const stage = app.stage;
    layers = { ring: new Container(), behindWords: new Container(), behindPip: new Container(), overWords: new Container() };
    sprite('field', tex['field']!, stage);
    stage.addChild(layers.ring);
    sprite('plate', tex['plate']!, stage);
    stage.addChild(layers.behindWords);
    about(sprite('words', tex['words']!, stage), places.pictures['words']!, places.words.middle);
    // the layer's promise: the fourth Container comes ALREADY MASKED by the words' own picture
    mask = sprite('mask', tex['mask']!, stage);
    about(mask, places.pictures['mask']!, places.words.middle);
    stage.addChild(layers.overWords);
    layers.overWords.mask = mask;
    sprite('pill', tex['pill']!, stage);
    for (const i of [0, 1, 2]) sprite(`card-${i}`, tex[`card-${i}`]!, stage);
    stage.addChild(layers.behindPip);
    for (const i of [0, 1, 2]) sprite(`pips-${i}`, tex[`pips-${i}`]!, stage);
    sprite('tools', tex['tools']!, stage);
    return { window: places.window, rows: rows.size };
  },

  /** Lay one row of the schedule and draw it; the picture, what the frame told, and what each part holds. */
  draw(ask: Ask): { url: string; frame: Omit<LevelUpShowFrame, 'moment'> | null; held: Record<string, { corners: number; triangles: number; box: [number, number, number, number]; strongest: number } | null> } {
    if (!app || !places || !layers || !mask) throw new Error('load first');
    const row = rows.get(`${ask.reduce}:${ask.step}`);
    if (!row) throw new Error(`the schedule's rows hold no step ${ask.step} (reduce ${ask.reduce})`);
    const p = row.parts, w = row.stage.words;
    const grey = Math.round(p.field * WHITE);
    pic['field']!.tint = (grey << 16) | (grey << 8) | grey;
    pic['plate']!.alpha = w ? w.light * smooth(w.fall) : 0;
    const rest = places.words.rest, drop = places.words.drop;
    let box: Box | null = null;
    for (const name of ['words', 'mask']) {
      const s = pic[name]!;
      s.visible = w !== null;
      if (w) {
        s.scale.set(w.scale);
        s.position.set(places.words.middle[0], places.words.middle[1] - (WHOLE - w.fall) * drop);
        s.alpha = name === 'mask' ? WHOLE : w.light;
      }
    }
    if (ask.words === false) pic['words']!.visible = false;
    if (w) {
      const bw = rest.width * w.scale, bh = rest.height * w.scale;
      box = { x: rest.x + rest.width / HALF - bw / HALF, y: rest.y + rest.height / HALF - bh / HALF - (WHOLE - w.fall) * drop, width: bw, height: bh };
    }
    pic['pill']!.alpha = w ? w.light : 0;
    let pip: Box | null = null;
    p.cards.forEach((c, i) => {
      const dy = (WHOLE - c.rise) ** CARD_RISE.power * CARD_RISE.share * places!.cards[i]!.height;
      for (const name of [`card-${i}`, `pips-${i}`]) {
        const s = pic[name]!, at = places!.pictures[name]!;
        s.alpha = c.light;
        s.position.set(at.x, at.y + dy);
      }
      // the frame tells ONE newest pip: the middle card's, where that card is drawn
      if (i === 1 && c.light > 0) { const n = places!.cards[i]!.newest; pip = { x: n.x, y: n.y + dy, width: n.width, height: n.height }; }
    });
    pic['tools']!.alpha = p.tools;
    let frame: LevelUpShowFrame | null = null;
    if (ask.paint !== false) {
      frame = {
        window: places.window, knight: places.knight.box,
        words: w && box ? (ask.rest ? { box, light: w.light, rest, drop } : { box, light: w.light }) : null,
        pip, flashing: ask.flashing, reduceMotion: ask.reduce, moment: { parts: p, stage: row.stage },
      };
    }
    levelUpShow(layers, frame);
    if (Array.isArray(ask.paint)) {
      const keep = ask.paint;
      for (const c of [layers.ring, layers.behindWords, layers.behindPip, layers.overWords]) for (const m of c.children) if (!keep.includes(m.label as LevelUpPart)) m.visible = false;
    }
    app.renderer.render(app.stage);
    const shown = levelUpShown(layers);
    const held: Record<string, { corners: number; triangles: number; box: [number, number, number, number]; strongest: number } | null> = {};
    (Object.keys(shown) as LevelUpPart[]).forEach((name) => {
      const l = shown[name];
      if (!l) { held[name] = null; return; }
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0; i < l.positions.length; i += 2) { x0 = Math.min(x0, l.positions[i]!); x1 = Math.max(x1, l.positions[i]!); y0 = Math.min(y0, l.positions[i + 1]!); y1 = Math.max(y1, l.positions[i + 1]!); }
      held[name] = { corners: l.strength.length, triangles: l.indices.length / 3, box: [x0, y0, x1, y1], strongest: Math.max(...l.strength) };
    });
    const told = frame ? { window: frame.window, knight: frame.knight, words: frame.words, pip: frame.pip, flashing: frame.flashing, reduceMotion: frame.reduceMotion } : null;
    const whole = app.canvas as HTMLCanvasElement;
    if (!ask.crop) return { url: whole.toDataURL('image/png'), frame: told, held };
    const [x, y, cw, ch] = ask.crop;
    const part = document.createElement('canvas');
    part.width = cw; part.height = ch;
    const c = part.getContext('2d')!;
    c.imageSmoothingEnabled = false;
    c.drawImage(whole, x, y, cw, ch, 0, 0, cw, ch);
    return { url: part.toDataURL('image/png'), frame: told, held };
  },
};

(window as unknown as { levelUpDev: typeof dev }).levelUpDev = dev;
