// NO CHILD IS BORN WHERE THE KNIGHT CANNOT COME TO IT (the manager's BUILD-55, point 6 (f), as the lead told
// it on Dec 4, 2026, 9:56 AM MT: "a child is never born where the knight cannot come to it, past a ring's
// wall or a map's wall"). The plan: game-plan/ENEMIES-bosses.md l.84, the ring "is a solid wall";
// game-plan/BALANCE-feel.md l.398, "ordinary spawns remain strictly inside the map walls";
// game-plan/ENEMIES-behaviours.md l.340, "clear ground"; l.377, "Skip if no valid spot is available".
//
// The bed is the real loop (createSim, sim.step) with the real field and the real enemies, a rider that
// stands where the loop starts him or where the case puts him, no director, and a fight's ring as the boss
// module leaves it in the state: made cases. Every place is measured from the ring, from the field's bounds
// and from the cards' own measures by their names; every length is the data's.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { firstRideStart, levelId, solidGap, stubModules } from '../../../src/sim/contract/index';
import type { BossFight, DataId, Enemy, Hazard, Vec } from '../../../src/sim/contract/index';
import { mapShapes, walledLevel } from '../../../src/sim/director/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { bodyDef, bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { broodPlaces } from '../../../src/sim/enemies/splitter';
import { swarmBody } from '../../../src/sim/enemies/summoner';
import { field } from '../../../src/sim/field/index';
import { createSim } from '../../../src/sim/loop/index';
import type { Sim } from '../../../src/sim/loop/index';

/** The time limit of a test of this file, in milliseconds: it steps the real loop; no number of the game. */
const LIMIT_MS = 240_000;
/** The time limit of the brood's measure, in milliseconds: every Splitter of the game on the real loop; no number of the game. */
const BROOD_LIMIT_MS = 600_000;
/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;

const RAISE = 'Raise, Summoner';
const SPLIT = 'Split, Splitter on death';
const BROOD = 'Backlog Brood, elite Splitter on death';
/** The role whose death lays a brood, and the word its birth circles carry in Hazard.own.hand (src/sim/enemies/splitter.ts). */
const SPLITTER = 'Splitter';
const BIRTH = 'splitter.birth';
/** A land whose roster holds a Summoner (ENEMIES-catalogue, LA2: the Coven Hexer), and its number. */
const LAND = { code: 'LA2', number: 2, hexer: 'Coven Hexer' };
const CUE = 'summoner.cue';
const RING_R = settingNumber('boss_arena_radius_L');

const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The loop on a level of the land: the land's first level (an Open Field) or its first with walls. */
function simOf(walled: boolean): Sim {
  const level = walled ? mapShapes().map((r) => r.level).filter(walledLevel).sort((a, b) => a - b)[0]! : 1;
  return createSim({ ...firstRideStart(), level: levelId({ land: LAND.number, level }) }, 1, 'computer', { ...stubModules(), enemies, field });
}

/** A ring fight round a point, as the boss module leaves it in the state. */
function ringAt(sim: Sim, at: Vec, stage: BossFight['stage'] = 'fight', locked = true): NonNullable<BossFight['ring']> {
  const tick = sim.state.clock.tick;
  const fight: BossFight = { fight: 0, last: false, card: '', enemyId: -1, stage, warningUntil: tick, ring: { x: at.x, y: at.y, r: RING_R, locked }, open: false, openUntil: tick, own: {} };
  sim.state.boss = fight;
  return fight.ring!;
}

/** The knight stands at a place, and the view with him. */
function stand(sim: Sim, at: Vec): void {
  const rider = sim.state.rider;
  rider.pos = { ...at };
  rider.prev = { ...at };
  rider.vel = { x: 0, y: 0 };
  sim.state.view.x = at.x;
  sim.state.view.y = at.y;
}

const hexer = (sim: Sim): DataId => bodyId(sim.data, LAND.code, LAND.hexer);
const childOf = (sim: Sim): DataId => swarmBody(sim.ctx, hexer(sim)) as DataId;
const childR = (sim: Sim): number => bodyDef(sim.data, childOf(sim), 'regular').radius;
const cues = (sim: Sim, e: Enemy): Hazard[] => sim.state.hazards.filter((h) => h.ownerId === e.id && h.own['hand'] === CUE && h.phase !== 'spent');
const placeOf = (h: Hazard): Vec => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : { x: NaN, y: NaN });
const childrenOf = (sim: Sim, e: Enemy): Enemy[] => sim.state.enemies.filter((o) => !o.gone && o.ai['parent'] === e.id);

/** How far a body's circle reaches from the ring's middle, less the ring's radius: over 0 is past the wall. */
const past = (ring: Vec & { r: number }, p: Vec, r: number): number => far(ring, p) + r - ring.r;

/** The longest a Summoner that may cast walks before it does: its arrival and one cooldown, twice over. */
const patience = (sim: Sim): number => (1 + 1) * (sim.ctx.ticks(sim.data.number('arrival_grace_s')) + sim.ctx.ticks(num(RAISE, 'cooldown_s')));

/**
 * A cast by the ring's wall: the caster's circle touches the wall from inside at the angle `turn`, the knight
 * stands the middle of the Raise's band from it, his own circle touching the wall too, on the side `side`
 * (+1 or -1) of the caster round the ring. So the cast's line runs along the wall and one side spot of the
 * card lies past it. Steps to the births; gives what was told and what was born. `inTell` is called once
 * with the told places on the tick the tell begins.
 */
function castByWall(sim: Sim, ring: Vec & { r: number }, turn: number, side: number, inTell: (told: Vec[]) => void = () => {}): { e: Enemy; told: Vec[]; born: Enemy[] } {
  const body = hexer(sim);
  const mid = (num(RAISE, 'rangeFrom_L') + num(RAISE, 'range_L')) / 2;
  const a = ring.r - bodyDef(sim.data, body, 'regular').radius;
  const b = ring.r - settingNumber('rider_body_radius_L');
  // The angle at the ring's middle between the two, by the law of cosines.
  const between = Math.acos((a * a + b * b - mid * mid) / (2 * a * b));
  const at = { x: ring.x + a * Math.cos(turn), y: ring.y + a * Math.sin(turn) };
  stand(sim, { x: ring.x + b * Math.cos(turn + side * between), y: ring.y + b * Math.sin(turn + side * between) });
  const e = enemies.spawn(sim.state, sim.ctx, { body, form: 'regular', pos: at, hpMult: 1, hp: null, slot: -1 });
  let told: Vec[] = [];
  for (let i = 0; i < patience(sim) && keysOf(e).st !== 'tell'; i++) sim.step();
  if (keysOf(e).st === 'tell') {
    told = cues(sim, e).map(placeOf);
    inTell(told);
    // To the tick of the births, and no step on: a child is read where it was born.
    for (let i = 0; i < sim.ctx.ticks(num(RAISE, 'tell_s')) + 1 && childrenOf(sim, e).length === 0; i++) sim.step();
  }
  return { e, told, born: childrenOf(sim, e) };
}

/** The angles of the made casts: eight round the ring, each with the knight on either side. */
const TURNS = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => (k * Math.PI) / 4);
const SIDES = [1, -1];

describe('a child is never born where the knight cannot come to it', () => {
  it('a child no circle told is not born past the wall of a locked ring, nor across it; touching the wall from inside it is born', () => {
    const sim = simOf(false);
    const ring = ringAt(sim, sim.state.rider.pos);
    const host = hostOf(sim.state, sim.ctx);
    const r = childR(sim);
    const at = (reach: number, turn: number): Vec => ({ x: ring.x + reach * Math.cos(turn), y: ring.y + reach * Math.sin(turn) });
    TURNS.forEach((turn) => {
      // Past the wall by the body's own width, across the wall's line, and its circle touching from inside.
      expect(host.spawnChild(childOf(sim), at(ring.r + r + r, turn), null), `past the wall at ${turn}`).toBeNull();
      expect(host.spawnChild(childOf(sim), at(ring.r, turn), null), `across the wall at ${turn}`).toBeNull();
      const inside = host.spawnChild(childOf(sim), at(ring.r - r - r, turn), null);
      expect(inside, `inside the wall at ${turn}`).not.toBeNull();
      expect(past(ring, inside!.pos, r)).toBeLessThanOrEqual(ROUND);
    });
  }, LIMIT_MS);

  it('the room a cast asks is for the places inside the locked ring alone (Host.births, Host.promise)', () => {
    const sim = simOf(false);
    const ring = ringAt(sim, sim.state.rider.pos);
    const host = hostOf(sim.state, sim.ctx);
    const r = childR(sim);
    const e = enemies.spawn(sim.state, sim.ctx, { body: hexer(sim), form: 'regular', pos: { x: ring.x, y: ring.y + r + r + r }, hpMult: 1, hp: null, slot: -1 });
    const inside = { x: ring.x + ring.r - r - r, y: ring.y };
    const out = { x: ring.x + ring.r + r + r, y: ring.y };
    const across = { x: ring.x, y: ring.y + ring.r };
    expect(host.births!(e, childOf(sim), [out, inside, across])).toEqual([inside]);
    expect(host.promise!(e, childOf(sim), [out, inside, across])).toEqual([inside]);
  }, LIMIT_MS);

  it('a Raise cast along the wall of a locked ring: every circle told and every child born lies inside it, the count told is born, and the wall takes a circle', () => {
    let denied = 0;
    let born = 0;
    for (const turn of TURNS) {
      for (const side of SIDES) {
        const sim = simOf(false);
        const ring = ringAt(sim, sim.state.rider.pos);
        // The same cast with no ring: what the card lays where no wall stands.
        const open = castByWall(simOf(false), ring, turn, side);
        const got = castByWall(sim, ring, turn, side);
        const r = childR(sim);
        const name = `the cast at ${turn.toFixed(3)}, the knight on the side ${side}`;
        for (const p of got.told) expect(past(ring, p, r), `${name}: a circle told past the wall`).toBeLessThanOrEqual(ROUND);
        for (const c of got.born) expect(past(ring, c.pos, c.radius), `${name}: a child born past the wall`).toBeLessThanOrEqual(ROUND);
        expect(got.born.length, `${name}: the count told is the count born`).toBe(got.told.length);
        denied += open.told.length - got.told.length;
        born += got.born.length;
      }
    }
    // The made casts are no empty proof: the wall took a circle of some, and children were born of them.
    expect(denied).toBeGreaterThan(0);
    expect(born).toBeGreaterThan(0);
  }, LIMIT_MS);

  it('with no ring, a ring not locked or a fight that is dead, a place past the ring\'s line is a place like any other', () => {
    for (const made of [null, { stage: 'fight' as const, locked: false }, { stage: 'dead' as const, locked: true }]) {
      const sim = simOf(false);
      const c = sim.state.rider.pos;
      if (made) ringAt(sim, c, made.stage, made.locked);
      const r = childR(sim);
      const p = { x: c.x + RING_R + r + r, y: c.y };
      const kid = hostOf(sim.state, sim.ctx).spawnChild(childOf(sim), p, null);
      expect(kid, JSON.stringify(made)).not.toBeNull();
      expect(far(kid!.pos, p)).toBeLessThanOrEqual(ROUND);
    }
  }, LIMIT_MS);

  it('a child that flies is born past no wall either, a ring\'s or a map\'s (ENEMIES-behaviours.md l.436, "cannot leave the playable world or cross an arena wall")', () => {
    const flier = (sim: Sim): DataId => {
      const names = sim.data.tables.rosters.find((x) => x.code === LAND.code)!.bodies.map((x) => x.name);
      const name = names.find((n) => bodyDef(sim.data, bodyId(sim.data, LAND.code, n), 'regular').flies);
      if (!name) throw new Error(`${LAND.code} holds no body that flies`);
      return bodyId(sim.data, LAND.code, name);
    };
    const ringed = simOf(false);
    const ring = ringAt(ringed, ringed.state.rider.pos);
    const r = bodyDef(ringed.data, flier(ringed), 'regular').radius;
    const host = hostOf(ringed.state, ringed.ctx);
    expect(host.spawnChild(flier(ringed), { x: ring.x + ring.r + r + r, y: ring.y }, null)).toBeNull();
    expect(host.spawnChild(flier(ringed), { x: ring.x + ring.r - r - r, y: ring.y }, null)).not.toBeNull();
    const walled = simOf(true);
    const b = walled.state.field.bounds!;
    const c = walled.state.rider.pos;
    const out = b.y0 !== null ? { x: c.x, y: b.y0 - r - r } : { x: b.x0! - r - r, y: c.y };
    const wallHost = hostOf(walled.state, walled.ctx);
    expect(wallHost.spawnChild(flier(walled), out, null)).toBeNull();
    expect(wallHost.spawnChild(flier(walled), { x: c.x + r + r + r, y: c.y }, null)).not.toBeNull();
  }, LIMIT_MS);

  it('a promised child whose place a solid took is born inside the locked ring: where the field\'s nearest free place lies past the wall, on the wall\'s inside toward the ring\'s middle', () => {
    // The field's answer for one place, as a solid risen on it would make it: the nearest free place lies
    // past the wall. Every other place is the real field's.
    const taken = { x: 0, y: 0 };
    const beyond = { x: 0, y: 0 };
    const made = { ...field, freePlace: (state: Parameters<NonNullable<typeof field.freePlace>>[0], ctx: Parameters<NonNullable<typeof field.freePlace>>[1], pos: Vec, radius: number): Vec => (pos.x === taken.x && pos.y === taken.y ? { ...beyond } : field.freePlace!(state, ctx, pos, radius)) };
    const sim = createSim({ ...firstRideStart(), level: levelId({ land: LAND.number, level: 1 }) }, 1, 'computer', { ...stubModules(), enemies, field: made });
    const ring = ringAt(sim, sim.state.rider.pos);
    const r = childR(sim);
    const host = hostOf(sim.state, sim.ctx);
    const e = enemies.spawn(sim.state, sim.ctx, { body: hexer(sim), form: 'regular', pos: { x: ring.x, y: ring.y + r + r + r }, hpMult: 1, hp: null, slot: -1 });
    const site = { x: ring.x + ring.r - r - r, y: ring.y };
    expect(host.promise!(e, childOf(sim), [site])).toEqual([site]);
    taken.x = site.x;
    taken.y = site.y;
    beyond.x = ring.x + ring.r + r + r;
    beyond.y = ring.y;
    const kid = host.spawnChild(childOf(sim), site, e);
    // The count told is the count born (BUILD-53, point 10 (b)), and it is born inside.
    expect(kid).not.toBeNull();
    expect(past(ring, kid!.pos, r)).toBeLessThanOrEqual(ROUND);
    // On the line from the place the field gave to the ring's middle, its circle touching the wall.
    expect(Math.abs(kid!.pos.y - ring.y)).toBeLessThanOrEqual(ROUND);
    expect(Math.abs(kid!.pos.x - (ring.x + ring.r - r))).toBeLessThanOrEqual(ROUND);
  }, LIMIT_MS);

  it('a brood\'s place past the wall of a locked ring is no clear ground: it goes a quarter turn along its circle to one inside (ENEMIES-behaviours.md l.340)', () => {
    const sim = simOf(false);
    const c = sim.state.rider.pos;
    const offset = num(SPLIT, 'childOffset_L');
    const r = childR(sim);
    // The corpse lies a brood's offset inside the wall's line, the knight far behind it: the first place,
    // straight out, has its circle across the wall.
    const corpse = { x: c.x + RING_R - offset, y: c.y };
    const open = broodPlaces(sim.state, sim.ctx, corpse, 0, 1, r);
    expect(open).toEqual([{ x: corpse.x + offset, y: corpse.y }]);
    const ring = ringAt(sim, c);
    expect(past(ring, open[0]!, r)).toBeGreaterThan(ROUND);
    const held = broodPlaces(sim.state, sim.ctx, corpse, 0, 1, r);
    expect(held.length).toBe(1);
    expect(past(ring, held[0]!, r)).toBeLessThanOrEqual(ROUND);
    expect(Math.abs(held[0]!.x - corpse.x)).toBeLessThanOrEqual(ROUND);
    expect(Math.abs(Math.abs(held[0]!.y - corpse.y) - offset)).toBeLessThanOrEqual(ROUND);
    // A corpse whose every quarter lies past the wall bears none there (l.340, "otherwise skip it").
    expect(broodPlaces(sim.state, sim.ctx, { x: c.x + RING_R + offset + r + r, y: c.y }, 0, 1, r)).toEqual([]);
  }, LIMIT_MS);

  it('a ring that locks between the promise and the birth: the promised child, on the ground or aloft, is born inside it, its circle touching the wall on the line to the ring\'s middle', () => {
    for (const flies of [false, true]) {
      const sim = simOf(false);
      const names = sim.data.tables.rosters.find((x) => x.code === LAND.code)!.bodies.map((x) => x.name);
      const body = flies ? bodyId(sim.data, LAND.code, names.find((n) => bodyDef(sim.data, bodyId(sim.data, LAND.code, n), 'regular').flies)!) : childOf(sim);
      const r = bodyDef(sim.data, body, 'regular').radius;
      const c = sim.state.rider.pos;
      const host = hostOf(sim.state, sim.ctx);
      const e = enemies.spawn(sim.state, sim.ctx, { body: hexer(sim), form: 'regular', pos: { x: c.x, y: c.y + r + r + r }, hpMult: 1, hp: null, slot: -1 });
      const site = { x: c.x + RING_R + r + r, y: c.y };
      expect(host.promise!(e, body, [site]), `flies ${flies}`).toEqual([site]);
      const ring = ringAt(sim, c);
      const kid = host.spawnChild(body, site, e);
      expect(kid, `flies ${flies}`).not.toBeNull();
      expect(Math.abs(past(ring, kid!.pos, r)), `flies ${flies}`).toBeLessThanOrEqual(ROUND);
      expect(Math.abs(kid!.pos.y - ring.y), `flies ${flies}`).toBeLessThanOrEqual(ROUND);
    }
  }, LIMIT_MS);

  it('a real solid risen on a told place of a cast by the wall, on the side of the ring\'s middle: every child is born inside and in no solid, the count told is born, and no child lies farther from its circle than across the solids of its cast', () => {
    // The solid: a round one as wide as the circle told, its middle the child's radius from the told place
    // toward the ring's middle, so the field's nearest free place lies outward, toward the wall. On the
    // told place nearest the wall alone, then on each.
    const wide = num(RAISE, 'circleRadius_L');
    const sim0 = simOf(false);
    const r = childR(sim0);
    // A solid grown by the child's radius and the field's clear (the half of way_out_clear_L: contract 2,
    // freePlace): what a child's middle keeps out of.
    const grown = wide + r + sim0.data.number('way_out_clear_L') / 2;
    for (const each of [false, true]) {
      let farthest = 0;
      let pulled = 0;
      let born = 0;
      let most = 0;
      for (const turn of TURNS) {
        for (const side of SIDES) {
          const sim = simOf(false);
          const ring = ringAt(sim, sim.state.rider.pos);
          const free: Vec[] = [];
          let solids = 0;
          const got = castByWall(sim, ring, turn, side, (told) => {
            for (const p of each ? told : [...told].sort((a, b) => far(ring, b) - far(ring, a)).slice(0, 1)) {
              const d = far(ring, p);
              const at = { x: p.x + ((ring.x - p.x) / d) * r, y: p.y + ((ring.y - p.y) / d) * r };
              field.raise!(sim.state, sim.ctx, { shape: { kind: 'circle', x: at.x, y: at.y, r: wide }, until: sim.state.clock.tick + patience(sim), owner: 'field' });
              solids += 1;
            }
            for (const p of told) free.push(field.freePlace!(sim.state, sim.ctx, p, r));
          });
          const name = `the cast at ${turn.toFixed(3)}, the knight on the side ${side}, a solid on ${each ? 'each place' : 'the place nearest the wall'}`;
          expect(got.born.length, `${name}: the count told is the count born`).toBe(got.told.length);
          got.born.forEach((c, i) => {
            expect(past(ring, c.pos, c.radius), `${name}: a child born past the wall`).toBeLessThanOrEqual(ROUND);
            // In no solid (the place is read at the end of the tick of its birth, a step of its own walk on).
            for (const s of field.solidsNear!(sim.state, sim.ctx, c.pos, c.radius)) expect(solidGap(s.shape, c.pos.x, c.pos.y, c.radius), `${name}: a child born in a solid`).toBeGreaterThanOrEqual(0 - ROUND);
            farthest = Math.max(farthest, far(c.pos, got.told[i]!));
            if (past(ring, free[i]!, r) > ROUND) pulled += 1;
          });
          born += got.born.length;
          most = Math.max(most, solids);
        }
      }
      // No empty proof: children were born, and the field's nearest free place of some lay past the wall.
      expect(born).toBeGreaterThan(0);
      expect(pulled).toBeGreaterThan(0);
      // The farthest: no child goes farther than across every solid of its cast.
      expect(farthest).toBeGreaterThan(0);
      expect(farthest).toBeLessThanOrEqual(most * (grown + grown));
      console.log(`MEASURED the farthest birth from its circle, a solid on ${each ? 'each told place' : 'the told place nearest the wall'}: ${farthest.toFixed(4)} L (${born} births, ${pulled} brought back from past the wall; the solid ${wide} L in radius, the child ${r} L, the field's clear ${grown - wide - r} L)`);
    }
  }, LIMIT_MS);

  it('a brood\'s circle laid before a ring locks bears no child past the ring\'s wall or across it: a circle the wall cut off bears none, a circle inside bears its child (the mapper\'s row O1298, a measure pinned)', () => {
    // Every Splitter of the game, regular and elite, dies by the line of a ring that is not yet there, the
    // knight inside that line or outside it; the ring then locks, in the brood's tell. Made cases: the turns
    // and the reaches are the script's, measured from the ring's radius and the card's offset.
    const probe = simOf(false);
    const offset = num(SPLIT, 'childOffset_L');
    const reaches = [RING_R - offset, RING_R - offset / 2, RING_R, RING_R + offset / 2, RING_R + offset];
    const wait = probe.ctx.ticks(num(SPLIT, 'tell_s')) + probe.ctx.ticks(num(SPLIT, 'rise_s')) + probe.ctx.ticks(num(BROOD, 'secondGap_s')) + probe.ctx.ticks(num(BROOD, 'secondTell_s')) + 1;
    const sum = { bodies: 0, cases: 0, laid: 0, cut: 0, second: 0, secondCut: 0, born: 0, bornCut: 0, none: 0, nearest: Number.NEGATIVE_INFINITY };
    for (const roster of probe.data.tables.rosters) {
      for (const b of roster.bodies) {
        const body = bodyId(probe.data, roster.code, b.name);
        for (const form of ['regular', 'elite'] as const) {
          if (bodyDef(probe.data, body, form).role !== SPLITTER) continue;
          sum.bodies += 1;
          for (const turn of TURNS) for (const reach of reaches) for (const inside of [true, false]) {
            const sim = createSim({ ...firstRideStart(), level: levelId({ land: roster.number, level: 1 }) }, 1, 'computer', { ...stubModules(), enemies, field });
            const c = { ...sim.state.rider.pos };
            const out = (d: number): Vec => ({ x: c.x + d * Math.cos(turn), y: c.y + d * Math.sin(turn) });
            if (!inside) stand(sim, out(reach + sim.state.view.w / 4));
            const e = enemies.spawn(sim.state, sim.ctx, { body, form, pos: out(reach), hpMult: 1, hp: null, slot: -1 });
            enemies.kill(sim.state, sim.ctx, e.id, null);
            const circles = (): Hazard[] => sim.state.hazards.filter((h) => h.own['hand'] === BIRTH);
            const first = circles();
            if (first.length === 0) continue;
            sum.cases += 1;
            // The ring locks with the circles laid.
            const ring = ringAt(sim, c);
            const cut = (h: Hazard): boolean => h.shape.kind === 'circle' && past(ring, placeOf(h), h.shape.r) > ROUND;
            const seen = new Map<number, boolean>(first.map((h) => [h.id, cut(h)]));
            sum.laid += first.length;
            sum.cut += first.filter(cut).length;
            const kids = new Set<number>();
            for (let i = 0; i < wait; i++) {
              sim.step();
              for (const h of circles()) {
                if (seen.has(h.id)) continue;
                seen.set(h.id, cut(h));
                sum.second += 1;
                if (cut(h)) sum.secondCut += 1;
              }
              for (const o of sim.state.enemies) {
                if (o.gone || o.id === e.id || kids.has(o.id)) continue;
                kids.add(o.id);
                sum.born += 1;
                const reachOf = past(ring, o.pos, o.radius);
                sum.nearest = Math.max(sum.nearest, reachOf);
                if (reachOf > ROUND) sum.bornCut += 1;
                expect(reachOf, `${roster.code} ${b.name} ${form} at ${turn}, ${reach}`).toBeLessThanOrEqual(ROUND);
              }
            }
            const cutOff = [...seen.values()].filter((x) => x).length;
            sum.none += seen.size - kids.size;
            // A circle the wall cut off bears none; every circle inside bears its child.
            expect(kids.size, `${roster.code} ${b.name} ${form} at ${turn}, ${reach}`).toBe(seen.size - cutOff);
          }
        }
      }
    }
    // No empty proof: circles were laid on both sides of the line, children were born, and a second group rose.
    expect(sum.bodies).toBeGreaterThan(0);
    expect(sum.cut).toBeGreaterThan(0);
    expect(sum.laid - sum.cut).toBeGreaterThan(0);
    expect(sum.born).toBeGreaterThan(0);
    expect(sum.second).toBeGreaterThan(0);
    // The second group is laid with the ring locked: none of its circles past the wall.
    expect(sum.secondCut).toBe(0);
    expect(sum.bornCut).toBe(0);
    expect(sum.none).toBe(sum.cut);
    console.log(`MEASURED a brood's circles laid before a ring locks: ${sum.bodies} Splitters (regular and elite), ${sum.cases} made deaths; ${sum.laid} first circles, ${sum.cut} of them past or across the wall's line; ${sum.second} second circles (laid with the ring locked), ${sum.secondCut} past; ${sum.born} children born, ${sum.bornCut} past or across the wall; ${sum.none} circles bore no child; the child nearest the wall ${(0 - sum.nearest).toFixed(4)} L inside it`);
  }, BROOD_LIMIT_MS);

  it('past a map\'s wall, in it or across its line no child is born (the field\'s own answer of a free place, pinned here)', () => {
    const sim = simOf(true);
    const b = sim.state.field.bounds!;
    const host = hostOf(sim.state, sim.ctx);
    const r = childR(sim);
    const c = sim.state.rider.pos;
    const walls: { name: string; at(d: number): Vec }[] = [];
    if (b.x0 !== null) walls.push({ name: 'x0', at: (d) => ({ x: b.x0! - d, y: c.y }) });
    if (b.x1 !== null) walls.push({ name: 'x1', at: (d) => ({ x: b.x1! + d, y: c.y }) });
    if (b.y0 !== null) walls.push({ name: 'y0', at: (d) => ({ x: c.x, y: b.y0! - d }) });
    if (b.y1 !== null) walls.push({ name: 'y1', at: (d) => ({ x: c.x, y: b.y1! + d }) });
    expect(walls.length).toBeGreaterThan(0);
    for (const w of walls) {
      // Past the wall by the view's width, by the body's width, on the wall's line; then well inside.
      for (const d of [sim.state.view.w, r + r, 0]) expect(host.spawnChild(childOf(sim), w.at(d), null), `${w.name} ${d}`).toBeNull();
      expect(host.spawnChild(childOf(sim), w.at(0 - sim.state.view.w / 4), null), `${w.name} inside`).not.toBeNull();
    }
  }, LIMIT_MS);
});
