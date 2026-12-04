// A card's own shield outside a break (`LordOwn.shielded`, frame.ts `shield`). THE MANAGER'S RULING (the
// manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, C.3: the wait of the Winter Sovereign's F3): "as in a phase
// break, unhittable and harmless (l.38), shown as one (shield hatch and text cue, l.42)". The frame's part:
// no hit deals while it is on, the view shows it as a break's shield, and it does not outlive its card.
import { describe, expect, it, vi } from 'vitest';
import { lordOf, lordOwn, lordRest, shield } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx } from '../../../../src/sim/boss/lords/frame';
import { enter, events, hit, kit, lordBody, lordFixture, own, toGate, until, untilStep, view } from './helpers';
import type { LordFixture } from './helpers';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

function cardCtx(f: LordFixture): CardCtx {
  const fight = f.state.boss!;
  return { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body: lordBody(f), kit: kit(f), lord: lordOf(f.ctx, f.land) };
}

/** In the fight, in the recovery of the first card: no tell, strike or break is on. */
function inRecovery(land: number): LordFixture {
  const f = lordFixture({ land });
  enter(f);
  untilStep(f, 'recovery');
  return f;
}

/** A hit far smaller than what stands above the first gate. */
const small = (f: LordFixture): number => lordBody(f).maxHp / 1000;

describe('a card\'s own shield outside a break (the manager\'s ruling BUILD-22, C.3)', () => {
  for (const land of [1, 2, 3, 4]) {
    it(`land ${land}: off from the start; on, no hit deals, nothing targets him and the view shows a shield; off, he is hit again`, () => {
      const f = inRecovery(land);
      const body = lordBody(f);
      expect(own(f).shielded).toBe(false);
      expect(view(f).shield).toBe(false);
      expect(hit(f, small(f)).dealt).toBeGreaterThan(0);

      shield(cardCtx(f), true);
      const hp = body.hp;
      const hits = events(f, 'enemyHit').length;
      expect(own(f).shielded).toBe(true);
      expect(body.targetable).toBe(false);
      expect(view(f).shield).toBe(true);
      expect(view(f).step).not.toBe('break');
      expect(hit(f, small(f))).toEqual({ dealt: 0, killed: false });
      // Not even a blow that would cross the gate: the phase stands.
      const phase = own(f).phase;
      expect(toGate(f)).toEqual({ dealt: 0, killed: false });
      expect(body.hp).toBe(hp);
      expect(own(f).phase).toBe(phase);
      expect(events(f, 'enemyHit').length).toBe(hits);

      shield(cardCtx(f), false);
      expect(own(f).shielded).toBe(false);
      expect(body.targetable).toBe(true);
      expect(view(f).shield).toBe(false);
      expect(hit(f, small(f)).dealt).toBeGreaterThan(0);
      expect(body.hp).toBeLessThan(hp);
    });
  }

  it('it does not outlive its card: the next tell drops it and he is hittable again', () => {
    const f = inRecovery(1);
    shield(cardCtx(f), true);
    untilStep(f, 'tell');
    expect(own(f).shielded).toBe(false);
    expect(lordBody(f).targetable).toBe(true);
    expect(view(f).shield).toBe(false);
    expect(hit(f, small(f)).dealt).toBeGreaterThan(0);
  });

  it('a Rise again drops it: in the rest he is hittable and shows no shield (l.43)', () => {
    const f = inRecovery(1);
    shield(cardCtx(f), true);
    lordRest(f.state, f.ctx, kit(f).breakS);
    expect(own(f).step).toBe('rest');
    expect(own(f).shielded).toBe(false);
    expect(lordBody(f).targetable).toBe(true);
    expect(view(f).shield).toBe(false);
    expect(hit(f, small(f)).dealt).toBeGreaterThan(0);
  });

  it('in a break the frame holds the body itself: a card\'s shield turned off leaves him unhittable until the break ends', () => {
    const f = inRecovery(1);
    toGate(f);
    expect(own(f).step).toBe('break');
    shield(cardCtx(f), false);
    expect(lordBody(f).targetable).toBe(false);
    expect(view(f).shield).toBe(true);
    expect(hit(f, small(f)).dealt).toBe(0);
    until(f, () => own(f).step !== 'break', 'the break ends');
    expect(lordBody(f).targetable).toBe(true);
    expect(view(f).shield).toBe(false);
  });

  it('a fight saved before the field was there reads as no shield', () => {
    const f = inRecovery(1);
    delete (own(f) as { shielded?: boolean }).shielded;
    expect(view(f).shield).toBe(false);
    expect(hit(f, small(f)).dealt).toBeGreaterThan(0);
  });
});
