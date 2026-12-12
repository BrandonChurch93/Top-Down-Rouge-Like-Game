// THE EVENT enemyHit NAMES THE PLACE A KNIGHT'S BLOW CAME FROM (the keeper's row O235, the state's part;
// ASKS N1 of work/CONTRACT-3-ASKS.md, the effects' painter's ask by kit/REQUESTS.md R15: "The spark's and
// the burst's item carry the direction of the blow in `angle` (away from the attacker ...)"). The request
// has held the place since contract 2 (modules.ts, EnemyHit.from: an arrow's, a hatchet's, a falcon's own
// place at the hit; the knight's for a cut made from him); the event carried it for a foe's blow alone
// (R113, `from`), so the scene turns the spark of every hit of the knight's from where he stands, whatever
// flew. An additive door (rule 24; the lead's ct77): a key of its own, `blowFrom`; the word of `from` stays
// as it is, letter for letter.
// Held here: the key and its sentence, the ONE reading every sender spreads into its event (hitFromTold of
// hits.ts), the guard (blowFromStrays), that the bed asks it of every event, and that the hash does not
// move. Each sender's copying is its own (the enemies, the boss, the lords), and the scene's reading the
// scene's.
// No number of the game is typed: the places are the fixture's own.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { blowFromStrays, hashState, hitFromTold, makeFixture } from '../../../src/sim/contract/index';
import type { EnemyHit, HitKind, SimEvent, SimEventBody, State, Vec } from '../../../src/sim/contract/index';
import { eventFaults } from '../integration/bed';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const GAP = settingNumber('rider_body_radius_L');
const FULL = settingNumber('revive_health');
type HitEvent = Extract<SimEvent, { type: 'enemyHit' }>;
type HitBody = Extract<SimEventBody, { type: 'enemyHit' }>;
type Asked = Omit<EnemyHit, 'enemyId'>;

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

/**
 * A fixture with one body, and the event a module that lands `hit` on it sends: a foe's place by R113's own
 * copying, the knight's blow by the one reading.
 */
function landed(hit: Asked): { event: HitEvent; hash: string; struck: Vec; state: State } {
  const { state, ctx, modules } = makeFixture({});
  const e = modules.enemies.spawn(state, ctx, { body: 'none', form: 'regular', pos: state.rider.pos, hpMult: FULL, hp: null, slot: -1 });
  ctx.takeEvents();
  const body: HitBody = {
    type: 'enemyHit', id: e.id, weapon: hit.weapon, amount: hit.amount, crit: hit.crit, pos: { ...e.pos },
    ...(hit.source === 'enemy' ? { source: hit.source } : {}),
    ...(hit.source === 'enemy' && hit.from !== undefined ? { from: { ...hit.from } } : {}),
    ...hitFromTold(hit),
  };
  ctx.emit(body);
  const events = ctx.takeEvents().filter((x): x is HitEvent => x.type === 'enemyHit');
  expect(events.length).toBe(1);
  return { event: events[0]!, hash: hashState(state), struck: { ...e.pos }, state };
}

/** A place that is not the knight's: where a thing that flew stood at the hit. */
function flown(): { place: Vec; weapon: Asked['weapon'] } {
  const { state } = makeFixture({});
  return { place: { x: state.rider.pos.x + GAP, y: state.rider.pos.y - GAP }, weapon: state.meta.start.loadout.starter };
}

describe('the event enemyHit: `blowFrom` names the place a knight\'s blow came from', () => {
  it('the contract says so over the event: the request\'s own place, copied by whoever lands the hit, on a hit of the knight\'s that is a blow', () => {
    const words = sentenceOfEnemyHit();
    expect(words).toMatch(/blowFrom is the place a KNIGHT'S blow came from/);
    expect(words).toMatch(/the request's own word \(EnemyHit\.from, modules\.ts/);
    expect(words).toMatch(/never the request's object/);
    expect(words).toMatch(/Absent on a tick of a status/);
    expect(words).toMatch(/hitFromTold\(hit\) of hits\.ts/);
    expect(words).toMatch(/blowFromStrays \(hits\.ts\)/);
    expect(words).toMatch(/REQUESTS\.md R15/);
    expect(words).toMatch(/logged and not hashed/);
  });

  it('the word of `from` stands as it stood: a FOE\'S blow alone, absent on every hit whose source is not an enemy', () => {
    const words = sentenceOfEnemyHit();
    expect(words).toMatch(/from is the place a FOE'S blow came from, on a hit that says source: 'enemy' alone/);
    expect(words).toMatch(/and on every hit whose source is not an enemy, whatever its request holds/);
    expect(words).toMatch(/so no event of the knight's hits moves/);
  });

  it('the request and the event say the place with the same type: a Vec or absent (held by tsc)', () => {
    const same: [EnemyHit['from']] extends [HitEvent['blowFrom']] ? true : false = true;
    const back: [HitEvent['blowFrom']] extends [EnemyHit['from']] ? true : false = true;
    expect([same, back]).toEqual([true, true]);
    // @ts-expect-error a place is a Vec, not an id of a body
    const wrong: HitEvent = { type: 'enemyHit', tick: 0, id: 0, weapon: null, amount: 0, crit: false, pos: { x: 0, y: 0 }, blowFrom: 0 };
    expect(wrong.type).toBe('enemyHit');
  });

  it('hitFromTold, the one reading: a blow of the knight\'s with a place gives it, a place of its own; a tick of a status, a foe\'s hit and a hit with no place give nothing at all', () => {
    const { place } = flown();
    for (const kind of KINDS) {
      const told = hitFromTold({ kind, from: place });
      if (kind === 'status') expect([kind, Object.keys(told)]).toEqual([kind, []]);
      else expect([kind, told]).toEqual([kind, { blowFrom: place }]);
    }
    // A hit that says no kind (one made before contract 2) and names a place: the place is told.
    expect(hitFromTold({ from: place })).toEqual({ blowFrom: place });
    // No place in the request: no key, whatever the kind (a bolt from the sky, a curse; a hit that fills nothing).
    for (const kind of KINDS) expect([kind, Object.keys(hitFromTold({ kind }))]).toEqual([kind, []]);
    expect(Object.keys(hitFromTold({}))).toEqual([]);
    // A foe's hit: its place is the word `from` (R113), never this one.
    expect(Object.keys(hitFromTold({ source: 'enemy', from: place }))).toEqual([]);
    for (const kind of KINDS) expect([kind, Object.keys(hitFromTold({ source: 'enemy', kind, from: place }))]).toEqual([kind, []]);
    // A place of the event's own, and a new one on every asking: the request's object is never handed on.
    const told = hitFromTold({ from: place });
    expect(told.blowFrom).not.toBe(place);
    expect(hitFromTold({ from: place }).blowFrom).not.toBe(told.blowFrom);
    expect(place).toEqual(flown().place);
  });

  it('an event sent with the reading spread in: the knight\'s blow carries `blowFrom` and no `from`, a foe\'s carries `from` and no `blowFrom`', () => {
    const { place, weapon } = flown();
    const knights = landed({ amount: FULL, weapon, crit: false, kind: 'direct', from: place });
    expect(['blowFrom' in knights.event, 'from' in knights.event, knights.event.blowFrom]).toEqual([true, false, place]);
    expect(knights.event.blowFrom).not.toBe(place);
    expect(blowFromStrays(knights.event)).toBe(false);
    // The blow's way is from that place to the struck body's, which is no place the knight stands at.
    expect([knights.struck.x - knights.event.blowFrom!.x, knights.struck.y - knights.event.blowFrom!.y]).toEqual([-GAP, GAP]);

    const foes = landed({ amount: FULL, weapon: null, crit: false, source: 'enemy', from: place });
    expect(['blowFrom' in foes.event, 'from' in foes.event, foes.event.from]).toEqual([false, true, place]);
    expect(blowFromStrays(foes.event)).toBe(false);

    const tick = landed({ amount: FULL, weapon, crit: false, kind: 'status', from: place });
    expect(['blowFrom' in tick.event, 'from' in tick.event]).toEqual([false, false]);
    expect(blowFromStrays(tick.event)).toBe(false);

    const placeless = landed({ amount: FULL, weapon, crit: false, kind: 'area' });
    expect(['blowFrom' in placeless.event, 'from' in placeless.event]).toEqual([false, false]);
    expect(blowFromStrays(placeless.event)).toBe(false);
  });

  it('an event is logged and not hashed: the state hashes the same with the key and without it', () => {
    const { place, weapon } = flown();
    const told = landed({ amount: FULL, weapon, crit: false, kind: 'direct', from: place });
    const untold = landed({ amount: FULL, weapon, crit: false, kind: 'direct' });
    expect('blowFrom' in told.event).toBe(true);
    expect('blowFrom' in untold.event).toBe(false);
    expect(told.hash).toBe(untold.hash);
  });

  it('blowFromStrays: a place that is none, or the key beside a foe\'s hit or a tick of a status, strays; an event without the key and another event never do', () => {
    const { place, weapon } = flown();
    const { event } = landed({ amount: FULL, weapon, crit: false, kind: 'direct', from: place });
    expect(blowFromStrays(event)).toBe(false);
    const bent: unknown[] = [undefined, null, place.x, [place.x, place.y], {}, { x: place.x }, { y: place.y }, { x: String(place.x), y: place.y }, { x: Number.NaN, y: place.y }, { x: place.x, y: Number.POSITIVE_INFINITY }];
    for (const blowFrom of bent) expect([JSON.stringify(blowFrom), blowFromStrays({ ...event, blowFrom } as unknown as SimEvent)]).toEqual([JSON.stringify(blowFrom), true]);
    // The key beside the words it never stands with.
    expect(blowFromStrays({ ...event, source: 'enemy' })).toBe(true);
    expect(blowFromStrays({ ...event, kind: 'status' })).toBe(true);
    // No key: no fault, whatever else the event says.
    const { blowFrom: _gone, ...plain } = event;
    void _gone;
    expect(blowFromStrays(plain)).toBe(false);
    expect(blowFromStrays({ ...plain, source: 'enemy', from: { ...place } })).toBe(false);
    expect(blowFromStrays({ ...plain, kind: 'status' })).toBe(false);
    expect(blowFromStrays({ type: 'enemySpawned', id: event.id, body: 'none', form: 'regular', pos: event.pos })).toBe(false);
  });

  it('the bed asks the guard of every event of every ride: eventFaults names a blow\'s place that strays, and no event that holds', () => {
    const { place, weapon } = flown();
    const { event, state } = landed({ amount: FULL, weapon, crit: false, kind: 'direct', from: place });
    expect(eventFaults([event], state)).toEqual([]);
    const { blowFrom: _gone, ...plain } = event;
    void _gone;
    expect(eventFaults([plain], state)).toEqual([]);
    for (const bent of [{ ...event, source: 'enemy' }, { ...event, blowFrom: { x: place.x } }] as unknown as SimEvent[]) {
      expect(eventFaults([bent], state).join('; ')).toMatch(/enemyHit of enemy \d+ carries a blow's place that strays/);
    }
  });
});
