// The beats of a lord's attacks and the ends of his marks on the contract's events (contract 3: V1 and V6
// `attackBeat`; V2 and V7 `hazardEnded`; src/sim/boss/lords/beats.ts and the frame's three wrappers).
// The proof is a second reading: on every tick of a whole fight of each of the eight lords the test looks at
// the state's own list of hazards (never at the frame's lists), works out what began, went live and ended in
// that tick, and holds the events sent against it. Nothing of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { cos, sin } from '../../../../src/core/math';
import { HAZARD_SEENS, seenSpent, shapeBox } from '../../../../src/sim/contract/index';
import type { DamageClass, Hazard, Shape, SimEvent, Vec } from '../../../../src/sim/contract/index';
import { hasLord, lordOf, lordRest } from '../../../../src/sim/boss/lords/frame';
import { marksOf, placeOf, sayMarks } from '../../../../src/sim/boss/lords/beats';
import type { LordStep } from '../../../../src/sim/boss/lords/frame';
import { hit, lordBody, lordFixture, own, tick, toGate, untilStep, warn } from './helpers';
import type { LordFixture } from './helpers';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LANDS = [1, 2, 3, 4, 5, 6, 7, 8].filter((land) => hasLord(land));

type Beat = Extract<SimEvent, { type: 'attackBeat' }>;
type Ended = Extract<SimEvent, { type: 'hazardEnded' }>;

/** A hazard of the lord as the state's list has it at one look. */
interface Seen {
  id: number;
  attack: string;
  cls: DamageClass;
  phase: 'tell' | 'live';
  liveAt: number;
  shape: Shape;
  /** True while its mark is a preview (types.ts, HazardMark.preview). */
  preview: boolean;
  /** True where it is seen and hurts no more (the contract's Hazard.seen, read by seenSpent): its hit landed. */
  landed: boolean;
  /** The number of its cast (the contract's Hazard.group; absent, the hazard is its own group: types.ts, H2). */
  group: number;
}

/**
 * The lord's hazards that stand, read from the state's list alone. A hazard that hurts nobody (Hazard.effect
 * written: an entry mark of a call, O126) is no mark of these beats: its card lays no danger mark and says
 * its tell and its strike off his body with the class 'none', as before the entry marks were hazards
 * (neutral-marks.test.ts holds that no beat and no end is said of one).
 */
function standing(f: LordFixture): Map<number, Seen> {
  const out = new Map<number, Seen>();
  const id = f.state.boss!.enemyId;
  for (const h of f.state.hazards) {
    if (h.owner !== 'boss' || h.ownerId !== id || h.phase === 'spent' || h.effect !== undefined) continue;
    out.set(h.id, { id: h.id, attack: h.attack, cls: h.class, phase: h.phase, liveAt: h.liveAt, shape: JSON.parse(JSON.stringify(h.shape)) as Shape, preview: h.mark?.preview === true, landed: seenSpent(h), group: h.group ?? h.id });
  }
  return out;
}

/** The test's own writing of where a mark lies (beats.ts placeOf and its PICK). */
function middle(s: Shape): Vec {
  if (s.kind === 'capsule') return { x: s.x0 + (s.x1 - s.x0) / 2, y: s.y0 + (s.y1 - s.y0) / 2 };
  if (s.kind === 'sector') {
    const away = s.rInner + (s.rOuter - s.rInner) / 2;
    return { x: s.x + away * cos(s.dir), y: s.y + away * sin(s.dir) };
  }
  return { x: s.x, y: s.y };
}

interface Fought {
  /** What the events said against what the state showed; empty when they always agreed. */
  wrong: string[];
  beats: Beat[];
  ended: Ended[];
  /** The rider's hits by a mark of the lord, by the attack's name. */
  riderHits: Map<string, number>;
  /** The marks that went live, and those of them that went live after the tick their hazard's liveAt names. */
  struck: number;
  late: number;
  /** Tells that began with the plain fallback standing in. */
  fallbacks: number;
}

/**
 * A whole fight from the warning to the ring's end, the rider standing where he started: a steady hit each
 * tick the lord can be hit (a pace of the test, no number of the game). With `rider` the real rider's step
 * follows the lord's, so his marks land on a rider who never moves.
 */
function fight(land: number, rider: boolean): Fought {
  const f = lordFixture({ land, rider });
  warn(f);
  const lord = lordOf(f.ctx, land);
  const names = new Map<string, DamageClass | null>();
  for (const card of Object.values(lord.cards)) names.set(card.name, card.cls);
  const r: Fought = { wrong: [], beats: [], ended: [], riderHits: new Map(), struck: 0, late: 0, fallbacks: 0 };
  const limit = f.ctx.ticks(f.data.number('lord_level_length_s'));
  const perTick = (): number => lordBody(f).maxHp / f.ctx.ticks(100);
  const say = (line: string): void => {
    if (r.wrong.length < 12) r.wrong.push(`land ${land}, tick ${f.state.clock.tick}: ${line}`);
  };
  const liveAtOf = new Map<number, number>();
  const struckOnce = new Set<number>();
  /** The lord's marks after his step of the tick before, before the rider's step and the clean-up. */
  let afterMove = standing(f);
  let seen = f.ctx.events.length;
  for (let n = 0; f.state.boss!.stage !== 'dead'; n++) {
    if (n > limit) throw new Error('the fight never ended');
    const body = lordBody(f);
    const before = { step: own(f).step as LordStep, card: own(f).card };
    // What the rider's step and the clean-up took since the lord's last step: it landed.
    const atStart = standing(f);
    const expectEnded: string[] = [];
    // ONE HIT A CAST (ENEMIES-lords.md l.34; the contract's Hazard.group, types.ts H2: "A landed hit spends
    // every live `once` hazard of its group"): the rider's step takes the live fellows of the mark that
    // landed with it, and of the marks of one cast taken so one ends as a hit, the rest as not hit. Where a
    // mark of the cast stands, seen and hurting no more, that one says the cast's hit at its own end.
    const hitSaid = new Set<number>();
    for (const h of atStart.values()) if (h.landed) hitSaid.add(h.group);
    for (const [id, h] of afterMove) {
      if (atStart.has(id)) continue;
      expectEnded.push(`${h.attack}|${hitSaid.has(h.group) ? 'miss' : 'hit'}`);
      hitSaid.add(h.group);
    }
    if (f.state.boss!.stage !== 'warning' && body.targetable) hit(f, perTick());
    f.state.clock.tick += 1;
    f.modules.boss.move(f.state, f.ctx);
    const now = standing(f);
    const t = f.state.clock.tick;
    const o = own(f);
    // One the lord's step ended: a miss, but for a mark laid to be seen to its strike's end whose hit had
    // landed (the rider's rule left it standing by the word): its one end is said here, and as a hit.
    for (const [id, h] of atStart) if (!now.has(id)) expectEnded.push(`${h.attack}|${h.landed ? 'hit' : 'miss'}`);
    const expectBeats: string[] = [];
    for (const [id, h] of now) {
      const old = atStart.get(id);
      const at = middle(h.shape);
      const line = (beat: string): string => `${id}|${h.attack}|${h.cls}|${beat}|${at.x.toFixed(9)}|${at.y.toFixed(9)}`;
      if (!old) {
        expectBeats.push(line(h.phase === 'tell' ? (h.preview ? 'preview' : 'tell') : 'strike'));
        liveAtOf.set(id, h.liveAt);
      } else if (old.phase === 'tell' && h.phase === 'live') expectBeats.push(line('strike'));
      // events.ts: 'tell' for a mark that was a preview "when its fill starts".
      else if (old.preview && !h.preview && h.phase === 'tell') expectBeats.push(line('tell'));
      if (h.phase === 'live' && (!old || old.phase === 'tell') && !struckOnce.has(id)) {
        struckOnce.add(id);
        r.struck += 1;
        if (t > (liveAtOf.get(id) ?? h.liveAt)) r.late += 1;
      }
    }
    // The beats that lay no mark: a call's tell and strike, every card's recovery after its strike.
    const card = o.card === '' ? null : lord.cards[o.card]!;
    const was = before.card === '' ? null : lord.cards[before.card]!;
    const toldNow = o.step === 'tell' && o.from === t;
    if (toldNow && o.fallback) r.fallbacks += 1;
    if (toldNow && card!.cls === null) expectBeats.push(`-1|${card!.name}|none|tell|${body.pos.x.toFixed(9)}|${body.pos.y.toFixed(9)}|liveAt ${o.until}`);
    if (before.step === 'tell' && o.step === 'strike' && card!.cls === null) expectBeats.push(`-1|${card!.name}|none|strike|${body.pos.x.toFixed(9)}|${body.pos.y.toFixed(9)}`);
    if (before.step === 'strike' && o.step === 'recovery') expectBeats.push(`-1|${was!.name}|${was!.cls ?? 'none'}|recovery|${body.pos.x.toFixed(9)}|${body.pos.y.toFixed(9)}`);

    const gotBeats: string[] = [];
    const gotEnded: string[] = [];
    for (; seen < f.ctx.events.length; seen++) {
      const e = f.ctx.events[seen]!;
      if (e.type === 'riderHit' && e.from === body.id) r.riderHits.set(e.attack, (r.riderHits.get(e.attack) ?? 0) + 1);
      if (e.type === 'attackBeat') {
        r.beats.push(e);
        if (e.id !== body.id || e.body !== body.body) say(`a beat of ${e.attack} names the body ${e.id} ${e.body}`);
        if (!names.has(e.attack)) say(`a beat names ${e.attack}, no card of his`);
        else if ((names.get(e.attack) ?? 'none') !== e.class) say(`a beat of ${e.attack} says the class ${e.class}`);
        if (e.hazard !== -1 && e.liveAt !== undefined) say(`a mark's beat carries liveAt ${e.liveAt}`);
        gotBeats.push(`${e.hazard}|${e.attack}|${e.class}|${e.beat}|${e.pos.x.toFixed(9)}|${e.pos.y.toFixed(9)}${e.liveAt === undefined ? '' : `|liveAt ${e.liveAt}`}`);
      }
      if (e.type === 'hazardEnded' && e.id === body.id) {
        r.ended.push(e);
        if (e.body !== body.body) say(`an end of ${e.attack} names the body ${e.body}`);
        gotEnded.push(`${e.attack}|${e.hit ? 'hit' : 'miss'}`);
      }
    }
    if (gotBeats.sort().join('\n') !== expectBeats.sort().join('\n')) say(`beats sent [${gotBeats.join('; ')}], the state shows [${expectBeats.join('; ')}] (step ${before.step} ${before.card} to ${o.step} ${o.card})`);
    if (gotEnded.sort().join('\n') !== expectEnded.sort().join('\n')) say(`ends sent [${gotEnded.join('; ')}], the state shows [${expectEnded.join('; ')}] (step ${before.step} ${before.card} to ${o.step} ${o.card})`);

    afterMove = now;
    if (f.realRider) f.modules.rider.takeHits(f.state, f.ctx);
    f.modules.enemies.cleanUp(f.state, f.ctx);
  }
  if (afterMove.size > 0) say(`${afterMove.size} marks stand at the fight's end`);
  return r;
}

const fights = new Map<string, Fought>();
const fought = (land: number, rider: boolean): Fought => {
  const key = `${land}|${rider}`;
  if (!fights.has(key)) fights.set(key, fight(land, rider));
  return fights.get(key)!;
};

const count = <T>(list: T[], holds: (x: T) => boolean): number => list.filter(holds).length;

describe('a lord\'s attacks say their beats and his marks their ends (contract 3: attackBeat, hazardEnded)', () => {
  for (const land of LANDS) {
    it(`land ${land}: on every tick of a whole fight the beats and the ends sent are what the state's hazards show, no more and no fewer`, () => {
      const r = fought(land, false);
      expect(r.wrong).toEqual([]);
      // The fight was a fight: marks were told, went live and ended, and cards recovered.
      const marks = new Set(r.beats.filter((b) => b.hazard !== -1).map((b) => b.hazard)).size;
      expect(marks).toBeGreaterThan(0);
      expect(count(r.beats, (b) => b.beat === 'strike' && b.hazard !== -1)).toBeGreaterThan(0);
      expect(count(r.beats, (b) => b.beat === 'recovery')).toBeGreaterThan(0);
      // Every mark that was said says its end once, and none ends as a hit on a rider no mark can reach.
      expect(r.ended.length).toBe(marks);
      expect(count(r.ended, (e) => e.hit)).toBe(0);
      // No mark says its tell twice, and none after its strike.
      const tells = new Map<number, number>();
      const order: string[] = [];
      for (const b of r.beats) {
        if (b.hazard === -1) continue;
        if (b.beat === 'tell') {
          tells.set(b.hazard, (tells.get(b.hazard) ?? 0) + 1);
          if (r.beats.some((x) => x.hazard === b.hazard && x.beat === 'strike' && r.beats.indexOf(x) < r.beats.indexOf(b))) order.push(`${b.attack} ${b.hazard}`);
        }
      }
      expect([...tells.values()].every((n) => n === 1)).toBe(true);
      expect(order).toEqual([]);
    });

    it(`land ${land}: with the real rider standing still, a mark that landed ends as a hit, once for each hit of his the rider took`, () => {
      const r = fought(land, true);
      expect(r.wrong).toEqual([]);
      const hits = new Map<string, number>();
      for (const e of r.ended) if (e.hit) hits.set(e.attack, (hits.get(e.attack) ?? 0) + 1);
      expect([...hits].sort()).toEqual([...r.riderHits].sort());
      expect(count(r.ended, (e) => e.hit)).toBeGreaterThan(0);
    });
  }

  it('MEASURED, logged: the marks that went live after the tick their Hazard.liveAt names (why a mark\'s tell carries no liveAt)', () => {
    let struck = 0;
    let late = 0;
    let fallbacks = 0;
    const lines: string[] = [];
    for (const land of LANDS) {
      const r = fought(land, false);
      struck += r.struck;
      late += r.late;
      fallbacks += r.fallbacks;
      lines.push(`land ${land}: ${r.late} of ${r.struck}`);
    }
    console.log(`LORD BEATS, a whole fight of each lord, the rider standing: marks that went live after their Hazard.liveAt: ${late} of ${struck} (${lines.join('; ')}); tells that began with the plain fallback standing in: ${fallbacks}`);
    expect(struck).toBeGreaterThan(0);
  });
});

describe('the ends a gate, a Rise again and a landed hit say', () => {
  /** A fight of the land brought to a tell with marks standing. */
  function atTell(land: number, rider = false): { f: LordFixture; marks: Hazard[]; from: number } {
    const f = lordFixture({ land, rider });
    warn(f);
    for (let n = 0; ; n++) {
      if (n > f.ctx.ticks(f.data.number('lord_level_length_s'))) throw new Error('no tell with a mark');
      tick(f);
      if (f.state.boss!.stage !== 'fight' || own(f).step !== 'tell') continue;
      const marks = f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent' && h.effect === undefined);
      if (marks.length > 0) return { f, marks, from: f.ctx.events.length };
    }
  }
  const since = (f: LordFixture, from: number): SimEvent[] => f.ctx.events.slice(from).filter((e) => e.type === 'attackBeat' || e.type === 'hazardEnded');

  for (const land of LANDS.filter((x) => x <= 4)) {
    it(`land ${land}: a gate reached in a tell ends every mark on the tick of the hit, none as a hit, and no recovery is said`, () => {
      const { f, marks, from } = atTell(land);
      toGate(f);
      expect(own(f).step).toBe('break');
      const body = lordBody(f);
      expect(since(f, from)).toEqual(marks.map((h) => ({ type: 'hazardEnded', attack: h.attack, hit: false, id: body.id, body: body.body, tick: f.state.clock.tick })));
      const then = f.ctx.events.length;
      untilStep(f, 'tell');
      expect(since(f, then).filter((e) => e.type === 'attackBeat' && e.beat === 'recovery')).toEqual([]);
    });

    it(`land ${land}: a Rise again's rest ends every mark as not hit, the one the rider's step had spent too (the pick of beats.ts)`, () => {
      const { f, marks, from } = atTell(land);
      // As the rider's step leaves a mark that landed: spent, before the lord's next step.
      marks[0]!.phase = 'spent';
      lordRest(f.state, f.ctx, f.data.number('lord_phase_break_s'));
      const body = lordBody(f);
      expect(since(f, from)).toEqual(marks.map((h) => ({ type: 'hazardEnded', attack: h.attack, hit: false, id: body.id, body: body.body, tick: f.state.clock.tick })));
      const then = f.ctx.events.length;
      tick(f);
      expect(since(f, then)).toEqual([]);
    });

    it(`land ${land}: a mark the rider's step spent ends as a hit at the lord's next step, and its fellows of the card as not hit`, () => {
      const { f, marks, from } = atTell(land);
      marks[0]!.phase = 'spent';
      tick(f);
      const body = lordBody(f);
      const ends = since(f, from).filter((e) => e.type === 'hazardEnded');
      expect(ends).toEqual(marks.map((h, i) => ({ type: 'hazardEnded', attack: h.attack, hit: i === 0, id: body.id, body: body.body, tick: f.state.clock.tick })));
    });
  }
});

describe('beats.ts by itself', () => {
  /** Four ids no hazard of the state carries, counted up from the greatest that stands. */
  const freeIds = (f: LordFixture): [number, number, number, number] => {
    const top = f.state.hazards.reduce((most, h) => Math.max(most, h.id), 0);
    return [top + 1, top + 2, top + 3, top + 4];
  };

  it('placeOf: a circle\'s and a ring\'s middle, the middle of a capsule\'s ends, a sector\'s point halfway out on its heading', () => {
    expect(placeOf({ kind: 'circle', x: 3, y: -2, r: 1 })).toEqual({ x: 3, y: -2 });
    expect(placeOf({ kind: 'ring', x: -1, y: 4, rInner: 1, rOuter: 2 })).toEqual({ x: -1, y: 4 });
    expect(placeOf({ kind: 'capsule', x0: 0, y0: 0, x1: 4, y1: -2, r: 1 })).toEqual({ x: 2, y: -1 });
    const p = placeOf({ kind: 'sector', x: 1, y: 1, rInner: 2, rOuter: 6, dir: Math.PI / 2, halfAngle: 1 });
    expect(p.x).toBeCloseTo(1, 12);
    expect(p.y).toBeCloseTo(5, 12);
  });

  it('placeOf: a box\'s middle (CONTRACT 3, H1: a hazard\'s shape is any shape of the contract)', () => {
    expect(placeOf(shapeBox(1, 1, 5, -3, 1))).toEqual({ x: 3, y: -1 });
  });

  it('one hit a cast (ENEMIES-lords.md l.34; Hazard.group): of the marks of one cast found gone at one look one ends as a hit and its fellows as not hit; a mark of another cast, or of none, says its own', () => {
    const f = lordFixture({ land: 1 });
    warn(f);
    const body = lordBody(f);
    const from = f.ctx.events.length;
    // Swept out of the state's list, as the clean-up leaves the marks the rider's step spent: two of one cast
    // (the card under way), one kept of another cast, one kept that carries no number.
    const [a, b, c, d] = freeIds(f);
    const gone = marksOf(f.state, [a, b], 'x', a, [{ id: c, card: 'y', cast: c }, { id: d, card: 'z' }], (code) => code);
    sayMarks(f.state, f.ctx, body, gone, [], false);
    const end = (attack: string, hit: boolean) => ({ type: 'hazardEnded', attack, hit, id: body.id, body: body.body, tick: f.state.clock.tick });
    expect(f.ctx.events.slice(from)).toEqual([end('x', true), end('x', false), end('y', true), end('z', true)]);
  });

  it('one hit a cast: where a mark of the cast is seen to its strike\'s end with the hit landed, its fellows found gone end as not hit, and it says the one hit at its own end', () => {
    const f = lordFixture({ land: 1 });
    warn(f);
    const body = lordBody(f);
    const [seenId, fellow] = freeIds(f);
    const [hurting, spent] = HAZARD_SEENS;
    const h: Hazard = { id: seenId, ownerId: body.id, owner: 'boss', attack: 'a card', class: 'Hit', phase: 'live', shape: { kind: 'circle', x: 2, y: 3, r: 1 }, liveAt: 5, endAt: 9, once: true, own: {}, group: seenId, seen: hurting };
    f.state.hazards.push(h);
    // The rider's rule gave it the word (its own hit, or its fellow's: one group) and took the fellow.
    h.seen = spent;
    const was = marksOf(f.state, [seenId, fellow], 'x', seenId, [], () => 'a card');
    const from = f.ctx.events.length;
    const end = (hit: boolean) => ({ type: 'hazardEnded', attack: 'a card', hit, id: body.id, body: body.body, tick: f.state.clock.tick });
    // The lord's step drops the fellow from his list; the seen mark stands on.
    const stands = marksOf(f.state, [seenId], 'x', seenId, [], () => 'a card');
    sayMarks(f.state, f.ctx, body, was, stands, false);
    expect(f.ctx.events.slice(from).filter((e) => e.type === 'hazardEnded')).toEqual([end(false)]);
    // The strike's end ends it: the cast's one hit.
    sayMarks(f.state, f.ctx, body, stands, [], false);
    expect(f.ctx.events.slice(from).filter((e) => e.type === 'hazardEnded')).toEqual([end(false), end(true)]);
  });

  it('a mark laid and taken back between two looks says nothing; one that stays says its tell, then its strike, then its end, once each', () => {
    const f = lordFixture({ land: 1 });
    warn(f);
    const body = lordBody(f);
    const from = f.ctx.events.length;
    const look = (ids: number[]) => marksOf(f.state, ids, 'x', undefined, [], () => 'named by its code');
    // Nothing stood before, nothing stands after: a placement tried and given up.
    sayMarks(f.state, f.ctx, body, look([]), look([]), false);
    expect(f.ctx.events.length).toBe(from);
    const h: Hazard = { id: 900, ownerId: body.id, owner: 'boss', attack: 'a card', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x: 2, y: 3, r: 1 }, liveAt: 5, endAt: 9, once: true, own: {} };
    f.state.hazards.push(h);
    const none = look([]);
    const told = look([900]);
    sayMarks(f.state, f.ctx, body, none, told, false);
    sayMarks(f.state, f.ctx, body, told, look([900]), false);
    h.phase = 'live';
    const live = look([900]);
    sayMarks(f.state, f.ctx, body, told, live, false);
    sayMarks(f.state, f.ctx, body, live, look([900]), false);
    // Swept out of the state's list, as the clean-up leaves a spent mark: its name comes by its card's code.
    f.state.hazards.pop();
    sayMarks(f.state, f.ctx, body, look([900]), look([]), false);
    const beat = { type: 'attackBeat', id: body.id, hazard: 900, body: body.body, attack: 'a card', class: 'Hit', pos: { x: 2, y: 3 }, tick: f.state.clock.tick };
    expect(f.ctx.events.slice(from)).toEqual([
      { ...beat, beat: 'tell' },
      { ...beat, beat: 'strike' },
      { type: 'hazardEnded', attack: 'named by its code', hit: true, id: body.id, body: body.body, tick: f.state.clock.tick },
    ]);
  });

  it('a mark laid live says its strike and no tell; a mark that leaves the lists while its hazard stands ends by the hazard\'s own name, not hit', () => {
    const f = lordFixture({ land: 1 });
    warn(f);
    const body = lordBody(f);
    const from = f.ctx.events.length;
    const look = (ids: number[]) => marksOf(f.state, ids, 'x', undefined, [], () => 'named by its code');
    const h: Hazard = { id: 901, ownerId: body.id, owner: 'boss', attack: 'a card', class: 'Hit', phase: 'live', shape: { kind: 'circle', x: 2, y: 3, r: 1 }, liveAt: 5, endAt: 9, once: false, own: {} };
    f.state.hazards.push(h);
    const live = look([901]);
    sayMarks(f.state, f.ctx, body, look([]), live, false);
    sayMarks(f.state, f.ctx, body, live, look([]), false);
    expect(f.ctx.events.slice(from)).toEqual([
      { type: 'attackBeat', id: body.id, hazard: 901, body: body.body, attack: 'a card', class: 'Hit', beat: 'strike', pos: { x: 2, y: 3 }, tick: f.state.clock.tick },
      { type: 'hazardEnded', attack: 'a card', hit: false, id: body.id, body: body.body, tick: f.state.clock.tick },
    ]);
  });
});
