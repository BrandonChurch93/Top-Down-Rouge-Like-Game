// A LORD'S BODY: Castellan Vane (EN6; game-plan/ENEMIES-lords.md l.48 to l.125), painted by the knight's painter
// (assets-src/body-la1-castellan-vane/), drawn by this folder's line (src/world/bodies/lord.ts). Asked by the
// sheets' builder in the lead's name, Dec 5, 2026, 9:02 AM MT.
// What is held: his line of the register (the look of the data, the scene's form of a lord, land 1's pack); the
// key of every step of his fight, by his phase, from the sets his part holds; the plan's times of the gates', the
// death's and the recoveries' keys; and WHAT HE SHOWS since the rules write `act` on a lord's body (the lords' builder's 487ace88).
// And WHAT HE SHOWS ONCE HE IS DEAD (the giants' painter, by the lead's word of Dec 5, 2026, 2:26 PM MT): the
// scene lists his dead body with `deadAt` and no step, and he lay in no key of his death there: he stood up in his guard.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { deadBodyListedTicks } from '../../../src/scenes/level/bodies';
import { buildData } from '../../../src/sim/contract/data';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { timesOf } from '../../../src/sim/boss/lords/cards';
import { lordKit, lordSection } from '../../../src/sim/boss/lords/numbers';
import { FLAG } from '../../../src/world/index';
import { tellKeys } from '../../../src/world/bodies/clip';
import { bodyLines } from '../../../src/world/bodies/index';
import type { LordMoment } from '../../../src/world/bodies/lord';
import { HELD_WITHOUT_ACT, LORDS, lordBody, lordPainter, lordPoseAt } from '../../../src/world/bodies/lord';
import { codeMotionOfRegular, drawnLengthL, edgeAndShadow, lineNumber } from '../../../src/world/bodies/plan';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { enter, lordBody as rulesBody, lordFixture, untilStep } from '../../sim/boss/lords/helpers';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const VANE = { id: 'enemy_la1_castellan_vane', part: 'body-la1-castellan-vane', pack: 'la1', land: 1, form: 'boss' } as const;
const PART_JSON = `assets-src/${VANE.part}/part.json`;

/**
 * The sets his part holds and the keys of each, as his painter handed them (agent/body-vane 57b5e080, part.json:
 * 93 keys in 47 sets). A copy for the tests of a tree that does not hold his folder; where the folder stands the
 * first test holds this copy to it.
 */
const SETS: Readonly<Record<string, number>> = {
  entry: 1, gate1: 3, gate2: 3, death: 6,
  'p1-open': 1, 'p1-move': 2, 'p1-rest': 1, 'p1-guard': 1, 'p1-flinch': 2,
  'p1-v1-tell': 4, 'p1-v1-strike': 2, 'p1-v1-rec': 1, 'p1-v2-tell': 3, 'p1-v2-strike': 2, 'p1-v2-rec': 1, 'p1-v2-recopen': 1,
  'p2-open': 1, 'p2-move': 2, 'p2-rest': 1, 'p2-guard': 1, 'p2-flinch': 2,
  'p2-v3-tell': 4, 'p2-v3-strike': 1, 'p2-v3-rec': 2, 'p2-v6-tell': 4, 'p2-v6-strike': 1, 'p2-v6-rec': 1, 'p2-v2-tell': 3, 'p2-v2-strike': 2, 'p2-v2-rec': 1, 'p2-v2-recopen': 1,
  'p3-open': 1, 'p3-move': 2, 'p3-rest': 1, 'p3-guard': 1, 'p3-flinch': 2,
  'p3-v5-tell': 4, 'p3-v5-strike': 2, 'p3-v5-rec': 1, 'p3-v4-tell': 5, 'p3-v4-strike': 3, 'p3-v4-rec': 1, 'p3-v4-recopen': 2, 'p3-v2-tell': 3, 'p3-v2-strike': 2, 'p3-v2-rec': 1, 'p3-v2-recopen': 1,
};
const KEYS = Object.entries(SETS).flatMap(([set, n]) => Array.from({ length: n }, (_, k) => `${set}-${k + 1}`));

/** The frames of his part as the pack holds them (every key and its outline frame) and the shared shadow. */
const book: FrameBook = ((): FrameBook => {
  const held = new Set([SHADOW_FRAME, ...KEYS.flatMap((k) => [`${VANE.part}/${k}`, `${VANE.part}/edge-${k}`])]);
  return (name) => (held.has(name) ? { wL: 1, hL: 1, ax: 1 / 2, ay: 1 } : null);
})();

const body = lordBody(VANE.id, VANE.part, VANE.land);
const item = (over: Record<string, unknown>): WorldItem => ({ kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: VANE.id, form: VANE.form, t: 0, value: 1, flags: 0, ...over } as unknown as WorldItem);
/** The names the painter lays for an item at a tick, in order. */
const laidAt = (over: Record<string, unknown>, now: number): string[] => {
  const laid: string[] = [];
  lordPainter(body, book)(item(over), { now, picture: (name: string) => { laid.push(name); } } as unknown as WorldSink);
  return laid;
};
/** The key laid (the name within his part), with the shadow under it and its outline frame over it held on the way. */
const keyAt = (over: Record<string, unknown>, now: number): string => {
  const laid = laidAt(over, now);
  expect(laid, JSON.stringify(over)).toHaveLength(3);
  expect(laid[0]).toBe(SHADOW_FRAME);
  expect(laid[2]).toBe(`${VANE.part}/edge-${laid[1]!.slice(VANE.part.length + 1)}`);
  return laid[1]!.slice(VANE.part.length + 1);
};
/** The keys shown over the ticks from..to, each once in the order they first show. */
const keysOver = (over: Record<string, unknown>, from: number, to: number): string[] => {
  const seen: string[] = [];
  for (let t = from; t < to; t++) { const k = keyAt(over, t); if (seen[seen.length - 1] !== k) seen.push(k); }
  return seen;
};

const data = buildData();
const section = lordSection(data, VANE.land), kit = lordKit(data, VANE.land);
const per = (pct: number): number => pct / 100;

describe('Castellan Vane\'s part and his line of the register', () => {
  it.skipIf(!existsSync(PART_JSON))('the sets this test plays him on are his part\'s own, every key with its outline frame, at the Lord\'s drawn length', () => {
    const part = JSON.parse(readFileSync(PART_JSON, 'utf8')) as { pack: string; size: { L: number }; frames: { name: string }[]; looks: { kind: string; look: string }[] };
    const names = part.frames.map((f) => f.name);
    expect(names.filter((n) => !n.startsWith('edge-')).sort()).toEqual([...KEYS].sort());
    expect(names.filter((n) => n.startsWith('edge-')).sort()).toEqual(KEYS.map((k) => `edge-${k}`).sort());
    expect(part.pack).toBe(VANE.pack);
    expect(part.size.L).toBe(drawnLengthL('Lord'));
    expect(part.looks.map((l) => [l.kind, l.look])).toEqual([['enemy', VANE.id]]);
  });

  it('is named once: the look of the data, the scene\'s form of a lord\'s body, the pack of his land', () => {
    expect(LORDS).toEqual([{ id: VANE.id, pack: VANE.pack, part: VANE.part, land: VANE.land }]);
    expect(bodyLines().filter((l) => l.look === VANE.id).map((l) => [l.pack, l.form])).toEqual([[VANE.pack, VANE.form]]);
  });

  it('the rules\' lord of land 1 is that body, in that form', () => {
    const f = lordFixture({ land: VANE.land });
    const e = enter(f);
    expect([e.body, e.form]).toEqual([VANE.id, VANE.form]);
  });

  it('holds every card of his fight\'s order in the phase that plays it, with a tell of no fewer keys than the plan counts (l.45), a strike and a recovery', () => {
    const m = codeMotionOfRegular();
    expect(section.order).toHaveLength(kit.phases);
    section.order.forEach((cards, at) => {
      for (const code of new Set([...cards, section.fallback])) {
        const set = `p${at + 1}-${code.toLowerCase()}`, { tellS, openS } = timesOf(section.cardHeading[code]!);
        // the plan's count of a tell's keys, by the plan's arithmetic: Gate Thrust's tell is three keys' time whole
        const asked = tellKeys(tellS, ticksOf(tellS), 0, m).starts.length;
        expect(SETS[`${set}-tell`], `${set}-tell`).toBeGreaterThanOrEqual(asked);
        expect(SETS[`${set}-strike`], `${set}-strike`).toBeGreaterThan(0);
        expect(SETS[`${set}-rec`], `${set}-rec`).toBeGreaterThan(0);
        // a card that lists an open recovery has its second pose set (l.45)
        if (openS !== null) expect(SETS[`${set}-recopen`], `${set}-recopen`).toBeGreaterThan(0);
      }
    });
  });
});

describe('the key of each step of his fight, where the item says the card and the step\'s two ticks', () => {
  const since = 1000;
  const card = (code: string): { tell: number; rec: number; open: number | null } => {
    const t = timesOf(section.cardHeading[code]!);
    return { tell: ticksOf(t.tellS), rec: ticksOf(t.recoveryS), open: t.openS === null ? null : ticksOf(t.openS) };
  };

  it('a tell plays the card\'s keys of his phase in order, the last reached at the plan\'s share of the base tell and held to the release', () => {
    for (const [phase, code] of [[1, 'V1'], [1, 'V2'], [2, 'V3'], [2, 'V6'], [2, 'V2'], [3, 'V5'], [3, 'V4'], [3, 'V2']] as const) {
      const c = card(code), set = `p${phase}-${code.toLowerCase()}-tell`, n = SETS[set]!;
      const at = { state: 'tell', card: code, stateSince: since, until: since + c.tell, picture: phase === 1 ? undefined : phase };
      expect(keysOver(at, since, since + c.tell), set).toEqual(Array.from({ length: n }, (_, k) => `${set}-${k + 1}`));
      const lastFrom = since + Math.ceil(codeMotionOfRegular().tellLastKeyShare * c.tell);
      expect(keyAt(at, lastFrom)).toBe(`${set}-${n}`);
      expect(keyAt(at, lastFrom - c.tell / n)).not.toBe(`${set}-${n}`);
    }
  });

  it('the first pass\'s longer tell adds no key and spreads none: the keys run on the base tell and the last is held through the extra (LR79)', () => {
    const c = card('V1'), extra = ticksOf(kit.firstLoopExtraS), set = 'p1-v1-tell', n = SETS[set]!;
    expect(extra).toBeGreaterThan(0);
    const plain = { state: 'tell', card: 'V1', stateSince: since, until: since + c.tell };
    const first = { ...plain, until: since + c.tell + extra };
    for (let t = 0; t < c.tell; t++) expect(keyAt(first, since + t), `tick ${t}`).toBe(keyAt(plain, since + t));
    for (let t = c.tell; t < c.tell + extra; t++) expect(keyAt(first, since + t)).toBe(`${set}-${n}`);
  });

  it('the card is found by its code and by its name', () => {
    const c = card('V2');
    const name = /^\w+\. (.+), [^,]+$/.exec(section.cardHeading['V2']!)![1]!;
    expect(keyAt({ state: 'tell', card: name, stateSince: since, until: since + c.tell }, since)).toBe('p1-v2-tell-1');
  });

  it('a strike shows its first key on its first tick (the impact key at the onset) and every key of the set in order over the strike', () => {
    for (const [phase, code] of [[1, 'V1'], [2, 'V3'], [3, 'V4']] as const) {
      const set = `p${phase}-${code.toLowerCase()}-strike`, n = SETS[set]!, long = 24;
      const at = { state: 'strike', card: code, stateSince: since, until: since + long, picture: phase === 1 ? undefined : phase };
      expect(keyAt(at, since)).toBe(`${set}-1`);
      expect(keysOver(at, since, since + long)).toEqual(Array.from({ length: n }, (_, k) => `${set}-${k + 1}`));
    }
  });

  it('a plain recovery shows its keys at the plan\'s shares of its time (l.45) and, where fewer than three are painted, picks up the phase\'s guard key at the last share', () => {
    const second = per(lineNumber('lord_recovery_key_2_pct')), third = per(lineNumber('lord_recovery_key_3_pct'));
    // one painted key: the key, then the guard
    const one = card('V1'), a = { state: 'recovery', card: 'V1', stateSince: since, until: since + one.rec };
    expect(keysOver(a, since, since + one.rec)).toEqual(['p1-v1-rec-1', 'p1-guard-1']);
    expect(keyAt(a, since + Math.ceil(third * one.rec))).toBe('p1-guard-1');
    expect(keyAt(a, since + Math.ceil(third * one.rec) - 1)).toBe('p1-v1-rec-1');
    // two painted keys: the second from the second share, then the guard
    const two = card('V3'), b = { state: 'recovery', card: 'V3', stateSince: since, until: since + two.rec, picture: 2 };
    expect(keysOver(b, since, since + two.rec)).toEqual(['p2-v3-rec-1', 'p2-v3-rec-2', 'p2-guard-1']);
    expect(keyAt(b, since + Math.ceil(second * two.rec))).toBe('p2-v3-rec-2');
    expect(keyAt(b, since + Math.ceil(second * two.rec) - 1)).toBe('p2-v3-rec-1');
  });

  it('an open recovery (the item\'s flag) shows the card\'s open set from its onset, its second key at the plan\'s share, the guard picked up at the last', () => {
    const second = per(lineNumber('lord_open_key_2_pct')), guard = per(lineNumber('lord_open_guard_pct'));
    const v4 = card('V4'), a = { state: 'recovery', card: 'V4', stateSince: since, until: since + v4.open!, picture: 3, flags: FLAG.open };
    expect(keysOver(a, since, since + v4.open!)).toEqual(['p3-v4-recopen-1', 'p3-v4-recopen-2', 'p3-guard-1']);
    expect(keyAt(a, since + Math.ceil(second * v4.open!))).toBe('p3-v4-recopen-2');
    expect(keyAt(a, since + Math.ceil(guard * v4.open!))).toBe('p3-guard-1');
    const v2 = card('V2'), b = { state: 'recovery', card: 'V2', stateSince: since, until: since + v2.open!, flags: FLAG.open };
    expect(keysOver(b, since, since + v2.open!)).toEqual(['p1-v2-recopen-1', 'p1-guard-1']);
    // a card with no open set of its own shows the phase's open key
    const v3 = card('V3'), c = { state: 'recovery', card: 'V3', stateSince: since, until: since + v3.rec, picture: 2, flags: FLAG.open };
    expect(keyAt(c, since)).toBe('p2-open-1');
  });
});

describe('the steps that need no card', () => {
  it('the entrance is its one key; a rest the phase\'s rest key; the walk the phase\'s two march keys, a weight transfer each', () => {
    expect(keyAt({ state: 'entry' }, 5)).toBe('entry-1');
    for (const phase of [1, 2, 3]) {
      const picture = phase === 1 ? undefined : phase;
      expect(keyAt({ state: 'rest', picture }, 5)).toBe(`p${phase}-rest-1`);
      const step = ticksOf(kit.marchStepL / kit.walkLs);
      const walk = keysOver({ state: 'approach', picture, speed: kit.walkLs }, 0, 2 * step + 1);
      expect(new Set(walk)).toEqual(new Set([`p${phase}-move-1`, `p${phase}-move-2`]));
      // one key stands a whole weight transfer: over two transfers no key shows twice but the one it began in
      expect(walk.length).toBeLessThanOrEqual(3);
      // he stands in his guard where he does not move
      expect(keyAt({ state: 'approach', picture, speed: 0 }, 5)).toBe(`p${phase}-guard-1`);
    }
  });

  it('a hit shows the phase\'s two flinch keys at rest without replacing the tell', () => {
    const hitAt = 200, c = ticksOf(timesOf(section.cardHeading['V1']!).tellS);
    expect(keysOver({ state: 'rest', hitAt, picture: 2 }, hitAt, hitAt + 60)).toEqual(['p2-flinch-1', 'p2-flinch-2', 'p2-rest-1']);
    expect(keyAt({ state: 'tell', card: 'V1', stateSince: hitAt, until: hitAt + c, hitAt }, hitAt)).toBe('p1-v1-tell-1');
  });

  it('a phase break plays the three keys of the gate just reached at the plan\'s times (l.38), from the step\'s first tick; the item\'s phase is the new one', () => {
    const every = ticksOf(lineNumber('lord_gate_key_every_s')), whole = ticksOf(kit.breakS), since = 400;
    for (const [picture, gate] of [[2, 'gate1'], [3, 'gate2']] as const) {
      const at = { state: 'break', picture, stateSince: since, until: since + whole };
      expect(keysOver(at, since, since + whole)).toEqual([`${gate}-1`, `${gate}-2`, `${gate}-3`]);
      expect([keyAt(at, since + every - 1), keyAt(at, since + every), keyAt(at, since + 2 * every - 1), keyAt(at, since + 2 * every)]).toEqual([`${gate}-1`, `${gate}-2`, `${gate}-2`, `${gate}-3`]);
    }
  });

  it('the death plays its six keys at the plan\'s times (l.43) and the last lies to the end', () => {
    const every = ticksOf(lineNumber('lord_death_key_every_s')), whole = ticksOf(kit.deathS), since = 700;
    const at = { state: 'dying', picture: 3, stateSince: since, until: since + whole };
    expect(keysOver(at, since, since + whole)).toEqual(Array.from({ length: SETS['death']! }, (_, k) => `death-${k + 1}`));
    for (let k = 0; k < SETS['death']!; k++) expect(keyAt(at, since + k * every)).toBe(`death-${k + 1}`);
    expect(keyAt(at, since + whole - 1)).toBe(`death-${SETS['death']!}`);
  });
});

describe('WHAT HE SHOWS SINCE THE RULES WRITE `act` ON A LORD\'S BODY: his item says the card and the step\'s two ticks, and his attacks\' keys show', () => {
  // ASKED of the lead for kit/REQUESTS.md (Dec 5, 2026, 9:14 AM MT) and BUILT by the lords' builder (agent/lords-act
  // 487ace88, mailed 10:10 AM MT; src/sim/boss/lords/frame.ts, showsAct): body.act {state, since, until, card, dir}
  // from the warning's first tick to his last. Until that sha this file held `TODAY: in his tell the lord's body
  // carries no act`, which went red by design on the merge and is turned here (the lead's condition of 9:15 AM MT
  // and his word of 10:05 AM MT: "move tests/world/bodies/lord.test.ts from the held keys to the shown keys").
  /** His item as the scene fills it (src/scenes/level/model.ts): `state` the fight's pose; `stateSince`, `until` and `card` his act's. */
  const shown = (f: ReturnType<typeof lordFixture>, pose: string): Record<string, unknown> => {
    const act = rulesBody(f).act!;
    return { state: pose, stateSince: act.since, until: act.until, card: act.card };
  };

  it('in the real rules of his level the tell, the strike and the recovery each carry the card and the step\'s two ticks, and his painter lays that card\'s keys of the phase where it held the guard', () => {
    const f = lordFixture({ land: VANE.land });
    enter(f);
    for (const [step, state, set] of [['tell', 'tell', 'tell'], ['strike', 'strike', 'strike'], ['recovery', 'recover', 'rec']] as const) {
      untilStep(f, step);
      const act = rulesBody(f).act;
      expect(act?.state, step).toBe(state);
      expect(act!.until, step).toBeGreaterThan(act!.since);
      expect(Object.keys(section.cardHeading), step).toContain(act!.card);
      const now = f.state.clock.tick, name = `p1-${act!.card.toLowerCase()}-${set}`;
      expect(now, step).toBeGreaterThanOrEqual(act!.since);
      expect(now, step).toBeLessThan(act!.until);
      expect(SETS[name], name).toBeGreaterThan(0);
      // the step's first key on its first tick, and never the guard he was held in
      expect(keyAt(shown(f, step), act!.since), step).toBe(`${name}-1`);
      expect(keyAt(shown(f, step), now), step).toMatch(new RegExp(`^${name}-\\d+$`));
      // the tell whole: every key of the card's tell, in order, to the release
      if (step === 'tell') expect(keysOver(shown(f, step), act!.since, act!.until)).toEqual(Array.from({ length: SETS[name]! }, (_, k) => `${name}-${k + 1}`));
    }
  });

  it('where he walks, rests, breaks or dies his act says `move` and no card, with the step\'s two ticks', () => {
    const f = lordFixture({ land: VANE.land });
    enter(f);
    untilStep(f, 'rest');
    const act = rulesBody(f).act;
    expect(act?.state).toBe('move');
    expect(act!.card).toBe('');
    expect(act!.until).toBeGreaterThan(act!.since);
    expect(keyAt(shown(f, 'rest'), f.state.clock.tick)).toBe('p1-rest-1');
  });

  it('names the key he is held in through a step whose item does not say the card or the two ticks (an item of a scene without them): the phase\'s guard through tell, strike and recovery', () => {
    expect(HELD_WITHOUT_ACT).toEqual({ tell: 'guard', strike: 'guard', recovery: 'guard' });
    for (const phase of [1, 2, 3]) {
      const picture = phase === 1 ? undefined : phase;
      for (const state of Object.keys(HELD_WITHOUT_ACT)) expect(keyAt({ state, picture }, 77), `${state}, phase ${phase}`).toBe(`p${phase}-guard-1`);
      // his opening is seen all the same: the scene's flag says it, and the phase holds its open key
      expect(keyAt({ state: 'recovery', picture, flags: FLAG.open }, 77)).toBe(`p${phase}-open-1`);
    }
  });

  it('a break and the death are reckoned from the hit that began them (he is no target from that tick on, so his last hit is that hit)', () => {
    const hitAt = 900, every = ticksOf(lineNumber('lord_gate_key_every_s'));
    expect(keyAt({ state: 'break', picture: 2, hitAt }, hitAt + every)).toBe('gate1-2');
    expect(keyAt({ state: 'dying', picture: 3, hitAt }, hitAt + ticksOf(lineNumber('lord_death_key_every_s')))).toBe('death-2');
    // with no hit known either: the first key
    expect(keyAt({ state: 'break', picture: 3 }, 5)).toBe('gate2-1');
    expect(keyAt({ state: 'dying', picture: 3 }, 5)).toBe('death-1');
  });

  it('a step it does not know, and no step at all, is the phase\'s guard: he is never undrawn', () => {
    expect(keyAt({}, 3)).toBe('p1-guard-1');
    expect(keyAt({ state: 'a word of tomorrow', picture: 3 }, 3)).toBe('p3-guard-1');
    // a card of another phase, a card he does not have: the guard, not nothing
    expect(keyAt({ state: 'tell', card: 'V4', stateSince: 0, until: 60 }, 3)).toBe('p1-guard-1');
  });
});

describe('ONCE HE IS DEAD: the scene lists his dead body with `deadAt` and no step (src/scenes/level/model.ts, layDead), and he does not stand up again', () => {
  /** What the painter lays for an item at a tick: each name within his part (the shadow by its own name) and its alpha. */
  const laidWith = (over: Record<string, unknown>, now: number, frames: FrameBook = book): [string, number][] => {
    const laid: [string, number][] = [];
    lordPainter(body, frames)(item(over), { now, picture: (name: string, _x: number, _y: number, _w: number, _h: number, _r: number, _rgb: number, alpha: number) => { laid.push([name.startsWith(`${VANE.part}/`) ? name.slice(VANE.part.length + 1) : name, alpha]); } } as unknown as WorldSink);
    return laid;
  };
  const deadAt = 5000, whole = ticksOf(kit.deathS), fall = ticksOf(settingNumber('boss_death_fall_s')), listed = deadBodyListedTicks(VANE.form);
  const LAST = `death-${SETS['death']!}`;
  /** The item of his dead body as the scene makes it: no step, no phase, no card; the last hit he took began his death. */
  const dead = { deadAt, hitAt: deadAt - whole, since: 0, speed: 0 };

  it('the scene lists him longer than the fall lasts, so the time he stood in his guard was a time a player sees', () => {
    expect(fall).toBeGreaterThan(0);
    expect(listed).toBeGreaterThan(fall);
  });

  it('through the whole listing he is laid in the last key of his death or not at all, and never in a guard', () => {
    for (let t = 0; t < listed; t++) {
      const laid = laidWith(dead, deadAt + t);
      if (t < fall) expect(laid.map(([name]) => name), `tick ${t}`).toEqual([SHADOW_FRAME, LAST, `edge-${LAST}`]);
      else expect(laid, `tick ${t}`).toEqual([]);
    }
  });

  it('the last key lies whole on the tick he dies, as on the last tick of his death, and fades to nothing by the end of the boss\'s fall, never brighter again', () => {
    const dying = laidWith({ state: 'dying', picture: 3, stateSince: deadAt - whole, until: deadAt }, deadAt - 1);
    expect(dying.map(([name]) => name)).toEqual([SHADOW_FRAME, LAST, `edge-${LAST}`]);
    expect(dying[1]![1]).toBe(1);
    expect(laidWith(dead, deadAt)[1]![1]).toBe(1);
    let before = 1;
    for (let t = 0; t < fall; t++) {
      const [shadow, key, edge] = laidWith(dead, deadAt + t);
      expect(key![1], `tick ${t}`).toBeGreaterThan(0);
      expect(key![1], `tick ${t}`).toBeLessThanOrEqual(before);
      // his outline frame and his shadow go with him
      expect(edge![1]).toBe(key![1]);
      expect(shadow![1]).toBeCloseTo(edgeAndShadow().shadowAlpha * key![1], 12);
      before = key![1];
    }
    expect(before).toBeLessThan(1 / 2);
    expect(laidWith(dead, deadAt + fall)).toEqual([]);
  });

  it('`deadAt` outranks every word of the item: a dead item that still says a step, a phase or a card lies as well', () => {
    for (const over of [{ picture: 3 }, { state: 'rest', picture: 2 }, { state: 'tell', card: 'V1', stateSince: deadAt, until: deadAt + 60 }, { state: 'a word of tomorrow' }]) {
      expect(laidWith({ ...dead, ...over }, deadAt + 1).map(([name]) => name), JSON.stringify(over)).toEqual([SHADOW_FRAME, LAST, `edge-${LAST}`]);
    }
  });

  it('a part that holds no key of the death lays nothing for his dead body: no guard stands in', () => {
    const noDeath: FrameBook = (name) => (name.includes('/death-') || name.includes('/edge-death-') ? null : book(name));
    for (const t of [0, 1, fall - 1, fall, listed - 1]) expect(laidWith(dead, deadAt + t, noDeath), `tick ${t}`).toEqual([]);
  });
});

describe('A HIT INSIDE A FLINCH IN COURSE DOES NOT BEGIN IT ANEW (the lead\'s ruling of Dec 9, 2026, 12:24 PM MT, his order sc42; the mapper\'s row O1604: "under a weapon that hits often his rest is the flinch\'s first key again and again")', () => {
  const keys = (set: string): number => SETS[set] ?? 0;
  const whole = body.times.flinch, n = SETS['p2-flinch']!;
  /**
   * The moment of his rest in his second phase on the tick `now` under a weapon that hits every `every` ticks from
   * tick 0, as the scene says it (src/scenes/level/kinds.ts at the scene builder's 467fea40, `flinchAt`): `hitAt` the
   * last hit, `flinchAt` the hit that began the flinch in course; a hit inside the flinch from it moves `hitAt` alone.
   * `field` false: the item of a scene that says no `flinchAt`.
   */
  const under = (every: number, now: number, field: boolean): LordMoment => {
    let flinchAt = 0;
    for (let h = 0; h <= now; h += every) if (h - flinchAt >= whole) flinchAt = h;
    return { id: 0, state: 'rest', phase: 2, open: false, hitAt: now - (now % every), ...(field ? { flinchAt } : {}) };
  };
  const keyOf = (at: LordMoment, now: number): string => lordPoseAt(body, keys, at, now).frame;

  it('the flinch is longer than a tick and his part holds two keys of it: the fault can show', () => {
    expect(whole).toBeGreaterThan(1);
    expect(n).toBeGreaterThan(1);
  });

  it('under a hit on every tick both keys of the flinch show, in order, each for its share of the flinch, flinch after flinch', () => {
    for (let now = 0; now < whole * (n + 1); now++) {
      const since = now % whole;
      expect(keyOf(under(1, now, true), now), `tick ${now}`).toBe(`p2-flinch-${Math.min(Math.floor((since * n) / whole), n - 1) + 1}`);
    }
  });

  it('a hit on the flinch\'s last tick begins none: on the tick after it he rests, and the next hit begins the next flinch', () => {
    const late = whole - 1;
    expect(keyOf({ id: 0, state: 'rest', phase: 2, open: false, hitAt: late, flinchAt: 0 }, late)).toBe(`p2-flinch-${n}`);
    expect(keyOf({ id: 0, state: 'rest', phase: 2, open: false, hitAt: late, flinchAt: 0 }, whole)).toBe('p2-rest-1');
    expect(keyOf({ id: 0, state: 'rest', phase: 2, open: false, hitAt: whole, flinchAt: whole }, whole)).toBe('p2-flinch-1');
  });

  it('rapid hits recoil the moving march without replacing either step or restarting the reaction', () => {
    const walk = { id: 0, state: 'approach', speed: 1, phase: 2, open: false } as const;
    const struck = (now: number) => lordPoseAt(body, keys, { ...under(2, now, true), ...walk }, now);
    for (let tick = 0; tick < 2 * body.times.marchStep; tick++) {
      expect(struck(tick).frame).toBe(keyOf(walk, tick));
    }
    expect(struck(0).squash).toBeLessThan(0);
    expect(struck(whole - 1).squash).toBeGreaterThan(struck(0).squash);
    expect(keyOf({ ...walk, speed: 0, hitAt: whole - 1, flinchAt: 0 }, whole - 1)).toBe(`p2-flinch-${n}`);
  });

  it('an item that says no `flinchAt` (a scene without the field) is read as before: the flinch from his last hit', () => {
    for (let now = 0; now < whole * (n + 1); now++) expect(keyOf(under(1, now, false), now), `tick ${now}`).toBe('p2-flinch-1');
    expect(keysOver({ state: 'rest', hitAt: 0, picture: 2 }, 0, whole + 1)).toEqual(['p2-flinch-1', 'p2-flinch-2', 'p2-rest-1']);
  });

  it('THE ITEM\'S OWN WORD IS READ (src/contracts/world.ts, `flinchAt`, the contract builder\'s 074740b1; the scene\'s 467fea40): by his painter a hit on the flinch\'s last tick begins none, and with no such word on the item the flinch runs from his last hit', () => {
    const late = whole - 1;
    // the item of a scene that says the tick: the flinch of tick 0 ends, the hit of its last tick begins none
    expect(keysOver({ state: 'rest', hitAt: late, flinchAt: 0, picture: 2 }, late, whole + 1)).toEqual([`p2-flinch-${n}`, 'p2-rest-1']);
    // RED CONTROL: the same item without the word begins the flinch anew at that hit
    expect(keysOver({ state: 'rest', hitAt: late, picture: 2 }, late, whole + 1)).toEqual(['p2-flinch-1']);
  });

  it('in a tell the key stays the card\'s own whatever the two ticks say', () => {
    const c = ticksOf(timesOf(section.cardHeading['V1']!).tellS);
    expect(keyOf({ id: 0, state: 'tell', card: 'V1', stateSince: 0, until: c, phase: 1, open: false, hitAt: 0, flinchAt: 0 }, 0)).toBe('p1-v1-tell-1');
  });
});

describe('his painter', () => {
  it('draws him at his part\'s own size, mirrored by his facing, and lays nothing where the pack does not hold his keys', () => {
    const laid: [string, number, number][] = [];
    const sink = { now: 0, picture: (name: string, _x: number, _y: number, w: number, h: number) => { laid.push([name, w, h]); } } as unknown as WorldSink;
    lordPainter(body, book)(item({ state: 'rest', facing: -1, size: 5 }), sink);
    expect(laid[1]![0]).toBe(`${VANE.part}/p1-rest-1`);
    expect(laid[1]![1]).toBe(-1);
    expect(laid[1]![2]).toBeCloseTo(1, 1);
    expect((): void => lordPainter(body, () => null)(item({ state: 'rest' }), sink)).not.toThrow();
    const none: string[] = [];
    lordPainter(body, () => null)(item({ state: 'rest' }), { now: 0, picture: (name: string) => { none.push(name); } } as unknown as WorldSink);
    expect(none).toEqual([]);
  });
});
