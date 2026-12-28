// THE LOOK OF THE CHEST'S SHOW (kit/addenda/030-the-chests-show.md; game-plan/GAME-PLAN-systems.md l.293 to
// l.298: "Touching the chest opens it at once", "Light bursts and items spin past", "Each item locks in with a
// flash while gold counts up", "Peaks: one item, a single light column"; the lead's ruling of Dec 6, 2026,
// 10:49 PM MT on the look as filmed: "YES, WIRE IT, as a working look that is Brandons to refuse").
//
// WHAT IT IS. A pure drawer: from where the app's count of the show stands (`ChestShowShares`) and where the
// screen laid the chest, its items and the counter's coin (`ChestShowPlaces`), it says what MOVES, what is
// LIT and what COINS fly on that step (`ChestShowLook`). It draws nothing: the app moves the painter's pieces
// by their depth's name and draws the lights and the coins in three guests of the painter (src/ui/paint.ts
// `Painter.guest`), seated at the depths the chest's binder names (`CHEST_SHOW_DEPTHS`).
//
// WHAT IT READS. Shares and no setting (the lead's rule of Dec 6, 2026, 10:15 AM MT: "each drawer reads a
// share and no setting"). It imports nothing of src/app and nothing of the data, holds no clock and no state:
// the same shares give the same look. Every time in it is a share of the moment that stands (`step` of
// `steps`), so a moment's length, which is its sound's (addendum 030, rule 2), is never typed and never moved
// here. Reduce Motion is the word `steady`, handed in: nothing moves and no coin flies. Flashing is no word at
// all: a light FLASHES on the schedule's own steps alone (`sinceFlash`; rule 11: "The flashes are these and no
// others"), and where the schedule names none (`sinceFlash` null: Flashing reduced or off) "the tile takes its
// gold rim steadily".
//
// PICK (the look, shown as six films on Dec 6, 2026, and taken as a working look): every figure of `LOOK`
// below is the look's own, a share of the chest's breadth, of the window or of a moment; none is a number of
// the game and none stands in the data. Brandon may refuse any of them.
// PICK D41 (addendum 030, rule 11: "The flashes are these and no others. One at each lock's first step ... And
// the strobe"): the two flares the films showed with Flashing on, as the lid opens and as the light bursts,
// are NOT drawn: the schedule names no flash there. The mouth's glow and the pillar rise without them.
import type { Rect } from './window-rule';

/** The parts of the show, by the schedule's own words (src/app/chest-show `MomentName`; src/ui imports nothing of src/app). */
export type ChestShowPart = 'lands' | 'lid' | 'rise' | 'lock' | 'peak' | 'calm';

/**
 * WHERE THE APP'S COUNT STANDS, as this drawer reads it: the type of what the app gives on `ui.chestShow`
 * beside `part`, `locked` and `gold` (the binder's `ShowAt`).
 */
export interface ChestShowShares {
  part: ChestShowPart;
  /** The step inside the moment that stands, from 0. */
  step: number;
  /** The moment's length in steps. */
  steps: number;
  /** Of a lock: the chest's place that locks, from 0; null on every other part. */
  place: number | null;
  /** How many places the chest holds: the locks the show counts. */
  count: number;
  /**
   * The steps since the schedule's newest flash, 0 on its own step; null where the schedule holds no flash at
   * or before this step (Flashing reduced or off, and every step before the first lock).
   */
  sinceFlash: number | null;
  /** Whether the wheel of rays stands on this peak (the schedule's word). */
  rays: boolean;
  /** Reduce Motion: nothing moves and no coin flies; the lights stand. */
  steady: boolean;
}

/**
 * THE DEPTHS OF THE SHOW, by the names the chest's binder lays them under (src/ui/binders/chest.ts,
 * `LayoutElement.depth`) and the composer tells back with each one's box as drawn (src/ui/compose.ts `Depth`).
 *  - `chest`: the chest's own piece. `under`: a mark straight over it, under the heading and the items.
 *  - `place(p)`: the item of the chest's place `p` with all it holds: a riser, a tile, a card.
 *  - `mid`: the gold counter, so a guest seated there lies over the items and under the counter. `coin`: the
 *    counter's coin. `over`: a mark straight over the counter, under Skip and the lesson's plate.
 */
export const CHEST_SHOW_DEPTHS = {
  chest: 'chest.show.chest',
  /** A mark of no paint at a peak: where the chest stood on the parts before it, the landing's box (the binder lays it). */
  from: 'chest.show.from',
  /** The same box at the end of the last lock and the start of the peak. */
  meet: 'chest.show.meet',
  under: 'chest.show.under',
  mid: 'chest.show.mid',
  over: 'chest.show.over',
  coin: 'chest.show.coin',
  place: (p: number): string => `${PLACE}${p}`,
} as const;
const PLACE = 'chest.show.place.';

/** An item as laid: the chest's place it stands for and its box as drawn, in the window's own pixels. */
export interface ChestShowItem { place: number; rect: Rect }
/** What the screen laid of the show, in the window's own pixels. A file that holds no chest has none. */
export interface ChestShowPlaces {
  chest: Rect | null;
  /** At a peak: where the chest stood on the parts before it (the landing's box); absent or null where none is named. */
  from?: Rect | null;
  meet?: Rect;
  items: ChestShowItem[];
  coin: Rect | null;
  /** The window as drawn. */
  window: { width: number; height: number };
}

/** The places of the show from the depths the composer told (`Composed.depths`): each name once, the items by their place. */
export function chestShowPlaces(depths: readonly { name: string; rect: Rect }[], window: { width: number; height: number }): ChestShowPlaces {
  const of = (name: string): Rect | null => depths.find((d) => d.name === name)?.rect ?? null;
  const items: ChestShowItem[] = [];
  for (const d of depths) {
    if (!d.name.startsWith(PLACE)) continue;
    const place = Number(d.name.slice(PLACE.length));
    if (Number.isInteger(place) && place >= 0) items.push({ place, rect: d.rect });
  }
  items.sort((a, b) => a.place - b.place);
  const from = of(CHEST_SHOW_DEPTHS.from);
  const meet = of(CHEST_SHOW_DEPTHS.meet);
  return { chest: of(CHEST_SHOW_DEPTHS.chest), ...(from === null ? {} : { from }), ...(meet ? { meet } : {}), items, coin: of(CHEST_SHOW_DEPTHS.coin), window };
}

/**
 * A piece moved on this step: everything of the depth `depth` is scaled by `sx`, `sy` about the point `about`
 * of the window, then moved by `dx`, `dy`, and drawn at `alpha` of its own light. A depth with no move stands
 * as laid.
 */
export interface ChestShowMove { depth: string; about: { x: number; y: number }; sx: number; sy: number; dx: number; dy: number; alpha: number }
/** A list of added lights, a mesh: x, y of each corner in window pixels; `strength` and `pale` a corner each, 0 to 1; `indices` three a triangle (the shape of src/world/effects/levelup.ts `Lights`). */
export interface ChestShowLights { positions: number[]; strength: number[]; pale: number[]; indices: number[] }
/** The guest a coin is drawn in. */
export type ChestShowLayer = 'under' | 'mid' | 'over';
/** A coin in flight: its middle, its breadth, how far it has spun (radians), its light 0 to 1. */
export interface ChestShowCoin { x: number; y: number; size: number; spin: number; light: number; layer: ChestShowLayer }
/**
 * THE LOOK OF ONE STEP. The guest at `under` draws `back`, then its coins, then `front`; the guest at `mid`
 * its coins; the guest at `over` its coins, then `top`.
 */
export interface ChestShowLook { moves: ChestShowMove[]; back: ChestShowLights; front: ChestShowLights; top: ChestShowLights; coins: ChestShowCoin[] }

/** THE LOOK'S OWN FIGURES (the PICK at the head): shares, none a number of the game. */
export const LOOK = {
  /** The open chest's mouth, as shares of its piece's box: its middle, half its breadth, how deep it shows. */
  mouth: { x: 0.5, y: 0.47, half: 0.33, deep: 0.055 },
  /** The closed chest's keyhole, as shares of its piece's box. */
  keyhole: { x: 0.495, y: 0.57 },
  lands: {
    /** The share of the moment the chest strikes the ground at; before it, it falls this many of its heights. */
    strike: 0.27, fall: 1.7,
    /** The share of the moment its light takes to come as it falls in, and its light on the first step. */
    seen: 0.083, first: 0.25,
    /** The squash after the strike: how wide and how low at most, how fast it dies and how fast it swings (by the share). */
    wide: 0.13, low: 0.17, dies: 9.6, swings: 36,
    /** The dust: a ring along the ground for this share of the moment. */
    dust: 0.333,
    /** The keyhole's light: from this share of the moment, over this share. */
    key: { from: 0.5, over: 0.417, light: 0.5, reach: 0.2 },
  },
  lid: {
    /** The spring of the chest as the lid bursts open. */
    wide: 0.1, low: 0.2, dies: 10, swings: 37.2,
    /** The lid stands half open for this share of the moment, where the kit holds a picture of it. */
    half: 0.07,
    /** The glow comes out of the mouth from this share, over this share; the first beam rises from and over these. */
    open: { from: 0.017, over: 0.15 }, up: { from: 0.033, over: 0.367 },
    /** The coins that leap out and fall back: how many, when they are born and how long they live (shares of the moment). */
    coins: 9, born: { from: 0.033, over: 0.133 }, life: { least: 0.5, more: 0.233 },
  },
  /** The glow that stands in the open mouth: from the lid on, and on the calm frame. */
  glow: { show: 0.85, calm: 0.7 },
  rise: {
    /** The pillar grows over this share of the moment. */
    grown: 0.133,
    /** The pillar's soft head while it grows: the share of the full pillar's length over which its light goes over into nothing. */
    head: 0.3,
    /** The items leave the mouth one after another: the first at `from`, each `gap` later at most, and all at rest `rest` before the moment's end; a rise lasts `over`. */
    from: 0.067, gap: 0.144, over: 0.4, rest: 0.03,
    /** How small an item leaves the mouth, as a share of its size at rest. */
    small: 0.2,
    /** The fountain's coins. */
    coins: 30, life: { least: 0.38, more: 0.24 },
  },
  /** The thin rays about the pillar. */
  rays: 9,
  lock: {
    /** The tile that locks swells to this and settles over this share of its lock. */
    swell: 1.28, settle: 0.333,
    /** The flash dies over this share of the moment; its ring runs out over this share. */
    flash: 0.3, ring: 0.467,
    /** A tile still to lock: its size and its light, taken over this share of the first lock. */
    waits: { size: 0.86, light: 0.62, over: 0.33 },
    /** The pillar's light through the locks, taken over this share of the first lock. */
    pillar: 0.6, dims: 0.5,
    /** The stream of coins into the counter: one born each share of a lock, each this share of a lock in flight. */
    every: 0.0667, life: 0.867,
  },
  peak: {
    /** A beat of the strobe dies over this share of the peak. */
    beat: 0.125,
    /** The chest is drawn from the landing's size to its peak's box over this first share of the peak. */
    draw: 0.25,
    /** The wheel of rays: its spokes, and how far it turns through the peak (radians). */
    spokes: 14, turn: 0.7,
    /** The rain of coins under the wheel. */
    coins: 44,
  },
} as const;

const TURN = Math.PI * 2;
const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, f: number): number => a + (b - a) * f;
const smooth = (u: number): number => { const x = clamp(u); return x * x * (3 - 2 * x); };
const outCubic = (u: number): number => 1 - (1 - clamp(u)) ** 3;
const outBack = (u: number, over: number): number => { const x = clamp(u) - 1; return 1 + (over + 1) * x * x * x + over * x * x; };
/** A dealt number, 0 to under 1, the same every time: the mathematics of a shuffle, not a number of the game. */
const dealt = (i: number, k: number): number => { const s = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return s - Math.floor(s); };

const none = (): ChestShowLights => ({ positions: [], strength: [], pale: [], indices: [] });
/** The least light that is drawn. */
const FAINT = 0.003;
function corner(l: ChestShowLights, x: number, y: number, s: number, p: number): number {
  l.positions.push(x, y); l.strength.push(clamp(s)); l.pale.push(clamp(p));
  return l.strength.length - 1;
}
/** A soft round light: whole at its middle, nothing at its edge. */
function glow(l: ChestShowLights, cx: number, cy: number, rx: number, ry: number, s: number, p: number, n = 32): void {
  if (s <= FAINT) return;
  const c = corner(l, cx, cy, s, p);
  const mid: number[] = [], out: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = (TURN * i) / n, ca = Math.cos(a), sa = Math.sin(a);
    mid.push(corner(l, cx + ca * rx * 0.42, cy + sa * ry * 0.42, s * 0.46, p * 0.85));
    out.push(corner(l, cx + ca * rx, cy + sa * ry, 0, p * 0.4));
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    l.indices.push(c, mid[i]!, mid[j]!, mid[i]!, out[i]!, out[j]!, mid[i]!, out[j]!, mid[j]!);
  }
}
/** A beam: lit along its middle line, dark at its two sides; `s0` at its foot to `s1` at its end. */
function beam(l: ChestShowLights, x0: number, y0: number, w0: number, x1: number, y1: number, w1: number, s0: number, s1: number, p: number, rows = 12): void {
  if (s0 <= FAINT && s1 <= FAINT) return;
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  let before: [number, number, number] | null = null;
  for (let r = 0; r <= rows; r++) {
    const f = r / rows, cx = lerp(x0, x1, f), cy = lerp(y0, y1, f), w = lerp(w0, w1, f), s = lerp(s0, s1, f);
    const row: [number, number, number] = [corner(l, cx - nx * w, cy - ny * w, 0, p * 0.4), corner(l, cx, cy, s, p), corner(l, cx + nx * w, cy + ny * w, 0, p * 0.4)];
    if (before) l.indices.push(before[0], before[1], row[1], before[0], row[1], row[0], before[1], before[2], row[2], before[1], row[2], row[1]);
    before = row;
  }
}
/** A thin ring of light. */
function ring(l: ChestShowLights, cx: number, cy: number, rx: number, ry: number, breadth: number, s: number, p: number, n = 40): void {
  if (s <= FAINT) return;
  const a: number[] = [], b: number[] = [], c: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = (TURN * i) / n, ca = Math.cos(t), sa = Math.sin(t);
    a.push(corner(l, cx + ca * (rx - breadth), cy + sa * (ry - breadth), 0, p));
    b.push(corner(l, cx + ca * rx, cy + sa * ry, s, p));
    c.push(corner(l, cx + ca * (rx + breadth), cy + sa * (ry + breadth), 0, p));
  }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; l.indices.push(a[i]!, b[i]!, b[j]!, a[i]!, b[j]!, a[j]!, b[i]!, c[i]!, c[j]!, b[i]!, c[j]!, b[j]!); }
}

/**
 * How a coin in flight is drawn: its breadth and its height as it turns about its own line, how far it leans
 * (radians), and whether it shows its edge rather than its face (for a painter that holds a picture of each).
 */
export function chestShowCoinDraw(coin: ChestShowCoin): { wide: number; high: number; lean: number; edge: boolean } {
  const face = Math.abs(Math.cos(coin.spin));
  return { wide: coin.size, high: coin.size * (0.3 + 0.7 * face), lean: Math.sin(coin.spin * 0.5) * 0.5, edge: face < 0.35 };
}

const middle = (r: Rect): { x: number; y: number } => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
/** One place alone: a count of what stands on the page, not a number of the game. */
const ALONE = 1;

/** THE LOOK of one step of the show. */
export function chestShowLook(at: ChestShowShares, places: ChestShowPlaces): ChestShowLook {
  const look: ChestShowLook = { moves: [], back: none(), front: none(), top: none(), coins: [] };
  const { moves, back, front, top, coins } = look;
  const { part, steady } = at;
  const win = places.window;
  const steps = Math.max(1, at.steps);
  /** The share of the moment that is gone: 0 on its first step, under 1 on its last. */
  const s = clamp(at.step / steps);
  /** The share of the moment since the schedule's newest flash; null where it holds none. */
  const since = at.sinceFlash === null ? null : Math.max(0, at.sinceFlash) / steps;
  /** A light of the schedule's flash: whole on its step, gone `over` of the moment after it; nothing where the schedule holds none. */
  const flash = (over: number): number => (since === null ? 0 : clamp(1 - since / over));
  const moving = !steady;
  const items = places.items;
  const chest = places.chest;

  // THE PILLAR from the mouth to above the window, with thin rays about it; it stands from the rise to the peak.
  const pillar = (mouth: Mouth, unit: number, light: number, grown: number, sway: number): void => {
    const endY = -win.height * 0.08;
    const topY = lerp(mouth.y, endY, grown);
    // A SOFT HEAD WHILE IT GROWS (G2, Dec 9, 2026; tests/ui/chest-show-edge.test.ts): a pillar that is not yet
    // grown ended lit across its whole breadth, a straight bright edge over the chest. Its top is dark for as
    // long as it stands inside the window, and its light goes over into nothing along its head, the last
    // `LOOK.rise.head` of the full pillar's length (the whole of it while it is shorter than that). Once the top
    // is past the window's edge it takes its light back as it goes, so the grown pillar is the one it was and
    // nothing pops. A grown pillar is laid as before, corner for corner.
    const column = (half0: number, half1: number, s0: number, s1: number, pale: number): void => {
      if (grown >= 1) { beam(front, mouth.x, mouth.y, half0, mouth.x, topY, half1, s0, s1, pale, 16); return; }
      const whole = mouth.y - endY, tall = mouth.y - topY;
      if (!(tall > 0)) return;
      const out = clamp(-topY / -endY);
      const neck = clamp(1 - (LOOK.rise.head * whole) / tall);
      const sEnd = s1 * grown;
      if (neck > 0) beam(front, mouth.x, mouth.y, half0, mouth.x, lerp(mouth.y, topY, neck), lerp(half0, half1, neck), s0, lerp(s0, sEnd, neck), pale, 12);
      beam(front, mouth.x, lerp(mouth.y, topY, neck), lerp(half0, half1, neck), mouth.x, topY, half1, lerp(s0, sEnd, neck), sEnd * out, pale, 6);
    };
    column(mouth.half * 0.98, mouth.half * 1.55, 0.62 * light, 0.3 * light, 0.5);
    column(mouth.half * 0.4, mouth.half * 0.55, 0.5 * light, 0.22 * light, 0.95);
    const n = LOOK.rays;
    for (let i = 0; i < n; i++) {
      const across = i / (n - 1) - 0.5;
      const lean = across * 1.15 + (moving ? 0.07 * Math.sin(sway * TURN + i * 1.7) : 0);
      const reach = (win.height * 0.55 + dealt(i, 11) * win.height * 0.5) * grown;
      const x0 = mouth.x + across * mouth.half * 1.5;
      beam(back, x0, mouth.y, unit * 0.012, x0 + Math.sin(lean) * reach, mouth.y - Math.cos(lean) * reach, unit * (0.03 + 0.03 * dealt(i, 12)), 0.36 * light, 0, 0.7, 6);
    }
  };

  if (chest === null) {
    // A peak whose file holds no chest: the cards alone are lit.
    if (part === 'peak') peakLight(look, at, places, s, flash(LOOK.peak.beat), since !== null, moving, null, pillar);
    return look;
  }
  const CHEST = CHEST_SHOW_DEPTHS.chest;
  // THE PEAK'S CHEST IS DRAWN IN (the lead's ruling of Dec 9, 2026, 10:08 AM MT: at the peak the chest stands by
  // its file's own box, and "The change from the landing size to the files box is a drawn move within the cards
  // rise, never in one step"). The piece stands whole and centred in the peak's box, of the shape it had before
  // (`from`, the landing's box: the painter lays a piece as large as its box holds); over the peak's first share
  // it is drawn from where it stood to there, about the middle of its foot, of one shape all the way.
  // PICK (the show draws no rise of the cards on the peak: they stand with its file on its first step): the
  // move takes the peak's first share, `LOOK.peak.draw`.
  // PICK (the ruling: "under Reduce Motion your pick"): nothing is drawn moving; it stands in its box at once.
  const stood = ((): Rect => {
    // Move the piece and the light at its mouth together. The final lock reaches the
    // handoff on its last drawn frame, before full-size cards replace the tiles.
    const meet = places.meet;
    if (moving && part === 'lock' && meet && chest.width > 0) {
      const u = smooth(at.step / Math.max(1, steps - 1));
      const scale = lerp(1, meet.width / chest.width, u);
      const dx = (meet.x - chest.x) * u, dy = (meet.y - chest.y) * u;
      moves.push({ depth: CHEST, about: { x: chest.x, y: chest.y }, sx: scale, sy: scale, dx, dy, alpha: 1 });
      return { x: chest.x + dx, y: chest.y + dy, width: chest.width * scale, height: chest.height * scale };
    }
    const from = part === 'peak' ? meet ?? places.from ?? null : null;
    if (from === null || !(from.width > 0 && from.height > 0)) return chest;
    const fit = Math.min(chest.width / from.width, chest.height / from.height);
    const rest: Rect = { x: chest.x + (chest.width - from.width * fit) / 2, y: chest.y + (chest.height - from.height * fit) / 2, width: from.width * fit, height: from.height * fit };
    const e = moving ? smooth(s / LOOK.peak.draw) : 1;
    if (!(e < 1)) return rest;
    const grown = lerp(1 / fit, 1, e);
    const about = { x: rest.x + rest.width / 2, y: rest.y + rest.height };
    const [dx, dy] = [(from.x + from.width / 2 - about.x) * (1 - e), (from.y + from.height - about.y) * (1 - e)];
    moves.push({ depth: CHEST, about, sx: grown, sy: grown, dx, dy, alpha: 1 });
    return { x: about.x + dx - (rest.width * grown) / 2, y: about.y + dy - rest.height * grown, width: rest.width * grown, height: rest.height * grown };
  })();
  const foot = { x: stood.x + stood.width / 2, y: stood.y + stood.height };
  const mouth: Mouth = { x: stood.x + stood.width * LOOK.mouth.x, y: stood.y + stood.height * LOOK.mouth.y, half: stood.width * LOOK.mouth.half, deep: stood.height * LOOK.mouth.deep };
  const unit = stood.width;

  if (part === 'lands') {
    // THE CHEST LANDS: it falls in from above, strikes, squashes and settles; the keyhole takes a small light before the lid.
    const k = LOOK.lands;
    if (moving) {
      if (s < k.strike) {
        const f = s / k.strike;
        moves.push({ depth: CHEST, about: foot, sx: 1, sy: 1, dx: 0, dy: -(1 - f * f) * chest.height * k.fall, alpha: clamp(k.first + (1 - k.first) * (s / k.seen)) });
      } else {
        const u = s - k.strike, wave = Math.exp(-u * k.dies) * Math.cos(u * k.swings);
        moves.push({ depth: CHEST, about: foot, sx: 1 + k.wide * wave, sy: 1 - k.low * wave, dx: 0, dy: 0, alpha: 1 });
        // The dust of the strike: a low ring of dim light running out along the ground.
        if (u < k.dust) { const v = u / k.dust; ring(back, foot.x, foot.y - chest.height * 0.04, unit * (0.5 + 0.55 * outCubic(v)), unit * (0.07 + 0.05 * v), unit * 0.07, 0.22 * (1 - v), 0.2); }
      }
    }
    const key = moving ? smooth((s - k.key.from) / k.key.over) : 1;
    const r = unit * k.key.reach * (0.6 + 0.4 * key);
    glow(top, chest.x + chest.width * LOOK.keyhole.x, chest.y + chest.height * LOOK.keyhole.y, r, r, k.key.light * key, 0.5);
    return look;
  }

  // The light that stands in the open chest's mouth from the lid on.
  const mouthGlow = (light: number, reach: number): void => {
    glow(front, mouth.x, mouth.y, mouth.half * 1.25, mouth.deep * 3.2, light, 0.75);
    glow(front, mouth.x, mouth.y - unit * 0.16 * reach, mouth.half * 1.5 * (0.7 + 0.3 * reach), unit * 0.42 * reach, light * 0.5, 0.35);
  };

  if (part === 'calm') { mouthGlow(LOOK.glow.calm, 1); return look; }

  if (part === 'lid') {
    // THE LID BURSTS OPEN UPWARD: the chest is pressed down, springs up past its height and settles; the glow comes out of its mouth.
    const k = LOOK.lid;
    if (moving) {
      const wave = Math.exp(-s * k.dies) * Math.cos(s * k.swings);
      moves.push({ depth: CHEST, about: foot, sx: 1 + k.wide * wave, sy: 1 - k.low * wave, dx: 0, dy: 0, alpha: 1 });
    }
    const open = moving ? smooth((s - k.open.from) / k.open.over) : 1;
    mouthGlow(LOOK.glow.show * open, open);
    // The first light out of the chest: a short beam that rises and thins.
    const up = moving ? outCubic((s - k.up.from) / k.up.over) : 1;
    beam(front, mouth.x, mouth.y, mouth.half * 0.95, mouth.x, mouth.y - unit * (0.5 + 1.1 * up), mouth.half * (1.0 + 0.5 * up), 0.5 * open, 0, 0.55);
    // A handful of coins leap out of the mouth and fall back.
    if (moving) for (let i = 0; i < k.coins; i++) {
      const born = k.born.from + dealt(i, 1) * k.born.over, life = k.life.least + dealt(i, 2) * k.life.more, u = (s - born) / life;
      if (u < 0 || u >= 1) continue;
      const vx = (dealt(i, 3) - 0.5) * unit * 1.1, vy = -(0.9 + dealt(i, 4) * 0.7) * unit, g = unit * 2.3;
      coins.push({ x: mouth.x + (dealt(i, 5) - 0.5) * mouth.half + vx * u, y: mouth.y + vy * u + 0.5 * g * u * u, size: unit * (0.035 + 0.02 * dealt(i, 6)), spin: u * (5 + 6 * dealt(i, 7)) + dealt(i, 8) * TURN, light: clamp(u * 8) * clamp((1 - u) * 5), layer: 'under' });
    }
    return look;
  }

  if (part === 'rise') {
    // LIGHT BURSTS UPWARD, THE ITEMS RISE IN THE BEAM, one after another, and every one is at rest before the moment ends.
    const k = LOOK.rise;
    mouthGlow(LOOK.glow.show, 1);
    pillar(mouth, unit, 1, moving ? outCubic(s / k.grown) : 1, s);
    if (!moving) return look;
    const gap = Math.min(k.gap, (1 - k.from - k.over - k.rest) / Math.max(ALONE, items.length - ALONE));
    items.forEach((item, i) => {
      const u = (s - (k.from + i * gap)) / k.over, e = outBack(u, 1.1);
      const to = middle(item.rect);
      if (u >= 1) return;
      moves.push({ depth: CHEST_SHOW_DEPTHS.place(item.place), about: to, sx: lerp(k.small, 1, e), sy: lerp(k.small, 1, e), dx: (mouth.x - to.x) * (1 - e), dy: (mouth.y - to.y) * (1 - e), alpha: clamp(u * 5) });
    });
    // The coins that fly up in the beam: each is born so that it has fallen out of sight before the moment ends.
    for (let i = 0; i < k.coins; i++) {
      const life = k.life.least + dealt(i, 22) * k.life.more, born = dealt(i, 21) * (1 - life - k.rest), u = (s - born) / life;
      if (u < 0 || u >= 1) continue;
      const side = dealt(i, 23) - 0.5, vx = side * unit * 1.5, vy = -(1.5 + dealt(i, 24) * 1.4) * unit, g = unit * 1.6;
      coins.push({ x: mouth.x + side * mouth.half * 1.2 + vx * u, y: mouth.y + vy * u + 0.5 * g * u * u, size: unit * (0.036 + 0.026 * dealt(i, 25)), spin: u * (6 + 7 * dealt(i, 26)) + dealt(i, 27) * TURN, light: clamp(u * 7) * clamp((1 - u) * 3.5), layer: dealt(i, 28) > 0.6 ? 'mid' : 'under' });
    }
    return look;
  }

  if (part === 'lock') {
    // EACH ITEM LOCKS IN WITH A FLASH, THE GOLD COUNTS UP: the tile that locks swells and settles; coins stream to the counter.
    const k = LOOK.lock;
    const place = at.place ?? 0;
    const locks = Math.max(ALONE, at.count);
    /** How far the locks have gone, in locks: the place that locks and the share of its lock. */
    const gone = place + s;
    const on = since !== null;
    mouthGlow(LOOK.glow.show, 1);
    pillar(mouth, unit, moving ? lerp(1, k.pillar, smooth(gone / k.dims)) : k.pillar, 1, gone / locks);
    items.forEach((item, i) => {
      const to = middle(item.rect), r = Math.hypot(item.rect.width, item.rect.height) / 2;
      const rim = on ? 0.3 : 0.55;
      if (item.place === place) {
        if (moving) { const e = outBack(s / k.settle, 2.2); moves.push({ depth: CHEST_SHOW_DEPTHS.place(item.place), about: to, sx: lerp(k.swell, 1, e), sy: lerp(k.swell, 1, e), dx: 0, dy: 0, alpha: 1 }); }
        // The flash, on the schedule's step alone (rule 11); the tile's steady light comes under it.
        const f = flash(k.flash);
        glow(top, to.x, to.y, r * 1.7, r * 1.7, 0.95 * f * f, 1);
        glow(top, to.x, to.y, r * 0.95, r * 0.95, 0.6 * f, 1);
        const out = moving ? outCubic(s / k.ring) : 1;
        if (on) ring(top, to.x, to.y, r * (0.8 + 1.5 * out), r * (0.8 + 1.5 * out), unit * 0.03, 0.6 * flash(k.ring), 0.9);
        const e = moving ? smooth(s / k.settle) : 1;
        glow(back, to.x, to.y, r * 1.25, r * 1.25, rim * e, 0.6);
        if (!on) ring(top, to.x, to.y, r * 0.86, r * 0.86, unit * 0.018, 0.55 * e, 0.7);
      } else if (item.place < place) {
        // A tile that is locked keeps a steady light behind it; with no flash it keeps its gold rim.
        glow(back, to.x, to.y, r * 1.25, r * 1.25, rim, 0.6);
        if (!on) ring(top, to.x, to.y, r * 0.86, r * 0.86, unit * 0.018, 0.55, 0.7);
      } else if (moving) {
        // A tile still to lock waits in the beam, small and dim, and breathes.
        const w = smooth(gone / k.waits.over);
        const size = lerp(1, k.waits.size, w);
        const bob = (Math.sin(TURN * 0.77 * gone + i) - Math.sin(i)) * unit * 0.012;
        moves.push({ depth: CHEST_SHOW_DEPTHS.place(item.place), about: to, sx: size, sy: size, dx: 0, dy: bob, alpha: lerp(1, k.waits.light, w) });
      }
    });
    // The stream of coins from the mouth into the counter: the last is born so that it lands as the last lock ends.
    if (places.coin !== null) {
      const end = middle(places.coin);
      glow(top, end.x, end.y, places.coin.width * 1.1, places.coin.height * 1.1, 0.35, 0.7);
      if (moving) for (let i = 0; i * k.every <= Math.min(gone, locks - k.life); i++) {
        const u = (gone - i * k.every) / k.life;
        if (u < 0 || u >= 1) continue;
        const sx = mouth.x + (dealt(i, 31) - 0.5) * mouth.half, sy = mouth.y;
        const hx = lerp(sx, end.x, 0.45) + (dealt(i, 32) - 0.5) * unit * 0.25, hy = Math.min(sy, end.y) - unit * (0.55 + 0.35 * dealt(i, 33));
        const e = u * u * (3 - 2 * u), a = (1 - e) * (1 - e), b = 2 * e * (1 - e), c = e * e;
        coins.push({ x: a * sx + b * hx + c * end.x, y: a * sy + b * hy + c * end.y, size: unit * lerp(0.05, 0.032, e), spin: u * 9 + dealt(i, 34) * TURN, light: clamp(u * 8) * clamp((1 - u) * 6), layer: 'over' });
      }
    }
    return look;
  }

  // THE PEAK
  mouthGlow(LOOK.glow.show, 1);
  peakLight(look, at, places, s, flash(LOOK.peak.beat), since !== null, moving, { mouth, unit }, pillar);
  return look;
}

interface Mouth { x: number; y: number; half: number; deep: number }

/**
 * The peak's light (GAME-PLAN-systems.md l.298): one column for one item; a beam behind each card, beating on
 * the schedule's flashes, for more; the pillar, the wheel of rays and a rain of coins where the schedule
 * stands the wheel. The wheel turns and does not flash (addendum 030, rule 11).
 */
function peakLight(
  look: ChestShowLook, at: ChestShowShares, places: ChestShowPlaces, s: number, beat: number, on: boolean, moving: boolean,
  chest: { mouth: Mouth; unit: number } | null, pillar: (mouth: Mouth, unit: number, light: number, grown: number, sway: number) => void,
): void {
  const { back, coins } = look;
  const win = places.window;
  const cards = places.items.map((item) => item.rect);
  if (cards.length === 0) return;
  const unit = chest?.unit ?? cards[0]!.width * 1.4;
  const k = LOOK.peak;
  // The pillar's light comes from the locks' to the peak's own over the peak's first share.
  const come = moving ? smooth(s / k.beat) : 1;
  if (cards.length === ALONE) {
    if (chest !== null) pillar(chest.mouth, chest.unit, lerp(LOOK.lock.pillar, 0.8, come), 1, s);
    return;
  }
  if (!at.rays) {
    const steady = on ? 0.24 : 0.32;
    for (const card of cards) {
      const x = card.x + card.width / 2;
      beam(back, x, card.y + card.height * 1.02, card.width * 0.42, x, -win.height * 0.05, card.width * 0.6, steady + 0.3 * beat, 0.08 + 0.12 * beat, 0.55, 14);
      glow(back, x, card.y + card.height / 2, card.width * 0.8, card.height * 0.85, 0.16 + 0.3 * beat, 0.7);
    }
    return;
  }
  if (chest !== null) pillar(chest.mouth, chest.unit, lerp(LOOK.lock.pillar, 0.85, come), 1, s);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const c of cards) { x0 = Math.min(x0, c.x); x1 = Math.max(x1, c.x + c.width); y0 = Math.min(y0, c.y); y1 = Math.max(y1, c.y + c.height); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, reach = Math.hypot(win.width, win.height) * 0.6, turn = moving ? s * k.turn : 0;
  for (let i = 0; i < k.spokes; i++) {
    const a = (TURN * i) / k.spokes + turn;
    beam(back, cx, cy, unit * 0.02, cx + Math.cos(a) * reach, cy + Math.sin(a) * reach, reach * 0.1, 0.34, 0, 0.6, 6);
  }
  if (moving) for (let i = 0; i < k.coins; i++) {
    const born = -0.28 + dealt(i, 41) * 1.28, life = 0.97 + dealt(i, 42) * 0.56, u = (s - born) / life;
    if (u < 0 || u >= 1) continue;
    coins.push({ x: win.width * (0.08 + 0.84 * dealt(i, 43)) + Math.sin(u * 5 + i) * unit * 0.05, y: -win.height * 0.05 + u * win.height * 1.1, size: unit * (0.028 + 0.024 * dealt(i, 44)), spin: u * (8 + 6 * dealt(i, 45)) + dealt(i, 46) * TURN, light: clamp(u * 6) * clamp((1 - u) * 4), layer: dealt(i, 47) > 0.5 ? 'mid' : 'under' });
  }
}
