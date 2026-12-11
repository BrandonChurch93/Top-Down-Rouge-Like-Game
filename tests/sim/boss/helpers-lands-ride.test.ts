// THE HELPERS OF A LAND'S BOSS, ON THE REAL LOOP (the keeper's row O2975, lot 2; the lead's br186 of
// Dec 10, 2026, 10:39 PM MT: "the Helpers lines ... of your five roles that no test cites, the same form").
//
// THE LINES. Each card of a boss has its Helpers line, and by a count of the lines a test cites eight of
// my roles' were cited by none:
//   game-plan/boss-cards/LA2-blackwood-weald.md
//     l.70  (Bombardier) "use Briar Thrall for the kit's opening call each loop. ..."
//     l.97  (Skylord)    "S3 admits Night Owlkin, using the regular Flier art and attack with no boss
//                         feather darts."
//     l.124 (Warlord)    "W1 fills remaining guard slots from the kit's split among Dire Wolves, Briar
//                         Thralls and Barkskin Treants. ..."
//     l.151 (Runner)     "use Dire Wolves for the kit's timed reinforcement; ordinary Cut-in only."
//   game-plan/boss-cards/LA3-blighted-mire.md
//     l.69  (Bombardier) "use Bog Drowned for the kit's opening call each loop. ..."
//     l.124 (Warlord)    "W1 fills remaining guard slots from the kit's split among Bog Drowned, Mire
//                         Trolls and Marsh Leeches. They use plain attacks, with no second Lingering Bile
//                         tell. ..."
//     l.152 (Runner)     "use Marsh Leeches for the kit's timed reinforcement. R1's drawn leech-spawn are
//                         part of the patch, not helpers."
//   game-plan/boss-cards/LA8-dawnreach-terrace.md
//     l.204 (Runner)     "at 15 s it lets loose 2 Brazen Eye-Wheels (the land's Pack Flankers) with their
//                         plain moves; they do not use the rails."
//
// WHAT STOOD BEFORE. The call of each role is held on a fixture, whose enemies are the contract's stubs
// (bombardier-calls.test.ts, skylord.test.ts, warlord.test.ts, runner.test.ts): a stub has no kind of a
// land. No test named the kind of a helper of these fights, and none read on the real loop what a helper
// does there.
//
// THE RIDES: every fight of those eight (a land and a role) that the data lays, the real loop with every
// real module, from one tick before the fight's mark on the wave clock, two seeds of the bed, two knights
// (the bed's kiter and the bed's knight who keeps away). A Runner is ridden to its escape; the others
// through LOOPS loops of the role, a count of the test's own. The knight's health is filled on every
// tick: he is the measure's, not a player.
//
// WHAT IS READ:
//   WHO. Every helper born in the fight is, by the catalogue's shown name of its body, a body of the
//     land's roster that the card's line names; and every body the line names is born in some ride. The
//     line is read out of the card itself, under the heading of the boss of that role.
//   WHEN. The Bombardier's: on the tick a loop begins, and at every such tick on which the cap leaves
//     room ("the kit's opening call each loop"). The Skylord's: while its attack is its Call, the kit's S3
//     ("S3 admits"). The Warlord's: while its attack is its Call, the kit's W1 ("W1 fills"). The Runner's:
//     on one tick alone, when the escape bar has run `runner.helpers_at_s` ("the kit's timed
//     reinforcement"); for LA8 l.204 the seconds and the count the line itself says are the data's and the
//     ride's.
//   HOW MANY. Never more alive than `boss_helper_cap` of the role (ENEMIES-bosses.md l.107); the Warlord's
//     no more of one kind than the cap shared among the kinds the line names ("the kit's split", l.106);
//     the Skylord's no more at one call than card S3's count.
//   WHAT THEY DO. A helper tells one attack alone through a ride ("plain attacks", "ordinary Cut-in only",
//     "the regular Flier ... attack", "their plain moves"; ENEMIES-behaviours.md l.517, "arena helpers keep
//     the plain attack"), and every mark that is a helper's own carries that attack's name or the name of
//     the boss's Signature on its card (the Wolfmother's count moves her wolves, LA2 l.139). For LA2 l.151
//     the one name is the name the line says; for LA3 l.124 no tell and no mark of a helper carries the
//     name the line forbids.
//   NO OTHER. In a Runner's fight of Land 3 nothing stands in the ring but the Runner and those helpers:
//     the patch of R1 brings no body (l.152).
// The role's own bag is read for four words: its attack, its phase, its loop and its step.
//
// NOT HELD HERE, and where it is: "Puffball blasts hurt her own side under the kit rule; only the warned
// last-lob cloud adds the signature effect" (LA2 l.70: bombardier.test.ts, "Its blasts hurt its own side";
// bombardier-la2.test.ts); "Jar and pocket blasts kill helpers under the kit rule; only the jars deal
// normal self-blast damage" (LA3 l.69: bombardier-la3.test.ts); "Only her own neutral W2 gust can cue the
// ordered wolf signature" (LA2 l.124: warlord-la2.test.ts); "The signature moves only guards that finished
// their entry" (LA3 l.124: warlord-la3.test.ts); "one of each kind comes before a second of any"
// (ENEMIES-bosses.md l.106: warlord.test.ts); the entry at least `boss_helper_clearance_L` from the knight
// (bombardier-calls.test.ts, warlord-marks-free.test.ts); "Face each away from an occupied path at entry"
// (LA2 l.124) and "the regular Flier art" (LA2 l.97): the painter's, the contract holds no facing of an
// enemy; "they do not use the rails" (LA8 l.204): a ride cannot tell a helper that does not use a rail
// from one that chanced to stand off it. No number of the game is typed: each is read by its name or out
// of the plan's own line.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { bossCards, levels } from '../../../src/data/index';
import { bombardierKit, bombardierOwn } from '../../../src/sim/boss/bombardier';
import { runnerKit, runnerOwn } from '../../../src/sim/boss/runner';
import { skylordKit, skylordOwn } from '../../../src/sim/boss/skylord';
import { warlordKit, warlordOwn } from '../../../src/sim/boss/warlord';
import { ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, LevelId } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { AwayRider, BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import type { BedRider } from '../integration/bed';

/**
 * The time limit of a test of this file, in the machine's milliseconds: it rides the real loop with every
 * real module (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such a test). A named
 * number of the file's own, no number of the game.
 */
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** The loops of its role a fight that does not end of itself is ridden through: the test's own count. */
const LOOPS = 3;

type Role = 'Bombardier' | 'Skylord' | 'Warlord' | 'Runner';

/** The eight lines: the land, the role, and the line's place on its card, for the test's titles. */
const LINES: readonly { land: number; role: Role; cited: string }[] = [
  { land: 2, role: 'Bombardier', cited: 'LA2-blackwood-weald.md l.70' },
  { land: 2, role: 'Skylord', cited: 'LA2-blackwood-weald.md l.97' },
  { land: 2, role: 'Warlord', cited: 'LA2-blackwood-weald.md l.124' },
  { land: 2, role: 'Runner', cited: 'LA2-blackwood-weald.md l.151' },
  { land: 3, role: 'Bombardier', cited: 'LA3-blighted-mire.md l.69' },
  { land: 3, role: 'Warlord', cited: 'LA3-blighted-mire.md l.124' },
  { land: 3, role: 'Runner', cited: 'LA3-blighted-mire.md l.152' },
  { land: 8, role: 'Runner', cited: 'LA8-dawnreach-terrace.md l.204' },
];

const ROOT = join(import.meta.dirname, '..', '..', '..');
const CARDS = join(ROOT, 'game-plan', 'boss-cards');

/** The card of a land's boss of a role, as the plan's file has it: its lines from its heading to the next. */
function cardOf(land: number, role: Role): string[] {
  const file = readdirSync(CARDS).find((f) => f.startsWith(`LA${land}-`));
  if (file === undefined) throw new Error(`no card file of Land ${land}`);
  const name = bossCards[`LA${land}`]?.find((c) => c.role === role)?.name;
  if (name === undefined) throw new Error(`the data names no ${role} of Land ${land}`);
  const all = readFileSync(join(CARDS, file), 'utf8').split('\n');
  const from = all.findIndex((l) => l.startsWith('#') && l.includes(name) && l.includes(`(${role})`));
  if (from < 0) throw new Error(`${file} has no heading of ${name} (${role})`);
  const rest = all.slice(from + 1);
  const to = rest.findIndex((l) => l.startsWith('#'));
  return to < 0 ? rest : rest.slice(0, to);
}

/** A line of a card by the word it opens with, less that word. */
function lineOf(card: readonly string[], word: string): string {
  const open = `- ${word}:`;
  const line = card.find((l) => l.startsWith(open));
  if (line === undefined) throw new Error(`the card has no ${word} line`);
  return line.slice(open.length).trim();
}

/** The one group a pattern takes out of a line; the test fails where the line no longer says it. */
function said(line: string, pattern: RegExp): string {
  const got = pattern.exec(line)?.[1];
  if (got === undefined) throw new Error(`the line does not say ${pattern}: ${line}`);
  return got;
}

/**
 * The bodies of the land's roster that a line names. A name is found by itself less its last letter, so
 * that the card's plural reads too ("Dire Wolves" for the roster's Dire Wolf).
 */
function namedIn(land: number, line: string): string[] {
  const bodies = data.tables.rosters.find((l) => l.number === land)?.bodies ?? [];
  return bodies.map((b) => b.name).filter((name) => line.includes(name.slice(0, -1)));
}

/** The catalogue's shown name of a body, by its id. */
const SHOWN = new Map<string, string>();
for (const group of Object.values(data.tables.catalogue)) {
  for (const id of group.order) {
    const shown = group.items[id]?.['Shown name']?.raw;
    if (typeof shown === 'string') SHOWN.set(String(id), shown);
  }
}

/** The role's four words. */
interface Words {
  attack: string;
  phase: string;
  loop: number;
  step: number;
}
function wordsOf(role: Role, fight: BossFight): Words | null {
  // The bag is not there before the role's first step of the fight.
  const own: Words | undefined = role === 'Bombardier' ? bombardierOwn(fight) : role === 'Skylord' ? skylordOwn(fight) : role === 'Warlord' ? warlordOwn(fight) : runnerOwn(fight);
  return own === undefined ? null : { attack: own.attack, phase: own.phase, loop: own.loop, step: own.step };
}

/** The most helpers of a role alive at once (ENEMIES-bosses.md l.107, `boss_helper_cap`). */
function capOf(role: Role, land: number): number {
  if (role === 'Bombardier') return bombardierKit(data, land).helperCap;
  if (role === 'Skylord') return skylordKit(data, land).helperCap;
  if (role === 'Warlord') return warlordKit(data, land).helperCap;
  return runnerKit(data, land).helperCap;
}

/** The role's word for its Call: the kit's S3 of the Skylord, the kit's W1 of the Warlord. */
const CALL = 'call';

/** A fight of one of the lines, as the data lays it. */
interface Where {
  level: LevelId;
  land: number;
  role: Role;
  fight: number;
}
const FIGHTS: Where[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    lv.fights.forEach((f, at) => {
      const line = LINES.find((l) => l.land === land.number && l.role === f.role);
      if (line !== undefined) FIGHTS.push({ level: `LA${land.number}.${lv.level}`, land: land.number, role: line.role, fight: at });
    });
  }
}

/** The two knights. */
type Way = 'kiter' | 'far';
const WAYS: readonly Way[] = ['kiter', 'far'];
const riderOf = (way: Way, seed: number): BedRider => (way === 'kiter' ? new EveryTickRider(seed) : new AwayRider(seed, 'far'));

/** What a ride saw. */
interface Seen {
  /** Every clause the ride broke, in the test's words; none where the line holds. */
  faults: string[];
  /** The fight's end: the Runner got away, the boss died, or the ride's own end. */
  end: 'away' | 'killed' | 'ridden';
  /** The helpers born, a body's shown name each. */
  born: string[];
  /** The ticks on which helpers were born. */
  calls: number;
  /** A call that left as many helpers alive as the cap allows. */
  full: boolean;
  /** The attacks the helpers told, and the marks of their own. */
  told: string[];
  marks: string[];
  /** The loops of the role the ride went through. */
  loops: number;
}

const RIDDEN = new Map<string, Seen>();
function ride(where: Where, seed: number, way: Way): Seen {
  const key = `${where.level}|${where.fight}|${seed}|${way}`;
  let got = RIDDEN.get(key);
  if (got === undefined) {
    got = rideOnce(where, seed, way);
    RIDDEN.set(key, got);
  }
  return got;
}

function rideOnce(where: Where, seed: number, way: Way): Seen {
  const tag = `${where.level} fight ${where.fight} (${where.role}), seed ${seed}, ${way}`;
  const row = data.level(where.level);
  const card = cardOf(where.land, where.role);
  const line = lineOf(card, 'Helpers');
  const names = namedIn(where.land, line);
  const signature = lineOf(card, 'Signature').replace(/\.$/, '');
  const cap = capOf(where.role, where.land);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = riderOf(way, seed);
  const seen: Seen = { faults: [], end: 'ridden', born: [], calls: 0, full: false, told: [], marks: [], loops: 0 };
  const fault = (what: string): void => { if (seen.faults.length < 8) seen.faults.push(`${tag}: ${what}`); };
  /** The helpers of the fight, a body's name by its id; the attacks each name told; the marks read. */
  const helpers = new Map<number, string>();
  const told = new Map<string, Set<string>>();
  const read = new Set<number>();
  /** The role's words after the step before; null before the fight is live. */
  let was: Words | null = null;
  /** The whole escape bar of a Runner, as it was first said; -1 before. */
  let whole = -1;
  // The guard of the ride: as long as the level's waves last, a length of the data.
  const guard = ticksOf(row.lengthS);
  for (let steps = 0; steps < guard && state.run.end === null; steps++) {
    state.rider.hp = state.rider.maxHp;
    const before = state.boss;
    const mine = before !== null && before.fight === where.fight;
    const alive = state.enemies.filter((e) => e.form === 'helper' && !e.gone).length;
    const events = sim.step(rider.inputs(state)).events;
    if (!mine) continue;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === where.fight)) {
      seen.end = 'killed';
      break;
    }
    if (events.some((e) => e.type === 'bossEscaped')) {
      seen.end = 'away';
      break;
    }
    const fight = state.boss;
    if (fight === null || fight.fight !== where.fight) continue;
    const now = wordsOf(where.role, fight);
    if (now === null) continue;
    if (whole < 0 && fight.escapeLeft !== undefined) whole = fight.escapeLeft;

    // WHO, and HOW MANY.
    const fresh = state.enemies.filter((e) => e.form === 'helper' && !e.gone && !helpers.has(e.id));
    const kinds = new Map<string, number>();
    for (const e of state.enemies) {
      if (e.form !== 'helper' || e.gone) continue;
      const name = SHOWN.get(String(e.body)) ?? String(e.body);
      kinds.set(name, (kinds.get(name) ?? 0) + 1);
    }
    const living = [...kinds.values()].reduce((a, n) => a + n, 0);
    if (living > cap) fault(`${living} helpers alive, the cap is ${cap}`);
    if (where.role === 'Warlord') {
      // "the kit's split among" the kinds the line names: the cap shared evenly among them.
      for (const [name, n] of kinds) if (n * names.length > cap) fault(`${n} of ${name} alive, the split of ${cap} among ${names.length} kinds`);
    }
    for (const e of fresh) {
      const name = SHOWN.get(String(e.body)) ?? String(e.body);
      helpers.set(e.id, name);
      seen.born.push(name);
      if (!names.includes(name)) fault(`a helper is a ${name}; the card's line names ${names.join(', ')}`);
    }

    // WHEN.
    const begun = was !== null && (now.loop !== was.loop || (was.phase === 'start' && now.phase !== 'start'));
    if (fresh.length > 0) {
      seen.calls += 1;
      if (living === cap) seen.full = true;
      if (fight.stage !== 'fight') fault('a helper is born before the fight is live');
      if (where.role === 'Bombardier' && !begun) fault(`helpers are born in loop ${now.loop} at step ${now.step} (${now.attack}, ${now.phase}), on no tick a loop begins`);
      if ((where.role === 'Skylord' || where.role === 'Warlord') && now.attack !== CALL) fault(`helpers are born while its attack is ${now.attack === '' ? 'none' : now.attack}, not its Call`);
      if (where.role === 'Skylord' && fresh.length > skylordKit(data, where.land).call.fliers) fault(`${fresh.length} are born at one Call, card S3's count is ${skylordKit(data, where.land).call.fliers}`);
      if (where.role === 'Runner') {
        if (seen.calls > 1) fault('helpers are born on a second tick of the fight');
        const ran = whole - (fight.escapeLeft ?? whole);
        const at = ticksOf(runnerKit(data, where.land).helpersAtS);
        if (ran !== at) fault(`the helpers are born when the bar has run ${ran} ticks, not runner.helpers_at_s (${at})`);
      }
    } else if (where.role === 'Bombardier' && begun && alive < cap) {
      fault(`loop ${now.loop} begins with ${alive} helpers alive of ${cap} and none is called`);
    }
    if (was === null || now.loop !== was.loop) seen.loops = Math.max(seen.loops, now.loop);
    was = now;

    // WHAT THEY DO: the attacks a helper tells, and the marks that are its own.
    for (const e of events) {
      if (e.type !== 'attackBeat' || e.beat !== 'tell') continue;
      const name = helpers.get(e.id);
      if (name === undefined) continue;
      let set = told.get(name);
      if (set === undefined) {
        set = new Set();
        told.set(name, set);
      }
      set.add(e.attack);
      if (!seen.told.includes(e.attack)) seen.told.push(e.attack);
    }
    for (const h of state.hazards) {
      if (read.has(h.id)) continue;
      const name = helpers.get(h.ownerId);
      if (name === undefined) continue;
      read.add(h.id);
      if (!seen.marks.includes(h.attack)) seen.marks.push(h.attack);
      if (h.attack !== signature && told.get(name)?.has(h.attack) !== true) fault(`a mark of a ${name} is named ${h.attack}: no attack it told, and not the card's Signature (${signature})`);
    }

    // NO OTHER (LA3 l.152): nothing stands in a Runner's ring of Land 3 but the Runner and its helpers.
    if (where.role === 'Runner' && where.land === LEECH_LAND && fight.stage === 'fight') {
      const other = state.enemies.find((e) => !e.gone && e.id !== fight.enemyId && e.form !== 'helper');
      if (other !== undefined) fault(`a ${SHOWN.get(String(other.body)) ?? String(other.body)} (${other.form}) stands in the fight that is no helper`);
    }

    if (where.role !== 'Runner' && now.loop >= LOOPS) break;
  }
  // "plain attacks": a helper's kind told one attack alone.
  for (const [name, set] of told) if (set.size > 1) fault(`the ${name} told ${[...set].join(' and ')}: more than its one plain attack`);
  return seen;
}

/** The land whose Runner's line speaks of the patch's drawn spawn (LA3 l.152): found by the line's own words. */
const LEECH_LAND = LINES.filter((l) => l.role === 'Runner').map((l) => l.land).find((land) => lineOf(cardOf(land, 'Runner'), 'Helpers').includes('not helpers')) ?? -1;

const ridesOf = (land: number, role: Role): Seen[] =>
  FIGHTS.filter((w) => w.land === land && w.role === role).flatMap((w) => BED_SEEDS.flatMap((seed) => WAYS.map((way) => ride(w, seed, way))));

describe('the helpers of a land\'s boss on the real loop: who they are, when they come, how many, what they do (the boss cards\' Helpers lines; ENEMIES-bosses.md l.105 to l.107)', () => {
  it('the data lays a fight for each of the eight lines, each card has its line, and each line names a body of its land\'s roster', () => {
    expect(LEECH_LAND).toBeGreaterThan(0);
    for (const l of LINES) {
      expect(FIGHTS.filter((w) => w.land === l.land && w.role === l.role).length, l.cited).toBeGreaterThan(0);
      const line = lineOf(cardOf(l.land, l.role), 'Helpers');
      expect(namedIn(l.land, line).length, `${l.cited}: ${line}`).toBeGreaterThan(0);
      // The Warlord's line names as many kinds as share its cap evenly (l.106, "two each").
      if (l.role === 'Warlord') expect(capOf(l.role, l.land) % namedIn(l.land, line).length, l.cited).toBe(0);
    }
  });

  it.each(LINES.map((l) => [l.cited, l.role, l] as const))('%s (%s): its helpers are the bodies the line names, they come when the kit says, never more than the cap, and each does its one plain attack', (_cited, _role, l) => {
    const rides = ridesOf(l.land, l.role);
    expect(rides.flatMap((s) => s.faults)).toEqual([]);
    // Every ride saw helpers, and every body the line names was born in some ride.
    for (const s of rides) expect(s.born.length).toBeGreaterThan(0);
    const line = lineOf(cardOf(l.land, l.role), 'Helpers');
    const born = new Set(rides.flatMap((s) => s.born));
    expect([...born].sort()).toEqual(namedIn(l.land, line).sort());
    // A Runner is ridden to its escape; the others through the test's loops.
    for (const s of rides) {
      if (l.role === 'Runner') expect(s.end).toBe('away');
      else expect(s.loops).toBeGreaterThanOrEqual(LOOPS);
    }
  });

  it('LA2-blackwood-weald.md l.151, "ordinary Cut-in only": the one attack the Runner\'s wolves tell is the one the line names', () => {
    const line = lineOf(cardOf(2, 'Runner'), 'Helpers');
    const only = said(line, /ordinary (.+?) only/);
    const rides = ridesOf(2, 'Runner');
    expect(rides.some((s) => s.told.length > 0)).toBe(true);
    for (const s of rides) for (const name of s.told) expect(name).toBe(only);
  });

  it('LA3-blighted-mire.md l.124, "with no second Lingering Bile tell": no tell and no mark of a guard carries the name the line forbids', () => {
    const line = lineOf(cardOf(3, 'Warlord'), 'Helpers');
    const none = said(line, /no second (.+?) tell/);
    const rides = ridesOf(3, 'Warlord');
    expect(rides.some((s) => s.marks.length > 0)).toBe(true);
    for (const s of rides) {
      expect(s.told).not.toContain(none);
      expect(s.marks).not.toContain(none);
    }
  });

  it('LA8-dawnreach-terrace.md l.204, "at 15 s it lets loose 2": the line\'s seconds are runner.helpers_at_s and its count is born in every ride', () => {
    const line = lineOf(cardOf(8, 'Runner'), 'Helpers');
    const atS = Number(said(line, /at (\d+(?:\.\d+)?) s it lets loose/));
    const count = Number(said(line, /lets loose (\d+) /));
    expect(runnerKit(data, 8).helpersAtS).toBe(atS);
    expect(count).toBeLessThanOrEqual(capOf('Runner', 8));
    for (const s of ridesOf(8, 'Runner')) expect(s.born.length).toBe(count);
  });

  it('THE WEIGHT of the rides: helpers were born in every ride, a call filled the cap, helpers told attacks and laid marks of their own', () => {
    const all = LINES.flatMap((l) => ridesOf(l.land, l.role));
    const count = (of: (s: Seen) => boolean): number => all.filter(of).length;
    const sum = (of: (s: Seen) => number): number => all.reduce((a, s) => a + of(s), 0);
    console.log(
      `THE HELPERS, the real loop: ${FIGHTS.length} fights of ${LINES.length} lines, ${BED_SEEDS.length} seeds, ${WAYS.length} knights: ${all.length} rides, ` +
      `${count((s) => s.faults.length > 0)} with a clause broken; ${sum((s) => s.born.length)} helpers born on ${sum((s) => s.calls)} ticks; a call filled the cap in ${count((s) => s.full)} rides; ` +
      `helpers told an attack in ${count((s) => s.told.length > 0)} and laid a mark of their own in ${count((s) => s.marks.length > 0)}; the names told: ${[...new Set(all.flatMap((s) => s.told))].sort().join(', ')}; ` +
      `the marks: ${[...new Set(all.flatMap((s) => s.marks))].sort().join(', ')}; ends: ${count((s) => s.end === 'away')} away, ${count((s) => s.end === 'killed')} killed, ${count((s) => s.end === 'ridden')} ridden through ${LOOPS} loops`,
    );
    expect(all.length).toBe(FIGHTS.length * BED_SEEDS.length * WAYS.length);
    expect(count((s) => s.born.length > 0)).toBe(all.length);
    expect(count((s) => s.full)).toBeGreaterThan(0);
    expect(count((s) => s.told.length > 0)).toBeGreaterThan(0);
    expect(count((s) => s.marks.length > 0)).toBeGreaterThan(0);
  });
});
