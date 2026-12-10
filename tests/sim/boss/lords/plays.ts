// What the tests of a cast's number and of a mark's beat share (cast-group.test.ts, strike-beat.test.ts): the
// lands that have a lord, a lord's land by his name, the way to a card's tell, and every mark of one whole
// loop of every phase of a lord's fight with the play of a card it was laid in.
//
// No number of the game is typed: a lord is found by his name, a card by its code.
import { expect } from 'vitest';
import type { Vec } from '../../../../src/sim/contract/index';
import { lordOf } from '../../../../src/sim/boss/lords/index';
import { enter, hazards, lordFixture, own, rideTo, toGate, toPhase, until } from './helpers';
import type { LordFixture } from './helpers';

/** The lands that have a lord, by the data's table of the levels. */
export function lands(): number[] {
  const probe = lordFixture();
  return probe.data.tables.levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.lord === true))).map((l) => l.number);
}

/** The land of a lord, by his name. */
export function landOf(name: string): number {
  const probe = lordFixture();
  const found = lands().find((land) => lordOf(probe.ctx, land).section.name === name);
  if (found === undefined) throw new Error(`no land has the lord ${name}`);
  return found;
}

/** The rider is kept whole by the test's hand and put at a place. */
export function put(f: LordFixture, p: Vec): void {
  f.state.rider.hp = f.state.rider.maxHp;
  rideTo(f, p);
}

/** A place of the ring off its middle, where the rider stands through the breaks: a third of the way out, across the gate's line. */
export function spot(f: LordFixture): Vec {
  const ring = f.state.boss!.ring!;
  return { x: ring.x, y: ring.y + ring.r / 3 };
}

/** True on a step of a card. */
export const onStep = (f: LordFixture, step: string, card: string): boolean => own(f).step === step && own(f).card === card;

/** From the entrance to the first tell of a card in the phase whose loop holds it, the rider held at the spot. */
export function toCard(f: LordFixture, card: string): void {
  enter(f);
  const phase = lordOf(f.ctx, f.land).section.order.findIndex((loop) => loop.includes(card)) + 1;
  expect(phase, `the phase whose loop holds ${card}`).toBeGreaterThan(0);
  const held = (): boolean => { put(f, spot(f)); return own(f).step !== 'break'; };
  while (own(f).phase < phase) {
    until(f, held, 'the break ends');
    toGate(f);
    until(f, held, 'the break ends');
  }
  until(f, () => { put(f, spot(f)); return onStep(f, 'tell', card); }, `the tell of ${card}`);
}

export interface SeenMark {
  id: number;
  /** The play of a card it was first seen in, counted from one (a play begins on the tick a card's tell begins). */
  play: number;
  card: string;
  group: number | undefined;
  beat: number | undefined;
  /** The tick it was first seen live; null when it never was. */
  liveAt: number | null;
}

/**
 * One whole loop of every phase of a lord's fight, the stub rider standing where the fixture put him: every
 * mark of his that stood on any tick. A mark's number and its beat are written once, on the tick it is laid,
 * and never moved: the walk asks that of every later tick.
 */
export function marksOfAFight(land: number): SeenMark[] {
  const f = lordFixture({ land });
  enter(f);
  const seen = new Map<number, SeenMark>();
  let play = 0;
  let last = '';
  const look = (): void => {
    const o = own(f);
    const key = o.step === 'tell' ? `${o.card}@${o.from}` : last;
    if (o.step === 'tell' && key !== last) play += 1;
    last = key;
    for (const h of hazards(f)) {
      let m = seen.get(h.id);
      if (!m) seen.set(h.id, (m = { id: h.id, play, card: String(h.own['card']), group: h.group, beat: h.strikeBeat, liveAt: null }));
      expect(h.group, `the number of mark ${h.id} of ${m.card} on a later tick`).toBe(m.group);
      expect(h.strikeBeat, `the beat of mark ${h.id} of ${m.card} on a later tick`).toBe(m.beat);
      if (h.phase === 'live' && m.liveAt === null) m.liveAt = f.state.clock.tick;
    }
  };
  const phases = lordOf(f.ctx, land).section.order.length;
  for (let phase = 1; phase <= phases; phase++) {
    toPhase(f, phase);
    const loop = own(f).loop;
    until(f, () => { look(); return own(f).phase === phase && own(f).loop > loop; }, `a whole loop of phase ${phase} of land ${land}`);
  }
  return [...seen.values()];
}

const fights = new Map<number, SeenMark[]>();
/** The marks of a lord's fight, walked once a file. */
export function fightOf(land: number): SeenMark[] {
  if (!fights.has(land)) fights.set(land, marksOfAFight(land));
  return fights.get(land)!;
}
