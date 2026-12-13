// Geometric Formation, the land rule of LA8 (game-plan/ENEMIES-behaviours.md l.603 to l.612; the table's row
// l.515; its cap l.533; what the rules share l.517 to l.523): "Read straight files, cardinal shots and
// independent parallel charge warnings as a grid with gaps". An authored variant of three bodies' own attacks
// (l.504: "not new enemy classes"): the Choir Cantor's Single Bolt goes down a floor axis, the Dawn Lancer's
// Ram goes down a floor axis, the Marble Acolytes enter in a file.
// BUILT HERE: the Cantor's and the Lancer's axis (gridAim); the Acolytes' file from the tick its bodies
// stand on the field (its march, its release, its bracket); the rule's count of all three.
// NOT BUILT HERE: the sending of a file (l.605, "the waves' rostered column budget"): the director's, which
// writes the file's word in each body's bag at its birth (FILE_KEY below; src/sim/director/file.ts). The
// word is the sender's: the rule reads it and never writes it, but for the files a giant calls (below),
// where the rule is the sender; what the rule knows of a body and its file stands in the rule's own note.
// A FILE A FIGHT CALLS (l.517: "arena helpers keep the plain attack unless the fight explicitly calls for
// the land variant"; game-plan/boss-cards/LA8-dawnreach-terrace.md l.117, the Smoke-Chain Bearer: "the kit
// calls up to 3 Marble Acolytes each loop. On this fight they use the land rule, Geometric Formation,
// exactly as the behaviours file sets it"): the fight's signature writes the same word in the bags of the
// helpers it calls (src/sim/boss/bombardier-la8.ts), and that word is the fight's explicit call: a helper
// of the Acolyte's body that carries it is a body of a file (gridPart), marched, bracketed, counted and let
// go as a file of the waves is, but for its cue (`cued`, below). A helper with no word is as it ever was.
// THE FILES A GIANT CALLS (the keeper's row O2391; LA8-dawnreach-terrace.md l.219, the Giant Marble
// Acolyte's Warcry Rally: "Called Acolytes: they carry the land rule as their regular does: the six arrive
// in files of up to three, 0.80 L apart; in a file they cannot attack"; l.220): the giant's kit bears its
// helpers on its entry marks and writes no word; the boss tells the rule of the call once, after the last
// birth (the contract's seam EnemiesModule.landRuleCalled, handed on by the module's door), and the rule
// sorts those born into files and writes the word itself (`called`, below). From there they are files a
// fight called, as the Bearer's.
// The parent attack is the hand's own from its tell to its recovery (l.606 to l.609: its warning, its hit,
// its times, its push); the rule gives the aim alone. The way out and the land's place stay the host's
// (Host.place, asked by the hand of the shapes on the axis), and so does StartGap (l.606, "each lane starts
// independently at least `StartGap` apart"; l.612, "Never synchronize the two damage beats").
// THE GIANTS OF LA8 (R89; ENEMIES-bosses.md l.612) carry the rule as the body of a fight (FORMATION_GIANTS):
// the Giant Dawn Lancer's Giant Ram takes the grid's axis by this file's `aim`, asked by the boss through
// the contract's seam (EnemiesModule.landRuleAim), which the module's door hands on to the list of rules.
import { CLOCKWISE, addHazard, solidsOf } from '../contract/index';
import type { Ctx, Enemy, Hazard, JsonObject, State, Vec } from '../contract/index';
import { hypot } from '../../core/math';
import { enemyCardNumber, landRuleAttackNumber, proseNumber } from '../../data/index';
import { rosterBody } from './bodies';
import { clipShare } from './clip';
import type { Gait, Host, LandRule } from './frame';
import { bagOf, inLesson, keysOf } from './hand';
import { inView, ruleCap } from './landrule';
import { NEUTRAL_CLASS, cardOf } from './reads';
import { giantCard, giantInCard, giantName, giantWay, isGiant, onRuleLand } from './ruleland';

const CARD = 'Geometric Formation, LA8 Swarmer, Skirmisher and Charger';
/** The rule's name, as the plan's table has it (l.515). */
export const FORMATION_RULE = CARD.split(',')[0]!.trim();

/**
 * The bodies that carry the rule (l.515, the land rule table: "Marble Acolyte | Choir Cantor | Dawn Lancer";
 * l.517: "Other regular bodies of that role and arena helpers keep the plain attack").
 */
export const FORMATION_CARRIERS = { file: 'Marble Acolyte', bolt: 'Choir Cantor', ram: 'Dawn Lancer' } as const;
/** The three names as one list: what the rule's land is asked by (ruleland.ts). */
const CARRIER_NAMES: readonly string[] = Object.values(FORMATION_CARRIERS);

/**
 * The giants that carry the rule (ENEMIES-bosses.md l.612, LR74: "These giants carry it: ... Giant Marble
 * Acolyte and Giant Dawn Lancer (Geometric Formation)"; ENEMIES-behaviours.md l.234, the Giant Ram: "Carry
 * its regular's applicable land rule"), by the name the plan's catalogue shows for the body. Ordered by the
 * lead on Dec 4, 2026, 10:49 PM MT (R89). A giant is the boss's body: the rule asks nothing of the enemies'
 * own of it (ruleland.ts, isGiant), and keeps its note in the giant's bag under the rule's own name, the
 * one key of that bag it reads or writes (the PICK of glamour.ts, GLAMOUR_GIANTS, THE NOTE).
 * THE GIANT DAWN LANCER (`ram`): its Giant Ram goes down a floor axis as its regular's Ram does (gridAim).
 * THE GIANT MARBLE ACOLYTE (`file`): a file of one giant at its entrance (`arrival`, below), by the boss
 * card's own words (game-plan/boss-cards/LA8-dawnreach-terrace.md l.220) and the lead's ruling of Dec 13,
 * 2026, on the map's row O3141: the card "stands as written and is OWED". The boss asks it through the
 * sixth word of the seam of R89 (EnemiesModule.landRuleArrival, handed on by the module's door). Once the
 * rule let the giant go it has no say at its Giant Hook (l.608 lets each member go "to its usual chase",
 * so that its Hook is the plain one).
 * What the giant carries of the file besides is its call: the Acolytes its Warcry Rally calls come in
 * files (`called`, below; LA8-dawnreach-terrace.md l.219).
 */
export const FORMATION_GIANTS = { file: 'Giant Marble Acolyte', ram: 'Giant Dawn Lancer' } as const;
/** The land first: on a level of another land no call of the rule asks anything of a body. */
const onLand = (state: State, ctx: Ctx): boolean => onRuleLand(state, ctx, CARRIER_NAMES);

/**
 * The floor's axes, a quarter turn apart, in the order the player sees as clockwise (the contract's ground:
 * y grows down the screen, CLOCKWISE is the way the state's angle grows).
 * PICK (l.605, "a clear ground-axis ray", "a legal grid-axis Ram"; l.608, "the locked cardinal ray"; the
 * plan names no bearing of the grid in any field of the data): the grid's axes are the state's own x and y.
 * To undo: this list.
 */
export const GRID_AXES: readonly Vec[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];

/**
 * The rule's measures (l.605). The Cantor's sideways bound ("within 0.45 L sideways of the rider") and the
 * Lancer's ("within 0.60 L sideways of its lane centre") are asked of the data by their names
 * (views.landRuleAttacks, `boltSide_L` and `ramSide_L`, `landRuleAttackNumber`; the map's row O3161), not
 * read by their place among the lengths of the card's When, where the data held both as `within_L`
 * (tests/sim/enemies/land-rule-measures-by-name.test.ts). The Lancer's two reaches are the card's own
 * `from_L` and `to_L`.
 */
export function formationMeasures(): { boltSide: number; ramSide: number; ramFrom: number; ramTo: number } {
  return { boltSide: landRuleAttackNumber(CARD, 'boltSide_L'), ramSide: landRuleAttackNumber(CARD, 'ramSide_L'), ramFrom: enemyCardNumber(CARD, 'When', 'from_L'), ramTo: enemyCardNumber(CARD, 'When', 'to_L') };
}

/**
 * How near the rider a file is let go (l.608, "release each member to its usual chase within 2.00 L of
 * rider"; the table at l.734 names it `column_release_L`): asked of the data by its name
 * (views.landRuleAttacks, `landRuleAttackNumber`; the map's row O1882), not read by its place in the card's
 * Strike (tests/sim/enemies/land-rule-measures-by-name.test.ts).
 */
export function fileRelease(): number {
  return landRuleAttackNumber(CARD, 'release_L');
}

/**
 * "up to three bodies per file" (l.605): the count, asked of the data by its name (views.landRuleAttacks,
 * `landRuleAttackNumber`; the map's row O2597), not read off the card's words.
 */
export function fileMost(): number {
  return landRuleAttackNumber(CARD, 'fileMost');
}

const GAITS: readonly Gait[] = ['Slow', 'Walk', 'Run', 'Sprint'];

/** "Column marches at Walk" (l.608): the gait, by its word on the card. */
export function fileGait(): Gait {
  const word = /marches at (\w+)/.exec(cardOf(CARD).fields['Strike']?.raw ?? '')?.[1];
  const gait = GAITS.find((g) => g === word);
  if (!gait) throw new Error(`The card "${CARD}" names no gait of the march in its Strike`);
  return gait;
}

/**
 * "After the lesson at most two parallel Lancers may advertise" (l.605): the count, asked of the data by its
 * name (views.landRuleAttacks, `landRuleAttackNumber`; the map's row O2597), not read off the card's words.
 */
export function parallelLancers(): number {
  return landRuleAttackNumber(CARD, 'parallelLancers');
}

/**
 * The name's part by a body's id, kept by the data it was read from (as bodies.ts keeps its bodies): the
 * name's test walks the catalogue and the rosters (rosterBody), and the rule is asked at every aim of a
 * card on every land. Nothing of a run stands here: the data's own answer, read once.
 */
const parts = new WeakMap<Ctx['data'], Map<Enemy['body'], 'file' | 'bolt' | 'ram' | null>>();

/** What a body does in the grid: an Acolyte's file, a Cantor's bolt, a Lancer's ram; null for a body that carries none. */
export function gridPart(ctx: Ctx, e: Enemy): 'file' | 'bolt' | 'ram' | null {
  // A giant of a fight (FORMATION_GIANTS): the Lancer's part for the Giant Dawn Lancer; the file's part for
  // the Giant Marble Acolyte while the rule holds it in its entrance (`arrival`, below), and none before
  // the rule's first answer or after it let the giant go; none for another.
  if (isGiant(e)) {
    const name = giantName(ctx, e);
    if (name === FORMATION_GIANTS.ram) return 'ram';
    return name === FORMATION_GIANTS.file && inEntrance(e) ? 'file' : null;
  }
  // A helper a fight called to a file (l.517; THE FILE A FIGHT CALLS, above): the file's part, for the
  // Acolyte's body with the file's word in its bag; no part for any other helper.
  const helper = e.owner === 'enemies' && e.form === 'helper' && fileWord(e) !== null;
  if (!helper && (e.owner !== 'enemies' || (e.form !== 'regular' && e.form !== 'elite'))) return null;
  let of = parts.get(ctx.data);
  if (!of) parts.set(ctx.data, (of = new Map()));
  let part = of.get(e.body);
  if (part === undefined) {
    const name = rosterBody(ctx.data, e.body).name;
    if (name === FORMATION_CARRIERS.file) part = 'file';
    else if (name === FORMATION_CARRIERS.bolt) part = 'bolt';
    else part = name === FORMATION_CARRIERS.ram ? 'ram' : null;
    of.set(e.body, part);
  }
  if (helper) return part === 'file' ? part : null;
  return part;
}

/**
 * The rule's note in a body's bag. `at`: the tick the rule gave it an axis (-1: none); `x`, `y`: the axis.
 * `file`: where the body stands with its file (FILE_STAGES); `hp`: its health when the rule last looked.
 * A giant's note holds one word more, written for no other body (LANE_KEY).
 */
interface Note extends JsonObject { at: number; x: number; y: number; file: number; hp: number }

/** A body and its file: not looked at yet, marching in it, let go of it. */
const FILE_STAGES = ['new', 'march', 'free'] as const;

const KEY = 'formation';
const noteOf = (e: Enemy): Note => bagOf<Note>(e, KEY, () => ({ at: -1, x: 0, y: 0, file: FILE_STAGES.indexOf('new'), hp: e.hp }));

const stageAt = (word: (typeof FILE_STAGES)[number]): number => FILE_STAGES.indexOf(word);

/**
 * A giant's Ram and the rule (FORMATION_GIANTS), kept in the giant's note under LANE_KEY and in no other
 * body's: no axis of the rule's stands; the rule gave an axis on the note's tick and has not yet looked for
 * the boss's lane; the boss told its card on that tick and has not said its end.
 * WHY (l.605, "each announced or travelling axis Bolt or Ram, each through the end of its pattern"; MEASURED
 * in the real loop, formation.giant.loop.test.ts: the boss's one hazard of a Giant Ram leaves the list
 * part of the way through the run, and the Ram travels on with none): the hazards alone (ruleland.ts,
 * giantInCard) end the pattern early. The boss says the end of its inherited attack as its recovery begins
 * (EnemiesModule.landRuleEnded, R89; LandRule.ended), and the pattern stands until that word.
 * A RAM CUT SHORT (the map's row O1627; the seam says an end "never for a cancelled one"; MEASURED in the
 * real loop before this, formation.giant.loop.test.ts: the knight rose again while a ruled Ram travelled,
 * and the rule counted the giant on every tick to its next card, with no Ram of it on the field): a Rise
 * again takes the Ram away and sets the boss to its rest (game-plan/ENEMIES-bosses.md l.196, "every enemy
 * attack in flight ... is removed, and every mark is cleared. ... The boss returns to its rest pose"), and
 * no end is said of it. The body's own act shows it (the contract's E15, Enemy.act, written by the boss on
 * every tick of its fight and at a Rise again): it says no card.
 * PICK (l.605, "each through the end of its pattern", names the end and not who says it): a lane laid
 * whose body's act says 'move' was cut short, and its pattern ended there; the rule's next tick closes the
 * lane, and the axis with it (giantLanes, `cutShort`). An act not written is read as the contract reads it
 * ("absent = 'move'"). A giant asked its next aim with no hazard of its own standing closes an open lane
 * as before (giantAim): a second net, for a lane the rule's tick has not yet looked at.
 * To undo: `cutShort` and its line in giantLanes; the pattern then stands until the giant's next asking.
 */
const LANE_STAGES = ['none', 'asked', 'laid'] as const;
const LANE_KEY = 'lane';
const laneAt = (word: (typeof LANE_STAGES)[number]): number => LANE_STAGES.indexOf(word);
/** Where a giant's Ram stands with the rule, by its note; `none` for a note that holds no word of it. */
const laneOf = (note: Note): number => (typeof note[LANE_KEY] === 'number' ? note[LANE_KEY] : laneAt('none'));

/**
 * True while a card of the giant's stands that runs down the axis of its note (the map's row O1509).
 * WHY: the boss checks the aim the rule gives for its run and its way out, and where the turned aim fails
 * it tells the PLAIN Ram on the same tick (src/sim/boss/index.ts, ruledAim; l.609, "a denied formation may
 * fall back to the fully warned plain parent move"). The rule had noted its axis as given, and a card told
 * on that tick read as the Ram of that axis: one place of the cap and one lane too many, through that
 * Ram's end. The rule is told nothing of which aim was taken (R89 gives no such word), so it reads the lane
 * the boss printed: the hazard's mark, a box from the feet to the run's end (Hazard.mark, H7; the boss's
 * layLunge). The hazard's own shape is not read: for a short run it lies across the lane.
 * PICK (l.605, "each announced or travelling axis Bolt or Ram": the axis is the rule's, and the boss takes
 * the bearing through an angle, so the lane it prints stands off the axis by the rounding of that turn,
 * MEASURED in the real loop at one part in ten to the sixteenth): a lane within the rounding of the
 * machine's arithmetic of the axis is on it, the bound the root of the machine's own grain; a lane against
 * the axis is not. PICK (no line): a hazard that prints no lane as a box is read as before this row, as
 * the card of the axis. To undo: `downAxis`, and giantInCard where giantRam is read.
 */
function downAxis(h: Hazard, note: Note): boolean {
  const lane = h.mark?.kind === 'lane' ? h.mark.shape : undefined;
  if (lane === undefined || lane.kind !== 'box') return true;
  // The sine of the angle between the lane and the axis, squared, against the machine's grain: no root is
  // taken, so the reading is the same on every engine (tests/engine-math.test.ts).
  const cross = lane.hx * note.y - lane.hy * note.x;
  return cross * cross <= Number.EPSILON * (lane.hx * lane.hx + lane.hy * lane.hy) && lane.hx * note.x + lane.hy * note.y >= 0;
}
const giantRam = (state: State, e: Enemy, note: Note): boolean => state.hazards.some((h) => giantCard(h, e, note.at) && downAxis(h, note));

/**
 * The key of a file's word in a body's bag: `{ id, x, y }`, written at the body's birth by the side that
 * sends the file (the director's for the waves; a fight's signature for the helpers it calls to a file):
 * `id`, the number the bodies of one file share; `x`, `y`, the file's bearing, a unit vector on a floor
 * axis (GRID_AXES). The word stays as the body was born with it: a body
 * the rule let go is known by the rule's own note (`file`), not by a word taken away.
 */
export const FILE_KEY = 'file';
/** The bracket's hazard, by its `own.hand`. */
export const BRACKET = 'landrule.formation';

/** A body's file word as the bag holds it; null for a body with none, or with a word that is not whole. */
function fileWord(e: Enemy): { id: number; x: number; y: number } | null {
  // A giant's bag is the boss's: its word stands inside the rule's own note (ENTRANCE_KEY), the one key of
  // that bag the rule reads or writes.
  const w = isGiant(e) ? (e.ai[KEY] as Note | undefined)?.[ENTRANCE_KEY] : e.ai[FILE_KEY];
  if (w === undefined || w === null || typeof w !== 'object' || Array.isArray(w)) return null;
  const { id, x, y } = w;
  return typeof id === 'number' && typeof x === 'number' && typeof y === 'number' ? { id, x, y } : null;
}

/**
 * A giant's file word, kept in its note (the Giant Marble Acolyte's entrance, `arrival`): the same three
 * as a body's own under FILE_KEY, written by the rule at its first answer and never taken away.
 */
const ENTRANCE_KEY = 'entrance';

/** True while the rule holds a giant in its entrance: it has its word, and its note does not say free. */
function inEntrance(e: Enemy): boolean {
  return fileWord(e) !== null && (e.ai[KEY] as Note).file !== stageAt('free');
}

/** The file a body marches in: its id; -1 for a body that marches in none. */
export function marchingIn(e: Enemy): number {
  const w = fileWord(e);
  const note = e.ai[KEY] as Note | undefined;
  return w && note && !e.gone && note.file === stageAt('march') ? w.id : -1;
}

/** The files that march, by their ids. */
function filesInPlay(state: State): Set<number> {
  const ids = new Set<number>();
  for (const o of state.enemies) {
    const id = marchingIn(o);
    if (id >= 0) ids.add(id);
  }
  return ids;
}

/** A file's bracket while it stands; undefined when it has none. */
export function bracketOf(state: State, id: number): Hazard | undefined {
  return state.hazards.find((h) => h.own['hand'] === BRACKET && h.own['file'] === id && h.phase !== 'spent');
}

/** True while a hazard of the body can hurt (a bolt in flight, a charge's front). */
const flies = (state: State, e: Enemy): boolean => state.hazards.some((h) => h.owner === 'enemies' && h.ownerId === e.id && h.phase === 'live');

/**
 * True while a body's pattern is announced or travelling (l.605: "each announced or travelling axis Bolt or
 * Ram, each through the end of its pattern"): the rule gave it an axis, and its card is in its tell or its
 * strike on that axis, or a hazard of its card can still hurt (a bolt in flight after the body's recovery).
 * A start the host refused left the body moving with nothing laid, and counts for nothing.
 */
export function inPattern(state: State, e: Enemy): boolean {
  const note = e.ai[KEY] as Note | undefined;
  if (!note || note.at < 0 || e.gone) return false;
  // A giant's (FORMATION_GIANTS): a hazard of the boss's that hurts stands for its body, told no earlier
  // than the rule gave the axis (the boss lays the card it took the aim for from its tell on) and laid
  // down that axis (giantRam), or the rule saw that card told and the boss has not said its end
  // (LANE_STAGES: the Ram travels on).
  if (isGiant(e)) return laneOf(note) === laneAt('laid') || giantRam(state, e, note);
  const k = keysOf(e);
  if ((k.st === 'tell' || k.st === 'strike') && k.dx === note.x && k.dy === note.y) return true;
  return flies(state, e);
}

/**
 * The instances of the rule in play, but for one body's own (l.605: "`LandRule.GeometricFormationCap` counts
 * each active file, plus each announced or travelling axis Bolt or Ram"; l.523: "each Lancer lane counts
 * separately"). The count is the rule's own over the bodies' bags: a regular Cantor's tell lays no hazard
 * (l.606), so the frame's count of hazards (ruleInPlay) cannot see it.
 */
export function formationInPlay(state: State, but = -1): number {
  let n = filesInPlay(state).size;
  for (const o of state.enemies) if (o.id !== but && (o.owner === 'enemies' || isGiant(o)) && inPattern(state, o)) n += 1;
  return n;
}

/** The axes of the Lancers' lanes announced or travelling, but for one body's own. */
function lanesInPlay(state: State, ctx: Ctx, but: number): Vec[] {
  const out: Vec[] = [];
  for (const o of state.enemies) {
    if (o.id === but || (o.owner !== 'enemies' && !isGiant(o)) || !inPattern(state, o) || gridPart(ctx, o) !== 'ram') continue;
    const note = o.ai[KEY] as Note;
    out.push({ x: note.x, y: note.y });
  }
  return out;
}

/**
 * The legal axis for a body: "Pick the legal axis with least perpendicular distance to the rider, ties by the
 * nearest clockwise bearing" (l.605). `legal` says whether an axis may be taken, given how far the rider is
 * along it and to its side. PICK ("the nearest clockwise bearing" names nothing it is clockwise of): of the
 * body's bearing to the rider; of two axes as near, the one a clockwise turn from that bearing wins. To undo:
 * the second key of the comparison.
 */
function pickAxis(e: Enemy, rider: Vec, plain: Vec, legal: (axis: Vec, along: number, side: number) => boolean): Vec | null {
  const dx = rider.x - e.pos.x;
  const dy = rider.y - e.pos.y;
  let best: Vec | null = null;
  let bestSide = 0;
  let bestTurn = 0;
  for (const axis of GRID_AXES) {
    const along = dx * axis.x + dy * axis.y;
    const side = Math.abs(dx * axis.y - dy * axis.x);
    if (!legal(axis, along, side)) continue;
    // 0 for an axis a clockwise turn from the bearing (or on it), 1 for one the other way round.
    const turn = CLOCKWISE * (plain.x * axis.y - plain.y * axis.x) >= 0 ? 0 : 1;
    if (best === null || side < bestSide || (side === bestSide && turn < bestTurn)) {
      best = axis;
      bestSide = side;
      bestTurn = turn;
    }
  }
  return best;
}

/**
 * The aim of a Cantor's bolt or a Lancer's ram that would begin on this tick: the hand asks it where it takes
 * its aim, before the land's place, and what comes back is the one aim of the shapes it would lay, of its
 * lock and of its mark. `plain`: the hand's own aim, at the rider. A body that carries neither gets `plain`.
 *
 * THE CANTOR (l.605: "Choir Cantor seeks within Single Bolt's `FireBand` a clear ground-axis ray within 0.45 L
 * sideways of the rider"): the hand asks in its band. An axis ray that holds the rider within the bound is
 * the aim. With none: null, no start on this tick, and the body moves on in its band as the hand moves it.
 * PICK ("seeks" names no way of seeking and no time after which the search is given up): the search is the
 * Skirmisher's own strafe round the rider, which crosses an axis each quarter turn, and it is not given up
 * while a place of the rule is free. To undo: answer `plain` in place of null once taught.
 * "Clear" is the hand's own test, asked of the aim this call gives, on the same tick and before the land's
 * place (skirmisher.ts, `lineFree`; l.242, "Only in `FireBand` with a visible free line"): the shot's own
 * width, from the body to the rider's place along the axis, must meet no wall and no ridge that stops shots;
 * a wall beyond the rider hides nothing, and no prop stops a shot (BALANCE-feel.md l.326). An axis that is
 * not clear begins no tell and lays nothing, so it counts for nothing (`inPattern`), and the Cantor seeks on.
 * PICK (l.605, "Pick the legal axis with least perpendicular distance to the rider", does not say whether an
 * axis that is not clear is passed over for the next one): it is not; the Cantor seeks on. To undo: ask
 * `lineFree` in the bolt's `pickAxis` test below (the call needs the card's heading from `aim`). No other
 * axis can hold the rider within the sideways bound unless he stands that near the body's own row and
 * column at once, which is nearer than the band begins (formation.test.ts holds the two measures to it),
 * so the pick and its undo give the same game while the card's measures stand.
 *
 * THE LANCER (l.605: "Dawn Lancer looks for a legal grid-axis Ram from 1.10 to 3.00 L and within 0.60 L
 * sideways of its lane centre"): an axis is legal when the rider stands that far along it and within the
 * bound to its side, the way to him along it is passable, and it runs along the lanes already announced
 * ("at most two parallel Lancers ... No second crossing direction"; in a lesson a single lane, l.612).
 * With none, once taught: the plain Ram (l.609, "a denied formation may fall back to the fully warned plain
 * parent move if independently legal"; that it crosses no announced lane is the Charger's own rule), but
 * null while the body's walk at the rider can still bring an axis in reach.
 * THE ELITE'S RETURN (l.216, "On first recovery ending, test again from the real landed feet"; "each locked
 * separately"): this call answers an ask from the landed feet in the first recovery by the same law as a
 * first leg's (the first leg's pattern is over then and counts for nothing). NOT BUILT: the hand does not
 * ask (charger.ts: "A return leg is never asked"), so the return is aimed at the rider; the ask is one line
 * of the hand's owner, asked of D in rev 12's mail.
 * PICK ("looks for" names no time to look): the Lancer walks straight at the rider, so the rider's share to
 * the side of an axis shrinks with the distance; while that share can still fall within the sideways bound
 * before the near bound is passed (side / along no greater than the sideways bound over the near bound) the
 * body walks on and asks again, and beyond it the formation is denied at once. To undo: `closing` below.
 *
 * DENIED (both): the rule's cap is full (l.605, l.523). In the lesson: null ("During its lesson a carrier
 * repositions for a valid preview", l.609); once taught: `plain`.
 */
export function gridAim(state: State, ctx: Ctx, host: Host, e: Enemy, plain: Vec): Vec | null {
  if (!onLand(state, ctx)) return plain;
  const part = gridPart(ctx, e);
  if (part === null || part === 'file') return plain;
  if (isGiant(e)) return giantAim(state, ctx, e, plain);
  // A body whose own pattern or shot is still in play starts nothing: the hand's own rule; nothing is noted.
  if (inPattern(state, e) || flies(state, e)) return plain;
  const note = noteOf(e);
  note.at = -1;
  const taught = !inLesson(state);
  const denied = taught ? plain : null;
  if (formationInPlay(state, e.id) >= ruleCap(state, ctx, 'LandRule.GeometricFormationCap')) return denied;
  const m = formationMeasures();
  const rider = state.rider.pos;
  let axis: Vec | null;
  if (part === 'bolt') {
    axis = pickAxis(e, rider, plain, (_a, along, side) => along > 0 && side <= m.boltSide);
    if (axis === null) return null;
  } else {
    const lanes = lanesInPlay(state, ctx, e.id);
    if (lanes.length >= (taught ? parallelLancers() : 1)) return denied;
    const runsAlong = (a: Vec): boolean => lanes.every((l) => a.x * l.y - a.y * l.x === 0);
    axis = pickAxis(e, rider, plain, (a, along, side) => along >= m.ramFrom && along <= m.ramTo && side <= m.ramSide && runsAlong(a) && host.way(e, a.x * along, a.y * along) >= 1);
    if (axis === null) {
      const closing = pickAxis(e, rider, plain, (a, along, side) => along >= m.ramFrom && side > m.ramSide && side * m.ramFrom <= along * m.ramSide && runsAlong(a)) !== null;
      return closing ? null : denied;
    }
  }
  note.at = state.clock.tick;
  note.x = axis.x;
  note.y = axis.y;
  return { x: axis.x, y: axis.y };
}

/**
 * The Giant Dawn Lancer's axis (FORMATION_GIANTS; l.605, the Lancer's law, for the Giant Ram of l.227: "from
 * 1.65 to 4.50 L with a passable straight path and safe route"): an axis is legal when the rider stands
 * along it within the Giant Ram's own range and within the rule's bound to its side, the way to him along
 * it is passable (the contract's clip of a ground body: ruleland.ts, giantWay), and it runs along the lanes
 * already announced; the cap and the count of parallel lanes are the rule's own, shared with the regulars.
 * PICK (l.605 names the regular's range, "from 1.10 to 3.00 L", which is its Ram's own When, l.205; l.612
 * of the bosses' file: "Its size, caps and timing are as the behaviours file's shared giant cards set them"):
 * the range asked of an axis is the giant card's, by the data's names of it (giant_ram_from_L,
 * giant_ram_to_L); the sideways bound is the rule's. To undo: `formationMeasures().ramFrom` and `ramTo`.
 * PICK (l.609, "a denied formation may fall back to the fully warned plain parent move if independently
 * legal"; l.227, "Boss loop sets rest, not a regular cooldown"; ENEMIES-bosses.md l.614, the giant's loop,
 * names no wait for a grid): with no legal axis, and with the cap or the lanes full, the answer is the
 * plain Ram at once and never null: a giant holds no card to walk into an axis, and no lesson's beat is
 * read for it. To undo: the regular's `closing` test here.
 */
function giantAim(state: State, ctx: Ctx, e: Enemy, plain: Vec): Vec {
  // A giant whose own card still stands on the field starts nothing; nothing is noted. A lane left open
  // with no hazard standing is a Ram that was cut short (LANE_STAGES): this asking closes it, where the
  // rule's own tick has not (giantLanes, `cutShort`).
  const old = e.ai[KEY] as Note | undefined;
  if (old && old.at >= 0 && !e.gone && giantInCard(state, e, old.at)) return plain;
  const note = noteOf(e);
  note.at = -1;
  if (note[LANE_KEY] !== undefined) note[LANE_KEY] = laneAt('none');
  if (formationInPlay(state, e.id) >= ruleCap(state, ctx, 'LandRule.GeometricFormationCap')) return plain;
  const lanes = lanesInPlay(state, ctx, e.id);
  if (lanes.length >= parallelLancers()) return plain;
  const runsAlong = (a: Vec): boolean => lanes.every((l) => a.x * l.y - a.y * l.x === 0);
  const side = formationMeasures().ramSide;
  const from = proseNumber('giant_ram_from_L');
  const to = proseNumber('giant_ram_to_L');
  const axis = pickAxis(e, state.rider.pos, plain, (a, along, off) => along > 0 && along >= from && along <= to && off <= side && runsAlong(a) && giantWay(state, e, a.x * along, a.y * along) >= 1);
  if (axis === null) return plain;
  note.at = state.clock.tick;
  note.x = axis.x;
  note.y = axis.y;
  note[LANE_KEY] = laneAt('asked');
  return { x: axis.x, y: axis.y };
}

/**
 * True when a giant's body plays no card on this tick, by its own act (E15, Enemy.act: 'tell', 'strike' and
 * 'recover' through a card, 'move' in every other phase; "absent = 'move'"). Read only for a lane that
 * stands laid (LANE_STAGES): the boss says a completed Ram's end before its act leaves the card, so a lane
 * still laid under a body that moves is a Ram that was cut short.
 */
const cutShort = (e: Enemy): boolean => (e.act?.state ?? 'move') === 'move';

/**
 * Once a tick, before any body thinks: the giants' lanes (LANE_STAGES). An axis the rule gave on an earlier
 * tick is looked at once: where a card of the boss's stands for the body, told no earlier than the axis was
 * given and laid down that axis (giantRam), the lane is laid and stands until its end is said; where none
 * does, the start was refused or the plain Ram runs in the turned one's place (the boss tells its card on
 * the tick it asks the aim: src/sim/boss/index.ts, ruledAim and startTell) and no lane is left.
 * THE AXIS IS CLOSED WITH ITS LANE (the map's row O1509; MEASURED in the real loop, formation.giant.loop.
 * test.ts, before this: after an end said, the giant's next card of its own, told later, stood in the
 * count while its hazards stood, 113 ticks of one ride): a note with no lane and no card of its axis
 * standing gives its axis up (`at`), so no later card of the giant's reads as the Ram of an old axis.
 * PICK (l.605, "each through the end of its pattern"): the end of the lane is the end of the axis given.
 * To undo: the lines that write `at` here and in `ended`.
 * A lane laid is closed here too where its Ram was cut short (the map's row O1627; LANE_STAGES, `cutShort`).
 */
function giantLanes(state: State): void {
  for (const e of state.enemies) {
    if (!isGiant(e) || e.gone) continue;
    const note = e.ai[KEY] as Note | undefined;
    if (!note || note.at < 0 || state.clock.tick <= note.at) continue;
    if (laneOf(note) === laneAt('asked')) note[LANE_KEY] = giantRam(state, e, note) ? laneAt('laid') : laneAt('none');
    // A lane laid whose body plays no card was cut short: its pattern is over with no end said (LANE_STAGES).
    else if (laneOf(note) === laneAt('laid') && cutShort(e)) note[LANE_KEY] = laneAt('none');
    if (note[LANE_KEY] !== undefined && laneOf(note) === laneAt('none') && !giantRam(state, e, note)) note.at = -1;
  }
}

/**
 * A giant's inherited attack ended (LandRule.ended; EnemiesModule.landRuleEnded, said by the boss as the
 * strike ends and the recovery begins): its lane is closed. A body the rule holds no lane of is not
 * written: a regular's pattern is read from its own keys and its shot (inPattern).
 */
function ended(state: State, ctx: Ctx, _host: Host, e: Enemy): void {
  if (!onLand(state, ctx) || !isGiant(e)) return;
  const note = e.ai[KEY] as Note | undefined;
  if (!note || note[LANE_KEY] === undefined) return;
  note[LANE_KEY] = laneAt('none');
  // The axis goes with its lane (giantLanes), but for a card of it that still stands: what its hazard shows.
  if (note.at >= 0 && !giantRam(state, e, note)) note.at = -1;
}

/**
 * Let a file go (l.608: "release each member to its usual chase"; l.609: "Column bracket opens then fades as
 * individual motion resumes, with no body pause or bonus damage"): every body of it is noted free, the
 * module's own again from its next thought and never marched again, and the bracket goes. `why`, for whoever reads the bracket's
 * end: the rider came near, a member was hit, a member's footing was blocked, the file came level with the
 * rider, or the file was never taken.
 */
function letGo(state: State, ctx: Ctx, id: number, why: 'near' | 'hit' | 'blocked' | 'past' | 'denied'): void {
  let one: Enemy | undefined;
  for (const o of state.enemies) {
    if (fileWord(o)?.id !== id) continue;
    const note = noteOf(o);
    if (note.file === stageAt('march')) one ??= o;
    note.file = stageAt('free');
  }
  const h = bracketOf(state, id);
  if (h) {
    h.own['out'] = why;
    h.phase = 'spent';
  }
  // The bracket the frame spent with the body it was laid for (a body's hazards go with it, before the
  // rule hears of the death) has no `out` yet and is still in the list: its end is said here too. The
  // word goes with the bodies that marched until this call: a second call finds none and says nothing.
  const went = h ?? state.hazards.find((z) => z.own['hand'] === BRACKET && z.own['file'] === id && z.own['out'] === undefined);
  if (went && one) {
    went.own['out'] = why;
    sendBeat(ctx, went, one, 'end');
  }
}

/**
 * The file's word for the sound (contract 3, V1 and V6, events.ts: "'tell' when its tell starts"; "'end'
 * when the attack's travelling or standing thing is over"; work/CONTRACT-3-ASKS.md, V6: "the file breaks",
 * the cue E096, sent by each for its own cards). The data keys the march's loop by these two
 * (src/data/sound-triggers.json and sound-ends.json, E096: the Acolyte's body, the rule's name, `tell` and
 * `end`; game-plan/SOUND.md l.483, "march at Walk inside a broken ivory bracket"; l.797, the "Neutral file
 * bracket" is the file's tell).
 * The lead's ruling of Dec 3, 2026, 4:05 PM MT: "one attackBeat 'tell' at the bracket's birth and one 'end'
 * when the file is let go or the bracket fades: one pair a file, not one a body", the body the Acolyte's
 * data id, the id the file's first body, the class 'none', the hazard the bracket's number, `pos` the
 * bracket's middle. The id is the body the bracket was laid for, the same in both words (events.ts: "a loop
 * that several bodies share ends with the last of them"). No `liveAt`: a bracket never goes live.
 * PICK (the bracket goes at the last member's grace, l.606, while the file may march on to its release,
 * l.608; the ruling says "or"): the 'end' is said at the first of the two; a file that marches on
 * unbracketed says no second word. To undo: send it from `letGo` alone and keep the id in the rule's note.
 * A bracket that leaves the list with no end said (the frame takes its own body off the field with no
 * death, the far removal: the rule hears of a death, LandRule.died, and of no removal; or another hand
 * spent it) says it in `spent` below, on the tick it leaves. The rule lays a new bracket on the next tick
 * while a grace still runs, with its own tell and end.
 */
function sendBeat(ctx: Ctx, h: Hazard, member: Enemy, beat: 'tell' | 'end'): void {
  const s = h.shape;
  const pos = s.kind === 'capsule' ? { x: (s.x0 + s.x1) / 2, y: (s.y0 + s.y1) / 2 } : { x: member.pos.x, y: member.pos.y };
  ctx.emit({ type: 'attackBeat', id: h.ownerId ?? member.id, hazard: h.id, body: member.body, attack: FORMATION_RULE, class: 'none', beat, pos });
}

/**
 * Once a tick, before any body thinks: the files.
 * A FILE IS TAKEN on the first tick the rule sees its bodies (l.605: "Marble Acolyte may use the waves'
 * rostered column budget, first a single open file, up to three bodies per file ... along the grid
 * bearing. ... `LandRule.GeometricFormationCap` counts each active file"): its bodies are Marble Acolytes,
 * no more than the card's count, with one bearing on a floor axis, and a place of the rule's cap is free.
 * PICK ("first a single open file" names no time): while a lesson's beat runs one file marches at a time;
 * after it, as many as the cap holds. To undo: the lesson's line below.
 * A file that is not taken is noted free at once and its bodies chase as ever (l.609, "a denied formation may
 * fall back to the ... plain parent move"). A body that joins a marching file later is taken into it while
 * the count holds, else let go alone.
 * A FILE IS LET GO (l.608: "release each member to its usual chase within 2.00 L of rider, when any member
 * is hit, or when any member's footing is blocked"): a member stands within the release length of the
 * rider, centre to centre; a member's health is lower than when the rule last looked (the PICK of Fae
 * Glamour's l.597, here for l.608: a rule is told of no hit), or a member was killed (`died`); a member's
 * march was stopped short (`march`).
 * PICK (l.608 names three releases and none for a file whose row misses the rider by more than the release
 * length: it would march off the field with its place of the cap): a file whose first body is level with
 * the rider along its bearing, or past him, is let go as well; its march can bring it no nearer. To undo:
 * the line of 'past' below.
 * THE BRACKET (l.606: "Columns give a neutral broken ivory file bracket for their full visible
 * `arrival_grace_s`; no inside-lane attack"): a hazard that hurts nothing round the file, from its first
 * to its last body, as wide as a body, moved with the file, from the first tick a member is in view
 * until the last member's grace is over. THE GRACE IS THE FRAME'S ONE READING (Host.graceOver; the lead,
 * Dec 4, 2026, 1:19 PM MT: "the land rules' file keeps no reading of its own"): a tick a member is held
 * inside its grace (a Freeze, a stun) is no tick of it (the manager's BUILD-57, point 10 (c)), and the
 * bracket stands as many ticks longer.
 * PICK (l.606; a stand-in host that hands no `graceOver` has no grace to speak of): every body's grace
 * reads as over there, and no bracket stands. The module's host always hands it. To undo: the `?? true` below.
 * PICK (the plan gives the bracket no measure): its shape is the capsule from the file's first centre to
 * its last, of a body's radius. To undo: the shape below.
 */
function tick(state: State, ctx: Ctx, host: Host): void {
  if (!onLand(state, ctx)) return;
  giantLanes(state);
  const files = new Map<number, Enemy[]>();
  for (const e of state.enemies) {
    if (e.gone) continue;
    const w = fileWord(e);
    if (!w || noteOf(e).file === stageAt('free')) continue;
    const of = files.get(w.id);
    if (of) of.push(e);
    else files.set(w.id, [e]);
  }
  if (files.size === 0) return;
  const cap = ruleCap(state, ctx, 'LandRule.GeometricFormationCap');
  const lesson = inLesson(state);
  const release = fileRelease();
  const most = fileMost();
  const rider = state.rider.pos;
  for (const id of [...files.keys()].sort((a, b) => a - b)) {
    const all = files.get(id)!;
    const marching = all.filter((e) => noteOf(e).file === stageAt('march'));
    if (marching.length === 0) {
      const w = fileWord(all[0]!)!;
      const legal = all.length <= most
        && all.every((e) => gridPart(ctx, e) === 'file' && fileWord(e)!.x === w.x && fileWord(e)!.y === w.y)
        && GRID_AXES.some((a) => a.x === w.x && a.y === w.y)
        && formationInPlay(state) < cap
        && !(lesson && filesInPlay(state).size > 0);
      if (!legal) {
        letGo(state, ctx, id, 'denied');
        continue;
      }
    }
    const w = fileWord(all[0]!)!;
    for (const e of all) {
      const note = noteOf(e);
      if (note.file === stageAt('march')) continue;
      const own = fileWord(e)!;
      if (marching.length >= most || gridPart(ctx, e) !== 'file' || own.x !== w.x || own.y !== w.y) {
        note.file = stageAt('free');
        continue;
      }
      note.file = stageAt('march');
      note.hp = e.hp;
      marching.push(e);
    }
    const along = (e: Enemy): number => e.pos.x * w.x + e.pos.y * w.y;
    const first = marching.reduce((a, b) => (along(b) > along(a) ? b : a));
    const last = marching.reduce((a, b) => (along(b) < along(a) ? b : a));
    let why: 'near' | 'hit' | 'past' | null = null;
    for (const e of marching) {
      const note = noteOf(e);
      if (e.hp < note.hp) why = 'hit';
      else if (why === null && hypot(rider.x - e.pos.x, rider.y - e.pos.y) <= release) why = 'near';
      note.hp = e.hp;
    }
    if (why === null && rider.x * w.x + rider.y * w.y <= along(first)) why = 'past';
    if (why !== null) {
      letGo(state, ctx, id, why);
      continue;
    }
    // The bracket: from the file's first body to its last along the bearing, from the first tick after a
    // member came into view (the module notes a body's first tick in view as the body's own tick begins)
    // until the last member's grace is over.
    const shape = { kind: 'capsule' as const, x0: first.pos.x, y0: first.pos.y, x1: last.pos.x, y1: last.pos.y, r: first.radius };
    const h = bracketOf(state, id);
    if (!marching.some((e) => e.onScreenTick >= 0) || marching.every((e) => host.graceOver?.(e) ?? true)) {
      if (h) {
        h.own['out'] = 'faded';
        h.phase = 'spent';
        sendBeat(ctx, h, first, 'end');
      }
    } else if (h) h.shape = shape;
    else {
      const never = Number.MAX_SAFE_INTEGER;
      const laid = addHazard(state, {
        ownerId: first.id, owner: 'enemies', attack: FORMATION_RULE, class: NEUTRAL_CLASS, phase: 'tell', shape,
        liveAt: never, endAt: never, once: false, raw: 0, effect: 'none', tellAt: state.clock.tick, card: CARD,
        own: { hand: BRACKET, rule: FORMATION_RULE, effect: 'none', file: id },
      });
      sendBeat(ctx, laid, first, 'tell');
    }
  }
}

/**
 * A body of a marching file, between its cards: "Column marches at Walk in straight file, individual Graze
 * touch only, no group hit" (l.608). The body goes its stride down the file's bearing under the solids' rule
 * (Host.step), turned to it; it begins no card (l.606, "no inside-lane attack") and its touch stands as the
 * module wrote it. A march that a solid stops short lets the whole file go (l.608, "when any member's
 * footing is blocked"): the body moved what it could on this tick and chases from the next.
 */
function march(state: State, ctx: Ctx, host: Host, e: Enemy): boolean {
  if (!onLand(state, ctx)) return false;
  const id = marchingIn(e);
  if (id < 0) return false;
  const w = fileWord(e)!;
  const k = keysOf(e);
  k.fx = w.x;
  k.fy = w.y;
  // A file a fight called stands under its cue (`cued`): turned to its bearing, no stride, no card.
  if (cued(state, host, e, id)) {
    e.vel = { x: 0, y: 0 };
    return true;
  }
  const d = host.stride(e, fileGait());
  const went = host.step(e, w.x * d, w.y * d);
  e.vel = { x: w.x * d * went * ctx.data.stepHz, y: w.y * d * went * ctx.data.stepHz };
  if (went < 1) letGo(state, ctx, id, 'blocked');
  return true;
}

/**
 * True while a file a fight called stands under its cue (game-plan/boss-cards/LA8-dawnreach-terrace.md
 * l.117: "its 0.40 s neutral file cue before the file moves"; the cue is the file's bracket, l.606, shown
 * "for their full visible `arrival_grace_s`", 0.40 s): a body of the file is in view and the grace of none
 * of them is over yet. A file of the waves marches under its bracket as it comes in past the screen's edge
 * (l.606, l.608) and is not asked here: the helpers of a fight are born where they stand, in the ring.
 * PICK (l.117 names the cue's length and not whose it is, where the bodies of a file come into view one
 * after another): the file moves when the first grace of a body of it is over, the cue shown its 0.40 s;
 * the bracket stands on until the last (the rule of `tick`). A file none of whose bodies is in view has no
 * cue to stand under, and marches: it comes into view as a file of the waves does. To undo: this function,
 * and its line in `march`.
 */
function cued(state: State, host: Host, e: Enemy, id: number): boolean {
  if (e.form !== 'helper') return false;
  let seen = false;
  for (const o of state.enemies) {
    if (marchingIn(o) !== id) continue;
    if (host.graceOver?.(o) ?? true) return false;
    seen ||= inView(state, o.pos, o.radius);
  }
  return seen;
}

/**
 * A bracket leaves the list (LandRule.spent, the frame's: once for each, before the spent leave, whoever
 * spent it). One whose end the rule said carries the rule's `out`; one that carries none was spent by
 * another hand (the frame, with the body it was laid for, at a removal with no death) and its 'end' is
 * said here, once (the lead's ruling of 4:05 PM MT above: "one pair a file"; l.606). The word names the
 * body the bracket was laid for, still in the list on this tick, or else a body of its file.
 * `out`: 'gone'.
 */
function spent(state: State, ctx: Ctx, _host: Host, h: Hazard): void {
  if (h.own['hand'] !== BRACKET || h.own['out'] !== undefined) return;
  const member = state.enemies.find((o) => o.id === h.ownerId) ?? state.enemies.find((o) => fileWord(o)?.id === h.own['file']);
  if (!member) return;
  h.own['out'] = 'gone';
  sendBeat(ctx, h, member, 'end');
}

/** A body was killed: "when any member is hit" (l.608): its file is let go. */
function died(state: State, ctx: Ctx, _host: Host, e: Enemy): void {
  if (!onLand(state, ctx)) return;
  const w = fileWord(e);
  if (w) letGo(state, ctx, w.id, 'hit');
}

/**
 * The floor's axis that leads in through the ring wall at a place: of the four (GRID_AXES), the one that
 * goes most toward the ring's middle.
 * PICK (LA8-dawnreach-terrace.md l.219 and ENEMIES-behaviours.md l.605, "along the grid bearing", name no
 * bearing for a file a giant calls): the Bearer's reading for the files of its call (src/sim/boss/
 * bombardier-la8.ts, wayIn), so that the two fights of the land that call Acolytes lay their files alike.
 * Of two axes as near, the first of GRID_AXES: a fixed order, no draw. To undo: this function.
 */
function wayThrough(ring: { x: number; y: number }, at: Vec): Vec {
  let best = GRID_AXES[0]!;
  let most = Number.NEGATIVE_INFINITY;
  for (const a of GRID_AXES) {
    const toward = (ring.x - at.x) * a.x + (ring.y - at.y) * a.y;
    if (toward > most) {
      best = a;
      most = toward;
    }
  }
  return best;
}

/**
 * A giant called helpers (LandRule.called; the keeper's row O2391; LA8-dawnreach-terrace.md l.219, the
 * Giant Marble Acolyte's Warcry Rally: "Called Acolytes: they carry the land rule as their regular does:
 * the six arrive in files of up to three, 0.80 L apart; in a file they cannot attack"). Answered for the
 * Giant Marble Acolyte alone, on the rule's land, in a fight with a ring, and for the helpers of the
 * Acolyte's body among those born: they are sorted, in the order born, into files of up to the card's
 * count, and each file's bodies are given the file's word (FILE_KEY), the fight's explicit call (l.517).
 * From the next move they are the rule's as any file a fight calls (`tick`, `march`, `cued`): taken under
 * the rule's cap or let go to their plain chase. Nothing is kept here, and nothing of the director's is
 * read or written: a called file is no file of the waves' budget.
 * THE FILE: its first body stays where the boss put it; each next body born is set the card's spacing
 * behind it, against the bearing, which is the axis that leads in through the wall there (wayThrough).
 * PICK (l.219 names "six dashed grey entry marks" and "the six arrive in files of up to three, 0.80 L
 * apart": six marks evenly round the wall hold no file of three 0.80 L apart): the first of a file enters
 * on its mark and the others leave theirs for their places behind it, outside the wall, as the bodies of
 * the Bearer's files stand (bombardier-la8.ts, fileMarks); the word `enemySpawned` of each keeps the
 * place of its mark. To undo: the lines that set `pos` and `prev`.
 * PICK (ENEMIES-behaviours.md l.608 gives a file its march and its releases; the rule lets a file go at
 * once whose march can bring it no nearer the knight, the PICK of 'past' in `tick`): a helper heads a file
 * only where its march leads toward the knight; one that cannot is left a plain helper on its mark, and
 * the next born is tried. To undo: the test of `toward` below.
 * PICK (ENEMIES-bosses.md l.108: "Helpers enter at least 2 L from the rider", `boss_helper_clearance_L`;
 * the boss holds each mark to it at the birth): no helper is set nearer the knight than that, nor where
 * the field gives no free place for its body; the file ends before such a place, and the helper left over
 * is tried as the first of the next file, on its own mark. To undo: the two `break`s below.
 * THE FILE'S NUMBER is the machine's greatest whole number less the id of the file's first body, as the
 * Bearer's files are numbered (bombardier-la8.ts, fileWord): one number a file, since no two bodies share
 * an id, never the Bearer's for another file, and never the number of a file of the waves, which the
 * director counts from one upward on each level (src/sim/director/file-budget.ts reads the rule's answers
 * by those numbers alone). No number of the game.
 */
function called(state: State, ctx: Ctx, _host: Host, body: Enemy, born: readonly Enemy[]): void {
  if (!onLand(state, ctx) || !isGiant(body) || giantName(ctx, body) !== FORMATION_GIANTS.file) return;
  const ring = state.boss?.ring;
  if (!ring) return;
  const mine = born.filter((e) => !e.gone && e.owner === 'enemies' && e.form === 'helper' && fileWord(e) === null
    && rosterBody(ctx.data, e.body).name === FORMATION_CARRIERS.file);
  if (mine.length === 0) return;
  const gap = landRuleAttackNumber(CARD, 'fileGap_L');
  const most = landRuleAttackNumber(CARD, 'fileMost');
  const clear = ctx.data.number('boss_helper_clearance_L');
  const rider = state.rider.pos;
  let at = 0;
  while (at < mine.length) {
    const head = mine[at]!;
    at += 1;
    const way = wayThrough(ring, head.pos);
    const toward = (rider.x - head.pos.x) * way.x + (rider.y - head.pos.y) * way.y;
    if (toward <= 0) continue;
    const word = { id: Number.MAX_SAFE_INTEGER - head.id, x: way.x, y: way.y };
    head.ai[FILE_KEY] = { ...word };
    for (let k = 1; k < most && at < mine.length; k++) {
      const e = mine[at]!;
      // `+ 0`: no negative zero in a place.
      const place = { x: head.pos.x - way.x * gap * k + 0, y: head.pos.y - way.y * gap * k + 0 };
      if (hypot(rider.x - place.x, rider.y - place.y) < clear) break;
      const free = ctx.modules.field.freePlace?.(state, ctx, place, e.radius);
      if (free !== undefined && (free.x !== place.x || free.y !== place.y)) break;
      e.pos.x = place.x;
      e.pos.y = place.y;
      e.prev.x = place.x;
      e.prev.y = place.y;
      e.ai[FILE_KEY] = { ...word };
      at += 1;
    }
  }
}

/**
 * The axis of the floor that leads from a place most toward another; the first of GRID_AXES where two lead
 * alike, and null where none leads toward it (the two stand on one point).
 */
function axisToward(from: Vec, to: Vec): Vec | null {
  let best: Vec | null = null;
  let most = 0;
  for (const a of GRID_AXES) {
    const toward = (to.x - from.x) * a.x + (to.y - from.y) * a.y;
    if (toward > most) {
      best = a;
      most = toward;
    }
  }
  return best;
}

/**
 * The Giant Marble Acolyte's entrance (LandRule.arrival; the contract's seam EnemiesModule.landRuleArrival,
 * the sixth word of R89, asked by the boss once a tick for a giant it owns, first on the tick of its birth
 * and on each tick after while the answer before was true; the lead's ruling of Dec 13, 2026, on the map's
 * row O3141). game-plan/boss-cards/LA8-dawnreach-terrace.md l.220: "the Giant Marble Acolyte carries
 * Geometric Formation, as its regular Marble Acolyte does ... with the card's caps, timing and lesson
 * handling. It enters as a file under the neutral broken ivory file bracket for its full ... arrival
 * grace, marches at Walk straight along the grid bearing with no attack, and is released to its loop
 * within 2.00 L of the rider, when it is hit, or when its footing is blocked. Its file counts in
 * `LandRule.GeometricFormationCap`".
 * TRUE: the rule holds the giant in its entrance on this tick and moved it: a stride of the file's gait
 * (fileGait) down its bearing. The boss runs nothing of its own for it and starts no card. FALSE: the rule
 * holds it no longer; the first false is for good (the note says free, and no later asking takes it
 * again). A body that is not the Giant Marble Acolyte, or on a land without the rule, is answered false
 * and nothing is written.
 * A FILE OF ONE, in the files' own machinery: the giant's word stands in its note (ENTRANCE_KEY; a giant's
 * bag is the boss's, the note is the rule's one key of it), and from there `tick` reads it as any file: it
 * lays the bracket from the first tick the giant is in view until its grace is over (Host.graceOver, the
 * frame's one reading), counts it (filesInPlay, formationInPlay), and lets it go where the rider came
 * within the release length (fileRelease, the card's `release_L`, by its name), where its health fell, or
 * where its march can bring it no nearer (`tick`, 'past').
 * TAKEN AT THE FIRST ASKING, by the test `tick` holds a file of the waves to: a place of the rule's cap is
 * free, and no other file marches while a lesson's beat runs. A giant that is not taken is noted free at
 * once (l.609, "a denied formation may fall back to the ... plain parent move"): the answer is false on
 * the tick of its birth, no bracket is laid and it is moved by nothing.
 * PICK (l.220 says "straight along the grid bearing" and names none of the four; a file of the waves is
 * born with its bearing, a file a fight calls takes the way through the ring, `called`): the giant's
 * bearing is the floor axis that leads most toward the rider at the first asking, and it keeps it. To
 * undo: `axisToward`'s line below.
 * PICK (l.220 releases it "within 2.00 L of the rider" and names no giant born inside that length): such
 * a giant is never held; false at the first asking. To undo: the line of `near` below.
 * PICK (l.220, "when its footing is blocked", names no footing; the enemies' own step, Host.step, reads a
 * roster body's kind and writes the gates' note on the body, which a giant has not and the boss owns): the
 * giant's stride is clipped as a push is (./clip.ts, clipShare): by the solids of the field that stand and
 * by the wall of a locked ring. A stride cut short lets it go; it moved what it could on this tick (the
 * answer is still true) and the answer is false from the next. To undo: the two lines of `share` below.
 * The rule writes the giant's `pos` and `vel`, and nothing else of the body but its note: no `prev`, no
 * act, no touch (the body stays hittable, and its touch is the boss's as before).
 */
function arrival(state: State, ctx: Ctx, host: Host, body: Enemy): boolean {
  if (!onLand(state, ctx) || !isGiant(body) || body.gone || giantName(ctx, body) !== FORMATION_GIANTS.file) return false;
  const rider = state.rider.pos;
  const release = fileRelease();
  const near = (): boolean => hypot(rider.x - body.pos.x, rider.y - body.pos.y) <= release;
  if (fileWord(body) === null) {
    const note = noteOf(body);
    if (note.file !== stageAt('new')) return false;
    const way = axisToward(body.pos, rider);
    const taken = way !== null && !near()
      && formationInPlay(state) < ruleCap(state, ctx, 'LandRule.GeometricFormationCap')
      && !(inLesson(state) && filesInPlay(state).size > 0);
    if (!taken) {
      note.file = stageAt('free');
      return false;
    }
    note[ENTRANCE_KEY] = { id: Number.MAX_SAFE_INTEGER - body.id, x: way.x, y: way.y };
    note.file = stageAt('march');
    note.hp = body.hp;
  }
  const note = noteOf(body);
  if (note.file !== stageAt('march')) return false;
  const w = fileWord(body)!;
  // The releases the rule's tick looks for, looked for here as well: the answer is false on the tick the
  // boss asks, whichever of the two ran first on it.
  if (body.hp < note.hp || near()) {
    letGo(state, ctx, w.id, body.hp < note.hp ? 'hit' : 'near');
    return false;
  }
  const d = host.stride(body, fileGait());
  const share = clipShare(state, body, { x: w.x * d, y: w.y * d }, solidsOf(state));
  // `+ 0`: no negative zero in a place.
  body.pos = { x: body.pos.x + w.x * d * share + 0, y: body.pos.y + w.y * d * share + 0 };
  body.vel = { x: w.x * d * share * ctx.data.stepHz + 0, y: w.y * d * share * ctx.data.stepHz + 0 };
  if (share < 1) letGo(state, ctx, w.id, 'blocked');
  return true;
}

/**
 * The rule as the module's list holds it (rules.ts): its name, and the calls it answers. `aim`: asked by
 * the Skirmisher's hand and the Charger's where a card takes its aim, before the land's place; `heading` is
 * the card that would begin. `tick`, `march`, `died`, `spent`: the Acolytes' file; `tick` and
 * `ended`: a giant's lane (LANE_STAGES); `called`: the files a giant calls; `arrival`: the Giant Marble
 * Acolyte's entrance. Each call is the frame's,
 * placed by its owner.
 */
export const formation: LandRule & { aim(state: State, ctx: Ctx, host: Host, e: Enemy, heading: string, plain: Vec): Vec | null } = {
  rule: FORMATION_RULE,
  aim: (state, ctx, host, e, _heading, plain) => gridAim(state, ctx, host, e, plain),
  tick,
  march,
  ended,
  called,
  arrival,
  died,
  spent,
};
