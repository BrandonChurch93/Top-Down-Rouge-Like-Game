// THE WAR BANNER'S OUTLINE: the aura that unfolds from the bearer's feet while the Rally is told.
// Shapes of the scene alone (arcs and boxes): no picture of a pack, no frame.
//
// What the plan says (game-plan/ENEMIES-behaviours.md): l.415 "No danger mark. A broken, warm bone outline,
// circle by default or octagon for a formation skin, unfolds from the bearer's feet with raised corners; it
// is under all hazard fills. 0.70 s"; l.426 "0.92 s broken bone aura, 3.00 L reach; octagonal outline on the
// formation skin, clipped under danger marks". game-plan/ENEMIES-elites.md l.553: "the eighth separated side
// of the octagon appears; its corners stay open".
// What a harmless cue may be (game-plan/LEAD-RULINGS.md l.377, LR290): "no closed outline, no point at its
// origin, no glow and no flat fill, and it touches the body or floor feature that makes it. A ring-shaped cue
// is broken into separated segments ... A harmless cue stays visible; fading a cue is not a fix. Its contrast
// against its own floor is meant to sit between 1.5:1 and 2.5:1"; game-plan/GAME-PLAN-settings.md l.120:
// "Non-damaging cues keep dual edges on their individual segments, with a neutral graphite ... outer".
//
// RULED by the lead on the sheet of the mapper's row O36 (Dec 4, 2026, 9:58 PM MT):
//   1 "The circle in six separated pieces is the outline on every land but one ... the open-cornered octagon
//     is land 8s alone";
//   2 "warm bone, your pick. ITS STRENGTH ... Bring it inside the band on the palest and the darkest floor
//     you have, by the strength alone";
//   3 "UNDER A DANGER MARK: CUT AWAY ... nothing of the outline shown where a danger mark lies ... through
//     the scenes own answer inside a mark, at nothing";
//   4 "THE LIFTED ENDS: lifted WHILE IT UNFOLDS, flat once whole";
//   7 "NO aura follows the bearer through the linked seconds";
//   8 "the scene lists a hazard whose own.hand is banner.outline with a look of its own under all hazard
//     fills (R129 ...). ... the scene says the octagon from the lands rule as the data names it".
//
// THE SEAM (kit/REQUESTS.md R129, the scene's to build; until it is built no item of the look is listed and
// the line answers nothing): an item of the kind `warning` and the look RALLY_LOOK; x, y = the bearer's feet;
// size = the card's reach; t = the share of the tell gone; form = the hazard's phase; shape = `circle`, or
// RALLY_OCTAGON on the land of the Geometric Formation. PICK (the names are not agreed yet; asked of the
// scene's builder, Dec 4, 2026): the look `rally` and the shape word `octagon`. To undo: the two words below.
//
// The painter is a function of its item and of the sink: no clock of the wall, no random number, no memory.
// No length, speed or time of the game is typed here: every figure below is a share (of the footprint's
// radius, of the line's width, of a turn, of the tell, of an opacity).
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { settingWord } from '../../data/index';
import { CUE, NEUTRAL, paintNumbers } from '../marks/numbers';
import { widths } from '../marks/paint';

const TURN = Math.PI * 2;
const HALF = Math.PI / 2;

/** The look of the Banner's outline, and the word of its shape on the formation skin (the seam's PICK above). */
export const RALLY_LOOK = 'rally';
export const RALLY_OCTAGON = 'octagon';

function rgb(word: string): number { return parseInt(word.replace('#', ''), 16); }
/** `share` of the way from one colour to another, a channel at a time. */
function mix(from: number, to: number, share: number): number {
  const ch = (s: number): number => Math.round(((from >> s) & 255) + (((to >> s) & 255) - ((from >> s) & 255)) * share);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

/**
 * PICK B1, the bone (l.415 "warm bone", no value; RULED "warm bone, your pick"): the plan's one bone with a
 * value is game-plan/LEAD-RULINGS.md l.259, LR202, "bone-white #F2EBDD", in the data as
 * `veteran_ring_light_rgb`; its one gold is the same line's "gold #D9A441", `elite_rim_gold_rgb`
 * (ENEMIES-elites.md l.43 words the Captain's aura "warm bone-gold"): the bone-white a third of the way to
 * the gold. The dark edge of every piece is the cue's own graphite (GAME-PLAN-settings.md l.120).
 */
export const BONE = mix(rgb(settingWord('veteran_ring_light_rgb')), rgb(settingWord('elite_rim_gold_rgb')), 1 / 3);

// PICKS B2 to B7 of the outline, each with the plan's line or the ruling above:
export const AURA = {
  /** B2 (l.415 "unfolds from the bearer's feet"; the tell's time is the card's): the outline runs out over this share of the tell and lies whole for the rest, so that the reach is read before the links are laid. */
  unfold: 1 / 2,
  /** B2: where it starts, of its radius: about a body's own circle (LR290 (2): "it touches the body ... that makes it", and "no point at its origin"). */
  from: 0.15,
  /** B3 (l.415 "broken ... circle"; RULED 1): the circle's pieces and the share of its turn each takes; the rest is bare floor. */
  arcs: 6, arcOf: 0.62,
  /** B4 (l.415 "octagon for a formation skin"; elites l.553 "its corners stay open"): eight straight sides inside the footprint's circle, each drawn over this share of its length about its middle. The last side is laid when the unfolding ends (l.553 "the eighth separated side ... appears"). */
  sides: 8, sideOf: 0.7,
  /** B5 (l.415 "with raised corners"; RULED 4: lifted while it unfolds, flat once whole; THEN RULED FLAT by the lead on Dec 5, 2026, 2:05 AM MT, on the two-second clip of the two side by side: "FLAT (0.22 s; you cannot tell them at speed and neither can a player: the simpler build stands)". `raised` is 0 in the game: no end is lifted, none asks a place, no shadow is laid. A look handed with a lift (AURA_LIFTED below, the clip's other side and the tests of the mechanism) is still drawn so): each end of each piece is lifted off the floor by so many widths of the line when the unfolding starts, and by none when it ends; `shade`: the share of the outline's strength its shadow on the floor has. */
  raised: 0, shade: 0.45,
  /** B6: the first piece's start, of a turn (the circle: so that no gap lies straight under the bearer; the octagon: a flat side lies there). */
  first: 0.25,
  /**
   * B7 (RULED 2; LR290 (3): a harmless cue's contrast against its own floor between 1.5:1 and 2.5:1): the
   * outline's one opacity. No part of it lies over another, so this is the strength of every pixel of it.
   * MEASURED on the drawn stills of land 1's palest and darkest floor (assets-src/fx-banner/, RECIPE.md).
   */
  strength: 0.7,
  /**
   * B8 (RULED 3; the lead, Dec 5, 2026, 12:35 AM MT: "THE PAINTER STEPS FINER ... a box of no size is the exact
   * word of one place ...: halve a step between a place that says yes and one that says no until the outlines
   * cut under a danger mark is as fine as you need"): a piece is asked of the sink WHOLE, as one box; where
   * the box touches a danger mark as painted it is halved, down to steps `step` widths of the line long; in
   * such a step the PLACES across the line's breadth are asked (a box of no size each), and between a place
   * that says yes and one that says no the step is halved `halvings` times. What lies under a mark is not
   * laid, with what a cut end would need: no lifted end, a plain graphite end.
   */
  step: 1 / 3,
  halvings: 3,
  /**
   * B9 (the lead, Dec 5, 2026, 12:24 AM MT, on the pop at the tell's end: "a fade of two or three ticks inside
   * the rules own hold"): the outline goes out over its last so many ticks, a step a tick, by the tick the
   * scene names for the tell's end (`liveAt`; the rules hold the outline for its tell alone,
   * src/sim/enemies/banner.ts). A count of ticks of the painter's own, as the ruling words it: no time of the plan.
   */
  fade: 3,
} as const;

/** A look of the outline: AURA's own names, each a number (the dev page hands one of its own for a sheet or a clip; the game hands none). */
export type AuraLook = { readonly [K in keyof typeof AURA]: number };
/**
 * The look that lost the clip (B5 as it stood before the ruling of Dec 5, 2026, 2:05 AM MT): every end lifted by so many
 * widths of the line when the unfolding starts. The game names it nowhere; the dev page's clip lays it beside the
 * game's and the tests of the lifted end's mechanism (its cut, its shadow, its fade) read it.
 */
export const AURA_LIFTED: AuraLook = { ...AURA, raised: 2.6 };

interface Line { readonly wide: number; readonly dark: number }

/** The cue's own line at this picture (src/world/marks/paint.ts, brokenMark: three dark edges wide, a dark edge on every side). */
function lineOf(sink: WorldSink): Line {
  const w = widths(paintNumbers(sink.highlightAttacks, sink.markPalette), sink.pointL, false, sink.pixelL);
  return { wide: w.dark * CUE.widthInDarks, dark: w.dark };
}

/** Whether a danger mark lies on the ground about (x, y), within `half` of it each way: the sink's answer of a box where it can give one, else of the place, else no. */
function marked(sink: WorldSink, x: number, y: number, half: number): boolean {
  if (sink.markOver) return sink.markOver(x - half, y - half, x + half, y + half);
  if (sink.inMark) return sink.inMark(x, y);
  return false;
}

/** Whether a danger mark lies as painted at the place (x, y): a box of no size where the sink answers boxes (the scene's exact word of one place), else its word of a place, else no. */
function placed(sink: WorldSink, x: number, y: number): boolean {
  if (sink.markOver) return sink.markOver(x, y, x, y);
  if (sink.inMark) return sink.inMark(x, y);
  return false;
}

/**
 * The stretches of a piece that are shown, in steps: [from, to] of each, in order, 0 to `n`, a part of a step
 * too. `box(u0, u1)`: whether the ground the stretch covers may touch a mark (no is certain); `at(u)`: whether
 * a mark lies on the line's breadth at `u`. A stretch whose box says no is shown whole at the cost of that one
 * ask; one that says yes is halved down to single steps; a step is judged at its two ends, and between an end
 * that says yes and one that says no it is halved `halvings` times: the shown part ends at the last place
 * that said no, so that nothing is laid under a mark. A stretch of no more than 2 to the power `halvings`
 * steps whose two ends and whose middle lie under a mark is taken as under it whole (a hole of a mark
 * narrower than that, with paint on both its sides, stays bare of the outline: nothing is laid wrongly).
 */
function shownOf(n: number, box: (u0: number, u1: number) => boolean, at: (u: number) => boolean, halvings: number): [number, number][] {
  const under = 2 ** halvings;
  const ends = new Map<number, boolean>();
  const end = (i: number): boolean => { let v = ends.get(i); if (v === undefined) ends.set(i, v = at(i)); return v; };
  const runs: [number, number][] = [];
  const show = (u0: number, u1: number): void => {
    const last = runs[runs.length - 1];
    if (last && last[1] === u0) last[1] = u1; else if (u1 > u0) runs.push([u0, u1]);
  };
  /** The last place that says no between `no` and `yes`. */
  const edge = (no: number, yes: number): number => {
    for (let k = 0; k < halvings; k++) { const mid = (no + yes) / 2; if (at(mid)) yes = mid; else no = mid; }
    return no;
  };
  const cover = (i: number, j: number): void => {
    if (!box(i, j)) { show(i, j); return; }
    if (j - i > 1) {
      // a short stretch whose two ends and whose middle lie under a mark lies under it whole: no step of it is asked
      if (j - i <= under && end(i) && end(j) && at((i + j) / 2)) return;
      const mid = (i + j) >> 1;
      cover(i, mid);
      cover(mid, j);
      return;
    }
    const e0 = end(i), e1 = end(j);
    if (e0 && e1) return;
    if (!e0 && e1) { show(i, edge(i, j)); return; }
    if (e0 && !e1) { show(edge(j, i), j); return; }
    const mid = (i + j) / 2;
    if (!at(mid)) { show(i, j); return; }
    show(i, edge(i, mid));
    show(edge(j, mid), j);
  };
  cover(0, n);
  return runs;
}

/** What the sink can say of a stretch's box (x0, y0, x1, y1): its own answer; yes where it answers places alone (so that every step is asked); no where it answers nothing. */
function boxed(sink: WorldSink, x0: number, y0: number, x1: number, y1: number): boolean {
  if (sink.markOver) return sink.markOver(x0, y0, x1, y1);
  return sink.inMark !== undefined;
}

/** How far the unfolding has run at the share `t` of the tell: 0 to 1, slowing to its end. */
export function unfolded(t: number, live: boolean, over: number = AURA.unfold): number {
  const u = live ? 1 : Math.max(0, Math.min(1, t / over));
  return 1 - (1 - u) * (1 - u);
}

/** The box of the ground a stretch of a ring covers: about (cx, cy), between the radii `rIn` and `rOut`, from the angle `b0` to `b1` (b0 below b1): [x0, y0, x1, y1]. */
function arcBox(cx: number, cy: number, rIn: number, rOut: number, b0: number, b1: number): [number, number, number, number] {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const take = (a: number, r: number): void => { const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
  for (const a of [b0, b1]) { take(a, rIn); take(a, rOut); }
  // where the stretch passes a quarter of a turn its outer edge reaches farthest
  for (let q = Math.ceil(b0 / (TURN / 4)); q * (TURN / 4) < b1; q++) take(q * (TURN / 4), rOut);
  return [x0, y0, x1, y1];
}

/**
 * A straight piece from (x0, y0) to (x1, y1), flat on the screen as it is given: the bone within, the
 * graphite on its two long sides and across its two ends, no part over another.
 */
function straight(sink: WorldSink, l: Line, x0: number, y0: number, x1: number, y1: number, alpha: number): void {
  const len = Math.hypot(x1 - x0, y1 - y0);
  if (!(len > l.dark * 2)) return;
  const rot = Math.atan2(y1 - y0, x1 - x0);
  const ux = (x1 - x0) / len, uy = (y1 - y0) / len;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const side = (l.wide - l.dark) / 2, inner = l.wide - l.dark * 2;
  for (const s of [-1, 1]) sink.add('box', mx - uy * side * s, my + ux * side * s, len, l.dark, rot, NEUTRAL.outer, alpha);
  for (const s of [-1, 1]) sink.add('box', mx + ux * ((len - l.dark) / 2) * s, my + uy * ((len - l.dark) / 2) * s, l.dark, inner, rot, NEUTRAL.outer, alpha);
  sink.add('box', mx, my, len - l.dark * 2, inner, rot, BONE, alpha);
}

/**
 * An end lifted off the floor. From (x, y) the line runs on along its own way (`tx`, `ty`, a unit) for
 * `high` widths while it climbs the screen by the same; under it, on the floor, its cast shadow (LR290 (2)
 * names "a cast shadow" among the things a harmless cue may be): the graphite alone, thin, at `shade` of the
 * outline's strength. Nothing of it where a danger mark lies under a place of it (`step`: how far apart, in
 * widths of the line, its places are asked where the box about it touches a mark).
 */
function lifted(sink: WorldSink, l: Line, x: number, y: number, tx: number, ty: number, high: number, strength: number, shade: number, step: number): void {
  const run = l.wide * high;
  // an end too short on the screen to hold bone between its graphite is not laid, and its shadow not without
  // it: one that has sunk nearly flat, and one whose way runs down the screen (its climb folds it onto itself)
  const len = Math.hypot(tx * run, ty * run - run);
  if (!(len > l.dark * 2)) return;
  // B8: one box about the end first; where it touches a mark, the end's own places decide, a step apart: the
  // line as it is drawn (lifted) across its breadth, and its shadow on the floor. One place under a mark and the end is not laid.
  if (marked(sink, x + (tx * run) / 2, y + (ty * run - run) / 2, run / 2 + l.wide / 2)) {
    const n = Math.max(1, Math.ceil(high / step));
    const nx = -(ty * run - run) / len, ny = (tx * run) / len, hw = l.wide / 2;
    for (let k = 0; k <= n; k++) {
      const u = k / n;
      const px = x + tx * run * u, py = y + (ty * run - run) * u;
      if (placed(sink, px, py) || placed(sink, px + nx * hw, py + ny * hw) || placed(sink, px - nx * hw, py - ny * hw) || placed(sink, px, y + ty * run * u)) return;
    }
  }
  sink.add('box', x + (tx * run) / 2, y + (ty * run) / 2, run, l.dark, Math.atan2(ty, tx), NEUTRAL.outer, strength * shade);
  straight(sink, l, x, y, x + tx * run, y + ty * run - run, strength);
}

/** The painter of the Banner's outline (the seam above). */
export function rallyAura(look: AuraLook = AURA): WorldPainter {
  return (it: WorldItem, sink: WorldSink): void => {
    const l = lineOf(sink);
    const run = unfolded(it.t, it.form === 'live', look.unfold);
    // the middle of the line: its outer edge lies on the footprint's circle when the outline is whole
    const r = it.size * (look.from + (1 - look.from) * run) - l.wide / 2;
    if (!(r > l.wide)) return;
    const high = look.raised * (1 - run);
    // B9: the ticks left of the tell, where the scene names its end and the picture its tick; whole before the last `fade` of them
    const left = it.liveAt !== undefined && sink.now !== undefined && it.form !== 'live' ? it.liveAt - sink.now : Infinity;
    const a = look.strength * Math.max(0, Math.min(1, left / (look.fade + 1)));
    if (!(a > 0)) return;
    if (it.shape === RALLY_OCTAGON) {
      const each = TURN / look.sides;
      const laid = run >= 1 ? look.sides : look.sides - 1;
      for (let i = 0; i < laid; i++) {
        // the corners of this side on the circle; the first side lies under the bearer
        const a0 = HALF - each / 2 + each * i, a1 = a0 + each;
        const cx0 = it.x + Math.cos(a0) * r, cy0 = it.y + Math.sin(a0) * r, cx1 = it.x + Math.cos(a1) * r, cy1 = it.y + Math.sin(a1) * r;
        const cut = (1 - look.sideOf) / 2;
        const x0 = cx0 + (cx1 - cx0) * cut, y0 = cy0 + (cy1 - cy0) * cut, x1 = cx1 - (cx1 - cx0) * cut, y1 = cy1 - (cy1 - cy0) * cut;
        const len = Math.hypot(x1 - x0, y1 - y0);
        if (!(len > 0)) continue;
        const ux = (x1 - x0) / len, uy = (y1 - y0) / len;
        const n = Math.max(1, Math.ceil(len / (l.wide * look.step)));
        const part = len / n;
        // the ground a stretch covers: the box of its two ends' middles, grown by half the line's width; the places across its breadth: its two edges and its middle
        const hw = l.wide / 2;
        const runs = shownOf(n,
          (u0, u1) => { const ax = x0 + ux * part * u0, ay = y0 + uy * part * u0, bx = x0 + ux * part * u1, by = y0 + uy * part * u1; return boxed(sink, Math.min(ax, bx) - hw, Math.min(ay, by) - hw, Math.max(ax, bx) + hw, Math.max(ay, by) + hw); },
          (u) => { const px = x0 + ux * part * u, py = y0 + uy * part * u; return placed(sink, px, py) || placed(sink, px - uy * hw, py + ux * hw) || placed(sink, px + uy * hw, py - ux * hw); },
          look.halvings);
        for (const [from, to] of runs) straight(sink, l, x0 + ux * part * from, y0 + uy * part * from, x0 + ux * part * to, y0 + uy * part * to, a);
        // two lifted ends that face each other across a corner leave a third of the way between them bare (LR290 (2): no closed outline)
        const lift = Math.min(high, (Math.hypot(cx1 - cx0, cy1 - cy0) * cut * 2) / (3 * l.wide));
        if (runs.length && runs[0]![0] === 0) lifted(sink, l, x0, y0, -ux, -uy, lift, a, look.shade, look.step);
        if (runs.length && runs[runs.length - 1]![1] === n) lifted(sink, l, x1, y1, ux, uy, lift, a, look.shade, look.step);
      }
      return;
    }
    const each = TURN / look.arcs;
    const span = each * look.arcOf;
    const rOut = r + l.wide / 2, rIn = r - l.wide / 2;
    const n = Math.max(1, Math.ceil((span * r) / (l.wide * look.step)));
    const part = span / n;
    // an end's graphite, as an angle at the line's middle
    const cap = l.dark / r;
    for (let i = 0; i < look.arcs; i++) {
      const a0 = TURN * look.first + each * i + (each - span) / 2;
      const runs = shownOf(n,
        (u0, u1) => { const b = arcBox(it.x, it.y, rIn, rOut, a0 + part * u0, a0 + part * u1); return boxed(sink, b[0], b[1], b[2], b[3]); },
        (u) => { const c = Math.cos(a0 + part * u), s = Math.sin(a0 + part * u); return placed(sink, it.x + c * r, it.y + s * r) || placed(sink, it.x + c * rIn, it.y + s * rIn) || placed(sink, it.x + c * rOut, it.y + s * rOut); },
        look.halvings);
      for (const [from, to] of runs) {
        const b0 = a0 + part * from, b1 = a0 + part * to;
        const mid = (b0 + b1) / 2, half = (b1 - b0) / 2;
        if (!(half > cap)) continue;
        // the graphite on the outer and the inner side, then across the two ends; the bone between: no part over another
        sink.add('sector', it.x, it.y, rOut, rOut, mid, NEUTRAL.outer, a, half, (rOut - l.dark) / rOut);
        sink.add('sector', it.x, it.y, rIn + l.dark, rIn + l.dark, mid, NEUTRAL.outer, a, half, rIn / (rIn + l.dark));
        for (const s of [-1, 1]) sink.add('sector', it.x, it.y, rOut - l.dark, rOut - l.dark, mid + s * (half - cap / 2), NEUTRAL.outer, a, cap / 2, (rIn + l.dark) / (rOut - l.dark));
        sink.add('sector', it.x, it.y, rOut - l.dark, rOut - l.dark, mid, BONE, a, half - cap, (rIn + l.dark) / (rOut - l.dark));
      }
      const a1 = a0 + span;
      // two lifted ends that face each other across a gap leave a third of it bare (LR290 (2): no closed outline)
      const lift = Math.min(high, (r * (each - span)) / (3 * l.wide));
      if (runs.length && runs[0]![0] === 0) lifted(sink, l, it.x + Math.cos(a0) * r, it.y + Math.sin(a0) * r, Math.sin(a0), -Math.cos(a0), lift, a, look.shade, look.step);
      if (runs.length && runs[runs.length - 1]![1] === n) lifted(sink, l, it.x + Math.cos(a1) * r, it.y + Math.sin(a1) * r, -Math.sin(a1), Math.cos(a1), lift, a, look.shade, look.step);
    }
  };
}
