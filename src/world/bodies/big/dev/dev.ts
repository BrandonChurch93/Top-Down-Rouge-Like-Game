// The dev page of the big painted bodies (index.html): the game itself, made as src/app/main.ts makes it
// (createGame in the driven drive, the capture's calls on window.showcase), so a replay of replays/ plays here
// step for step as in the built site and the picture is the game's own scene and interface. What the page adds
// is what the built site does not do yet on this branch: it names the painted bodies (`installBodies()`, which
// names the big ones after the regulars, and `installBig()`, the pack's own door) and enters the packs made of
// assets-src/ under out/work/. The page reads no clock. On `window.bigDev`:
//   load(base, more, standing)  the painters named, the packs entered: the bodies' own and the further ones named
//                 (`more`); told which packs stand in `base` (`standing`, dev/standing.mjs), a body's pack that does
//                 not stand is named (`absent`) and not entered, and `pick` refuses a body of such a pack by name;
//   says(mode)    who tells the giant its moment: 'item' (the scene's item alone, as the built site has it
//                 today: entry, walk, rest, opening, flinch, death), 'rules' (the page hands the painter the
//                 fight's own state of the rules, state.boss.own: its phase, the tick it ends, its attack and
//                 whether the first loop's extra tell runs; what the scene's item is asked to carry) or 'off'
//                 (the line is taken out: the scene's stand-in shows). Under 'rules' a boss's PART (the
//                 Warchief's standard) is handed the words asked for it too (kit/REQUESTS.md, the row the lead
//                 took on Dec 5, 2026, 10:55 PM MT; `partFromRules`): how it stands, from the role's bag, and,
//                 once its boss is dead, the tick he died, drawn by the page at the part's last place, since the
//                 scene lists a dead boss's part no more. NO RULES AND NO SCENE SAY THOSE WORDS YET: a picture
//                 made so shows the painter, and is no claim of what the game shows at play;
//   where()       the rules' tick, the view, and the words the page last handed a boss's part: answered after a
//                 fight has ended too, when fight() says null;
//   wall(on)      under 'rules', a LYING part is handed two words more, that no rules and no scene write on this
//                 tree (`walled`): `fall`, the side away from the rider, and `room`, how far the ring's wall
//                 stands on that side. A picture made so shows the painter at the wall (../standard.ts,
//                 standardRestTurn), and is no claim of what the game shows at play;
//   fight()       what the rules say of the fight now;
//   pick(id)      the body the page speaks of from now on: the giant, the boss, or a named elite (the Captain,
//                 the Houndmaster);
//   elite()       what the rules say of the picked elite now (src/sim/enemies/index.ts, `ai`), in fight()'s words;
//   strip(...)    one body alone on a flat ground, drawn by the same painter through a sink of the page's own.
//   closing(gone, lead)  the moments of a giant KILLED AS ITS OPENING CLOSES for two strips, tick by tick: the dead
//                 item as the scene lays it under this tree and as the contract builder's clause has it laid
//                 (./big.ts, blowOf). No rules and no scene: no claim of what the game shows at play;
//   blow(state, card, share, lead)  the moments of a body KILLED INSIDE A CARD for two strips, tick by tick: the dead
//                 item as the scene lays it under this tree and as the contract builder's head has it laid
//                 (./big.ts, blowMoment). No rules and no scene: no claim of what the game shows at play;
//   into(way, card, kept, every)  the moments of an attack's RECOVERY AND THE OPENING THE LOOP PLAYS AFTER IT for a
//                 strip, a cell every so many ticks: as built, or by the page's own trials of which keys the recovery
//                 shows (no code of the game draws the trials). No rules and no scene: a strip of them shows the
//                 PAINTER told those words, no claim of what the game shows at play;
//   wind(card, stronger)  the moments of the Crank Wind's window for a strip: one a tick the window has run, from
//                 the first tick of the named card's recovery on into the rest, each with the count the rules would
//                 say on that tick (`spin`) and, where asked, the stronger form's picture. A strip of them shows the
//                 PAINTER and what the body lays over its own item (the glint), with no rules and no scene: no claim
//                 of what the game shows at play;
//   painted()     the last item of the shown body the scene handed its painter (its flags, its hit's tick), the
//                 word of `flashing` the sink carried, and under `rules` the key its code named for it (`key`,
//                 and `over`, the rider's key of a body of two layers) with the word and the speed it was told
//                 (`word`, `speed`: the moment's own, as the body's code read them);
//   flashing(w)   the player's `flashing` set as the settings screen sets it;
//   calm()        whether Reduce Motion is on in the game as it stands, and the word of `flashing` the last sink carried;
//   statuses()    what the rules say of the shown body's statuses now (stunned, the statuses it shows, its health).
//   beside(list)  further big bodies drawn beside the shown one, each by its own painter through the scene's own
//                 sink, at the place of the shown body's item moved by `dx`, `dy` (L), in the state named: a
//                 picture of bodies the rules do not place there (a land's giants seen together). No rule reads it.
//                 A look no code of the big bodies names (a FIRST LOOK, packed as a part of one frame into a
//                 further pack) is drawn by the painter the game's own door stands for it (`lookFor`), state `look`.
//   besideEnter() the bodies beside brought into the picture memory: the door loads of a pack only the groups the
//                 level's bodies lie in, so a body beside that the level played never shows was drawn as nothing.
//   giants()      the giants the page holds, each with its added attack and whether its pack is entered;
//   intoKeys(n)   the shown giant's added attack's recovery into the opening key by key, as built: a moment a key of
//                 the recovery, n of the opening, one of the walk (still.mjs, --into-all).
// Nothing here is in the built site, and nothing here is a number of the game: the page's own choices are named.
import { Application, ColorMatrixFilter, Container, Sprite } from 'pixi.js';
import { createGame } from '../../../../app/game';
import type { AppGame } from '../../../../app/game';
import { installGameInterface } from '../../../../capture/game-interface';
import type { GameCalls } from '../../../../capture/game-interface';
import type { WorldItem, WorldPainter, WorldSink } from '../../../../contracts/world';
import { FLAG, enter, entered, frame, frameInfo, lookFor, paint, unregister } from '../../../index';
import { installBodies } from '../../index';
import { levelLooks } from '../../../../scenes/level/level-looks';
import { packsToEnter } from './packs';
import { LINES, elitePoseAt, BADGER_PART, badgerBody, FOX_PART, foxBody, CAPTAIN_PART, GIANT_ACOLYTE_PART, GIANT_BOAR_PART, GIANT_DRAUGR_PART, GIANT_DROWNED_PART, GIANT_GLOAM_PART, GIANT_GOLEM_PART, GIANT_HOUND_PART, GIANT_JACKAL_PART, GIANT_KNIGHT_PART, GIANT_LANCER_PART, GIANT_LEECH_PART, GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_REDCAP_PART, GIANT_SKITTERER_PART, GIANT_STALKER_PART, GIANT_THRALL_PART, GIANT_TREANT_PART, GIANT_TROLL_PART, GIANT_WHEEL_PART, GIANT_WOLF_PART, HOUNDMASTER_PART, OGRE_PART, QUARRELMASTER_PART, WARCHIEF_PART, attackOf, bigMomentOf, bigPoseAt, bigPainter, captainBody, chargerGiantBody, deathTicks, eliteMomentOf, elitePainter, flankerGiantBody, giantBody, heavyGiantBody, houndmasterBody, installBig, layeredPainter, ogreBody, quarrelmasterBody, warchiefBody, warchiefPainter, standardBody, STANDARD_PART } from '../index';
import type { BigBody, BigMoment, EliteBody, EliteMoment, LayeredBody } from '../index';
import { GIANT_JUGGERNAUT_PART } from '../charger';
import { GIANT_HELLHOUND_PART } from '../flanker';
import { GIANT_ASH_PART } from '../giant';
import { WORKING_LINES } from '../working';
import { partKeys } from '../plan';
import { paintedAs } from '../../plan';
import { proseNumber } from '../../../../data/views';
import { RING_WALL } from '../../../floors/look';
import { CRANK_WIND_KEY, crankSpins, crankWindOwn } from '../../../../sim/boss/marksman-la1';
import { crankWindTicks } from '../../../effects/crank';
import { STRONGER_PICTURE } from '../big';
import { drawnSide } from '../painter';
import type { BigClips } from '../big';
import type { PartName } from '../plan';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const game = createGame({ canvas, drive: 'driven' }) as AppGame;
const calls: GameCalls = installGameInterface(game, { canvas, base: { ready: game.ready, info: () => ({ page: 'big bodies dev' }) } });

/** The big bodies the page can show; the one shown is picked by its id (`pick`), the giant until then. */
/** Every line the page can draw: the game's (../index.ts, LINES) and the working looks, which no door of the game names (../working.ts). */
const BODIES = [...LINES, ...WORKING_LINES];
const ALL: readonly BigBody[] = [giantBody(GIANT_BOAR_PART), ogreBody(OGRE_PART), flankerGiantBody(GIANT_HOUND_PART), chargerGiantBody(GIANT_RAMMER_PART),
  giantBody(GIANT_THRALL_PART), flankerGiantBody(GIANT_WOLF_PART), heavyGiantBody(GIANT_TREANT_PART),
  giantBody(GIANT_DROWNED_PART), flankerGiantBody(GIANT_LEECH_PART), heavyGiantBody(GIANT_TROLL_PART),
  giantBody(GIANT_SKITTERER_PART), flankerGiantBody(GIANT_JACKAL_PART), heavyGiantBody(GIANT_GOLEM_PART),
  giantBody(GIANT_DRAUGR_PART), flankerGiantBody(GIANT_STALKER_PART), chargerGiantBody(GIANT_RAM_PART),
  quarrelmasterBody(QUARRELMASTER_PART), badgerBody(BADGER_PART), warchiefBody(WARCHIEF_PART), foxBody(FOX_PART),
  giantBody(GIANT_REDCAP_PART), flankerGiantBody(GIANT_GLOAM_PART), heavyGiantBody(GIANT_KNIGHT_PART),
  giantBody(GIANT_ACOLYTE_PART), flankerGiantBody(GIANT_WHEEL_PART), chargerGiantBody(GIANT_LANCER_PART),
  giantBody(GIANT_ASH_PART), flankerGiantBody(GIANT_HELLHOUND_PART), chargerGiantBody(GIANT_JUGGERNAUT_PART)];
/** A body in layers (../layered.ts): its painter is the layers' own, and its item needs the aim. */
const layered = (b: BigBody): b is LayeredBody => 'layers' in b;
/** A body in layers less what it lays over its own item (LayeredBody.over). */
function bareOf(b: LayeredBody): LayeredBody {
  const c: { over?: unknown } = { ...b };
  delete c.over;
  return c as LayeredBody;
}
/** The painter of a big body: the layers' own where the body stands in layers. */
const painterOf = (b: BigBody, moment: (item: WorldItem) => BigMoment): WorldPainter => (layered(b) ? layeredPainter(b, frameInfo, moment) : b.part === WARCHIEF_PART ? warchiefPainter(b, standardBody(STANDARD_PART), frameInfo, moment) : bigPainter(b, frameInfo, moment));
let GIANT: BigBody = ALL[0]!;
let LINE = BODIES.find((b) => b.look === GIANT.id)!;
/** The bodies' packs that do not stand in the folder the page was given (`load`): none until it is told. */
let ABSENT: string[] = [];
/** The named elites the page can show; while one is picked, `ELITE` holds it and the page's calls speak of it. */
const ELITES: readonly EliteBody[] = [captainBody(CAPTAIN_PART), houndmasterBody(HOUNDMASTER_PART)];
let ELITE: EliteBody | null = null;

/** What the page says of the body it shows. */
function info(): Record<string, unknown> {
  if (ELITE) {
    const c = ELITE.clips;
    return {
      id: ELITE.id, part: ELITE.part, radiusL: ELITE.radiusL, shadowShare: ELITE.shadowShare, deathTicks: c.death.ticks,
      attacks: c.attacks.map((a) => ({ names: a.names, tell: a.tell.ticks, tellKeys: [...a.tell.starts], strike: a.strike.ticks, strikeKeys: [...a.strike.starts], recovery: a.recovery.ticks })),
      clips: Object.fromEntries((['move', 'idle', 'arrival', 'hit', 'death'] as const).map((k) => [k, { ticks: c[k].ticks, keys: [...c[k].starts] }])),
    };
  }
  return {
    id: GIANT.id, part: GIANT.part, radiusL: GIANT.radiusL, shadowShare: GIANT.shadowShare, deathTicks: deathTicks(GIANT.clips),
    attacks: GIANT.clips.attacks.map((a) => ({ names: a.names, tell: a.tell.ticks, tellKeys: [...a.tell.starts], strike: a.strike.ticks, strikeKeys: [...a.strike.starts], recovery: a.recovery.ticks })),
    own: Object.entries(GIANT.clips.own ?? {}).map(([state, o]) => ({ state, prefix: o.prefix, ticks: o.clip.ticks, keys: [...o.clip.starts] })),
    first: attackOf(GIANT.clips, undefined)?.names[0],
    times: GIANT.clips.times,
    /** Whether its clips name the ease out of the opening's key (./big.ts, BigClips.openEase). */
    eases: GIANT.clips.openEase === true,
    /** The keys of its added attack's recovery it lays before its opening (./big.ts, BigClips.openInto), null where it names none; and whether the page shows it as before that (`before`). */
    into: GIANT.clips.openInto ?? null,
    asBefore: BEFORE,
  };
}

/**
 * THE BODY AS IT WAS BEFORE ITS RECOVERY INTO THE OPENING WAS NAMED (../big.ts, BigClips.openInto): the same body
 * with no count named, which the painter draws as every body before (tests/world/bodies/big/into-opening.test.ts
 * holds that a body with no count plays the recovery whole and the opening's key to its last tick). The page's
 * own, for a strip or a clip of BEFORE beside AFTER from one tree; no code of the game reads it. While it is on,
 * every body picked is so; `info()` says it (`asBefore`).
 */
let BEFORE = false;
// AND AS IT WAS BEFORE A POSE WAS LAID AWAY FROM ITS AIM (../big.ts, BigPose.away; O1840: ../fox.ts): the same body
// whose poses say no `away`, which the painter draws on the item's own side as every pose before.
const asBefore = (b: BigBody): BigBody => {
  const own = b.poseAt;
  const less: BigBody = own === undefined ? b : { ...b, poseAt: (at, now) => { const p = own(at, now); return p.away === undefined ? p : { ...p, away: undefined }; } };
  return less.clips.openInto === undefined ? less : { ...less, clips: { ...less.clips, openInto: undefined } };
};
function before(on: boolean): Record<string, unknown> {
  BEFORE = on;
  const whole = ALL.find((b) => b.id === GIANT.id);
  if (whole) GIANT = on ? asBefore(whole) : whole;
  return info();
}

/** Show the body of this id from now on (the id of the data, the item's `look`). Every other keeps the scene's own painter. */
function pick(look: string): Record<string, unknown> {
  const body = ALL.find((b) => b.id === look), elite = ELITES.find((b) => b.id === look);
  if (!body && !elite) throw new Error(`The page holds no big body "${look}"`);
  const line = BODIES.find((b) => b.look === look);
  if (line && ABSENT.includes(line.pack)) throw new Error(`The pack "${line.pack}" of "${look}" does not stand in the folder the page was given: it has no painted look here`);
  says('item');
  if (body) GIANT = BEFORE ? asBefore(body) : body;
  ELITE = elite ?? null;
  LINE = BODIES.find((b) => b.look === look)!;
  return info();
}

async function load(base: string, more: readonly string[] = [], standing?: readonly string[]): Promise<{ named: number; big: number; entered: string[]; absent: string[] }> {
  await game.ready;
  const named = installBodies();
  const big = installBig();
  // told which packs stand in `base`, the bodies' packs that do not are named and not entered (dev/packs.ts)
  const packs = packsToEnter(BODIES, more, standing);
  ABSENT = [...packs.absent];
  for (const name of packs.enter) await enter(name, base);
  return { named, big, entered: packs.enter.filter((n) => entered(n)), absent: [...packs.absent] };
}

/** The frame's phase while a role fights (the probe of Dec 5, 2026 on LA1.4: `fight role` from the entry's end on). */
const ROLE_PHASE = 'role';
/** The fight's own state of the rules, as plain data. */
function own(): { enemyId: number; stage: string; phase: string; until: number; attack: string; loop: number; step: number; rose: boolean } | null {
  const fight = calls.gameState()?.boss ?? null;
  if (fight === null) return null;
  const o = fight.own as { phase?: string; until?: number; attack?: string; loop?: number; step?: number; rose?: boolean };
  // A fight of a role (src/sim/boss/role.ts: the frame's phase is then this one word and the role's bag lies under
  // its own key): said in the words the scene's item carries, the fight's pose (B11) and the body's own act (E15).
  if (o.phase === ROLE_PHASE) {
    const act = calls.gameState()?.enemies.find((x) => x.id === fight.enemyId)?.act;
    return { enemyId: fight.enemyId, stage: fight.stage, phase: fight.pose ?? '', until: act?.until ?? 0, attack: act?.card ?? '', loop: o.loop ?? 0, step: o.step ?? 0, rose: false };
  }
  return { enemyId: fight.enemyId, stage: fight.stage, phase: o.phase ?? '', until: o.until ?? 0, attack: o.attack ?? '', loop: o.loop ?? 0, step: o.step ?? 0, rose: o.rose === true };
}

/**
 * The way a body moves as the rules say it, in the word the scene's item is to carry (`moveAngle`, ../way.ts:
 * the scene builder's head f0f09717e4cf76df1a84a5121887577da8f49dbb writes it as atan2 of the body's velocity,
 * absent while it stands and on a dead body). Where the item says a way, the scene's own word stands. ON A TREE
 * WHOSE SCENE WRITES NONE a picture made so shows the painter with the rules' way, and is no claim of what the
 * game shows at play.
 */
function wayFromRules<M extends { way?: number | undefined }>(at: M, item: WorldItem): M {
  if (at.way !== undefined || item.deadAt !== undefined) return at;
  const v = calls.gameState()?.enemies.find((x) => x.id === item.id)?.vel;
  return v && (v.x !== 0 || v.y !== 0) ? { ...at, way: Math.atan2(v.y, v.x) } : at;
}

/**
 * Whether the page hands the painter the hold's word (the item's bit of a stun). `hold(false)`: a held body is
 * drawn as before the ruling of Dec 6, 2026, 7:48 AM MT ("A HELD GIANT HOLDS HIS KEY"), for a sheet of before
 * beside after. The game's own painter always reads the bit.
 */
let HOLD = true;
function hold(on: boolean): boolean {
  HOLD = on;
  return HOLD;
}

/**
 * The moment of the fight's body as the rules say it. The scene's item carries its state, the tick it ends, its
 * card and the tick it began: where the item says a word, that word is handed on as the game's own painter reads
 * it; the fight's own bag says a word only where the item says none. MEASURED before this (Dec 6, 2026, the
 * Ogre's keys record against dev/flinch-count.mjs): the page handed the bag's `earned` where the scene's item
 * says `wrongFoot`, and 108 steps of that state showed another key on the page than in the game. `first` (the
 * first loop's longer tell) is said only where the item says no first tick of its state: the scene says none,
 * "the painter's to reckon" (src/contracts/world.ts).
 */
function fromRules(item: WorldItem): BigMoment {
  const said = wayFromRules(bigMomentOf(item, FLAG.open, FLAG.stunned), item), at = HOLD ? said : { ...said, held: false }, f = own();
  // a layered body reads the scene's own item (state, since, until, card): the page adds the aim alone (aimFromRules)
  if (layered(GIANT)) return at;
  if (f === null || f.stage !== 'fight' || f.enemyId !== item.id || item.deadAt !== undefined) return at;
  return { ...at, state: at.state ?? f.phase, until: at.until ?? f.until, card: at.card ?? (f.attack === '' ? undefined : f.attack), first: at.stateSince === undefined && f.loop === 0 && !f.rose };
}

/**
 * The aim of the fight's body as the rules say it, in the words the scene's item is to carry (the scene's builder,
 * Dec 5, 2026, 4:19 AM MT, agent/scene-t47: `angle` of an enemy = atan2(act.dir.y, act.dir.x), 0 to the right,
 * clockwise with y down, not mirrored by `facing`; 0 where there is no aim). The tree's scene writes none yet.
 */
function aimFromRules(item: WorldItem): WorldItem {
  const e = calls.gameState()?.enemies.find((x) => x.id === item.id);
  const d = e?.act?.dir;
  return d && (d.x !== 0 || d.y !== 0) ? { ...item, angle: Math.atan2(d.y, d.x) } : item;
}

/**
 * The count of the Quarrelmaster's Crank Wind as the rules say it, in the word the scene's item is to carry (the
 * lead's ruling of Dec 7, 2026, 6:56 AM MT; the contract builder's name of 7:00 AM MT, `spin`): the ticks the
 * rules still count, `crankWindOwn(fight).left`, on every tick `crankSpins(fight)` is true, absent otherwise
 * (src/sim/boss/marksman-la1.ts, read and never written). THE TREE'S SCENE TELLS NONE YET: a picture made so
 * shows the painter with the rules' count, and is no claim of what the game shows at play. Where the item
 * already says a count the scene's own word stands.
 */
function spinFromRules(item: WorldItem): WorldItem {
  const fight = calls.gameState()?.boss ?? null;
  if ((item as { spin?: unknown }).spin !== undefined || fight === null || fight.enemyId !== item.id || fight.own[CRANK_WIND_KEY] === undefined || !crankSpins(fight)) return item;
  SPUN = crankWindOwn(fight).left;
  return { ...item, spin: SPUN } as WorldItem;
}
/** The count the page last handed (`spinFromRules`), for painted(); null on an item it handed none. */
let SPUN: number | null = null;

/**
 * The rules' own word of an elite's attack (src/sim/enemies/elites/play.ts, the hand's bag `ai.elite`): its
 * state, the tick it ends, its card's place. The bag's pause after a strike (`pivot`, `chain`) is a recovery to
 * the eye, as the hand itself says it to the module; `idle` is the walk.
 */
function aiOf(id: number): { st: string; until: number; card: number } | null {
  const e = calls.gameState()?.enemies.find((x) => x.id === id);
  const bag = (e as { ai?: { elite?: { st?: unknown; until?: unknown; card?: unknown } } } | undefined)?.ai?.elite;
  if (!bag || typeof bag.st !== 'string' || typeof bag.until !== 'number' || typeof bag.card !== 'number') return null;
  const st = bag.st === 'idle' ? 'move' : bag.st === 'pivot' || bag.st === 'chain' ? 'recover' : bag.st;
  return { st, until: bag.until, card: bag.card };
}

/** The moment of an elite as the rules say it: what the scene's item is asked to carry (R19). */
function eliteFromRules(item: WorldItem): EliteMoment {
  // (`hold(false)`: no word of a hold, an elite as he was drawn before he stood held, for a sheet of before beside after)
  const said = wayFromRules(eliteMomentOf(item), item), at = HOLD ? said : { ...said, held: false }, ai = aiOf(item.id);
  if (ai === null || item.deadAt !== undefined) return at;
  return { ...at, state: ai.st, until: ai.until, card: ai.card < 0 ? undefined : ai.card };
}

/**
 * What the rules say of the picked elite now, in the words `fight()` uses of a fight, so one script reads both:
 * the one of the lowest id that lives, its state as the phase, its card's name as the attack. Null while none is in the level.
 */
function elite(): Record<string, unknown> | null {
  const state = calls.gameState();
  if (!state || !ELITE) return null;
  const id = ELITE.id;
  const e = state.enemies.filter((x) => x.body === id && x.hp > 0).sort((a, b) => a.id - b.id)[0];
  // an elite that has played no card yet has no bag: it walks
  const ai = e ? aiOf(e.id) ?? { st: 'move', until: 0, card: -1 } : null;
  if (!e || !ai) return null;
  const v = state.view;
  return {
    enemyId: e.id, stage: 'fight', phase: ai.st, until: ai.until, attack: ELITE.clips.attacks[ai.card]?.names[0] ?? '', loop: 0, step: 0, rose: false,
    tick: state.clock.tick, warningUntil: 0, open: false, onScreenTick: (e as { onScreenTick?: number }).onScreenTick ?? -1,
    count: state.enemies.filter((x) => x.body === id && x.hp > 0).length,
    body: { id: e.body, form: e.form, x: e.pos.x, y: e.pos.y, radius: e.radius, health: e.hp },
    view: { x: v.x, y: v.y, w: v.w, h: v.h }, rider: { x: state.rider.pos.x, y: state.rider.pos.y }, asked,
  };
}

/**
 * Bodies drawn beside the shown one: the page's own, for a picture of a land's giants together. Each is drawn by its
 * own painter through the sink the scene hands the shown body's painter, so at the game's size and on the game's
 * floor; the rules place none of them, and they face as the shown body faces.
 */
// A named elite beside (the Houndmaster, whom the rules place in no level a committed replay rides): `state` is
// `rest` (he stands), `move` (he runs) or a state of a card (`tell`, `strike`, `recover`) with the card's place
// among his cards and how far through the clip he is held (a share from 0 to 1): the moment is handed to his
// own painter in the words the scene's item carries (R19), held at that share while the level plays on.
/** The form a first look is packed under: the giants' own (`form` of their lines). */
const PLAIN_FORM = 'giant';
interface Beside { readonly look: string; readonly dx: number; readonly dy: number; readonly state: string; readonly card?: number; readonly share?: number }
let BESIDE: readonly { body?: BigBody; elite?: EliteBody; plain?: WorldPainter; id: string; dx: number; dy: number; state: string; card: number; share: number }[] = [];
function beside(list: readonly Beside[]): string[] {
  BESIDE = list.map((b) => {
    const body = ALL.find((x) => x.id === b.look), elite = ELITES.find((x) => x.id === b.look);
    // a look no code names: the painter the door stands for a packed look of a pack entered (a first look, one frame)
    const plain = !body && !elite ? lookFor('enemy', b.look, PLAIN_FORM) : null;
    if (!body && !elite && !plain) throw new Error(`The page holds no big body "${b.look}" and no pack entered holds that look`);
    return { ...(body ? { body } : {}), ...(elite && !body ? { elite } : {}), ...(plain ? { plain } : {}), id: b.look, dx: b.dx, dy: b.dy, state: b.state, card: b.card ?? 0, share: b.share ?? 0 };
  });
  return BESIDE.map((b) => `${b.id} ${b.plain ? 'the pack\'s plain look' : b.state}${b.elite ? ` card ${b.card} at ${b.share}` : ''}`);
}

/**
 * The bodies drawn beside, brought into the picture memory. The door loads of a pack only the groups a level's
 * bodies lie in (src/world/sheets/levels.ts, groupsOf; src/world/index.ts, `bring`), so a body the level played
 * never shows was drawn as nothing beside the shown one (SEEN Dec 6, 2026: the Siege-Breaker Ogre and the
 * Powder-Badger beside the Warchief on LA1.6, with a pack that holds both). The page asks the door for the level
 * again with the scene's own list (src/scenes/level/level-looks.ts) and the bodies beside after it: by the door's
 * rule the list takes nothing away, so nothing the level shows departs. Answers what it asked for. The page's own:
 * no rule and no scene reads it; a body of a pack that is not entered is passed by (`pick` names such a pack).
 */
async function besideEnter(): Promise<string[]> {
  const level = calls.gameState()?.meta.start.level;
  if (!level) throw new Error('No run stands: a replay is loaded before the bodies beside are brought');
  const lines = BESIDE.flatMap((b) => BODIES.filter((l) => l.look === b.id && entered(l.pack)));
  const shown = [...levelLooks(level), ...lines.map((l) => ({ look: l.look, form: l.form }))];
  for (const pack of new Set(lines.map((l) => l.pack))) await enter(pack, undefined, false, level, shown);
  return lines.map((l) => `${l.look} (${l.form}) of ${l.pack}`);
}

/** The moment of an elite drawn beside: its state held at a share of its clip, counted from the sink's own tick. */
function besideMoment(elite: EliteBody, b: { state: string; card: number; share: number }, id: number, now: number): EliteMoment {
  const a = elite.clips.attacks[b.card];
  const clip = !a ? undefined : b.state === 'tell' ? a.tell : b.state === 'strike' ? a.strike : b.state === 'recover' ? a.recovery : undefined;
  if (clip) return { id, state: b.state, until: now + clip.ticks * (1 - b.share), card: b.card };
  return b.state === 'move' ? { id } : { id, speed: 0 };
}

/** The bag of the role that keeps a standard (src/sim/boss/warlord.ts, WarlordOwn), and the words of an item whose standard lies or is held up. */
const STANDARD_BAG = 'warlord';
const LIES = 'lie' as const;
const HELD = 'held' as const;
/** The word the page last handed a part's item. */
type Stand = NonNullable<WorldItem['stand']>;
const standOf = (item: WorldItem): Stand | undefined => item.stand;
/** The page's own memory of a boss's part under `rules`: the tick it first saw the standard lie, and the last item it handed the part's painter. */
let LAY: number | null = null;
let PART: { item: WorldItem; painter: WorldPainter } | null = null;

/** Whether an item the scene hands a painter is a body the rules hold now, or one they held and that died: not a question of the scene's own (a blank item, no body's). */
function ofTheRules(item: WorldItem): boolean {
  return item.deadAt !== undefined || calls.gameState()?.enemies.some((x) => x.id === item.id) === true;
}

/**
 * The words of a boss's part as the rules say them, in the word its item is to carry (the contract's `stand`:
 * src/contracts/world.ts, WorldItem.stand): `how` 'lie' from the tick the standard topples (the bag's `toppled`) with `since`, and
 * `until`, the tick it stands again, once the raising has begun (the bag's phase `raise` and the tick it ends);
 * `how` 'held' while he holds it up (the bag's `planted` false); else no word. The tick it fell is the page's
 * memory: the first tick the page drew it lying; of the tick he took it up the page keeps none and says this one.
 */
function partFromRules(item: WorldItem): WorldItem {
  // The game's own word first: since T51 the rules write how a part stands and the scene's item carries it
  // (src/sim/boss/warlord.ts, sayStand; src/scenes/level/bodies.ts), so the item is handed as it stands and
  // the page's own reading of the bag, below, is for an item that carries none (a ride of an older tree).
  if (item.stand !== undefined) return item;
  const state = calls.gameState();
  const bag = (state?.boss?.own as Record<string, unknown> | undefined)?.[STANDARD_BAG] as { toppled?: boolean; planted?: boolean; phase?: string; until?: number } | undefined;
  if (!state || !bag) return item;
  const worded = (stand: Stand): WorldItem => ({ ...item, stand });
  if (bag.toppled !== true) { LAY = null; return bag.planted === false ? worded({ how: HELD, since: state.clock.tick }) : item; }
  LAY ??= state.clock.tick;
  return worded({ how: LIES, since: LAY, ...(bag.phase === 'raise' && typeof bag.until === 'number' ? { until: bag.until } : {}) });
}

/**
 * THE WALL'S WORDS, handed by the page where `wall(true)` asked them: on a part that lies, `fall` and `room` of
 * its `stand` (../standard.ts, standardFallSide and standardRoom), where the item carries neither.
 *  - `fall`: the side AWAY FROM THE RIDER as he stood on the first tick the page drew the part lying since that
 *    `since` (the card, game-plan/boss-cards/LA1-borderland-keep.md l.151). THE PAGE'S OWN RULE, not the
 *    rules': on this tree no rules write the word; the rules that do (the floor reader's line of Dec 6, 2026,
 *    5:38 PM MT) name that side only where the other would lay the pole over him.
 *  - `room`: from the item's place to the foot line of the wall's stakes on that side, on the item's own line
 *    across the screen, by the rules' ring: its radius and the share of the band the stakes' feet stand at
 *    (src/world/floors/ring-wall.ts, `foot`; the lead's ruling of Dec 6, 2026, 6:36 PM MT: "measured by the
 *    scene at the foot line of the stakes").
 */
let WALL = false;
let FELL: { since: number; fall: 1 | -1 } | null = null;
function wall(on: boolean): boolean {
  WALL = on;
  FELL = null;
  return WALL;
}
type WallWords = Stand & { fall?: 1 | -1; room?: number };
function walled(item: WorldItem): WorldItem {
  const stand = item.stand as WallWords | undefined;
  if (stand?.how !== LIES) { FELL = null; return item; }
  if (!WALL || stand.fall !== undefined || stand.room !== undefined) return item;
  const state = calls.gameState(), ring = state?.boss?.ring;
  if (!state || !ring) return item;
  if (FELL === null || FELL.since !== stand.since) FELL = { since: stand.since, fall: state.rider.pos.x > item.x ? -1 : 1 };
  const foot = ring.r + proseNumber('boss_arena_band_L') * RING_WALL.footInBand;
  const dy = item.y - ring.y, half = Math.sqrt(Math.max(0, foot * foot - dy * dy));
  const room = Math.max(0, FELL.fall * (ring.x + FELL.fall * half - item.x));
  return { ...item, stand: { ...stand, fall: FELL.fall, room } as Stand };
}

/** The rules' tick, the view, and the words the page last handed a boss's part (null where it handed none): answered after a fight has ended too. */
function where(): { tick: number; view: { x: number; y: number; w: number; h: number }; part: { state: string | null; stateSince: number | null; until: number | null; deadAt: number | null; fall: number | null; room: number | null } | null } | null {
  const state = calls.gameState();
  if (!state) return null;
  const v = state.view;
  return {
    tick: state.clock.tick, view: { x: v.x, y: v.y, w: v.w, h: v.h },
    part: PART ? { state: standOf(PART.item)?.how ?? null, stateSince: standOf(PART.item)?.since ?? null, until: standOf(PART.item)?.until ?? null, deadAt: PART.item.deadAt ?? null, fall: (standOf(PART.item) as WallWords | undefined)?.fall ?? null, room: (standOf(PART.item) as WallWords | undefined)?.room ?? null } : null,
  };
}

let asked = 0;
function says(mode: 'off' | 'item' | 'rules'): void {
  // The shown body's PARTS (a line of its look under another form: the Warchief's standard): each by its own
  // painter whenever the body has one, and off with it. A part's line waits for its pack as its body's does
  // (../index.ts, WAITING), so the game's own installBig does not name it here.
  LAY = null;
  PART = null;
  for (const part of BODIES.filter((l) => l.look === LINE.look && l.form !== LINE.form)) {
    if (mode === 'off') { unregister('enemy', part.look, part.form); continue; }
    const own = part.painter(frameInfo);
    // under `rules`: the part's item with the rules' words of it, remembered for its boss's death
    paint(part.pack, 'enemy', part.look, part.form, paintedAs(part.form, mode !== 'rules' ? own : (item, sink) => {
      // THE SCENE'S OWN QUESTION goes to the part's painter as the game hands it, with no word of the rules: an
      // item that is no body of the rules (src/scenes/level/model.ts, restTopOf: a blank item, asked once a
      // painter for the top a row of status marks stands over; the part bears no health mark, so its row stands
      // on that top alone). FOUND Dec 11, 2026, on the stronger Warchief's stills of the upright phone: while he
      // held the standard up, the page answered that question with the bag's `held`, the standard's painter laid
      // nothing, the measure fell to the scene's next top, and the part's two marks stood lower under `rules`
      // than under `item` (865 px of one still, the body equal). The game's own painter never did so.
      if (!ofTheRules(item)) { own(item, sink); return; }
      // a copy: the scene's items are its own to use again (src/scenes/level/model.ts, item)
      PART = { item: { ...walled(partFromRules(item)) }, painter: own };
      own(PART.item, sink);
    }));
  }
  if (mode === 'off') { unregister('enemy', LINE.look, LINE.form); return; }
  const painter = mode !== 'rules' ? LINE.painter(frameInfo) : ELITE ? elitePainter(ELITE, frameInfo, eliteFromRules) : painterOf(GIANT, fromRules);
  /** Under `rules` a layered body's item carries the rules' aim; under `item` it is the scene's own, as it stands. */
  const aimed = mode === 'rules' && !ELITE && layered(GIANT);
  // AS A BODY OF ITS FORM, as the game's own door names every line (../index.ts, installBig; ../../plan.ts, paintedAs):
  // the hit of a boss and of a giant is the capped pulse with Flashing on too. Before Dec 9, 2026 the page named
  // its painters bare, and a giant hit on the page was the whole white shape, which the game does not draw.
  paint(LINE.pack, 'enemy', LINE.look, LINE.form, paintedAs(LINE.form, (item, sink) => {
    asked += 1;
    SPUN = null;
    const handed = aimed ? spinFromRules(aimFromRules(item)) : item;
    // the key the body's own code names for the item its painter is handed now (BigBody.poseAt, or bigPoseAt where it has none: the call the painter itself makes)
    const told = mode !== 'rules' || ELITE ? null : fromRules(handed);
    const named: { frame: string; over?: { frame: string } | undefined; away?: boolean | undefined } | null = !told ? null : GIANT.poseAt ? GIANT.poseAt(told, sink.now ?? 0) : bigPoseAt(GIANT.clips, told, sink.now ?? 0);
    // an elite's key the same way: the call his painter makes (./elite.ts, elitePoseAt) of the moment it is handed
    const elites = mode === 'rules' && ELITE ? elitePoseAt(ELITE.clips, eliteFromRules(handed), sink.now ?? 0).frame : null;
    last = { id: item.id, flags: item.flags, flash: (item.flags & FLAG.flash) !== 0, stunned: (item.flags & FLAG.stunned) !== 0, flashing: sink.flashing ?? null, now: sink.now ?? null, hitAt: item.hitAt ?? null, key: named ? named.frame : elites, over: named?.over?.frame ?? null, word: told?.state ?? null, speed: told?.speed ?? null, spin: SPUN, facing: item.facing, side: drawnSide(handed, named?.away), deadAt: item.deadAt ?? null, diedIn: item.diedIn ?? null, stand: item.stand ? { ...item.stand } : null };
    painter(handed, sink);
    // under `rules`: a dead boss's part, at its last place with the tick he died (the scene lists it no more)
    if (mode === 'rules' && item.deadAt !== undefined && PART) {
      PART = { ...PART, item: { ...PART.item, deadAt: item.deadAt } };
      PART.painter(PART.item, sink);
    }
    BESIDE.forEach((b, k) => {
      const form = BODIES.find((l) => l.look === b.id)?.form ?? item.form;
      const own = { ...item, id: item.id + k + 1, x: item.x + b.dx, y: item.y + b.dy, look: b.id, form, flags: 0, hitAt: undefined, deadAt: undefined };
      if (b.body) painterOf(b.body, (it) => ({ id: it.id, state: b.state, open: false }))({ ...own, size: b.body.radiusL }, sink);
      else if (b.elite) { const el = b.elite; elitePainter(el, frameInfo, (it) => besideMoment(el, b, it.id, sink.now ?? 0))({ ...own, size: el.radiusL }, sink); }
      else if (b.plain) b.plain({ ...own, form: PLAIN_FORM }, sink);
    });
  }));
}

/** The last item of the shown body the scene handed its painter, and the word of `flashing` its sink carried: what a still of a state stands on. */
let last: { id: number; flags: number; flash: boolean; stunned: boolean; flashing: string | null; now: number | null; hitAt: number | null; key: string | null; over: string | null; word: string | null; speed: number | null; spin: number | null; /** the side the scene gave the item, and the side its painter drew it to (../painter.ts, drawnSide) */ facing: 1 | -1; side: 1 | -1; /** the dead item's own words, as the scene said them: the tick it died, the word of its last state, how its part stood */ deadAt: number | null; diedIn: WorldItem['diedIn'] | null; stand: WorldItem['stand'] | null } | null = null;
const painted = (): typeof last => last;

/** Whether Reduce Motion is on in the game as it stands (src/app/game.ts, reduceMotion: the option, `auto` reading the device), and the word of `flashing` it draws by. */
function calm(): { reduceMotion: boolean; flashing: string | null } {
  return { reduceMotion: game.reduceMotion(), flashing: last?.flashing ?? null };
}

/** The player's `flashing` set as the settings screen sets it (src/app/game.ts, setFlashing); answers the words there are. No rule reads it. */
function flashing(word: string): string[] {
  game.setFlashing(word);
  return game.flashings();
}

/**
 * What the rules say of the shown body's statuses now: whether it is stunned, the statuses it shows (the weapons'
 * Freeze is `frozen` there, src/sim/contract/types.ts, SHOWN_STATUSES) and its health. Null while it is not in the level.
 */
function statuses(): { id: number; tick: number; stunned: boolean; shown: string[]; health: number } | null {
  const state = calls.gameState();
  if (!state) return null;
  const f = ELITE ? null : own();
  const e = ELITE
    ? state.enemies.filter((x) => x.body === ELITE!.id && x.hp > 0).sort((a, b) => a.id - b.id)[0]
    : f === null ? undefined : state.enemies.find((x) => x.id === f.enemyId);
  if (!e) return null;
  return { id: e.id, tick: state.clock.tick, stunned: e.stunUntil > state.clock.tick, shown: [...(e.shown ?? [])], health: e.hp };
}

/** What the rules say of the fight and of its body now, and where the body stands in the window, in pixels. */
function fight(): Record<string, unknown> | null {
  const state = calls.gameState();
  const f = own();
  if (!state || f === null) return null;
  const e = state.enemies.find((x) => x.id === f.enemyId) ?? null;
  const v = state.view;
  return {
    ...f, tick: state.clock.tick, warningUntil: state.boss!.warningUntil, open: state.boss!.open,
    body: e ? { id: e.body, form: e.form, x: e.pos.x, y: e.pos.y, radius: e.radius, health: e.hp } : null,
    view: { x: v.x, y: v.y, w: v.w, h: v.h }, rider: { x: state.rider.pos.x, y: state.rider.pos.y }, asked,
  };
}

// ---- the strip: the body alone, through the same painter and a sink of the page's own ----
let app: Application | null = null;
const row = new Container();

/**
 * One figure of a strip: the moment handed to the painter, the tick it is drawn at, whether the flash is on, and
 * the word of the player's `flashing` its sink carries (none: the sink carries no word, as before).
 */
export interface StripMoment {
  at: Partial<BigMoment> & Partial<EliteMoment>; now: number; flash?: boolean; flashing?: string; label: string;
  /** The item carries the bit of a veteran (the contract's FLAG.veteran, R46): a named elite then wears the veteran ring. */
  veteran?: boolean;
  /** The item's `angle` (a layered body's aim, in the scene's words: 0 to the right, clockwise, not mirrored); none: 0. */
  angle?: number;
  /** The sink says a window this many device px wide and the length of one device pixel of the strip (R11, R47), as the scene's sink does; none: the sink says neither, as before. */
  widthPx?: number;
  /** A body in layers is drawn WITHOUT what it lays over its own item (LayeredBody.over: the Quarrelmaster's crank glint): the same picture less that, for a measure. */
  bare?: boolean;
  /**
   * The shown body's PART (a line of its look under another form: the Warchief's standard) is laid in this cell
   * too, by its own line, at his place, BEFORE him: the scene lists a part held inside its boss's circle right
   * before him (src/scenes/level/model.ts, heldParts) and the dead in the order they left, a boss's parts before
   * him (src/sim/boss/index.ts: clearMade, then his own record). The part's item says these words (the
   * contract's `stand`, and `deadAt` where it died with him); and his own item then carries the moment's
   * `deadAt` and `hitAt`, as the scene's item does. None: the body alone, its item as before.
   */
  part?: { stand?: NonNullable<WorldItem['stand']>; deadAt?: number };
  /**
   * THE PAGE'S OWN TRIAL OF AN EASE BETWEEN TWO KEYS (no code of the game draws so; the lead's order of Dec 9, 2026,
   * 8:59 PM MT: "as built and with the cross-fade done by the page alone"): before the cell's own picture the body
   * of ANOTHER moment (the key before) is laid at the strength `under`, and the cell's own at the strength `over`.
   * Where `under` is whole the shadow of the cell's own is not laid (one shadow, the one beneath). None: as built.
   */
  ease?: { at: Partial<BigMoment>; now: number; under: number; over: number };
  /** The page's own trial too: the cell's own pictures are laid times this colour (a tint that eases out); none: as built. */
  tintBy?: number;
  /**
   * The body is drawn LESS THE EASE ITS CLIPS NAME (./big.ts, BigClips.openEase): as it was before the ease was
   * built, so that a sheet can lay the fall of before beside the game's, and the page's trials stand on the body
   * they were drawn on. None: the body as the game draws it.
   */
  plain?: boolean;
  /**
   * THE PAGE'S OWN TRIAL OF A RECOVERY THAT SHOWS ITS FIRST KEYS ALONE (no code of the game draws so; `into`,
   * below): the body is drawn with the recovery of the attack named `card` showing its first `kept` keys, spread
   * evenly over the recovery's own ticks. None: the body as the game draws it.
   */
  recovery?: { card: string; kept: number };
}

/**
 * The Crank Wind's window as a strip's moments (the Quarrelmaster; game-plan/boss-cards/LA1-borderland-keep.md l.65:
 * "after every Fan Volley the crank handle spins by itself ... for `quarrel.crank_wind_s`"): one moment a tick the
 * window has run, from the first tick of the named card's recovery (the rules begin the window there,
 * src/sim/boss/marksman-la1.ts) through that recovery and on into the rest, as the window runs on. Each says the
 * count the rules would say on that tick (`spin`: the window's ticks, read of the data by the effects' own reader,
 * less the ticks run) and, where the stronger form is asked, the contract's picture of it (../big.ts, STRONGER_PICTURE). The window's length, the
 * recovery's and the rest's are the body's and the data's; nothing here is typed.
 */
function wind(card: string, stronger = false): StripMoment[] {
  const a = GIANT.clips.attacks.find((x) => x.names.includes(card));
  if (ELITE || !a) throw new Error(`The body shown has no attack "${card}"`);
  /** A tick far from 0, the page's own (as `moments`). */
  const base = 100000, whole = crankWindTicks(), out: StripMoment[] = [];
  for (let s = 0; s < whole; s++) {
    const inRecovery = s < a.recovery.ticks;
    out.push({
      at: {
        ...(inRecovery ? { state: 'recovery', until: base + a.recovery.ticks, card: a.names[0], stateSince: base } : { state: 'rest', until: base + Math.max(whole, a.recovery.ticks + 1), stateSince: base + a.recovery.ticks }),
        spin: whole - s,
        ...(stronger ? { picture: STRONGER_PICTURE } : {}),
      },
      now: base + s, label: `wind ${s}`,
    });
  }
  return out;
}

/** Every key of a named elite at the middle of its time, clip by clip. */
function eliteMoments(body: EliteBody): StripMoment[] {
  const c = body.clips, out: StripMoment[] = [];
  const base = 100000;
  const mids = (starts: readonly number[], total: number) => starts.map((s, k) => (s + (k + 1 < starts.length ? starts[k + 1]! : total)) / 2);
  mids(c.arrival.starts, c.arrival.ticks).forEach((t, k) => out.push({ at: { since: base }, now: base + t, label: `arrival ${k + 1}` }));
  mids(c.move.starts, c.move.ticks).forEach((t, k) => out.push({ at: {}, now: t, label: `walk ${k + 1}` }));
  mids(c.idle.starts, c.idle.ticks).forEach((t, k) => out.push({ at: { speed: 0 }, now: t, label: `idle ${k + 1}` }));
  mids(c.hit.starts, c.hit.ticks).forEach((t, k) => out.push({ at: { hitAt: base }, now: base + t, flash: k === 0, label: `hit ${k + 1}` }));
  c.attacks.forEach((a) => {
    const name = a.names[0]!, card = name;
    mids(a.tell.starts, a.tell.ticks).forEach((t, k) => out.push({ at: { state: 'tell', until: base + a.tell.ticks, card }, now: base + t, label: `${name}, tell ${k + 1}` }));
    mids(a.strike.starts, a.strike.ticks).forEach((t, k) => out.push({ at: { state: 'strike', until: base + a.strike.ticks, card }, now: base + t, label: `${name}, strike ${k + 1}` }));
    mids(a.recovery.starts, a.recovery.ticks).forEach((t, k) => out.push({ at: { state: 'recover', until: base + a.recovery.ticks, card }, now: base + t, label: `${name}, recovery ${k + 1}` }));
  });
  mids(c.death.starts, c.death.ticks).forEach((t, k) => out.push({ at: { deadAt: base }, now: base + (k + 1 < c.death.starts.length ? t : c.death.starts[k]!), label: `death ${k + 1}` }));
  out.push({ at: { deadAt: base }, now: base + (c.death.starts[c.death.starts.length - 1]! + c.death.ticks) / 2, label: 'death, the rim going dark' });
  return out;
}

/**
 * A GIANT'S FALL TICK BY TICK, AS BUILT OR WITH THE PAGE'S OWN TRIAL OF AN EASE (the lead's order of Dec 9, 2026,
 * 8:59 PM MT; no code of the game draws the trials): a cell a tick from the tick it died to the fall's last, the
 * item saying what the scene's dead item says (src/scenes/level/model.ts, layDead: `deadAt`, `hitAt`, and the bit
 * `open` where it died in its opening; no flash).
 *   'built'  the painter as it is: a key is switched whole in one tick, but for the switch a body's clips ease
 *            (./big.ts, BigClips.openEase: the game's own ease out of the opening's key, RULED Dec 9, 2026,
 *            10:00 PM MT), which its cells then say.
 *   'plain'  the body less the ease its clips name: every key switched whole in one tick, as before the ease
 *            was built. The three trials below are laid on this body.
 *   'cross'  through the first `share` of a new key's time the key before it (as its last tick showed it) is laid
 *            beneath, paling, and the new key over it, growing: the two strengths add to one.
 *   'over'   the key before stays whole beneath through that time and the new key grows over it; then it is gone.
 *   'tint'   no second picture: the new key is laid times `tints[its frame]` (a colour the sheet's script reckons
 *            from the two keys' own pixels), eased to white through that time.
 * Gives the moments and, beside them, what the rules of the page read: the ticks of the hitstop, of a key, of the
 * fall, and how many ticks an ease lasts.
 */
function fall(way: 'built' | 'plain' | 'cross' | 'over' | 'tint', open: boolean, share: number, tints: Record<string, number> = {}): { moments: StripMoment[]; hitstop: number; stand: number; fall: number; ease: number } {
  const c = GIANT.clips, base = 100000, total = deathTicks(c);
  const at: Partial<BigMoment> = { deadAt: base, hitAt: base, open };
  const stand = Math.min(c.times.deathKey, c.times.deathFall / Math.max(c.deathKeys, 1));
  const ease = Math.max(1, Math.round(stand * share));
  const key = (t: number): string => (GIANT.poseAt ? GIANT.poseAt({ id: 0, open: false, ...at }, base + t) : bigPoseAt(c, { id: 0, open: false, ...at }, base + t)).frame;
  const mix = (a: number, b: number, u: number): number => {
    const ch = (sh: number) => Math.round(((a >> sh) & 0xff) + (((b >> sh) & 0xff) - ((a >> sh) & 0xff)) * u);
    return (ch(16) << 16) | (ch(8) << 8) | ch(0);
  };
  const out: StripMoment[] = [];
  for (let t = 0; t < total; t++) {
    const k = key(t);
    let since = 0;
    while (t - since - 1 >= 0 && key(t - since - 1) === k) since += 1;
    const before = t - since - 1;
    const m: StripMoment = { at, now: base + t, label: `tick ${t}: ${k}` };
    if (way !== 'built') m.plain = true;
    // the game's own ease, where the body names one: said from the pose
    const own = way !== 'built' || GIANT.poseAt ? undefined : bigPoseAt(c, { id: 0, open: false, ...at }, base + t).ease;
    if (own) m.label += `, ${Math.round(own.grown * 100)} of 100 over ${own.frame}`;
    if (way !== 'built' && way !== 'plain' && before >= 0 && since < ease) {
      const u = (since + 1) / (ease + 1);
      if (way === 'cross') m.ease = { at, now: base + before, under: 1 - u, over: u };
      else if (way === 'over') m.ease = { at, now: base + before, under: 1, over: u };
      else if (tints[k] !== undefined) m.tintBy = mix(tints[k]!, 0xffffff, u);
      m.label += way === 'tint' ? (m.tintBy === undefined ? '' : `, times ${m.tintBy.toString(16).padStart(6, '0')}`) : `, ${Math.round(u * 100)} of 100 over ${key(before)}`;
    }
    out.push(m);
  }
  return { moments: out, hitstop: c.times.deathHitstop, stand, fall: c.times.deathFall, ease };
}

/**
 * A GIANT KILLED AS ITS OPENING CLOSES, BEFORE AND NOW (./big.ts, blowOf; the lead's order of Dec 10, 2026, 2:38 AM
 * MT: "then road C on the contract builders clause once the scene writes it"). A body that names a recovery into
 * its opening (BigClips.openInto) lays the keys it left out as the opening closes. The blow falls when `gone` of
 * those keys' time is past (a share of the page's own asking). Two rows of the same ticks, by the same painter:
 *   'before'  the dead item as the scene lays it under this tree (src/scenes/level/model.ts, layDead): `deadAt`,
 *             `hitAt` and the bit `open`, no clock.
 *   'now'     the dead item as the contract builder's clause has the scene lay it (50f11079acadee227fec9e2bfb3eb690fd435d0d
 *             on agent/door-cover: `stateSince` and `until` as the living item said them, `diedIn` 'opening').
 * Each row begins with `lead` ticks of the living body before the blow (the same in both), then every tick of the
 * death. No rules and no scene: the scene lays none of those words under this tree, so 'now' is the painter as it
 * WILL draw and no claim at play. Gives the moments and what the page read: the ticks the keys left out stand, the
 * ticks of them left at the blow, the hitstop and the fall.
 */
function closing(gone: number, lead: number): { before: StripMoment[]; now: StripMoment[]; tail: number; left: number; lead: number; opening: number; hitstop: number; fall: number } {
  const c = GIANT.clips, a = c.attacks[c.attacks.length - 1], kept = c.openInto;
  if (ELITE || kept === undefined || !a || !(kept >= 1 && kept < a.recovery.starts.length)) throw new Error(`closing: the body shown names no recovery into its opening (BigClips.openInto)`);
  if (!(gone > 0 && gone < 1)) throw new Error('closing: the share of the closing keys\' time past at the blow, between 0 and 1');
  if (!(lead >= 1 && Number.isInteger(lead))) throw new Error('closing: so many ticks of the living body before the blow, 1 or more');
  const tail = a.recovery.ticks - a.recovery.starts[kept]!, base = 100000, total = deathTicks(c);
  const left = Math.min(tail - 1, Math.max(1, Math.round(tail * (1 - gone))));
  const until = base + left, stateSince = until - c.times.opening;
  const alive: Partial<BigMoment> = { state: 'opening', stateSince, until, open: true };
  const bare: Partial<BigMoment> = { deadAt: base, hitAt: base, open: true };
  const worded: Partial<BigMoment> = { ...bare, stateSince, until, diedIn: 'opening' };
  const key = (at: Partial<BigMoment>, now: number): string => (GIANT.poseAt ? GIANT.poseAt({ id: 0, open: false, ...at }, now) : bigPoseAt(c, { id: 0, open: false, ...at }, now)).frame;
  const row = (dead: Partial<BigMoment>): StripMoment[] => {
    const out: StripMoment[] = [];
    for (let k = lead; k >= 1; k--) out.push({ at: alive, now: base - k, label: `alive, ${k} before the blow: ${key(alive, base - k)}` });
    for (let t = 0; t < total; t++) out.push({ at: dead, now: base + t, label: `tick ${t}: ${key(dead, base + t)}` });
    return out;
  };
  return { before: row(bare), now: row(worded), tail, left, lead, opening: c.times.opening, hitstop: c.times.deathHitstop, fall: c.times.deathFall };
}

/**
 * A BIG BODY KILLED INSIDE A CARD, BEFORE AND NOW (./big.ts, blowMoment; ./fox.ts, `back`). The blow falls when
 * `share` of the card's tell, strike or recovery is past (a share of the page's own asking). Two rows of the same
 * ticks, by the same painter:
 *   'before'  the dead item as the scene lays it under this tree (src/scenes/level/model.ts, layDead): `deadAt` and
 *             `hitAt`, no word of the card.
 *   'now'     the dead item as the contract builder's head has the scene lay it (50f11079acadee227fec9e2bfb3eb690fd435d0d
 *             on agent/door-cover): the same and `diedIn` (the living item's last word of `state`), `card`,
 *             `stateSince`, `until`.
 * Each row begins with `lead` ticks of the living body before the blow (the same in both), then every tick of the
 * death. The item's aim is the strip's own in every cell (`angle` 0, to the side it faces: what a dead item says
 * under this tree, and what the head has it say for a body aimed to that side). No rules and no scene: 'now' is the
 * painter as it WILL draw and no claim at play. A cell's label says the key named and whether the pose is laid away
 * from its aim (BigPose.away).
 */
function blow(state: 'tell' | 'strike' | 'recovery', card: string, share: number, lead: number): { before: StripMoment[]; now: StripMoment[]; state: string; card: string; ticks: number; past: number; lead: number; hitstop: number; fall: number } {
  const c = GIANT.clips, a = c.attacks.find((x) => x.names.includes(card));
  if (ELITE || !a) throw new Error(`The body shown has no attack "${card}"`);
  if (!(share > 0 && share < 1)) throw new Error('blow: the share of the card\'s tell, strike or recovery past at the blow, between 0 and 1');
  if (!(lead >= 1 && Number.isInteger(lead))) throw new Error('blow: so many ticks of the living body before the blow, 1 or more');
  const ticks = Math.ceil((state === 'tell' ? a.tell : state === 'strike' ? a.strike : a.recovery).ticks);
  const past = Math.min(ticks - 1, Math.max(1, Math.round(ticks * share)));
  const base = 100000, total = deathTicks(c), stateSince = base - past, until = stateSince + ticks;
  const alive: Partial<BigMoment> = { state, card, stateSince, until };
  const bare: Partial<BigMoment> = { deadAt: base, hitAt: base };
  const worded: Partial<BigMoment> = { ...bare, diedIn: state, card, stateSince, until };
  const said = (at: Partial<BigMoment>, now: number): string => {
    const p = GIANT.poseAt ? GIANT.poseAt({ id: 0, open: false, ...at }, now) : bigPoseAt(c, { id: 0, open: false, ...at }, now);
    return `${p.frame}${p.away === true ? ', laid away' : ''}`;
  };
  const row = (dead: Partial<BigMoment>): StripMoment[] => {
    const out: StripMoment[] = [];
    for (let k = lead; k >= 1; k--) out.push({ at: alive, now: base - k, label: `alive, ${k} before the blow: ${said(alive, base - k)}` });
    for (let t = 0; t < total; t++) out.push({ at: dead, now: base + t, label: `tick ${t}: ${said(dead, base + t)}` });
    return out;
  };
  return { before: row(bare), now: row(worded), state, card, ticks, past, lead, hitstop: c.times.deathHitstop, fall: c.times.deathFall };
}

/**
 * AN ATTACK'S RECOVERY AND THE OPENING THE LOOP PLAYS AFTER IT, AS BUILT OR BY THE PAGE'S OWN TRIALS (no code of
 * the game draws the trials; no rules and no scene). A giant's loop ends "G2 Pounce Chain, opening"
 * (game-plan/boss-cards/LA6-ashen-citadel.md l.194; the rules: a recovery, then the opening of `times.opening`
 * ticks), and a card's recovery poses end by bringing the body up again (the same line: "3. Scrambles back onto all
 * four claws into prowling rest"), so that as built he comes up and the opening lays him low again. A cell every
 * `every` ticks, at the middle of each such stretch, from the recovery's first tick to the opening's last, and one
 * cell of the walk the loop begins again with.
 *   'built'  the painter as it is: the recovery's keys in order over the recovery, then the opening's held pose.
 *   'low'    the recovery shows its first `kept` keys alone, spread evenly over its ticks; then the opening.
 *   'late'   as 'low', and the keys left out are shown at the END of the opening, each through the ticks it stands
 *            in the recovery as built: he comes up as the opening closes, into the walk.
 * Gives the moments and, beside them, the ticks of the recovery and of the opening and the ticks the keys left out
 * stand.
 */
function into(way: 'built' | 'low' | 'late', card: string, kept: number, every: number): { moments: StripMoment[]; recovery: number; opening: number; keys: number; kept: number; leftOut: number; every: number } {
  // THE TRIALS ARE LAID ON THE CLIPS WITH NO RECOVERY INTO THE OPENING NAMED (big.ts, BigClips.openInto): a body
  // that names one would mix its own order into the page's. 'built' alone is the painter as it is, the count and all.
  if (way !== 'built' && GIANT.clips.openInto !== undefined) throw new Error(`into: ${GIANT.id} names a recovery into its opening (BigClips.openInto ${GIANT.clips.openInto}); the page's trials '${way}' are of a body that names none. Ask 'built'.`);
  const c = GIANT.clips, a = c.attacks.find((x) => x.names.includes(card));
  if (ELITE || !a) throw new Error(`The body shown has no attack "${card}"`);
  const rec = a.recovery.ticks, open = c.times.opening, keys = a.recovery.starts.length;
  if (!(kept >= 1 && kept < keys && Number.isInteger(kept))) throw new Error(`into: the recovery of "${card}" has ${keys} keys; keep 1 to ${keys - 1} of them`);
  if (!(every >= 1)) throw new Error('into: a cell every so many ticks, 1 or more');
  /** A tick far from 0, the page's own (as `moments`). */
  const base = 100000, name = a.names[0]!;
  // the ticks the keys left out stand in the recovery as built
  const left = rec - a.recovery.starts[kept]!;
  const trial = way === 'built' ? {} : { recovery: { card: name, kept } };
  const out: StripMoment[] = [];
  const said = (m: Partial<BigMoment>, now: number): string => {
    const shown: BigClips = way === 'built' ? c : keptClips(c, name, kept);
    return bigPoseAt(shown, { id: 0, open: false, ...m }, now).frame;
  };
  for (let s = every / 2; s < rec + open; s += every) {
    const now = base + s;
    let at: Partial<BigMoment>, word: string, shown = trial;
    if (s < rec) { at = { state: 'recovery', until: base + rec, card: name }; word = `recovery ${Math.floor(s)}`; }
    else if (way === 'late' && s >= rec + open - left) { at = { state: 'recovery', until: base + rec + open, card: name }; word = `opening ${Math.floor(s - rec)}, the key left out`; shown = {}; }
    else { at = { state: 'opening', until: base + rec + open, stateSince: base + rec }; word = `opening ${Math.floor(s - rec)}`; }
    const frame = shown === trial ? said(at, now) : bigPoseAt(c, { id: 0, open: false, ...at }, now).frame;
    out.push({ at, now, label: `${word}: ${frame}`, ...shown });
  }
  const then: Partial<BigMoment> = { state: 'approach' };
  out.push({ at: then, now: base + rec + open + every / 2, label: `then the walk: ${bigPoseAt(c, { id: 0, open: false, ...then }, base + rec + open + every / 2).frame}` });
  return { moments: out, recovery: rec, opening: open, keys, kept, leftOut: left, every };
}

/**
 * THE GIANTS THE PAGE HOLDS, EACH WITH ITS ADDED ATTACK: every body of the page whose line is of the giants' form and
 * whose clips hold two attacks, the inherited move first and the added attack second (giant.ts, flanker.ts,
 * charger.ts, heavy.ts: each lays them in that order), and whether its pack is entered. For still.mjs, --into-all.
 */
function giants(): { look: string; part: string; pack: string; entered: boolean; added: string; prefix: string }[] {
  return ALL.flatMap((b) => {
    const line = BODIES.find((l) => l.look === b.id), a = b.clips.attacks[1];
    if (!line || line.form !== PLAIN_FORM || b.clips.attacks.length !== 2 || !a) return [];
    return [{ look: b.id, part: b.part, pack: line.pack, entered: !ABSENT.includes(line.pack) && entered(line.pack), added: a.names[0]!, prefix: a.prefix }];
  });
}

/**
 * THE ADDED ATTACK'S RECOVERY INTO THE OPENING, KEY BY KEY, AS BUILT, of the body shown: one moment at the middle of
 * each key the recovery shows, `open` moments of the opening's held part, evenly spread (so that both keys of its
 * breath are met where it holds two), one at the middle of each key the body shows as the opening closes (a body that
 * names a recovery into its opening: big.ts, BigClips.openInto; none of any other), and one of the walk the loop
 * begins again with. The game's own clips: no trial. The page's own list (still.mjs, --into-all); the count of the
 * opening's moments is the page's.
 */
function intoKeys(open: number): { moments: StripMoment[]; card: string; prefix: string; recovery: number; opening: number; keys: number; before: number; closing: number; closingTicks: number; named: number | null } {
  const c = GIANT.clips, a = c.attacks[1];
  if (ELITE || c.attacks.length !== 2 || !a) throw new Error('intoKeys: the body shown is no giant of two attacks');
  if (!(open >= 1 && Number.isInteger(open))) throw new Error('intoKeys: the moments of the opening, 1 or more');
  const rec = a.recovery.ticks, len = c.times.opening, base = 100000, name = a.names[0]!;
  const key = (m: Partial<BigMoment>, now: number): string => bigPoseAt(c, { id: 0, open: false, ...m }, now).frame;
  const out: StripMoment[] = [];
  // THE KEYS AS THE PAINTER LAYS THEM, read tick by tick and typed nowhere here: a moment at the middle of each
  // stretch of ticks that shows one key. A body that names a recovery into its opening (big.ts, BigClips.openInto)
  // shows fewer keys in the recovery and the keys left out as the opening closes: those cells are said `closing`.
  const stretches = (at: Partial<BigMoment>, from: number, ticks: number): { key: string; from: number; to: number }[] => {
    const runs: { key: string; from: number; to: number }[] = [];
    for (let t = 0; t < ticks; t++) {
      const k = key(at, from + t), last = runs[runs.length - 1];
      if (last && last.key === k) last.to = t + 1; else runs.push({ key: k, from: t, to: t + 1 });
    }
    return runs;
  };
  const inRec: Partial<BigMoment> = { state: 'recovery', until: base + rec, card: name };
  const before = stretches(inRec, base, rec);
  for (const r of before) { const s = (r.from + r.to) / 2; out.push({ at: inRec, now: base + s, label: `recovery ${Math.floor(s)}: ${key(inRec, base + s)}` }); }
  const inOpen: Partial<BigMoment> = { state: 'opening', until: base + rec + len, stateSince: base + rec };
  // the ticks at the opening's end that show a key of the recovery: none where the body names no count
  let closingTicks = 0;
  while (closingTicks < len && key(inOpen, base + rec + len - 1 - closingTicks).startsWith(`${a.prefix}-recovery-`)) closingTicks++;
  const held = len - closingTicks;
  for (let k = 0; k < open; k++) {
    const s = ((k + 0.5) * held) / open;
    out.push({ at: inOpen, now: base + rec + s, label: `opening ${Math.floor(s)}: ${key(inOpen, base + rec + s)}` });
  }
  const closing = stretches(inOpen, base + rec + held, closingTicks);
  for (const r of closing) { const s = held + (r.from + r.to) / 2; out.push({ at: inOpen, now: base + rec + s, label: `closing ${Math.floor(s)}: ${key(inOpen, base + rec + s)}` }); }
  const then: Partial<BigMoment> = { state: 'approach' };
  out.push({ at: then, now: base + rec + len + 1, label: `then the walk: ${key(then, base + rec + len + 1)}` });
  return { moments: out, card: name, prefix: a.prefix, recovery: rec, opening: len, keys: a.recovery.starts.length, before: before.length, closing: closing.length, closingTicks, named: c.openInto ?? null };
}

/** The clips with the recovery of the attack named showing its first `kept` keys alone, spread evenly over its ticks: the page's trial (StripMoment.recovery). */
function keptClips(c: BigClips, card: string, kept: number): BigClips {
  return {
    ...c,
    // the trial is the page's own order: the body's own count is not read beside it (big.ts, BigClips.openInto)
    openInto: undefined,
    attacks: c.attacks.map((a) => (a.names.includes(card)
      ? { ...a, recovery: { ...a.recovery, starts: Array.from({ length: Math.min(kept, a.recovery.starts.length) }, (_, k) => (k * a.recovery.ticks) / Math.min(kept, a.recovery.starts.length)) } }
      : a)),
  };
}

/** Every key of the body at the middle of its time, clip by clip: the page's own list for the proof. */
function moments(): StripMoment[] {
  if (ELITE) return eliteMoments(ELITE);
  const c = GIANT.clips, out: StripMoment[] = [];
  /** A tick far from 0, so that no time before it is under 0; the page's own. */
  const base = 100000;
  const mids = (starts: readonly number[], total: number) => starts.map((s, k) => (s + (k + 1 < starts.length ? starts[k + 1]! : total)) / 2);
  mids(c.entry.starts, c.entry.ticks).forEach((t, k) => out.push({ at: { state: 'entry', until: base + c.entry.ticks }, now: base + t, label: `entry ${k + 1}` }));
  mids(c.move.starts, c.move.ticks).forEach((t, k) => out.push({ at: { state: 'approach' }, now: t, label: `walk ${k + 1}` }));
  mids(c.rest.starts, c.rest.ticks).forEach((t, k) => out.push({ at: { state: 'rest', until: base + c.rest.ticks }, now: base + t, label: `rest ${k + 1}` }));
  out.push({ at: { state: 'opening' }, now: base, label: 'opening' });
  mids(c.flinch.starts, c.flinch.ticks).forEach((t, k) => out.push({ at: { state: 'rest', until: base + c.rest.ticks, hitAt: base }, now: base + t, flash: k === 0, label: `flinch ${k + 1}` }));
  for (const a of c.attacks) {
    const name = a.names[a.names.length - 1]!;
    mids(a.tell.starts, a.tell.ticks).forEach((t, k) => out.push({ at: { state: 'tell', until: base + a.tell.ticks, card: a.names[0] }, now: base + t, label: `${name}, tell ${k + 1}` }));
    mids(a.strike.starts, a.strike.ticks).forEach((t, k) => out.push({ at: { state: 'strike', until: base + a.strike.ticks, card: a.names[0] }, now: base + t, label: `${name}, strike ${(a.strikeKeys?.[k] ?? k) + 1}` }));
    mids(a.recovery.starts, a.recovery.ticks).forEach((t, k) => out.push({ at: { state: 'recovery', until: base + a.recovery.ticks, card: a.names[0] }, now: base + t, label: `${name}, recovery ${k + 1}` }));
  }
  for (const [state, o] of Object.entries(c.own ?? {})) {
    mids(o.clip.starts, o.clip.ticks).forEach((t, k) => out.push({ at: { state, until: base + o.clip.ticks }, now: base + t, label: `${o.prefix} ${k + 1}` }));
  }
  const t = c.times;
  for (let k = 0; k < c.deathKeys; k++) out.push({ at: { deadAt: base }, now: base + t.deathHitstop + (k + 0.5) * t.deathKey, label: `death ${k + 1}` });
  out.push({ at: { deadAt: base }, now: base + t.deathHitstop + (c.deathKeys * t.deathKey + t.deathFall) / 2, label: 'death, fading' });
  return out;
}

/**
 * Draw the moments in rows of `perRow` at `px` pixels a L, enlarged `zoom` times (nearest pixel, so the game's
 * own pixels show), on a ground of one colour, `room` L of clear ground more under each row, the cells of `whole` pixels where asked. Gives the PNG's data address, its size and the frames laid.
 */
async function strip(list: StripMoment[], px: number, zoom: number, ground: number, perRow: number, facing: 1 | -1 = 1, room = 0, whole = false): Promise<{ url: string; width: number; height: number; frames: string[]; cellW: number; cellH: number; cells: string[][]; places: number[][][] }> {
  // The room a figure gets, in L, and where its feet stand in it: the reach of the body's own frames about their
  // foot point, as the pack holds them, with a margin of the page's own.
  const MARGIN = 0.15;
  let up = 0, down = 0, side = 0;
  const shown = ELITE ?? GIANT;
  for (const [clip, count] of Object.entries(partKeys(shown.part as PartName).clips)) {
    for (let k = 1; k <= count; k++) {
      const f = frameInfo(`${shown.part}/${clip}-${k}`);
      if (!f) continue;
      up = Math.max(up, f.hL * f.ay); down = Math.max(down, f.hL * (1 - f.ay));
      side = Math.max(side, f.wL * f.ax, f.wL * (1 - f.ax));
    }
  }
  // Where a moment says the body's part (StripMoment.part: the Warchief's standard), a cell is as wide as the part
  // reaches when it lies: from the rim it stands on, the greater side of each of its keys (a planted key laid
  // down is as long as it stood tall), so that no cell's standard lies in its neighbour. The strips of before
  // (no moment says a part) are laid as they were.
  if (list.some((m) => m.part !== undefined)) {
    const rim = standardBody(STANDARD_PART).radiusL;
    // and as deep under his feet as his shadow reaches (the name of the pack's one shadow: ../../regular.ts,
    // SHADOW_FRAME), so that no row's shadow lies in the row under it
    const shadow = frameInfo('body-common/shadow');
    if (shadow) down = Math.max(down, shadow.hL * (1 - shadow.ay) * Math.max(shown.shadowShare, standardBody(STANDARD_PART).shadowShare));
    for (const [clip, count] of Object.entries(partKeys(STANDARD_PART).clips)) {
      for (let k = 1; k <= count; k++) {
        const f = frameInfo(`${STANDARD_PART}/${clip}-${k}`);
        if (f) side = Math.max(side, rim + Math.max(f.wL, f.hL));
      }
    }
  }
  // `room`: so many L of clear ground more under each figure (the page's own, for a strip whose cells are cut one by one: a soft shadow reaches under the frames' own box)
  // `whole`: a cell is a whole count of pixels wide and high (rounded up), so that every figure stands at the same share of a pixel and two cells of one key are the same pixels
  const fit = (l: number): number => (whole ? Math.ceil(l * px) / px : l);
  const CELL_W = fit(2 * (side + MARGIN)), CELL_H = fit(up + down + 2 * MARGIN + room), FOOT = (up + MARGIN) / CELL_H;
  const rows = Math.ceil(list.length / perRow);
  const w = Math.ceil(Math.min(perRow, list.length) * CELL_W * px), h = Math.ceil(rows * CELL_H * px);
  const alone = document.getElementById('strip') as HTMLCanvasElement;
  if (!app) { app = new Application(); await app.init({ canvas: alone, width: w, height: h, background: ground, antialias: false, preference: 'webgl', preserveDrawingBuffer: true }); app.stage.addChild(row); }
  app.renderer.resize(w, h);
  app.renderer.background.color = ground;
  row.removeChildren().forEach((c) => c.destroy());
  const frames: string[] = [];
  /** Every picture laid for each moment, in the order laid: the body's frames, its edges, and what it lays over its item. */
  const cells: string[][] = list.map(() => []);
  /** Where each of those pictures was laid, in the strip's own pixels before any zoom: the point its anchor stands on. */
  const places: number[][][] = list.map(() => []);
  /** One moment laid in the cell `i`: as built where `strength` is whole, `tintBy` white and `shadow` true (the page's trial of an ease says otherwise). */
  const lay = (m: StripMoment, i: number, strength: number, tintBy: number, shadow: boolean, counted: boolean): void => {
    const times = (a: number, b: number): number => (Math.round((((a >> 16) & 0xff) * ((b >> 16) & 0xff)) / 0xff) << 16) | (Math.round((((a >> 8) & 0xff) * ((b >> 8) & 0xff)) / 0xff) << 8) | Math.round(((a & 0xff) * (b & 0xff)) / 0xff);
    const sink: WorldSink = {
      now: m.now,
      ...(m.flashing === undefined ? {} : { flashing: m.flashing }),
      ...(m.widthPx === undefined ? {} : { pixelL: 1 / px, widthPx: m.widthPx }),
      add: () => { /* a painted body lays no shape */ },
      picture: (name, x, y, sx, sy, rot, tint, alpha, ax = 0.5, ay = 0.5, add = false) => {
        const t = frame(name);
        if (!t) return;
        if (!shadow && name.includes('shadow')) return;
        const s = new Sprite(t);
        s.anchor.set(ax, ay);
        s.position.set(x * px, y * px);
        s.scale.set((sx * px) / t.width, (sy * px) / t.height);
        s.rotation = rot;
        s.tint = tintBy === 0xffffff || name.includes('shadow') ? tint : times(tint, tintBy);
        s.alpha = alpha * strength;
        // a picture laid as light (the contract's `add`: the crank's glint under Flashing on) is added to what lies under it
        if (add) s.blendMode = 'add';
        row.addChild(s);
        cells[i]!.push(name);
        places[i]!.push([x * px, y * px]);
        if (counted && !name.includes('/edge-') && !name.includes('/flash-') && !name.includes('/rim-') && !name.includes('shadow')) frames.push(name);
      },
      // A key's shape in one colour (the contract's `shapeOf`; ../shape.ts): the packs hold no flash frame of the big
      // bodies since Dec 5, 2026, so a strip whose sink had `picture` alone would show no hit, no reduced tint and
      // no veteran ring, and say nothing. The page's own way, a filter on the one picture (the scene's own is a line
      // of its batch program, src/scenes/level/flat-picture.ts; the page has no batch of the scene's): every pixel of
      // the frame takes the asked colour, its alpha times the asked strength. The share of 0xff is the engine's.
      shapeOf: (name, x, y, sx, sy, rot, colour, alpha, ax = 0.5, ay = 0.5) => {
        const t = frame(name);
        if (!t) return;
        const s = new Sprite(t);
        s.anchor.set(ax, ay);
        s.position.set(x * px, y * px);
        s.scale.set((sx * px) / t.width, (sy * px) / t.height);
        s.rotation = rot;
        const one = new ColorMatrixFilter();
        one.matrix = [
          0, 0, 0, 0, ((colour >> 16) & 0xff) / 0xff,
          0, 0, 0, 0, ((colour >> 8) & 0xff) / 0xff,
          0, 0, 0, 0, (colour & 0xff) / 0xff,
          0, 0, 0, alpha * strength, 0,
        ];
        s.filters = [one];
        row.addChild(s);
      },
    };
    const item = { kind: 'enemy', id: 0, x: ((i % perRow) + 0.5) * CELL_W, y: (Math.floor(i / perRow) + FOOT) * CELL_H, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing, look: shown.id, form: LINE.form, t: 0, value: 1, flags: (m.flash ? FLAG.flash : 0) | (m.veteran ? ((FLAG as { readonly veteran?: number }).veteran ?? 0) : 0) } as WorldItem;
    // each painter as a body of its line's form, as the game's door names it (paintedAs): a giant's and a boss's hit is the capped pulse
    if (ELITE) paintedAs(LINE.form, elitePainter(ELITE, frameInfo, () => ({ id: 0, ...m.at })))(item, sink);
    else {
      // A moment that says a count of the crank's spin: the item says the moment's own words too, as the scene's item
      // would, so that what the body lays over its own item (LayeredBody.over) reads the same moment as its painter.
      // A moment that says the body's part: the part's own line first, then he with the moment's `deadAt` and `hitAt` on his item (StripMoment.part).
      const partLine = m.part === undefined ? undefined : BODIES.find((l) => l.look === LINE.look && l.form !== LINE.form);
      if (m.part !== undefined && !partLine) throw new Error(`The body "${LINE.look}" has no part: no line of its look under another form`);
      if (partLine && m.part) paintedAs(partLine.form, partLine.painter(frameInfo))({ ...item, id: 1, form: partLine.form, flags: 0, ...m.part } as WorldItem, sink);
      const whole = m.part === undefined ? item : ({ ...item, ...(m.at.deadAt === undefined ? {} : { deadAt: m.at.deadAt }), ...(m.at.hitAt === undefined ? {} : { hitAt: m.at.hitAt }) } as WorldItem);
      const aimed = m.angle === undefined ? whole : { ...whole, angle: m.angle };
      const said = m.at.spin === undefined ? aimed : ({ ...aimed, ...m.at, id: 0 } as WorldItem);
      const moment = (): BigMoment => ({ id: 0, open: false, ...m.at });
      const less: BigBody = m.plain && GIANT.clips.openEase !== undefined ? { ...GIANT, clips: { ...GIANT.clips, openEase: undefined } } : GIANT;
      // the page's trial of a recovery that shows its first keys alone (StripMoment.recovery)
      const shown: BigBody = m.recovery ? { ...less, clips: keptClips(less.clips, m.recovery.card, m.recovery.kept) } : less;
      paintedAs(LINE.form, m.bare && layered(GIANT) ? layeredPainter(bareOf(GIANT), frameInfo, moment) : painterOf(shown, moment))(said, sink);
    }
  };
  list.forEach((m, i) => {
    // the page's trial of an ease: the key before beneath, then the cell's own (StripMoment.ease, tintBy)
    if (m.ease) lay({ at: m.ease.at, now: m.ease.now, label: m.label, plain: true }, i, m.ease.under, 0xffffff, true, false);
    lay(m, i, m.ease?.over ?? 1, m.tintBy ?? 0xffffff, !(m.ease && m.ease.under >= 1), true);
  });
  app.renderer.render(app.stage);
  const cell = { cellW: CELL_W * px * zoom, cellH: CELL_H * px * zoom, cells, places };
  if (zoom === 1) return { url: alone.toDataURL('image/png'), width: w, height: h, frames, ...cell };
  const big = document.createElement('canvas');
  big.width = w * zoom; big.height = h * zoom;
  const c = big.getContext('2d')!;
  c.imageSmoothingEnabled = false;
  c.drawImage(alone, 0, 0, w * zoom, h * zoom);
  return { url: big.toDataURL('image/png'), width: w * zoom, height: h * zoom, frames, ...cell };
}

const bigDev = {
  load, says, fight, elite, where, strip, moments, fall, closing, blow, into, intoKeys, giants, wind, pick, before, info, painted, flashing, calm, statuses, beside, besideEnter, hold, wall,
  /** The body shown, as the page first holds it (the giant); `info()` says the one picked since. */
  giant: info(),
};

declare global {
  interface Window { bigDev: typeof bigDev }
}
window.bigDev = bigDev;
