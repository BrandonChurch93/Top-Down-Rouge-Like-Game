// The Summoner's hand (ENEMIES-behaviours.md l.360 to l.407): Raise, Rank Raise and the Ring-Weaver's two
// Fairy-ring cards. Every expected number is a card's own measure by its name, a setting or a view of the data.
import { describe, expect, it } from 'vitest';
import { summonerRaiseCount } from '../../../src/data/index';
import type { Enemy, Hazard, Vec } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { keysOf } from '../../../src/sim/enemies/hand';
import { classOf, markTougher, num } from '../../../src/sim/enemies/reads';
import { castCap, castCount, castSpots, inSummonGrace, isSummon, liveAdds, liveAddsCap, summoner, summonerCard, swarmBody } from '../../../src/sim/enemies/summoner';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

const RAISE = 'Raise, Summoner';
const RANK = 'Rank Raise, elite Summoner';
const FAIRY = 'Fairy-ring Raise, LA7 Ring-Weaver';
const FAIRY_RANK = 'Fairy-ring Rank Raise, LA7 elite Summoner';
const HEXER = { land: 'LA2', name: 'Coven Hexer', swarm: 'Briar Thrall' };
const PRIEST = { land: 'LA4', name: 'Mirage Priest', swarm: 'Sand Skitterer' };
const PRELATE = { land: 'LA8', name: 'Gate Prelate', swarm: 'Marble Acolyte' };
const WEAVER = { land: 'LA7', name: 'Ring-Weaver', swarm: 'Redcap Cutthroat' };

const mid = (heading: string): number => (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2;

/** A Summoner at the origin, the rider in the middle of its band to its right. */
function bedWith(body: { land: string; name: string }, form: 'regular' | 'elite', heading: string): { bed: HandBed; e: Enemy } {
  const bed = makeHandBed([summoner]);
  bed.rider({ x: mid(heading), y: 0 });
  return { bed, e: bed.put(body.land, body.name, form, { x: 0, y: 0 }) };
}

const cues = (bed: HandBed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === 'summoner.cue');
const adds = (bed: HandBed): Enemy[] => bed.children.filter((c) => !c.gone);
const places = (hs: Hazard[]): Vec[] => hs.map((h) => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : { x: NaN, y: NaN }));
const sides = (heading: string): Vec[] => [{ x: num(heading, 'sideSpotAhead_L'), y: num(heading, 'sideSpot_L') }, { x: num(heading, 'sideSpotAhead_L'), y: 0 - num(heading, 'sideSpot_L') }];
const third = (heading: string): Vec => ({ x: num(heading, 'thirdSpotAhead_L'), y: 0 });

describe('Raise, Summoner', () => {
  it('reads its measures by name', () => {
    for (const name of ['rangeFrom_L', 'range_L', 'cooldown_s', 'tougher_cooldown_s', 'sideSpot_L', 'sideSpotAhead_L', 'thirdSpotAhead_L', 'spotFromRider_L', 'fileSpot1_L', 'fileSpot2_L', 'fileSpot3_L', 'circleRadius_L', 'tell_s', 'strike_s', 'childGrace_s', 'recovery_s', 'cap', 'capLater', 'capLaterFromLand']) {
      expect(num(RAISE, name), name).toBeGreaterThan(0);
    }
    expect(num(RAISE, 'rangeFrom_L')).toBeLessThan(num(RAISE, 'range_L'));
    expect(num(RAISE, 'tougher_cooldown_s')).toBeLessThan(num(RAISE, 'cooldown_s'));
    expect(num(RAISE, 'fileSpot1_L')).toBeLessThan(num(RAISE, 'fileSpot2_L'));
    expect(num(RAISE, 'fileSpot2_L')).toBeLessThan(num(RAISE, 'fileSpot3_L'));
    expect(num(RAISE, 'cap')).toBeLessThan(num(RAISE, 'capLater'));
    expect(num(RANK, 'tell_s')).toBeGreaterThan(num(RAISE, 'tell_s'));
    const { ctx } = makeHandBed([summoner]);
    expect(liveAddsCap(ctx, RANK)).toBeGreaterThan(liveAddsCap(ctx, RAISE));
    expect(liveAddsCap(ctx, RAISE)).toBe(ctx.data.number('summoner_live_adds'));
  });

  it('lays neutral cues at its side spots for the tell, then adds the land\'s swarm bodies there, each with its grace', () => {
    const { bed, e } = bedWith(HEXER, 'regular', RAISE);
    const { state, ctx, data } = bed;
    const k = keysOf(e);
    expect(summonerCard(ctx, e)).toBe(RAISE);
    expect(castCount(ctx, e, RAISE)).toBe(summonerRaiseCount(false));
    bed.step();
    expect(k.st).toBe('tell');
    expect([k.dx, k.dy]).toEqual([1, 0]);
    // The cues are the card's only marks: none of them a danger.
    expect(state.hazards.length).toBe(summonerRaiseCount(false));
    expect(cues(bed).length).toBe(state.hazards.length);
    expect(places(cues(bed))).toEqual(sides(RAISE));
    for (const h of cues(bed)) {
      expect([h.phase, h.raw, h.own['effect']]).toEqual(['tell', 0, 'none']);
      expect(h.shape.kind === 'circle' && h.shape.r).toBe(num(RAISE, 'circleRadius_L'));
      expect([h.liveAt, h.endAt]).toEqual([state.clock.tick + ctx.ticks(num(RAISE, 'tell_s')), state.clock.tick + ctx.ticks(num(RAISE, 'tell_s'))]);
    }
    // The rider rides onto a cue: nothing hurts, and nothing is born before the tell's end.
    bed.rider(sides(RAISE)[0]!);
    bed.step(ctx.ticks(num(RAISE, 'tell_s')) - 1, () => expect(adds(bed)).toEqual([]));
    bed.step();
    expect(k.st).toBe('strike');
    expect(bed.touches).toEqual([]);
    expect(state.hazards).toEqual([]);
    const born = adds(bed);
    const bornAt = state.clock.tick;
    expect(born.map((c) => ({ ...c.pos }))).toEqual(sides(RAISE));
    for (const c of born) {
      expect(c.body).toBe(bodyId(data, HEXER.land, HEXER.swarm));
      expect(c.body).toBe(swarmBody(ctx, e.body));
      expect(c.hpClass).toBe('Fodder');
      expect(isSummon(c)).toBe(true);
      expect(c.ai['summon']).toEqual({ by: e.id, graceUntil: bornAt + ctx.ticks(num(RAISE, 'childGrace_s')) });
      expect(keysOf(c).cds[0]).toBe(bornAt + ctx.ticks(num(RAISE, 'childGrace_s')));
    }
    expect(liveAdds(state, e)).toBe(born.length);
    // No touch in the grace; touch after it.
    for (let i = 1; i <= ctx.ticks(num(RAISE, 'childGrace_s')) + 1; i++) {
      for (const c of born) c.contact = true;
      bed.step();
      const grace = i < ctx.ticks(num(RAISE, 'childGrace_s'));
      for (const c of born) expect([i, c.contact, inSummonGrace(state, c)]).toEqual([i, !grace, grace]);
    }
  });

  it('stands its strike and its recovery, then cools down from the recovery\'s end, sooner for a tougher body', () => {
    for (const tough of [false, true]) {
      const { bed, e } = bedWith(HEXER, 'regular', RAISE);
      const { state, ctx } = bed;
      if (tough) markTougher(e);
      const k = keysOf(e);
      bed.step(1 + ctx.ticks(num(RAISE, 'tell_s')));
      expect(k.st).toBe('strike');
      bed.step(ctx.ticks(num(RAISE, 'strike_s')));
      expect(k.st).toBe('recover');
      bed.step(ctx.ticks(num(RAISE, 'recovery_s')) - 1);
      expect(k.st).toBe('recover');
      expect(e.pos).toEqual({ x: 0, y: 0 });
      bed.step();
      expect(k.st).toBe('move');
      expect(k.cds[0]).toBe(state.clock.tick + ctx.ticks(num(RAISE, tough ? 'tougher_cooldown_s' : 'cooldown_s')));
      bed.step(k.cds[0]! - state.clock.tick - 1, () => expect(k.st).toBe('move'));
      bed.step();
      expect(k.st).toBe('tell');
    }
  });

  it('adds three where the roster names three, the third ahead, and a straight file where the roster calls for one', () => {
    const priest = bedWith(PRIEST, 'regular', RAISE);
    expect(castCount(priest.bed.ctx, priest.e, RAISE)).toBe(summonerRaiseCount(true));
    expect(summonerRaiseCount(true)).toBeGreaterThan(summonerRaiseCount(false));
    priest.bed.step();
    expect(places(cues(priest.bed))).toEqual([...sides(RAISE), third(RAISE)]);
    priest.bed.step(priest.bed.ctx.ticks(num(RAISE, 'tell_s')));
    expect(adds(priest.bed).map((c) => c.body)).toEqual(sides(RAISE).concat(third(RAISE)).map(() => bodyId(priest.bed.data, PRIEST.land, PRIEST.swarm)));

    const prelate = bedWith(PRELATE, 'regular', RAISE);
    prelate.bed.step();
    expect(places(cues(prelate.bed))).toEqual(['fileSpot1_L', 'fileSpot2_L', 'fileSpot3_L'].map((n) => ({ x: num(RAISE, n), y: 0 })));
  });

  it('keeps its summons to its LiveAdds, drops a spot too near the rider or not clear, and casts none with no spot', () => {
    const { bed, e } = bedWith(PRIEST, 'regular', RAISE);
    const { state, ctx, data } = bed;
    const aim = { x: 1, y: 0 };
    const all = [...sides(RAISE), third(RAISE)];
    expect(castSpots(state, ctx, e, RAISE, aim)).toEqual(all);
    // A spot nearer the rider than the card's clearance is dropped; one at the clearance is kept.
    bed.rider({ x: all[0]!.x, y: all[0]!.y + num(RAISE, 'spotFromRider_L') });
    expect(castSpots(state, ctx, e, RAISE, aim)).toEqual(all);
    bed.rider({ x: all[0]!.x, y: all[0]!.y + num(RAISE, 'spotFromRider_L') - num(RAISE, 'circleRadius_L') });
    expect(castSpots(state, ctx, e, RAISE, aim)).toEqual(all.slice(1));
    bed.rider({ x: mid(RAISE), y: 0 });
    // The room under LiveAdds: summons of this caster count, another caster's do not, the dead do not.
    const cap = liveAddsCap(ctx, RAISE);
    const other = bed.put(PRIEST.land, PRIEST.name, 'regular', { x: 0, y: mid(RAISE) + mid(RAISE) });
    const own: Enemy[] = [];
    for (let i = 0; i < cap - 1; i++) {
      const c = bed.put(PRIEST.land, PRIEST.swarm, 'regular', { x: 0 - mid(RAISE), y: i });
      c.ai['summon'] = { by: e.id, graceUntil: 0 };
      own.push(c);
    }
    const far = bed.put(PRIEST.land, PRIEST.swarm, 'regular', { x: 0 - mid(RAISE), y: 0 - mid(RAISE) });
    far.ai['summon'] = { by: other.id, graceUntil: 0 };
    expect(liveAdds(state, e)).toBe(cap - 1);
    expect(castSpots(state, ctx, e, RAISE, aim)).toEqual(all.slice(0, 1));
    far.ai['summon'] = { by: e.id, graceUntil: 0 };
    expect(castSpots(state, ctx, e, RAISE, aim)).toEqual([]);
    // At the cap it casts none and walks on.
    keysOf(other).cds[0] = state.clock.tick + ctx.ticks(num(RAISE, 'cooldown_s'));
    bed.step();
    expect(keysOf(e).st).toBe('move');
    expect(cues(bed)).toEqual([]);
    own[0]!.gone = true;
    bed.step();
    expect(keysOf(e).st).toBe('tell');
    expect(cues(bed).length).toBe(1);
    // A place the host's cap refuses bears no add.
    bed.allow.child = () => false;
    bed.step(ctx.ticks(num(RAISE, 'tell_s')));
    expect(adds(bed)).toEqual([]);
    expect(data.number('summoner_live_adds')).toBe(cap);
  });

  it('holds the casts under way to its cap, to the later cap from the later land, and never on the cues of another cast', () => {
    const casting = (later: boolean, apart: number): number => {
      const bed = makeHandBed([summoner]);
      if (later) bed.state.meta.level = { ...bed.state.meta.level, land: num(RAISE, 'capLaterFromLand') };
      bed.rider({ x: mid(RAISE), y: 0 });
      const all: Enemy[] = [];
      for (let i = 0; i <= num(RAISE, 'capLater'); i++) all.push(bed.put(HEXER.land, HEXER.name, 'regular', { x: 0, y: (i - 1) * apart }));
      bed.step();
      expect(castCap(bed.state)).toBe(later ? num(RAISE, 'capLater') : num(RAISE, 'cap'));
      return all.filter((o) => keysOf(o).st === 'tell').length;
    };
    const apart = num(RAISE, 'sideSpot_L') + num(RAISE, 'sideSpot_L') + num(RAISE, 'sideSpot_L');
    expect([casting(false, apart), casting(true, apart)]).toEqual([num(RAISE, 'cap'), num(RAISE, 'capLater')]);
    // Casters on one place: the second cast's spots lie on the first's cues, and it casts none.
    expect(casting(true, 0)).toBe(num(RAISE, 'cap'));
  });

  it('loses a pending cast with its caster, and leaves the adds it made', () => {
    const { bed, e } = bedWith(HEXER, 'regular', RAISE);
    const { state, ctx } = bed;
    bed.step(1 + ctx.ticks(num(RAISE, 'tell_s')));
    const first = adds(bed).length;
    expect(first).toBe(summonerRaiseCount(false));
    bed.step(keysOf(e).until - state.clock.tick + ctx.ticks(num(RAISE, 'recovery_s')) + ctx.ticks(num(RAISE, 'cooldown_s')));
    expect(keysOf(e).st).toBe('tell');
    expect(cues(bed).length).toBeGreaterThan(0);
    bed.kill(e);
    bed.step(ctx.ticks(num(RAISE, 'tell_s')) + 1);
    expect(cues(bed)).toEqual([]);
    expect(adds(bed).length).toBe(first);
  });

  it('walks away nearer than its band, round the rider in it when it cannot cast, and is the module\'s to bring in from beyond it', () => {
    const { bed, e } = bedWith(HEXER, 'regular', RAISE);
    const { state, ctx } = bed;
    const stride = bed.host.stride(e, 'Walk');
    bed.allow.start = false;
    bed.rider({ x: num(RAISE, 'range_L') + stride, y: 0 });
    expect(summoner.think(state, ctx, e, bed.host)).toBe('free');
    expect(e.pos).toEqual({ x: 0, y: 0 });
    bed.rider({ x: num(RAISE, 'rangeFrom_L') - stride, y: 0 });
    expect(summoner.think(state, ctx, e, bed.host)).toBe('busy');
    expect(e.pos.x).toBeCloseTo(0 - stride);
    expect(e.pos.y).toBeCloseTo(0);
    // The retreat (l.362, `summoner_retreat_inside_L`): at Walk, directly away, the rider nearer than that.
    const retreat = ctx.data.number('summoner_retreat_inside_L');
    expect(retreat).toBeLessThan(num(RAISE, 'rangeFrom_L'));
    e.pos = { x: 0, y: 0 };
    bed.rider({ x: retreat - stride, y: 0 });
    expect(summoner.think(state, ctx, e, bed.host)).toBe('busy');
    expect(e.pos.x).toBeCloseTo(0 - stride);
    expect(e.pos.y).toBeCloseTo(0);
    expect([e.vel.x, e.vel.y].map((v) => v / ctx.data.stepHz)).toEqual([expect.closeTo(0 - stride), expect.closeTo(0)]);
    e.pos = { x: 0, y: 0 };
    bed.rider({ x: mid(RAISE), y: 0 });
    expect(summoner.think(state, ctx, e, bed.host)).toBe('busy');
    expect(e.pos.x).toBeCloseTo(0);
    expect(Math.abs(e.pos.y)).toBeCloseTo(stride);
    expect(keysOf(e).st).toBe('move');
  });
});

describe('Rank Raise, elite Summoner', () => {
  it('lays three cues for its longer tell, adds three, and owns more summons', () => {
    const { bed, e } = bedWith(HEXER, 'elite', RANK);
    const { state, ctx } = bed;
    expect(summonerCard(ctx, e)).toBe(RANK);
    expect(castCount(ctx, e, RANK)).toBe(num(RANK, 'count'));
    bed.step();
    expect(places(cues(bed))).toEqual([...sides(RANK), third(RANK)]);
    expect(state.hazards.length).toBe(num(RANK, 'count'));
    expect(cues(bed)[0]!.endAt).toBe(state.clock.tick + ctx.ticks(num(RANK, 'tell_s')));
    bed.step(ctx.ticks(num(RANK, 'tell_s')));
    expect(adds(bed).length).toBe(num(RANK, 'count'));
    expect(liveAddsCap(ctx, RANK)).toBe(num(RANK, 'liveAdds'));
    bed.step(ctx.ticks(num(RANK, 'strike_s')) + ctx.ticks(num(RANK, 'recovery_s')));
    expect(keysOf(e).st).toBe('move');
    expect(keysOf(e).cds[0]).toBe(state.clock.tick + ctx.ticks(num(RANK, 'cooldown_s')));
  });
});

for (const [heading, form] of [[FAIRY, 'regular'], [FAIRY_RANK, 'elite']] as const) {
  describe(heading, () => {
    it('reads its measures by name', () => {
      for (const name of ['rangeFrom_L', 'range_L', 'cooldown_s', 'liveAdds', 'diskRadius_L', 'diskAhead_L', 'spotFromRider_L', 'count', 'tell_s', 'strike_s', 'childGrace_s', 'recovery_s']) expect(num(heading, name), name).toBeGreaterThan(0);
      expect(classOf(heading)).toBe('Graze');
      expect(num(FAIRY_RANK, 'diskRadius_L')).toBeGreaterThan(num(FAIRY, 'diskRadius_L'));
    });

    it('lays its ring as a danger mark with its cues inside, hurts once in the disk on the beat the tell ends, and adds its bodies', () => {
      const { bed, e } = bedWith(WEAVER, form, heading);
      const { state, ctx, data } = bed;
      expect(summonerCard(ctx, e)).toBe(heading);
      bed.step();
      const k = keysOf(e);
      expect(k.st).toBe('tell');
      const ring = state.hazards.filter((h) => h.own['hand'] !== 'summoner.cue');
      expect(ring.length).toBe(1);
      expect(ring[0]!.id).toBe(k.hz);
      expect([ring[0]!.phase, ring[0]!.class, ring[0]!.once]).toEqual(['tell', classOf(heading), true]);
      expect(ring[0]!.raw).toBeGreaterThan(0);
      expect(ring[0]!.shape).toEqual({ kind: 'circle', x: num(heading, 'diskAhead_L'), y: 0, r: num(heading, 'diskRadius_L') });
      expect(ring[0]!.liveAt).toBe(state.clock.tick + ctx.ticks(num(heading, 'tell_s')));
      expect(ring[0]!.endAt - ring[0]!.liveAt).toBe(1);
      const spots = heading === FAIRY ? sides(heading) : [...sides(heading), third(heading)];
      expect(spots.length).toBe(num(heading, 'count'));
      expect(places(cues(bed))).toEqual(spots);
      // The rider in the disk at the snap: one Graze, on that tick, from the ring and not from a cue.
      bed.step(ctx.ticks(num(heading, 'tell_s')) - 1);
      expect(bed.touches).toEqual([]);
      bed.rider({ x: num(heading, 'diskAhead_L'), y: 0 });
      bed.step();
      expect(bed.touches.map((t) => [t.tick, t.id, t.class])).toEqual([[state.clock.tick, ring[0]!.id, classOf(heading)]]);
      expect(adds(bed).map((c) => c.body)).toEqual(spots.map(() => bodyId(data, WEAVER.land, WEAVER.swarm)));
      bed.step(ctx.ticks(num(heading, 'strike_s')));
      expect(bed.touches.length).toBe(1);
      expect(state.hazards).toEqual([]);
    });

    it('lets the rider cross the rim just after the snap while the children rise', () => {
      const { bed } = bedWith(WEAVER, form, heading);
      const edge = num(heading, 'diskAhead_L') + num(heading, 'diskRadius_L') + bed.data.number('rider_hurt_radius_L');
      bed.step();
      bed.step(bed.ctx.ticks(num(heading, 'tell_s')) - 1);
      bed.rider({ x: edge + .01, y: 0 });
      bed.step();
      expect(adds(bed)).toHaveLength(num(heading, 'count'));
      bed.rider({ x: edge - .01, y: 0 });
      bed.step();
      expect(bed.touches).toEqual([]);
      expect(bed.state.hazards).toEqual([]);
    });

    it('cancels the pulse and the births when the caster is killed in the warning', () => {
      const { bed, e } = bedWith(WEAVER, form, heading);
      const { state, ctx } = bed;
      bed.step(ctx.ticks(num(heading, 'tell_s')));
      bed.rider({ x: num(heading, 'diskAhead_L'), y: 0 });
      bed.kill(e);
      bed.step(ctx.ticks(num(heading, 'strike_s')));
      expect(bed.touches).toEqual([]);
      expect(adds(bed)).toEqual([]);
      expect(state.hazards).toEqual([]);
    });
  });
}
