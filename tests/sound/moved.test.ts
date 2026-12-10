// Three sounds that hung on the wrong moment, each moved to its own (the lead's rulings of Dec 5, 2026: 7:03 AM
// MT, "E076 and E077 hang on enemyBeat body|split in the datas table"; 11:19 AM and 1:19 PM MT, the ice chunks'
// landing, "B221 as you read it"; 1:19 PM MT, "R017 ending at app.goldCount end OR app.chestShow skip: YES").
// The lines are the data's and the maker's (tests/sound/pairing.test.ts, tests/sound/ends.test.ts hold the two
// to each other); this file holds what each move is for, with made events and no ride.
import { describe, expect, it, vi } from 'vitest';
import { kitCards, levels, soundCues, views } from '../../src/data/index';
import { ENEMY_BEATS } from '../../src/sim/index';
import type { EnemyBeat, EnemyForm, SimEvent } from '../../src/sim/index';
import { KEY_JOIN, LOOP_CUES, SoundCounter, ends, movesOf, pairing } from '../../src/sound/index';
import type { Pair, Signal } from '../../src/sound/index';
import { SOUND_TEST_LIMIT_MS } from './limits';
import { start } from './ride';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const AT = { x: 0, y: 0 };
const TICK = 0;
const BODY_NO = 1;
const comes = (body: string, form: EnemyForm): SimEvent => ({ type: 'enemySpawned', id: BODY_NO, body, form, pos: AT, tick: TICK }) as SimEvent;
const falls = (body: string, form: EnemyForm): SimEvent => ({ type: 'enemyKilled', id: BODY_NO, body, form, weapon: null, credit: true, pos: AT, tick: TICK }) as SimEvent;
const says = (body: string, beat: EnemyBeat): SimEvent => ({ type: 'enemyBeat', id: BODY_NO, body, beat }) as SimEvent;
const strikes = (body: string, attack: string): SimEvent =>
  ({ type: 'attackBeat', id: BODY_NO, hazard: BODY_NO, body, attack, class: 'none', beat: 'strike', pos: AT, tick: TICK }) as SimEvent;
const line = (trigger: Pair['trigger'], ...parts: string[]): { trigger: string; key: string } => ({ trigger, key: parts.join(KEY_JOIN) });
const plain = (pairs: readonly Pair[]) => pairs.map((pair) => ({ trigger: pair.trigger, key: pair.key }));

describe('the sound of a Splitter\'s split sounds at the split, not at a fall', () => {
  const SPLIT: EnemyBeat = 'split';
  /** The cues of the split, as the data's row of the elite forms names them (the regular's cues, card by card). */
  const cues: string[] = [...new Set(views.eliteMoveSounds.onDeath.order.flatMap((card) => Object.keys(views.eliteMoveSounds.onDeath.cards[card]?.cues ?? {})))];
  /** A form a Splitter's young come in, and the form of a body of the horde. */
  const CHILD: EnemyForm = 'child';
  const REGULAR: EnemyForm = 'regular';

  it('the contract has the beat, and the data\'s row names cues', () => {
    expect(ENEMY_BEATS).toContain(SPLIT);
    expect(cues.length).toBeGreaterThan(0);
  });

  it('each line of such a cue is the split of its body, and the split fires it at its own rate', () => {
    for (const cue of cues) {
      expect(pairing[cue]!.length, cue).toBeGreaterThan(0);
      for (const pair of pairing[cue]!) {
        const body = pair.key.split(KEY_JOIN)[0]!;
        expect({ trigger: pair.trigger, key: pair.key }, cue).toEqual(line('enemyBeat', body, SPLIT));
        const counter = new SoundCounter(start);
        counter.event(comes(body, REGULAR));
        const moves = counter.eventMoves(says(body, SPLIT));
        expect(moves.fire, `${cue}, the split of ${body}`).toContain(cue);
        expect(moves.low ?? [], `${cue}, the split of a regular ${body}`).not.toContain(cue);
      }
    }
  });

  it('the fall of the body, of the horde or one of the young that carry its name, fires none of them', () => {
    for (const cue of cues) {
      for (const pair of pairing[cue]!) {
        const body = pair.key.split(KEY_JOIN)[0]!;
        for (const form of [REGULAR, CHILD]) {
          const counter = new SoundCounter(start);
          counter.event(comes(body, form));
          expect(counter.eventMoves(falls(body, form)).fire, `${cue}, the fall of a ${form} ${body}`).not.toContain(cue);
        }
      }
    }
  });
});

describe('the ice chunks of the Avalanche Ettin sound at their own landing, not at the stomp\'s', () => {
  /** The plan's own words of the row (game-plan/sound/cues.tsv l.533), which tell it from the stomp's landing. */
  const NOT_THE_STOMP = 'not the landing of the stomp itself';
  const rows = Object.entries(soundCues).filter(([, cue]) => String(cue['plays_when']).includes(NOT_THE_STOMP));

  it('one row of the plan says so, and it names a kit card of the Breaker as the stomp', () => {
    expect(rows.length).toBe(1);
  });

  it('its one line is the strike of the signature\'s name, under which the rules lay a chunk\'s ring; the stomp\'s strike does not fire it', () => {
    const [cue, row] = rows[0]!;
    const when = String(row['plays_when']);
    const named = /^(.+) \(LA(\d+)\)/.exec(String(row['name']))!;
    const land = levels.find((of) => of.number === Number(named[2]))!;
    // The signature's name: the words before the colon of the boss's cell (src/data/levels.json).
    const signature = land.bosses.find((boss) => boss['Name']?.raw.replace(/\s*\(.*$/, '') === named[1])!['Signature']!.raw.split(':')[0]!.trim();
    const stomp = kitCards[/\b(B\d)\b/.exec(when)![1] as keyof typeof kitCards].name;
    expect(signature).not.toBe(stomp);
    expect(pairing[cue]!.length).toBe(1);
    const body = pairing[cue]![0]!.key.split(KEY_JOIN)[0]!;
    expect(plain(pairing[cue]!)).toEqual([line('attackBeat', body, signature, 'strike')]);
    const counter = new SoundCounter(start);
    expect(counter.eventMoves(strikes(body, signature)).fire).toContain(cue);
    expect(counter.eventMoves(strikes(body, stomp)).fire).not.toContain(cue);
  });
});

describe('the loop of a gold count ends where the count is cut, with no sound of a count that ends on its total', () => {
  const RUN = line('app.goldCount', 'run') as Signal;
  const END = line('app.goldCount', 'end') as Signal;
  /** The chest show's Skip, and its cut with no Skip (Reduce Motion turned on in mid show). */
  const SKIP = line('app.chestShow', 'skip') as Signal;
  const CUT = line('app.chestShow', 'cut') as Signal;
  const loops = LOOP_CUES.filter((cue) => pairing[cue]!.some((pair) => pair.trigger === RUN.trigger && pair.key === RUN.key));

  it('one loop is the count\'s, and its ends are the count\'s end, the Skip and the cut, in that order', () => {
    expect(loops.length).toBe(1);
    expect(ends[loops[0]!]!.map((pair) => ({ trigger: pair.trigger, key: pair.key }))).toEqual([END, SKIP, CUT]);
  });

  it('each ends it; the Skip fires its own sound, the cut fires nothing, and neither fires what the count\'s end fires', () => {
    const loop = loops[0]!;
    const atEnd = movesOf([END]).fire;
    expect(atEnd.length).toBeGreaterThan(0);
    for (const by of [END, SKIP, CUT]) {
      const counter = new SoundCounter(start);
      counter.signal(RUN);
      expect(counter.loops()).toContain(loop);
      const moves = counter.signalMoves(by);
      expect(moves.end, `${by.trigger} ${by.key}`).toContain(loop);
      expect(counter.loops(), `${by.trigger} ${by.key}`).not.toContain(loop);
      if (by !== END) for (const cue of atEnd) expect(moves.fire, `${by.trigger} ${by.key}`).not.toContain(cue);
    }
    expect(movesOf([SKIP]).fire.length).toBeGreaterThan(0);
    expect(movesOf([CUT]).fire).toEqual([]);
  });
});
