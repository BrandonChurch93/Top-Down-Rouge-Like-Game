// THE WAR BANNER'S AURA, THE PULSE ON ITS LINKS AND THE PENNANT OF A LINKED BODY: THE PAINTERS OF A SHEET.
// The lead's order of Dec 4, 2026, 9:11 PM MT (the mapper's row O36): "FIRST A SHEET, NOTHING BUILT INTO THE
// GAME ... drawn BY SCRIPT (no take of a picture model, no new frame in any pack)". This file stands under
// dev/: src/world/effects/index.ts names no line of it and the game loads none. The dev page (dev.ts,
// bannerHere) lays a stand-in of the Banner's own outline in a COPY of the state and hands the scene's item
// of it to `aura`; it lays `pennant` right after the picture of a body it names. Shapes of the scene alone
// (boxes and triangles): no picture of a pack.
//
// What the plan says (game-plan/ENEMIES-behaviours.md): l.415 "No danger mark. A broken, warm bone outline,
// circle by default or octagon for a formation skin, unfolds from the bearer's feet with raised corners; it
// is under all hazard fills. 0.70 s"; l.417 "Show the attacker rising a little taller with a small ragged
// pennant above it"; l.426 "0.92 s broken bone aura, 3.00 L reach; octagonal outline on the formation skin,
// clipped under danger marks"; l.428 "At 1.50 s after release, one harmless bone pulse ... on each live
// link"; l.430 "a single neutral refresh pulse on the shared aura layer". game-plan/ENEMIES-elites.md l.553
// (the Chime Caller): "the eighth separated side of the octagon appears; its corners stay open".
// What a harmless cue may be (game-plan/LEAD-RULINGS.md l.377, LR290): "no closed outline, no point at its
// origin, no glow and no flat fill, and it touches the body or floor feature that makes it. A ring-shaped cue
// is broken into separated segments ... A harmless cue stays visible; fading a cue is not a fix";
// game-plan/GAME-PLAN-settings.md l.120: "Non-damaging cues keep dual edges on their individual segments,
// with a neutral graphite ... outer"; l.138: "Harmless cues are not grown".
//
// Every painter is a function of its item, of the words the page hands it and of the sink: no clock of the
// wall, no random number, no memory. No length, speed or time of the game is typed here: every figure below
// is a share (of the footprint's radius, of the line's width, of a body's radius, of a turn, of the tell).
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { settingWord } from '../../../data/index';
import { CUE, NEUTRAL, paintNumbers } from '../../marks/numbers';
import { widths } from '../../marks/paint';
import { BONE as GAME_BONE } from '../banner';
import { PENNANT as GAME_PENNANT, iconSizeL, pulseOf, type PennantFacts } from '../status';

const TURN = Math.PI * 2;
const HALF = Math.PI / 2;

function rgb(word: string): number { return parseInt(word.replace('#', ''), 16); }
/** `share` of the way from one colour to another, a channel at a time. */
function mix(from: number, to: number, share: number): number {
  const ch = (s: number): number => Math.round(((from >> s) & 255) + (((to >> s) & 255) - ((from >> s) & 255)) * share);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

// PICK B1, the bone (ENEMIES-behaviours.md l.415 "warm bone", no value; the plan's one bone with a value is
// LEAD-RULINGS.md l.259, LR202: "bone-white #F2EBDD", in the data as `veteran_ring_light_rgb`; its one gold
// is the same line's "gold #D9A441", `elite_rim_gold_rgb`; ENEMIES-elites.md l.43 words the Captain's aura
// "warm bone-gold"): the bone-white a third of the way to the gold. `plain`: the bone-white alone and
// `gold`: half way, the two offers of the sheet's last row. The dark edge of every piece is the cue's own
// graphite (GAME-PLAN-settings.md l.120; numbers.ts, NEUTRAL.outer).
const BONE_WHITE = rgb(settingWord('veteran_ring_light_rgb'));
const GOLD = rgb(settingWord('elite_rim_gold_rgb'));
export const BONES = { warm: mix(BONE_WHITE, GOLD, 1 / 3), plain: BONE_WHITE, gold: mix(BONE_WHITE, GOLD, 1 / 2) } as const;
export type BoneWord = keyof typeof BONES;

// PICKS B2 to B6 of the outline, each with the plan's line above:
export const AURA = {
  /** B2 (l.415 "unfolds from the bearer's feet"; the tell's time is the card's): the outline runs out over this share of the tell and stands whole for the rest, so that the reach is read before the links are taken. */
  unfold: 1 / 2,
  /** B2: where it starts, of its radius: about a body's own circle (LR290 (2): "it touches the body ... that makes it", and "no point at its origin"). */
  from: 0.15,
  /** B3 (l.415 "broken ... circle"): the circle's pieces and the share of its turn each takes; the rest is bare floor. */
  arcs: 6, arcOf: 0.62,
  /** B4 (l.415 "octagon for a formation skin"; elites l.553 "its corners stay open"): eight straight sides inside the footprint's circle, each drawn over this share of its length about its middle. The last side is laid when the unfolding ends (l.553 "the eighth separated side ... appears"). */
  sides: 8, sideOf: 0.7,
  /** B5 (l.415 "with raised corners"): each end of each piece is lifted off the floor, by so many widths of the line: `raised` while it unfolds, `rest` when it stands whole; `shade`: the strength of the lifted end's shadow on the floor. */
  raised: 2.6, rest: 1.3, shade: 0.45,
  /** B6: the first piece's start, of a turn (the circle: so that no gap lies straight under the bearer; the octagon: a flat side lies there). */
  first: 0.25,
} as const;

interface Line { readonly wide: number; readonly dark: number }

/** The cue's own line at this picture (src/world/marks/paint.ts, brokenMark: three dark edges wide, a dark edge on every side). */
function lineOf(sink: WorldSink): Line {
  const w = widths(paintNumbers(sink.highlightAttacks, sink.markPalette), sink.pointL, false, sink.pixelL);
  return { wide: w.dark * CUE.widthInDarks, dark: w.dark };
}

/** A straight piece from (x0, y0) to (x1, y1): the graphite all round, the bone within. */
function piece(sink: WorldSink, l: Line, bone: number, x0: number, y0: number, x1: number, y1: number, alpha: number): void {
  const len = Math.hypot(x1 - x0, y1 - y0);
  if (!(len > l.dark * 2)) return;
  const rot = Math.atan2(y1 - y0, x1 - x0);
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  sink.add('box', mx, my, len, l.wide, rot, NEUTRAL.outer, alpha);
  sink.add('box', mx, my, len - l.dark * 2, l.wide - l.dark * 2, rot, bone, alpha);
}

/**
 * A corner raised: the piece's end lifted off the floor. From (x, y) the line runs on along its own way
 * (`tx`, `ty`, a unit) for `high` widths while it climbs the screen by the same; under it, on the floor, its
 * cast shadow (LR290 (2) names "a cast shadow" among the things a harmless cue may be): the graphite alone,
 * thin, at SHADE of its strength.
 */
function corner(sink: WorldSink, l: Line, bone: number, x: number, y: number, tx: number, ty: number, high: number, alpha: number): void {
  const run = l.wide * high;
  sink.add('box', x + tx * run / 2, y + ty * run / 2, run, l.dark, Math.atan2(ty, tx), NEUTRAL.outer, alpha * AURA.shade);
  piece(sink, l, bone, x - tx * l.dark, y - ty * l.dark, x + tx * run, y + ty * run - run, alpha);
}

/** How far the unfolding has run at the share `t` of the tell: 0 to 1, slowing to its end. */
export function unfolded(t: number, live: boolean): number {
  const u = live ? 1 : Math.max(0, Math.min(1, t / AURA.unfold));
  return 1 - (1 - u) * (1 - u);
}

/**
 * The outline of the Banner's aura from the scene's item of its hazard (kind `warning`, look `neutral`: x, y
 * the bearer's feet, size the card's reach, t the share of the tell gone, form the phase). `skin`: `circle`
 * or `octagon`. Nothing lies outside the footprint's circle but what a raised corner at its upper half climbs past it.
 */
export function aura(it: WorldItem, sink: WorldSink, skin: 'circle' | 'octagon', bone: BoneWord = 'warm'): void {
  const l = lineOf(sink);
  const run = unfolded(it.t, it.form === 'live');
  const r = it.size * (AURA.from + (1 - AURA.from) * run) - l.wide / 2;
  if (!(r > l.wide)) return;
  const colour = BONES[bone];
  const high = AURA.rest + (AURA.raised - AURA.rest) * (1 - run);
  if (skin === 'octagon') {
    const each = TURN / AURA.sides;
    const shown = run >= 1 ? AURA.sides : AURA.sides - 1;
    for (let i = 0; i < shown; i++) {
      // the corners of this side on the circle; the first side lies under the bearer
      const a0 = HALF - each / 2 + each * i, a1 = a0 + each;
      const cx0 = it.x + Math.cos(a0) * r, cy0 = it.y + Math.sin(a0) * r, cx1 = it.x + Math.cos(a1) * r, cy1 = it.y + Math.sin(a1) * r;
      const cut = (1 - AURA.sideOf) / 2;
      const x0 = cx0 + (cx1 - cx0) * cut, y0 = cy0 + (cy1 - cy0) * cut, x1 = cx1 - (cx1 - cx0) * cut, y1 = cy1 - (cy1 - cy0) * cut;
      const len = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / len, uy = (y1 - y0) / len;
      // two lifted ends that face each other across a corner leave a third of the way between them bare (LR290 (2): no closed outline)
      const lift = Math.min(high, Math.hypot(cx1 - cx0, cy1 - cy0) * cut * 2 / (3 * l.wide));
      piece(sink, l, colour, x0, y0, x1, y1, 1);
      corner(sink, l, colour, x0, y0, -ux, -uy, lift, 1);
      corner(sink, l, colour, x1, y1, ux, uy, lift, 1);
    }
    return;
  }
  const each = TURN / AURA.arcs;
  const span = each * AURA.arcOf;
  // a piece of the circle in straight steps, none off its circle by more than a quarter of a dark edge
  const step = Math.min(span, 2 * Math.acos(Math.max(0, 1 - (l.dark / 4) / r)));
  const n = Math.max(1, Math.ceil(span / step));
  for (let i = 0; i < AURA.arcs; i++) {
    const a0 = TURN * AURA.first + each * i + (each - span) / 2;
    for (const [lay, off, wide] of [[NEUTRAL.outer, 0, l.wide], [colour, l.dark / r, l.wide - l.dark * 2]] as const) {
      const from = a0 + off, to = a0 + span - off, part = (to - from) / n;
      const len = 2 * (r + wide / 2) * Math.sin(part / 2);
      for (let k = 0; k < n; k++) {
        const a = from + part * (k + 0.5);
        sink.add('box', it.x + Math.cos(a) * r, it.y + Math.sin(a) * r, len, wide, a + HALF, lay, 1);
      }
    }
    const a1 = a0 + span;
    // two lifted ends that face each other across a gap leave a third of it bare (LR290 (2): no closed outline)
    const lift = Math.min(high, r * (each - span) / (3 * l.wide));
    corner(sink, l, colour, it.x + Math.cos(a0) * r, it.y + Math.sin(a0) * r, Math.sin(a0), -Math.cos(a0), lift, 1);
    corner(sink, l, colour, it.x + Math.cos(a1) * r, it.y + Math.sin(a1) * r, -Math.sin(a1), Math.cos(a1), lift, 1);
  }
}

// PICKS B7 to B9 of the pennant and of the pulse:
export const PENNANT = {
  /** B7 (l.417 "a small ragged pennant above it"; the size is an overhead status mark's, read by name by the caller: BALANCE-feel.md l.161): the cloth's length, of that size; its height at the staff, of its length; the staff, of that size. */
  cloth: 0.8, high: 0.6, staff: 0.9,
  /** B7: the staff's foot over the body's place, in its radius (a painted body's head stands higher than its circle: status.ts, STATUS.stunned.above), and behind its middle the way it looks. */
  above: 1.5, behind: 0.35,
  /** B7 "ragged": the cloth is two tongues, the upper the whole length and `upper` of the height, the lower `lowerLong` of the length, hung `lowerAt` of the height down. */
  upper: 0.7, lowerLong: 0.62, lowerAt: 0.38,
  /** B7: the cloth swings by this much of a turn, once in so many beats (the beat is the caller's, a time of the data). */
  swing: 0.035, beats: 1,
  /** B8 (l.428 "one harmless bone pulse ... on each live link"): in the pulse the cloth stands this much longer at its start and the bone goes this far toward white. */
  swell: 0.45, white: 0.7,
  /** B9, the pulse over the body (the pick): `motes` small bone lozenges rise from the cloth's top, each `mote` of the mark's size, parted by `apart` of it, climbing `rise` of it over the pulse and going out at its end. */
  motes: 3, mote: 0.28, apart: 0.34, rise: 0.9,
  /** B9, the pulse on the floor (the other reading, l.430 "on the shared aura layer"): separated bone pieces about the linked body's feet: how many, the share of the turn each takes, and their radius in the body's from the pulse's start to its end. */
  ringArcs: 4, ringOf: 0.5, ringFrom: 1.1, ringTo: 2.2,
} as const;
export type PulseWord = 'cloth' | 'floor';

const WHITE = 0xffffff;
/** The golden share of a turn: what parts one body's swing from its neighbour's. A hash's number, not the game's. */
const APART = 0.6180339887;

/**
 * The pennant of a linked body, laid right after the body's picture. `it`: the body's item (x, y its drawn
 * place, size its radius, facing). `sizeL`: an overhead status mark's size at this picture. `beatTicks`: the
 * ticks of one swing. `pulse`: the share of the refresh's pulse gone, or -1 where none runs; `as`: where the
 * pulse shows, over the body (`cloth`) or on the floor at its feet (`floor`).
 */
export function pennant(it: WorldItem, sink: WorldSink, sizeL: number, beatTicks: number, pulse = -1, bone: BoneWord = 'warm', as: PulseWord = 'cloth'): void {
  const l = lineOf(sink);
  const on = pulse >= 0 && pulse < 1;
  const lit = on ? 1 - pulse : 0;
  const colour = mix(BONES[bone], WHITE, PENNANT.white * lit);
  const back = -it.facing;
  const fx = it.x + back * it.size * PENNANT.behind, fy = it.y - it.size * PENNANT.above;
  const top = fy - sizeL * PENNANT.staff;
  // the staff: the graphite alone, one dark edge wide
  sink.add('box', fx, (fy + top) / 2, l.dark, fy - top, 0, NEUTRAL.outer, 1);
  const long = sizeL * PENNANT.cloth * (1 + PENNANT.swell * lit);
  const high = long * PENNANT.high;
  const turn = Math.sin(((sink.now ?? 0) / Math.max(1, beatTicks * PENNANT.beats) + it.id * APART) * TURN) * PENNANT.swing * TURN;
  // the two tongues: the dark of both first, then the bone of both, a dark edge short of every side, so that the cloth is one cloth with a torn end
  const tongues = [
    { len: long, tall: high * PENNANT.upper, y: top + (high * PENNANT.upper) / 2, rot: turn },
    { len: long * PENNANT.lowerLong, tall: high * (1 - PENNANT.lowerAt), y: top + high * PENNANT.lowerAt + (high * (1 - PENNANT.lowerAt)) / 2, rot: -turn },
  ];
  for (const inner of [false, true]) {
    for (const t of tongues) {
      const rot = (back > 0 ? 0 : Math.PI) + t.rot * back;
      const len = inner ? t.len - l.dark * 3 : t.len, tall = inner ? t.tall - l.dark * 1.6 : t.tall, start = inner ? l.dark * 0.8 : 0;
      if (len > 0 && tall > 0) sink.add('tri', fx + Math.cos(rot) * (start + len / 2), t.y + Math.sin(rot) * (start + len / 2), len, tall, rot, inner ? colour : NEUTRAL.outer, 1);
    }
  }
  if (!on) return;
  if (as === 'cloth') {
    // the motes: small bone lozenges over the staff's top, climbing and going out
    const m = sizeL * PENNANT.mote;
    for (let i = 0; i < PENNANT.motes; i++) {
      const x = fx + (i - (PENNANT.motes - 1) / 2) * sizeL * PENNANT.apart;
      const y = top - m - sizeL * PENNANT.rise * pulse * (1 - 0.25 * Math.abs(i - (PENNANT.motes - 1) / 2));
      sink.add('diamond', x, y, m + l.dark, m + l.dark, 0, NEUTRAL.outer, lit);
      sink.add('diamond', x, y, m, m, 0, colour, lit);
    }
    return;
  }
  // the pulse on the floor: separated bone pieces about the linked body's feet, running out and going
  const r = it.size * (PENNANT.ringFrom + (PENNANT.ringTo - PENNANT.ringFrom) * pulse);
  const eachArc = TURN / PENNANT.ringArcs, span = eachArc * PENNANT.ringOf;
  const n = 6;
  for (let i = 0; i < PENNANT.ringArcs; i++) {
    const a0 = eachArc * i + (eachArc - span) / 2 + TURN / 8;
    for (const [lay, off, wide] of [[NEUTRAL.outer, 0, l.wide], [colour, l.dark / r, l.wide - l.dark * 2]] as const) {
      const from = a0 + off, to = a0 + span - off, part = (to - from) / n;
      const len = 2 * (r + wide / 2) * Math.sin(part / 2);
      for (let k = 0; k < n; k++) {
        const a = from + part * (k + 0.5);
        sink.add('box', it.x + Math.cos(a) * r, it.y + Math.sin(a) * r, len, wide, a + HALF, lay, lit);
      }
    }
  }
}

// ---------------------------------------------------------------------------------------------------
// THE PENNANTS IN A KNOT, ONE CURE FOR A SHEET, NOTHING OF IT IN THE GAME (the lead's order of 2:05 AM MT,
// Dec 5, 2026: "pennants in a knot reading as white clutter (offer one cure on a sheet, nothing built, with
// your pick)"). `pennantWith` is the game's own pennant (../status.ts, rallyPennant) line for line, with its
// words handed in instead of read from PENNANT, so that a sheet's cure is the game's painter under other
// words and nothing else: tests/world/effects/banner-dev.test.ts holds it to the game's at the game's words.
export type PennantWords = { readonly [K in keyof typeof GAME_PENNANT]: number };
/** A body the rider cannot hit (the scene's flag `untargetable`, the same bit ../status.ts reads). */
const UNTARGETABLE = 8;
export function pennantWith(words: PennantWords, facts: PennantFacts): WorldPainter {
  const p = words;
  const cloth0 = mix(GAME_BONE, BONE_WHITE, p.clothPale);
  const staff = mix(NEUTRAL.outer, BONE_WHITE, p.staffLight);
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0)) return;
    const sizeL = iconSizeL(sink, facts);
    if (!(sizeL > 0)) return;
    const dark = widths(paintNumbers(sink.highlightAttacks, sink.markPalette), sink.pointL, false, sink.pixelL).dark;
    const pulse = pulseOf(item, sink.now ?? 0, facts.pulseTicks);
    const lit = pulse >= 0 ? 1 - pulse : 0;
    const cloth = mix(cloth0, WHITE, p.white * lit);
    const a = (item.flags & UNTARGETABLE) !== 0 ? facts.untargetableShare : 1;
    const back = item.facing < 0 ? 1 : -1;
    const fx = item.x + back * item.size * p.behind, fy = item.y - item.size * p.above;
    const top = fy - sizeL * p.staff;
    sink.add('box', fx, (fy + top) / 2, dark * p.staffWide, fy - top, 0, staff, a);
    const long = sizeL * p.cloth * (1 + p.swell * lit);
    const high = long * p.high;
    const own = item.id * APART - Math.floor(item.id * APART);
    const beat = facts.beatTicks > 0 ? (sink.now ?? 0) / facts.beatTicks : 0;
    const turn = Math.sin((beat / p.beats + own) * TURN) * p.swing * TURN;
    const tongues = [
      { len: long, tall: high * p.upper, y: top + (high * p.upper) / 2, rot: turn },
      { len: long * p.lowerLong, tall: high * (1 - p.lowerAt), y: top + high * p.lowerAt + (high * (1 - p.lowerAt)) / 2, rot: -turn },
    ];
    const edge = dark * p.clothEdge;
    for (const inner of [false, true]) {
      for (const t of tongues) {
        const rot = (back > 0 ? 0 : Math.PI) + t.rot * back;
        const len = inner ? t.len - edge * 3 : t.len, tall = inner ? t.tall - edge * 2 : t.tall, start = inner ? edge : 0;
        if (len > 0 && tall > 0) sink.add('tri', fx + Math.cos(rot) * (start + len / 2), t.y + Math.sin(rot) * (start + len / 2), len, tall, rot, inner ? cloth : NEUTRAL.outer, a);
      }
    }
    if (pulse < 0) return;
    const m = sizeL * p.mote;
    const mid = (p.motes - 1) / 2;
    for (let i = 0; i < p.motes; i++) {
      const x = fx + (i - mid) * sizeL * p.apart;
      const y = top - m / 2 - edge - sizeL * p.rise * pulse * (1 - p.lag * Math.abs(i - mid));
      sink.add('diamond', x, y, m + edge * 2, m + edge * 2, 0, NEUTRAL.outer, lit * a);
      sink.add('diamond', x, y, m, m, 0, cloth, lit * a);
    }
  };
}
