// The Siege Sapper (EN1-5; game-plan/ENEMIES-behaviours.md l.274 to l.309), a `Size: 1x` regular of Light health
// that runs at the rider with a lit keg: the count of his tell's keys by the plan's own arithmetic, his line of
// the register, and what his painter lays through the Lit Fuse (the wind-up's three keys over the tell; the
// strike's three and the recovery's three over the blast, row O1607 of work/OWED.md).
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { attackCard } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { keyAt, tellKeys } from '../../../src/world/bodies/clip';
import { bodyOfPlan, codeMotionOfRegular, drawnLengthL, regularClipTable, stepHz } from '../../../src/world/bodies/plan';
import { PAINTED, bodyLines } from '../../../src/world/bodies/index';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { SHADOW_FRAME, regularBody, regularPainter } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const SAPPER = { id: 'enemy_la1_siege_sapper', part: 'body-la1-siege-sapper', role: 'Sapper', card: 'Lit Fuse, Sapper' } as const;

describe('the count of a tell\'s keys (game-plan/ENEMIES-animation.md l.46: n = max(3, ceil(T / 0.35)))', () => {
  const m = codeMotionOfRegular(), table = regularClipTable(), hz = stepHz();

  it('is the plan\'s arithmetic, not the machine\'s: a tell of exactly three keys\' time asks three keys, not four', () => {
    // the Lit Fuse's tell is the data's 1.05 s, the plan's longest time of a key the data's 0.35 s: three keys by
    // the plan's line. In the machine's numbers the quotient stands a hair over three and its ceiling is four:
    // the painter then asked a fourth wind-up key that the card (3 / 3 / 3, l.286) never painted, and the body
    // was not drawn from the last key's time to the release.
    const card = attackCard('behaviours', SAPPER.card);
    const keysOfTime = Math.round((card.tell_s! * hz) / (m.tellKeyEveryS * hz));
    expect(card.tell_s! * hz).toBeCloseTo(keysOfTime * m.tellKeyEveryS * hz, 9);
    expect(Math.ceil(card.tell_s! / m.tellKeyEveryS)).toBeGreaterThan(keysOfTime);
    const clip = tellKeys(card.tell_s!, ticksOf(card.tell_s!), table.tellKeys, m);
    expect(clip.starts).toHaveLength(Math.max(m.tellKeysMin, keysOfTime, table.tellKeys));
    expect(clip.starts).toHaveLength(table.tellKeys);
  });

  it('still asks one key more for a tell a tick longer than whole keys, and the least for a short tell', () => {
    const every = m.tellKeyEveryS, least = m.tellKeysMin;
    const whole = least + 1;
    expect(tellKeys(whole * every, ticksOf(whole * every), 0, m).starts).toHaveLength(whole);
    expect(tellKeys(whole * every + 1 / hz, ticksOf(whole * every + 1 / hz), 0, m).starts).toHaveLength(whole + 1);
    expect(tellKeys(every, ticksOf(every), 0, m).starts).toHaveLength(least);
  });
});

describe('the Siege Sapper\'s body', () => {
  it('is the roster\'s: the role Sapper, Light, at a Run, one card of his own, drawn at the Light row\'s length as his part is cut for', () => {
    const plan = bodyOfPlan(SAPPER.id);
    expect([plan.role, plan.className, plan.gait, plan.heavy]).toEqual([SAPPER.role, 'Light', 'Run', false]);
    expect(plan.cards).toEqual([SAPPER.card]);
    const body = regularBody(SAPPER.id, SAPPER.part);
    expect(body.drawnL).toBe(drawnLengthL('Light'));
    const file = `assets-src/${SAPPER.part}/part.json`;
    if (existsSync(file)) expect((JSON.parse(readFileSync(file, 'utf8')) as { size: { L: number } }).size.L).toBe(body.drawnL);
  });

  it('times the Lit Fuse by its card of src/data and shows the wind-up\'s three keys in order, the third held to the release', () => {
    const a = regularBody(SAPPER.id, SAPPER.part).clips.attacks.get(SAPPER.card)!;
    const card = attackCard('behaviours', SAPPER.card);
    expect([a.times.tell, a.times.strike, a.times.recovery]).toEqual([ticksOf(card.tell_s!), ticksOf(card.strike_s!), ticksOf(card.recovery_s!)]);
    const table = regularClipTable();
    const seen: number[] = [];
    for (let t = 0; t < a.times.tell; t++) { const k = keyAt(a.windup, t); if (seen[seen.length - 1] !== k) seen.push(k); }
    expect(seen).toEqual(Array.from({ length: table.tellKeys }, (_, k) => k));
    expect(keyAt(a.windup, a.times.tell - 1)).toBe(table.tellKeys - 1);
  });
});

describe('the Siege Sapper\'s line of the register', () => {
  it('is named for the pack of his land, in the three forms a regular comes in, on his own part', () => {
    expect(PAINTED.filter((b) => b.id === SAPPER.id)).toEqual([{ id: SAPPER.id, pack: 'la1', part: SAPPER.part, forms: ['regular', 'event', 'helper'] }]);
    expect(bodyLines().filter((l) => l.look === SAPPER.id).map((l) => [l.pack, l.form])).toEqual([['la1', 'regular'], ['la1', 'event'], ['la1', 'helper']]);
  });

  /** The frames of his part as the pack would hold them (part.json), and the shared shadow; no other name. */
  const book = (): FrameBook => {
    const part = JSON.parse(readFileSync(`assets-src/${SAPPER.part}/part.json`, 'utf8')) as { edge?: string; frames: { name: string }[] };
    const held = new Set([SHADOW_FRAME, ...part.frames.map((f) => `${SAPPER.part}/${f.name}`)]);
    // THE BAKED EDGE (the lead's ruling of Dec 6, 2026, 12:49 AM MT; assets-src/body-common/bake.py; baked.test.ts): the pack says the part's word of every frame of the part (src/world/sheets/pack.ts, PackFrame.baked)
    return (name) => (held.has(name) ? { wL: 1, hL: 1, ax: 1 / 2, ay: 1, ...(name !== SHADOW_FRAME && part.edge === 'baked' ? { baked: true } : {}) } : null);
  };
  const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: SAPPER.id, form: 'regular', t: 0, value: 1, flags: 0, ...over } as unknown as WorldItem);
  const laidAt = (over: Partial<WorldItem>, now: number): string[] => {
    const laid: string[] = [];
    regularPainter(regularBody(SAPPER.id, SAPPER.part), book())(item(over), { now, picture: (name: string) => { laid.push(name); } } as unknown as WorldSink);
    return laid;
  };

  it('lays, on every tick of the Lit Fuse\'s tell, his shadow and ONE picture, a wind-up key that his part holds (its outline is baked into it): the body never goes unseen before the release', () => {
    expect((JSON.parse(readFileSync(`assets-src/${SAPPER.part}/part.json`, 'utf8')) as { edge?: string }).edge).toBe('baked');
    const tell = ticksOf(attackCard('behaviours', SAPPER.card).tell_s!);
    const keys = new Set<string>();
    for (let t = 0; t < tell; t++) {
      const laid = laidAt({ state: 'tell', until: tell, card: SAPPER.card } as Partial<WorldItem>, t);
      expect(laid, `tick ${t}`).toHaveLength(2);
      expect(laid[0]).toBe(SHADOW_FRAME);
      expect(laid[1]).toMatch(new RegExp(`^${SAPPER.part}/windup-\\d$`));
      keys.add(laid[1]!);
    }
    expect([...keys].sort()).toEqual([1, 2, 3].map((k) => `${SAPPER.part}/windup-${k}`));
  });

  // ROW O1607 of work/OWED.md: THE BLAST'S KEYS. The scene keeps a body that perished at its own live blast and
  // says a living body's words of it, 'strike' then 'recover' (src/scenes/level/bodies.ts, BlastBody, BLAST_STRIKE,
  // BLAST_RECOVER), so the card's keys have an item to be drawn on: game-plan/ENEMIES-behaviours.md l.283 (S1 the
  // vessel opens, S2 a low pressure skirt, S3 only bent empty hoops), l.284 (R1 to R3) and l.285 ("Frames to draw:
  // 3 / 3 / 3"). Held here: on every tick of the strike and of the recovery the painter lays ONE picture of the
  // part's own, and over each all three keys in their order, the last held to the end.
  it('lays, on every tick of the blast, ONE picture of his part: the strike\'s three keys over the strike, the recovery\'s three over the recovery, each in order', () => {
    const a = regularBody(SAPPER.id, SAPPER.part).clips.attacks.get(SAPPER.card)!;
    for (const [state, ticks, set] of [['strike', a.times.strike, 'strike'], ['recover', a.times.recovery, 'recovery']] as const) {
      const seen: string[] = [];
      for (let t = 0; t < ticks; t++) {
        const laid = laidAt({ state, until: ticks, card: SAPPER.card } as Partial<WorldItem>, t).filter((name) => name !== SHADOW_FRAME);
        expect(laid, `${state}, tick ${t}`).toHaveLength(1);
        if (seen[seen.length - 1] !== laid[0]) seen.push(laid[0]!);
      }
      expect(seen, state).toEqual([1, 2, 3].map((k) => `${SAPPER.part}/${set}-${k}`));
    }
  });
});
