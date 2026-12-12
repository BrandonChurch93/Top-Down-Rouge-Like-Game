// OUT OF REACH AND SPILLED GOLD, ON THE REAL LOOP: the four Runner lines of the boss cards that no test cited
// (the count by script of Dec 11, 2026: work/reports/boss_roles_builder.md), each read against its land's
// own tests first. Tests alone; nothing of the game is changed.
//
//   LA4-scorched-wastes.md l.194, the Gold-Thief on a Sand Strider:
//     "Out of reach and spilled gold (lead ruling LR63): the Gold-Thief can burrow underground during
//      Sand-Plunge for at most `goldthief.unreachable_max_s` = 1.5 s (`goldthief.dive_s`); the escape bar
//      does not run while it is underground and cannot be hit (breach strike `goldthief.breach_strike_s` =
//      0.2 s, Hit; breach recovery `goldthief.breach_recovery_s` = 0.5 s). Each kit health spill (every fifth
//      of its health, `runner.spill_every_share`) drops one pouch and five coins (`goldthief.spill.pouches` =
//      1, `goldthief.spill.coins` = 5, 15 gold before the land factor; pickups as `BALANCE.md` names them:
//      coin 1, pouch 10). The Burrow Collapse spray and the stronger form's Sledge Tail-Whip thump each drop
//      five coins (`goldthief.collapse.coins` = 5, `goldthief.sledge_thump.coins` = 5). All of them count
//      toward `runner.trail_gold_cap`; a spill past the cap drops nothing."
//   LA5-frostfell-reach.md l.164, the Draugr Sled-Robber: "The Sled-Robber is always hittable
//     (`sled.unreachable_max_s` = 0, so the escape bar never stops for it). Each kit health spill ... drops
//     one pouch and five coins ... The stronger form's Runner Fishtail (R4) spills five coins
//     (`sled.fishtail.coins` = 5). All of them count toward `runner.trail_gold_cap`; a spill past the cap
//     drops nothing."
//   LA7-gloaming-glade.md l.198, the Hob Horse-Thief: "the Horse-Thief is always hittable. It never dives
//     into water or leaves the ground, so `horsethief.unreachable_max_s` = 0 and the escape bar never stops
//     for it. Each kit health spill ... The stronger form's coffer thump at the end of Coffer Swing drops
//     five coins (`horsethief.coffer_thump.coins` = 5). All of them count toward `runner.trail_gold_cap`.
//     The coins in its entry spray and flinch spurt are painted effects only and cannot be picked up ...
//     Spilled coins are the game's ordinary coin and pouch pickups".
//   LA8-celestial-citadel.md l.203, the Treasury Chariot: "the chariot is always hittable. Leap the Rail
//     runs along the ground and the horse never flies out of reach, so `chariot.unreachable_max_s` = 0 and
//     the escape bar never stops for it. Each kit health spill ... The stronger form's lid slam at the end
//     of Coffer Flare drops five coins (`chariot.lid_slam.coins` = 5). All of them count toward
//     `runner.trail_gold_cap`. The coins in its flinch spurt are a painted effect only ...".
//
// WHAT STOOD BEFORE. The dive, its time out of reach and the standing bar are held on a fixture
// (runner-la4.test.ts, "undisturbed: it goes under"); the collapse's coins there too; the cap and the count
// of the fifths on a fixture (runner.test.ts, runner-la1.test.ts l.200, runner-spill-count.test.ts); the
// names of what the stronger form spills as data (tests/data/runner-stronger-spill.test.ts); Land 5's names
// as its card's (tests/lands/la5/boss-cards.ts). No test rode a whole fight of these four on the real loop
// and asked what lay on the ground after each step, and three of the four names of the stronger forms'
// spills (the sledge thump, the coffer thump, the lid slam) were named by no test at all.
//
// THE RIDES. Every fight of a Runner the data lays in the four lands (levels.ts), with every real module,
// seeds the bed's and one of the file's own. Two knights, and a third for a line that says it can burrow:
//   toward: straight at the body while its fight stands, so that its attacks are played and his blows land;
//   trail:  for a line that says it can burrow alone: toward it, but never nearer than half-way between the
//           reach of the swirl (the name the card's own Sees line gives) and the nearest of the kit's
//           "within" of its first two attacks, so that the dig is told and is not collapsed.
//   beside: for such a line alone: the knight of `trail`, with THE SECOND HAND: from the step it comes up
//           until its next attack is told he is laid, before every step, half the "within" of its R3 (the
//           card's "breach recovery ... before R3") from its middle, on the side he stands. So the When of
//           the attack after the breach holds on the tick the recovery ends, and "one as soon" is asked of
//           a ride that can answer it. MEASURED before it (row O3339, Dec 12, 2026): the two knights above
//           met it only in the two fights whose Runner stood cornered between a prop and the ring's wall
//           (the fault of that row), where the trailing knight came up to it; with that fault cured the
//           soonest of their rides was two ticks later, by the knight's own distance and not by the role.
// Each is ridden twice: as it is, and with THE HAND. The bed's knight takes less than a fifth of a Runner's
// health in a whole fight (STATED, the probe of this lot: 5 to 13 parts in a hundred), so no ride of its own
// shows a health spill. The hand lays the body's health a hair above its next fifth's mark while the fight
// is live, so that the knight's next blow takes the fifth; it never lays the last (the fifth that kills).
// The blow is the knight's own and the spill is paid by the game's own answer to it.
//
// WHAT IS ASKED AT EVERY STEP of the fight, from its entry to its end:
//   THE GROUND: the coins and pouches laid on the step (a tap on the real field's `place`, every call passed
//     through untouched) are those of the step's coin events and no others: a pouch count and a coin count
//     for each fifth the step took, the stronger form's own count on the step its added attack's recovery
//     is said, the collapse's count on the step the collapse is said. A step with none of them lays no
//     coin: not at the entry, not at a flinch. Each thing is the game's ordinary coin or pouch, of the
//     data's own worth.
//   THE COUNT: the role's count of the fight's gold rises by the worth of what was laid and never passes the
//     cap. A step whose events would carry it past the cap is counted and not asked of the ground (NOT HELD
//     HERE, below).
//   OUT OF REACH: for "always hittable", the body is a target after every step of the live fight and the
//     bar falls by one on every step the world moves until it has run out. For the one that can burrow: it
//     is no target only in stretches of the data's dive, none longer than the line's most; the bar stands
//     on every step it begins out of reach, as many as the stretch, and falls on every other; its health
//     does not fall while it is under; on the step it comes up its breach is struck, a Hit, and no attack
//     is told before the line's strike and recovery have passed.
//
// NOT HELD HERE: "a spill past the cap drops nothing" on the real loop. No ride of these comes to the cap
// (the test says how near the nearest came); it stays held on the fixture, as named above. "the ring of
// coins at its death is its war chest's gold" (no ride kills it); the painted sprays; the land factor of the
// gold (the field's). No number of the game is typed: each is read by its name or out of the plan's line.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { bossCards, kitCards, levels, runnerLand, runnerStrongerSpill, settings, views } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { runnerKit, runnerOwn } from '../../../src/sim/boss/runner';
import { SAND_PLUNGE_BREACH } from '../../../src/sim/boss/runner-la4';
import { STEER_GRID, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, Modules, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import type { BedRider } from '../integration/bed';

/**
 * The time limit of a test of this file, in the machine's milliseconds: it rides the real loop with every
 * real module (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such a test). A named
 * number of the file's own, no number of the game.
 */
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** Two worths are one: the sums of the test's own reading, no number of the game. */
const NEAR = 1e-6;
/** A third seed for the rides, the file's own: no number of the game. */
const OWN_SEED = 11;
const SEEDS: readonly number[] = [...BED_SEEDS, OWN_SEED];
/** The cue of the collapse (game-plan/sound/cues.tsv, B198: "signature or counter moment: Sand-Plunge Collapse"): a name. */
const COLLAPSED = 'B198';
/** The four lines, by their land. */
const CITED: Readonly<Record<number, string>> = {
  4: 'LA4-scorched-wastes.md l.194',
  5: 'LA5-frostfell-reach.md l.164',
  7: 'LA7-gloaming-glade.md l.198',
  8: 'LA8-celestial-citadel.md l.203',
};
const LANDS: readonly number[] = Object.keys(CITED).map(Number);

const ROOT = join(import.meta.dirname, '..', '..', '..');
const CARDS = join(ROOT, 'game-plan', 'boss-cards');

/** The card of a land's Runner, as the plan's file has it: its lines from its heading to the next. */
function cardOf(land: number): string[] {
  const file = readdirSync(CARDS).find((f) => f.startsWith(`LA${land}-`));
  if (file === undefined) throw new Error(`no card file of Land ${land}`);
  const name = bossCards[`LA${land}`]?.find((c) => c.role === 'Runner')?.name;
  if (name === undefined) throw new Error(`the data names no Runner of Land ${land}`);
  const all = readFileSync(join(CARDS, file), 'utf8').split('\n');
  const from = all.findIndex((l) => l.startsWith('#') && l.includes(name) && l.includes('(Runner)'));
  if (from < 0) throw new Error(`${file} has no heading of ${name} (Runner)`);
  const rest = all.slice(from + 1);
  const to = rest.findIndex((l) => l.startsWith('#'));
  return to < 0 ? rest : rest.slice(0, to);
}

/** The one group a pattern takes out of a text; the test fails where the text no longer says it. */
function said(text: string, pattern: RegExp): string {
  const got = pattern.exec(text)?.[1];
  if (got === undefined) throw new Error(`the line does not say ${pattern}: ${text}`);
  return got;
}

const numberOf = (name: string): number => data.number(name as SettingName);
const isNumber = (name: string): boolean => (settings as unknown as Record<string, { kind: string } | undefined>)[name]?.kind === 'number';

/** What a land's line says, in the names it gives. */
interface Line {
  land: number;
  cited: string;
  text: string;
  /** Every setting the line names, in its order, and each number it says of one ("`name` = N"). */
  names: string[];
  stated: { name: string; value: number }[];
  /** "can burrow underground ... for at most `name`": the line's name of its most, or none where it says "always hittable". */
  most: string | null;
  /** The swirl's reach, by the name the card's own Sees line gives: for the knight that trails. */
  swirl: string | null;
  /** The names of a health spill, of the stronger form's own spill, of the collapse's, of the share and the cap. */
  pouches: string;
  coins: string;
  thump: string;
  collapse: string | null;
  share: string;
  cap: string;
}

function lineOf(land: number): Line {
  const card = cardOf(land);
  const text = card.find((l) => l.startsWith('- Out of reach and spilled gold'));
  if (text === undefined) throw new Error(`the card of the Runner of Land ${land} has no line of its reach and its gold`);
  const names = [...text.matchAll(/`([a-z][a-z_]*(?:\.[A-Za-z_]+)+)`/g)].map((m) => m[1]!).filter((n) => isNumber(n));
  const stated = [...text.matchAll(/`([a-z][a-z_]*(?:\.[A-Za-z_]+)+)` = (\d+(?:\.\d+)?)/g)].map((m) => ({ name: m[1]!, value: Number(m[2]) }));
  const one = (end: string): string => {
    const got = names.filter((n) => n.endsWith(end));
    if (got.length !== 1) throw new Error(`the line names ${got.length} settings that end ${end}: ${text}`);
    return got[0]!;
  };
  const burrows = /can burrow underground/.test(text);
  if (burrows === /always hittable/.test(text)) throw new Error(`the line says neither or both of its reach: ${text}`);
  const sees = card.find((l) => l.startsWith('- Sees'));
  const thump = runnerStrongerSpill(`LA${land}`).settings.coins;
  if (thump === undefined) throw new Error(`the data names no coins of the stronger Runner of Land ${land}`);
  return {
    land,
    cited: CITED[land]!,
    text,
    names,
    stated,
    most: burrows ? said(text, /for at most `([A-Za-z_.]+)`/) : null,
    swirl: burrows && sees !== undefined ? said(sees, /reaching `([A-Za-z_.]+)`/) : null,
    pouches: one('.spill.pouches'),
    coins: one('.spill.coins'),
    thump,
    collapse: names.find((n) => n.endsWith('.collapse.coins')) ?? null,
    share: one('.spill_every_share'),
    cap: one('.trail_gold_cap'),
  };
}

const LINES: readonly Line[] = LANDS.map(lineOf);

/** The stronger form's added attack, under the name the game tells it by: the kit card the data's view names. */
const ADDED = kitCards[views.runnerStrongerSpill.card as keyof typeof kitCards].name;

/** A fight of a Runner, as the data lays it. */
interface Where {
  level: LevelId;
  land: number;
  fight: number;
  stronger: boolean;
}
const FIGHTS: Where[] = [];
for (const land of levels) {
  if (!LANDS.includes(land.number)) continue;
  for (const lv of land.levels) {
    lv.fights.forEach((f, at) => {
      if (f.role === 'Runner') FIGHTS.push({ level: `LA${land.number}.${lv.level}`, land: land.number, fight: at, stronger: f.strongerForm });
    });
  }
}

type Way = 'toward' | 'trail' | 'beside';

/** The knight of this file: at the boss while its fight stands, no nearer than `keep`; the bed's kiter before it and at every question. */
class Knight implements BedRider {
  private readonly kiter: EveryTickRider;

  constructor(seed: number, private readonly keep: number) {
    this.kiter = new EveryTickRider(seed);
  }

  inputs(state: State): InputBody[] {
    const fight = state.boss;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (state.run.overlay !== null || body === undefined) return this.kiter.inputs(state);
    const x = body.pos.x - state.rider.pos.x;
    const y = body.pos.y - state.rider.pos.y;
    const d = Math.sqrt(x * x + y * y);
    if (!(d > 0)) return this.kiter.inputs(state);
    const to = d > this.keep ? 1 : -1;
    return [{ type: 'steer', x: Math.round((x / d) * to * STEER_GRID) + 0, y: Math.round((y / d) * to * STEER_GRID) + 0 }];
  }
}

/** What a ride saw. */
interface Seen {
  end: 'away' | 'killed' | 'unended';
  /** Every clause the ride broke, in the test's words; none where the line holds. */
  faults: string[];
  /** The fifths of its health the knight's blows took, the stronger form's spills, the collapses. */
  fifths: number;
  thumps: number;
  collapses: number;
  /** The gold laid in the fight, by the test's tap; steps whose events would have passed the cap. */
  gold: number;
  capped: number;
  /** The blows that landed on it (steps on which its health fell). */
  blows: number;
  /** Its stretches out of reach, in steps; the steps the bar stood; the steps of the live fight. */
  dives: number[];
  stood: number;
  live: number;
  /** From each breach to the next attack told, in ticks. */
  waits: number[];
}

const RIDDEN = new Map<string, Seen>();
function ride(where: Where, seed: number, way: Way, hand: boolean): Seen {
  const key = `${where.level}|${where.fight}|${seed}|${way}|${hand}`;
  let got = RIDDEN.get(key);
  if (got === undefined) {
    got = rideOnce(where, seed, way, hand);
    RIDDEN.set(key, got);
  }
  return got;
}

/**
 * One ride, with the field's `place` set back when it is over. buildModules hands every sim the SAME module
 * objects (src/sim/index.ts), so a tap laid over `place` and left there would stand under the next ride's tap
 * (the boss builder's line of Dec 11, 2026, 10:13 PM MT; the keeper's row O3282): each ride takes its own tap off.
 */
function rideOnce(where: Where, seed: number, way: Way, hand: boolean): Seen {
  const modules = buildModules();
  const place = modules.field.place;
  try {
    return rideTapped(where, seed, way, hand, modules);
  } finally {
    modules.field.place = place;
  }
}

function rideTapped(where: Where, seed: number, way: Way, hand: boolean, modules: Modules): Seen {
  const tag = `${where.level} fight ${where.fight}, seed ${seed}, ${way}${hand ? ', the hand' : ''}`;
  const line = LINES.find((l) => l.land === where.land)!;
  const row = data.level(where.level);
  // THE TAP on the real field's `place`: every call goes through untouched; each coin of a step is written down.
  let laid: { line: string; gold: number }[] = [];
  const place = modules.field.place;
  modules.field.place = (st, cx, thing) => {
    if (thing.kind === 'coin') laid.push({ line: thing.line, gold: thing.gold });
    place(st, cx, thing);
  };
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', modules);
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const kit = runnerKit(data, where.land);
  const keep = way !== 'toward' && line.swirl !== null ? (numberOf(line.swirl) + Math.min(kit.caltrop.withinL, kit.flick.withinL)) / 2 : 0;
  const knight = new Knight(seed, keep);
  // The line's own names, read once.
  const share = numberOf(line.share);
  const cap = numberOf(line.cap);
  const pouchGold = data.number('pouch');
  const coinGold = data.number('coin');
  const spill = { pouches: numberOf(line.pouches), coins: numberOf(line.coins) };
  const thump = numberOf(line.thump);
  const collapse = line.collapse === null ? 0 : numberOf(line.collapse);
  const most = line.most === null ? 0 : ticksOf(numberOf(line.most));
  /** The fifths: the k-th mark is the health at which k shares of it are lost; the last is the one that kills. */
  const marks: number[] = [];
  for (let k = 1; k * share <= 1 + NEAR; k++) marks.push(1 - k * share);
  const seen: Seen = { end: 'unended', faults: [], fifths: 0, thumps: 0, collapses: 0, gold: 0, capped: 0, blows: 0, dives: [], stood: 0, live: 0, waits: [] };
  const fault = (what: string): void => { if (seen.faults.length < 8) seen.faults.push(`${tag}: ${what}`); };
  /** The bar as it stood after the last step of the live fight; -1 before it. */
  let left = -1;
  /** The steps of the stretch out of reach under way. */
  let under = 0;
  /** The tick of the last breach whose next attack is not yet told; -1 where none waits. */
  let breached = -1;
  // The guard of the ride: as long as the level's waves last, a length of the data.
  const guard = ticksOf(row.lengthS);
  for (let steps = 0; steps < guard && state.run.end === null; steps++) {
    state.rider.hp = state.rider.maxHp;
    const before = state.boss;
    const mine = before !== null && before.fight === where.fight;
    const body = mine ? state.enemies.find((e) => e.id === before.enemyId && !e.gone) : undefined;
    // THE HAND: its health a hair above its next fifth's mark, never the last.
    if (hand && body !== undefined && mine && before.stage === 'fight') {
      const next = marks.find((m) => body.hp > m * body.maxHp && m > NEAR);
      if (next !== undefined && body.hp > (next + NEAR) * body.maxHp) body.hp = (next + NEAR) * body.maxHp;
    }
    const hp = body === undefined ? 0 : body.hp;
    /** In reach as the step finds it. */
    const reach = body === undefined || body.targetable;
    const own = mine ? runnerOwn(before) : undefined;
    const spilt = own === undefined ? 0 : own.spilt;
    const tick = state.clock.tick;
    laid = [];
    // THE SECOND HAND (the knight `beside`): from a breach to the next attack told, half R3's "within" from it.
    if (way === 'beside' && breached >= 0 && body !== undefined) {
      const x = state.rider.pos.x - body.pos.x;
      const y = state.rider.pos.y - body.pos.y;
      const d = Math.sqrt(x * x + y * y);
      const half = kit.gore.withinL / 2;
      if (d > half) {
        state.rider.pos.x = body.pos.x + (x / d) * half;
        state.rider.pos.y = body.pos.y + (y / d) * half;
      }
    }
    const events = sim.step(knight.inputs(state)).events;
    if (!mine) continue;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === where.fight)) {
      seen.end = 'killed';
      break;
    }
    const after = state.boss;
    const now = body !== undefined && !body.gone && after !== null ? body : undefined;
    // THE STEP'S COIN EVENTS: the fifths its blow took, the stronger form's recovery, the collapse.
    let fifths = 0;
    if (body !== undefined && now !== undefined && now.hp < hp) {
      seen.blows += 1;
      fifths = marks.filter((m) => hp > m * body.maxHp && now.hp <= m * body.maxHp).length;
    }
    const thumps = events.filter((e) => e.type === 'attackBeat' && e.id === before.enemyId && e.beat === 'recovery' && e.attack === ADDED).length;
    const collapses = events.filter((e) => e.type === 'bossBeat' && e.id === before.enemyId && e.moment === COLLAPSED).length;
    seen.fifths += fifths;
    seen.thumps += thumps;
    seen.collapses += collapses;
    if (thumps > 0 && !where.stronger) fault('the added attack recovers in a fight that is not of the stronger form');
    if (collapses > 0 && line.collapse === null) fault('a collapse is said in a land whose line names none');
    const pouches = fifths * spill.pouches;
    const coins = fifths * spill.coins + thumps * thump + collapses * collapse;
    // THE GROUND.
    const gotPouches = laid.filter((t) => t.line === 'pouch').length;
    const gotCoins = laid.filter((t) => t.line === 'coin').length;
    const gold = laid.reduce((a, t) => a + t.gold, 0);
    seen.gold += gold;
    if (gotPouches + gotCoins !== laid.length) fault(`a coin that is neither the game's coin nor its pouch is laid (${laid.map((t) => t.line).join(', ')})`);
    if (laid.some((t) => Math.abs(t.gold - (t.line === 'pouch' ? pouchGold : coinGold)) > NEAR)) fault('a coin or a pouch is laid at a worth that is not the data\'s');
    if (spilt + pouches * pouchGold + coins * coinGold > cap + NEAR) seen.capped += 1;
    else if (gotPouches !== pouches || gotCoins !== coins) {
      fault(`at tick ${state.clock.tick} ${gotPouches} pouches and ${gotCoins} coins are laid, not ${pouches} and ${coins} (${fifths} fifths, ${thumps} recoveries of ${ADDED}, ${collapses} collapses; stage ${before.stage})`);
    }
    // THE COUNT.
    const count = after === null ? undefined : runnerOwn(after);
    if (count !== undefined) {
      if (Math.abs(count.spilt - spilt - gold) > NEAR) fault(`the role counts ${count.spilt - spilt} gold spilled on a step that laid ${gold}`);
      if (count.spilt > cap + NEAR) fault(`the role counts ${count.spilt} gold spilled, past the cap of ${cap}`);
    } else if (gold > 0) fault('gold is laid on a step after which the fight no longer stands');
    if (seen.gold > cap + NEAR) fault(`${seen.gold} gold lies spilled, past the cap of ${cap}`);
    // The attack told after a breach: not before the line's strike and recovery have passed.
    if (breached >= 0 && events.some((e) => e.type === 'attackBeat' && e.id === before.enemyId && e.beat === 'tell')) {
      seen.waits.push(state.clock.tick - breached);
      breached = -1;
    }
    // OUT OF REACH.
    if (after !== null && after.stage === 'fight' && now !== undefined) {
      const bar = after.escapeLeft ?? -1;
      const moved = state.clock.tick !== tick;
      if (moved) seen.live += 1;
      // The bar is asked of the body as the step found it: it stands on every step the body begins out of
      // reach, and falls by one on every other step the world moves, until it has run out.
      if (moved && left > 0 && bar !== (reach ? left - 1 : left)) {
        fault(`at tick ${state.clock.tick} the bar goes from ${left} to ${bar} on a step the world moved and it began ${reach ? 'in reach' : 'out of reach'}`);
      }
      if (moved && left > 0 && !reach) seen.stood += 1;
      if ((!reach || !now.targetable) && now.hp < hp) fault(`at tick ${state.clock.tick} its health falls while it is out of reach`);
      if (!now.targetable) {
        under += 1;
        if (line.most === null) fault(`at tick ${state.clock.tick} it is no target: the line says always hittable`);
      } else if (under > 0) {
        seen.dives.push(under);
        under = 0;
        // "(breach strike ..., Hit ...)": struck on the step it comes up.
        const strike = events.find((e) => e.type === 'attackBeat' && e.id === before.enemyId && e.beat === 'strike' && e.attack === SAND_PLUNGE_BREACH);
        if (strike === undefined || strike.type !== 'attackBeat') fault(`at tick ${state.clock.tick} it comes up with no breach struck`);
        else if (strike.class !== said(line.text, /breach strike `[A-Za-z_.]+` = [\d.]+ s, ([A-Za-z]+);/)) fault(`its breach is a ${strike.class}, not what the line says`);
        breached = state.clock.tick;
      }
      left = bar;
    }
    if (events.some((e) => e.type === 'bossEscaped')) {
      seen.end = 'away';
      break;
    }
  }
  if (under > 0) fault('the ride ends with it out of reach');
  for (const d of seen.dives) if (d > most) fault(`it is out of reach ${d} ticks, more than the line's ${most}`);
  return seen;
}

/** The rides of a fight: every seed, the knights its line asks for, each with the hand and without. */
function ridesOf(where: Where): { way: Way; hand: boolean; seen: Seen }[] {
  const line = LINES.find((l) => l.land === where.land)!;
  const ways: Way[] = line.most === null ? ['toward'] : ['toward', 'trail', 'beside'];
  const out: { way: Way; hand: boolean; seen: Seen }[] = [];
  for (const seed of SEEDS) for (const way of ways) for (const hand of [false, true]) out.push({ way, hand, seen: ride(where, seed, way, hand) });
  return out;
}

const sum = (list: readonly number[]): number => list.reduce((a, b) => a + b, 0);

describe('a land\'s Runner out of reach and its spilled gold on the real loop (the boss cards\' lines of LR63: LA4 l.194, LA5 l.164, LA7 l.198, LA8 l.203)', () => {
  it('the data lays a fight of each form for each of the four lines, and holds every name and every number each line says', () => {
    expect(LINES.map((l) => l.cited)).toEqual(LANDS.map((n) => CITED[n]));
    for (const line of LINES) {
      const mine = FIGHTS.filter((f) => f.land === line.land);
      expect(mine.some((f) => f.stronger), line.cited).toBe(true);
      expect(mine.some((f) => !f.stronger), line.cited).toBe(true);
      // Every "`name` = N" of the line is the data's number of that name.
      expect(line.stated.length, line.cited).toBeGreaterThan(0);
      for (const s of line.stated) expect(numberOf(s.name), `${line.cited}: ${s.name}`).toBe(s.value);
      // Its names are the land's own Runner's, and the kit's share and cap.
      const word = runnerLand(`LA${line.land}`).runner;
      for (const name of [line.pouches, line.coins, line.thump, ...(line.collapse === null ? [] : [line.collapse]), ...(line.most === null ? [] : [line.most])]) {
        expect(name.startsWith(`${word}.`), `${line.cited}: ${name}`).toBe(true);
      }
      // The line names what the stronger form spills, the data's view of it; and its most out of reach is
      // the data's own number of this land, the same in the view (the kit carries none: the keeper's row
      // O1553; runner.test.ts, "the Runner's time out of reach").
      expect(line.names, line.cited).toContain(line.thump);
      expect(line.names, line.cited).toContain(`${word}.unreachable_max_s`);
      expect(runnerLand(`LA${line.land}`).unreachable_max_s, line.cited).toBe(numberOf(`${word}.unreachable_max_s`));
      if (line.most === null) expect(numberOf(`${word}.unreachable_max_s`), line.cited).toBe(0);
      else expect(line.most, line.cited).toBe(`${word}.unreachable_max_s`);
      // "15 gold before the land factor; pickups ...: coin 1, pouch 10".
      expect(numberOf(line.pouches) * data.number('pouch') + numberOf(line.coins) * data.number('coin'), line.cited).toBe(Number(said(line.text, /(\d+) gold before the land factor/)));
      expect(data.number('coin'), line.cited).toBe(Number(said(line.text, /coin (\d+), pouch \d+/)));
      expect(data.number('pouch'), line.cited).toBe(Number(said(line.text, /coin \d+, pouch (\d+)/)));
    }
  });

  it.each(LINES.map((l) => [l.cited, l] as const))('%s: what lies on the ground after every step is its coin events\' and no more, the role counts it, and it is out of reach as the line says and no longer', (_cited, line) => {
    const fights = FIGHTS.filter((f) => f.land === line.land);
    const rides = fights.flatMap((f) => ridesOf(f).map((r) => ({ ...r, where: f })));
    const faults = rides.flatMap((r) => r.seen.faults);
    expect(faults, faults.join('\n')).toEqual([]);
    // Every ride ran to the escape: none killed it, none ran out of the level.
    expect(rides.map((r) => r.seen.end).filter((e) => e !== 'away')).toEqual([]);
    // THE WEIGHT. The hand's rides took every fifth but the last, each; the others none.
    const fifthsOfAFight = Math.round(1 / numberOf(line.share)) - 1;
    expect(fifthsOfAFight).toBeGreaterThan(0);
    for (const r of rides) expect(r.seen.fifths, `${r.where.level}, ${r.way}, hand ${r.hand}`).toBe(r.hand ? fifthsOfAFight : 0);
    expect(sum(rides.map((r) => r.seen.blows))).toBeGreaterThan(0);
    // The stronger form's own spill was seen in every stronger fight, with the hand and without, and in no other.
    for (const f of fights) {
      const of = rides.filter((r) => r.where === f);
      for (const hand of [false, true]) expect(sum(of.filter((r) => r.hand === hand).map((r) => r.seen.thumps)) > 0, `${f.level}, hand ${hand}`).toBe(f.stronger);
    }
    const dives = rides.flatMap((r) => r.seen.dives);
    const collapses = sum(rides.map((r) => r.seen.collapses));
    if (line.most === null) {
      // "always hittable ... the escape bar never stops for it".
      expect(dives).toEqual([]);
      expect(sum(rides.map((r) => r.seen.stood))).toBe(0);
      expect(collapses).toBe(0);
    } else {
      // "can burrow underground ... for at most" its most, the data's dive: seen in every fight by the knight
      // that trails, with the bar standing on those steps alone; and collapsed in every fight by the other.
      const dive = ticksOf(numberOf(said(line.text, /for at most `[A-Za-z_.]+` = [\d.]+ s \(`([A-Za-z_.]+)`\)/)));
      expect(dive).toBeLessThanOrEqual(ticksOf(numberOf(line.most)));
      for (const f of fights) {
        const trail = rides.filter((r) => r.where === f && r.way === 'trail');
        const toward = rides.filter((r) => r.where === f && r.way === 'toward');
        for (const r of trail) expect(r.seen.dives.length, `${f.level}, trail`).toBeGreaterThan(0);
        for (const r of toward) expect(r.seen.collapses, `${f.level}, toward`).toBeGreaterThan(0);
      }
      expect(new Set(dives)).toEqual(new Set([dive]));
      for (const r of rides) expect(r.seen.stood, `${r.where.level}, ${r.way}`).toBe(sum(r.seen.dives));
      // "(breach strike ...; breach recovery ...)": no attack is told sooner after a breach, and one as soon.
      const strike = ticksOf(numberOf(said(line.text, /breach strike `([A-Za-z_.]+)`/)));
      const recovery = ticksOf(numberOf(said(line.text, /breach recovery `([A-Za-z_.]+)`/)));
      const waits = rides.flatMap((r) => r.seen.waits);
      expect(waits.length).toBeGreaterThan(0);
      expect(Math.min(...waits)).toBe(strike + recovery);
      // And as soon after EVERY breach of the knight who stands beside it (the second hand): the recovery
      // is the whole of the wait where the attack's When holds.
      const beside = rides.filter((r) => r.way === 'beside').flatMap((r) => r.seen.waits);
      expect(beside.length).toBeGreaterThan(0);
      expect(new Set(beside)).toEqual(new Set([strike + recovery]));
    }
    // The cap: no ride of these comes to it (NOT HELD HERE, the file's head); the nearest is said.
    const capped = sum(rides.map((r) => r.seen.capped));
    const most = Math.max(...rides.map((r) => r.seen.gold));
    console.log(
      `${line.cited}: ${rides.length} rides of ${fights.length} fights; ${sum(rides.map((r) => r.seen.fifths))} fifths taken, ${sum(rides.map((r) => r.seen.thumps))} spills of the stronger form, ${collapses} collapses, ` +
      `${dives.length} dives; ${sum(rides.map((r) => r.seen.blows))} blows; the most gold a ride spilled ${most} of the cap's ${numberOf(line.cap)}; steps past the cap ${capped}`,
    );
    expect(most).toBeGreaterThan(0);
    expect(most).toBeLessThanOrEqual(numberOf(line.cap));
  });
});
