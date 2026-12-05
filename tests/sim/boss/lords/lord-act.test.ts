// What a lord's body says of his card for the scene's item (contract 3, E15: src/sim/contract/types.ts,
// EnemyAct, "what a body's attack card does now"; the bodies builder's ask, carried by the lead's mail of
// Dec 5, 2026, 9:15 AM MT: "a lords body carries no act ... his painter cannot draw his attacks by their
// time"). The lords' frame writes Enemy.act on the lord's body where it writes what the fight shows, as the
// boss module does for its own (src/sim/boss/index.ts, showFight): the state of the step, the first tick of
// that step and the tick it ends, the card's code, the locked aim.
// Nothing of the game is typed here: every figure is the fight's own bag's.
import { describe, expect, it, vi } from 'vitest';
import type { EnemyAct } from '../../../../src/sim/contract/index';
import { unitOf } from '../../../../src/sim/boss/lords/geometry';
import type { LordStep } from '../../../../src/sim/boss/lords/frame';
import { enter, hazards, hit, lordBody, lordFixture, own, tick, until, untilStep, warn } from './helpers';
import type { LordFixture } from './helpers';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LANDS = [1, 2, 3, 4];

/**
 * The state a step of a lord says (EnemyAct.state: "'move' (no attack), then 'tell', 'strike', 'recover'").
 * PICK (the contract's E15 has four words and a lord nine steps; src/sim/boss/index.ts, showFight, "'move' in
 * every other"): the three steps of a card say their own word, every other step says 'move'.
 */
const STATE_OF: Record<LordStep, EnemyAct['state']> = {
  warning: 'move', approach: 'move', tell: 'tell', strike: 'strike', recovery: 'recover', rest: 'move', wait: 'move', break: 'move', dying: 'move',
};

/** One tick of a fight as its end found it: the bag's words and the body's act. */
interface Line {
  tick: number;
  step: LordStep;
  from: number;
  until: number;
  card: string;
  aim: number;
  act: EnemyAct | undefined;
  /** The codes the hazards he has laid carry (Hazard.own.card), each once. */
  laid: string[];
}

/**
 * A whole fight of a land's lord on the fixture, from the warning's first tick to the tick before his body is
 * gone: the rider stands, the lord is hit a little each tick he can be (a pace of the test, no number of the
 * game), and every tick's end is written down.
 */
function fight(land: number, pace = 100): Line[] {
  const f = lordFixture({ land });
  warn(f);
  const lines: Line[] = [];
  const limit = f.ctx.ticks(f.data.number('lord_level_length_s'));
  const note = (): void => {
    const o = own(f);
    const body = lordBody(f);
    const laid = [...new Set(hazards(f).map((h) => String((h.own as { card?: string } | undefined)?.card ?? '')))];
    lines.push({ tick: f.state.clock.tick, step: o.step, from: o.from, until: o.until, card: o.card, aim: o.aim, act: body.act ? { ...body.act, dir: { ...body.act.dir } } : undefined, laid });
  };
  const dead = (): boolean => f.state.boss!.stage === 'dead';
  note();
  for (let n = 0; !dead(); n++) {
    if (n > limit) throw new Error('the fight never ended');
    if (f.state.boss!.stage !== 'warning' && lordBody(f).targetable) hit(f, lordBody(f).maxHp / f.ctx.ticks(pace));
    tick(f);
    if (!dead()) note();
  }
  return lines;
}

const fought = new Map<number, Line[]>();
function linesOf(land: number): Line[] {
  let lines = fought.get(land);
  if (!lines) fought.set(land, (lines = fight(land)));
  return lines;
}

/** The lines that break a rule, the first few, as words. */
function wrong(lines: Line[], breaks: (l: Line) => string | null): string[] {
  const out: string[] = [];
  for (const l of lines) {
    const word = breaks(l);
    if (word !== null) out.push(`tick ${l.tick}, step ${l.step}: ${word}`);
  }
  return out.slice(0, 5);
}

describe('a lord\'s body says what his card does now (contract 3, E15: Enemy.act)', () => {
  for (const land of LANDS) {
    it(`land ${land}: the fight on the fixture runs through every step a card has, and through steps of no card`, () => {
      const steps = new Set(linesOf(land).map((l) => l.step));
      for (const step of ['warning', 'tell', 'strike', 'recovery', 'rest', 'break', 'dying'] as LordStep[]) expect(steps, step).toContain(step);
    });

    it(`land ${land}: from the warning's first tick to his last, the body carries an act at every tick's end`, () => {
      expect(wrong(linesOf(land), (l) => (l.act === undefined ? 'no act' : null))).toEqual([]);
    });

    it(`land ${land}: its state is the step's: tell, strike and recover in a card's three steps, move in every other`, () => {
      expect(wrong(linesOf(land), (l) => (l.act?.state !== STATE_OF[l.step] ? `state ${l.act?.state}` : null))).toEqual([]);
    });

    it(`land ${land}: its since is the first tick of the step now running, the bag's own`, () => {
      expect(wrong(linesOf(land), (l) => (l.act?.since !== l.from ? `since ${l.act?.since}, the bag's ${l.from}` : null))).toEqual([]);
    });

    it(`land ${land}: its until is the tick that step ends, the bag's own, and never before its since`, () => {
      expect(wrong(linesOf(land), (l) => (l.act?.until !== l.until || l.until < l.from ? `until ${l.act?.until}, the bag's ${l.until}` : null))).toEqual([]);
    });

    it(`land ${land}: in a card's three steps its card is the card's code, the bag's own and no empty word`, () => {
      const cards = linesOf(land).filter((l) => STATE_OF[l.step] !== 'move');
      expect(cards.length).toBeGreaterThan(0);
      expect(wrong(cards, (l) => (l.card === '' || l.act?.card !== l.card ? `card '${l.act?.card}', the bag's '${l.card}'` : null))).toEqual([]);
    });

    it(`land ${land}: the hazards of the card under way carry the same word (Hazard.own.card)`, () => {
      const laying = linesOf(land).filter((l) => l.step === 'tell' && l.laid.length > 0);
      expect(laying.length).toBeGreaterThan(0);
      expect(wrong(laying, (l) => (!l.laid.includes(l.act?.card ?? '') ? `card '${l.act?.card}', laid '${l.laid.join(' ')}'` : null))).toEqual([]);
    });

    it(`land ${land}: in a step of no card its card is the empty word`, () => {
      const moves = linesOf(land).filter((l) => STATE_OF[l.step] === 'move');
      expect(moves.length).toBeGreaterThan(0);
      expect(wrong(moves, (l) => (l.act?.card !== '' ? `card '${l.act?.card}'` : null))).toEqual([]);
    });

    it(`land ${land}: its dir is the locked aim of the bag, a unit vector`, () => {
      expect(wrong(linesOf(land), (l) => {
        const u = unitOf(l.aim);
        return l.act?.dir.x !== u.x + 0 || l.act?.dir.y !== u.y + 0 ? `dir ${l.act?.dir.x}, ${l.act?.dir.y}` : null;
      })).toEqual([]);
    });
  }

  it('a hold on his rest moves the act\'s since and until on with the bag\'s, a tick a held tick (LR67)', () => {
    const f: LordFixture = lordFixture();
    const body = enter(f);
    untilStep(f, 'rest');
    const began = { since: body.act?.since, until: body.act?.until };
    expect(began).toEqual({ since: own(f).from, until: own(f).until });
    const held = f.ctx.ticks(f.data.number('lord_phase_break_s'));
    body.stunUntil = f.state.clock.tick + held;
    const ends = own(f).until;
    until(f, () => f.state.clock.tick >= ends, 'the tick the rest would have ended');
    expect(own(f).step).toBe('rest');
    expect(own(f).until).toBeGreaterThan(ends);
    expect({ since: body.act?.since, until: body.act?.until }).toEqual({ since: own(f).from, until: own(f).until });
    expect(body.act!.since).toBeGreaterThan(began.since!);
  });
});
