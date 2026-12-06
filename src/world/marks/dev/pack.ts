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
// the very state these stills draw (dev/rides-cover.mjs --dense). It reads no clock.
import { Container } from 'pixi.js';
import { createStage, finish } from '../../../core/renderer';
import { kitCardDurationS, kitCardNumber, levels, settingNumber } from '../../../data/index';
import type { State } from '../../../sim/contract/index';
import { createLevelScene } from '../../../scenes/level/index';
import { install } from '../../index';
import { packState } from './pack-state';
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
import { bandLaid, bandOver } from './breaker-hand';
import { bladeOver, bladeSeen } from './blade-seen';
import { laneCardOf } from './lane-lay';
import type { LaneWhich } from './lane-lay';
import { aidFacts, aidOver, aidTurn } from './aid-hand';
import { rideAid } from './aid-lay';
import type { AidOrbit, AidTone, AidWay, BarLook } from './aid-hand';
import { gustSettleReachL, gustSettleStepOf } from '../gust';
import { referenceWindow } from '../../../ui/window-rule';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
top.addChild(scene.root);
// A POINT OF THE SCREEN, as the game hands it (src/app/game.ts: scene.resize(width, height, win.deviceScale, ...)):
// a window that is one of the plan's reference shapes has that shape's px to a point (the upright phone 3,
// the iPad 2, the computer 1). MENDED Dec 5, 2026, 9:35 PM MT: until then this page handed one px to a point
// on every window, so on a phone's still whatever is sized in points was a third of the game's (the bar
// under the mount's heights; the marks' line floors: the dark line 5.79 px where the game's is 6, the pale
// 2.9 where 3, and the Highlight switch's widening 1 px where 3). The field numbers' sizes are not handed
// (the app's: src/app/field-numbers.ts), as before.
let pxPerPt = 1;
try { pxPerPt = referenceWindow('the marks\' dev page', { width, height }).deviceScale; } catch { pxPerPt = 1; }
scene.resize(width, height, pxPerPt);
let shown: State | null = null;
/** The tick the last state was laid at: a ride by hand counts from it (aidRide). */
let laidAt = 0;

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
  chevronsOver(asked.lay === 'lane' && asked.word !== false, asked.chevrons, asked.reduce === true);
  // Two chevrons at the front of way B's band by hand (dev/breaker-hand.ts): asked of the lay `lane` alone, with `band`.
  bandOver(asked.lay === 'lane' && asked.band === true);
  // The facing aid by hand (dev/aid-hand.ts): asked of the lay `aid` alone; its row is the state's first hazard.
  aidOver(asked.lay === 'aid' && asked.aid && asked.aid.built !== true ? { row: state.hazards[0]!.id, way: (asked.aid.way * Math.PI) / 180, look: asked.aid.look as AidWay, orbit: (asked.aid.orbit ?? 'feet') as AidOrbit, tone: (asked.aid.tone ?? 'steel') as AidTone, x: at[0]!.x, y: at[0]!.y, bar: asked.aid.bar ?? null, knight: asked.aid.knight !== false, barLook: (asked.aid.barLook ?? 'enemy') as BarLook, far: asked.aid.far ?? null } : null);
  // The built facing blade (dev/blade-seen.ts): the scene's own item and the marks' own painter, counted; `blade` false takes the row out.
  bladeOver(asked.lay === 'aid' && asked.aid?.built === true ? (asked.aid.blade === false ? 'off' : (asked.aid.soft ?? 1) > 1 ? 'soft' : 'count') : 'game', asked.aid?.soft ?? 1);
  const v = state.view;
  scene.reset();
  state.clock.tick = 0;
  scene.tick(state, []);
  state.clock.tick = tick;
  state.clock.wave = tick;
  state.run.gateTick = tick;
  scene.tick(state, []);
  shown = state;
  laidAt = tick;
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
  /** How many chevrons the page laid at the front of a band by hand since it began (dev/breaker-hand.ts). */
  bandLaid,
  /** What the page laid of the facing aid since it began, and where the knight's item stood (dev/aid-hand.ts). */
  aidFacts,
  /** How many times the scene handed the built blade's painter an item since the page began, and the last one (dev/blade-seen.ts). */
  bladeSeen,
  /**
   * The facing aid's ride by hand, a tick on (dev/aid-lay.ts, rideAid; dev/aid-clip.mjs): of the lay `aid`
   * alone, on the state the last `load` laid. The scene is ticked once, as the game ticks it; the picture is
   * then asked as every picture of this page. `way` in degrees of the state. Returns the tick and where his
   * shown feet lie in the window, in px.
   */
  aidRide(q: { way: number; gallop: boolean; sweep?: boolean }): { tick: number; x: number; y: number; shapes: number } {
    if (!shown || shown.hazards.length === 0) throw new Error('Nothing of the lay aid is loaded: call packDev.load first');
    const state = shown;
    state.clock.tick += 1;
    state.clock.wave = state.clock.tick;
    const way = (q.way * Math.PI) / 180;
    const feet = rideAid(state, state.hazards[0]!.id, laidAt + 1, { way, gallop: q.gallop, sweep: q.sweep === true }, 0.5);
    aidTurn(way, feet.x, feet.y);
    scene.tick(state, []);
    const v = state.view;
    const px = Math.max(width / v.w, height / v.h);
    return { tick: state.clock.tick, x: width / 2 + (feet.x - v.x) * px, y: height / 2 + (feet.y - v.y) * px, shapes: state.shapes.length };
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
  /** Of the lay `lane` (dev/lane-lay.ts): half a lane's width, in L, as its card holds it. */
  laneHalfL(which: LaneWhich): number {
    return laneCardOf(which).wideL / 2;
  },
  /** Of the lay `lane` (dev/lane-lay.ts): the rules' ticks in a second, and how many a lane's tell and its strike last. */
  laneTicks(which: LaneWhich): { hz: number; tell: number; strike: number } {
    const hz = settingNumber('sim_step_hz');
    const card = laneCardOf(which);
    return { hz, tell: Math.max(1, Math.round(card.tellS * hz)), strike: Math.max(1, Math.round(card.strikeS * hz)) };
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
  /**
   * One picture, a part of it alone (whole px of the window: left, top, width, height), as a PNG data
   * address: drawn, and the part copied off the drawn picture in the same call. (A sheet of many small cells
   * keeps no whole window for each; dev/aid-still.mjs proves a part against the whole picture's same px.)
   */
  pngPart(x: number, y: number, w: number, h: number): string {
    if (!shown) throw new Error('Nothing is loaded: call packDev.load first');
    scene.draw(shown, 0.5);
    stage.renderer.render(top);
    finish(stage);
    const part = document.createElement('canvas');
    part.width = w;
    part.height = h;
    const c = part.getContext('2d');
    if (!c) throw new Error('The page has no flat canvas for a part');
    c.drawImage(canvas, x, y, w, h, 0, 0, w, h);
    return part.toDataURL('image/png');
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
