// THE FACING AID BY HAND, the page's painter (dev/pack.ts, the lay `aid`; dev/aid-lay.ts lays the state): three
// ways of a quiet mark on the ground at the horse's feet that points where the forward weapons will strike
// (the lead's order of Dec 5, 2026, 4:54 PM MT). NOTHING OF THE GAME IS BUILT AND NO FILE OF THE GAME READS
// THIS ONE: the plan holds no such mark, so every size, tone and strength below is THE SHEET'S OWN OFFER, in
// L and in shares, and none is a number of the game (none is in src/data; a mark that is built reads its
// own by name from there, once Brandon has said yes to one).
//
// WHERE IT LIES: the page's painter stands on the line of every danger mark (dev/own-mark.ts) and lays the
// aid in the place of the lay's own first row, the first hazard of the state: so the aid is laid where the
// first danger mark of a picture is laid, on the ground, under every other danger mark and under every body
// (the order's rule: "it lies on the ground under every body and under every danger mark"). It is still: it
// reads no clock, so Reduce motion and Flashing change nothing of it.
// THE KNIGHT'S HEALTH BAR UNDER THE MOUNT is not on main c2535c66: the page lays it by the scene builder's
// figures (his mail of Dec 5, 2026, 4:58 PM MT, of agent/scene-t50 dd50d85c: "middle at x 0, y +0.188 L
// below the knight's place (screen-down); length 0.75 L (contact_shadow_w_L) ...; layer: after every enemy
// body and every enemy health mark, before the knight's own item"), with the marks' own paintHealth as he
// laid it (radius 0.2743 L, his figure), right before the knight's own picture: the page's painter stands on
// the knight's line for that alone and hands the knight on untouched.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { settingNumber, settingWord } from '../../../data/index';
import { ANY, lookFor, register } from '../../index';
import { paintHealth } from '../field';
import { MOUNT_BAR } from '../numbers';
import { overOwnMark } from './own-mark';
import hudComputer from '../../../ui/layouts/hud/hud_chest_arrow_computer.json';
import hudUpright from '../../../ui/layouts/hud/hud_chest_arrow_upright_phone.json';

/** A side of a part of the bar under the mount in a HUD layout (`track` or `fill`), in the layout's own units: its length (2) or its height (3). */
function partOf(layout: unknown, part: 'track' | 'fill', side: 2 | 3): number {
  let long = 0;
  const walk = (o: unknown): void => {
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (o === null || typeof o !== 'object') return;
    const at = o as { name?: string; box?: number[] };
    if (at.name === 'mount health bar ' + part && at.box) long = at.box[side]!;
    Object.values(o).forEach(walk);
  };
  walk(layout);
  if (!(long > 0)) throw new Error('The HUD layout holds no ' + part + ' of the bar under the mount');
  return long;
}
const trackOf = (layout: unknown): number => partOf(layout, 'track', 2);
/** A window with more than one px to a point is the upright phone's (its layout's units are points), another the computer's (px of its 1920). */
const onComputer = (sink: WorldSink): boolean => !((sink.pointL ?? 0) > (sink.pixelL ?? 0) * 1.5);
/**
 * THE COMPUTER LAYOUT'S HEIGHTS, BY HAND (the sheet's own looks; no painter of the game draws them): the
 * track and the red as high AGAINST THE WORLD as the computer's HUD layout draws them (a track 84 by 7 of its
 * px, a fill 5 high: a unit of that layout is the window's own layout's track over 84, since both layouts
 * draw one track, 1.05 L long), in the painter's own tones, whole px high (the edge one at least), the red
 * from the left inside the edge. On the computer that is the layout's heights to the px. The painter
 * (field.ts, mountBar) draws the phone layouts' 3 pt of red and 1 pt of edge on every window: 5 px high on
 * the computer, 15 on a phone of 3 px a point. The sheet shows both.
 */
function computerBar(sink: WorldSink, x: number, y: number, half: number, share: number): boolean {
  const px = sink.pixelL ?? 0;
  if (!(px > 0) || !(half > 0)) return false;
  const B = MOUNT_BAR;
  const unit = (2 * layoutHalf(sink)) / partOf(hudComputer, 'track', 2);
  const whole = (high: number): number => Math.max(1, Math.round(high / px)) * px;
  const fill = whole(partOf(hudComputer, 'fill', 3) * unit);
  const edge = whole(((partOf(hudComputer, 'track', 3) - partOf(hudComputer, 'fill', 3)) / 2) * unit);
  sink.add('box', x, y, 2 * half, fill + 2 * edge, 0, B.groove, B.grooveStrength);
  const long = (2 * half - 2 * edge) * Math.min(1, Math.max(0, share));
  if (!(long > 0)) return true;
  const upper = Math.round((fill * B.split) / px) * px;
  const mid = x - half + edge + long / 2;
  sink.add('box', mid, y - fill / 2 + upper / 2, long, upper, 0, B.top, 1);
  sink.add('box', mid, y - fill / 2 + upper + (fill - upper) / 2, long, fill - upper, 0, B.bottom, 1);
  return true;
}
/**
 * Half the plan's bar in L on this screen: a window with more than one px to a point is the upright phone's
 * (its layout's units are points), another the computer's (its units are px of its 1920).
 */
function layoutHalf(sink: WorldSink): number {
  const point = sink.pointL ?? 0;
  const pixel = sink.pixelL ?? 0;
  return point > pixel * 1.5 ? (trackOf(hudUpright) * point) / 2 : (trackOf(hudComputer) * pixel) / 2;
}

/** The three ways, by the names the sheet asks them by; `none`: the picture bare of the aid. */
export type AidWay = 'blade' | 'bow' | 'studs' | 'none';

/** The sheet's own offer: tones, strengths and sizes (L). No number of the game. */
export const AID_LOOK = {
  /**
   * The tones, each a core and the hair about it. `steel`: a pale grey steel with a dark slate hair. `shadow`:
   * the knight's own ground shadow's dark (the data's `contact_shadow_rgb`, read by its name) with a pale steel
   * hair: a mark cut into the ground, not lit. Neither is the danger colour, a gem's cyan, gold or the HUD's red.
   */
  steel: { core: 0xc6ced8, hair: 0x0e141c, coreAlpha: 0.88, hairAlpha: 0.6 },
  shadow: { core: parseInt(settingWord('contact_shadow_rgb').replace('#', ''), 16), hair: 0xc6ced8, coreAlpha: 0.78, hairAlpha: 0.7 },
  /** The dark's width about the core. */
  hair: 0.022,
  /** THE BLADE: one slender leaf from `from` to `to` of his feet, `wide` at its foot. */
  blade: { from: 0.52, to: 1.0, wide: 0.13 },
  /** THE BOW: a short arc of a round about his feet from `inner` to `outer`, `half` to each side of the way (turns), and a bead outside its middle. */
  bow: { inner: 0.86, outer: 0.93, half: 0.075, bead: 0.045, beadAt: 1.0 },
  /**
   * WHERE IT SITS. `feet`: about his feet, as the looks' own reaches say (the order: "within about 1 L of
   * his feet"). `clear`: just clear of his own picture, which lies over the ground above his feet: the
   * look is moved OUT along the way until its near end is `gap` outside an oval about his picture (its middle
   * `up` over his feet, its half width and half height), and never nearer his feet than it sits about them
   * (so it keeps clear of the bar under his mount, below him and to his sides). The oval is the sheet's,
   * fitted by eye to the knight's drawn outline, which dev/aid-sheet.py measures off the stills.
   */
  clear: { up: 0.6, halfWide: 0.78, halfHigh: 0.84, gap: 0.06 },
  /** THE STUDS: three round studs on the way, each its place from his feet and its radius, smaller outward. */
  studs: [[0.56, 0.07], [0.78, 0.052], [0.96, 0.036]],
} as const;

/** The scene builder's figures of the bar under the mount (his mail of 4:58 PM MT): under the knight's place, and paintHealth's radius. */
const BAR = { down: 0.188, radius: 0.2743 } as const;

/**
 * THE BAR'S LOOK, by hand (the lead's row of Dec 5, 2026, 4:23 PM MT; dev/bar-still.mjs). `enemy`: as the scene
 * laid it, an enemy's mark. `mount`: the look of its own (numbers.ts, MOUNT_BAR, behind its lever), as long
 * as the scene's bar is (the data's `contact_shadow_w_L`, read by its name: the scene builder's figure).
 * `layout`: the same look as long as the plan's HUD layout draws the bar's track (src/ui/layouts/hud/
 * hud_chest_arrow_<family>.json, "mount health bar track": 84 units of the computer's 1920, 33.5 points of
 * the upright phone), read from the layout of the window's family.
 * On the computer `layout` is also as high as its layout (computerBar). `pick`: as long as the scene's bar,
 * as high against the world as the computer's layout on every window (computerBar): the painter's pick.
 */
export type BarLook = 'enemy' | 'mount' | 'layout' | 'pick';

/** Where the look sits, and its tone. */
export type AidOrbit = 'feet' | 'clear';
export type AidTone = 'steel' | 'shadow';

interface AidSet { row: number; way: number; look: AidWay; orbit: AidOrbit; tone: AidTone; x: number; y: number; bar: number | null; knight: boolean; barLook?: BarLook; far?: number | null }

/** How far from his feet the oval about his picture ends along `way`. */
function clearAt(way: number): number {
  const c = AID_LOOK.clear;
  // The ray from his feet (0, 0) along the way meets the oval about (0, -up): one root is ahead.
  const ux = Math.cos(way) / c.halfWide;
  const uy = Math.sin(way) / c.halfHigh;
  const oy = c.up / c.halfHigh;
  const a = ux * ux + uy * uy;
  const b = 2 * uy * oy;
  const k = oy * oy - 1;
  return (-b + Math.sqrt(b * b - 4 * a * k)) / (2 * a);
}

let set: AidSet | null = null;
let built: WorldPainter | null = null;
let knight: WorldPainter | null = null;
let aids = 0;
let bars = 0;
/** Half the length handed to the last bar laid, in L (an enemy's mark: its radius). */
let barHalf = 0;
/** Where the knight's own item stood in the last picture: the sheet proves the aid lay at his shown feet. */
let knightAt: { x: number; y: number } | null = null;
/** How far from his feet the last aid's near end and far end lay, in L. */
let reach = { near: 0, far: 0 };

/**
 * The aid of one look at his feet (x, y), pointing along `way` (radians of the state). Returns how far from
 * his feet its near end and its far end lie, in L (0, 0 for `none`).
 */
export function paintAid(sink: WorldSink, x: number, y: number, way: number, look: AidWay, orbit: AidOrbit = 'feet', tone: AidTone = 'steel', far: number | null = null): { near: number; far: number } {
  const L = AID_LOOK;
  const T = L[tone];
  const ux = Math.cos(way);
  const uy = Math.sin(way);
  const nearOf = look === 'blade' ? L.blade.from : look === 'bow' ? L.bow.inner : look === 'studs' ? L.studs[0][0] - L.studs[0][1] : 0;
  const farOf = look === 'blade' ? L.blade.to : look === 'bow' ? L.bow.beadAt + L.bow.bead : look === 'studs' ? L.studs[2][0] + L.studs[2][1] : 0;
  // `far`: a reach by hand, the look's far end so far from his feet whatever the orbit says (the bar sheet's row
  // of the shorter reach riding up: the lead, Dec 5, 2026, 6:24 PM MT).
  const move = far !== null ? far - farOf : orbit === 'clear' ? Math.max(0, clearAt(way) + L.clear.gap - nearOf) : 0;
  if (look === 'blade') {
    const b = L.blade;
    const mid = (b.from + b.to) / 2 + move;
    const long = b.to - b.from;
    // The hair first, wider and longer on every side; then the core.
    sink.add('tri', x + ux * mid, y + uy * mid, long + L.hair * 4, b.wide + L.hair * 2.6, way, T.hair, T.hairAlpha);
    sink.add('tri', x + ux * mid, y + uy * mid, long, b.wide, way, T.core, T.coreAlpha);
  } else if (look === 'bow') {
    const b = L.bow;
    const inner = b.inner + move;
    const outer = b.outer + move;
    // The arc keeps its own length wherever it sits: its half angle falls as its round grows.
    const half = (b.half * Math.PI * 2 * b.outer) / outer;
    const beadAt = b.beadAt + move;
    sink.add('sector', x, y, outer + L.hair, outer + L.hair, way, T.hair, T.hairAlpha, half + L.hair / outer, (inner - L.hair) / (outer + L.hair));
    sink.add('disc', x + ux * beadAt, y + uy * beadAt, b.bead + L.hair, b.bead + L.hair, 0, T.hair, T.hairAlpha);
    sink.add('sector', x, y, outer, outer, way, T.core, T.coreAlpha, half, inner / outer);
    sink.add('disc', x + ux * beadAt, y + uy * beadAt, b.bead, b.bead, 0, T.core, T.coreAlpha);
  } else if (look === 'studs') {
    for (const [at, r] of L.studs) sink.add('disc', x + ux * (at + move), y + uy * (at + move), r + L.hair, r + L.hair, 0, T.hair, T.hairAlpha);
    for (const [at, r] of L.studs) sink.add('disc', x + ux * (at + move), y + uy * (at + move), r, r, 0, T.core, T.coreAlpha);
  }
  return look === 'none' ? { near: 0, far: 0 } : { near: nearOf + move, far: farOf + move };
}

/**
 * The picture's own sink, as the first call of the page's life brought it (the ground's listing is the first
 * of a picture). The scene lays every danger mark a second time through a sink of its own, for the bit that
 * dims the knight's weapons inside a danger mark (src/scenes/level/view.ts, beginRun: MEASURED on this page,
 * a third call for the row whenever a weapon's shape is listed): the aid is no danger mark and dims nothing,
 * so it is laid through the picture's own sink alone. (A built aid is therefore NOT a row of kind hazard:
 * it wants a line of its own on the ground, asked of the scene.) dev/aid-still.mjs fails where a picture
 * holds the aid any number of times but once.
 */
let ground: WorldSink | null = null;
const over: WorldPainter = (it, sink) => {
  if (set !== null && it.id === set.row) {
    // The lay's own row: no painter of the game is handed it. Its second listing (the pale line) lays nothing.
    if (it.line) return;
    if (ground === null) ground = sink;
    if (sink === ground) { aids++; reach = paintAid(sink, set.x, set.y, set.way, set.look, set.orbit, set.tone, set.far ?? null); }
    return;
  }
  if (built !== null) built(it, sink);
};

const overKnight: WorldPainter = (it: WorldItem, sink) => {
  knightAt = { x: it.x, y: it.y };
  // `knight` false: the ground alone, for the sheet's measure of his outline and of the aid whole.
  if (set !== null && !set.knight) return;
  if (set !== null && set.bar !== null) {
    const look = set.barLook ?? 'enemy';
    // The look of its own is asked BY HAND (MOUNT_BAR.inGame is false: nothing is wired).
    const half = look === 'mount' || look === 'pick' ? settingNumber('contact_shadow_w_L') / 2 : look === 'layout' ? layoutHalf(sink) : BAR.radius;
    const done = look === 'enemy' ? paintHealth(sink, it.x, it.y + BAR.down, half, set.bar)
      : look === 'pick' || (look === 'layout' && onComputer(sink)) ? computerBar(sink, it.x, it.y + BAR.down, half, set.bar)
      : paintHealth(sink, it.x, it.y + BAR.down, half, set.bar, 1, MOUNT_BAR.look);
    if (done) { bars++; barHalf = half; }
  }
  if (knight !== null) knight(it, sink);
};

/**
 * From now on lay the aid in the place of the row `row` (null: the game as built; the page's painters hand
 * everything on). `bar`: the share of health of the bar under the mount, null for no bar. To be called once
 * the door was, and after the page's other views of a mark: the last put stands.
 */
export function aidOver(to: AidSet | null): void {
  set = to;
  knightAt = null;
  if (to === null) return;
  const own = overOwnMark(over);
  if (own !== null) built = own;
  const rider = lookFor('rider', ANY, ANY);
  if (rider !== null && rider !== overKnight) {
    knight = rider;
    register('rider', ANY, ANY, overKnight);
  }
}

/**
 * The ride's next tick (dev/aid-lay.ts, rideAid; dev/aid-clip.mjs): the aid turns to `way` at his shown feet.
 * Nothing where no aid is put.
 */
export function aidTurn(way: number, x: number, y: number): void {
  if (set !== null) set = { ...set, way, x, y };
}

/** What the page laid since it began, and where the knight's item stood in the last picture. */
export const aidFacts = (): { aids: number; bars: number; barHalf: number; knightAt: { x: number; y: number } | null; reach: { near: number; far: number }; hz: number } => ({ aids, bars, barHalf, knightAt, reach: { ...reach }, hz: settingNumber('sim_step_hz') });
