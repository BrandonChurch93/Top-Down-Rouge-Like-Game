// The painters of the marks on the ground (Q6): a danger mark of the four shapes the level lays (sector,
// capsule, circle, ring), the entry mark of a boss's call, the boss's ring with its faint ring of the
// warning, and the scene's own rings. All of it is code: no picture is drawn.
//
// A danger mark (GAME-PLAN-settings.md section 3): the card's shape grown by `mark_paint_outset_L`; the wash;
// the front, which tells the time by the hazard's own ticks (`item.t`, the share of the tell gone:
// ENEMIES-animation.md section 6, one clock for mark and body); the dark outer edge and the pale inner edge,
// painted inward from the grown outline. The order of painting is the plan's (l.137): wash, fill, surround,
// pale lines, dark edge, pale edge. A painter reads the item and the sink and nothing else: no clock, no
// chance, no state of its own.
import type { LaidBox, WorldItem, WorldSink } from '../../contracts/world';
import { paintBackdraftBloom } from '../backdraft-bloom';
import { paintCinderHusk } from '../cinder-husk';
import { venomNeedle } from './smash-la4';
import { formationStep } from '../formation-step';
import { paintRocRoll } from '../wastes-counter';
import { briarSnag } from './briar-snag';
import { CINDER_FALL } from './cinder-card';
import { cinderTell } from './cinder-burst';
import { cinderAsh, cinderFall } from './cinder-fall';
import { ettinChunk } from './ettin-chunk';
import { comingRidge, packedRidge, ridge } from './coming-ridge';
import { hartHusk } from './hart-solid';
import { BILE, bileFade, lingeringBile } from './lingering-bile';
import { trollBileTell } from './troll-bile';
import { shatterShards } from './shatter-shards';
import { hailTell } from './hail-tell';
import { splinterNotches } from './elite-la5';
import { attackCards, settingNumber, type AttackMarkShape } from '../../data/index';
import { hingeFront } from './strike-hinge';
import { ACCENT_TICKS, ARENA_TICKS, AURA, AURA_CHIME, AURA_HOWL, AURA_SUN, BOLT_ONE, BRACKET, CHEVRON, COMING, CUE, DIVE, SHOCK_TICKS, EDGE_FADE, FUSE, GLOW_STEPS, GOING, ENTRY_BROAD, FADE, GUST, NEUTRAL, PATCH, REDUCE_MOTION_BIT, SOLID, SPARK, SPENT, SPOT, STRIP, TRACK, TRAIL, trackGhost, trackSurroundL, chevronStep, coneShare, diskShare, diveDescentTicks, flashes, fuseCard, paintNumbers, ringShare, shockShare, sweepLiveOver, eliteRadiusL, type PaintNumbers, TOLL_SIGNS } from './numbers';
import { markFamilyOf } from '../../sim/contract/marks';
import { ELITE_CLASS, drawnLengthL, eliteRim } from '../bodies/plan';
import { RING_GATE } from '../floors/look';
import { healthHalfWideL } from './field';
import { boxFade } from './box-fade';
import { fadedLine, recorded, type Ground } from './edge-fade';
import { allOf, bandsOf, boxHole, cutParts, cutSink, cutting, equalSided, holeOf, keepOf, lessOf, right, sideLines, sidesOf, type Cutter } from './hole';
import type { MarkKind } from './seam';
import { laneChevrons, type ChevronAsk } from './chevrons';
import { laneTrack } from './track';
import { boltFront, boltShare, type BoltFront } from './bolt-one';
import { laneTeeth, teethAsk, type TeethAsk } from './teeth';
import { notchAsk, notchMarks } from './notch';
import { divePair, diveRoom, rimCaps, rimStroke, type DiveRoom } from './dive';
import { shockTicks, ticksRoom } from './shock';
import { tollDrop, tollReturnAt, tollRoom, tollSigns, type TollAsk } from './toll';
import { lordTell } from './lord-tells';
import { chainDelay, chainShare } from './tell-a6';
import { lordStrike } from './lord-strikes';
import { reave } from './reave';
import { spill } from './spill';
import { contact } from './contact';
import { firstLightTicks } from './first-light-ticks';
import { rimWarning } from './fairy-snare';
import { smash } from './smash';
import { liveBoxFront, liveCapsuleFront } from './live-box';
import { rush, shortPounce } from './rush';
import { eliteContact } from './elite';
import { jarlCore } from './jarl-core';
import { orbitTell } from './chain-orbit';
import { eliteCall, gateSeal } from './elite-calls';
import { hexerRoots } from './call-la2';
import { rankRaise as fairyRaise } from './rank-raise';
import { cadence } from './cadence';
import { hexCross } from './hex-cross';
import { standardLA4 } from './standard-la4';
import { liveBandFront } from './live-band';
import { anchorTell } from './tell-b1';
import { faultsTell } from './tell-f5';
import { glacierWarning } from './arena-warning';
import { clampAsk, laneClamp, type ClampAsk } from './clamp';
import { fissureAsk, laneFissure, type FissureAsk } from './fissure';
import { beamFront, beamHolds, beamPad, beamPart, beamStrike, sweepAsk, sweepFront, sweepPart, sweepStrike, type BeamPart, type SweepAsk, type SweepPart } from './sweep';
import { gust } from './gust';
import { grain, trail } from './trail';
import { wallsOf } from './wall-cut';
import { arcLine, arcOff, fill, gapNear, gapReach, gapTurn, holeGap, kite, laneFrame, share, squareAcross, squareBand, stroke, wedgeBuild, type Bands, type Card, type Lay } from './shapes';

const TURN = Math.PI * 2;
const HALF = Math.PI / 2;
const RAD = Math.PI / 180;
const FLAG_SET = 128;

function layer(sink: WorldSink, colour: number, alpha: number): Lay {
  return (shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, colour, alpha, p0, p1);
}

/**
 * The wash of a danger mark (GAME-PLAN-settings.md, "Marks that overlap": `mark_overlap_wash_cap`): laid
 * through the sink's `wash` where it has one, so that the one who shows the scene counts it and lays it on
 * no pixel where the cap's washes of marks laid earlier lie (kit/REQUESTS.md R28); through `add` where it has
 * none. A painter sees one mark and holds no cap itself.
 */
function washLayer(sink: WorldSink, colour: number, alpha: number): Lay {
  if (!sink.wash) return layer(sink, colour, alpha);
  return (shape, x, y, sx, sy, rot, p0, p1) => sink.wash!(shape, x, y, sx, sy, rot, colour, alpha, p0, p1);
}

/**
 * How a cone's own pieces are laid where the sink they are laid through cuts the cone's fill grown by `g`
 * (hole.ts, cutting, bandsOf: the three pieces cut as one), in a colour at a strength, `wash` as `washLayer`
 * lays; null where nothing cuts it: the fill is then laid as through a sink that cuts nothing (shapes.ts, fill).
 */
function cutBands(sink: WorldSink, card: Card, g: number, colour: number, alpha: number, wash: boolean): Bands | null {
  return card.kind === 'wedge' && cutting(sink, card.x, card.y, card.r + g) ? bandsOf(sink, colour, alpha, wash) : null;
}

/** The numbers of the paint for this picture: by the two settings the sink hands (kit/REQUESTS.md R30), or their starts. */
function numbersFor(sink: WorldSink): PaintNumbers {
  return paintNumbers(sink.highlightAttacks, sink.markPalette);
}

/** The widths of the paint in L at this picture: each holds its floor in points of the screen. */
export interface Widths { readonly dark: number; readonly pale: number; readonly surround: number; readonly point: number }

/**
 * `danger`: a mark that hurts (GAME-PLAN-settings.md l.44: `Highlight enemy attacks` "widens every danger
 * mark dark outer rim"); false for a neutral cue and the boss's ring, which the switch does not widen.
 * `pixelL`: the length of one device pixel in L (the sink's): the surround's floor is the plan's in device
 * pixels (l.144); absent or 0 (a list drawn for no screen), no such floor is held.
 */
export function widths(n: PaintNumbers, pointL: number | undefined, danger = true, pixelL?: number): Widths {
  const point = pointL && pointL > 0 ? pointL : 0;
  const pixel = pixelL && pixelL > 0 ? pixelL : 0;
  const plain = Math.max(n.darkL, n.darkPt * point);
  return {
    dark: plain + (danger && n.highlight ? n.highlightDarkPt * point : 0),
    pale: Math.max(plain * n.paleShare, n.palePt * point),
    surround: Math.max(n.surroundL, n.surroundPx * pixel),
    point,
  };
}

/**
 * The ends of a lane by the footprint its item names (`item.mark`, the kind of the rules' Hazard.mark).
 * The data says each footprint's shape in the plan's own word (src/data/attack-cards, `terms`): a `lane`
 * (Charge lane, Stampede lane: the approved FX6-3 and FX6-5), a `box` (Clamp box: "the fixed rectangle",
 * ENEMIES-behaviours.md l.319) and a `strip` (Fissure strip: "a fixed rectangular footprint", l.467) are
 * rectangles, so their ends are square; a `line` (Bolt line) is the manager's word of a swept shot's line,
 * "as wide as the disk, round at both ends, half a disk past the length and half a disk behind the origin"
 * (the lead's mail of Dec 3, 2026, 7:55 AM MT, BUILD-28 2d): the capsule itself.
 * PICK (those lines; the lead's rulings of 7:59 and 8:09 AM MT, mended by my mail of 8:27 AM MT): round
 * where the data's shape of the kind's term is `line`; square for every other kind, for an item that names
 * no footprint (every lane of main today), for `none` (types.ts l.653, "no mark at all") and for a word the
 * data has no term of. tests/world/marks/footprints.test.ts holds every card of the data against it.
 * A square-ended lane is painted as the card's rectangle grown by the outset as a true offset, its four
 * corners round (the manager's BUILD-36, Dec 3, 2026, 4:54 PM MT; shapes.ts, squareBand).
 */
export const ROUND_SHAPE: AttackMarkShape = 'line';
/** A kind in the plan's words: `boltLine` reads "bolt line". */
const wordsOf = (kind: string): string => kind.replace(/[A-Z]/g, (c) => ` ${c.toLowerCase()}`);
/** The data's shapes of a footprint's kind: those of the terms that hold the kind's words (`lane`: both lanes). */
export function shapesOf(kind: MarkKind | string): AttackMarkShape[] {
  const words = ` ${wordsOf(kind)} `;
  const shapes: AttackMarkShape[] = [];
  for (const t of attackCards.terms) if (` ${t.term.toLowerCase()} `.includes(words) && !shapes.includes(t.shape)) shapes.push(t.shape);
  return shapes;
}
/** True where a lane of that footprint has square ends. */
export function squareEnded(mark: string | undefined): boolean {
  return mark === undefined || !shapesOf(mark).includes(ROUND_SHAPE);
}

/**
 * A lane's card. A square-ended lane's row may say its rectangle whole (src/scenes/level/model.ts, a lane's
 * row: `size2` half the rectangle's length from flat end to flat end, `angle` the way of that length; 0 and 0
 * where the row says none, and on every row of a build that lays no rectangle): then the card is that
 * rectangle, which may be shorter than wide, its two ends in one place. A round-ended lane reads neither.
 */
function laneCard(it: WorldItem): Card {
  // The Warden's forks leave no dangerous trail. Move the wash and both
  // edge passes with the actual tine, including a tip shorter than its width.
  // A rim-shortened lunge grows from the lane start. Keep the full
  // chevrons during the tell, but don't light the far end ahead of contact.
  if (it.liveBox && (it.card === 'W1' || it.card === 'W6' || shortPounce(it))) {
    const { x, y, hx, hy, w } = it.liveBox;
    return { kind: 'lane', x, y, x2: x, y2: y, r: w, square: true, reach: Math.hypot(hx, hy), way: Math.atan2(hy, hx) };
  }
  // A Bolt line asked to wear its track by name (numbers.ts, TRACK) is a Bolt line: round at both ends.
  // So is a lane that names no footprint and carries the list of a bolt of several pieces (the contract's
  // WorldItem.boltPath, "The path of a bolt of several pieces"; rulings/LR490.md (12) 2: the Bolt's "ends
  // are round"; numbers.ts, BOLT_ONE, PICK 85 (a)): the rules lay a bent bolt's pieces with no word.
  const bolt = it.mark === TRACK_BY_NAME || (it.mark === undefined && BOLT_ONE.inGame && it.boltPath !== undefined);
  // A lord's printed bolt rectangle ends at its vertices. Ordinary bolt
  // capsules have no half-length and keep their rounded caps.
  const lordBox = it.lordMark && it.mark === 'boltLine' && it.size2 > 0;
  const lastGate = it.card === 'V4' && it.mark === 'lane' && it.size2 > 0;
  const square = lordBox || lastGate || hingeLine(it) || (paintNumbers().squareLanes && squareEnded(bolt ? TRACK.word : it.mark));
  const card = { kind: 'lane', x: it.x, y: it.y, x2: it.x2, y2: it.y2, r: it.size, square } as const;
  if (!square || !(it.size2 > 0)) return card;
  // The Archon's spearhead runs ahead of the planted foot. Like Last
  // Gate and Hinge Line, keep the locked stop but clear behind the box.
  const justiciarPoint = lordBox && it.card === 'R1';
  if ((lastGate || justiciarPoint || hingeLine(it)) && it.form === 'live' && it.liveBox && !it.seen) {
    const { x, y, hx, hy } = it.liveBox;
    const way = Math.atan2(hy, hx);
    const tip = Math.max(0, it.size2 - Math.hypot(it.x2 - it.x, it.y2 - it.y) / 2);
    return { ...card, x: x - hx, y: y - hy, reach: 0, way,
      x2: it.x2 + tip * Math.cos(way), y2: it.y2 + tip * Math.sin(way) };
  }
  return { ...card, reach: Math.max(0, it.size2 - Math.hypot(it.x2 - it.x, it.y2 - it.y) / 2), way: it.angle };
}

/**
 * The shapes a mark can have, each with its card: the scene's four (src/scenes/level/kinds.ts, HAZARD_SHAPES).
 * One table, so that the list of the looks this file has a case for (WARNING_CASES) is read from the cases
 * themselves and cannot part from them.
 */
const CARD_OF: Readonly<Record<string, (it: WorldItem) => Card>> = {
  circle: (it) => ({ kind: 'round', x: it.x, y: it.y, r: it.size, hole: 0 }),
  capsule: laneCard,
  sector: (it) => ({ kind: 'wedge', x: it.x, y: it.y, r: it.size, hole: it.size2, dir: it.angle, half: it.arc }),
  ring: (it) =>
    // A ring with an open gap (the scene gives the gap's bearing and half its arc): a wedge that faces away
    // from the gap, whose safe wedge is the gap. It shrinks and closes as every safe wedge does.
    it.kind === 'warning' && it.arc > 0
      ? { kind: 'wedge', x: it.x, y: it.y, r: it.size, hole: it.size2, dir: it.angle + Math.PI, half: Math.PI - it.arc, ring: true }
      : { kind: 'round', x: it.x, y: it.y, r: it.size, hole: it.size2 },
};

/** The look of an entry mark of a boss's call, on the row `warning` (src/contracts/world.ts, WorldItem.look; kit/REQUESTS.md R27). */
export const ENTRY_LOOK = 'entry';
/**
 * The look of the mark of a thing that will stand solid and hurts nobody, on the row `warning` (the scene's
 * kinds.ts, WARNING_SOLID; the lead's order of Dec 3, 2026, 11:02 AM MT). Its geometry is said in the item's
 * `shape`, one of the shapes above, with the fields a hazard's item has for it.
 */
export const SOLID_LOOK = 'solid';
/**
 * The look of the mark of a hazard with an effect that is not solid, on the row `warning` (the scene's
 * kinds.ts, WARNING_NEUTRAL; the lead's ruling of Dec 3, 2026, 11:34 AM MT: "no hazard with an effect is
 * painted as a danger mark ... you paint `neutral` with nothing of the danger family (no crimson, no fill,
 * no pulse of a danger)"; the fields agreed with the scene's builder by mail, 11:38 and 11:42 AM MT). Its
 * geometry is said in the item's `shape` as a solid's is, with the fields a hazard's item has for it.
 */
export const NEUTRAL_LOOK = 'neutral';
/** The looks whose item says its geometry in `shape` and not in the look's own word. */
const SHAPE_SAID: readonly string[] = [SOLID_LOOK, NEUTRAL_LOOK];
/**
 * The neutral families of a printed footprint, as the rules' contract words them from R71 on
 * (src/sim/contract/types.ts, NEUTRAL_MARK_KINDS; the item carries the word in `mark`, as it carries every
 * footprint's kind). Each is a form of the broken mark (brokenMark): a spark, an aura and a spot on a whole
 * circle, a bracket on a lane. tests/world/marks/looks.test.ts holds this list against the contract's.
 */
export const NEUTRAL_WORDS = ['spark', 'aura', 'aura.howl', 'aura.toll', 'aura.sun', 'aura.chime', 'spot', 'bracket'] as const;
export type NeutralWord = (typeof NEUTRAL_WORDS)[number];
/**
 * The auras that say which they are (MARKS 204; the keeper's row O1738; the contract builder's f3aa72e1 of
 * Dec 9, 2026, 10:35 PM MT, on agent/door-cover: "'aura.howl' = Pack Snarl, Alpha Dire Wolf (ENEMIES-elites.md
 * l.120); 'aura.toll' = Drowned Toll, Coven Mire-Witch (l.207); 'aura.sun' = Solar Standard, Sun-Priestess
 * (l.273); 'aura.chime' = Harmonic Cadence, Chime Caller (l.552). Plain 'aura' stays the Captain's (l.43) and
 * the War Banner's"; "Each says which aura it is and nothing of its look; no rule reads which"). Each is of the
 * aura's FAMILY (src/sim/contract/marks.ts, markFamilyOf) and is painted as a form of the aura (brokenMark;
 * numbers.ts, PICK 86). AHEAD OF THE CONTRACT on a head that holds no main with f3aa72e1: the words stand
 * here as plain words, and tests/world/marks/looks.test.ts holds them against the contract's list where it
 * has them and as words ahead of it where it has not.
 */
export const AURA_WORDS = ['aura.howl', 'aura.toll', 'aura.sun', 'aura.chime'] as const satisfies readonly NeutralWord[];
/** The word of the aura's family, the plain aura's own. */
const AURA_FAMILY: NeutralWord = 'aura';
/** Whether a form is of the aura's family: the plain aura, or one that says which it is. */
const isAura = (form: string): boolean => markFamilyOf(form) === AURA_FAMILY;
/** The forms of a broken mark: its footprint's plain rim in pieces, or one of the neutral families. */
type Form = 'plain' | NeutralWord;
/** The families that are a form of a whole circle alone. */
const CIRCLE_WORDS: readonly string[] = ['spark', 'aura', ...AURA_WORDS, 'spot'] satisfies readonly NeutralWord[];

/**
 * Every look of the row `warning` this file has a case for: the shapes of an event's mark, the entry mark, a
 * solid's mark and the mark of a hazard with another effect. tests/world/marks/looks.test.ts holds it
 * against the scene's own list (kinds.ts, WARNING_LOOKS) and is red where the two part.
 */
export const WARNING_CASES: readonly string[] = [...Object.keys(CARD_OF), ENTRY_LOOK, ...SHAPE_SAID];

/** The card of a look this file has a case for, or null. A solid's and a neutral's is the card of the shape it names. */
function known(it: WorldItem): Card | null {
  let shape: string | undefined;
  if (SHAPE_SAID.includes(it.look)) {
    shape = it.shape;
  } else {
    const dot = it.look.indexOf('.');
    shape = dot < 0 ? it.look : it.look.slice(0, dot);
  }
  const card = shape !== undefined && Object.hasOwn(CARD_OF, shape) ? CARD_OF[shape] : undefined;
  // A mark that hurts nobody has no gap of an event's ring (the scene's word, 11:38 AM MT: "No gap: angle
  // and arc as a ring's gap ride only on an event's ring"): its ring is the whole ring whatever `arc` holds.
  if (card && shape === 'ring' && SHAPE_SAID.includes(it.look)) return { kind: 'round', x: it.x, y: it.y, r: it.size, hole: it.size2 };
  return card ? card(it) : null;
}

/**
 * The card's shape of an item of the rows `hazard` and `warning`, by the first word of its look. It THROWS
 * on a look it has no case for: the test of tests/world/marks/marks.test.ts asks it of every look the scene's
 * own list names (src/scenes/level/table.ts, casesOf), and is red there, before a player meets the look.
 */
export function cardOf(it: WorldItem): Card {
  const card = known(it);
  if (!card) throw new Error(`The marks have no shape "${it.look}" (${it.kind} ${it.id}, look "${it.look}")`);
  return card;
}

const unknown = new Set<string>();
/** The looks a painter of this file was asked for and has no case for (`<kind> <look>`), in the order met. */
export function unknownLooks(): readonly string[] {
  return [...unknown];
}

/**
 * The card a painter lays: the look's own, and for a look this file has no case for the mark's plain shape,
 * a circle of the item's size at its place, painted as the danger mark it may be. A picture is never thrown
 * away for a look (the fault of main 7fcf9876: the lead's mail of Dec 3, 2026, 7:50 AM MT); the look is said
 * once on the console and kept in `unknownLooks()`.
 */
function cardFor(it: WorldItem): Card {
  const card = known(it);
  if (card) return card;
  const said = SHAPE_SAID.includes(it.look);
  const key = said ? `${it.kind} ${it.look} ${it.shape ?? ''}`.trimEnd() : `${it.kind} ${it.look}`;
  if (!unknown.has(key)) {
    unknown.add(key);
    console.warn(`The marks have no shape for the look "${it.look}"${said ? ` of the shape "${it.shape ?? ''}"` : ''} of the row ${it.kind}: a plain circle of the mark's size is drawn in its place.`);
  }
  return { kind: 'round', x: it.x, y: it.y, r: it.size, hole: 0 };
}

/**
 * The form a mark that hurts nobody is painted in. The word of its footprint decides where the footprint has
 * that form: `spark`, `aura` and `spot` on a whole circle, `bracket` on any shape (a lane wears the bracket,
 * another shape its rim in pieces). With no such word a thing that will stand solid wears the bracket (the
 * Sand Ridges, before their maker writes the word) and every other the plain rim. A circle's word on a
 * shape that is no whole circle is never thrown for: the look's own form is drawn and the word is said once.
 */
function formOf(it: WorldItem, card: Card): Form {
  const word = it.mark;
  if (word !== undefined && CIRCLE_WORDS.includes(word)) {
    if (card.kind === 'round' && !(card.hole > 0)) return word as NeutralWord;
    const key = `${it.kind} ${it.look} ${word} ${it.shape ?? ''}`.trimEnd();
    if (!unknown.has(key)) {
      unknown.add(key);
      console.warn(`The marks have no ${word} on the shape "${it.shape ?? ''}" (the row ${it.kind}, look "${it.look}"): the look's own broken rim is drawn in its place (src/world/marks/paint.ts, formOf).`);
    }
  }
  return word === 'bracket' || it.look === SOLID_LOOK ? 'bracket' : 'plain';
}

/**
 * HOW WIDE THE DARK EDGE LINE IS LAID, in L (tests/world/marks/line-join.test.ts; the lead, Dec 6, 2026,
 * 6:34 PM MT): the dark edge and, under the pale line, on to the pale line's middle, where the wash and the
 * core end too (paintDanger, `under`). The pale line is laid over it at full strength, so the mark looks as
 * it did; but a ring's inner side is kept in steps (shapes.ts, `share`) and a cut lays a line's round side
 * straight (hole.ts), and where the two lines only met, either left single pixels of bare floor between
 * them. PICK (no line of the plan says how the two lines meet; GAME-PLAN-settings.md l.137 orders them
 * "dark edge, pale edge"): to the middle, no new number. To undo: give `w.dark` here.
 */
export function darkWide(w: Widths): number {
  return w.dark + w.pale / 2;
}

/**
 * THE TWO EDGE LINES of every danger mark (GAME-PLAN-settings.md l.118: "a dark outer edge and a pale inner
 * edge painted inward"; l.137 orders them last, "dark edge, pale edge"): the dark one to the pale one's
 * middle (darkWide), the pale one over it, both at full strength. `accent`: the strike's first frame, the
 * dark edge laid pale where the player's flashing is on. The one place they are laid: the mark that hurts,
 * the lingering patch, the spent strike and the edges' listing above the weapons (edgesOf) all end in it,
 * so the lines of the last are the lines of the first.
 */
function edgeLines(card: Card, sink: WorldSink, n: PaintNumbers, w: Widths, accent: boolean, broken: DiveRoom | null = null): void {
  const dark = layer(sink, accent && flashes(sink.flashing) ? n.palette.bright : n.edge, 1);
  const pale = layer(sink, n.palette.bright, 1);
  if (broken && card.kind === 'round') {
    // A Flier's Dive (dive.ts): the two lines with the one break, and each end closed in the dark over both.
    rimStroke(dark, card, n.outsetL, darkWide(w), broken);
    rimStroke(pale, card, n.outsetL - w.dark, w.pale, broken, 0.5);
    rimCaps(layer(sink, n.edge, 1), card, n.outsetL, w.dark + w.pale, broken);
    return;
  }
  stroke(dark, card, n.outsetL, darkWide(w));
  stroke(pale, card, n.outsetL - w.dark, w.pale);
}

/**
 * A danger mark: the grown footprint, its wash, its front at the share `t` of the tell, its two edges.
 * `accent`: the strike's first frame (numbers.ts, the rim accent): the dark outer edge is laid pale.
 * `wayA`: a lane's tell wears travelling chevrons in place of the band, asked so (wayAOf; chevrons.ts).
 * `track`: a Bolt line's tell wears its track in place of the band, asked so (trackOf; track.ts).
 * `sweep`: a cone's tell wears a swept edge in place of the crescent, and its strike the fill of the part
 * its blade has crossed, asked so (sweepOf; sweep.ts).
 * `teeth`: a lane's tell wears teeth over its fill, asked so (teethOf; teeth.ts).
 * `dive`: a whole round mark's tell wears the Landing ring's one break and turning pair in place of the
 * disk's growing head, asked so (diveOf; dive.ts).
 * `ticks`: a ring's tell wears a Shockwave ring's ticks in place of its growing fill, asked so (ticksOf; shock.ts).
 * `fissure`: a lane's tell wears a Fissure's crack and its pale head in place of the band, asked so (fissureOf; fissure.ts).
 * `clamp`: a lane's tell wears a Clamp box's two closing seams in place of the band, asked so (clampOf; clamp.ts).
 * `bolt`: a piece of a bent bolt's tell wears its share of the one fill and of the one head line in place of
 * the band of its own, asked so (boltOf; bolt-one.ts, boltFront).
 * `toll`: a disk with a notch wears the two signs of The Toll Returns in place of its growing fill, and its
 * strike the dotted stripes over its fill, asked so (tollOf; toll.ts).
 */
export function paintDanger(card: Card, t: number, live: boolean, sink: WorldSink, accent = false, fuses: Fuses | null = null, wayA: WayA | null = null, track = false, sweep: Sweep | null = null, teeth: TeethAsk | null = null, notches = 0, dive: DiveAsk | null = null, ticks: TicksAsk | null = null, fissure: FissureAsk | null = null, clamp: ClampAsk | null = null, bolt: BoltFront | null = null, toll: TollAsk | null = null, it?: WorldItem): void {
  const n = numbersFor(sink);
  const w = widths(n, sink.pointL, true, sink.pixelL);
  // A share that is no number is the tell's first frame (found by the track's test: it gave every mark a wash
  // of no strength).
  const p = live ? 1 : t > 0 ? (t < 1 ? t : 1) : 0;
  // What is translucent ends under the middle of the pale edge, which is laid over it at full strength.
  const under = n.outsetL - w.dark - w.pale / 2;
  const wash = !live && it && chainDelay(it) > 0 ? chainShare(it, sink) : p;
  const strength = n.washFrom + n.washClimb * wash;
  // Thorn Courtesy leaves clear ground behind the moving bloom. Keep the
  // locked outline, but don't tint the full fan after the thorns pass.
  if (live && it?.lordMark && it.card === 'G1' && liveBandFront(it, card, sink, n, w)) {
    lordStrike(it, card, sink, n, w);
    edgeLines(card, sink, n, w, accent, null);
    return;
  }
  // Keep the locked outlines of inward fronts. Last Draught's funnels
  // have separate apexes and clocks: release each from its own live part.
  const closing = live && it?.lordMark && ((it.card === 'F6' && card.kind === 'wedge') ||
    (it.card === 'A7' && card.kind === 'wedge' && it.mark === 'cone.front') ||
    (it.card === 'A3' && card.kind === 'round' && it.mark === 'ring.front'));
  const back = closing ? it.part?.outer : undefined;
  const washCard = closing && back !== undefined && back > card.hole && back < card.r
    ? { ...card, r: back } : card;
  fill(washLayer(sink, n.palette.fill, strength), washCard, under, cutBands(sink, washCard, under, n.palette.fill, strength, true));
  if (!live && it?.card === 'Fairy-ring Raise, LA7 Ring-Weaver') fairyRaise(it, card, sink);
  if (!live && it?.card === 'Fairy Ring Snare, Armillary Countess' && card.kind === 'round' && card.hole > 0)
    rimWarning(sink, card.x, card.y, card.hole, card.r, p);
  if (!live && it?.form === 'tell' && it.mark === 'patch' &&
      (it.card === 'Acid Stampede, Bile-Belly Troll' || it.card === 'Belly Belch, Bile-Belly Troll') &&
      card.kind === 'round' && !card.hole) {
    trollBileTell(sink, card.x, card.y, card.r, it.flags & REDUCE_MOTION_BIT || !flashes(sink.flashing) ? .5 : p);
  }
  // A Flier's Dive (dive.ts): the turning pair in place of the disk's growing head; where the ring cannot
  // hold the form, the head as every disk without the word wears it.
  const turning = dive && !live && card.kind === 'round' ? diveRoom(card, n.outsetL, w) : null;
  if (turning && card.kind === 'round') divePair(card, dive!.turn, turning, layer(sink, n.edge, 1), layer(sink, n.palette.bright, 1), w.surround);
  else if (!live && it && (it.mark === 'mooring' || (it.mark === 'patch' && it.card === BILE)) &&
      card.kind === 'round' && !card.hole) {
    // Gas pockets and Lingering Bile close from the fixed rim. Keep
    // the advancing line above the bubbles even at the pool's centre.
    if (it.card === BILE) lingeringBile(it, sink);
    const progress = p < 1 && it.flags & REDUCE_MOTION_BIT ? chevronStep(p) : p;
    const outer = card.r + under;
    const inner = Math.max(w.pale + w.surround, outer * (1 - diskShare(progress)));
    sink.add('annulus', card.x, card.y, outer, outer, 0, n.palette.core, n.coreStrength, inner / outer);
    diskHead(card, inner + w.pale / 2, layer(sink, n.edge, 1), layer(sink, n.palette.bright, 1), w);
  }
  else if (live && it?.card === 'Cracked Step Plates' && card.kind === 'lane' && card.square) {
    magmaPatch(card, spentOf(it, sink), sink, n, w);
  }
  else if (live && it?.card === 'Resonant Chime-Staff, Chime Caller' && card.kind === 'wedge' && card.half < HALF) {
    // The veteran echo hits the entire former entrance at once. Its twin
    // crests travel over live floor; neither leaves a safe wake behind it.
    fill(layer(sink, n.palette.core, n.coreStrength), card, 0);
  }
  else if (!it || !(live
    ? liveBoxFront(it, card, sink, n, w) || liveCapsuleFront(it, card, sink, n, w) || liveBandFront(it, card, sink, n, w)
    : lordTell(it, card, sink, n, w))) {
    front(card, p, live, sink, n, w, under, wayA, track, sweep, teeth, ticks, fissure, clamp, bolt, toll);
  }
  // Fixed Angles ends at the wall. Keep a bearing inside the rider's
  // silhouette distance from the rim and retire it as the ray passes.
  if (it?.by === 'enemy_la8_arbiter_of_rays' && it.mark === 'boltLine' &&
      (it.form === 'tell' || it.form === 'live') && card.kind === 'lane') {
    const { len, turn } = laneFrame(card);
    const c = Math.cos(turn), s = Math.sin(turn);
    for (const inset of [1.55, .85]) {
      if (len < inset + .25) continue;
      for (const side of [-1, 1]) {
        const x = card.x2 - inset*c - side*.075*s, y = card.y2 - inset*s + side*.075*c;
        const a = turn - side*.65;
        sink.add('box', x, y, .34, .14, a, n.edge, 1);
        sink.add('box', x, y, .26, .075, a, n.palette.bright, 1);
      }
    }
    sink.add('disc', card.x2, card.y2, .12, .12, 0, n.edge, 1);
    sink.add('disc', card.x2, card.y2, .075, .075, 0, n.palette.bright, 1);
  }
  // The sled cut faces sideways even on a vertical run. Use its locked
  // lane for the FX6-2 pair over the sweep, as on Twin Avalanche.
  // Keep them off waiting cross lanes and the live hit.
  if (!live && card.kind === 'lane' && it?.rushLand &&
      (it.card === 'S1' || ((it.rushLand === 'LA4' || it.rushLand === 'LA6' || it.rushLand === 'LA7') && it.card === 'S4') ||
       (it.rushLand === 'LA1' && (it.card === 'B1' || it.card === 'B4')) ||
       (it.rushLand === 'LA5' && (it.card === 'B4' || it.card === 'R3')))) {
    laneChevrons(card, p, layer(sink, n.edge, 1), layer(sink, n.palette.bright, 1), n.outsetL, w,
      { train: false, filled: CHEVRON.filled, stepped: (it.flags & REDUCE_MOTION_BIT) !== 0 },
      layer(sink, n.palette.bright, CHEVRON.fillOf));
  }
  if (!live && it?.form === 'tell' && it.hexCrossL !== undefined && card.kind === 'lane') {
    // EN22's two faceted stones meet at the lock, not at the far ends of the bolts.
    const { len, turn } = laneFrame(card);
    const d = it.hexCrossL * (it.flags & REDUCE_MOTION_BIT ? 1 : p);
    if (d <= len) {
      const x = card.x + d * Math.cos(turn), y = card.y + d * Math.sin(turn);
      sink.add('diamond', x, y, 2.6 * card.r, 1.8 * card.r, turn, n.edge, 1);
      sink.add('diamond', x, y, 2 * card.r, 1.3 * card.r, turn, n.palette.bright, 1);
    }
  }
  if (!live && it?.form === 'tell' && it.card === 'Glacial Cleave, Frost Giant Jarl' && card.kind === 'lane') {
    const { len, turn } = laneFrame(card);
    splinterNotches(sink, card.x, card.y, turn, len, card.r, p);
  }
  if (!live && it?.form === 'tell' && it.card === 'Crystal Hail Fan, Blizzard Caller' && card.kind === 'lane') {
    const { len, turn, reach } = laneFrame(card);
    const head = laneHead(len, reach + under, p);
    hailTell(sink, card.x, card.y, turn, Math.min(len, head) - w.surround - w.pale,
      card.r + under - w.pale, n.palette);
  }
  if (!live && it?.lordMark && it.card === 'B1') anchorTell(it, card, sink, n, w);
  if (live && it?.lordMark) lordStrike(it, card, sink, n, w);
  if (live && it?.reaveLand) reave(it, card, sink, n);
  if (live && it && (it.swingLand || it.contactLand || it.crestLand)) contact(it, card, sink);
  if (live && it?.rushLand && card.kind === 'lane') rush(it, sink);
  if (live && it?.card) eliteContact(it, card, sink);
  if (!live && it?.form === 'tell' && it.card === 'Tri-Orb Barrage, Brimstone Warlock' &&
      it.look === 'circle.Graze' && card.kind === 'round' && !card.hole) {
    cinderTell(sink, card.x, card.y, card.r, it.flags & REDUCE_MOTION_BIT ? .5 : p);
  }
  if (!live && it?.form === 'tell' && it.card === 'Chain-Snare Orbit, Huntsman of the Glade' &&
      card.kind === 'round' && card.hole > 0) {
    orbitTell(sink, card.x, card.y, card.hole, card.r, it.flags & REDUCE_MOTION_BIT ? 0 : p);
  }
  if (live && it?.lordMark && it.card === 'F5') faultsTell(it, card, sink, n, w);
  if (live && it?.smashLand) smash(it, card, sink);
  if (fuses && card.kind === 'round') fuseMarks(card, fuses, sink, n, w);
  // A Sapper has one clock, not the Great Barrel's three burning cords.
  if (!live && it?.card === 'Lit Fuse, Sapper' && it.form === 'tell' && !it.mark && card.kind === 'round' && !card.hole) {
    const bead = Math.max(FUSE.beadMinL / 2, w.pale);
    const rim = bead + w.surround;
    const at = card.r + n.outsetL - Math.max(FUSE.insetL, w.dark + w.pale + rim);
    const a = TURN * (it.flags & REDUCE_MOTION_BIT ? chevronStep(p) : p) - HALF;
    const x = card.x + at*Math.cos(a), y = card.y + at*Math.sin(a);
    sink.add('disc', x, y, rim, rim, 0, n.edge, 1);
    sink.add('disc', x, y, bead, bead, 0, n.palette.bright, 1);
  }
  // Ice facets sit inside the two danger rims, never in the opening.
  // Count back from the fixed wall so each facet disappears in place
  // as its arrow passes, even when the two lanes differ in length.
  if (it?.glacierEdge && card.kind === 'lane') {
    const { len, turn } = laneFrame(card);
    const dx = Math.cos(turn), dy = Math.sin(turn);
    const inset = card.r + n.outsetL - w.dark - w.pale - .13;
    const side = it.glacierEdge * inset;
    for (let d = .62; inset > 0 && d < len - .35; d += 1.05) {
      const x = card.x2 - dx*d - dy*side, y = card.y2 - dy*d + dx*side;
      sink.add('diamond', x, y, .48, .23, turn, 0x101f36, 1);
      sink.add('diamond', x, y, .35, .13, turn, 0x93e6ff, 1);
    }
  }
  // Ten-Glob Wall: count the launch beat where the lanes have separated,
  // inside each track so the two empty slots stay clear through both spits.
  if (!live && it?.card === 'M4' && it.form === 'tell' && it.mark === 'boltLine' &&
      (it.strikeBeat === 1 || it.strikeBeat === 2) && card.kind === 'lane') {
    const { len, turn } = laneFrame(card);
    const width = Math.min(.09, card.r * .7);
    if (len > 8 * width) {
      for (let i = 0; i < it.strikeBeat; i++) {
        const d = Math.min(2.6, len * .58) + (i - (it.strikeBeat - 1) / 2) * width * 2.5;
        const x = card.x + d * Math.cos(turn), y = card.y + d * Math.sin(turn);
        sink.add('box', x, y, width * 1.8, card.r * 1.9, turn, n.edge, 1);
        sink.add('box', x, y, width, card.r * 1.4, turn, n.palette.bright, 1);
      }
    }
  }
  // The order notches (notch.ts): on the tell's rim, over its front and under its two edge lines.
  if (notches > 0 && !live) notchMarks(card, notches, layer(sink, n.edge, 1), layer(sink, n.palette.bright, 1), n.outsetL, w);
  edgeLines(card, sink, n, w, accent, turning);
}

/** The turning pair of a Flier's Dive at a moment: the share of its one turn that is run (0 to 1; 0 and 1 are home). */
export interface DiveAsk { readonly turn: number }

/** The ticks of a Shockwave ring at a moment: the share of their run outward that is run (0 to 1). */
export interface TicksAsk { readonly run: number }

/**
 * THE TICKS OF A SHOCKWAVE RING, WAY A (numbers.ts, SHOCK_TICKS, PICK 78; shock.ts): what the tell of a mark
 * wears whose item says the word; null for every other item and in the strike. Whether the mark can hold
 * them is the front's to say (shock.ts, ticksRoom: a lane, a cone and a ring too small wear what they wear
 * without the word). THE RUN: evenly with the item's own share of the tell, at the rim at release. Reduce
 * Motion: the run's share at the last of the data's three steps the tell has reached (chevronStep), and its
 * end at release. Never a throw.
 */
function ticksOf(it: WorldItem): TicksAsk | null {
  if (it.mark !== SHOCK_TICKS.word || it.form === 'live') return null;
  const t = it.t > 0 ? (it.t < 1 ? it.t : 1) : 0;
  return { run: t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t };
}

/**
 * THE TWO SIGNS OF THE TOLL RETURNS (numbers.ts, TOLL_SIGNS, PICK 88; toll.ts): what a row of kind hazard
 * wears that says the card (WorldItem.card; the lead's ruling of Dec 9, 2026, 11:53 PM MT: "read by the
 * marks card (Hazard.card), not by a new key"); null for every other row. Whether the mark can hold them is
 * the front's to say (toll.ts, tollRoom). THE ONE STRIPE'S RUN: evenly with the row's own share of the
 * tell, at its stop at release; none (null) once the strike has begun: in the strike, and in the harmless
 * drop between the two beats, where the row says a tell again past the tick it went live on (`liveAt`, by
 * the picture's moment). With no clock a tell wears the stripe. Reduce Motion: the run's share at the last
 * of the data's three steps the tell has reached (chevronStep). Never a throw.
 */
function tollOf(it: WorldItem, sink: WorldSink): TollAsk | null {
  if (it.kind !== 'hazard' || it.card !== TOLL_SIGNS.card) return null;
  const { liveAt } = it;
  if (it.form === 'live') return { run: null };
  if (liveAt !== undefined && sink.now !== undefined && sink.now >= liveAt) return tollDrop(it, sink.now - liveAt);
  const t = it.t > 0 ? (it.t < 1 ? it.t : 1) : 0;
  return { run: t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t };
}

/**
 * THE LANDING RING OF A FLIER'S DIVE (numbers.ts, DIVE, PICK 77; dive.ts): what the tell of a whole round
 * mark wears whose item says the word; null for every other item, in the strike, and on a ring that cannot
 * hold the form (then the mark wears what it wears without the word, in all three of its listings).
 * THE TURN: one whole turn over the TELL, home "as the dive starts" (ENEMIES-behaviours.md l.50): with the
 * rules' tick the mark goes live on and the picture's moment, the pair is home the card's harmless descent
 * (diveDescentTicks) before that tick and stands home through it; the tell's whole time is reckoned from
 * the item's own share (the scene's: the time run over the time from the tell's first tick to `liveAt`).
 * With no clock, or no descent in the data: the item's own share. Reduce Motion: the turn's share at the
 * last of the data's three steps it has reached (chevronStep), home once it is whole. Never a throw.
 */
function diveOf(it: WorldItem, card: Card, sink: WorldSink): { ask: DiveAsk; room: DiveRoom } | null {
  if (it.mark !== DIVE.word || it.form === 'live' || card.kind !== 'round') return null;
  const n = numbersFor(sink);
  const room = diveRoom(card, n.outsetL, widths(n, sink.pointL, true, sink.pixelL));
  if (!room) return null;
  const t = it.t > 0 ? (it.t < 1 ? it.t : 1) : 0;
  let turn = t;
  const down = diveDescentTicks();
  const { liveAt } = it;
  if (down > 0 && liveAt !== undefined && Number.isFinite(liveAt) && sink.now !== undefined) {
    const left = liveAt - sink.now;
    // The tell's whole time with the descent, by the share that is run and the time that is left.
    const whole = t < 1 ? left / (1 - t) : 0;
    turn = left > down && whole > down ? (t * whole) / (whole - down) : 1;
  }
  if (!(turn < 1)) turn = 1;
  else if ((it.flags & REDUCE_MOTION_BIT) !== 0) turn = chevronStep(turn);
  return { ask: { turn }, room };
}

/**
 * A SPENT STRIKE (numbers.ts, SPENT; src/contracts/world.ts, WorldItem.seen; the lead's ruling of Dec 6,
 * 2026, 5:56 PM MT): the mark of a hazard that is seen and hurts no more. The mark's own card, whole and
 * still: its two edge lines as `paintDanger` lays them, and nothing inside them. No wash, no front, no fill,
 * no fuse, no shadow, no notch, no accent: nothing in it hurts now, and nothing in it moves.
 */
export function paintSpent(card: Card, sink: WorldSink): void {
  const n = numbersFor(sink);
  const w = widths(n, sink.pointL, true, sink.pixelL);
  edgeLines(card, sink, n, w, false);
}

/**
 * Whether an item is painted spent: its word is the contract's (WorldItem.seen); any other is no word.
 * The turn is hard: the item of one tick is the strike that hurts, the item of the next the shell, and
 * nothing is laid between the two (the lead's look of MARKS 84, Dec 6, 2026, 9:50 PM MT).
 */
function spentAsked(it: WorldItem): boolean {
  return it.seen === SPENT.word;
}

/** The fuse marks of a tell: how many the card counts, and how many of them are left to burn (0 to `count`, a share of one among them). */
export interface Fuses { readonly count: number; readonly left: number }

/**
 * THE FUSE MARKS on a round mark's rim (card Bo4, game-plan/ENEMIES-bosses.md l.409: "three fuse marks on
 * its rim burn down one after another, 0.8 s each, so the rider can count"; numbers.ts, FUSE, PICK 39 to 46,
 * and the lead's four mends of Dec 5, 2026, 5:11 AM MT). One arc inside the rim parted into `count` equal
 * marks with bare rim between them, the first gap about 12 o'clock. A mark that stands is a CORD: a pale
 * line twice the rim's pale line broad, slanted dark stitches across it, in a dark surround that is whole
 * along it and round at its two ends. Where it is burnt it leaves its ASH: a line a third as broad at half
 * strength, laid once (pieces of a circle end to end and a half disc at its end, no part over another). Where it
 * burns: a pale BEAD in its dark surround, and behind it, over the ash, a short pale flare that tapers to
 * a point. The last mark clockwise burns first, each from its far end back to its near end.
 * Laid after the front and before the two edges, as the plan orders a mark's paint (GAME-PLAN-settings.md
 * l.137: "wash, fill, surround, pale lines, dark edge, pale edge"): the ash first, then every dark part
 * of the cords, their pale, their stitches, and the bead with its flare last.
 */
function fuseMarks(card: Extract<Card, { kind: 'round' }>, fuses: Fuses, sink: WorldSink, n: PaintNumbers, w: Widths, beadOnly = false): void {
  const { count } = fuses;
  const cord = w.pale * FUSE.cordOfPale;
  const all = cord + w.surround * 2;
  const bead = Math.max(FUSE.beadMinL, cord * FUSE.beadOfCord) / 2;
  // The line's middle: the set length inside the painted outline, and no nearer than keeps the bead and its
  // surround clear of the pale edge.
  const at = card.r + n.outsetL - Math.max(FUSE.insetL, w.dark + w.pale + w.surround + bead);
  const each = TURN / count;
  const span = each - FUSE.gapDeg * RAD;
  // A mark runs from the middle of its near cap to the middle of its far cap: the caps' tips are its ends.
  const capA = all / 2 / at;
  const run = span - capA * 2;
  // A ring too small to hold marks longer than a bead wears none.
  if (!(count > 0) || !(at > bead + w.surround) || !(run * at > bead * 2)) return;
  const dark = layer(sink, n.edge, 1);
  const pale = layer(sink, n.palette.bright, 1);
  const faint = layer(sink, n.edge, FUSE.ashStrength);
  const left = fuses.left > 0 ? (fuses.left < count ? fuses.left : count) : 0;
  const from = (k: number): number => -HALF + each * k + (each - span) / 2 + capA;
  /** The share of the mark `k` that is not yet burnt. */
  const stands = (k: number): number => (left - k > 0 ? (left - k < 1 ? left - k : 1) : 0);
  const px = (a: number): number => card.x + Math.cos(a) * at;
  const py = (a: number): number => card.y + Math.sin(a) * at;
  /**
   * The marks' line of the breadth `b`, so long an angle (`len`) from the angle `a` on, clockwise (`way` 1)
   * or back against the clock (-1): pieces of the circle, true to it, none over another. A piece is asked
   * of the scene with its own two numbers and the scene keeps a shape for every such pair (view.ts,
   * `dynamicShape`), so a line that grows shorter every frame must not ask a new one each time: the pieces
   * are the mark's run halved again and again (numbers.ts, FUSE.halvings), the same few at every moment.
   * What they leave is shorter than the least of them and lies at the line's far end from `a`: under the bead.
   */
  const pieces = (lay: Lay, a: number, len: number, way: 1 | -1, b: number): void => {
    let gone = 0;
    for (let j = 0, size = run; j <= FUSE.halvings; j++, size /= 2) {
      if (len - gone < size) continue;
      lay('sector', card.x, card.y, at + b / 2, at + b / 2, a + way * (gone + size / 2), size / 2, (at - b / 2) / (at + b / 2));
      gone += size;
    }
  };
  // The ash: where a mark is burnt, from its burning end (under the bead) or its near cap to its far cap.
  const ash = all * FUSE.ashOfCord;
  const cords = beadOnly ? 0 : count;
  if (ash > 0 && !beadOnly) {
    // The ash lies where the cord stood, tip to tip (the fuse's finding C5, MARKS 203): beyond the middle of
    // the cord's cap it runs on to where the cap's tip was, less its own round end, so that the bare rim
    // between two burnt marks is the gap between two standing ones. One short piece, the same at every moment.
    const on = (all - ash) / 2 / at;
    const inner = (at - ash / 2) / (at + ash / 2);
    for (let k = 0; k < count; k++) {
      const s = stands(k);
      if (s >= 1) continue;
      const a0 = from(k);
      const a1 = from(k) + run;
      pieces(faint, a1, run * (1 - s), -1, ash);
      if (on > 0) faint('sector', card.x, card.y, at + ash / 2, at + ash / 2, a1 + on / 2, on / 2, inner);
      faint('sector', px(a1 + on), py(a1 + on), ash / 2, ash / 2, a1 + on + HALF, HALF, 0);
      // A mark burnt out: its ash is round at its near end too.
      if (!(s > 0)) {
        if (on > 0) faint('sector', card.x, card.y, at + ash / 2, at + ash / 2, a0 - on / 2, on / 2, inner);
        faint('sector', px(a0 - on), py(a0 - on), ash / 2, ash / 2, a0 - on - HALF, HALF, 0);
      }
    }
  }
  // The cords' dark: the surround whole along each, round at its ends.
  for (let k = 0; k < cords; k++) {
    const s = stands(k);
    if (!(s > 0)) continue;
    pieces(dark, from(k), run * s, 1, all);
    dark('disc', px(from(k)), py(from(k)), all / 2, all / 2, 0);
    if (s >= 1) dark('disc', px(from(k) + run), py(from(k) + run), all / 2, all / 2, 0);
  }
  // Their pale, and the stitches across it: counted from the near end, so none moves while the mark burns.
  const slant = FUSE.stitchDeg * RAD;
  const step = cord * FUSE.stitchStep;
  const stitch = cord * FUSE.stitchOfCord;
  const long = Math.sin(slant) > 0 ? (cord + w.surround) / Math.sin(slant) : 0;
  // How far a stitch reaches along the cord from its own middle: a whole mark's last one ends before the cap.
  const reach = (long * Math.abs(Math.cos(slant)) + stitch * Math.sin(slant)) / 2;
  for (let k = 0; k < cords; k++) {
    const s = stands(k);
    if (!(s > 0)) continue;
    pieces(pale, from(k), run * s, 1, cord);
    pale('disc', px(from(k)), py(from(k)), cord / 2, cord / 2, 0);
    if (s >= 1) pale('disc', px(from(k) + run), py(from(k) + run), cord / 2, cord / 2, 0);
    if (!(step > 0) || !(stitch > 0) || !(long > 0)) continue;
    const upTo = s >= 1 ? run * at - reach : run * s * at;
    for (let d = Math.max(step / 2, reach); d <= upTo; d += step) {
      const a = from(k) + d / at;
      dark('box', px(a), py(a), long, stitch, a + HALF + slant);
    }
  }
  // The bead where a mark burns, and its flare behind it: over the ash, no farther than the mark's far cap.
  for (let k = 0; k < count; k++) {
    const s = stands(k);
    if (!(s > 0) || !(s < 1)) continue;
    const a = from(k) + run * s;
    const tail = Math.min(bead * 2 * FUSE.flareOfBead, run * (1 - s) * at + all / 2);
    // The flare: discs that grow smaller the farther from the bead, each a quarter of the cord on from the last.
    const pieces = Math.max(1, Math.ceil((tail * 4) / cord));
    const flare: [number, number][] = [];
    for (let i = 1; i <= pieces; i++) {
      const r = (cord / 2) * (1 - i / (pieces + 1));
      const d = (tail * i) / pieces - r;
      if (d > 0 && r > 0) flare.push([a + d / at, r]);
    }
    dark('disc', px(a), py(a), bead + w.surround, bead + w.surround, 0);
    for (const [b, r] of flare) dark('disc', px(b), py(b), r + w.surround, r + w.surround, 0);
    for (const [b, r] of flare) pale('disc', px(b), py(b), r, r, 0);
    pale('disc', px(a), py(a), bead, bead, 0);
  }
}

/**
 * The fuse marks an item wears: those of the card, on the tell of a whole round mark with the word of the
 * fuse (numbers.ts, FUSE.word); null for every other item and where the data names no such card. How many
 * are left is counted back from the tick the mark goes live on (PICK 41); with no clock, the tell's own
 * share parted evenly among them. Never a throw.
 */
function fusesOf(it: WorldItem, card: Card, sink: WorldSink): Fuses | null {
  if (it.mark !== FUSE.word || it.form === 'live' || card.kind !== 'round' || card.hole > 0) return null;
  const of = fuseCard();
  if (!of) return null;
  const { liveAt } = it;
  let left: number;
  if (liveAt !== undefined && Number.isFinite(liveAt) && sink.now !== undefined) left = (liveAt - sink.now) / of.ticks;
  else left = of.count * (1 - (it.t > 0 ? (it.t < 1 ? it.t : 1) : 0));
  return { count: of.count, left: left > 0 ? left : 0 };
}

/**
 * THE STRIPED LINGERING PATCH (FX8-4): a round mark that stays and hurts while it stays (caltrops, pools,
 * clouds: game-plan/ENEMIES-bosses.md l.158, l.338 "stay as sharp ground for 3.0 s, drawn as a striped mark").
 * ENEMIES-behaviours.md l.55: "the separate pale rim arc drains; the outline and stripes hold ... Keep every
 * harmful stripe and fixed rim to the last harmful frame ... The draining arc is not a shrinking hit area."
 * The grown footprint and its wash at the strike's strength; stripes of `Core stroke` with plain gaps and
 * never a whole fill; one pale arc in its dark surround, a set length inside the painted outline, whole when
 * the patch is laid and drained from its far end back to 12 o'clock as the live time is spent (the fixture
 * of research/round6/tools/mark_paint.py, l.325 to l.329; numbers.ts, PATCH); the two edges of every danger
 * mark. The order is the plan's (GAME-PLAN-settings.md l.137): wash, fill, surround, pale lines, dark edge,
 * pale edge.
 * `spent`: the share of the live time gone, 0 to 1. `tol`: how far a stripe's round end may lie off its
 * circle, in L. `accent`: the strike's first frame, as `paintDanger` has it.
 * Each stripe is one box between the places where its farther side meets the rim, and at each end a
 * triangle with a right corner out to where its nearer side meets it, with the piece between that
 * triangle and the rim's arc (`segment`): the pieces lie side by side and none over another (a translucent
 * piece laid twice is darker). The stripes end under the pale edge, `tol` to either side of its middle,
 * as every translucent part of a mark ends under it.
 */
export function paintPatch(card: Extract<Card, { kind: 'round' }>, spent: number, sink: WorldSink, accent = false, tol = 0, about: { readonly x: number; readonly y: number } | null = null): void {
  const n = numbersFor(sink);
  const w = widths(n, sink.pointL, true, sink.pixelL);
  const under = n.outsetL - w.dark - w.pale / 2;
  fill(washLayer(sink, n.palette.fill, n.washFrom + n.washClimb), card, under);
  // The stripes: lines of one lattice of the ground (numbers.ts, PICK 35), `d` a stripe's place across them
  // from the patch's middle.
  const run = Math.hypot(PATCH.runX, PATCH.runY);
  const ux = PATCH.runX / run;
  const uy = PATCH.runY / run;
  const pitch = (PATCH.stepL * Math.abs(PATCH.runY)) / run;
  const wide = Math.min(Math.max(n.darkL, n.darkPt * w.point) * PATCH.lineOfDark, pitch / 2);
  const rim = card.r + under + tol;
  if (rim > 0 && pitch > 0 && wide > 0) {
    const core = layer(sink, n.palette.core, n.stripeStrength);
    const rot = Math.atan2(uy, ux);
    const mid = card.x * -uy + card.y * ux;
    const first = Math.ceil((mid - rim - wide / 2) / pitch - 0.5);
    const last = Math.floor((mid + rim + wide / 2) / pitch - 0.5);
    // A place of the patch by its length along the stripes and across them, from the patch's middle.
    const px = (along: number, across: number): number => card.x + ux * along - uy * across;
    const py = (along: number, across: number): number => card.y + uy * along + ux * across;
    for (let k = first; k <= last; k++) {
      const d = (k + 0.5) * pitch - mid;
      // The stripe's two sides: the one nearer the patch's middle and the one farther from it.
      const [near, far] = Math.abs(d - wide / 2) <= Math.abs(d + wide / 2) ? [d - wide / 2, d + wide / 2] : [d + wide / 2, d - wide / 2];
      if (!(Math.abs(near) < rim)) continue;
      const reach = Math.sqrt(rim * rim - near * near);
      if (!(Math.abs(far) < rim)) {
        // Only its nearer side lies in the patch: the piece between that side and the rim.
        segment(core, card.x, card.y, rim, px(-reach, near), py(-reach, near), px(reach, near), py(reach, near), tol * 2);
        continue;
      }
      const inner = Math.sqrt(rim * rim - far * far);
      core('box', px(0, d), py(0, d), inner * 2, wide, rot);
      for (const end of [-1, 1] as const) {
        const ax = px(inner * end, far);
        const ay = py(inner * end, far);
        const bx = px(reach * end, near);
        const by = py(reach * end, near);
        right(core, px(inner * end, near), py(inner * end, near), ax, ay, bx, by, 0);
        segment(core, card.x, card.y, rim, ax, ay, bx, by, tol * 2);
      }
    }
  }
  // The draining arc: its pale line's outer side a set length inside the painted outline, clear of the edges.
  const left = 1 - (spent > 0 ? (spent < 1 ? spent : 1) : 0);
  const line = w.pale;
  const at = card.r + n.outsetL - Math.max(PATCH.arcInsetL, w.dark + w.pale + w.surround) - line / 2;
  if (left > 0 && at > 0 && about) {
    // A patch of a cast: its line stands where the hand of a clock about the cast's middle has not yet
    // come, from 12 o'clock clockwise; the sink it is laid through keeps this patch's share of the field.
    const cap = w.surround / at;
    const runs = left < 1 ? wipeRuns(card.x, card.y, at, about.x, about.y, TURN * left) : [[-HALF, -HALF + TURN, 0] as const];
    for (const [from, to, capped] of runs) arcLine(layer(sink, n.edge, 1), card.x, card.y, at, from - cap * capped, to + cap * capped, line + w.surround * 2);
    for (const [from, to] of runs) arcLine(layer(sink, n.palette.bright, 1), card.x, card.y, at, from, to, line);
  } else if (left > 0 && at > 0) {
    // From 12 o'clock clockwise on the screen (y down). The surround runs round the line's two ends.
    const from = -HALF;
    const to = from + TURN * left;
    const cap = left < 1 ? w.surround / at : 0;
    arcLine(layer(sink, n.edge, 1), card.x, card.y, at, from - cap, to + cap, line + w.surround * 2);
    arcLine(layer(sink, n.palette.bright, 1), card.x, card.y, at, from, to, line);
  }
  edgeLines(card, sink, n, w, accent);
}

// The rush has ended, but its full rectangle still burns. Clip the patch
// stripes in lane coordinates; only the thin timer along the lip retreats.
function magmaPatch(card: Extract<Card, { kind: 'lane' }>, spent: number, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  const { len, turn, reach } = laneFrame(card);
  const length = len + 2 * reach, r = card.r;
  const c = Math.cos(turn), s = Math.sin(turn);
  const run = Math.hypot(PATCH.runX, PATCH.runY);
  const dx = PATCH.runX / run, dy = -PATCH.runY / run;
  const wide = Math.min(Math.max(n.darkL, n.darkPt * w.point) * PATCH.lineOfDark, PATCH.stepL * dy / 2);
  const half = (r - wide * dx / 2) / dy;
  const angle = turn - Math.atan2(dy, dx);
  for (let mid = -half * dx; mid < length + half * dx; mid += PATCH.stepL) {
    const a = Math.max(-half, (wide * dy / 2 - mid) / dx);
    const b = Math.min(half, (length - wide * dy / 2 - mid) / dx);
    if (b <= a) continue;
    const centre = (a + b) / 2;
    const x = mid - reach + dx * centre, y = -dy * centre;
    sink.add('box', card.x + c*x - s*y, card.y + s*x + c*y, b-a, wide, angle, n.palette.core, n.stripeStrength);
  }
  const left = (length - 2 * PATCH.arcInsetL) * (1 - spent);
  if (left <= 0) return;
  const x = left / 2 + PATCH.arcInsetL - reach, y = PATCH.arcInsetL - r;
  const px = card.x + c*x - s*y, py = card.y + s*x + c*y;
  sink.add('box', px, py, left, w.pale + 2*w.surround, turn, n.edge, 1);
  sink.add('box', px, py, left, w.pale, turn, n.palette.bright, 1);
}

// A piece between a chord and its arc is parted no deeper than this (each step leaves a quarter of the height).
const SEGMENT_DEEP = 4;

/**
 * The piece of a disc between a chord (from a to b, both on the circle about x, y of the radius r) and its
 * arc, where it is the lesser piece: a triangle with two equal sides, its point on the arc's middle, and
 * the two pieces left beside it in the same way, until what is left stands no higher than `off` over its
 * chord. What is left is not laid: it lies within `off` of the circle.
 */
function segment(lay: Lay, x: number, y: number, r: number, ax: number, ay: number, bx: number, by: number, off: number, deep = 0): void {
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  const from = Math.hypot(mx - x, my - y);
  if (!(from > 0) || !(r - from > off) || deep >= SEGMENT_DEEP) return;
  const px = x + ((mx - x) / from) * r;
  const py = y + ((my - y) / from) * r;
  equalSided(lay, px, py, ax, ay, bx, by);
  segment(lay, x, y, r, ax, ay, px, py, off, deep + 1);
  segment(lay, x, y, r, px, py, bx, by, off, deep + 1);
}

// The places of a circle a wipe is asked at, and the halvings that find where it ends between two of them.
const WIPE_PLACES = 720;
const WIPE_HALVINGS = 24;

/**
 * The pieces of the circle about x, y of the radius `r` that a clock's hand about mx, my has not yet come
 * to: the places whose bearing about that middle, from 12 o'clock clockwise on the screen (y down), is less
 * than `upTo`. Each as its two ways on the circle (growing clockwise, the first from -HALF on) and 1: both
 * its ends are ends of the line (the surround runs round them). None where no place of the circle is left.
 */
function wipeRuns(x: number, y: number, r: number, mx: number, my: number, upTo: number): (readonly [number, number, number])[] {
  const left = (a: number): boolean => {
    const b = Math.atan2(x + Math.cos(a) * r - mx, -(y + Math.sin(a) * r - my));
    return (b < 0 ? b + TURN : b) < upTo;
  };
  /** Between a place that is left and one that is not: the way where the line ends. */
  const end = (yes: number, no: number): number => {
    for (let i = 0; i < WIPE_HALVINGS; i++) {
      const mid = (yes + no) / 2;
      if (left(mid)) yes = mid; else no = mid;
    }
    return yes;
  };
  const step = TURN / WIPE_PLACES;
  const at = (k: number): number => -HALF + k * step;
  let first = -1;
  for (let k = 0; k < WIPE_PLACES && first < 0; k++) if (!left(at(k))) first = k;
  // Every place asked is left: the whole circle (a hand that has not started, or a middle far off).
  if (first < 0) return [[-HALF, -HALF + TURN, 0]];
  const runs: (readonly [number, number, number])[] = [];
  let from = Number.NaN;
  for (let i = 1; i <= WIPE_PLACES; i++) {
    const k = first + i;
    const now = left(at(k));
    const was = left(at(k - 1));
    if (now && !was) from = end(at(k), at(k - 1));
    else if (!now && was) runs.push([from, end(at(k - 1), at(k)), 1]);
  }
  return runs;
}

/** A disc of a cast: a patch's card, not grown. */
interface Disc { readonly x: number; readonly y: number; readonly r: number }
// Two discs are one where their middles and radii differ by less than this, in L.
const ONE_DISC = 1e-6;

/**
 * THE CAST OF A PATCH (the lead's ruling of Dec 5, 2026, 4:22 AM MT: "ONE outline about the union of the
 * cast's discs, the wash laid ONCE over the union (an overlap no darker than the rest) ... The scene hands
 * each patch the discs of its cast"; the field as the scene's builder said yes to it, 4:27 AM MT: `cast`,
 * the card's discs of every live patch of the item's group, its own among them, the same list on each).
 * The contract's item does not carry the word yet (src/contracts/world.ts is the contract's builder's), so
 * it is read here as a thing that may not be there, and nothing of it is kept.
 * Null where there is none of two discs or more, where a disc of it is no disc, or where the patch's own
 * is not among them: the patch is then painted alone, as before.
 */
function castOf(it: WorldItem, card: Extract<Card, { kind: 'round' }>): { discs: Disc[]; own: number } | null {
  const said: unknown = it.cast;
  if (!Array.isArray(said) || said.length < 2) return null;
  const discs: Disc[] = [];
  let own = -1;
  for (const d of said as unknown[]) {
    if (typeof d !== 'object' || d === null) return null;
    const { x, y, r } = d as { x?: unknown; y?: unknown; r?: unknown };
    if (typeof x !== 'number' || typeof y !== 'number' || typeof r !== 'number' || !Number.isFinite(x) || !Number.isFinite(y) || !(r > 0) || !Number.isFinite(r)) return null;
    if (own < 0 && Math.abs(x - card.x) < ONE_DISC && Math.abs(y - card.y) < ONE_DISC && Math.abs(r - card.r) < ONE_DISC) own = discs.length;
    discs.push({ x, y, r });
  }
  return own < 0 ? null : { discs, own };
}

/**
 * A patch's share of its cast's field, as what cuts the rest of it away. PICK 37 (the lead's ruling of Dec
 * 5, 2026, 4:22 AM MT says what is seen, "ONE outline about the union", not how four items lay it; card M3,
 * game-plan/ENEMIES-bosses.md l.336, four rings "1.4 L apart"): each item lays a share. To undo: `shareOf`
 * answers no cut and each patch is painted whole. The field is the union of the
 * painted discs; it is parted among them by the straight lines on which two painted outlines cross (a
 * place is the disc's whose painted outline it lies deepest in, by the square of the length), so the
 * shares touch, none lies over another, and together they are the union: what each patch lays inside its
 * share is laid once, and the two edges that are left are the union's outline. A straight cut is true.
 * `grown`: how far a disc is painted beyond its card. Null: the whole patch lies in another's share.
 */
function shareOf(cast: { discs: readonly Disc[]; own: number }, grown: number): Cutter[] | null {
  const me = cast.discs[cast.own]!;
  const mine = me.r + grown;
  const out: Cutter[] = [];
  for (let j = 0; j < cast.discs.length; j++) {
    if (j === cast.own) continue;
    const d = cast.discs[j]!;
    const theirs = d.r + grown;
    const dx = d.x - me.x;
    const dy = d.y - me.y;
    const apart = Math.hypot(dx, dy);
    if (apart < ONE_DISC) {
      // One middle: the greater has it all; of two that are one disc, the first of the list.
      if (theirs > mine + ONE_DISC || (Math.abs(theirs - mine) <= ONE_DISC && j < cast.own)) return null;
      continue;
    }
    // Their painted outlines do not meet: nothing of this patch is the other's.
    if (apart >= mine + theirs) continue;
    // The other's: where 2 p.d is more than this (the line through the two places the outlines cross).
    const k = d.x * d.x + d.y * d.y - me.x * me.x - me.y * me.y - theirs * theirs + mine * mine;
    out.push(lessOf([[-dx, -dy, -k / 2]]));
  }
  return out;
}

/**
 * The middle of a cast, about which its one arc drains. PICK 38 (the same ruling: "ONE arc for the cast,
 * along the union's outline inside it"; it names no middle and no way of draining; the fixture's arc,
 * research/round6/tools/mark_paint.py l.329, drains about its one disc's middle from 12 o'clock): the mean
 * of the discs' middles, and the line wiped as by a clock's hand about it (`wipeRuns`), which for one disc
 * is the fixture's own. The line's length does not drain evenly so. To undo: drain it by its length.
 */
function middleOf(discs: readonly Disc[]): { x: number; y: number } {
  let x = 0;
  let y = 0;
  for (const d of discs) { x += d.x; y += d.y; }
  return { x: x / discs.length, y: y / discs.length };
}

/**
 * Whether an item is a striped patch: a whole round mark in its strike that carries a word of lingering
 * ground (numbers.ts, PATCH.word, or a word of its family: patchWord below). Its tell is the mark's own (card M3, ENEMIES-bosses.md l.336: "four
 * Landing rings (FX6-7, way B)"), and a ring, a cone and a lane are never one.
 */
function patchOf(it: WorldItem, card: Card): card is Extract<Card, { kind: 'round' }> {
  return patchWord(it.mark) && it.form === 'live' && card.kind === 'round' && !(card.hole > 0);
}

/**
 * Whether a mark's word is of the patch's FAMILY (src/sim/contract/marks.ts, markFamilyOf: the word before
 * its first point): `patch`, and from T52 `patch.cross`, the Elder Briar Witch's Hex-Cross Root Glyph (the
 * lead's ruling of Dec 6, 2026, 7:41 AM MT, as the contract builder mailed it at 7:43 AM MT). No pointed
 * word is asked by name: until the glyph's own X is painted it is laid as a patch, and a word a later round
 * lays in the family is a patch from its first tick. A mark that is no word is none (it never throws).
 */
export function patchWord(mark: unknown): boolean {
  return typeof mark === 'string' && markFamilyOf(mark) === PATCH.word;
}

/** The word that asks a Bolt line's track by name, whatever the lever says (numbers.ts, TRACK). */
const TRACK_BY_NAME = `${TRACK.word}.${TRACK.asTrack}`;

/**
 * What cuts a piece of a bent bolt down to its share of the one line (bolt-one.ts; numbers.ts, BOLT_ONE,
 * PICK 85): of a tell, while the lever is on, where the item is a piece of a list it stands on. No cut for
 * every other, and in the strike: the mark whole.
 * `spent`: a spent piece's print (numbers.ts, SPENT), in its tell and in its strike alike: the outline of
 * its share as its tell laid it at its first frame, whatever the bolt's two numbers say since (PICK 85 (d)).
 */
function oneOf(it: WorldItem, card: Card, grown: number, spent = false): Cutter[] {
  if (!BOLT_ONE.inGame || (it.form === 'live' && !spent)) return NO_CUT;
  return boltShare(it, card, grown, spent) ?? NO_CUT;
}

/**
 * A piece's share of the one fill and of the one head line of a bent bolt (bolt-one.ts, boltFront): of a
 * tell that is painted as its share of the one line (oneOf) and that says how far the thing's tell has run
 * (the contract's WorldItem.boltTold). Null for every other, and in the strike: the lane's own band by its
 * own `t`.
 */
function boltOf(it: WorldItem, card: Card, n: PaintNumbers, w: Widths): BoltFront | null {
  if (it.form === 'live' || !BOLT_ONE.inGame) return null;
  return boltFront(it, card, n.outsetL, n.outsetL - w.dark - w.pale / 2);
}

/**
 * Whether an item's tell wears the Bolt's track (track.ts): it is a lane, in its tell, and a Bolt line that
 * is asked to: by name, or by its plain word once the lever says the track is in the game.
 */
function trackOf(it: WorldItem, card: Card): boolean {
  if (it.form === 'live' || card.kind !== 'lane' || it.mark === undefined) return false;
  return it.mark === TRACK_BY_NAME || (TRACK.inGame && it.mark === TRACK.word);
}

/** How a lane's tell wears way A: the chevrons asked (chevrons.ts). */
type WayA = ChevronAsk;

/**
 * The words of way A and how each asks the chevrons (numbers.ts, CHEVRON: mine until ruled; no builder
 * writes them): the plain word wears the look the lever names, a filled train in threes; a look is asked by
 * its name too, whatever the lever says (the sheet that sets the looks side by side).
 */
const WAYS_A: ReadonlyMap<string, WayA> = new Map<string, WayA>(
  ([[CHEVRON.word, false], [CHEVRON.train, true]] as const).flatMap(([word, train]): [string, WayA][] => [
    // The plain word: the lever's look; a filled train stands in threes (the lead's ruling of Dec 5, 2026, 4:02 PM MT).
    [word, CHEVRON.filled && train ? { train, filled: true, groups: 'threes' } : { train, filled: CHEVRON.filled }],
    [`${word}.${CHEVRON.asOpen}`, { train, filled: false }],
    [`${word}.${CHEVRON.asFilled}`, { train, filled: true }],
    // The third sheet's ways of a filled train (numbers.ts, PICK 66): by name alone.
    ...(train ? [[`${word}.${CHEVRON.asFilled}.${CHEVRON.asThrees}`, { train, filled: true, groups: 'threes' }], [`${word}.${CHEVRON.asFilled}.${CHEVRON.asLead}`, { train, filled: true, groups: 'lead' }]] as [string, WayA][] : []),
  ]),
);

/** The same words with Reduce Motion on: each asks its chevrons stepped (chevrons.ts, ChevronAsk.stepped). */
const WAYS_A_STEPPED: ReadonlyMap<string, WayA> = new Map<string, WayA>([...WAYS_A].map(([word, ask]): [string, WayA] => [word, { ...ask, stepped: true }]));

/**
 * How an item's tell wears way A's travelling chevrons, or null where it wears none: it is a lane, in its
 * tell, and carries a word of them (CHEVRON.word: a lane's two; CHEVRON.train: a crossing's train), or is the
 * level's crossing itself: a row of kind `warning` with the contract's word of one (CHEVRON.crossing). The
 * strike of such a lane is the whole footprint filled, as every lane's. A mark that is no lane is never one.
 */
function wayAOf(it: WorldItem, card: Card): WayA | null {
  if (it.form === 'live' || card.kind !== 'lane' || it.mark === undefined) return null;
  // Reduce Motion (the row's bit; GAME-PLAN-settings.md l.103): the same chevrons, standing at the data's steps.
  const ways = (it.flags & REDUCE_MOTION_BIT) !== 0 ? WAYS_A_STEPPED : WAYS_A;
  // The level's crossing (numbers.ts, CHEVRON.crossing, PICK 69): a row of kind `warning` with the contract's
  // word wears the plain train. A boss's lane of kind `hazard` with that word keeps way B.
  if (CHEVRON.onCrossing && it.kind === 'warning' && it.mark === CHEVRON.crossing) return ways.get(CHEVRON.train) ?? null;
  return ways.get(it.mark) ?? null;
}

/**
 * How an item wears a swept edge (sweep.ts), or null where it wears none: it is a cone and carries the word
 * of one (numbers.ts, SWEEP), in its tell, or in its strike with the part its blade has crossed handed beside
 * the whole fan. Which build the cone is, with a hole or without, is the front's to say.
 */
function sweepOf(it: WorldItem, card: Card): Sweep | null {
  if (card.kind !== 'wedge' || it.mark === undefined) return null;
  // The mark's words but the notches' (notch.ts), which a swept cone may carry behind its own.
  const ask = sweepAsk(notchAsk(it.mark).rest, (it.flags & REDUCE_MOTION_BIT) !== 0);
  if (ask === null) return null;
  if (ask.beam) {
    // A beam (sweep.ts): only where its breadth is handed beside the word, and in its strike its middle line too.
    // Where the fan cannot hold it, or its strike's line lies outside the fan: the cone as without the word.
    const beam = beamPart(it);
    return beam === null || !beamHolds(card, beam, it.form === 'live') ? null : { ask, part: null, beam };
  }
  if (it.form !== 'live') return { ask, part: null, beam: null };
  // The strike: only where the part the blade has crossed is handed beside the whole fan (sweep.ts, sweepStrike).
  const part = sweepPart(it);
  return part === null ? null : { ask, part, beam: null };
}

/**
 * THE PRINT OF A BEAM'S FAN (sweep.ts, the beam, THE FAN; shapes.ts, Card `pad`): the card an item's mark is
 * laid on. Of a cone that wears a beam (sweepOf) the plan's cone with its two sides moved out by half the
 * beam's breadth and round about its point: the wash, the two edges and the second listing's pale line all
 * follow it, in the tell from its first tick and in the strike. Every other item's card as it came.
 * `spent`: the item is painted as a spent strike (spentAsked), in its tell or in its strike.
 */
function printed(it: WorldItem, card: Card, spent = false): Card {
  if (card.kind !== 'wedge') return card;
  if (spent) {
    // A SPENT beam's fan (numbers.ts, SPENT): the print as its TELL wore it, wherever the beam's line
    // stands and where none is handed. The strike that hurts falls back to the cone without the word there
    // (sweepOf, beamHolds); a spent mark's outline is whole and fixed (LR279) and may not jump between the two.
    const ask = it.mark === undefined ? null : sweepAsk(notchAsk(it.mark).rest, false);
    const beam = ask !== null && ask.beam ? beamPart(it) : null;
    return beam !== null && beamHolds(card, beam, false) ? { ...card, pad: beamPad(beam) } : card;
  }
  const sweep = sweepOf(it, card);
  return sweep && sweep.beam ? { ...card, pad: beamPad(sweep.beam) } : card;
}

/**
 * How an item's tell wears a lane's teeth (teeth.ts), or null where it wears none: it is a lane, in its tell,
 * and carries the word of them (numbers.ts, TEETH). The strike of such a lane is the whole footprint filled,
 * as every lane's.
 */
function teethOf(it: WorldItem, card: Card): TeethAsk | null {
  if (it.form === 'live' || card.kind !== 'lane') return null;
  return teethAsk(it.mark, (it.flags & REDUCE_MOTION_BIT) !== 0);
}

/** The Clamp's form an item's tell asks (clamp.ts): a lane that says the contract's word; null for every other item. */
function clampOf(it: WorldItem, card: Card): ClampAsk | null {
  if (it.form === 'live' || card.kind !== 'lane') return null;
  return clampAsk(it.mark, (it.flags & REDUCE_MOTION_BIT) !== 0);
}

/** The Fissure's form an item's tell asks (fissure.ts): a lane that says the contract's word; null for every other item. */
function fissureOf(it: WorldItem, card: Card): FissureAsk | null {
  if (it.form === 'live' || card.kind !== 'lane') return null;
  return fissureAsk(it.mark, (it.flags & REDUCE_MOTION_BIT) !== 0);
}

/**
 * The order notches an item's tell asks (notch.ts): Ember Litany's beat or the count in its `mark`. A
 * mark that cannot hold them wears none (notch.ts, notchMarks).
 */
function notchesOf(it: WorldItem): number {
  if (it.form === 'live') return 0;
  // Litany's own front places the beat notches and dotted follow-up together.
  if (it.lordMark && it.card === 'A5') return 0;
  if (it.kind === 'hazard' && (it.card === 'A5' || (it.lordMark && it.card === 'A6')) && it.form === 'tell'
    && (it.strikeBeat === 1 || it.strikeBeat === 2)) return it.strikeBeat;
  return notchAsk(it.mark).count;
}

/**
 * The radius an aura's whole line stands clear of where it begins, in L from the item's `x`, `y`, as its item
 * says it (src/contracts/world.ts, WorldItem.size2 on a circle whose `mark` is `aura`; the lead's ruling of
 * Dec 6, 2026, 10:29 AM MT: "size2 is the radius the line stands clear of, the line's inner edge"; the scene
 * writes the farthest corner of the small bar of the body the aura stands about and its own gap,
 * src/scenes/level/kinds.ts, AURA_BAR_GAP_L). 0 where it is not told, and for a word that is no radius.
 */
function auraClear(it: WorldItem): number {
  return it.shape === 'circle' && it.size2 > 0 && Number.isFinite(it.size2) ? it.size2 : 0;
}

/** A cone's swept edge as asked, and in its strike the part its blade has crossed; or its beam (sweep.ts, the beam). */
export interface Sweep { readonly ask: SweepAsk; readonly part: SweepPart | null; readonly beam: BeamPart | null }

/**
 * The share of a live mark's time that is spent (src/contracts/world.ts, WorldItem.liveAt: "the share of its
 * live time that is spent is that over `endAt - liveAt`"). PICK (no line says what a patch wears where its
 * item or its sink says no clock): 0, the arc whole, so a patch never tells less time than is left.
 */
function spentOf(it: WorldItem, sink: WorldSink): number {
  const { liveAt, endAt } = it;
  if (liveAt === undefined || endAt === undefined || sink.now === undefined || !(endAt > liveAt)) return 0;
  const spent = (sink.now - liveAt) / (endAt - liveAt);
  return spent > 0 ? (spent < 1 ? spent : 1) : 0;
}

function diskHead(card: Card, r: number, dark: Lay, pale: Lay, w: Widths): void {
  arcLine(dark, card.x, card.y, r - w.pale / 2, 0, TURN, w.pale + 2 * w.surround);
  arcLine(pale, card.x, card.y, r - w.pale / 2, 0, TURN, w.pale);
}

function front(card: Card, p: number, live: boolean, sink: WorldSink, n: PaintNumbers, w: Widths, under: number, wayA: WayA | null = null, track = false, sweep: Sweep | null = null, teeth: TeethAsk | null = null, ticks: TicksAsk | null = null, fissure: FissureAsk | null = null, clamp: ClampAsk | null = null, bolt: BoltFront | null = null, toll: TollAsk | null = null): void {
  const core = layer(sink, n.palette.core, n.coreStrength);
  const dark = layer(sink, n.edge, 1);
  // The core's colour over the rest, for the part crossed of a swept cone's strike that keeps the tell's fill (sweep.ts; numbers.ts, SWEEP.liveOf, sweepLiveOver): made where it is asked alone, and where it adds to the rest.
  const over = live && sweep && sweep.ask.kept ? sweepLiveOver(n) : 0;
  const atFull = over > 0 ? layer(sink, n.palette.core, over) : undefined;
  const pale = layer(sink, n.palette.bright, 1);
  const line = w.pale;
  const around = line + w.surround * 2;
  // A swept edge that fades (sweep.ts): its two colours at a share of their strength.
  const faded = (strength: number): { dark: Lay; pale: Lay } => ({ dark: layer(sink, n.edge, strength), pale: layer(sink, n.palette.bright, strength) });
  if (card.kind === 'lane') {
    // Way A (chevrons.ts): the footprint is fixed and chevrons travel it; where the lane cannot hold
    // them whole it wears way B's band, as every lane without a word of them does.
    if (wayA && !live && laneChevrons(card, p, dark, pale, n.outsetL, w, wayA, layer(sink, n.palette.bright, CHEVRON.fillOf))) return;
    // The Bolt's track (track.ts): the band stands and the track alone tells the time; where the card can
    // hold none the line wears way B's band.
    if (track && !live && laneTrack(card, p, layer(sink, n.palette.bright, trackGhost()), dark, pale, trackSurroundL())) return;
    // A Fissure (fissure.ts): the footprint is fixed, its crack stands whole and the pale head alone tells
    // the time; where the lane cannot hold the head whole it wears way B's band.
    if (fissure && !live && laneFissure(card, p, layer(sink, n.palette.core, n.stripeStrength), dark, pale, n.outsetL, w.dark + w.pale, w.pale, w.surround, fissure)) return;
    // A Clamp (clamp.ts): the footprint is fixed and its two seams close on the middle line; where the box
    // can hold no seam it wears way B's band.
    if (clamp && !live && laneClamp(card, p, dark, pale, n.outsetL, w.dark + w.pale, w.pale, w.surround, clamp)) return;
    // A piece of a bent bolt that says the thing's share (bolt-one.ts, boltFront): its share of the one fill
    // and of the one head line, and no band of its own.
    if (bolt && !live) {
      boltLay(card, bolt, sink, n, w, under, core, dark, pale);
      return;
    }
    laneFront(card, p, live, core, dark, pale, w, under);
    if (!live && n.glowMost > 0) laneGlow(card, p, sink, n, w, under);
    // The teeth (teeth.ts): over the fill and its head, under the two edge lines; where the lane can hold
    // none it wears the fill alone.
    if (teeth && !live) laneTeeth(card, p, dark, pale, under, card.r + n.outsetL - w.dark, w.surround, w.pale + w.surround, teeth, { sink, dark: n.edge, pale: n.palette.bright });
    return;
  }
  const build = card.kind === 'wedge' ? wedgeBuild(card, under) : 'round';
  if (card.kind === 'wedge' && build === 'pie') {
    // A Cone: one thin arc about the apex, short of the card's angle at each side, on its way to a stopping
    // place short of the far rim (GAME-PLAN-settings.md l.135).
    const stop = card.r + n.outsetL - n.coneInsetL;
    // A swept edge (sweep.ts): the edge crosses the cone from the side the blade enters at; where the cone
    // cannot hold it, the crescent as every cone without the word wears it.
    if (sweep && sweep.beam) {
      // A beam (sweep.ts): its stripe in the edge's place and no fill; in the strike the core on the beam alone.
      // The tell's stripe and its surround at the share of their strength the look asks (numbers.ts, SWEEP.stripeOf; in the game, SWEEP.stripeInGame).
      const stripe = live || sweep.ask.stripe === 1 ? { dark, pale } : faded(sweep.ask.stripe);
      if (live ? sweep.beam.angle !== null && beamStrike(card, sweep.beam.angle, core, sweep.beam.wide, pale, w) : beamFront(card, p, stripe.dark, stripe.pale, w, sweep.ask, sweep.beam.wide)) return;
    } else if (sweep && (live ? sweep.part !== null && sweepStrike(card, sweep.part, core, under, w, sweep.ask, pale, atFull) : sweepFront(card, p, core, dark, pale, under, w, sweep.ask, faded))) return;
    const r = coneShare(p) * stop;
    const half = card.half - n.coneSideRad;
    if (half <= 0) return;
    arcLine(dark, card.x, card.y, r, card.dir - half, card.dir + half, around);
    arcLine(pale, card.x, card.y, r, card.dir - half, card.dir + half, line);
    return;
  }
  // A swept edge on a cone with a hole (sweep.ts, the Horned Warden's W2): the edge crosses the band between
  // the hole and the reach and the pocket is never filled; where the cone cannot hold it (wider than a half
  // turn), or where its strike hands no part crossed, the mark as every such cone without the word wears it.
  if (sweep && !sweep.beam && card.kind === 'wedge' && build === 'band' && (live ? sweep.part !== null && sweepStrike(card, sweep.part, core, under, w, sweep.ask, pale, atFull) : sweepFront(card, p, core, dark, pale, under, w, sweep.ask, faded))) return;
  const painted = card.r + n.outsetL;
  const most = card.r + under;
  // The two signs of The Toll Returns (toll.ts): the footprint is fixed, one stripe runs outward on it and
  // two dotted stripes stand at its rim, through the strike too; where the mark cannot hold them it wears
  // the shockwave's fill, as every such mark without the card does.
  const signs = toll ? tollRoom(card, n.outsetL, w) : null;
  if (live) {
    // The strike: the whole footprint is filled.
    fill(core, card, under, cutBands(sink, card, under, n.palette.core, n.coreStrength, false));
    if (toll && signs) tollSigns(card, toll, signs, dark, pale, under, w);
    return;
  }
  if (toll && signs) {
    tollSigns(card, toll, signs, dark, pale, under, w);
    return;
  }
  // Way A on a ring (shock.ts): the footprint is fixed and ticks run outward on it; where the ring cannot
  // hold them it wears way B's fill, as every ring without the word does.
  const running = ticks ? ticksRoom(card, n.outsetL, w) : null;
  if (ticks && running) {
    shockTicks(card, ticks.run, running, dark, pale, w.surround);
    return;
  }
  const hole = card.hole - under;
  if (!(hole > 0) && build === 'round') {
    // A Disk: a fill from the centre, and the ring at its edge.
    const r = Math.min(most, diskShare(p) * painted);
    core('discBig', card.x, card.y, r, r, 0);
    roundGlow(card, r, 0, false, sink, n, w);
    diskHead(card, r, dark, pale, w);
    return;
  }
  // A shockwave: a fill from the hole outward, and the arc at its head. On a ring (a round card whose hole
  // stays open, or the same with a gap) the head crosses the band by the tell's share of the band's own width.
  const open = card.hole - n.outsetL;
  const r = Math.min(most, hole > 0 && (card.kind === 'round' || card.ring === true) ? open + ringShare(p) * (painted - open) : shockShare(p) * painted);
  const from = hole > 0 ? hole : 0;
  if (r <= from) return;
  // The fill's inner end lies under the hole's two edges. Its share of the fill's radius is kept in steps as
  // wide as those edges allow, so a fill that moves makes few shapes.
  let inner = 0;
  if (from > 0) {
    const room = (w.dark + w.pale) / 2;
    const step = Math.log1p(room / from);
    inner = share(Math.exp(Math.round(Math.log(from / r) / step) * step));
    if (inner >= 1) return;
  }
  if (card.kind === 'round' || build === 'round') {
    core('annulus', card.x, card.y, r, r, 0, inner);
    roundGlow(card, r, from, false, sink, n, w);
    arcLine(dark, card.x, card.y, r - line / 2, 0, TURN, around);
    arcLine(pale, card.x, card.y, r - line / 2, 0, TURN, line);
    return;
  }
  core('sector', card.x, card.y, r, r, card.dir, card.half, inner);
  // A disk with a notch (shapes.ts, wedgeBuild: `closing`, no hole): the notch is painted closed from the apex
  // to the grown apex, a kite. Where the head stands short of the grown apex the notch is closed as far as the
  // head stands, and the fill is the whole circle: the notch's own fan beside the card's. From the grown apex
  // on, the kite whole, as `fill` lays it, so the strike's fill finds it where it lies.
  // A closing wedge with a hole (shapes.ts, holeGap; the keeper's row O2707): its gap is no notch from the
  // apex: it is shut about the hole's two corners. Its pieces short of where the sides' strips are whole
  // (gapNear) are laid as far as the head stands: whole, the strike's own pieces, once the head has passed
  // them all; before that the part of them inside the head's circle, whose round is straight pieces that
  // lie off it by no more than a cut's round rim may (numbers.ts, STRIP.rimOff): under the head's line.
  const gap = card.kind === 'wedge' && build === 'closing' ? holeGap(card, under) : null;
  if (gap && card.kind === 'wedge') {
    if (r >= gapReach(card, under, gap)) gapNear(core, card, under, gap);
    else {
      const tol = Math.min(w.pale * STRIP.rimOff, r / 2);
      const step = 2 * Math.acos(1 - tol / r);
      const count = Math.max(1, Math.ceil((2 * gap.b) / step));
      const lines: [number, number, number][] = [];
      for (let k = 0; k < count; k++) {
        const a = card.dir + Math.PI - gap.b + ((k + 0.5) * 2 * gap.b) / count;
        lines.push([Math.cos(a), Math.sin(a), Math.cos(a) * card.x + Math.sin(a) * card.y + r * Math.cos(gap.b / count)]);
      }
      gapNear(layer(cutSink(sink, keepOf(lines), tol), n.palette.core, n.coreStrength), card, under, gap);
    }
  }
  const notch = build === 'closing' && !gap && from === 0 && under > 0 ? Math.PI - card.half : 0;
  const shut = notch > 0 && r * Math.sin(notch) < under;
  if (shut) core('sector', card.x, card.y, r, r, card.dir + Math.PI, notch, 0);
  else if (notch > 0) kite(core, card.x, card.y, card.dir, notch, under);
  // Over such a gap the brightening is whole rings where the gap is shut: from where the two corners' rounds
  // meet toward the point (the point itself where the growth shuts the hole) to where they, or the two
  // sides' strips, part again.
  const foot = gap && card.kind === 'wedge' ? card.hole * Math.cos(gap.b) : 0;
  roundGlow(card, r, from, !shut, sink, n, w, gap ? [Math.max(0, foot - gap.deep), gap.meets ? under / Math.sin(gap.b) : foot + gap.deep] : null);
  // The part of each grown side the fill has reached: a box that ends inside the fill's circle; and the two
  // round corners a side ends with (shapes.ts, fill): at the hole, where the cone has one, and beyond the rim.
  const reach = Math.min(card.r, Math.sqrt(Math.max(0, r * r - under * under)));
  const start = build === 'band' ? card.hole : gap ? gap.from : under / Math.tan(Math.PI - card.half);
  if (under > 0 && card.r > start) {
    // One box's end stands bare behind the head's line where the head is near the middle: there a side is
    // laid in strips along it, every strip as long as the fill's circle lets it be and so broad that its
    // bare end lies under the line (the squares of the strips' far edges rise evenly, so every end is as
    // deep). One strip is the one box. Where a strip ends on a round corner the head has not passed whole,
    // it ends inside the round, and the strips are so many that their steps lie under the inner half of the
    // mark's own pale edge line (edgeLines), which is laid over them.
    // What the line hides is reckoned AS THE LINE IS LAID: its dark is straight pieces whose ends stand off
    // the circle (shapes.ts, arcOff), so toward a piece's ends the dark's inner edge lies farther out than the
    // true circle's, and a strip's end as deep as the true circle allows stood bare there (O2708's find).
    const hide = Math.max(0, line + w.surround - arcOff(r - line / 2, around));
    const room = r > hide ? r * r - (r - hide) * (r - hide) : r * r;
    const byHead = Math.min(END_SLICES, Math.max(1, Math.ceil((under * under) / room)));
    const lap = Math.min(under, line / 2);
    const byRound = Math.min(END_SLICES, Math.max(byHead, Math.ceil((under * under) / (under * under - (under - lap) * (under - lap)))));
    // A box of a side: from `a` to `b` along it, from `near` to `far` off it.
    const strip = (e: number, side: number, a: number, b: number, near: number, far: number): void => {
      if (!(b > a)) return;
      const mid = (a + b) / 2;
      const off = (near + far) / 2;
      core('box', card.x + Math.cos(e) * mid + Math.cos(e + side * HALF) * off, card.y + Math.sin(e) * mid + Math.sin(e + side * HALF) * off, b - a, far - near, e);
    };
    // The head has passed the hole's round corner whole; it stands on the rim's; it has passed the rim's whole.
    const holeWhole = build === 'band' && reach > start;
    const rimOn = r > card.r;
    const rimWhole = r >= card.r + under;
    // Beside a closed notch the sides begin where the head has passed the grown apex (the kite above).
    // Beside such a gap they begin with the head, strip by strip: its pieces short of them are laid above.
    const sides = build === 'band' || gap !== null || reach > start;
    const strips = build === 'band' || notch > 0 || gap ? byHead : 1;
    for (const side of [-1, 1] as const) {
      const e = card.dir + side * card.half;
      const ux = Math.cos(e);
      const uy = Math.sin(e);
      // The round corner where the side ends on the hole: whole, the strike's own piece (shapes.ts, fill);
      // while the head crosses it, strips that end inside the round and inside the fill's circle.
      if (holeWhole) core('sector', card.x + ux * card.hole, card.y + uy * card.hole, under, under, e + side * (Math.PI - HALF / 2), HALF / 2, 0);
      else if (build === 'band') {
        for (let k = 0; k < byRound; k++) {
          const near = under * Math.sqrt(k / byRound);
          const far = under * Math.sqrt((k + 1) / byRound);
          strip(e, side, card.hole - Math.sqrt(Math.max(0, under * under - far * far)), Math.min(card.hole, Math.sqrt(Math.max(0, r * r - far * far))), near, far);
        }
      }
      // The side itself, from the hole (or the foot of the grown apex) to the card's rim.
      if (sides) {
        for (let k = 0; k < strips; k++) {
          const near = under * Math.sqrt(k / strips);
          const far = under * Math.sqrt((k + 1) / strips);
          strip(e, side, start, Math.min(card.r, Math.sqrt(Math.max(0, r * r - far * far))), near, far);
        }
      }
      // The round corner at the side's far end, beyond the card's rim: whole, the strike's own piece; while
      // the head stands on it, strips that end inside the round and inside the fill's circle.
      if (rimWhole) core('sector', card.x + ux * card.r, card.y + uy * card.r, under, under, e + side * (HALF / 2), HALF / 2, 0);
      else if (rimOn) {
        for (let k = 0; k < byRound; k++) {
          const near = under * Math.sqrt(k / byRound);
          const far = under * Math.sqrt((k + 1) / byRound);
          strip(e, side, card.r, Math.min(card.r + Math.sqrt(Math.max(0, under * under - far * far)), Math.sqrt(Math.max(0, r * r - far * far))), near, far);
        }
      }
    }
  }
  // The arc runs on over the two grown sides, as far as they are wide where it stands: beside a side's
  // round corner (past the card's rim, or short of its hole) the side is narrower.
  const mid = r - line / 2;
  let wide = under > 0 ? under : 0;
  const past = mid + around / 2 - card.r;
  if (past > 0) wide = Math.min(wide, Math.sqrt(Math.max(0, under * under - past * past)));
  const short = build === 'band' ? card.hole - (mid - around / 2) : 0;
  if (short > 0) wide = Math.min(wide, Math.sqrt(Math.max(0, under * under - short * short)));
  // A notch that is closed where the line stands, however near the apex: the line runs the whole circle.
  const more = wide > 0 && mid > wide ? Math.asin(wide / mid) : notch > 0 && wide > 0 ? Math.PI : 0;
  // Over such a gap: as far round as the shape reaches where the line's two edges and its middle stand, and
  // the whole circle where the gap is shut at all three.
  const turn = gap ? Math.min(gapTurn(card, under, mid - around / 2), gapTurn(card, under, mid), gapTurn(card, under, mid + around / 2)) : 0;
  const half = gap ? (turn >= gap.b ? Math.PI : card.half + turn) : Math.min(Math.PI, card.half + more);
  arcLine(dark, card.x, card.y, mid, card.dir - half, card.dir + half, around);
  arcLine(pale, card.x, card.y, mid, card.dir - half, card.dir + half, line);
}

/**
 * The brightening of a round front's fill toward its head (numbers.ts, `glowShare`): rings behind the head's
 * line, side by side and never one on another, whose strength rises evenly to `glowMost` at the head. Every
 * ring's inner radius is one fixed share of its outer and the next ring starts there, so the rings of every
 * mark at every tick are one made shape. A ring that would reach into the hole is left out.
 * Beside a wedge's grown sides there is none, but across a gap that is painted shut (`wedge` false; `shut`).
 */
function roundGlow(card: Exclude<Card, { kind: 'lane' }>, r: number, from: number, wedge: boolean, sink: WorldSink, n: PaintNumbers, w: Widths, shut: readonly [number, number] | null = null): void {
  if (!(n.glowMost > 0)) return;
  let outer = r - w.pale - w.surround;
  const inner = share(Math.pow(1 - n.glowShare, 1 / GLOW_STEPS));
  // Ring `i` counts from the head inward: the first is the strongest.
  for (let i = 0; i < GLOW_STEPS; i++) {
    if (!(outer * inner >= from) || !(outer > 0)) return;
    const lay = layer(sink, n.palette.bright, (n.glowMost * (GLOW_STEPS - i)) / GLOW_STEPS);
    // `shut`: a wedge's gap is painted shut between these two radii: a ring that lies between them is whole.
    if (wedge && card.kind === 'wedge' && !(shut && outer * inner >= shut[0] && outer <= shut[1])) lay('sector', card.x, card.y, outer, outer, card.dir, card.half, inner);
    else lay('annulus', card.x, card.y, outer, outer, 0, inner);
    outer *= inner;
  }
}

// How many slices a round end of a lane is cut into where the band's head stands inside it; and the most
// strips a cone's grown side, or a round corner it ends with, is laid in (front).
const END_SLICES = 32;

/**
 * A Lane: the band over the full painted width from the attacker's end; its head is at the tell's share of
 * the painted length (GAME-PLAN-settings.md l.135), with the pale line at the head. Inside a round end the
 * band is laid in slices that end inside the round.
 */
function laneHead(len: number, out: number, p: number): number {
  return -out + p * (len + out * 2);
}

function laneFront(card: Extract<Card, { kind: 'lane' }>, p: number, live: boolean, core: Lay, dark: Lay, pale: Lay, w: Widths, under: number, headAt?: number): void {
  const big = card.r + under;
  if (big <= 0) return;
  const { len, turn, reach } = laneFrame(card);
  const ux = Math.cos(turn);
  const uy = Math.sin(turn);
  // How far the paint reaches beyond each end of the lane: as far as it is wide, but on a square-ended lane
  // whose rectangle says its own reach (shapes.ts, laneFrame).
  const out = reach + under;
  // The head, along the lane from the card's first end: from the painted back end to the painted far end.
  // `headAt`: the head where another says it (boltLay: the head of a line of several pieces), along the lane.
  const head = headAt !== undefined ? headAt : live ? len + out : laneHead(len, out, p);
  const slices = (from: number, to: number, centre: number): void => {
    const each = Math.max(big / END_SLICES, w.point);
    for (let a = from; a < to; a += each) {
      const b = Math.min(a + each, to);
      const far = Math.max(Math.abs(a - centre), Math.abs(b - centre));
      const across = Math.sqrt(Math.max(0, big * big - far * far)) * 2;
      if (across > 0) core('box', card.x + ux * ((a + b) / 2), card.y + uy * ((a + b) / 2), b - a, across, turn);
    }
  };
  if (card.square) {
    // Square ends: the grown rectangle from its painted back end to the head, and the head's line across
    // it. The rectangle's corners are round (BUILD-36; shapes.ts, squareBand), so inside a grown end the
    // fill and the line are as wide as the paint is there and never reach past a corner.
    squareBand(core, card, under, -Infinity, head, w.point);
    if (live) return;
    const line = (lay: Lay, from: number, to: number): void => {
      const a = Math.max(from, -out);
      const b = Math.min(to, len + out);
      const across = Math.min(squareAcross(card, under, a), squareAcross(card, under, b));
      if (b > a && across > 0) lay('box', card.x + ux * ((a + b) / 2), card.y + uy * ((a + b) / 2), b - a, across, turn);
    };
    line(dark, head - w.pale - w.surround, head + w.surround);
    line(pale, head - w.pale, head);
    return;
  }
  if (head >= 0) core('half', card.x, card.y, big, big, turn + Math.PI);
  else slices(-big, head, 0);
  const body = Math.min(head, len);
  if (body > 0) core('box', card.x + ux * (body / 2), card.y + uy * (body / 2), body, big * 2, turn);
  if (head >= len + big) core('half', card.x2, card.y2, big, big, turn);
  else if (head > len) slices(len, head, len);
  if (live) return;
  const off = head < 0 ? -head : head > len ? head - len : 0;
  const across = Math.sqrt(Math.max(0, big * big - off * off)) * 2;
  if (!(across > 0)) return;
  const at = head - w.pale / 2;
  dark('box', card.x + ux * at, card.y + uy * at, w.pale + w.surround * 2, across, turn);
  pale('box', card.x + ux * at, card.y + uy * at, w.pale, across, turn);
}

/**
 * A piece's share of the ONE fill and of the ONE head line of a bent bolt (bolt-one.ts, boltFront; the
 * contract's WorldItem.boltTold). The fill is the lane's own, laid with no head line of its own: whole, up to
 * a head that stands square across the piece, or whole less what lies ahead of a head that turns at one of
 * its joints (a cut over the sink's own, as a hole's). The head's line is the lane's too, the pale line with
 * its dark surround behind the head, laid where the line says it: through the piece's own sink, which cuts
 * it to the piece's share, so the pieces it touches lay it once together.
 */
function boltLay(card: Extract<Card, { kind: 'lane' }>, bolt: BoltFront, sink: WorldSink, n: PaintNumbers, w: Widths, under: number, core: Lay, dark: Lay, pale: Lay): void {
  if (bolt.fill === 'full') laneFront(card, 1, true, core, dark, pale, w, under);
  else if (bolt.fill === 'head') laneFront(card, 1, true, core, dark, pale, w, under, bolt.at);
  else if (bolt.fill === 'turn' && bolt.ahead) {
    const lap = lapOf(sink);
    const less = cutSink(sink, bolt.ahead, w.pale * STRIP.rimOff, lap, lap * STRIP.lapMost, barOf(w));
    laneFront(card, 1, true, layer(less, n.palette.core, n.coreStrength), dark, pale, w, under);
  }
  const line = bolt.line;
  if (!line) return;
  const x = line.x - Math.cos(line.turn) * (w.pale / 2);
  const y = line.y - Math.sin(line.turn) * (w.pale / 2);
  dark('box', x, y, w.pale + w.surround * 2, line.across, line.turn);
  pale('box', x, y, w.pale, line.across, line.turn);
}

/**
 * The brightening of a lane's fill toward its head (numbers.ts, the look ruled by the approved FX6-3): steps
 * of `Bright interior motion` over the fill, rising evenly from nothing `glowReachL` behind the head to
 * `glowMost` at it. Laid on a lane with square ends only: across a round end the steps would overrun it.
 * Inside a grown end of the rectangle a step is as wide as the paint is there (shapes.ts, squareBand).
 */
function laneGlow(card: Extract<Card, { kind: 'lane' }>, p: number, sink: WorldSink, n: PaintNumbers, w: Widths, under: number): void {
  if (!card.square) return;
  const { len, reach } = laneFrame(card);
  if (card.r + under <= 0) return;
  const out = reach + under;
  const head = -out + p * (len + out * 2) - w.pale - w.surround;
  const each = n.glowReachL / GLOW_STEPS;
  for (let i = 0; i < GLOW_STEPS; i++) {
    const to = head - each * (GLOW_STEPS - 1 - i);
    const from = Math.max(to - each, -out);
    if (to <= from) continue;
    squareBand(layer(sink, n.palette.bright, (n.glowMost * (i + 1)) / GLOW_STEPS), card, under, from, to, w.point);
  }
}

/**
 * Whether this picture is the strike's first frame of a mark: it is live and the picture's moment lies
 * within `ACCENT_TICKS` of the tick it went live, by the rules' own tick (kit/REQUESTS.md R29). False where the
 * item carries no such tick or the sink no moment. Both ends count: the sink's moment is the state's tick
 * plus the share between two ticks (src/contracts/world.ts, `now`), which a running game draws from 0 up to
 * 1 and the capture's still at 1 whole (src/capture/game-interface.ts, `alpha ?? 1`), so the first live
 * state is drawn at an age of 0 to 1 and the one after it from 1 on; with the far end left out a still of
 * the first live step would never wear the accent.
 */
export function strikesNow(it: WorldItem, sink: WorldSink): boolean {
  const liveAt = it.liveAt;
  if (it.form !== 'live' || liveAt === undefined || sink.now === undefined) return false;
  const age = sink.now - liveAt - chainDelay(it);
  // The Toll keeps one locked footprint through the harmless drop. Its
  // returning crest becomes dangerous again without a new hazard id.
  if (it.lordMark && it.card === TOLL_SIGNS.card && spentAsked(it)) return false;
  if (it.lordMark && it.card === TOLL_SIGNS.card && age >= tollReturnAt)
    return age - tollReturnAt <= ACCENT_TICKS;
  return age >= 0 && age <= ACCENT_TICKS;
}

/** The widest bar of a danger mark's lines, in L: a box at full strength no wider is cut as a bar of a line (hole.ts, `straight`). */
function barOf(w: Widths): number {
  return Math.max(darkWide(w), w.pale, w.surround);
}

/** How far a straight piece of a cut is laid out over its neighbours, in L (numbers.ts, PICK 28): 0 on a sink that says no device pixel. */
function lapOf(sink: WorldSink): number {
  return sink.pixelL !== undefined && sink.pixelL > 0 ? sink.pixelL * STRIP.lap : 0;
}

/**
 * What cuts the paint of an item, for the mark's own shapes and for the line of a hole's sides: the walls
 * (R95; src/contracts/world.ts, WorldItem.paintCut; wall-cut.ts) and the hole (R81; WorldItem.hole; hole.ts).
 * `walls` null: nothing of the mark is painted. The item's `cut` is not read: `paintCut` says where the paint
 * of the grown shape ends (the contract: "a painter that reads it reads `cut` no more"; the lead's ruling of
 * Dec 4, 2026, 8:53 AM MT).
 */
function cutsOf(it: WorldItem, centred: boolean, n: PaintNumbers, tol: number): { walls: Cutter[] | null; all: Cutter[]; hole: ReturnType<typeof holeOf> } {
  const walls = it.paintCut ? wallsOf(it, centred, it.size + n.outsetL, tol) : NO_CUT;
  const hole = holeOf(it);
  return { walls, hole, all: hole ? [...(walls ?? NO_CUT), lessOf(sidesOf(hole))] : (walls ?? NO_CUT) };
}
const NO_CUT: Cutter[] = [];

function hingeLine(it: WorldItem): boolean {
  return it.card === 'R7' && it.mark === 'boltLine' && it.size2 > 0;
}

// Keep the remaining lane visible, but light only the advancing box. The
// Archon moves it one step on the very first live tick (archon.ts, hingeLine).
function hingeStrike(it: WorldItem, lane: Extract<Card, { kind: 'lane' }>, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (!it.liveBox) return false;
  const head = hingeFront(it.liveBox);
  const under = n.outsetL - darkWide(w);
  fill(washLayer(sink, n.palette.fill, n.washFrom + n.washClimb), lane, under);
  fill(layer(sink, n.palette.core, n.coreStrength), head, under);
  lordStrike(it, lane, sink, n, w);
  edgeLines(head, sink, n, w, false);
  edgeLines(lane, sink, n, w, strikesNow(it, sink));
  return true;
}

// At handover the first frame of the new warning also has t=0. Only
// standalone marks without the scene's preview flag infer it from time.
function firstLightPreview(it: WorldItem): boolean {
  return it.card === 'R6' && it.strikeBeat === 2 && it.form === 'tell' && it.mark === 'cone' &&
    (it.firstLightPreview ?? it.t === 0);
}

function previewOutline(card: Exclude<Card, { kind: 'round' }>, sink: WorldSink, n: PaintNumbers, w: Widths): void {
  const dash = settingNumber('mark_preview_dash_L');
  const pitch = dash + settingNumber('mark_preview_gap_L');
  // Split the ordinary grown outline, including its rounded corners. Both
  // colours use the same intervals so a pale stroke never bridges a gap.
  const dashed = (lay: Lay, inset: number): Lay => (shape, x, y, sx, sy, rot, half = 0, hole = 0) => {
    const side = shape === 'box';
    // A rectangular lane's end caps run across its local y axis.
    if (side && card.kind === 'lane' && sy > sx) {
      [sx, sy] = [sy, sx];
      rot += Math.PI / 2;
    }
    const radius = card.kind === 'wedge' && x === card.x && y === card.y && sx < card.r
      ? card.hole - n.outsetL : sx + inset;
    const length = side ? sx : 2 * half * radius;
    if (!(length > 0) || !Number.isFinite(length)) return;
    const count = Math.max(1, Math.round(length / pitch));
    const span = Math.min(dash, length / count * (dash / pitch));
    for (let i = 0; i < count; i++) {
      const offset = ((i + 0.5) / count - 0.5) * length;
      if (side) lay('box', x + Math.cos(rot) * offset, y + Math.sin(rot) * offset, span, sy, rot);
      else lay('sector', x, y, sx, sy, rot + offset / radius, span / (2 * radius), hole);
    }
  };
  stroke(dashed(layer(sink, n.edge, 1), 0), card, n.outsetL, darkWide(w));
  stroke(dashed(layer(sink, n.palette.bright, 1), w.dark), card, n.outsetL - w.dark, w.pale);
}

/**
 * A danger mark of an item, whole or cut (R81, R95; src/contracts/world.ts, WorldItem.hole and
 * WorldItem.paintCut; hole.ts, wall-cut.ts). A cut one is the same mark laid through a sink that takes the
 * hole's rectangle, the ground outside the ring wall's face, the walls' shadow and the walls' bodies out of
 * every piece, so nothing of it lies there, in its tell and in its strike. No line is laid where the paint
 * ends at a wall (the lead's ruling of Dec 4, 2026, 8:53 AM MT): the mark's own lines end there with the
 * rest. A holed one then has its hole's two long sides drawn with the strip's thin ivory line wherever the
 * mark's paint lies beside them (LA7-gloaming-glade.md l.53; numbers.ts, STRIP), and that line is cut by the
 * walls as the mark is. The line lies inside the hole, flush with the side: the danger's paint ends where
 * the line begins.
 */
function dangerOf(it: WorldItem, sink: WorldSink): void {
  const first = cardFor(it);
  // A spent strike (numbers.ts, SPENT): the mark's outline, still. A patch stays and is never spent.
  const spent = !patchOf(it, first) && spentAsked(it);
  const card = printed(it, first, spent);
  const n = numbersFor(sink);
  const w = widths(n, sink.pointL, true, sink.pixelL);
  const tol = w.pale * STRIP.rimOff;
  const { walls, hole, all } = cutsOf(it, card.kind !== 'lane', n, tol);
  if (!walls) return;
  // A striped patch is cut as every mark is, by the same sink; a patch of a cast lays its share of the
  // cast's field alone, and its arc drains about the cast's middle.
  const patch = patchOf(it, card);
  const cast = patch ? castOf(it, card) : null;
  const share = cast ? shareOf(cast, n.outsetL) : NO_CUT;
  if (!share) return;
  const about = cast ? middleOf(cast.discs) : null;
  // A piece of a bent bolt lays its share of the one line alone, and where it says the thing's share it
  // wears the thing's, in its wash and in its fill (bolt-one.ts; oneOf, boltOf). A spent piece lays the
  // outline of its share (numbers.ts, BOLT_ONE, PICK 85 (d)).
  const one = patch ? NO_CUT : oneOf(it, card, n.outsetL, spent);
  const bolt = spent || patch ? null : boltOf(it, card, n, w);
  const paint = (into: WorldSink): void => {
    // The hit removed the danger. Keep only its low splash under the other
    // marks, through the same terrain cuts, without a live rim or fill.
    if (spent && it.card === 'Glacial Cleave, Frost Giant Jarl' && it.form === 'live' &&
        card.kind === 'round' && !card.hole) {
      jarlCore(into, card.x, card.y, card.r, spentOf(it, sink));
      return;
    }
    if (spent && it.card === CINDER_FALL && it.form === 'live') {
      cinderFall({ ...it, seen: undefined }, into);
      return;
    }
    if (!spent && it.form === 'live' && card.kind === 'lane' && hingeLine(it) && hingeStrike(it, card, into, n, w)) return;
    if (spent) paintSpent(card, into);
    else if (card.kind === 'wedge' && firstLightPreview(it)) previewOutline(card, into, n, w);
    else if (card.kind === 'lane' && it.state === 'crossSwoopPreview') previewOutline(card, into, n, w);
    else if (patch) {
      const age = spentOf(it, sink);
      paintPatch(card, age, into, strikesNow(it, sink), tol, about);
      if (it.spillLand) spill(it, card, into, age);
      if (it.card) eliteContact(it, card, into);
    }
    else paintDanger(card, bolt ? bolt.told : it.t, it.form === 'live', into, strikesNow(it, sink), fusesOf(it, card, sink), wayAOf(it, card), trackOf(it, card), sweepOf(it, card), teethOf(it, card), notchesOf(it), diveOf(it, card, sink)?.ask ?? null, ticksOf(it), fissureOf(it, card), clampOf(it, card), bolt, tollOf(it, sink), it);
    if (!spent && it.state === 'venomSpray' && it.form === 'live' && card.kind === 'lane')
      venomNeedle(into, card, it.flags & REDUCE_MOTION_BIT ? .5 : spentOf(it, sink));
    if (it.backdraftBloom) paintBackdraftBloom(it, into);
    if (!spent && it.quakeStar && it.form === 'tell') {
      const { x, y } = it.quakeStar;
      const light = it.flags & REDUCE_MOTION_BIT ? 1 : .45 + .55 * it.t;
      for (const angle of [0, Math.PI / 2]) {
        into.add('diamond', x, y, .60, .19, angle, 0x473523, 1);
        into.add('diamond', x, y, .50, .12, angle, 0xffcb5b, 1);
      }
      into.add('diamond', x, y, .19, .19, 0, 0xfff9d8, light);
    }
    if (!spent) cinderFall(it, into);
    if (!spent && it.card === 'Two-Head Quarrel') ettinChunk(it, into);
    if (patch) lingeringBile(it, into);
    shatterShards(it, into);
    paintRocRoll(it, into);
    firstLightTicks(it, card, into, n, w);
    // R8's dotted inner ticks stay on the same side through the R7 handover.
    if (it.lingeringSector && !spent && card.kind === 'wedge' && card.hole > 0) {
      const dot = TOLL_SIGNS.dotL / 2, rim = dot + w.surround;
      const step = TOLL_SIGNS.stepL / card.hole;
      const side = Math.floor((card.half - rim / card.hole) / step);
      for (let j = -side; j <= side; j++) {
        const angle = card.dir + j * step;
        const x = card.x + card.hole * Math.cos(angle), y = card.y + card.hole * Math.sin(angle);
        into.add('disc', x, y, rim, rim, 0, n.edge, 1);
        into.add('disc', x, y, dot, dot, 0, n.palette.bright, 1);
      }
    }
  };
  const cuts = share.length > 0 || one.length > 0 ? [...all, ...share, ...one] : all;
  if (cuts.length === 0) {
    paint(sink);
    return;
  }
  const lap = lapOf(sink);
  paint(cutSink(sink, allOf(cuts), tol, lap, lap * STRIP.lapMost, barOf(w)));
  if (hole) sideLines(layer(walls.length > 0 ? cutSink(sink, allOf(walls), tol, lap, lap * STRIP.lapMost, barOf(w)) : sink, STRIP.line, 1), hole, card, n.outsetL, w.pale);
}

/**
 * THE PALE LINE of a danger mark (kit/addenda/029-the-pale-line-of-a-danger-mark.md; kit/REQUESTS.md R123;
 * src/contracts/world.ts, WorldItem.line and WorldItem.maker, WorldSink.laidBox): the item the scene lists a
 * second time, after the last body's things and before the first health mark. Of it the mark's pale edge
 * alone is laid, the last stroke of `paintDanger` a second time, part for part: the same card, the same
 * widths, the same colour of the palette in use, cut by the same hole and the same walls, so it changes
 * with every setting that changes the edge under the bodies and holds no number of its own (rule 2).
 * Never the wash, the front, the dark edge nor the accent of a strike's first tick (rule 3).
 * A holed mark wears the line on its outer edge and on the hole's sides alike (rule 7), each as it is worn
 * under the bodies: the outer edge in the palette's pale colour, the hole's sides in the strip's thin ivory
 * (the lead's ruling of Dec 4, 2026, 9:01 PM MT: "above the bodies each edge wears what it wears under
 * them, part for part").
 * THE MAKER (rule 4; rule 6): an item with no `maker` (no body made the mark) wears the line whole and asks
 * nothing. One with a maker asks the sink's `laidBox` of it: a sink without the word, NO line; null (the
 * maker is gone from the picture), the line whole; a box, the line less that box, by the cut of a holed
 * mark (hole.ts), so where the grown mark lies whole inside the box nothing is laid. The box is the sink's
 * own: it is read here at once and not kept.
 * PICK (rule 4, "NO line for a mark with a maker where the sink lacks the word"; the addendum names no box
 * whose numbers are no numbers): such a box says as little of where the maker stands as no word does, so
 * NO line is laid; a box with no width or no height holds no body and cuts nothing. To undo: paint the line
 * whole for it, in the one test of tests/world/marks/line.test.ts that names it.
 * A throw of the sink's word is caught by the row's guard (index.ts), which lays nothing for a line.
 */
function lineOf(it: WorldItem, sink: WorldSink): void {
  let box: Cutter | null = null;
  if (it.maker !== undefined) {
    if (!sink.laidBox) return;
    const b = sink.laidBox(it.maker);
    if (b) {
      if (!Number.isFinite(b.x0) || !Number.isFinite(b.y0) || !Number.isFinite(b.x1) || !Number.isFinite(b.y1)) return;
      const h = boxHole(b.x0, b.y0, b.x1, b.y1);
      if (h) box = lessOf(sidesOf(h));
    }
  }
  const first = cardFor(it);
  // A spent strike's line is the print's as its tell wore it (printed: a cone's alone; a patch is round).
  const card = printed(it, first, spentAsked(it));
  const n = numbersFor(sink);
  const w = widths(n, sink.pointL, true, sink.pixelL);
  const tol = w.pale * STRIP.rimOff;
  const { walls, hole, all } = cutsOf(it, card.kind !== 'lane', n, tol);
  if (!walls) return;
  // The line of a patch of a cast is the field's: its share of the union's outline alone (dangerOf).
  const cast = patchOf(it, card) ? castOf(it, card) : null;
  const share = cast ? shareOf(cast, n.outsetL) : NO_CUT;
  if (!share) return;
  // The line of a piece of a bent bolt is the one line's: its share of the one outline alone (dangerOf).
  const one = oneOf(it, card, n.outsetL, spentAsked(it));
  const lap = lapOf(sink);
  // What cuts the mark under the bodies cuts its line, in the same order; the maker's box after them.
  const less = (cutters: Cutter[]): WorldSink => {
    const by = box || share.length > 0 || one.length > 0 ? [...cutters, ...share, ...one, ...(box ? [box] : [])] : cutters;
    return by.length > 0 ? cutSink(sink, allOf(by), tol, lap, lap * STRIP.lapMost, barOf(w)) : sink;
  };
  // A Flier's Dive (dive.ts): the pale line with the break, its two ends short of the closed ends (no dark is laid here to close them over it).
  const broken = spentAsked(it) ? null : diveOf(it, card, sink);
  if (broken && card.kind === 'round') rimStroke(layer(less(all), n.palette.bright, 1), card, n.outsetL - w.dark, w.pale, broken.room, 1);
  else stroke(layer(less(all), n.palette.bright, 1), card, n.outsetL - w.dark, w.pale);
  if (hole) sideLines(layer(less(walls), STRIP.line, 1), hole, card, n.outsetL, w.pale);
}

/**
 * A box of the sink (`laidBox`, `riderBox`), read at once and not kept: its four numbers added to `into`
 * where it holds ground. False: its numbers are no numbers, and nothing is to be laid (the PICK of
 * lineOf). A box with no width or no height holds no body and cuts nothing.
 */
function boxInto(b: LaidBox, into: LaidBox[]): boolean {
  if (!Number.isFinite(b.x0) || !Number.isFinite(b.y0) || !Number.isFinite(b.x1) || !Number.isFinite(b.y1)) return false;
  if (b.x1 > b.x0 && b.y1 > b.y0) into.push({ x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 });
  return true;
}

/** A sink that lays every shape at a share of its strength: a step of a fade (box-fade.ts). All else is the sink's own. */
function faint(sink: WorldSink, strength: number): WorldSink {
  const out = Object.create(sink) as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  out.add = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => sink.add(shape, x, y, sx, sy, rot, colour, alpha * strength, p0, p1);
  return out;
}

/**
 * Whether a box grown by `g` reaches the square about a card's grown shape (`outset`): a box that does not
 * cuts no line of it and fades none, and is asked of no piece.
 */
function reaches(b: LaidBox, card: Card, outset: number, g: number): boolean {
  let x = card.x;
  let y = card.y;
  let r = card.r + outset;
  if (card.kind === 'lane') {
    const frame = laneFrame(card);
    x = (card.x + card.x2) / 2;
    y = (card.y + card.y2) / 2;
    r += frame.len / 2 + Math.max(frame.reach, card.r);
  }
  return b.x0 - g < x + r && b.x1 + g > x - r && b.y0 - g < y + r && b.y1 + g > y - r;
}

/**
 * THE EDGES OVER THE WEAPONS' EFFECTS (the lead's order of Dec 6, 2026, 10:03 PM MT: "the two edge lines of
 * every danger mark are drawn above every weapon shape ... paint the dark outer and the pale inner line
 * alone, no fill, no front, less the makers box and the knights box (never over the rider, never whole over
 * the lords own body)"; the plan, game-plan/ENEMIES-lords.md l.31: "draw marks above weapon effects, never
 * over the rider"; src/contracts/world.ts, WorldItem.edges, WorldSink.riderBox and WorldSink.laidBox): the
 * item the scene lists ONCE MORE, after the last weapon's shape. Of it the mark's two edge lines alone are
 * laid, the last strokes of the first listing a second time, part for part (edgeLines): the same card, the
 * same widths, the same colours, cut by the same hole, the same walls and the same share of a cast, so the
 * lines of a picture are the same with a weapon's shape under them and with none, and they hold no number
 * of their own. Never the wash, the fill, the front, a fuse, a shadow nor a notch.
 * NEVER OVER THE RIDER: a sink without `riderBox` cannot say where he is painted, and NOTHING is laid (the
 * contract's sentence); a box, the lines less that box, by the cut of a holed mark (hole.ts).
 * OFF THE MAKER'S PAINTED BODY: an item with a `maker` asks `laidBox` of it, and the lines are laid less
 * that box too. Each box is the sink's own: it is read at once, before the next asking, and not kept.
 * THE CUT ENDS IN A FADE (the lead's order of Dec 7, 2026, 3:12 AM MT: "where a line of a mark is cut at a
 * box (the knight, the maker) it ends square today, a stump. The cut ends in a fade over a short length";
 * numbers.ts, EDGE_FADE; box-fade.ts): nothing in a box as before; beyond the fade's length from every box
 * the lines whole; between, the same lines laid once a step at that step's strength, weaker toward the box.
 * A faded step lies beside its neighbours and over nothing (twice is darker); within it the dark edge
 * still reaches under the pale one to its middle (darkWide), as in the whole line, so the two never part.
 * PICKS (the contract: "null from either: no picture laid there, yours to say"; ENEMIES-lords.md l.31 names
 * no such case):
 *  - `riderBox()` null (no picture of the knight laid in this picture): the lines whole. To undo: return
 *    there.
 *  - a maker and a sink without `laidBox`: NOTHING, as the pale line's rule 4 (addendum 029); `laidBox`
 *    null (the maker is gone from the picture): the lines whole.
 *  - a box whose numbers are no numbers, either one: NOTHING (lineOf's PICK).
 *  - THE ACCENT of a strike's first tick is worn as the first listing wears it (the dark edge laid pale):
 *    this listing lies over the first, and a dark edge here would paint the accent out of every picture.
 *    A spent strike wears none, as under the weapons. To undo: give `false` to edgeLines.
 *  - a hole's two sides are an edge of the mark: laid as the first listing lays them last, in the strip's
 *    thin ivory, cut by the walls and the two boxes.
 * OFF EVERY BODY AND EVERY HEALTH MARK (the lead's order of Dec 7, 2026, 3:12 AM MT, row (2): "both lines are
 * to be left out of the box of EVERY body laid in the picture and of every health mark (addendum 029 rules 3
 * and 5: today the rim crosses the foes and their bars) ... your cut then reads a list of boxes where it
 * reads two today, each end with the fade"; src/contracts/world.ts, WorldSink.coverBox): the sink's
 * `coverBox` is walked from 0 to the first null, each answer read at once (the box is the sink's own, used
 * again at the next asking), and the lines are laid less every one, each end with the fade. Over a foe
 * stands then only what addendum 029 ruled: the pale line of the listing with `line` (lineOf), not this.
 * A sink without `coverBox` cannot say the boxes: NOTHING is laid (the contract's sentence). The maker's
 * own box of this picture is among the door's; its grown box is asked of `laidBox` as before.
 * PICKS (the contract and the order name no such case):
 *  - a box of the door whose numbers are no numbers: NOTHING of the item, as either other box.
 *  - a door that never says null: the walk ends past EDGE_FADE.mostBoxes and NOTHING is laid (numbers.ts).
 *  - a box that reaches no line of this mark, grown by the fade's length, is dropped before the cut
 *    (edgesLess, reaches), so a crowd far from a mark costs it one test of four numbers a box.
 * A throw of any word of the sink is caught by the row's guard (index.ts), which lays nothing for it.
 */
function edgesOf(it: WorldItem, sink: WorldSink): void {
  if (!sink.riderBox || !sink.coverBox) return;
  const read: LaidBox[] = [];
  const rider = sink.riderBox();
  if (rider && !boxInto(rider, read)) return;
  if (it.maker !== undefined) {
    if (!sink.laidBox) return;
    const made = sink.laidBox(it.maker);
    if (made && !boxInto(made, read)) return;
  }
  // Every body laid in the picture and every health mark: from 0 to the first null, each read at once.
  let i = 0;
  for (let b = sink.coverBox(i); b; b = sink.coverBox(i)) {
    if (!boxInto(b, read)) return;
    i += 1;
    if (i > EDGE_FADE.mostBoxes) return;
  }
  edgesLess(it, sink, read, EDGE_FADE.steps);
}

/**
 * The two edge lines of a danger mark, and a hole's line, left out of these boxes (each holds ground, its
 * numbers numbers: boxInto) and faded toward them in so many steps (box-fade.ts). The boxes are a list of
 * any length (the lead's order of Dec 7, 2026, 3:12 AM MT, row (2)); no step, the cut ends square at a
 * box's sides as it did before the fade. edgesOf reads the boxes of the sink and lays by this.
 */
export function edgesLess(it: WorldItem, sink: WorldSink, read: readonly LaidBox[], steps: number): void {
  // The card, the cuts and the accent as the first listing has them (dangerOf).
  const first = cardFor(it);
  const spent = !patchOf(it, first) && spentAsked(it);
  const card = printed(it, first, spent);
  const n = numbersFor(sink);
  const w = widths(n, sink.pointL, true, sink.pixelL);
  const tol = w.pale * STRIP.rimOff;
  const { walls, hole, all } = cutsOf(it, card.kind !== 'lane', n, tol);
  if (!walls) return;
  const cast = patchOf(it, card) ? castOf(it, card) : null;
  const share = cast ? shareOf(cast, n.outsetL) : NO_CUT;
  if (!share) return;
  // The lines of a piece of a bent bolt are the one line's: its share of the one outline alone (dangerOf).
  const one = oneOf(it, card, n.outsetL, spent);
  // What cuts the mark under the bodies cuts its two lines here, in the same order.
  const cuts = share.length > 0 || one.length > 0 ? [...all, ...share, ...one] : all;
  const lap = lapOf(sink);
  // The fade's length, and the boxes near enough to cut a line of this mark or to fade one.
  const length = EDGE_FADE.inLines * (w.dark + w.pale);
  const boxes = read.filter((b) => reaches(b, card, n.outsetL, length));
  // A Cinder Hatchet burst can cover the moving end inside the Crucible
  // rim. Restore only that burning tip over weapons, not ash or floor wash.
  if (!spent && it.state === 'crucibleFuse' && card.kind === 'round') {
    const fuse = fusesOf(it, card, sink);
    if (fuse && fuse.left > 0 && fuse.left < fuse.count) {
      const by = [...cuts, ...boxFade(boxes, 0, 0)[0]!.cutters];
      const into = by.length ? cutSink(sink, allOf(by), tol, lap, lap * STRIP.lapMost, barOf(w)) : sink;
      fuseMarks(card, fuse, into, n, w, true);
    }
  }
  // Courtyard pillars cover the floor but don't stop the Warlock's orb.
  // Carry just its moving lock across them, with the same body and bar cuts.
  if (!spent && it.card === 'Tri-Orb Barrage, Brimstone Warlock' && it.form === 'tell' && card.kind === 'lane') {
    const by = [...cuts, ...boxFade(boxes, 0, 0)[0]!.cutters];
    const into = by.length ? cutSink(sink, allOf(by), tol, lap, lap * STRIP.lapMost, barOf(w)) : sink;
    laneFront(card, it.t, false, () => {}, layer(into, n.edge, 1), layer(into, n.palette.bright, 1),
      w, n.outsetL - w.dark - w.pale / 2);
  }
  // Last Draught's outline stays locked while the wash and coals move.
  // Keep those live coals above circular cuts, never over a body or bar.
  if (!spent && it.lordMark && it.card === 'A7' && it.form === 'live' && card.kind === 'wedge') {
    const by = [...cuts, ...boxFade(boxes, 0, 0)[0]!.cutters];
    const into = by.length ? cutSink(sink, allOf(by), tol, lap, lap * STRIP.lapMost, barOf(w)) : sink;
    lordStrike({ ...it, line: undefined, edges: undefined }, card, into, n, w);
  }
  // The killing weapon can still cover the floor for much of the short tell.
  // Restore only the opaque moving edge and coals, never the wash or glow.
  if (!spent && it.card === CINDER_FALL && it.form === 'tell' && card.kind === 'round') {
    const by = [...cuts, ...boxFade(boxes, 0, 0)[0]!.cutters];
    const into = by.length ? cutSink(sink, allOf(by), tol, lap, lap * STRIP.lapMost, barOf(w)) : sink;
    const outer = card.r + n.outsetL;
    const r = Math.min(outer - w.dark - w.pale / 2, diskShare(it.t) * outer);
    diskHead(card, r, layer(into, n.edge, 1), layer(into, n.palette.bright, 1), w);
    cinderFall({ ...it, line: undefined, edges: undefined }, into);
  }
  // Gems and kill effects cover the feet without registering a body box.
  // Restore only the unspent splash above them, still cut by rider and terrain.
  if (!spent && it.card === CINDER_FALL && it.form === 'live' && card.kind === 'round') {
    const rider = sink.riderBox?.();
    const hole = rider && boxHole(rider.x0, rider.y0, rider.x1, rider.y1);
    const by = hole ? [...cuts, lessOf(sidesOf(hole))] : cuts;
    const into = by.length ? cutSink(sink, allOf(by), tol, lap, lap * STRIP.lapMost, barOf(w)) : sink;
    cinderFall({ ...it, line: undefined, edges: undefined }, into);
  }
  const accent = !spent && strikesNow(it, sink);
  const broken = spent ? null : (diveOf(it, card, sink)?.room ?? null);
  // THE FADING BOX (the lead's ruling of Dec 7, 2026, 5:20 AM MT; edge-fade.ts): the lines laid once, each
  // cut end one `fade` along the line. The kite of a closing wedge is a JOIN of the line (the lead's word of
  // Dec 7, 2026, 8:09 AM MT: "the fade on a closing wedge as ONE part"; edge-fade.ts, the file's head): for
  // it the dark edge is handed bare of the pale line too. Where a line holds another shape that is no piece
  // of a line, or its strokes are not one another's shape for shape, the steps of before (below) lay the
  // whole mark: `fadedLine` says so before it lays a thing. No step: the cut square, as before the fade.
  if (steps >= 1 && length > 0 && boxes.length > 0) {
    const own = (cutters: Cutter[]): WorldSink => (cutters.length > 0 ? cutSink(sink, allOf(cutters), tol, lap, lap * STRIP.lapMost, barOf(w)) : sink);
    // THE GROUND'S LAY of a stroke these cutters part (edge-fade.ts, the file's head; row O2523): what `own`
    // lays of a shape, read by the same words, and the sink under it. None where nothing cuts, or the sink
    // given is itself one that cuts (its cut is not read here: the lines are laid as before).
    const groundOf = (cutters: Cutter[]): Ground | null => {
      if (cutters.length === 0 || cutting(sink, 0, 0, 0)) return null;
      const by = allOf(cutters);
      return { under: sink, of: (l, whole) => cutParts(by, tol, l.shape, l.x, l.y, l.sx, l.sy, l.rot, l.p0, l.p1, whole ? lap : 0, lap * STRIP.lapMost, barOf(w)) };
    };
    const ask = { boxes, length, pad: tol, lap, steps };
    const dark = accent && flashes(sink.flashing) ? n.palette.bright : n.edge;
    // A Flier's Dive (dive.ts): each line with the break; its two closed ends a line of their own, laid after.
    // EVERY LINE ENDS UNDER THE MIDDLE OF THE CLOSED END (the lead's order of Dec 9, 2026, 10:08 AM MT, point 4:
    // "the same cure there if the pale line ends bare"; MEASURED on a kept still of 590289e7: one pale pixel
    // bare in the break beside a closed end, where a body's box reached the ring): the pale line as edgeLines
    // ends it, and the band and the dark line with it, for the fading box lays no stroke that is not, end
    // for end, the band's (edge-fade.ts, fadedLine). The closed end is dark over both lines' breadth, so the
    // dark line's own end shows nowhere.
    const line = (lay: Lay, g: number, wide: number): void => {
      if (broken && card.kind === 'round') rimStroke(lay, card, g, wide, broken, 0.5);
      else stroke(lay, card, g, wide);
    };
    const band = recorded((lay) => line(lay, n.outsetL, w.dark + w.pale));
    const joined = band.some((l) => !l.piece);
    const lines = [
      { colour: dark, laid: recorded((lay) => line(lay, n.outsetL, darkWide(w))), bare: joined ? recorded((lay) => line(lay, n.outsetL, w.dark)) : undefined },
      { colour: n.palette.bright, laid: recorded((lay) => line(lay, n.outsetL - w.dark, w.pale)) },
    ];
    const side = hole ? recorded((lay) => sideLines(lay, hole, card, n.outsetL, w.pale)) : null;
    const caps = broken && card.kind === 'round' ? recorded((lay) => rimCaps(lay, card, n.outsetL, w.dark + w.pale, broken)) : null;
    // Asked of all before any is laid: a mark is laid one way whole.
    if ((!side || side.every((l) => l.piece)) && (!caps || caps.every((l) => l.piece)) && fadedLine(own(cuts), band, lines, ask, groundOf(cuts))) {
      if (caps) fadedLine(own(cuts), caps, [{ colour: n.edge, laid: caps }], ask);
      if (side) fadedLine(own(walls), side, [{ colour: STRIP.line, laid: side }], ask);
      return;
    }
  }
  for (const step of boxFade(boxes, length, steps)) {
    const less = (cutters: Cutter[]): WorldSink => {
      const by = step.cutters.length > 0 ? [...cutters, ...step.cutters] : cutters;
      const cut = by.length > 0 ? cutSink(sink, allOf(by), tol, lap, lap * STRIP.lapMost, barOf(w)) : sink;
      return step.strength < 1 ? faint(cut, step.strength) : cut;
    };
    edgeLines(card, less(cuts), n, w, accent, broken);
    if (hole) sideLines(layer(less(walls), STRIP.line, 1), hole, card, n.outsetL, w.pale);
  }
}

/**
 * The row `hazard`: a danger mark in its tell or its strike; of the item the scene lists a second time
 * with `line` (R123), the mark's pale line alone, never the mark (the contract: "An item with line is never
 * painted as the mark's fill"); and of the item it lists last with `edges`, the mark's two edge lines alone.
 */
export function hazard(it: WorldItem, sink: WorldSink): void {
  // The over-body edge passes would redraw the dashed preview as solid.
  if ((it.edges || it.line) && (firstLightPreview(it) || it.state === 'crossSwoopPreview')) return;
  // `edges` before `line`: the item with both is the edges' listing (the contract, WorldItem.edges).
  if (it.edges) {
    edgesOf(it, sink);
    return;
  }
  if (it.line) {
    lineOf(it, sink);
    return;
  }
  dangerOf(it, sink);
  if (it.state === 'cinderBurst' || it.state === 'cinderCore') paintCinderHusk(it, sink);
}

/**
 * The row `warning`. Four things reach it (src/scenes/level/model.ts, `hazard` and `wallMarks`): the mark of
 * an event of the level (the Stampede lane, the Ring, a Landing ring), which is a tell of the families the
 * plan approved as danger marks (FX6-4 to FX6-7) and is painted as one; the entry marks of a boss's call,
 * which hurt nobody, wear the look `entry` and are a neutral cue; the tell of a thing that will stand
 * solid, which hurts nobody, wears the look `solid` and is a broken tan bracket; and the mark of a hazard
 * with another effect (none: a Dead Fuse, a rally; slow until its maker writes its look), which hurts no
 * rider, wears the look `neutral` and is its footprint's rim in separated neutral pieces, or, where its
 * footprint's word names one (the contract's R71: spark, aura, spot, bracket; the item's `mark`), that
 * family's own form; an aura that says which it is (AURA_WORDS) wears its own form of the aura's.
 */
export function warning(it: WorldItem, sink: WorldSink): void {
  if (it.look === NEUTRAL_LOOK && it.shape === 'ring' && it.id < 0 && it.size2 > 0) {
    if (!it.line && !it.edges) glacierWarning(it, sink);
    return;
  }
  warningOf(it, sink, FADE.inGame);
}

/** Snap back to the promised radius, then settle without spinning the tell backwards. */
export function hexerRelease(it: WorldItem, sink: WorldSink): void {
  const r = it.size * (1 - (1 - SPOT.close) * it.t);
  if (it.state === 'hexerRaise') hexerRoots(sink, it.x, it.y, it.size, 1, it.t);
  brokenMark({ kind: 'round', x: it.x, y: it.y, r, hole: 0 }, sink, NEUTRAL.inner, 'spot', 0, false);
  if (it.look === 'prelateRelease') gateSeal(sink, it.x, it.y, r, 1);
}

/**
 * The row `warning` by hand, with the keys of a neutral patch's harmless fade laid (numbers.ts, FADE; the
 * mapper's row O1883): for the tests and the dev page, whatever `FADE.inGame` says (true since the lead's
 * ruling of Dec 7, 2026, 2:33 AM MT: the game's row lays the same). Nothing of the game calls it.
 */
export function fadeByHand(it: WorldItem, sink: WorldSink): void {
  warningOf(it, sink, true);
}

/**
 * The key of its harmless fade an item wears at the tick `now` (numbers.ts, FADE.keys): -1 where it is in no
 * fade (the rules still list it: no `keptUntil`; `now` before its `endAt`; no tick said; a last tick that
 * is not after its end). The share of the fade that is spent is `now` less `endAt` over `keptUntil` less
 * `endAt` (the scene's row O1898), and each key is worn for the same share of it; a tick at or after
 * `keptUntil`, which the scene lists no more, wears the last key and never one that is not there.
 */
export function fadeKeyOf(it: WorldItem, now: number | undefined): number {
  const end = it.endAt;
  const until = it.keptUntil;
  if (now === undefined || end === undefined || until === undefined || !(until > end) || !(now >= end)) return -1;
  const keys = FADE.keys.length;
  return Math.max(0, Math.min(keys - 1, Math.floor(((now - end) * keys) / (until - end))));
}

function warningOf(it: WorldItem, sink: WorldSink, fade: boolean): void {
  // PICK (addendum 029 rule 6: the line is for the row hazard, "warnings stay as built"; the contract: `line`
  // is absent on every other kind, and "an item with line is never painted as the mark's fill"): an item of
  // this row that carries the word all the same lays nothing, so no warning is ever painted whole above the
  // bodies. To undo: take this line out, and the one test of line.test.ts that names it.
  if (it.line || it.edges) return;
  // The Fox's dust trail (trail.ts): no mark with a card, and nothing of a danger mark's.
  if (it.look === TRAIL.look) {
    trail(it, sink);
    return;
  }
  // The Rallying Roar's gust (gust.ts): litter in motion, no mark with a card.
  if (it.look === GUST.look) {
    gust(it, sink);
    return;
  }
  if (it.look === ENTRY_LOOK || it.look === SOLID_LOOK || it.look === NEUTRAL_LOOK) {
    // A mark that hurts nobody is cut by its hole and by the walls as every mark is, and carries no line: the
    // strip's line says where the safe ground begins in a mark that hurts, and here nothing hurts.
    const entry = it.look === ENTRY_LOOK;
    const card = entry ? null : cardFor(it);
    const n = numbersFor(sink);
    const rim = widths(n, sink.pointL, false, sink.pixelL);
    const tol = rim.pale * STRIP.rimOff;
    // An entry mark drawn inward of its item's place is cut by the ring and by the walls' bodies alone: the
    // walls' shadow is told from the item's own place (wall-cut.ts, wedges), which is not the drawing's.
    const { walls, all } = cutsOf(it, card ? card.kind !== 'lane' : !ringNamed(it), n, tol);
    if (!walls) return;
    const into = all.length > 0 ? cutSink(sink, allOf(all), tol, lapOf(sink), lapOf(sink) * STRIP.lapMost) : sink;
    if (!card) {
      entryMark(it, into, entry && ENTRY_BROAD.inGame);
      return;
    }
    if (it.look === NEUTRAL_LOOK && it.card === CINDER_FALL) return cinderAsh(it, into);
    if (it.look === NEUTRAL_LOOK && bileFade(it, into)) return;
    if (it.look === NEUTRAL_LOOK && formationStep(it, into, rim.dark)) return;
    const form = formOf(it, card);
    // The aura's pale inside is a word of its own in the data's picks (numbers.ts, PICK 33); every other form's is the cue's off-white.
    // Of the auras that say which they are, the howl's and the toll's are words of their own (PICK 86 (a)).
    const aura = isAura(form);
    const pale = it.look === SOLID_LOOK ? SOLID.tan : form === 'aura.howl' ? NEUTRAL.auraHowl : form === 'aura.toll' ? NEUTRAL.auraToll : aura ? NEUTRAL.aura : NEUTRAL.inner;
    // A neutral patch in its harmless fade (numbers.ts, FADE): the key of this tick, where the keys are asked.
    const key = fade && it.look === NEUTRAL_LOOK ? fadeKeyOf(it, sink.now) : -1;
    if (packedRidge(it, into)) return;
    comingRidge(it, into);
    hartHusk(it, into);
    if (it.mark === 'patch') briarSnag(it, into, key);
    if (it.mark === 'patch.cross') {
      hexCross(it, into);
      if (it.keptUntil !== undefined) return;
    }
    if (it.look === NEUTRAL_LOOK && card.kind === 'round' && !card.hole) {
      if (form === 'spot' && it.state !== 'gateRaise') eliteCall(it, into);
      if (form === 'aura.chime' && it.card === 'Harmonic Cadence, Chime Caller' && it.form === 'live' &&
          sink.now !== undefined && it.liveAt !== undefined && it.endAt !== undefined &&
          it.liveAt <= sink.now && sink.now < it.endAt)
        cadence(into, card.x, card.y, card.r, it.flags & REDUCE_MOTION_BIT ? .5 : spentOf(it, sink));
    }
    const cue = form === 'bracket' && it.shape === 'capsule' && ridge(it) ? 'ridge' : form;
    brokenMark(card, into, pale, cue, it.t, it.form === 'live', aura ? auraClear(it) : 0, key);
    // The closing rim crosses the corners of the Prelate's square.
    if (it.state === 'gateRaise') eliteCall(it, into);
    if (it.mark === 'aura.sun') standardLA4(it, into);
    return;
  }
  dangerOf(it, sink);
}

/**
 * The entry mark by hand, with the broad line (`broad`) asked or not, cut by the walls as `warning` cuts it:
 * for the tests and the dev page, while `ENTRY_BROAD.inGame` is false (numbers.ts, PICK 53: the broad line is
 * kept, off). Nothing of the game calls it.
 */
export function entryByHand(it: WorldItem, sink: WorldSink, broad: boolean): void {
  if (it.line || it.edges) return;
  const n = numbersFor(sink);
  const tol = widths(n, sink.pointL, false, sink.pixelL).pale * STRIP.rimOff;
  const { walls, all } = cutsOf(it, !ringNamed(it), n, tol);
  if (!walls) return;
  entryMark(it, all.length > 0 ? cutSink(sink, allOf(all), tol, lapOf(sink), lapOf(sink) * STRIP.lapMost) : sink, broad);
}

/** A line of a neutral cue: its graphite outer, and its inner (off-white, or a solid's tan) one dark edge short of every side. */
interface CueLine { readonly wide: number; readonly dark: number; readonly outer: Lay; readonly inner: Lay }

/** A straight piece of a cue's line from `a` to `b` along the way `ux, uy`, its middle `off` to the left of that way. */
function cuePiece(c: CueLine, x: number, y: number, ux: number, uy: number, a: number, b: number, off: number): void {
  const from = Math.min(a, b);
  const to = Math.max(a, b);
  const rot = Math.atan2(uy, ux);
  const lay = (l: Lay, f: number, t: number, w: number): void => {
    if (!(t > f) || !(w > 0)) return;
    const m = (f + t) / 2;
    l('box', x + ux * m - uy * off, y + uy * m + ux * off, t - f, w, rot);
  };
  lay(c.outer, from, to, c.wide);
  lay(c.inner, from + c.dark, to - c.dark, c.wide - c.dark * 2);
}

/**
 * A lozenge of a cue from `from` to `to` along the bearing `a` about x, y, `half` to each side at its middle:
 * the graphite one, and the inner one a dark edge within it on every side. Each is two triangles base to
 * base, the one that points out first (the cut knows a triangle: hole.ts, cut), each base `lap` beyond the
 * middle on its own sides' lines, so that no bare line lies across the lozenge; its two points stand.
 */
function cueLozenge(c: CueLine, x: number, y: number, a: number, from: number, to: number, half: number, lap: number, core = true): void {
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const mid = (from + to) / 2;
  const lay = (l: Lay, q: number, p: number): void => {
    if (!(q > 0) || !(p > 0)) return;
    const high = q + lap;
    const base = (2 * p * high) / q;
    l('tri', x + ux * (mid + (q - lap) / 2), y + uy * (mid + (q - lap) / 2), high, base, a);
    l('tri', x + ux * (mid - (q - lap) / 2), y + uy * (mid - (q - lap) / 2), high, base, a + Math.PI);
  };
  const q = (to - from) / 2;
  if (!(q > 0) || !(half > 0)) return;
  lay(c.outer, q, half);
  // `core` false: flat, the dark colour alone (a fade's last key: numbers.ts, FADE).
  if (!core) return;
  // The same lozenge drawn in by the dark edge at right angles to each side.
  const side = Math.hypot(half, q);
  lay(c.inner, q - (c.dark * side) / half, half - (c.dark * side) / q);
}

/**
 * A fang of a cue on the bearing `a` about x, y (numbers.ts, AURA_HOWL): a pointed tooth, the two ends of its
 * base on the radius `rim`, `half` to each side of the bearing, its point at the radius `tip` toward the
 * middle: the graphite one, and the inner one a dark edge within it on each of its three sides (none where
 * the tooth is too small to hold it).
 */
function cueFang(c: CueLine, x: number, y: number, a: number, rim: number, tip: number, half: number): void {
  if (!(half > 0) || !(rim > half)) return;
  const base = Math.sqrt(rim * rim - half * half);
  const high = base - tip;
  if (!(high > 0)) return;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  c.outer('tri', x + ux * (base - high / 2), y + uy * (base - high / 2), high, half * 2, a + Math.PI);
  // The same tooth drawn in by the dark edge at right angles to each side: the share of it about the middle
  // of the circle that touches its three sides.
  const k = 1 - (c.dark * (half + Math.hypot(half, high))) / (half * high);
  if (!(k > 0)) return;
  const within = base - c.dark;
  c.inner('tri', x + ux * (within - (k * high) / 2), y + uy * (within - (k * high) / 2), k * high, k * half * 2, a + Math.PI);
}

/** A piece of a cue's line on a circle, its middle at the radius `r`. */
function cueArc(c: CueLine, x: number, y: number, r: number, from: number, to: number, core = true): void {
  if (!(r > 0)) return;
  const short = c.dark / r;
  arcLine(c.outer, x, y, r, from, to, c.wide);
  if (core) arcLine(c.inner, x, y, r, from + short, to - short, c.wide - c.dark * 2);
}

/**
 * A key of a neutral patch's harmless fade (numbers.ts, FADE; game-plan/ENEMIES-behaviours.md l.543: "tips
 * unhook, fold and become flat leaf scraps"): each of the cue's arcs as one piece under its own middle, IN
 * PLACE on the radius of the live line's middle, at the key's share of the live arc's length and of the
 * line's breadth: an arc, or a lozenge that lies along the circle. No piece reaches further out or further
 * in than the live cue does, and none lies at the snag's middle.
 */
function fadeKey(card: { readonly x: number; readonly y: number; readonly r: number }, live: CueLine, key: (typeof FADE.keys)[number], lap: number): void {
  const rim = card.r - live.wide / 2;
  // The key's own line: the cue's, its breadth and its dark edge at the key's share.
  const c: CueLine = { ...live, wide: live.wide * key.line, dark: live.dark * key.line };
  // In place: every piece's middle on the radius of the live line's middle (numbers.ts, FADE).
  const r = rim;
  const long = CUE.arcDeg * RAD * rim * key.long;
  if (!(r > 0) || !(long > 0)) return;
  for (let i = 0; i < CUE.arcs; i++) {
    const mid = CUE.firstDeg * RAD + (TURN * i) / CUE.arcs + (CUE.arcDeg * RAD) / 2;
    if (key.leaf) cueLozenge(c, card.x + Math.cos(mid) * r, card.y + Math.sin(mid) * r, mid + HALF, -long / 2, long / 2, (c.wide * FADE.broad) / 2, lap, key.core);
    else cueArc(c, card.x, card.y, r, mid - long / r / 2, mid + long / r / 2, key.core);
  }
}

/**
 * A mark that hurts no rider, as the broken rim of its footprint: the tell of a thing that will stand solid
 * (game-plan/ENEMIES-behaviours.md l.562, the Sand Ridges: "neutral broken tan bracket bounds a 1.50 L ridge
 * ... No arrows, red fill or glow spilling outside the footprint"; "Keep the bracket static", l.563) and the
 * mark of a hazard with another effect (the look `neutral`). Every piece is a line with the cue's graphite
 * edge on all its sides (GAME-PLAN-settings.md l.120) and `inner` within: a solid's tan (numbers.ts, SOLID;
 * the lead's ruling of Dec 3, 2026, 11:34 AM MT: "the pieces tan, the edge as your other marks carry it"),
 * a neutral's off-white. No wash, no fill, no front, no glow, no arrow, no closed outline and no point at an
 * origin (l.119; LEAD-RULINGS.md l.377, LR290 (1) and (2)); not grown, and every line lies inside the
 * footprint (settings l.138: "Harmless cues are not grown").
 * The forms (formOf), each steady but where the plan words a motion:
 *   - `ridge` follows the actual round ends of the LA4 solid.
 *   - `bracket` on a lane: on the rectangle that
 *     holds the capsule, at each end the back across the whole end and, parted from it by a gap, a dash along
 *     each long side (numbers.ts, BRACKET; the lead's ruling of 12:16 PM MT): no piece has a corner, so none
 *     is an arrow head at any angle, and the long middle is bare. Steady (l.563).
 *   - `plain` on a lane: a dash in the middle of each half of each straight side, its ends bare. Steady.
 *   - `plain` and `bracket` on a circle, and on a ring on its outer rim and, where its band has room, on its
 *     hole's: separated arcs, the cue's own (CUE; LR290 (2): "A ring-shaped cue is broken into separated
 *     segments"). On a wedge: separated pieces that never meet, an arc in the middle of each half of its rim
 *     (and of its hole's rim, where the band has room) and a dash in the middle of each side; its corners
 *     and its apex are bare, so that no two pieces stand as an arrow head. Steady.
 *   - `spark` on a whole circle (ENEMIES-behaviours.md l.303; numbers.ts, SPARK): separate lozenges on the
 *     bearings of a star, long and short by turns, none reaching the centre, the star turned by its own
 *     place; they grow in the tell ("a growing neutral spark") and are whole in the strike.
 *   - `aura` on a whole circle (ENEMIES-behaviours.md l.784; ENEMIES-elites.md l.43; numbers.ts, AURA):
 *     short segments with bare notches between them, the rim running out to its radius over the tell
 *     ("expands with notched shield-rim ticks"), whole in the strike. Where the item says the radius its
 *     line begins clear of (`clear`; auraClear), the rim begins that and the line's breadth out, so that
 *     no part of the line lies under the small bar of the body it stands about.
 *     An aura that says which it is (AURA_WORDS; numbers.ts, PICK 86) keeps that run and that clear radius;
 *     `aura.howl` adds a fang in each notch, `aura.toll` is the aura's own form, `aura.sun` is rays alone,
 *     `aura.chime` straight dashes on the sides of an octagon.
 *   - `spot` on a whole circle (ENEMIES-behaviours.md l.367, l.378; numbers.ts, SPOT): the cue's three arcs,
 *     turning and drawing in over the tell ("broken rings rotate toward the centres").
 * `t` is the share of the tell gone and `live` the strike, as the item says them: no clock of the painter's.
 */
function brokenMark(card: Card, sink: WorldSink, inner: number, form: Form | 'ridge', t: number, live: boolean, clear = 0, fade = -1): void {
  const n = numbersFor(sink);
  const w = widths(n, sink.pointL, false, sink.pixelL);
  const line = (room: number): CueLine | null => {
    const wide = Math.min(w.dark * CUE.widthInDarks, room * BRACKET.mostOfRoom);
    return wide > 0 ? { wide, dark: Math.min(w.dark, wide / CUE.widthInDarks), outer: layer(sink, NEUTRAL.outer, 1), inner: layer(sink, inner, 1) } : null;
  };
  /** How far a motion of the tell has run: the share of the tell gone, the whole of it in the strike. */
  const run = live ? 1 : t > 0 ? Math.min(t, 1) : 0;
  if (card.kind === 'lane') {
    // The lane's own frame: of a rectangle said whole, its own way and its own half length (shapes.ts, laneFrame).
    const { len, turn, reach } = laneFrame(card);
    const ux = Math.cos(turn);
    const uy = Math.sin(turn);
    const mx = (card.x + card.x2) / 2;
    const my = (card.y + card.y2) / 2;
    const h = len / 2 + reach;
    const c = line(Math.min(card.r, h));
    if (!c) return;
    if (form !== 'bracket' && form !== 'ridge') {
      // The straight sides alone, which lie in a round-ended lane too: a dash in the middle of each half.
      const dash = (len / 2) * BRACKET.along;
      if (!(dash > 0)) return;
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) cuePiece(c, mx, my, ux, uy, sx * (len / 4 - dash / 2), sx * (len / 4 + dash / 2), sy * (card.r - c.wide / 2));
      }
      return;
    }
    // The dash ends short of the middle by half the bare floor the two brackets keep between them.
    const near = (form === 'ridge' ? reach : c.wide) + c.wide * BRACKET.gap;
    const dash = Math.min(c.wide * BRACKET.dash, h - near - (c.wide * BRACKET.bare) / 2);
    for (const sx of [-1, 1]) {
      if (form === 'ridge') {
        // A horse can turn around the cap inside the old square corners.
        const face = turn + (sx < 0 ? Math.PI : 0);
        cueArc(c, mx + ux*sx*len/2, my + uy*sx*len/2, card.r - c.wide/2,
          face - Math.PI/2, face + Math.PI/2);
      } else {
        cuePiece(c, mx + ux * sx * (h - c.wide / 2), my + uy * sx * (h - c.wide / 2), -uy, ux, -card.r, card.r, 0);
      }
      // the dashes: along each long side, a gap from the back, so that no piece has a corner
      if (dash > c.dark * 2) for (const sy of [-1, 1]) cuePiece(c, mx, my, ux, uy, sx * (h - near - dash), sx * (h - near), sy * (card.r - c.wide / 2));
    }
    return;
  }
  const whole = card.kind === 'round' && !(card.hole > 0);
  if (whole && form === 'spark') {
    // The cue's line is no wider than the floor between two rays at their inner ends.
    const from = card.r * SPARK.from;
    const c = line(Math.min(card.r, (TURN * from) / SPARK.rays));
    if (!c) return;
    // The star's own turn, of its place alone (trail.ts, grain): the same at every step, since the pop does not move.
    const turn = grain(card, 0) * ((TURN * 2) / SPARK.rays);
    const lap = lapOf(sink);
    for (let i = 0; i < SPARK.rays; i++) {
      const a = CUE.firstDeg * RAD + turn + (TURN * i) / SPARK.rays;
      const to = from + (card.r * (i % 2 === 0 ? SPARK.long : SPARK.short) - from) * (SPARK.grown + (1 - SPARK.grown) * run);
      if (to - from > c.dark * 2) cueLozenge(c, card.x, card.y, a, from, to, (c.wide * SPARK.broad) / 2, lap);
    }
    return;
  }
  if (whole && isAura(form)) {
    // Where the rim begins: a share of its radius, or, where the item says the radius the whole line stands
    // clear of when it begins (`clear`, auraClear), that and the line's own breadth if that is farther out;
    // never past its radius. From there it runs out by the same share of the way on every step of the tell.
    // An aura that says which it is (numbers.ts, PICK 86) begins as far out as its own innermost paint needs
    // to stand clear: a fang's or a ray's point, the middle of a straight dash's inner edge.
    const before = card.r * AURA.from;
    const told = clear > 0 ? line(Math.max(before, clear)) : null;
    const corner = Math.PI / AURA_CHIME.sides;
    const needs = !told ? 0
      : form === 'aura.sun' ? clear / (1 - AURA_SUN.long)
        : form === 'aura.chime' ? (clear + told.wide) / Math.cos(corner)
          : form === 'aura.howl' ? Math.max(clear + told.wide, clear / (1 - AURA_HOWL.fang))
            : clear + told.wide;
    const from = told ? Math.min(card.r, Math.max(before, needs)) : before;
    const r = from + (card.r - from) * run;
    const c = line(r);
    if (!c) return;
    if (form === 'aura.sun') {
      // The sunburst (ENEMIES-elites.md l.273): rays alone, long and short by turns, each outer point on the rim;
      // none reaches in past the radius told.
      const lap = lapOf(sink);
      for (let i = 0; i < AURA_SUN.rays; i++) {
        const inner = Math.max(r * (1 - (i % 2 === 0 ? AURA_SUN.long : AURA_SUN.short)), clear);
        if (r - inner > c.dark * 2) cueLozenge(c, card.x, card.y, (TURN * i) / AURA_SUN.rays, inner, r, (c.wide * AURA_SUN.broad) / 2, lap);
      }
      return;
    }
    if (form === 'aura.chime') {
      // The octagon (l.552): a straight dash on the middle of each side, the side's outer edge its own; the
      // corners, which lie on the rim, are bare.
      const middle = r * Math.cos(corner) - c.wide / 2;
      const half = r * Math.sin(corner) * AURA_CHIME.along;
      for (let i = 0; i < AURA_CHIME.sides; i++) {
        const a = (TURN * i) / AURA_CHIME.sides;
        cuePiece(c, card.x + Math.cos(a) * middle, card.y + Math.sin(a) * middle, -Math.sin(a), Math.cos(a), -half, half, 0);
      }
      return;
    }
    for (let i = 0; i < AURA.segments; i++) {
      const a = AURA.firstDeg * RAD + (TURN * i) / AURA.segments;
      cueArc(c, card.x, card.y, r - c.wide / 2, a, a + AURA.segmentDeg * RAD);
    }
    if (form === 'aura.howl') {
      // The fangs (l.120): one in each bare notch, on its middle bearing, its base on the rim.
      const notch = TURN / AURA.segments - AURA.segmentDeg * RAD;
      for (let i = 0; i < AURA.segments; i++) {
        const a = (AURA.firstDeg + AURA.segmentDeg) * RAD + notch / 2 + (TURN * i) / AURA.segments;
        cueFang(c, card.x, card.y, a, r, Math.max(r * (1 - AURA_HOWL.fang), clear), (r * notch * AURA_HOWL.ofNotch) / 2);
      }
    }
    return;
  }
  const arcs = (r: number, turned: number, c: CueLine): void => {
    const half = (CUE.arcDeg * RAD) / 2;
    for (let i = 0; i < CUE.arcs; i++) {
      const mid = CUE.firstDeg * RAD + turned + (TURN * i) / CUE.arcs + half;
      cueArc(c, card.x, card.y, r, mid - half, mid + half);
    }
  };
  if (whole && form === 'spot') {
    const r = card.r * (1 - (1 - SPOT.close) * run);
    const c = line(r);
    if (c) arcs(r - c.wide / 2, TURN * SPOT.turn * run, c);
    return;
  }
  if (card.kind === 'round' || card.half >= Math.PI) {
    const band = card.hole > 0 ? card.r - card.hole : card.r;
    const c = line(band);
    if (!c) return;
    // The plain rim of a whole circle in its harmless fade: the key's pieces in the arcs' place (fadeKey).
    const key = whole && form === 'plain' && fade >= 0 ? FADE.keys[Math.min(fade, FADE.keys.length - 1)] : undefined;
    if (key) {
      fadeKey(card, c, key, lapOf(sink));
      return;
    }
    arcs(card.r - c.wide / 2, 0, c);
    // The hole's rim, where the band holds two lines and floor between them; its arcs stand between the outer ones.
    if (card.hole > 0 && band > c.wide * 2) arcs(card.hole + c.wide / 2, TURN / CUE.arcs / 2, c);
    return;
  }
  const hole = card.hole > 0 ? card.hole : 0;
  const deep = card.r - hole;
  const c = line(Math.min(deep, card.r * Math.min(card.half, HALF)));
  if (!c) return;
  // No piece touches another: a corner where a rim's piece met a side's would stand as an arrow head, and
  // the plan allows the cue none (ENEMIES-behaviours.md l.562, "No arrows"). Each half of a rim wears one
  // arc in its own middle and each side one dash in its middle, so that the corners, the rim's middle and
  // the apex are bare.
  const turn = card.half * BRACKET.along;
  const along = deep * BRACKET.along;
  for (const side of [-1, 1]) {
    const a = card.dir + side * card.half;
    const mid = card.dir + (side * card.half) / 2;
    // The side's dash lies on the wedge's own side of its edge: to the right of the way out for the side
    // that is turned on from the middle, to the left for the other.
    cuePiece(c, card.x, card.y, Math.cos(a), Math.sin(a), hole + (deep - along) / 2, hole + (deep + along) / 2, -side * (c.wide / 2));
    cueArc(c, card.x, card.y, card.r - c.wide / 2, mid - turn / 2, mid + turn / 2);
    if (hole > 0 && deep > c.wide * 2) cueArc(c, card.x, card.y, hole + c.wide / 2, mid - turn / 2, mid + turn / 2);
  }
}

/** Where an entry mark is drawn, how far its outer lip is from its middle, and how it is turned. */
export interface EntryDrawn { readonly x: number; readonly y: number; readonly r: number; readonly angle: number }

/** The breadth of an entry mark's line: the neutral cue's, or the broad one by its rule (numbers.ts, ENTRY_BROAD). */
function entryLine(w: Widths, broad: boolean): number {
  return broad ? (w.dark * 2 + w.pale * ENTRY_BROAD.pale) / ENTRY_BROAD.left : w.dark * CUE.widthInDarks;
}

/** Whether an entry mark's item names the ring: its wall more than nought, its middle a place other than the item's. */
function ringNamed(it: WorldItem): boolean {
  if (!(it.size2 > 0) || !Number.isFinite(it.size2)) return false;
  const far = Math.hypot(it.x2 - it.x, it.y2 - it.y);
  return Number.isFinite(far) && far > 0;
}

/**
 * WHERE AN ENTRY MARK IS DRAWN (the lead's ruling of Dec 5, 2026, 7:36 AM MT; numbers.ts, PICK 53). The
 * rules' mark stays on the ring wall: the item's `x`, `y`. Where the item names the ring (`x2`, `y2` its
 * middle, `size2` its wall) the DRAWING's middle lies one of its own drawn radii from that point toward the
 * ring's middle, so that the circle stands whole inside the wall and its outer lip touches the wall at the
 * rules' point; and it is turned so that its first arc's middle faces the ring's middle (a GAP then lies at
 * the wall, where the helper steps in), the item's `angle` on from there. The drawn radius is the item's
 * `size` and the line's breadth: `r`.
 * An item that names no ring is drawn on its own place, turned by its own angle: every mark of today.
 * It never throws.
 */
export function entryDrawn(it: WorldItem, sink: WorldSink, broad = false): EntryDrawn {
  const r = it.size + entryLine(widths(numbersFor(sink), sink.pointL, false, sink.pixelL), broad);
  const angle = Number.isFinite(it.angle) ? it.angle : 0;
  if (!ringNamed(it) || !Number.isFinite(r)) return { x: it.x, y: it.y, r, angle };
  const dx = it.x2 - it.x;
  const dy = it.y2 - it.y;
  const far = Math.hypot(dx, dy);
  // Never past the ring's middle (a ring smaller than the mark: no ring of the game).
  const by = Math.min(r, far);
  // The bearing of the first arc's middle on a mark that is not turned.
  const first = (CUE.firstDeg * RAD) + (CUE.arcDeg * RAD) / 2;
  return { x: it.x + (dx / far) * by, y: it.y + (dy / far) * by, r, angle: Math.atan2(dy, dx) - first + angle };
}

/**
 * A neutral cue on a circle (GAME-PLAN-settings.md l.119 and l.120): arcs that never close, each with a
 * graphite outer and an off-white inner; no wash, no front, no countdown. It is not grown (l.138).
 */
function entryMark(it: WorldItem, sink: WorldSink, broad: boolean): void {
  const n = numbersFor(sink);
  const w = widths(n, sink.pointL, false, sink.pixelL);
  const wide = entryLine(w, broad);
  const r = it.size + wide / 2;
  // Drawn inward of the rules' point and turned in where the item names the ring (entryDrawn).
  const at = entryDrawn(it, sink, broad);
  const outer = layer(sink, NEUTRAL.outer, 1);
  const inner = layer(sink, NEUTRAL.inner, 1);
  const half = (CUE.arcDeg * RAD) / 2;
  const line = { wide, dark: w.dark, outer, inner };
  const hunt = it.lordMark && (it.card === 'W4' || it.card === 'G4');
  const notch = hunt || (it.lordMark && it.card === 'V6');
  for (let i = 0; i < CUE.arcs; i++) {
    const mid = at.angle + CUE.firstDeg * RAD + (TURN * i) / CUE.arcs + half;
    if (i === 0 && notch) {
      // Fold just this lip inward. The V is open to the ground, not a
      // coloured pointer, and turns with the three arcs for the whole tell.
      const fold = half * .41;
      const apex = .69 * r;
      const x = at.x + apex * Math.cos(mid), y = at.y + apex * Math.sin(mid);
      cueArc(line, at.x, at.y, r, mid - half, mid - fold);
      cueArc(line, at.x, at.y, r, mid + fold, mid + half);
      for (const sign of [-1, 1]) {
        const a = mid + sign * fold;
        const dx = at.x + r * Math.cos(a) - x, dy = at.y + r * Math.sin(a) - y;
        const len = Math.hypot(dx, dy);
        cuePiece(line, x, y, dx / len, dy / len, -w.dark, len + w.dark, 0);
      }
    } else {
      cueArc(line, at.x, at.y, r, mid - half, mid + half);
      if (it.card === 'Call to Arms, Hollow Herald' || it.card === 'Giant Redcap Cutthroat') {
        // Turn the Glade rim's low dome and leaning stem into each grey dash.
        // The cap grows into the arc, leaving the wall gap and hollow centre clear.
        const c = Math.cos(mid), s = Math.sin(mid);
        const x = at.x + .78 * r * c, y = at.y + .78 * r * s;
        const lean = mid + (i % 2 ? -.16 : .16);
        const footX = x - .15 * r * Math.cos(lean), footY = y - .15 * r * Math.sin(lean);
        outer('box', footX, footY, .44 * r, .22 * r, lean);
        inner('box', footX, footY, .33 * r, .11 * r, lean);
        outer('disc', x, y, .09 * r, .35 * r, mid);
        outer('half', x, y, .25 * r, .35 * r, mid);
        inner('half', x, y, .19 * r, .28 * r, mid);
        outer('disc', x + .085 * r * c - .10 * r * s, y + .085 * r * s + .10 * r * c, .046 * r, .046 * r, 0);
      }
      if (hunt) {
        // Lay the graphite silhouette first: at phone scale the surround
        // of a neighbouring toe can otherwise erase the preceding one.
        const c = Math.cos(mid), s = Math.sin(mid);
        const pad = (along: number, side: number, length: number, width: number, turn: number, edge: boolean): void => {
          const x = at.x + r * (along * c - side * s), y = at.y + r * (along * s + side * c);
          const border = edge ? w.surround : 0;
          (edge ? outer : inner)('disc', x, y, length * r + border, width * r + border, mid + turn);
        };
        for (const edge of [true, false]) {
          pad(.85, 0, .125, .215, 0, edge);
          for (const sign of [-1, 1]) {
            pad(.53, sign * .098, .11, .071, sign * .12, edge);
            pad(.635, sign * .285, .102, .068, sign * .47, edge);
          }
        }
      }
    }
  }
}

/**
 * THE GAPS OF A RING'S BAND: the clear way of each UNBARRED gate (kit/REQUESTS.md R115, ruled yes Dec 4,
 * 2026, 1:19 PM MT: "The scene hands `fight.ring.gates` to a painter of `src/world/`; the band is not drawn
 * between the jambs of an unbarred gate"), each as what cuts the band there.
 * The scene's word (its rev for T48, kinds.ts, DrawItem.gates: the rules' own list, BossRing.gates, each
 * `{ dir, open }`: the angle of the gate's middle from the ring's middle, and whether it is unbarred). The
 * contract's item does not carry it yet, so it is read as a thing that may not be there and nothing of it
 * is kept.
 * PICK 55 (R115 names the jambs and no width; src/sim/contract/types.ts, BossRing.gates: "A gate's width is
 * a named number of the data, not a field", and the data holds none yet): THE JAMBS ARE THE FLOORS'
 * BUILDER'S, who paints the gate over this band (src/world/floors/ring-gate.ts: "The two jambs are straight
 * and parallel, so the clear way is the pick at every depth of the wall"; src/world/floors/look.ts,
 * RING_GATE.widthL: his pick under the one name `runner_ring_gate_width_L`). The gap is a straight slot of
 * that width along the gate's own line from the ring's middle, through the band and one band's width past
 * each of its faces (the edges' own lines lie inside the band), on the gate's side of the ring alone. So
 * the band ends where his posts stand, whatever the width becomes. To undo: this function answers no gap.
 * A list that is none, a gate that is no thing, a way that is no number, an `open` that is not `true`, a
 * ring no wider than a gate: no gap, the band whole there (more is drawn, never a picture lost). It never
 * throws.
 */
function gapsOf(it: WorldItem, r: number, bandL: number): Cutter[] {
  const said: unknown = it.gates;
  if (!Array.isArray(said) || said.length === 0) return [];
  const half = RING_GATE.widthL / 2;
  if (!(half > 0) || !(r > half) || !(bandL > 0)) return [];
  // Where the jambs meet the wall's inner face, along the gate's line; the slot from a band's width inside that.
  const from = Math.max(0, Math.sqrt(r * r - half * half) - bandL);
  const to = r + bandL * 2;
  const out: Cutter[] = [];
  for (const g of said as unknown[]) {
    if (typeof g !== 'object' || g === null) continue;
    const { dir, open } = g as { dir?: unknown; open?: unknown };
    if (open !== true || typeof dir !== 'number' || !Number.isFinite(dir)) continue;
    const ux = Math.cos(dir);
    const uy = Math.sin(dir);
    const mid = (from + to) / 2;
    out.push(lessOf(sidesOf({ x: it.x + ux * mid, y: it.y + uy * mid, ux, uy, half: (to - from) / 2, wide: half })));
  }
  return out;
}

/**
 * The row `arena`: a boss's ring. A band of the plan's width outside the wall, a solid thing and no tell:
 * its dark and pale edges lie on the material alone and nothing is filled inside the ring. In the boss's
 * warning it is faint, at the plan's share of its strength (ENEMIES-bosses.md l.78), where the scene and the
 * rules place it; locked, it grows to its whole strength as the wall rises (`t`); when the boss is dead it
 * fades (`t`). Between the jambs of an unbarred gate it is not drawn (R115; `gapsOf`): in every state alike.
 */
export function arena(it: WorldItem, whole: WorldSink): void {
  const r = it.size;
  if (!(r > 0)) return;
  const n = numbersFor(whole);
  const w = widths(n, whole.pointL, false, whole.pixelL);
  // The gaps of its unbarred gates: every part of the band is laid less those, cut as a mark is cut by a wall.
  const gaps = gapsOf(it, r, n.arenaBandL);
  const lap = lapOf(whole);
  const sink = gaps.length > 0 ? cutSink(whole, allOf(gaps), w.pale * STRIP.rimOff, lap, lap * STRIP.lapMost) : whole;
  const t = it.t < 0 ? 0 : it.t > 1 ? 1 : it.t;
  const dead = it.form === 'dead';
  const locked = (it.flags & FLAG_SET) !== 0 && !dead;
  const strength = dead ? 1 - t : locked ? n.arenaWarningShare + (1 - n.arenaWarningShare) * t : n.arenaWarningShare;
  if (!(strength > 0)) return;
  const outer = r + n.arenaBandL;
  const edge = w.dark + w.pale;
  const band: Card = { kind: 'round', x: it.x, y: it.y, r: outer, hole: r };
  // The material between the edges.
  const top = outer - edge;
  sink.add('annulus', it.x, it.y, top, top, 0, locked || dead ? NEUTRAL.band : NEUTRAL.bandWarning, strength, share((r + edge) / top));
  // The ticks that point inward.
  const tick = layer(sink, NEUTRAL.inner, strength);
  const step = (locked || dead ? ARENA_TICKS.stepDeg : ARENA_TICKS.stepDegWarning) * RAD;
  const from = Math.max(ARENA_TICKS.fromL, edge);
  const to = Math.min(ARENA_TICKS.toL, n.arenaBandL - edge);
  if (to > from) {
    const count = Math.round(TURN / step);
    for (let i = 0; i < count; i++) {
      const a = i * step;
      const at = r + (from + to) / 2;
      tick('box', it.x + Math.cos(a) * at, it.y + Math.sin(a) * at, to - from, w.dark * ARENA_TICKS.widthInDarks, a);
    }
  }
  stroke(layer(sink, NEUTRAL.outer, strength), band, 0, w.dark);
  stroke(layer(sink, NEUTRAL.inner, strength), { kind: 'round', x: it.x, y: it.y, r: outer - w.dark, hole: r + w.dark }, 0, w.pale);
}

/** The look of the row `ring` that is the gold cue of an elite going off (src/contracts/world.ts, the row's look `going`). */
export const GOING_LOOK = 'going';

/**
 * The row `ring`, the look `going` (kit/REQUESTS.md R36): the gold cue of an elite going off at a boss's
 * warning. Open arrow heads ahead of him, pointing the way he goes (`angle`), in the elite rim's gold with
 * its dark outside; `size` is his radius. Nothing of it lies over his painted body, nothing is filled,
 * nothing counts down and nothing changes with `t` or with the moment: it is steady for as long as the scene
 * lists it.
 */
export function going(it: WorldItem, sink: WorldSink): void {
  heads(it, sink, false);
}

/** The look of the row `ring` that is the gold cue of an elite coming back (the scene's kinds.ts, RING_COMING). */
export const COMING_LOOK = 'coming';

/**
 * The row `ring`, the look `coming`: the gold edge cue of an elite that comes back after a middle boss
 * (game-plan/ENEMIES-bosses.md l.71). The going's heads, pointing the way he comes (`angle`); `size` is his
 * radius; `x2`, `y2` his drawn place held to the view, under the top strip. While he is outside it the heads
 * lie just inside the edge he comes through; once he is in, ahead of his painted body and clear of it, and beyond
 * the top of his health mark where the list hands it (`size2`). Steady: nothing changes with `t` or with
 * the moment.
 */
export function coming(it: WorldItem, sink: WorldSink): void {
  heads(it, sink, true);
}

/**
 * The measures of the heads of an elite's cue (numbers.ts, GOING) for a body of the radius `r`, the dark
 * line `dark` wide, all in L: one place for them, read by the painter (heads) and by the read of how high
 * the cue stands (comingTopL), so that the two cannot part.
 */
function headMeasures(r: number, dark: number): { wide: number; edge: number; arm: number; turn: number; half: number } {
  return {
    wide: dark * GOING.lineInDarks,
    edge: dark * GOING.edgeInDarks,
    arm: r * GOING.armR,
    turn: GOING.armDeg * RAD,
    // The half length of his painted body, which stands on his point (numbers.ts, GOING): the heads are
    // laid from its middle and the first lies wholly beyond it.
    half: (drawnLengthL(ELITE_CLASS) / eliteRadiusL()) * r / 2,
  };
}

/**
 * HOW FAR OVER THE PLACE A COMING CUE IS LAID FROM ITS HIGHEST PAINT STANDS, in L, 0 or more (the lead's
 * order of Dec 9, 2026, 3:31 AM MT, (4): "THAT REACH IS YOUR NUMBER: state it ... as ONE read of your own
 * (how far up from the place the cue's paint reaches for a radius: your lift and your heads' reach), so that
 * the scene holds by your number and copies no figure of yours"; the name and its hands agreed with the
 * scene builder by mail, 3:31 to 3:35 AM MT). The place is the item's second place (`x2`, `y2`), or his own
 * where that is his own. `size`: his radius as on the item. `pointL`: one point of the screen in L at the
 * picture (the sink's; 0 for no screen): the dark line holds a floor in points, so on a smaller screen the
 * cue stands higher; the sink's two settings do not move this line (widths, `danger` false).
 * It is the lift (half his painted body: the heads' line lies that far over the place) and the upper arm of
 * a head on a level way: the far corner of its square end.
 * HELD FOR every way level or pointing down the screen, and met on a level way; NOT for a way pointing up
 * the screen, where the heads climb his way (tests/world/marks/marks.test.ts holds both against what
 * `coming` lays). The scene asks it on its two level ways alone (src/scenes/level/model.ts, comingWay).
 */
export function comingTopL(size: number, pointL: number): number {
  if (!(size > 0)) return 0;
  const m = headMeasures(size, widths(paintNumbers(), pointL, false).dark);
  return m.half + m.arm * Math.sin(m.turn) + (m.wide / 2) * Math.cos(m.turn);
}

/** The open gold arrow heads of an elite's cue (numbers.ts, GOING and COMING): ahead of him along `angle`. */
function heads(it: WorldItem, sink: WorldSink, edged: boolean): void {
  const r = it.size;
  if (!(r > 0)) return;
  const w = widths(numbersFor(sink), sink.pointL, false, sink.pixelL);
  const rim = eliteRim();
  const { wide, edge, arm, turn, half } = headMeasures(r, w.dark);
  const ax = Math.cos(it.angle);
  const ay = Math.sin(it.angle);
  let first = half + wide / 2 + arm * Math.cos(turn);
  // How far a head's point lies beyond the hindmost paint of that head along his way: the far corner of
  // an arm's square end.
  const inset = arm * Math.cos(turn) + (wide / 2) * Math.sin(turn);
  // His health mark (numbers.ts, COMING.clearInLines): `size2` is how far over his place its top is, 0
  // where he has none or the list hands none. Its top edge lies `over` above the middle of his painted body
  // and reaches `reach` to each side; the farthest of it along his way is `reach * |ax| - over * ay`, and
  // the first head's hindmost paint lies beyond that, so no head of the cue lies on the mark whatever the
  // way he comes. Coming down the mark is behind the line his body already holds and nothing moves; level
  // to a side, a mark no wider than his body is long moves the cue by less than its own line.
  const over = it.size2 - half;
  if (over > 0) {
    const reach = healthHalfWideL(r) || half;
    first = Math.max(first, reach * Math.abs(ax) - over * ay + inset + wide * COMING.clearInLines);
  }
  // How far to a side of the line he comes on the heads' line lies: 0 for his own place.
  let across = 0;
  if (edged) {
    // The edge he comes through: his place held to the view. Where it is his own place he is inside.
    // The first head's hindmost paint then lies on the edge.
    const ex = it.x2 - it.x;
    const ey = it.y2 - it.y;
    const far = Math.hypot(ex, ey);
    // A list that hands no second place leaves it at the ground's own zero (numbers.ts, COMING).
    if (far > 0 && (it.x2 !== 0 || it.y2 !== 0)) {
      first = Math.max(first, ex * ax + (ey + half) * ay + inset);
      // ACROSS HIS WAY the heads are laid from the second place as they are from his own (the lead's
      // ruling of Dec 9, 2026, 2:52 AM MT: "the place of the cue across the line he comes on is held to
      // the view as its place along that line is, so that the whole cue stands inside the side edge"; his
      // order of 3:31 AM MT: "the heads laid from the held place (x2, y2) across his way"; "ONE rule of
      // laying (from the held place, with your lift, as from his own place; no case of its own for the
      // top)"): every head stands on the line through the second place less the lift, along his way. The
      // scene holds the second place inside each side edge across his way (its c541b9ec: by his radius,
      // more than a head reaches to a side), so at a corner the whole cue stands inside the side edge.
      // Until this line the heads took their place across his way from his own place, and at a corner
      // stood half out through the side edge. Along his way nothing is changed. To undo: `across` 0.
      across = ey * ax - ex * ay;
    }
  }
  const bx = it.x - ay * across;
  const by = it.y - half + ax * across;
  // Every dark line first, then every gold one, so that no gold lies under the dark of the head beside it.
  // A line runs from half its width beyond the head's point (the two square ends close the point at the
  // right angle of GOING.armDeg) back along its arm; the gold stops one edge short of each end.
  const lines: readonly (readonly [Lay, number, number])[] = [
    [layer(sink, rim.darkRgb, 1), wide, 0],
    [layer(sink, rim.goldRgb, 1), wide - edge * 2, edge],
  ];
  for (const [lay, width, short] of lines) {
    for (let i = 0; i < GOING.heads; i++) {
      const d = first + r * GOING.stepR * i;
      const px = bx + ax * d;
      const py = by + ay * d;
      for (const side of [-1, 1]) {
        const back = it.angle + Math.PI + side * turn;
        const from = -wide / 2 + short;
        const to = arm - short;
        const mid = (from + to) / 2;
        lay('box', px + Math.cos(back) * mid, py + Math.sin(back) * mid, to - from, width, back);
      }
    }
  }
}
