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
import { kitCardDurationS, kitCardNumber, levels, settingNumber } from '../../../data/index';
import type { State } from '../../../sim/contract/index';
import { createLevelScene } from '../../../scenes/level/index';
import { install } from '../../index';
import { packState, sweepHead, sweepLine } from './pack-state';
import type { Asked } from './pack-state';
import type { CapName } from './pack-places';
import { makerIn } from './maker';
import { rimOver, rimsLaid } from './rim-over';
import type { RimShow } from './rim-over';
import type { RimLine } from './rim';
import { lineGame, linesSeen } from './line-game';
import type { LineShow } from './line-game';
import { castOver, stripesOffered } from './patch-cast';
import { trailOver, trailsHanded } from './trail-hand';
import { entriesHanded, entryOver } from './entry-hand';
import { gustOver, gustsHanded } from './gust-hand';
import { chevronsHanded, chevronsOver } from './chevron-hand';
import { laneCardOf } from './lane-lay';
import type { LaneWhich } from './lane-lay';
import { sweepsHanded, sweepsOver } from './sweep-hand';
import { boltsHanded, boltsOver } from './bolt-hand';
import { BOLT_PLACES } from './bolt-lay';
import { spentHanded, spentOver } from './spent-hand';
import { backOf, sweepCardOf } from './sweep-lay';
import type { SweepWhich } from './sweep-lay';
import { teethHanded, teethOver } from './teeth-hand';
import { teethCardOf } from './teeth-lay';
import { sparkOver, sparksHanded } from './spark-hand';
import { sparkCard } from './spark-lay';
import { gustSettleReachL, gustSettleStepOf } from '../gust';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
top.addChild(scene.root);
scene.resize(width, height);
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

/**
 * `line`: the cure's sheet alone (dev/rim-over.ts): each danger mark's rim laid again over the bodies, the
 * pale edge alone or the rim whole; null or absent, the picture as the game draws it.
 * `how`: `maker` false lays the line as if nobody made the mark (whole); `show` lays the maker's box or the
 * picture bare of the maker in the line's place (a sheet's proof). Left out: the line, less its maker.
 */
function load(asked: Asked, line: RimLine | null = null, how: LineAsk = {}): { land: string; enemies: number; hazards: number; makers: number; pxPerL: number; packs: { x: number; y: number }[] } {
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
  // A bolt's list by hand (dev/bolt-hand.ts): asked of the lay `bolt` alone, and not with `word` false.
  // With `told` the contract's two numbers too: the share of the first piece's tell, whole where a piece is flown.
  const boltShare = (asked.flown ?? 0) > 0 ? 1 : Math.min(1, Math.max(0, asked.share ?? 0));
  boltsOver(asked.lay === 'bolt' && asked.word !== false ? at.slice(0, BOLT_PLACES).flatMap((p) => [p.x, p.y]) : null, asked.lay === 'bolt' && asked.told === true ? { boltTold: boltShare, boltOver: asked.over ?? 0 } : null);
  // The spark's cure by hand (dev/spark-hand.ts): asked of the lay `spark` alone, with `cure`.
  sparkOver(asked.lay === 'spark' && asked.cure ? asked.cure : null);
  // A spent strike by hand (dev/spent-hand.ts): asked with `spentLook`, of a strike alone; put after every
  // other hand, so that it stands on the marks' line. Of a swept cone handed with its part: the whole fan.
  spentOver(asked.marks === 'live' && asked.spentLook ? asked.spentLook : null, swept && asked.part === true ? { full: swept.full, turn: swept.turn } : null);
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
  shown = state;
  const px = Math.max(width / v.w, height / v.h);
  return {
    land: asked.land, enemies: state.enemies.length, hazards: state.hazards.length,
    // The marks a body of this state made (the rules' word, Hazard.ownerId), by dev/maker.ts.
    makers: state.hazards.filter((h) => h.owner === 'enemies' && state.enemies.some((e) => e.id === h.ownerId)).length,
    pxPerL: px,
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
  /** How many dust trails the page handed the painter since it began (dev/trail-hand.ts). */
  trailsHanded,
  /** How many entry marks the page handed the painter since it began (dev/entry-hand.ts). */
  entriesHanded,
  /** How many gusts the page handed the painter since it began (dev/gust-hand.ts). */
  gustsHanded,
  /** How many lanes the page handed the painter with the chevrons' word since it began (dev/chevron-hand.ts). */
  chevronsHanded,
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
  boltsHanded,
  /** How many marks the page handed the painter as spent since it began (dev/spent-hand.ts). */
  spentHanded,
  /** Of the lay `bolt` (dev/bolt-lay.ts): half the bolt's breadth and how far a mark is painted beyond its card, in L: the stills' script finds the shares at which the one fill's head turns at a joint. */
  boltFacts(): { half: number; outset: number } {
    return { half: kitCardNumber('M1', 'Tell', 'wide_L') / 2, outset: settingNumber('mark_paint_outset_L') };
  },
  /** Of the lay `sweep` (dev/sweep-lay.ts): the card's name, the rules' ticks in a second, how many its tell and its strike last, and its near edge as a share of its reach (0: no hole). */
  sweepCard(which: SweepWhich): { name: string; hz: number; tell: number; strike: number; turn: number; hole: number; wide: number; back: number; reach: number; disk: number; wedge: number; diskOff: number; headOn: number } {
    const hz = settingNumber('sim_step_hz');
    const card = sweepCardOf(which);
    return { name: card.name, hz, tell: Math.max(1, Math.round(card.tellS * hz)), strike: Math.max(1, Math.round(card.strikeS * hz)), turn: card.turn, hole: card.reach > 0 ? card.inner / card.reach : 0, wide: card.wide, back: backOf(card), reach: card.reach, disk: card.disk, wedge: card.wedge, diskOff: Math.round(card.diskOffS * hz), headOn: Math.round(card.headOnS * hz) };
  },
  /** How many lanes the page handed the painter with the word of the teeth since it began (dev/teeth-hand.ts). */
  teethHanded,
  /** Of the lay `teeth` (dev/teeth-lay.ts): the card's name, its gap and breadth in L, the rules' ticks in a second, how many its tell lasts and how many of its strike pass before its rows hurt. */
  teethCard(): { name: string; gap: number; wide: number; hz: number; tell: number; stamp: number } {
    const hz = settingNumber('sim_step_hz');
    const card = teethCardOf();
    return { name: card.name, gap: card.gap, wide: card.wide, hz, tell: Math.max(1, Math.round(card.tellS * hz)), stamp: Math.round(card.stampS * hz) };
  },
  /** How many sparks the page laid in a cure since it began (dev/spark-hand.ts). */
  sparksHanded,
  /** Of the lay `spark` (dev/spark-lay.ts): the pop's radius in L, the rules' ticks in a second, how many a link's delay and a pop's strike last. */
  sparkCard(): { name: string; radius: number; hz: number; delay: number; strike: number } {
    const card = sparkCard();
    return { name: card.name, radius: card.radiusL, hz: card.hz, delay: card.delayTicks, strike: card.strikeTicks };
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
