// A STRIKE OF A BODY ON ANOTHER BODY IS TOLD AS A HIT (contract 3, H13: src/sim/contract/events.ts l.75 to
// l.78, "a hit no weapon of the rider dealt (the Sapper's blast, the Dead Fuse) says `source: 'enemy'`; such
// a hit is credited to no weapon ... `weapon` may be null on such a hit"; l.69, "one for each hit that
// lands"; ENEMIES-behaviours.md l.283, l.305). The lead's yes of Dec 4, 2026, 10:30 AM MT: Host.hurt, by
// which the Sapper's blast and the Dead Fuse land on other bodies, tells one enemyHit for each hit that
// lands. What such a death pays stays as it was (index.ts, fall: no kill is told, no credit).
// The module is the real one (./driver.ts); every number is the data's or the state's.
import { describe, expect, it } from 'vitest';
import type { Enemy, SimEvent, Vec } from '../../../src/sim/contract/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { classOf, num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, makeBed } from './driver';
import type { Bed } from './driver';

const LIT = 'Lit Fuse, Sapper';
const DEAD = 'Dead Fuse, Sapper killed by the player or by another Sapper before a live blast';
const LAND = 'LA1';
type Hit = Extract<SimEvent, { type: 'enemyHit' }>;

/** The hits told of a body, as their sender wrote them (the stamp of the tick the ctx adds is left out). */
const hitsOf = (events: readonly SimEvent[], id: number): Hit[] =>
  events.filter((ev): ev is Hit => ev.type === 'enemyHit' && ev.id === id).map((ev) => {
    const { tick: _tick, ...own } = ev as Hit & { tick?: number };
    return own as Hit;
  });
const killsOf = (events: readonly SimEvent[], id: number): SimEvent[] => events.filter((ev) => ev.type === 'enemyKilled' && ev.id === id);

/** A body far from the rider, whole. */
function far(bed: Bed, name: string, dy = 0): Enemy {
  const rider = bed.state.rider.pos;
  return bed.put(bodyId(bed.data, LAND, name), 'regular', { x: rider.x + bed.data.number('despawn_far_margin_L'), y: rider.y + dy });
}

/** What the bed has been told since `from`. */
function told(bed: Bed, from: number): SimEvent[] {
  bed.events.push(...bed.ctx.takeEvents());
  return bed.events.slice(from);
}

describe('Host.hurt tells the hit it lands (contract 3, H13)', () => {
  it('a strike that leaves the body alive: one enemyHit, of no weapon, `source: \'enemy\'`, the amount what landed, at the body\'s place', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const e = far(bed, 'Ogre-Knight');
    const host = hostOf(bed.state, bed.ctx);
    const cls = classOf(DEAD);
    const raw = host.raw(cls);
    expect(e.hp).toBeGreaterThan(raw);
    const from = told(bed, 0).length;
    const before = e.hp;
    expect(host.hurt(e, cls, null)).toBe(false);
    expect(e.hp).toBe(before - raw);
    expect(hitsOf(told(bed, from), e.id)).toEqual([{ type: 'enemyHit', id: e.id, weapon: null, amount: raw, crit: false, pos: { x: e.pos.x, y: e.pos.y }, source: 'enemy' }]);
  });

  it('a strike that kills: the hit is told with what was left of its health, and no kill is told, as before', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const e = far(bed, 'Boar Raider');
    const host = hostOf(bed.state, bed.ctx);
    const cls = classOf(LIT);
    // What is left of it is under the class's damage: the strike takes it all.
    e.hp = Math.min(e.hp, host.raw(cls) / 2);
    const left = e.hp;
    const at = { x: e.pos.x, y: e.pos.y };
    const from = told(bed, 0).length;
    const kills = bed.state.stats.kills;
    expect(host.hurt(e, cls, null)).toBe(true);
    const after = told(bed, from);
    expect(hitsOf(after, e.id)).toEqual([{ type: 'enemyHit', id: e.id, weapon: null, amount: left, crit: false, pos: at, source: 'enemy' }]);
    expect([e.gone, killsOf(after, e.id), bed.state.stats.kills]).toEqual([true, [], kills]);
  });

  it('a strike that lands on nothing tells nothing: a body that is gone, a part, a body of the boss\'s', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const host = hostOf(bed.state, bed.ctx);
    const cls = classOf(LIT);
    const gone = far(bed, 'Boar Raider');
    enemies.remove(bed.state, bed.ctx, gone.id, 'silent');
    const holder = far(bed, 'Boar Raider', 1);
    const part = enemies.spawn(bed.state, bed.ctx, { body: holder.body, form: 'part', pos: { x: holder.pos.x, y: holder.pos.y + holder.radius * 4 }, hpMult: 1, hp: null, slot: -1, parent: holder.id });
    const boss = far(bed, 'Boar Raider', -1);
    boss.owner = 'boss';
    const from = told(bed, 0).length;
    for (const e of [gone, part, boss]) expect(host.hurt(e, cls, null)).toBe(false);
    expect(told(bed, from).filter((ev) => ev.type === 'enemyHit')).toEqual([]);
  });

  it('a Sapper\'s blast on the body beside it, and the Dead Fuse of a Sapper the knight kills: each tells the hit on that body, of no weapon; the Sapper\'s own end by its blast tells none', { timeout: RIDE_LIMIT_MS }, () => {
    // The live blast.
    const live = makeBed();
    const rider = live.state.rider.pos;
    const sapper = live.put(bodyId(live.data, LAND, 'Siege Sapper'), 'regular', { x: rider.x + num(LIT, 'range_L'), y: rider.y });
    const near = live.put(bodyId(live.data, LAND, 'Ogre-Knight'), 'regular', { x: sapper.pos.x + num(LIT, 'radius_L'), y: rider.y });
    const cls = classOf(LIT);
    const raw = hostOf(live.state, live.ctx).raw(cls);
    expect(near.hp).toBeGreaterThan(raw);
    const from = told(live, 0).length;
    for (let i = live.ctx.ticks(live.data.number('arrival_grace_s')) + live.ctx.ticks(num(LIT, 'tell_s')) + 1; i >= 0 && !sapper.gone; i--) live.step();
    expect(sapper.gone).toBe(true);
    const after = told(live, from);
    // R113: the blow came from the blast's middle, where the Sapper stood as it went off.
    const middle: Vec = { x: sapper.pos.x, y: sapper.pos.y };
    expect(hitsOf(after, near.id)).toEqual([{ type: 'enemyHit', id: near.id, weapon: null, amount: raw, crit: false, pos: { x: near.pos.x, y: near.pos.y }, source: 'enemy', from: middle }]);
    expect(hitsOf(after, sapper.id)).toEqual([]);

    // The Dead Fuse.
    const dead = makeBed();
    const home = dead.state.rider.pos;
    const killed = dead.put(bodyId(dead.data, LAND, 'Siege Sapper'), 'regular', { x: home.x + num(LIT, 'range_L') + num(LIT, 'radius_L') + num(LIT, 'radius_L'), y: home.y });
    const beside = dead.put(bodyId(dead.data, LAND, 'Ogre-Knight'), 'regular', { x: killed.pos.x, y: home.y + num(DEAD, 'radius_L') });
    const deadRaw = hostOf(dead.state, dead.ctx).raw(classOf(DEAD));
    expect(beside.hp).toBeGreaterThan(deadRaw);
    expect(keysOf(killed).st).not.toBe('tell');
    const start = told(dead, 0).length;
    const where = { x: beside.pos.x, y: beside.pos.y };
    enemies.kill(dead.state, dead.ctx, killed.id, dead.state.meta.start.loadout.starter);
    const next = told(dead, start);
    // R113: the Dead Fuse's middle is the place the Sapper died at.
    expect(hitsOf(next, beside.id)).toEqual([{ type: 'enemyHit', id: beside.id, weapon: null, amount: deadRaw, crit: false, pos: where, source: 'enemy', from: { x: killed.pos.x, y: killed.pos.y } }]);
  });
});

describe('Host.hurt names the place the blow came from (R113; src/sim/contract/events.ts, enemyHit.from)', () => {
  it('the blast\'s middle where the strike has one, else the hurting body\'s place, each a place of the event\'s own; with neither, no place is named', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const e = far(bed, 'Ogre-Knight');
    const by = far(bed, 'Boar Raider', e.radius + e.radius + e.radius);
    const host = hostOf(bed.state, bed.ctx);
    const cls = classOf(DEAD);
    expect(e.hp).toBeGreaterThan(host.raw(cls) * (1 + 1 + 1));
    // A middle that is neither body's place.
    const middle: Vec = { x: (e.pos.x + by.pos.x) / 2, y: (e.pos.y + by.pos.y) / 2 };
    const from = told(bed, 0).length;
    host.hurt(e, cls, by);
    host.hurt(e, cls, null, middle);
    host.hurt(e, cls, by, middle);
    host.hurt(e, cls, null);
    const hits = hitsOf(told(bed, from), e.id);
    expect(hits.map((h) => h.from)).toEqual([{ x: by.pos.x, y: by.pos.y }, middle, middle, undefined]);
    expect(hits.map((h) => 'from' in h)).toEqual([true, true, true, false]);
    // Never the asker's object, nor the body's own: a later move of either moves no event.
    expect(hits[0]!.from).not.toBe(by.pos);
    expect(hits[1]!.from).not.toBe(middle);
    expect(hits[1 + 1]!.from).not.toBe(middle);
  });
});
