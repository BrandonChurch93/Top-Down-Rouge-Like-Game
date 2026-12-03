// The wiring of the hands into the enemies' module (Phase 2): every roster body of every form is spawned by
// enemies.spawn and played by the real module with no throw; a hand's body plays its card there; and what the
// module lends the hands (frame.ts, Host) holds the rules of the plan: a child, a blast, a death by its own
// card, the cap, a Small Child, a summon.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import type { Enemy, EnemyForm, SimEvent } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { handNameOf } from '../../../src/sim/enemies/hands';
import { cardOf, num } from '../../../src/sim/enemies/reads';
import { isSummon } from '../../../src/sim/enemies/summoner';
import { attacking, enemies, makeBed } from './driver';
import type { Bed } from './driver';

/** The forms a body of the waves comes in; a body of two behaviours is a named elite and comes as one. */
const FORMS: readonly EnemyForm[] = ['regular', 'elite', 'event', 'helper'];

function of<T extends SimEvent['type']>(bed: Bed, type: T): Extract<SimEvent, { type: T }>[] {
  return bed.events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);
}

const mine = (bed: Bed): Enemy[] => bed.state.enemies.filter((e) => e.owner === 'enemies' && !e.gone);

/** A body of a land by its shown name, set down `d` L to the right of the rider. */
function put(bed: Bed, land: string, name: string, form: EnemyForm, d: number, dy = 0): Enemy {
  const rider = bed.state.rider.pos;
  return bed.put(bodyId(bed.data, land, name), form, { x: rider.x + d, y: rider.y + dy });
}

const graceTicks = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s'));

describe('every roster body in the real module', () => {
  const probe = makeBed();
  const rows = probe.data.tables.rosters.flatMap((land) => land.bodies.map((b) => ({ land: land.code, name: b.name, role: b.fields['Behaviour']!.raw, named: b.fields['Stats']?.classes?.['health']?.class === 'Elite' })));

  it('holds the rosters of the data', () => {
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.some((r) => r.named)).toBe(true);
  });

  it('spawns each in each of its forms and plays it for a card\'s time with no throw, each in a hand\'s or the module\'s care', () => {
    // As long as the slowest first card of a body: the grace and the Sapper's fuse twice over.
    const seconds = settingNumber('arrival_grace_s') + 2 * num('Lit Fuse, Sapper', 'tell_s');
    let played = 0;
    const busy = new Set<string>();
    for (const row of rows) {
      for (const form of row.named ? (['namedElite'] as const) : FORMS) {
        const bed = makeBed();
        const at = num('Single Bolt, Skirmisher', 'rangeFrom_L');
        const e = put(bed, row.land, row.name, form, at);
        // A walking regular beside it, for a card that asks for one (a rally).
        put(bed, 'LA1', 'Boar Raider', 'regular', at, at / 2);
        expect(() => bed.step(bed.ctx.ticks(seconds), () => {
          if (attacking(e)) busy.add(`${row.role}|${form === 'namedElite' ? 'named' : form === 'elite' ? 'elite' : 'plain'}`);
        }), `${row.land} ${row.name} as ${form}`).not.toThrow();
        for (const o of bed.state.enemies) {
          expect(Number.isFinite(o.pos.x) && Number.isFinite(o.pos.y), `${row.name} as ${form}: a place`).toBe(true);
          expect(Number.isFinite(o.hp), `${row.name} as ${form}: health`).toBe(true);
        }
        played += 1;
      }
    }
    expect(played).toBe(rows.filter((r) => !r.named).length * FORMS.length + rows.filter((r) => r.named).length);
    // The behaviours whose cards were seen under way, a regular's and an elite's: no body stood idle for want
    // of a reader of its cards.
    for (const role of ['Swarmer', 'Skirmisher', 'Sapper', 'Telegraphed Charger', 'Splitter', 'Summoner']) {
      expect(busy.has(`${role}|plain`), `${role}, a regular`).toBe(true);
      expect(busy.has(`${role}|elite`), `${role}, an elite`).toBe(true);
    }
  });

  it('gives a hand\'s body one cooldown slot and the module\'s own a slot a card', () => {
    const bed = makeBed();
    const shooter = put(bed, 'LA1', 'Brigand Crossbowman', 'regular', 1);
    const raider = put(bed, 'LA1', 'Boar Raider', 'regular', 1);
    expect(handNameOf(shooter)).toBe('skirmisher');
    expect(handNameOf(raider)).toBeNull();
    expect((shooter.ai['cds'] as number[]).length).toBe(1);
    expect((raider.ai['cds'] as number[]).length).toBeGreaterThan(0);
  });
});

describe('a hand\'s body in the real module', () => {
  it('a Skirmisher tells for its card\'s tell from the tick its grace ends, and its bolt is on the field after it', () => {
    const bed = makeBed();
    const heading = 'Single Bolt, Skirmisher';
    const e = put(bed, 'LA1', 'Brigand Crossbowman', 'regular', (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2);
    e.slowMult = 0;
    let began = -1;
    let shot = -1;
    bed.step(graceTicks(bed) + bed.ctx.ticks(num(heading, 'tell_s') + num(heading, 'strike_s')) + 1, () => {
      const tick = bed.state.clock.tick;
      if (attacking(e) && began < 0) began = tick;
      if (shot < 0 && bed.state.hazards.some((h) => h.attack === heading.split(',')[0] && h.phase === 'live')) shot = tick;
    });
    expect(began).toBe(e.onScreenTick + graceTicks(bed));
    expect(shot).toBeGreaterThanOrEqual(began + bed.ctx.ticks(num(heading, 'tell_s')));
  });

  it('a Charger\'s Ram carries the body along its lane by the module\'s step, and no touch counts through the strike', () => {
    const bed = makeBed();
    const heading = 'Ram, Telegraphed Charger';
    const e = put(bed, 'LA1', 'Battering Rammer', 'regular', (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2);
    e.slowMult = 0;
    const from = e.pos.x;
    let struck = 0;
    bed.step(graceTicks(bed) + bed.ctx.ticks(num(heading, 'tell_s') + num(heading, 'strike_s')) + 1, () => {
      if (e.ai['st'] !== 'strike') return;
      struck += 1;
      expect(e.contact).toBe(false);
    });
    expect(struck).toBeGreaterThan(0);
    // Slowed to nothing it could not walk: what moved it is the card's own travel, toward the rider.
    expect(e.pos.x).toBeLessThan(from);
  });

  it('a body that is stunned stands, and its card goes on a tick later for each tick held', () => {
    const run = (stun: number): number => {
      const bed = makeBed();
      const heading = 'Single Bolt, Skirmisher';
      const e = put(bed, 'LA1', 'Brigand Crossbowman', 'regular', (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2);
      e.slowMult = 0;
      let shot = -1;
      bed.step(graceTicks(bed) + 1);
      expect(e.ai['st']).toBe('tell');
      e.stunUntil = bed.state.clock.tick + 1 + stun;
      bed.step(stun + bed.ctx.ticks(num(heading, 'tell_s') + num(heading, 'strike_s')) + 1, () => {
        if (shot < 0 && bed.state.hazards.some((h) => h.attack === heading.split(',')[0] && h.phase === 'live')) shot = bed.state.clock.tick;
      });
      return shot;
    };
    const plain = run(0);
    expect(plain).toBeGreaterThan(0);
    const held = graceTicks(makeBed());
    expect(run(held)).toBe(plain + held);
  });
});

describe('what the module lends the hands', () => {
  it('a Sapper dies at its own blast with no kill of the rider\'s, and leaves what it carries', () => {
    const bed = makeBed();
    const heading = 'Lit Fuse, Sapper';
    const e = put(bed, 'LA1', 'Siege Sapper', 'regular', num(heading, 'range_L') / 2);
    const kills = bed.state.stats.kills;
    bed.step(graceTicks(bed) + bed.ctx.ticks(num(heading, 'tell_s') + num(heading, 'strike_s')) + 2);
    expect(e.gone).toBe(true);
    expect(bed.state.enemies.includes(e)).toBe(false);
    expect(of(bed, 'enemyKilled').length).toBe(0);
    expect(bed.state.stats.kills).toBe(kills);
    expect(bed.calls.drops).toEqual([{ id: e.id, credit: false }]);
    expect(bed.state.hazards.filter((h) => h.ownerId === e.id && h.phase !== 'spent').length).toBe(0);
  });

  it('a body a Sapper\'s blast kills leaves its drop with no credit, and a helper it kills leaves none', () => {
    const bed = makeBed();
    const heading = 'Lit Fuse, Sapper';
    const e = put(bed, 'LA1', 'Siege Sapper', 'regular', num(heading, 'range_L') / 2);
    const near = put(bed, 'LA1', 'Boar Raider', 'regular', num(heading, 'range_L') / 2, e.radius);
    const helper = put(bed, 'LA1', 'Boar Raider', 'helper', num(heading, 'range_L') / 2, 0 - e.radius);
    near.slowMult = 0;
    helper.slowMult = 0;
    // Each has less health than the blast's class deals on this level.
    near.hp = Math.min(near.hp, 1);
    helper.hp = Math.min(helper.hp, 1);
    bed.step(graceTicks(bed) + bed.ctx.ticks(num(heading, 'tell_s') + num(heading, 'strike_s')) + 2);
    expect([e.gone, near.gone, helper.gone]).toEqual([true, true, true]);
    expect(of(bed, 'enemyKilled').length).toBe(0);
    expect(bed.calls.drops.map((d) => d.id).sort((a, b) => a - b)).toEqual([e.id, near.id].sort((a, b) => a - b));
    expect(bed.calls.drops.every((d) => !d.credit)).toBe(true);
  });

  it('a Splitter\'s kill is the rider\'s, and its Small Children walk, touch as Graze and pay nothing', () => {
    const bed = makeBed();
    const split = 'Split, Splitter on death';
    const e = put(bed, 'LA4', 'Sand Wraith', 'regular', 1);
    bed.step();
    enemies.kill(bed.state, bed.ctx, e.id, null);
    expect(bed.calls.drops).toEqual([{ id: e.id, credit: true }]);
    bed.step(bed.ctx.ticks(num(split, 'rise_s')) + bed.ctx.ticks(num(split, 'tell_s')) + 2);
    const brood = mine(bed);
    expect(brood.length).toBeGreaterThan(0);
    const word = cardOf(split).fields['Strike']!.raw;
    for (const child of brood) {
      expect(child.ai['small']).toBe(1);
      expect(child.ai['parent']).toBe(e.id);
      // Contract 3 (E2): the field holds it too, for whoever reads the body.
      expect(child.parent).toBe(e.id);
      expect(word).toContain(child.hpClass);
      expect(child.maxHp).toBe(settingNumber(`hp_${child.hpClass.toLowerCase()}` as SettingName));
      expect(child.radius).toBe(settingNumber(`enemy_${child.hpClass.toLowerCase()}_body_radius_L` as SettingName));
      expect(child.contactClass).toBe('Graze');
      expect(child.carriesGold).toBe(false);
    }
    const before = bed.calls.drops.length;
    const kills = bed.state.stats.kills;
    enemies.kill(bed.state, bed.ctx, brood[0]!.id, null);
    expect(bed.calls.drops.length).toBe(before);
    // A kill all the same: the rider's count rises and the event is sent.
    expect(bed.state.stats.kills).toBe(kills + 1);
    bed.step();
    expect(of(bed, 'enemyKilled').some((k) => k.id === brood[0]!.id)).toBe(true);
  });

  it('no child is born past the cap of the field', () => {
    const bed = makeBed();
    const e = put(bed, 'LA4', 'Sand Wraith', 'regular', 1);
    bed.step();
    bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: mine(bed).length - 1 };
    enemies.kill(bed.state, bed.ctx, e.id, null);
    const split = 'Split, Splitter on death';
    bed.step(bed.ctx.ticks(num(split, 'rise_s')) + bed.ctx.ticks(num(split, 'tell_s')) + 2);
    expect(mine(bed).length).toBe(0);
  });

  it('a Summoner\'s summon comes with no touch in its grace, and pays nothing when it is killed', () => {
    const bed = makeBed();
    const heading = 'Raise, Summoner';
    const e = put(bed, 'LA2', 'Coven Hexer', 'regular', (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2);
    e.slowMult = 0;
    let adds: Enemy[] = [];
    let touched = false;
    bed.step(graceTicks(bed) + bed.ctx.ticks(num(heading, 'tell_s') + num(heading, 'strike_s')) + graceTicks(bed), () => {
      const now = mine(bed).filter((o) => o.id !== e.id);
      if (adds.length === 0 && now.length > 0) {
        adds = now;
        touched = now.some((o) => o.contact);
      }
    });
    expect(adds.length).toBeGreaterThan(0);
    expect(touched).toBe(false);
    for (const add of adds) {
      expect(isSummon(add)).toBe(true);
      expect(add.ai['parent']).toBe(e.id);
      expect(add.parent).toBe(e.id);
    }
    const before = bed.calls.drops.length;
    enemies.kill(bed.state, bed.ctx, adds[0]!.id, null);
    expect(bed.calls.drops.length).toBe(before);
  });
});
