// The contract's own parts: the state at tick 0, the fixture, the hash's rule, the context, the data reader,
// the stubs. Every number of the game is read from the data.
import { describe, expect, it } from 'vitest';
import { DATA_SET_HASH, eliteTimesS, levels, quarterBonusMarksS, settingNumber, views } from '../../../src/data/index';
import {
  CAP_ROW_NAMES, EVENT_TYPES, MODEL_WAY_STREAM, MODULE_NAMES, PLAN_DRAWS, REPLAY_FORMAT, RULE_STREAMS, STREAM_NAMES, SimCtx, addEnemy, buildData, capRowOf,
  OPTION_NAMES, enemyById, firstRideStart, gateClosed, hashState, levelId, makeFixture, makeState, optionOn, parseLevelId, quarterMarksS, setOptions, setViewBase, stubModules, viewOf,
  ZOOM_NONE,
} from '../../../src/sim/contract/index';
import type { Enemy, InputEvent, RuleStream } from '../../../src/sim/contract/index';
import { buildModules } from '../../../src/sim/index';
import { atViewOfOne } from './field-zoom-data';
import { readLimit } from '../integration/limits';

readLimit();

const body = (): Omit<Enemy, 'id'> => ({
  body: 'a', role: '', hpClass: '', form: 'regular', owner: 'enemies', pos: { x: 0, y: 0 }, prev: { x: 0, y: 0 }, vel: { x: 0, y: 0 },
  radius: 0, hurtRadius: 0, hp: 1, maxHp: 1, spawnTick: 0, onScreenTick: -1, targetable: true, contact: false, contactClass: 'Graze',
  slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
});

describe('a level id (ruling O1)', () => {
  it('is the land, a full stop and the level, and level ten is not level one', () => {
    const first = levels[0]!;
    for (const level of first.levels) {
      const id = levelId({ land: first.number, level: level.level });
      expect(parseLevelId(id)).toEqual({ land: first.number, level: level.level });
    }
    const ids = first.levels.map((l) => levelId({ land: first.number, level: l.level }));
    expect(new Set(ids).size).toBe(first.levels.length);
    expect(() => parseLevelId('LA1')).toThrow();
    expect(() => parseLevelId('1.1')).toThrow();
  });
});

describe('the data reader', () => {
  const data = buildData();
  it('carries the hash of the data set and the step rate', () => {
    expect(data.hash).toBe(DATA_SET_HASH);
    expect(data.stepHz).toBe(settingNumber('sim_step_hz'));
  });
  it('gives the first level its fights, elite times and quarter marks from the plan', () => {
    const start = firstRideStart(data);
    const level = data.level(start.level);
    const row = levels[0]!.levels[0]!;
    expect(level.fights.map((f) => f.atS)).toEqual(row.fights.map((f) => f.at_s));
    expect(level.fights.map((f) => f.last)).toEqual(row.fights.map((_, i) => i === row.fights.length - 1));
    expect(level.eliteTimesS).toEqual(row.columns!['Elites']!.value);
    expect(level.eliteTimesS).toEqual(eliteTimesS(row.level));
    expect(level.lengthS).toBe(settingNumber('level_length_s'));
    // A quarter, a half and three quarters of the level's length, as the setting's own words say.
    expect(level.quarterMarksS).toEqual([level.lengthS / 4, level.lengthS / 2, (level.lengthS * 3) / 4]);
    expect(level.fights[level.fights.length - 1]!.atS).toBe(level.lengthS);
  });
  it('gives every level of every land the elite times of its row of elite_times_s and its length (contract 3A), and a card that writes its own clocks agrees', () => {
    const all = levels.flatMap((land) => land.levels.map((row) => ({ land, row })));
    expect(all.length).toBe(levels.length * levels[0]!.levels.length);
    let written = 0;
    for (const { land, row } of all) {
      const id = levelId({ land: land.number, level: row.level });
      const table = views.eliteTimes.rows.filter((r) => r.levels.includes(row.level));
      expect(table.length, id).toBe(1);
      const times = data.level(id).eliteTimesS;
      expect(times, id).toEqual(table[0]!.times_s);
      expect(times.length, id).toBeGreaterThan(0);
      // The level's length: its last fight stands at its end, and no elite comes at or past it.
      const level = data.level(id);
      const lord = row.fights.some((f) => f.lord === true);
      expect(level.lengthS, id).toBe(settingNumber(lord ? 'lord_level_length_s' : 'level_length_s'));
      expect(level.fights[level.fights.length - 1]!.atS, id).toBe(level.lengthS);
      expect(times.every((s) => s < level.lengthS), id).toBe(true);
      expect(level.quarterMarksS, id).toEqual(quarterBonusMarksS(level.lengthS));
      const cell = row.columns?.['Elites']?.value;
      if (Array.isArray(cell)) {
        written += 1;
        expect(cell, id).toEqual(times);
      }
    }
    // The first level's own card writes its clocks: the run of LA1.1 reads the same numbers as before.
    expect(Array.isArray(levels[0]!.levels[0]!.columns?.['Elites']?.value)).toBe(true);
    expect(written).toBeGreaterThan(0);
  });
  it('gives the lord level its own marks', () => {
    const land = levels[0]!;
    const lord = data.level(levelId({ land: land.number, level: land.levels[land.levels.length - 1]!.level }));
    expect(quarterMarksS(lord.lengthS)).toEqual([lord.lengthS / 4, lord.lengthS / 2, (lord.lengthS * 3) / 4]);
  });
  it('gives each cap row its two settings', () => {
    for (const name of CAP_ROW_NAMES) {
      expect(capRowOf(name)).toEqual({ name, ordinary: settingNumber(`cap_${name}`), event: settingNumber(`cap_event_${name}`) });
    }
  });
  it('reads a switch written as a word', () => {
    expect(typeof data.on('pause_on_focus_loss')).toBe('boolean');
    expect(typeof data.on('cap_toughness_convert')).toBe('boolean');
  });
  it('refuses a level the data does not hold', () => {
    expect(() => data.level(levelId({ land: levels.length + 1, level: 1 }))).toThrow(/no level/);
  });
  it('the camera at a ring: the view starts at the data\'s start value on the window, and the top HUD strip of the start stands in its base', () => {
    const plain = makeFixture().state.view;
    // The window at 1.00x is the base; the rectangle shown is its sides times the field's start value.
    const start = settingNumber('field_zoom_start');
    const v = { w: plain.base.w, h: plain.base.h };
    expect(plain).toEqual({ x: 0, y: 0, w: v.w * start, h: v.h * start, zoom: start, base: { w: v.w, h: v.h, hudTop: 0 } });
    // A share of the height (the plan's windows each give one): here what the zoom's cap stands over 1.00x.
    const share = settingNumber('boss_camera_max_zoom_out') - ZOOM_NONE;
    expect(share).toBeGreaterThan(0);
    const withHud = viewOf(v.w / v.h, undefined, share);
    expect(withHud.hudTop).toBe(share * withHud.h);
    expect(viewOf(v.w / v.h)).toEqual({ w: v.w, h: v.h });
    expect('hudTop' in viewOf(v.w / v.h)).toBe(false);
    const held = makeFixture({ start: { view: withHud } }).state.view;
    expect(held.base).toEqual({ w: withHud.w, h: withHud.h, hudTop: share * withHud.h });
    expect(held.zoom).toBe(start);
    expect([held.w, held.h]).toEqual([withHud.w * start, withHud.h * start]);
  });

  it('the camera at a ring: the loop\'s write of a window sets the base, and w and h as the base\'s times the zoom that stands', () => {
    const { state } = makeFixture();
    const { w, h } = state.view;
    const zoom = settingNumber('boss_camera_max_zoom_out');
    state.view.zoom = zoom;
    setViewBase(state, h, w, h - w + h);
    expect(state.view.base).toEqual({ w: h, h: w, hudTop: h - w + h });
    expect([state.view.w, state.view.h]).toEqual([h * zoom, w * zoom]);
    expect(state.view.zoom).toBe(zoom);
  });

  it('the hash, rule 6: a camera at rest is hashed as if its zoom and its base were not there; one that moved is hashed whole', () => {
    // Rest is the window itself (ZOOM_NONE), whatever the data's start value: the bed is laid at a view of 1
    // by name. A closer start is hashed from tick 0 (tests/sim/contract/field-zoom.test.ts).
    const { state } = makeFixture({ data: atViewOfOne() });
    expect(state.view.zoom).toBe(ZOOM_NONE);
    const rest = hashState(state);
    const before = structuredClone(state) as unknown as { view: Record<string, unknown> };
    delete before.view['zoom'];
    delete before.view['base'];
    expect(hashState(before as unknown as typeof state)).toBe(rest);
    const zoomed = structuredClone(state);
    zoomed.view.zoom = settingNumber('boss_camera_max_zoom_out');
    const stripped = structuredClone(state);
    stripped.view.base.hudTop = settingNumber('boss_camera_max_zoom_out');
    const other = structuredClone(state);
    other.view.base.w = state.view.base.h + state.view.base.w;
    const hashes = [rest, hashState(zoomed), hashState(stripped), hashState(other)];
    expect(new Set(hashes).size).toBe(hashes.length);
    // A zoom that came back to 1.00x on the window hashes as rest again.
    zoomed.view.zoom = ZOOM_NONE;
    expect(hashState(zoomed)).toBe(rest);
  });

  it('the player\'s options: a start that gives none holds none, and each reads as the data\'s default', () => {
    const { state, ctx } = makeFixture();
    expect(state.options).toEqual({});
    expect(state.meta.start.options).toBeUndefined();
    expect(optionOn(state, ctx.data, 'quickChests')).toBe(ctx.data.on('quick_chests'));
    // The data's Reduce motion is the device's own (`auto`), which the rules cannot read: not on (the PICK of optionOn).
    expect(() => ctx.data.on('reduce_motion')).toThrow(/neither on nor off/);
    expect(optionOn(state, ctx.data, 'reduceMotion')).toBe(false);
  });

  it('the player\'s options: what the start gives stands over the data\'s default, each option by itself, and a change sets the keys it holds', () => {
    for (const name of OPTION_NAMES) {
      const plain = makeFixture();
      const standing = optionOn(plain.state, plain.ctx.data, name);
      const { state, ctx } = makeFixture({ start: { options: { [name]: !standing } } });
      expect(state.options).toEqual({ [name]: !standing });
      expect(optionOn(state, ctx.data, name)).toBe(!standing);
      for (const other of OPTION_NAMES) if (other !== name) expect(optionOn(state, ctx.data, other)).toBe(optionOn(plain.state, plain.ctx.data, other));
      // A change of another option leaves this one; a change of this one sets it; a change with no key changes nothing.
      for (const other of OPTION_NAMES) if (other !== name) setOptions(state, { [other]: true });
      expect(optionOn(state, ctx.data, name)).toBe(!standing);
      setOptions(state, { [name]: standing });
      expect(optionOn(state, ctx.data, name)).toBe(standing);
      const held = structuredClone(state.options);
      setOptions(state, {});
      expect(state.options).toEqual(held);
    }
  });

  it('the hash, rule 7: options with no key are hashed as if not there; an option given is hashed, on or off', () => {
    const { state } = makeFixture();
    const none = hashState(state);
    const before = structuredClone(state) as unknown as Record<string, unknown>;
    delete before['options'];
    expect(hashState(before as unknown as typeof state)).toBe(none);
    const hashes = [none];
    for (const name of OPTION_NAMES) {
      for (const value of [true, false]) {
        const given = structuredClone(state);
        setOptions(given, { [name]: value });
        hashes.push(hashState(given));
      }
    }
    expect(new Set(hashes).size).toBe(hashes.length);
  });

  it('a view holds view_area_L2 at any aspect', () => {
    for (const aspect of [1, 2, 0.5]) {
      const v = viewOf(aspect);
      expect(v.w * v.h).toBeCloseTo(settingNumber('view_area_L2'), 9);
      expect(v.w / v.h).toBeCloseTo(aspect, 9);
    }
  });
});

describe('the state at tick 0', () => {
  it('starts as the plan says: facing right, full health, the charges of a new save, the modelWay switch off', () => {
    const { state } = makeFixture();
    expect(state.clock).toEqual({ tick: 0, wave: 0, held: 'none', minute: 0, sinceCheckpoint: 0 });
    expect(state.rider.facing).toBe(1);
    expect(state.rider.hp).toBe(settingNumber('knight_health'));
    expect(state.charges).toEqual({
      reroll: settingNumber('starting_rerolls'), banish: settingNumber('starting_banishes'), hold: settingNumber('starting_holds'), redraw: 0,
    });
    expect(state.rider.reviveLeft).toBe(0);
    expect(state.meta.start.modelWay).toBe(false);
    expect(state.meta.dataHash).toBe(DATA_SET_HASH);
    expect(state.xp.level).toBe(1);
    expect(state.build.derived.mountSpeed).toBe(settingNumber('knight_ride_speed_L_s'));
    expect(state.build.derived.maxHp).toBe(settingNumber('knight_health'));
    expect(state.build.derived.regenPerS).toBe(settingNumber('knight_regen_per_s'));
    expect(state.build.derived.pickupRadius).toBe(settingNumber('pickup_reach_L'));
    expect(state.build.derived.critChancePct).toBe(settingNumber('crit_base_chance'));
    expect(gateClosed(state)).toBe(false);
  });
  it('reads the three single purchases', () => {
    const { state } = makeFixture({ start: { purchases: { extraReroll: true, chestRedraw: true, revive: true } } });
    expect(state.charges.reroll).toBe(settingNumber('starting_rerolls') + settingNumber('extra_reroll_charges'));
    expect(state.charges.redraw).toBe(settingNumber('chest_redraw_charges'));
    expect(state.rider.reviveLeft).toBe(settingNumber('revive_charges'));
  });
  it('is the same every time, and holds no part of the start by reference', () => {
    const start = firstRideStart();
    const a = makeState(start, 7, capRowOf('phone'));
    const b = makeState(start, 7, capRowOf('phone'));
    expect(a).toEqual(b);
    expect(hashState(a)).toBe(hashState(b));
    start.loadout.starter = 'other';
    expect(a.meta.start.loadout.starter).not.toBe('other');
  });
  it('refuses a seed that is no whole number and a level that is none', () => {
    expect(() => makeState(firstRideStart(), 0.5, capRowOf('phone'))).toThrow();
    expect(() => makeState({ ...firstRideStart(), level: 'LA0.0' }, 1, capRowOf('phone'))).toThrow();
  });
});

describe('the state hash', () => {
  it('is 16 hexadecimal digits and moves with any part of the state but log', () => {
    const { state } = makeFixture();
    const h = hashState(state);
    expect(h).toMatch(/^[0-9a-f]{16}$/);
    state.log.checkpoints.push({ gateTick: 0, tick: 0, why: 'rideStart', hash: h });
    expect(hashState(state)).toBe(h);
    state.rider.pos.x += 1;
    const moved = hashState(state);
    expect(moved).not.toBe(h);
    state.rider.pos.x -= 1;
    expect(hashState(state)).toBe(h);
    state.clock.tick += 1;
    expect(hashState(state)).not.toBe(h);
  });
  it('differs by seed, by cap row and by the modelWay switch', () => {
    const base = hashState(makeFixture().state);
    expect(hashState(makeFixture({ seed: 2 }).state)).not.toBe(base);
    expect(hashState(makeFixture({ capRow: 'phone' }).state)).not.toBe(base);
    expect(hashState(makeFixture({ start: { modelWay: true } }).state)).not.toBe(base);
  });
  it('hashes a list of things with ids in id order, and any other list as it stands', () => {
    const a = makeFixture().state;
    const b = makeFixture().state;
    for (const s of [a, b]) for (let i = 0; i < 3; i++) addEnemy(s, body());
    b.enemies.reverse();
    expect(hashState(a)).toBe(hashState(b));
    a.fightsDone = [0, 1];
    b.fightsDone = [1, 0];
    expect(hashState(a)).not.toBe(hashState(b));
  });
  it('does not read the order keys were written in, and throws on a number that is none', () => {
    const a = makeFixture().state;
    const b = makeFixture().state;
    a.build.derived.more = { p: 1, q: 2 };
    b.build.derived.more = { q: 2, p: 1 };
    expect(hashState(a)).toBe(hashState(b));
    a.rider.hp = Number.NaN;
    expect(() => hashState(a)).toThrow(/rider\.hp/);
  });
  it('tells a small fraction apart', () => {
    const a = makeFixture().state;
    const b = makeFixture().state;
    a.rider.pos.x = 0.1 + 0.2;
    b.rider.pos.x = 0.3;
    expect(hashState(a)).not.toBe(hashState(b));
  });
});

describe('the context', () => {
  it('stamps an event with the world tick', () => {
    const { state, ctx } = makeFixture();
    state.clock.tick = 5;
    ctx.emit({ type: 'revived' });
    expect(ctx.takeEvents()).toEqual([{ type: 'revived', tick: 5 }]);
    expect(ctx.events).toEqual([]);
  });
  it('counts ticks by LR86', () => {
    const { ctx } = makeFixture();
    const s = settingNumber('card_input_delay_s');
    expect(ctx.ticks(s)).toBe(Math.ceil(Math.round(s * 1000) * settingNumber('sim_step_hz') / 1000));
  });
  it('a draw added to one stream of the rules moves no other', () => {
    for (const name of RULE_STREAMS) {
      const quiet = makeFixture().ctx;
      const busy = makeFixture().ctx;
      const expected = Array.from({ length: 8 }, () => quiet.stream(name).uint32());
      const got: number[] = [];
      for (let i = 0; i < 8; i++) {
        for (const other of RULE_STREAMS) if (other !== name) busy.stream(other).next();
        got.push(busy.stream(name).uint32());
      }
      expect(got, name).toEqual(expected);
    }
  });
  it('refuses the drawing stream and a name that is none', () => {
    const { ctx } = makeFixture();
    expect(() => ctx.stream('draw.fx' as RuleStream)).toThrow(/no stream of the rules/);
    expect(() => ctx.stream('levelUp' as RuleStream)).toThrow(/no stream of the rules/);
  });
  it("a plan draw is stored with its index and, asked again, draws nothing new (exact-rules H3)", () => {
    const { state, ctx } = makeFixture();
    let made = 0;
    const make = (kind: (typeof PLAN_DRAWS)[number], object: number, op: number) =>
      ctx.draw(kind, object, op, (s) => {
        made++;
        return [s.uint32(), s.uint32()];
      });
    const first = make('levelUp', 1, 0);
    expect(make('levelUp', 1, 0)).toEqual(first);
    expect(made).toBe(1);
    expect(state.draws.levelUp).toEqual([{ object: 1, op: 0, outcome: first }]);
    // Another index, another object and another kind are other draws.
    expect(make('levelUp', 1, 1)).not.toEqual(first);
    expect(make('levelUp', 2, 0)).not.toEqual(first);
    expect(make('redraw', 1, 0)).not.toEqual(first);
    expect(made).toBe(4);
    // A draw does not depend on what was drawn before it: a new run that asks only for the last gives the same.
    const other = makeFixture().ctx;
    expect(other.draw('redraw', 1, 0, (s) => [s.uint32(), s.uint32()])).toEqual(make('redraw', 1, 0));
    // And no kept stream moved.
    ctx.syncStreams();
    expect(Object.values(state.rng).every((n) => n === 0)).toBe(true);
  });
  it('a context made on a state under way goes on where its streams stood', () => {
    const { state, ctx, data, modules } = makeFixture();
    const name = RULE_STREAMS[0];
    ctx.stream(name).next();
    ctx.stream(name).next();
    ctx.syncStreams();
    const next = ctx.stream(name).uint32();
    expect(new SimCtx(state, data, modules).stream(name).uint32()).toBe(next);
  });
});

describe('the stubs and the registry', () => {
  it('the registry holds every module, and src/sim/index.ts builds it', () => {
    expect(Object.keys(stubModules()).sort()).toEqual([...MODULE_NAMES].sort());
    expect(Object.keys(buildModules()).sort()).toEqual([...MODULE_NAMES].sort());
  });
  it('every stub function runs and leaves a state that hashes', () => {
    const { state, ctx, modules } = makeFixture();
    const steer: InputEvent & { type: 'steer' } = { type: 'steer', x: 1, y: 0, tick: 0 };
    modules.rider.steer(state, ctx, steer);
    expect(state.rider.steer).toEqual({ x: 1, y: 0 });
    modules.rider.move(state, ctx);
    modules.rider.takeHits(state, ctx);
    modules.rider.regen(state, ctx);
    modules.rider.death(state, ctx);
    modules.rider.rewardsClosed(state, ctx);
    expect(modules.rider.hurt(state, ctx, { class: 'Hit', raw: 1, attack: 'contact', from: -1, contact: true })).toEqual({ landed: false, taken: 0, waived: false });
    expect(modules.rider.heal(state, ctx, 1, 'food')).toBe(0);
    const e = modules.enemies.spawn(state, ctx, { body: 'a', form: 'regular', pos: { x: 1, y: 1 }, hpMult: 1, hp: null, slot: -1 });
    expect(enemyById(state, e.id)).toBe(e);
    expect(modules.enemies.damage(state, ctx, { enemyId: e.id, amount: 1, weapon: 'w', crit: false })).toEqual({ dealt: 0, killed: false });
    modules.enemies.kill(state, ctx, e.id, null);
    modules.enemies.cleanUp(state, ctx);
    expect(state.enemies).toEqual([]);
    const chest = modules.chests.drop(state, ctx, { x: 0, y: 0 }, 'elite');
    state.field.touchedChests.push(chest.id);
    modules.chests.open(state, ctx, chest.id);
    expect(state.field.touchedChests).toEqual([]);
    expect(chest.opened).toBe(true);
    state.xp.handQueue.push({ level: 2, cost: 1 });
    modules.cards.openHand(state, ctx);
    expect(state.xp.handQueue).toEqual([]);
    modules.field.collect(state, ctx);
    modules.field.cleanUp(state, ctx);
    modules.weapons.fire(state, ctx);
    modules.director.spawn(state, ctx);
    modules.boss.move(state, ctx);
    expect(modules.weapons.readyRecipes(state, ctx)).toEqual([]);
    expect(modules.cards.legalRanks(state, ctx)).toEqual([]);
    expect(modules.chests.payUnopened(state, ctx)).toBe(0);
    expect(hashState(state)).toMatch(/^[0-9a-f]{16}$/);
  });
  it('with stubs a run reaches an end: the last warning marks Clear and the fly-in lasts victory_settle_s', () => {
    const { state, ctx, modules, data } = makeFixture();
    const fights = data.level(state.meta.start.level).fights;
    state.due.bossWarning = fights.length - 1;
    modules.boss.warning(state, ctx);
    expect(state.due.bossWarning).toBeNull();
    expect(state.clock.held).toBe('cleared');
    modules.field.beginClear(state, ctx);
    expect(state.run.phase).toBe('settling');
    expect(state.run.settleUntil).toBe(ctx.ticks(settingNumber('victory_settle_s')));
    state.clock.tick = state.run.settleUntil;
    modules.field.settle(state, ctx);
    expect(state.run.phase).toBe('victory');
    expect(state.run.end?.route).toBe('clear');
    expect(gateClosed(state)).toBe(true);
    expect(ctx.asks).toEqual(['bossWarning', 'bossDeath']);
  });
});

describe('the lists of the contract', () => {
  it('names the four draws of the plan, the streams of the rules and the drawing stream, each once', () => {
    expect(STREAM_NAMES.length).toBe(PLAN_DRAWS.length + RULE_STREAMS.length + 1);
    expect(new Set(STREAM_NAMES).size).toBe(STREAM_NAMES.length);
    expect(STREAM_NAMES).toContain('draw.fx');
    expect(RULE_STREAMS).toContain(MODEL_WAY_STREAM);
  });
  it('names each event once and holds a replay format', () => {
    expect(new Set(EVENT_TYPES).size).toBe(EVENT_TYPES.length);
    expect(Number.isInteger(REPLAY_FORMAT)).toBe(true);
  });
});
