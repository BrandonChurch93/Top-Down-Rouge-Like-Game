// CASTELLAN VANE, THE SEVEN KEYS NO RIDE LAYS, EACH BY THE RULES' OWN TABLE (assets-src/body-la1-castellan-vane; the
// keeper's row O2758, given me by the lead's kp38 of Dec 10, 2026, 10:57 PM MT: `For each of the seven: which moment
// of his fight lays it by the rules own table, read at the lords builders code, and held by a test that needs no ride
// where one can hold it`). NO RIDE AND NO TICK OF THE RULES: this file reads the table and asks the painter.
//
// THE TABLE, read at the lords' builder's code and not changed (src/sim/boss/lords/):
//   his order, fallback, signature and entry cards   numbers.ts, lordSection (the data's view of his fight);
//   his cards, each with its times and its `ready`   vane.ts and cards.ts, through index.ts `lordOf`.
// THE MOMENTS THE TABLE HOLDS, each by the rule of frame.ts that makes it (the function named; READ, Dec 10, 2026):
//   a walk up            beginSlot: a slot whose card is not ready walks up. A card of any range is always ready,
//                        so a walk stands only in a slot whose own card asks a range.
//   the slot's own card  nextStep, the strike's end: its recovery is open where the card has an open time and the
//                        slot is its loop's last or the card is his signature; else plain.
//   the fallback after a walk ran out          nextStep, `approach`: the plain fallback takes the slot.
//   the fallback for want of a way out         startTell: where the card's marks leave the knight none (answerable).
//                        A fallback's recovery is open only in the loop's last slot, never as the signature.
//   the harmless plain recovery                plainRecovery: the fallback's own, with no tell and no strike.
//   a phase's entry card                       nextStep: slot before the first, never open.
// THE PAINTER: src/world/bodies/lord.ts, lordPoseAt, asked the key of every moment at every tick of its length.
// What is held: for each key no ride stilled, the moments of this table that lay it, written in the record
// proof/keys-by-table.json and compared to it; and why a key has none. What is NOT held here: that the rules take no
// other step than this table (tests/world/rider/vane-keys-no-road.test.ts runs the rules themselves and holds the
// same seven); whether a player can bring a moment that waits on `no way out`.
// (Since Dec 11, 2026: tests/world/rider/vane-seventh-key.test.ts runs the rules at every place of a grid inside the
// ring at each lock of Phase II and holds that none leaves the knight without a way out.)
// The record is made by this file: VANE_KEYS_TABLE=write npx vitest run tests/world/rider/vane-keys-table.test.ts
// No number of the game is typed: the order, the cards, the ring and the times are the data's and the rules'.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { CardCtx, LordCard } from '../../../src/sim/boss/lords/frame';
import { lordKit, lordOf } from '../../../src/sim/boss/lords/index';
import { LORDS, lordBody, lordPoseAt } from '../../../src/world/bodies/lord';
import { lordFixture } from '../../sim/boss/lords/helpers';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own.
const LIMIT_MS = 30_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const PART = 'body-la1-castellan-vane';
const DIR = join(ROOT, 'assets-src', PART);
const RECORD = join(DIR, 'proof', 'keys-by-table.json');
const VANE = LORDS.find((l) => l.part === PART)!;
const read = <T>(name: string): T => JSON.parse(readFileSync(join(DIR, name), 'utf8')) as T;

/** The sets of his part and the keys of each, as part.json hands them to the packer. */
const SETS = read<{ looks: { sets: Record<string, string[]> }[] }>('part.json').looks[0]!.sets;
const ALL = Object.values(SETS).flat();
const keys = (set: string): number => SETS[set]?.length ?? 0;
/** The records of the every-key sheets, one a window (tests/world/rider/vane-every-key.test.ts holds them to the sheets' script). */
const RECORDS = ['every-key-sheet.json', 'every-key-sheet-phoneUpright.json'].map((n) => read<{ window: string; keys: Record<string, unknown>; notStilled: Record<string, string> }>(join('proof', n)));
/** The keys no ride of the page stilled in ANY of the windows, and the keys a ride stilled in one at least. */
const UNSEEN = ALL.filter((k) => RECORDS.every((r) => k in r.notStilled && !(k in r.keys))).sort();
const SEEN = ALL.filter((k) => RECORDS.some((r) => k in r.keys)).sort();

const f = lordFixture({ land: VANE.land });
const lord = lordOf(f.ctx, VANE.land), section = lord.section, kit = lordKit(f.data, VANE.land);
const body = lordBody(VANE.id, VANE.part, VANE.land);
const plain = lord.cards[section.fallback]!;

/** A rider as far from him as two places of his ring can lie, and a rider where he stands: what `ready` is asked with. */
const apart = (d: number): CardCtx => ({ state: { rider: { pos: { x: d, y: 0 } } }, body: { pos: { x: 0, y: 0 } } }) as unknown as CardCtx;
const FAR = apart(kit.ringR + kit.ringR), ON_HIM = apart(0);
/** True for a card that waits on a range: not ready against a rider across the ring. */
const asksRange = (card: LordCard): boolean => !card.ready(FAR);

type How = 'a walk up' | 'the slot\'s own card' | 'the fallback after a walk ran out' | 'the fallback for want of a way out' | 'the harmless plain recovery' | 'the phase\'s entry card';
interface Moment { phase: number; slot: number; of: number; how: How; pose: 'approach' | 'recovery'; card: string; inPlaceOf: string; open: boolean }

/** The moments of the table, phase by phase and slot by slot, by the rules named at the head of this file. */
function moments(): Moment[] {
  const out: Moment[] = [];
  section.order.forEach((loop, p) => {
    const phase = p + 1, of = loop.length;
    const entry = section.entry[p] ?? null;
    if (entry !== null) out.push({ phase, slot: 0, of, how: 'the phase\'s entry card', pose: 'recovery', card: entry, inPlaceOf: entry, open: false });
    loop.forEach((code, i) => {
      const card = lord.cards[code]!, slot = i + 1, last = slot === of;
      const at = { phase, slot, of, inPlaceOf: code };
      const fallbackOpen = plain.openS !== null && last;
      if (asksRange(card)) {
        out.push({ ...at, how: 'a walk up', pose: 'approach', card: code, open: false });
        out.push({ ...at, how: 'the fallback after a walk ran out', pose: 'recovery', card: plain.code, open: fallbackOpen });
      }
      out.push({ ...at, how: 'the slot\'s own card', pose: 'recovery', card: code, open: card.openS !== null && (last || code === section.signature) });
      if (code !== plain.code) out.push({ ...at, how: 'the fallback for want of a way out', pose: 'recovery', card: plain.code, open: fallbackOpen });
      out.push({ ...at, how: 'the harmless plain recovery', pose: 'recovery', card: plain.code, open: false });
    });
  });
  return out;
}

/** The keys the painter's reading names over the whole length of a moment, asked tick by tick; no rule is run. */
function laidBy(m: Moment): string[] {
  const named = new Set<string>();
  // a made item's id: the painter sets two bodies apart by it, no number of the game
  const id = 1;
  if (m.pose === 'approach') {
    // every place of the march's loop: a walk may begin at any of them (lord.ts, `approach`)
    const loop = Math.ceil(keys(`p${m.phase}-move`) * body.times.marchStep);
    for (let now = 0; now <= loop; now += 1) named.add(lordPoseAt(body, keys, { id, state: 'approach', phase: m.phase, speed: kit.walkLs, open: false }, now).frame);
    return [...named].sort();
  }
  const card = lord.cards[m.card]!;
  const whole = f.ctx.ticks(m.open ? card.openS! : card.recoveryS);
  for (let now = 0; now <= whole; now += 1) named.add(lordPoseAt(body, keys, { id, state: 'recovery', phase: m.phase, stateSince: 0, until: whole, card: m.card, open: m.open }, now).frame);
  return [...named].sort();
}

const words = (m: Moment): string =>
  `phase ${m.phase}, slot ${m.slot} of ${m.of}: ${m.how}${m.card === m.inPlaceOf ? `, ${m.card}` : `, ${m.card} in the place of ${m.inPlaceOf}`}${m.pose === 'recovery' ? (m.open ? ', its open recovery' : ', its plain recovery') : ''}`;

const TABLE = moments().map((m) => ({ m, laid: laidBy(m) }));
const of = (key: string): Moment[] => TABLE.filter((t) => t.laid.includes(key)).map((t) => t.m);
/** A key's phase and, where it is a card's, the card, by its name (src/world/bodies/lord.ts, l.8 to l.11). */
const unseenOf = (re: RegExp): { key: string; phase: number; card: string }[] =>
  UNSEEN.flatMap((key) => { const m = re.exec(key); return m ? [{ key, phase: Number(m[1]), card: (m[2] ?? '').toUpperCase() }] : []; });
/** The hows that wait on the knight having no way out of a card's marks: the table cannot say whether a player brings them. */
const WAITS_ON_NO_WAY_OUT: How[] = ['the fallback for want of a way out', 'the harmless plain recovery'];

interface Rec { note: string; made: string; order: string[][]; entry: (string | null)[]; fallback: string; signature: string; asksRange: string[]; noMoment: string[]; keys: Record<string, string[]> }
function made(): Rec {
  const byKey: Record<string, string[]> = {};
  for (const key of UNSEEN) byKey[key] = of(key).map(words);
  return {
    note: 'MADE BY tests/world/rider/vane-keys-table.test.ts under VANE_KEYS_TABLE=write, and held by it in every run. For each key of Castellan Vane\'s part that no ride of the page stilled in any window (proof/every-key-sheet.json, proof/every-key-sheet-phoneUpright.json): the moments of the rules\' own table that lay it, by the painter\'s reading. An empty list: no moment of the table lays it. `asksRange`: the cards that wait on a range (not ready against a rider across the ring). The table and its rules are named at the head of the test. No ride and no tick of the rules.',
    made: 'VANE_KEYS_TABLE=write npx vitest run tests/world/rider/vane-keys-table.test.ts',
    order: section.order, entry: section.entry, fallback: section.fallback, signature: section.signature,
    asksRange: Object.values(lord.cards).filter(asksRange).map((c) => c.code).sort(),
    noMoment: UNSEEN.filter((k) => of(k).length === 0),
    keys: byKey,
  };
}

describe('Castellan Vane, the keys no ride lays, each by the rules\' own table and no ride', () => {
  it('the records of the page\'s rides name keys that no ride stilled in any window', () => {
    expect(RECORDS.map((r) => r.window)).toEqual(['wide', 'phoneUpright']);
    expect(UNSEEN.length).toBeGreaterThan(0);
    expect(SEEN.length + UNSEEN.length).toBe(ALL.length);
  });

  it('every card of his order is a card of the rules and of the painter', () => {
    const codes = [...section.order.flat(), ...section.entry.filter((e): e is string => e !== null), section.fallback, section.signature];
    for (const code of codes) {
      expect(lord.cards[code]?.code, code).toBe(code);
      expect(body.cards.some((c) => c.names.includes(code)), code).toBe(true);
    }
    expect(section.order.length).toBe(body.phases);
  });

  it('every card is ready against a rider where he stands: a card that is not ready across the ring waits on a range and on nothing else', () => {
    for (const card of Object.values(lord.cards)) expect(card.ready(ON_HIM), card.code).toBe(true);
  });

  it('the painter names no frame for a moment of the table that his part does not hold', () => {
    expect(TABLE.length).toBeGreaterThan(0);
    expect([...new Set(TABLE.flatMap((t) => t.laid))].filter((k) => !ALL.includes(k))).toEqual([]);
  });

  it('the table is not blind: every key of a walk, a recovery or an opening that a ride stilled is laid by a moment of it', () => {
    const kinds = /^p\d+-(move|open|v\d+-rec|v\d+-recopen)-\d+$/;
    const stilled = SEEN.filter((k) => kinds.test(k));
    expect(stilled.length).toBeGreaterThan(0);
    expect(stilled.filter((k) => of(k).length === 0)).toEqual([]);
  });

  it('an unseen walk: no card of that phase\'s loop waits on a range, so the table holds no walk in it', () => {
    const walks = unseenOf(/^p(\d+)-move-\d+$/);
    expect(walks.length).toBeGreaterThan(0);
    for (const { key, phase } of walks) {
      expect(section.order[phase - 1]!.filter((code) => asksRange(lord.cards[code]!)), key).toEqual([]);
      expect(of(key), key).toEqual([]);
    }
    expect(TABLE.some((t) => t.m.how === 'a walk up')).toBe(true);
  });

  it('an unseen phase\'s open key: every open recovery of the table in that phase is of a card whose own open set his part holds', () => {
    const opens = unseenOf(/^p(\d+)-open-\d+$/);
    expect(opens.length).toBeGreaterThan(0);
    for (const { key, phase } of opens) {
      const open = TABLE.filter((t) => t.m.phase === phase && t.m.open);
      expect(open.length, key).toBeGreaterThan(0);
      for (const t of open) expect(keys(`p${phase}-${t.m.card.toLowerCase()}-recopen`), `${key}: ${words(t.m)}`).toBeGreaterThan(0);
      expect(of(key), key).toEqual([]);
    }
  });

  it('an unseen plain recovery of a card that is not his fallback: the card stands in that phase only where its recovery is open', () => {
    const cards = unseenOf(/^p(\d+)-(v\d+)-rec-\d+$/).filter((u) => u.card !== section.fallback);
    expect(cards.length).toBeGreaterThan(0);
    for (const { key, phase, card } of cards) {
      const stands = TABLE.filter((t) => t.m.phase === phase && t.m.pose === 'recovery' && t.m.card === card);
      expect(stands.length, key).toBeGreaterThan(0);
      expect(stands.filter((t) => !t.m.open), key).toEqual([]);
      expect(of(key), key).toEqual([]);
    }
  });

  it('an unseen plain recovery of his fallback: every moment that lays it waits on the knight having no way out, and none is the order\'s own or a walk run out', () => {
    const cards = unseenOf(/^p(\d+)-(v\d+)-rec-\d+$/).filter((u) => u.card === section.fallback);
    expect(cards.length).toBeGreaterThan(0);
    for (const { key } of cards) {
      expect(of(key).length, key).toBeGreaterThan(0);
      expect(of(key).filter((m) => !WAITS_ON_NO_WAY_OUT.includes(m.how)).map(words), key).toEqual([]);
    }
  });

  it('every unseen key is one of the kinds above: none is left unread', () => {
    const read = [/^p(\d+)-move-\d+$/, /^p(\d+)-open-\d+$/, /^p(\d+)-(v\d+)-rec-\d+$/].flatMap((re) => unseenOf(re).map((u) => u.key)).sort();
    expect(read).toEqual(UNSEEN);
  });

  it('the record under proof/ says, for each unseen key, the moments of the table that lay it, as this file reads them', () => {
    if (process.env['VANE_KEYS_TABLE'] === 'write') writeFileSync(RECORD, `${JSON.stringify(made(), null, 1)}\n`);
    expect(existsSync(RECORD)).toBe(true);
    expect(JSON.parse(readFileSync(RECORD, 'utf8'))).toEqual(JSON.parse(JSON.stringify(made())));
  });
});
