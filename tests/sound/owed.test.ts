// The cues of the middle bosses that nothing asks for today, held as an owed list that may only fall (the
// lead's mail of Dec 3, 2026, 12:48 PM MT: "the count held by a test as an owed list that may only fall ...
// by boss, in the way of tests/engine-math-owed.json, so no sender can be dropped unseen").
//
// Each middle boss of the data (the six roles and the giants, not the lords) is ridden in the real boss module
// (tests/sound/bosses.ts): a knight who stands, one who chases, one who sweeps from the boss to the ring's edge and back, and a chase with blows that kills. The
// sound hears the rides' events as it hears a run's (signalsOf, cuesOf). A line of the pairing is a boss's
// when its key begins with the boss's body or is the boss's card. A line no ride asked for is silent.
//
// A moment that only an act of the knight's brings (a blow from a flank in one beat, a body felled, a ride up
// a cone) is reached by none of those four. Each such moment has one acted ride of its own (tests/sound/acts.ts;
// HIS RULING, the lead's mail of Dec 3, 2026, 6:27 PM MT), added to its boss's rides here. So a listed line is
// one no ride asked for: its sender is not there yet, or no ride reaches its act yet.
//
// tests/sound/owed.json lists the silent lines, by boss. A line outside the list that is silent fails: a sender
// was dropped. A listed line that sounds fails too: the list is lowered in the rev that brings the sender,
// so the count can not rise again unseen. The list is made with
//   SOUND_OWED_WRITE=1 npx vitest run tests/sound/owed.test.ts
// which only lowers it: a line that would be added is told and nothing is written. (A new row of the plan for
// a boss with no sender yet is added by removing the file and writing it anew: the diff shows it.)
//
// A moment keyed to every body (`bossBeat *|moment`: a role's own, as the Runner's last seconds) is no one boss's
// line. It is held in one more list, EVERY: asked when any ride of any middle boss asks it. The lands' rules keyed
// the same way under attackBeat are the enemies' and are not held here.
//
// What the list does not hold: a sender that tells too often or at the wrong tick. A line is counted asked
// when it is asked once.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { soundCues } from '../../src/data/index';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { copyOf, glamourStage } from '../../src/sim/enemies/glamour';
import { SNAG_GIANT, SNAG_RULE, snagTimes } from '../../src/sim/enemies/lands/la2';
import { AwayRider, data } from '../sim/integration/bed';
import { rideBegun } from './read';
import { ANY, KEY_JOIN, TRIGGERS, cuesOf, newMemory, pairing, signalsOf } from '../../src/sound/index';
import { readerOf } from '../../src/sound/match';
import type { Pair, TriggerName } from '../../src/sound/index';
import type { SimEvent } from '../../src/sim/index';
import { BACKDRAFT_BLOOM } from '../../src/sim/boss/bombardier-la2';
import { crackedStepPlates } from '../../src/sim/boss/breaker-la6';
import { ACID_BACKWASH } from '../../src/sim/boss/marksman-la3';
import { CUT_LOOSE } from '../../src/sim/boss/runner-la5';
import { BUCK_THE_DOWNDRAFT } from '../../src/sim/boss/skylord-la4';
import { SLAB_SHARD } from '../../src/sim/boss/skylord-la6';
import { PLATFORM_CREW } from '../../src/sim/boss/warlord-la5';
import { EMBER_RIFT } from '../../src/sim/boss/warlord-la6';
import { actedRides } from './acts';
import { bossRide, middleBosses } from './bosses';
import type { BossRide, BossRow } from './bosses';
import { SOUND_TEST_LIMIT_MS } from './limits';
import { nothingRiddenAtTheRead, once } from './read';
import { undoneLine, undoneOf } from './undone';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

// The map's row O1556 (tests/sound/read.ts): no ride of this file is ridden where it is read.
nothingRiddenAtTheRead();

const OWED_FILE = join(import.meta.dirname, 'owed.json');
const DEAF_FILE = join(import.meta.dirname, 'deaf.json');
const NOTE = 'The lines of the pairing (cue, trigger, key) of each middle boss that no ride of tests/sound/owed.test.ts asked for when this list was made: no ride asked for it (its sender is not there yet, or no ride reaches its act yet). The list only falls: a line is removed in the rev that brings its sender or its ride. Made with SOUND_OWED_WRITE=1.';

/** A boss by its land and its card: the name of its list. */
const nameOf = (ride: { land: number; card: string }) => `LA${ride.land} ${ride.card}`;
const lineOf = (cue: string, pair: Pair) => `${cue} ${pair.trigger} ${pair.key}`;
const triggerOf = (line: string) => line.split(' ')[1]!;
const cueOf = (line: string) => line.split(' ')[0]!;

interface Boss {
  name: string;
  body: string;
  card: string;
  /** Its lines of the pairing, in the pairing's order. */
  lines: string[];
  rides: BossRide[];
}

/** The lines the rides of one boss asked for. `keep` strikes events out (the red control). */
function askedOf(boss: Boss, keep: (event: SimEvent) => boolean = () => true): Set<string> {
  const table: Record<string, Pair[]> = {};
  for (const [cue, pairs] of Object.entries(pairing)) for (const pair of pairs) if (boss.lines.includes(lineOf(cue, pair))) table[lineOf(cue, pair)] = [pair];
  const fitting = readerOf(table, `The lines of ${boss.name}`);
  const asked = new Set<string>();
  for (const ride of boss.rides) {
    const memory = newMemory(ride.start);
    for (const event of ride.events) {
      const signals = signalsOf(event, memory);
      if (!keep(event)) continue;
      for (const signal of signals) {
        const cues = cuesOf(signal);
        for (const line of fitting(signal)) if (cues.includes(cueOf(line))) asked.add(line);
      }
    }
  }
  return asked;
}

const silentOf = (boss: Boss, keep?: (event: SimEvent) => boolean): string[] => {
  const asked = askedOf(boss, keep);
  return boss.lines.filter((line) => !asked.has(line));
};

/** The fights of the middle bosses, by the data: none is ridden where the file is read, each by a test of its own below. */
const ROWS: readonly BossRow[] = middleBosses();
const THRALL = ROWS.find((row) => row.card === SNAG_GIANT);
/** A fight's name in a line: its boss, its level and its form. */
const fightOf = (row: BossRow): string => `${nameOf(row)}, ${row.level}${row.strong ? ', the stronger form' : ''}`;
/** The rides of each fight ridden so far: put here by the fight's own test. */
const riddenRows = new Map<BossRow, BossRide[]>();
/** The rides of one fight: the four riders', and the acted rides of its body (tests/sound/acts.ts). */
function rideFight(row: BossRow): BossRide[] {
  const rides = [bossRide(row, 'standing', 'long'), bossRide(row, 'chasing', 'long'), bossRide(row, 'sweeping', 'long'), bossRide(row, 'chasing', 'kill')];
  rides.push(...actedRides(row, rides[0]!.body));
  if (row.card === HOUND) rides.push(houndRide(row));
  if (row === THRALL) rides.push(thrallRide(row, rides[0]!.body));
  return rides;
}
/** The bosses, each with the rides of its fights and its lines: asked for by a test that stands after the fights' own. */
const bosses = once((): Boss[] => {
  if (riddenRows.size !== ROWS.length) throw new Error(`${riddenRows.size} of ${ROWS.length} fights of the middle bosses are ridden: a fight's own test failed or was not run. Run tests/sound/owed.test.ts whole, not one test by its name.`);
  const byName = new Map<string, Boss>();
  for (const row of ROWS) {
    const rides = riddenRows.get(row)!;
    const boss = byName.get(nameOf(row)) ?? { name: nameOf(row), body: rides[0]!.body, card: row.card, lines: [], rides: [] };
    boss.rides.push(...rides);
    byName.set(boss.name, boss);
  }
  for (const boss of byName.values()) {
    for (const [cue, pairs] of Object.entries(pairing)) {
      for (const pair of pairs) if (pair.key === boss.card || pair.key.split(KEY_JOIN)[0] === boss.body) boss.lines.push(lineOf(cue, pair));
    }
  }
  return [...byName.values()];
});

/** The list of the moments keyed to every body: no boss's own, asked by any ride of any of them. */
const EVERY = 'every middle boss';
const every = once((): Boss => ({ name: EVERY, body: ANY, card: '', rides: bosses().flatMap((boss) => boss.rides), lines: Object.entries(pairing).flatMap(([cue, pairs]) => pairs.filter((pair) => pair.trigger === 'bossBeat' && pair.key.split(KEY_JOIN)[0] === ANY).map((pair) => lineOf(cue, pair))) }));
/** The lists: one a boss, and the one of every body. */
const lists = once((): Boss[] => [...bosses(), every()]);
const silent = once(() => new Map<string, string[]>(lists().map((boss) => [boss.name, silentOf(boss)])));

// The four fixture rides have no enemies' land rule. One real ride earns both moments, on different
// ticks (SOUND.md B611 and B347). Seed and span are the test's, as in giant-step-key-real.test.ts and
// giant-copy-fades-real.test.ts. Observe the rule's state here without replacing any of its doors.
const HOUND = 'Giant Gloam Hound';
const HOUND_SEED = 1;
const HOUND_FIGHT_S = 90;
const HOUND_STEP = 'B611';
const HOUND_END = 'B347';
interface HoundKey { tick: number; id: number; body: string }

function houndRide(row: BossRow): BossRide {
  rideBegun();
  const start = { ...firstRideStart(data), level: row.level, firstRun: false };
  const sim = createSim(start, HOUND_SEED, 'computer', buildModules());
  const { state, ctx } = sim;
  const level = data.level(row.level);
  state.fightsDone = level.fights.map((_, i) => i).filter((i) => i < row.fight);
  const mark = ctx.ticks(level.fights[row.fight]!.atS);
  state.clock.wave = mark - 1;
  const rider = new AwayRider(HOUND_SEED, 'far');
  const ride: BossRide = { ...row, rider: 'acting', end: 'long', start, events: [], body: '', fought: 0, killed: false };
  const steps: HoundKey[] = [];
  const ends: HoundKey[] = [];
  let previous: { copy: number; id: number; body: string } | undefined;
  let stepping = false;
  const span = ctx.ticks(HOUND_FIGHT_S);
  for (let i = 0; i < mark + 2 * span && ride.fought < span; i++) {
    state.rider.hp = state.rider.maxHp;
    const report = sim.step(rider.inputs(state));
    ride.events.push(...report.events);
    const fight = state.boss;
    const body = fight?.stage === 'fight' && fight.fight === row.fight
      ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    const copy = body && copyOf(state, body);
    const tick = state.clock.tick;
    if (previous && previous.copy !== copy?.id) ends.push({ tick, id: previous.id, body: previous.body });
    previous = body && copy ? { copy: copy.id, id: body.id, body: body.body } : undefined;
    if (!body) continue;
    ride.body = body.body;
    const now = glamourStage(body) === 'step';
    if (now && !stepping) steps.push({ tick, id: body.id, body: body.body });
    stepping = now;
    ride.fought++;
  }
  expect(ride.fought).toBe(span);
  expect(steps.length).toBeGreaterThan(0);
  expect(ends.length).toBeGreaterThan(0);
  expect(steps[0]!.tick).toBeLessThan(ends[0]!.tick);
  const key = ({ tick, id, body }: HoundKey): HoundKey => ({ tick, id, body });
  expect(ride.events.flatMap((e) => e.type === 'enemyBeat' && e.beat === 'copyStep' && e.body === ride.body ? [key(e)] : [])).toEqual(steps);
  // Compare ordered occurrences, not just the set of cue ids. A second ask or an ask from the wrong
  // signal must fail even if the right line was also heard.
  const memory = newMemory(start);
  const heard = ride.events.flatMap((event) => signalsOf(event, memory).flatMap((signal) =>
    cuesOf(signal).filter((cue) => cue === HOUND_STEP || cue === HOUND_END).map((cue) => ({ cue, event, signal }))));
  for (const [cue, expected] of [[HOUND_STEP, steps], [HOUND_END, ends]] as const) {
    const moments = ride.events.flatMap((e) => e.type === MOMENT && e.moment === cue ? [key(e)] : []);
    expect(moments, cue).toEqual(expected);
    const asks = heard.filter((one) => one.cue === cue);
    expect(asks.map(({ event }) => event)).toEqual(expected.map((at) => ({ ...at, type: MOMENT, moment: cue })));
    expect(asks.map(({ signal }) => lineOf(cue, signal))).toEqual(expected.map((at) => `${cue} ${MOMENT} ${at.body}${KEY_JOIN}${cue}`));
    console.log(`${fightOf(row)}: ${ride.fought} fight ticks, ${cue} asked at ${JSON.stringify(expected)}`);
  }
  return ride;
}

const readOwed = (): Record<string, string[]> => (existsSync(OWED_FILE) ? (JSON.parse(readFileSync(OWED_FILE, 'utf8')) as { bosses: Record<string, string[]> }).bosses : {});

/** The trigger of a body's own moment and of an attack's beat (src/sound/triggers.ts). */
const MOMENT = 'bossBeat';
const BEAT = 'attackBeat';

// SOUND.md:697. A completed Giant Hook asks the enemies' real land rule to plant a snag.
// The fixture cannot do that. Use the standing ride of briar-snags-12308.test.ts; unlike
// the ledger's set, check every occurrence against the ground, including the silent sites.
const SNAG_CUE = 'B114';
const THRALL_SEED = 1;
const THRALL_FIGHT_S = 90;
const snagLine = (body: string) => `${SNAG_CUE} ${BEAT} ${body}${KEY_JOIN}${SNAG_RULE}${KEY_JOIN}tell`;
type SnagTell = Extract<SimEvent, { type: 'attackBeat' }>;

function thrallRide(row: BossRow, expectedBody: string): BossRide {
  rideBegun();
  const start = { ...firstRideStart(data), level: row.level, firstRun: false };
  const sim = createSim(start, THRALL_SEED, 'computer', buildModules());
  const { state, ctx } = sim;
  const fights = data.level(row.level).fights;
  state.fightsDone = fights.map((_, i) => i).filter((i) => i < row.fight);
  const mark = ctx.ticks(fights[row.fight]!.atS);
  state.clock.wave = mark - 1;
  const ride: BossRide = { ...row, rider: 'acting', act: SNAG_CUE, end: 'long', start, events: [], body: '', fought: 0, killed: false };
  const span = ctx.ticks(THRALL_FIGHT_S);
  const times = snagTimes();
  const seen = new Set<number>();
  const patches: SnagTell[] = [], sites: SnagTell[] = [];
  for (let i = 0; i < mark + 2 * span && ride.fought < span; i++) {
    state.rider.hp = state.rider.maxHp;
    ride.events.push(...sim.step([{ type: 'steer', x: 0, y: 0 }]).events);
    const fight = state.boss;
    if (fight?.stage !== 'fight' || fight.fight !== row.fight) continue;
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (!body) continue;
    ride.body = body.body;
    ride.fought++;
    for (const h of state.hazards) {
      if (h.owner !== 'enemies' || h.ownerId !== body.id || h.attack !== SNAG_RULE || seen.has(h.id)) continue;
      seen.add(h.id);
      if (h.shape.kind !== 'circle') throw new Error('Expected a snag disc or its site');
      const { x, y, r } = h.shape;
      const tick = state.clock.tick;
      const tell: SnagTell = { type: BEAT, tick, body: body.body, id: body.id, hazard: h.id,
        attack: SNAG_RULE, class: 'none', beat: 'tell', pos: { x, y }, liveAt: h.liveAt };
      expect(h.phase).toBe('tell');
      if (h.effect === 'slow') {
        expect(h.mark?.kind).toBe('patch');
        expect(r).toBeGreaterThan(0);
        expect(h.liveAt).toBe(tick + ctx.ticks(times.tell));
        expect(h.endAt).toBe(h.liveAt + ctx.ticks(times.live));
        patches.push(tell);
      } else {
        expect([h.effect, r, h.endAt]).toEqual(['none', 0, h.liveAt]);
        sites.push(tell);
      }
    }
  }
  expect(ride.fought).toBe(span);
  expect(ride.body).toBe(expectedBody);
  expect(patches.length).toBeGreaterThan(0);
  expect(sites.length).toBeGreaterThan(0);
  const place = ({ tick, id, pos, liveAt }: SnagTell) => ({ tick, id, pos, liveAt });
  expect(sites.map(place)).toEqual(patches.map((p) => ({
    ...place(p), liveAt: p.liveAt! + ctx.ticks(times.live) + ctx.ticks(times.rest),
  })));
  expect(ride.events.filter((e) => e.type === BEAT && e.attack === SNAG_RULE)).toEqual(patches);
  const memory = newMemory(start);
  const asks = ride.events.flatMap((event) => signalsOf(event, memory).flatMap((signal) =>
    cuesOf(signal).filter((cue) => cue === SNAG_CUE).map((cue) => ({ event, line: lineOf(cue, signal) }))));
  expect(asks).toEqual(patches.map((event) => ({ event, line: snagLine(expectedBody) })));
  console.log(`${fightOf(row)}: ${ride.fought} fight ticks, ${SNAG_CUE} asked for patches ${patches.map((p) => p.hazard)}, silent sites ${sites.map((s) => s.hazard)}`);
  return ride;
}

/**
 * THE SIGNATURES LISTED AS DEAF BY THEIR NAME, AND THE MOMENTS THAT SOUND THEM. tests/sound/deaf.json lists the
 * name of a Warlord's signature that a beat of an attack carries and no line of the pairing names. Such a name
 * is rightly without a line only where the body's own moments ask the signature's cues, by the cue's code
 * (src/sim/boss/warlord-la5.ts, sayMoment 'B236' and 'B237'; src/sim/boss/warlord-la6.ts, 'B263' and 'B264').
 * The lead's ruling of Dec 6, 2026, 8:16 AM MT: the two names are listed "on one condition: a test holds what
 * you STATED, that the body's moments B236, B237, B263 and B264 each ask a cue, so that \"no player meets a
 * silence\" is measured and not said". The names are the rules' own; the cues are the ruling's and the plan's
 * rows (game-plan/sound/cues.tsv: B236 "release or travel of Platform Crew", B237 "signature or counter
 * moment: Platform Crew", B263 the rift flame, B264 "signature or counter moment: Empty the Banner").
 *
 * THE FOUR OLDER NAMES of the list (SOUND 44). No ruling names their cues.
 * PICK (the lead's ruling of Dec 6, 2026, 8:16 AM MT names cues for the two Warlords only; game-plan/sound/cues.tsv
 * l.496, l.551, l.563, l.564, l.572, l.573 and l.892 are the rows): the cues of a name are every moment its own
 * file says by a cue's code, read there: src/sim/boss/skylord-la4.ts (B184, the stall of Buck the Downdraft),
 * src/sim/boss/runner-la5.ts (B239, the trace-snap of Cut Loose), src/sim/boss/breaker-la6.ts (B251 the hot
 * crack, B252 the shattered plate), src/sim/boss/skylord-la6.ts (B260 the shards fire, B590 the slab breaks,
 * B261 the smoke reaches the Wyrm). To undo: a row's list.
 *
 * THE TWO NAMES OF SOUND 51 (the keeper's row O2681). The away rider kept alive on the levels the review does not
 * sample (tests/sound/deaf.test.ts, SOUND_REST_KEPT_AWAY=1) was the first ride of that file to meet them: Backdraft
 * Bloom on LA2.5, Acid Backwash on LA3.3 and LA3.6. No ruling names their cues.
 * PICK (the same reading as the four older names, no other; game-plan/sound/cues.tsv l.405, l.406 and l.442 are the
 * rows): src/sim/boss/bombardier-la2.ts (B093 the cloud sigh of the last Spore Lob under the Bloom's rim, B094 the
 * sack's seam at the Bloom earned), src/sim/boss/marksman-la3.ts (B130 the backwash cough at its surfacing).
 * To undo: a row's list.
 */
const SIGNATURES: readonly { word: string; cues: readonly string[] }[] = [
  { word: PLATFORM_CREW, cues: ['B236', 'B237'] },
  { word: EMBER_RIFT, cues: ['B263', 'B264'] },
  { word: BUCK_THE_DOWNDRAFT, cues: ['B184'] },
  { word: CUT_LOOSE, cues: ['B239'] },
  { word: crackedStepPlates().name, cues: ['B251', 'B252'] },
  { word: SLAB_SHARD, cues: ['B260', 'B590', 'B261'] },
  { word: BACKDRAFT_BLOOM, cues: ['B093', 'B094'] },
  { word: ACID_BACKWASH, cues: ['B130'] },
];
/** The bosses whose rides send a beat of an attack of this name. */
const sendersOf = (word: string): Boss[] => bosses().filter((boss) => boss.rides.some((ride) => ride.events.some((event) => event.type === BEAT && event.attack === word)));
/** A body's moment of one cue's code, as the rules tell it. */
const isMoment = (event: SimEvent, cue: string): boolean => event.type === MOMENT && event.moment === cue;
/** The sound's own word for the part of a key that holds an attack's name, and the triggers whose key has it (src/sound/triggers.ts). */
const ATTACK_PART = 'attack';
const NAMED_AT: readonly TriggerName[] = (Object.keys(TRIGGERS) as TriggerName[]).filter((trigger) => TRIGGERS[trigger].key.split(KEY_JOIN).includes(ATTACK_PART));
/**
 * The names of attacks the list of the deaf holds at one trigger. A line of the list is a trigger, the place
 * of the part in the key counted from one, and the word, which may hold spaces (tests/sound/deaf.test.ts, lineOf).
 */
const deafNames = (trigger: TriggerName): string[] => {
  const head = `${trigger} ${TRIGGERS[trigger].key.split(KEY_JOIN).indexOf(ATTACK_PART) + 1} `;
  return (existsSync(DEAF_FILE) ? (JSON.parse(readFileSync(DEAF_FILE, 'utf8')) as { words: string[] }).words : [])
    .filter((line) => line.startsWith(head)).map((line) => line.slice(head.length));
};

const count = (of: readonly string[]): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const one of of) out[one] = (out[one] ?? 0) + 1;
  return out;
};

describe('the fights of the middle bosses, each ridden by a test of its own (the map\'s row O1556)', () => {
  for (const row of ROWS) {
    it(`rides ${fightOf(row)}`, () => {
      const rides = rideFight(row);
      riddenRows.set(row, rides);
      expect(rides.length, fightOf(row)).toBeGreaterThan(0);
    });
  }

  it('every fight of the data was ridden by its own test, each under a name of its own', () => {
    expect([...riddenRows.keys()]).toEqual([...ROWS]);
    expect(new Set(ROWS.map(fightOf)).size).toBe(ROWS.length);
  });
});

describe('the middle bosses, ridden', () => {
  it('rides every middle boss of the data: each stands, and each is killed by the ride that kills', () => {
    expect(bosses().length).toBeGreaterThan(0);
    const faults: string[] = [];
    for (const boss of bosses()) {
      for (const ride of boss.rides) {
        if (ride.body === '') faults.push(`${boss.name} (${ride.level}, ${ride.rider}, ${ride.end}): no body stood`);
        else if (ride.body !== boss.body) faults.push(`${boss.name} (${ride.level}): the body is ${ride.body} in one ride and ${boss.body} in another`);
        if (ride.end === 'kill' && !ride.killed) faults.push(`${boss.name} (${ride.level}, ${ride.rider}): the ride that kills did not kill`);
      }
      if (boss.lines.length === 0) faults.push(`${boss.name}: no line of the pairing is its own`);
    }
    expect(faults, faults.join('\n')).toEqual([]);
  });

  it('no end of a loop finds it not sounding and is followed by its start on that tick, on any ride (tests/sound/undone.ts)', () => {
    const faults = bosses().flatMap((boss) => boss.rides.flatMap((ride) =>
      undoneOf(ride.events, ride.start).map((fault) => undoneLine(`${boss.name} (${ride.level}, ${ride.rider}${ride.act === undefined ? '' : ` ${ride.act}`}, ${ride.end})`, fault))));
    expect(faults, faults.join('\n')).toEqual([]);
  });

  it('gives no line to two bosses', () => {
    const owner = new Map<string, string>();
    const faults: string[] = [];
    for (const boss of lists()) {
      for (const line of boss.lines) {
        if (owner.has(line)) faults.push(`${line}: of ${owner.get(line)} and of ${boss.name}`);
        owner.set(line, boss.name);
      }
    }
    expect(faults, faults.join('\n')).toEqual([]);
  });

  it('finds a sender struck out: with no bossOpen in the rides, the lines of bossOpen are silent and no other is', () => {
    let more = 0;
    const strange: string[] = [];
    for (const boss of lists()) {
      const now = new Set(silent().get(boss.name));
      for (const line of silentOf(boss, (event) => event.type !== 'bossOpen')) {
        if (now.has(line)) continue;
        more++;
        if (triggerOf(line) !== 'bossOpen') strange.push(`${boss.name}: ${line}`);
      }
    }
    expect(strange, strange.join('\n')).toEqual([]);
    expect(more).toBeGreaterThan(0);
  });
});

it('Giant Gloam Hound: striking out either real glamour moment silences its exact line alone', () => {
  const hounds = bosses().filter((boss) => boss.card === HOUND);
  expect(hounds).toHaveLength(1);
  const boss = hounds[0]!;
  const asked = askedOf(boss);
  for (const cue of [HOUND_STEP, HOUND_END]) {
    const line = `${cue} ${MOMENT} ${boss.body}${KEY_JOIN}${cue}`;
    expect(asked.has(line), line).toBe(true);
    const kept = askedOf(boss, (e) => !(e.type === MOMENT && e.body === boss.body && e.moment === cue));
    expect([...asked].filter((other) => !kept.has(other))).toEqual([line]);
  }
});

it('Giant Briar Thrall: removing only the real snag tells loses exactly B114 from its own lines', () => {
  expect(ROWS.filter((row) => row.card === SNAG_GIANT)).toHaveLength(1);
  const thralls = bosses().filter((boss) => boss.card === SNAG_GIANT);
  expect(thralls).toHaveLength(1);
  const boss = thralls[0]!;
  expect(boss.rides.filter((ride) => ride.act === SNAG_CUE)).toHaveLength(1);
  const line = snagLine(boss.body);
  const asked = askedOf(boss);
  expect(asked.has(line), line).toBe(true);
  const kept = askedOf(boss, (e) => !(e.type === BEAT && e.body === boss.body && e.attack === SNAG_RULE && e.beat === 'tell'));
  expect(kept).toEqual(new Set([...asked].filter((other) => other !== line)));
});

describe('a signature listed as deaf by its name is sounded by its body\'s moments', () => {
  it('each name is a beat\'s on a boss\'s rides, no line names it, and the list of the deaf holds it', () => {
    expect(SIGNATURES.length).toBeGreaterThan(0);
    const named = new Set<string>(Object.values(pairing).flatMap((pairs) => pairs.flatMap((pair) => pair.key.split(KEY_JOIN))));
    const listed = deafNames(BEAT);
    for (const { word } of SIGNATURES) {
      expect(sendersOf(word).length, `"${word}": no ride of a middle boss sends a beat of an attack of this name`).toBeGreaterThan(0);
      expect(named.has(word), `"${word}": a line of the pairing names it now. Remove its row from SIGNATURES and its lines from tests/sound/deaf.json.`).toBe(false);
      expect(listed, `"${word}": not in tests/sound/deaf.json at ${BEAT}`).toContain(word);
    }
  });

  it('every name of an attack that the list of the deaf holds has a row here: none is listed and left unsounded', () => {
    expect(NAMED_AT).toContain(BEAT);
    const rows = new Set<string>(SIGNATURES.map((row) => row.word));
    const bare = NAMED_AT.flatMap((trigger) => deafNames(trigger).filter((word) => !rows.has(word)).map((word) => `${trigger}: "${word}" is listed as deaf and no row of SIGNATURES names the cues that sound it`));
    expect(bare, bare.join('\n')).toEqual([]);
  });

  it('each of its cues is a line of that boss at its own moment, and a ride asks for it', () => {
    const faults: string[] = [];
    const said: string[] = [];
    for (const { word, cues } of SIGNATURES) {
      if (cues.length === 0) faults.push(`"${word}": no cue is named for it`);
      for (const boss of sendersOf(word)) {
        const now = new Set(silent().get(boss.name));
        for (const cue of cues) {
          const lines = boss.lines.filter((line) => cueOf(line) === cue && triggerOf(line) === MOMENT);
          if (lines.length === 0) faults.push(`"${word}", ${boss.name}: ${cue} is no line of this boss at ${MOMENT}`);
          for (const line of lines) if (now.has(line)) faults.push(`"${word}", ${boss.name}: ${line} is asked for by no ride: the signature is silent there`);
          const told = boss.rides.reduce((sum, ride) => sum + ride.events.filter((event) => isMoment(event, cue)).length, 0);
          said.push(`${cue} of ${boss.name} ("${word}") ${told} moments on ${boss.rides.length} rides`);
        }
      }
    }
    console.log(`sound owed, the signatures listed as deaf by name: ${said.join('; ') || 'none'}`);
    expect(faults, faults.join('\n')).toEqual([]);
  });

  it('red control: with one cue\'s moments struck out of the rides, that cue\'s line is silent and no other is', () => {
    let struck = 0;
    for (const { word, cues } of SIGNATURES) {
      for (const boss of sendersOf(word)) {
        const now = new Set(silent().get(boss.name));
        for (const cue of cues) {
          const more = silentOf(boss, (event) => !isMoment(event, cue)).filter((line) => !now.has(line));
          expect(more.length, `"${word}", ${boss.name}: ${cue} struck out and no line fell silent`).toBeGreaterThan(0);
          expect(more.filter((line) => cueOf(line) !== cue), `"${word}", ${boss.name}: ${cue} struck out`).toEqual([]);
          struck += more.length;
        }
      }
    }
    expect(struck).toBeGreaterThan(0);
  });
});

describe('the cues of the middle bosses that nothing asks for, as an owed list that only falls', () => {
  if (process.env.SOUND_OWED_WRITE) {
    it('writes tests/sound/owed.json anew, and only lower', () => {
      const out: Record<string, string[]> = {};
      for (const boss of lists()) if (silent().get(boss.name)!.length > 0) out[boss.name] = silent().get(boss.name)!;
      if (existsSync(OWED_FILE)) {
        const old = readOwed();
        const added: string[] = [];
        for (const [name, lines] of Object.entries(out)) for (const line of lines) if (!(old[name] ?? []).includes(line)) added.push(`${name}: ${line}`);
        expect(added, `the owed list may only fall; these lines are silent and were not listed (a sender was dropped, or the plan has a new row: see the head of this file):\n${added.join('\n')}\n`).toEqual([]);
      }
      writeFileSync(OWED_FILE, `${JSON.stringify({ note: NOTE, bosses: out }, null, 2)}\n`);
      expect(existsSync(OWED_FILE)).toBe(true);
    });
    return;
  }

  it('no line outside the owed list is silent: no sender was dropped', () => {
    const owed = readOwed();
    const faults: string[] = [];
    for (const boss of lists()) for (const line of silent().get(boss.name)!) if (!(owed[boss.name] ?? []).includes(line)) faults.push(`${boss.name}: ${line}`);
    expect(faults, `lines of a middle boss that no ride asks for and the owed list does not hold; a sender was dropped:\n${faults.join('\n')}\n`).toEqual([]);
  });

  it('no listed line sounds, and each is a line of its boss: the list is lowered in the rev that brings the sender', () => {
    const owed = readOwed();
    const faults: string[] = [];
    for (const [name, lines] of Object.entries(owed)) {
      const boss = lists().find((one) => one.name === name);
      if (!boss) {
        faults.push(`${name}: no middle boss of the data. Remove its list from tests/sound/owed.json.`);
        continue;
      }
      const now = new Set(silent().get(name));
      for (const line of lines) {
        if (now.has(line)) continue;
        faults.push(boss.lines.includes(line) ? `${name}: ${line} is asked for now. Remove it from tests/sound/owed.json.` : `${name}: ${line} is no line of the pairing now. Remove it from tests/sound/owed.json.`);
      }
    }
    expect(faults, `the owed list is behind (SOUND_OWED_WRITE=1 npx vitest run tests/sound/owed.test.ts lowers it):\n${faults.join('\n')}\n`).toEqual([]);
  });

  it('says what is owed', () => {
    const owed = readOwed();
    const lines = Object.values(owed).flat();
    const cues = new Set(lines.map(cueOf));
    const all = lists().flatMap((boss) => boss.lines);
    const tiers = count([...cues].map((cue) => String((soundCues as Record<string, Record<string, unknown>>)[cue]?.['tier'])));
    console.log(lines.length === 0
      ? `sound owed: the owed list is empty. Every line of the ${bosses().length} middle bosses is asked for on a ride; tests/sound/owed.json may go.`
      : `sound owed: ${lines.length} lines in ${cues.size} cues of ${Object.keys(owed).filter((name) => name !== EVERY).length} of ${bosses().length} middle bosses${EVERY in owed ? ` and ${owed[EVERY]!.length} keyed to every body` : ''} are asked for by nothing (tests/sound/owed.json); of ${all.length} lines in ${new Set(all.map(cueOf)).size} cues. By trigger: ${JSON.stringify(count(lines.map(triggerOf)))}. All their lines by trigger: ${JSON.stringify(count(all.map(triggerOf)))}. The owed cues by tier: ${JSON.stringify(tiers)}.`);
    expect(lines.length).toBe(new Set(lines).size);
  });
});
