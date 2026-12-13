// The snap of a link, heard as E087 (the mapper's row O738: "The cue E087 listens to no cut link of a living
// caster"). The plan's row (game-plan/sound/cues.tsv, E087, "A banner bearer falls and its links snap"): "Every
// link from the bearer to its pack breaks, then the bearer falls". game-plan/SOUND.md l.1906 names its ten
// carriers, four of them the rallies of named elites; SOUND 17 keyed the cue by `enemyBeat <body>|linksSnap` for
// those four beside their fall (HIS RULING, Dec 3, 4:05 PM MT: "E087: your pick stands, all 14").
// The senders are the owners' own and play here unchanged:
//   - a link cut while its caster lives is the second hand's (src/sim/enemies/elites/play.ts), on the elites' own
//     bed (tests/sim/enemies/elites/bed.ts). The three ways are the owner's, of
//     tests/sim/enemies/elites/links-snap.test.ts: the Captain's Heavy Cleave comes to its Recovery
//     (game-plan/ENEMIES-elites.md l.57), the Caller's Chime-Staff is broken (l.542), a regular leaves the
//     Priestess's zone (l.275);
//   - the Mire-Witch's links are cut by her fall alone (l.208: "Killing Coven Mire-Witch immediately snaps every
//     rally link"): the module's own (src/sim/enemies/index.ts, `dies`), on the enemies' own bed
//     (tests/sim/enemies/driver.ts), by a hit of her whole health through the module's `damage`.
// Each ride has its red control: the same ride with no body linked, where no snap is said.
// HIS RULING (the lead's mail of Dec 4, 3:40 AM MT, on the map's row O1009: "YES, your pick: no second ask, on the
// sound's side"): a body that says the snap of its links and falls on the one tick is heard once. The module
// says the snap and then the fall (src/sim/enemies/index.ts on main cdde0066, `dies` l.677 and `kill` l.2058),
// and the cue has a line for each; the fall of a body that said its snap on that tick asks for the cue no second
// time (src/sound/signals.ts, src/sound/pairing.ts). A fall on a later tick than a snap is a second sound.
// Every number is read from the data by its key.
import { describe, expect, it, vi } from 'vitest';
import { cueCounts, cuesOf, newMemory, signalsOf } from '../../src/sound/index';
import { soundTriggers, SOUND_KEY_JOIN } from '../../src/data/index';
import type { DataId, Enemy, EnemyHit, SimEvent } from '../../src/sim/contract/index';
import { eliteCards, eliteHas, eliteNumber, elites } from '../../src/sim/enemies/elites/index';
import { enemies } from '../../src/sim/enemies/index';
import { makeBed } from '../sim/enemies/driver';
import { half, idByName, makeEliteBed, NEVER, runOut, start as play, walkerOf } from '../sim/enemies/elites/bed';
import type { EliteBed } from '../sim/enemies/elites/bed';
import { start } from './ride';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

/** The cue, by the plan's id. */
const SNAP_CUE = 'E087';
/** The snap's word (src/sim/contract/events.ts, ENEMY_BEATS). */
const SNAP: Extract<SimEvent, { type: 'enemyBeat' }>['beat'] = 'linksSnap';
/** The four elites whose rally the plan names under the cue (game-plan/SOUND.md l.1906), by their shown names. */
const CAPTAIN = 'Ironclad Captain';
const WITCH = 'Coven Mire-Witch';
const PRIESTESS = 'Sun-Priestess';
const CALLER = 'Chime Caller';
/** A weapon's id for a hit of the test's: the owner's own word (tests/sim/enemies/elites/links-snap.test.ts). */
const WEAPON = 'test.weapon' as DataId;

interface Heard {
  body: string;
  /** The ticks the snap's word was sent on by the body. */
  said: number[];
  /** Every asking of the cue: its tick and what asked. */
  asked: { tick: number; by: string }[];
}

/** The events of a ride heard through the sound's own reader and the pairing: what asked for the cue, and when. */
function hear(events: readonly SimEvent[], e: Enemy): Heard {
  const memory = newMemory(start);
  const out: Heard = { body: e.body, said: [], asked: [] };
  for (const event of events) {
    if (event.type === 'enemyBeat' && event.beat === SNAP && event.id === e.id) out.said.push(event.tick);
    for (const signal of signalsOf(event, memory)) {
      if (cuesOf(signal).includes(SNAP_CUE)) out.asked.push({ tick: event.tick, by: `${signal.trigger} ${signal.key}` });
    }
  }
  return out;
}
const snapKey = (body: string): string => `enemyBeat ${[body, SNAP].join(SOUND_KEY_JOIN)}`;
const fallKey = (body: string): string => `enemyKilled.body ${body}`;
const tell = (name: string, what: string, h: Heard): void => console.log(`SOUND the links' ride, ${name} (${h.body}), ${what}: ${SNAP} said on ticks [${h.said.join(', ')}]; `
  + `${SNAP_CUE} asked for [${h.asked.map((a) => `${a.tick} by ${a.by}`).join('; ')}]`);

/** The Captain with his Rally played out on a walker of his land (or on none), then his Heavy Cleave to its end. */
function captain(ally: boolean): { heard: Heard; recovery: number } {
  const RALLY = `Shield-Wall Rally, ${CAPTAIN}`;
  const CLEAVE = `Heavy Cleave, ${CAPTAIN}`;
  const bed = makeEliteBed(CAPTAIN);
  bed.rider(eliteNumber(RALLY, 'reach_L'), 0);
  if (ally) {
    bed.regular(half(eliteNumber(RALLY, 'reach_L')), 0);
    runOut(bed, play(bed, RALLY));
    expect(bed.links.length, 'the Rally links the walker').toBe(1);
  }
  bed.rider(half(eliteNumber(CLEAVE, 'range_L')), 0);
  let recovery = -1;
  const at = play(bed, CLEAVE);
  bed.bag().cds = bed.bag().cds.map(() => NEVER);
  runOut(bed, at, () => {
    if (recovery < 0 && bed.keys().st === 'recover') recovery = bed.state.clock.tick;
  });
  return { heard: hear(bed.ctx.events, bed.e), recovery };
}

const staffOf = (bed: EliteBed): Enemy[] => bed.state.enemies.filter((o) => o.form === 'part' && o.parent === bed.e.id && !o.gone);

/** The Caller with her staff planted in the Bell-Arc's tell after a Cadence on a walker (or on none), and the staff broken. */
function caller(ally: boolean): { heard: Heard; broke: number } {
  const CADENCE = `Harmonic Cadence, ${CALLER}`;
  const ARC = `Resonant Chime-Staff, ${CALLER}`;
  const bed = makeEliteBed(CALLER);
  bed.rider(half(eliteNumber(ARC, 'rangeFrom_L') + eliteNumber(ARC, 'range_L')), 0);
  if (ally) {
    bed.regular(-half(eliteNumber(CADENCE, 'reach_L')), 0);
    runOut(bed, play(bed, CADENCE));
    expect(bed.links.length, 'the Cadence links the walker').toBeGreaterThan(0);
  }
  play(bed, ARC);
  bed.bag().cds = bed.bag().cds.map(() => NEVER);
  expect(staffOf(bed).length, 'her staff stands').toBe(1);
  const staff = staffOf(bed)[0]!;
  const broke = bed.state.clock.tick;
  // A hit of the rider's that takes the staff's whole health, as the module hands it to the holder's hand (Hand.partHit).
  const hit: EnemyHit = { enemyId: staff.id, amount: staff.maxHp, crit: false, weapon: WEAPON };
  expect(elites.partHit!(bed.state, bed.ctx, bed.e, staff, staff.maxHp, hit, bed.host)).toBe(staff.maxHp);
  return { heard: hear(bed.ctx.events, bed.e), broke };
}

/** The Priestess's zone on a walker; the walker then walks out of it (or stays in), to the zone's end. */
function priestess(leaves: boolean): { heard: Heard; let: number; end: number } {
  const STANDARD = `Solar Standard, ${PRIESTESS}`;
  const reach = eliteNumber(STANDARD, 'reach_L');
  const bed = makeEliteBed(PRIESTESS);
  bed.rider(reach, 0);
  const walker = bed.regular(half(reach), 0);
  runOut(bed, play(bed, STANDARD));
  expect(bed.links.length, 'the Standard links the walker').toBe(1);
  bed.bag().cds = bed.bag().cds.map(() => NEVER);
  const end = bed.links[0]!.until;
  bed.step();
  if (leaves) walker.pos = { x: 0, y: -(reach + reach) };
  while (bed.state.clock.tick <= end) bed.step();
  return { heard: hear(bed.ctx.events, bed.e), let: bed.unlinks[0]?.tick ?? -1, end };
}

/** The Witch in the real module with a walker of her land beside her (or none): her Toll links it, then she is felled. */
function witch(ally: boolean): { heard: Heard; linkedAt: number; until: number; fellAt: number; walkerLives: boolean; counted: number } {
  const TOLL = `Drowned Toll, ${WITCH}`;
  const bed = makeBed();
  const found = idByName(WITCH);
  const rider = bed.state.rider.pos;
  const e = bed.put(found.id, 'namedElite', { x: rider.x + half(eliteNumber(TOLL, 'range_L')), y: rider.y });
  const side = half(eliteNumber(TOLL, 'reach_L'));
  const walker = ally ? bed.put(idByName(walkerOf(found.land)).id, 'regular', { x: e.pos.x + half(side), y: e.pos.y + side }) : null;
  const live = (): boolean => walker !== null && walker.ai['rallyBy'] === e.id && typeof walker.ai['rallyUntil'] === 'number' && walker.ai['rallyUntil'] > bed.state.clock.tick;
  // A bound of the test, not of the game: the Toll's own cooldown and its tell, twice over.
  const most = bed.ctx.ticks(eliteNumber(TOLL, 'cooldown_s') + eliteNumber(TOLL, 'tell_s')) * 2;
  let linkedAt = -1;
  let until = -1;
  for (let i = 0; i < most && linkedAt < 0; i++) {
    bed.step(1, () => {
      if (live()) {
        linkedAt = bed.state.clock.tick;
        until = walker!.ai['rallyUntil'] as number;
      }
    });
  }
  // With no walker the Toll is waited out just as long: the same ticks, and nothing linked.
  const fellAt = bed.state.clock.tick;
  const result = enemies.damage(bed.state, bed.ctx, { enemyId: e.id, amount: e.maxHp, crit: false, weapon: WEAPON });
  expect(result.killed, 'the hit of her whole health fells her').toBe(true);
  bed.events.push(...bed.ctx.takeEvents());
  return { heard: hear(bed.events, e), linkedAt, until, fellAt, walkerLives: walker !== null && !walker.gone, counted: cueCounts(bed.events, start)[SNAP_CUE] ?? 0 };
}

/**
 * The Captain in the real module with a walker of his land beside him: his Rally links it, the rider comes into
 * his Heavy Cleave, its Recovery cuts the link (the way of the owner's last test of
 * tests/sim/enemies/elites/links-snap.test.ts); a tick later he is felled by a hit of his whole health.
 */
function captainFelledLater(): { heard: Heard; cutAt: number; until: number; fellAt: number; counted: number } {
  const RALLY = `Shield-Wall Rally, ${CAPTAIN}`;
  const CLEAVE = `Heavy Cleave, ${CAPTAIN}`;
  const bed = makeBed();
  const all = eliteCards((sec) => bed.ctx.ticks(sec), bed.data.stepHz);
  const rally = all.find((c) => c.heading === RALLY)!;
  const cards = all.filter((c) => c.elite === rally.elite);
  const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
  const found = idByName(CAPTAIN);
  const rider = bed.state.rider.pos;
  const e = bed.put(found.id, 'namedElite', { x: rider.x + far, y: rider.y });
  const side = half(rally.rally!.reach);
  const walker = bed.put(idByName(walkerOf(found.land)).id, 'regular', { x: e.pos.x + half(side), y: e.pos.y + side });
  const live = (): boolean => typeof walker.ai['rallyUntil'] === 'number' && walker.ai['rallyUntil'] > bed.state.clock.tick;
  // A bound of the test, not of the game: the owner's own, his cards' cooldowns together.
  const most = cards.reduce((sum, c) => sum + c.cooldown, 0);
  let linkedAt = -1;
  let until = -1;
  let cutAt = -1;
  let was = false;
  for (let i = 0; i < most && cutAt < 0; i++) {
    // Once the walker is linked the rider stands in front of the Captain, half the Cleave's range away.
    if (linkedAt >= 0) bed.state.rider.pos = { x: e.pos.x - half(eliteNumber(CLEAVE, 'range_L')), y: e.pos.y };
    bed.step(1, () => {
      const now = live();
      if (now && linkedAt < 0) {
        linkedAt = bed.state.clock.tick;
        until = walker.ai['rallyUntil'] as number;
      }
      if (was && !now && cutAt < 0) cutAt = bed.state.clock.tick;
      was = now;
    });
  }
  expect(cutAt, 'the link is cut').toBeGreaterThan(linkedAt);
  bed.step();
  const fellAt = bed.state.clock.tick;
  const result = enemies.damage(bed.state, bed.ctx, { enemyId: e.id, amount: e.maxHp, crit: false, weapon: WEAPON });
  expect(result.killed, 'the hit of his whole health fells him').toBe(true);
  bed.events.push(...bed.ctx.takeEvents());
  return { heard: hear(bed.events, e), cutAt, until, fellAt, counted: cueCounts(bed.events, start)[SNAP_CUE] ?? 0 };
}

describe('the snap of a link, heard as E087', () => {
  it('the data keys the cue by the snap of the four elites, each a body of the catalogue, beside their fall', () => {
    const lines = (soundTriggers.cues as Record<string, { trigger: string; key: string }[]>)[SNAP_CUE]!.map((l) => `${l.trigger} ${l.key}`);
    for (const name of [CAPTAIN, WITCH, PRIESTESS, CALLER]) {
      const body = idByName(name).id;
      expect(lines, name).toContain(snapKey(body));
      expect(lines, name).toContain(fallKey(body));
    }
    expect(lines.filter((l) => l.endsWith(SOUND_KEY_JOIN + SNAP))).toHaveLength([CAPTAIN, WITCH, PRIESTESS, CALLER].length);
  });

  it(`${CAPTAIN}: his Heavy Cleave's Recovery cuts the Rally's link, and the cue is asked for once, on that tick`, () => {
    const { heard, recovery } = captain(true);
    tell(CAPTAIN, `Recovery at tick ${recovery}`, heard);
    expect(recovery).toBeGreaterThan(0);
    expect(heard.said).toEqual([recovery]);
    expect(heard.asked).toEqual([{ tick: recovery, by: snapKey(heard.body) }]);
  });
  it(`${CAPTAIN}, red control: the same Cleave with no body linked says no snap and asks for nothing`, () => {
    const { heard, recovery } = captain(false);
    expect(recovery).toBeGreaterThan(0);
    expect(heard.said).toEqual([]);
    expect(heard.asked).toEqual([]);
  });

  it(`${CALLER}: her Chime-Staff broken cuts the Cadence's link, and the cue is asked for once, on that tick`, () => {
    const { heard, broke } = caller(true);
    tell(CALLER, `staff broken at tick ${broke}`, heard);
    expect(heard.said).toEqual([broke]);
    expect(heard.asked).toEqual([{ tick: broke, by: snapKey(heard.body) }]);
  });
  it(`${CALLER}, red control: the staff broken with no Cadence laid says no snap and asks for nothing`, () => {
    const { heard } = caller(false);
    expect(heard.said).toEqual([]);
    expect(heard.asked).toEqual([]);
  });

  it(`${PRIESTESS}: a linked regular that walks out of her zone is let go, and the cue is asked for once, on that tick`, () => {
    const out = priestess(true);
    tell(PRIESTESS, `let go at tick ${out.let}, the zone's end at ${out.end}`, out.heard);
    expect(out.let).toBeGreaterThan(0);
    expect(out.let).toBeLessThan(out.end);
    expect(out.heard.said).toEqual([out.let]);
    expect(out.heard.asked).toEqual([{ tick: out.let, by: snapKey(out.heard.body) }]);
  });
  it(`${PRIESTESS}, red control: the regular stays in to the zone's end, the link runs out and nothing is asked for`, () => {
    const out = priestess(false);
    expect(out.let).toBe(-1);
    expect(out.heard.said).toEqual([]);
    expect(out.heard.asked).toEqual([]);
  });

  it(`${WITCH}: felled while her Toll's link is live, her links snap and she falls on one tick, and the cue is asked for once`, () => {
    const out = witch(true);
    tell(WITCH, `linked at tick ${out.linkedAt} until ${out.until}, felled at ${out.fellAt}`, out.heard);
    expect(out.linkedAt, 'the walker is linked').toBeGreaterThan(0);
    // THE INSTRUMENT'S OWN CHECK (the lead's rulings cm265 (e) and cm266 (1) of Dec 13, 2026, 2:34 and 2:41 PM MT;
    // the map's row O3784): the next line holds the test's own loop (l.144 to l.158 of this file): she is felled on
    // the tick the loop first found the link live, with no step between, and the link is live only while its end is
    // ahead of the tick. It holds the test's scene (felled while the link is live). No line of src is read by it.
    // Kept; counted apart from the teeth against src.
    expect(out.fellAt).toBeLessThan(out.until);
    expect(out.walkerLives).toBe(true);
    expect(out.heard.said).toEqual([out.fellAt]);
    // HIS RULING (O1009): the snap asks; the fall on the same tick asks no second time. One sound, counted once.
    expect(out.heard.asked).toEqual([{ tick: out.fellAt, by: snapKey(out.heard.body) }]);
    expect(out.counted).toBe(out.heard.asked.length);
  });
  it(`${WITCH}, red control: felled with no body linked, no snap is said; her fall alone asks for the cue`, () => {
    const out = witch(false);
    // THE INSTRUMENT'S OWN CHECK (the lead's ruling cm265 (e) of Dec 13, 2026, 2:34 PM MT; the map's row O3784): the
    // next line holds the test's own loop: with no walker the test's own live() says no, so linkedAt is never set. No
    // line of src is read by it. Kept; counted apart from the teeth against src.
    expect(out.linkedAt).toBe(-1);
    expect(out.heard.said).toEqual([]);
    expect(out.heard.asked).toEqual([{ tick: out.fellAt, by: fallKey(out.heard.body) }]);
    expect(out.counted).toBe(out.heard.asked.length);
  });

  it(`${CAPTAIN}, the ruling's bound: his link cut by his Cleave and he felled a tick later are two sounds, the snap's and the fall's`, () => {
    const out = captainFelledLater();
    tell(CAPTAIN, `in the real module, the link cut at tick ${out.cutAt} (until ${out.until}), felled at ${out.fellAt}`, out.heard);
    expect(out.cutAt).toBeLessThan(out.until);
    // THE INSTRUMENT'S OWN CHECK (the lead's ruling cm265 (e) of Dec 13, 2026, 2:34 PM MT; the map's row O3784): the
    // next line holds the test's own loop and the driver's step (tests/sim/enemies/driver.ts, a helper): fellAt is
    // read one step of the driver after cutAt. No line of src is read by it. Kept; counted apart from the teeth
    // against src.
    expect(out.fellAt).toBeGreaterThan(out.cutAt);
    expect(out.heard.said).toEqual([out.cutAt]);
    expect(out.heard.asked).toEqual([{ tick: out.cutAt, by: snapKey(out.heard.body) }, { tick: out.fellAt, by: fallKey(out.heard.body) }]);
    expect(out.counted).toBe(out.heard.asked.length);
  });
});
