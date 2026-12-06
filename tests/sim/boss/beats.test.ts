// The beats of a middle boss (src/sim/boss/beats.ts): the ONE sender of the contract's attackBeat,
// hazardEnded and bossBeat for a giant, the Breaker and the five roles (contract 3: V1, V2, V3, V6, V7;
// src/sim/contract/events.ts; the seam of Dec 3, 2026, 12:54 PM MT, the lead's YES of 12:58 PM MT).
// Every expected value is read off the state the frame left (the hazard, the body's act), the data's cards
// or the data's sound triggers: no name of an attack, no cue and no number is typed here.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_ANY, SOUND_KEY_JOIN, attackCards, bossSignature, kitCards, levels, soundCues, soundEnds, soundTriggers } from '../../../src/data/index';
import * as beatsFile from '../../../src/sim/boss/beats';
import { PIECE_OF, beatsBegin, keyedBeat, kitNameOf, laysNoMark, sayAct, sayBeat, sayKeyedBeat, sayMarks, sayMoment } from '../../../src/sim/boss/beats';
import type { BeatsOwn, Playing } from '../../../src/sim/boss/beats';
import { boss } from '../../../src/sim/boss/index';
import { bodyIdOf } from '../../../src/sim/boss/kit';
import { placeOf } from '../../../src/sim/boss/lords/beats';
import { addPart } from '../../../src/sim/boss/role';
import type { LoopOwn } from '../../../src/sim/boss/role';
import { addHazard, wholeOf } from '../../../src/sim/contract/index';
import { ATTACK_BEATS } from '../../../src/sim/contract/index';
import type { AttackBeat, Ctx, DataId, Hazard, LevelId, SimEvent } from '../../../src/sim/contract/index';
import { NEAR, bossBody, bossFixture, enter, hit, own, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';
import { enter as lordEnter, lordFixture } from './lords/helpers';
import { fightOf } from './role-helpers';

type Beat = Extract<SimEvent, { type: 'attackBeat' }>;
type Ended = Extract<SimEvent, { type: 'hazardEnded' }>;

/** The events said since a place of the list, of the sender's three kinds. */
function saidSince(f: BossFixture, from: number): SimEvent[] {
  return f.ctx.events.slice(from).filter((e) => e.type === 'attackBeat' || e.type === 'hazardEnded' || e.type === 'bossBeat');
}

function beatsOf(events: readonly SimEvent[]): Beat[] {
  return events.filter((e): e is Beat => e.type === 'attackBeat');
}

function endsOf(events: readonly SimEvent[]): Ended[] {
  return events.filter((e): e is Ended => e.type === 'hazardEnded');
}

/** The marks of the boss that stand: every hazard of its own that is not spent and no further piece of another's mark. */
function standing(f: BossFixture): Hazard[] {
  // A fight that is over (a Runner that got away) holds no pieces.
  const pieces = f.state.boss ? own(f).pieces : [];
  return f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent' && !pieces.includes(h.id));
}

/** A mark that stands, by what the state holds: the first of its pieces that stands, and whether any of them is live. */
interface Stood { id: number; first: Hazard; live: boolean }

/** The mark a hazard is a piece of (Hazard.own under PIECE_OF, the number of the mark's first hazard); its own with no such word. */
function markOf(h: Hazard): number {
  const of = h.own[PIECE_OF];
  return typeof of === 'number' ? of : h.id;
}

/** The marks that stand, each once, by its number: the pieces of one mark are one mark (beats.ts, PIECE_OF). */
function stoodMarks(f: BossFixture): Map<number, Stood> {
  const out = new Map<number, Stood>();
  for (const h of standing(f)) {
    const id = markOf(h);
    const m = out.get(id);
    if (!m) out.set(id, { id, first: h, live: h.phase === 'live' });
    else if (h.phase === 'live') m.live = true;
  }
  return out;
}

/** What a watch saw of one mark, off the state alone, and what was said of it. */
interface Seen {
  attack: string;
  /** The tick it was first seen standing, and how; the tick it was first seen live; the tick it was first seen gone. */
  first: number;
  laid: 'tell' | 'preview' | 'live';
  filled: number | null;
  live: number | null;
  gone: number | null;
  said: { beat: string; tick: number }[];
}

/**
 * Plays ticks until a stop, looking at the state after each: what stood, as what, and what was said on that
 * tick. Holds on every tick that the ends said are the marks that went on it, by name, and that every event
 * carries the fight's body. Gives the marks seen and the beats of no hazard.
 */
function watch(f: BossFixture, stop: () => boolean): { marks: Map<number, Seen>; bare: { beat: Beat; tick: number }[] } {
  const marks = new Map<number, Seen>();
  const bare: { beat: Beat; tick: number }[] = [];
  const body = bossBody(f);
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  let was = stoodMarks(f);
  let at = f.ctx.events.length;
  for (let i = 0; i < limit && !stop(); i++) {
    tick(f);
    const now = f.state.clock.tick;
    const said = saidSince(f, at);
    at = f.ctx.events.length;
    const stands = stoodMarks(f);
    for (const m of stands.values()) {
      const h = m.first;
      let seen = marks.get(m.id);
      if (!seen) {
        seen = { attack: h.attack, first: now, laid: m.live ? 'live' : h.mark?.preview === true ? 'preview' : 'tell', filled: null, live: null, gone: null, said: [] };
        marks.set(m.id, seen);
      }
      if (seen.laid === 'preview' && seen.filled === null && !m.live && h.mark?.preview !== true) seen.filled = now;
      if (seen.live === null && m.live) seen.live = now;
    }
    const went: string[] = [];
    for (const [id, m] of was) {
      if (stands.has(id)) continue;
      went.push(m.first.attack);
      const seen = marks.get(id);
      if (seen) seen.gone = now;
    }
    expect(endsOf(said).map((e) => e.attack).sort()).toEqual(went.sort());
    for (const e of said) {
      if (e.type !== 'attackBeat' && e.type !== 'hazardEnded') continue;
      expect(e.id).toBe(body.id);
      expect(e.body).toBe(body.body);
      expect((e as { tick?: number }).tick).toBe(now);
      if (e.type !== 'attackBeat') continue;
      if (e.hazard < 0) {
        bare.push({ beat: e, tick: now });
        continue;
      }
      // The hazard a beat names is the first standing piece of its mark (the hazard itself where the mark is one hazard).
      const mark = [...stands.values()].find((m) => m.first.id === e.hazard);
      const h = mark?.first;
      // A beat of a hazard is said while the hazard stands, under the name, the class and the place it holds.
      expect(h).toBeDefined();
      expect(e.attack).toBe(h!.attack);
      expect(e.class).toBe(h!.effect === undefined ? h!.class : 'none');
      expect(e.pos).toEqual(placeOf(wholeOf(h!.shape)));
      // "On a 'tell' whose sender knows it": the tick the hazard's strike goes live.
      expect(e.liveAt).toBe(e.beat === 'tell' || e.beat === 'preview' ? h!.liveAt : undefined);
      marks.get(mark!.id)!.said.push({ beat: e.beat, tick: now });
    }
    was = stands;
  }
  return { marks, bare };
}

/** What the looking owes of a mark, by what the state showed of it: one beat for each thing that happened, on its tick. */
function owed(seen: Seen): { beat: string; tick: number }[] {
  const out: { beat: string; tick: number }[] = [];
  out.push({ beat: seen.laid === 'live' ? 'strike' : seen.laid, tick: seen.first });
  if (seen.filled !== null) out.push({ beat: 'tell', tick: seen.filled });
  if (seen.laid !== 'live' && seen.live !== null) out.push({ beat: 'strike', tick: seen.live });
  return out;
}

function holdsMarks(marks: Map<number, Seen>): void {
  for (const seen of marks.values()) expect(seen.said).toEqual(owed(seen));
}

describe('keyedBeat and sayKeyedBeat: a beat that is sent only where the data keys it (events.ts l.14: "\'lock\' and \'end\' are sent only by a card whose cue needs them")', () => {
  /** The data's lines under attackBeat, those that start a cue and those that end a loop, each in its three parts. */
  const lines = [...Object.values(soundTriggers.cues), ...Object.values(soundEnds.ends)].flat()
    .filter((l) => l.trigger === 'attackBeat')
    .map((l) => {
      const [body, attack, beat] = l.key.split(SOUND_KEY_JOIN);
      return { body: body!, attack: attack!, beat: beat! as AttackBeat };
    });
  const stranger = 'no-body-of-the-data' as DataId;
  /** The two beats the contract says are sent only where a cue needs them. */
  const NEEDED: readonly AttackBeat[] = ['lock', 'end'];

  it('the data holds such lines, of beats the contract names, and of each of the two beats sent only on need', () => {
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) expect(ATTACK_BEATS).toContain(l.beat);
    for (const beat of NEEDED) expect(lines.some((l) => l.beat === beat), beat).toBe(true);
  });

  it('every line of the data is keyed for its own body; a line of every body is keyed for any', () => {
    for (const l of lines) {
      if (l.body === SOUND_KEY_ANY) expect(keyedBeat(stranger, l.attack, l.beat), `${l.attack} ${l.beat}`).toBe(true);
      else expect(keyedBeat(l.body, l.attack, l.beat), `${l.body} ${l.attack} ${l.beat}`).toBe(true);
    }
  });

  it('a beat sent only on need is keyed for no body, card or beat but those of its lines', () => {
    const key = (body: string, attack: string, beat: string): string => [body, attack, beat].join(SOUND_KEY_JOIN);
    const held = new Set(lines.map((l) => key(l.body, l.attack, l.beat)));
    const bodies = [...new Set(lines.map((l) => l.body))].filter((b) => b !== SOUND_KEY_ANY);
    const needed = lines.filter((l) => NEEDED.includes(l.beat));
    for (const l of needed) {
      // A body the data does not hold; and every body of the data's lines that has no line of this card and beat.
      expect(keyedBeat(stranger, l.attack, l.beat), `${l.attack} ${l.beat}`).toBe(held.has(key(SOUND_KEY_ANY, l.attack, l.beat)));
      for (const b of bodies) {
        const want = held.has(key(b, l.attack, l.beat)) || held.has(key(SOUND_KEY_ANY, l.attack, l.beat)) || held.has(key(b, SOUND_KEY_ANY, l.beat)) || held.has(key(SOUND_KEY_ANY, SOUND_KEY_ANY, l.beat));
        expect(keyedBeat(b, l.attack, l.beat), `${b} ${l.attack} ${l.beat}`).toBe(want);
      }
      // The same body and card, the other beat sent only on need: keyed only where a line of its own says so.
      for (const other of NEEDED) {
        if (other === l.beat) continue;
        const want = held.has(key(l.body, l.attack, other)) || held.has(key(SOUND_KEY_ANY, l.attack, other)) || held.has(key(l.body, SOUND_KEY_ANY, other)) || held.has(key(SOUND_KEY_ANY, SOUND_KEY_ANY, other));
        expect(keyedBeat(l.body, l.attack, other), `${l.body} ${l.attack} ${other}`).toBe(want);
      }
      // A card of no line.
      expect(keyedBeat(l.body, l.attack + l.attack, l.beat)).toBe(false);
    }
  });

  it('sayKeyedBeat says the beat as sayBeat does where the data keys it, and says so; it says nothing where it does not', () => {
    const needed = lines.filter((l) => NEEDED.includes(l.beat) && l.body !== SOUND_KEY_ANY);
    expect(needed.length).toBeGreaterThan(0);
    for (const l of needed) {
      const { ctx, events } = bareCtx();
      const said = bareCtx();
      expect(sayKeyedBeat(ctx, { id: 3, body: l.body }, l.attack, 'none', l.beat, { x: 4, y: 5 })).toBe(true);
      expect(sayKeyedBeat(ctx, { id: 3, body: l.body }, l.attack, 'Heavy', l.beat, { x: 4, y: 5 }, 9)).toBe(true);
      sayBeat(said.ctx, { id: 3, body: l.body }, l.attack, 'none', l.beat, { x: 4, y: 5 });
      sayBeat(said.ctx, { id: 3, body: l.body }, l.attack, 'Heavy', l.beat, { x: 4, y: 5 }, 9);
      expect(events).toEqual(said.events);
      expect(events).toHaveLength(1 + 1);
      expect(sayKeyedBeat(ctx, { id: 4, body: stranger }, l.attack, 'none', l.beat, { x: 4, y: 5 })).toBe(false);
      expect(sayKeyedBeat(ctx, { id: 3, body: l.body }, l.attack + l.attack, 'none', l.beat, { x: 4, y: 5 })).toBe(false);
      expect(events).toHaveLength(1 + 1);
    }
  });
});

describe('a mark laid as several hazards is ONE mark to the look (Hazard.own under PIECE_OF: the number of the mark\'s first hazard)', () => {
  /** A fight in a tell, a look taken so that the memory holds what stands, and a hazard of its own to copy. */
  function begun(): { f: BossFixture; ctx: Ctx; events: SimEvent[]; mem: BeatsOwn; like: Omit<Hazard, 'id'>; who: { id: number; body: DataId } } {
    const f = bossFixture();
    const body = enter(f, 1);
    untilPhase(f, 'tell');
    const { id: _, ...like } = f.state.hazards.find((x) => x.id === own(f).hazard)!;
    const { ctx, events } = bareCtx();
    const who = { id: body.id, body: body.body };
    const mem = { ...beatsBegin(), who };
    sayMarks(f.state, ctx, mem, [], false);
    events.length = 0;
    return { f, ctx, events, mem, like, who };
  }
  /** Lays a mark of `n` hazards in their tell: the first carries no word, each further one the first's number. */
  function lay(s: ReturnType<typeof begun>, n: number): Hazard[] {
    const first = addHazard(s.f.state, { ...s.like, shape: { ...s.like.shape }, phase: 'tell', own: {} });
    const out = [first];
    for (let i = 1; i < n; i++) out.push(addHazard(s.f.state, { ...s.like, shape: { ...s.like.shape }, phase: 'tell', own: { [PIECE_OF]: first.id } }));
    return out;
  }
  const look = (s: ReturnType<typeof begun>, hit = false): SimEvent[] => {
    s.events.length = 0;
    sayMarks(s.f.state, s.ctx, s.mem, [], hit);
    return [...s.events];
  };
  /** A first, a middle and a last: the fewest that holds every case below. No number of the game. */
  const PIECES = 1 + 1 + 1;

  it('one tell for the whole mark, under its first hazard, with the tick that hazard goes live; the memory holds one mark', () => {
    const s = begun();
    const stood = s.mem.marks.length;
    const pieces = lay(s, PIECES);
    const said = look(s);
    expect(beatsOf(said).map((e) => [e.hazard, e.beat, e.liveAt])).toEqual([[pieces[0]!.id, 'tell', pieces[0]!.liveAt]]);
    expect(endsOf(said)).toEqual([]);
    expect(s.mem.marks).toHaveLength(stood + 1);
    expect(s.mem.marks.at(-1)).toEqual({ id: pieces[0]!.id, attack: s.like.attack, phase: 'tell', preview: false });
    expect(JSON.parse(JSON.stringify(s.mem))).toEqual(s.mem);
  });

  it('one strike, on the look that finds the first of its hazards live, and none as the others go live after it', () => {
    const s = begun();
    const pieces = lay(s, PIECES);
    look(s);
    pieces[0]!.phase = 'live';
    expect(beatsOf(look(s)).map((e) => [e.hazard, e.beat])).toEqual([[pieces[0]!.id, 'strike']]);
    for (const p of pieces.slice(1)) {
      p.phase = 'live';
      expect(look(s)).toEqual([]);
    }
  });

  it('a further piece that goes live before the first says the mark\'s one strike', () => {
    const s = begun();
    const pieces = lay(s, PIECES);
    look(s);
    pieces.at(-1)!.phase = 'live';
    expect(beatsOf(look(s)).map((e) => e.beat)).toEqual(['strike']);
    pieces[0]!.phase = 'live';
    expect(look(s)).toEqual([]);
  });

  it('no end while a piece stands, and no second strike when a piece still in its tell goes live after the first is gone; ONE end when the last is gone, as hit or not as the look is told', () => {
    for (const hit of [false, true]) {
      const s = begun();
      const pieces = lay(s, PIECES);
      look(s);
      pieces[0]!.phase = 'live';
      look(s);
      pieces[0]!.phase = 'spent';
      expect(look(s, hit)).toEqual([]);
      for (const p of pieces.slice(1)) {
        p.phase = 'live';
        expect(look(s, hit)).toEqual([]);
      }
      for (const p of pieces.slice(1, -1)) {
        p.phase = 'spent';
        expect(look(s, hit)).toEqual([]);
      }
      pieces.at(-1)!.phase = 'spent';
      expect(look(s, hit)).toEqual([{ type: 'hazardEnded', attack: s.like.attack, hit, id: s.who.id, body: s.who.body }]);
      expect(look(s, hit)).toEqual([]);
    }
  });

  it('two marks of pieces laid at one look are two marks; a hazard that carries no number under the word is a mark of its own', () => {
    const s = begun();
    const one = lay(s, PIECES);
    const two = lay(s, PIECES);
    const lone = addHazard(s.f.state, { ...s.like, shape: { ...s.like.shape }, phase: 'tell', own: { [PIECE_OF]: null } });
    expect(beatsOf(look(s)).map((e) => [e.hazard, e.beat])).toEqual([[one[0]!.id, 'tell'], [two[0]!.id, 'tell'], [lone.id, 'tell']]);
    for (const p of [...one, ...two, lone]) p.phase = 'spent';
    expect(endsOf(look(s))).toHaveLength(1 + 1 + 1);
  });

  it('a piece in `silent` (the frame\'s own pieces of a band) says nothing and holds no mark up', () => {
    const s = begun();
    const pieces = lay(s, PIECES);
    const hush = pieces.slice(1).map((p) => p.id);
    s.events.length = 0;
    sayMarks(s.f.state, s.ctx, s.mem, hush, false);
    expect(beatsOf(s.events).map((e) => [e.hazard, e.beat])).toEqual([[pieces[0]!.id, 'tell']]);
    pieces[0]!.phase = 'spent';
    s.events.length = 0;
    sayMarks(s.f.state, s.ctx, s.mem, hush, false);
    expect(endsOf(s.events)).toHaveLength(1);
  });
});

/** A ctx that only keeps what is emitted, for the sender's calls that read nothing else. */
function bareCtx(): { ctx: Ctx; events: SimEvent[] } {
  const events: SimEvent[] = [];
  return { ctx: { emit: (e: SimEvent) => void events.push(e) } as unknown as Ctx, events };
}

/** Every pairing of a body and a moment the data's sound triggers hold under bossBeat. */
function momentLines(): { cue: string; body: string; moment: string }[] {
  const starts = startLines();
  const held = new Set(starts.map((l) => l.body + SOUND_KEY_JOIN + l.moment));
  // A moment that ends a loop and starts a cue too is one line here.
  return [...starts, ...endLines().filter((l) => !held.has(l.body + SOUND_KEY_JOIN + l.moment))];
}

/** The `bossBeat` lines of one of the data's two tables of the sound: body and moment by the data's join. */
function linesOf(table: Record<string, { trigger: string; key: string }[]>): { cue: string; body: string; moment: string }[] {
  const out: { cue: string; body: string; moment: string }[] = [];
  for (const [cue, lines] of Object.entries(table)) {
    for (const l of lines) {
      if (l.trigger !== 'bossBeat') continue;
      const [body, moment] = l.key.split(SOUND_KEY_JOIN);
      out.push({ cue, body: body!, moment: moment! });
    }
  }
  return out;
}

/** The lines that start a cue (soundTriggers) and the lines that end a loop (soundEnds). */
const startLines = () => linesOf(soundTriggers.cues);
const endLines = () => linesOf(soundEnds.ends);

/** The 72 middle bosses of the data: each row of the bosses' attack tables with its body's id. */
function middleBodies(f: BossFixture): { id: DataId; name: string; land: number; role: string }[] {
  return attackCards.bosses.map((b) => {
    const land = levels.find((l) => l.code === b.land)!.number;
    return { id: bodyIdOf(f.data, land, b.name), name: b.name, land, role: b.role ?? `giant ${b.giantOf ?? ''}` };
  });
}

describe('a kit card\'s tell and strike are said by looking at its hazard (rule 1 of the seam)', () => {
  it('a giant, two loops: every mark says its tell on the tick it is laid, with the tick its strike goes live, its strike on the tick it goes live, and its end on the tick it is gone, once each', () => {
    const f = bossFixture();
    const body = enter(f, 0);
    const from = f.ctx.events.length;
    const seen = watch(f, () => own(f).loop === 2);
    expect(seen.marks.size).toBeGreaterThan(0);
    holdsMarks(seen.marks);
    // Laid in its tell, live after it, gone after that: the three were all seen, and said (holdsMarks, watch).
    for (const m of seen.marks.values()) expect(m.laid).toBe('tell');
    expect([...seen.marks.values()].filter((m) => m.live !== null && m.gone !== null).length).toBeGreaterThan(1);
    // The first beat of the fight, whole: the first mark's tell.
    const first = beatsOf(saidSince(f, from))[0]!;
    const h = f.state.hazards.find((x) => x.id === first.hazard)!;
    expect(first).toEqual({ type: 'attackBeat', id: body.id, hazard: h.id, body: body.body, attack: h.attack, class: h.class, beat: 'tell', pos: placeOf(wholeOf(h.shape)), liveAt: h.liveAt, tick: h.tellAt ?? first.liveAt! - (h.liveAt - (first as { tick?: number }).tick!) });
    // Both of the giant's attacks were played: the kit's added card by its kit name, the inherited move by its own.
    const names = new Set([...seen.marks.values()].map((m) => m.attack));
    expect(names.size).toBe(attackCards.bosses.find((b) => b.giantOf !== undefined)!.attacks.length);
    expect([...names].filter((n) => Object.values(kitCards).some((c) => c.name === n))).toHaveLength(1);
    // An end the boss made itself is no hit.
    for (const e of endsOf(saidSince(f, from))) expect(e).toMatchObject({ type: 'hazardEnded', attack: e.attack, hit: false, id: body.id, body: body.body });
  });

  it('the Breaker, plain and stronger, two loops: the same of each of its cards; each run of a Twin Charge is a mark of its own', () => {
    for (const strong of [false, true]) {
      const where = fightOf('Breaker', strong);
      const f = bossFixture({ level: where.level });
      enter(f, where.fight);
      const seen = watch(f, () => own(f).loop === 2);
      holdsMarks(seen.marks);
      const names = new Set([...seen.marks.values()].map((m) => m.attack));
      const cards = (['B1', 'B2', 'B3', 'B4'] as const).filter((c) => names.has(kitCards[c].name));
      expect(cards).toEqual(strong ? ['B1', 'B2', 'B3', 'B4'] : ['B1', 'B2', 'B3']);
      for (const n of names) expect(Object.values(kitCards).some((c) => c.name === n)).toBe(true);
    }
  });

  it('a mark another module\'s step spent (the rider\'s, on a hit that landed) ends as a hit at the next look; the boss\'s own end is none', () => {
    const f = bossFixture();
    const body = enter(f, 1);
    untilPhase(f, 'strike');
    const h = f.state.hazards.find((x) => x.id === own(f).hazard)!;
    expect(h.phase).toBe('live');
    const from = f.ctx.events.length;
    // The rider's step 10 spends a hazard that landed (src/sim/rider/index.ts); here the test does it in its place.
    h.phase = 'spent';
    expect(saidSince(f, from)).toEqual([]);
    tick(f);
    expect(endsOf(saidSince(f, from))).toEqual([{ type: 'hazardEnded', attack: h.attack, hit: true, id: body.id, body: body.body, tick: f.state.clock.tick }]);
    // Said once: no further end of it.
    until(f, () => own(f).phase === 'tell', 'the next tell');
    expect(endsOf(saidSince(f, from))).toHaveLength(1);
  });

  it('a Rise again: the marks it spends end on its call as not hit, the attack cut says no strike and no recovery, and the loop\'s first attack is told anew', () => {
    const f = bossFixture();
    const body = enter(f, 1);
    untilPhase(f, 'tell');
    const cut = f.state.hazards.find((x) => x.id === own(f).hazard)!;
    const from = f.ctx.events.length;
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(saidSince(f, from)).toEqual([{ type: 'hazardEnded', attack: cut.attack, hit: false, id: body.id, body: body.body, tick: f.state.clock.tick }]);
    untilPhase(f, 'tell');
    const again = f.state.hazards.find((x) => x.id === own(f).hazard)!;
    expect(again.id).not.toBe(cut.id);
    expect(again.attack).toBe(cut.attack);
    const said = saidSince(f, from).slice(1);
    expect(beatsOf(said).map((e) => [e.hazard, e.beat])).toEqual([[again.id, 'tell']]);
    expect(endsOf(said)).toEqual([]);
  });

  it('a mark the knight\'s fall spent before the Rise again ends as not hit too (the PICK of beats.ts)', () => {
    const f = bossFixture();
    const body = enter(f, 1);
    untilPhase(f, 'strike');
    const h = f.state.hazards.find((x) => x.id === own(f).hazard)!;
    const from = f.ctx.events.length;
    h.phase = 'spent';
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(saidSince(f, from)).toEqual([{ type: 'hazardEnded', attack: h.attack, hit: false, id: body.id, body: body.body, tick: f.state.clock.tick }]);
  });

  it('the boss\'s death: its marks end on the hit\'s own call, under its body, and nothing is said after', () => {
    const f = bossFixture();
    const body = enter(f, 1);
    untilPhase(f, 'tell');
    const h = f.state.hazards.find((x) => x.id === own(f).hazard)!;
    const who = { id: body.id, body: body.body };
    const from = f.ctx.events.length;
    expect(hit(f, body.hp).killed).toBe(true);
    expect(saidSince(f, from)).toEqual([{ type: 'hazardEnded', attack: h.attack, hit: false, ...who, tick: f.state.clock.tick }]);
    const after = f.ctx.events.length;
    for (let i = 0; i < f.ctx.ticks(f.data.number('revive_boss_rest_s')); i++) tick(f);
    expect(saidSince(f, after)).toEqual([]);
  });

  it('a mark another module\'s step spent just before a hit on the boss ends as a hit on the hit\'s own call, before what the hit ends', () => {
    const f = bossFixture();
    const body = enter(f, 1);
    untilPhase(f, 'strike');
    const h = f.state.hazards.find((x) => x.id === own(f).hazard)!;
    const who = { id: body.id, body: body.body };
    const from = f.ctx.events.length;
    h.phase = 'spent';
    expect(hit(f, body.hp).killed).toBe(true);
    expect(saidSince(f, from)).toEqual([{ type: 'hazardEnded', attack: h.attack, hit: true, ...who, tick: f.state.clock.tick }]);
  });

  it('the look reads the boss\'s own marks alone, and says a mark that hurts nothing under no class', () => {
    const f = bossFixture();
    const body = enter(f, 1);
    untilPhase(f, 'tell');
    const { id: _, ...like } = f.state.hazards.find((x) => x.id === own(f).hazard)!;
    // The other owner a hazard may have (types.ts, Hazard.owner).
    const other: Hazard['owner'] = 'enemies';
    const { ctx, events } = bareCtx();
    const mem = { ...beatsBegin(), who: { id: body.id, body: body.body } };
    sayMarks(f.state, ctx, mem, [], false);
    events.length = 0;
    const theirs = addHazard(f.state, { ...like, shape: { ...like.shape }, owner: other, own: {} });
    const mild = addHazard(f.state, { ...like, shape: { ...like.shape }, effect: 'none', own: {} });
    const hurts = addHazard(f.state, { ...like, shape: { ...like.shape }, own: {} });
    sayMarks(f.state, ctx, mem, [], false);
    expect(beatsOf(events).map((e) => [e.hazard, e.class, e.beat])).toEqual([[mild.id, 'none', 'tell'], [hurts.id, like.class, 'tell']]);
    expect(like.class).not.toBe('none');
    // Gone, the other's says no end either.
    events.length = 0;
    for (const x of [theirs, mild, hurts]) x.phase = 'spent';
    sayMarks(f.state, ctx, mem, [], false);
    expect(events).toEqual([
      { type: 'hazardEnded', attack: like.attack, hit: false, id: body.id, body: body.body },
      { type: 'hazardEnded', attack: like.attack, hit: false, id: body.id, body: body.body },
    ]);
  });

  it('a Runner that got away: a mark that stood as it left ends on that tick as not hit, under its body, and nothing is said after', () => {
    const where = fightOf('Runner', false);
    const play = (): { f: BossFixture; body: ReturnType<typeof enter>; first: number } => {
      const f = bossFixture({ level: where.level });
      const first = f.state.clock.tick;
      return { f, body: enter(f, where.fight), first };
    };
    // The tick of the escape, measured on one fight; the same fight again, stopped one tick before it.
    const one = play();
    until(one.f, () => one.f.state.boss === null, 'the Runner got away');
    expect(one.f.calls.killed).toEqual([]);
    // A mark as a boss lays one: a giant's, in its tell.
    const giant = bossFixture();
    enter(giant, 1);
    untilPhase(giant, 'tell');
    const seen = giant.state.hazards.find((x) => x.id === own(giant).hazard)!;
    const { f, body, first } = play();
    while (f.state.clock.tick - first < one.f.state.clock.tick - one.first - 1) tick(f);
    expect(f.state.boss).not.toBeNull();
    expect(standing(f)).toEqual([]);
    // A mark of its own stands as it leaves.
    const { id: _, ...like } = seen;
    const mark = addHazard(f.state, { ...like, shape: { ...seen.shape }, ownerId: body.id, own: {} });
    const who = { id: body.id, body: body.body };
    const from = f.ctx.events.length;
    tick(f);
    expect(f.state.boss).toBeNull();
    const now = f.state.clock.tick;
    expect(saidSince(f, from)).toEqual([
      { type: 'attackBeat', ...who, hazard: mark.id, attack: mark.attack, class: mark.class, beat: 'tell', pos: placeOf(wholeOf(mark.shape)), liveAt: mark.liveAt, tick: now },
      { type: 'hazardEnded', attack: mark.attack, hit: false, ...who, tick: now },
    ]);
    const after = f.ctx.events.length;
    for (let i = 0; i < f.ctx.ticks(f.data.number('revive_boss_rest_s')); i++) tick(f);
    expect(saidSince(f, after)).toEqual([]);
  });

  it('a lord\'s fight is the lords\' own (lords/frame.ts): a hit that reaches this frame in one, on a body that is no lord, says nothing here', () => {
    const f = lordFixture();
    const lord = lordEnter(f);
    const part = addPart(f.state, f.ctx, lord, 'a part', { x: lord.pos.x, y: lord.pos.y }, lord.radius, lord.hp);
    const from = f.ctx.events.length;
    const out = f.modules.boss.damage(f.state, f.ctx, part, { enemyId: part.id, amount: part.hp / 2, weapon: 'a-weapon' as DataId, crit: false });
    expect(out.dealt).toBe(lord.hp / 2);
    expect(f.ctx.events.slice(from).filter((e) => e.type === 'attackBeat' || e.type === 'hazardEnded' || e.type === 'bossBeat')).toEqual([]);
  });

  it('the fight\'s memory is plain values: a copy of it by JSON is the same, so a checkpoint holds it', () => {
    const f = bossFixture();
    enter(f, 1);
    untilPhase(f, 'strike');
    const mem = own(f).beats;
    expect(mem.marks.length).toBeGreaterThan(0);
    expect(JSON.parse(JSON.stringify(mem))).toEqual(mem);
  });
});

describe('a card\'s recovery, and the tell and strike of a card that lays no mark, are said off what the body plays', () => {
  it('a giant and the Breaker: one recovery an attack, on the first tick the body recovers, with no hazard, at the body\'s place, under the attack\'s name and class', () => {
    for (const fight of [0, 1]) {
      const f = bossFixture();
      const body = enter(f, fight);
      let was = body.act!.state;
      let last: Hazard | undefined;
      const owes: { tick: number; attack: string; cls: string; pos: { x: number; y: number } }[] = [];
      const from = f.ctx.events.length;
      const limit = f.ctx.ticks(f.data.number('level_length_s'));
      for (let i = 0; i < limit && own(f).loop < 2; i++) {
        tick(f);
        last = f.state.hazards.find((x) => x.id === own(f).hazard) ?? last;
        const act = body.act!;
        if (act.state === 'recover' && was !== 'recover') owes.push({ tick: f.state.clock.tick, attack: last!.attack, cls: last!.class, pos: { ...body.pos } });
        was = act.state;
      }
      expect(owes.length).toBeGreaterThan(0);
      const said = beatsOf(saidSince(f, from)).filter((e) => e.beat === 'recovery');
      expect(said).toEqual(owes.map((o) => ({ type: 'attackBeat', id: body.id, hazard: -1, body: body.body, attack: o.attack, class: o.cls, beat: 'recovery', pos: o.pos, tick: o.tick })));
      // No beat of no hazard but the recoveries: every card of these two lays its mark.
      expect(beatsOf(saidSince(f, from)).filter((e) => e.hazard < 0 && e.beat !== 'recovery')).toEqual([]);
    }
  });

  it('a Wall Stun is the recovery of the Charge that reached the wall: said once, on its first tick', () => {
    const f = bossFixture();
    const body = enter(f, 1);
    const from = f.ctx.events.length;
    untilPhase(f, 'wallStun');
    const now = f.state.clock.tick;
    expect(body.act!.since).toBe(now);
    const recoveries = beatsOf(saidSince(f, from)).filter((e) => e.beat === 'recovery');
    expect(recoveries[recoveries.length - 1]!.attack).toBe(kitCards[body.act!.card as 'B1'].name);
    const count = recoveries.length;
    until(f, () => own(f).phase !== 'wallStun', 'the Wall Stun\'s end');
    until(f, () => own(f).phase === 'tell', 'the next tell');
    expect(beatsOf(saidSince(f, from)).filter((e) => e.beat === 'recovery')).toHaveLength(count);
  });

  it('the Warlord\'s two calls lay no mark: each says its tell with the tick its tell ends, its strike and its recovery off the body; Call to Arms, with no strike of its own time, strikes on the first tick of its recovery', () => {
    const where = fightOf('Warlord', false);
    const f = bossFixture({ level: where.level });
    const body = enter(f, where.fight);
    const bare = Object.entries(kitCards).filter(([code]) => laysNoMark(code));
    expect(bare.map(([, c]) => c.who)).toEqual(bare.map(() => 'Warlord'));
    expect(bare.length).toBeGreaterThan(1);
    const names = new Map(bare.map(([code, c]) => [c.name, code]));
    const loop = (): LoopOwn => Object.values(f.state.boss!.own).find((x): x is never => typeof x === 'object' && x !== null && 'phase' in x && 'card' in x) as unknown as LoopOwn;
    until(f, () => own(f).phase === 'role', 'the entry\'s end');
    const owes: string[] = [];
    const says: string[] = [];
    let was = { state: body.act!.state as string, card: body.act!.card };
    let at = f.ctx.events.length;
    const played = new Set<string>();
    let noStrike = 0;
    until(f, () => {
      tick(f);
      const act = body.act!;
      const now = f.state.clock.tick;
      const name = kitNameOf(act.card);
      if (names.has(name) && (act.state !== was.state || act.card !== was.card)) {
        played.add(act.card);
        if (act.state === 'tell') owes.push(`${now} tell ${name} ${act.until}`);
        if (act.state === 'strike') owes.push(`${now} strike ${name}`);
        if (act.state === 'recover') {
          // Straight from the tell: the strike is the recovery's first tick.
          if (was.state === 'tell') {
            owes.push(`${now} strike ${name}`);
            noStrike += 1;
          }
          owes.push(`${now} recovery ${name}`);
        }
      }
      was = { state: act.state, card: act.card };
      for (const e of beatsOf(saidSince(f, at))) {
        if (!names.has(e.attack)) continue;
        expect(e).toMatchObject({ id: body.id, body: body.body, hazard: -1, class: 'none', pos: body.pos });
        says.push(`${now} ${e.beat} ${e.attack}${e.liveAt === undefined ? '' : ` ${e.liveAt}`}`);
      }
      at = f.ctx.events.length;
      return played.size === bare.length && loop().loop >= 2;
    }, 'both calls played over two loops');
    expect(says).toEqual(owes);
    expect(noStrike).toBeGreaterThan(0);
    // No hazard of the boss ever carried a call's name.
    expect(f.state.hazards.filter((h) => h.owner === 'boss' && names.has(h.attack))).toEqual([]);
  });

  describe('sayAct, step by step', () => {
    const body = { id: 7, body: 'a-body' as DataId, pos: { x: 1, y: 2 }, gone: false };
    const laying = Object.keys(kitCards).find((c) => !laysNoMark(c))!;
    const bare = Object.keys(kitCards).find((c) => laysNoMark(c))!;
    const play = (mem: BeatsOwn, steps: [Playing['state'], string][]): string[] => {
      const { ctx, events } = bareCtx();
      steps.forEach(([state, card], i) => sayAct(ctx, body, mem, { state, card, attack: kitNameOf(card), until: i }));
      return beatsOf(events).map((e) => `${e.beat} ${e.attack}`);
    };
    const n = (code: string): string => kitNameOf(code);

    it('a card that lays its mark says its recovery alone, once, though its tell and strike come twice (a Twin Charge, a Pounce Chain)', () => {
      expect(play(beatsBegin(), [['tell', laying], ['strike', laying], ['tell', laying], ['strike', laying], ['recover', laying], ['recover', laying], ['move', '']]))
        .toEqual([`recovery ${n(laying)}`]);
    });

    it('a phase of no attack between a recovery\'s two parts begins no new attack (a stun laid over an open recovery): one recovery', () => {
      expect(play(beatsBegin(), [['strike', laying], ['recover', laying], ['move', ''], ['recover', laying], ['move', ''], ['tell', laying], ['strike', laying], ['recover', laying]]))
        .toEqual([`recovery ${n(laying)}`, `recovery ${n(laying)}`]);
      expect(play(beatsBegin(), [['tell', bare], ['recover', bare], ['move', ''], ['recover', bare]])).toEqual([`tell ${n(bare)}`, `strike ${n(bare)}`, `recovery ${n(bare)}`]);
    });

    it('a card that lays no mark: tell, strike and recovery once each; the same card after its recovery is a new attack', () => {
      expect(play(beatsBegin(), [['tell', bare], ['tell', bare], ['strike', bare], ['strike', bare], ['recover', bare], ['recover', bare], ['tell', bare], ['strike', bare], ['recover', bare]]))
        .toEqual([`tell ${n(bare)}`, `strike ${n(bare)}`, `recovery ${n(bare)}`, `tell ${n(bare)}`, `strike ${n(bare)}`, `recovery ${n(bare)}`]);
    });

    it('a tell that was cut is told again after a phase of no attack (the body rests through a Rise again)', () => {
      expect(play(beatsBegin(), [['tell', bare], ['move', ''], ['tell', bare]])).toEqual([`tell ${n(bare)}`, `tell ${n(bare)}`]);
      expect(play(beatsBegin(), [['tell', bare], ['strike', bare], ['move', ''], ['tell', bare], ['strike', bare]]))
        .toEqual([`tell ${n(bare)}`, `strike ${n(bare)}`, `tell ${n(bare)}`, `strike ${n(bare)}`]);
    });

    it('a phase with no card says nothing (a signature\'s own beat: its file says it)', () => {
      expect(play(beatsBegin(), [['tell', ''], ['strike', ''], ['recover', '']])).toEqual([]);
    });

    it('a body that is gone says nothing of what its act still holds', () => {
      const { ctx, events } = bareCtx();
      const mem = beatsBegin();
      for (const state of ['tell', 'strike', 'recover'] as const) sayAct(ctx, { ...body, gone: true }, mem, { state, card: bare, attack: n(bare), until: 0 });
      expect(events).toEqual([]);
      expect(mem).toEqual(beatsBegin());
    });
  });
});

describe('sayBeat and sayMoment, the calls of a file whose beat or moment has no hazard (rules 2 and 3 of the seam)', () => {
  it('sayBeat says one beat of no hazard, at the place given, with the tick it goes live when given', () => {
    const { ctx, events } = bareCtx();
    const who = { id: 3, body: 'a-body' as DataId };
    const name = Object.values(kitCards)[0]!.name;
    sayBeat(ctx, who, name, 'none', 'tell', { x: 4, y: 5 }, 9);
    sayBeat(ctx, who, name, 'Hit', 'strike', { x: 4, y: 5 });
    expect(events).toEqual([
      { type: 'attackBeat', id: 3, hazard: -1, body: 'a-body', attack: name, class: 'none', beat: 'tell', pos: { x: 4, y: 5 }, liveAt: 9 },
      { type: 'attackBeat', id: 3, hazard: -1, body: 'a-body', attack: name, class: 'Hit', beat: 'strike', pos: { x: 4, y: 5 } },
    ]);
  });

  it('sayMoment sends a moment where the data pairs it with the body, or with every body, and nowhere else', () => {
    const lines = momentLines();
    const own = lines.find((l) => l.body !== SOUND_KEY_ANY)!;
    const any = lines.find((l) => l.body === SOUND_KEY_ANY)!;
    // A cue of a family: the same moment under more than one body.
    const family = lines.find((l) => l.body !== SOUND_KEY_ANY && lines.some((o) => o.moment === l.moment && o.body !== l.body))!;
    const others = lines.filter((l) => l.moment === family.moment).map((l) => l.body);
    const stranger = lines.find((l) => l.body !== SOUND_KEY_ANY && !others.includes(l.body) && l.body !== own.body)!.body;
    const { ctx, events } = bareCtx();
    sayMoment(ctx, { id: 1, body: own.body }, own.moment);
    sayMoment(ctx, { id: 2, body: stranger }, own.moment, family.moment);
    sayMoment(ctx, { id: 3, body: stranger }, any.moment);
    sayMoment(ctx, { id: 4, body: others[0]! }, family.moment);
    sayMoment(ctx, { id: 5, body: others[1]! }, family.moment, own.moment + own.moment);
    expect(lines.some((l) => l.body === stranger && l.moment === own.moment)).toBe(false);
    expect(events).toEqual([
      { type: 'bossBeat', id: 1, body: own.body, moment: own.moment },
      { type: 'bossBeat', id: 3, body: stranger, moment: any.moment },
      { type: 'bossBeat', id: 4, body: others[0], moment: family.moment },
      { type: 'bossBeat', id: 5, body: others[1], moment: family.moment },
    ]);
  });

  it('the loose chain worn on a body, a family\'s cue whose bodies more than one file plays, is said through one call that beats.ts exports (sayChain): the moment for each body the data keys it to, nothing for another', () => {
    // The lead's ruling of Dec 4, 2026, 8:58 PM MT, (c): "one call exported by beats.ts, the moment named at
    // that one place", so that the frame says it for a Breaker's and a giant's body and a role's file for its own.
    const say = (beatsFile as Record<string, unknown>)['sayChain'] as ((ctx: Ctx, body: { id: number; body: DataId }) => void) | undefined;
    expect(typeof say).toBe('function');
    // The family's lines, known by the plan's own words of its cue (game-plan/sound/cues.tsv, when it plays).
    const chain = /the body coils, steps or flies/;
    const lines = momentLines().filter((l) => chain.test(String((soundCues as Record<string, Record<string, string | number | null>>)[l.cue]?.['plays_when'] ?? '')));
    expect(lines.length).toBeGreaterThan([say].length);
    expect(new Set(lines.map((l) => l.moment)).size).toBe([say].length);
    const stranger = momentLines().find((l) => l.body !== SOUND_KEY_ANY && !lines.some((o) => o.body === l.body))!.body;
    const { ctx, events } = bareCtx();
    lines.forEach((l, i) => say!(ctx, { id: i, body: l.body as DataId }));
    say!(ctx, { id: lines.length, body: stranger as DataId });
    expect(events).toEqual(lines.map((l, i) => ({ type: 'bossBeat', id: i, body: l.body, moment: l.moment })));
  });
});

describe('one sender, each cue named at one place', () => {
  const folder = join(__dirname, '../../../src/sim/boss');
  const files = readdirSync(folder).filter((n) => n.endsWith('.ts'));

  it('no file of the middle bosses but beats.ts emits attackBeat, hazardEnded or bossBeat', () => {
    expect(files).toContain('beats.ts');
    const emits = /type:\s*'(attackBeat|hazardEnded|bossBeat)'/;
    const senders = files.filter((n) => emits.test(readFileSync(join(folder, n), 'utf8')));
    expect(senders).toEqual(['beats.ts']);
  });

  it('sayMoment sends a moment that only ends a loop (soundEnds), as one that starts a cue', () => {
    // Each `bossBeat` line of the loops' ends, said for its own body (for any body where the data keys it to every body).
    const ends = endLines();
    expect(ends.length).toBeGreaterThan(0);
    const starts = new Set(startLines().map((l) => l.body + SOUND_KEY_JOIN + l.moment));
    const f = bossFixture();
    const stranger = middleBodies(f)[0]!.id;
    let only = 0;
    ends.forEach((l, at) => {
      const { ctx, events } = bareCtx();
      const body = (l.body === SOUND_KEY_ANY ? stranger : l.body) as DataId;
      sayMoment(ctx, { id: at, body }, l.moment);
      expect(events, `${l.cue}: ${l.body} ${l.moment}`).toEqual([{ type: 'bossBeat', id: at, body, moment: l.moment }]);
      if (!starts.has(l.body + SOUND_KEY_JOIN + l.moment)) only += 1;
    });
    console.log(`READING bossBeat lines that end a loop: ${ends.length}, of them ${only} start no cue`);
  });

  it('every moment a file names in a call of sayMoment is one the data holds, and no moment is named at two places; the rest are listed as OWED', () => {
    const lines = momentLines();
    const f = bossFixture();
    const bodies = middleBodies(f);
    expect(bodies).toHaveLength(attackCards.counts.bosses.cards);
    const known = new Set(lines.map((l) => l.moment));
    // `named`: the files that say a moment. `typed`: the places its word is typed at.
    const named = new Map<string, string[]>();
    const typed = new Map<string, string[]>();
    // A moment is named in a call of sayMoment by its word, or by a word of the file's own that stands for
    // it (`const SNIFF = 'B033';` and `sayMoment(ctx, body, SNIFF)`): both are read. A thing given to the
    // call that is neither is told, so that no sender goes unread.
    const unread: string[] = [];
    const givenOf = (n: string, text: string, inner: string): string[] => {
      const words = new Map<string, string>();
      for (const made of text.matchAll(/^(?:export )?const ([A-Z][A-Z0-9_]*) = '([^']+)';/gm)) words.set(made[1]!, made[2]!);
      const out: string[] = [];
      // What the call is given after the two it always is: the ctx and the body.
      for (const g of inner.split(',').map((x) => x.trim()).slice(['ctx', 'body'].length)) {
        const word = /^'([^']+)'$/.exec(g)?.[1] ?? words.get(g);
        if (word === undefined) {
          unread.push(`${n}: ${g}`);
          continue;
        }
        expect(known.has(word), `${n} names the moment ${word}, which the data's sound triggers do not hold`).toBe(true);
        out.push(word);
      }
      return out;
    };
    // beats.ts itself types a moment only in a call it exports for a family's cue whose bodies more than one
    // file plays (`export function sayChain(ctx, body): void { sayMoment(ctx, body, '...'); }`): the word
    // is typed there, and the files that call it are the ones that say it.
    const own = readFileSync(join(folder, 'beats.ts'), 'utf8');
    const shared = [...own.matchAll(/export function (\w+)\([^)]*\): void \{\s*sayMoment\(([^;]*?)\);\s*\}/g)]
      .map((m) => ({ call: m[1]!, moments: givenOf('beats.ts', own, m[2]!) }));
    expect([...own.matchAll(/sayMoment\(([^;]*?)\);/g)]).toHaveLength(shared.length);
    for (const call of shared) for (const word of call.moments) typed.set(word, [...(typed.get(word) ?? []), 'beats.ts']);
    for (const n of files) {
      if (n === 'beats.ts') continue;
      const text = readFileSync(join(folder, n), 'utf8');
      for (const call of text.matchAll(/sayMoment\(([^;]*?)\);/g)) {
        for (const word of givenOf(n, text, call[1]!)) {
          named.set(word, [...(named.get(word) ?? []), n]);
          typed.set(word, [...(typed.get(word) ?? []), n]);
        }
      }
      for (const call of shared) {
        if (!new RegExp(`\\b${call.call}\\(`).test(text)) continue;
        for (const word of call.moments) named.set(word, [...(named.get(word) ?? []), n]);
      }
    }
    expect(unread).toEqual([]);
    for (const [moment, where] of typed) expect(where, `the moment ${moment} is named at more than one place`).toHaveLength(1);
    // The lines of the 72 middle bosses, and of every body: named, or owed by the body's owner.
    const mine = lines.filter((l) => l.body === SOUND_KEY_ANY || bodies.some((b) => b.id === l.body));
    // A file says a moment for the bodies it plays alone: a role's file (`<role>.ts`, `<role>-la<land>.ts`)
    // for that role's, the frame (index.ts) for a Breaker's and a giant's, whose kits it plays itself. So a
    // family's cue that one file names is still owed for its bodies of another file's (the chain worn on a
    // body: the frame says it, and the Ember Wyrm is a Skylord).
    const plays = (file: string, role: string): boolean => {
      const word = /^([a-z]+)(?:-la[0-9]+)?\.ts$/.exec(file)?.[1] ?? '';
      const roles = [...new Set(bodies.map((x) => x.role).filter((r) => !r.startsWith('giant')))];
      const own = roles.find((r) => r.toLowerCase() === word);
      if (own !== undefined) return role === own;
      if (file === 'index.ts') return role === 'Breaker' || role.startsWith('giant');
      return true;
    };
    const sent = (l: { body: string; moment: string }): boolean => {
      const b = bodies.find((x) => x.id === l.body);
      return (named.get(l.moment) ?? []).some((file) => b === undefined || plays(file, b.role));
    };
    const owedLines = mine.filter((l) => !sent(l));
    // A file types a moment only for bodies it plays: a cue the data keys to a body of another file's is
    // typed in beats.ts, in a call that both files use (the lead's ruling of Dec 4, 2026, 8:58 PM MT, (c)).
    const astray: string[] = [];
    for (const [moment, where] of typed) {
      for (const file of where) {
        if (file === 'beats.ts') continue;
        for (const l of mine.filter((x) => x.moment === moment)) {
          const b = bodies.find((x) => x.id === l.body);
          if (b !== undefined && !plays(file, b.role)) astray.push(`${file} types ${moment}, keyed to ${b.name} too, a ${b.role}'s`);
        }
      }
    }
    expect(astray).toEqual([]);
    const by = new Map<string, string[]>();
    const byLand = new Map<string, number>();
    for (const l of owedLines) {
      const b = bodies.find((x) => x.id === l.body);
      const key = b ? `LA${b.land} ${b.role} (${b.name})` : 'every body';
      by.set(key, [...(by.get(key) ?? []), l.moment]);
      const land = b ? `land ${b.land}` : 'every body';
      byLand.set(land, (byLand.get(land) ?? 0) + 1);
    }
    console.log(`READING bossBeat lines of the middle bosses: ${mine.length} lines (${new Set(mine.map((l) => l.moment)).size} moments), ${mine.length - owedLines.length} named, ${owedLines.length} OWED (no sender)\n` +
      `  BY LAND: ${[...byLand].sort().map(([k, v]) => `${k} ${v}`).join(', ')}\n` +
      [...by].sort().map(([k, v]) => `  ${k}: ${v.join(' ')}`).join('\n'));
    expect(mine.length).toBeGreaterThan(0);
  });
});

/**
 * The time a test that rides every fight of the data may take: a test's own clock, no number of the game.
 * Two loops of every fight ran 5.3 s on a loaded machine of two cores, over the runner's stock limit.
 */
const WHOLE_CAST_MS = 120_000;

describe('every middle boss of the data, two loops of each fight', () => {
  /** Each fight of a middle boss the levels hold, once a land, card and form. */
  function fights(): { level: LevelId; fight: number; land: number; who: string; role: string }[] {
    const out: { level: LevelId; fight: number; land: number; who: string; role: string }[] = [];
    const seen = new Set<string>();
    for (const land of levels) {
      for (const lv of land.levels) {
        lv.fights.forEach((x, fight) => {
          if (x.lord === true || (x.role === undefined && x.giantOf === undefined)) return;
          const key = `${land.number} ${x.card} ${x.strongerForm}`;
          if (seen.has(key)) return;
          seen.add(key);
          out.push({ level: `LA${land.number}.${lv.level}`, fight, land: land.number, who: `${x.who}${x.strongerForm ? ', stronger' : ''}`, role: x.role ?? '' });
        });
      }
    }
    return out;
  }

  it('every mark of every fight says its beats once each on their ticks, every end is said, and every beat carries the fight\'s body; the data\'s keys met are counted', async () => {
    // The words each signature file of the folder exports that are no key of fight.own: the names it may say.
    const folder = join(__dirname, '../../../src/sim/boss');
    const namesOf = new Map<string, string[]>();
    for (const file of readdirSync(folder).filter((n) => /-la[0-9]+\.ts$/.test(n))) {
      const mod = await import(join(folder, file)) as Record<string, unknown>;
      namesOf.set(file, Object.keys(mod).filter((k) => !k.endsWith('_KEY') && typeof mod[k] === 'string').map((k) => mod[k] as string));
    }
    const asked = new Map<string, Set<string>>();
    for (const lines of Object.values(soundTriggers.cues)) {
      for (const l of lines) {
        if (l.trigger !== 'attackBeat') continue;
        const [body, attack, beat] = l.key.split(SOUND_KEY_JOIN);
        asked.set(body!, (asked.get(body!) ?? new Set()).add(`${attack}${SOUND_KEY_JOIN}${beat}`));
      }
    }
    const all = fights();
    const met = new Map<string, Set<string>>();
    // The names the data's keys are keyed by: a kit card's own, a giant's inherited move's, the body's own signature's.
    const inherited = new Set(attackCards.bosses.flatMap((b) => b.attacks).filter((a) => a.kind === 'inherited').map((a) => a.card!.split(',')[0]!));
    const kitNames = new Set(Object.values(kitCards).map((c) => c.name));
    const signs = new Set<string>();
    /** A name said that is none of the three: by the bodies that said it. */
    const parts = new Map<string, Set<string>>();
    let marks = 0;
    let beats = 0;
    for (const where of all) {
      const f = bossFixture({ level: where.level });
      const body = enter(f, where.fight);
      const from = f.ctx.events.length;
      const role = own(f).kind === 'role';
      const bag = (): LoopOwn | undefined => Object.values(f.state.boss?.own ?? {}).find((x): x is never => typeof x === 'object' && x !== null && 'phase' in x && 'loop' in x) as unknown as LoopOwn | undefined;
      const loops = (): number => (role ? bag()?.loop ?? 0 : own(f).loop);
      const seen = watch(f, () => !f.state.boss || f.state.boss.stage !== 'fight' || body.gone || loops() >= 2);
      holdsMarks(seen.marks);
      marks += seen.marks.size;
      const said = beatsOf(saidSince(f, from));
      beats += said.length;
      const set = met.get(body.body) ?? new Set<string>();
      for (const e of said) {
        set.add(`${e.attack}${SOUND_KEY_JOIN}${e.beat}`);
        if (kitNames.has(e.attack) || inherited.has(e.attack)) continue;
        if (e.attack === bossSignature(body.body).name) signs.add(e.attack);
        else {
          // A signature may lay a thing of its card under that thing's own name (a rift, a shard): the name is
          // one its own file exports, the file of the body's role and land (`<role>-la<land>.ts`). A name that
          // no such file gives is red here.
          const file = `${where.role.toLowerCase()}-la${where.land}.ts`;
          expect(namesOf.get(file) ?? [], `a name said by ${where.who} of land ${where.land}, of no kit card, no inherited move and not its signature's: one that ${file} exports`).toContain(e.attack);
          parts.set(e.attack, (parts.get(e.attack) ?? new Set()).add(`${where.who} of land ${where.land}`));
        }
      }
      met.set(body.body, set);
    }
    let want = 0;
    let got = 0;
    const missed: string[] = [];
    for (const [body, set] of met) {
      for (const key of asked.get(body) ?? []) {
        want += 1;
        if (set.has(key)) got += 1;
        else missed.push(`${body}${SOUND_KEY_JOIN}${key}`);
      }
    }
    console.log(`READING beats of the middle bosses: ${all.length} fights (${met.size} bodies), ${marks} marks, ${beats} beats said; of the ${want} attackBeat keys the data's sound triggers ask of these bodies, ${got} were met in two loops with a knight that stands still, ${missed.length} not; signatures said by looking: ${[...signs].join(', ')}\n  NOT MET: ${missed.join('; ')}`);
    console.log(`READING names said that are no kit card's, no inherited move's and not the body's signature's: ${[...parts].map(([name, who]) => `${name} (${[...who].join('; ')})`).join(', ') || 'none'}`);
    expect(marks).toBeGreaterThan(0);
    expect(got).toBeGreaterThan(0);
  }, WHOLE_CAST_MS);

  it('a giant\'s added card, the knight kept inside its When between two attacks where the When names a near end: every beat the data asks of the body under the card\'s own name is said', () => {
    const giants = attackCards.bosses.filter((b) => b.giantOf !== undefined);
    // The row of the bosses' attack tables by the body's id (the rows in the tables' own order).
    const rows = new Map(middleBodies(bossFixture()).map((b, i) => [b.id, attackCards.bosses[i]!]));
    let cards = 0;
    let kept = 0;
    let keys = 0;
    for (const where of fights()) {
      const f = bossFixture({ level: where.level });
      const body = enter(f, where.fight);
      if (own(f).kind !== 'giant') continue;
      const row = rows.get(body.body)!;
      const code = row.attacks.find((a) => a.kind === 'added')!.kitCard!;
      const card = (kitCards as Record<string, { name: string; fields: Record<string, { raw: string; named: Record<string, number> }> }>)[code]!;
      // A When with a near end (the Pounce Chain's, the Wall Breaker's) asks the knight away: he is kept at its
      // middle, the ring's wall its far end where it names none. Under any other he stands where he stood.
      const ring = f.state.boss!.ring!;
      const when = card.fields['When']!.named;
      // The near end by its name, or by the card's own words where the data names none (card G3, as giant-charger.test.ts reads it).
      const words = /([\d.]+) L or more away/.exec(card.fields['When']!.raw);
      const near = when['from_L'] ?? (words ? Number(words[1]) : undefined);
      const away = near === undefined ? null : (near + (when['to_L'] ?? ring.r)) / 2;
      if (away !== null) kept += 1;
      const from = f.ctx.events.length;
      const seen = watch(f, () => {
        const o = own(f);
        if (away !== null && o.phase !== 'tell' && o.phase !== 'strike' && o.phase !== 'crouch') {
          const b = body.pos;
          const far = Math.hypot(ring.x - b.x, ring.y - b.y);
          // On the ring's middle side of the giant; along x where it stands on the middle.
          rideTo(f, far > NEAR ? { x: b.x + ((ring.x - b.x) / far) * away, y: b.y + ((ring.y - b.y) / far) * away } : { x: b.x + away, y: b.y });
        }
        return o.loop >= 2;
      });
      holdsMarks(seen.marks);
      const said = new Set(beatsOf(saidSince(f, from)).map((e) => `${e.attack}${SOUND_KEY_JOIN}${e.beat}`));
      const want = askedOf(body.body).filter((k) => k.startsWith(card.name + SOUND_KEY_JOIN));
      for (const key of want) expect(said.has(key), `${where.who} of land ${where.land}: ${key}`).toBe(true);
      cards += 1;
      keys += want.length;
    }
    expect(cards).toBe(giants.length);
    expect(kept).toBeGreaterThan(0);
    expect(kept).toBeLessThan(cards);
    expect(keys).toBeGreaterThan(cards);
    console.log(`READING giants' added cards: ${cards} giants, ${kept} with the knight kept in the When; ${keys} keys of the data asked under the cards' names, all said`);
  }, WHOLE_CAST_MS);
});

/** The attackBeat keys the data's sound triggers ask of a body, each as attack and beat. */
function askedOf(body: string): string[] {
  const out: string[] = [];
  for (const lines of Object.values(soundTriggers.cues)) {
    for (const l of lines) {
      if (l.trigger !== 'attackBeat') continue;
      const [who, attack, beat] = l.key.split(SOUND_KEY_JOIN);
      if (who === body) out.push(`${attack}${SOUND_KEY_JOIN}${beat}`);
    }
  }
  return out;
}
