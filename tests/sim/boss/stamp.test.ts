// The contract's words on a role's hazards (CONTRACT 3, src/sim/contract/types.ts, H6 `tellAt` and H8 `card`):
// every hazard a role lays says the tick its tell began and, where it plays a kit card, that card's code.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { kitCard } from '../../../src/data/index';
import type { KitCardCode } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import { bombardier } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import { stampHazards } from '../../../src/sim/boss/role';
import type { Frame, Role, RoleKit, RoleName } from '../../../src/sim/boss/role';
import { runner } from '../../../src/sim/boss/runner';
import { skylord } from '../../../src/sim/boss/skylord';
import { warlord } from '../../../src/sim/boss/warlord';
import { rideTo, roleFixture, tick } from './role-helpers';

/** `chase`: the rider keeps at the body's heels, for a role whose cards ask him near. */
const ROLES: { name: RoleName; make: (frame: Frame) => Role<RoleKit>; codes: KitCardCode[]; chase?: boolean }[] = [
  { name: 'Skylord', make: skylord, codes: ['S1', 'S2', 'S3', 'S4'] },
  { name: 'Warlord', make: warlord, codes: ['W1', 'W2', 'W3', 'W4'] },
  { name: 'Runner', make: runner, codes: ['R1', 'R2', 'R3', 'R4'], chase: true },
  { name: 'Marksman', make: marksman, codes: ['M1', 'M2', 'M3', 'M4'] },
  { name: 'Bombardier', make: bombardier, codes: ['Bo1', 'Bo2', 'Bo3', 'Bo4'] },
];

describe('the hazards of a role say when their tell began and which kit card they play (CONTRACT 3, H6, H8)', () => {
  for (const c of ROLES) {
    it(`${c.name}: on the tick a hazard is laid it says that tick, and the code of the kit card its name is`, () => {
      const f = roleFixture(c.make, c.name, true);
      f.answer = () => true;
      const seen = new Map<number, number>();
      const cards = new Set<string>();
      // The span of the test: the Runner's whole time in the ring, long enough for every role's loop to turn.
      const span = f.ctx.ticks(f.data.number('runner.escape_s'));
      for (let k = 0; k < span; k++) {
        if (c.chase) rideTo(f, { x: f.body.prev.x, y: f.body.prev.y });
        tick(f);
        for (const h of f.state.hazards) {
          if (h.owner !== 'boss' || seen.has(h.id)) continue;
          // An outline that cannot hurt yet (`mark.preview`) says the tick its fill will start, ahead of this one.
          if (h.mark?.preview) expect(h.tellAt).toBeGreaterThan(f.state.clock.tick);
          else expect(h.tellAt).toBe(f.state.clock.tick);
          seen.set(h.id, h.tellAt!);
          const code = c.codes.find((x) => kitCard(x).name === h.attack);
          expect(code).toBeDefined();
          expect(h.card).toBe(code);
          cards.add(h.card!);
        }
      }
      expect(seen.size).toBeGreaterThan(0);
      expect(cards.size).toBeGreaterThan(0);
      // A tell that began is never moved: the words stand as they were laid.
      for (const h of f.state.hazards) if (seen.has(h.id)) expect(h.tellAt).toBe(seen.get(h.id));
    });
  }

  for (const c of ROLES) {
    it(`${c.name}: its bag says the code of the kit card under way through a tell, a strike and a recovery, and '' in every other phase (LoopOwn.card, for Enemy.act)`, () => {
      const f = roleFixture(c.make, c.name, true);
      f.answer = () => true;
      const bag = () => f.fight.own[f.role.key] as unknown as { phase: string; attack: string; card?: string };
      expect(bag().card).toBe('');
      const said = new Set<string>();
      const span = f.ctx.ticks(f.data.number('runner.escape_s'));
      for (let k = 0; k < span; k++) {
        if (c.chase) rideTo(f, { x: f.body.prev.x, y: f.body.prev.y });
        tick(f);
        const o = bag();
        const playing = o.phase === 'tell' || o.phase === 'strike' || o.phase === 'recovery';
        if (playing && o.attack !== '') {
          // The card is the one whose name the kit gives the attack.
          const card = (f.kit as unknown as Record<string, { name: string }>)[o.attack]!;
          expect(c.codes).toContain(o.card);
          expect(kitCard(o.card as KitCardCode).name).toBe(card.name);
          said.add(o.card!);
        } else expect(o.card).toBe('');
      }
      expect(said.size).toBeGreaterThan(1);
    });
  }

  it('a hazard that plays no kit card of the role says its tick and no card; one that says its tick already keeps it and gains its card', () => {
    const f = roleFixture(skylord, 'Skylord', false);
    const base = { ownerId: f.body.id, owner: 'boss' as const, class: 'Hit' as const, phase: 'tell' as const, shape: { kind: 'circle' as const, x: 0, y: 0, r: 1 }, liveAt: 9, endAt: 9, once: true, own: {} };
    const sign = addHazard(f.state, { ...base, attack: 'a signature of the test' });
    const told = addHazard(f.state, { ...base, attack: kitCard('S1').name, tellAt: 3 });
    const other = addHazard(f.state, { ...base, owner: 'enemies', attack: kitCard('S1').name });
    f.state.clock.tick = 7;
    stampHazards(f.state, ['S1', 'S2', 'S3', 'S4']);
    expect(sign.tellAt).toBe(7);
    expect(sign.card).toBeUndefined();
    expect(told.tellAt).toBe(3);
    expect(told.card).toBe('S1');
    expect(other.tellAt).toBeUndefined();
  });
});
