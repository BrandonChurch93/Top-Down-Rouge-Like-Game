// The marks' dev page of a pack under ice (BUILD-56 point 2; the lead's mail of Dec 4, 2026, 11:07 AM MT):
// two packs of twelve Gargoyle Hounds beside the rider, a ring through the one and a lane through the other,
// drawn through the scene on the one render path of the build with the world's own painters (the door of
// src/world/index.ts, as the app calls it), on the floor of any land. The stills of dev/pack-still.mjs ask
// it for the same moment with and without the marks, with and without the bodies, free and held: what the
// sheet says of a mark it reads from those stills, never from this state.
// Asked `lay: 'dense'`, it lays one pack in their place: the densest the rules leave, as many Boar Raiders as
// the window's cap, over the land's smallest mark (the manager's BUILD-57, 7 (a); dev/pack-places.ts).
//
// The bodies are la1's (the only land with a pack), so the page enters la1 whatever floor is asked: the
// floor is the state's own land's (the scene's stand-in by code for the lands that have no pack yet).
// The state it lays is dev/pack-state.ts's (no pixi there), so that the rides' measure can read under Node
// the very state these stills draw (dev/rides-cover.mjs --dense). It reads no clock and is handed none (the measure times its calls from its own side).
import { Container } from 'pixi.js';
import { createStage, finish } from '../../../core/renderer';
import { kitCardDurationS, kitCardNumber, levels, proseNumber, settingNumber } from '../../../data/index';
import type { State } from '../../../sim/contract/index';
import { createLevelScene } from '../../../scenes/level/index';
import { enter, install } from '../../index';
import { packState, sweepHead, sweepLine } from './pack-state';
import type { Asked } from './pack-state';
import type { CapName } from './pack-places';
import { makerIn } from './maker';
import { rimOver, rimsLaid } from './rim-over';
import type { RimShow } from './rim-over';
import type { RimLine } from './rim';
import { lineGame, linesSeen } from './line-game';
import { edgesGame, edgesSeen } from './edges-game';
import type { EdgesShow } from './edges-game';
import type { LineShow } from './line-game';
import { castOver, stripesOffered } from './patch-cast';
import { trailOver, trailsHanded } from './trail-hand';
import { entriesHanded, entryOver } from './entry-hand';
import { gustOver, gustsHanded } from './gust-hand';
import { chevronsHanded, chevronsOver } from './chevron-hand';
import { laneCardOf } from './lane-lay';
import type { LaneWhich } from './lane-lay';
import { sweepsHanded, sweepsOver } from './sweep-hand';
import { backOf, sweepCardOf } from './sweep-lay';
import type { SweepWhich } from './sweep-lay';
import { teethHanded, teethOver } from './teeth-hand';
import { teethCardOf } from './teeth-lay';
import { tollHanded, tollOver } from './toll-hand';
import { previewRuns, previewsHanded, previewOver } from './preview-hand';
import { PREVIEW_LAY, crossCardOf, lightCardOf } from './preview-lay';
import { tollCardOf, tollTicks } from './toll-lay';
import { sparkOver, sparksHanded } from './spark-hand';
import { shareOf } from '../../../scenes/level/model';
import { statusDrawnAt, statusHanded, statusOver, statusRowsHanded, statusRowsLaid } from './status-hand';
import { CHASE_CASTS, STATUS_CHASE, chaseChanges, chaseEased, chaseMarkBoxes, chaseMeasure, chaseMoves, chaseRun, type ChaseBody, type ChaseMeasure, type ChaseRow, type ChaseStep } from './status-chase';
import { STATUS_CLOSE, STATUS_LAY, STATUS_WALK, type CloseGroup, type CloseList } from './status-lay';
import { STATUS_MARK, statusMarkSizeL } from '../status';
import { pointAsked, statusSizeOnScreenL } from './window-point';
import { BAR_LOW, barChipSizeL, barOfWindow } from './status-bar';
import type { BarStandIn } from './status-bar';
import { sparkCard } from './spark-lay';
import { fadeKeyLaid, fadeOver, fadesHanded } from './snag-hand';
import { snagCard } from './snag-lay';
import { gustSettleReachL, gustSettleStepOf } from '../gust';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
top.addChild(scene.root);
// The point of this window, by the game's own rule (dev/window-point.ts; MARKS 132: none was handed, and an
// iPad's or a phone's window was drawn at one pixel a point). With the word `point=one` in the page's address,
// hand-set and for a proof alone, one pixel in every window: the page as it stood before (MARKS 135).
const POINT = pointAsked(window.location.search, width, height);
scene.resize(width, height, POINT);
// The Screen shake of a picture asked `still` (dev/cut.ts): none. A dev page's own setting.
const STILL = 0;
let shown: State | null = null;
/** The states of the measure's ride (rideLoad), in their order. */
let ridden: State[] = [];

// The world's door, as the app calls it: the shared pack and la1's (the pack's bodies are la1's).
const door = install('/assets/');
const shared = await door.ready;
const land = await door.enter('LA1');

/** How the cure's line is asked: with the mark's maker or as if nobody made it, and what is shown in its place. */
interface LineAsk { maker?: boolean; show?: RimShow }

/** The share the page draws a state with (scene.draw's, in `png`): where between its last place and its place a body stands in the picture. */
const DRAWN = 0.5;
/**
 * The five status marks by hand (dev/status-hand.ts), as this ask says; `more` (MARKS 164, the chase): the
 * same ask with the rows of a huddle as one row or not, with the size over a plain foe or the mark's own
 * (null), or with no row at all (`none`).
 */
function handStatus(asked: Asked, state: State, more: { huddle?: boolean; foeSize?: Asked['foeSize'] | null; none?: boolean } = {}): void {
  const size = more.foeSize === undefined ? asked.foeSize : more.foeSize ?? undefined;
  statusOver(asked.lay === 'status' && more.none !== true ? state : null, asked.statusWay === 'shaded' ? 'shaded' : asked.statusWay === 'picture' ? 'picture' : 'built', asked.pips ?? null, asked.pipLook, asked.barChip, asked.barStrip ?? false, asked.barLow === true ? BAR_LOW : undefined, asked.barWay, asked.barOrder, asked.barWhole ?? false, asked.foeWay, more.huddle ?? asked.huddle === true, size);
  // The rows of a huddle are reckoned from where the picture draws the bodies (status-hand.ts, statusDrawnAt).
  statusDrawnAt(shareOf(state, DRAWN));
}

/**
 * THE CHASE UNDER WAY (dev/status-chase.ts; MARKS 164): the ask it was loaded with, and every step of it so
 * far as each way lays it, in pixels of the picture over the ground (a length in L times the pixels of one
 * L at that step), for the film's measures. The ways: `now`, each body its own row; `joined`, the rows of a
 * huddle as one row (the offer (b)); `eased`, that with the least cure of a hop; `small`, each body its own
 * row at the chip's size where that is the lesser.
 */
const CHASE_WAYS = ['now', 'joined', 'eased', 'small'] as const;
type ChaseWay = (typeof CHASE_WAYS)[number];
let chased: { asked: Asked; steps: Record<ChaseWay, ChaseStep[]>; eased: ChaseRow[]; mark: number; small: number; scales: number[]; rider: { x0: number; y0: number; x1: number; y1: number } | null } | null = null;
/** The rows of the chase's state as a way lays them, in L, by code (status-hand.ts, statusRowsLaid); `eased` from the rows it laid the step before. */
function chaseLaid(state: State, pointL: number): Record<ChaseWay, ChaseRow[]> {
  const sink = { pointL };
  const joined = statusRowsLaid(state, sink, true);
  const size = joined[0]?.size ?? 0;
  const eased = chased === null || chased.steps.eased.length === 0 ? joined : chaseEased(chased.eased, joined, size * STATUS_CHASE.ease);
  return { now: statusRowsLaid(state, sink, false), joined, eased, small: statusRowsLaid(state, sink, false, 'chip') };
}
/** One step of the chase written down, after the scene saw it: drawn once, with no row, for the boxes of the bodies' pictures (no card's work). After it no row is handed until chaseWay hands a way. */
function chaseRecord(): void {
  const run = chaseRun();
  if (!chased || !run || shown !== run.state) throw new Error('No chase is loaded: call packDev.load with `chase` first');
  const state = run.state;
  // With no row handed: a body's painter on this page lays its row too, and the box of its picture would hold it.
  handStatus(chased.asked, state, { none: true });
  scene.draw(state, DRAWN);
  const cam = (scene as unknown as { model?: { camera?: { x: number; y: number; w: number; h: number } } }).model?.camera;
  if (!cam || !(cam.w > 0) || !(cam.h > 0)) throw new Error('The chase: the scene says no camera of the picture drawn');
  const k = Math.max(width / cam.w, height / cam.h);
  const laid = chaseLaid(state, POINT / k);
  chased.eased = laid.eased;
  chased.scales.push(k);
  chased.mark = (laid.now[0]?.size ?? 0) * k;
  chased.small = (laid.small[0]?.size ?? 0) * k;
  const a = shareOf(state, DRAWN);
  const view = scene as unknown as { riderBox(): { x0: number; y0: number; x1: number; y1: number } | null; laidBox(id: number): { x0: number; y0: number; x1: number; y1: number } | null };
  const rider = view.riderBox();
  chased.rider = rider ? { x0: rider.x0 * k, y0: rider.y0 * k, x1: rider.x1 * k, y1: rider.y1 * k } : null;
  const bodies: ChaseBody[] = state.enemies.map((e) => {
    const b = view.laidBox(e.id);
    return { id: e.id, x: (e.prev.x + (e.pos.x - e.prev.x) * a) * k, y: (e.prev.y + (e.pos.y - e.prev.y) * a) * k, box: b ? { x0: b.x0 * k, y0: b.y0 * k, x1: b.x1 * k, y1: b.y1 * k } : null };
  });
  for (const way of CHASE_WAYS) chased.steps[way].push({ rows: laid[way].map((r) => ({ ...r, x: r.x * k, foot: r.foot * k, size: r.size * k })), bodies, view: { x: cam.x * k, y: cam.y * k } });
}

/**
 * `line`: the cure's sheet alone (dev/rim-over.ts): each danger mark's rim laid again over the bodies, the
 * pale edge alone or the rim whole; null or absent, the picture as the game draws it.
 * `how`: `maker` false lays the line as if nobody made the mark (whole); `show` lays the maker's box or the
 * picture bare of the maker in the line's place (a sheet's proof). Left out: the line, less its maker.
 */
function load(asked: Asked, line: RimLine | null = null, how: LineAsk = {}): { land: string; enemies: number; hazards: number; makers: number; pxPerL: number; pxPerPt: number; statusSizeL: number; bar: BarStandIn | null; chipSizeL: number; packs: { x: number; y: number }[] } {
  const { state, tick, at } = packState(asked, width / height);
  rimOver(line, how.maker === false ? null : (mark) => makerIn(state, mark), how.show ?? 'line');
  // The patches' cast by hand and the sheet's offer of stripes (dev/patch-cast.ts): asked of the lay `patch` alone.
  if (asked.lay === 'patch' && asked.cast) castOver(state);
  stripesOffered(asked.lay === 'patch' && asked.offer === true);
  // The Fox's dust trail by hand (dev/trail-hand.ts): asked of the lay `trail` alone, and not with `word` false.
  trailOver(asked.lay === 'trail' && asked.word !== false ? state : null);
  // The entry marks of a boss's call by hand (dev/entry-hand.ts): asked of the lay `entry` alone, with `how`.
  entryOver(asked.lay === 'entry' && asked.how ? state : null, asked.how ?? 'plain');
  // The Roar's gust by hand (dev/gust-hand.ts): asked of the lay `gust` alone, with `gust`.
  gustOver(asked.lay === 'gust' && asked.gust === true ? state : null);
  // The lane's chevrons by hand (dev/chevron-hand.ts): asked of the lay `lane` alone, and not with `word` false.
  chevronsOver(asked.lay === 'lane' && asked.word !== false, asked.chevrons);
  // A swept cone's edge by hand (dev/sweep-hand.ts): asked of the lay `sweep` alone, and not with `word` false.
  const swept = asked.lay === 'sweep' && asked.word !== false ? sweepCardOf(asked.sweep ?? 'V1') : null;
  // Of a beam's cone (F1) the beam's middle line in its strike is the lay's own (dev/pack-state.ts, sweepLine).
  sweepsOver(swept ? swept.turn : null, asked.edge, swept ? { ...(asked.part === true ? { full: swept.full } : {}), reduce: asked.reduce === true, ...(asked.strike ? { strike: asked.strike } : {}), ...(swept.wide > 0 ? { beam: { wide: swept.wide, line: asked.part === true && asked.marks === 'live' ? sweepLine(asked, width / height) : null } } : {}), ...(swept.disk > 0 ? { head: asked.part === true && asked.marks === 'live' ? sweepHead(asked, width / height) : null, notches: asked.notch !== false } : {}) } : {});
  // A lane's teeth by hand (dev/teeth-hand.ts): asked of the lay `teeth` alone, and not with `word` false.
  // `wired`: the word stands in the state and nothing is handed by hand; Reduce Motion is then the scene's own.
  teethOver(asked.lay === 'teeth' && asked.word !== false && asked.wired !== true, asked.reduce === true);
  scene.setReduceMotion(asked.lay === 'teeth' && asked.wired === true && asked.reduce === true);
  // The card of The Toll Returns by hand (dev/toll-hand.ts): asked of the lay `toll` alone, and not with `word` false.
  tollOver(asked.lay === 'toll' && asked.word !== false, asked.reduce === true);
  // A preview's dashes by hand (dev/preview-hand.ts): asked of the lay `preview` alone, and not with `word`
  // false: the hazards whose printed footprint says a preview (HazardMark.preview), by their ids.
  previewOver(asked.lay === 'preview' && asked.word !== false ? new Set(state.hazards.filter((h) => h.mark?.preview === true).map((h) => h.id)) : null);
  // The spark's cure by hand (dev/spark-hand.ts): asked of the lay `spark` alone, with `cure`.
  sparkOver(asked.lay === 'spark' && asked.cure ? asked.cure : null);
  // The five status marks by hand (dev/status-hand.ts): asked of the lay `status` alone.
  handStatus(asked, state);
  chased = null;
  // The snag's fade by hand (dev/snag-hand.ts): asked of the lay `snag` alone, with `fade`.
  // `wired`: nothing is handed; the scene lists the fade itself (below, after the state was shown).
  const snagWired = asked.lay === 'snag' && asked.wired === true && asked.fade !== undefined;
  fadeOver(asked.lay === 'snag' && asked.fade !== undefined && !snagWired ? { tick: asked.fade, ticks: snagCard().fadeTicks } : null);
  // `still`: the picture held still (dev/cut.ts, MARKS 60): the player's Screen shake handed as none; a dev
  // page's own setting, the game's is the player's (game-plan/GAME-PLAN-settings.md l.35).
  (scene as { setScreenShake?: (pct: number | null) => void }).setScreenShake?.(asked.still === true ? STILL : null);
  const v = state.view;
  scene.reset();
  state.clock.tick = 0;
  scene.tick(state, []);
  state.clock.tick = tick;
  state.clock.wave = tick;
  state.run.gateTick = tick;
  scene.tick(state, []);
  if (snagWired) {
    // THE SCENE'S OWN FADE (its row O1898, src/scenes/level/patch-fades.ts): the scene has now seen the snag
    // on its last live tick. The rules take a snag out in the clean-up of the tick its live time ends, so
    // the state of that tick is the first without it: the page takes it off the same way and shows the
    // state `fade` ticks after that end. Nothing is handed to the painter: the scene lists the patch on
    // with `endAt` and `keptUntil`, and the game's own row lays it.
    const name = snagCard().name;
    const snags = state.hazards.filter((h) => h.attack === name);
    if (snags.length === 0) throw new Error('The lay snag, wired: no snag stands in the state');
    const end = Math.max(...snags.map((h) => h.endAt));
    if (end !== tick + 1) throw new Error(`The lay snag, wired: the state must be the snag's last live tick (its live time ends on the tick ${end}, the state's is ${tick}): ask the step of its live ticks less one`);
    for (let i = state.hazards.length - 1; i >= 0; i--) if (state.hazards[i]!.attack === name) state.hazards.splice(i, 1);
    const later = end + (asked.fade ?? 0);
    state.clock.tick = later;
    state.clock.wave = later;
    state.run.gateTick = later;
    scene.tick(state, []);
  }
  shown = state;
  if (asked.lay === 'status' && asked.chase !== undefined) {
    // The chase's first step, written down as every later one is (chaseStep).
    chased = { asked, steps: { now: [], joined: [], eased: [], small: [] }, eased: [], mark: 0, small: 0, scales: [], rider: null };
    chaseRecord();
  }
  const px = Math.max(width / v.w, height / v.h);
  return {
    land: asked.land, enemies: state.enemies.length, hazards: state.hazards.length,
    // The marks a body of this state made (the rules' word, Hazard.ownerId), by dev/maker.ts.
    makers: state.hazards.filter((h) => h.owner === 'enemies' && state.enemies.some((e) => e.id === h.ownerId)).length,
    pxPerL: px,
    // The point handed to the scene, and the size a status mark is drawn at in this picture (dev/window-point.ts).
    pxPerPt: POINT, statusSizeL: statusSizeOnScreenL(POINT, px),
    // The stand-in of a boss's bar this window gets (dev/status-bar.ts; its boxes in device pixels) where a fight was asked, and a chip's size in L (at the offer asked, dev/status-bar.ts, BAR_CHIPS; none: the plan's).
    bar: asked.lay === 'status' && asked.bar !== undefined ? barOfWindow(width, height, asked.barLow === true ? BAR_LOW : undefined) : null, chipSizeL: barChipSizeL({ pointL: px > 0 ? POINT / px : 0 }, asked.barChip),
    packs: at.map((c) => ({ x: width / 2 + (c.x - v.x) * px, y: height / 2 + (c.y - v.y) * px })),
  };
}

// The card's calls, counted (dev/line-cost.mjs: the batches of a picture, addendum 029 rule 10): every draw
// the page asks of the card, and the indices it draws, after the habit of the scene's own flash page.
const calls = { draws: 0, indices: 0 };
{
  const g = stage.gl as WebGL2RenderingContext;
  const de = g.drawElements.bind(g);
  g.drawElements = (m, c, t, o) => { calls.draws++; calls.indices += c; de(m, c, t, o); };
  const da = g.drawArrays.bind(g);
  g.drawArrays = (m, f, c) => { calls.draws++; calls.indices += c; da(m, f, c); };
  const dei = g.drawElementsInstanced.bind(g);
  g.drawElementsInstanced = (m, c, t, o, n) => { calls.draws++; calls.indices += c * n; dei(m, c, t, o, n); };
  const dai = g.drawArraysInstanced.bind(g);
  g.drawArraysInstanced = (m, f, c, n) => { calls.draws++; calls.indices += c * n; dai(m, f, c, n); };
}

/** Where the status marks' cut lies, as the page's server gives it: the folder and the list's name. */
const STATUS_CUT = { base: '/assets-src/marks/', pack: 'status' } as const;

const packDev = {
  width, height, shared, land,
  faults: (): readonly string[] => door.faults(),
  lands: (): string[] => levels.map((l) => l.code!),
  /** How many rims the cure's line laid over the bodies since the page began. */
  rimsLaid,
  load,
  /**
   * The line of the loaded state from now on, with no new load: the page's stand-in (`pale`, `whole`: the
   * mark's maker read from the state) or none (null: the picture as the game draws it).
   */
  setLine(line: RimLine | null): void {
    if (!shown) throw new Error('Nothing is loaded: call packDev.load first');
    const state = shown;
    rimOver(line, (mark) => makerIn(state, mark), 'line');
  },
  /** The game's own line shown the page's way from now on (dev/line-game.ts), or as the game lays it (null). */
  setView(show: LineShow | null): void {
    if (!shown) throw new Error('Nothing is loaded: call packDev.load first');
    const state = shown;
    lineGame(show, (mark) => makerIn(state, mark));
  },
  /** The game's own edges' listing shown the page's way from now on (dev/edges-game.ts), or as the game lays it (null). */
  setEdges(show: EdgesShow | null): void {
    edgesGame(show);
  },
  /** How many items with `edges` reached the page so far (dev/edges-game.ts). */
  edgesSeen,
  /** How many dust trails the page handed the painter since it began (dev/trail-hand.ts). */
  trailsHanded,
  /** How many entry marks the page handed the painter since it began (dev/entry-hand.ts). */
  entriesHanded,
  /** How many gusts the page handed the painter since it began (dev/gust-hand.ts). */
  gustsHanded,
  /** How many lanes the page handed the painter with the chevrons' word since it began (dev/chevron-hand.ts). */
  chevronsHanded,
  /** How many marks the page laid as a preview's dashes since it began, and their runs since the last load (dev/preview-hand.ts). */
  previewsHanded,
  previewRuns,
  /** The figures the lay `preview` is set by (dev/preview-lay.ts), for the sheet's crops: the lay's own, the paint's outset, the plan's dash and gap, the lane's width and the refuge's radius, in L. */
  previewLay(): { turn: number; edge: number; rider: number; outsetL: number; dashL: number; gapL: number; wideL: number; refugeL: number } {
    return { ...PREVIEW_LAY, outsetL: settingNumber('mark_paint_outset_L'), dashL: settingNumber('mark_preview_dash_L'), gapL: settingNumber('mark_preview_gap_L'), wideL: crossCardOf().wideL, refugeL: lightCardOf().refugeR };
  },
  /** The Rallying Roar's times by the data's names, for the clip of its gust: the rules' ticks in a second, and how many its tell and its strike last (dev/gust-lay.ts lays them so). */
  roarTicks(): { hz: number; tell: number; strike: number; settle: number; share: number } {
    const hz = settingNumber('sim_step_hz');
    const strike = Math.max(1, Math.round(kitCardDurationS('W2', 'Strike') * hz));
    // The settle (PICK 58, PICK 60): how many ticks the front, carried on by the named share of its own last step, takes from the card's reach to gustSettleReachL().
    const to = kitCardNumber('W2', 'Tell', 'to_L');
    const share = gustSettleStepOf();
    const settle = Math.ceil(((gustSettleReachL() ?? to) - to) / (((to - kitCardNumber('W2', 'Tell', 'from_L')) / strike) * share) - 1e-9);
    return { hz, tell: Math.max(1, Math.round(kitCardNumber('W2', 'Tell', 'time_s') * hz)), strike, settle, share };
  },
  /** Of the lay `lane` (dev/lane-lay.ts): the rules' ticks in a second, and how many a lane's tell and its strike last. */
  laneTicks(which: LaneWhich): { hz: number; tell: number; strike: number } {
    const hz = settingNumber('sim_step_hz');
    const card = laneCardOf(which);
    return { hz, tell: Math.max(1, Math.round(card.tellS * hz)), strike: Math.max(1, Math.round(card.strikeS * hz)) };
  },
  /** How many cones the page handed the painter with the word of the sweep since it began (dev/sweep-hand.ts). */
  sweepsHanded,
  /** Of the lay `sweep` (dev/sweep-lay.ts): the card's name, the rules' ticks in a second, how many its tell and its strike last, and its near edge as a share of its reach (0: no hole). */
  sweepCard(which: SweepWhich): { name: string; hz: number; tell: number; strike: number; turn: number; hole: number; wide: number; back: number; reach: number; disk: number; wedge: number; diskOff: number; headOn: number } {
    const hz = settingNumber('sim_step_hz');
    const card = sweepCardOf(which);
    return { name: card.name, hz, tell: Math.max(1, Math.round(card.tellS * hz)), strike: Math.max(1, Math.round(card.strikeS * hz)), turn: card.turn, hole: card.reach > 0 ? card.inner / card.reach : 0, wide: card.wide, back: backOf(card), reach: card.reach, disk: card.disk, wedge: card.wedge, diskOff: Math.round(card.diskOffS * hz), headOn: Math.round(card.headOnS * hz) };
  },
  /** How many lanes the page handed the painter with the word of the teeth since it began (dev/teeth-hand.ts). */
  teethHanded,
  /** How many rows the page handed the painter with the card of The Toll Returns since it began (dev/toll-hand.ts). */
  tollHanded,
  /** Of the lay `toll` (dev/toll-lay.ts): the card's name, its reach and notch, the rules' ticks in a second and the ticks of its tell, its strike, the wake's end and the crest's start. */
  tollCard(): { name: string; reach: number; depth: number; notchDeg: number; hz: number; tell: number; strike: number; outEnd: number; backAt: number } {
    const card = tollCardOf();
    return { name: card.name, reach: card.reach, depth: card.depth, notchDeg: (card.notch * 180) / Math.PI, hz: settingNumber('sim_step_hz'), ...tollTicks(card) };
  },
  /** Of the lay `teeth` (dev/teeth-lay.ts): the card's name, its gap and breadth in L, the rules' ticks in a second, how many its tell lasts and how many of its strike pass before its rows hurt. */
  teethCard(): { name: string; gap: number; wide: number; hz: number; tell: number; stamp: number } {
    const hz = settingNumber('sim_step_hz');
    const card = teethCardOf();
    return { name: card.name, gap: card.gap, wide: card.wide, hz, tell: Math.max(1, Math.round(card.tellS * hz)), stamp: Math.round(card.stampS * hz) };
  },
  /** How many sparks the page laid in a cure since it began (dev/spark-hand.ts). */
  sparksHanded,
  /** How many rows of status marks, and how many marks, the page laid since it began (dev/status-hand.ts). */
  statusHanded,
  /**
   * THE HAND-SET DOOR OF THE STATUS MARKS' PICTURES (the lead's ruling of Dec 7, 2026, 7:07 PM MT: "you draw
   * B on your dev page by a hand-set door"): the cut's own list (assets-src/marks/status/pack.json, made by
   * dev/status-cut.mjs) entered through the world's own loader and register, as a pack of the game is, from
   * the source folder and not from /assets/. No pack of the game holds the five. True once its frames stand.
   */
  statusCut: (): Promise<boolean> => enter(STATUS_CUT.pack, STATUS_CUT.base),
  /** Of the lay `status` (dev/status-lay.ts): each body's words, in the lay's order, and its stacks written by hand (handed to a row only where pips are asked: Asked.pips); the mark's size in L by the data's names with no floor of the screen, and the row's gap as a share of it. */
  /** The walk of the lay `status` (dev/status-lay.ts, STATUS_WALK): its walkers, as `statusLay` gives the bodies, and how many steps it is laid over. */
  statusWalk(): { bodies: { shown: readonly string[]; kind: string }[]; sizeL: number; gap: number; over: number } {
    return { bodies: STATUS_WALK.walkers.map((b) => ({ shown: b.shown, kind: 'elite' in b && b.elite ? 'elite' : 'hound' })), sizeL: statusMarkSizeL({ pointL: 0 }), gap: STATUS_MARK.gap, over: STATUS_WALK.over };
  },
  /** The foes that stand close of the lay `status` (dev/status-lay.ts, STATUS_CLOSE; MARKS 161): its bodies as `statusLay` gives them, each with its group and the group's way; `list` (MARKS 162, 163): which of its lists; none, the groups of MARKS 161. */
  statusClose(list: CloseList = 'groups'): { bodies: { shown: readonly string[]; kind: string; stacks: Record<string, number>; group: number; way: string }[]; sizeL: number; gap: number } {
    const groups: readonly CloseGroup[] = STATUS_CLOSE[list];
    return { bodies: groups.flatMap((g, group) => g.bodies.map((b) => ({ shown: b.shown, kind: 'hound', stacks: Object.fromEntries(Object.entries(b.stacks ?? {}).filter((pair): pair is [string, number] => pair[1] !== undefined)), group, way: g.way }))), sizeL: statusMarkSizeL({ pointL: 0 }), gap: STATUS_MARK.gap };
  },
  statusLay(): { bodies: { shown: readonly string[]; kind: string; stacks: Record<string, number> }[]; sizeL: number; gap: number } {
    return { bodies: STATUS_LAY.bodies.map((b) => ({ shown: b.shown, kind: 'elite' in b && b.elite ? 'elite' : 'boar' in b && b.boar ? 'boar' : 'hound', stacks: 'stacks' in b ? { ...b.stacks } : {} })), sizeL: statusMarkSizeL({ pointL: 0 }), gap: STATUS_MARK.gap };
  },
  /** Of the lay `spark` (dev/spark-lay.ts): the pop's radius in L, the rules' ticks in a second, how many a link's delay and a pop's strike last. */
  sparkCard(): { name: string; radius: number; hz: number; delay: number; strike: number } {
    const card = sparkCard();
    return { name: card.name, radius: card.radiusL, hz: card.hz, delay: card.delayTicks, strike: card.strikeTicks };
  },
  /** How many patches the page laid in a fade since it began, and the key the last one wore (dev/snag-hand.ts). */
  fadesHanded,
  fadeKeyLaid,
  /** Of the lay `snag` (dev/snag-lay.ts): the snag's radius in L, the rules' ticks in a second, how many its tell, its live time and its fade last. */
  snagCard(): { name: string; radius: number; hz: number; tell: number; live: number; fade: number } {
    const card = snagCard();
    return { name: card.name, radius: card.radiusL, hz: card.hz, tell: card.tellTicks, live: card.liveTicks, fade: card.fadeTicks };
  },
  /** How many second items of a danger mark (R123) reached the page while a view was set. */
  linesSeen,
  /** `n` pictures drawn, each to its end on the card; the draws and the indices of the last one. */
  draw(n: number): { draws: number; indices: number } {
    if (!shown) throw new Error('Nothing is loaded: call packDev.load first');
    let last = { draws: 0, indices: 0 };
    for (let i = 0; i < n; i++) {
      const before = { ...calls };
      scene.draw(shown, 0.5);
      stage.renderer.render(top);
      finish(stage);
      last = { draws: calls.draws - before.draws, indices: calls.indices - before.indices };
    }
    return last;
  },
  /** The scene's draw alone, `n` times: the list made and laid, nothing asked of the card. */
  drawOnly(n: number): void {
    if (!shown) throw new Error('Nothing is loaded: call packDev.load first');
    for (let i = 0; i < n; i++) scene.draw(shown, 0.5);
  },
  /**
   * A ride for the measure of a step's time (dev/sweep-cost.mjs): the states of `asks` in their order, each
   * stepped and drawn to its end on the card as the game does a step (the scene's tick, its draw, the card's),
   * with no new load between them: what a mark makes anew from one step to the next is in the time. The first
   * ask is loaded as every still's is (the page's hands are set by it and stay). The page reads no clock and
   * is handed none (tests/no-clock.test.ts: no file of src/ names one): the measure times each call from its
   * own side, so a step is two calls, `rideList` (the scene's tick and draw alone: the list made and laid, the
   * shapes made; nothing asked of the card yet) and `rideCard` (the card's work to its end), and what a call
   * costs by itself is `nothing`'s. Said: how many states the ride holds.
   */
  rideLoad(asks: Asked[]): number {
    ridden = [];
    if (asks.length === 0) return 0;
    load(asks[0]!);
    ridden = asks.map((ask) => {
      const { state, tick } = packState(ask, width / height);
      state.clock.tick = tick;
      state.clock.wave = tick;
      state.run.gateTick = tick;
      return state;
    });
    return ridden.length;
  },
  /** The scene's tick and its draw of the ride's state `i`: the first half of a step. */
  rideList(i: number): void {
    const state = ridden[i];
    if (!state) throw new Error(`The ride holds no state ${i}: call packDev.rideLoad first`);
    scene.tick(state, []);
    scene.draw(state, 0.5);
    shown = state;
  },
  /** The card's work on what was last laid, to its end: the second half of a step. */
  rideCard(): void {
    stage.renderer.render(top);
    finish(stage);
  },
  /**
   * The boxes the view says of the picture last drawn (src/scenes/level/view.ts, riderBox and laidBox: the
   * sink's two words the edges of a mark are cut by), in L of the world, and each enemy's by his id; null
   * where the view says none.
   */
  boxes(): { rider: { x0: number; y0: number; x1: number; y1: number } | null; laid: { id: number; x0: number; y0: number; x1: number; y1: number }[]; cover: { x0: number; y0: number; x1: number; y1: number }[] | null } {
    if (!shown) throw new Error('Nothing is loaded: call packDev.load first');
    const view = scene as unknown as { riderBox(): { x0: number; y0: number; x1: number; y1: number } | null; laidBox(id: number): { x0: number; y0: number; x1: number; y1: number } | null; coverBox?(i: number): { x0: number; y0: number; x1: number; y1: number } | null };
    const r = view.riderBox();
    const laid: { id: number; x0: number; y0: number; x1: number; y1: number }[] = [];
    for (const e of shown.enemies) {
      const b = view.laidBox(e.id);
      if (b) laid.push({ id: e.id, x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 });
    }
    // The list of the bodies' and the health marks' boxes (WorldSink.coverBox, as the view says it after the picture); null: this view has no such door.
    let cover: { x0: number; y0: number; x1: number; y1: number }[] | null = null;
    if (typeof view.coverBox === 'function') {
      cover = [];
      for (let i = 0, b = view.coverBox(i); b; i += 1, b = view.coverBox(i)) cover.push({ x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 });
    }
    return { rider: r ? { x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1 } : null, laid, cover };
  },
  /** Where each enemy of the picture last drawn stands, in L of the world, in the list's order: with it a tool turns the boxes of `boxes` into pixels of the picture about a body's place (MARKS 161). */
  places(): { id: number; x: number; y: number }[] {
    if (!shown) throw new Error('Nothing is loaded: call packDev.load first');
    return shown.enemies.map((e) => ({ id: e.id, x: e.pos.x, y: e.pos.y }));
  },
  /** Of the chase (dev/status-chase.ts; MARKS 164): its casts, how many hounds, its seconds, the rules' steps in a second, the least cure's share of a mark a step and the share over which a move is a hop, its steering and each cast's words and turns; and the three sizes a mark over a foe is reckoned from, as the data holds them: the mark's own in L, the floor and the chip in points. */
  statusChase(): { casts: readonly string[]; hounds: number; seconds: number; hz: number; ease: number; hop: number; steer: typeof STATUS_CHASE.steer; words: typeof STATUS_CHASE.casts; ways: readonly string[]; iconL: number; floorPt: number; chipPt: number } {
    return { casts: CHASE_CASTS, hounds: STATUS_CHASE.hounds, seconds: STATUS_CHASE.seconds, hz: settingNumber('sim_step_hz'), ease: STATUS_CHASE.ease, hop: STATUS_CHASE.hop, steer: STATUS_CHASE.steer, words: STATUS_CHASE.casts, ways: CHASE_WAYS, iconL: proseNumber('status_icon_L'), floorPt: settingNumber('status_icon_min_pt'), chipPt: settingNumber('hud_status_chip_pt') };
  },
  /**
   * The chase last loaded, `n` steps of the rules' clock on: each step by the rules' own step (the knight's
   * steering and the cast's words as the film has them), then the scene's tick with the step's events, as the
   * game does a step; each is written down for the measures. Gives the state's tick.
   */
  chaseStep(n = 1): number {
    const run = chaseRun();
    if (!chased || !run || shown !== run.state) throw new Error('No chase is loaded: call packDev.load with `chase` first');
    for (let i = 0; i < n; i++) {
      scene.tick(run.state, run.step());
      chaseRecord();
    }
    return run.state.clock.tick;
  },
  /**
   * The chase's state shown a way from now on, with no step: `now`, `joined`, `eased`, `small` (CHASE_WAYS),
   * or `bare`, no row. Gives the rows that way lays in this step, in pixels of the picture (x across, the
   * foot down, a mark's size), each with its bodies' ids and the box of each of its marks; a tool reads the
   * picture against them.
   */
  chaseWay(way: string): { ids: readonly number[]; bearer: number; shown: readonly string[]; x: number; foot: number; size: number; boxes: { x0: number; y0: number; x1: number; y1: number }[] }[] {
    const run = chaseRun();
    if (!chased || !run || shown !== run.state) throw new Error('No chase is loaded: call packDev.load with `chase` first');
    if (way === 'bare') { handStatus(chased.asked, run.state, { none: true }); return []; }
    if (!(CHASE_WAYS as readonly string[]).includes(way)) throw new Error(`The chase has no way "${way}": the ways are ${CHASE_WAYS.join(', ')} and bare`);
    handStatus(chased.asked, run.state, { huddle: way === 'joined', foeSize: way === 'small' ? 'chip' : null });
    if (way === 'eased') statusRowsHanded(chased.eased);
    const last = chased.steps[way as ChaseWay];
    const step = last[last.length - 1]!;
    const ox = width / 2 - step.view.x;
    const oy = height / 2 - step.view.y;
    const picture = chased.asked.statusWay === 'picture';
    return step.rows.map((r) => ({ ids: r.ids, bearer: r.bearer, shown: r.shown, x: r.x + ox, foot: r.foot + oy, size: r.size, boxes: chaseMarkBoxes(r, picture, chased!.asked.pipLook).map((b) => ({ x0: b.x0 + ox, y0: b.y0 + oy, x1: b.x1 + ox, y1: b.y1 + oy })) }));
  },
  /**
   * The boxes of the pictures of the chase's last step, in pixels of the picture: the knight's (null where the
   * view says none) and each hound's by his id. A tool's read-back holds a mark that left no trace in the
   * picture against them: it must lie under a picture of another body.
   */
  chasePictures(): { rider: { x0: number; y0: number; x1: number; y1: number } | null; bodies: { id: number; x0: number; y0: number; x1: number; y1: number }[] } {
    const run = chaseRun();
    if (!chased || !run || shown !== run.state) throw new Error('No chase is loaded: call packDev.load with `chase` first');
    const last = chased.steps.now;
    const step = last[last.length - 1]!;
    const ox = width / 2 - step.view.x;
    const oy = height / 2 - step.view.y;
    const r = chased.rider;
    const bodies: { id: number; x0: number; y0: number; x1: number; y1: number }[] = [];
    for (const b of step.bodies) if (b.box) bodies.push({ id: b.id, x0: b.box.x0 + ox, y0: b.box.y0 + oy, x1: b.box.x1 + ox, y1: b.box.y1 + oy });
    return { rider: r ? { x0: r.x0 + ox, y0: r.y0 + oy, x1: r.x1 + ox, y1: r.y1 + oy } : null, bodies };
  },
  /**
   * The measures of the chase so far in a way (status-chase.ts, chaseMeasure), in pixels of the picture; a
   * mark's size in them; and step by step: the rows laid, the joins and the partings, and the greatest move of
   * a row on the screen; the least and the most pixels of one L over the steps; and the box of the screen the
   * bodies' pictures and the rows reached (rows by a wide guess of their length). `cell`: the shares' grid in pixels.
   */
  chaseMeasured(way: string, cell = 1): { measure: ChaseMeasure; mark: number; scale: { least: number; most: number }; reach: { x0: number; y0: number; x1: number; y1: number }; series: { rows: number[]; joins: number[]; partings: number[]; move: number[] } } {
    if (!chased) throw new Error('No chase is loaded: call packDev.load with `chase` first');
    if (!(CHASE_WAYS as readonly string[]).includes(way)) throw new Error(`The chase has no way "${way}": the ways are ${CHASE_WAYS.join(', ')}`);
    const steps = chased.steps[way as ChaseWay];
    const mark = way === 'small' ? chased.small : chased.mark;
    const picture = chased.asked.statusWay === 'picture';
    const series = { rows: steps.map((s) => s.rows.length), joins: [0], partings: [0], move: [0] };
    for (let i = 1; i < steps.length; i++) {
      const was = steps[i - 1]!;
      const now = steps[i]!;
      const c = chaseChanges(was.rows, now.rows);
      series.joins.push(c.joins);
      series.partings.push(c.partings);
      series.move.push(chaseMoves(was.rows, now.rows, mark * STATUS_CHASE.hop, { x: now.view.x - was.view.x, y: now.view.y - was.view.y }).most);
    }
    // Where on the screen the bodies' pictures and the rows reached over the steps (a film's cut holds it).
    const reach = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    for (const s of steps) {
      const ox = width / 2 - s.view.x;
      const oy = height / 2 - s.view.y;
      for (const b of s.bodies) if (b.box) { reach.x0 = Math.min(reach.x0, b.box.x0 + ox); reach.y0 = Math.min(reach.y0, b.box.y0 + oy); reach.x1 = Math.max(reach.x1, b.box.x1 + ox); reach.y1 = Math.max(reach.y1, b.box.y1 + oy); }
      for (const r of s.rows) { reach.x0 = Math.min(reach.x0, r.x + ox - 3 * r.size); reach.y0 = Math.min(reach.y0, r.foot + oy - 2 * r.size); reach.x1 = Math.max(reach.x1, r.x + ox + 3 * r.size); reach.y1 = Math.max(reach.y1, r.foot + oy + r.size); }
    }
    return { measure: chaseMeasure(steps, settingNumber('sim_step_hz'), mark * STATUS_CHASE.hop, cell, picture, chased.asked.pipLook), mark, scale: { least: Math.min(...chased.scales), most: Math.max(...chased.scales) }, reach, series };
  },
  /** Nothing: what a call into the page costs by itself. */
  nothing(): number { return 0; },
  /** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
  png(): string {
    if (!shown) throw new Error('Nothing is loaded: call packDev.load first');
    scene.draw(shown, 0.5);
    stage.renderer.render(top);
    finish(stage);
    return canvas.toDataURL('image/png');
  },
  /** A cut of one picture (MARKS 164, a film's stills): drawn as `png` draws it, then the box asked alone, in device pixels, as a PNG data address. */
  pngCut(x: number, y: number, w: number, h: number): string {
    if (!shown) throw new Error('Nothing is loaded: call packDev.load first');
    scene.draw(shown, DRAWN);
    stage.renderer.render(top);
    finish(stage);
    const cut = document.createElement('canvas');
    cut.width = w;
    cut.height = h;
    const pen = cut.getContext('2d');
    if (!pen) throw new Error('The page got no pen for a cut');
    pen.drawImage(canvas, x, y, w, h, 0, 0, w, h);
    return cut.toDataURL('image/png');
  },
};

declare global {
  interface Window { packDev: typeof packDev }
}
window.packDev = packDev;

// Opened by hand: ?land=LA5&pack=held&marks=tell (and &lay=dense&cap=cap_computer for the densest pack;
// &lay=thin for the thin pack; &lay=slabs&pack=none for the Archon's slabs; &line=pale or &line=whole for the cure's line)
const q = new URLSearchParams(window.location.search);
if (q.has('land')) {
  load({
    land: q.get('land')!, pack: (q.get('pack') ?? 'free') as Asked['pack'], marks: (q.get('marks') ?? 'tell') as Asked['marks'],
    lay: (q.get('lay') ?? 'pair') as NonNullable<Asked['lay']>, ...(q.has('cap') ? { cap: q.get('cap') as CapName } : {}),
  }, q.has('line') ? q.get('line') as RimLine : null);
  packDev.png();
}
