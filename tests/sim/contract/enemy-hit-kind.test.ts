// THE EVENT enemyHit SAYS WHEN IT IS A TICK OF A STATUS (T51; the lead's yes of Dec 5, 2026, 10:05 PM MT to
// the sound builder's ask, and its "BUILD" of Dec 6, 1:48 AM MT on the contract's pick: "the optional key
// kind?: 'status' on the event enemyHit ... copied by whoever lands the hit from EnemyHit.kind only where it
// says 'status', absent on every blow; logged, not hashed, no stored ride moves"). The plan:
// game-plan/SOUND.md l.166, "a status sound only when the status takes hold; no sound for a tick of damage":
// the sound must tell a tick of a Bleed or a Burn from a blow, and the event said neither.
// Held here: the key and its sentence, the ONE reading every sender spreads into its event (hitKindTold of
// hits.ts), the guard the bed asks of every event (hitKindStrays), and that the hash does not move. Each
// sender's copying is its own (the enemies, the boss, the lords); the sound's reading is held by
// tests/sound/ticks.test.ts on the real loop through all three.
// No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, hitKindStrays, hitKindTold, makeFixture } from '../../../src/sim/contract/index';
import type { EnemyHit, HitKind, SimEvent, SimEventBody } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FULL = settingNumber('revive_health');
type HitEvent = Extract<SimEvent, { type: 'enemyHit' }>;
type HitBody = Extract<SimEventBody, { type: 'enemyHit' }>;

/** Every word of a hit's kind, by the type itself: tsc refuses this table when a word comes or goes. */
const WORDS: Record<HitKind, true> = { direct: true, area: true, status: true };
const KINDS = Object.keys(WORDS) as HitKind[];

/** The sentence over the event enemyHit in the contract, as one run of words: the comment's stars and line ends taken out. */
function sentenceOfEnemyHit(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/events.ts'), 'utf8');
  const at = text.indexOf("  | { type: 'enemyHit';");
  expect(at, 'the event enemyHit in src/sim/contract/events.ts').toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** A fixture with one body, and the event a module that lands `hit` on it sends: the request's kind told by the one reading. */
function landed(hit: Omit<EnemyHit, 'enemyId'>): { event: HitEvent; hash: string } {
  const { state, ctx, modules } = makeFixture({});
  const e = modules.enemies.spawn(state, ctx, { body: 'none', form: 'regular', pos: state.rider.pos, hpMult: FULL, hp: null, slot: -1 });
  ctx.takeEvents();
  const body: HitBody = { type: 'enemyHit', id: e.id, weapon: hit.weapon, amount: hit.amount, crit: hit.crit, pos: { ...e.pos }, ...hitKindTold(hit) };
  ctx.emit(body);
  const events = ctx.takeEvents().filter((x): x is HitEvent => x.type === 'enemyHit');
  expect(events.length).toBe(1);
  return { event: events[0]!, hash: hashState(state) };
}

describe('the event enemyHit: `kind` says a tick of a status, and nothing on a blow', () => {
  it('the contract says so over the event: the request\'s own word, copied where it says status alone, absent on every blow, by whoever lands the hit', () => {
    const words = sentenceOfEnemyHit();
    expect(words).toMatch(/kind is the request's own word/);
    expect(words).toMatch(/EnemyHit\.kind/);
    expect(words).toMatch(/only where it says 'status'/);
    expect(words).toMatch(/absent on every blow/);
    expect(words).toMatch(/hitKindTold/);
    expect(words).toMatch(/SOUND\.md l\.166/);
  });

  it('the event\'s key holds the one word or is absent (held by tsc): no blow\'s word fits it', () => {
    const one: [NonNullable<HitEvent['kind']>] extends ['status'] ? true : false = true;
    const back: ['status'] extends [NonNullable<HitEvent['kind']>] ? true : false = true;
    expect([one, back]).toEqual([true, true]);
  });

  it('hitKindTold, the one reading: a request that says status gives the key; every other word and no word give nothing at all', () => {
    for (const kind of KINDS) {
      const told = hitKindTold({ kind });
      if (kind === 'status') expect(told).toEqual({ kind: 'status' });
      else expect([kind, Object.keys(told)]).toEqual([kind, []]);
    }
    expect(Object.keys(hitKindTold({}))).toEqual([]);
    // What it gives is its own on every asking: a sender that writes on its event moves no other.
    expect(hitKindTold({ kind: 'status' })).not.toBe(hitKindTold({ kind: 'status' }));
  });

  it('an event sent with the reading spread in: a tick of a status carries the key, a blow of any word carries none', () => {
    const { state } = makeFixture({});
    const weapon = state.meta.start.loadout.starter;
    for (const kind of KINDS) {
      const { event } = landed({ amount: FULL, weapon, crit: false, kind });
      expect([kind, 'kind' in event, event.kind]).toEqual([kind, kind === 'status', kind === 'status' ? 'status' : undefined]);
      expect(hitKindStrays(event)).toBe(false);
    }
    const { event } = landed({ amount: FULL, weapon, crit: false });
    expect('kind' in event).toBe(false);
    expect(hitKindStrays(event)).toBe(false);
  });

  it('an event is logged and not hashed: the state hashes the same with the key and without it', () => {
    const { state } = makeFixture({});
    const weapon = state.meta.start.loadout.starter;
    const tick = landed({ amount: FULL, weapon, crit: false, kind: 'status' });
    const blow = landed({ amount: FULL, weapon, crit: false, kind: 'direct' });
    expect(tick.event.kind).toBe('status');
    expect(tick.hash).toBe(blow.hash);
  });

  it('hitKindStrays: a blow\'s word on the event, or a key that holds nothing, strays; another event never does', () => {
    const { event } = landed({ amount: FULL, weapon: null, crit: false, kind: 'status' });
    for (const kind of KINDS) {
      const bent = { ...event, kind } as unknown as SimEvent;
      expect([kind, hitKindStrays(bent)]).toEqual([kind, kind !== 'status']);
    }
    expect(hitKindStrays({ ...event, kind: undefined } as unknown as SimEvent)).toBe(true);
    const { kind: _gone, ...plain } = event;
    void _gone;
    expect(hitKindStrays(plain)).toBe(false);
    expect(hitKindStrays({ type: 'enemySpawned', id: event.id, body: 'none', form: 'regular', pos: event.pos, tick: event.tick })).toBe(false);
  });
});
