// The Powder Ring's 'recovery' in the REAL boss module (src/sim/boss/index.ts with its look, beats.ts sayAct):
// one Powder Ring says the beat exactly once. Card Bo3 (ENEMIES-bosses.md l.400 "Recovery: straight into the
// opening") has no recovery of a time of its own, so the Bombardier's bag shows no 'recovery' phase of it and
// the frame's look, which says a card's 'recovery' where the body's act shows the state 'recover', says none;
// the role says it itself on the tick the strike ends (bombardier.ts, `recover`), through beats.ts sayBeat.
// This file holds that the two never say it twice, and that the data's line is met (game-plan/sound/cues.tsv:
// "recovery of Bo3 Powder Ring, first key"). Asked by the boss builder, Dec 4, 2026, 11:59 PM MT.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop). No number of the game.
const FILE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS });
import { SOUND_KEY_JOIN, kitCard, soundTriggers } from '../../../src/data/index';
import { bombardierOwn } from '../../../src/sim/boss/bombardier';
import { bossFixture, enter, own, tick } from './helpers';
import { fightOf } from './role-helpers';

/** The Powder Rings a ride waits for: more than one, so that "once a ring" is seen twice. A count of the test. */
const RINGS = [kitCard('Bo3'), kitCard('Bo3')].length;

function ride(strong: boolean): void {
  const where = fightOf('Bombardier', strong);
  const f = bossFixture({ level: where.level });
  const body = enter(f, where.fight);
  const name = kitCard('Bo3').name;
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  const owes: number[] = [];
  const says: { tick: number; cls: string; hazard: number; id: number; body: string }[] = [];
  const classes = new Set<string>();
  const states = new Set<string>();
  let was = false;
  let at = f.ctx.events.length;
  for (let i = 0; i < limit && owes.length < RINGS; i++) {
    tick(f);
    const now = f.state.clock.tick;
    const bag = own(f).phase === 'role' ? bombardierOwn(f.state.boss!) : null;
    const striking = bag !== null && bag.attack === 'ring' && bag.phase === 'strike';
    if (was && !striking) owes.push(now);
    was = striking;
    for (const h of f.state.hazards) if (h.owner === 'boss' && h.attack === name) classes.add(h.class);
    if (body.act && body.act.card !== '' && kitCard(body.act.card as Parameters<typeof kitCard>[0]).name === name) states.add(body.act.state);
    for (const e of f.ctx.events.slice(at)) {
      if (e.type === 'attackBeat' && e.beat === 'recovery' && e.attack === name) says.push({ tick: now, cls: e.class, hazard: e.hazard, id: e.id, body: e.body });
    }
    at = f.ctx.events.length;
  }
  expect(owes).toHaveLength(RINGS);
  // The body's act never showed a recovery of the card: the frame's look had none to say.
  expect([...states].sort()).toEqual(['strike', 'tell']);
  expect([...classes]).toHaveLength([name].length);
  // Exactly once a Powder Ring, on the tick its strike ended, under the card's own class, with no hazard.
  expect(says).toEqual(owes.map((t) => ({ tick: t, cls: [...classes][0], hazard: -1, id: body.id, body: body.body })));
}

describe('the Powder Ring\'s recovery in the real boss module', () => {
  it('the data keys a cue to the Powder Ring\'s recovery of a Bombardier', () => {
    const key = SOUND_KEY_JOIN + kitCard('Bo3').name + SOUND_KEY_JOIN + 'recovery';
    const lines = Object.values(soundTriggers.cues).flat().filter((l) => l.trigger === 'attackBeat' && l.key.endsWith(key));
    expect(lines.length).toBeGreaterThan(0);
  });

  it('the plain form: one Powder Ring says its \'recovery\' exactly once, on the tick its strike ends', () => {
    ride(false);
  });

  it('the stronger form (the land\'s rest follows the ring): the same', () => {
    ride(true);
  });
});
