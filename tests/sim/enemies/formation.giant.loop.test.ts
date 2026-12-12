// GEOMETRIC FORMATION, THE GIANT DAWN LANCER IN THE REAL LOOP (R89; game-plan/ENEMIES-behaviours.md l.605;
// game-plan/ENEMIES-bosses.md l.612, LR74). formation.giant.test.ts asks the rule's aim on the enemies' bed.
// This file plays THE REAL LOOP (createSim, every real module, the level of the data that holds the giant,
// from one tick before the fight's mark): the boss asks the land's rule where it takes the aim of its
// inherited Ram (EnemiesModule.landRuleAim), the enemies' door hands the asking on, the rule answers the
// grid's axis, and the boss lays its lane along it. What is held: that a Ram told while the knight stands a
// little off the giant's row, within the rule's bound to the side, runs along a grid axis and not at him.
// The knight is steered off the row by the rider's own module and then left; his health is made whole before
// every step; he carries no weapon. Every number of the game is read from the data.
// A LANE IS READ FROM ITS HAZARD'S MARK (laneOfMark: the card's rectangle, which the mark carries for the
// paint), never from the shape the hazard is told by: that shape was a capsule while the stand-in of
// BUILD-36 stood and is the contract's box after it (src/sim/boss/lane.ts, laneTold), and this file holds
// the same on either.
// THE COUNT (l.605, "each announced or travelling axis Bolt or Ram, each through the end of its pattern"):
// a Ram the rule gave its axis is one place of the rule's cap on every tick from its tell until the boss
// says its end (EnemiesModule.landRuleEnded, heard here by a wrap of the door that hands every word on).
// A RAM CUT SHORT (the map's row O1627; ENEMIES-bosses.md l.196, a Rise again: "every enemy attack in flight
// ... is removed ... The boss returns to its rest pose"; the seam says an end "never for a cancelled one"):
// the knight rises again while a Ram the rule gave its axis travels (the rider's own call, BossModule.rest,
// with the data's rest). The boss says no end of it; the pattern is over all the same, and the rule counts
// the giant on no tick after the Rise.
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { STEER_GRID, buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { InputBody, LevelId, Vec } from '../../../src/sim/index';
import { levels } from '../../../src/data/index';
import { FORMATION_GIANTS, GRID_AXES, formationInPlay, formationMeasures, inPattern } from '../../../src/sim/enemies/formation';
import { laneOfMark } from '../../../src/sim/boss/lane';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). PICK (no line of the plan): the least
 * the rule names. A limit of the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const data = buildData();
const SEED = 20261205;
/** The length of a ride from the fight's first tick, in seconds: a length of the test's own, no number of the game. */
const SPAN_S = 60;
/** How far off the giant's row the knight is steered, as a share of the rule's bound to the side: the test's own. */
const OFF_SHARE = 1 / 4;
/** Two directions are one when the sine of the angle between them is under this: a grain of the test's arithmetic. */
const SAME = 1e-9;
/** A lane is told away from the knight when the sine of its angle to the way at him is over this: the test's own. */
const AWAY = 1 / 100;

const unit = (x: number, y: number): Vec => {
  const l = Math.hypot(x, y);
  return l > 0 ? { x: x / l, y: y / l } : { x: 0, y: 0 };
};
const sine = (a: Vec, b: Vec): number => Math.abs(a.x * b.y - a.y * b.x);
const along = (a: Vec, b: Vec): boolean => sine(a, b) < SAME && a.x * b.x + a.y * b.y > 0;

/** The first level of the data whose fight is the giant that takes the grid's axis at its Ram. */
function fightOf(): { id: LevelId; fight: number } {
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => x.cardName === FORMATION_GIANTS.ram);
      if (fight >= 0) return { id: `LA${land.number}.${lv.level}` as LevelId, fight };
    }
  }
  throw new Error(`no fight of the ${FORMATION_GIANTS.ram}`);
}

interface Lane {
  /** The lane's direction as the boss laid it. */
  dir: Vec;
  /** The way from the giant's body to the knight on the tick the lane was first seen. */
  plain: Vec;
}

/** One ride: every lane the giant told, in order. */
function ride(): { reached: boolean; lanes: Lane[] } {
  const level = fightOf();
  const row = data.level(level.id);
  const modules = buildModules();
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, SEED, 'computer', modules);
  const { state, ctx } = sim;
  state.build.weapons = [];
  modules.weapons.rebuild(state, ctx);
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  state.clock.wave = ctx.ticks(row.fights[level.fight]!.atS) - 1;
  const span = ctx.ticks(SPAN_S);
  const cap = 4 * ctx.ticks(data.number('boss_warning_s')) + span;
  const off = OFF_SHARE * formationMeasures().ramSide;
  const seen = new Set<number>();
  const lanes: Lane[] = [];
  let reached = false;
  let fought = 0;
  let row0: number | null = null;
  for (let i = 0; i < cap && fought < span; i++) {
    state.rider.hp = state.rider.maxHp;
    const fight = state.boss;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (reached && body === undefined) break;
    let inputs: InputBody[] = [];
    if (body !== undefined) {
      row0 ??= state.rider.pos.y;
      inputs = [{ type: 'steer', x: 0, y: state.rider.pos.y - row0 < off ? STEER_GRID : 0 }];
    }
    sim.step(inputs);
    if (fight === null || body === undefined) continue;
    reached = true;
    fought += 1;
    for (const h of state.hazards) {
      if (h.owner !== 'boss' || h.ownerId !== body.id || seen.has(h.id)) continue;
      seen.add(h.id);
      const lane = laneOfMark(h);
      if (lane === null) continue;
      lanes.push({ dir: unit(lane.x1 - lane.x0, lane.y1 - lane.y0), plain: unit(state.rider.pos.x - body.pos.x, state.rider.pos.y - body.pos.y) });
    }
  }
  return { reached, lanes };
}

/** What the rule's count read of the giant's ruled Rams over one ride. */
interface Counted {
  reached: boolean;
  /** Rams the boss told on the tick the rule gave an axis. */
  ruled: number;
  /** Of those, the Rams whose end the boss said within the ride. */
  ended: number;
  /** Ticks between such a Ram's tell and its end said on which the rule did not count it. */
  gaps: number;
  /** Ticks of those on which no hazard of the boss's stood for the body: the Ram travelled past its hurt. */
  bare: number;
  /** Ends said after which the rule still counted the Ram on that tick. */
  stale: number;
}

/** One ride: the rule's count of the giant's Rams, tick by tick. */
function counted(): Counted {
  const level = fightOf();
  const row = data.level(level.id);
  const modules = buildModules();
  let saidAt = -1;
  const door = modules.enemies.landRuleEnded!;
  modules.enemies.landRuleEnded = (s, c, b, end) => {
    saidAt = s.clock.tick;
    door.call(modules.enemies, s, c, b, end);
  };
  // Taken off again when the test that rides here has ended (row O3282, the lead's ruling ct112).
  onTestFinished(() => { modules.enemies.landRuleEnded = door; });
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, SEED, 'computer', modules);
  const { state, ctx } = sim;
  state.build.weapons = [];
  modules.weapons.rebuild(state, ctx);
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  state.clock.wave = ctx.ticks(row.fights[level.fight]!.atS) - 1;
  const span = ctx.ticks(SPAN_S);
  const cap = 4 * ctx.ticks(data.number('boss_warning_s')) + span;
  const off = OFF_SHARE * formationMeasures().ramSide;
  const seen = new Set<number>();
  const out: Counted = { reached: false, ruled: 0, ended: 0, gaps: 0, bare: 0, stale: 0 };
  let fought = 0;
  let row0: number | null = null;
  let open = false;
  for (let i = 0; i < cap && fought < span; i++) {
    state.rider.hp = state.rider.maxHp;
    const fight = state.boss;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (out.reached && body === undefined) break;
    let inputs: InputBody[] = [];
    if (body !== undefined) {
      row0 ??= state.rider.pos.y;
      inputs = [{ type: 'steer', x: 0, y: state.rider.pos.y - row0 < off ? STEER_GRID : 0 }];
    }
    const before = saidAt;
    sim.step(inputs);
    if (fight === null || body === undefined) continue;
    out.reached = true;
    fought += 1;
    const note = body.ai['formation'] as { at: number } | undefined;
    for (const h of state.hazards) {
      if (h.owner !== 'boss' || h.ownerId !== body.id || seen.has(h.id)) continue;
      seen.add(h.id);
      if (laneOfMark(h) === null || note === undefined || note.at < 0 || h.tellAt !== note.at) continue;
      out.ruled += 1;
      open = true;
    }
    if (saidAt !== before) {
      if (open) {
        out.ended += 1;
        if (inPattern(state, body) || formationInPlay(state) > 0) out.stale += 1;
      }
      open = false;
    }
    if (open && !inPattern(state, body)) {
      out.gaps += 1;
      if (!state.hazards.some((h) => h.owner === 'boss' && h.ownerId === body.id && h.phase !== 'spent')) out.bare += 1;
    }
  }
  return out;
}

/** What the rule's count held of the giant over one ride in which the knight also swings along the row. */
interface Strays {
  reached: boolean;
  /** Rams the boss told down the rule's axis, by the lane it printed. */
  ruled: number;
  /** Cards of the giant's that are no such Ram: a plain Ram, a card of its own. */
  others: number;
  /** Ticks on which the rule counted the giant with no ruled Ram between its tell and its end said. */
  strays: number;
}

/** A length of the test's own, in seconds: long enough for the giant's own card to come round. */
const LONG_S = 90;
/** The knight turns about along the row every so many seconds: the test's own. */
const SWING_S = 2;

/**
 * One ride: the rule's count against the Rams that run down its axis. The knight is steered off the row as
 * in the other rides and swung along it, so that the giant plays its Ram both turned and plain and its own
 * card between them.
 */
function strays(): Strays {
  const level = fightOf();
  const row = data.level(level.id);
  const modules = buildModules();
  let saidAt = -1;
  const door = modules.enemies.landRuleEnded!;
  modules.enemies.landRuleEnded = (s, c, b, end) => {
    saidAt = s.clock.tick;
    door.call(modules.enemies, s, c, b, end);
  };
  // Taken off again when the test that rides here has ended (row O3282, the lead's ruling ct112).
  onTestFinished(() => { modules.enemies.landRuleEnded = door; });
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, SEED, 'computer', modules);
  const { state, ctx } = sim;
  state.build.weapons = [];
  modules.weapons.rebuild(state, ctx);
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  state.clock.wave = ctx.ticks(row.fights[level.fight]!.atS) - 1;
  const span = ctx.ticks(LONG_S);
  const swing = ctx.ticks(SWING_S);
  const cap = 4 * ctx.ticks(data.number('boss_warning_s')) + span;
  const off = 2 * OFF_SHARE * formationMeasures().ramSide;
  const seen = new Set<number>();
  const out: Strays = { reached: false, ruled: 0, others: 0, strays: 0 };
  let fought = 0;
  let row0: number | null = null;
  let open = false;
  for (let i = 0; i < cap && fought < span; i++) {
    state.rider.hp = state.rider.maxHp;
    const fight = state.boss;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (out.reached && body === undefined) break;
    let inputs: InputBody[] = [];
    if (body !== undefined) {
      row0 ??= state.rider.pos.y;
      inputs = [{ type: 'steer', x: Math.floor(fought / swing) % 2 === 0 ? -STEER_GRID : STEER_GRID, y: state.rider.pos.y - row0 < off ? STEER_GRID : 0 }];
    }
    const before = saidAt;
    sim.step(inputs);
    if (fight === null || body === undefined) continue;
    out.reached = true;
    fought += 1;
    const note = body.ai['formation'] as { at: number; x: number; y: number } | undefined;
    for (const h of state.hazards) {
      if (h.owner !== 'boss' || h.ownerId !== body.id || seen.has(h.id)) continue;
      seen.add(h.id);
      const lane = h.mark?.kind === 'lane' && h.mark.shape.kind === 'box' ? unit(h.mark.shape.hx, h.mark.shape.hy) : null;
      if (lane !== null && note !== undefined && note.at === h.tellAt && along(lane, note)) {
        out.ruled += 1;
        open = true;
      } else out.others += 1;
    }
    if (saidAt !== before) open = false;
    if (!open && (inPattern(state, body) || formationInPlay(state) > 0)) out.strays += 1;
  }
  return out;
}

/** What the rule's count held of a Ram that a Rise again cut short, over one ride. */
interface Risen {
  reached: boolean;
  /** True when a Ram on the rule's axis stood in the rule's count on the tick the knight rose again. */
  cut: boolean;
  /** Ends the boss said of a Ram between the Rise and the giant's next card (R89: "never for a cancelled one"). */
  said: number;
  /** Ticks from the Rise to the giant's next card told. */
  until: number;
  /** Of those, the ticks on which the rule still counted the giant. */
  stale: number;
}

/**
 * One ride: the knight rises again on the first tick a Ram the rule gave its axis can hurt (it travels), as
 * the rider's module says it to the boss (src/sim/rider/index.ts: BossModule.rest with `revive_boss_rest_s`),
 * and the rule's count of the giant is read on every tick from there to the giant's next card.
 */
function risen(): Risen {
  const level = fightOf();
  const row = data.level(level.id);
  const modules = buildModules();
  let saidAt = -1;
  const door = modules.enemies.landRuleEnded!;
  modules.enemies.landRuleEnded = (s, c, b, end) => {
    saidAt = s.clock.tick;
    door.call(modules.enemies, s, c, b, end);
  };
  // Taken off again when the test that rides here has ended (row O3282, the lead's ruling ct112).
  onTestFinished(() => { modules.enemies.landRuleEnded = door; });
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, SEED, 'computer', modules);
  const { state, ctx } = sim;
  state.build.weapons = [];
  modules.weapons.rebuild(state, ctx);
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  state.clock.wave = ctx.ticks(row.fights[level.fight]!.atS) - 1;
  const span = ctx.ticks(SPAN_S);
  const cap = 4 * ctx.ticks(data.number('boss_warning_s')) + span;
  const off = OFF_SHARE * formationMeasures().ramSide;
  const seen = new Set<number>();
  const out: Risen = { reached: false, cut: false, said: 0, until: 0, stale: 0 };
  let fought = 0;
  let row0: number | null = null;
  let ram = -1;
  let rose = false;
  for (let i = 0; i < cap && fought < span; i++) {
    state.rider.hp = state.rider.maxHp;
    const fight = state.boss;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (out.reached && body === undefined) break;
    let inputs: InputBody[] = [];
    if (body !== undefined) {
      row0 ??= state.rider.pos.y;
      inputs = [{ type: 'steer', x: 0, y: state.rider.pos.y - row0 < off ? STEER_GRID : 0 }];
    }
    const before = saidAt;
    sim.step(inputs);
    if (fight === null || body === undefined) continue;
    out.reached = true;
    fought += 1;
    const note = body.ai['formation'] as { at: number } | undefined;
    let told = false;
    for (const h of state.hazards) {
      if (h.owner !== 'boss' || h.ownerId !== body.id || seen.has(h.id)) continue;
      seen.add(h.id);
      told = true;
      if (!rose && laneOfMark(h) !== null && note !== undefined && note.at >= 0 && h.tellAt === note.at) ram = h.id;
    }
    if (rose) {
      // The giant's next card is told: the ride's reading is over.
      if (told) break;
      out.until += 1;
      if (saidAt !== before) out.said += 1;
      if (inPattern(state, body)) out.stale += 1;
      continue;
    }
    if (ram >= 0 && state.hazards.some((h) => h.id === ram && h.phase === 'live')) {
      out.cut = inPattern(state, body);
      modules.boss.rest!(state, ctx, data.number('revive_boss_rest_s'));
      rose = true;
    }
  }
  return out;
}

describe('Geometric Formation, the Giant Dawn Lancer in the real loop', () => {
  it('a Ram cut short by a Rise again is in the rule\'s count on no tick after it, though the boss says no end of it (l.605, "each through the end of its pattern"; ENEMIES-bosses.md l.196; the map\'s row O1627)', () => {
    const r = risen();
    expect(r.reached).toBe(true);
    console.log(`READING a Ram cut short by a Rise again: counted at the Rise ${r.cut}, ${r.said} ends said after it, ${r.until} ticks to the giant's next card, ${r.stale} of them still counted`);
    expect(r.cut).toBe(true);
    expect(r.said).toBe(0);
    expect(r.until).toBeGreaterThan(0);
    expect(r.stale).toBe(0);
  });

  it('a Ram told while the knight stands a little off the giant\'s row runs along a grid axis and not at him (l.605, "Pick the legal axis with least perpendicular distance to the rider")', () => {
    const r = ride();
    expect(r.reached).toBe(true);
    expect(r.lanes.length).toBeGreaterThan(0);
    const onAxis = r.lanes.filter((l) => GRID_AXES.some((a) => along(l.dir, a)));
    const turned = onAxis.filter((l) => sine(l.dir, l.plain) > AWAY);
    console.log(`READING the giant's Ram on the grid: ${r.lanes.length} lanes told, ${onAxis.length} along an axis, ${turned.length} of them away from the way at the knight`);
    expect(turned.length).toBeGreaterThan(0);
    // Every lane is the rule's axis or the plain aim at the knight: no third way.
    for (const l of r.lanes) expect(GRID_AXES.some((a) => along(l.dir, a)) || sine(l.dir, l.plain) <= AWAY).toBe(true);
  });
  it('a Ram the rule gave its axis is in the rule\'s count on every tick from its tell until the boss says its end, and on none after (l.605, "each announced or travelling axis Bolt or Ram, each through the end of its pattern")', () => {
    const c = counted();
    expect(c.reached).toBe(true);
    console.log(`READING the giant's Ram in the rule's count: ${c.ruled} Rams on the rule's axis, ${c.ended} ended by the boss's word, ${c.gaps} ticks between a tell and its end uncounted (${c.bare} of them with no hazard standing), ${c.stale} counted after their end`);
    expect(c.ruled).toBeGreaterThan(0);
    expect(c.ended).toBeGreaterThan(0);
    expect(c.gaps).toBe(0);
    expect(c.stale).toBe(0);
  });
  it('the rule counts the giant on no tick but those of a Ram that runs down its axis: not for a plain Ram, not for a card of the giant\'s own told after an end (l.605, "each announced or travelling axis Bolt or Ram")', () => {
    const s = strays();
    expect(s.reached).toBe(true);
    console.log(`READING the rule's count against the giant's cards: ${s.ruled} Rams down the rule's axis, ${s.others} other cards told, ${s.strays} ticks counted with no such Ram open`);
    expect(s.ruled).toBeGreaterThan(0);
    expect(s.others).toBeGreaterThan(0);
    expect(s.strays).toBe(0);
  });
});
