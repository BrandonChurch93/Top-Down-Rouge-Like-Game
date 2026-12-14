// THE STUB BESIDE THE REAL ENEMIES AT A LEAVING: the things the stub is NAMED as not doing and that no case
// held (work/OWED.md row O2096: "what the stub of the enemies does not do at a kill is named and not done").
//
// src/sim/contract/stubs.ts, over its `kill`, names what the stub leaves out: "no drop of a gem, a coin or a
// chest, no card of a death (a split, a fuse), no timers kept for a withdrawn elite; it takes a part ('part')
// off the field as any body ...; and it WRITES NO RECORD of the leaving". tests/sim/integration/
// stub-beside-real.test.ts sets the stub beside the real module and holds four of them, each in a case of
// its own (the record at a kill, the record at a removal, the drop, the part). Two are named there in words
// alone: the card of a death and the timers of a withdrawn elite. This file holds those two, the same way:
// the same ask on a fresh bed of each, and what a caller may read after it.
//
// THE FAULT IT HOLDS OFF: a test that rides the stub is green where the game does more. Were the stub one
// day to play a death's card or to keep a withdrawn elite's timers, or the real enemies to stop, the
// sentence of stubs.ts would be untrue and nothing would say so.
//
// HOLDING CASES of what the stub does not do TODAY: green on main as built. The other way (a stub that does
// as the real ones) is not taken and is not asked here. TO UNDO: the day the stub is taught one of them, its
// case turns from "the stub does not" to "the same on both", in the rev that teaches it, with the sentence
// of stubs.ts. The real side (the beat `split`, the brood's birth circles, the pop of a dead fuse, the kept
// `ai.left`) is the enemies' builder's (src/sim/enemies/index.ts, kill, remove; splitter.ts and sapper.ts,
// died) and is read here as a caller reads it: a red on the real side is a fault for him and the lead, not
// a line to bend in this file.
//
// Each stage is built by the test's own hand on both beds (the body laid and killed, the elite laid and
// withdrawn); no ride is waited on. The bodies are found by the roster's own word of their behaviour, no
// name of a body is typed. No number of the game is typed: the lengths are the knight's own body.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, buildModules, makeFixture, stubModules } from '../../../src/sim/index';
import type { Enemy, EnemyForm, Fixture, Modules, SimEvent } from '../../../src/sim/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { readLimit } from './limits';

readLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONE = 1;
/** The slot of a body that fills none (SpawnRequest.slot). */
const NO_SLOT = -ONE;
/** How many of the knight's breadths off him the body is asked. */
const OFF = 6;
/** A length to lay things by: the knight's own body. */
const BODY = settingNumber('rider_body_radius_L');
/** The ask's multiplier: a body at its own health. */
const WHOLE = 1;
/** The roster's words of the two behaviours whose death plays a card (ENEMIES-behaviours.md: Split; Dead Fuse). */
const SPLITTER = 'Splitter';
const SAPPER = 'Sapper';
/** The beat a body tells on the tick its brood's circles are laid (src/sim/enemies/splitter.ts, died). */
const SPLIT_BEAT = 'split';
/** The key of an elite's bag where what is left of each timer is kept at a withdrawal (src/sim/enemies/index.ts, remove). */
const LEFT = 'left';

/** The two, by name. */
const STUB = 'the stub';
const REAL = 'the real enemies';
const BEDS: readonly { name: string; modules: () => Modules }[] = [
  { name: STUB, modules: stubModules },
  { name: REAL, modules: buildModules },
];

function bed(modules: Modules): Fixture {
  return makeFixture({ modules, start: { fieldZoomStart: ZOOM_NONE } });
}

/** The first body of the rosters that plays a behaviour, by the roster's own word. */
function bodyOf(f: Fixture, behaviour: string): string {
  for (const land of f.data.tables.rosters) {
    const body = land.bodies.find((b) => b.fields['Behaviour']?.raw === behaviour);
    if (body) return bodyId(f.data, land.code, body.name);
  }
  throw new Error(`No roster holds a body whose behaviour is ${behaviour}`);
}

type Left = { e: Enemy; told: SimEvent[]; laid: number };

/** The same body on a fresh bed, then `leave` asked of the module; what a caller may read after it. */
function left(modules: Modules, behaviour: string, form: EnemyForm, leave: (f: Fixture, id: number) => void): Left {
  const f = bed(modules);
  const at = f.state.rider.pos;
  const e = f.modules.enemies.spawn(f.state, f.ctx, { body: bodyOf(f, behaviour), form, pos: { x: at.x + OFF * BODY, y: at.y }, hpMult: WHOLE, hp: null, slot: NO_SLOT });
  const before = f.ctx.events.length;
  const hazards = f.state.hazards.length;
  leave(f, e.id);
  return { e, told: f.ctx.events.slice(before), laid: f.state.hazards.length - hazards };
}

/** A kill no weapon dealt (the contract's kill takes a null). */
const killed = (f: Fixture, id: number): void => f.modules.enemies.kill(f.state, f.ctx, id, null);
/** The leaving of an elite at a boss warning (RemoveHow 'withdrawn'). */
const withdrawn = (f: Fixture, id: number): void => f.modules.enemies.remove(f.state, f.ctx, id, 'withdrawn');

const beats = (l: Left, beat: string): SimEvent[] => l.told.filter((event) => event.type === 'enemyBeat' && event.beat === beat);
const kills = (l: Left): SimEvent[] => l.told.filter((event) => event.type === 'enemyKilled');

describe('enemies.kill, the card of a death: the stub beside the real module', () => {
  it('named: the real kill of a Splitter tells its split and lays its brood\'s circles; the stub tells the kill and lays nothing', () => {
    const [stub, real] = BEDS.map((b) => left(b.modules(), SPLITTER, 'regular', killed));
    // The same on both: the kill is told once and the body is gone.
    expect(kills(real!).length).toBe(ONE);
    expect(kills(stub!).length).toBe(kills(real!).length);
    expect({ stub: stub!.e.gone, real: real!.e.gone }).toEqual({ stub: true, real: true });
    // Named: the card of the death.
    expect(beats(real!, SPLIT_BEAT).length).toBe(ONE);
    expect(real!.laid).toBeGreaterThan(NONE);
    expect(beats(stub!, SPLIT_BEAT)).toEqual([]);
    expect(stub!.laid).toBe(NONE);
  });

  it('named: the real kill of a Sapper lays the pop of its dead fuse; the stub lays nothing', () => {
    const [stub, real] = BEDS.map((b) => left(b.modules(), SAPPER, 'regular', killed));
    expect(kills(real!).length).toBe(ONE);
    expect(kills(stub!).length).toBe(kills(real!).length);
    expect(real!.laid).toBeGreaterThan(NONE);
    expect(stub!.laid).toBe(NONE);
  });
});

describe('enemies.remove, an elite withdrawn: the stub beside the real module', () => {
  it('named: the real removal keeps what is left of the elite\'s timers in its bag; the stub keeps none', () => {
    const [stub, real] = BEDS.map((b) => left(b.modules(), SPLITTER, 'elite', withdrawn));
    // The same on both: the body is gone and no kill is told.
    expect({ stub: stub!.e.gone, real: real!.e.gone }).toEqual({ stub: true, real: true });
    expect(kills(real!)).toEqual([]);
    expect(kills(stub!)).toEqual([]);
    // Named: the timers.
    expect(Array.isArray(real!.e.ai[LEFT])).toBe(true);
    expect((real!.e.ai[LEFT] as unknown[]).length).toBeGreaterThan(NONE);
    expect(LEFT in stub!.e.ai).toBe(false);
  });
});
