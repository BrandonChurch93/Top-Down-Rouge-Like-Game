// The sound rows of the lords against the events a lord's fight sends (game-plan/SOUND.md, section 6.7, the
// rows D001 on: "Lords (D)"). The sound side pairs each row with one event of the rules and a key
// (src/data/sound-triggers.json, made from the plan by `npm run data`; its `triggers` name the fields a key is
// made of). This file rides each of the lords of lands 1 to 4 from his warning to his death, works out the keys
// of every event sent, and asks that every line of every row of his is said at least once.
//
// One kind of line is named apart: a line no event of the contract can say (a beat that is no member of
// ATTACK_BEATS, a phase that is no whole number), read from the line itself and from no list of ids. The data
// of today holds none for these four (the gates are keyed by the number of the phase they open), and the
// test is red when one comes back. The march's line (bossBeat, the moment `step`; ENEMIES-lords.md l.840, the
// setting lord_march_step_L) is asked as every other: WAITS below is empty, and stays as the place of a
// moment that waits on another's work.
//
// Nothing of the game is typed here: the rows, the keys, the bodies and the names are read from the data.
import { describe, expect, it, vi } from 'vitest';
import { SOUND_KEY_ANY, SOUND_KEY_JOIN, soundTrigger, soundTriggers } from '../../../../src/data/index';
import type { SoundTriggerLine } from '../../../../src/data/index';
import { ATTACK_BEATS } from '../../../../src/sim/contract/index';
import type { SimEvent } from '../../../../src/sim/contract/index';
import { hasLord } from '../../../../src/sim/boss/lords/frame';
import { hit, lordBody, lordFixture, own, warn } from './helpers';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The lords of this file: lands 1 to 4. The lords of lands 5 to 8 are their owner's to add. */
const LANDS = [1, 2, 3, 4].filter((land) => hasLord(land));

const CUES = soundTriggers.cues as Record<string, SoundTriggerLine[]>;

/** The rows of section 6.7: the cues whose id is a D and a number. */
const ROWS = Object.keys(CUES).filter((id) => /^D\d+$/.test(id)).sort();

/** The moments of bossBeat the lords do not send yet, each with what it waits for. */
const WAITS: Readonly<Record<string, string>> = {};

const join = (...parts: (string | number)[]): string => parts.join(SOUND_KEY_JOIN);

interface Ridden { said: Set<string>; body: string; name: string; phases: number; helpersCalled: number; helpersRemoved: number; ticks: number }

/**
 * A whole fight, from the warning to the ring's end, the rider standing where he started: a steady hit on each
 * tick the lord can be hit (the pace is the test's, no number of the game), slow enough that every phase
 * turns its whole loop. Every event is turned into the trigger's name and key the sound side would look up.
 */
function ride(land: number): Ridden {
  const f = lordFixture({ land });
  warn(f);
  const body = lordBody(f);
  const name = f.state.boss!.card;
  const said = new Set<string>();
  const r: Ridden = { said, body: body.body, name, phases: 1, helpersCalled: 0, helpersRemoved: 0, ticks: 0 };
  // The pace: the lord's whole health over three times his level's length of ticks is too slow to end; over a
  // third of it every phase lasts a ninth of the level, which holds each loop more than once (asked below).
  const pace = Math.floor(f.ctx.ticks(f.data.number('lord_level_length_s')) / 3);
  const limit = f.ctx.ticks(f.data.number('lord_level_length_s'));
  let seen = 0;
  const helperBodies = new Map<number, string>();
  for (; f.state.boss!.stage !== 'dead'; r.ticks++) {
    if (r.ticks > limit) throw new Error(`land ${land}: the fight never ended`);
    const b = lordBody(f);
    if (f.state.boss!.stage !== 'warning' && b.targetable) hit(f, b.maxHp / pace);
    f.state.clock.tick += 1;
    f.modules.boss.move(f.state, f.ctx);
    for (const h of own(f).helpers) {
      const e = f.state.enemies.find((x) => x.id === h.id);
      if (e) helperBodies.set(e.id, e.body);
    }
    for (; seen < f.ctx.events.length; seen++) {
      const e: SimEvent = f.ctx.events[seen]!;
      if (e.type === 'attackBeat') said.add(`attackBeat ${join(e.body, e.attack, e.beat)}`);
      else if (e.type === 'bossBeat') {
        said.add(`bossBeat ${join(e.body, e.moment)}`);
        if (e.moment === 'helpersCalled') r.helpersCalled += 1;
      } else if (e.type === 'enemyBeat') {
        said.add(`enemyBeat ${join(e.body, e.beat)}`);
        if (e.beat === 'helperRemoved') {
          r.helpersRemoved += 1;
          // The beat names the helper, never the lord.
          expect(e.id, `land ${land}, tick ${f.state.clock.tick}`).not.toBe(body.id);
          expect(helperBodies.get(e.id), `land ${land}, tick ${f.state.clock.tick}`).toBe(e.body);
        }
      } else if (e.type === 'lordPhase') {
        // The gate's key is the lord's name and the phase the gate opens, one more at each gate (the rows of
        // the gates are keyed so; while the data names a phase by a word, this holds the event itself).
        expect(e.card, `land ${land}, tick ${f.state.clock.tick}`).toBe(name);
        expect(e.phase, `land ${land}, tick ${f.state.clock.tick}`).toBe(r.phases + 1);
        said.add(`lordPhase ${join(e.card, e.phase)}`);
        r.phases = e.phase;
      } else if (e.type === 'lordKilled') said.add(`lordKilled ${e.card}`);
      else if (e.type === 'bossWarning' && e.role === 'lord') {
        // The warning of a fight whose role is `lord`: the trigger's name of today, and its older name
        // (`lordWarning`, the data of main 4d7e88cd), one meaning.
        said.add(`bossWarning.lord ${e.card}`);
        said.add(`lordWarning ${e.card}`);
      }
      else if (e.type === 'bossOpen' && e.open) said.add(`bossOpen ${name}`);
      else if (e.type === 'enemyHit' && e.id === body.id) said.add(`enemyHit.body ${body.body}`);
    }
    f.modules.enemies.cleanUp(f.state, f.ctx);
  }
  return r;
}

const rides = new Map<number, Ridden>();
const ridden = (land: number): Ridden => {
  if (!rides.has(land)) rides.set(land, ride(land));
  return rides.get(land)!;
};

/** True where a key of the data, part by part, is the key said (the data's `any` stands for every word). */
function holds(lineKey: string, saidKey: string): boolean {
  const want = lineKey.split(SOUND_KEY_JOIN);
  const got = saidKey.split(SOUND_KEY_JOIN);
  return want.length === got.length && want.every((part, i) => part === SOUND_KEY_ANY || part === got[i]);
}

/** A line of this lord: its key's first word is his body, his name or the data's `any`. */
function ofLord(line: SoundTriggerLine, r: Ridden): boolean {
  const first = line.key.split(SOUND_KEY_JOIN)[0]!;
  return first === SOUND_KEY_ANY || first === r.body || first === r.name;
}

/** Why no event of the contract can say this line, or null where one can. */
function unsayable(line: SoundTriggerLine): string | null {
  const parts = line.key.split(SOUND_KEY_JOIN);
  const last = parts[parts.length - 1]!;
  if (line.trigger === 'attackBeat' && last !== SOUND_KEY_ANY && !(ATTACK_BEATS as readonly string[]).includes(last)) return `'${last}' is no beat of an attack`;
  if (line.trigger === 'lordPhase' && last !== SOUND_KEY_ANY && !/^\d+$/.test(last)) return `'${last}' is no number of a phase`;
  return null;
}

/**
 * What a line of a moment waits for, or null. The march's moment is a moment of bossBeat (the contract, V3);
 * the data of main 4d7e88cd still names it under enemyBeat, one meaning.
 */
function waits(line: SoundTriggerLine): string | null {
  if (line.trigger !== 'bossBeat' && line.trigger !== 'enemyBeat') return null;
  const moment = line.key.split(SOUND_KEY_JOIN)[1]!;
  return WAITS[moment] ?? null;
}

/** True for the line of a called helper's removal (D006): asked of a lord who calls helpers, of no other. */
function ofHelpers(line: SoundTriggerLine): boolean {
  return line.trigger === 'enemyBeat' && line.key.split(SOUND_KEY_JOIN)[1] === 'helperRemoved';
}

describe('the lords\' sound rows are said by the events of a fight (SOUND.md, section 6.7)', () => {
  it('the data holds rows of the lords, and every trigger a row names is a trigger of the list', () => {
    expect(ROWS.length).toBeGreaterThan(0);
    for (const id of ROWS) for (const line of CUES[id]!) expect(() => soundTrigger(line.trigger), id).not.toThrow();
  });

  for (const land of LANDS) {
    it(`land ${land}: from his warning to his death every line of every row of his is said, the march's too, but the lines no event can say`, () => {
      const r = ridden(land);
      const missing: string[] = [];
      const unsaid: string[] = [];
      const waiting: string[] = [];
      const noHelpers: string[] = [];
      let asked = 0;
      let rows = 0;
      for (const id of ROWS) {
        const lines = CUES[id]!.filter((line) => ofLord(line, r));
        if (lines.length === 0) continue;
        rows += 1;
        for (const line of lines) {
          const why = unsayable(line);
          if (why !== null) {
            unsaid.push(`${id} ${line.trigger} ${line.key} (${why})`);
            continue;
          }
          if (ofHelpers(line) && r.helpersCalled === 0) {
            noHelpers.push(id);
            continue;
          }
          const wait = waits(line);
          const isSaid = [...r.said].some((s) => s.startsWith(`${line.trigger} `) && holds(line.key, s.slice(line.trigger.length + 1)));
          if (wait !== null && !isSaid) {
            waiting.push(`${id} ${line.key}`);
            continue;
          }
          asked += 1;
          if (!isSaid) missing.push(`${id} ${line.trigger} ${line.key}`);
        }
      }
      console.log(`LORD SOUND, land ${land}, ${r.name} (${r.ticks} ticks, ${r.phases} phases, ${r.helpersCalled} calls, ${r.helpersRemoved} helpers removed and said): ${rows} rows of his, ${asked} lines asked, ${missing.length} not said; ${unsaid.length} lines no event can say [${unsaid.join('; ')}]; ${waiting.length} waiting [${waiting.join('; ')}]${noHelpers.length > 0 ? `; he calls no helper: ${noHelpers.join(', ')} not asked` : ''}`);
      expect(missing, missing.join('\n')).toEqual([]);
      expect(asked).toBeGreaterThan(0);
      // The data keys every line of his by what an event carries (the gates by the number of the phase they
      // open, since DV19), and no moment of his waits: a line that comes to be unsayable or waiting is red.
      expect(unsaid, unsaid.join('\n')).toEqual([]);
      expect(waiting, waiting.join('\n')).toEqual([]);
      // A lord who calls helpers loses some to their life's end or to a gate, each said once.
      if (r.helpersCalled > 0) expect(r.helpersRemoved).toBeGreaterThan(0);
      // The ride reached his death through both gates.
      expect([...r.said].some((s) => s === `lordKilled ${r.name}`)).toBe(true);
    });
  }

  for (const land of LANDS) {
    it(`land ${land}: each gate of his has its line, keyed by his name and the phase the gate opens, and the fight says each once it turns (O445)`, () => {
      const r = ridden(land);
      // The lines of the gates: the trigger lordPhase, the key's first word his name.
      const gates = ROWS.flatMap((id) => CUES[id]!.filter((line) => line.trigger === 'lordPhase' && line.key.split(SOUND_KEY_JOIN)[0] === r.name).map((line) => ({ id, key: line.key })));
      // What the fight said at its gates: one event a gate, the phase one more each time (held in the ride).
      const said = [...r.said].filter((s) => s.startsWith('lordPhase ')).map((s) => s.slice('lordPhase '.length)).sort();
      expect(said).toHaveLength(r.phases - 1);
      // One line a gate, each in a row of its own, and the keys of the lines are the keys said: none more,
      // none fewer, none keyed by a word.
      expect(gates.map((g) => g.key).sort()).toEqual(said);
      expect(new Set(gates.map((g) => g.id)).size).toBe(gates.length);
      for (const g of gates) expect(g.key.split(SOUND_KEY_JOIN)[1], g.id).toMatch(/^\d+$/);
    });
  }

  it('MEASURED, logged: which rows of the lords ask a beat other than tell, strike and recovery (preview, lock, end)', () => {
    const by: Record<string, string[]> = {};
    for (const id of ROWS) {
      for (const line of CUES[id]!) {
        if (line.trigger !== 'attackBeat') continue;
        const beat = line.key.split(SOUND_KEY_JOIN)[2]!;
        (by[beat] ??= []).push(id);
      }
    }
    const line = Object.keys(by).sort().map((beat) => `${beat} ${by[beat]!.length}${beat === 'tell' || beat === 'strike' ? '' : ` [${[...new Set(by[beat]!)].join(', ')}]`}`).join('; ');
    console.log(`LORD SOUND, the beats the rows D of the data ask of attackBeat (${ROWS.length} rows): ${line}`);
    expect(Object.keys(by).length).toBeGreaterThan(0);
  });
});
