// Where a boss's or a lord's lane comes into the screen (O877): the line the lane is run along, read from its
// card's rectangle, and the attack-entry chevron on the HUD-safe border where that line comes in.
//
// The plan: game-plan/BALANCE-feel.md l.105 ("Only bosses, lords, and authored cross-screen events ... can
// originate off screen, and every off-screen attack MUST paint an always-on HUD-safe attack-entry chevron plus
// its lane/line danger mark for the full tell duration"), l.127 ("where any off-screen telegraphed lane enters
// the screen"), l.405 (the HUD-safe rectangle); game-plan/ENEMIES-bosses.md l.127.
//
// WHY THE RECTANGLE AND NOT THE SHAPE. A lane's hazard is told by a STAND-IN (the manager's ruling BUILD-36;
// src/sim/boss/lane.ts, laneTold; src/sim/boss/lords/geometry.ts, lane): a capsule as wide as the lane, drawn in
// by its half width at both ends, and laid ACROSS the lane where the lane is shorter than it is wide. The card's
// rectangle itself rides in the hazard's mark as the contract's box (lane.ts, laneBox; lords/frame.ts,
// printLane), from the lane's first end to its far end. Read from the shape, a lane whose rectangle begins off
// the screen by less than its half width had no chevron (what is told begins on the screen), and a short lane
// was run across itself. The mark is what is painted on the ground, so the chevron stands where the paint comes in.
//
// Pure: a hazard, the view and the composed marker's form in; a place on the border or the chevrons out. No
// Pixi, no page; of time, the step of the game's own clock alone, handed (the chevrons' beat, at the file's
// end). The form, the border and the placing are src/ui/edge-marker.ts's own.
import { cos, hypot, sin, TAU } from '../core/math';
import { proseNumber, views } from '../data/index';
import type { BoxShape, Hazard, State } from '../sim/contract/index';
import { ticksOf } from '../sim/contract/ticks';
import { borderSpan, CHEVRON, entryOf, hudSafe, isChevronPart, OPPOSITE, place } from './edge-marker';
import type { SafeRect, Side } from './edge-marker';
import type { LayoutElement } from './layouts';
import type { WindowLayout } from './window-rule';

type Point = { x: number; y: number };
type LaneShape = Extract<Hazard['shape'], { kind: 'capsule' | 'box' }>;
/** The middle line of a lane, from the end it begins at to its far end. */
export interface LaneLine { from: Point; to: Point }

/** The contract's word of a mark that draws nothing (src/sim/contract/types.ts, HAZARD_MARK_KINDS, the first). */
const NO_MARK = 'none';
/** The word of the director's stampede on its mark's bag (src/sim/director/index.ts, markEvent; edge-marker.ts reads the same). */
const DIRECTORS_LANE = 'stampede';

/**
 * True for a lane or a line of a boss or of a lord: the contract's Hazard.owner 'boss' (the module that moves a
 * boss and a lord alike: src/sim/boss/, src/sim/boss/lords/frame.ts) on a capsule or a box. A disc, a ring or a
 * cone enters by no one line. The same answer as src/ui/edge-marker.ts gives (its `bossLane`).
 */
export const isBossLane = (h: Hazard): h is Hazard & { shape: LaneShape } => h.owner === 'boss' && (h.shape.kind === 'capsule' || h.shape.kind === 'box');

/**
 * The two ends of a shape's middle line, in the order it is run. A capsule's are its own two ends. A box stands
 * on a middle and a half vector, which names no way round: it is run the way of `dir` where one is given (the
 * hazard's own `own.dir`, radians), else as its half vector is given. As src/ui/edge-marker.ts reads a lane
 * (its `laneEnds`), so that a lane with no rectangle in its mark is read as it was.
 */
function endsOf(shape: LaneShape, dir: number | null): LaneLine {
  if (shape.kind === 'capsule') return { from: { x: shape.x0, y: shape.y0 }, to: { x: shape.x1, y: shape.y1 } };
  const way = dir !== null && shape.hx * cos(dir) + shape.hy * sin(dir) < 0 ? -1 : 1;
  return { from: { x: shape.x - way * shape.hx, y: shape.y - way * shape.hy }, to: { x: shape.x + way * shape.hx, y: shape.y + way * shape.hy } };
}

/** What a sum of floats may stand over its whole by: the arithmetic's hair, in L. Not a value of the game. */
const HAIR = 1e-9;

/**
 * True where a point lies in a box's rectangle, its border with it: no further along its half vector than the
 * half vector is long, no further across than its half width. A box of no length holds no line and is asked nothing.
 */
function holds(box: BoxShape, p: Point): boolean {
  const long = hypot(box.hx, box.hy);
  if (!(long > 0)) return false;
  const dx = p.x - box.x;
  const dy = p.y - box.y;
  return Math.abs(dx * box.hx + dy * box.hy) / long <= long + HAIR && Math.abs(dy * box.hx - dx * box.hy) / long <= box.w + HAIR;
}

/**
 * The card's rectangle of a lane, where its hazard's mark carries it: a box under a word that draws, with what
 * is told lying inside it. That is the STAND-IN's own bond (src/sim/boss/lane.ts, laneTold: "it lies in the
 * rectangle end to end"; lords/geometry.ts, boxRound: "Each capsule lies wholly inside it"), so a box that does
 * not hold the two ends of the hazard's shape is not this lane's rectangle and is not read. Null where the mark
 * carries none: no mark, the word 'none', a mark that is no box, a box of no length.
 */
function cardBox(h: Hazard & { shape: LaneShape }): BoxShape | null {
  const mark = h.mark;
  if (mark === undefined || mark.kind === NO_MARK || mark.shape.kind !== 'box') return null;
  const told = endsOf(h.shape, null);
  return holds(mark.shape, told.from) && holds(mark.shape, told.to) ? mark.shape : null;
}

/**
 * The line a boss's or a lord's lane is run along; null for a hazard that is no such lane.
 * PICK (BALANCE-feel.md l.105 "attack-entry chevron plus its lane/line danger mark", l.127 "where any off-screen
 * telegraphed lane enters the screen": the plan names the lane and not which of the hazard's two shapes is it):
 * where the hazard's mark carries the lane's rectangle (cardBox: under any word that draws; the bosses lay 'lane'
 * and their lunges' words, the lords their card's own family), that box is the lane, run from its first end as
 * the makers lay it (lane.ts, laneBox, from the lane's start; lords/geometry.ts, boxAlong, along the aim). A
 * hazard whose mark carries none is read from its shape, as before. To undo: return the shape's ends alone.
 */
export function bossLaneLine(h: Hazard): LaneLine | null {
  if (!isBossLane(h)) return null;
  const dir = typeof h.own['dir'] === 'number' ? (h.own['dir'] as number) : null;
  return endsOf(cardBox(h) ?? h.shape, dir);
}

/**
 * Where a boss's or a lord's lane in its tell comes into the HUD-safe rectangle, and through which side; null
 * for a hazard that is no such lane, is not in its tell, begins on the screen, or never comes in.
 * PICK, as it stood (BALANCE-feel.md l.127, "where any off-screen telegraphed lane enters the screen"; the
 * lead's order of Dec 3, 2026, 8:49 PM MT, "whose origin lies off the screen"; src/ui/edge-marker.ts,
 * entryChevrons): off the screen is outside the view's own rectangle, so a lane begun on the screen under the
 * HUD's inset has none. The origin is the first end of the lane's line (bossLaneLine).
 */
export function bossLaneEntry(h: Hazard, view: State['view'], safe: SafeRect): { x: number; y: number; side: Side } | null {
  if (h.phase !== 'tell') return null;
  // One chevron a hazard: a lane that is the director's own event has its chevron from that reading (edge-marker.ts, entryChevrons, its first branch).
  if (h.own['event'] === DIRECTORS_LANE) return null;
  const line = bossLaneLine(h);
  if (line === null) return null;
  const HALF = 2; // the middle of the view: half its side
  if (Math.abs(line.from.x - view.x) <= view.w / HALF && Math.abs(line.from.y - view.y) <= view.h / HALF) return null;
  return entryOf(safe, line.from, line.to);
}

/**
 * The chevrons of the bosses' and the lords' lanes that stand in their tell, as elements to lay over the HUD:
 * one a lane, the composed marker's backing and guide arrow pointing the way the lane comes in, as every
 * attack-entry chevron is laid (src/ui/edge-marker.ts, entryChevrons: the same name, the same form, the same
 * border). `stripShare` as there: the top row's share of the window's height where no boss's block stands;
 * with none given the border is laid from the view's own strip.
 */
export function bossLaneChevrons(form: LayoutElement, state: State, lay: WindowLayout, stripShare?: number): LayoutElement[] {
  const view = state.view;
  const safe = hudSafe(view, stripShare === undefined ? view.base.hudTop : stripShare * view.base.h);
  const out: LayoutElement[] = [];
  for (const h of state.hazards) {
    const pin = bossLaneEntry(h, view, safe);
    if (pin !== null) out.push(place(form, `${CHEVRON}, ${pin.side}`, pin, OPPOSITE[pin.side], view, lay, isChevronPart, safe));
  }
  return out;
}

type Box = [number, number, number, number];
/**
 * The side of the border a laid chevron stands on, read from its name as `place` writes it; undefined for what
 * is no chevron. The sides are read at the call and not at the load: src/ui/edge-marker.ts loads this file
 * before its own lists stand.
 */
const chevronSide = (el: LayoutElement): Side | undefined => (Object.keys(OPPOSITE) as Side[]).find((s) => el.name === `${CHEVRON}, ${s}`);

/**
 * THE CHEVRONS BESIDE THE LORD'S OWN MARKER (the keeper's row O1371: "On the upright phone a lane's entry
 * chevron is hidden under the lord's own marker"; the lords' builder: "the chevron is laid first and the marker
 * after it, each pinned where the lane's middle line and his body meet the border, which for a lane that starts
 * at him is the same spot"; the lead: "a chevron and a lord's marker 0.00 to 0.01 L apart show one plate").
 * MEASURED before this stood (tests/ui/chevron-at-marker.test.ts, a lane from the lord to the rider at sixteen
 * bearings, each laid by its own reader): the two share ground at 6 bearings of 16 in the wide window, the
 * iPad and the sideways phone and at 8 on the upright phone, and the chevron lies wholly under the marker at 2,
 * 2, 4 and 4.
 *
 * PICK (game-plan/BALANCE-feel.md l.127 names both marks at the HUD-safe edge and says nothing of the two at
 * one spot; l.105: the chevron "MUST" show "for the full tell duration"; l.405: each "pins its marker cleanly
 * along that border"): THE MARKER HOLDS ITS PLACE AND THE CHEVRON GIVES WAY, along its own border. Reasons: the
 * marker stands the whole fight where his body lies and a marker that hopped at each tell would say he had
 * moved; the chevron lives for one tell and its lane's ground mark still shows where the lane runs; and it is
 * the rule the gate's mark already keeps at the boss's marker (src/ui/border-danger.ts, besideMarker), so two
 * marks at his marker move one way.
 * PICK (the same lines; no room between two marks of the border is named): the room between the two is the
 * plan's inset below the top strip (l.405, `edge_marker_inset_below_top_hud_L`), as the gate's mark keeps it;
 * the chevron goes to the side of the marker its own place lies on, to the roomier side where the two stand
 * middle on middle, and to the other side where that one runs past the border's end. Where neither side holds
 * it (no window of the plan) it stays as it was laid.
 * A chevron that stands that room or more from the marker, or not level with it across the border, is not
 * touched; nor is one of another pin, or what is no chevron. Nothing handed is written on.
 * A fan can put several arrows in one slot. Keep their crossing order on that edge and the marker fixed.
 */
export function chevronsBeside(chevrons: readonly LayoutElement[], marker: LayoutElement | null, state: State, lay: WindowLayout, safe: SafeRect): LayoutElement[] {
  if (marker === null || marker.box === undefined) return [...chevrons];
  const HALF = 2; // the middle of a box: half its side
  const [mx, my, mw, mh] = marker.box as Box;
  const room = ((proseNumber('edge_marker_inset_below_top_hud_L') / state.view.h) * lay.heightPx) / lay.pxPerUnit;
  const placed = chevrons.map((chevron) => {
    const side = chevronSide(chevron);
    if (side === undefined || chevron.pin !== marker.pin || chevron.box === undefined) return chevron;
    const [cx, cy, cw, ch] = chevron.box as Box;
    // Along the border and across it: a top or a bottom border lies along x.
    const lying = side === 'top' || side === 'bottom';
    const [at, size, his, hisSize] = lying ? [cx, cw, mx, mw] : [cy, ch, my, mh];
    const [across, deep, hisAcross, hisDeep] = lying ? [cy, ch, my, mh] : [cx, cw, mx, mw];
    if (!(across < hisAcross + hisDeep && hisAcross < across + deep)) return chevron;
    const after = his + hisSize + room;
    const before = his - room - size;
    if (at >= after || at <= before) return chevron;
    const { low, high } = borderSpan(safe, side, state.view, lay);
    const fits = (spot: number): boolean => spot >= low && spot + size <= high;
    const middle = at + size / HALF;
    const hisMiddle = his + hisSize / HALF;
    const first = middle > hisMiddle || (middle === hisMiddle && high - (his + hisSize) >= his - low) ? after : before;
    const second = first === after ? before : after;
    const spot = fits(first) ? first : fits(second) ? second : null;
    if (spot === null) return chevron;
    return { ...chevron, box: lying ? [spot, cy, cw, ch] : [cx, spot, cw, ch] };
  });
  // Work from the marker outwards. All arrows on one edge are copies of
  // the same form. Reserve room at the corner before moving a neighbour.
  const moved = new Set(placed.flatMap((el, i) => el === chevrons[i] ? [] : [chevronSide(el)]));
  for (const side of moved) {
    if (!side) continue;
    const axis = side === 'top' || side === 'bottom' ? 0 : 1;
    const along = chevrons.flatMap((el, i) => el.pin === marker.pin && el.box && chevronSide(el) === side
      ? [{ i, at: el.box[axis]! }] : []).sort((a, b) => a.at - b.at);
    if (along.length < 2) continue;
    const { low, high } = borderSpan(safe, side, state.view, lay);
    const size = chevrons[along[0]!.i]!.box![axis + 2]!;
    const start = marker.box[axis]!, end = start + marker.box[axis + 2]!;
    const before = Math.max(0, Math.floor((start - room - low) / size));
    const after = Math.max(0, Math.floor((high - end - room) / size));
    if (before + after < along.length) continue;
    const preferred = along.filter(({ i }) => placed[i]!.box![axis]! < start).length;
    const split = Math.max(along.length - after, Math.min(preferred, before));
    for (const step of [-1, 1]) {
      let next = step < 0 ? start - room - size : end + room;
      for (let j = step < 0 ? split - 1 : split; j >= 0 && j < along.length; j += step) {
        const { i, at } = along[j]!;
        const spot = step < 0 ? Math.max(low + j * size, Math.min(at, next))
          : Math.min(high - (along.length - j) * size, Math.max(at, next));
        const el = placed[i]!;
        if (spot !== el.box![axis]) {
          const box = el.box!.slice();
          box[axis] = spot;
          placed[i] = { ...el, box };
        }
        next = spot + step * size;
      }
    }
  }
  return placed;
}

/** The name of the one part of a chevron in the kit's look: an arrow, so `isChevronPart` keeps it where a chevron is laid again. */
export const CHEVRON_PICTURE = 'attack-entry chevrons arrow';
/** The kit's row of the attack-entry chevrons' picture (public/assets/ui/kit/register.json), by its name: what `dangerOnBorder` asks of the rows the page hands it. */
export const CHEVRON_KIT_ROW = 'icon.chevrons.danger';
const QUARTER = 90; // degrees: a unit of the turn
const FULL = 360; // degrees: a whole turn

/**
 * THE CHEVRONS IN THE KIT'S LOOK (the keeper's row O1371: "its plate is dark with a pale arrow where the plan
 * says pulsing and danger-coloured", game-plan/BALANCE-feel.md l.127: "pulsing danger-coloured attack-entry
 * chevrons at the HUD-safe edge"; the lead: "the entry chevron's box reads as a button"; the lead's order of
 * Dec 5, 2026, 12:32 PM MT for the kit's picture: "the double chevron, in the styles danger colour ... with a
 * dark edge and no box"). Each laid chevron of the list (by its name, as `place` writes it) is given back as
 * the kit's picture ALONE: no backing, no guide arrow, one part, in the picture's own shape (the register's
 * `size`), as large as the chevron's room takes, in the room's middle, turned to point the way the stand-in's
 * arrow pointed (into the window). The room, the name, the pin and the place are the chevron's own: nothing is
 * moved. What is no chevron (the lord's marker, a gate's mark) is given back as it was.
 *
 * `part` and `row` are HANDED: the name of the kit's row and the row itself as the page's register holds it
 * (undefined where the kit of this page has no such cut: then the list is given back as it was, the stand-in).
 * WHO LAYS IT (the keeper's row O1371, the cure of Dec 11, 2026): src/ui/border-danger.ts `dangerOnBorder`,
 * where the page's chevrons are laid, with the kit's rows the page hands it and the row's name below
 * (CHEVRON_KIT_ROW). pipeline/art/ui_kit.mjs held the danger chevrons on NOT_DRAWN_YET "until the HUD's
 * painter lays the chevron from this picture", and tests/world/kit/ui_kit.let_go.test.ts holds that no file
 * under src names a row of that list: the name stands here with the kit builder's child, which takes it off.
 *
 * THE TURN: the composed guide arrow is cut pointing up and the kit's chevrons pointing right (the register's
 * picture, looked at), a quarter turn on; so the picture's turn is the stand-in's arrow's less a quarter. The
 * painter turns a part about the middle of its box (src/ui/compose.ts, THE TURN, O1280), so on a quarter the
 * box is given lying: the picture keeps its shape and, once turned, stands inside the room.
 * THE PULSE is laid apart, on the chevron whole, in either look (`chevronsBeating` below). A WORKING LOOK
 * under the guard: the picture is "not approved" in the register (the look sample rule). To undo: lay the
 * list as it is handed.
 */
export function chevronsInKitLook(chevrons: readonly LayoutElement[], part: string, row: { size: readonly [number, number] } | undefined): LayoutElement[] {
  if (row === undefined || !(row.size[0] > 0) || !(row.size[1] > 0)) return [...chevrons];
  const HALF = 2; // the middle of a box: half its side
  const [pw, ph] = row.size;
  return chevrons.map((chevron) => {
    if (chevronSide(chevron) === undefined || chevron.box === undefined) return chevron;
    const arrow = (chevron.children ?? []).find((child) => child.icon !== undefined);
    if (arrow === undefined) return chevron;
    const [, , mw, mh] = chevron.box as Box;
    const turn = ((((arrow.rotate ?? 0) - QUARTER) % FULL) + FULL) % FULL;
    // On a quarter the picture is drawn on its side: its width runs down the room.
    const onSide = turn % (QUARTER + QUARTER) !== 0;
    const scale = onSide ? Math.min(mh / pw, mw / ph) : Math.min(mw / pw, mh / ph);
    const [w, h] = [pw * scale, ph * scale];
    return { ...chevron, children: [{ name: CHEVRON_PICTURE, box: [mw / HALF - w / HALF, mh / HALF - h / HALF, w, h], part, rotate: turn }] };
  });
}

/**
 * THE THREE FIGURES OF THE CHEVRONS' BEAT. game-plan/BALANCE-feel.md l.127 says "pulsing" and names no rate,
 * and no setting of src/data holds one. THE LEAD'S WORKING PICK (his sc80 of Dec 11, 2026, 8:02 PM MT): "one
 * beat a second; the strength breathes between full and about two thirds by a smooth curve ...; with Flashing
 * reduced half that depth (between full and about five sixths); with Flashing off it stands steady at full
 * strength". WHERE THEY LIE (his sc81 of 8:21 PM MT): "Three named values in src/ui/lane-entry.ts, with sc80
 * quoted beside them as a working pick; the test reads them by name; the keeper gives a row for their move to
 * a setting." The beat may be tuned between 0.8 and 1.2 s (sc80); it stands at his own figure, not tuned.
 * To undo: when the plan holds the line, read the three from the setting in `chevronPulse` and drop these.
 */
export const CHEVRON_BEAT_S = 1; // seconds: "one beat a second"
const THIRDS = 3; // the parts of a whole the lead counts the low in
const SIXTHS = 6; // and the low with Flashing reduced
export const CHEVRON_LOW = (THIRDS - 1) / THIRDS; // of full: "about two thirds"
export const CHEVRON_LOW_REDUCED = (SIXTHS - 1) / SIXTHS; // of full: "about five sixths", half the depth

/** The beat of the chevrons: its length in seconds, and the strength at its low (full is one) with Flashing on and with Flashing reduced. */
export interface ChevronPulse { beatS: number; low: number; lowReduced: number }
/** The one reader of the beat's figures: what lays the beat, and the test, ask here. */
export function chevronPulse(): ChevronPulse {
  return { beatS: CHEVRON_BEAT_S, low: CHEVRON_LOW, lowReduced: CHEVRON_LOW_REDUCED };
}

/**
 * THE STRENGTH OF THE CHEVRONS AT A STEP OF THE GAME'S CLOCK (row O1371; game-plan/BALANCE-feel.md l.127:
 * "pulsing"; the lead's sc80: "the strength breathes between full and about two thirds by a smooth curve,
 * with no change of size or place; with Flashing reduced half that depth ...; with Flashing off it stands
 * steady at full strength ... The beat is read off the games clock, so that a stored ride draws the same
 * picture at the same step"; game-plan/GAME-PLAN-settings.md l.36: "`reduced` caps luminance pulses ...;
 * `off` removes all flashes and uses steady outlines").
 *
 * `tick` is the state's own (Clock.tick); nothing else of time is read, so one step gives one strength on
 * every machine, and a game that holds its clock (a hand, a chest, Pause) holds the beat. `flashing` is the
 * word the app tells (src/app/core.ts `flashing()`: reduced under Reduce Motion where the player's was on), one
 * of views.hitFlashMostPerS.order: the first down to `low`, the second down to `lowReduced`, any other word
 * and no word at all steady at full.
 * PICKS (the lead gives the ends and "a smooth curve"): the curve is one whole cosine over the beat, full at
 * the beat's first step, lowest at its middle; the beat is counted from the clock's nought, so every chevron
 * on the screen beats together and a lane told later joins the beat as it stands. To undo: another curve here.
 */
export function chevronStrength(tick: number, flashing: string | undefined): number {
  const FULL = 1; // a whole strength
  const HALF = 2; // a cosine runs from one to less one: half of that is the share of the depth
  const words = views.hitFlashMostPerS.order as readonly string[];
  const { beatS, low, lowReduced } = chevronPulse();
  const least = flashing === words[0] ? low : flashing === words[1] ? lowReduced : FULL;
  const beat = ticksOf(beatS);
  if (!(least < FULL) || !(beat > 1)) return FULL;
  const at = ((tick % beat) + beat) % beat;
  if (at === 0) return FULL;
  return FULL - ((FULL - least) * (FULL - cos((TAU * at) / beat))) / HALF;
}

/**
 * The chevrons of a list at a strength (the layout's own `opacity`, which the painter lays on a thing and all
 * it holds: src/ui/compose.ts): the chevron whole, the kit's picture or the stand-in alike; no box, no part
 * and no name is touched, and what is no chevron is given back as it was. At full strength the list is given
 * back as it was handed.
 */
export function chevronsBeating(chevrons: readonly LayoutElement[], strength: number): LayoutElement[] {
  if (!(strength < 1)) return [...chevrons];
  return chevrons.map((chevron) => (chevronSide(chevron) === undefined ? chevron : { ...chevron, opacity: (chevron.opacity ?? 1) * strength }));
}
