// THE LEVEL UP MOMENT'S PAINT: the ring, the sparks, the rays, the newest pip's pulse and the sweep of light
// (kit/addenda/037, rule 17: "the effects painter: the rays, the sparks, the ring, the sweep, the pips' pulse";
// rule 11, the entrance; rule 14, the calm forms; the lead's addendum 044, the paint keeps time).
//
// THE RULING these drawers are built to (the lead, Dec 6, 2026, 11:42 AM MT, on the sheet of
// assets-src/fx-levelup/proof/): "the ring as a wave of light: the outer edge the brighter, the inside falling
// off soft over about its own breadth, uneven round the ring and breaking into arcs as it thins, under a fifth
// of its strength in its last third so that no drawn circle stands over the cards"; "its first drawn step lies
// clear of the picture of the knight and his horse, its strength rises from nothing over its first fifth, and
// it is added light, never a laid-on band: a body it passes keeps its dark outline whole"; "The sparks are born
// over the whole height of the letters at the strike, not along their foot"; "The rays reach past the words by
// at least a quarter of the width of the words on each side and fade to nothing; at 100 percent on the computer
// one counts rays, not a glow"; "under Reduce Motion the still rays take the light of the words from the layer;
// never lit before the words"; "the sparks begin at the strike of the words, share 0 is the strike"; "One sweep
// of light over the letters between the strike and the rest of the heading, cut to the letters by the layer of
// the apps builder ...; Flashing reduced or off: no sweep, a steady highlight (037 rule 14)". His YES to my five
// picks: the palest paint 0.25 of the way toward bone; the reach 0.30 of the shorter side; the sparks thrown
// sideways and falling; the Flashing off forms; the Reduce Motion pip with no halo.
//
// WHAT A DRAWER IS. A pure function: a share of the schedule (src/app/hand-moment/parts.ts: `ring`, `sparks`,
// `rays`, and the two shares that go round of addendum 044) and the places IN WINDOW PIXELS that the layer of
// the apps builder gives, in; a list of LIGHTS out. It reads no clock, no setting of a time and no state, and
// keeps nothing. A list of lights is a mesh of triangles whose every corner carries a strength (0 none, 1 the
// whole) and how pale it is (0 the kit's gold, 1 the palest the paint goes); between the corners both run
// evenly. Every list is ADDED to what lies under it (src/world/effects/levelup-pixi.ts), never laid over it.
//
// Every number here is a share (of the window's shorter side, of the ring's reach, of the letters' size, of
// the words' width, of a life, of a strength), an angle of a look, a count of pieces or a colour's name in
// the data: no length and no time of the game.
import { settingWord } from '../../data/index';
import { BONE } from './bone';

/** The player's `flashing` (game-plan/GAME-PLAN-settings.md l.36). */
export type Flashing = 'on' | 'reduced' | 'off';

/** A list of added lights: a mesh. `positions` x, y of each corner in window pixels; `strength` and `pale` a corner each; `indices` three a triangle. */
export interface Lights { positions: number[]; strength: number[]; pale: number[]; indices: number[] }

/** Where the ring runs: the knight's place as drawn, the radius of the circle about it that holds the picture of the knight and his horse as drawn, and the window's shorter side. */
export interface RingPlace { x: number; y: number; clear: number; short: number }
/** The words LEVEL UP at rest as drawn: the box of their letters (its height the letters' size). */
export interface WordsPlace { x: number; y: number; w: number; h: number }
/** The newest pip as drawn: its middle and its size (its breadth). */
export interface PipPlace { x: number; y: number; size: number }

function rgb(word: string): number { return parseInt(word.replace('#', ''), 16); }
function mix(from: number, to: number, share: number): number {
  const ch = (s: number): number => Math.round(((from >> s) & 255) + (((to >> s) & 255) - ((from >> s) & 255)) * share);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

/** THE PICKS, each one line; the ones the lead said YES to are marked RULED. */
export const LEVEL_UP = {
  /** RULED: the palest the paint goes, this share of the way from the kit's gold to the pennant's bone; so it stays under the words. */
  palest: 0.25,
  ring: {
    /** RULED: its bright edge ends this share of the window's shorter side from the knight. */
    reach: 0.30,
    /** The spokes it is laid on, round the ring. */
    spokes: 96,
    /** The breadth of its bright line at its birth and at its end, as shares of the reach: born broad, it thins as it runs. */
    line: [0.085, 0.03],
    /** How early it thins: the share of the broad breadth left is (1 - share)^this. */
    thin: 2,
    /** The rows across it, from outside in, in breadths of the line inward from the bright edge: a short skirt outside, then the fall. */
    rows: [-0.3, -0.15, 0, 0.12, 0.3, 0.55, 0.85, 1.2, 1.6, 2],
    /** The fall inside the bright edge: the light left a share `d` of the fall's depth in is (1 - d)^this. */
    soft: 2.2,
    /** "its strength rises from nothing over its first fifth". */
    rise: 1 / 5,
    /** Whole until this share of its run, then it goes: the light left is (1 - the share of the rest gone)^`fade`, under a fifth by the last third. */
    hold: 0.3,
    fade: 2.5,
    /** Its strongest corner, as added light. */
    light: 0.6,
    /** Uneven round the ring: the waves round it (how many crests each), and how much of its light the weakest place loses at its whole. */
    waves: [2, 3, 5, 7, 11],
    uneven: 0.35,
    /** Breaking into arcs: from this share of its run the weak places go dark first; at its end the places under `gone` of the round's measure are dark; a place goes dark over `edge` of that measure. */
    breakFrom: 0.35,
    gone: 0.6,
    edge: 0.15,
    /** RULED, Flashing reduced or off: its light comes up over this share of its run and stands at `calm` of the moving form's. */
    calmRise: 2 / 5,
    calm: 0.6,
  },
  sparks: {
    /** A spark's own life, least and most, as a share of the sparks' life. */
    life: [0.52, 0.92],
    /** Its size, in sizes of the letters. */
    size: [0.07, 0.14],
    /** How far it would fly with no fall, in sizes of the letters. */
    speed: [1.4, 3.6],
    /** Thrown hard and slowed by the air: of its way, 1 - e^(-this x the share flown) is behind it. */
    drag: 3.6,
    /** RULED, thrown sideways: this share of a quarter turn above the level, least and most, to the side its end of the words is on. */
    up: [-0.10, 0.35],
    /** RULED, falling: sizes of the letters a whole share, each whole share. */
    fall: 3.6,
    /** It draws the way it came in this share behind it. */
    tail: 0.14,
    /** Struck within this share after the strike (a step of the schedule today); on its first step a spark has flown as much already, so it is a streak and never a dot. */
    spread: 1 / 30,
    /** RULED, Flashing reduced or off: struck over this share of their life, a rain and not a burst. */
    spreadCalm: 1 / 5,
    /**
     * A spark's strongest corner. BOUND, "nothing brighter than the words LEVEL UP": one spark at this is no brighter than the letters' gold
     * (tests/world/effects/levelup.test.ts), and the sparks are drawn as the lighter of the two, never as a sum (src/app/level-up-show.ts,
     * the blend `max`): drawn as added light, sparks that cross summed past the letters (MEASURED on the films' stills, the computer, step 18).
     */
    light: 0.9,
    /**
     * How long a spark keeps its light: of its life's share `age` gone, 1 - age to this power is left. 1 would be an even fall of light from
     * the strike; over 1 the light is held and falls late, to nothing at the life's end (no pop). The lead's YES of Dec 6, 2026, 1:47 PM MT to
     * my pick on the films' stills (the fall "READS CUT SHORT": the sparks were thin before they had fallen): "the sparks keep their light
     * longer, one setting". My PICK, 3: at half its life a spark wears seven eighths of its light, at four fifths about a half.
     */
    hold: 3,
  },
  rays: {
    count: 11,
    /** The fan's reach to the sides in widths of the words from their middle (a half is the words' own end), and up and down in sizes of the letters. */
    rx: 1.0,
    ry: 2.2,
    /** A ray's length as a share of the reach, least and most; how far it stands from its even place, as a share of the room between two rays. */
    length: [0.85, 1],
    stray: 0.5,
    /** A ray's half breadth as an angle, least and most. */
    half: [0.035, 0.075],
    /** A ray's weight, least and most. */
    weight: [0.55, 1],
    /** The stations along a ray; its light along it is (1 - the share of its length)^`fade`: it fades to nothing. */
    stations: 7,
    fade: 1.3,
    /**
     * PICK (the sweep's sheet of Dec 6, 2026: the rays met in a hub of thin lines behind the middle letters): a ray
     * has no light at the words' middle and comes up over this share of its length, slowly at first (by the square).
     */
    root: 0.3,
    /** A ray's strongest corner at the whole light. */
    light: 0.5,
    /** How pale it is at its root. */
    pale: 0.6,
  },
  pip: {
    /** The halo's radius at its low and its high, in sizes of the pip. */
    halo: [0.8, 1.25],
    /** Its light at the pip's middle at its low and its high. */
    light: [0.18, 0.62],
    /** RULED (addendum 044: "the pip steady half way"), Flashing reduced or off. */
    steady: 0.5,
    /** The corners round it. */
    round: 24,
    /** Half way out it keeps this share of its light: soft, not a cone. */
    half: 0.4,
  },
  sweep: {
    /** The band's breadth in sizes of the letters; how far it leans from upright (its top ahead); how far outside the words' ends it begins and ends, in breadths. */
    breadth: 0.9,
    slant: 0.35,
    outside: 0.6,
    /** Its strongest corner; it comes up over `rise` of its run and goes over the last `fall` of it. */
    light: 0.9,
    /**
     * PICK (the sweep's sheet of Dec 6, 2026): the sweep's own colour, this share of the way from the kit's gold to the
     * pennant's bone (1: the bone itself, the palest colour the kit names). The palest of the rest of the paint is the letters' own gold, and a sweep laid in it changed a
     * letter's face by next to nothing (MEASURED on the stills). It is the sweep's alone: light over the words, not beside them.
     */
    glint: 1,
    rise: 0.15,
    fall: 0.25,
    /** How far over and under the letters the band is drawn, in sizes of the letters (the layer cuts it to the letters). */
    over: 0.2,
    /** Flashing reduced or off, the steady highlight: a level band on the letters from `top` through its strongest line `mid` to `foot`, as shares of their size from their top; its strength. */
    // (PICK, the sweep's sheet of Dec 6, 2026: at 0.22 the highlight moved a letter's face by 15 of 255 at the most and no eye told the still with it from the still without)
    steady: { top: 0.02, mid: 0.2, foot: 0.5, light: 0.55 },
  },
} as const;

/** The kit's gold and the palest the paint goes (0xRRGGBB): the two colours a corner's `pale` runs between. */
export const LEVEL_UP_GOLD = rgb(settingWord('elite_rim_gold_rgb'));
export const LEVEL_UP_PALEST = mix(LEVEL_UP_GOLD, BONE, LEVEL_UP.palest);
/** The sweep's own colour (0xRRGGBB): where the other lists' `pale` ends at the palest, the sweep's ends here. */
export const LEVEL_UP_GLINT = mix(LEVEL_UP_GOLD, BONE, LEVEL_UP.sweep.glint);

const TURN = Math.PI * 2;
const QUARTER = Math.PI / 2;
const clamp = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (u: number): number => { const c = clamp(u); return c * c * (3 - 2 * c); };
const between = (pair: readonly [number, number], share: number): number => pair[0] + (pair[1] - pair[0]) * share;

/** The ride's seed (kit/05-ARCHITECTURE.md, Determinism): the dealt numbers of a look come from it, never from the machine. */
const SEED = 20261202;
/** A dealt number from 0 to under 1 for a thing `i` and a question `k`: the same every time. */
function dealt(i: number, k: number): number {
  let h = (SEED ^ Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(k + 1, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967296;
}

const empty = (): Lights => ({ positions: [], strength: [], pale: [], indices: [] });
function corner(l: Lights, x: number, y: number, strength: number, pale: number): number {
  l.positions.push(x, y);
  l.strength.push(clamp(strength));
  l.pale.push(clamp(pale));
  return l.strength.length - 1;
}

// ---- THE RING ------------------------------------------------------------------------------------------------------

/** The breadth of the ring's bright line at a share of its run. */
function ringLine(share: number, place: RingPlace): number {
  const r = LEVEL_UP.ring;
  return LEVEL_UP.ring.reach * place.short * (r.line[1] + (r.line[0] - r.line[1]) * Math.pow(1 - clamp(share), r.thin));
}
/**
 * The radius of the ring's bright edge at a share of its run: born just outside the picture of the knight and
 * his horse (its whole fall lies outside his picture's circle), it runs out to the reach, fast first.
 */
export function ringRadius(share: number, place: RingPlace): number {
  const r = LEVEL_UP.ring;
  const reach = r.reach * place.short;
  const depth = r.rows[r.rows.length - 1]!;
  // A window too small for his picture and the wave: the wave is born where its fall clears his picture and stays there.
  const born = place.clear + depth * ringLine(0, place);
  if (born >= reach) return born + (reach * 1e-9) * clamp(share);
  const s = clamp(share);
  return born + (reach - born) * (1 - (1 - s) * (1 - s));
}
/** The light across the ring, a row `d` breadths inside the bright edge (outside it where negative). */
function ringAcross(d: number): number {
  const r = LEVEL_UP.ring;
  const skirt = -r.rows[0];
  const depth = r.rows[r.rows.length - 1]!;
  if (d <= -skirt || d >= depth) return 0;
  return d < 0 ? smooth(1 + d / skirt) : Math.pow(1 - d / depth, r.soft);
}
/** The round's measure at an angle, 0 to 1: a few waves of dealt phases. Where it is low the ring is weaker and goes dark first. */
function ringRound(angle: number): number {
  const waves = LEVEL_UP.ring.waves;
  let sum = 0, whole = 0;
  waves.forEach((crests, k) => { const weight = 1 / Math.sqrt(crests); sum += weight * Math.sin(crests * angle + TURN * dealt(k, 0)); whole += weight; });
  return clamp(0.5 + (0.5 * sum) / whole);
}
/** The ring's light over its run, with no place: the rise from nothing, the hold, the going. */
function ringOver(share: number, flashing: Flashing): number {
  const r = LEVEL_UP.ring;
  const s = clamp(share);
  const going = s <= r.hold ? 1 : Math.pow(1 - (s - r.hold) / (1 - r.hold), r.fade);
  return flashing === 'on' ? smooth(s / r.rise) * going : r.calm * smooth(s / r.calmRise) * going;
}

/**
 * THE RING: a wave of light out from the knight. `share` is the schedule's `ring` (null: no ring; Reduce Motion
 * has none). The outer edge the brighter, the inside falling off soft; uneven round the ring; breaking into arcs
 * as it thins; nothing of it inside the circle of the knight's picture.
 */
export function levelUpRing(share: number | null, place: RingPlace, flashing: Flashing): Lights | null {
  if (share === null) return null;
  const r = LEVEL_UP.ring;
  const s = clamp(share);
  const radius = ringRadius(s, place);
  const line = ringLine(s, place);
  const over = r.light * ringOver(s, flashing);
  // The measure under which a place is dark: none through the first part of the run, then rising.
  const dark = s <= r.breakFrom ? -r.edge - 1 : -r.edge + (r.gone + r.edge) * ((s - r.breakFrom) / (1 - r.breakFrom));
  const lights = empty();
  const rows = r.rows.length;
  for (let j = 0; j < r.spokes; j++) {
    const angle = (TURN * j) / r.spokes;
    const measure = ringRound(angle);
    const here = over * clamp((measure - dark) / r.edge) * (1 - r.uneven * (1 - measure));
    const cos = Math.cos(angle), sin = Math.sin(angle);
    for (let i = 0; i < rows; i++) {
      const d = r.rows[i]!;
      const at = Math.max(place.clear, radius - d * line);
      corner(lights, place.x + at * cos, place.y + at * sin, here * ringAcross(d), d <= 0 ? 1 : 1 - d);
    }
  }
  for (let j = 0; j < r.spokes; j++) {
    const a = j * rows, b = ((j + 1) % r.spokes) * rows;
    for (let i = 0; i + 1 < rows; i++) lights.indices.push(a + i, b + i, a + i + 1, a + i + 1, b + i, b + i + 1);
  }
  return lights;
}

// ---- THE SPARKS ----------------------------------------------------------------------------------------------------

/** A spark as dealt: when it is struck and how long it lives (shares of the sparks' life), where on the words, its throw and its size (window pixels). */
interface Spark { born: number; life: number; x: number; y: number; vx: number; vy: number; size: number }
function sparkOf(i: number, n: number, words: WordsPlace, flashing: Flashing): Spark {
  const k = LEVEL_UP.sparks;
  // Along the whole width of the words, a place each, and over the whole height of the letters.
  const side = ((i + 0.5) / n) * 2 - 1 + (dealt(i, 1) - 0.5) * (1.5 / n);
  const rise = between(k.up, dealt(i, 2)) * QUARTER;
  const speed = between(k.speed, dealt(i, 3)) * words.h;
  const born = flashing === 'on' ? k.spread * (i % 2) : k.spreadCalm * dealt(i, 7);
  return {
    born,
    life: Math.min(between(k.life, dealt(i, 4)), 1 - born),
    x: words.x + words.w / 2 + side * (words.w / 2),
    y: words.y + words.h * dealt(i, 5),
    vx: (side >= 0 ? 1 : -1) * Math.cos(rise) * (0.35 + 0.65 * dealt(i, 8)) * speed,
    vy: -Math.sin(rise) * speed,
    size: between(k.size, dealt(i, 6)) * words.h,
  };
}
/** The corners of a spark: its middle, then its nose, two shoulders, two flanks and its tail's end, round it. */
const SPARK_ROUND = [0, 0.9, 2.1, Math.PI, -2.1, -0.9];

/**
 * THE SPARKS: `sparks` is the schedule's (the share of their life that is gone, 0 at the strike of the words,
 * and the most alive at once; null: none; Reduce Motion has none). Struck over the whole height of the letters,
 * thrown to the sides and a little up, slowed and falling; each a head and the streak of the way it came.
 */
export function levelUpSparks(sparks: { share: number; most: number } | null, words: WordsPlace, flashing: Flashing): Lights | null {
  if (sparks === null) return null;
  const k = LEVEL_UP.sparks;
  const n = Math.max(0, Math.floor(sparks.most));
  const share = sparks.share;
  const fall = k.fall * words.h;
  const lights = empty();
  for (let i = 0; i < n; i++) {
    const sp = sparkOf(i, n, words, flashing);
    if (share < sp.born || share >= sp.born + sp.life) continue;
    const age = (share - sp.born) / sp.life;
    const flown = share - sp.born + k.spread;
    const done = 1 - Math.exp(-k.drag * flown), pace = k.drag * Math.exp(-k.drag * flown);
    const x = sp.x + sp.vx * done, y = sp.y + sp.vy * done + 0.5 * fall * flown * flown;
    const vx = sp.vx * pace, vy = sp.vy * pace + fall * flown;
    const way = Math.atan2(vy, vx);
    const size = sp.size * (1 - 0.45 * age);
    const tail = Math.max(size, Math.hypot(vx, vy) * Math.min(flown, k.tail));
    const middle = corner(lights, x, y, k.light * (1 - Math.pow(age, k.hold)), 1);
    const rim = SPARK_ROUND.map((turn) => {
      const far = turn === Math.PI ? tail : size;
      return corner(lights, x + far * Math.cos(way + turn), y + far * Math.sin(way + turn), 0, 0);
    });
    rim.forEach((v, r) => lights.indices.push(middle, v, rim[(r + 1) % rim.length]!));
  }
  return lights.strength.length === 0 ? null : lights;
}

// ---- THE RAYS ------------------------------------------------------------------------------------------------------

/**
 * The light the rays wear, for the layer, from the stage's words (src/app/hand-moment/stage.ts, `Words`; null where
 * no words stand): the words' own light, opening with their fall. The schedule stands the rays from the words'
 * first step (parts.ts, P14 as amended Dec 6, 2026); moving, the words are whole in light from that step and the
 * rays open as they drop in; under Reduce Motion the words stand fallen and their light comes up, and the rays
 * wear it ("never lit before the words").
 */
export function raysLight(words: { light: number; fall: number } | null): number {
  return words === null ? 0 : clamp(words.light) * smooth(words.fall);
}

/** The stations of a ray's root: its first, its middle and its end. */
const ROOT_STATIONS = 3;

/**
 * THE RAYS behind the words: `rays` is the schedule's word; `turn` the share that goes round (addendum 044; read
 * where they turn, never where they stand still); `light` 0 to 1, given by the layer (`raysLight`). A fan of
 * thin rays from the words' middle, each lit along its middle line and dark at its two sides and at its end.
 */
export function levelUpRays(rays: 'turning' | 'still' | null, turn: number | null, light: number, words: WordsPlace): Lights | null {
  if (rays === null || !(light > 0)) return null;
  const k = LEVEL_UP.rays;
  const cx = words.x + words.w / 2, cy = words.y + words.h / 2;
  const rx = k.rx * words.w, ry = k.ry * words.h;
  const turned = rays === 'turning' && turn !== null ? TURN * turn : 0;
  const lights = empty();
  for (let i = 0; i < k.count; i++) {
    const angle = (TURN * (i + 0.5 + (dealt(i, 10) - 0.5) * k.stray)) / k.count + turned;
    const half = between(k.half, dealt(i, 11));
    const whole = clamp(light) * k.light * between(k.weight, dealt(i, 12));
    const length = between(k.length, dealt(i, 13));
    let last = -1;
    for (let st = 0; st < k.stations; st++) {
      // the stations: the middle, half way up the root, the root's end, then evenly to the ray's end
      const along = st < ROOT_STATIONS ? (k.root * st) / (ROOT_STATIONS - 1) : k.root + ((1 - k.root) * (st - ROOT_STATIONS + 1)) / (k.stations - ROOT_STATIONS);
      const up = Math.min(1, along / k.root);
      const far = along * length;
      const at = (a: number, strength: number, pale: number): number => corner(lights, cx + far * rx * Math.cos(a), cy + far * ry * Math.sin(a), strength, pale);
      const first = at(angle - half, 0, 0);
      at(angle, whole * up * up * Math.pow(1 - along, k.fade), k.pale * (1 - along));
      at(angle + half, 0, 0);
      if (last >= 0) lights.indices.push(last, first, last + 1, last + 1, first, first + 1, last + 1, first + 1, last + 2, last + 2, first + 1, first + 2);
      last = first;
    }
  }
  return lights;
}

// ---- THE NEWEST PIP ------------------------------------------------------------------------------------------------

/**
 * THE NEWEST PIP'S PULSE: a soft round light behind the pip. `breath` is the share that goes round (addendum 044;
 * 0 its low, a half its high); null where it does not pulse (Reduce Motion: the pip keeps its own state and has
 * no halo). Flashing reduced or off: steady, half way.
 */
export function levelUpPip(breath: number | null, pip: PipPlace, flashing: Flashing): Lights | null {
  if (breath === null) return null;
  const k = LEVEL_UP.pip;
  const high = flashing === 'on' ? 0.5 - 0.5 * Math.cos(TURN * breath) : k.steady;
  const reach = between(k.halo, high) * pip.size, light = between(k.light, high);
  const lights = empty();
  const middle = corner(lights, pip.x, pip.y, light, 1);
  for (let j = 0; j < k.round; j++) {
    const a = (TURN * j) / k.round;
    corner(lights, pip.x + 0.5 * reach * Math.cos(a), pip.y + 0.5 * reach * Math.sin(a), light * k.half, 0.5);
    corner(lights, pip.x + reach * Math.cos(a), pip.y + reach * Math.sin(a), 0, 0);
  }
  for (let j = 0; j < k.round; j++) {
    const a = middle + 1 + 2 * j, b = middle + 1 + 2 * ((j + 1) % k.round);
    lights.indices.push(middle, a, b, a, a + 1, b, b, a + 1, b + 1);
  }
  return lights;
}

// ---- THE SWEEP -----------------------------------------------------------------------------------------------------

/**
 * The sweep's share, for the layer, from the words' `fall` (src/app/hand-moment/stage.ts) and the sizes they pass
 * through (`level_up_heading_scales`, GIVEN): 0 at the strike (where the words are at their largest), toward 1 at
 * their rest; null before the strike and from the rest on.
 */
export function sweepShare(fall: number, scales: readonly number[]): number | null {
  const last = scales.length - 1;
  if (last <= 0) return null;
  const strike = scales.indexOf(Math.max(...scales)) / last;
  if (fall < strike || fall >= 1 || strike >= 1) return null;
  return (fall - strike) / (1 - strike);
}

/** The band's light across it, at five places from its one edge to its other. */
const SWEEP_ACROSS = [0, 0.55, 1, 0.55, 0];

/**
 * THE SWEEP: one band of light over the letters, from their left to their right, between the strike and the rest
 * of the words (`share`, by `sweepShare`; null: no sweep). The layer cuts it to the letters. `light` is the
 * words' own. Flashing reduced or off: no sweep; a steady highlight on the letters for as long as they have light.
 */
export function levelUpSweep(share: number | null, light: number, words: WordsPlace, flashing: Flashing): Lights | null {
  const k = LEVEL_UP.sweep;
  const lights = empty();
  if (flashing !== 'on') {
    if (!(light > 0)) return null;
    const st = k.steady;
    const rows: [number, number][] = [[st.top, 0], [st.mid, st.light * clamp(light)], [st.foot, 0]];
    rows.forEach(([at, strength]) => { corner(lights, words.x, words.y + at * words.h, strength, 1); corner(lights, words.x + words.w, words.y + at * words.h, strength, 1); });
    for (let i = 0; i + 1 < rows.length; i++) lights.indices.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3);
    return lights;
  }
  if (share === null) return null;
  const s = clamp(share);
  const breadth = k.breadth * words.h;
  const from = words.x - k.outside * breadth, to = words.x + words.w + k.outside * breadth;
  const middle = from + (to - from) * smooth(s);
  const whole = k.light * clamp(light) * smooth(s / k.rise) * (1 - smooth((s - (1 - k.fall)) / k.fall));
  const top = words.y - k.over * words.h, foot = words.y + words.h + k.over * words.h;
  const lean = Math.tan(k.slant);
  const mid = words.y + words.h / 2;
  SWEEP_ACROSS.forEach((strength, i) => {
    const x = middle + (i / (SWEEP_ACROSS.length - 1) - 0.5) * breadth;
    corner(lights, x + (mid - top) * lean, top, whole * strength, 1);
    corner(lights, x + (mid - foot) * lean, foot, whole * strength, 1);
  });
  for (let i = 0; i + 1 < SWEEP_ACROSS.length; i++) lights.indices.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3);
  return lights;
}
