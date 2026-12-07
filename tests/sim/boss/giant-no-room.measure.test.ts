/**
 * A MEASURE, NO RULE (the lead's order of Dec 7, 2026, 1:23 AM MT, with the last resort of a refused giant:
 * "MEASURE on the fields the giants of Land 1 fight on, on a lattice of 1 length as BUILD-55 asked: how many
 * places of knight and giant leave him no room to back off, the count and the worst place").
 *
 * IT RUNS ONLY WHEN ASKED: `GIANT_NO_ROOM=1 npx vitest run tests/sim/boss/giant-no-room.measure.test.ts`.
 * Without the word it is skipped whole: it holds no rule of the plan (tests/sim/boss/giant-last-resort.test.ts
 * holds the rule). What it prints is the measure (lines that open `MEASURE-NO-ROOM`).
 *
 * WHAT IS RIDDEN: each fight of land 1 with a giant whose plain attack is a lunge (the Pack Flanker's, the
 * Charger's), on a fixture whose field answers as the real field does for the solids, the map's walls and the
 * ring's place (still-knight-measure.ts, fieldFixture). The knight stands still on each place of the lattice
 * of 1 L of BUILD-55 (still-knight-measure.ts, lattice); the fight is warned and begun there, so the ring
 * lies where the game lays it for him. A walled field is ridden whole. An Open Field has no end, its solids
 * stand by its density wherever the ride has come to, and round the start it is kept clear: there the lattice
 * is laid over nine patches of it, each a ring's width each way, the start's own and the eight round it at
 * PATCH rings' radii east and north (the measure's own choice of ground, no number of the game), on the
 * fixture's own seed.
 *
 * WHAT IS READ, for each place of the giant on the lattice of 1 L laid from the knight's own place (the
 * knight's place and whole lengths east and north of it), in the ring, clear of every solid, and no farther
 * from him than the far end of its plain lunge's When: the giant is set there in the rest that stands in an
 * attack's place (the test's own hand on the bag: the rest's phase, no attack named, `gives`), and the
 * module's own giveGround is run for the ticks of one rest of the land. A pair is REFUSED when the module
 * finds its lane cut by a solid under its mark's width on the first tick (own.backs). A refused pair has NO
 * ROOM when the module's count of the ticks it could not give ground on (own.held) is the whole rest: the
 * measure of the last resort. A pair not so held is run for a second rest's ticks of the same (in the game it
 * backs on in the slot that follows while its lane is cut, backsOn): its way opens, or its count fills there.
 * Of those with the count full, the lane the last resort then lays from where the giant stands: the
 * body's way along its aim at the knight to the first solid (the contract's firstHit), the shortest of them
 * and its place; and how many are shorter than one tick of the lunge, where nothing is laid. Each of them is
 * then let back on for MORE rests' ticks more, the rest held on by the test's own hand: its way would have
 * opened (it slid along the solid or the ring's wall to a place with room) or never does (NO ROOM AT ALL).
 *
 * Every number of the game is read by name; the lattice and the reading are the measure's own.
 */
import { describe, expect, it, vi } from 'vitest';
import { enemyCardNumber, kitCardNumber, levels } from '../../../src/data/index';
import { firstHit, placeFree, solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { bossBody, own, tick, tickWithHits, warn } from './helpers';
import { BODY, EPS_L, GRAIN_L, LAND, RING, away, fieldFixture, fields, lattice, sight } from './still-knight-measure';
import type { Field } from './still-knight-measure';

const ASKED = process.env['GIANT_NO_ROOM'] === '1';

/**
 * The time limit of a test of this file, in milliseconds: a named number of the file's own (the lead's rule
 * of Dec 4, 2026, 1:22 AM MT). A field's whole lattice of the knight, each place with its lattice of the
 * giant, a rest long each: run alone, when asked. No number of the game.
 */
const MEASURE_MS = 1_800_000;
vi.setConfig({ testTimeout: MEASURE_MS });

/** How far apart the patches of an Open Field lie, in rings' radii: the measure's own, no number of the game. */
const PATCH = 4;

/** The knight's places on a field: a walled field's whole lattice; an Open Field's nine patches. */
function knights(w: Field): Vec[] {
  if (w.bounds !== null) return lattice(w.bounds);
  const out: Vec[] = [];
  for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const p of lattice(null)) out.push({ x: p.x + a * PATCH * RING, y: p.y + b * PATCH * RING });
  return out;
}

const CUT_IN = 'Giant Cut-in, inherited giant Pack Flanker move';
const RAM = 'Giant Ram, inherited giant Telegraphed Charger move';

/** The plain lunge of the giant of a fight: its mark's width, its lane's length, the far end of its When, the time of a whole lunge; null for a giant whose plain attack is no lunge. */
function lunge(w: Field): { name: string; wide: number; long: number; to: number; travelS: number } | null {
  const level = levels.find((l) => l.number === LAND)!.levels.find((lv) => w.level === `LA${LAND}.${lv.level}`)!;
  const of = level.fights[w.fight]!.giantOf?.[0];
  if (of === 'Pack Flanker') return { name: 'cutin', wide: enemyCardNumber(CUT_IN, 'Strike', 'wide_L'), long: enemyCardNumber(CUT_IN, 'Strike', 'long_L'), to: enemyCardNumber(CUT_IN, 'When', 'to_L'), travelS: enemyCardNumber(CUT_IN, 'Strike', 'for_s') };
  if (of === 'Charger') return { name: 'ram', wide: enemyCardNumber(RAM, 'Strike', 'wide_L'), long: kitCardNumber('G3', 'Tell', 'long_L'), to: enemyCardNumber(RAM, 'When', 'to_L'), travelS: enemyCardNumber(RAM, 'Strike', 'in_s') };
  return null;
}

/** How many rests' ticks more a giant of the last resort is let back on, to read whether its way would open: the measure's own. */
const MORE = 10;

interface Tally {
  knights: number;
  inSolid: number;
  pairs: number;
  refused: number;
  free: number;
  partly: number;
  noRoom: number;
  opened: number;
  backing: number;
  later: number;
  knightsNoRoom: number;
  would: number;
  wouldTicks: number[];
  never: number;
  crept: number;
  unlaid: number;
  shortest: number;
  worst: string;
}

const place = (p: Vec): string => `(${p.x.toFixed(2)}, ${p.y.toFixed(2)})`;

function measure(w: Field, c: { wide: number; long: number; to: number; travelS: number }): Tally {
  const t: Tally = { knights: 0, inSolid: 0, pairs: 0, refused: 0, free: 0, partly: 0, noRoom: 0, opened: 0, backing: 0, later: 0, knightsNoRoom: 0, would: 0, wouldTicks: [], never: 0, crept: 0, unlaid: 0, shortest: Infinity, worst: '' };
  const reach = Math.floor(c.to / GRAIN_L);
  for (const knight of knights(w)) {
    const f = fieldFixture(w);
    f.state.rider.pos = { ...knight };
    f.state.rider.prev = { ...knight };
    sight(f);
    if (solidsOf(f.state).some((s) => solidGap(s.shape, knight.x, knight.y, BODY) < -EPS_L)) continue;
    warn(f, w.fight);
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    for (let i = 0; i < limit && f.state.boss!.stage !== 'fight'; i++) {
      sight(f);
      tickWithHits(f);
    }
    if (f.state.boss!.stage !== 'fight') throw new Error(`${w.level}: the fight never started`);
    // The knight stands where he was set, whatever the entry did to him.
    f.state.rider.pos = { ...knight };
    f.state.rider.prev = { ...knight };
    sight(f);
    t.knights += 1;
    const ring = f.state.boss!.ring!;
    const b = bossBody(f);
    const o = own(f);
    const solids = solidsOf(f.state);
    const rest = f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[LAND - 1]!);
    const stride = c.long / Math.max(1, f.ctx.ticks(c.travelS));
    let here = 0;
    for (let i = -reach; i <= reach; i++) for (let j = -reach; j <= reach; j++) {
      const giant = { x: knight.x + i * GRAIN_L, y: knight.y + j * GRAIN_L };
      const far = away(giant, knight);
      if (far > c.to + EPS_L || far < b.radius + BODY) continue;
      if (away(giant, ring) + b.radius > ring.r + EPS_L) continue;
      if (!placeFree(solids, giant.x, giant.y, b.radius)) {
        t.inSolid += 1;
        continue;
      }
      t.pairs += 1;
      // The rest that stands in an attack's place, by the test's own hand, long enough not to end here.
      b.pos = { ...giant };
      b.prev = { ...giant };
      o.phase = 'rest';
      o.attack = '';
      o.gives = true;
      delete o.backs;
      delete o.held;
      o.until = f.state.clock.tick + rest + rest;
      tick(f);
      if (o.backs !== true) continue;
      t.refused += 1;
      for (let n = 1; n < rest; n++) tick(f);
      expect(o.phase).toBe('rest');
      const held = o.held ?? 0;
      if (held === 0) t.free += 1;
      else if (held < rest) t.partly += 1;
      else t.noRoom += 1;
      // A giant that was not held through the whole rest and whose lane is still cut backs on in the slot
      // that follows (backsOn): a second rest's ticks of the same, and whether the count is full by then. A
      // tick on which it neither moves nor is counted is one on which its way stands open.
      let open = false;
      for (let n = 0; n < rest && !open && (o.held ?? 0) < rest; n++) {
        const was = { x: b.pos.x, y: b.pos.y, held: o.held ?? 0 };
        tick(f);
        open = b.pos.x === was.x && b.pos.y === was.y && (o.held ?? 0) === was.held;
      }
      if (held < rest && open) t.opened += 1;
      else if (held < rest && (o.held ?? 0) < rest) t.backing += 1;
      else {
        if (held < rest) t.later += 1;
        here += 1;
        // WOULD ITS WAY HAVE OPENED, had it backed on (slid on along the solid or the ring's wall) for MORE
        // rests' ticks more? The rest is held on by the test's own hand; the body is then put back.
        const stood = { x: b.pos.x, y: b.pos.y };
        o.until = f.state.clock.tick + (MORE + 1) * rest;
        let would = false;
        let n = 0;
        for (; n < MORE * rest && !would; n++) {
          const was = { x: b.pos.x, y: b.pos.y, held: o.held ?? 0 };
          tick(f);
          would = b.pos.x === was.x && b.pos.y === was.y && (o.held ?? 0) === was.held;
        }
        expect(o.phase).toBe('rest');
        if (would) {
          t.would += 1;
          t.wouldTicks.push(n);
        } else {
          t.never += 1;
          const crept = away(b.pos, stood);
          if (crept > t.crept) t.crept = crept;
        }
        b.pos = { ...stood };
        b.prev = { ...stood };
        const d = away(b.pos, knight);
        const u = { x: (knight.x - b.pos.x) / d, y: (knight.y - b.pos.y) / d };
        const met = firstHit(solids, b.pos.x, b.pos.y, b.pos.x + u.x * c.long, b.pos.y + u.y * c.long, b.radius);
        const lane = met === null ? c.long : met.t * c.long;
        if (lane < stride) t.unlaid += 1;
        if (lane < t.shortest) {
          t.shortest = lane;
          t.worst = `the knight at ${place(knight)}, the giant set at ${place(giant)} and standing at ${place(b.pos)} after the rest, the ring's middle at ${place(ring)}: a lane of ${lane.toFixed(3)} L`;
        }
      }
    }
    if (here > 0) t.knightsNoRoom += 1;
  }
  return t;
}

describe.skipIf(!ASKED)('MEASURE: the places of knight and giant that leave a refused giant no room to back off, land 1', () => {
  for (const w of fields('giant')) {
    const c = lunge(w);
    it.skipIf(c === null)(`${w.what} of ${w.level} fight ${w.fight} (${w.shape})`, () => {
      const t = measure(w, c!);
      const ticks = [...t.wouldTicks].sort((a, b) => a - b);
      console.log(
        `MEASURE-NO-ROOM ${w.shape} (${w.level} fight ${w.fight}, ${w.what}; its plain lunge the ${c!.name}, a mark ${c!.wide} L wide, tried to ${c!.to} L; a lattice of ${GRAIN_L} L): `
        + `${t.knights} places of the knight; ${t.pairs} pairs of knight and giant in the ring, clear of every solid, in the lunge's range (${t.inSolid} more where the giant's place is in a solid); `
        + `REFUSED (the lane cut by a solid under the width) ${t.refused}: backs off freely ${t.free}, held on some ticks of the rest ${t.partly}, `
        + `NO ROOM (held through the whole rest: the last resort) ${t.noRoom}; `
        + `of the ${t.free + t.partly} not held through it, in a second rest's ticks of backing on: the way opened ${t.opened}, still backing freely ${t.backing}, `
        + `the count full, the last resort ${t.later}; the last resort in all ${t.noRoom + t.later}, at ${t.knightsNoRoom} places of the knight; `
        + `of these, had they backed on for ${MORE} rests' ticks more, the way would have opened for ${t.would}${t.would === 0 ? '' : ` (after ${ticks[0]} ticks at the least, ${ticks[ticks.length >> 1]} in the middle, ${ticks[ticks.length - 1]} at the most)`} and for ${t.never} never (NO ROOM AT ALL${t.never === 0 ? '' : `; the farthest of them crept ${t.crept.toFixed(3)} L meanwhile`}); `
        + `of those with a lane under one tick of the lunge, where nothing is laid, ${t.unlaid}; `
        + `the shortest lane of the last resort ${t.shortest === Infinity ? 'none' : `${t.shortest.toFixed(3)} L`}${t.worst === '' ? '' : ` (${t.worst})`}`,
      );
      expect(t.knights).toBeGreaterThan(0);
      expect(t.pairs).toBeGreaterThan(0);
    });
  }
});
