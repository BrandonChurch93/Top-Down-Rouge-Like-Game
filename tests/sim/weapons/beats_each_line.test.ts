// EVERY LINE OF src/sim/weapons THAT SAYS A BEAT IS HELD BY A TEST OF THE RULES: THE 12 THAT WERE NOT.
// The event: src/sim/contract/events.ts, `weaponFired` (contract 3, W3). The sound's rows: game-plan/SOUND.md.
// WHY (a probe of Dec 10, 2026, 8:40 to 9:20 AM MT, STATED; work/reports/weapons_builder.md): each of the 54
// lines of src/sim/weapons that call `beat` was cut by hand, one at a time, and 111 files of this folder run:
// with 12 of them cut, every test stayed green. frostfire_maelstrom.ts l.78 was the 13th, held since by
// frostfire_maelstrom_shatter_beat.test.ts. A beat no test holds is a sound and an effect that can go silent
// with a green list. The 12, each with a clause here (a clause, a test; the line numbers are of this tree):
//   (A) iron_snares.ts l.117, `end`: SOUND.md l.305, "or when a 13th would be placed";
//   (B) rune_stones.ts l.90, `end`: SOUND.md l.314, "or when a 13th would be thrown";
//   (C) plague_mire.ts l.49, `end`: SOUND.md l.333, "or a 9th pool closes the oldest";
//   (D) iron_snares.ts l.210, `pull`, and l.224, `bite`: SOUND.md l.306, l.307, "Evolved only";
//   (E) thunder_bell.ts l.70 and l.81, `jump`: SOUND.md l.311, to the next foe and back on a lone target;
//   (F) stormward_snares.ts l.97, `jump`: SOUND.md l.311, "With no other foe in reach the jumps return";
//   (G) blight_curse.ts l.110, `jump`: SOUND.md l.329, "The curse jumps to the next nearest unstruck foe";
//   (H) mutation.ts l.322, `fire`: the Steel line's pulse (game-plan/BALANCE-build.md l.138 to l.196);
//   (I) mutation.ts l.603, `fire`: the Blight line's puff;
//   (J) mutation.ts l.617, `fire`: the Blight line's spread, at the fallen body's place.
// WHAT EACH ASKS: the beat on the tick of the thing it names, at that thing's place, as many as the things,
// and none else of its word in the ride. The things are read from the weapon's own record of the slot or from
// the hits; every count is read from the data.
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); no test here reads the view.
// Every loop is a count of ticks or of a list. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { catalogue, proseNumber, settingNumber, settings } from '../../../src/data/index';
import type { Enemy, Fixture, SimEvent, Vec } from '../../../src/sim/contract/index';
import { DEG, LEFT, facingAngle } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId, power } from '../../../src/sim/weapons/mutation';
import { planWord, planWords } from '../../../src/sim/weapons/plan_words';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { checkRows, forward, fusionRow, liftMarks, rideStraight, rowSetting, run, still, weaponFixture } from './helper';
import type { Form, Landed, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

type Fired = Extract<SimEvent, { type: 'weaponFired' }> & { tick: number };
interface Thing { x: number; y: number; n: number }
const place = (p: Vec): Vec => ({ x: p.x, y: p.y });
const PERCENT = 100;
const same = (a: number, b: number): boolean => Math.abs(a - b) <= Number.EPSILON * Math.max(a, b) * PERCENT;

/** Rides `ticks` ticks, `each` before a tick's fire: every beat the weapons said, with the tick it was said on. */
function ride(fx: WeaponFixture, ticks: number, each?: (fx: Fixture) => void, seen: Fired[] = []): Fired[] {
  fx.ctx.takeEvents();
  for (let i = 0; i < ticks; i++) {
    const tick = fx.state.clock.tick;
    run(fx, 1, each);
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired') seen.push({ ...e, tick });
  }
  return seen;
}

/** The hits of a ride that are no status's. */
const blows = (fx: WeaponFixture) => fx.hits.filter((h) => h.kind !== 'status');
const said = (seen: Fired[], weapon: string, beat: string): Fired[] => seen.filter((b) => b.weapon === weapon && b.beat === beat);

/**
 * A ride in which the things of a weapon's own record (`key` of the slot) go only by the cap of them: on every
 * tick, the things of the tick before that are no longer there, each still inside its life (`alive`), against
 * the beats `end` of that tick: one each, in the record's order, at the thing's place, `last` false. Returns
 * how many went.
 */
function capEnds<T extends Thing>(fx: WeaponFixture, id: string, key: string, ticks: number, counted: (t: T) => boolean, alive: (t: T, tick: number) => boolean, each?: (fx: Fixture) => void): number {
  const list = (): T[] => ((fx.slot.own[key] ?? []) as unknown as T[]).map((t) => ({ ...t }));
  let went = 0;
  fx.ctx.takeEvents();
  for (let i = 0; i < ticks; i++) {
    const tick = fx.state.clock.tick;
    const before = list().filter(counted);
    const seen = ride(fx, 1, each);
    const after = list();
    const gone = before.filter((t) => !after.some((a) => a.n === t.n));
    for (const t of gone) expect(alive(t, tick)).toBe(true);
    expect(said(seen, id, 'end').map((b) => ({ x: b.pos.x, y: b.pos.y, last: b.last }))).toEqual(gone.map((t) => ({ x: t.x, y: t.y, last: false })));
    went += gone.length;
  }
  return went;
}

describe('the beat `end` of a thing that goes by the cap of its kind, and not by its life', () => {
  it('(A) iron_snares.ts l.117: with a life laid by hand past the ride, each waiting snare the cap takes says one `end` on that tick, at its place, `last` false; as many as dropped over w_snares_max_alive', () => {
    const ID = 'iron_snares';
    const top = checkRows(ID).filter((r) => r.form === 'base').at(-1)!;
    const most = settingNumber('w_snares_max_alive');
    const count = rowSetting('w_snares_count', top);
    const fx = weaponFixture(ID, top.rank, top.form);
    // A life long enough that only the cap takes a snare away (iron_snares.test.ts l.222).
    fx.state.build.derived.durationMult = most;
    const drops = Math.ceil(most / count) + 1;
    expect(count * drops).toBeGreaterThan(most);
    interface Snare extends Thing { sprungAt: number; until: number }
    const went = capEnds<Snare>(fx, ID, 'snares', drops * fx.ctx.ticks(rowSetting('w_snares_cooldown_s', top)), (s) => s.sprungAt < 0, (s, tick) => tick < s.until, rideStraight);
    expect(went).toBe(count * drops - most);
  });

  it('(B) rune_stones.ts l.90: with a life laid by hand past the ride and Quiver at its cap, each stone in flight the cap takes says one `end` on that tick, at its place of the tick before, `last` false; as many as thrown over w_runestones_max_alive', () => {
    const ID = 'rune_stones';
    const r = checkRows(ID).at(-1)!;
    const most = settingNumber('w_runestones_max_alive');
    const fx = weaponFixture(ID, r.rank, r.form);
    const extra = settingNumber('extra_projectile_cap');
    fx.state.build.derived.extraCount = extra;
    // A life long enough that only the cap takes a stone away.
    fx.state.build.derived.durationMult = most;
    const casts = settingNumber('rank_cap');
    const thrown = (rowSetting('w_runestones_count', r) + extra) * casts;
    expect(thrown).toBeGreaterThan(most);
    interface Stone extends Thing { back: number; until: number }
    const went = capEnds<Stone>(fx, ID, 'stones', casts * fx.ctx.ticks(rowSetting('w_runestones_cooldown_s', r)), (s) => s.back < 0, (s, tick) => tick < s.until);
    expect(went).toBe(thrown - most);
  });

  it('(C) plague_mire.ts l.49: with a life laid by hand past the ride, each pool the cap closes says one `end` on that tick, at its place, `last` false; as many as opened over w_mire_max_pools', () => {
    const ID = 'plague_mire';
    const r = checkRows(ID).at(-1)!;
    const most = settingNumber('w_mire_max_pools');
    const count = rowSetting('w_mire_count', r);
    const fx = weaponFixture(ID, r.rank, r.form);
    // A life long enough that only the cap closes a pool (plague_mire.test.ts l.187).
    fx.state.build.derived.durationMult = most;
    still(fx, settingNumber('aim_densest_grid_L'), 0);
    const casts = Math.ceil(most / count) + 1;
    expect(count * casts).toBeGreaterThan(most);
    interface Pool extends Thing { openAt: number; life: number }
    const went = capEnds<Pool>(fx, ID, 'pools', (casts - 1) * fx.ctx.ticks(rowSetting('w_mire_cooldown_s', r)) + 1, () => true, (p, tick) => tick < p.openAt + p.life);
    expect(went).toBe(count * casts - most);
  });
});

describe('iron_snares.ts l.210 and l.224: the beats `pull` and `bite` of the evolved row (SOUND.md l.306, l.307)', () => {
  const ID = 'iron_snares';
  const rows = checkRows(ID);

  it('(D) the evolved row, a body on a jaw: one `pull` on the tick of the `snap`, at the jaw; w_snares_bites_evolved beats `bite` at the jaw, the first on that tick, each w_snares_bite_gap_s_evolved after the one before, on the ticks of the body\'s hits', () => {
    const r = rows.at(-1)!;
    expect(r.form).toBe('evolved');
    const fx = weaponFixture(ID, r.rank, r.form);
    const a = facingAngle(fx.state) + LEFT * planWords('w_snares_ring_deg_evolved')[0]! * DEG;
    const ring = planWord('w_snares_ring_L_evolved');
    const foe = still(fx, cos(a) * ring, sin(a) * ring);
    const bites = settingNumber('w_snares_bites_evolved');
    const gap = fx.ctx.ticks(settingNumber('w_snares_bite_gap_s_evolved'));
    const seen = ride(fx, fx.ctx.ticks(rowSetting('w_snares_cooldown_s', r)));
    const snaps = said(seen, ID, 'snap');
    expect(snaps.length).toBe(1);
    const at = place(snaps[0]!.pos);
    expect(at).toEqual(place(foe.pos));
    expect(said(seen, ID, 'pull').map((b) => ({ tick: b.tick, pos: b.pos }))).toEqual([{ tick: snaps[0]!.tick, pos: at }]);
    const told = said(seen, ID, 'bite');
    expect(told.map((b) => b.tick)).toEqual(Array.from({ length: bites }, (_, i) => snaps[0]!.tick + i * gap));
    for (const b of told) expect(b.pos).toEqual(at);
    expect(blows(fx).filter((h) => h.enemyId === foe.id).map((h) => h.tick)).toEqual(told.map((b) => b.tick));
  });

  it('(D) the last row of the ranks, a body where the first snare of the line drops: a `snap`, and no `pull` and no `bite`', () => {
    const r = rows.filter((x) => x.form === 'base').at(-1)!;
    const fx = weaponFixture(ID, r.rank, r.form);
    still(fx, -planWord('w_snares_line_first_L') * forward(fx).x, -planWord('w_snares_line_first_L') * forward(fx).y);
    const seen = ride(fx, fx.ctx.ticks(rowSetting('w_snares_cooldown_s', r)));
    expect(said(seen, ID, 'snap').length).toBeGreaterThan(0);
    expect(said(seen, ID, 'pull')).toEqual([]);
    expect(said(seen, ID, 'bite')).toEqual([]);
  });
});

describe('the beat `jump` of a bolt and of a curse (SOUND.md l.311, l.329)', () => {
  /** The beats `jump` of a ride against the hits they are said for: one each, on the hit's tick, at the place of the body hit. */
  function jumpsAre(fx: WeaponFixture, seen: Fired[], id: string, hits: Landed[], at: (h: Landed) => Vec = (h) => place(fx.state.enemies.find((e) => e.id === h.enemyId)!.pos)): void {
    expect(said(seen, id, 'jump').map((b) => ({ tick: b.tick, pos: b.pos }))).toEqual(hits.map((h) => ({ tick: h.tick, pos: at(h) })));
  }
  /** True where an amount is a base, with or without Shock's bonus on it (thunder_bell.test.ts, kindOf). */
  const isOf = (amount: number, base: number): boolean => same(amount, base) || same(amount, base * (1 + settingNumber('status_shock_bonus')));

  const BELL = 'thunder_bell';
  const bell = checkRows(BELL).at(-1)!;
  const reach = settingNumber('aim_reach_nearest_L');
  const chainRange = settingNumber('w_bell_chain_range_L_evolved');
  const QUARTER = 4;
  /** One peal of the Bell's evolved row over two still bodies, the second `apart` from the first: the hits a jump gap after the bolts land. */
  function peal(apart: number): { fx: WeaponFixture; seen: Fired[]; after: Landed[]; bodies: Enemy[] } {
    const fx = weaponFixture(BELL, bell.rank, bell.form);
    const way = forward(fx);
    const bodies = [still(fx, (way.x * reach) / QUARTER, (way.y * reach) / QUARTER), still(fx, way.x * (reach / QUARTER + apart), way.y * (reach / QUARTER + apart))];
    const seen = ride(fx, fx.ctx.ticks(rowSetting('w_bell_cooldown_s', bell)));
    const lands = said(seen, BELL, 'land');
    expect(lands.length).toBe(1);
    const jumpAt = lands[0]!.tick + fx.ctx.ticks(proseNumber('bell_chain_jump_gap_s'));
    return { fx, seen, bodies, after: blows(fx).filter((h) => h.tick === jumpAt) };
  }

  it('(E) thunder_bell.ts l.70: two bodies inside the chain\'s range of each other: every hit a jump gap after the bolts land is on the body its bolt did not strike, with one `jump` on its tick at that body', () => {
    const { fx, seen, after, bodies } = peal(chainRange / 2);
    expect(after.length).toBe(rowSetting('w_bell_count', bell));
    // Each bolt's jump goes to the other body: both bodies take jumps.
    expect([...new Set(after.map((h) => h.enemyId))].sort()).toEqual(bodies.map((b) => b.id).sort());
    for (const h of after) expect(isOf(h.amount, rowSetting('w_bell_damage', bell) * settingNumber('w_bell_chain_share_evolved'))).toBe(true);
    jumpsAre(fx, seen, BELL, after);
  });

  it('(E) thunder_bell.ts l.81: the second body past the chain\'s range: every hit a jump gap after the bolts land is a return to the bolt\'s own body, with one `jump` on its tick at that body', () => {
    const { fx, seen, after } = peal(chainRange + chainRange / 2);
    expect(after.length).toBe(rowSetting('w_bell_count', bell));
    for (const h of after) expect(isOf(h.amount, rowSetting('w_bell_damage', bell) * settingNumber('w_bell_lone_return_total_share'))).toBe(true);
    jumpsAre(fx, seen, BELL, after);
  });

  it('(F) stormward_snares.ts l.97: a lone body behind the knight, riding with him: every return of a bolt says one `jump` on its tick at the body, and no other `jump` is said', () => {
    const ID = 'stormward_snares';
    const r = fusionRow(ID);
    type Stat = 'bolt_damage' | 'cooldown_s' | 'count' | 'jumps' | 'jump_share' | 'lone_return_total_share';
    const own = (stat: Stat) => settingNumber(`f_stormward_${stat}`);
    const fx = weaponFixture(ID, r.rank, r.form);
    const speed = fx.state.build.derived.mountSpeed;
    const back = planWord('w_snares_line_first_L') + own('count') * planWord('w_snares_line_gap_L') + speed * own('cooldown_s');
    const lone = still(fx, -back * forward(fx).x, -back * forward(fx).y);
    // Every body rides with the knight (helper.ts, rideStraight): the body's place of each tick, as the fire of that tick finds it.
    const stood = new Map<number, Vec>();
    const seen = ride(fx, fx.ctx.ticks(own('cooldown_s')) * settingNumber('rank_cap'), (f) => {
      rideStraight(f);
      liftMarks(f);
      stood.set(f.state.clock.tick, place(lone.pos));
    });
    // A return's amount (stormward_snares.test.ts l.66): the bolt's hit, the lone share of it over the jumps.
    const returns = blows(fx).filter((h) => same(h.amount, (own('bolt_damage') * own('lone_return_total_share')) / own('jumps')));
    expect(returns.length).toBeGreaterThan(0);
    // No jump to another body in this ride: none stands there.
    expect(blows(fx).some((h) => same(h.amount, own('bolt_damage') * own('jump_share')))).toBe(false);
    jumpsAre(fx, seen, ID, returns, (h) => stood.get(h.tick)!);
  });

  const CURSE = 'blight_curse';
  for (const r of [checkRows(CURSE)[0]!, checkRows(CURSE).at(-1)!]) {
    it(`(G) blight_curse.ts l.110, ${r.label}: a row of bodies a half of the jump's range apart: of the first cast every strike after its first says one \`jump\` on its tick at the body struck, the first none`, () => {
      const fx = weaponFixture(CURSE, r.rank, r.form);
      const jumps = rowSetting('w_curse_jumps', r);
      const way = forward(fx);
      const step = settingNumber('w_curse_jump_range_L') / 2;
      const bodies: Enemy[] = [];
      for (let i = 0; i <= jumps; i++) bodies.push(still(fx, way.x * (reach / QUARTER + i * step), way.y * (reach / QUARTER + i * step)));
      const seen: Fired[] = [];
      // Until the second cast starts, and no longer than two cooldowns: the first cast's whole chain.
      const bound = (1 + 1) * fx.ctx.ticks(rowSetting('w_curse_cooldown_s', r));
      for (let i = 0; i < bound && said(seen, CURSE, 'fire').length <= 1; i++) ride(fx, 1, undefined, seen);
      const [, second] = said(seen, CURSE, 'fire');
      expect(second).toBeDefined();
      const chain = blows(fx).filter((h) => h.tick < second!.tick);
      expect(chain.map((h) => h.enemyId)).toEqual(bodies.map((b) => b.id));
      jumpsAre(fx, seen.filter((b) => b.tick < second!.tick), CURSE, chain.slice(1));
    });
  }
});

describe('mutation.ts: the beat `fire` of a line\'s effect that answers a hit on the rider or a body\'s death (contract 3, W3)', () => {
  const cap = settingNumber('rank_cap');
  const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
  const weaponOfLine = (name: string) => pool.find((id) => factsOf(id)!.element.toLowerCase() === name)!;
  /** The stages by their order (mutation.test.ts, AT): 1 carried at rank 1, 2 at the middle rank, 3 evolved. */
  const AT: [number, Form][] = [[1, 'base'], [Math.ceil(cap / 2), 'base'], [cap, 'evolved']];
  const tuple = (name: string): number[] => (settings as Record<string, { value: unknown }>)[name]!.value as number[];

  /** A run that carries the line's weapon at the rank and form of a stage, the line shown (mutation.test.ts, `line`). */
  function line(name: string, stage: number): WeaponFixture {
    const [rank, form] = AT[stage - 1]!;
    const fx = weaponFixture(weaponOfLine(name), rank, form);
    weapons.rebuild(fx.state, fx.ctx);
    fx.state.build.derived.critChancePct = 0;
    expect(Object.entries(fx.state.build.mutation).map(([k, v]) => [k.toLowerCase(), v])).toEqual([[name, stage]]);
    return fx;
  }

  /** The beats of a line in a ride: every one `fire`; their ticks and places. */
  function ofLine(seen: Fired[], name: string): { tick: number; pos: Vec }[] {
    const own = seen.filter((b) => b.weapon === mutationId(name));
    for (const b of own) expect(b.beat).toBe('fire');
    return own.map((b) => ({ tick: b.tick, pos: b.pos }));
  }

  /**
   * A line's effect that answers a hit on the rider, no body on the field: none on a tick with no hit taken; one
   * `fire` at the knight on the tick of a hit taken; none on a hit inside the cooldown; one on a hit after it.
   */
  function answers(name: string, stage: number, cooldownS: number): void {
    const fx = line(name, stage);
    const at = place(fx.state.rider.pos);
    const seen = ride(fx, 1);
    expect(ofLine(seen, name)).toEqual([]);
    const first = fx.state.clock.tick;
    fx.state.stats.hitsTaken += 1;
    ride(fx, 1, undefined, seen);
    expect(ofLine(seen, name)).toEqual([{ tick: first, pos: at }]);
    fx.state.stats.hitsTaken += 1;
    ride(fx, 1, undefined, seen);
    expect(ofLine(seen, name).length).toBe(1);
    ride(fx, fx.ctx.ticks(cooldownS), undefined, seen);
    expect(ofLine(seen, name).length).toBe(1);
    const second = fx.state.clock.tick;
    fx.state.stats.hitsTaken += 1;
    ride(fx, 1, undefined, seen);
    expect(ofLine(seen, name)).toEqual([{ tick: first, pos: at }, { tick: second, pos: at }]);
  }

  it('(H) mutation.ts l.322, the Steel line at its last stage: the pulse says one `fire` under mutation_steel at the knight on the tick of a hit taken, none inside its cooldown, one after it', () => {
    answers('steel', AT.length, tuple('mutation_steel_ironclad').at(-1)!);
  });

  it('(I) mutation.ts l.603, the Blight line at its second stage: the puff says one `fire` under mutation_blight at the knight on the tick of a hit taken, none inside its cooldown, one after it', () => {
    answers('blight', 1 + 1, tuple('mutation_blight_plague_hide')[0]!);
  });

  it('(J) mutation.ts l.617, the Blight line at its last stage: the death of a Rotted body in the range says one `fire` under mutation_blight on the tick it dies, at the place it fell; none before', () => {
    const [range, spread] = tuple('mutation_blight_blightborn');
    const name = 'blight';
    /** The longest a scene waits for the line's own weapon to land a hit: the plan's ledger window (mutation.test.ts, waitTicks). */
    const wait = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('mutation_damage_window_s'));
    const until = (fx: WeaponFixture, seen: Fired[], done: () => boolean): boolean => {
      for (let t = wait(fx); t > 0 && !done(); t--) ride(fx, 1, undefined, seen);
      return done();
    };
    // How far from the knight a still body stands in the path of the line's own weapon (mutation.test.ts, struckWithin).
    const ROW = 12;
    const probe = line(name, AT.length);
    const within = range! * power(probe.state).G;
    for (let i = 1; i <= ROW; i++) still(probe, 0, (-within * i) / ROW);
    const ownHit = () => probe.hits.find((h) => h.weapon !== mutationId(name));
    expect(until(probe, [], () => ownHit() !== undefined)).toBe(true);
    const struck = probe.state.enemies.find((e) => e.id === ownHit()!.enemyId)!;
    const out = Math.hypot(struck.pos.x - probe.state.rider.pos.x, struck.pos.y - probe.state.rider.pos.y);

    const fx = line(name, AT.length);
    const doomed = still(fx, 0, -out);
    still(fx, 0, -out - (spread! * power(fx.state).G) / 2);
    const fell = place(doomed.pos);
    const seen: Fired[] = [];
    // Rotted first by a hit of the weapon, then so weak that its next hit ends it (mutation.test.ts, spreadScene).
    expect(until(fx, seen, () => fx.hits.some((h) => h.enemyId === doomed.id))).toBe(true);
    expect(ofLine(seen, name)).toEqual([]);
    doomed.hp = Number.MIN_VALUE;
    let died = -1;
    expect(until(fx, seen, () => {
      if (doomed.gone && died < 0) died = fx.state.clock.tick - 1;
      return doomed.gone;
    })).toBe(true);
    expect(ofLine(seen, name)).toEqual([{ tick: died, pos: fell }]);
  });
});
