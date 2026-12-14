// The dev page of THE BATTLEMENT GARGOYLE'S FALLEN BLOCK, a working look for one sheet (the lead's mail of
// Dec 5, 2026, 3:59 AM MT: "a sheet to me first on land 1's floor, wide and upright phone at 100 and 300
// percent, beside the plan's words for it").
//
// The scene of the build (createLevelScene) on the one render path of the build, shown a run of the real rules
// started at the gargoyle's level of the first land (level 4) and ridden by inputs alone. The knight, the floor
// and the camera are the rules' own.
//
// STAND-INS OF THIS PAGE, each read back from the DRAWN picture by the sheet's script and never from the copy:
//   `blocks()`  no body of the gargoyle is in the game and the scene of this tree lists no barrier of the
//               field, so the scene is shown a COPY of the state in which the level's own list of solids
//               holds, beside its own, a round solid of the class `barrier` at each place asked, of the radius
//               the rules raise the block with (src/sim/boss/skylord.ts l.184: half the kit card S2's
//               `Strike.across_L`, read by its name); the scene lists it as an item `solid` of the look
//               `barrier`, which is the line the scene's builder names for its round T47. The copy holds no
//               enemy and no danger mark. The rules' state is not touched. For the eye to compare, the same
//               copy may hold solid props of the land's own classes beside the block (`beside`), which the
//               game's own painter draws.
//   `marks`     ONCE, FOR THE EYE (the lead's word of Dec 5, 2026, 5:15 AM MT: "the block ONCE inside a fight's
//               marks (a ring and a lane over it, stand-ins said)"): the same copy may hold two hazards in their
//               tell, laid by the page and made by no rule: a lane of the Swoop's own mark word that ends at
//               the block, and a ring band of the Call's that passes over it. Their sizes are the page's, in
//               the block's radius; the game's own painter of the marks draws them.
//   `long`      FOR THE THIRTY-SECOND SHEET (the lead's mail of Dec 5, 2026, 6:08 AM MT: a raised solid's painted
//               look, "a sheet first, from kept pieces and code"): the same copy may hold LONG solids of the
//               class `barrier` (a capsule: a pike row, a ridge), of the sizes the rules raise them with
//               (`raisedSizes`), which the page's painter draws as the picket of barrier-look.ts; or, for the
//               eye, the same capsule as a solid of the land's own class `long`, which the game's painter
//               draws. `lanes`: a told lane over each row, as the rules tell a Pike Wall, made by no rule.
//               The copy holds no fight of a boss. `rideTo`: the knight ridden to a place by inputs alone.
//   the painter: the working painter of block-look.ts, registered by this page for (`solid`, `barrier`) from
//               a pack of its own under out/. Which piece a block wears is the page's switch, by the solid's id.
// The page reads no clock. No part of the built site.
import { Container } from 'pixi.js';
import { createStage, finish } from '../../../../src/core/renderer';
import { levels, settingNumber } from '../../../../src/data/index';
import { kitNumber, proseNumber } from '../../../../src/data/views';
import { CAP_ROW_NAMES, STEER_GRID, buildModules, createSim, firstRideStart, viewOf } from '../../../../src/sim/index';
import type { CapRowName, InputBody, Sim, State } from '../../../../src/sim/index';
import type { Bounds, Hazard, Solid } from '../../../../src/sim/contract/types';
import { createLevelScene } from '../../../../src/scenes/level/index';
import type { LevelView } from '../../../../src/scenes/level/view';
import { levelId } from '../../../../src/sim/contract/data';
import { longSize } from '../../../../src/sim/field/solids';
import { solidCapsule } from '../../../../src/sim/contract/index';
import { ANY, enter, frameInfo, install, lookFor, register } from '../../../../src/world/index';
import type { WorldDoor } from '../../../../src/world/index';
import { hudTopShareOf } from '../../../../src/ui/hud-top';
import { referenceWindow, textScales } from '../../../../src/ui/window-rule';
import { isLordFight, lordOwn } from '../../../../src/sim/boss/lords/frame';
import { SKYLORD_KEY, skylordOwn } from '../../../../src/sim/boss/skylord';
import { PLACE, measure, named } from '../../../../src/sim/boss/lords/numbers';
import { ridgeMeasures } from '../../../../src/sim/enemies/ridges';
import { BLOCK, fallenBlock } from './block-look';
import type { BlockShow } from './block-look';
import { LANDS, paintGround } from '../../../../src/world/floors/index';
import { RING_WALL_KIND, paintRingWall } from '../../../../src/world/floors/ring-wall';
import { paintRaised, paintRaisedFalling, paintRaisedFoot } from '../../../../src/world/floors/raised';
import { RAISED } from '../../../../src/world/floors/look';
import { raisedRow } from './barrier-look';
import type { RaisedTint } from './barrier-look';

const PER_CENT = 100;
/** The pack of the working pictures (assets-src/walls-la1/block.py, part.json). */
const BLOCK_PACK = 'blockdev';
/** The class of a solid another module laid for a time (src/sim/contract/types.ts, Barrier). */
const BARRIER = 'barrier';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
/** What the ground's item carried at the last picture painted through `groundWatch`'s line (the sheet of row O244). */
interface GroundSeen { look: string; form: string; x: number; y: number; w: number; h: number; ring: { x: number; y: number; r: number } | null }
let groundSeen: GroundSeen | null = null;
const scene = createLevelScene();
top.addChild(scene.root);
scene.resize(width, height);
let run: Sim | null = null;
let door: WorldDoor | null = null;
let shown: State | null = null;
/** The page's switch: which piece the solid of an id wears, whether the plan's shadow lies under it, and what was laid at the last picture. */
const worn = { by: new Map<number, BlockShow>(), rows: new Map<number, { tint: RaisedTint; tall: number }>(), shadow: true, laid: 0, items: 0 };

function need(): Sim {
  if (!run) throw new Error('No run is started: call blockDev.startRun first');
  return run;
}
function now(): State {
  return shown ?? need().state;
}

/** Every overlay answered with its first choice, as the sheets' level page answers it (src/world/sheets/dev/level.ts). */
function overlayInputs(state: State): InputBody[] | null {
  const overlay = state.run.overlay;
  if (overlay === null) return null;
  if (state.run.gateTick < overlay.inputFrom) return [];
  if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
  if (overlay.kind === 'chest') {
    if (overlay.stage === 'reveal') return [{ type: 'skip' }];
    if (overlay.stage === 'choice') return [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }];
    return [{ type: 'prompt', prompt: 'chestCollect' }];
  }
  if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
  if (overlay.cards.length === 0) return [{ type: 'skip' }];
  return [{ type: 'pick', position: 0 }];
}

/** The top HUD strip as the app sends it to the rules (src/app/core.ts, viewNow), a share of this window's height at the first Text size. */
function strip(): number {
  return hudTopShareOf(referenceWindow('the dev page', { width, height }), textScales()[0]! * PER_CENT);
}

/** The radius the rules raise the gargoyle's block with (src/sim/boss/skylord.ts l.184, `blockR`). */
function blockR(): number {
  return kitNumber('S2', 'Strike', 'across_L') / 2;
}

function report(): { clockS: number; tick: number; x: number; y: number; facing: number; radius: number; enemies: number } {
  const st = need().state;
  return { clockS: st.clock.tick / settingNumber('sim_step_hz'), tick: st.clock.tick, x: st.rider.pos.x, y: st.rider.pos.y, facing: st.rider.facing, radius: settingNumber('rider_body_radius_L'), enemies: st.enemies.length };
}

/** The canvas's own clear colour as the stage was made with it, kept at the first call of `groundBare` (the sheet of the ward under the game's own marks). */
let bareBack: number | null = null;
/** The base and the digits a colour is said in (`groundBare`'s answer): no number of the game. */
const HEX = 16;
const HEX_DIGITS = 6;
/** The middle of a hazard's shape, for the question whether it lies in a ring (`onGround`): a holed shape's is its whole shape's, a capsule's lies between its ends. */
function middleOf(s: Hazard['shape']): { x: number; y: number } {
  if (s.kind === 'holed') return middleOf(s.of);
  if (s.kind === 'capsule') return { x: (s.x0 + s.x1) / 2, y: (s.y0 + s.y1) / 2 };
  return { x: s.x, y: s.y };
}

/** The card of Castellan Vane's Pike Wall, by its heading in the lords' file (game-plan/ENEMIES-lords.md l.83). */
const PIKE_WALL = 'V3. Pike Wall, Castellan Vane';

const blockDev = {
  width, height,
  /**
   * THE LONG RAISED SOLIDS' SIZES, read as the rules read them and typed nowhere. `pike`: one row of Vane's Pike
   * Wall as the field is asked to raise it (src/sim/boss/lords/vane.ts l.21 to l.69: from half the gap out to
   * the lord's ring's rim, as wide as the card's Strike; frame.ts l.486 to l.491: the capsule that lies in that
   * box). `ridge`: a Sand Ridge of LA4 (src/sim/enemies/ridges.ts, ridgeMeasures: across the bearing and thick
   * along it), never raised on land 1, here for the eye alone; its capsule is the page's (as thick as the card
   * says, as long as the card says end to end).
   */
  raisedSizes(): { pike: { half: number; r: number; longL: number }; ridge: { half: number; r: number; longL: number } } {
    const gap = measure(PIKE_WALL, 'When', 'L', PLACE.FIRST);
    const w = named(PIKE_WALL, 'Strike', 'wide_L') / 2;
    const long = settingNumber('lord_arena_radius_L') - gap / 2;
    const r = Math.min(w, long / 2);
    const m = ridgeMeasures();
    return { pike: { half: long / 2 - r, r, longL: long }, ridge: { half: m.across / 2 - m.thick / 2, r: m.thick / 2, longL: m.across } };
  },
  /** Start a run of the real rules at the level `number` of the first land, in this window's view, the knight kept alive (the rules' test switch). */
  startRun(row: string, seed: number, number: number): { level: string; view: { w: number; h: number }; bounds: Bounds | null; keptAlive: boolean } {
    if (!(CAP_ROW_NAMES as readonly string[]).includes(row)) throw new Error(`There is no cap row "${row}": the rows are ${CAP_ROW_NAMES.join(', ')}`);
    const level = levelId({ land: levels[0]!.number, level: number });
    run = createSim({ ...firstRideStart(), level, view: viewOf(width / height, undefined, strip()), keptAlive: true }, seed, row as CapRowName, buildModules());
    shown = null;
    scene.reset();
    const b = run.state.field.bounds;
    return { level, view: { w: run.state.view.w, h: run.state.view.h }, bounds: b ? { ...b } : null, keptAlive: run.state.meta.start.keptAlive === true };
  },
  /** `n` ticks of the rules, the knight steered by (x, y) of the steer's grid (nothing: standing). */
  ticks(n: number, sx = 0, sy = 0): ReturnType<typeof report> {
    const sim = need();
    for (let i = 0; i < n && sim.state.run.end === null; i++) {
      const steer: InputBody[] = [{ type: 'steer', x: Math.round(sx * STEER_GRID) + 0, y: Math.round(sy * STEER_GRID) + 0 }];
      const made = sim.step(overlayInputs(sim.state) ?? steer);
      scene.tick(sim.state, made.events);
    }
    shown = null;
    return report();
  },
  /**
   * The knight steered to `goal` (the rules' own ride, by inputs alone) until he is within `nearL` of it or the
   * rules' clock reads `untilS`. Says how it ended and whether a boss's fight had begun by then.
   */
  rideTo(goal: { x: number; y: number }, nearL: number, untilS: number): ReturnType<typeof report> & { end: string; fight: string | null } {
    const sim = need();
    const hz = settingNumber('sim_step_hz');
    let end = 'clock';
    while (sim.state.clock.tick < untilS * hz) {
      if (sim.state.run.end !== null) { end = 'runOver'; break; }
      const p = sim.state.rider.pos;
      const left = Math.hypot(goal.x - p.x, goal.y - p.y);
      if (left <= nearL) { end = 'reached'; break; }
      // `+ 0` so that no minus zero goes into an input.
      const steer: InputBody[] = [{ type: 'steer', x: Math.round(((goal.x - p.x) / left) * STEER_GRID) + 0, y: Math.round(((goal.y - p.y) / left) * STEER_GRID) + 0 }];
      const made = sim.step(overlayInputs(sim.state) ?? steer);
      scene.tick(sim.state, made.events);
    }
    shown = null;
    return { ...report(), end, fight: sim.state.boss?.stage ?? null };
  },
  /** The number of the lord's level of the first land: the level whose row holds the lord's fight. Read only. */
  lordLevel(): number {
    const found = levels[0]!.levels.find((l) => l.fights.some((x) => x.lord === true));
    if (!found) throw new Error('the first land has no level with the lord\'s fight');
    return found.level;
  },
  /**
   * The number of the first level of the first land whose row holds a fight of the Skylord's role in its plain
   * form (the Battlement Gargoyle, whose Block Drop leaves the fallen block). Read only; the data's own words.
   */
  skylordLevel(): number {
    const found = levels[0]!.levels.find((l) => l.fights.some((x) => x.role === 'Skylord' && !x.strongerForm));
    if (!found) throw new Error('the first land has no level with a plain Skylord\'s fight');
    return found.level;
  },
  /**
   * THE SKYLORD'S BAG AS THE RULES HOLD IT, read only (the sheet of the fallen block laid by the game; the lead's
   * yes of Dec 5, 2026, 11:19 AM MT): the attack under way, the blocks that lie (with the tick a lane first ended
   * at each, `lanedAt`, -1 while none has) and the blocks that went, each with the tick and the kind of its end.
   * null while the fight under way is not a Skylord's.
   */
  sky(): { tick: number; attack: string; air: string; blocks: { id: number; x: number; y: number; r: number; until: number; lanedAt: number; solid: number }[]; gone: { id: number; at: number; ended: string; lanedAt: number }[] } | null {
    const st = need().state;
    const b = st.boss;
    if (!b || b.stage !== 'fight' || b.own[SKYLORD_KEY] === undefined) return null;
    const own = skylordOwn(b);
    return {
      tick: st.clock.tick, attack: own.attack, air: own.air,
      blocks: own.blocks.map((q) => ({ id: q.id, x: q.x, y: q.y, r: q.r, until: q.until, lanedAt: q.lanedAt ?? -1, solid: q.solid ?? -1 })),
      gone: (own.gone ?? []).map((q) => ({ id: q.id, at: q.at, ended: q.ended, lanedAt: q.lanedAt ?? -1 })),
    };
  },
  /**
   * THE BLOCK DROP'S MARK AS THE RULES HOLD IT, read only (the thirty-seventh sheet: the block that falls, laid
   * by the game): the Skylord's attack and its phase, and the hazard his bag names, with its own phase, the tick
   * it is live from, the tick it ends and its place. null while no Skylord fights; `mark` null while the bag
   * names no hazard of the state. The scene lists the falling block from the same words (its skylord-blocks.ts).
   */
  drop(): { tick: number; attack: string; phase: string; mark: { id: number; phase: string; liveAt: number; endAt: number; x: number; y: number; r: number } | null } | null {
    const st = need().state;
    const b = st.boss;
    if (!b || b.stage !== 'fight' || b.own[SKYLORD_KEY] === undefined) return null;
    const own = skylordOwn(b);
    const h = st.hazards.find((q) => q.id === own.hazard);
    return {
      tick: st.clock.tick, attack: own.attack, phase: own.phase,
      mark: h === undefined ? null : { id: h.id, phase: h.phase, liveAt: h.liveAt, endAt: h.endAt, x: h.shape.kind === 'circle' ? h.shape.x : Number.NaN, y: h.shape.kind === 'circle' ? h.shape.y : Number.NaN, r: h.shape.kind === 'circle' ? h.shape.r : Number.NaN },
    };
  },
  /**
   * FOR THE BARE STILL of that sheet alone: the game's painters of a raised solid switched off (`true`: a block
   * that lies is listed and nothing is laid for it; one that falls is not listed, since no painter of its own
   * answers) or named again as the game names them. Called after `world` stood with `own`. Says whether the
   * game's own painters answer after the call.
   */
  raisedOff(off: boolean): boolean {
    const none = (): void => { /* nothing is laid */ };
    register('solid', RAISED.look, ANY, off ? none : paintRaised);
    register('solid', RAISED.look, RAISED.foot, off ? none : paintRaisedFoot);
    register('solid', RAISED.look, RAISED.falling, off ? none : paintRaisedFalling);
    return lookFor('solid', RAISED.look, '') === paintRaised && lookFor('solid', RAISED.look, RAISED.falling) === paintRaisedFalling;
  },
  /**
   * THE FIGHT AS THE RULES HOLD IT, read only (the sheet of the pike row laid by the game; the lead's order of Dec
   * 5, 2026, 9:02 AM MT): the boss's stage, phase, card and step, his body, and every raised solid of the field.
   */
  fight(): { tick: number; ended: ('killed' | 'got away')[]; stage: string | null; phase: number | null; card: string | null; step: string | null; lord: { x: number; y: number; hp: number; maxHp: number; r: number } | null; ring: { x: number; y: number; r: number } | null; barriers: { id: number; x: number; y: number; hx: number; hy: number; r: number; until: number; passing: number[] }[]; rider: { x: number; y: number }; hp: number } {
    const st = need().state;
    const b = st.boss;
    const body = b ? st.enemies.find((e) => e.id === b.enemyId) : undefined;
    const own = b && b.stage === 'fight' && isLordFight(b) ? lordOwn(b) : null;
    return {
      tick: st.clock.tick, stage: b ? `${b.card} ${b.stage}` : null, phase: own?.phase ?? null, card: own?.card ?? null, step: own?.step ?? null,
      lord: body ? { x: body.pos.x, y: body.pos.y, hp: body.hp, maxHp: body.maxHp, r: body.hurtRadius } : null,
      ring: b?.ring ? { x: b.ring.x, y: b.ring.y, r: b.ring.r } : null,
      barriers: (st.field.barriers ?? []).map((q) => ({ id: q.id, x: q.shape.x, y: q.shape.y, hx: q.shape.kind === 'capsule' ? q.shape.hx : 0, hy: q.shape.kind === 'capsule' ? q.shape.hy : 0, r: q.shape.r, until: q.until, passing: [...(q.passing ?? [])] })),
      rider: { x: st.rider.pos.x, y: st.rider.pos.y }, hp: st.rider.hp,
      // How each fight of this run ended, in their order: the rules' own list holds a tick for a boss killed and no
      // tick for one that got away (src/sim/boss/index.ts, `die` and `leave`).
      ended: st.stats.bossKillTicks.map((t) => (t < 0 ? 'got away' : 'killed')),
    };
  },
  /**
   * THE RING AS THE RULES HOLD IT, read only (the sheet of the ring's wall laid by the game): its place, whether
   * it is locked, the tick the warning ends (the scene's wall rises from it: src/scenes/level/model.ts), the ticks
   * the plan's rise of the wall takes (game-plan/ENEMIES-bosses.md l.83, by the data's own number), the ticks the
   * band's fade takes once the boss is dead (the same line's `boss_arena_band_fades_s`: the scene breaks the wall
   * over it) and its gates. The fight's `stage` says `dead` from the tick the boss died.
   */
  ringNow(): { tick: number; stage: string; x: number; y: number; r: number; locked: boolean; warningUntil: number; riseTicks: number; fadeTicks: number; gates: { dir: number; open: boolean }[] } | null {
    const st = need().state;
    const b = st.boss;
    if (!b || !b.ring) return null;
    return {
      tick: st.clock.tick, stage: b.stage, x: b.ring.x, y: b.ring.y, r: b.ring.r, locked: b.ring.locked, warningUntil: b.warningUntil,
      riseTicks: Math.round(proseNumber('boss_arena_wall_rises_s') * settingNumber('sim_step_hz')),
      fadeTicks: Math.round(proseNumber('boss_arena_band_fades_s') * settingNumber('sim_step_hz')),
      gates: (b.ring.gates ?? []).map((g) => ({ dir: g.dir, open: g.open })),
    };
  },
  /**
   * FOR THE BARE STILL of that sheet alone: the game's painter of the ring's wall switched off (`true`: the wall's
   * item is listed and nothing is laid for it) or named again as the game names it. Called after `world` stood.
   * Says whether the game's own painter answers for the wall after the call.
   */
  wallOff(off: boolean): boolean {
    for (const land of LANDS) register(RING_WALL_KIND, land, ANY, off ? () => { /* nothing is laid */ } : paintRingWall);
    return lookFor(RING_WALL_KIND, '', 'fight') === paintRingWall;
  },
  /**
   * FOR THAT SHEET'S OWN CHECK alone (row O244): the ground's line named with a painter that writes down what the
   * ground's item carried and hands the item on UNCHANGED to the game's own painter (the same picture). `groundSaw`
   * says what the last picture's item carried: its look and form, its place and box, the ring it carried or null, and
   * beside it the fight's role and stage as the rules hold them. Read only; `groundRing` names the line anew after it.
   */
  groundWatch(): void {
    for (const land of LANDS) register('ground', land, ANY, (item, sink) => {
      groundSeen = { look: item.look, form: item.form, x: item.x, y: item.y, w: item.x2, h: item.y2, ring: item.lordRing ? { x: item.lordRing.x, y: item.lordRing.y, r: item.lordRing.r } : null };
      paintGround(item, sink);
    });
  },
  groundSaw(): { item: GroundSeen | null; role: string | null; stage: string | null; locked: boolean | null } {
    const b = need().state.boss;
    return { item: groundSeen, role: b ? String(b.role) : null, stage: b ? b.stage : null, locked: b && b.ring ? b.ring.locked : null };
  },
  /**
   * FOR THE SHEET OF ROW O244 alone (the lead's fb78 and fb79 of Dec 12, 2026: one lord's ring drawn twice from one
   * tree, once without the ring and once with it): the ground's painter named as the game names it (`true`), or the
   * game's own painter handed a COPY of the ground's item with its lord's ring taken off (`false`): the floor as it
   * lies while no ring is locked, the small stones and the flowers inside the ring among it. The item, the state and
   * the scene are not touched; the ring's wall, its band and every body are drawn as they are. Called after `world`
   * stood. Says which was named.
   */
  groundRing(withRing: boolean): string {
    for (const land of LANDS) register('ground', land, ANY, withRing ? paintGround : (item, sink) => paintGround({ ...item, lordRing: undefined }, sink));
    return withRing ? 'the game\'s own painter of the ground' : 'the game\'s own painter of the ground, the ring taken off a copy of the item';
  },
  /**
   * THE PAGE'S OWN RIDE OF A BOSS'S FIGHT, by inputs alone (no state set by hand, no committed replay): each tick
   * the knight steers at a place `awayL` from the boss's body at `angle` round him (before a body stands: he
   * stands), so that his own weapons reach the boss. It ends when `stop` holds: `raised` a raised solid stands in
   * the field; `none` no raised solid stands any longer; `ticks` so many ticks were run; or at the rules' clock
   * `untilS`; `card`: the lord's fight is at the card of that code (its tell begins). `to`: the knight steers at
   * that place of the ring instead, from its middle in L (to stand where a row will rise). `awayL`, `angle` and
   * `to` are the rider's way, no number of the game.
   */
  rideFight(awayL: number, angle: number, stop: 'raised' | 'none' | 'ticks' | 'card', n: number, untilS: number, card?: string, to?: { x: number; y: number }): { end: string; ran: number } {
    const sim = need();
    const hz = settingNumber('sim_step_hz');
    let end = 'clock';
    let ran = 0;
    while (sim.state.clock.tick < untilS * hz) {
      const st = sim.state;
      if (st.run.end !== null) { end = 'runOver'; break; }
      const raised = (st.field.barriers ?? []).length;
      if (stop === 'raised' && raised > 0) { end = 'raised'; break; }
      if (stop === 'none' && raised === 0) { end = 'none'; break; }
      if (stop === 'ticks' && ran >= n) { end = 'ticks'; break; }
      const b = st.boss;
      if (stop === 'card' && b && b.stage === 'fight' && isLordFight(b) && lordOwn(b).card === card) { end = 'card'; break; }
      const body = b ? st.enemies.find((e) => e.id === b.enemyId) : undefined;
      let steer: InputBody[] = [{ type: 'steer', x: 0, y: 0 }];
      if (body) {
        const ring = b?.ring;
        const gx = (to && ring ? ring.x + to.x : body.pos.x + Math.cos(angle) * awayL) - st.rider.pos.x, gy = (to && ring ? ring.y + to.y : body.pos.y + Math.sin(angle) * awayL) - st.rider.pos.y;
        const left = Math.hypot(gx, gy);
        // Within a step of the place he stands: `+ 0` so that no minus zero goes into an input.
        if (left > settingNumber('rider_body_radius_L')) steer = [{ type: 'steer', x: Math.round((gx / left) * STEER_GRID) + 0, y: Math.round((gy / left) * STEER_GRID) + 0 }];
      }
      const made = sim.step(overlayInputs(st) ?? steer);
      scene.tick(sim.state, made.events);
      ran++;
    }
    shown = null;
    return { end, ran };
  },
  /**
   * THE KNIGHT RIDDEN AT A PLACE OF THE FIELD, by inputs alone (the sheet of the block that holds him; my pick on
   * the thirty-seventh sheet, "THE PIVOT"): for `n` ticks at most he steers straight at (x, y); it ends sooner when
   * he is within `nearL` of it (`near`) or the run is over. Ridden at a solid's own place he is held by it: the
   * rules stop him, the page sets nothing. `nearL` is the rider's way, no number of the game.
   */
  rideAt(x: number, y: number, n: number, nearL: number): { end: string; ran: number; rider: { x: number; y: number } } {
    const sim = need();
    let end = 'ticks';
    let ran = 0;
    while (ran < n) {
      const st = sim.state;
      if (st.run.end !== null) { end = 'runOver'; break; }
      const gx = x - st.rider.pos.x, gy = y - st.rider.pos.y;
      const left = Math.hypot(gx, gy);
      if (left <= nearL) { end = 'near'; break; }
      const steer: InputBody[] = [{ type: 'steer', x: Math.round((gx / left) * STEER_GRID) + 0, y: Math.round((gy / left) * STEER_GRID) + 0 }];
      const made = sim.step(overlayInputs(st) ?? steer);
      scene.tick(sim.state, made.events);
      ran++;
    }
    shown = null;
    return { end, ran, rider: { x: sim.state.rider.pos.x, y: sim.state.rider.pos.y } };
  },
  /**
   * The sizes the rules give a standing stone of each class (src/sim/field/solids.ts: the two radii by their
   * settings; the Long solid's capsule by the contract's solidCapsule from its length and depth, lying along x here). Read only: for the
   * stills of the stones' shadows under a mark (stone-mark-still.mjs), which lay one of each as a stand-in.
   */
  stoneSizes(): { small: number; medium: number; long: { half: number; r: number } } {
    const size = longSize();
    const lying = solidCapsule(0, 0, size.length, size.depth, 0);
    if (lying.kind !== 'capsule') throw new Error('the rules\' Long solid is no capsule');
    return { small: settingNumber('prop_small_radius_L'), medium: settingNumber('prop_medium_radius_L'), long: { half: Math.hypot(lying.hx, lying.hy), r: lying.r } };
  },
  solidsAll(): { class: string; x: number; y: number; reach: number }[] {
    return (need().state.field.solids ?? []).map((s) => ({ class: s.class, x: s.shape.x, y: s.shape.y, reach: s.shape.r + (s.shape.kind === 'capsule' ? Math.hypot(s.shape.hx, s.shape.hy) : 0) }));
  },
  /** The level's own solids within `reachL` of the knight. Read only. */
  solidsNear(reachL: number): { id: number; class: string; x: number; y: number; r: number }[] {
    const st = need().state;
    const p = st.rider.pos;
    return (st.field.solids ?? []).filter((s) => Math.hypot(s.shape.x - p.x, s.shape.y - p.y) <= reachL).map((s) => ({ id: s.id, class: s.class, x: s.shape.x, y: s.shape.y, r: s.shape.r }));
  },
  /** The app's way in, whole, and the page's own pack and painter about it (see the head of the file). */
  async world(base: string, blockBase: string, own = false): Promise<{ level: string; ready: boolean; stood: boolean; block: boolean; faults: string[]; frames: boolean; before: boolean; blockR: number }> {
    const level = levelId(need().state.meta.level);
    door = install(base);
    const ready = await door.ready;
    const stood = await door.enter(level);
    // `own`: THE GAME'S OWN PAINTER of a raised solid (src/world/floors/raised.ts, named by the land's pack): no
    // pack of the page's and no painter of the page's. What stands is what the rules raised and the scene listed.
    if (own) return { level, ready, stood, block: false, faults: [...door.faults()], frames: false, before: lookFor('solid', BARRIER, '') !== null, blockR: blockR() };
    const block = await enter(BLOCK_PACK, blockBase);
    const before = lookFor('solid', BARRIER, '') !== null;
    register('solid', BARRIER, ANY, (item, sink) => {
      worn.items++;
      const show = worn.by.get(item.id);
      if (show !== undefined) worn.laid += fallenBlock(sink, item.x, item.y, item.size, show, worn.shadow);
      // A LONG raised solid (barrier-look.ts): the picket, read off the item's own place, radius and half spine.
      const row = worn.rows.get(item.id);
      if (row !== undefined) worn.laid += raisedRow(sink, item.id, item.x, item.y, item.x2, item.y2, item.size, row.tint, worn.shadow, row.tall);
    });
    const frames = [...BLOCK.blocks, ...BLOCK.heaps].every((n) => frameInfo(`${BLOCK.part}/${n}`) !== null);
    return { level, ready, stood, block, faults: [...door.faults()], frames, before, blockR: blockR() };
  },
  /**
   * A STAND-IN (see the head of the file): the scene is shown a copy of the state with a round solid of the
   * class `barrier` at each place of `lay`, wearing the piece named. `false`: the run's own state again.
   */
  blocks(lay: { x: number; y: number; show: BlockShow; beside?: 'small' | 'medium'; long?: { hx: number; hy: number; r: number; tint: RaisedTint | 'ruin'; tall?: number } }[] | false, shadow = true, marks?: { at: { x: number; y: number }; laneL: number; ringFromL: number; tellTicks: number; only?: 'lane' | 'ring' }, lanes?: { x: number; y: number; hx: number; hy: number; w: number; tellTicks: number }[], raised = false): { ids: number[]; r: number; marks: number } {
    const st = need().state;
    worn.by.clear();
    worn.rows.clear();
    worn.shadow = shadow;
    if (lay === false) { shown = null; scene.tick(st, []); return { ids: [], r: blockR(), marks: 0 }; }
    const own = st.field.solids ?? [];
    let next = own.reduce((m, s) => Math.max(m, s.id), 0) + 1;
    const r = blockR();
    const more: Solid[] = lay.map((b) => {
      const id = next++;
      // `beside`: a solid prop of the land, of the rules' own radius, laid by the page for the eye to compare (the game's own painter draws it).
      if (b.beside !== undefined) return { id, class: b.beside, shape: { kind: 'circle', x: b.x, y: b.y, r: settingNumber(b.beside === 'small' ? 'prop_small_radius_L' : 'prop_medium_radius_L') } } as Solid;
      // `long`: a long raised solid (a pike row, a ridge) of the sizes handed, drawn as the picket of barrier-look.ts.
      // `ruin`: the same capsule as a solid of the land's own class `long`, which the game's own painter draws (for the eye to compare).
      if (b.long !== undefined) {
        if (b.long.tint === 'ruin') return { id, class: 'long', shape: { kind: 'capsule', x: b.x, y: b.y, hx: b.long.hx, hy: b.long.hy, r: b.long.r } } as Solid;
        worn.rows.set(id, { tint: b.long.tint, tall: b.long.tall ?? 1 });
        return { id, class: BARRIER, shape: { kind: 'capsule', x: b.x, y: b.y, hx: b.long.hx, hy: b.long.hy, r: b.long.r } } as Solid;
      }
      worn.by.set(id, b.show);
      return { id, class: BARRIER, shape: { kind: 'circle', x: b.x, y: b.y, r } } as Solid;
    });
    // `marks`, a stand-in (see the head of the file): a lane that ends at the place and a ring band over it, half told.
    const hazards: Hazard[] = [];
    if (marks !== undefined) {
      const tick = st.clock.tick;
      const told = { ownerId: -1, owner: 'boss' as const, class: 'Heavy' as const, phase: 'tell' as const, liveAt: tick + marks.tellTicks, endAt: tick + marks.tellTicks + 1, once: false, own: {} };
      const lane = { kind: 'box' as const, x: marks.at.x - marks.laneL / 2, y: marks.at.y, hx: marks.laneL / 2, hy: 0, w: r };
      const ring = { kind: 'ring' as const, x: marks.at.x, y: marks.at.y + marks.ringFromL, rInner: marks.ringFromL - r, rOuter: marks.ringFromL + r };
      let hid = st.hazards.reduce((m, h) => Math.max(m, h.id), 0) + 1;
      // `only`: one of the two alone (the sheet of the lying block's shadow under a mark: a lane's end across the shadow).
      if (marks.only !== 'ring') hazards.push({ ...told, id: hid++, attack: 'Swoop', shape: lane, mark: { kind: 'stampede', shape: lane, from: tick - marks.tellTicks } });
      if (marks.only !== 'lane') hazards.push({ ...told, id: hid++, attack: 'Call', shape: ring, mark: { kind: 'ring', shape: ring, from: tick - marks.tellTicks } });
    }
    // `lanes`, a stand-in: a lane told over a long raised solid, as Vane's Pike Wall tells each of its rows
    // (src/sim/boss/lords/vane.ts l.49, "Tell: Stampede lane silhouette"), half told.
    for (const l of lanes ?? []) {
      const tick = st.clock.tick;
      const lane = { kind: 'box' as const, x: l.x, y: l.y, hx: l.hx, hy: l.hy, w: l.w };
      const hid = Math.max(st.hazards.reduce((m, h) => Math.max(m, h.id), 0), hazards.reduce((m, h) => Math.max(m, h.id), 0)) + 1;
      hazards.push({ ownerId: -1, owner: 'boss' as const, class: 'Heavy' as const, phase: 'tell' as const, liveAt: tick + l.tellTicks, endAt: tick + l.tellTicks + 1, once: false, own: {}, id: hid, attack: 'Pike Wall', shape: lane, mark: { kind: 'stampede', shape: lane, from: tick - l.tellTicks } });
    }
    // `raised`, a stand-in (the sheet of the lying block's shadow under a mark; the lead's order of Dec 7, 2026, 3:13
    // PM MT): each ROUND block of `lay` is shown as the FIELD holds a block that lies, a barrier of the field's own
    // list (src/sim/field/barriers.ts, raiseBarrier: ids falling from -1; the Skylord's word for it, `block`), and
    // not as a solid of the level: so the scene lists it and its foot as it lists the rules' own. Read back from
    // the drawn picture by the sheet's script. FAR: ticks enough that it does not end in the picture; the page's.
    if (raised) {
      const FAR = 100000;
      const round = more.filter((m) => m.class === BARRIER && m.shape.kind === 'circle');
      const lying = round.map((m, i) => ({ id: -1 - i, class: BARRIER, owner: 'boss', until: st.clock.tick + FAR, what: 'block', shape: m.shape }));
      shown = { ...st, field: { ...st.field, solids: [...own, ...more.filter((m) => !round.includes(m))], barriers: [...(st.field.barriers ?? []), ...lying] }, enemies: [], hazards, boss: null } as unknown as State;
      scene.tick(shown, []);
      return { ids: lying.map((b) => b.id), r, marks: hazards.length };
    }
    shown = { ...st, field: { ...st.field, solids: [...own, ...more] }, enemies: [], hazards, boss: null } as State;
    scene.tick(shown, []);
    return { ids: [...worn.by.keys(), ...worn.rows.keys()], r, marks: hazards.length };
  },
  /** The view the next picture is drawn in. Read only. */
  /**
   * A STAND-IN (the scene's builder's row O1264, "a head shows over a small stone", on loan, Dec 10, 2026; see
   * behind-still.mjs): the scene is shown a COPY of the state that holds, of what moves, at most ONE body, and
   * beside the level's own solids at most ONE more: a solid of the land's own class `cls` at `at`, of the rules'
   * own radius, which the game's own painter draws. The body is the run's own living body of the plan's health
   * class `hpClass` that is nearest the knight (its id, its picture and its radius are the rules'), MOVED to
   * stand straight behind the solid, up the screen from it on its middle line, its round `gapL` from the solid's
   * (0: the two rounds touch, the nearest the rules leave a ground body by a solid: src/sim/contract/solids.ts,
   * solidGap, "Zero when they touch"), standing (no speed). `stone` false: no solid is added. `body` false: no
   * body is shown. `plus`: so many more than the first free id the solid gets. The copy holds no hazard and no boss. What it shows is read back from the drawn picture by
   * the script, never from this state. The scene looks at a list of solids it was not ticked with as it stands
   * (src/scenes/level/give-way.ts, stepGive: "it stands at its want at once"): the still shows the solid as it
   * is once its giving way has run, not a step of it.
   */
  behind(at: { x: number; y: number }, cls: 'small' | 'medium', hpClass: string, gapL: number, stone: boolean, body: boolean, plus = 0): { solid: { id: number; class: string; x: number; y: number; r: number }; body: { id: number; body: string; hpClass: string; form: string; x: number; y: number; radius: number }; tick: number } {
    const st = need().state;
    worn.by.clear();
    worn.rows.clear();
    const own = st.field.solids ?? [];
    // ONE id at every call of one `plus`: the land's painter picks the solid's picture by the solid's id
    // (src/world/floors/solids.ts: the pillar, the stone, the stump), so `plus` walks the land's pictures.
    const id = own.reduce((m, o) => Math.max(m, o.id), 0) + 1 + plus;
    const r = settingNumber(cls === 'small' ? 'prop_small_radius_L' : 'prop_medium_radius_L');
    const solid = { id, class: cls, shape: { kind: 'circle', x: at.x, y: at.y, r } } as Solid;
    const p = st.rider.pos;
    const living = st.enemies.filter((e) => !e.gone && e.hpClass === hpClass).sort((a, b) => Math.hypot(a.pos.x - p.x, a.pos.y - p.y) - Math.hypot(b.pos.x - p.x, b.pos.y - p.y));
    const he = living[0];
    if (he === undefined) throw new Error(`No living body of the class ${hpClass} is in the run at tick ${st.clock.tick}`);
    const place = { x: at.x, y: at.y - (r + he.radius + gapL) };
    const moved = { ...he, pos: { ...place }, prev: { ...place }, vel: { x: 0, y: 0 } };
    const copy = { ...st, field: { ...st.field, solids: stone ? [...own, solid] : [...own] }, enemies: body ? [moved] : [], hazards: [], boss: null } as unknown as State;
    scene.tick(copy, []);
    // The picture is asked of a list of solids the scene was NOT ticked with (the same solids in a new list), so
    // that each stands at its want at once (src/scenes/level/model.ts, list: `givesSolids !== state.field.solids`,
    // decideGives as it stands). Ticked with it alone, a solid would move one step of its giving way a call, at
    // the one tick, and a still would show whatever the call before had left of it.
    shown = { ...copy, field: { ...copy.field, solids: [...(copy.field.solids ?? [])] } } as State;
    return { solid: { id, class: cls, x: at.x, y: at.y, r }, body: { id: he.id, body: he.body, hpClass: he.hpClass, form: String(he.form), x: place.x, y: place.y, radius: he.radius }, tick: st.clock.tick };
  },
  /**
   * FOR THE SHEET OF THE WARD UNDER THE GAME'S OWN MARKS alone (row O1565): `startRun`, line for line, but that
   * the ride starts at `zoom` in the place of the setting `field_zoom_start` (RunStart.fieldZoomStart,
   * src/sim/contract/types.ts l.165 to l.174): a row of the data's list `field_zoom_start_choices`, read from the
   * data by the caller and typed nowhere; makeState throws at any other. For the closer view (the lead's rule: what
   * holds at the setting's start holds at the closest row as well).
   */
  startRunAtZoom(row: string, seed: number, number: number, zoom: number): { level: string; view: { w: number; h: number }; bounds: Bounds | null; keptAlive: boolean; fieldZoomStart: number | null } {
    if (!(CAP_ROW_NAMES as readonly string[]).includes(row)) throw new Error(`There is no cap row "${row}": the rows are ${CAP_ROW_NAMES.join(', ')}`);
    const level = levelId({ land: levels[0]!.number, level: number });
    run = createSim({ ...firstRideStart(), level, view: viewOf(width / height, undefined, strip()), keptAlive: true, fieldZoomStart: zoom }, seed, row as CapRowName, buildModules());
    shown = null;
    scene.reset();
    const b = run.state.field.bounds;
    return { level, view: { w: run.state.view.w, h: run.state.view.h }, bounds: b ? { ...b } : null, keptAlive: run.state.meta.start.keptAlive === true, fieldZoomStart: run.state.meta.start.fieldZoomStart ?? null };
  },
  /**
   * FOR THE SHEET OF THE WARD UNDER THE GAME'S OWN MARKS alone (row O1565; the lead's fb114 (4) of Dec 13, 2026,
   * dealt by floor reader 2): the ground's line named with a painter that LAYS NOTHING, and the canvas cleared to
   * `rgb` (a colour of the still's maker, no number of the game), so that one state is drawn over flat grounds
   * and a script can lay a plate under everything the game draws over its ground (the marks, the bodies, what
   * lies to be picked up), each px as the game blends it. `null`: the game's own painter of the ground and the
   * canvas's own clear colour again. The item, the state and the scene are not touched; nothing but the ground's
   * line is named anew. Called after `world` stood. Says which was named.
   */
  groundBare(rgb: number | null): string {
    if (bareBack === null) bareBack = stage.renderer.background.color.toNumber();
    for (const land of LANDS) register('ground', land, ANY, rgb === null ? paintGround : () => { /* nothing is laid */ });
    stage.renderer.background.color = rgb === null ? bareBack : rgb;
    return rgb === null ? 'the game\'s own painter of the ground' : `no ground laid, the canvas cleared to ${rgb.toString(HEX).padStart(HEX_DIGITS, '0')}`;
  },
  /**
   * FOR THAT SHEET alone, read only: what the rules hold on the ground at this tick: every hazard (a `tell` is a
   * warning, a `live` one a strike) with its shape and the middle of it, and what lies to be picked up (the gems,
   * the coins, the pickups, the chests), each at its place in L.
   */
  onGround(): { tick: number; hazards: { id: number; attack: string; owner: string; phase: string; liveAt: number; endAt: number; x: number; y: number; shape: Hazard['shape'] }[];
    gems: { x: number; y: number }[]; coins: { x: number; y: number }[]; pickups: { x: number; y: number; kind: string }[]; chests: { x: number; y: number; opened: boolean }[] } {
    const st = need().state;
    return {
      tick: st.clock.tick,
      hazards: st.hazards.map((h) => ({ id: h.id, attack: h.attack, owner: h.owner, phase: h.phase, liveAt: h.liveAt, endAt: h.endAt, ...middleOf(h.shape), shape: h.shape })),
      gems: st.field.gems.map((g) => ({ x: g.pos.x, y: g.pos.y })),
      coins: st.field.coins.map((c) => ({ x: c.pos.x, y: c.pos.y })),
      pickups: st.field.pickups.map((p) => ({ x: p.pos.x, y: p.pos.y, kind: String(p.kind) })),
      chests: st.field.chests.map((c) => ({ x: c.pos.x, y: c.pos.y, opened: c.opened })),
    };
  },
  viewNow(): { x: number; y: number; w: number; h: number; zoom: number; pxPerL: number } {
    const v = now().view;
    return { x: v.x, y: v.y, w: v.w, h: v.h, zoom: v.zoom, pxPerL: Math.max(width / v.w, height / v.h) };
  },
  /** One picture on the canvas at the whole tick (alpha 1 unless told), and what was laid. */
  show(alpha = 1): { parts: number; pictures: number; standIns: string[]; items: number; blockPictures: number; shake: { x: number; y: number; roll: number } } {
    scene.setDiagnostic('none');
    worn.laid = 0; worn.items = 0;
    scene.draw(now(), alpha);
    stage.renderer.render(top);
    finish(stage);
    const counts = (scene as LevelView).counts();
    const s = (scene as LevelView).shake();
    return { parts: counts.parts, pictures: counts.pictures, standIns: scene.standIns().map((x) => x.id), items: worn.items, blockPictures: worn.laid, shake: { x: s.x, y: s.y, roll: s.roll } };
  },
  /** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
  png(alpha = 1): string {
    blockDev.show(alpha);
    return canvas.toDataURL('image/png');
  },
};
declare global { interface Window { blockDev: typeof blockDev } }
window.blockDev = blockDev;
