// The painted rider in the REAL level: the scene of the build (createLevelScene of src/scenes/level/index.ts)
// on the one render path of the build (src/core/renderer.ts), shown the real rules stepped by the inputs of a
// replay file, tick for tick. The world is entered by the app's own door (`install` of src/world/index.ts)
// after `installRider()`, which is the one line the sheets' owner adds to that door; until then this page is
// where the painted rider is seen. The page reads no clock and draws only what the proof script asks.
//
// The replay's data set: the build's own player (src/sim/loop/replay.ts) refuses a file made on another data
// set. This page plays the file's inputs on the rules of this tree all the same and says, in `load`, whether
// the two data sets are one; where they are not, the ride shown is these inputs on today's rules, not the
// recorded ride. No part of the built site.
import { Container } from 'pixi.js';
import { createStage, finish } from '../../../core/renderer';
import { buildData, buildModules, createSim } from '../../../sim/index';
import { enemyById, wholeOf } from '../../../sim/index';
import type { InputBody, InputEvent, LevelId, ReplayFile, Sim } from '../../../sim/index';
import { createLevelScene } from '../../../scenes/level/index';
import type { LevelView } from '../../../scenes/level/view';
import { levelId } from '../../../sim/contract/data';
import { stepHz } from '../../../sim/contract/ticks';
import { FLAG, install, lookFor, packOf, register } from '../../index';
import type { WorldDoor } from '../../index';
import { CAPE, FLASH_LINE, FROST, HOLY, SAFETY_RING, installRider, lanceAt, poseAt, riderPlan } from '../index';
import type { FlashOffer, Look, Proof, WingOver } from '../index';
import type { WorldItem } from '../../../contracts/world';
import { settingNumber } from '../../../data/index';
import { pageViewOf } from './page-view';
import type { PageTeller } from './page-view';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
top.addChild(scene.root);
scene.resize(width, height);

/** Two windows have one shape when their width over height differ by less than this: the page's own, no number of the game. */
const SAME_SHAPE = 1e-3;
let run: Sim | null = null;
let inputs = new Map<number, InputEvent[]>();
let played = 0;
let steps = 0;
let door: WorldDoor | null = null;
/** The word of the next bar's view before each step of a ride of my own (page-view.ts: the app's rule); null where the replay's own start and inputs are played. */
let telling: PageTeller | null = null;
/**
 * My own ride with a stop in it (the replay holds none): from the step `at` on, the replay's steering is left
 * out; at `at` the stick is let go, at `again` the replay's last steering before `at` is given anew. Every
 * other input of the replay is played as it stands. Null: the replay's inputs whole.
 */
let stop: { at: number; again: number; last: InputEvent | null } | null = null;
/** What happened to the rider on the way: the ticks of his hits and of his turns, for the proof's choice of a clip. */
const seen = { hits: [] as number[], turns: [] as number[], halts: [] as number[], starts: [] as number[] };
/**
 * ?reduce=on: Reduce Motion as the app sets it on both sides (src/contracts/level-scene.ts, setReduceMotion): the
 * scene is told, and the rules are given the option with the inputs of the first step. The ride is then MY OWN
 * RIDE, the replay's inputs with that option before them, and not the recorded one.
 * ?reduce=rules: the rules are given the option and the scene is not told, which the app never does: for a sheet
 * alone, the same ride as ?reduce=on drawn in the form of full motion beside it.
 */
const reduceAsked = new URLSearchParams(window.location.search).get('reduce');
const reduce = reduceAsked === 'on' || reduceAsked === 'rules';
const reduceScene = reduceAsked === 'on';
scene.setReduceMotion(reduceScene);

/**
 * A rise and a fall for the proof's pictures, said as the scene will say them (agreed with the scene's builder,
 * Dec 3, 2026): no replay of this tree rises or falls on a tree whose scene says the words. `rise`: the tick a
 * revive is taken to have happened; the rider's item then says `state` 'risen' with that `stateSince` and
 * `until` = that tick and `revive_safety_s`, while the world's tick is before `until`; the world rides on.
 * `fall`: the gate's ticks since the run's end; while it is a number the item says `state` 'down' with the
 * flag `down`, and the painter is given these ticks as the sink's `sinceEnd`; the page steps nothing then, as
 * the game's world stands still in the death moment.
 * ?flashing=reduced|off: the setting, on a tree whose scene raises `flash` under every value (Proof).
 */
const moment = { rise: null as number | null, fall: null as number | null, at: null as { x: number; y: number } | null, follow: null as number | null, gallop: false, lost: 0, halt: false, facing: null as 1 | -1 | null, way: null as number | null, bladeAt: null as { x: number; y: number } | null, holy: null as number | null, swept: null as number | null, hit: null as 'flash' | 'hurt' | null };
/** The rider's own item as the painter was last given it, and the sink's tick then: what `show` asks the lance's point with. */
let given: { item: WorldItem; now: number } | null = null;
/** The page's own line for the blade on the ground, once it is named (`holdBlade`). */
let bladeHeld: Parameters<typeof register>[3] | null = null;
/**
 * The blade's painter taken into the page's hand, where one answers and the page's line is not the one that answers
 * already: at the world's entering and again at every `way`, since a pack's group that stands later names its
 * lines anew over the page's. Answers whether the page's line answers for the look now.
 */
function holdBlade(): boolean {
  const blade = lookFor('warning', 'facing', '');
  if (blade === null || blade === lookFor('warning', '', '')) return false;
  if (blade === bladeHeld) return true;
  bladeHeld = (it, sink) => {
    const at = moment.bladeAt ?? moment.at;
    blade(moment.way === null ? it : { ...it, x: at === null ? it.x : at.x, y: at === null ? it.y : at.y, angle: moment.way }, sink);
  };
  register('warning', 'facing', '', bladeHeld);
  return true;
}
/** The names of the pictures `show` does not render (`without`): none, the game's own picture. */
let notDrawn: readonly string[] = [];
/**
 * A picture found on the canvas by its name (`toLaid`): its box and the point it is laid at (its own origin), in
 * pixels of the canvas; that point on the ground of the rules, by the state's view; whether it is laid mirrored;
 * the foe of the rules nearest that point, the way he faces by the rules, and how far his place lies from it.
 */
interface Found { x: number; y: number; w: number; h: number; ox: number; oy: number; gx: number; gy: number; mirrored: boolean; foe: { id: number; body: string; fx: number; fy: number; offPx: number } | null }
/** A drawn thing of the scene's tree that has no child: a picture or a shape. */
interface Leaf { node: Container; name: string; path: string }
/**
 * The scene's drawn tree read leaf by leaf in the order it is rendered: the name of a picture is its texture's (a
 * pack's frame is named by the pack: src/world/sheets/load.ts), of a shape its own label; `path`, the labels of
 * what holds it, from the scene's root down. Read, nothing changed.
 */
function leaves(node: Container, path: string, into: Leaf[]): Leaf[] {
  if (!node.visible) return into;
  if (node.children.length === 0) {
    const texture = (node as unknown as { texture?: { label?: string } }).texture;
    into.push({ node, name: texture?.label ?? node.label, path });
    return into;
  }
  for (const child of node.children) leaves(child as Container, `${path}/${node.label}`, into);
  return into;
}
const flashingAsked = new URLSearchParams(window.location.search).get('flashing');
// Where the scene of the tree takes the word itself (src/contracts/level-scene.ts, setFlashing), it is told, as
// the app tells it, and the knight's flags are the scene's own; where it does not, the painter is shown the
// value by the page's hand. `flashingBy` says which, and the proof's sheet carries it.
const flashingWord = flashingAsked === 'reduced' || flashingAsked === 'off' ? flashingAsked : null;
const tell = (scene as { setFlashing?: (word: string | null) => void }).setFlashing;
const flashingBy = flashingWord === null ? 'none asked' : typeof tell === 'function' ? "the scene's setFlashing" : "the page's hand";
if (flashingWord !== null && typeof tell === 'function') tell.call(scene, flashingWord);
// `?frost=<rank>`: THE FROST BY THE PAGE'S HAND (the scene tells the mount's mutation in no field of the rider's item
// yet; asked for kit/REQUESTS.md): his item is made to say the frost rank in its `look`, as index.ts `frostRank` reads it.
// `?zoom=<row>`: A RIDE OF MY OWN WHOSE FIELD STARTS AT THAT ZOOM (the start's own `fieldZoomStart`, a row of the
// setting `field_zoom_start_choices`: src/sim/contract/types.ts; makeState throws at any other). For a sheet at the
// closer view; no number of the game is typed here, the row is the caller's word.
const zoomAsked = Number(new URLSearchParams(window.location.search).get('zoom'));
const frostAsked = Number(new URLSearchParams(window.location.search).get('frost'));
const frostWord = Number.isInteger(frostAsked) && frostAsked > 0 ? `${FROST}${frostAsked}` : '';
const proof: Proof = {
  ...(flashingWord !== null && typeof tell !== 'function' ? { flashing: flashingWord } : {}),
  alter: (from, now) => {
    const out = altered(from, now);
    if (from.form !== SAFETY_RING) given = { item: out, now };
    return out;
  },
  sinceEnd: () => moment.fall ?? undefined,
};
/** How many ticks before the picture the page's own hit is said to have been (riderLevel.wing, `hurt`): a sheet's pick, no number of the game. */
const HURT_AGO = 2;
function altered(from: WorldItem, now: number): WorldItem {
  // `place`: his picture alone is laid at another place of the field (the rules' rider stays where he is)
  let item = moment.at === null ? from : { ...from, x: moment.at.x, y: moment.at.y };
  // `follow`: AN OFFER'S SHEET, NOT THE GAME (BUILD-38 3 (d)): for that many ticks after a turn the item's speed is said
  // lower by the page's hand, so the painter's own fall of the cape and the tail (index.ts, `haltTurn`) lets them drop on
  // the tick of the turn and stream out again. No line of the painter is changed for it and the rules are not touched.
  if (moment.follow !== null && item.since !== undefined && item.speed !== undefined && now - item.since >= 0 && now - item.since < moment.follow) {
    const left = 1 - (now - item.since) / moment.follow;
    // never none: at no speed the painter lays the standing horse, and the offer is of the loose parts alone
    item = { ...item, speed: item.speed * Math.max(1 - left * left, 1 / 1024) };
  }
  if (frostWord !== '') item = { ...item, look: frostWord };
  // `wing`: THE HOLY STAGE BY THE PAGE'S HAND (the replays of this tree's proofs took no mutation): his item made to say
  // that stage of the Holy line among the words of its look, as the scene writes it (src/scenes/level/mount-look.ts);
  // and A HIT BY THE PAGE'S HAND for the wing's white shape: the bit `flash`, or a hit two ticks ago (the hurt's outline)
  if (moment.holy !== null) item = { ...item, look: [...item.look.split(' ').filter((word) => word !== '' && !word.startsWith(HOLY)), `${HOLY}${moment.holy}`].join(' ') };
  // THE WING'S SWEEP BY THE PAGE'S HAND (riderLevel.wing): where the page tells the stage it tells the sweep too, in
  // the item's own field (src/contracts/world.ts, WorldItem.sweepAt): the tick that many ticks ago, or none
  if (moment.holy !== null) item = { ...item, sweepAt: moment.swept === null ? undefined : now - moment.swept };
  if (moment.hit === 'flash') item = { ...item, flags: item.flags | FLAG.flash };
  if (moment.hit === 'hurt') item = { ...item, hitAt: now - HURT_AGO };
  // `gallop`: A SHEET'S POSE BY THE PAGE'S HAND: his item made to say the whole riding speed, so the painter lays the
  // gallop of this tick where the rules have him stand. The rules are not touched. `lost`: the share of that speed
  // the item is made to have lost (a stop step by step on a sheet: the painter's own fall of the cape and the tail
  // and its turn of the Holy line's wings between the gaits). A POSE BY THE PAGE'S HAND TELLS NO `gaitFrom`: the
  // scene's word of when he last set off or stood is of the rules' own speed, not of the hand's, so it is dropped and
  // the painter lays the wings by the speed the hand tells, as it does for an item that was told none.
  if (moment.gallop) item = { ...item, speed: riderPlan().rideSpeed * (1 - moment.lost), gaitFrom: undefined };
  // `halt`, `facing`: A SHEET'S POSE BY THE PAGE'S HAND (the lance's point on every key and side, proof.mjs --lance): his
  // item made to say no speed (the halt's key of this tick) or that facing. The rules are not touched.
  if (moment.halt) item = { ...item, speed: 0, gaitFrom: undefined };
  if (moment.facing !== null) item = { ...item, facing: moment.facing };
  if (moment.fall !== null) return { ...item, state: 'down', stateSince: now, flags: item.flags | FLAG.down };
  const until = moment.rise === null ? 0 : moment.rise + settingNumber('revive_safety_s') * stepHz();
  return moment.rise !== null && now >= moment.rise && now < until ? { ...item, state: 'risen', stateSince: moment.rise, until } : item;
}

function need(): Sim {
  if (!run) throw new Error('No replay is loaded: call riderLevel.load first');
  return run;
}

/**
 * THE ONE PLACE OF THIS PAGE THAT STEPS THE RULES: before the step a ride of my own is told the view of the bar
 * newly ahead, as the app's step() tells a player's run (src/app/core.ts; page-view.ts).
 */
function stepped(sim: Sim, given: readonly InputBody[]): ReturnType<Sim['step']> {
  const told = telling?.(sim.state) ?? null;
  return sim.step(told === null ? given : [told, ...given]);
}

const riderLevel = {
  width, height,
  /** Load a replay file: the rules start as the file says; nothing is stepped yet. */
  load(file: ReplayFile): { level: string; steps: number; hz: number; sameData: boolean; fileData: string; treeData: string; field: string; viewW: number; viewH: number } {
    const data = buildData();
    inputs = new Map();
    for (const input of file.inputs) {
      const list = inputs.get(input.tick);
      if (list) list.push(input);
      else inputs.set(input.tick, [input]);
    }
    // PICK (kit/REQUESTS.md R6 asks one replay in the four windows; game-plan/BALANCE-feel.md, section 1: every
    // window shows view_area_L2 of ground): a replay holds the field of the window it was recorded in. Where
    // this window has that shape, the file's own start is played. Where it has another, the same inputs are
    // played with this window's own field (`viewOf`), so that the picture has the game's own pixels a L in this
    // window; the ride is then these inputs in this field, not the recorded one, and `field` says so.
    // THE VIEW OF A RIDE OF MY OWN IS THE APP'S (page-view.ts, tests/world/rider/page-view.test.ts; the lead's order of
    // Dec 5, 2026, 1:10 AM MT): windowView of this window, the tray's foot and the parts over the field with it, and
    // the app's word of the next bar before each step. The file's own inputs of a view are another window's: left out.
    const own = Math.abs(file.start.view.w / file.start.view.h - width / height) > SAME_SHAPE;
    const mine = own ? pageViewOf(data, file.start.level, width, height) : null;
    const viewed = mine ? { ...file.start, view: mine.start } : file.start;
    const start = zoomAsked > 0 ? { ...viewed, fieldZoomStart: zoomAsked } : viewed;
    telling = mine ? mine.teller : null;
    if (own) for (const [tick, list] of inputs) inputs.set(tick, list.filter((i) => i.type !== 'view'));
    run = createSim(start, file.seed, file.capRow, buildModules(), { data, buildCommit: file.buildCommit });
    played = 0;
    steps = file.steps;
    stop = null;
    seen.hits.length = 0;
    seen.turns.length = 0;
    seen.halts.length = 0;
    seen.starts.length = 0;
    scene.reset();
    scene.setReduceMotion(reduceScene);
    return { level: levelId(run.state.meta.level), steps, hz: stepHz(), sameData: file.dataHash === data.hash, fileData: file.dataHash, treeData: data.hash, field: own ? "the window's own (the app's windowView)" : "the replay's", viewW: start.view.w, viewH: start.view.h };
  },
  /** Step the rules to the step `to` of the replay, the scene ticked with every step's events, as the app ticks it. */
  stepTo(to: number): { step: number; tick: number; end: string | null; enemies: number; hits: number[]; turns: number[]; halts: number[]; starts: number[] } {
    const sim = need();
    while (played < Math.min(to, steps) && sim.state.run.end === null) {
      const facing = sim.state.rider.facing;
      const stood = Math.hypot(sim.state.rider.vel.x, sim.state.rider.vel.y) === 0;
      const asIs = inputs.get(played) ?? [];
      const whole = reduce && played === 0 ? [{ type: 'options', reduceMotion: true } as InputEvent, ...asIs] : asIs;
      const given = stop === null || played < stop.at ? whole : [
        ...whole.filter((i) => i.type !== 'steer'),
        ...(played === stop.at ? [{ type: 'steer', x: 0, y: 0 } as InputEvent] : played === stop.again && stop.last ? [stop.last] : []),
      ];
      const report = stepped(sim, given);
      scene.tick(sim.state, report.events);
      played += 1;
      if (report.events.some((e) => e.type === 'riderHit')) seen.hits.push(played);
      if (sim.state.rider.facing !== facing) seen.turns.push(played);
      const stands = Math.hypot(sim.state.rider.vel.x, sim.state.rider.vel.y) === 0;
      if (stands && !stood) seen.halts.push(played);
      if (!stands && stood) seen.starts.push(played);
    }
    return { step: played, tick: sim.state.clock.tick, end: sim.state.run.end === null ? null : String(sim.state.run.end.route ?? 'ended'), enemies: sim.state.enemies.length, hits: [...seen.hits], turns: [...seen.turns], halts: [...seen.halts], starts: [...seen.starts] };
  },
  /**
   * MY OWN RIDE into a lord's fight (no stored ride of this tree holds one): the start of the file with its
   * level changed for `level` (a land's tenth), `keptAlive` on (src/sim/contract/types.ts l.118: a hit lands, is
   * counted and is sent as it is, his health never falls under 1), and none of the file's inputs, which are
   * another level's. The fight is begun as the lords' own test begins it (tests/sim/boss/lords/ride-suite.ts
   * l.146 and l.147): the fights before the lord's said done, the wave clock put one tick before the lord's
   * time, by hand, on the page's own state before the first step. Call after `load`.
   */
  lordStart(file: ReplayFile, level: string): { level: string; lordAtS: number; wave: number; sameData: boolean } {
    const data = buildData();
    // the view: the app's under the first bar of THIS level, in every window (page-view.ts); the file's is another level's
    const mine = pageViewOf(data, level as LevelId, width, height);
    const start = { ...file.start, level: level as LevelId, keptAlive: true, firstRun: false, view: mine.start };
    telling = mine.teller;
    run = createSim(start, file.seed, file.capRow, buildModules(), { data, buildCommit: file.buildCommit });
    inputs = new Map();
    const row = data.level(level as LevelId);
    const lordAt = row.fights.findIndex((f) => f.row.lord === true);
    if (lordAt < 0) throw new Error(`no lord fights on ${level}`);
    run.state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < lordAt);
    run.state.clock.wave = run.ctx.ticks(row.fights[lordAt]!.atS) - 1;
    played = 0;
    steps = Number.MAX_SAFE_INTEGER;
    stop = null;
    seen.hits.length = 0; seen.turns.length = 0; seen.halts.length = 0; seen.starts.length = 0;
    scene.reset();
    scene.setReduceMotion(reduceScene);
    return { level: levelId(run.state.meta.level), lordAtS: row.fights[lordAt]!.atS, wave: run.state.clock.wave, sameData: file.dataHash === data.hash };
  },
  /**
   * That ride on, the stick never touched, until a hit of the lord's own lands on him (`lord` true) or of any
   * other body (`lord` false), `limit` steps at most. A hand of cards is answered by its first card and a chest
   * collected, each on the first step the rules take it, so that the world goes on. Answers the hit as the
   * rules sent it and the tick his safety ends.
   */
  toHitBy(lord: boolean, limit: number): { step: number; found: boolean; tick: number; attack: string; by: string; safetyUntil: number; hp: number; end: string | null } {
    const sim = need();
    const stopAt = played + limit;
    let found = false; let attack = ''; let by = '';
    while (!found && played < stopAt && sim.state.run.end === null) {
      const overlay = sim.state.run.overlay;
      const due = overlay !== null && sim.state.run.gateTick >= overlay.inputFrom;
      const given: InputEvent[] = !due ? [] : overlay.kind === 'hand' ? [{ type: 'pick', position: 0 } as InputEvent]
        : overlay.kind === 'chest' ? [{ type: 'prompt', prompt: 'chestCollect' } as InputEvent] : [];
      const report = stepped(sim, given);
      scene.tick(sim.state, report.events);
      played += 1;
      for (const e of report.events) {
        if (e.type !== 'riderHit') continue;
        seen.hits.push(played);
        const body = e.from >= 0 ? enemyById(sim.state, e.from) : undefined;
        const isLord = body !== undefined && body.form === 'boss' && body.hpClass === 'Lord';
        if (isLord === lord) { found = true; attack = e.attack; by = body === undefined ? 'no body' : body.body; }
      }
    }
    return { step: played, found, tick: sim.state.clock.tick, attack, by, safetyUntil: sim.state.rider.safetyUntil, hp: sim.state.rider.hp, end: sim.state.run.end === null ? null : String(sim.state.run.end.route ?? 'ended') };
  },
  /** `n` steps of that ride with no input, the scene ticked with each (the world's ticks, no overlay standing). */
  on(n: number): { tick: number; overlay: string | null; hits: number[] } {
    const sim = need();
    for (let i = 0; i < n; i++) {
      const report = stepped(sim, []);
      scene.tick(sim.state, report.events);
      played += 1;
      if (report.events.some((e) => e.type === 'riderHit')) seen.hits.push(played);
    }
    return { tick: sim.state.clock.tick, overlay: sim.state.run.overlay === null ? null : sim.state.run.overlay.kind, hits: [...seen.hits] };
  },
  /** Ride with a stop: the stick let go at the step `at`, the last steering before it given anew at `again` (see `stop`). Call after `load`, before the first step past `at`. */
  letGo(at: number, again: number): { at: number; again: number; steer: { x: number; y: number } | null } {
    let last: InputEvent | null = null;
    for (const [tick, list] of [...inputs.entries()].sort((p, q) => p[0] - q[0])) {
      if (tick >= at) break;
      for (const i of list) if (i.type === 'steer') last = i;
    }
    stop = { at, again, last };
    return { at, again, steer: last && last.type === 'steer' ? { x: last.x, y: last.y } : null };
  },
  /**
   * Step on until the rider is next hit, next turns or the run ends, `limit` steps at most: for the proof of his
   * states in a window whose ride is its own (another field, another ride: the steps of a hit differ a window).
   */
  until(what: 'hit' | 'turn' | 'end', limit: number): { step: number; found: boolean; end: string | null; hp: number; maxHp: number } {
    const sim = need();
    const list = what === 'hit' ? seen.hits : seen.turns;
    const had = list.length;
    const stopAt = Math.min(played + limit, steps);
    let found = false;
    while (!found && played < stopAt && sim.state.run.end === null) {
      riderLevel.stepTo(played + 1);
      found = what === 'end' ? sim.state.run.end !== null : list.length > had;
    }
    return { step: played, found, end: sim.state.run.end === null ? null : String(sim.state.run.end.route ?? 'ended'), hp: sim.state.rider.hp, maxHp: sim.state.rider.maxHp };
  },
  /** The app's way in: the rider's painter named, then `install(base)` and the door's `enter` of the run's level. */
  async world(base: string): Promise<{ level: string; pack: string; ready: boolean; stood: boolean; faults: string[]; rider: boolean; named: number }> {
    const level = levelId(need().state.meta.level);
    // ?cape=bare lays the cape without the rig's edge, for the pair shown to Brandon (CapeLook); else the game's own
    // ?hurt=off lays no outline of the hurt: the flash as it was before rule 7 of addendum 012, for the still beside it
    const asked = new URLSearchParams(window.location.search);
    // ?line=edge keeps the rig's dark edge over the hit's white shape (FlashLine); else the game's own
    const named = installRider(undefined, asked.get('cape') === 'bare' ? 'bare' : CAPE, asked.get('hurt') !== 'off', asked.get('line') === 'edge' ? 'edge' : FLASH_LINE, proof);
    door = install(base);
    const ready = await door.ready;
    const stood = await door.enter(level);
    // THE BLADE ON THE GROUND BY THE PAGE'S HAND (a sheet's pose, `way` below): the scene's item of the way he rides (kind
    // `warning`, look `facing`: src/scenes/level/kinds.ts, FACING_MARK_LOOK) is handed to its own painter (the marks
    // painter's) at the place and with the angle the page says. Nothing is drawn here; in a tree with no such painter
    // the kind's own answers for the look and nothing is wrapped.
    holdBlade();
    return { level, pack: packOf(level), ready, stood, faults: [...door.faults()], rider: lookFor('rider', '', '') !== null, named };
  },
  /**
   * After the run's end: `n` more steps of the rules with no input, the scene ticked with each, as the app's
   * loop goes on through the death moment (the world's clock stands, the gate's ticks go on). Answers what the
   * rider's item of the scene's list would be read by: the ticks of the world and of the gate.
   */
  after(n: number): { tick: number; gateTick: number; end: string | null; flashingBy: string } {
    const sim = need();
    if (sim.state.run.end === null) throw new Error('the run has not ended: after() steps past an end only');
    for (let i = 0; i < n; i++) scene.tick(sim.state, stepped(sim, []).events);
    return { tick: sim.state.clock.tick, gateTick: sim.state.run.gateTick, end: String(sim.state.run.end.route ?? 'ended'), flashingBy };
  },
  /**
   * MY OWN RIDE to the revive prompt (a ride whose start bought the Revive): step on until the rules open it,
   * `limit` steps at most. Answers where the rules stand then.
   */
  toPrompt(limit: number): { step: number; found: boolean; end: string | null; tick: number; gateTick: number; hp: number; reviveLeft: number } {
    const sim = need();
    const stopAt = Math.min(played + limit, steps);
    const open = (): boolean => sim.state.run.overlay !== null && sim.state.run.overlay.kind === 'revive';
    while (!open() && played < stopAt && sim.state.run.end === null) riderLevel.stepTo(played + 1);
    return { step: played, found: open(), end: sim.state.run.end === null ? null : String(sim.state.run.end.route ?? 'ended'), tick: sim.state.clock.tick, gateTick: sim.state.run.gateTick, hp: sim.state.rider.hp, reviveLeft: sim.state.rider.reviveLeft };
  },
  /** `n` steps of the rules with no input (a prompt standing, or a run ended), the scene ticked with each. */
  idle(n: number): { tick: number; gateTick: number; overlay: string | null } {
    const sim = need();
    for (let i = 0; i < n; i++) scene.tick(sim.state, stepped(sim, []).events);
    return { tick: sim.state.clock.tick, gateTick: sim.state.run.gateTick, overlay: sim.state.run.overlay === null ? null : sim.state.run.overlay.kind };
  },
  /**
   * The revive prompt answered, as the app answers it: no input until the prompt takes one (its guard), then
   * Rise again (true) or Fall (false) on one step. Answers the rules' ticks, whether `revived` was sent, and
   * the tick the rise's safety ends.
   */
  answer(rise: boolean): { tick: number; gateTick: number; waited: number; revived: boolean; ended: string | null; safetyUntil: number; hp: number } {
    const sim = need();
    const overlay = sim.state.run.overlay;
    if (overlay === null || overlay.kind !== 'revive') throw new Error('no revive prompt stands');
    let waited = 0;
    while (sim.state.run.gateTick < overlay.inputFrom) { scene.tick(sim.state, stepped(sim, []).events); waited += 1; }
    const report = stepped(sim, [{ type: 'prompt', prompt: 'revive', rise } as InputEvent]);
    scene.tick(sim.state, report.events);
    return { tick: sim.state.clock.tick, gateTick: sim.state.run.gateTick, waited, revived: report.events.some((e) => e.type === 'revived'), ended: sim.state.run.end === null ? null : String(sim.state.run.end.route ?? 'ended'), safetyUntil: sim.state.rider.reviveSafetyUntil, hp: sim.state.rider.hp };
  },
  /** My own ride goes on: the last steering before the stick was let go is given anew on the next step (see `stop`). Call after `letGo`. */
  rideOn(): { again: number; steer: { x: number; y: number } | null } {
    if (stop === null) throw new Error('the stick was not let go');
    stop = { ...stop, again: played };
    return { again: played, steer: stop.last && stop.last.type === 'steer' ? { x: stop.last.x, y: stop.last.y } : null };
  },
  /**
   * My own ride on (the replay's inputs as they stand, the stick as it was let go) until the world's tick is
   * `tick`, `limit` steps at most: a step under an overlay (a hand of cards) is no tick of the world.
   */
  toTick(tick: number, limit: number): { step: number; tick: number; end: string | null; overlay: string | null } {
    const sim = need();
    const stopAt = Math.min(played + limit, steps);
    while (sim.state.clock.tick < tick && played < stopAt && sim.state.run.end === null) riderLevel.stepTo(played + 1);
    return { step: played, tick: sim.state.clock.tick, end: sim.state.run.end === null ? null : String(sim.state.run.end.route ?? 'ended'), overlay: sim.state.run.overlay === null ? null : sim.state.run.overlay.kind };
  },
  /** Who gave the value of ?flashing= to the picture: the scene's own setFlashing, or the page's hand. */
  flashingBy(): string { return flashingBy; },
  /**
   * AN OFFER OF THE FLASH AT A HIT BY THE PAGE'S HAND (index.ts, FlashOffer; the picks: assets-src/rider/flash-offers.json):
   * the painter lays the offer in the place of today's from the next picture on; null: today's again. The rules, the
   * scene and the item are not touched: the hit, its step and the bit of it are the game's own.
   */
  flashOffer(offer: FlashOffer | null): boolean {
    if (offer === null) delete proof.flash;
    else proof.flash = offer;
    return proof.flash !== undefined;
  },
  /**
   * THE OFFER FOR THE LAID WING BY THE PAGE'S HAND (index.ts, WingOver; the pick: assets-src/mount-destrier/wing-over.json):
   * the painter lays the near wing once more over the cape while it swings up at a stand, from the next picture on;
   * null: today's again. The rules, the scene and the item are not touched.
   */
  wingOver(offer: WingOver | null): boolean {
    if (offer === null) delete proof.wingOver;
    else proof.wingOver = offer;
    return proof.wingOver !== undefined;
  },
  /** From the world's tick as it stands, the rider's item says a rise (see `moment`). Answers that tick and the safety's ticks. */
  rise(ago = 0): { tick: number; ticks: number } {
    moment.rise = need().state.clock.tick - ago;
    return { tick: moment.rise, ticks: settingNumber('revive_safety_s') * stepHz() };
  },
  /** The rider's item says the fall, `since` ticks of the gate after the run's end; null: no fall. Answers the death moment's ticks. */
  fall(since: number | null): { ticks: number } {
    moment.fall = since;
    return { ticks: riderPlan().deathTicks };
  },
  /**
   * His picture alone at another place of the field, said from the rider's own place in L (null: where he is). For a sheet
   * of one picture of him over a named piece of the floor; the rules are not touched and nothing else moves.
   */
  place(dx: number | null, dy: number): { x: number; y: number } | null {
    const r = need().state.rider.pos;
    moment.at = dx === null ? null : { x: r.x + dx, y: r.y + dy };
    return moment.at;
  },
  /** A sheet's pose by the page's hand: his item says the whole riding speed (the gallop of this tick), or again what the rules say. */
  gallop(on: boolean): void {
    moment.gallop = on;
  },
  /**
   * A sheet's pose by the page's hand: `how` 'gallop' (his item says the whole riding speed), 'halt' (no speed) or null (what
   * the rules say); `facing` 1, -1 or null (the rules' own). For the sheet of the lance's point on every key and side.
   * `lost`, with 'gallop' alone: the share of the riding speed his item is made to have lost (none said: none).
   */
  pose(how: 'gallop' | 'halt' | null, facing: 1 | -1 | null, lost?: number): void {
    moment.gallop = how === 'gallop';
    moment.lost = how === 'gallop' && lost !== undefined ? lost : 0;
    moment.halt = how === 'halt';
    moment.facing = facing;
  },
  /**
   * A sheet's pose by the page's hand: the blade on the ground laid along `angle` (radians on the state's ground, y down
   * the screen; null: what the scene says) at a place said from the rider's own in L (none said: where his picture is).
   */
  way(angle: number | null, dx?: number, dy?: number): boolean {
    const r = need().state.rider.pos;
    moment.way = angle;
    moment.bladeAt = angle === null || dx === undefined || dy === undefined ? null : { x: r.x + dx, y: r.y + dy };
    return holdBlade();
  },
  /** His picture alone laid `widths` widths of the view off to the side: no part of him on the picture, the field as it is. */
  away(widths: number): void {
    const sim = need();
    moment.at = { x: sim.state.rider.pos.x + sim.state.view.w * widths, y: sim.state.rider.pos.y };
  },
  /**
   * THE NEAR WING ON A SHEET, BY THE PAGE'S HAND: `stage`, the Holy stage his item is made to say (null: what the scene
   * says); `since`, how many ticks ago the wing's sweep is said to have been (null: none, the wing at rest); `hit`,
   * the bit `flash` or a hit two ticks ago (the hurt's outline), null: neither. The rules are not touched.
   */
  wing(stage: number | null, since: number | null, hit: 'flash' | 'hurt' | null): void {
    moment.holy = stage;
    moment.swept = since;
    moment.hit = hit;
  },
  /**
   * ANOTHER BEAT OF THE RAISED WINGS BESIDE THE ONE BUILT, ON A FILM (index.ts, `Proof.sweep`): what the page lays in
   * the place of the rig's `wing.raised.sweep` and `sweepStop` while a sweep is told (`wing`). null: the rig's own.
   * An offer's picks are its film's (assets-src/mount-destrier/holy-sweep-film.json); the rig is not touched.
   */
  beat(hand: NonNullable<Proof['sweep']> | null): void {
    delete proof.sweep;
    if (hand !== null) proof.sweep = hand;
  },
  /** The offer's sheet of a turn whose cape and tail follow for `ticks` ticks (null: none); see `moment.follow` above. */
  follow(ticks: number | null): void {
    moment.follow = ticks;
  },
  /**
   * THE GOLD AFTER A RISE ON A SHEET (work/manager/BUILD-43.md, 5; index.ts, `Proof`). `look`: levers of rig.json's
   * `look` changed for this picture (all four strengths at nothing: no aura at the same tick). `ring`: the ring laid
   * in his own item by the page's hand, the scene's item of the form `safetyRing` not being listed yet (R85).
   * `across`: a width of the ring in L in the place of the data's `revive_aura_across_L`, as a sheet's script read
   * it from the plan's own line before the data held the name. null: the game's.
   */
  gold(how: { look?: Partial<Look>; ring?: boolean; across?: number } | null): void {
    delete proof.look; delete proof.ring; delete proof.plan;
    if (how === null) return;
    if (how.look) proof.look = how.look;
    if (how.ring) proof.ring = true;
    if (how.across !== undefined) proof.plan = { ...riderPlan(), aura: { ...riderPlan().aura, acrossL: how.across } };
  },
  /** Where the rules' rider is on the field, in L. */
  where(): { x: number; y: number } {
    const r = need().state.rider.pos;
    return { x: r.x, y: r.y };
  },
  /**
   * THE WORDS OF THE WINGS' SWING AS THE PAINTER WAS LAST GIVEN THEM (index.ts, `wingRaised`): his item's `speed` and
   * `gaitFrom` (null: none told) and the sink's tick of that draw. null: nothing drawn yet. Read, nothing changed.
   */
  gait(): { speed: number | null; gaitFrom: number | null; now: number } | null {
    if (given === null) return null;
    return { speed: given.item.speed ?? null, gaitFrom: given.item.gaitFrom ?? null, now: given.now };
  },
  /** One picture on the canvas; what the scene's view counted for it, and where the rider stands on it in pixels (where he is placed, if he is). */
  show(alpha: number): { parts: number; pictures: number; standIns: string[]; rider: { x: number; y: number; pxPerL: number }; lance: { x: number; y: number; side: number; key: string } | null; pose: { state: string; mane: string; tail: string; cape: string; tailRot: number; capeRot: number; slack: number } | null } {
    const sim = need();
    scene.setDiagnostic('none');
    scene.draw(sim.state, alpha);
    // `without`: the named pictures are held back for this one render and given back after it; the scene's own
    // draw is whole and nothing of its state is touched
    const held = notDrawn.length === 0 ? [] : leaves(scene.root, '', []).filter((l) => l.node.renderable && notDrawn.some((n) => (n.endsWith('*') ? l.name.startsWith(n.slice(0, -1)) : n === l.name)));
    for (const l of held) l.node.renderable = false;
    stage.renderer.render(top);
    for (const l of held) l.node.renderable = true;
    finish(stage);
    const counts = (scene as LevelView).counts();
    const v = sim.state.view;
    const pxPerL = Math.max(width / v.w, height / v.h);
    // the lance's point as the painter's reader says it for the item and the tick this picture was drawn with, in pixels of the picture
    const point = given === null ? null : lanceAt(given.item, given.now, moment.fall ?? undefined);
    const lance = point === null ? null : { x: width / 2 + (point.x - v.x) * pxPerL, y: height / 2 + (point.y - v.y) * pxPerL, side: point.side, key: point.key };
    // the keys the painter laid for that item and tick (a sheet's script lays the same keys beside the game's own picture)
    const q = given === null ? null : poseAt(given.item, given.now, undefined, undefined, moment.fall ?? undefined);
    const pose = q === null ? null : { state: q.state, mane: q.mane, tail: q.tail, cape: q.cape, tailRot: q.tailRot, capeRot: q.capeRot, slack: q.slack };
    return { parts: counts.parts, pictures: counts.pictures, standIns: scene.standIns().map((s) => s.id).sort(), rider: { x: width / 2 + ((moment.at ?? sim.state.rider.pos).x - v.x) * pxPerL, y: height / 2 + ((moment.at ?? sim.state.rider.pos).y - v.y) * pxPerL, pxPerL }, lance, pose };
  },
  /** Who stands within `reach` L of the rider by the rules, nearest first: so a shape beside him on a picture can be named. */
  near(reach: number): { tick: number; foes: { id: number; body: string; dx: number; dy: number; hp: number }[] } {
    const sim = need();
    const r = sim.state.rider.pos;
    const foes = sim.state.enemies
      .map((e) => ({ id: e.id, body: String(e.body), dx: e.pos.x - r.x, dy: e.pos.y - r.y, hp: e.hp }))
      .filter((e) => Math.hypot(e.dx, e.dy) <= reach)
      .sort((p, q) => Math.hypot(p.dx, p.dy) - Math.hypot(q.dx, q.dy));
    return { tick: sim.state.clock.tick, foes };
  },
  /**
   * The danger marks of the rules (state.hazards that are no shot: they stay, or still tell) whose edge lies
   * within `reach` L of the rider, nearest edge first: so a sheet can show the gold over the edge of one.
   */
  marks(reach: number): { tick: number; marks: { id: number; attack: string; phase: string; shape: string; edge: number; endAt: number; r: number }[] } {
    const sim = need();
    const r = sim.state.rider.pos;
    const marks = sim.state.hazards
      .filter((h) => h.phase !== 'spent' && (h.phase === 'tell' || !h.once))
      .map((h) => {
        const s = wholeOf(h.shape);
        let edge = Infinity;
        if (s.kind === 'circle') edge = Math.abs(Math.hypot(s.x - r.x, s.y - r.y) - s.r);
        else if (s.kind === 'ring') edge = Math.abs(Math.hypot(s.x - r.x, s.y - r.y) - s.rOuter);
        else if (s.kind === 'capsule') {
          // the lane's edge: how far he is from its middle line, less its half width
          const dx = s.x1 - s.x0, dy = s.y1 - s.y0, len = dx * dx + dy * dy;
          const t = len > 0 ? Math.min(Math.max(((r.x - s.x0) * dx + (r.y - s.y0) * dy) / len, 0), 1) : 0;
          edge = Math.abs(Math.hypot(r.x - s.x0 - dx * t, r.y - s.y0 - dy * t) - s.r);
        }
        return { id: h.id, attack: h.attack, phase: h.phase, shape: s.kind, edge, endAt: h.endAt, r: s.kind === 'ring' || s.kind === 'sector' ? s.rOuter : s.kind === 'box' ? 0 : s.r };
      })
      .filter((m) => m.edge <= reach)
      .sort((p, q) => p.edge - q.edge);
    return { tick: sim.state.clock.tick, marks };
  },
  /** The ride stepped on until the edge of a danger mark no wider than `widest` L (its radius) that lasts `lasts` ticks more lies within `reach` L of the rider, or `limit` steps are played. */
  toMark(limit: number, reach: number, lasts: number, widest = Infinity): { step: number; found: boolean; end: string | null } {
    const sim = need();
    const stopAt = Math.min(played + limit, steps);
    const open = (): boolean => riderLevel.marks(reach).marks.some((m) => m.endAt >= sim.state.clock.tick + lasts && m.r <= widest);
    while (!open() && played < stopAt && sim.state.run.end === null) riderLevel.stepTo(played + 1);
    return { step: played, found: open(), end: sim.state.run.end === null ? null : String(sim.state.run.end.route ?? 'ended') };
  },
  /**
   * WHOSE PICTURE IS THAT (the mapper's row O2552; the lead's KP14 of Dec 10, 2026, 1:08 AM MT: `name by a still
   * with the layers turned off whose picture it is`). Every picture and shape of the scene's drawn tree, as `show`
   * last left it, whose box on the canvas meets the box `box` (in L from where his picture stands, as `cut`), in
   * the order they are rendered: its name (see `leaves`), what holds it, its box in pixels of the canvas, its
   * opacity on the picture. Read off the tree after one `show`; nothing is changed.
   */
  laid(alpha: number, box: number[]): { n: number; name: string; path: string; x: number; y: number; w: number; h: number; alpha: number }[] {
    const r = riderLevel.show(alpha).rider;
    const x0 = r.x + box[0]! * r.pxPerL, y0 = r.y + box[1]! * r.pxPerL, x1 = r.x + box[2]! * r.pxPerL, y1 = r.y + box[3]! * r.pxPerL;
    const out: { n: number; name: string; path: string; x: number; y: number; w: number; h: number; alpha: number }[] = [];
    leaves(scene.root, '', []).forEach((l, n) => {
      const b = l.node.getBounds();
      if (!l.node.renderable || b.maxX <= x0 || b.minX >= x1 || b.maxY <= y0 || b.minY >= y1) return;
      out.push({ n, name: l.name, path: l.path, x: Math.round(b.minX), y: Math.round(b.minY), w: Math.round(b.maxX - b.minX), h: Math.round(b.maxY - b.minY), alpha: l.node.getGlobalAlpha(false) });
    });
    return out;
  },
  /**
   * THE RIDE STEPPED ON UNTIL A PICTURE OF THAT NAME IS LAID WHOLE ON THE CANVAS (row O1551, the lead's KP14 of
   * Dec 10, 2026: a still of a foe's own key from the game's own picture, so the key is named by the pack and
   * never by a tick typed here), `edge` pixels or more inside every side, or `limit` steps are played. The scene
   * draws each step (nothing is rendered). Told: the picture's box on the canvas, the point it is laid at, on the
   * canvas and on the ground of the rules (by the state's view), whether it is laid mirrored; the foe of the
   * rules who stands nearest that point and the way he faces by the rules; and where the rider stands, so a cut
   * can be laid round it in L from him (`cut`). With `by`: the picture of that name laid nearest that place of
   * the ground alone counts, and only within `by.within` L of it (the same picture followed from step to step).
   */
  toLaid(name: string, limit: number, edge: number, by?: { x: number; y: number; within: number }): { step: number; found: boolean; end: string | null; at: Found | null; rider: { x: number; y: number; pxPerL: number } } {
    const sim = need();
    const stopAt = Math.min(played + limit, steps);
    const px = (): { x: (wx: number) => number; y: (wy: number) => number; pxPerL: number } => {
      const v = sim.state.view;
      const pxPerL = Math.max(width / v.w, height / v.h);
      return { x: (wx) => width / 2 + (wx - v.x) * pxPerL, y: (wy) => height / 2 + (wy - v.y) * pxPerL, pxPerL };
    };
    const seek = (): Found | null => {
      scene.setDiagnostic('none');
      scene.draw(sim.state, 0);
      const to = px();
      const v = sim.state.view;
      let best: Found | null = null, bestOff = Infinity;
      for (const l of leaves(scene.root, '', [])) {
        if (l.name !== name || !l.node.renderable) continue;
        const b = l.node.getBounds();
        if (b.minX < edge || b.minY < edge || b.maxX > width - edge || b.maxY > height - edge) continue;
        const g = l.node.getGlobalPosition();
        const gx = v.x + (g.x - width / 2) / to.pxPerL, gy = v.y + (g.y - height / 2) / to.pxPerL;
        let who: Found['foe'] = null;
        for (const e of sim.state.enemies) {
          const off = Math.hypot(to.x(e.pos.x) - g.x, to.y(e.pos.y) - g.y);
          if (who === null || off < who.offPx) who = { id: e.id, body: String(e.body), fx: e.facing?.x ?? 0, fy: e.facing?.y ?? 0, offPx: off };
        }
        const here: Found = { x: b.minX, y: b.minY, w: b.maxX - b.minX, h: b.maxY - b.minY, ox: g.x, oy: g.y, gx, gy, mirrored: l.node.scale.x < 0, foe: who };
        if (by === undefined) return here;
        const off = Math.hypot(gx - by.x, gy - by.y);
        if (off <= by.within && off < bestOff) { best = here; bestOff = off; }
      }
      return best;
    };
    let at = seek();
    while (at === null && played < stopAt && sim.state.run.end === null) {
      riderLevel.stepTo(played + 1);
      at = seek();
    }
    const to = px();
    return { step: played, found: at !== null, end: sim.state.run.end === null ? null : String(sim.state.run.end.route ?? 'ended'), at, rider: { x: to.x((moment.at ?? sim.state.rider.pos).x), y: to.y((moment.at ?? sim.state.rider.pos).y), pxPerL: to.pxPerL } };
  },
  /**
   * THE LAYERS TURNED OFF, for a still that names a picture (`laid`): the pictures of these names are not rendered
   * by `show`, `png`, `cut` and `jpeg` until this is called anew; none: the game's own picture. A name that ends
   * in `*` stands for every name that begins so (a pack's every frame). The scene draws all it draws; the render
   * alone leaves them out.
   */
  without(names: readonly string[]): void {
    notDrawn = [...names];
  },
  /** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
  png(alpha: number): string {
    riderLevel.show(alpha);
    return canvas.toDataURL('image/png');
  },
  /**
   * One picture cut round him, as a PNG data address: the piece of the canvas from `box[0]`, `box[1]` to `box[2]`,
   * `box[3]` in L from where his picture stands, at the canvas's own pixels (nothing scaled). For a sheet of many
   * small stills: the whole pictures are never written.
   */
  cut(alpha: number, box: number[]): { url: string; x: number; y: number; w: number; h: number; pxPerL: number; state: string | null } {
    const got = riderLevel.show(alpha);
    const r = got.rider;
    const x = Math.round(r.x + box[0]! * r.pxPerL), y = Math.round(r.y + box[1]! * r.pxPerL);
    const w = Math.round((box[2]! - box[0]!) * r.pxPerL), h = Math.round((box[3]! - box[1]!) * r.pxPerL);
    const piece = document.createElement('canvas');
    piece.width = w; piece.height = h;
    const pen = piece.getContext('2d');
    if (!pen) throw new Error('no 2d canvas for the cut');
    pen.drawImage(canvas, x, y, w, h, 0, 0, w, h);
    return { url: piece.toDataURL('image/png'), x, y, w, h, pxPerL: r.pxPerL, state: got.pose === null ? null : got.pose.state };
  },
  /** The same as a JPEG, for the pictures of a clip. */
  jpeg(alpha: number, quality: number): string {
    riderLevel.show(alpha);
    return canvas.toDataURL('image/jpeg', quality);
  },
};
declare global { interface Window { riderLevel: typeof riderLevel } }
window.riderLevel = riderLevel;
